// src/services/authApi.ts
import { apiFetch } from '../utils/apiFetch';



export type LoginCredentials = {
  email: string;
  password: string;
};

export type User = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'user' | 'admin';
  adminLevel?: number;
  permissions?: string[];
};

export type LoginResponse = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'user' | 'admin';
  adminLevel?: number;
  permissions?: string[];
  token: string;
};

/**
 * Login with email and password
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const data = await apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    credentials: 'include', //  Required to accept httpOnly cookie
  });

  // Store token in localStorage
  if (data.token) {
    localStorage.setItem('accessToken', data.token);
  }

  return data;
}

/**
 * Logout - clear token from localStorage
 */
export function logout(): void {
  localStorage.removeItem('accessToken');
}

/**
 * Get current user from token (verify token is valid)
 */
export async function getCurrentUser(): Promise<User> {
  const response = await apiFetch<User>('/users/profile');
  return response;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!localStorage.getItem('accessToken');
}

