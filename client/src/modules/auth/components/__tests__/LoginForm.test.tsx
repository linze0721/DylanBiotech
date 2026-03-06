import { describe, it, expect, vi } from 'vitest';
import { forwardRef } from 'react';
import { render, screen } from '@testing-library/react';
import LoginForm from '../LoginForm';
import { BrowserRouter } from 'react-router-dom';

// --- MOCKS ---

// Define mocks using vi.hoisted
const mocks = vi.hoisted(() => ({
    login: vi.fn(),
    register: vi.fn(),
}));

// Basic hook mocks to prevent crashes
vi.mock('@/modules/auth/hooks/auth/useFirebaseAuthRedirect', () => ({ useFirebaseAuthRedirect: vi.fn() }));
vi.mock('@/modules/auth/hooks/auth/useGoogleAuthHandler', () => ({ useGoogleAuthHandler: () => ({ handleGoogleAuth: vi.fn(), isPending: false }) }));
vi.mock('@/modules/auth/hooks/auth/useOtpFlow', () => ({ useOtpFlow: () => ({ sendOtp: vi.fn(), isSendingOtp: false, isVerifyingOtp: false }) }));
vi.mock('@/modules/auth/hooks/auth/useFirebasePhoneAuth', () => ({ useFirebasePhoneAuth: () => ({ sendPhoneOtp: vi.fn(), resetPhoneAuth: vi.fn() }) }));

vi.mock('@/modules/auth/hooks/auth/useAuthForm', () => ({
    useAuthForm: () => ({
        register: vi.fn(),
        handleSubmit: (fn: any) => (e: any) => { e?.preventDefault(); fn({}); },
        formState: { errors: {} },
        control: {},
        watch: vi.fn(),
        setValue: vi.fn(),
        getValues: vi.fn(),
        reset: vi.fn(),
        setError: vi.fn(),
        clearErrors: vi.fn(),
    }),
}));

vi.mock('@/api/authAPI', () => ({
    authAPI: { checkEmailAvailability: vi.fn().mockResolvedValue({ exists: true }) },
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return { ...(actual as object), useNavigate: () => mockNavigate };
});

vi.mock('@/store/useAuthStore', () => ({
    useAuth: () => ({
        user: null,
        token: null,
        loading: false,
        login: mocks.login,
        isAuthenticated: false,
    }),
}));

// Mock UI components
vi.mock('@/components/auth/GoogleButton', () => ({ GoogleButton: () => <div>Google Button Mock</div> }));
vi.mock('@/components/auth/OtpForm', () => ({ OtpForm: () => <div>Otp Form Mock</div> }));
vi.mock('@/components/auth/AuthCardLayout', () => ({ AuthCardLayout: ({ children }: any) => <div>{children}</div> }));
vi.mock('@/components/auth/AuthErrorAlert', () => ({ AuthErrorAlert: () => <div>Error Alert Mock</div> }));

vi.mock('@mui/material', () => ({
    Box: ({ children }: any) => <div>{children}</div>,
    Button: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
    Divider: ({ children }: any) => <div>{children}</div>,
    TextField: (props: any) => <input {...props} data-testid="mock-textfield" />,
    Fade: ({ children, in: open }: any) => open ? <div>{children}</div> : null,
    Typography: ({ children }: any) => <span>{children}</span>,
    InputAdornment: () => null,
    Checkbox: () => <input type="checkbox" />,
    FormControlLabel: ({ control, label }: any) => <label>{control} {label}</label>,
    Link: ({ children }: any) => <a>{children}</a>
}));

vi.mock('@mui/icons-material', () => ({
    Email: () => <span>EmailIcon</span>,
    Login: () => <span>LoginIcon</span>,
    PhoneAndroid: () => <span>PhoneIcon</span>,
    Visibility: () => <span>Eye</span>,
    VisibilityOff: () => <span>EyeOff</span>
}));

vi.mock('@/shared/ui/components/GradientButton', () => ({
    GradientButton: ({ children, onClick, type }: any) => <button type={type} onClick={onClick}>{children}</button>
}));

vi.mock('@/shared/ui/components/StyledInput', () => ({
    StyledInput: forwardRef((props: any, ref: any) => <input ref={ref} {...props} />)
}));

vi.mock('@/components/auth/PasswordField', () => ({
    PasswordField: forwardRef((props: any, ref: any) => <input ref={ref} {...props} type="password" />)
}));

describe('LoginForm Component', () => {
    it('renders form elements correctly', () => {
        render(
            <BrowserRouter>
                <LoginForm />
            </BrowserRouter>
        );

        expect(screen.getByText('Google Button Mock')).toBeInTheDocument();
        expect(screen.getByText('Sign In')).toBeInTheDocument();
    });
});
