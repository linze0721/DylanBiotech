import { Request, Response, NextFunction } from 'express';
import { layoutService } from './layout.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';

export class LayoutController {
    /**
     * @route   GET /api/v1/layout/homepage
     * @desc    Get the dynamic homepage layout configuration
     * @access  Public
     */
    getHomepageLayout = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const layout = await layoutService.getHomepageLayout();

        res.status(200).json(
            ApiResponse.success('Homepage layout retrieved successfully', layout)
        );
    });

    /**
     * @route   PUT /api/v1/admin/layout/homepage
     * @desc    Update the homepage layout sections configuration
     * @access  Private/Admin
     */
    updateHomepageLayout = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const { sections } = req.body;

        if (!sections || !Array.isArray(sections)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sections array format'
            });
        }

        const layout = await layoutService.updateHomepageLayout(sections);

        res.status(200).json(
            ApiResponse.success('Homepage layout updated successfully', layout)
        );
    });
}

export const layoutController = new LayoutController();
