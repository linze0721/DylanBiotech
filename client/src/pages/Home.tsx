import React from "react";
import ImpressiveCarousel from "../components/carousal/AnimatedCarousel";
import type { CarouselItem } from "../types/carousel";
import { Layout } from "@/components/layout/Layout";
import { CategoryBar } from "@/components/categories";
import CrazyDeals from "../components/deals/CrazyDeals";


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
      text: '"DylanBiotech cut our diagnostic time by 70%." – Johns Hopkins Medical Team',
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

          {/* Crazy Deals Section */}
          <CrazyDeals />

        </main>
      </div>
    </Layout>
  );
};

export default HomePage;
