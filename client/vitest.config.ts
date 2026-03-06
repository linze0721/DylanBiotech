import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    plugins: [react()],
    test: {
        // 1. Accessibility: Making unit tests global to avoid importing 'describe', 'it', 'expect' in every file
        globals: true,

        // 2. Simulation: Use 'jsdom' to mock browser APIs (window, document) since Node.js doesn't have them
        environment: 'jsdom',

        // 3. Initialization: Files to run before tests start (e.g. extending expect matchers)
        setupFiles: './src/test/setup.ts',

        // 4. Styles: Process CSS files (useful if you test components that rely on specific class names/styles)
        css: false,

        // 5. Scope: Only run tests in files matching these patterns
        include: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
    resolve: {
        alias: {
            // 6. Mapping: Ensure '@/' imports resolve to 'src/' just like in your actual app code
            '@': path.resolve(__dirname, './src'),
        },
    },
});
