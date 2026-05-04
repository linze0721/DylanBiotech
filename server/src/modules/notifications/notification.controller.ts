import { Request, Response } from 'express';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { Notification } from './models/notification.model';

// @desc    Get all notifications for logged in user
// @route   GET /api/v1/notifications
// @access  Private
export const getMyNotifications = catchAsync(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 20;
    const skip = (page - 1) * limit;

    const notifications = await Notification.find({ userId: (req as any).user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const unreadCount = await Notification.countDocuments({
        userId: (req as any).user._id,
        isRead: false
    });

    res.json(ApiResponse.success("Notifications retrieved successfully", {
        notifications,
        unreadCount
    }));
});

// @desc    Mark a notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
export const markAsRead = catchAsync(async (req: Request, res: Response) => {
    const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, userId: (req as any).user._id },
        { isRead: true },
        { new: true }
    );

    if (!notification) {
        return res.status(404).json({ success: false, message: "Notification not found", statusCode: 404 });
    }

    res.json(ApiResponse.success("Notification marked as read", { notification }));
});

// @desc    Mark all notifications as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
export const markAllAsRead = catchAsync(async (req: Request, res: Response) => {
    await Notification.updateMany(
        { userId: (req as any).user._id, isRead: false },
        { isRead: true }
    );

    res.json(ApiResponse.success("All notifications marked as read"));
});
