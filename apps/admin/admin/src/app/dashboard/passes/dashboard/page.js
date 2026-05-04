'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Button from '@/components/Button';
import Badge from '@/components/Badge';
import { getAllPasses, getPassOrders } from '@/lib/api';
import { FaPlus, FaChartBar, FaBox, FaClock } from 'react-icons/fa';

export default function PassDashboardPage() {
  const [passes, setPasses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalPasses: 0,
    activePasses: 0,
    totalOrders: 0,
    pendingOrders: 0,
    verifiedOrders: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [passesRes, ordersRes] = await Promise.all([
        getAllPasses(),
        getPassOrders(1, 100),
      ]);

      const passesData = Array.isArray(passesRes?.data) ? passesRes.data : passesRes?.data?.data || [];
      const ordersData = ordersRes?.data?.orders || ordersRes?.data || [];

      setPasses(passesData);
      setOrders(Array.isArray(ordersData) ? ordersData : []);

      // Calculate stats
      const activePasses = passesData.filter((p) => p.isActive).length;
      const pendingOrders = ordersData.filter((o) => o.status === 'pending').length;
      const verifiedOrders = ordersData.filter((o) => o.status === 'verified').length;
      const totalRevenue = ordersData
        .filter((o) => o.status === 'verified')
        .reduce((sum, o) => sum + (o.amount || 0), 0);

      setStats({
        totalPasses: passesData.length,
        activePasses,
        totalOrders: ordersData.length,
        pendingOrders,
        verifiedOrders,
        totalRevenue,
      });

      setError('');
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError(err.message || 'Failed to fetch pass data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="wp-heading mb-2">Pass Management Dashboard</h1>
          <p className="text-[var(--text-secondary)]">
            Manage passes, track orders, and view revenue
          </p>
        </div>
        <Link href="/dashboard/passes/create">
          <Button className="flex items-center gap-2">
            <FaPlus size={16} />
            Create Pass
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 text-red-200 rounded border border-red-500/30">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Total Passes */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[var(--text-secondary)] text-sm">Total Passes</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totalPasses}</p>
                <p className="text-xs text-green-400 mt-2">
                  {stats.activePasses} active
                </p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded">
                <FaBox className="text-blue-400" size={24} />
              </div>
            </div>
          </div>

          {/* Total Orders */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[var(--text-secondary)] text-sm">Total Orders</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totalOrders}</p>
                <p className="text-xs text-yellow-400 mt-2">
                  {stats.pendingOrders} pending
                </p>
              </div>
              <div className="p-3 bg-yellow-500/20 rounded">
                <FaClock className="text-yellow-400" size={24} />
              </div>
            </div>
          </div>

          {/* Verified Orders */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[var(--text-secondary)] text-sm">Verified Orders</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.verifiedOrders}</p>
                <p className="text-xs text-green-400 mt-2">
                  ₹{stats.totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-green-500/20 rounded">
                <FaChartBar className="text-green-400" size={24} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-6">
        <h3 className="wp-subheading mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Link href="/dashboard/passes">
            <Button variant="secondary" className="w-full">
              View All Passes
            </Button>
          </Link>
          <Link href="/dashboard/pass-orders">
            <Button variant="secondary" className="w-full">
              Manage Orders
            </Button>
          </Link>
          <Link href="/dashboard/users">
            <Button variant="secondary" className="w-full">
              Assign to Users
            </Button>
          </Link>
        </div>
      </div>

      {/* Recent Passes */}
      {!loading && passes.length > 0 && (
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-6">
          <h3 className="wp-subheading mb-4">Available Passes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {passes.slice(0, 6).map((pass) => (
              <div
                key={pass._id}
                className="border border-[var(--border-color)] rounded p-4"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-semibold text-white">{pass.name}</h4>
                  <Badge
                    color={pass.isActive ? 'success' : 'danger'}
                  >
                    {pass.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-2xl font-bold text-[var(--wp-primary)] mb-2">
                  ₹{pass.price}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mb-4">
                  {pass.type}
                </p>
                <Link href="/dashboard/passes">
                  <Button size="sm" variant="secondary" className="w-full">
                    Edit
                  </Button>
                </Link>
              </div>
            ))}
          </div>
          {passes.length > 6 && (
            <div className="mt-4 text-center">
              <Link href="/dashboard/passes">
                <Button variant="ghost" size="sm">
                  View All Passes ({passes.length})
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Pending Orders */}
      {!loading && orders.filter((o) => o.status === 'pending').length > 0 && (
        <div className="bg-[var(--bg-card)] border border-yellow-500/30 border-2 rounded p-6">
          <h3 className="wp-subheading mb-4 text-yellow-400">
            Pending Orders ({stats.pendingOrders})
          </h3>
          <div className="space-y-3">
            {orders
              .filter((o) => o.status === 'pending')
              .slice(0, 5)
              .map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded border border-[var(--border-color)]"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {order.user?.fullName || order.user?.name || 'Unknown'}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {order.passId?.name || 'N/A'} • ₹{order.amount || 0}
                    </p>
                  </div>
                  <Link href={`/dashboard/pass-orders/${order._id}`}>
                    <Button size="sm" variant="primary">
                      Review
                    </Button>
                  </Link>
                </div>
              ))}
          </div>
          <div className="mt-4">
            <Link href="/dashboard/pass-orders">
              <Button variant="secondary" className="w-full">
                View All Orders
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
