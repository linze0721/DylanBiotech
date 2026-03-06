import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';

describe('React Smoke Test', () => {
    it('should render div', () => {
        const { container } = render(<div>Hello</div>);
        expect(container).toBeTruthy();
    });
});
