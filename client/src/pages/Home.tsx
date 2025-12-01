import React from "react";
import ImpressiveCarousel from "../components/carousal/AnimatedCarousel";
import type { CarouselItem } from "../types/carousel";
import { Layout } from "@/components/layout/Layout";
import { CategoryBar } from "@/components/categories";
import FlashDrops from "../components/deals/FlashDrops";
import { FeaturedProducts, TrendingNow, NewArrivals } from "../components/products";



const HomePage: React.FC = () => {
  const items: CarouselItem[] = [
    {
      id: 1,
      type: "image",
      src: "/image1.jpeg",
      alt: "AI-powered diagnostics lab",
    },
    {
      id: 2,
      type: "image",
      src: "/image2.jpeg",
    },
    {
      id: 3,
      type: "banner",
      title: "Precision Medicine, Redefined",
      text: "Leveraging genomic data and machine learning to personalize treatment plans.",
    },
    {
      id: 4,
      type: "text",
      title: "Trusted by Leading Hospitals",
      text: '"RogueThread cut our diagnostic time by 70%." – Johns Hopkins Medical Team',
    },
  ];

  return (
    <Layout surfaceHeight={80}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <main className="max-w-8xl mx-auto px-2 pb-12">
          {/* Category Bar - sticky navigation for product categories */}
          <CategoryBar sticky={true} topOffset={80} />

          <section>
            <ImpressiveCarousel
              items={items}
              autoPlay={true}
              showNavigation={true}
              showPagination={true}
              height="h-[500px]"
            />
          </section>

          {/* New Arrivals Section */}
          <NewArrivals />

          {/* Flash Drops Section */}
          <FlashDrops />

          {/* Featured Products Section */}
          <FeaturedProducts />

          {/* Trending Now Section */}
          <TrendingNow />

        </main>
      </div>
    </Layout>
  );
};

export default HomePage;
