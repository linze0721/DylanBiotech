import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';
import { UserRole } from '../models/user.model';

// --- HOISTED MOCKS ---
const {
    mockUserFindById,
    mockAddressFind,
    mockAddressCreate,
    mockAddressCountDocuments,
    mockProtect
} = vi.hoisted(() => {
    return {
        mockUserFindById: vi.fn(),
        mockAddressFind: vi.fn(),
        mockAddressCreate: vi.fn(),
        mockAddressCountDocuments: vi.fn(),
        // Auth
        mockProtect: vi.fn((req: any, res: any, next: any) => {
            req.user = { _id: 'user123', email: 'test@example.com', name: 'Test User' };
            next();
        }),
    };
});

// --- MOCKS ---

// 1. Mock Mongoose Models
vi.mock('../models/user.model', () => {
    return {
        default: {
            findById: mockUserFindById,
        },
        UserRole: {
            USER: 'user',
            ADMIN: 'admin'
        }
    };
});

vi.mock('../models/address.model', () => {
    return {
        default: {
            find: mockAddressFind,
            create: mockAddressCreate,
            countDocuments: mockAddressCountDocuments,
            updateMany: vi.fn().mockResolvedValue({}),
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


describe('User Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- GET /users/profile ---
    describe('GET /api/v1/users/profile', () => {
        it('should return user profile and addresses (200)', async () => {
            // Mock User
            const mockUser = {
                _id: 'user123',
                name: 'Test User',
                email: 'test@example.com',
                phone: '1234567890',
                role: UserRole.USER
            };

            // UserRepository calls findById directly with projection
            mockUserFindById.mockResolvedValue(mockUser);

            // Mock Addresses
            const mockAddresses = [{ _id: 'addr1', city: 'Test City' }];
            const mockAddrQuery = {
                sort: vi.fn().mockResolvedValue(mockAddresses)
            };
            mockAddressFind.mockReturnValue(mockAddrQuery);

            const res = await request(app).get('/api/v1/users/profile');

            if (res.status !== 200) {
                console.error('User Test Error:', JSON.stringify(res.body, null, 2));
            }

            expect(res.status).toBe(200);
            expect(res.body.data.email).toBe('test@example.com');
            expect(res.body.data.addresses).toEqual(mockAddresses);
        });

        it('should return 404 if user not found', async () => {
            mockUserFindById.mockResolvedValue(null);

            const res = await request(app).get('/api/v1/users/profile');
            expect(res.status).toBe(404);
        });
    });

    // --- PUT /users/profile ---
    describe('PUT /api/v1/users/profile', () => {
        it('should update user profile (200)', async () => {
            const mockSave = vi.fn().mockResolvedValue({
                _id: 'user123',
                name: 'Updated Name',
                email: 'test@example.com',
                phone: '9876543210',
                role: UserRole.USER
            });

            const mockUser = {
                _id: 'user123',
                name: 'Old Name',
                email: 'test@example.com',
                phone: '123',
                save: mockSave
            };

            mockUserFindById.mockResolvedValue(mockUser);

            const res = await request(app).put('/api/v1/users/profile').send({
                name: 'Updated Name',
                email: 'test@example.com',
                phone: '+1234567890' // E.164
            });

            expect(res.status).toBe(200);
            expect(res.body.data.name).toBe('Updated Name');
            expect(mockSave).toHaveBeenCalled();
        });
    });

    // --- POST /users/profile/address ---
    describe('POST /api/users/profile/address', () => {
        it('should add a new address (201)', async () => {
            // Mock countDocuments (checking if first address)
            mockAddressCountDocuments.mockResolvedValue(0);

            const mockAddress = { _id: 'addr-new', city: 'New City', isDefault: true };
            mockAddressCreate.mockResolvedValue(mockAddress);

            // Controller fetches addresses after create
            const mockAddrQuery = {
                sort: vi.fn().mockResolvedValue([mockAddress])
            };
            mockAddressFind.mockReturnValue(mockAddrQuery);

            const res = await request(app).post('/api/v1/users/profile/address').send({
                name: 'John',
                street: 'Street',
                city: 'New City',
                zipCode: '111',
                country: 'US',
                phone: '123',
                state: 'ST'
            });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(mockAddressCreate).toHaveBeenCalled();
            // Check if isDefault was set to true (logic for first address)
            expect(mockAddressCreate).toHaveBeenCalledWith(expect.objectContaining({
                isDefault: true
            }));
        });
    });

});
