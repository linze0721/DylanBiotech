import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './modules/products/models/product.model';
import ProductVariant from './modules/products/models/product-variant.model';
import Category from './modules/categories/models/category.model';
import TagCategory from './modules/tag-categories/models/tag-category.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dylan-biotech';

// ONN Polo Product Data
const onnPoloProduct = {
    name: 'ONN Men\'s Solid Regular Fit Polo',
    brand: 'ONN',
    description: 'Premium quality solid polo t-shirt for men featuring regular fit design, perfect for casual and semi-formal occasions. Made with superior fabric for all-day comfort.',
    price: 399,
    originalPrice: 999,
    discountPercentage: 60,
    stock: 0, // Total stock calculated from variants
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
            packer: 'Lux Industries Ltd, 39, K.K. Tagore St. Kol-700007, West Bengal, India. Consumer Complaint Contact: Ph: +91 33 4001 2001, E-mail: info@luxinnerwear.com',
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

// Variant specifications (same for all)
const variantSpecs = {
    material: '100% Cotton',
    pattern: 'Solid',
    fitType: 'Regular Fit',
    sleeveType: 'Half Sleeve',
    collarStyle: 'Button Down',
    length: 'Standard Length',
    countryOfOrigin: 'India'
};

// Variant configurations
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

async function seedOnnPolo() {
    try {
        console.log('🌱 Starting ONN Polo seeding...');

        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Find or create categories
        const menCategory = await Category.findOne({ name: 'Men', level: 0 }) ||
            await Category.create({ name: 'Men', slug: 'men', level: 0, isActive: true });

        const topwearCategory = await Category.findOne({ name: 'Topwear', level: 1, parent: menCategory._id }) ||
            await Category.create({ name: 'Topwear', slug: 'topwear', level: 1, parent: menCategory._id, isActive: true });

        const tshirtsCategory = await Category.findOne({ name: 'T-Shirts & Polos', level: 2, parent: topwearCategory._id }) ||
            await Category.create({ name: 'T-Shirts & Polos', slug: 't-shirts-polos', level: 2, parent: topwearCategory._id, isActive: true });

        console.log('✅ Categories ready');

        // Find or create tag categories
        const bestSellerTag = await TagCategory.findOne({ name: 'Best Seller' }) ||
            await TagCategory.create({ name: 'Best Seller', slug: 'best-seller', color: '#FFD700', icon: '⭐' });

        const newArrivalTag = await TagCategory.findOne({ name: 'New Arrivals' }) ||
            await TagCategory.create({ name: 'New Arrivals', slug: 'new-arrivals', color: '#FF6B6B', icon: '🆕' });

        console.log('✅ Tags ready');

        // Check if product already exists
        let product = await Product.findOne({ name: onnPoloProduct.name });

        if (product) {
            console.log('⚠️  Product already exists, deleting old data...');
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

        console.log(`✅ Product created: ${product.name}`);

        // Create all 30 variants
        const variants = [];
        let totalStock = 0;
        let variantCount = 0;

        for (const color of colors) {
            for (const size of sizes) {
                const stockAdjustment = Math.floor(Math.random() * 20) - 10; // Random -10 to +10
                const variantStock = Math.max(size.stock + stockAdjustment, 20); // Min 20 stock
                totalStock += variantStock;

                const variant = {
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
                };

                variants.push(variant);
                variantCount++;
            }
        }

        // Bulk insert variants
        await ProductVariant.insertMany(variants);
        console.log(`✅ Created ${variants.length} variants`);

        // Update product stock
        await Product.updateOne(
            { _id: product._id },
            { $set: { stock: totalStock } }
        );
        console.log(`✅ Updated product stock: ${totalStock}`);

        console.log('\n🎉 Seeding completed successfully!');
        console.log(`📦 Product: ${product.name}`);
        console.log(`🎨 Variants: ${variants.length} (${colors.length} colors × ${sizes.length} sizes)`);
        console.log(`📊 Total Stock: ${totalStock}`);
        console.log(`💰 Price: ₹${product.price} (${product.discountPercentage}% off from ₹${product.originalPrice})`);

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        throw error;
    } finally {
        await mongoose.connection.close();
        console.log('👋 Database connection closed');
    }
}

// Run seeder
seedOnnPolo()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
