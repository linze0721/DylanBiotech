import mongoose, { Schema, Document, Types } from 'mongoose';

export enum AuditAction {
    CREATE = 'CREATE',
    UPDATE = 'UPDATE',
    DELETE = 'DELETE',
    LOGIN = 'LOGIN',
    OTHER = 'OTHER',
}

export interface IAuditLog extends Document {
    _id: Types.ObjectId;
    adminId: Types.ObjectId; // Reference to User (Admin)
    action: AuditAction | string;
    entity: string; // e.g., 'Product', 'User', 'Settings'
    entityId?: Types.ObjectId | string;
    details?: any; // JSON object containing changes or additional info
    ipAddress?: string;
    userAgent?: string;
    createdAt: Date;
    updatedAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>({
    adminId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    action: {
        type: String,
        required: true,
    },
    entity: {
        type: String,
        required: true,
    },
    entityId: {
        type: Schema.Types.Mixed,
    },
    details: {
        type: Schema.Types.Mixed,
    },
    ipAddress: {
        type: String,
    },
    userAgent: {
        type: String,
    },
}, {
    timestamps: true,
});

// Index for faster queries on audit logs
auditLogSchema.index({ adminId: 1, createdAt: -1 });
auditLogSchema.index({ entity: 1, action: 1 });
auditLogSchema.index({ createdAt: -1 });

export default mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
