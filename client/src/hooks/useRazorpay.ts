import { useEffect, useState } from 'react';

declare global {
    interface Window {
        Razorpay: any;
    }
}

export const useRazorpay = () => {
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        // Check if already loaded
        if (window.Razorpay) {
            setLoaded(true);
            return;
        }

        // Create script element
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;

        script.onload = () => setLoaded(true);
        script.onerror = () => setError(new Error('Failed to load Razorpay SDK'));

        document.body.appendChild(script);

        return () => {
            // Cleanup on unmount
            document.body.removeChild(script);
        };
    }, []);

    return { loaded, error, Razorpay: window.Razorpay };
};
