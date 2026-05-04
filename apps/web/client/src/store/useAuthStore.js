import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      // Set user and token
      setAuth: (user, token) => {
        set({ user, token, isAuthenticated: true });
      },

      // Clear auth state
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        
        // Also clear registration store on logout
        if (typeof window !== 'undefined') {
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          localStorage.removeItem('registration-storage');
        }
      },

      // Update user data
      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData }
        }));
      },

      // Set loading state
      setLoading: (isLoading) => {
        set({ isLoading });
      },

      // Get auth header for API calls
      getAuthHeader: () => {
        const token = get().token;
        return token ? { Authorization: `Bearer ${token}` } : {};
      },

      // Check if user has specific role
      hasRole: (role) => {
        const user = get().user;
        return user?.role === role;
      },

      // Check if user has special role
      hasSpecialRole: (specialRole) => {
        const user = get().user;
        return user?.specialRoles?.includes(specialRole);
      },

      // Check if user can manage events
      canManageEvents: () => {
        const user = get().user;
        return (
          user?.specialRoles?.includes('admin') ||
          user?.specialRoles?.includes('category_lead') ||
          user?.specialRoles?.includes('event_coordinator')
        );
      },

      // Check if user can verify payments
      canVerifyPayments: () => {
        const user = get().user;
        return (
          user?.specialRoles?.includes('admin') ||
          user?.specialRoles?.includes('finance_team')
        );
      },

      // Initialize auth from localStorage (for page reload)
      initializeAuth: () => {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('authToken');
          const userStr = localStorage.getItem('user');
          
          if (token && userStr) {
            try {
              const user = JSON.parse(userStr);
              set({ user, token, isAuthenticated: true });
            } catch (error) {
              console.error('Failed to parse user data:', error);
              get().logout();
            }
          }
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
