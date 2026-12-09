import { useMutation, useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import type { RegisterData, LoginData, ApiResponse, AuthResponse, User } from '../types';

export const useAuth = () => {
  const { setAuth, logout: logoutStore } = useAuthStore();

  const register = useMutation({
    mutationFn: async (data: RegisterData) => {
      const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
      return response.data;
    },
    onSuccess: (data) => {
      if (data.data) {
        setAuth(data.data.user, data.data.token);
      }
    },
  });

  const login = useMutation({
    mutationFn: async (data: LoginData) => {
      const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
      return response.data;
    },
    onSuccess: (data) => {
      if (data.data) {
        setAuth(data.data.user, data.data.token);
      }
    },
  });

  const logout = useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSuccess: () => {
      logoutStore();
    },
  });

  // On the auth screens a stale token must not trigger /auth/me: the 401 would
  // redirect back to /login and loop, leaving a blank page.
  const onAuthScreen =
    typeof window !== 'undefined' && /^\/(login|register)\b/.test(window.location.pathname);

  const getCurrentUser = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<User>>('/auth/me');
      return response.data.data;
    },
    enabled: !!useAuthStore.getState().token && !onAuthScreen,
  });

  return {
    register,
    login,
    logout,
    getCurrentUser,
  };
};
