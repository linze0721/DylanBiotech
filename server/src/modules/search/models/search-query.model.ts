import mongoose, { Document, Schema } from 'mongoose';

export interface ISearchQuery extends Document {
    query: string;
    userId?: mongoose.Types.ObjectId;
    sessionId?: string;
    resultCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const searchQuerySchema = new Schema<ISearchQuery>(
    {
        query: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        sessionId: {
            type: String,
        },
        resultCount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for aggregating trending searches
searchQuerySchema.index({ query: 1 });
searchQuerySchema.index({ createdAt: -1 });

export const SearchQuery = mongoose.model<ISearchQuery>('SearchQuery', searchQuerySchema);
