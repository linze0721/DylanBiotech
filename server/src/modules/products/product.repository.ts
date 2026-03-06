
import { BaseRepository } from "../core/repository/base.repository";
import ProductModel, { IProduct } from "./models/product.model";
import { FilterQuery } from "mongoose";

export class ProductRepository extends BaseRepository<IProduct> {
    constructor() {
        super(ProductModel);
    }

    async findByNameAndBrand(name: string, brand: string, excludeId?: string): Promise<IProduct | null> {
        const query: FilterQuery<IProduct> = {
            name: { $regex: new RegExp(`^${this.escapeRegExp(name)}$`, 'i') },
            brand: { $regex: new RegExp(`^${this.escapeRegExp(brand)}$`, 'i') },
        };

        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        return await this.model.findOne(query);
    }

    async findAllWithFilters(
        filter: FilterQuery<IProduct>,
        page: number,
        limit: number,
        sort: any = { createdAt: -1 },
        projection?: any
    ): Promise<{ products: IProduct[]; total: number }> {
        const skip = (page - 1) * limit;

        // Base query
        let query = this.model.find(filter)
            .populate('mainCategory', 'name slug')
            .populate('subCategory', 'name slug')
            .populate('childCategory', 'name slug')
            .populate('tagCategories', 'name color icon')
            .skip(skip)
            .limit(limit)
            .sort(sort);

        if (projection) {
            query.select(projection);
        }

        const products = await (query as any).lean() as any;

        const total = await this.model.countDocuments(filter);

        return { products: products as IProduct[], total };
    }

    async findByIdWithDetails(id: string): Promise<IProduct | null> {
        return await this.model.findById(id)
            .populate('mainCategory', 'name slug')
            .populate('subCategory', 'name slug')
            .populate('childCategory', 'name slug')
            .populate('tagCategories', 'name slug color icon')
            .lean() as any;
    }

    private escapeRegExp(string: string): string {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    async getInventoryAggregates() {
        return await this.model.aggregate([
            {
                $project: {
                    hasVariants: { $gt: [{ $size: { $ifNull: ["$variants", []] } }, 0] },
                    stock: 1,
                    price: 1,
                    costPrice: 1,
                    variants: 1
                }
            },
            {
                $project: {
                    stock: {
                        $cond: {
                            if: "$hasVariants",
                            then: { $sum: "$variants.stock" }, // Sum variant stocks
                            else: "$stock"
                        }
                    },
                    valueAtSelling: {
                        $cond: {
                            if: "$hasVariants",
                            then: {
                                $sum: {
                                    $map: {
                                        input: "$variants",
                                        as: "v",
                                        in: { $multiply: ["$$v.stock", { $ifNull: ["$$v.price", 0] }] }
                                    }
                                }
                            },
                            else: { $multiply: ["$stock", "$price"] }
                        }
                    },
                    valueAtCost: {
                        $cond: {
                            if: "$hasVariants",
                            then: {
                                $sum: {
                                    $map: {
                                        input: "$variants",
                                        as: "v",
                                        in: { $multiply: ["$$v.stock", { $ifNull: ["$$v.costPrice", 0] }] }
                                    }
                                }
                            },
                            else: { $multiply: ["$stock", { $ifNull: ["$costPrice", 0] }] }
                        }
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalStock: { $sum: "$stock" },
                    stockValueAtSelling: { $sum: "$valueAtSelling" },
                    stockValueAtCost: { $sum: "$valueAtCost" }
                }
            }
        ]);
    }

    async getCategoryDistribution() {
        return await this.model.aggregate([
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
    }

    async getStockStatusStats() {
        // Can be done in one aggregation with $facet for better performance or parallel countDocuments
        // Using $facet for single DB roundtrip
        const stats = await this.model.aggregate([
            {
                $facet: {
                    total: [{ $count: "count" }],
                    lowStock: [{ $match: { stock: { $gt: 0, $lt: 10 } } }, { $count: "count" }],
                    outOfStock: [{ $match: { stock: 0 } }, { $count: "count" }],
                    inStock: [{ $match: { stock: { $gte: 10 } } }, { $count: "count" }]
                }
            }
        ]);

        const result = stats[0];
        return {
            total: result.total[0]?.count || 0,
            lowStock: result.lowStock[0]?.count || 0,
            outOfStock: result.outOfStock[0]?.count || 0,
            inStock: result.inStock[0]?.count || 0
        };
    }

    async getRecommendations(product: IProduct, limit: number = 4) {
        // 1. You Might Also Like (Same subCategory)
        const similarQuery: FilterQuery<IProduct> = {
            isActive: true,
            _id: { $ne: product._id }
        };

        if (product.subCategory) {
            similarQuery.subCategory = product.subCategory;
        } else {
            similarQuery.mainCategory = product.mainCategory;
        }

        const similar = await this.model.find(similarQuery)
            .select('name price originalPrice discountPercentage image brand slug stock rating reviews')
            .limit(limit)
            .lean() as any[];

        // 2. Complete The Look (Different mainCategory, overlapping tagCategories)
        let complementary: any[] = [];
        if (product.tagCategories && product.tagCategories.length > 0) {
            complementary = await this.model.aggregate([
                {
                    $match: {
                        isActive: true,
                        tagCategories: { $in: product.tagCategories },
                        mainCategory: { $ne: product.mainCategory },
                        _id: { $ne: product._id }
                    }
                },
                { $sample: { size: limit } }, // Randomize complete the look 
                {
                    $project: {
                        name: 1, price: 1, originalPrice: 1, discountPercentage: 1,
                        image: 1, brand: 1, slug: 1, stock: 1, rating: 1, reviews: 1
                    }
                }
            ]);
        }

        return {
            similar,
            complementary
        };
    }

    async searchProductsSuggestions(query: string, limit: number = 5) {
        if (!query) return [];

        const cleanTerm = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '');
        const flexibleRegex = new RegExp(cleanTerm.split('').join('[\\s-]*'), 'i');

        return await this.model.find({
            isActive: true,
            $or: [
                { name: { $regex: flexibleRegex } },
                { brand: { $regex: flexibleRegex } }
            ]
        })
            .select('_id name image price originalPrice discountPercentage slug')
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean() as any[];
    }
}
