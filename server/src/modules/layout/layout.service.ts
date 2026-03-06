import { AppError } from '../core/errors/AppError';
import Layout, { ILayout, ILayoutSection } from './layout.model';
import { redisClient } from '../core/config/redis.config';

export class LayoutService {
    private readonly HOMEPAGE_CACHE_KEY = 'layout:homepage';

    /**
     * Get the homepage layout.
     * Uses Redis caching for high performance.
     */
    async getHomepageLayout(): Promise<ILayout> {
        // 1. Try Cache
        if (redisClient.isReady) {
            const cachedLayout = await redisClient.get(this.HOMEPAGE_CACHE_KEY);
            if (cachedLayout) {
                return JSON.parse(cachedLayout) as ILayout;
            }
        }

        // 2. Fetch from DB
        let layout: any = await Layout.findOne({ name: 'homepage' });

        // 3. Fallback: Seed Default Layout if not found
        if (!layout) {
            layout = await this.seedDefaultHomepageLayout();
        }

        // 4. Update Cache
        if (layout) {
            if (redisClient.isReady) {
                await redisClient.set(this.HOMEPAGE_CACHE_KEY, JSON.stringify(layout.toJSON ? layout.toJSON() : layout), { EX: 3600 }); // 1 hour
            }
            return layout;
        }

        throw new AppError('Failed to initialize homepage layout', 500);
    }

    /**
     * Update the homepage layout.
     * Invalidates cache after saving.
     */
    async updateHomepageLayout(sections: ILayoutSection[]): Promise<ILayout> {
        const layout: any = await Layout.findOneAndUpdate(
            { name: 'homepage' },
            { sections, updatedAt: new Date() },
            { new: true, upsert: true } // Upsert ensures it's created if deleted
        );

        if (!layout) {
            throw new AppError('Failed to update homepage layout', 500);
        }

        // Clear cache so changes are immediately visible
        if (redisClient.isReady) {
            await redisClient.del(this.HOMEPAGE_CACHE_KEY);
        }

        return layout;
    }

    /**
     * Seeds the initial default layout.
     */
    private async seedDefaultHomepageLayout(): Promise<ILayout> {
        // Unique IDs for initial sections
        const defaultSections: ILayoutSection[] = [
            {
                id: 'hero-1',
                type: 'Hero',
                props: {},
                active: true
            },
            {
                id: 'featured-1',
                type: 'FeaturedProducts',
                props: {},
                active: true
            },
            {
                id: 'flash-1',
                type: 'FlashDrops',
                props: {},
                active: true
            },
            {
                id: 'bestsellers-1',
                type: 'BestSellers',
                props: {},
                active: true
            },
            {
                id: 'newarrivals-1',
                type: 'NewArrivals',
                props: {},
                active: true
            },
            {
                id: 'trending-1',
                type: 'TrendingNow',
                props: {},
                active: true
            },
            {
                id: 'showcase-1',
                type: 'CollectionShowcase',
                props: {},
                active: true
            },
            {
                id: 'values-1',
                type: 'BrandValues',
                props: {},
                active: true
            },
            {
                id: 'instagram-1',
                type: 'InstagramFeed',
                props: {},
                active: true
            },
            {
                id: 'newsletter-1',
                type: 'NewsletterSection',
                props: {},
                active: true
            }
        ];

        const layout = await Layout.create({
            name: 'homepage',
            sections: defaultSections
        });

        return layout;
    }
}

export const layoutService = new LayoutService();
