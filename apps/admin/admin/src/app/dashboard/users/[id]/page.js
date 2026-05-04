'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Badge from '@/components/Badge';
import ChangeRoleModal from '@/components/ChangeRoleModal';
// Removed Card import because it doesn't support children content
import {
  getUserByIdAction,
  updateUserAction,
  deleteUserAction,
  verifyUserEmailAction,
  adminVerifyUserEmailAction,
  verifyPaymentAction,
  changeUserRoleAction,
} from '@/actions/dashboard.actions';
import { assignPassToUser, removePassFromUser, getAllPasses } from '@/lib/api';

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState({
    verify: false,
    payment: false,
    delete: false,
  });
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [availablePasses, setAvailablePasses] = useState([]);
  const [loadingPasses, setLoadingPasses] = useState(false);
  const [selectedPassId, setSelectedPassId] = useState('');
  const [assigningPass, setAssigningPass] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchAvailablePasses();
  }, [userId]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const response = await getUserByIdAction(userId);
      const userData = response.data || response;
      
      setUser(userData);
      
      // FIXED: Mapping backend fields (user.model.js) to frontend state
      setFormData({
        fullName: userData.name || '', // Backend uses 'name'
        email: userData.email || '',
        phone: userData.contactNo || '', // Backend uses 'contactNo'
        college: userData.college || '',
        branch: userData.branch || '',   // Backend uses 'branch'
        // Note: 'rollNumber' does not exist in your provided User model, 
        // so it might remain empty unless you add it to the backend.
        rollNumber: userData.rollNumber || '', 
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch user details');
      console.error('Error fetching user:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailablePasses = async () => {
    try {
      setLoadingPasses(true);
      const response = await getAllPasses();
      const passesData = Array.isArray(response?.data) ? response.data : response?.data?.data || [];
      setAvailablePasses(passesData);
    } catch (err) {
      console.error('Failed to fetch passes:', err);
    } finally {
      setLoadingPasses(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSaveChanges = async () => {
    try {
      setSubmitting(true);
      setError('');
      
      // Map frontend fields back to backend expected fields
      const payload = {
        name: formData.fullName,
        email: formData.email,
        contactNo: formData.phone,
        college: formData.college,
        branch: formData.branch,
      };

      await updateUserAction(userId, payload);
      setUser({ ...user, ...payload }); // Optimistic update
      setIsEditing(false);
      alert('User updated successfully');
    } catch (err) {
      setError(err.message || 'Failed to update user');
      console.error('Error updating user:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmail = async () => {
    try {
      setActionLoading({ ...actionLoading, verify: true });
      setError('');
      await adminVerifyUserEmailAction(userId);
      setUser({ ...user, isVerified: true });
      alert('User email verified successfully');
    } catch (err) {
      setError(err.message || 'Failed to verify email');
    } finally {
      setActionLoading({ ...actionLoading, verify: false });
    }
  };

  const handleVerifyPayment = async () => {
    try {
      setActionLoading({ ...actionLoading, payment: true });
      setError('');
      await verifyPaymentAction(userId);
      // Update local state to match backend enum
      setUser({ ...user, paymentStatus: 'verified' });
      alert('Payment verified successfully');
    } catch (err) {
      setError(err.message || 'Failed to verify payment');
    } finally {
      setActionLoading({ ...actionLoading, payment: false });
    }
  };

  const handleDeleteUser = async () => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading({ ...actionLoading, delete: true });
      setError('');
      await deleteUserAction(userId);
      alert('User deleted successfully');
      router.push('/dashboard/users');
    } catch (err) {
      setError(err.message || 'Failed to delete user');
    } finally {
      setActionLoading({ ...actionLoading, delete: false });
    }
  };

  const handleChangeRole = async (roleData) => {
    try {
      await changeUserRoleAction(userId, roleData);
      // Refresh user data to show updated roles
      await fetchUser();
      alert('User roles updated successfully');
    } catch (err) {
      throw err; // Let the modal handle the error
    }
  };

  const handleAssignPass = async () => {
    if (!selectedPassId) {
      setError('Please select a pass');
      return;
    }

    try {
      setAssigningPass(true);
      setError('');
      await assignPassToUser(userId, selectedPassId);
      await fetchUser();
      setSelectedPassId('');
      alert('Pass assigned successfully');
    } catch (err) {
      setError(err.message || 'Failed to assign pass');
    } finally {
      setAssigningPass(false);
    }
  };

  const handleRemovePass = async (passId) => {
    if (!window.confirm('Are you sure you want to remove this pass from the user?')) {
      return;
    }

    try {
      setError('');
      await removePassFromUser(userId, passId);
      await fetchUser();
      alert('Pass removed successfully');
    } catch (err) {
      setError(err.message || 'Failed to remove pass');
    }
  };

  if (loading) return <div className="flex justify-center p-8 text-[var(--text-secondary)]">Loading...</div>;
  
  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="wp-heading mb-2">User Not Found</h1>
        </div>
        <Button variant="secondary" onClick={() => router.push('/dashboard/users')}>Back to Users</Button>
      </div>
    );
  }

  // Reusable container class to replace <Card>
  const containerClass = "bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="wp-heading mb-2">
            User Details
          </h1>
          <p className="text-[var(--text-secondary)]">
            View and manage user information for {user.name}
          </p>
        </div>
        <Button variant="secondary" onClick={() => router.push('/dashboard/users')}>
          ← Back
        </Button>
      </div>

      {error && (
        <div className="wp-notice wp-notice-error">
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main User Info */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* REPLACED <Card> with div */}
          <div className={containerClass}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-bold text-white mb-2">{user.name}</h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Jnanagni ID: <span className="text-[var(--wp-primary)] font-mono">{user.jnanagniId}</span>
                </p>
              </div>
              {!isEditing && (
                <Button variant="primary" size="sm" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              )}
            </div>

            {isEditing ? (
              <form className="space-y-4">
                <Input label="Full Name" name="fullName" value={formData.fullName} onChange={handleInputChange} />
                <Input label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} />
                <Input label="Phone (Contact No)" name="phone" value={formData.phone} onChange={handleInputChange} />
                <Input label="College" name="college" value={formData.college} onChange={handleInputChange} />
                <Input label="Branch" name="branch" value={formData.branch} onChange={handleInputChange} />
                {/* Note: Roll Number field removed or hidden if not in DB schema */}
                
                <div className="flex gap-3 pt-4">
                  <Button variant="primary" onClick={handleSaveChanges} disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button variant="secondary" onClick={() => setIsEditing(false)} disabled={submitting}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase">Full Name</label>
                  <p className="text-white font-medium">{user.name || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase">Email</label>
                  <p className="text-white font-medium">{user.email || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase">Phone</label>
                  <p className="text-white font-medium">{user.contactNo || user.phone || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase">College</label>
                  <p className="text-white font-medium">{user.college || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase">Branch</label>
                  <p className="text-white font-medium">{user.branch || '-'}</p>
                </div>
              </div>
            )}
          </div>

          {/* Special Roles - REPLACED <Card> with div */}
          {user.specialRoles && user.specialRoles.length > 0 && !user.specialRoles.includes('None') && (
            <div className={containerClass}>
              <h3 className="text-lg font-bold text-white mb-3">Special Roles</h3>
              <div className="flex flex-wrap gap-2">
                {user.specialRoles.map((role) => (
                  <Badge key={role} variant="purple">
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* User Passes Section */}
          <div className={containerClass}>
            <h3 className="text-lg font-bold text-white mb-4">Passes</h3>
            
            {user.purchasedPasses && user.purchasedPasses.length > 0 ? (
              <div className="space-y-3 mb-4">
                {user.purchasedPasses.map((pass) => (
                  <div
                    key={pass._id}
                    className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)]"
                  >
                    <div>
                      <p className="font-semibold text-white">{pass.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Price: ₹{pass.price}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemovePass(pass._id)}
                      className="px-3 py-1 text-red-400 hover:bg-red-400/10 rounded text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-secondary)] mb-4">
                No passes assigned yet
              </p>
            )}

            {/* Assign New Pass */}
            <div className="space-y-3 pt-4 border-t border-[var(--border-color)]">
              <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
                Assign New Pass
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedPassId}
                  onChange={(e) => setSelectedPassId(e.target.value)}
                  className="flex-1 px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded text-white text-sm"
                  disabled={loadingPasses}
                >
                  <option value="">Select a pass...</option>
                  {availablePasses.map((pass) => (
                    <option key={pass._id} value={pass._id}>
                      {pass.name} (₹{pass.price})
                    </option>
                  ))}
                </select>
                <Button
                  variant="success"
                  size="sm"
                  onClick={handleAssignPass}
                  disabled={assigningPass || !selectedPassId || loadingPasses}
                >
                  {assigningPass ? 'Assigning...' : 'Assign'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-4">
          
          {/* Status - REPLACED <Card> with div */}
          <div className={containerClass}>
            <h3 className="text-lg font-bold text-white mb-4">Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)]">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">Email Status</p>
                  <p className="font-semibold text-sm text-white">
                    {user.isVerified ? 'Verified' : 'Unverified'}
                  </p>
                </div>
                <Badge variant={user.isVerified ? 'green' : 'pink'}>
                  {user.isVerified ? '✓' : '✗'}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)]">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">Payment Status</p>
                  <p className="font-semibold text-sm text-white capitalize">
                    {user.paymentStatus || 'None'}
                  </p>
                </div>
                <Badge variant={user.paymentStatus === 'verified' ? 'green' : 'pink'}>
                  {user.paymentStatus === 'verified' ? '✓' : '✗'}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)]">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">Primary Role</p>
                  <p className="font-semibold text-sm text-white capitalize">{user.role || 'student'}</p>
                </div>
                <Badge variant="cyan">{user.role || 'student'}</Badge>
              </div>
            </div>
          </div>

          {/* Actions - REPLACED <Card> with div */}
          <div className={containerClass}>
            <h3 className="text-lg font-bold text-white mb-4">Actions</h3>
            <div className="space-y-3">
              {!user.isVerified && (
                <Button
                  variant="success"
                  className="w-full"
                  onClick={handleVerifyEmail}
                  disabled={actionLoading.verify}
                >
                  {actionLoading.verify ? 'Verifying...' : 'Verify Email'}
                </Button>
              )}

              {/* Check based on 'verified' string from backend enum */}
              {user.paymentStatus !== 'verified' && (
                <Button
                  variant="success"
                  className="w-full"
                  onClick={handleVerifyPayment}
                  disabled={actionLoading.payment}
                >
                  {actionLoading.payment ? 'Verifying...' : 'Verify Payment'}
                </Button>
              )}



              <Button
                variant="primary"
                className="w-full"
                onClick={() => setIsRoleModalOpen(true)}
              >
                Change Special Roles
              </Button>

              <Button
                variant="danger"
                className="w-full"
                onClick={handleDeleteUser}
                disabled={actionLoading.delete}
              >
                {actionLoading.delete ? 'Deleting...' : 'Delete User'}
              </Button>
            </div>
          </div>

          {/* Meta Information - REPLACED <Card> with div */}
          <div className={containerClass}>
            <h3 className="text-lg font-bold text-white mb-4">Information</h3>
            <div className="space-y-3 text-xs text-[var(--text-secondary)]">
              <div>
                <p className="font-semibold">Created</p>
                <p>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</p>
              </div>
              <div>
                <p className="font-semibold">Updated</p>
                <p>{user.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : '-'}</p>
              </div>
              {user._id && (
                <div>
                  <p className="font-semibold">User ID</p>
                  <p className="break-all font-mono text-xs">{user._id}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Change Role Modal */}
      <ChangeRoleModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        user={user}
        onSave={handleChangeRole}
      />
    </div>
  );
}