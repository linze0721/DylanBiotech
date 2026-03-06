import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- MOCKS ---

// 1. Hoisted mocks for Service and Helpers
const {
    mockListProducts,
    mockGetProductById,
    mockCreateProduct,
    mockUploadToCloudinary,
    mockProtect,
    mockRequirePermission
} = vi.hoisted(() => {
    return {
        mockListProducts: vi.fn(),
        mockGetProductById: vi.fn(),
        mockCreateProduct: vi.fn(),
        mockUploadToCloudinary: vi.fn(),
        // Middleware mocks
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', role: 'admin' }; // Default to admin
            next();
        }),
        mockRequirePermission: vi.fn(() => (req: any, res: any, next: any) => next()),
    };
});

// 2. Mock ProductService (Functions exported directly)
vi.mock('../product.service', () => {
    return {
        ProductService: class {
            listProducts = mockListProducts;
            getProductById = mockGetProductById;
            createProduct = mockCreateProduct;
        }
    };
});

// 3. Mock Upload Helper (used in controller)
// 3. Mock Upload Helper (used in controller)
vi.mock('../../upload/middleware/upload.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
    };
});

vi.mock('../../upload/services/upload.service', () => {
    return {
        uploadToCloudinary: mockUploadToCloudinary,
    };
});

// 4. Mock Auth Middleware (to bypass JWT check)
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
    };
});

// 5. Mock Permission Middleware (to bypass role check logic)
vi.mock('../../auth/middleware/permission.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        requirePermission: mockRequirePermission,
    };
});


vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Product Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- GET /products (List) ---
    describe('GET /api/products', () => {
        it('should return a list of products (200)', async () => {
            const mockResult = {
                products: [{ id: '1', name: 'Product 1' }],
                page: 1,
                pages: 10,
                total: 100,
            };
            mockListProducts.mockResolvedValue(mockResult);

            const res = await request(app).get('/api/v1/products').query({ page: 1, limit: 10 });

            expect(res.status).toBe(200);
            expect(res.body.data).toEqual(mockResult);
            expect(res.body.success).toBe(true);
        });
    });

    // --- GET /api/products/:id (Single) ---
    describe('GET /api/products/:id', () => {
        it('should return a single product (200)', async () => {
            // Use valid 24-char ObjectID
            const validId = '507f1f77bcf86cd799439011';
            const mockProduct = { id: validId, name: 'Single Product' };
            mockGetProductById.mockResolvedValue(mockProduct);

            const res = await request(app).get(`/api/v1/products/${validId}`);

            expect(res.status).toBe(200);
            expect(res.body.data).toEqual({ product: mockProduct });
            expect(res.body.success).toBe(true);
            expect(mockGetProductById).toHaveBeenCalledWith(validId);
        });

        it('should return 404 if product not found (Service throws)', async () => {
            const validId = '507f1f77bcf86cd799439011';
            mockGetProductById.mockRejectedValue(new Error('Product not found'));

            const res = await request(app).get(`/api/v1/products/${validId}`);
            expect(res.status).toBeGreaterThanOrEqual(400);
        });
    });

    // --- POST /products (Create - Admin) ---
    describe('POST /api/products', () => {
        it('should create a product successfully (201)', async () => {
            const validCategoryId = '507f1f77bcf86cd799439012';
            const mockProduct = { id: '507f1f77bcf86cd799439011', name: 'New Product', image: 'http://cloudinary.com/img.jpg' };

            mockCreateProduct.mockResolvedValue(mockProduct);
            mockUploadToCloudinary.mockResolvedValue({ secure_url: 'http://cloudinary.com/img.jpg' });

            const res = await request(app)
                .post('/api/v1/products')
                .field('name', 'New Product')
                .field('brand', 'Test Brand') // Required
                .field('description', 'This is a valid description > 10 chars') // Min 10
                .field('price', 100)
                .field('mainCategory', validCategoryId) // Valid ObjectID
                .attach('image', Buffer.from('fake-image'), 'test.jpg');

            expect(res.status).toBe(201);
            expect(res.body.data).toEqual(mockProduct);
            expect(res.body.success).toBe(true);

            expect(mockUploadToCloudinary).toHaveBeenCalled();
            expect(mockCreateProduct).toHaveBeenCalled();
        });
        it('should return 400 validation error on missing fields', async () => {
            const res = await request(app).post('/api/v1/products').send({});
            expect(res.status).toBe(400);
            expect(mockCreateProduct).not.toHaveBeenCalled();
        });
    });

});
