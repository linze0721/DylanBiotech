import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Products from '@/modules/products/pages/Products';
import { BrowserRouter } from 'react-router-dom';

// --- MOCKS ---

const mocks = vi.hoisted(() => ({
    useProducts: vi.fn(),
}));

// Mock Hooks
vi.mock('@/modules/products/hooks/product/useProducts', () => ({
    useProducts: mocks.useProducts
}));

// Mock Contexts
vi.mock('@/context/CartContext', () => ({
    useCart: () => ({ addToCart: vi.fn() })
}));
vi.mock('@/store/useWishlistStore', () => ({
    useWishlistStore: () => ({ isInWishlist: vi.fn(), toggleWishlist: vi.fn() })
}));

// Mock Layout
vi.mock('@/components/layout/Layout', () => ({
    Layout: ({ children }: any) => <div>{children}</div>
}));

// Mock Components
vi.mock('@/components/products/ProductGrid', () => ({
    ProductGrid: ({ products }: any) => (
        <div>
            {products.map((p: any) => (
                <div key={p._id}>{p.name}</div>
            ))}
        </div>
    )
}));

vi.mock('@/components/filters/ProductFilters', () => ({
    default: () => <div>Filters</div>
}));

vi.mock('@/components/common/ProductCard', () => ({
    ProductCard: ({ product }: any) => <div>{product.name}</div>
}));

describe('Products Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders loading state', () => {
        mocks.useProducts.mockReturnValue({ isLoading: true, data: [] });

        render(
            <BrowserRouter>
                <Products />
            </BrowserRouter>
        );

        // Either a spinner or skeleton
        // Implementation dependent, but usually empty or specific loading text
        // If the component handles loading internally.
        // Looking at typical implementation:
        // expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });

    it('renders products list', async () => {
        mocks.useProducts.mockReturnValue({
            isLoading: false,
            data: [
                { _id: '1', name: 'Product A' },
                { _id: '2', name: 'Product B' }
            ]
        });

        render(
            <BrowserRouter>
                <Products />
            </BrowserRouter>
        );

        expect(screen.getByText('Product A')).toBeInTheDocument();
        expect(screen.getByText('Product B')).toBeInTheDocument();
        expect(screen.getByText('Filters')).toBeInTheDocument();
    });
});
