import React from "react";
import ImpressiveCarousel from "../components/carousel/AnimatedCarousel";
import type { CarouselItem } from "../types/carousel";
import { Layout } from "@/components/layout/Layout";
import { CategoryBar } from "@/components/categories";
import FlashDrops from "../components/deals/FlashDrops";
import { FeaturedProducts, TrendingNow, NewArrivals, BestSellers } from "../components/products";



const HomePage: React.FC = () => {
  const items: CarouselItem[] = [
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

  return (
    <Layout showSurface={false}>
      <div className="min-h-screen bg-white pt-20">
        {/* Category Bar - sticky navigation for product categories */}
        <CategoryBar sticky={true} topOffset={80} />

        {/* Full Width Hero Section */}
        <section className="w-full">
          <ImpressiveCarousel
            items={items}
            autoPlay={true}
            showNavigation={true}
            showPagination={true}
            height="h-[500px] md:h-[600px]"
          />
        </section>

        <main className="max-w-[1900px] mx-auto px-2 pb-12">
          {/* Featured Products Section - Right below the banner */}
          <FeaturedProducts />

          {/* Flash Drops Section - Limited time deals */}
          <FlashDrops />

          {/* Best Sellers Section - Top products */}
          <BestSellers />

          {/* New Arrivals Section */}
          <NewArrivals />

          {/* Trending Now Section */}
          <TrendingNow />
        </main>
      </div>
    </Layout>
  );
};

export default HomePage;
