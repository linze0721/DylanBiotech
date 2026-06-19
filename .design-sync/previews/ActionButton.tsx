import React from 'react';
import { ActionButton } from '@dylan/ui';

const Toolbar = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: 4 }}>{children}</div>
);

export function AllActions() {
  return (
    <Toolbar>
      <ActionButton action="view" />
      <ActionButton action="edit" />
      <ActionButton action="duplicate" />
      <ActionButton action="history" />
      <ActionButton action="delete" />
    </Toolbar>
  );
}

export function InTableRow() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: 320,
        padding: '10px 16px',
        border: '1px solid #e2e8f0',
        borderRadius: 8,
        background: '#fff',
      }}
    >
      <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>Reagent kit · RK-204</span>
      <Toolbar>
        <ActionButton action="edit" />
        <ActionButton action="delete" />
      </Toolbar>
    </div>
  );
}

export function States() {
  return (
    <Toolbar>
      <ActionButton action="edit" disabled />
      <ActionButton action="duplicate" loading />
    </Toolbar>
  );
}
