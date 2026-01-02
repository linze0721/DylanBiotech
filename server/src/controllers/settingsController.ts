import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Settings from '../models/SettingsModel';

/**
 * @desc    Get all settings (Admin)
 * @route   GET /api/settings/admin
 * @access  Private/Admin
 */
export const getAdminSettings = asyncHandler(async (req: Request, res: Response) => {
    let settings = await Settings.findOne();

    if (!settings) {
        settings = await Settings.create({});
    }

    res.json(settings);
});

/**
 * @desc    Update settings (Admin)
 * @route   PUT /api/settings/admin
 * @access  Private/Admin
 */
export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
    const { payment, tax, shipping } = req.body;

    let settings = await Settings.findOne();

    if (!settings) {
        settings = await Settings.create({});
    }

    if (payment) {
        settings.payment = payment;
    }

    if (tax) {
        settings.tax = tax;
    }

    if (shipping) {
        settings.shipping = shipping;
    }

    const updatedSettings = await settings.save();
    res.json(updatedSettings);
});

/**
 * @desc    Get public settings (Client)
 * @route   GET /api/settings/public
 * @access  Public
 */
export const getPublicSettings = asyncHandler(async (req: Request, res: Response) => {
    const settings = await Settings.findOne();

    const publicConfig = {
        payment: {
            razorpay: {
                enabled: settings?.payment?.razorpay?.enabled || false,
                keyId: settings?.payment?.razorpay?.keyId || ''
                // Explicitly NOT returning keySecret
            }
        },
        tax: {
            rate: settings?.tax?.rate ?? 18,
            label: settings?.tax?.label || 'GST'
        },
        shipping: {
            standardCost: settings?.shipping?.standardCost ?? 50,
            freeShippingThreshold: settings?.shipping?.freeShippingThreshold ?? 500
        }
    };

    res.json(publicConfig);
});
