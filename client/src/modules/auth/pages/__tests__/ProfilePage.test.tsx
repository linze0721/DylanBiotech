import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ProfilePage from '@/modules/auth/pages/ProfilePage';
import { BrowserRouter } from 'react-router-dom';

// --- MOCKS ---

const mocks = vi.hoisted(() => ({
    logout: vi.fn(),
    // navigate removed - using real router
}));

// Mock Router Removed - Using Real BrowserRouter

// Mock Auth
vi.mock('../../store/useAuthStore', () => {
    const user = { name: 'Test User', email: 'test@example.com' };
    return {
        useAuth: () => ({
            user,
            loading: false,
            logout: mocks.logout,
        }),
    };
});

// Mock Layout - Using RELATIVE path
vi.mock('../../components/layout/Layout', () => ({
    Layout: ({ children }: any) => <div data-testid="layout">{children}</div>
}));

// Mock API Client - INLINED implementation to avoid hoisting issues
vi.mock('../../api/axiosClient', () => ({
    default: {
        get: vi.fn().mockResolvedValue({
            data: {
                success: true,
                data: {
                    name: 'Test User',
                    email: 'test@example.com'
                }
            }
        }),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    }
}));

// Mock Framer Motion
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock ALL Child Components with RELATIVE paths
vi.mock('../../components/profile/ProfileOverview', () => ({
    ProfileOverview: () => <div>Profile Overview Component</div>
}));
vi.mock('../../components/profile/AddressTab', () => ({
    AddressTab: () => <div>Address Manager Component</div>
}));
vi.mock('../../components/profile/OrdersTab', () => ({
    OrdersTab: () => <div>Order History Component</div>
}));
vi.mock('../../components/profile/WishlistTab', () => ({
    WishlistTab: () => <div>Wishlist Component</div>
}));
vi.mock('../../components/profile/SettingsTab', () => ({
    SettingsTab: () => <div>Settings Component</div>
}));

vi.mock('../../components/layout/Navigation', () => ({
    default: () => <div>Navbar Mock</div>
}));

describe('Profile Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders profile overview by default', async () => {
        render(
            <BrowserRouter>
                <ProfilePage />
            </BrowserRouter>
        );

        // Expect Profile Overview to appear
        expect(await screen.findByText('Profile Overview Component')).toBeInTheDocument();
    });

    it('can navigate to orders tab', async () => {
        render(
            <BrowserRouter>
                <ProfilePage />
            </BrowserRouter>
        );

        const ordersTab = await screen.findByText(/Order History/i);
        expect(ordersTab).toBeInTheDocument();

        fireEvent.click(ordersTab);

        // Should now update URL logic correctly
        expect(await screen.findByText('Order History Component')).toBeInTheDocument();
    });
});
