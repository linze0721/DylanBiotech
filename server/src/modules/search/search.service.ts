import { ProductRepository } from '../products/product.repository';
import { SearchQuery } from './models/search-query.model';
import { FilterQuery } from 'mongoose';

class SearchService {
    private productRepository: ProductRepository;

    constructor() {
        this.productRepository = new ProductRepository();
    }

    // Global Search Suggestions (Quick autocomplete)
    async getSuggestions(query: string, limit = 5) {
        if (!query || query.trim().length === 0) return [];
        return await this.productRepository.searchProductsSuggestions(query.trim(), limit);
    }

    // Full-Text Search with Pagination and Filters
    async search(
        query: string,
        page: number = 1,
        limit: number = 20,
        filters: any = {},
        sort: any = { createdAt: -1 },
        userId?: string,
        sessionId?: string
    ) {
        const filterQuery: FilterQuery<any> = { isActive: true, ...filters };

        if (query && query.trim().length > 0) {
            const cleanTerm = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '');
            const flexibleRegex = new RegExp(cleanTerm.split('').join('[\\s-]*'), 'i');
            
            filterQuery.$or = [
                { name: { $regex: flexibleRegex } },
                { brand: { $regex: flexibleRegex } },
                { description: { $regex: flexibleRegex } }
            ];
        }

        const results = await this.productRepository.findAllWithFilters(filterQuery, page, limit, sort);

        // Log the search query asynchronously if query exists
        if (query && query.trim().length > 0) {
            this.logSearch(query.trim(), results.total, userId, sessionId).catch(err => {
                console.error('Failed to log search query:', err);
            });
        }

        return results;
    }

    // Log search queries for analytics and trending searches
    private async logSearch(query: string, resultCount: number, userId?: string, sessionId?: string) {
        // Prevent logging single letters or massive spam queries
        if (query.length < 2 || query.length > 100) return;

        await SearchQuery.create({
            query: query.toLowerCase(),
            userId,
            sessionId,
            resultCount
        });
    }

    // Get Trending Searches (Most searched terms in the last 7 days)
    async getTrending(limit = 10) {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        return await SearchQuery.aggregate([
            {
                $match: {
                    createdAt: { $gte: sevenDaysAgo },
                    resultCount: { $gt: 0 } // Only trend queries that actually had results
                }
            },
            {
                $group: {
                    _id: "$query",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: limit },
            {
                $project: {
                    _id: 0,
                    query: "$_id",
                    count: 1
                }
            }
        ]);
    }
}

export const searchService = new SearchService();
export default searchService;
