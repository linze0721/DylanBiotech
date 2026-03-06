import { BaseRepository } from '../core/repository/base.repository';
import { RefreshToken, IRefreshToken } from './models/refresh-token.model';

export class RefreshTokenRepository extends BaseRepository<IRefreshToken> {
    constructor() {
        super(RefreshToken);
    }

    async findByTokenHash(tokenHash: string): Promise<IRefreshToken | null> {
        return await this.model.findOne({ tokenHash });
    }

    async deleteByUserId(userId: string): Promise<void> {
        await this.model.deleteMany({ userId });
    }

    async deleteByTokenHash(tokenHash: string): Promise<void> {
        await this.model.deleteOne({ tokenHash });
    }
}
