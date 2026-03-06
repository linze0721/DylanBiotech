
import { Request, Response } from 'express';
import { SettingsService } from './settings.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';

const settingsService = new SettingsService();

/**
 * @desc    Get all settings (Admin)
 * @route   GET /api/settings/admin
 * @access  Private/Admin
 */
export const getAdminSettings = catchAsync(async (req: Request, res: Response) => {
    const settings = await settingsService.getSettings();
    res.status(200).json(ApiResponse.success('Settings fetched successfully', settings));
});

/**
 * @desc    Update settings (Admin)
 * @route   PUT /api/settings/admin
 * @access  Private/Admin
 */
export const updateSettings = catchAsync(async (req: Request, res: Response) => {
    const updatedSettings = await settingsService.updateSettings(req.body as any);
    res.status(200).json(ApiResponse.success('Settings updated successfully', updatedSettings));
});

/**
 * @desc    Get public settings (Client)
 * @route   GET /api/settings/public
 * @access  Public
 */
export const getPublicSettings = catchAsync(async (req: Request, res: Response) => {
    const publicConfig = await settingsService.getPublicSettings();
    res.status(200).json(ApiResponse.success('Public settings fetched successfully', publicConfig));
});
