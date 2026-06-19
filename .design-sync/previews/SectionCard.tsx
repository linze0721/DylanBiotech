import React from 'react';
import { SectionCard, InfoRow } from '@dylan/ui';

const Icon = ({ path }: { path: string }) => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d={path} clipRule="evenodd" />
  </svg>
);

const info = 'M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z';
const cube = 'M10 2l7 4v8l-7 4-7-4V6l7-4zm0 2.2L5 6.9v6.2l5 2.7 5-2.7V6.9L10 4.2z';
const tag = 'M9 4a1 1 0 011-1h4a1 1 0 011 1v1h-6V4zM3 7a2 2 0 012-2h10a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V7z';

export function WithDetails() {
  return (
    <div style={{ width: 380 }}>
      <SectionCard title="Product overview" icon={<Icon path={info} />}>
        <InfoRow icon={<Icon path={tag} />} label="Category" value="Reagents" />
        <InfoRow icon={<Icon path={cube} />} label="SKU" value="RK-204-A1" mono />
      </SectionCard>
    </div>
  );
}

export function WithText() {
  return (
    <div style={{ width: 380 }}>
      <SectionCard title="Storage & handling" icon={<Icon path={cube} />}>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#475569' }}>
          Store at 2–8&nbsp;°C. Do not freeze. Stable for 18 months from the
          manufacturing date when kept sealed and away from direct light.
        </p>
      </SectionCard>
    </div>
  );
}
