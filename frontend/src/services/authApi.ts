// ==============================================================================
// ReCall by sunil4224 – Authentication & Admin User Management Service
// ==============================================================================

import { apiClient } from './api';

export interface AuthUser {
  id: number;
  username: string;
  name: string;
  email?: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER' | (string & {});
  status?: string;
  createdBy?: string;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: number;
  username: string;
  name: string;
  role: string;
}

export interface UserContributionStats {
  userId: number;
  username: string;
  name: string;
  role: string;
  status: string;
  entriesCount: number;
  categoriesCount: number;
  lastLoginAt?: string;
  createdAt: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  totalEntries: number;
  totalCategories: number;
  totalActivityLogs: number;
  userContributions: UserContributionStats[];
}

export interface ActivityLog {
  id: number;
  userId?: number;
  username: string;
  action: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface CreateUserPayload {
  username: string;
  password: string;
  name?: string;
  email?: string;
  role?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

const TOKEN_KEY = 'recall_token';
const USER_KEY = 'recall_user';

export const authApi = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getStoredUser(): AuthUser | null {
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  isAdmin(): boolean {
    const user = this.getStoredUser();
    return user?.role === 'ROLE_ADMIN';
  },

  async login(username: string, password: string): Promise<AuthUser> {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', {
      username: username.trim(),
      password,
    });

    const authData = res.data.data;
    localStorage.setItem(TOKEN_KEY, authData.token);

    const user: AuthUser = {
      id: authData.userId,
      username: authData.username,
      name: authData.name,
      role: authData.role,
    };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  async fetchCurrentUser(): Promise<AuthUser | null> {
    if (!this.getToken()) return null;
    try {
      const res = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
      const user = res.data.data;
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return user;
    } catch {
      this.logout();
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Admin Management Endpoints
  async getAllUsers(): Promise<AuthUser[]> {
    const res = await apiClient.get<ApiResponse<AuthUser[]>>('/admin/users');
    return res.data.data;
  },

  async createUser(payload: CreateUserPayload): Promise<AuthUser> {
    const res = await apiClient.post<ApiResponse<AuthUser>>('/admin/users', payload);
    return res.data.data;
  },

  async deleteUser(id: number | string): Promise<void> {
    await apiClient.delete(`/admin/users/${id}`);
  },

  async getOverviewStats(): Promise<AdminOverviewStats> {
    const res = await apiClient.get<ApiResponse<AdminOverviewStats>>('/admin/overview-stats');
    return res.data.data;
  },

  async getActivityLogs(username?: string): Promise<ActivityLog[]> {
    const params = username && username.trim() !== '' ? { username: username.trim() } : {};
    const res = await apiClient.get<ApiResponse<ActivityLog[]>>('/admin/activity-logs', { params });
    return res.data.data;
  },
};
