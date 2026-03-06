import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../modules/products/models/product.model';
import ProductVariant from '../modules/products/models/product-variant.model';
import Category from '../modules/categories/models/category.model';
import TagCategory from '../modules/tag-categories/models/tag-category.model';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech';

// Enhanced product data
const productTemplates = [
    // Electronics & Gadgets
    { name: 'Wireless Bluetooth Headphones', description: 'Premium noise-canceling headphones with 30-hour battery life', brand: 'AudioTech', price: 129.99, stock: 45, featured: true, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Best Sellers', 'Featured'], productType: 'physical' },
    { name: 'Smart Watch Pro', description: 'Advanced fitness tracker with heart rate monitoring and GPS', brand: 'TechFit', price: 249.99, stock: 30, featured: true, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Crazy Deals', 'Best Sellers'], productType: 'physical' },
    { name: 'USB-C Hub Adapter', description: '7-in-1 multiport adapter with HDMI, USB 3.0, and SD card reader', brand: 'ConnectPro', price: 39.99, stock: 100, featured: false, image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800', hasVariants: false, tagCategories: ['New Arrivals'], productType: 'physical' },

    // Apparel
    { name: 'Premium Cotton T-Shirt', description: 'Soft, breathable 100% cotton t-shirt with regular fit', brand: 'StyleHub', price: 29.99, stock: 150, featured: true, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', hasVariants: true, variantCount: 6, tagCategories: ['Crazy Deals', 'Best Sellers'], productType: 'physical' },
    { name: 'Slim Fit Denim Jeans', description: 'Classic slim fit denim with stretch fabric for comfort', brand: 'DenimCo', price: 49.99, stock: 80, featured: true, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Best Sellers'], productType: 'physical' },
    { name: 'Leather Jacket Classic', description: 'Genuine leather jacket with zippered pockets', brand: 'UrbanStyle', price: 199.99, stock: 20, featured: false, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Featured'], productType: 'physical' },
    { name: 'Hoodie Oversized', description: 'Cozy oversized hoodie with fleece lining', brand: 'ComfortWear', price: 44.99, stock: 90, featured: false, image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Crazy Deals'], productType: 'physical' },
    { name: 'Floral Summer Dress', description: 'Elegant floral print dress perfect for summer', brand: 'FashionElla', price: 59.99, stock: 45, featured: true, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Featured', 'New Arrivals'], productType: 'physical' },

    // Services
    { name: 'Web Development Consultation', description: '1-hour consultation for web development projects', brand: 'DevExperts', price: 150.00, stock: 999, featured: false, image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800', hasVariants: false, tagCategories: ['Best Sellers'], productType: 'service' },
    { name: 'SEO Audit', description: 'Comprehensive SEO audit for your website', brand: 'MarketingGurus', price: 299.99, stock: 999, featured: true, image: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=800', hasVariants: false, tagCategories: ['Featured'], productType: 'service' },

    // Digital Products
    { name: 'E-Book: Mastery of Coding', description: 'Complete guide to becoming a master coder', brand: 'CodeAcademy', price: 19.99, stock: 9999, featured: false, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', hasVariants: false, tagCategories: ['New Arrivals'], productType: 'digital', digitalFile: 'https://example.com/ebook-mastery.pdf' },

    // Sports & Fitness
    { name: 'Yoga Mat Premium', description: 'Extra thick non-slip yoga mat with carrying strap', brand: 'FitZone', price: 34.99, stock: 75, featured: false, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Best Sellers'], productType: 'physical' },
    { name: 'Running Shoes Pro', description: 'Lightweight running shoes with advanced cushioning', brand: 'RunFast', price: 89.99, stock: 60, featured: true, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', hasVariants: true, variantCount: 6, tagCategories: ['Crazy Deals', 'Best Sellers'], productType: 'physical' },
    { name: 'Resistance Bands Set', description: 'Set of 5 resistance bands with varying resistance levels', brand: 'ActiveFit', price: 24.99, stock: 120, featured: false, image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800', hasVariants: false, tagCategories: ['New Arrivals'], productType: 'physical' },

    // Home & Living  
    { name: 'Smart LED Bulb', description: 'WiFi-enabled color changing smart bulb', brand: 'SmartHome', price: 19.99, stock: 200, featured: false, image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Crazy Deals'], productType: 'physical' },
    { name: 'Ceramic Coffee Mug Set', description: 'Set of 4 handcrafted ceramic mugs', brand: 'HomeCraft', price: 29.99, stock: 85, featured: false, image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800', hasVariants: false, tagCategories: ['Featured'], productType: 'physical' },
    { name: 'Throw Pillow Covers', description: 'Set of 2 decorative pillow covers with zipper', brand: 'DecorPlus', price: 22.99, stock: 100, featured: false, image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2f2?w=800', hasVariants: true, variantCount: 4, tagCategories: ['New Arrivals'], productType: 'physical' },

    // Beauty & Personal Care
    { name: 'Essential Oil Diffuser', description: 'Ultrasonic aromatherapy diffuser with LED lights', brand: 'AromaZen', price: 34.99, stock: 70, featured: false, image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800', hasVariants: false, tagCategories: ['Best Sellers'], productType: 'physical' },
    { name: 'Facial Cleansing Brush', description: 'Electric facial cleansing brush with multiple speeds', brand: 'GlowCare', price: 44.99, stock: 55, featured: true, image: 'https://images.unsplash.com/photo-1596704017254-9b121068ec31?w=800', hasVariants: true, variantCount: 2, tagCategories: ['Crazy Deals'], productType: 'physical' },
];

const colors = ['Black', 'White', 'Navy', 'Red', 'Blue', 'Grey', 'Green', 'Pink', 'Purple', 'Brown'];
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const materials = ['Cotton', 'Polyester', 'Leather', 'Silk', 'Denim', 'Wool'];

interface VariantData {
    sku: string;
    price: number;
    stock: number;
    specifications: Record<string, string>;
    name?: string;
}

function generateVariants(baseProduct: { price: number; stock: number; name: string }, count: number, productId: mongoose.Types.ObjectId) {
    const variants: VariantData[] = [];
    const usedCombinations = new Set<string>();
    const timestamp = Date.now();

    for (let i = 0; i < count; i++) {
        // Create unique SKU using product ID, variant index, and timestamp
        const uniqueSku = `${productId.toString().substring(0, 6).toUpperCase()}-${timestamp}-V${i + 1}`;
        const variant: VariantData = {
            sku: uniqueSku,
            price: Math.round((baseProduct.price + (Math.random() * 20 - 10)) * 100) / 100, // ±$10 variation
            stock: Math.floor(baseProduct.stock / (count + 1)) + Math.floor(Math.random() * 20),
            specifications: {}
        };

        // Generate unique attribute combinations  
        let combination = '';
        let attempts = 0;

        do {
            variant.specifications = {};

            // Add color
            if (Math.random() > 0.3 || i < colors.length) {
                const colorIndex = i < colors.length ? i : Math.floor(Math.random() * colors.length);
                variant.specifications.Color = colors[colorIndex];
            }

            // Add size
            if (Math.random() > 0.4 || i < sizes.length) {
                const sizeIndex = Math.floor(Math.random() * sizes.length);
                variant.specifications.Size = sizes[sizeIndex];
            }

            // Add material occasionally
            if (Math.random() > 0.7) {
                const materialIndex = Math.floor(Math.random() * materials.length);
                variant.specifications.Material = materials[materialIndex];
            }

            combination = Object.entries(variant.specifications)
                .map(([k, v]) => `${k}:${v}`)
                .join('|');

            attempts++;
        } while (usedCombinations.has(combination) && attempts < 10);

        usedCombinations.add(combination);

        // Ensure at least one attribute
        if (Object.keys(variant.specifications).length === 0) {
            variant.specifications.Variant = `Option ${i + 1}`;
        }

        const attrString = Object.entries(variant.specifications)
            .map(([k, v]) => `${k}: ${v}`)
            .join(', ');
        variant.name = `${baseProduct.name} - ${attrString}`;

        variants.push(variant);
    }

    return variants;
}

async function seedFinalProducts() {
    try {
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Fetch categories and tags
        console.log('📦 Fetching categories and tags...');
        const l0Categories = await Category.find({ level: 0 });
        const l1Categories = await Category.find({ level: 1 });
        const l2Categories = await Category.find({ level: 2 });
        const tagCategories = await TagCategory.find();

        if (l0Categories.length === 0) {
            console.error('❌ No categories found! Please seed categories first.');
            process.exit(1);
        }

        console.log(`✅ Found ${l0Categories.length} L0, ${l1Categories.length} L1, ${l2Categories.length} L2 categories`);
        console.log(`✅ Found ${tagCategories.length} tag categories`);

        // Clear existing
        console.log('🗑️  Clearing existing products...');
        await Product.deleteMany({});
        await ProductVariant.deleteMany({});
        console.log('✅ Cleared existing products');

        console.log('🌱 Seeding products with variants...');
        let productCount = 0;
        let variantCount = 0;

        for (const template of productTemplates) {
            // Random category assignment for physical products
            let randomL0: typeof l0Categories[0] | null = null;
            let randomL1: typeof l1Categories[0] | null = null;
            let randomL2: typeof l2Categories[0] | null = null;

            if (template.productType === 'physical') {
                randomL0 = l0Categories[Math.floor(Math.random() * l0Categories.length)];
                const l1ForThisL0 = l1Categories.filter(cat =>
                    cat.parent && (cat.parent as mongoose.Types.ObjectId).toString() === (randomL0!._id as mongoose.Types.ObjectId).toString()
                );

                randomL1 = l1ForThisL0.length > 0 ?
                    l1ForThisL0[Math.floor(Math.random() * l1ForThisL0.length)] : null;

                if (randomL1) {
                    const l2ForThisL1 = l2Categories.filter(cat =>
                        cat.parent && (cat.parent as mongoose.Types.ObjectId).toString() === (randomL1!._id as mongoose.Types.ObjectId).toString()
                    );
                    randomL2 = l2ForThisL1.length > 0 ?
                        l2ForThisL1[Math.floor(Math.random() * l2ForThisL1.length)] : null;
                }
            } else {
                // Keep services/digital separate if possible, or just assign random
                randomL0 = l0Categories[0];
            }

            // Get tag IDs
            const tagCategoryIds = template.tagCategories
                ?.map(tagName => tagCategories.find(t => t.name === tagName)?._id)
                .filter(Boolean) as mongoose.Types.ObjectId[] || [];

            // Create product
            const product = await Product.create({
                name: template.name,
                description: template.description,
                brand: template.brand,
                price: template.price,
                stock: template.stock,
                mainCategory: randomL0?._id,
                subCategory: randomL1?._id || null,
                childCategory: randomL2?._id || null,
                tagCategories: tagCategoryIds,
                featured: template.featured,
                image: template.image,
                productType: template.productType || 'physical',
                digitalFile: (template as any).digitalFile,
                isActive: true
            });

            productCount++;
            console.log(`  ✓ Created: ${product.name}`);

            // Create variants
            if (template.hasVariants && template.variantCount) {
                const variants = generateVariants(template, template.variantCount, product._id as mongoose.Types.ObjectId);

                for (const variantData of variants) {
                    await ProductVariant.create({
                        product: product._id,
                        ...variantData,
                    });
                    variantCount++;
                }
                console.log(`    ↳ Added ${template.variantCount} variants`);
            }
        }

        // ==========================================
        // ADD SPECIAL MATRIX PRODUCT (Visual Test)
        // ==========================================
        console.log('  🌱 Creating Special Matrix Product...');
        const matrixProductData = {
            name: 'Classic Basic Tee (Matrix Test)',
            description: 'A perfect example of all color/size combinations. Great for testing grid views.',
            brand: 'BasicLife',
            price: 25.00,
            stock: 500,
            featured: true,
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', // Basic Tee
            productType: 'physical'
        };

        const randomL0 = l0Categories.find(c => c.name === 'Men') || l0Categories[0];
        // Try to find a sensible subcategory
        const l1 = await Category.findOne({ parent: randomL0._id });

        const matrixProduct = await Product.create({
            ...matrixProductData,
            mainCategory: randomL0._id,
            subCategory: l1?._id,
            isActive: true,
            tagCategories: []
        });
        productCount++;

        const matrixColors = ['White', 'Black', 'Heather Grey', 'Navy'];
        const matrixSizes = ['S', 'M', 'L', 'XL'];
        const colorImages: Record<string, string> = {
            'White': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
            'Black': 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800',
            'Heather Grey': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800',
            'Navy': 'https://images.unsplash.com/photo-1594938298603-c8148c47e9dd?w=800'
        };
        let matrixVariantCount = 0;

        for (const color of matrixColors) {
            for (const size of matrixSizes) {
                const timestamp = Date.now();
                const uniqueSku = `${matrixProduct._id.toString().substring(0, 6).toUpperCase()}-${timestamp}-M-${color.substring(0, 1)}${size}`;

                await ProductVariant.create({
                    product: matrixProduct._id,
                    name: `${matrixProduct.name} - ${color} / ${size}`,
                    sku: uniqueSku,
                    price: matrixProductData.price,
                    stock: 50,
                    specifications: {
                        Color: color,
                        Size: size
                    },
                    image: colorImages[color],
                    isActive: true
                });
                matrixVariantCount++;
            }
        }
        variantCount += matrixVariantCount;
        console.log(`  ✓ Created: ${matrixProduct.name}`);
        console.log(`    ↳ Added ${matrixVariantCount} variants (Full ${matrixColors.length}x${matrixSizes.length} Matrix)`);


        console.log('\n🎉 Seeding completed successfully!');
        console.log(`📊 Summary:`);
        console.log(`   - Products created: ${productCount}`);
        console.log(`   - Variants created: ${variantCount}`);
        console.log(`   - Average variants per product: ${(variantCount / (productCount || 1)).toFixed(1)}`);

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
seedFinalProducts();
