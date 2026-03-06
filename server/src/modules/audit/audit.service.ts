import AuditLog, { IAuditLog, AuditAction } from './models/audit-log.model';

export class AuditService {
    async logAction(data: {
        adminId: string;
        action: AuditAction | string;
        entity: string;
        entityId?: string;
        details?: any;
        ipAddress?: string;
        userAgent?: string;
    }): Promise<IAuditLog> {
        const log = new AuditLog(data);
        return await log.save();
    }

    async getLogs(filters: {
        adminId?: string;
        action?: string;
        entity?: string;
        startDate?: Date;
        endDate?: Date;
    }, page = 1, limit = 20): Promise<{
        logs: IAuditLog[];
        total: number;
        page: number;
        totalPages: number;
    }> {
        const query: any = {};

        if (filters.adminId) query.adminId = filters.adminId;
        if (filters.action) query.action = filters.action;
        if (filters.entity) query.entity = filters.entity;

        if (filters.startDate || filters.endDate) {
            query.createdAt = {};
            if (filters.startDate) query.createdAt.$gte = filters.startDate;
            if (filters.endDate) query.createdAt.$lte = filters.endDate;
        }

        const skip = (page - 1) * limit;

        const logsResult = await AuditLog.find(query)
            .sort({ createdAt: -1 })
            .populate('adminId', 'name email role adminLevel')
            .skip(skip)
            .limit(limit)
            .lean() as unknown as IAuditLog[];

        const total = await AuditLog.countDocuments(query);

        return {
            logs: logsResult,
            total,
            page,
            totalPages: Math.ceil(total / limit)
        };
    }

    async getLogById(id: string): Promise<IAuditLog | null> {
        return await AuditLog.findById(id).populate('adminId', 'name email role adminLevel');
    }
}
