import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Login from '@/modules/auth/pages/Login';
import { BrowserRouter } from 'react-router-dom';

// --- MOCKS ---

// 1. Mock Hooks - Return dummy values to prevent real logic
vi.mock('@/modules/auth/hooks/auth/useFirebaseAuthRedirect', () => ({
    useFirebaseAuthRedirect: vi.fn(),
}));

vi.mock('@/modules/auth/hooks/auth/useGoogleAuthHandler', () => ({
    useGoogleAuthHandler: () => ({ handleGoogleAuth: vi.fn(), isPending: false }),
}));

vi.mock('@/modules/auth/hooks/auth/useOtpFlow', () => ({
    useOtpFlow: () => ({
        sendOtp: vi.fn(),
        isSendingOtp: false,
        sendOtpError: null,
        isVerifyingOtp: false,
        verifyOtpError: null,
    }),
}));

vi.mock('@/modules/auth/hooks/auth/useFirebasePhoneAuth', () => ({
    useFirebasePhoneAuth: () => ({
        sendPhoneOtp: vi.fn(),
        verifyPhoneOtp: vi.fn(),
        isSendingOtp: false,
        confirmationResult: null,
        error: null,
        resetPhoneAuth: vi.fn(),
    }),
}));

vi.mock('@/modules/auth/hooks/auth/useAuthForm', () => ({
    useAuthForm: vi.fn(),
}));

// 2. Mock API
vi.mock('@/api/authAPI', () => ({
    authAPI: {
        checkEmailAvailability: vi.fn().mockResolvedValue({ exists: true }),
    },
}));

// 3. Mock Navigation
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as object),
        useNavigate: () => mockNavigate,
    };
});

// 4. Mock Auth Context
// We mock the module so useAuth() returns our mock
const mockLogin = vi.fn();
const mockContextValue = {
    user: null,
    token: null,
    loading: false,
    login: mockLogin,
    logout: vi.fn(),
    register: vi.fn(),
    loginWithOtp: vi.fn(),
    setUser: vi.fn(),
    setToken: vi.fn(),
    isAuthenticated: false,
};

vi.mock('@/store/useAuthStore', () => ({
    useAuth: () => mockContextValue,
    AuthProvider: ({ children }: any) => <div>{children}</div>
}));

// 5. Mock Child Components to isolate issues
vi.mock('@/components/auth/LoginForm', () => ({
    default: () => <div>LoginForm Mock</div>
}));
vi.mock('@/components/auth/GoogleButton', () => ({
    GoogleButton: () => <div>Google Button Mock</div>
}));
vi.mock('@/components/auth/OtpForm', () => ({
    OtpForm: () => <div>Otp Form Mock</div>
}));
vi.mock('@/components/auth/AuthCardLayout', () => ({
    AuthCardLayout: ({ children }: any) => <div>{children}</div>
}));
vi.mock('@/components/auth/AuthErrorAlert', () => ({
    AuthErrorAlert: () => <div>Error Alert Mock</div>
}));
vi.mock('@/components/auth/PasswordField', () => ({
    // Forward ref might be needed if Controller uses ref, but let's try simple function first
    PasswordField: (props: any) => <input aria-label="Password" {...props} />
}));
vi.mock('@/shared/ui/components/GradientButton', () => ({
    GradientButton: ({ children, ...props }: any) => <button {...props}>{children}</button>
}));
vi.mock('@/shared/ui/components/StyledInput', () => ({
    StyledInput: (props: any) => <input {...props} />
}));

describe('Login Page', () => {
    it('renders LoginForm component', () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );

        expect(screen.getByText('LoginForm Mock')).toBeInTheDocument();
    });
});
