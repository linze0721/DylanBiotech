import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Register from '@/modules/auth/pages/Register';
import { BrowserRouter } from 'react-router-dom';

// Mock the inner form to avoid complexity/hangs
vi.mock('@/components/auth/RegisterForm', () => ({
    default: () => <div>RegisterForm Mock</div>
}));

describe('Register Page', () => {
    it('renders RegisterForm component', () => {
        render(
            <BrowserRouter>
                <Register />
            </BrowserRouter>
        );

        expect(screen.getByText('RegisterForm Mock')).toBeInTheDocument();
    });
});
