import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- HOISTED MOCKS to prevent ReferenceErrors ---
const {
    mockCreateCategory,
    mockGetAllCategories,
    mockGetCategoryBySlug,
    mockProtect,
    mockRequirePermission,
    mockUploadSingle
} = vi.hoisted(() => {
    return {
        mockCreateCategory: vi.fn(),
        mockGetAllCategories: vi.fn(),
        mockGetCategoryBySlug: vi.fn(),
        // Middleware mocks
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', role: 'admin' };
            next();
        }),
        mockRequirePermission: vi.fn(() => (req: any, res: any, next: any) => next()),
        // Mock upload middleware to do nothing but pass control
        mockUploadSingle: vi.fn(() => (req: any, res: any, next: any) => next())
    };
});

// --- MOCKS ---

// 1. Mock CategoryService
vi.mock('../category.service', () => {
    return {
        CategoryService: class {
            createCategory = mockCreateCategory;
            getAllCategories = mockGetAllCategories;
            getCategoryBySlug = mockGetCategoryBySlug;
        }
    };
});

// 2. Mock Auth Middleware
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
    };
});

// 3. Mock Permission Middleware
// 3. Mock Permission Middleware
vi.mock('../../auth/middleware/permission.middleware', () => {
    return {
        requirePermission: mockRequirePermission,
        requireSuperAdmin: vi.fn(() => (req: any, res: any, next: any) => next()),
        requireAnyPermission: vi.fn(() => (req: any, res: any, next: any) => next()),
        requireAllPermissions: vi.fn(() => (req: any, res: any, next: any) => next()),
    };
});

// 4. Mock Upload Middleware (Multer)
vi.mock('../../upload/middleware/upload.middleware', () => {
    return {
        upload: {
            single: mockUploadSingle,
            fields: vi.fn(() => (req: any, res: any, next: any) => next())
        },
    };
});

vi.mock('../../upload/services/upload.service', () => {
    return {
        uploadToCloudinary: vi.fn().mockResolvedValue({ secure_url: 'http://cloudinary.com/img.jpg' })
    };
});

vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Category Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- GET /categories ---
    describe('GET /api/categories', () => {
        it('should list all categories (200)', async () => {
            const mockCategories = [
                { _id: 'cat1', name: 'Electronics', slug: 'electronics' },
                { _id: 'cat2', name: 'Clothing', slug: 'clothing' }
            ];
            mockGetAllCategories.mockResolvedValue(mockCategories);

            const res = await request(app).get('/api/v1/categories');

            expect(res.status).toBe(200);
            expect(res.body.data).toEqual(mockCategories);
            expect(mockGetAllCategories).toHaveBeenCalled();
        });
    });

    // --- GET /categories/:slug ---
    describe('GET /api/categories/:slug', () => {
        it('should return category by slug (200)', async () => {
            const mockCategory = { _id: 'cat1', name: 'Electronics', slug: 'electronics' };
            mockGetCategoryBySlug.mockResolvedValue(mockCategory);

            const res = await request(app).get('/api/v1/categories/electronics');

            expect(res.status).toBe(200);
            expect(res.body.data).toEqual(mockCategory);
        });
    });

    // --- POST /categories (Admin) ---
    describe('POST /api/categories', () => {
        it('should create a new category (201)', async () => {
            const mockCategory = { _id: '507f1f77bcf86cd799439012', name: 'New Cat', slug: 'new-cat', image: 'http://cloudinary.com/img.jpg' };
            mockCreateCategory.mockResolvedValue(mockCategory);

            const res = await request(app).post('/api/v1/categories').send({
                name: 'New Cat',
                description: 'Description',
                isMain: true,
            });

            expect(res.status).toBe(201);
            expect(res.body.data).toEqual(mockCategory);
            expect(mockCreateCategory).toHaveBeenCalled();
        });
    });

});
