'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import Button from './Button';

export default function Sidebar({ isMobileMenuOpen, setIsMobileMenuOpen }) {
  const pathname = usePathname();
  const router = useRouter();
  const [expandedMenus, setExpandedMenus] = useState({});
  const { user, logout, openLoginModal } = useAuthStore();

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname, setIsMobileMenuOpen]);

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('mobile-menu-open');
    } else {
      document.body.classList.remove('mobile-menu-open');
    }
    return () => document.body.classList.remove('mobile-menu-open');
  }, [isMobileMenuOpen]);

  const toggleMenu = (title) => {
    setExpandedMenus(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  const isActive = (path) => pathname === path;

  const handleLogout = async () => {
    await logout();
    router.replace('/');
    setTimeout(() => openLoginModal(), 100);
  };

  // --- ROLE CHECK HELPERS ---
  const isAdmin = user?.role === 'admin' || user?.specialRoles?.includes('admin');
  const isFinance = user?.specialRoles?.includes('finance_team');
  const isCategoryLead = user?.specialRoles?.includes('category_lead');
  const isEventCoordinator = user?.specialRoles?.includes('event_coordinator');
  const isVolunteer = user?.specialRoles?.includes('volunteer');

  // --- DYNAMIC MENU GENERATION ---
  const menuItems = useMemo(() => {
    const items = [
      {
        title: 'Dashboard',
        icon: '🏠',
        path: '/dashboard',
        allowed: true // Everyone sees dashboard home
      }
    ];

    // 1. Users & Settings (Admin Only)
    if (isAdmin) {
      items.push({
        title: 'Users',
        icon: '👥',
        submenu: [
          { title: 'All Users', path: '/dashboard/users' },
          { title: 'Unverified', path: '/dashboard/users/unverified' },
          { title: 'By Role', path: '/dashboard/users/by-role' },
          { title: 'Payments', path: '/dashboard/users/payments' },
        ],
        allowed: true
      });
      
      // NEW: Centralized Registrations View
      items.push({
        title: 'Registrations',
        icon: '📝',
        path: '/dashboard/registrations', // New Page
        allowed: true
      });
    }

    // 2. Finance Specific
    if (isFinance || isAdmin) {
       // If not already added by admin check above
       if (!items.find(i => i.title === 'Users')) {
           items.push({
               title: 'Payments',
               icon: '💳',
               path: '/dashboard/users/payments',
               allowed: true
           });
       }
       items.push({
        title: 'Analytics',
        icon: '📊',
        path: '/dashboard/analytics',
        allowed: true
      });
    }

    // 3. Categories
    // Admin: Full Access
    // Category Lead: Create/View
    if (isAdmin || isCategoryLead) {
      items.push({
        title: 'Categories',
        icon: '📁',
        submenu: [
          { title: 'All Categories', path: '/dashboard/categories' },
          { title: 'Create Category', path: '/dashboard/categories/create' },
        ],
        allowed: true
      });
    }

    // 4. Events
    // Admin: Full Access
    // Category Lead: Create/View/Manage
    // Coordinator/Volunteer: View/Manage 'My Events'

    if (isAdmin || isCategoryLead || isEventCoordinator || isVolunteer) {
      const eventSubmenu = [
        { title: 'All Events', path: '/dashboard/events' },
      ];

      if (isAdmin || isCategoryLead) {
        eventSubmenu.push({ title: 'Create Event', path: '/dashboard/events/create' });
      }

      items.push({
        title: 'Events',
        icon: '🎉',
        submenu: eventSubmenu,
        allowed: true
      });

      // NEW: Results Management
      // Only for Admin, Leads, Coordinators (Not Volunteers)
      if (isAdmin || isCategoryLead || isEventCoordinator) {
        items.push({
          title: 'Results',
          icon: '🏆',
          path: '/dashboard/results', // New Page
          allowed: true
        });
      }
    }

    if (isAdmin) {
        items.push({
            title: 'Settings',
            icon: '⚙️',
            path: '/dashboard/settings',
            allowed: true
        });
    }

    // 5. Passes (Admin & Finance Only)
    if (isAdmin || isFinance) {
      items.push({
        title: 'Passes',
        icon: '🎫',
        submenu: [
          { title: 'Manage Passes', path: '/dashboard/passes' },
          { title: 'Create Pass', path: '/dashboard/passes/create' },
          { title: 'Pass Orders', path: '/dashboard/pass-orders' },
        ],
        allowed: true
      });
    }

    return items;
  }, [user]);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50
        w-64 bg-[var(--bg-secondary)] border-r border-[var(--border-color)] 
        h-screen overflow-y-auto flex-shrink-0 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Mobile Close Button */}
        <div className="md:hidden flex items-center justify-between h-12 px-4 border-b border-[var(--border-color)]">
          <h1 className="text-sm font-semibold text-[var(--text-primary)]">JNANAGNI</h1>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1 hover:bg-[var(--bg-hover)] rounded transition-colors"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5 text-[var(--text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Logo / Header - Desktop */}
        <div className="hidden md:flex h-8 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] items-center px-4">
          <h1 className="text-sm font-semibold text-[var(--text-primary)]">JNANAGNI</h1>
        </div>

      {/* Navigation */}
      <nav className="flex-1 py-2">
        {menuItems.map((item) => (
          <div key={item.title}>
            {item.submenu ? (
              <>
                <button
                  onClick={() => toggleMenu(item.title)}
                  className="w-full flex items-center justify-between px-3 py-2 hover:bg-[var(--bg-hover)] transition-colors text-left group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{item.icon}</span>
                    <span className="text-sm text-[var(--text-primary)]">{item.title}</span>
                  </div>
                  <span className={`transform transition-transform text-[var(--text-secondary)] text-xs ${expandedMenus[item.title] ? 'rotate-0' : '-rotate-90'}`}>
                    ▼
                  </span>
                </button>
                {expandedMenus[item.title] && (
                  <div className="bg-[var(--bg-primary)]">
                    {item.submenu.map((subItem) => (
                      <Link
                        key={subItem.path}
                        href={subItem.path}
                        className={`block px-3 py-2 pl-10 text-sm transition-colors ${
                          isActive(subItem.path)
                            ? 'bg-[var(--wp-primary)] text-white font-medium'
                            : 'text-[var(--text-secondary)] hover:text-[var(--wp-accent)] hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        {subItem.title}
                      </Link>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <Link
                href={item.path}
                className={`flex items-center gap-2 px-3 py-2 transition-colors ${
                  isActive(item.path)
                    ? 'bg-[var(--wp-primary)] text-white'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="text-sm">{item.title}</span>
              </Link>
            )}
          </div>
        ))}
      </nav>

      {/* User Profile Footer */}
      <div className="border-t border-[var(--border-color)] p-3 bg-[var(--bg-secondary)]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-[var(--wp-primary)] flex items-center justify-center text-white font-semibold text-xs">
            {user?.email?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[var(--text-primary)] truncate">{user?.name || user?.fullName || 'User'}</p>
            <p className="text-xs text-[var(--text-secondary)] truncate">{user?.role || 'Guest'}</p>
          </div>
        </div>
        <Button
          variant="danger"
          size="sm"
          onClick={handleLogout}
          className="w-full"
        >
          Logout
        </Button>
      </div>
    </aside>
    </>
  );
}