'use client';

import { useAuthStore } from '@/store/authStore';
import Sidebar from '@/components/Sidebar';
import LoginModal from '@/components/LoginModal';
import { useEffect, useState } from 'react';

export default function DashboardLayout({ children }) {
  const { user, openLoginModal } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      openLoginModal();
    }
  }, [user, openLoginModal]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg-primary)]">
        <LoginModal />
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-[var(--text-primary)] mb-2">Please Log In</h1>
          <p className="text-[var(--text-secondary)] text-sm">You need to be logged in to access the dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[var(--bg-primary)]">
      <Sidebar isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
      <div className="flex-1 overflow-auto">
        {/* WordPress-style Admin Bar */}
        <div className="wp-admin-bar h-12 md:h-8 flex items-center px-4">
          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden mr-3 p-1.5 hover:bg-[var(--bg-hover)] rounded transition-colors"
            aria-label="Toggle menu"
          >
            <svg className="w-5 h-5 text-[var(--text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex-1">
            <span className="text-xs text-[var(--text-secondary)]">Jnanagni Admin</span>
          </div>
          <div className="text-xs text-[var(--text-secondary)] hidden sm:block">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
        
        <main className="p-3 md:p-5">
          {children}
        </main>
      </div>
      <LoginModal />
    </div>
  );
}
