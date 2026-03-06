import mongoose, { Schema, Document, Types } from 'mongoose';
import { Permission } from '../../../types/permissions';

export interface IAdminRole extends Document {
    _id: Types.ObjectId;
    name: string;
    description?: string;
    permissions: Permission[];
    isSystem: boolean; // System roles cannot be deleted
    createdAt: Date;
    updatedAt: Date;
}

const adminRoleSchema = new Schema<IAdminRole>({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    permissions: {
        type: [String],
        enum: Object.values(Permission),
        default: [],
    },
    isSystem: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

export default mongoose.model<IAdminRole>('AdminRole', adminRoleSchema);
