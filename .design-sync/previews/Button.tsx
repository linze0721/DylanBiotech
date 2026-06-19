import React from 'react';
import { Button } from '@dylan/ui';

const Row = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>{children}</div>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
  </svg>
);

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

export function Variants() {
  return (
    <Row>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
      <Button variant="white">White</Button>
    </Row>
  );
}

export function Sizes() {
  return (
    <Row>
      <Button variant="primary" size="sm">Small</Button>
      <Button variant="primary" size="md">Medium</Button>
      <Button variant="primary" size="lg">Large</Button>
    </Row>
  );
}

export function WithIcons() {
  return (
    <Row>
      <Button variant="primary" leftIcon={<PlusIcon />}>New product</Button>
      <Button variant="secondary" rightIcon={<ArrowIcon />}>Continue</Button>
    </Row>
  );
}

export function States() {
  return (
    <Row>
      <Button variant="primary" isLoading>Saving</Button>
      <Button variant="primary" disabled>Disabled</Button>
      <Button variant="outline" disabled>Unavailable</Button>
    </Row>
  );
}
