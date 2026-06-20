import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- HOISTED MOCKS ---
const {
    mockOrderRepoCreate,
    mockOrderRepoFindByUser,
    mockOrderRepoFindById,
    mockOrderRepoFindOrderWithDetails,
    mockOrderRepoFindAllWithFilters,
    mockOrderRepoUpdate,
    mockProductRepoFindById,
    mockProductRepoUpdate,
    mockVariantRepoFindById,
    mockVariantRepoUpdate,
    mockValidateCoupon,
    mockIncrementUsage,
    mockSendEmail,
    mockProtect
} = vi.hoisted(() => {
    return {
        mockOrderRepoCreate: vi.fn(),
        mockOrderRepoFindByUser: vi.fn(),
        mockOrderRepoFindById: vi.fn(),
        mockOrderRepoFindOrderWithDetails: vi.fn(),
        mockOrderRepoFindAllWithFilters: vi.fn(),
        mockOrderRepoUpdate: vi.fn(),

        mockProductRepoFindById: vi.fn(),
        mockProductRepoUpdate: vi.fn(),

        mockVariantRepoFindById: vi.fn(),
        mockVariantRepoUpdate: vi.fn(),

        mockValidateCoupon: vi.fn(),
        mockIncrementUsage: vi.fn(),
        mockSendEmail: vi.fn(),

        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', email: 'test@example.com', name: 'Test User' };
            next();
        }),
    };
});

// --- MOCKS ---

// 1. Mock Repositories
vi.mock('../order.repository', () => {
    return {
        OrderRepository: class {
            create = mockOrderRepoCreate;
            findByUser = mockOrderRepoFindByUser;
            findById = mockOrderRepoFindById;
            findOrderWithDetails = mockOrderRepoFindOrderWithDetails;
            findAllWithFilters = mockOrderRepoFindAllWithFilters;
            update = mockOrderRepoUpdate;
        }
    };
});

vi.mock('../../products/product.repository', () => {
    return {
        ProductRepository: class {
            findById = mockProductRepoFindById;
            update = mockProductRepoUpdate;
        }
    };
});

vi.mock('../../products/product-variant.repository', () => {
    return {
        ProductVariantRepository: class {
            findById = mockVariantRepoFindById;
            update = mockVariantRepoUpdate;
        }
    };
});

// 2. Mock Services
vi.mock('../../promotions/coupon.service', () => {
    return {
        CouponService: class {
            validateCoupon = mockValidateCoupon;
            incrementUsage = mockIncrementUsage;
        }
    };
});

vi.mock('../../communications/services/email.service', () => {
    return {
        sendEmail: mockSendEmail.mockResolvedValue(true),
    };
});

vi.mock('../../communications/templates/email.templates', () => {
    return {
        generateOrderEmail: vi.fn().mockReturnValue('<html>Email</html>'),
    };
});

// 3. Mock Auth/Permissions
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
        isAdmin: vi.fn((req: any, res: any, next: any) => next()),
        optionalProtect: vi.fn((req: any, res: any, next: any) => next()),
    };
});

// 4. Mock Helpers
vi.mock('../../users/models/address.model', () => {
    return {
        default: {
            findOne: vi.fn().mockResolvedValue({
                _id: '507f1f77bcf86cd799439015',
                name: 'John Doe',
                street: '123 St',
                city: 'City',
                state: 'State',
                zipCode: '12345',
                country: 'Country'
            })
        }
    };
});

vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Order Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- POST /orders (Create) ---
    describe('POST /api/orders', () => {
        it('should create an order successfully (201)', async () => {
            const mockProduct = {
                _id: '507f1f77bcf86cd799439011',
                name: 'Test Product',
                price: 100,
                stock: 10,
                toObject: () => ({})
            };
            const mockOrder = {
                _id: '507f1f77bcf86cd799439013',
                total: 100,
                toObject: () => ({ _id: '507f1f77bcf86cd799439013' })
            };

            mockProductRepoFindById.mockResolvedValue(mockProduct);
            mockOrderRepoCreate.mockResolvedValue(mockOrder);
            mockProductRepoUpdate.mockResolvedValue({});

            const res = await request(app).post('/api/v1/orders').send({
                items: [{ productId: '507f1f77bcf86cd799439011', quantity: 1 }],
                addressId: '507f1f77bcf86cd799439015',
                paymentMethod: 'cod'
            });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(mockOrderRepoCreate).toHaveBeenCalled();
            expect(mockProductRepoUpdate).toHaveBeenCalled();
        });

        it('should return 400 if stock is insufficient', async () => {
            const mockProduct = {
                _id: '507f1f77bcf86cd799439011',
                stock: 0
            };
            mockProductRepoFindById.mockResolvedValue(mockProduct);

            const res = await request(app).post('/api/v1/orders').send({
                items: [{ productId: '507f1f77bcf86cd799439011', quantity: 1 }],
                addressId: '507f1f77bcf86cd799439015',
                paymentMethod: 'cod'
            });

            expect(res.status).toBe(400);
            expect(mockOrderRepoCreate).not.toHaveBeenCalled();
        });

        it('should return 400 or 404 if product not found', async () => {
            mockProductRepoFindById.mockResolvedValue(null);

            const res = await request(app).post('/api/v1/orders').send({
                items: [{ productId: '507f1f77bcf86cd799439011', quantity: 1 }],
                addressId: '507f1f77bcf86cd799439015',
                paymentMethod: 'cod'
            });

            expect(res.status).toBeGreaterThanOrEqual(400);
        });
    });

    // --- GET /orders (List) ---
    describe('GET /api/orders', () => {
        it('should list user orders (200)', async () => {
            const mockOrders = [{ id: '507f1f77bcf86cd799439013' }];
            mockOrderRepoFindByUser.mockResolvedValue({ orders: mockOrders, total: 1 });

            const res = await request(app).get('/api/v1/orders').query({ page: 1, limit: 10 });

            expect(res.status).toBe(200);
            expect(res.body.data.orders).toEqual(mockOrders);
            expect(mockOrderRepoFindByUser).toHaveBeenCalledWith('507f1f77bcf86cd799439014', 1, 10);
        });
    });

    // --- GET /orders/:id (Single) ---
    describe('GET /api/orders/:id', () => {
        it('should return single order (200)', async () => {
            const mockOrder = { _id: '507f1f77bcf86cd799439013', userId: '507f1f77bcf86cd799439014' };

            // findById called for auth check
            mockOrderRepoFindById.mockResolvedValue(mockOrder);
            // findOrderWithDetails called for result
            mockOrderRepoFindOrderWithDetails.mockResolvedValue(mockOrder);

            const res = await request(app).get('/api/v1/orders/507f1f77bcf86cd799439013');

            expect(res.status).toBe(200);
            expect(res.body.data.order).toEqual(mockOrder);
        });

        it('should return 404 if order not found', async () => {
            mockOrderRepoFindById.mockResolvedValue(null);

            const res = await request(app).get('/api/v1/orders/507f1f77bcf86cd799439999');

            expect(res.status).toBe(404);
        });
    });

    // --- GET /orders/admin/all (Admin List) ---
    describe('GET /api/orders/admin/all', () => {
        it('should filter all orders by status query (Admin)', async () => {
            const mockOrders = [{ id: '507f1f77bcf86cd799439013', status: 'Shipped' }];
            mockOrderRepoFindAllWithFilters.mockResolvedValue({ orders: mockOrders, total: 1 });

            const res = await request(app)
                .get('/api/v1/orders/admin/all')
                .query({ page: 1, limit: 10, status: 'Shipped' });

            expect(res.status).toBe(200);
            expect(res.body.data.orders).toEqual(mockOrders);
            expect(mockOrderRepoFindAllWithFilters).toHaveBeenCalledWith({ status: 'Shipped' }, 1, 10);
        });
    });

    // --- PUT /status ---
    describe('PUT /api/orders/:id/status', () => {
        it('should update order status (Admin)', async () => {
            const mockOrder = { _id: '507f1f77bcf86cd799439013', status: 'pending', statusHistory: [] };
            mockOrderRepoFindById.mockResolvedValue(mockOrder);
            mockOrderRepoUpdate.mockResolvedValue(mockOrder);

            const res = await request(app).put('/api/v1/orders/507f1f77bcf86cd799439013/status').send({
                status: 'shipped',
                trackingNumber: '123'
            });

            expect(res.status).toBe(200);
            expect(mockOrderRepoUpdate).toHaveBeenCalled();
        });
    });

    // --- PUT /cancel ---
    describe('PUT /api/orders/:id/cancel', () => {
        it('should cancel order and restore stock', async () => {
            const mockOrder = {
                _id: '507f1f77bcf86cd799439013',
                status: 'pending',
                userId: '507f1f77bcf86cd799439014',
                items: [{ product: '507f1f77bcf86cd799439011', quantity: 2 }],
                statusHistory: []
            };
            mockOrderRepoFindById.mockResolvedValue(mockOrder);
            mockOrderRepoUpdate.mockResolvedValue(mockOrder);
            mockProductRepoUpdate.mockResolvedValue({});

            const res = await request(app).put('/api/v1/orders/507f1f77bcf86cd799439013/cancel').send({
                reason: 'Changed mind'
            });

            expect(res.status).toBe(200);
            expect(mockOrderRepoUpdate).toHaveBeenCalled();
            expect(mockProductRepoUpdate).toHaveBeenCalled();
        });
    });

});
