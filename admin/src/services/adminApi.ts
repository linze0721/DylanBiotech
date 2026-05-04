// src/services/adminApi.ts
import { apiFetch } from '../utils/apiFetch';

export interface DashboardStats {
  users: {
    total: number;
    totalAdmins: number;
    totalRegularUsers: number;
    deletedUsers: number;
    newUsersThisMonth: number;
    newUsersThisWeek: number;
    usersWithPhone: number;
    usersWithoutPhone: number;
  };
  products: {
    total: number;
    active: number;
    inactive: number;
    featured: number;
    lowStock: number;
  };
  categories: {
    total: number;
    active: number;
    mainCategories: number;
    subCategories: number;
  };
  recentActivity: {
    usersCreatedLast7Days: number;
    usersCreatedLast30Days: number;
  };
  inventory: {
    totalProducts: number;
    totalStock: number;
    stockValueAtCost: number;
    stockValueAtSelling: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  stats?: T;
  message?: string;
}

export type AdminLevel = 1 | 2 | 3; // MODERATOR = 1, ADMIN = 2, SUPER_ADMIN = 3

export type Permission =
  | 'view_users' | 'manage_users' | 'delete_users' | 'manage_user_roles'
  | 'view_products' | 'create_products' | 'update_products' | 'delete_products'
  | 'view_categories' | 'manage_categories'
  | 'view_tag_categories' | 'manage_tag_categories'
  | 'view_admins' | 'manage_admins' | 'manage_admin_permissions'
  | 'view_analytics' | 'view_dashboard'
  | 'manage_settings';

export interface Admin {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'admin';
  adminLevel?: AdminLevel;
  permissions?: Permission[];
  isDeleted?: boolean;
  deletedAt?: string | null;
  createdAt: string;
}

export interface ListAdminsResponse {
  success: boolean;
  admins: Admin[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminResponse {
  success: boolean;
  admin: Admin;
  message?: string;
}

export interface UpdateAdminPermissionsInput {
  adminLevel?: AdminLevel;
  permissions?: Permission[];
}

/**
 * Fetch admin dashboard statistics
 */

/**
 * Fetch admin dashboard statistics
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  // Use 'any' for the generic to avoid type mismatch during unwrapping, 
  // or define a proper wrapper type if preferred.
  // The server returns nested structure: { success: true, data: { success: true, stats: { ... } } }
  // OR just { success: true, data: { stats: { ... } } } depending on controller.
  // Based on admin.controller.ts: ApiResponse.success(..., { success: true, stats })
  // So data = { success: true, stats: ... }

  const response = await apiFetch<any>('/admin/stats');

  // Check top-level success
  if (!response.success) {
    throw new Error(response.message || 'Failed to fetch dashboard statistics');
  }

  // Unwrap data
  const data = response.data;
  if (!data || !data.stats) {
    throw new Error('Invalid response structure for dashboard stats');
  }

  return data.stats;
}

/**
 * List all admins (Super admin only)
 */
export async function listAdmins(params?: {
  page?: number;
  limit?: number;
  adminLevel?: AdminLevel;
  search?: string;
  includeDeleted?: boolean;
}): Promise<ListAdminsResponse> {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.adminLevel) queryParams.append('adminLevel', params.adminLevel.toString());
  if (params?.search) queryParams.append('search', params.search);
  if (params?.includeDeleted) queryParams.append('includeDeleted', 'true');

  const response = await apiFetch<any>(`/admin/admins?${queryParams.toString()}`);
  return response.data;
}

/**
 * Get admin by ID (Super admin only)
 */
export async function getAdminById(adminId: string): Promise<AdminResponse> {
  const response = await apiFetch<any>(`/admin/admins/${adminId}`);
  return response.data;
}

/**
 * Update admin permissions and level (Super admin only)
 */
export async function updateAdminPermissions(
  adminId: string,
  updates: UpdateAdminPermissionsInput
): Promise<AdminResponse> {
  const response = await apiFetch<any>(`/admin/admins/${adminId}/permissions`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  return response.data;
}

/**
 * Grant permission to admin (Super admin only)
 */
export async function grantPermission(
  adminId: string,
  permission: Permission
): Promise<AdminResponse> {
  const response = await apiFetch<any>(`/admin/admins/${adminId}/permissions/grant`, {
    method: 'POST',
    body: JSON.stringify({ permission }),
  });
  return response.data;
}

/**
 * Revoke permission from admin (Super admin only)
 */
export async function revokePermission(
  adminId: string,
  permission: Permission
): Promise<AdminResponse> {
  const response = await apiFetch<any>(`/admin/admins/${adminId}/permissions/revoke`, {
    method: 'POST',
    body: JSON.stringify({ permission }),
  });
  return response.data;
}

/**
 * Promote user to admin (via user role update)
 */
export async function promoteUserToAdmin(
  userId: string,
  adminLevel?: AdminLevel
): Promise<{ success: boolean; user: any; message?: string }> {
  const response = await apiFetch<{ success: boolean; user: any; message?: string }>(
    `/users/${userId}/role`,
    {
      method: 'PUT',
      body: JSON.stringify({ role: 'admin', adminLevel }),
    }
  );
  return response;
}



/**
 * Get financial analytics
 */
export async function getFinancialStats(period: 'daily' | 'weekly' | 'monthly'): Promise<any> {
  // Use `any` for the response type to avoid strict matching errors, then extract `data`
  const response = await apiFetch<any>(`/analytics/financial?period=${period}`);
  if (!response.success || !response.data?.stats) {
    throw new Error(response.message || 'Failed to fetch financial stats');
  }
  return response.data.stats;
}

/**
 * Update order return status
 */
export async function updateOrderReturnStatus(orderId: string, status: string, adminNote?: string): Promise<any> {
  const response = await apiFetch<any>(`/orders/${orderId}/return`, {
    method: 'PUT',
    body: JSON.stringify({ status, adminNote }),
  });
  return response;
}

/**
 * Update order tracking info
 */
export const updateOrderTracking = async (orderId: string, trackingData: { carrier: string, trackingNumber: string, trackingUrl?: string }) => {
  const response = await apiFetch<any>(`/orders/${orderId}/tracking`, {
    method: 'PUT',
    body: JSON.stringify(trackingData),
  });
  return response;
};

/**
 * Admin cancel order
 */
export async function adminCancelOrder(orderId: string, reason: string): Promise<any> {
  const response = await apiFetch<any>(`/orders/admin/${orderId}/cancel`, {
    method: 'PUT',
    body: JSON.stringify({ reason }),
  });
  return response;
}

/**
 * Process refund for an order
 */
export async function processRefund(orderId: string, amount: number, reason: string): Promise<any> {
  const response = await apiFetch<any>(`/orders/admin/${orderId}/refund`, {
    method: 'POST',
    body: JSON.stringify({ amount, reason }),
  });
  return response;
}

/**
 * Get inventory analytics
 */
export async function getInventoryStats(): Promise<any> {
  const response = await apiFetch<any>('/analytics/inventory');
  if (!response.success || !response.data?.stats) {
    throw new Error(response.message || 'Failed to fetch inventory stats');
  }
  return response.data.stats;
}

/**
 * Adjust stock for a product
 */
export async function adjustStock(
  productId: string,
  adjustment: number,
  reason: string,
  variantSku?: string
): Promise<any> {
  const response = await apiFetch<any>(`/inventory/${productId}/adjust`, {
    method: 'POST',
    body: JSON.stringify({ adjustment, reason, variantSku }),
  });
  return response;
}

/**
 * Bulk update stock for multiple products
 */
export async function bulkUpdateStock(
  updates: Array<{
    productId: string;
    adjustment: number;
    reason: string;
    variantSku?: string;
  }>
): Promise<any> {
  const response = await apiFetch<any>('/inventory/bulk-update', {
    method: 'POST',
    body: JSON.stringify({ updates }),
  });
  return response;
}

/**
 * Get inventory report
 */
export async function getInventoryReport(filters?: {
  lowStock?: boolean;
  outOfStock?: boolean;
  category?: string;
}): Promise<any> {
  const queryParams = new URLSearchParams();
  if (filters?.lowStock) queryParams.append('lowStock', 'true');
  if (filters?.outOfStock) queryParams.append('outOfStock', 'true');
  if (filters?.category) queryParams.append('category', filters.category);

  const response = await apiFetch<any>(`/inventory/report?${queryParams.toString()}`);
  return response;
}

