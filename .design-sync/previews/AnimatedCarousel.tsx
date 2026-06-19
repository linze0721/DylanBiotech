import React from 'react';
import { AnimatedCarousel } from '@dylan/ui';

const items = [
  { id: 1, type: 'banner' as const, subTitle: 'Dylan Biotech', title: 'Advancing Research', text: 'Precision reagents and lab tools for modern science.' },
  { id: 2, type: 'text' as const, title: 'Trusted by Scientists', text: 'Reliable quality, delivered on schedule.' },
  { id: 3, type: 'banner' as const, subTitle: 'Certified', title: 'Quality You Can Measure', text: 'ISO-certified manufacturing and QC on every batch.' },
];

export function TextSlides() {
  return (
    <div style={{ width: 640, maxWidth: '100%' }}>
      <AnimatedCarousel items={items} autoPlay={false} height="h-96" />
    </div>
  );
}

export function SingleSlide() {
  return (
    <div style={{ width: 640, maxWidth: '100%' }}>
      <AnimatedCarousel items={[items[0]]} autoPlay={false} showNavigation={false} height="h-96" />
    </div>
  );
}
