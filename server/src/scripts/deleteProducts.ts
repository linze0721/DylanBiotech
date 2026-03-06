import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ProductModel from '../modules/products/models/product.model';
import ProductVariantModel from '../modules/products/models/product-variant.model';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech';

async function deleteAllProducts() {
    try {
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        console.log('🗑️  Deleting all products and variants...');
        await ProductModel.deleteMany({});
        await ProductVariantModel.deleteMany({});

        console.log('✅ Successfully deleted all products and variants');
        console.log('🔌 Closing database connection...');
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

deleteAllProducts();
