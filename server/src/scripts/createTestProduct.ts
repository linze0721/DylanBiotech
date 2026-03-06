import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ProductModel from '../modules/products/models/product.model';
import CategoryModel from '../modules/categories/models/category.model';
import path from 'path';

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

const createTestProduct = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log('Connected.');

        // Find a valid Main Category (Men)
        const mainCat = await CategoryModel.findOne({ name: 'Men' });

        if (!mainCat) {
            console.error('Category "Men" not found. Cannot create product.');
            process.exit(1);
        }

        const productData = {
            name: 'Test Filter Tee',
            brand: 'TestBrand',
            description: 'Test product for filtering',
            price: 29,
            stock: 100,
            mainCategory: mainCat._id,
            isActive: true,
            variants: [
                {
                    name: 'Color Red Size L',
                    price: 29,
                    stock: 50,
                    specifications: {
                        Color: 'Red',
                        Size: 'L'
                    }
                },
                {
                    name: 'Color Blue Size M',
                    price: 29,
                    stock: 50,
                    specifications: {
                        Color: 'Blue',
                        Size: 'M'
                    }
                }
            ]
        };

        // Delete existing if any
        await ProductModel.deleteOne({ name: 'Test Filter Tee' });

        const product = await ProductModel.create(productData);
        console.log('Created Test Product:', product.name);
        console.log('Variants:', JSON.stringify(product.variants, null, 2));

        process.exit(0);

    } catch (error) {
        console.error('Error creating test product:', error);
        process.exit(1);
    }
};

createTestProduct();
