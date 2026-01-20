import Order, { OrderStatus } from '../models/OrderModel';
import Product from '../models/ProductModel';

export class AnalyticsService {
    async getFinancialStats(period: 'daily' | 'weekly' | 'monthly' = 'monthly') {
        const now = new Date();
        let startDate = new Date();

        switch (period) {
            case 'daily':
                startDate.setDate(now.getDate() - 30); // Last 30 days
                break;
            case 'weekly':
                startDate.setDate(now.getDate() - 90); // Last 12 weeks roughly
                break;
            case 'monthly':
                startDate.setFullYear(now.getFullYear() - 1); // Last 12 months
                break;
        }

        const aggregation = await Order.aggregate([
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
                    tax: { $sum: '$tax' }, // Note: Tax is usually on order level, here simplified
                    orderCount: { $sum: 1 } // This is actually item count in this aggregation, need to fix
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Fix for Order Count and Tax (since we unwound items, tax might be duplicated if we summarized it directly, 
        // but tax is per order. Let's do a separate simpler aggregation for Tax and Order Count)

        const orderStats = await Order.aggregate([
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
                    totalRevenue: { $sum: '$total' } // This includes tax and shipping
                }
            },
            { $sort: { _id: 1 } }
        ]);

        return {
            marginAnalysis: aggregation,
            taxAnalysis: orderStats
        };
    }
    async getInventoryAnalytics() {
        // 1. Category Distribution
        const categoryDistribution = await Product.aggregate([
            {
                $lookup: {
                    from: 'categories',
                    localField: 'mainCategory',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            { $unwind: '$category' },
            {
                $group: {
                    _id: '$category.name',
                    count: { $sum: 1 },
                    value: { $sum: { $multiply: ['$price', '$stock'] } }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // 2. Stock Status (Active vs Low Stock vs Out of Stock)
        const totalProducts = await Product.countDocuments();
        const lowStock = await Product.countDocuments({ stock: { $gt: 0, $lt: 10 } });
        const outOfStock = await Product.countDocuments({ stock: 0 });
        const inStock = await Product.countDocuments({ stock: { $gte: 10 } });

        return {
            categoryDistribution,
            stockStatus: [
                { name: 'In Stock', value: inStock, fill: '#10B981' }, // green
                { name: 'Low Stock', value: lowStock, fill: '#F59E0B' }, // amber
                { name: 'Out of Stock', value: outOfStock, fill: '#EF4444' } // red
            ]
        };
    }
}
