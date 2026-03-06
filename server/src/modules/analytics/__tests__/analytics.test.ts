import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// --- MOCKS ---

// 1. Hoisted mocks
const {
    mockGetFinancialStats,
    mockGetCategoryDistribution,
    mockGetStockStatusStats,
    mockProtect,
    mockIsAdmin
} = vi.hoisted(() => {
    return {
        mockGetFinancialStats: vi.fn(),
        mockGetCategoryDistribution: vi.fn(),
        mockGetStockStatusStats: vi.fn(),
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: 'admin-id', role: 'admin' };
            next();
        }),
        mockIsAdmin: vi.fn((req: any, res: any, next: any) => next()),
    };
});

// 2. Mock OrderRepository
vi.mock('../../orders/order.repository', () => { // Path relative to analytics.service.ts which is imported by controller? 
    // Wait, test imports app -> routes -> controller -> service. service imports repositories.
    // service is in server/src/modules/analytics
    // imports ../orders/order.repository

    // Test is in server/src/modules/analytics/__tests__
    // So relative to test, repo is ../orders/order.repository? No.
    // ../orders from analytics is correct.
    // But from __tests__, it is ../../orders/order.repository ??

    // Actually, vi.mock path depends on how the SOURCE code imports it.
    // server/src/modules/analytics/analytics.service.ts imports '../orders/order.repository'.
    // Vitest resolves this relative to the test file if using relative path in mock??
    // No, Vitest matches the import path used in the source code if using module mapping, OR if using relative path, it should match the resolved path.
    // It's safest to mock via path relative to THE TEST FILE that points to the same module.

    // Repo path: server/src/modules/orders/order.repository.ts
    // Test path: server/src/modules/analytics/__tests__/analytics.test.ts
    // Relative: ../../orders/order.repository

    return {
        OrderRepository: class {
            getFinancialStats = mockGetFinancialStats;
        }
    };
});

// 3. Mock ProductRepository
vi.mock('../../products/product.repository', () => {
    // Repo path: server/src/modules/products/product.repository.ts
    // Relative to test: ../../products/product.repository
    return {
        ProductRepository: class {
            getCategoryDistribution = mockGetCategoryDistribution;
            getStockStatusStats = mockGetStockStatusStats;
        }
    };
});

// 4. Mock Auth Middleware
vi.mock('../../auth/auth.middleware', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        protect: mockProtect,
        isAdmin: mockIsAdmin,
    };
});

// 5. Mock mongo-sanitize
vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Analytics Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- GET /api/v1/analytics/financial ---
    describe('GET /api/v1/analytics/financial', () => {
        it('should return financial stats (200)', async () => {
            const mockStats = { revenue: 1000, orders: 10 };
            mockGetFinancialStats.mockResolvedValue(mockStats);

            const res = await request(app).get('/api/v1/analytics/financial');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.stats).toEqual(mockStats);
            expect(mockGetFinancialStats).toHaveBeenCalled();
        });
    });

    // --- GET /api/v1/analytics/inventory ---
    describe('GET /api/v1/analytics/inventory', () => {
        it('should return inventory analytics (200)', async () => {
            mockGetCategoryDistribution.mockResolvedValue([{ _id: 'Electronics', count: 5 }]);
            mockGetStockStatusStats.mockResolvedValue({ inStock: 10, lowStock: 2, outOfStock: 1 });

            const res = await request(app).get('/api/v1/analytics/inventory');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.stats.categoryDistribution).toHaveLength(1);
            expect(res.body.data.stats.stockStatus).toHaveLength(3);
            expect(mockGetCategoryDistribution).toHaveBeenCalled();
            expect(mockGetStockStatusStats).toHaveBeenCalled();
        });
    });
});
