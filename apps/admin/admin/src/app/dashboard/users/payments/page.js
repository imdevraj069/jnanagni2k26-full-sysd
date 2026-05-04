'use client';

import { useEffect, useState } from 'react';
import { getPendingPaymentsAction, verifyPaymentAction } from '@/actions/dashboard.actions';
import Table from '@/components/Table';
import Button from '@/components/Button';
import Badge from '@/components/Badge';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPendingPayments();
  }, []);

  useEffect(() => {
    // Filter payments based on search query
    if (searchQuery.trim() === '') {
      setFilteredPayments(payments);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = payments.filter(payment => 
        payment.jnanagniId?.toLowerCase().includes(query) ||
        payment.fullName?.toLowerCase().includes(query) ||
        payment.name?.toLowerCase().includes(query) ||
        payment.email?.toLowerCase().includes(query)
      );
      setFilteredPayments(filtered);
    }
  }, [searchQuery, payments]);

  const fetchPendingPayments = async () => {
    try {
      setLoading(true);
      const response = await getPendingPaymentsAction();
      const paymentsData = response.data || response || [];
      setPayments(paymentsData);
      setFilteredPayments(paymentsData);
    } catch (err) {
      setError(err.message || 'Failed to fetch payments');
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async (userId) => {
    try {
      await verifyPaymentAction(userId);
      setPayments(payments.filter(p => p._id !== userId));
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to verify payment');
    }
  };

  const columns = [
    {
      header: 'User',
      render: (row) => (
        <div>
          <p className="font-semibold">{row.fullName || row.name}</p>
          <p className="text-xs text-[var(--text-secondary)]">{row.jnanagniId}</p>
        </div>
      ),
    },
    {
      header: 'Email',
      accessor: 'email',
    },
    {
      header: 'College',
      render: (row) => (
        <span className="text-sm">{row.college || '-'}</span>
      ),
    },
    {
      header: 'Role',
      render: (row) => (
        <Badge variant="cyan">{row.role || 'Student'}</Badge>
      ),
    },
    {
      header: 'Payment Status',
      render: (row) => (
        <Badge variant="pink">Pending</Badge>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <Button
          variant="success"
          size="sm"
          onClick={() => handleVerifyPayment(row._id)}
        >
          Mark Verified
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="wp-heading mb-2">
          Payment Management
        </h1>
        <p className="text-[var(--text-secondary)] text-sm">
          Track and verify pending user payments
        </p>
      </div>

      {error && (
        <div className="wp-notice wp-notice-error">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Search Bar */}
      <div className="wp-card p-3 md:p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by Jnanagni ID, name, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[var(--wp-primary)] focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all placeholder:text-[var(--text-muted)]"
          />
          <svg 
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        {searchQuery && (
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            Found {filteredPayments.length} result{filteredPayments.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      <div className="wp-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            Loading payments...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[var(--text-secondary)]">
              {searchQuery ? 'No payments found matching your search' : 'No pending payments'}
            </p>
          </div>
        ) : (
          <>
            <Table columns={columns} data={filteredPayments} />
            <div className="p-3 md:p-4 border-t border-[var(--border-color)] text-xs md:text-sm text-[var(--text-secondary)]">
              Total pending payments: {payments.length}
              {searchQuery && ` (showing ${filteredPayments.length})`}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
