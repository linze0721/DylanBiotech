import { Request, Response } from 'express';
import Product from '../models/ProductModel';
import ProductVariant from '../models/ProductVariant';
import Category from '../models/CategoryModel';
import TagCategory from '../models/TagCategory';
import asyncHandler from '../middleware/asyncHandler';

// ONN Polo Product Data
const onnPoloProduct = {
    name: 'ONN Men\'s Solid Regular Fit Polo',
    brand: 'ONN',
    description: 'Premium quality solid polo t-shirt for men featuring regular fit design, perfect for casual and semi-formal occasions. Made with superior fabric for all-day comfort.',
    price: 399,
    originalPrice: 999,
    discountPercentage: 60,
    stock: 0,
    lowStockThreshold: 10,
    image: 'https://m.media-amazon.com/images/I/61YvZ5cO9HL._SX679_.jpg',
    images: [
        'https://m.media-amazon.com/images/I/61YvZ5cO9HL._SX679_.jpg',
        'https://m.media-amazon.com/images/I/71jN9fqVfyL._SX679_.jpg',
        'https://m.media-amazon.com/images/I/71LsQWq8aML._SX679_.jpg',
        'https://m.media-amazon.com/images/I/71rZXkX9ZpL._SX679_.jpg'
    ],
    isActive: true,
    featured: true,
    rating: 4.2,
    reviews: 1250,
    specifications: {
        additionalInfo: {
            manufacturer: 'Lux Industries Ltd, 39, K.K. Tagore St. Kol-700007, West Bengal, India. Consumer Complaint Contact: Ph: +91 33 4001 2001, E-mail: info@luxinnerwear.com, ONN',
            packer: 'Lux Industries Ltd, 39, K.K. Tagore St. Kol-700007, West Bengal, India',
            importer: 'Lux Industries Ltd, 39, K.K. Tagore St. Kol-700007, West Bengal, India',
            itemWeight: '400 g',
            dimensions: '22 x 18 x 2 cm',
            netQuantity: '1 Count',
            genericName: 'Polo'
        },
        keyFeatures: [
            'Machine wash',
            '100% cotton fabric for superior comfort',
            'Twill tape reinforcement on neck for enhanced style and durability',
            'Solid color design suitable for all occasions',
            'Regular fit for comfortable wear',
            'Button down collar style',
            'Premium quality stitching',
            'Skin-friendly and breathable fabric'
        ]
    }
};

const variantSpecs = {
    material: '100% Cotton',
    pattern: 'Solid',
    fitType: 'Regular Fit',
    sleeveType: 'Half Sleeve',
    collarStyle: 'Button Down',
    length: 'Standard Length',
    countryOfOrigin: 'India'
};

const colors = [
    { name: 'Purple', code: 'PUR', image: 'https://m.media-amazon.com/images/I/61YvZ5cO9HL._SX679_.jpg' },
    { name: 'Black Melange', code: 'BLM', image: 'https://m.media-amazon.com/images/I/71jN9fqVfyL._SX679_.jpg' },
    { name: 'Navy Blue', code: 'NAV', image: 'https://m.media-amazon.com/images/I/71LsQWq8aML._SX679_.jpg' },
    { name: 'White', code: 'WHT', image: 'https://m.media-amazon.com/images/I/71rZXkX9ZpL._SX679_.jpg' },
    { name: 'Red', code: 'RED', image: 'https://m.media-amazon.com/images/I/61YvZ5cO9HL._SX679_.jpg' },
    { name: 'Grey Melange', code: 'GRM', image: 'https://m.media-amazon.com/images/I/71jN9fqVfyL._SX679_.jpg' }
];

const sizes = [
    { name: 'S', chestSize: '90-95 Cms', stock: 50 },
    { name: 'M', chestSize: '95-100 Cms', stock: 75 },
    { name: 'L', chestSize: '100-105 Cms', stock: 100 },
    { name: 'XL', chestSize: '105-115 Cms', stock: 80 },
    { name: '2XL', chestSize: '115-125 Cms', stock: 60 }
];

export const seedOnnPolo = asyncHandler(async (req: Request, res: Response) => {
    try {
        // Find or create categories
        const menCategory = await Category.findOne({ name: 'Men', level: 0 }) ||
            await Category.create({ name: 'Men', slug: 'men', level: 0, isActive: true });

        const topwearCategory = await Category.findOne({ name: 'Topwear', level: 1, parent: menCategory._id }) ||
            await Category.create({ name: 'Topwear', slug: 'topwear', level: 1, parent: menCategory._id, isActive: true });

        const tshirtsCategory = await Category.findOne({ name: 'T-Shirts & Polos', level: 2, parent: topwearCategory._id }) ||
            await Category.create({ name: 'T-Shirts & Polos', slug: 't-shirts-polos', level: 2, parent: topwearCategory._id, isActive: true });

        // Find or create tag categories
        const bestSellerTag = await TagCategory.findOne({ name: 'Best Seller' }) ||
            await TagCategory.create({ name: 'Best Seller', slug: 'best-seller', color: '#FFD700', icon: '⭐' });

        const newArrivalTag = await TagCategory.findOne({ name: 'New Arrivals' }) ||
            await TagCategory.create({ name: 'New Arrivals', slug: 'new-arrivals', color: '#FF6B6B', icon: '🆕' });

        // Check if product already exists
        let product = await Product.findOne({ name: onnPoloProduct.name });

        if (product) {
            await ProductVariant.deleteMany({ product: product._id });
            await Product.deleteOne({ _id: product._id });
        }

        // Create product
        product = await Product.create({
            ...onnPoloProduct,
            mainCategory: menCategory._id,
            subCategory: topwearCategory._id,
            childCategory: tshirtsCategory._id,
            tagCategories: [bestSellerTag._id, newArrivalTag._id]
        });

        // Create variants
        const variants = [];
        let totalStock = 0;
        let variantCount = 0;

        for (const color of colors) {
            for (const size of sizes) {
                const stockAdjustment = Math.floor(Math.random() * 20) - 10;
                const variantStock = Math.max(size.stock + stockAdjustment, 20);
                totalStock += variantStock;

                variants.push({
                    product: product._id,
                    name: `${color.name} - ${size.name}`,
                    sku: `ONN-POLO-${color.code}-${size.name}`,
                    price: 399,
                    originalPrice: 999,
                    discountPercentage: 60,
                    stock: variantStock,
                    attributes: {
                        Color: color.name,
                        Size: size.name,
                        'Chest Size': size.chestSize
                    },
                    image: color.image,
                    images: [color.image],
                    tag: variantCount === 0 ? 'Best Seller' : variantCount < 5 ? 'Flash Drop' : 'None',
                    isActive: true,
                    specifications: variantSpecs
                });
                variantCount++;
            }
        }

        await ProductVariant.insertMany(variants);
        await Product.updateOne({ _id: product._id }, { $set: { stock: totalStock } });

        res.json({
            success: true,
            message: 'ONN Polo product seeded successfully!',
            data: {
                product: product.name,
                variants: variants.length,
                totalStock,
                price: product.price,
                discount: product.discountPercentage
            }
        });

    } catch (error) {
        console.error('Seeding error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to seed product',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
