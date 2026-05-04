'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { getEventById } from '@/actions/dashboard.actions';
import { FaCheckCircle, FaTimesCircle, FaEye, FaDownload, FaSpinner } from 'react-icons/fa';

// ACTION FUNCTIONS TO ADD TO event.actions.js
// 
// export async function getVolunteerRequestsByEvent(eventId) {
//   return apiClient.get(`/volunteer-requests/event/${eventId}`);
// }
//
// export async function updateVolunteerRequestStatus(volunteerId, statusData) {
//   return apiClient.put(`/volunteer-requests/${volunteerId}`, statusData);
// }

const VolunteerViewModal = ({ isOpen, onClose, volunteer, event }) => {
  if (!isOpen || !volunteer) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-var--bg-card border border-var--border-color rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-var--bg-secondary border-b border-var--border-color p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Volunteer Submission</h2>
          <button
            onClick={onClose}
            className="text-var--text-secondary hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* User Info */}
          <div>
            <h3 className="text-sm font-semibold text-var--text-secondary uppercase mb-3">
              Volunteer Information
            </h3>
            <div className="bg-var--bg-secondary rounded-lg p-4 space-y-2">
              <p className="text-white">
                <span className="font-semibold">Name:</span> {volunteer.user?.name || volunteer.user?.fullName}
              </p>
              <p className="text-white">
                <span className="font-semibold">Email:</span> {volunteer.user?.email}
              </p>
              <p className="text-white">
                <span className="font-semibold">Status:</span>{' '}
                <span
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    volunteer.status === 'approved'
                      ? 'bg-green-500/20 text-green-400'
                      : volunteer.status === 'rejected'
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}
                >
                  {volunteer.status?.toUpperCase()}
                </span>
              </p>
              <p className="text-sm text-var--text-secondary">
                Submitted: {new Date(volunteer.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Form Data */}
          <div>
            <h3 className="text-sm font-semibold text-var--text-secondary uppercase mb-3">
              Submitted Data
            </h3>
            <div className="bg-var--bg-secondary rounded-lg p-4 space-y-4">
              {event?.volunteerFields?.map((field) => (
                <div key={field.fieldName} className="border-b border-var--border-color last:border-0 pb-4 last:pb-0">
                  <p className="text-xs font-semibold text-var--text-secondary uppercase mb-1">
                    {field.fieldLabel}
                  </p>
                  <p className="text-white break-words">
                    {Array.isArray(volunteer.formData?.[field.fieldName])
                      ? volunteer.formData[field.fieldName].join(', ')
                      : volunteer.formData?.[field.fieldName] || 'N/A'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Admin Notes */}
          {volunteer.adminNote && (
            <div>
              <h3 className="text-sm font-semibold text-var--text-secondary uppercase mb-3">
                Admin Notes
              </h3>
              <div className="bg-var--bg-secondary rounded-lg p-4">
                <p className="text-white">{volunteer.adminNote}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-var--bg-secondary border-t border-var--border-color p-4">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-var--bg-tertiary border border-var--border-color text-white rounded-lg font-semibold hover:bg-var--bg-secondary transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const ApprovalModal = ({ isOpen, onClose, volunteer, onApprove, onReject, loading }) => {
  const [note, setNote] = useState('');
  const [action, setAction] = useState(null); // 'approve' or 'reject'

  if (!isOpen || !volunteer) return null;

  const handleSubmit = async () => {
    if (action === 'approve') {
      await onApprove(volunteer._id, note);
    } else if (action === 'reject') {
      await onReject(volunteer._id, note);
    }
    setNote('');
    setAction(null);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-var--bg-card border border-var--border-color rounded-lg max-w-md w-full">
        <div className="bg-var--bg-secondary border-b border-var--border-color p-6">
          <h2 className="text-lg font-bold text-white">
            {action === 'approve' ? 'Approve Volunteer' : 'Reject Volunteer'}
          </h2>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-white">
            {action === 'approve'
              ? `Are you sure you want to approve ${volunteer.user?.name}?`
              : `Are you sure you want to reject ${volunteer.user?.name}?`}
          </p>

          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Admin Notes (Optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add feedback for the volunteer..."
              className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-var--wp-primary resize-none"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-var--bg-tertiary border border-var--border-color text-white rounded-lg font-semibold hover:bg-var--bg-secondary transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`flex-1 px-4 py-2 rounded-lg font-semibold text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${
                action === 'approve'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin" /> Processing...
                </>
              ) : action === 'approve' ? (
                'Approve'
              ) : (
                'Reject'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function ManageVolunteersPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id;
  const user = useAuthStore((state) => state.user);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [event, setEvent] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const isAdmin = user?.role === 'admin' || user?.specialRoles?.includes('admin');
  const isCategoryLead = user?.specialRoles?.includes('category_lead');

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);

        // Get event details
        const eventRes = await getEventById(eventId);
        const evt = eventRes?.data || eventRes;

        if (!evt) {
          setError('Event not found');
          return;
        }

        // Check authorization
        const isMyEvent =
          evt.coordinators?.some((c) => (c.id || c._id) === user?.id) ||
          evt.volunteers?.some((v) => (v.id || v._id) === user?.id);
        const isMyCategory = (evt.category?.lead?.id || evt.category?.lead) === user?.id;

        if (!isAdmin && !isMyCategory && !isMyEvent) {
          alert('Unauthorized Access');
          router.push('/dashboard/events');
          return;
        }

        setEvent(evt);

        // Get volunteer requests - ADD THIS ACTION TO event.actions.js
        // const volRes = await getVolunteerRequestsByEvent(eventId);
        // setVolunteers(volRes?.data || volRes || []);

        // FOR NOW, MOCK DATA - Replace with actual API call
        setVolunteers([]);
      } catch (e) {
        setError(e?.message || 'Failed to load volunteers');
        console.error('Error loading volunteers:', e);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      init();
    }
  }, [eventId, user]);

  const handleViewVolunteer = (volunteer) => {
    setSelectedVolunteer(volunteer);
    setShowViewModal(true);
  };

  const handleApproveClick = (volunteer) => {
    setSelectedVolunteer(volunteer);
    setApprovalAction('approve');
    setShowApprovalModal(true);
  };

  const handleRejectClick = (volunteer) => {
    setSelectedVolunteer(volunteer);
    setApprovalAction('reject');
    setShowApprovalModal(true);
  };

  const handleApprove = async (volunteerId, note) => {
    try {
      setProcessingId(volunteerId);

      // Call backend - ADD THIS ACTION TO event.actions.js
      // await updateVolunteerRequestStatus(volunteerId, {
      //   status: 'approved',
      //   adminNote: note,
      // });

      // Update local state
      setVolunteers((prev) =>
        prev.map((v) =>
          v._id === volunteerId
            ? { ...v, status: 'approved', adminNote: note }
            : v
        )
      );

      setShowApprovalModal(false);
      setSelectedVolunteer(null);
      alert('Volunteer approved successfully!');
    } catch (e) {
      alert(e?.message || 'Failed to approve volunteer');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (volunteerId, note) => {
    try {
      setProcessingId(volunteerId);

      // Call backend - ADD THIS ACTION TO event.actions.js
      // await updateVolunteerRequestStatus(volunteerId, {
      //   status: 'rejected',
      //   adminNote: note,
      // });

      // Update local state
      setVolunteers((prev) =>
        prev.map((v) =>
          v._id === volunteerId
            ? { ...v, status: 'rejected', adminNote: note }
            : v
        )
      );

      setShowApprovalModal(false);
      setSelectedVolunteer(null);
      alert('Volunteer rejected successfully!');
    } catch (e) {
      alert(e?.message || 'Failed to reject volunteer');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDownloadData = () => {
    try {
      // Prepare CSV data
      const headers = [
        'Name',
        'Email',
        'Status',
        'Submitted Date',
        ...(event?.volunteerFields?.map((f) => f.fieldLabel) || []),
      ];

      const rows = volunteers.map((v) => [
        v.user?.name || v.user?.fullName || 'N/A',
        v.user?.email || 'N/A',
        v.status,
        new Date(v.createdAt).toLocaleDateString(),
        ...(event?.volunteerFields?.map((f) =>
          Array.isArray(v.formData?.[f.fieldName])
            ? v.formData[f.fieldName].join('; ')
            : v.formData?.[f.fieldName] || ''
        ) || []),
      ]);

      // Create CSV content
      const csvContent = [
        headers.map((h) => `"${h}"`).join(','),
        ...rows.map((r) => r.map((cell) => `"${cell}"`).join(',')),
      ].join('\n');

      // Download
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event?.name}-volunteers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      alert('Failed to download data');
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-400">
        <p>Loading volunteers...</p>
      </div>
    );
  }

  const pendingCount = volunteers.filter((v) => v.status === 'pending').length;
  const approvedCount = volunteers.filter((v) => v.status === 'approved').length;
  const rejectedCount = volunteers.filter((v) => v.status === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="wp-heading mb-2">Manage Volunteers</h1>
          <p className="text-var--text-secondary">{event?.name}</p>
        </div>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 bg-var--bg-tertiary border border-var--border-color text-white rounded-lg hover:bg-var--bg-secondary transition-colors"
        >
          Back
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <p className="text-sm font-semibold text-var--text-secondary uppercase mb-2">
            Pending
          </p>
          <p className="text-3xl font-bold text-yellow-400">{pendingCount}</p>
        </div>
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <p className="text-sm font-semibold text-var--text-secondary uppercase mb-2">
            Approved
          </p>
          <p className="text-3xl font-bold text-green-400">{approvedCount}</p>
        </div>
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <p className="text-sm font-semibold text-var--text-secondary uppercase mb-2">
            Rejected
          </p>
          <p className="text-3xl font-bold text-red-400">{rejectedCount}</p>
        </div>
      </div>

      {/* Download Button */}
      {volunteers.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={handleDownloadData}
            className="flex items-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg font-semibold hover:bg-var--wp-primary/90 transition-colors"
          >
            <FaDownload size={16} /> Download Data
          </button>
        </div>
      )}

      {/* Volunteers Table */}
      <div className="bg-var--bg-card border border-var--border-color rounded-lg overflow-hidden">
        {volunteers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-var--bg-secondary border-b border-var--border-color">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-var--text-secondary uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-var--text-secondary uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-var--text-secondary uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-var--text-secondary uppercase">
                    Submitted
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-var--text-secondary uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-var--border-color">
                {volunteers.map((volunteer) => (
                  <tr
                    key={volunteer._id}
                    className="hover:bg-var--bg-secondary transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="text-white font-semibold">
                        {volunteer.user?.name || volunteer.user?.fullName}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-var--text-secondary text-sm">
                        {volunteer.user?.email}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit ${
                          volunteer.status === 'approved'
                            ? 'bg-green-500/20 text-green-400'
                            : volunteer.status === 'rejected'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {volunteer.status === 'approved' && (
                          <FaCheckCircle size={12} />
                        )}
                        {volunteer.status === 'rejected' && (
                          <FaTimesCircle size={12} />
                        )}
                        {volunteer.status.charAt(0).toUpperCase() +
                          volunteer.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-var--text-secondary text-sm">
                        {new Date(volunteer.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleViewVolunteer(volunteer)}
                          title="View submission"
                          className="p-2 text-var--text-secondary hover:text-var--wp-primary transition-colors"
                        >
                          <FaEye size={16} />
                        </button>

                        {volunteer.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApproveClick(volunteer)}
                              disabled={processingId === volunteer._id}
                              title="Approve"
                              className="p-2 text-green-400 hover:bg-green-500/20 rounded transition-colors disabled:opacity-50"
                            >
                              <FaCheckCircle size={16} />
                            </button>
                            <button
                              onClick={() => handleRejectClick(volunteer)}
                              disabled={processingId === volunteer._id}
                              title="Reject"
                              className="p-2 text-red-400 hover:bg-red-500/20 rounded transition-colors disabled:opacity-50"
                            >
                              <FaTimesCircle size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 px-6">
            <svg
              className="w-16 h-16 mx-auto text-var--text-secondary mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
              />
            </svg>
            <p className="text-var--text-secondary mb-2">No volunteer submissions yet</p>
            <p className="text-xs text-var--text-muted">
              Volunteers will appear here once they submit their applications
            </p>
          </div>
        )}
      </div>

      {/* Modals */}
      <VolunteerViewModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedVolunteer(null);
        }}
        volunteer={selectedVolunteer}
        event={event}
      />

      <ApprovalModal
        isOpen={showApprovalModal}
        onClose={() => {
          setShowApprovalModal(false);
          setSelectedVolunteer(null);
          setApprovalAction(null);
        }}
        volunteer={selectedVolunteer}
        onApprove={handleApprove}
        onReject={handleReject}
        loading={processingId !== null}
      />
    </div>
  );
}