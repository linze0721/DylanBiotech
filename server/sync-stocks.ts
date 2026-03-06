import 'dotenv/config';
import mongoose from 'mongoose';
import { ProductService } from './src/modules/products/product.service';
import ProductModel from './src/modules/products/models/product.model';

async function syncAll() {
    await mongoose.connect(process.env.MONGO_URI || '');
    console.log('Connected to DB');
    const service = new ProductService();

    const products = await ProductModel.find({});
    console.log(`Found ${products.length} products to check...`);

    for (const p of products) {
        try {
            await service.syncProductStock(p._id.toString());
            console.log(`Synced stock for product: ${p.name}`);
        } catch (e) {
            console.error(`Error syncing ${p.name}:`, e);
        }
    }

    console.log('Done syncing all products.');
    process.exit(0);
}

syncAll();
