import axiosClient from './axiosClient';

export const authAPI = {
    checkEmailAvailability: async (email: string): Promise<{ exists: boolean }> => {
        const response = await axiosClient.get(`/auth/check-email?email=${encodeURIComponent(email)}`);
        // Handle ApiResponse structure: { success: true, data: { exists: boolean }, ... }
        const responseData = response.data as any;
        return (responseData.data || responseData) as { exists: boolean };
    },

    sendOtp: async (email: string): Promise<{ message: string }> => {
        const response = await axiosClient.post('/auth/send-otp', { email });
        const responseData = response.data as any;
        return (responseData.data || responseData) as { message: string };
    },

    verifyOtp: async (email: string, otp: string, password?: string): Promise<any> => {
        const response = await axiosClient.post('/auth/verify-otp', { email, otp, password });
        const responseData = response.data as any;
        return responseData.data || responseData;
    },

    firebasePhoneLogin: async (idToken: string, phone: string | null, name?: string): Promise<any> => {
        const response = await axiosClient.post('/auth/firebase-phone-login', { idToken, phone, name });
        const responseData = response.data as any;
        return responseData.data || responseData;
    }
};
