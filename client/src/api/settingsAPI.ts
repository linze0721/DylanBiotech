import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Fetch public settings (tax, shipping) */
export const getPublicSettings = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.SETTINGS.PUBLIC);
    const data = response.data as any;
    return data.data || data;
};
