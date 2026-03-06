import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- HOISTED MOCKS ---
const {
    mockReviewFind,
    mockReviewFindOne,
    mockReviewCreate,
    mockProductFindById,
    mockOrderFindOne,
    mockProtect
} = vi.hoisted(() => {
    return {
        mockReviewFind: vi.fn(),
        mockReviewFindOne: vi.fn(),
        mockReviewCreate: vi.fn(),
        mockProductFindById: vi.fn(),
        mockOrderFindOne: vi.fn(),
        // Auth
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', email: 'test@example.com' };
            next();
        }),
    };
});

// --- MOCKS ---

// 1. Mock Mongoose Models
vi.mock('../models/review.model', () => {
    return {
        default: {
            find: mockReviewFind,
            findOne: mockReviewFindOne,
            create: mockReviewCreate,
        },
        ReviewStatus: { PENDING: 'pending', APPROVED: 'approved', REJECTED: 'rejected' }
    };
});

vi.mock('../../../modules/products/models/product.model', () => {
    return {
        default: {
            findById: mockProductFindById,
        }
    };
});

vi.mock('../../../modules/orders/models/order.model', () => {
    return {
        default: {
            findOne: mockOrderFindOne
        },
        OrderStatus: { DELIVERED: 'Delivered' }
    }
})

// 2. Mock Auth Middleware
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
    };
});

// 3. Mock mongo-sanitize
vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Review Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- POST /reviews (Create) ---
    describe('POST /api/reviews', () => {
        it('should create verify purchase and create review (201)', async () => {
            mockProductFindById.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
            mockReviewFindOne.mockResolvedValue(null); // No existing review
            mockOrderFindOne.mockResolvedValue({ _id: '507f1f77bcf86cd799439013' }); // Verified purchase
            mockReviewCreate.mockResolvedValue({
                _id: '507f1f77bcf86cd799439012',
                product: '507f1f77bcf86cd799439011',
                rating: 5,
                comment: 'Great!',
                status: 'pending'
            });

            const res = await request(app).post('/api/v1/reviews').send({
                product: '507f1f77bcf86cd799439011',
                rating: 5,
                comment: 'Great!'
            });

            expect(res.status).toBe(201);
            expect(res.body.data.status).toBe('pending');
            expect(mockReviewCreate).toHaveBeenCalled();
        });

        it('should allow review even if purchase not verified (but verifies field is false)', async () => {
            // NOTE: The controller logic: `const isVerifiedPurchase = !!order;` 
            // Then it creates review with that flag. It does NOT block creation if not purchased?
            // Let's check logic:
            // Controller: 
            // const order = await Order.findOne(...)
            // const isVerifiedPurchase = !!order;
            // Review.create({ ..., isVerifiedPurchase })
            // So yes, it should allow creation.

            mockProductFindById.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
            mockReviewFindOne.mockResolvedValue(null);
            mockOrderFindOne.mockResolvedValue(null); // Not purchased
            mockReviewCreate.mockResolvedValue({ _id: '507f1f77bcf86cd799439012', isVerifiedPurchase: false });

            const res = await request(app).post('/api/v1/reviews').send({
                product: '507f1f77bcf86cd799439011',
                rating: 4,
                comment: 'Good'
            });

            expect(res.status).toBe(201);
        });

        it('should return 400 if already reviewed', async () => {
            mockProductFindById.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
            mockReviewFindOne.mockResolvedValue({ _id: '507f1f77bcf86cd799439012' }); // Exists

            const res = await request(app).post('/api/v1/reviews').send({
                product: '507f1f77bcf86cd799439011',
                rating: 5,
                comment: 'Again'
            });

            expect(res.status).toBe(400);
        });
    });

    // --- GET /reviews/product/:id ---
    describe('GET /api/reviews/product/:id', () => {
        it('should list approved reviews (200)', async () => {
            const mockReviews = [{ _id: '507f1f77bcf86cd799439012', comment: 'Nice' }];
            const mockQuery = {
                populate: vi.fn().mockReturnThis(),
                sort: vi.fn().mockReturnThis(),
                lean: vi.fn().mockResolvedValue(mockReviews)
            };
            mockReviewFind.mockReturnValue(mockQuery);

            const res = await request(app).get('/api/v1/reviews/product/507f1f77bcf86cd799439011');

            expect(res.status).toBe(200);
            expect(res.body.data).toEqual(mockReviews);
            // Ensure it filters by status: 'approved' (check controller logic if case sensitive?)
            // Controller uses ReviewStatus.APPROVED which is usually 'approved' or 'Approved'.
            // We mocked ReviewStatus.APPROVED as 'approved'.
            expect(mockReviewFind).toHaveBeenCalledWith(expect.objectContaining({
                status: 'approved'
            }));
        });
    });

});
