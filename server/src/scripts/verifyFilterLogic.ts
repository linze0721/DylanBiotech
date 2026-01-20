import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { listProducts } from '../services/ProductService';
// Import models to ensure they are registered with Mongoose
import '../models/CategoryModel';
import '../models/TagCategory';

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

const verifyFilters = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log('Connected.');

        console.log('--- Testing Size Filter (L) ---');
        const sizeResults = await listProducts({ size: 'L' });
        console.log(`Found ${sizeResults.products.length} products.`);
        sizeResults.products.forEach((p: any) => {
            console.log(`- ${p.name}: Variants containing Size L: ${p.variants.some((v: any) => v.specifications?.Size === 'L')}`);
        });

        console.log('--- Testing Color Filter (Red) ---');
        const colorResults = await listProducts({ color: 'Red' });
        console.log(`Found ${colorResults.products.length} products.`);
        colorResults.products.forEach((p: any) => {
            console.log(`- ${p.name}: Variants containing Color Red: ${p.variants.some((v: any) => v.specifications?.Color === 'Red')}`);
        });

        console.log('--- Testing Invalid Filter (Size XXXL) ---');
        const invalidResults = await listProducts({ size: 'XXXL' });
        console.log(`Found ${invalidResults.products.length} products (Expected 0).`);

        process.exit(0);

    } catch (error) {
        console.error('Error verifying filters:', error);
        process.exit(1);
    }
};

verifyFilters();
