import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../core/utils/catchAsync';
import { AppError } from '../core/errors/AppError';
import { uploadToCloudinary } from './services/upload.service';

/**
 * Handle generic image upload to Cloudinary.
 * Used by Admin panel components (e.g. Homepage Layout Builder)
 */
export const uploadImage = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
        return next(new AppError('Please provide an image file', 400));
    }

    // Default to 'general' folder if not specified
    const folder = req.body.folder || 'general';

    try {
        const result = await uploadToCloudinary(req.file.buffer, folder);

        res.status(200).json({
            status: 'success',
            data: {
                url: result.secure_url,
                public_id: result.public_id
            }
        });
    } catch (error) {
        return next(new AppError('Failed to upload image to Cloudinary', 500));
    }
});
