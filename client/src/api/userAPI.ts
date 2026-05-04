import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Fetch user profile */
export const getProfile = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.USERS.PROFILE);
    return response.data;
};

/** Update user profile */
export const updateProfile = async (data: Record<string, unknown>) => {
    const response = await axiosClient.put(API_ENDPOINTS.USERS.PROFILE, data);
    return response.data;
};

/** Change password */
export const changePassword = async (data: { currentPassword: string; newPassword: string }) => {
    const response = await axiosClient.post(API_ENDPOINTS.USERS.CHANGE_PASSWORD, data);
    return response.data;
};

/** Delete account */
export const deleteAccount = async (data: { password: string }) => {
    const response = await axiosClient.delete(API_ENDPOINTS.USERS.DELETE_ACCOUNT, { data } as any);
    return response.data;
};

/** Fetch all addresses (via profile endpoint) */
export const getAddresses = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.USERS.PROFILE);
    const profile = response.data;
    return profile.addresses || [];
};

/** Create a new address */
export const createAddress = async (data: Record<string, unknown>) => {
    const response = await axiosClient.post(API_ENDPOINTS.USERS.ADDRESS, data);
    return response.data;
};

/** Update an existing address */
export const updateAddress = async (id: string, data: Record<string, unknown>) => {
    const response = await axiosClient.put(API_ENDPOINTS.USERS.ADDRESS_BY_ID(id), data);
    return response.data;
};

/** Delete an address */
export const deleteAddress = async (id: string) => {
    const response = await axiosClient.delete(API_ENDPOINTS.USERS.ADDRESS_BY_ID(id));
    return response.data;
};

/** Set an address as default */
export const setDefaultAddress = async (id: string) => {
    const response = await axiosClient.put(API_ENDPOINTS.USERS.ADDRESS_DEFAULT(id));
    return response.data;
};
