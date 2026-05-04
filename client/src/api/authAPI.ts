import axiosClient from './axiosClient';

export const authAPI = {
    checkEmailAvailability: async (email: string): Promise<{ exists: boolean }> => {
        const response = await axiosClient.get(`/auth/check-email?email=${encodeURIComponent(email)}`);
        return response.data as { exists: boolean };
    },

    sendOtp: async (email: string): Promise<{ message: string }> => {
        const response = await axiosClient.post('/auth/send-otp', { email });
        return response.data as { message: string };
    },

    verifyOtp: async (email: string, otp: string, password?: string): Promise<any> => {
        const response = await axiosClient.post('/auth/verify-otp', { email, otp, password });
        return response.data;
    },

    firebasePhoneLogin: async (idToken: string, phone: string | null, name?: string): Promise<any> => {
        const response = await axiosClient.post('/auth/firebase-phone-login', { idToken, phone, name });
        return response.data;
    },

    setInitialPassword: async (email: string, otp: string, newPassword: string): Promise<any> => {
        const response = await axiosClient.post('/auth/reset-password', { email, otp, newPassword });
        return response.data;
    }
};
