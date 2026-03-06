import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import { JWT_ACCESS_SECRET } from '../core/config/env.config';
import { RefreshTokenRepository } from './refresh-token.repository';
import { AppError } from '../core/errors/AppError';

export class TokenService {
    private refreshTokenRepository: RefreshTokenRepository;

    constructor() {
        this.refreshTokenRepository = new RefreshTokenRepository();
    }

    /**
     * Securely hash a token for storage in the database.
     */
    hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    /**
     * Generate a cryptographically secure random token for refresh tokens.
     */
    generateSecureToken(): string {
        return uuidv4();
    }

    /**
     * Issue a new pair of access and refresh tokens.
     */
    async issueTokens(userId: string) {
        // Access token valid for 7 days
        const accessToken = jwt.sign(
            { id: userId },
            JWT_ACCESS_SECRET,
            {
                expiresIn: '15m',
                issuer: 'roguethread',
                subject: userId,
            }
        );

        // Long-lived opaque refresh token (30 days)
        const rawRefreshToken = this.generateSecureToken();
        const tokenHash = this.hashToken(rawRefreshToken);
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

        // Store hashed refresh token in DB
        await this.refreshTokenRepository.create({
            userId: userId as any, // Cast to any to avoid ObjectId type mismatch if strictly typed
            tokenHash,
            expiresAt,
        });

        return {
            accessToken,
            rawRefreshToken,
        };
    }

    /**
     * Verify refresh token and revoke it (single use) or rotate it
     */
    async verifyAndRevokeToken(rawRefreshToken: string): Promise<string> {
        const tokenHash = this.hashToken(rawRefreshToken);
        const dbToken = await this.refreshTokenRepository.findByTokenHash(tokenHash);

        if (!dbToken || dbToken.revoked || new Date() > dbToken.expiresAt) {
            throw new AppError("Invalid or expired refresh token", 401);
        }

        // Revoke the token (or delete it to prevent reuse)
        // For rotation, we usually delete it and issue a new one.
        // Or we mark currently used one as revoked.
        // Let's delete it for now to keep it clean, or just return userId so AuthService can issue new ones.

        // We optionally delete it here or let AuthService handle rotation.
        // BaseRepository has delete.
        await this.refreshTokenRepository.delete(dbToken._id.toString());

        return dbToken.userId.toString();
    }
}
