import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, LoginRequest, RegisterRequest } from '@/types';
import { mockAuth } from '@/services/mockAuth';
import { logger } from '@/utils/logger';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null });

        try {
          const response = await mockAuth.login(credentials);

          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
          });

          logger.info('User logged in', { userId: response.user.userId });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Login failed';
          set({ error: message, isLoading: false });
          logger.error('Login failed', error);
          throw error;
        }
      },

      register: async (data: RegisterRequest) => {
        set({ isLoading: true, error: null });

        try {
          const response = await mockAuth.register(data);

          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
          });

          logger.info('User registered', { userId: response.user.userId });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Registration failed';
          set({ error: message, isLoading: false });
          logger.error('Registration failed', error);
          throw error;
        }
      },

      logout: async () => {
        try {
          await mockAuth.logout();
        } catch (error) {
          logger.error('Logout error', error);
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            error: null,
          });

          logger.info('User logged out');
        }
      },

      loadUser: () => {
        const user = mockAuth.getCurrentUser();
        if (user) {
          set({ user, isAuthenticated: true });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
