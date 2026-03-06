import { Request, Response } from 'express';
import { AuditService } from './audit.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';

const auditService = new AuditService();

/**
 * @desc    Get all audit logs
 * @route   GET /api/audit
 * @access  Private/Super Admin
 */
export const getAuditLogs = catchAsync(async (req: Request, res: Response) => {
    const page = Number((req.query.page as string)) || 1;
    const limit = Number((req.query.limit as string)) || 20;

    const adminId = req.query.adminId as string;
    const action = req.query.action as string;
    const entity = req.query.entity as string;

    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (req.query.startDate) {
        startDate = new Date(req.query.startDate as string);
    }
    if (req.query.endDate) {
        endDate = new Date(req.query.endDate as string);
    }

    const result = await auditService.getLogs(
        { adminId, action, entity, startDate, endDate },
        page,
        limit
    );

    res.status(200).json(ApiResponse.success('Audit logs fetched successfully', result));
});

/**
 * @desc    Get audit log by ID
 * @route   GET /api/audit/:id
 * @access  Private/Super Admin
 */
export const getAuditLogById = catchAsync(async (req: Request, res: Response) => {
    const log = await auditService.getLogById(req.params.id as string);
    if (!log) {
        throw new AppError('Audit log not found', 404);
    }
    res.status(200).json(ApiResponse.success('Audit log fetched successfully', { log }));
});
