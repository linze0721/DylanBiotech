import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Checkout from '@/modules/checkout/pages/Checkout';
import { BrowserRouter } from 'react-router-dom';

// --- MOCKS ---

const mocks = vi.hoisted(() => ({
    navigate: vi.fn(),
    axiosGet: vi.fn(),
    axiosPost: vi.fn(),
    clearCart: vi.fn(),
}));

// Mock Navigation
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        useNavigate: () => mocks.navigate,
    };
});

// Mock Contexts - Using @ alias for robust resolution
vi.mock('@/context/CartContext', () => ({
    useCart: () => ({
        items: [
            {
                product: { _id: 'p1', name: 'Test Product', price: 100, image: 'img.jpg' },
                quantity: 1,
                variant: { _id: 'v1', name: 'Size M', price: 100 }
            }
        ],
        subtotal: 100,
        clearCart: mocks.clearCart,
    }),
}));

vi.mock('@/store/useAuthStore', () => ({
    useAuth: () => ({
        user: { _id: 'u1', name: 'Test User', email: 'test@example.com' },
    }),
}));

// Mock Hooks
vi.mock('@/modules/checkout/hooks/checkout/useRazorpay', () => ({
    useRazorpay: () => ({
        loaded: true,
        Razorpay: vi.fn(),
    }),
}));

vi.mock('@/components/layout/Layout', () => ({
    Layout: ({ children }: any) => <div>{children}</div>
}));

// Mock API Client
vi.mock('@/api/axiosClient', () => ({
    default: {
        get: mocks.axiosGet,
        post: mocks.axiosPost,
    }
}));

// Mock React Icons to prevent ESM issues
vi.mock('react-icons/fi', () => ({
    FiMapPin: () => <span>MapPin</span>,
    FiCreditCard: () => <span>CreditCard</span>,
    FiCheck: () => <span>Check</span>,
    FiPlus: () => <span>Plus</span>,
}));

describe.skip('Checkout Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        // Specific API Responses
        mocks.axiosGet.mockImplementation(async (url: string) => {
            if (url === '/settings/public') {
                return {
                    data: {
                        success: true,
                        data: {
                            payment: { razorpay: { enabled: true, keyId: 'key' } },
                            tax: { rate: 10, label: 'TAX' },
                            shipping: { standardCost: 50, freeShippingThreshold: 500 },
                        }
                    }
                };
            }
            if (url === '/users/profile') {
                return {
                    data: {
                        success: true,
                        data: {
                            addresses: [
                                {
                                    _id: 'addr1',
                                    name: 'Home',
                                    phone: '1234567890',
                                    street: '123 St',
                                    city: 'City',
                                    state: 'State',
                                    zipCode: '10001',
                                    country: 'Country',
                                    isDefault: true
                                }
                            ]
                        }
                    }
                };
            }
            return { data: {} };
        });

        mocks.axiosPost.mockImplementation(async (url: string) => {
            if (url === '/orders') {
                return {
                    data: {
                        success: true,
                        data: { order: { _id: 'order123' } }
                    }
                };
            }
            return { data: {} };
        });
    });

    it('renders checkout details and summary', async () => {
        render(
            <BrowserRouter>
                <Checkout />
            </BrowserRouter>
        );

        // Wait for page title
        expect(screen.getByText('Checkout')).toBeInTheDocument();

        // Check for product
        expect(screen.getByText('Test Product')).toBeInTheDocument();

        // Check for totals (Subtotal 100 + Tax 10 + Shipping 50 = 160)
        await waitFor(() => {
            expect(screen.getByText('₹160.00')).toBeInTheDocument();
        });

        // Check Addresses loaded
        await waitFor(() => {
            expect(screen.getByText('123 St')).toBeInTheDocument();
            expect(screen.getByText('Home')).toBeInTheDocument();
        });
    });

    it('places a COD order successfully', async () => {
        render(
            <BrowserRouter>
                <Checkout />
            </BrowserRouter>
        );

        // Wait for address to load to ensure interactivity
        await waitFor(() => {
            expect(screen.getByText('123 St')).toBeInTheDocument();
        });

        // Select COD 
        // Using getByLabelText with exact match false or a clearer selector if possible
        const codRadio = document.querySelector('input[value="COD"]');
        if (codRadio) fireEvent.click(codRadio);

        // Place Order button might be disabled initially?
        // It depends on loading or addresses. Address is selected by default in our mock logic (isDefault: true).

        const placeBtn = screen.getByText('Place Order');
        fireEvent.click(placeBtn);

        // Verify API Call
        await waitFor(() => {
            expect(mocks.axiosPost).toHaveBeenCalledWith('/orders', expect.objectContaining({
                paymentMethod: 'COD'
            }));
        }, { timeout: 2000 });

        // Verify Redirect
        await waitFor(() => {
            expect(mocks.navigate).toHaveBeenCalledWith('/order-confirmation/order123');
            expect(mocks.clearCart).toHaveBeenCalled();
        });
    });
});
