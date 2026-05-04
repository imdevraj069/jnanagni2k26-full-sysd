import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  loginAction,
  logoutAction,
  getCurrentUserAction,
} from '@/actions/auth.actions.js';

export const useAuthStore = create()(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isLoading: false,
      isHydrated: false,

      // Modal Visibility
      showLoginModal: false,

      // Basic Actions
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setLoading: (loading) => set({ isLoading: loading }),
      setHydrated: () => set({ isHydrated: true }),

      // Modal Actions
      openLoginModal: () => set({ showLoginModal: true }),
      closeLoginModal: () => set({ showLoginModal: false }),

      /**
       * Auth Actions
       */

      // Login
      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const response = await loginAction({ email, password });
          
          if (response.success && response.data) {
            const user = response.data.user || response.data;
            
            // Check if user has admin dashboard access
            const allowedRoles = ['admin', 'event_coordinator', 'category_lead', 'finance_team', 'volunteer'];
            const userRole = user.role;
            const userSpecialRoles = user.specialRoles || [];
            
            // Check if user has any allowed role
            const hasAccess = allowedRoles.includes(userRole) || 
                            userSpecialRoles.some(role => allowedRoles.includes(role));
            
            if (!hasAccess) {
              throw new Error('You do not have permission to access the admin dashboard. Only Admin, Event Coordinator, Category Lead, Finance Team, and Volunteers can login.');
            }
            
            set({
              user: user,
              token: response.data.token,
              showLoginModal: false,
            });
            
            // Redirect to dashboard on successful login
            if (typeof window !== 'undefined') {
              window.location.href = '/dashboard';
            }
            
            return { success: true };
          }

          return { success: false, message: response.message };
        } catch (error) {
          console.error('Login error:', error);
          return {
            success: false,
            message: error.message || 'Login failed',
          };
        } finally {
          set({ isLoading: false });
        }
      },

      // Logout
      logout: async () => {
        set({ isLoading: true });
        try {
          await logoutAction();
          set({ user: null, token: null });
          return { success: true };
        } catch (error) {
          console.error('Logout error:', error);
          return {
            success: false,
            message: error.message || 'Logout failed',
          };
        } finally {
          set({ isLoading: false });
        }
      },

      // Get current user
      fetchCurrentUser: async () => {
        try {
          const response = await getCurrentUserAction();
          
          if (response.success && response.data) {
            set({ user: response.data });
            return response.data;
          }
        } catch (error) {
          console.error('Fetch user error:', error);
          set({ user: null });
        }
      },

      // Clear store
      reset: () => set({ user: null, token: null, showLoginModal: false }),
    }),
    {
      name: 'admin-auth-store',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
);
