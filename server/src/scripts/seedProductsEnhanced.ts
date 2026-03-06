import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../modules/products/models/product.model';
import ProductVariant from '../modules/products/models/product-variant.model';
import Category from '../modules/categories/models/category.model';
import TagCategory from '../modules/tag-categories/models/tag-category.model';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech';

// Enhanced product data with 50+ products
const productTemplates = [
    // Electronics & Gadgets
    { name: 'Wireless Bluetooth Headphones', description: 'Premium noise-canceling headphones with 30-hour battery life', brand: 'AudioTech', price: 129.99, stock: 45, featured: true, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Best Sellers', 'Featured'] },
    { name: 'Smart Watch Pro', description: 'Advanced fitness tracker with heart rate monitoring and GPS', brand: 'TechFit', price: 249.99, stock: 30, featured: true, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Crazy Deals', 'Best Sellers'] },
    { name: 'USB-C Hub Adapter', description: '7-in-1 multiport adapter with HDMI, USB 3.0, and SD card reader', brand: 'ConnectPro', price: 39.99, stock: 100, featured: false, image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },

    // Apparel
    { name: 'Premium Cotton T-Shirt', description: 'Soft, breathable 100% cotton t-shirt with regular fit', brand: 'StyleHub', price: 29.99, stock: 150, featured: true, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', hasVariants: true, variantCount: 6, tagCategories: ['Crazy Deals', 'Best Sellers'] },
    { name: 'Slim Fit Denim Jeans', description: 'Classic slim fit denim with stretch fabric for comfort', brand: 'DenimCo', price: 49.99, stock: 80, featured: true, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Best Sellers'] },
    { name: 'Leather Jacket Classic', description: 'Genuine leather jacket with zippered pockets', brand: 'UrbanStyle', price: 199.99, stock: 20, featured: false, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Featured'] },
    { name: 'Hoodie Oversized', description: 'Cozy oversized hoodie with fleece lining', brand: 'ComfortWear', price: 44.99, stock: 90, featured: false, image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Crazy Deals'] },
    { name: 'Floral Summer Dress', description: 'Elegant floral print dress perfect for summer', brand: 'FashionElla', price: 59.99, stock: 45, featured: true, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Featured', 'New Arrivals'] },

    // Sports & Fitness
    { name: 'Yoga Mat Premium', description: 'Extra thick non-slip yoga mat with carrying strap', brand: 'FitZone', price: 34.99, stock: 75, featured: false, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Best Sellers'] },
    { name: 'Running Shoes Pro', description: 'Lightweight running shoes with advanced cushioning', brand: 'RunFast', price: 89.99, stock: 60, featured: true, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', hasVariants: true, variantCount: 6, tagCategories: ['Crazy Deals', 'Best Sellers'] },
    { name: 'Resistance Bands Set', description: 'Set of 5 resistance bands with varying resistance levels', brand: 'ActiveFit', price: 24.99, stock: 120, featured: false, image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },

    // Home & Living  
    { name: 'Smart LED Bulb', description: 'WiFi-enabled color changing smart bulb', brand: 'SmartHome', price: 19.99, stock: 200, featured: false, image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Crazy Deals'] },
    { name: 'Ceramic Coffee Mug Set', description: 'Set of 4 handcrafted ceramic mugs', brand: 'HomeCraft', price: 29.99, stock: 85, featured: false, image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800', hasVariants: false, tagCategories: ['Featured'] },
    { name: 'Throw Pillow Covers', description: 'Set of 2 decorative pillow covers with zipper', brand: 'DecorPlus', price: 22.99, stock: 100, featured: false, image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2f2?w=800', hasVariants: true, variantCount: 4, tagCategories: ['New Arrivals'] },

    // Beauty & Personal Care
    { name: 'Essential Oil Diffuser', description: 'Ultrasonic aromatherapy diffuser with LED lights', brand: 'AromaZen', price: 34.99, stock: 70, featured: false, image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800', hasVariants: false, tagCategories: ['Best Sellers'] },
    { name: 'Facial Cleansing Brush', description: 'Electric facial cleansing brush with multiple speeds', brand: 'GlowCare', price: 44.99, stock: 55, featured: true, image: 'https://images.unsplash.com/photo-1596704017254-9b121068ec31?w=800', hasVariants: true, variantCount: 2, tagCategories: ['Crazy Deals'] },

    // More Products (35-50)
    { name: 'Portable Power Bank', description: '20000mAh fast charging portable charger', brand: 'PowerUp', price: 39.99, stock: 95, featured: false, image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Best Sellers'] },
    { name: 'Wireless Mouse', description: 'Ergonomic wireless mouse with 1600 DPI', brand: 'TechGear', price: 24.99, stock: 110, featured: false, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800', hasVariants: true, variantCount: 4, tagCategories: ['New Arrivals'] },
    { name: 'Laptop Stand Aluminum', description: 'Adjustable aluminum laptop stand with ventilation', brand: 'DeskPro', price: 54.99, stock: 65, featured: false, image: 'https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800', hasVariants: false, tagCategories: ['Featured'] },
    { name: 'Mechanical Keyboard', description: 'RGB backlit mechanical gaming keyboard', brand: 'GameKeys', price: 79.99, stock: 50, featured: true, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Crazy Deals', 'Best Sellers'] },
    { name: 'Webcam HD 1080p', description: 'Full HD webcam with built-in microphone', brand: 'VisionTech', price: 49.99, stock: 75, featured: false, image: 'https://images.unsplash.com/photo-1588519102116-4c7a21c6a3d4?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },

    { name: 'Insulated Water Bottle', description: '32oz stainless steel insulated water bottle', brand: 'HydroFlow', price: 29.99, stock: 140, featured: false, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Best Sellers'] },
    { name: 'Backpack Laptop', description: 'Anti-theft laptop backpack with USB charging port', brand: 'TravelPro', price: 64.99, stock: 80, featured: true, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Featured'] },
    { name: 'Sunglasses Polarized', description: 'UV protection polarized sunglasses', brand: 'SunStyle', price: 44.99, stock: 90, featured: false, image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Crazy Deals'] },
    { name: 'Phone Case Protective', description: 'Shockproof protective phone case', brand: 'GuardTech', price: 14.99, stock: 200, featured: false, image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800', hasVariants: true, variantCount: 6, tagCategories: ['New Arrivals'] },
    { name: 'Bluetooth Speaker', description: 'Portable waterproof Bluetooth speaker', brand: 'SoundWave', price: 59.99, stock: 70, featured: true, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Best Sellers', 'Crazy Deals'] },

    { name: 'Desk Lamp LED', description: 'Adjustable LED desk lamp with touch control', brand: 'BrightDesk', price: 34.99, stock: 85, featured: false, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', hasVariants: true, variantCount: 2, tagCategories: ['Featured'] },
    { name: 'Wall Clock Modern', description: 'Silent non-ticking wall clock 12 inch', brand: 'TimeStyle', price: 24.99, stock: 95, featured: false, image: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800', hasVariants: true, variantCount: 4, tagCategories: ['New Arrivals'] },
    { name: 'Canvas Tote Bag', description: 'Eco-friendly reusable canvas tote bag', brand: 'EcoCarry', price: 16.99, stock: 150, featured: false, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800', hasVariants: true, variantCount: 5, tagCategories: ['Best Sellers'] },
    { name: 'Planner Notebook', description: 'Hardcover weekly planner with goal setting pages', brand: 'OrganizePro', price: 19.99, stock: 120, featured: false, image: 'https://images.unsplash.com/photo-1517842536606-205b53a4c1f7?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Featured'] },
    { name: 'Pen Set Luxury', description: 'Set of 3 luxury ballpoint pens', brand: 'WritePro', price: 29.99, stock: 100, featured: false, image: 'https://images.unsplash.com/photo-1565020781870-8669aa2e3b9b?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },

    { name: 'Air Fryer Compact', description: '3.5L compact air fryer with digital display', brand: 'CookSmart', price: 79.99, stock: 45, featured: true, image: 'https://images.unsplash.com/photo-1585515320310-259814b8e478?w=800', hasVariants: false, tagCategories: ['Crazy Deals', 'Best Sellers'] },
    { name: 'Blender High Speed', description: '1000W high-speed blender with 6 blades', brand: 'BlendMaster', price: 69.99, stock: 55, featured: false, image: 'https://images.unsplash.com/photo-1585515320310-259814b8e478?w=800', hasVariants: true, variantCount: 2, tagCategories: ['Featured'] },
    { name: 'Electric Kettle', description: 'Stainless steel cordless electric kettle 1.7L', brand: 'QuickBoil', price: 39.99, stock: 90, featured: false, image: 'https://images.unsplash.com/photo-1624275155954-b0bbb7c0dd96?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Best Sellers'] },
    { name: 'Cutting Board Set', description: 'Set of 3 bamboo cutting boards', brand: 'ChefTools', price: 32.99, stock: 110, featured: false, image: 'https://images.unsplash.com/photo-1594994062541-1bd6b5aec4bd?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },
    { name: 'Kitchen Knife Set', description: '5-piece stainless steel knife set with block', brand: 'SharpEdge', price: 89.99, stock: 60, featured: true, image: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800', hasVariants: false, tagCategories: ['Featured'] },

    { name: 'Bath Towel Set', description: 'Set of 4 ultra-soft cotton bath towels', brand: 'SoftTouch', price: 44.99, stock: 85, featured: false, image: 'https://images.unsplash.com/photo-1600075143923-83f2e3c78b4e?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Best Sellers'] },
    { name: 'Shower Curtain', description: 'Waterproof fabric shower curtain with hooks', brand: 'BathEssentials', price: 22.99, stock: 120, featured: false, image: 'https://images.unsplash.com/photo-1620122682286-64ae96b2ff1f?w=800', hasVariants: true, variantCount: 5, tagCategories: ['New Arrivals'] },
    { name: 'Bathroom Scale Digital', description: 'Digital bathroom scale with LCD display', brand: 'HealthTrack', price: 29.99, stock: 95, featured: false, image: 'https://images.unsplash.com/photo-1565623006915-f8f91f097ae9?w=800', hasVariants: false, tagCategories: ['Featured'] },
    { name: 'Hair Dryer Professional', description: '1875W professional hair dryer with diffuser', brand: 'GlamStyle', price: 54.99, stock: 70, featured: true, image: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=800', hasVariants: true, variantCount: 2, tagCategories: ['Crazy Deals'] },
    { name: 'Electric Toothbrush', description: 'Rechargeable electric toothbrush with 3 modes', brand: 'DentaCare', price: 49.99, stock: 80, featured: false, image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Best Sellers'] },

    { name: 'Garden Hose 50ft', description: 'Expandable garden hose with spray nozzle', brand: 'GardenPro', price: 34.99, stock: 75, featured: false, image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },
    { name: 'Plant Pots Set', description: 'Set of 5 ceramic plant pots with drainage', brand: 'GreenThumb', price: 39.99, stock: 90, featured: false, image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Featured'] },
    { name: 'Garden Gloves', description: 'Durable gardening gloves with grip coating', brand: 'SafeGarden', price: 14.99, stock: 150, featured: false, image: 'https://images.unsplash.com/photo-1617220379040-f9c6c2d026c1?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Best Sellers'] },
    { name: 'Bird Feeder Hanging', description: 'Wooden hanging bird feeder with roof', brand: 'BirdLove', price: 24.99, stock: 100, featured: false, image: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },
    { name: 'Solar Garden Lights', description: 'Set of 8 solar-powered LED stakes', brand: 'SolarGlow', price: 44.99, stock: 85, featured: true, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', hasVariants: false, tagCategories: ['Crazy Deals', 'Featured'] },

    { name: 'Pet Food Bowl Set', description: 'Stainless steel pet food and water bowls', brand: 'PetCare', price: 19.99, stock: 140, featured: false, image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800', hasVariants: true, variantCount: 3, tagCategories: ['Best Sellers'] },
    { name: 'Dog Leash Retractable', description: '16ft retractable dog leash with brake', brand: 'WalkPro', price: 24.99, stock: 110, featured: false, image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800', hasVariants: true, variantCount: 4, tagCategories: ['Featured'] },
    { name: 'Cat Scratching Post', description: 'Tall sisal rope scratching post', brand: 'KittyPlay', price: 39.99, stock: 65, featured: false, image: 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=800', hasVariants: false, tagCategories: ['New Arrivals'] },
];

const colors = ['Black', 'White', 'Navy', 'Red', 'Blue', 'Grey', 'Green', 'Pink', 'Purple', 'Brown'];
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const materials = ['Cotton', 'Polyester', 'Leather', 'Silk', 'Denim', 'Wool'];

function generateVariants(baseProduct: typeof productTemplates[0], count: number, productId: mongoose.Types.ObjectId) {
    const variants = [];
    const usedCombinations = new Set<string>();
    const timestamp = Date.now();

    for (let i = 0; i < count; i++) {
        // Create unique SKU using product ID, variant index, and timestamp
        const uniqueSku = `${productId.toString().substring(0, 6).toUpperCase()}-${timestamp}-V${i + 1}`;
        const variant: any = {
            sku: uniqueSku,
            price: Math.round((baseProduct.price + (Math.random() * 20 - 10)) * 100) / 100, // ±$10 variation
            stock: Math.floor(baseProduct.stock / (count + 1)) + Math.floor(Math.random() * 20),
            attributes: {}
        };

        // Generate unique attribute combinations  
        let combination = '';
        let attempts = 0;

        do {
            variant.attributes = {};

            // Add color
            if (Math.random() > 0.3 || i < colors.length) {
                const colorIndex = i < colors.length ? i : Math.floor(Math.random() * colors.length);
                variant.attributes.Color = colors[colorIndex];
            }

            // Add size
            if (Math.random() > 0.4 || i < sizes.length) {
                const sizeIndex = Math.floor(Math.random() * sizes.length);
                variant.attributes.Size = sizes[sizeIndex];
            }

            // Add material occasionally
            if (Math.random() > 0.7) {
                const materialIndex = Math.floor(Math.random() * materials.length);
                variant.attributes.Material = materials[materialIndex];
            }

            combination = Object.entries(variant.attributes)
                .map(([k, v]) => `${k}:${v}`)
                .join('|');

            attempts++;
        } while (usedCombinations.has(combination) && attempts < 10);

        usedCombinations.add(combination);

        // Ensure at least one attribute
        if (Object.keys(variant.attributes).length === 0) {
            variant.attributes.Variant = `Option ${i + 1}`;
        }

        const attrString = Object.entries(variant.attributes)
            .map(([k, v]) => `${k}: ${v}`)
            .join(', ');
        variant.name = `${baseProduct.name} - ${attrString}`;

        variants.push(variant);
    }

    return variants;
}

async function seedEnhancedProducts() {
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

        console.log('🌱 Seeding 50+ products with variants...');
        let productCount = 0;
        let variantCount = 0;

        for (const template of productTemplates) {
            // Random category assignment
            const randomL0 = l0Categories[Math.floor(Math.random() * l0Categories.length)];
            const l1ForThisL0 = l1Categories.filter(cat =>
                cat.parent && (cat.parent as mongoose.Types.ObjectId).toString() === (randomL0._id as mongoose.Types.ObjectId).toString()
            );

            let randomL1 = l1ForThisL0.length > 0 ?
                l1ForThisL0[Math.floor(Math.random() * l1ForThisL0.length)] : null;

            let randomL2 = null;
            if (randomL1) {
                const l2ForThisL1 = l2Categories.filter(cat =>
                    cat.parent && (cat.parent as mongoose.Types.ObjectId).toString() === (randomL1!._id as mongoose.Types.ObjectId).toString()
                );
                randomL2 = l2ForThisL1.length > 0 ?
                    l2ForThisL1[Math.floor(Math.random() * l2ForThisL1.length)] : null;
            }

            // Get tag IDs
            const tagCategoryIds = template.tagCategories
                .map(tagName => tagCategories.find(t => t.name === tagName)?._id)
                .filter(Boolean) as mongoose.Types.ObjectId[];

            // Create product
            const product = await Product.create({
                name: template.name,
                description: template.description,
                brand: template.brand,
                price: template.price,
                stock: template.stock,
                mainCategory: randomL0._id,
                subCategory: randomL1?._id || null,
                childCategory: randomL2?._id || null,
                tagCategories: tagCategoryIds,
                featured: template.featured,
                image: template.image,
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

        console.log('\n🎉 Seeding completed successfully!');
        console.log(`📊 Summary:`);
        console.log(`   - Products created: ${productCount}`);
        console.log(`   - Variants created: ${variantCount}`);
        console.log(`   - Average variants per product: ${(variantCount / productCount).toFixed(1)}`);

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
seedEnhancedProducts();
