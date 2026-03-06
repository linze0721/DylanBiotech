import React from 'react';
import { LayoutSection } from '@/api/layoutApi';
import { AnimatedCarousel as ImpressiveCarousel } from '@dylan/ui';
import type { CarouselItem } from "@/types/carousel";

import FlashDrops from '../deals/FlashDrops';
import { FeaturedProducts, TrendingNow, NewArrivals, BestSellers } from "../products";
import { BrandValues } from "./BrandValues";
import { NewsletterSection } from "./NewsletterSection";
import { CollectionShowcase } from "./CollectionShowcase";
import { InstagramFeed } from "./InstagramFeed";

const defaultHeroItems: CarouselItem[] = [
    {
        id: 1,
        type: "image",
        src: "/banner-urban.png",
        alt: "Urban Streetwear Collection",
        subTitle: "NEW SEASON DROP",
        title: "URBAN LEGENDS",
        text: "Redefine your style with our latest drop of oversized hoodies and cargo essentials.",
        ctaText: "Shop Streetwear",
        ctaLink: "/products?tagCategory=Streetwear"
    },
    {
        id: 2,
        type: "image",
        src: "/banner-minimal.png",
        alt: "Minimalist Essentials",
        subTitle: "THE ESSENTIALS EDIT",
        title: "PURE MINIMALISM",
        text: "Elevated basics for the modern wardrobe. Premium fabrics, timeless cuts.",
        ctaText: "Shop Essentials",
        ctaLink: "/products?tagCategory=Essentials"
    },
    {
        id: 3,
        type: "image",
        src: "/banner-active.png",
        alt: "Performance Activewear",
        subTitle: "PERFORMANCE SERIES",
        title: "MOVE WITH PURPOSE",
        text: "High-performance gear designed for your toughest workouts and active lifestyle.",
        ctaText: "Shop Activewear",
        ctaLink: "/products?tagCategory=Activewear"
    },
];

interface SectionRendererProps {
    section: LayoutSection;
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({ section }) => {
    if (!section.active) return null;

    const props = section.props || {};

    switch (section.type) {
        case 'Hero':
            return (
                <section className="w-full" style={{ backgroundColor: props.backgroundColor }}>
                    <ImpressiveCarousel
                        items={props.items || defaultHeroItems}
                        autoPlay={true}
                        showNavigation={true}
                        showPagination={true}
                        height="h-[500px] md:h-[600px]"
                    />
                </section>
            );
        case 'FeaturedProducts':
            return <FeaturedProducts {...props} />;
        case 'FlashDrops':
            return <FlashDrops {...props} />;
        case 'BestSellers':
            return <BestSellers {...props} />;
        case 'NewArrivals':
            return <NewArrivals {...props} />;
        case 'TrendingNow':
            return <TrendingNow {...props} />;
        case 'CollectionShowcase':
            return <CollectionShowcase {...props} />;
        case 'BrandValues':
            return <BrandValues {...props} />;
        case 'InstagramFeed':
            return <InstagramFeed {...props} />;
        case 'NewsletterSection':
            return <NewsletterSection {...props} />;
        default:
            console.warn(`Unknown section type: ${section.type}`);
            return null;
    }
};
