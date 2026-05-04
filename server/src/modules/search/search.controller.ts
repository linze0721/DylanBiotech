import { Request, Response } from 'express';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { searchService } from './search.service';

// 🌐 GET Global Search Suggestions (Autocomplete)
export const getSuggestions = catchAsync(async (req: Request, res: Response) => {
    const query = req.query.q as string;
    const limitStr = req.query.limit as string;
    const limit = limitStr ? parseInt(limitStr, 10) : 5;

    const suggestions = await searchService.getSuggestions(query, limit);

    res.json(ApiResponse.success("Search suggestions retrieved successfully", { suggestions }));
});

// 🔍 GET Full Global Search (Products, Filters, Pagination)
export const searchGlobal = catchAsync(async (req: Request, res: Response) => {
    const query = (req.query.q as string) || '';
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 20;
    
    // Parse filters
    const filters: any = {};
    if (req.query.category) filters.mainCategory = req.query.category;
    if (req.query.brand) filters.brand = req.query.brand;
    if (req.query.minPrice || req.query.maxPrice) {
        filters.price = {};
        if (req.query.minPrice) filters.price.$gte = Number(req.query.minPrice);
        if (req.query.maxPrice) filters.price.$lte = Number(req.query.maxPrice);
    }

    // Parse sort
    let sort: any = { createdAt: -1 };
    if (req.query.sortBy) {
        const parts = (req.query.sortBy as string).split(':');
        sort = { [parts[0]]: parts[1] === 'asc' ? 1 : -1 };
    }

    // Track user for analytics if available
    const userId = (req as any).user?._id;
    const sessionId = req.headers['x-session-id'] as string; // Optional client-side tracking

    const results = await searchService.search(query, page, limit, filters, sort, userId, sessionId);

    res.json(ApiResponse.success("Search results retrieved successfully", {
        products: results.products,
        pagination: {
            page,
            limit,
            total: results.total,
            pages: Math.ceil(results.total / limit)
        }
    }));
});

// 📈 GET Trending Searches
export const getTrendingSearches = catchAsync(async (req: Request, res: Response) => {
    const limitStr = req.query.limit as string;
    const limit = limitStr ? parseInt(limitStr, 10) : 10;

    const trending = await searchService.getTrending(limit);

    res.json(ApiResponse.success("Trending searches retrieved successfully", { trending }));
});
