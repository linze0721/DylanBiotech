import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- MOCKS ---

// 1. Hoisted mocks
const {
    mockCreateCoupon,
    mockGetCoupons,
    mockGetCouponById,
    mockUpdateCoupon,
    mockDeleteCoupon,
    mockValidateCoupon,
    mockProtect,
    mockIsAdmin
} = vi.hoisted(() => {
    return {
        mockCreateCoupon: vi.fn(),
        mockGetCoupons: vi.fn(),
        mockGetCouponById: vi.fn(),
        mockUpdateCoupon: vi.fn(),
        mockDeleteCoupon: vi.fn(),
        mockValidateCoupon: vi.fn(),
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', role: 'admin' };
            next();
        }),
        mockIsAdmin: vi.fn((req: any, res: any, next: any) => next()),
    };
});

// 2. Mock CouponService
vi.mock('../coupon.service', () => {
    return {
        CouponService: class {
            createCoupon = mockCreateCoupon;
            getCoupons = mockGetCoupons;
            getCouponById = mockGetCouponById;
            updateCoupon = mockUpdateCoupon;
            deleteCoupon = mockDeleteCoupon;
            validateCoupon = mockValidateCoupon;
        }
    };
});

// 3. Mock Auth Middleware
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
        isAdmin: mockIsAdmin,
    };
});

// 4. Mock mongo-sanitize
vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Coupon Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- POST /api/v1/coupons (Create) ---
    describe('POST /api/v1/coupons', () => {
        it('should create a coupon (201)', async () => {
            const mockCoupon = {
                code: 'TEST10',
                discountValue: 10,
                discountType: 'percentage' as const,
                startDate: new Date().toISOString(),
                endDate: new Date(Date.now() + 86400000).toISOString(),
                description: 'Test Coupon',
                isActive: true
            };
            mockCreateCoupon.mockResolvedValue(mockCoupon);

            const res = await request(app)
                .post('/api/v1/coupons')
                .send(mockCoupon);

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual(mockCoupon);
            expect(mockCreateCoupon).toHaveBeenCalled();
        });
    });

    // --- GET /api/v1/coupons (List) ---
    describe('GET /api/v1/coupons', () => {
        it('should return list of coupons (200)', async () => {
            const mockResult = { coupons: [], total: 0, pages: 0, page: 1 };
            mockGetCoupons.mockResolvedValue(mockResult);

            const res = await request(app).get('/api/v1/coupons');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual(mockResult);
        });
    });

    // --- POST /api/v1/coupons/validate (Public) ---
    describe('POST /api/v1/coupons/validate', () => {
        it('should validate a valid coupon (200)', async () => {
            const mockValidation = { isValid: true, discount: 50, coupon: { code: 'TEST' } };
            mockValidateCoupon.mockResolvedValue(mockValidation);

            const res = await request(app)
                .post('/api/v1/coupons/validate')
                .send({ code: 'TEST', amount: 100 });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual(mockValidation);
            expect(mockValidateCoupon).toHaveBeenCalledWith('TEST', 100);
        });

        it('should return 400 for invalid coupon', async () => {
            const mockValidation = { isValid: false, discount: 0, message: 'Invalid coupon' };
            mockValidateCoupon.mockResolvedValue(mockValidation);

            const res = await request(app)
                .post('/api/v1/coupons/validate')
                .send({ code: 'INVALID', amount: 100 });

            // Controller implementation: 
            // if (!result.isValid) res.status(400).json(...)
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Invalid coupon');
        });
    });
});
