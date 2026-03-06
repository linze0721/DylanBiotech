import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import Product from '../modules/products/models/product.model';
import TagCategory from '../modules/tag-categories/models/tag-category.model';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const debugTags = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech');
        console.log('Connected to DB');

        const tags = await TagCategory.find({});
        console.log(`Found ${tags.length} tags:`);

        for (const tag of tags) {
            const productCount = await Product.countDocuments({ tagCategories: tag._id });
            const activeProductCount = await Product.countDocuments({ tagCategories: tag._id, isActive: true });
            console.log(`- Tag: "${tag.name}" (ID: ${tag._id})`);
            console.log(`  - Stored productCount: ${tag.productCount}`);
            console.log(`  - Actual products in DB: ${productCount} (Active: ${activeProductCount})`);

            // Check if there are products with this tag name string instead of ID (legacy data issue?)
            // const productsWithStringTag = await Product.countDocuments({ tagCategories: tag.name });
            // if (productsWithStringTag > 0) {
            //     console.log(`  ⚠️ Found ${productsWithStringTag} products using tag NAME instead of ID!`);
            // }
        }

        // Check for products with "Best Seller" or "Best Sellers" string in tagCategories
        const stringTags = await Product.find({
            tagCategories: { $elemMatch: { $type: "string" } }
        }).select('name tagCategories');

        if (stringTags.length > 0) {
            console.log('\n⚠️ Products with string tags found:');
            stringTags.forEach(p => {
                console.log(`- ${p.name}: ${JSON.stringify(p.tagCategories)}`);
            });
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

debugTags();
