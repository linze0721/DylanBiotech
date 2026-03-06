import mongoose, { Schema, Document } from 'mongoose';

export interface ILayoutSection {
    id: string; // Used by frontend for unique dnd-kit tracking
    type: string; // e.g. 'Hero', 'FeaturedProducts', 'BrandValues'
    props: Record<string, any>; // Flexible properties for the section
    active: boolean; // Is section currently visible to users
}

export interface ILayout extends Document {
    name: string; // e.g. 'homepage'
    sections: ILayoutSection[];
    createdAt: Date;
    updatedAt: Date;
}

const LayoutSectionSchema = new Schema({
    id: { type: String, required: true },
    type: { type: String, required: true },
    props: { type: Schema.Types.Mixed, default: {} },
    active: { type: Boolean, default: true }
}, { _id: false });

const LayoutSchema = new Schema<ILayout>({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    sections: [LayoutSectionSchema]
}, {
    timestamps: true
});

export default mongoose.model<ILayout>('Layout', LayoutSchema);
