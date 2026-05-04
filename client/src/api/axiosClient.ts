import axios from 'axios';
import { ApiResponse } from '../types/api';

const axiosClient = axios.create({
    baseURL: '/api/v1', // Proxy handles the target
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Add Auth Token
axiosClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Auto-unwrap ApiResponse and handle errors
let isRefreshing = false;
let failedQueue: Array<any> = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

axiosClient.interceptors.response.use(
    (response) => {
        // Auto-unwrap ApiResponse: { success, message, data } → data
        if (response.data && typeof response.data === 'object' && 'success' in response.data) {
            response.data = response.data.data;
        }
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Extract human-readable message and validation errors from server response
        const responseData = error.response?.data;
        const serverMessage = responseData?.message;
        const validationErrors = responseData?.errors;

        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers['Authorization'] = 'Bearer ' + token;
                        return axiosClient(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // Call refresh token endpoint with credentials (cookies)
                const response = await axios.post<ApiResponse<{ token: string }>>('/api/v1/auth/refresh-token', {}, {
                    withCredentials: true
                });

                // The refresh call uses raw axios (not axiosClient), so response still has ApiResponse wrapper
                const refreshPayload = response.data?.data ?? response.data;
                const token = refreshPayload?.token;

                if (token) {
                    localStorage.setItem('token', token);
                    if (sessionStorage.getItem('token')) {
                        sessionStorage.setItem('token', token);
                    }

                    axiosClient.defaults.headers.common['Authorization'] = 'Bearer ' + token;
                    originalRequest.headers['Authorization'] = 'Bearer ' + token;

                    processQueue(null, token);
                    return axiosClient(originalRequest);
                } else {
                    throw new Error('Refresh failed');
                }
            } catch (refreshError) {
                processQueue(refreshError, null);
                // Optional: Redirect to login
                // window.location.href = '/login';
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        // Surface the server's human-readable message as the primary error message
        // so catch blocks can simply use error.message instead of digging into error.response.data
        if (serverMessage) {
            error.message = serverMessage;
            if (validationErrors) {
                // @ts-ignore - custom property
                error.validationErrors = validationErrors;
            }
        } else if (error.response?.headers?.['content-type']?.includes('text/html')) {
            error.message = 'Server is currently unavailable (502 Gateway Error).';
        }

        return Promise.reject(error);
    }
);

export default axiosClient;
