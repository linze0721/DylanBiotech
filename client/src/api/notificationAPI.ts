import axiosClient from './axiosClient';

const BASE_URL = '/notifications';

/**
 * Fetch notifications for the current user
 * @param page Page number
 * @param limit Notifications per page
 */
export const getMyNotifications = async (page = 1, limit = 20) => {
    const response = await axiosClient.get(`${BASE_URL}?page=${page}&limit=${limit}`);
    return response.data;
};

/**
 * Mark a specific notification as read
 * @param id Notification ID
 */
export const markNotificationAsRead = async (id: string) => {
    const response = await axiosClient.put(`${BASE_URL}/${id}/read`);
    return response.data;
};

/**
 * Mark all notifications for the current user as read
 */
export const markAllNotificationsAsRead = async () => {
    const response = await axiosClient.put(`${BASE_URL}/read-all`);
    return response.data;
};
