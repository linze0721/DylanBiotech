import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';
import mongoose from 'mongoose';
import Order from '../models/order.model';
import Product from '../../products/models/product.model';
import User from '../../users/models/user.model';
import Address from '../../users/models/address.model';

// We mock Auth Middleware to focus on Order <-> DB Integration
// We DO NOT mock Repositories or Models
vi.mock('../../auth/auth.middleware', () => ({
    protect: (req: any, res: any, next: any) => {
        req.user = {
            _id: '507f1f77bcf86cd799439014', // We will create this user in DB
            email: 'test@example.com',
            name: 'Integration User'
        };
        next();
    },
    isAdmin: (req: any, res: any, next: any) => next(),
    optionalProtect: (req: any, res: any, next: any) => next(),
}));

// Mock Email Service to avoid sending real emails
vi.mock('../../communications/services/email.service', () => ({
    sendEmail: vi.fn().mockResolvedValue(true),
}));

// Mock express-mongo-sanitize to avoid "Cannot set property query" error in tests
vi.mock('express-mongo-sanitize', () => ({
    default: () => (req: any, res: any, next: any) => next(),
}));

describe('Order Integration Tests (Real DB)', () => {
    let productId: string;
    let addressId: string;
    const userId = '507f1f77bcf86cd799439014';

    beforeEach(async () => {
        // 1. Create a Real User in the In-Memory DB
        await User.create({
            _id: userId,
            name: 'Integration User',
            email: 'test@example.com',
            password: 'password123',
            role: 'user'
        });

        // 2. Create Real Address (Required by Validation)
        const address = await Address.create({
            userId,
            name: 'Integration User',
            phone: '1234567890',
            street: '123 Test St',
            city: 'Test City',
            state: 'Test State',
            zipCode: '10001',
            country: 'Test Country',
            isDefault: true
        });
        addressId = address._id.toString();

        // 3. Create a Real Product in the In-Memory DB
        const product = await Product.create({
            name: 'Integration Test Product',
            brand: 'TestBrand',
            description: 'A test product',
            price: 100,
            stock: 50,
            mainCategory: new mongoose.Types.ObjectId(),
            isActive: true
        });
        productId = product._id.toString();
    });

    it('should Create an Order and Persist it to MongoDB', async () => {
        // Action: Post to API
        const res = await request(app).post('/api/v1/orders').send({
            items: [
                { productId: productId, quantity: 2 }
            ],
            addressId: addressId,
            paymentMethod: 'COD'
        });

        if (res.status !== 201) {
            console.error('Test Failed. Response:', JSON.stringify(res.body, null, 2));
        }

        // Assertion 1: API Response
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);

        // Assertion 2: Verify Order in MongoDB
        const orderInDb = await Order.findOne({ userId: userId });
        expect(orderInDb).toBeDefined();
        expect(orderInDb?.total).toBe(286); // 200 + 36 (18% tax) + 50 (shipping)
        expect(orderInDb?.items[0].product.toString()).toBe(productId);

        // Assertion 3: Verify Stock Reduction in MongoDB
        const productInDb = await Product.findById(productId);
        expect(productInDb?.stock).toBe(48); // 50 - 2
    });

    it('should Prevent Order if Stock is insufficient', async () => {
        // Try to order 100 items (Stock is 50)
        const res = await request(app).post('/api/v1/orders').send({
            items: [
                { productId: productId, quantity: 100 }
            ],
            addressId: addressId,
            paymentMethod: 'cod'
        });

        expect(res.status).toBe(400);

        // Verify no order created
        const orders = await Order.find({ userId });
        expect(orders.length).toBe(0);
    });
});
