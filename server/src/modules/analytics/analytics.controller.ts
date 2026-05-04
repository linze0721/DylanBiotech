
import { Request, Response } from 'express';
import { AnalyticsService } from './analytics.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';

const analyticsService = new AnalyticsService();

/**
 * @desc    Get financial analytics (Revenue, Cost, Profit, Tax)
 * @route   GET /api/analytics/financial
 * @access  Private/Admin
 */
export const getFinancialStats = catchAsync(async (req: Request, res: Response) => {
    const period = (req.query.query as string) as 'daily' | 'weekly' | 'monthly' || 'monthly';
    const stats = await analyticsService.getFinancialStats(period);

    res.status(200).json(ApiResponse.success('Financial stats fetched successfully', {
        success: true,
        stats
    }));
});

export const getInventoryStats = catchAsync(async (req: Request, res: Response) => {
    const stats = await analyticsService.getInventoryAnalytics();
    res.status(200).json(ApiResponse.success('Inventory stats fetched successfully', {
        success: true,
        stats
    }));
});

export const getUserStats = catchAsync(async (req: Request, res: Response) => {
    const stats = await analyticsService.getUserAnalytics();
    res.status(200).json(ApiResponse.success('User analytics fetched successfully', {
        success: true,
        stats
    }));
});

export const getOrderOverviewStats = catchAsync(async (req: Request, res: Response) => {
    const stats = await analyticsService.getOrderOverview();
    res.status(200).json(ApiResponse.success('Order overview stats fetched successfully', {
        success: true,
        stats
    }));
});
