import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AnalyticsService } from '../services/AnalyticsService';

const analyticsService = new AnalyticsService();

/**
 * @desc    Get financial analytics (Revenue, Cost, Profit, Tax)
 * @route   GET /api/analytics/financial
 * @access  Private/Admin
 */
export const getFinancialStats = asyncHandler(
    async (req: Request, res: Response) => {
        const period = req.query.period as 'daily' | 'weekly' | 'monthly' || 'monthly';
        const stats = await analyticsService.getFinancialStats(period);

        res.json({
            success: true,
            stats,
        });
    }
);
export const getInventoryStats = asyncHandler(
    async (req: Request, res: Response) => {
        const stats = await analyticsService.getInventoryAnalytics();
        res.json({
            success: true,
            stats,
        });
    }
);
