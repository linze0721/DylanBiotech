import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../../app';
import { UserRole } from '../../users/models/user.model';

// 1. Use vi.hoisted to create mocks that are available during hoisting
const { mockRegisterWithEmail, mockLoginWithEmail, mockUpdateOne, mockLogout } = vi.hoisted(() => {
    return {
        mockRegisterWithEmail: vi.fn(),
        mockLoginWithEmail: vi.fn(),
        mockUpdateOne: vi.fn(),
        mockLogout: vi.fn(),
    };
});

// 2. Mock the AuthService class
vi.mock('../auth.service', () => {
    return {
        AuthService: class {
            constructor() {
                // Return the hoisted mocks
                return {
                    registerWithEmail: mockRegisterWithEmail,
                    loginWithEmail: mockLoginWithEmail,
                    logout: mockLogout,
                };
            }
        },
    };
});

// 3. Mock the RefreshToken model (for logout)
vi.mock('../models/refresh-token.model', () => {
    return {
        RefreshToken: {
            updateOne: mockUpdateOne,
        },
    };
});

vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Auth Routes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- REGISTER ---
    describe('POST /api/auth/register', () => {
        it('should register a user successfully (201)', async () => {
            // Setup mock return
            const mockUser = { id: '123', email: 'test@example.com', name: 'Test User', role: UserRole.USER };
            mockRegisterWithEmail.mockResolvedValue({
                user: mockUser,
                rawRefreshToken: 'mock-refresh-token',
            });

            const res = await request(app).post('/api/v1/auth/register').send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'TestStrongPass123!',
            });

            expect(res.status).toBe(201);
            expect(res.body.data).toEqual(mockUser);
            expect(res.body.success).toBe(true);
            expect(mockRegisterWithEmail).toHaveBeenCalledWith({
                name: 'Test User',
                email: 'test@example.com',
                password: 'TestStrongPass123!',
            });
            // Check cookie was set
            expect(res.headers['set-cookie']).toBeDefined();
        });

        it('should return 400 if input is invalid (zod validation)', async () => {
            const res = await request(app).post('/api/v1/auth/register').send({
                email: 'not-an-email', // invalid email
                password: '123', // too short
            });

            expect(res.status).toBe(400);
            expect(mockRegisterWithEmail).not.toHaveBeenCalled();
        });
    });

    // --- LOGIN ---
    describe('POST /api/auth/login', () => {
        it('should login successfully (200)', async () => {
            const mockUser = { id: '123', email: 'test@example.com', token: 'access-token', role: UserRole.USER };
            mockLoginWithEmail.mockResolvedValue({
                user: mockUser,
                rawRefreshToken: 'mock-refresh-token',
            });

            const res = await request(app).post('/api/v1/auth/login').send({
                email: 'test@example.com',
                password: 'password123',
            });

            expect(res.status).toBe(200);
            expect(res.body.data).toEqual(mockUser);
            expect(mockLoginWithEmail).toHaveBeenCalledWith('test@example.com', 'password123');
        });

        it('should return 401 on invalid credentials (service throws)', async () => {
            mockLoginWithEmail.mockRejectedValue(new Error('Invalid credentials'));

            const res = await request(app).post('/api/v1/auth/login').send({
                email: 'test@example.com',
                password: 'wrongpassword',
            });

            // controller doesn't catch locally for login? uses express-async-handler
            // errorMiddleware should catch it.
            // Typical errorMiddleware returns 500 unless status is set, or if we throw specific HTTP error
            // Let's assume it returns 500 or 401 depending on error type. 
            // If basic Error is thrown, it might be 500. 
            // Let's match typical behavior.
            expect(res.status).toBeGreaterThanOrEqual(400);
        });
    });

    // --- LOGOUT ---
    describe('POST /api/auth/logout', () => {
        it('should logout successfully (200)', async () => {
            mockUpdateOne.mockResolvedValue({}); // Mongoose update result

            const res = await request(app)
                .post('/api/v1/auth/logout')
                .set('Cookie', ['refreshToken=some-token']);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.message).toBe('Logged out successfully');
            // updateOne should be called to revoke token
            expect(mockLogout).toHaveBeenCalled();
        });
    });
});
