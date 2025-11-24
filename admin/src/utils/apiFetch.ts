// src/utils/apiFetch.ts

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// Token refresh state
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: Error) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('accessToken');

  // Safely convert headers to a plain object
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Handle different header types
  if (options.headers) {
    if (options.headers instanceof Headers) {
      // Convert Headers object to plain object
      options.headers.forEach((value, key) => {
        headers[key] = value;
      });
    } else if (Array.isArray(options.headers)) {
      // Convert array of [key, value] pairs to object
      options.headers.forEach(([key, value]) => {
        headers[key] = value;
      });
    } else {
      // Plain object
      Object.assign(headers, options.headers);
    }
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          // Call refresh token endpoint
          // Note: We use fetch directly to avoid infinite loops and because we don't need the interceptor logic
          const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            // Credentials include cookies
            credentials: 'include',
          });

          if (refreshResponse.ok) {
            const data = await refreshResponse.json();
            if (data.token) {
              localStorage.setItem('accessToken', data.token);
              processQueue(null, data.token);

              // Retry original request with new token
              const newHeaders = { ...headers, Authorization: `Bearer ${data.token}` };
              return apiFetch(endpoint, { ...options, headers: newHeaders });
            }
          }

          // If refresh failed
          throw new Error('Refresh failed');
        } catch (refreshError) {
          processQueue(refreshError as Error, null);
          localStorage.removeItem('accessToken');
          window.location.href = '/admin/login';
          throw refreshError;
        } finally {
          isRefreshing = false;
        }
      } else {
        // If refreshing, queue the request
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              const newHeaders = { ...headers, Authorization: `Bearer ${token}` };
              resolve(apiFetch(endpoint, { ...options, headers: newHeaders }));
            },
            reject: (err: Error) => {
              reject(err);
            },
          });
        });
      }
    }

    let errorMessage = `HTTP error! status: ${response.status}`;

    try {
      // Clone the response so we can read it without consuming the original
      const clonedResponse = response.clone();
      const errorData = await clonedResponse.json();

      // Safely extract message from error response
      if (errorData && typeof errorData === 'object' && errorData !== null) {
        // Check if it's a plain object (has Object.prototype in its prototype chain)
        if (Object.prototype.toString.call(errorData) === '[object Object]') {
          errorMessage = errorData.message || errorData.error || errorMessage;
        } else {
          // If it's not a plain object, try to stringify it
          errorMessage = JSON.stringify(errorData);
        }
      } else if (typeof errorData === 'string') {
        errorMessage = errorData;
      }
    } catch (parseError) {
      // If JSON parsing fails, try to get text response
      try {
        const clonedResponse = response.clone();
        const text = await clonedResponse.text();
        if (text) {
          errorMessage = text;
        }
      } catch (textError) {
        // Use default error message
      }
    }

    throw new Error(errorMessage || 'Request failed');
  }

  // Handle 204 No Content (e.g., DELETE operations)
  if (response.status === 204) {
    return {} as T; // Return empty object for void responses
  }

  // Only parse JSON if there's a response body
  const text = await response.text();
  if (!text) {
    return {} as T;
  }

  return JSON.parse(text) as T;
}
