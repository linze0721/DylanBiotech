import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Fetch public settings (tax, shipping) */
export const getPublicSettings = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.SETTINGS.PUBLIC);
    return response.data;
};

/** Fetch user-specific settings (notifications, display preferences) */
export const getUserSettings = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.SETTINGS.USER);
    return response.data;
};

/** Update user-specific settings */
export const updateUserSettings = async (settings: any) => {
    const response = await axiosClient.put(API_ENDPOINTS.SETTINGS.USER, settings);
    return response.data;
};
