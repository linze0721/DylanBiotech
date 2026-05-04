import mongoose, { Document, Schema } from 'mongoose';

export enum NotificationType {
    ORDER_STATUS = 'ORDER_STATUS',
    PROMOTION = 'PROMOTION',
    SYSTEM = 'SYSTEM',
    ALERT = 'ALERT'
}

export interface INotification extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    message: string;
    type: NotificationType;
    isRead: boolean;
    link?: string;
    createdAt: Date;
    updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        message: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: Object.values(NotificationType),
            default: NotificationType.SYSTEM
        },
        isRead: {
            type: Boolean,
            default: false,
            index: true
        },
        link: {
            type: String
        }
    },
    {
        timestamps: true
    }
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
