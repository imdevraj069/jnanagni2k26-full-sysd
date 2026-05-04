'use client';

import { useAuthStore } from '@/store/authStore';
import LoginModal from '@/components/LoginModal';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { user, token, openLoginModal, isHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isHydrated) {
      if (user && token) {
        // Redirect to dashboard if authenticated
        router.replace('/dashboard');
      } else {
        // Show login modal if not authenticated
        openLoginModal();
      }
    }
  }, [user, token, router, openLoginModal, isHydrated]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg-primary)]">
      <LoginModal />
      <div className="text-center">
        <h1 className="text-4xl font-semibold text-[var(--text-primary)] mb-2">JNANAGNI</h1>
        <p className="text-[var(--text-secondary)] text-base mb-1">Admin Portal</p>
        <p className="text-sm text-[var(--text-muted)]">Please log in to continue</p>
      </div>
    </div>
  );
}
