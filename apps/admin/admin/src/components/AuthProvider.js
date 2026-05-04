'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import LoginModal from '@/components/LoginModal';
import { useAuthValidation } from '@/hooks/useAuthValidation';

export default function AuthProvider({ children }) {
  const { isHydrated, setHydrated, setUser, setToken } = useAuthStore();

  // Initialize auth from persisted storage
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Zustand persist will automatically hydrate from localStorage
        // We just need to mark it as hydrated
        setHydrated();
      } catch (error) {
        console.error('Auth initialization error:', error);
        setHydrated();
      }
    };

    if (!isHydrated) {
      initAuth();
    }
  }, [isHydrated, setHydrated]);

  // Validate auth token on route changes
  useAuthValidation();

  // Don't render children until auth is hydrated
  if (!isHydrated) {
    return null;
  }

  return (
    <>
      <LoginModal />
      {children}
    </>
  );
}
