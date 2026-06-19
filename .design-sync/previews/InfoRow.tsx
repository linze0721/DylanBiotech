import React from 'react';
import { InfoRow } from '@dylan/ui';

const Icon = ({ path }: { path: string }) => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d={path} clipRule="evenodd" />
  </svg>
);

const tag = 'M9 4a1 1 0 011-1h4a1 1 0 011 1v1h-6V4zM3 7a2 2 0 012-2h10a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V7z';
const cube = 'M10 2l7 4v8l-7 4-7-4V6l7-4zm0 2.2L5 6.9v6.2l5 2.7 5-2.7V6.9L10 4.2z';
const cash = 'M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm6 3a3 3 0 100 6 3 3 0 000-6z';

const Card = ({ children }: { children: React.ReactNode }) => (
  <div style={{ width: 360, padding: '4px 20px', border: '1px solid #e2e8f0', borderRadius: 12, background: '#fff' }}>
    {children}
  </div>
);

export function ProductDetails() {
  return (
    <Card>
      <InfoRow icon={<Icon path={tag} />} label="Category" value="Reagents" />
      <InfoRow icon={<Icon path={cube} />} label="SKU" value="RK-204-A1" mono />
      <InfoRow icon={<Icon path={cash} />} label="Unit price" value="$148.00" />
    </Card>
  );
}

export function Single() {
  return (
    <Card>
      <InfoRow icon={<Icon path={cube} />} label="In stock" value="1,240 units" />
    </Card>
  );
}
