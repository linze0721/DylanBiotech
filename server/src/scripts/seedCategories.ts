import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import connectDB from '../modules/core/config/db.config';
import Category from '../modules/categories/models/category.model';
import Product from '../modules/products/models/product.model';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const seedCategories = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        // Clear existing data
        console.log('Clearing existing products and categories...');
        await Product.deleteMany({});
        await Category.deleteMany({});
        console.log('✅ Cleared existing data');

        // Create Level 0 (Parent) Categories
        const men = await Category.create({ name: 'Men', level: 0, isMain: true });
        const women = await Category.create({ name: 'Women', level: 0, isMain: true });
        const kids = await Category.create({ name: 'Kids', level: 0, isMain: true });
        console.log('✅ Created parent categories: Men, Women, Kids');

        // MEN Categories
        const menCategories = [
            { name: 'Topwear', subs: ['T-Shirts', 'Casual Shirts', 'Formal Shirts', 'Sweatshirts', 'Sweaters', 'Jackets', 'Blazers & Coats', 'Suits', 'Rain Jackets'] },
            { name: 'Indian & Festive Wear', subs: ['Kurtas & Kurta Sets', 'Sherwanis', 'Nehru Jackets', 'Dhotis'] },
            { name: 'Bottomwear', subs: ['Jeans', 'Casual Trousers', 'Formal Trousers', 'Shorts', 'Track Pants & Joggers'] },
            { name: 'Innerwear & Sleepwear', subs: ['Briefs & Trunks', 'Boxers', 'Vests', 'Sleepwear & Loungewear', 'Thermals'] },
            { name: 'Plus Size', subs: [] },
            { name: 'Footwear', subs: ['Casual Shoes', 'Sports Shoes', 'Formal Shoes', 'Sneakers', 'Sandals & Floaters', 'Flip Flops', 'Socks'] },
            { name: 'Personal Care & Grooming', subs: [] },
            { name: 'Sunglasses & Frames', subs: [] },
            { name: 'Watches', subs: [] },
            { name: 'Sports & Active Wear', subs: ['Sports Shoes', 'Sports Sandals', 'Active T-Shirts', 'Track Pants & Shorts', 'Tracksuits', 'Jackets & Sweatshirts', 'Sports Accessories', 'Swimwear'] },
            { name: 'Gadgets', subs: ['Smart Wearables', 'Fitness Gadgets', 'Headphones', 'Speakers'] },
            { name: 'Fashion Accessories', subs: ['Wallets', 'Belts', 'Perfumes & Body Mists', 'Trimmers', 'Deodorants', 'Ties, Cufflinks & Pocket Squares', 'Accessory Gift Sets', 'Caps & Hats', 'Mufflers, Scarves & Gloves', 'Phone Cases', 'Rings & Wristwear', 'Helmets'] },
            { name: 'Bags & Backpacks', subs: [] },
            { name: 'Luggages & Trolleys', subs: [] },
        ];

        for (const cat of menCategories) {
            const mainCat = await Category.create({ name: cat.name, parent: men._id, level: 1, isMain: false });
            for (const sub of cat.subs) {
                await Category.create({ name: sub, parent: mainCat._id, level: 2, isMain: false });
            }
        }
        console.log('✅ Created Men categories');

        // WOMEN Categories
        const womenCategories = [
            { name: 'Indian & Fusion Wear', subs: ['Kurtas & Suits', 'Kurtis, Tunics & Tops', 'Sarees', 'Ethnic Wear', 'Leggings, Salwars & Churidars', 'Skirts & Palazzos', 'Dress Materials', 'Lehenga Cholis', 'Dupattas & Shawls', 'Jackets'] },
            { name: 'Belts, Scarves & More', subs: [] },
            { name: 'Watches & Wearables', subs: [] },
            { name: 'Western Wear', subs: ['Dresses', 'Tops', 'Tshirts', 'Jeans', 'Trousers & Capris', 'Shorts & Skirts', 'Co-ords', 'Playsuits', 'Jumpsuits', 'Shrugs', 'Sweaters & Sweatshirts', 'Jackets & Coats', 'Blazers & Waistcoats'] },
            { name: 'Plus Size', subs: [] },
            { name: 'Maternity', subs: [] },
            { name: 'Sunglasses & Frames', subs: [] },
            { name: 'Footwear', subs: ['Flats', 'Casual Shoes', 'Heels', 'Boots', 'Sports Shoes & Floaters'] },
            { name: 'Sports & Active Wear', subs: ['Clothing', 'Footwear', 'Sports Accessories', 'Sports Equipment'] },
            { name: 'Lingerie & Sleepwear', subs: ['Bra', 'Briefs', 'Shapewear', 'Sleepwear & Loungewear', 'Swimwear', 'Camisoles & Thermals'] },
            { name: 'Beauty & Personal Care', subs: ['Makeup', 'Skincare', 'Premium Beauty', 'Lipsticks', 'Fragrances'] },
            { name: 'Gadgets', subs: ['Smart Wearables', 'Fitness Gadgets', 'Headphones', 'Speakers'] },
            { name: 'Jewellery', subs: ['Fashion Jewellery', 'Fine Jewellery', 'Earrings'] },
            { name: 'Backpacks', subs: [] },
            { name: 'Handbags, Bags & Wallets', subs: [] },
            { name: 'Luggages & Trolleys', subs: [] },
        ];

        for (const cat of womenCategories) {
            const mainCat = await Category.create({ name: cat.name, parent: women._id, level: 1, isMain: false });
            for (const sub of cat.subs) {
                await Category.create({ name: sub, parent: mainCat._id, level: 2, isMain: false });
            }
        }
        console.log('✅ Created Women categories');

        // KIDS Categories
        const kidsCategories = [
            { name: 'Boys Clothing', subs: ['T-Shirts', 'Shirts', 'Shorts', 'Jeans', 'Trousers', 'Clothing Sets', 'Ethnic Wear', 'Track Pants & Pyjamas', 'Jacket, Sweater & Sweatshirts', 'Party Wear', 'Innerwear & Thermals', 'Nightwear & Loungewear', 'Value Packs'] },
            { name: 'Girls Clothing', subs: ['Dresses', 'Tops', 'Tshirts', 'Clothing Sets', 'Lehenga choli', 'Kurta Sets', 'Party wear', 'Dungarees & Jumpsuits', 'Skirts & shorts', 'Tights & Leggings', 'Jeans, Trousers & Capris', 'Jacket, Sweater & Sweatshirts', 'Innerwear & Thermals', 'Nightwear & Loungewear', 'Value Packs'] },
            { name: 'Footwear', subs: ['Casual Shoes', 'Flipflops', 'Sports Shoes', 'Flats', 'Sandals', 'Heels', 'School Shoes', 'Socks'] },
            { name: 'Toys & Games', subs: ['Learning & Development', 'Activity Toys', 'Soft Toys', 'Action Figure / Play set'] },
            { name: 'Infants', subs: ['Bodysuits', 'Rompers & Sleepsuits', 'Clothing Sets', 'Tshirts & Tops', 'Dresses', 'Bottom wear', 'Winter Wear', 'Innerwear & Sleepwear', 'Infant Care'] },
            { name: 'Home & Bath', subs: [] },
            { name: 'Personal Care', subs: [] },
            { name: 'Kids Accessories', subs: ['Bags & Backpacks', 'Watches', 'Jewellery & Hair accessory', 'Sunglasses', 'Masks & Protective Gears', 'Caps & Hats'] },
            { name: 'Brands', subs: ['H&M', 'Max Kids', 'Pantaloons', 'United Colors of Benetton Kids', 'YK', 'U.S. Polo Assn. Kids', 'Mothercare', 'HRX'] },
        ];

        for (const cat of kidsCategories) {
            const mainCat = await Category.create({ name: cat.name, parent: kids._id, level: 1, isMain: false });
            for (const sub of cat.subs) {
                await Category.create({ name: sub, parent: mainCat._id, level: 2, isMain: false });
            }
        }
        console.log('✅ Created Kids categories');

        const totalCategories = await Category.countDocuments();
        console.log(`\n✅ Seeding complete! Created ${totalCategories} categories total.`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seedCategories();
