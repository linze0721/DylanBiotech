
import { Request, Response } from 'express';
import { AdminService } from './admin.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';

const adminService = new AdminService();

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
export const getDashboardStats = catchAsync(async (req: Request, res: Response) => {
  const stats = await adminService.getDashboardStats();

  res.status(200).json(ApiResponse.success('Admin stats fetched successfully', {
    success: true,
    stats
  }));
});
