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


export interface AuthApiResponse {
  success: boolean;
  message: string;
  data: LoginResponse;
}

/**
 * Login with email and password
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await apiFetch<AuthApiResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    credentials: 'include', //  Required to accept httpOnly cookie
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Login failed');
  }

  const data = response.data;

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


export interface UserApiResponse {
  success: boolean;
  message: string;
  data: User;
}

/**
 * Get current user from token (verify token is valid)
 */
export async function getCurrentUser(): Promise<User> {
  const response = await apiFetch<UserApiResponse>('/users/profile');

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch user profile');
  }

  return response.data;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!localStorage.getItem('accessToken');
}

