import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- MOCKS ---

// 1. Hoisted mocks
const { mockCreateOrder, mockVerifyPayment, mockProtect } = vi.hoisted(() => {
    return {
        mockCreateOrder: vi.fn(),
        mockVerifyPayment: vi.fn(),
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', role: 'user' };
            next();
        }),
    };
});

// 2. Mock PaymentService
vi.mock('../payment.service', () => {
    return {
        PaymentService: class {
            createOrder = mockCreateOrder;
            verifyPayment = mockVerifyPayment;
        }
    };
});

// 3. Mock Auth Middleware
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
    };
});

// 4. Mock mongo-sanitize
vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});


describe('Payment Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- POST /api/v1/payment/checkout ---
    describe('POST /api/v1/payment/checkout', () => {
        it('should create a payment order (200)', async () => {
            const mockOrder = {
                id: 'order_123',
                entity: 'order',
                amount: 50000,
                amount_paid: 0,
                currency: 'INR',
            };
            mockCreateOrder.mockResolvedValue(mockOrder);

            const res = await request(app)
                .post('/api/v1/payment/checkout')
                .send({ amount: 500 }); // 500 INR

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.order).toEqual(mockOrder);
            expect(mockCreateOrder).toHaveBeenCalledWith(500);
        });

        it('should handle errors from service (500)', async () => {
            mockCreateOrder.mockRejectedValue(new Error('Razorpay Error'));

            const res = await request(app)
                .post('/api/v1/payment/checkout')
                .send({ amount: 500 });

            expect(res.status).toBe(500);
        });
    });

    // --- POST /api/v1/payment/verify ---
    describe('POST /api/v1/payment/verify', () => {
        it('should verify payment signature successfully (200)', async () => {
            mockVerifyPayment.mockResolvedValue(true);

            const payload = {
                razorpay_order_id: 'oid_1',
                razorpay_payment_id: 'pid_1',
                razorpay_signature: 'sig_1'
            };

            const res = await request(app)
                .post('/api/v1/payment/verify')
                .send(payload);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(mockVerifyPayment).toHaveBeenCalledWith('oid_1', 'pid_1', 'sig_1');
        });

        it('should return 400 for invalid signature', async () => {
            // Service returns false
            mockVerifyPayment.mockResolvedValue(false);

            const payload = {
                razorpay_order_id: 'oid_1',
                razorpay_payment_id: 'pid_1',
                razorpay_signature: 'invalid_sig'
            };

            const res = await request(app)
                .post('/api/v1/payment/verify')
                .send(payload);

            // Controller throws AppError('Invalid signature', 400)
            expect(res.status).toBe(400);
        });
    });
});
