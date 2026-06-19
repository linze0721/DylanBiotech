import React from 'react';
import { DataTable } from '@dylan/ui';

type Product = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  price: string;
  status: 'In stock' | 'Low' | 'Out';
};

const rows: Product[] = [
  { id: '1', name: 'Catalase assay kit', sku: 'RK-204', stock: 1240, price: '$148.00', status: 'In stock' },
  { id: '2', name: 'Lysis buffer (500ml)', sku: 'LB-051', stock: 86, price: '$32.50', status: 'Low' },
  { id: '3', name: 'PCR master mix', sku: 'PM-330', stock: 0, price: '$210.00', status: 'Out' },
  { id: '4', name: 'Pipette tips, sterile', sku: 'PT-010', stock: 4300, price: '$19.99', status: 'In stock' },
];

const statusColors: Record<Product['status'], { bg: string; fg: string }> = {
  'In stock': { bg: '#f0fdf4', fg: '#16a34a' },
  Low: { bg: '#fff7ed', fg: '#ea580c' },
  Out: { bg: '#fef2f2', fg: '#dc2626' },
};

const Badge = ({ status }: { status: Product['status'] }) => {
  const c = statusColors[status];
  return (
    <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 9999, fontSize: 12, fontWeight: 500, background: c.bg, color: c.fg }}>
      {status}
    </span>
  );
};

const columns = [
  { key: 'name', label: 'Product' },
  { key: 'sku', label: 'SKU' },
  { key: 'stock', label: 'Stock', align: 'right' as const, render: (r: Product) => r.stock.toLocaleString() },
  { key: 'price', label: 'Price', align: 'right' as const },
  { key: 'status', label: 'Status', render: (r: Product) => <Badge status={r.status} /> },
];

export function Basic() {
  return <DataTable<Product> columns={columns} data={rows} rowKey={(r) => r.id} />;
}

export function WithPagination() {
  return (
    <DataTable<Product>
      columns={columns}
      data={rows}
      rowKey={(r) => r.id}
      pagination={{ page: 2, totalPages: 6, total: 124, limit: 20, itemLabel: 'products', onPageChange: () => {} }}
    />
  );
}

export function EmptyState() {
  return (
    <DataTable<Product>
      columns={columns}
      data={[]}
      rowKey={(r) => r.id}
      emptyTitle="No products found"
      emptyMessage="Try adjusting your filters or add a new product."
    />
  );
}

export function Loading() {
  return <DataTable<Product> columns={columns} data={[]} rowKey={(r) => r.id} loading loadingMessage="Loading products…" />;
}
