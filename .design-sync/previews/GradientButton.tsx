import React from 'react';
import { GradientButton } from '@dylan/ui';

const Row = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>{children}</div>
);

export function Gradients() {
  return (
    <Row>
      <GradientButton gradient="primary">Get started</GradientButton>
      <GradientButton gradient="secondary">Learn more</GradientButton>
    </Row>
  );
}

export function Loading() {
  return (
    <Row>
      <GradientButton gradient="primary" loading>Processing</GradientButton>
      <GradientButton gradient="primary" disabled>Disabled</GradientButton>
    </Row>
  );
}

export function FullWidth() {
  return (
    <div style={{ width: 320 }}>
      <GradientButton gradient="primary" fullWidth>
        Place order
      </GradientButton>
    </div>
  );
}
