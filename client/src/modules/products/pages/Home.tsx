import React, { useEffect, useState } from "react";
import { Layout } from '@/modules/core/components/layout/Layout';
import { CategoryBar } from "@/modules/products/components/categories/CategoryBar";
import { getHomepageLayout, Layout as HomepageLayout } from "@/api/layoutApi";
import { SectionRenderer } from "../components/home/SectionRenderer";
import { CircularProgress, Box, Typography } from "@mui/material";

const HomePage: React.FC = () => {
  const [layout, setLayout] = useState<HomepageLayout | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLayout = async () => {
      try {
        const data = await getHomepageLayout();
        setLayout(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load homepage layout');
        console.error("Homepage layout error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLayout();
  }, []);

  return (
    <Layout showSurface={false}>
      <div className="min-h-screen bg-white pt-[110px]">
        {/* Category Bar - sticky navigation for product categories */}
        <CategoryBar sticky={true} topOffset={104} />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <Typography color="error">{error}</Typography>
          </Box>
        ) : layout ? (
          <main className="w-full">
            {layout.sections.map((section) => (
              <div key={section.id} className={
                // Add container constraints for non-hero sections
                section.type === 'Hero' ? '' : 'max-w-[1900px] mx-auto px-2 mb-12'
              }>
                <SectionRenderer section={section} />
              </div>
            ))}
          </main>
        ) : null}
      </div>
    </Layout>
  );
};

export default HomePage;
