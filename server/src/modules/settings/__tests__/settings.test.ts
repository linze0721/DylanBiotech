import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- MOCKS ---

// 1. Hoisted mocks
const { mockGetPublicSettings, mockGetAdminSettings, mockUpdateSettings, mockProtect, mockIsAdmin } = vi.hoisted(() => {
    return {
        mockGetPublicSettings: vi.fn(),
        mockGetAdminSettings: vi.fn(),
        mockUpdateSettings: vi.fn(),
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: '507f1f77bcf86cd799439014', role: 'admin' };
            next();
        }),
        mockIsAdmin: vi.fn((req: any, res: any, next: any) => next()),
    };
});

// 2. Mock SettingsService
vi.mock('../settings.service', () => {
    return {
        SettingsService: class {
            getPublicSettings = mockGetPublicSettings;
            getSettings = mockGetAdminSettings; // controller uses getSettings for admin? Let's check controller.
            updateSettings = mockUpdateSettings;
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

describe('Settings Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- GET /api/v1/settings/public ---
    describe('GET /api/v1/settings/public', () => {
        it('should return public settings (200)', async () => {
            const mockPublicSettings = {
                payment: { razorpay: { enabled: true, keyId: 'rzp_test' } },
                tax: { rate: 18, label: 'GST' },
                shipping: { standardCost: 50, freeShippingThreshold: 500 }
            };
            mockGetPublicSettings.mockResolvedValue(mockPublicSettings);

            const res = await request(app).get('/api/v1/settings/public');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual(mockPublicSettings);
            expect(mockGetPublicSettings).toHaveBeenCalled();
        });
    });

    // --- GET /api/v1/settings/admin ---
    describe('GET /api/v1/settings/admin', () => {
        it('should return full settings for admin (200)', async () => {
            const mockFullSettings = {
                _id: 'settings-id',
                payment: { razorpay: { enabled: true, keyId: 'rzp_test', keySecret: 'secret' } },
                // ... other fields
            };
            mockGetAdminSettings.mockResolvedValue(mockFullSettings);

            const res = await request(app).get('/api/v1/settings/admin');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual(mockFullSettings);
            // Verify controller called service.getSettings()
            expect(mockGetAdminSettings).toHaveBeenCalled();
        });
    });

    // --- PUT /api/v1/settings/admin ---
    describe('PUT /api/v1/settings/admin', () => {
        it('should update settings successfully (200)', async () => {
            const updateData = { tax: { rate: 12 } };
            const updatedSettings = { _id: 'settings-id', tax: { rate: 12 } };

            mockUpdateSettings.mockResolvedValue(updatedSettings);

            const res = await request(app)
                .put('/api/v1/settings/admin')
                .send(updateData);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual(updatedSettings);
            expect(mockUpdateSettings).toHaveBeenCalledWith(expect.objectContaining(updateData));
        });

        it('should return 400 validation error for invalid data', async () => {
            // Assuming Zod validation schema checks types. e.g. rate string instead of number
            const invalidData = { tax: { rate: "invalid" } };

            const res = await request(app)
                .put('/api/v1/settings/admin')
                .send(invalidData);

            // If validation middleware is active, it should return 400
            // But wait, Zod validation middleware usually returns 400.
            // Ensure validation middleware is not mocked out (it shouldn't be, unless imported from Auth middleware which is mocked).
            // validation middleware is imported from core/middleware.

            // If this fails, we might need to check if validation middleware works in test env.
            if (res.status !== 400) {
                console.log('Validation Test Failed Response:', JSON.stringify(res.body, null, 2));
            }

            expect(res.status).toBe(400);
        });
    });
});
