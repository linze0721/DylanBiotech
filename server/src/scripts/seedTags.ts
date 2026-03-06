import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TagCategory from '../modules/tag-categories/models/tag-category.model';
import connectDB from '../modules/core/config/db.config';

dotenv.config();

const tagCategories = [
    { name: 'Flash Drops', description: 'Limited time exclusive drops', isActive: true, slug: 'flash-drops' },
    { name: 'Trending Now', description: 'Most popular items currently', isActive: true, slug: 'trending-now' },
    { name: 'New Arrivals', description: 'Latest additions to the store', isActive: true, slug: 'new-arrivals' },
    { name: 'Featured', description: 'Curated featured products', isActive: true, slug: 'featured' }
];

const seedTags = async () => {
    try {
        await connectDB();

        console.log('🗑️  Clearing existing tag categories...');
        await TagCategory.deleteMany({});

        console.log('🌱 Seeding tag categories...');
        const createdTags = await TagCategory.insertMany(tagCategories);

        console.log(`✅ Created ${createdTags.length} tag categories:`);
        createdTags.forEach(tag => console.log(`   - ${tag.name}`));

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding tags:', error);
        process.exit(1);
    }
};

if (require.main === module) {
    seedTags();
}

export default seedTags;
