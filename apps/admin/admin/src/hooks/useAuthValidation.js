'use client';

import { useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export function useAuthValidation() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, openLoginModal, logout, setHydrated, isHydrated } = useAuthStore();
  const validationAttempted = useRef(false);

  useEffect(() => {
    if (!isHydrated || validationAttempted.current) {
      return;
    }

    validationAttempted.current = true;

    const validateAuth = async () => {
      try {
        // Check if we're on a protected route
        const isProtectedRoute = pathname.startsWith('/dashboard');

        if (isProtectedRoute) {
          // If no token or user, redirect to home and show login modal
          if (!token || !user) {
            await logout();
            router.replace('/');
            setTimeout(() => openLoginModal(), 100);
            return;
          }

          // Verify token with backend
          try {
            const response = await fetch('/api/auth/me', {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              cache: 'no-store',
            });

            if (!response.ok) {
              // Token is invalid or expired
              if (response.status === 401 || response.status === 403) {
                console.warn('Token validation failed, logging out');
                await logout();
                router.replace('/');
                setTimeout(() => openLoginModal(), 100);
              }
            }
          } catch (error) {
            console.error('Token validation error:', error);
            await logout();
            router.replace('/');
            setTimeout(() => openLoginModal(), 100);
          }
        } else if (pathname === '/' && token && user) {
          // If authenticated and on home page, redirect to dashboard
          router.replace('/dashboard');
        }

        setHydrated();
      } catch (error) {
        console.error('Auth validation failed:', error);
        setHydrated();
      }
    };

    validateAuth();

    // Set up periodic token validation (every 5 minutes)
    const validationInterval = setInterval(() => {
      if (pathname.startsWith('/dashboard') && token) {
        fetch('/api/auth/me', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        })
          .then(response => {
            if (!response.ok && (response.status === 401 || response.status === 403)) {
              console.warn('Token expired during periodic check');
              logout().then(() => {
                router.replace('/');
                openLoginModal();
              });
            }
          })
          .catch(error => {
            console.error('Periodic token validation error:', error);
          });
      }
    }, 5 * 60 * 1000); // Every 5 minutes

    return () => clearInterval(validationInterval);
  }, [pathname, token, user, router, openLoginModal, logout, setHydrated, isHydrated]);
}
