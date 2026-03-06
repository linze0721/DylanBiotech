import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TagCategory from '../modules/tag-categories/models/tag-category.model';
import Product from '../modules/products/models/product.model';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/dylan-biotech';

async function fixNewArrivals() {
    try {
        console.log('🌱 Starting duplicate tag fix...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Find duplicate tags
        const singularTag = await TagCategory.findOne({ name: 'New Arrival' });
        const pluralTag = await TagCategory.findOne({ name: 'New Arrivals' });

        if (!singularTag) {
            console.log('ℹ️  "New Arrival" (singular) tag not found. Nothing to fix.');
            return;
        }

        console.log(`found singular tag: ${singularTag.name} (${singularTag._id})`);

        let targetTag = pluralTag;

        if (!targetTag) {
            console.log('ℹ️  "New Arrivals" (plural) tag not found. Renaming singular tag...');
            singularTag.name = 'New Arrivals';
            singularTag.slug = 'new-arrivals';
            await singularTag.save();
            console.log('✅ Renamed "New Arrival" to "New Arrivals".');
            return;
        }

        console.log(`found plural tag: ${targetTag.name} (${targetTag._id})`);

        // 2. Update products
        console.log(`🔄 Migrating products from tag "${singularTag.name}" (${singularTag._id}) to "${targetTag.name}" (${targetTag._id})...`);

        // Add new tag
        const addResult = await Product.updateMany(
            { tagCategories: singularTag._id },
            {
                $addToSet: { tagCategories: targetTag._id }
            }
        );
        console.log(`   Detailed Add: Matched ${addResult.matchedCount}, Modified ${addResult.modifiedCount}`);

        // Remove old tag
        const pullResult = await Product.updateMany(
            { tagCategories: singularTag._id },
            { $pull: { tagCategories: singularTag._id } }
        );
        console.log(`   Detailed Pull: Matched ${pullResult.matchedCount}, Modified ${pullResult.modifiedCount}`);

        // 3. Delete singular tag
        if (singularTag._id.toString() !== targetTag._id.toString()) {
            await TagCategory.deleteOne({ _id: singularTag._id });
            console.log('🗑️  Deleted "New Arrival" tag.');
        } else {
            console.log('⚠️  Singular and Plural tags are the same object? Skipping delete.');
        }

    } catch (error) {
        console.error('❌ Fix failed:', error);
    } finally {
        await mongoose.connection.close();
        console.log('👋 Database connection closed');
    }
}

fixNewArrivals();
