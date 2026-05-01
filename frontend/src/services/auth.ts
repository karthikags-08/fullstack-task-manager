import { api, setAuthTokens, clearAuthTokens } from './api';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../types/task';

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', data);

    setAuthTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.data.user));

    return res.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/register', data);

    setAuthTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.data.user));

    return res.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      clearAuthTokens();
    }
  },

  getStoredUser(): User | null {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken');
  },
};