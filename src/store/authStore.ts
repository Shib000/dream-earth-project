import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthResponse, LoginCredentials } from '@/types';
import { authAPI } from '@/lib/api';

interface AuthState {
  user: AuthResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

/**
 * Zustand was chosen for state management because:
 * 1. Simplicity: Minimal boilerplate compared to Redux
 * 2. Small footprint: ~1KB gzipped vs Redux's larger bundle size
 * 3. Built-in async actions: No need for middleware like Redux Thunk
 * 4. Better for small-medium apps: Less overhead, easier to maintain
 * 5. TypeScript support: Excellent type inference out of the box
 * 6. No provider needed: Can use stores directly without wrapping app
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.login(credentials);
          if (!response.token) {
            throw new Error('No token received from server');
          }
          set({
            user: response,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Login failed. Please check your credentials.';
          set({
            error: errorMessage,
            isLoading: false,
            isAuthenticated: false,
          });
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      skipHydration: typeof window === 'undefined',
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('Error rehydrating auth store:', error);
          if (typeof window !== 'undefined') {
            try {
              localStorage.removeItem('auth-storage');
            } catch (e) {
              console.error('Failed to clear corrupted storage:', e);
            }
          }
        }
      },
    }
  )
);

