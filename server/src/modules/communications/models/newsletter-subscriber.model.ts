import { model, Schema, Document } from 'mongoose';

export interface INewsletterSubscriber extends Document {
    email: string;
    isActive: boolean;
    subscribedAt: Date;
    unsubscribedAt?: Date;
    source: string;
}

const newsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        subscribedAt: {
            type: Date,
            default: Date.now,
        },
        unsubscribedAt: {
            type: Date,
        },
        source: {
            type: String,
            default: 'website',
            enum: ['website', 'checkout', 'popup', 'admin'],
        },
    },
    {
        timestamps: true,
    }
);

newsletterSubscriberSchema.index({ email: 1 }, { unique: true });
newsletterSubscriberSchema.index({ isActive: 1 });

export const NewsletterSubscriber = model<INewsletterSubscriber>(
    'NewsletterSubscriber',
    newsletterSubscriberSchema
);
