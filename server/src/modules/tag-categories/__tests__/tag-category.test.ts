import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- MOCKS ---

// 1. Hoisted mocks
const {
    mockCreateTag,
    mockGetAllTags,
    mockGetTagBySlug,
    mockUpdateTag,
    mockDeleteTag,
    mockUploadToCloudinary,
    mockProtect,
    mockRequirePermission
} = vi.hoisted(() => {
    return {
        mockCreateTag: vi.fn(),
        mockGetAllTags: vi.fn(),
        mockGetTagBySlug: vi.fn(),
        mockUpdateTag: vi.fn(),
        mockDeleteTag: vi.fn(),
        mockUploadToCloudinary: vi.fn(),
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', role: 'admin' };
            next();
        }),
        mockRequirePermission: vi.fn(() => (req: any, res: any, next: any) => next()),
    };
});

// 2. Mock TagCategoryService
vi.mock('../tag-category.service', () => {
    return {
        TagCategoryService: class {
            createTag = mockCreateTag;
            getAllTags = mockGetAllTags;
            getTagBySlug = mockGetTagBySlug;
            updateTag = mockUpdateTag;
            deleteTag = mockDeleteTag;
        }
    };
});

// 3. Mock Upload Service
vi.mock('../../upload/services/upload.service', () => {
    return {
        uploadToCloudinary: mockUploadToCloudinary,
    };
});

// 4. Mock Auth Middleware
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
    };
});

// 5. Mock Permission Middleware
vi.mock('../../auth/middleware/permission.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        requirePermission: mockRequirePermission,
    };
});

// 6. Mock mongo-sanitize
vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Tag Category Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- GET /api/v1/tag-categories ---
    describe('GET /api/v1/tag-categories', () => {
        it('should list all tags (200)', async () => {
            const mockTags = [{ _id: 'tag1', name: 'New Arrival', productCount: 5 }];
            mockGetAllTags.mockResolvedValue(mockTags);

            const res = await request(app).get('/api/v1/tag-categories');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.tags).toEqual(mockTags);
            expect(mockGetAllTags).toHaveBeenCalled();
        });
    });

    // --- POST /api/v1/tag-categories (Create) ---
    describe('POST /api/v1/tag-categories', () => {
        it('should create a tag with image upload (201)', async () => {
            const mockTag = { _id: 'tag1', name: 'New Tag', slug: 'new-tag', icon: 'http://img.com/icon.png' };

            mockCreateTag.mockResolvedValue(mockTag);
            mockUploadToCloudinary.mockResolvedValue({ secure_url: 'http://img.com/icon.png' });

            const res = await request(app)
                .post('/api/v1/tag-categories')
                .field('name', 'New Tag')
                .field('slug', 'new-tag')
                .field('description', 'Description')
                .attach('icon', Buffer.from('fake-icon'), 'icon.png');

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.tag).toEqual(mockTag);

            expect(mockUploadToCloudinary).toHaveBeenCalled();
            expect(mockCreateTag).toHaveBeenCalledWith(expect.objectContaining({
                name: 'New Tag',
                icon: 'http://img.com/icon.png'
            }));
        });
    });

    // --- DELETE /api/v1/tag-categories/:id ---
    describe('DELETE /api/v1/tag-categories/:id', () => {
        it('should delete a tag (204)', async () => {
            mockDeleteTag.mockResolvedValue(true);

            // Use valid 24-char hex ID
            const validId = '507f1f77bcf86cd799439011';
            const res = await request(app).delete(`/api/v1/tag-categories/${validId}`);

            expect(res.status).toBe(204);
            expect(mockDeleteTag).toHaveBeenCalledWith(validId);
        });
    });
});
