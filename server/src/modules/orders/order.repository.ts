
import { BaseRepository } from "../core/repository/base.repository";
import Order, { IOrder, OrderStatus } from "./models/order.model";
import { FilterQuery } from "mongoose";

export class OrderRepository extends BaseRepository<IOrder> {
    constructor() {
        super(Order);
    }

    async findByUser(userId: string, page: number, limit: number): Promise<{ orders: IOrder[]; total: number }> {
        const skip = (page - 1) * limit;
        const orders = await this.model.find({ userId })
            .populate('items.product')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean() as any;

        const total = await this.model.countDocuments({ userId });
        return { orders: orders as IOrder[], total };
    }

    async findAllWithFilters(
        filter: FilterQuery<IOrder>,
        page: number,
        limit: number
    ): Promise<{ orders: IOrder[]; total: number }> {
        const skip = (page - 1) * limit;

        const orders = await this.model.find(filter)
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean() as any;

        const total = await this.model.countDocuments(filter);
        return { orders: orders as IOrder[], total };
    }

    async findOrderWithDetails(orderId: string): Promise<IOrder | null> {
        return await this.model.findById(orderId)
            .populate('userId', 'name email')
            .populate('items.product')
            .lean() as any;
    }

    async getFinancialStats(startDate: Date, period: 'daily' | 'weekly' | 'monthly') {
        const aggregation = await this.model.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate },
                    status: { $ne: OrderStatus.CANCELLED }
                }
            },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'productDetails'
                }
            },
            {
                $unwind: '$items'
            },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'itemProduct'
                }
            },
            {
                $unwind: '$itemProduct'
            },
            {
                $project: {
                    createdAt: 1,
                    total: 1,
                    tax: 1,
                    revenue: '$items.price',
                    quantity: '$items.quantity',
                    cost: { $multiply: [{ $ifNull: ['$itemProduct.costPrice', 0] }, '$items.quantity'] },
                    profit: {
                        $subtract: [
                            { $multiply: ['$items.price', '$items.quantity'] },
                            { $multiply: [{ $ifNull: ['$itemProduct.costPrice', 0] }, '$items.quantity'] }
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: period === 'daily' ? '%Y-%m-%d' : (period === 'weekly' ? '%Y-W%V' : '%Y-%m'),
                            date: '$createdAt'
                        }
                    },
                    revenue: { $sum: { $multiply: ['$revenue', '$quantity'] } },
                    cost: { $sum: '$cost' },
                    profit: { $sum: '$profit' },
                    tax: { $sum: '$tax' },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const orderStats = await this.model.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate },
                    status: { $ne: OrderStatus.CANCELLED }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: period === 'daily' ? '%Y-%m-%d' : (period === 'weekly' ? '%Y-W%V' : '%Y-%m'),
                            date: '$createdAt'
                        }
                    },
                    totalOrders: { $sum: 1 },
                    totalTax: { $sum: '$tax' },
                    totalRevenue: { $sum: '$total' }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        return {
            marginAnalysis: aggregation,
            taxAnalysis: orderStats
        };
    }

    async getOrderOverviewStats() {
        // 1. Order Status Distribution
        const statusDistribution = await this.model.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        // 2. Total Revenue & Average Order Value
        const revenueStats = await this.model.aggregate([
            {
                $match: {
                    status: { $ne: OrderStatus.CANCELLED }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$total" },
                    totalOrders: { $sum: 1 },
                    averageOrderValue: { $avg: "$total" }
                }
            }
        ]);

        // 3. Top Selling Products
        const topProducts = await this.model.aggregate([
            {
                $match: {
                    status: { $ne: OrderStatus.CANCELLED }
                }
            },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.product",
                    totalQuantitySold: { $sum: "$items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
                }
            },
            { $sort: { totalQuantitySold: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "productDetails"
                }
            },
            { $unwind: "$productDetails" },
            {
                $project: {
                    _id: 1,
                    name: "$productDetails.name",
                    brand: "$productDetails.brand",
                    image: "$productDetails.image",
                    totalQuantitySold: 1,
                    totalRevenue: 1
                }
            }
        ]);

        return {
            statusDistribution: statusDistribution.map(s => ({ status: s._id, count: s.count })),
            revenue: revenueStats[0] || { totalRevenue: 0, totalOrders: 0, averageOrderValue: 0 },
            topProducts
        };
    }
}
