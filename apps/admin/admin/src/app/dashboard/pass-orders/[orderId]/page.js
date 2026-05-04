'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getPassOrderDetails, verifyPassOrder, rejectPassOrder } from '@/lib/api';
import Button from '@/components/Button';
import Badge from '@/components/Badge';
import Modal from '@/components/Modal';
import Input from '@/components/Input';

export default function PassOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await getPassOrderDetails(orderId);
      setOrder(response.data || response);
      setError('');
    } catch (err) {
      console.error('Failed to fetch order:', err);
      setError(err.message || 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: 'warning',
      verified: 'success',
      rejected: 'danger',
      completed: 'info',
    };
    return statusMap[status] || 'default';
  };

  const getPaymentStatusBadge = (status) => {
    const statusMap = {
      pending: 'warning',
      paid: 'success',
      failed: 'danger',
      completed: 'info',
    };
    return statusMap[status] || 'default';
  };

  const handleVerify = async () => {
    try {
      setActionLoading(true);
      await verifyPassOrder(orderId);
      setError('');
      await fetchOrderDetails();
    } catch (err) {
      setError(err.message || 'Failed to verify order');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setActionLoading(true);
      await rejectPassOrder(orderId);
      setRejectReason('');
      setShowRejectModal(false);
      setError('');
      await fetchOrderDetails();
    } catch (err) {
      setError(err.message || 'Failed to reject order');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 bg-[var(--bg-card)] rounded border border-[var(--border-color)] text-center">
        <p className="text-[var(--text-secondary)]">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-4">
        <Button onClick={() => router.back()} variant="ghost">
          ← Back
        </Button>
        <div className="p-4 bg-red-500/20 text-red-200 rounded border border-red-500/30">
          {error || 'Order not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="wp-heading">Order Details</h1>
        <Button onClick={() => router.back()} variant="ghost">
          ← Back
        </Button>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-6 space-y-6">
        {/* Header */}
        <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[var(--border-color)]">
          <div>
            <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
              Order ID
            </p>
            <p className="font-mono text-sm break-all">{order._id}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
              Status
            </p>
            <p>
              <Badge color={getStatusBadge(order.status)}>{order.status}</Badge>
            </p>
          </div>
        </div>

        {/* User Info */}
        <div>
          <h3 className="wp-subheading mb-3">User Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Name
              </p>
              <p className="text-sm">{(() => {
                const user = order.user || order.userId;
                return user?.fullName || user?.name || 'Unknown';
              })()}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Jnanagni ID
              </p>
              <p className="text-sm">{(() => {
                const user = order.user || order.userId;
                return user?.jnanagniId || 'N/A';
              })()}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Email
              </p>
              <p className="text-sm">{(() => {
                const user = order.user || order.userId;
                return user?.email || 'N/A';
              })()}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Contact
              </p>
              <p className="text-sm">{(() => {
                const user = order.user || order.userId;
                return user?.contactNo || 'N/A';
              })()}</p>
            </div>
          </div>
        </div>

        {/* Pass Info */}
        <div>
          <h3 className="wp-subheading mb-3">Pass Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Pass Name
              </p>
              <p className="text-sm">{order.passId?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Pass Type
              </p>
              <p className="text-sm">{order.passId?.type || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Original Price
              </p>
              <p className="text-sm">₹{order.passId?.price || 0}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Order Amount
              </p>
              <p className="text-sm font-bold">₹{order.amount || 0}</p>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div>
          <h3 className="wp-subheading mb-3">Payment Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Payment Status
              </p>
              <p>
                <Badge color={getPaymentStatusBadge(order.paymentStatus)}>
                  {order.paymentStatus}
                </Badge>
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Transaction Type
              </p>
              <p className="text-sm">{order.transactionType || 'purchase'}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Transaction ID
              </p>
              <p className="text-sm font-mono break-all">{order.transactionId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Amount Paid
              </p>
              <p className="text-sm font-bold">₹{order.amountPaid || order.amount || 0}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                Created
              </p>
              <p className="text-sm">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        {order.notes && (
          <div>
            <h3 className="wp-subheading mb-3">Notes</h3>
            <p className="text-sm text-[var(--text-secondary)]">{order.notes}</p>
          </div>
        )}

        {/* Action Buttons */}
        {order.status === 'pending' && (
          <div className="flex gap-3 pt-4 border-t border-[var(--border-color)]">
            <Button
              onClick={handleVerify}
              disabled={actionLoading}
              className="flex-1"
            >
              {actionLoading ? 'Verifying...' : 'Verify Order'}
            </Button>
            <Button
              onClick={() => setShowRejectModal(true)}
              variant="danger"
              disabled={actionLoading}
              className="flex-1"
            >
              Reject Order
            </Button>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <Modal
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          title="Reject Order"
        >
          <div className="space-y-4">
            <p className="text-sm text-[var(--text-secondary)]">
              Are you sure you want to reject this order? The user will be notified.
            </p>
            <Input
              label="Rejection Reason (Optional)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection..."
            />
            <div className="flex gap-2 justify-end">
              <Button
                variant="ghost"
                onClick={() => setShowRejectModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleReject}
                disabled={actionLoading}
              >
                {actionLoading ? 'Rejecting...' : 'Reject Order'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
