import { Request, Response } from 'express';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { searchService } from './search.service';

// 🌐 GET Global Search Suggestions
export const getSuggestions = catchAsync(async (req: Request, res: Response) => {
    const query = req.query.q as string;
    const limitStr = req.query.limit as string;
    const limit = limitStr ? parseInt(limitStr, 10) : 5;

    const suggestions = await searchService.getSuggestions(query, limit);

    res.json(ApiResponse.success("Search suggestions retrieved successfully", { suggestions }));
});
