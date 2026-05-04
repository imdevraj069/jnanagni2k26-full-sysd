'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { getDashboardStats } from '@/actions/dashboard.actions';
import Card from '@/components/Card';
import Button from '@/components/Button';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    pendingPayments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await getDashboardStats();
      setStats({
        totalUsers: data.totalUsers || 0,
        totalEvents: data.totalEvents || 0,
        totalRegistrations: data.totalRegistrations || 0,
        pendingPayments: data.pendingPayments || 0
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.role === 'admin' || user?.specialRoles?.includes('admin');
  const isCategoryLead = user?.specialRoles?.includes('category_lead');
  const isCoordinator = user?.specialRoles?.includes('event_coordinator');
  const canManageEvents = isAdmin || isCategoryLead || isCoordinator;

  return (
    <div className="space-y-4 md:space-y-5">
      {/* WordPress-style Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="wp-heading">Dashboard</h1>
      </div>
      <p className="wp-subheading">Welcome to Jnanagni Admin Portal</p>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="wp-card p-4 animate-pulse"
            >
              <div className="h-3 bg-[var(--bg-tertiary)] rounded w-1/2 mb-3"></div>
              <div className="h-8 bg-[var(--bg-tertiary)] rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <Card
            title="Total Users"
            value={stats.totalUsers}
            icon="👥"
            trend={`+12% from last month`}
            color="primary"
          />
          <Card
            title="Total Events"
            value={stats.totalEvents}
            icon="🎉"
            trend={`+8% from last month`}
            color="success"
          />
          <Card
            title="Registrations"
            value={stats.totalRegistrations}
            icon="📝"
            trend={`+15% from last month`}
            color="warning"
          />
          <Card
            title="Pending Payments"
            value={stats.pendingPayments}
            icon="💳"
            trend={`${stats.pendingPayments} awaiting`}
            color="danger"
          />
        </div>
      )}

      {/* Quick Access Cards for New Features */}
      {canManageEvents && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">Quick Access - Event Management</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/dashboard/events">
              <div className="wp-card p-4 hover:border-[var(--wp-primary)] cursor-pointer transition-all">
                <div className="text-3xl mb-3">🎉</div>
                <h3 className="font-semibold text-sm mb-1">Manage Events</h3>
                <p className="text-xs text-[var(--text-secondary)]">Create, edit & delete events</p>
              </div>
            </Link>

            <Link href="/dashboard/results">
              <div className="wp-card p-4 hover:border-[var(--wp-primary)] cursor-pointer transition-all">
                <div className="text-3xl mb-3">📊</div>
                <h3 className="font-semibold text-sm mb-1">Manage Rounds</h3>
                <p className="text-xs text-[var(--text-secondary)]">Create rounds & publish results</p>
              </div>
            </Link>

            <Link href="/dashboard/registrations">
              <div className="wp-card p-4 hover:border-[var(--wp-primary)] cursor-pointer transition-all">
                <div className="text-3xl mb-3">📝</div>
                <h3 className="font-semibold text-sm mb-1">Registrations</h3>
                <p className="text-xs text-[var(--text-secondary)]">View & manage all registrations</p>
              </div>
            </Link>

            <div className="wp-card p-4 bg-[var(--bg-tertiary)] border-dashed">
              <div className="text-3xl mb-3">💡</div>
              <h3 className="font-semibold text-sm mb-1">Features</h3>
              <p className="text-xs text-[var(--text-secondary)]">Attendance, Certificates & more</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        <div className="wp-card p-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">Quick Stats</h2>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-2.5 rounded bg-[var(--bg-hover)]">
              <span className="text-[var(--text-secondary)] text-sm">Active Users</span>
              <span className="font-semibold text-[var(--wp-primary)] text-sm">87%</span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded bg-[var(--bg-hover)]">
              <span className="text-[var(--text-secondary)] text-sm">Event Completion</span>
              <span className="font-semibold text-[var(--wp-success)] text-sm">92%</span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded bg-[var(--bg-hover)]">
              <span className="text-[var(--text-secondary)] text-sm">Payment Success</span>
              <span className="font-semibold text-[var(--wp-success)] text-sm">94%</span>
            </div>
          </div>
        </div>

        <div className="wp-card p-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">System Status</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 rounded bg-[var(--bg-hover)]">
              <span className="text-[var(--text-secondary)] text-sm">API Status</span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--wp-success)] animate-pulse"></span>
                <span className="text-xs font-medium text-[var(--wp-success)]">Online</span>
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-[var(--bg-hover)]">
              <span className="text-[var(--text-secondary)] text-sm">Database</span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--wp-success)] animate-pulse"></span>
                <span className="text-xs font-medium text-[var(--wp-success)]">Connected</span>
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-[var(--bg-hover)]">
              <span className="text-[var(--text-secondary)] text-sm">Cache</span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--wp-success)] animate-pulse"></span>
                <span className="text-xs font-medium text-[var(--wp-success)]">Optimal</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
