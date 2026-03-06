import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../modules/products/models/product.model';
import ProductVariant from '../modules/products/models/product-variant.model';
import Category from '../modules/categories/models/category.model';
import TagCategory from '../modules/tag-categories/models/tag-category.model';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech';

// Sample product data with realistic clothing items
const productTemplates = [
    {
        name: 'Premium Cotton T-Shirt',
        description: 'Soft, breathable 100% cotton t-shirt. Perfect for casual wear with a comfortable regular fit.',
        brand: 'StyleHub',
        price: 29.99,
        stock: 150,
        featured: true,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'M' },
            { name: 'Color', value: 'Navy Blue' },
        ],
        tagCategories: ['Flash Drops', 'Trending Now']
    },
    {
        name: 'Slim Fit Denim Jeans',
        description: 'Classic slim fit denim jeans with stretch fabric for all-day comfort. Features 5-pocket styling.',
        brand: 'DenimCo',
        price: 49.99,
        stock: 80,
        featured: true,
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: '32' },
            { name: 'Fit', value: 'Slim' },
        ],
        tagCategories: ['Trending Now']
    },
    {
        name: 'Floral Print Summer Dress',
        description: 'Elegant floral print dress with flowing fabric. Perfect for summer occasions and parties.',
        brand: 'FashionElla',
        price: 59.99,
        stock: 45,
        featured: true,
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'M' },
            { name: 'Pattern', value: 'Floral' },
        ],
        tagCategories: ['Flash Drops', 'Featured']
    },
    {
        name: 'Leather Jacket - Classic',
        description: 'Genuine leather jacket with zippered pockets. Timeless design with durable construction.',
        brand: 'UrbanStyle',
        price: 199.99,
        stock: 20,
        featured: false,
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'L' },
            { name: 'Color', value: 'Black' },
        ],
        tagCategories: ['Featured']
    },
    {
        name: 'Sports Training Shorts',
        description: 'Lightweight polyester shorts with moisture-wicking technology. Ideal for workouts and sports.',
        brand: 'ActiveFit',
        price: 24.99,
        stock: 120,
        featured: false,
        image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'L' },
            { name: 'Color', value: 'Black' },
        ],
        tagCategories: ['Flash Drops']
    },
    {
        name: 'Silk Saree - Traditional',
        description: 'Handwoven pure silk saree with intricate zari work. Perfect for weddings and festive occasions.',
        brand: 'TraditioNest',
        price: 149.99,
        stock: 15,
        featured: true,
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800',
        hasVariants: true,
        variants: [
            { name: 'Color', value: 'Red' },
            { name: 'Design', value: 'Zari Work' },
        ],
        tagCategories: ['Featured', 'Trending Now']
    },
    {
        name: 'Hoodie - Oversized',
        description: 'Cozy oversized hoodie with fleece lining. Features kangaroo pocket and adjustable hood.',
        brand: 'ComfortWear',
        price: 44.99,
        stock: 90,
        featured: false,
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'L' },
            { name: 'Color', value: 'Grey' },
        ],
        tagCategories: ['Flash Drops', 'Trending Now']
    },
    {
        name: 'Kids Graphic Print T-Shirt',
        description: 'Fun graphic print cotton t-shirt for kids. Soft fabric with vibrant colors that won\'t fade.',
        brand: 'KiddoStyle',
        price: 19.99,
        stock: 100,
        featured: false,
        image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: '10-12Y' },
            { name: 'Design', value: 'Superhero' },
        ],
        tagCategories: ['Flash Drops']
    },
    {
        name: 'Formal Blazer - Tailored',
        description: 'Professional tailored blazer with notch lapels. Perfect for business meetings and formal events.',
        brand: 'ExecutiveStyle',
        price: 129.99,
        stock: 35,
        featured: true,
        image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: '40' },
            { name: 'Color', value: 'Charcoal' },
        ],
        tagCategories: ['Featured']
    },
    {
        name: 'Yoga Pants - High Waist',
        description: 'Stretchy high-waist yoga pants with 4-way stretch fabric. Perfect for yoga and gym workouts.',
        brand: 'FitZone',
        price: 34.99,
        stock: 75,
        featured: false,
        image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'M' },
            { name: 'Color', value: 'Black' },
        ],
        tagCategories: ['Trending Now']
    },
    {
        name: 'Casual Sneakers',
        description: 'Comfortable canvas sneakers with rubber sole. Classic design suitable for everyday wear.',
        brand: 'FootComfort',
        price: 54.99,
        stock: 60,
        featured: false,
        image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'UK 9' },
            { name: 'Color', value: 'White' },
        ],
        tagCategories: ['New Arrivals']
    },
    {
        name: 'Linen Kurta Set',
        description: 'Comfortable linen kurta with matching pajama. Breathable fabric perfect for summer festivals.',
        brand: 'EthnicVibe',
        price: 79.99,
        stock: 40,
        featured: true,
        image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e5?w=800',
        hasVariants: true,
        variants: [
            { name: 'Size', value: 'L' },
            { name: 'Color', value: 'Cream' },
        ],
        tagCategories: ['Featured', 'New Arrivals']
    },
];

async function seedProducts() {
    try {
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Fetch all categories by level
        console.log('📦 Fetching categories and tags...');
        const l0Categories = await Category.find({ level: 0 }); // Parent categories
        const l1Categories = await Category.find({ level: 1 }); // Main categories
        const l2Categories = await Category.find({ level: 2 }); // Subcategories
        const tagCategories = await TagCategory.find();

        if (l0Categories.length === 0) {
            console.error('❌ No L0 categories found! Please seed categories first.');
            process.exit(1);
        }

        console.log(`✅ Found ${l0Categories.length} L0 categories`);
        console.log(`✅ Found ${l1Categories.length} L1 categories`);
        console.log(`✅ Found ${l2Categories.length} L2 categories`);
        console.log(`✅ Found ${tagCategories.length} tag categories`);

        // Clear existing products and variants
        console.log('🗑️  Clearing existing products...');
        await Product.deleteMany({});
        await ProductVariant.deleteMany({});
        console.log('✅ Cleared existing products');

        // Create products
        console.log('🌱 Seeding products...');
        let productCount = 0;
        let variantCount = 0;

        for (const template of productTemplates) {
            // Assign to random categories at each level
            const randomL0 = l0Categories[Math.floor(Math.random() * l0Categories.length)];

            // Find L1 categories that belong to this L0
            const l1ForThisL0 = l1Categories.filter(cat =>
                cat.parent && (cat.parent as mongoose.Types.ObjectId).toString() === (randomL0._id as mongoose.Types.ObjectId).toString()
            );

            // Find L2 categories
            let randomL1: typeof l1Categories[0] | null = null;
            let randomL2: typeof l2Categories[0] | null = null;

            if (l1ForThisL0.length > 0) {
                randomL1 = l1ForThisL0[Math.floor(Math.random() * l1ForThisL0.length)];

                // Find L2 categories that belong to this L1
                const l2ForThisL1 = l2Categories.filter(cat =>
                    cat.parent && randomL1 && (cat.parent as mongoose.Types.ObjectId).toString() === (randomL1._id as mongoose.Types.ObjectId).toString()
                );

                if (l2ForThisL1.length > 0) {
                    randomL2 = l2ForThisL1[Math.floor(Math.random() * l2ForThisL1.length)];
                }
            }

            // Get tag category IDs
            const tagCategoryIds: mongoose.Types.ObjectId[] = [];
            for (const tagName of template.tagCategories) {
                const tag = tagCategories.find(t => t.name === tagName);
                if (tag) {
                    tagCategoryIds.push(tag._id as mongoose.Types.ObjectId);
                }
            }

            // Calculate pricing with discounts for Flash Drops and Featured products
            const hasDiscount = template.tagCategories.includes('Flash Drops') || template.featured;
            const discountPercentage = hasDiscount ? Math.floor(Math.random() * 30) + 10 : 0; // 10-40% off
            const basePrice = template.price;

            // STRICT PRICING LOGIC:
            // originalPrice = basePrice (ALWAYS set for consistency)
            // price = basePrice * (1 - discount/100)
            const finalPrice = discountPercentage > 0
                ? Number((basePrice * (1 - discountPercentage / 100)).toFixed(2))
                : basePrice;

            // Create product
            const product = await Product.create({
                name: template.name,
                description: template.description,
                brand: template.brand,
                price: finalPrice, // Final discounted price
                originalPrice: basePrice, // Base price before discount
                discountPercentage: discountPercentage > 0 ? discountPercentage : undefined,
                stock: template.stock,
                mainCategory: randomL0._id,
                subCategory: randomL1?._id || null,
                childCategory: randomL2?._id || null,
                tagCategories: tagCategoryIds,
                featured: template.featured,
                image: template.image,
            });

            productCount++;
            const categoryPath = [
                randomL0.name,
                randomL1?.name,
                randomL2?.name
            ].filter(Boolean).join(' > ');
            console.log(`  ✓ Created: ${product.name} (${categoryPath})`);

            // Create variants if applicable
            if (template.hasVariants && template.variants) {
                for (let i = 0; i < template.variants.length; i++) {
                    const variantData = template.variants[i];

                    // Variants can have different discounts
                    const variantDiscount = Math.random() > 0.5 ? Math.floor(Math.random() * 25) + 5 : 0; // 5-30% off
                    const variantBasePrice = Number((template.price * 1.1).toFixed(2)); // Slightly higher than base

                    // STRICT PRICING LOGIC FOR VARIANTS:
                    const variantFinalPrice = variantDiscount > 0
                        ? Number((variantBasePrice * (1 - variantDiscount / 100)).toFixed(2))
                        : variantBasePrice;

                    const variant = await ProductVariant.create({
                        product: product._id,
                        name: `${variantData.name}: ${variantData.value}`,
                        sku: `${product._id.toString().slice(-8)}-V${i + 1}`,
                        price: variantFinalPrice, // Final discounted price
                        originalPrice: variantBasePrice, // Base price
                        discountPercentage: variantDiscount > 0 ? variantDiscount : undefined,
                        stock: Math.floor(template.stock / 2),
                        attributes: {
                            [variantData.name]: variantData.value
                        },
                        image: template.image, // Use product image for variant
                    });
                    variantCount++;
                }
                console.log(`    ↳ Added ${template.variants.length} variants`);
            }
        }

        console.log('\n🎉 Seeding completed successfully!');
        console.log(`📊 Summary:`);
        console.log(`   - Products created: ${productCount}`);
        console.log(`   - Variants created: ${variantCount}`);
        console.log(`   - L0 categories: ${l0Categories.length}`);
        console.log(`   - L1 categories: ${l1Categories.length}`);
        console.log(`   - L2 categories: ${l2Categories.length}`);

    } catch (error) {
        console.error('❌ Error seeding products:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
        process.exit(0);
    }
}

// Run the seed function
seedProducts();
