'use client';

import { useState, useEffect } from 'react';
import { getPassOrders, verifyPassOrder, rejectPassOrder } from '@/lib/api';
import Table from '@/components/Table';
import Button from '@/components/Button';
import Badge from '@/components/Badge';
import Modal from '@/components/Modal';
import Input from '@/components/Input';
import { FaCheck, FaTimes, FaEye } from 'react-icons/fa';

export default function PassOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [page, filterStatus]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const queryParams = new URLSearchParams();
      queryParams.append('page', page);
      queryParams.append('limit', limit);
      if (filterStatus) queryParams.append('paymentStatus', filterStatus);

      const response = await getPassOrders(page, limit, filterStatus);
      console.log('Full response:', response);
      const ordersData = response.data?.passOrders || response.data || [];
      console.log('Fetched orders data:', ordersData);
      if (ordersData.length > 0) {
        console.log('First order sample:', JSON.stringify(ordersData[0], null, 2));
      }
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setTotal(response.data?.pagination?.totalDocs || response.data?.total || 0);
    } catch (err) {
      console.error('Failed to fetch pass orders:', err);
      setError(err.message || 'Failed to fetch pass orders');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (orderId) => {
    if (!orderId) return;
    try {
      setActionLoading(true);
      await verifyPassOrder(orderId);
      setError('');
      await fetchOrders();
    } catch (err) {
      setError(err.message || 'Failed to verify order');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (orderId) => {
    if (!orderId) return;
    try {
      setActionLoading(true);
      await rejectPassOrder(orderId);
      setRejectReason('');
      setShowRejectModal(false);
      setError('');
      await fetchOrders();
    } catch (err) {
      setError(err.message || 'Failed to reject order');
    } finally {
      setActionLoading(false);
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
    };
    return statusMap[status] || 'default';
  };

  const columns = [
    { header: 'Order ID', accessor: '_id', width: '120px' },
    {
      header: 'User',
      render: (row) => {
        console.log('Row data:', row);
        const userId = row.userId;
        if (!userId) return 'Unknown';
        const name = userId.fullName || userId.name || 'Unknown';
        const jnanagniId = userId.jnanagniId || 'N/A';
        return `${name} (${jnanagniId})`;
      },
      width: '200px',
    },
    { 
      header: 'Pass Type', 
      render: (row) => row.passId?.name || 'N/A', 
      width: '150px' 
    },
    { 
      header: 'Amount (₹)', 
      render: (row) => `₹${row.amountPaid || row.amount || 0}`, 
      width: '120px' 
    },
    {
      header: 'Order Status',
      render: (row) => (
        <Badge color={getStatusBadge(row.status)}>{row.status || 'pending'}</Badge>
      ),
      width: '120px',
    },
    {
      header: 'Payment Status',
      render: (row) => (
        <Badge color={getPaymentStatusBadge(row.paymentStatus)}>
          {row.paymentStatus || 'pending'}
        </Badge>
      ),
      width: '120px',
    },
    { 
      header: 'Type', 
      render: (row) => row.transactionType || 'purchase', 
      width: '100px' 
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedOrder(row);
              setShowDetailModal(true);
            }}
            className="p-2 text-blue-400 hover:bg-blue-400/10 rounded"
            title="View Details"
          >
            <FaEye size={16} />
          </button>
          {row.status === 'pending' && (
            <>
              <button
                onClick={() => handleVerify(row._id)}
                disabled={actionLoading}
                className="p-2 text-green-400 hover:bg-green-400/10 rounded disabled:opacity-50"
                title="Verify"
              >
                <FaCheck size={16} />
              </button>
              <button
                onClick={() => {
                  setSelectedOrder(row);
                  setShowRejectModal(true);
                }}
                className="p-2 text-red-400 hover:bg-red-400/10 rounded"
                title="Reject"
              >
                <FaTimes size={16} />
              </button>
            </>
          )}
        </div>
      ),
      width: '150px',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="wp-heading">Pass Purchase Orders</h1>
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[var(--bg-card)] border border-[var(--border-color)] rounded text-sm"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 text-red-200 rounded border border-red-500/30">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 bg-[var(--bg-card)] rounded border border-[var(--border-color)] text-center">
          <p className="text-[var(--text-secondary)]">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 bg-[var(--bg-card)] rounded border border-[var(--border-color)] text-center">
          <p className="text-[var(--text-secondary)]">No orders found</p>
        </div>
      ) : (
        <Table columns={columns} data={orders} />
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedOrder && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Order Details"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Order ID</label>
                <p className="font-mono text-sm break-all">{selectedOrder._id}</p>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Status</label>
                <p>
                  <Badge color={getStatusBadge(selectedOrder.status)}>
                    {selectedOrder.status}
                  </Badge>
                </p>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">User</label>
                <p className="text-sm">
                  {(() => {
                    const user = selectedOrder.user || selectedOrder.userId;
                    return user?.fullName || user?.name || 'Unknown';
                  })()}
                </p>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Pass Type</label>
                <p className="text-sm">{selectedOrder.passId?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Amount</label>
                <p className="text-sm font-bold">₹{selectedOrder.amountPaid || selectedOrder.amount || 0}</p>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Payment Status</label>
                <p>
                  <Badge color={getPaymentStatusBadge(selectedOrder.paymentStatus)}>
                    {selectedOrder.paymentStatus}
                  </Badge>
                </p>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Transaction Type</label>
                <p className="text-sm">{selectedOrder.transactionType || 'purchase'}</p>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Created</label>
                <p className="text-sm">
                  {new Date(selectedOrder.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            {selectedOrder.paymentStatus === 'pending' && (
              <div className="flex gap-2 pt-4 border-t border-[var(--border-color)]">
                <Button
                  onClick={() => {
                    handleVerify(selectedOrder._id);
                    setShowDetailModal(false);
                  }}
                  disabled={actionLoading}
                  className="flex-1"
                >
                  {actionLoading ? 'Verifying...' : 'Verify Order'}
                </Button>
                <Button
                  onClick={() => {
                    setShowDetailModal(false);
                    setShowRejectModal(true);
                  }}
                  variant="danger"
                  disabled={actionLoading}
                  className="flex-1"
                >
                  Reject Order
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedOrder && (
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
                onClick={() => handleReject(selectedOrder._id)}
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
