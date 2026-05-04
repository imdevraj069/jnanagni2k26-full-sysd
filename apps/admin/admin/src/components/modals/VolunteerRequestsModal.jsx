'use client';

import { useState } from 'react';
import Button from '@/components/Button';
import Badge from '@/components/Badge';

export default function VolunteerRequestsModal({ isOpen, onClose, eventId, event }) {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [adminNote, setAdminNote] = useState({});

  if (!isOpen || !eventId) return null;

  // Load volunteers on first open
  if (!loaded && isOpen) {
    setLoaded(true);
    loadVolunteers();
  }

  async function loadVolunteers() {
    try {
      setLoading(true);
      setError('');
      const { getEventVolunteerRequestsAction } = await import('@/actions/dashboard.actions');
      const response = await getEventVolunteerRequestsAction(eventId, 1, 100);
      setVolunteers(response.requests || []);
    } catch (err) {
      setError(err.message || 'Failed to load volunteer requests');
      console.error('Error loading volunteers:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveVolunteer(volunteerId, userId) {
    try {
      setActionLoading(prev => ({ ...prev, [volunteerId]: 'approving' }));
      const { approveVolunteerRequestAction } = await import('@/actions/dashboard.actions');
      await approveVolunteerRequestAction(volunteerId, eventId, userId);
      
      // Update local state
      setVolunteers(prev => prev.map(v => 
        v._id === volunteerId ? { ...v, status: 'approved' } : v
      ));
      setAdminNote(prev => ({ ...prev, [volunteerId]: '' }));
    } catch (err) {
      setError(err.message || 'Failed to approve volunteer');
      console.error('Error approving volunteer:', err);
    } finally {
      setActionLoading(prev => ({ ...prev, [volunteerId]: null }));
    }
  }

  async function handleRejectVolunteer(volunteerId) {
    try {
      setActionLoading(prev => ({ ...prev, [volunteerId]: 'rejecting' }));
      const { updateVolunteerRequestStatusAction } = await import('@/actions/dashboard.actions');
      await updateVolunteerRequestStatusAction(volunteerId, 'rejected', adminNote[volunteerId] || '');
      
      // Update local state
      setVolunteers(prev => prev.map(v => 
        v._id === volunteerId ? { ...v, status: 'rejected' } : v
      ));
      setAdminNote(prev => ({ ...prev, [volunteerId]: '' }));
    } catch (err) {
      setError(err.message || 'Failed to reject volunteer');
      console.error('Error rejecting volunteer:', err);
    } finally {
      setActionLoading(prev => ({ ...prev, [volunteerId]: null }));
    }
  }

  // Create field label mappings from event
  const volunteerFieldMap = {};
  if (event?.volunteerFields) {
    event.volunteerFields.forEach(field => {
      volunteerFieldMap[field._id] = field.fieldLabel;
    });
  }

  const getFieldLabel = (fieldId) => {
    return volunteerFieldMap[fieldId] || fieldId;
  };

  const renderVolunteerData = (data) => {
    if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
      return <p className="text-[var(--text-secondary)] text-sm italic">No data submitted</p>;
    }

    return (
      <div className="space-y-2">
        {Object.entries(data).map(([fieldId, value]) => {
          if (value === '') return null;

          const fieldLabel = getFieldLabel(fieldId);

          return (
            <div key={fieldId} className="bg-[var(--bg-tertiary)] p-3 rounded border border-[var(--border-color)]">
              <p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-1">
                {fieldLabel}
              </p>
              <p className="text-sm text-white break-words whitespace-pre-wrap">
                {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'green';
      case 'rejected':
        return 'pink';
      default:
        return 'orange';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b border-[var(--border-color)] p-6 bg-[var(--bg-tertiary)]">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Volunteer Requests</h2>
              <p className="text-[var(--text-secondary)] text-sm">
                Event: <span className="font-semibold text-white">{event?.name || 'Event'}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-[var(--text-secondary)] hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <p className="text-[var(--text-secondary)]">Loading volunteers...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-900/20 text-red-200 rounded border border-red-500">
              <p className="text-sm">{error}</p>
            </div>
          ) : volunteers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[var(--text-secondary)]">No volunteer requests found</p>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-sm text-[var(--text-secondary)]">
                Total: <span className="font-semibold text-white">{volunteers.length}</span> volunteer{volunteers.length !== 1 ? 's' : ''}
              </p>
              {volunteers.map((volunteer) => (
                <div
                  key={volunteer._id}
                  className="bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)] p-4"
                >
                  {/* Volunteer Header */}
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-[var(--border-color)]">
                    <div>
                      <p className="font-semibold text-white text-lg">{volunteer.user?.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{volunteer.user?.email}</p>
                      {volunteer.user?.jnanagniId && (
                        <p className="text-xs text-[var(--text-secondary)]">ID: {volunteer.user?.jnanagniId}</p>
                      )}
                      {volunteer.user?.contactNo && (
                        <p className="text-xs text-[var(--text-secondary)]">Contact: {volunteer.user?.contactNo}</p>
                      )}
                      {volunteer.user?.college && (
                        <p className="text-xs text-[var(--text-secondary)]">College: {volunteer.user?.college}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={getStatusColor(volunteer.status)}>
                        {volunteer.status || 'pending'}
                      </Badge>
                    </div>
                  </div>

                  {/* Volunteer Responses */}
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">
                      Submission Details
                    </p>
                    {renderVolunteerData(volunteer.formData)}
                  </div>

                  {/* Admin Notes */}
                  {volunteer.adminNote && (
                    <div className="mt-3 p-3 bg-yellow-900/20 border border-yellow-500/50 rounded mb-4">
                      <p className="text-xs font-semibold text-yellow-400 mb-1">Admin Note</p>
                      <p className="text-sm text-yellow-100">{volunteer.adminNote}</p>
                    </div>
                  )}

                  {/* Action Buttons - Only show if status is pending */}
                  {volunteer.status === 'pending' && (
                    <div className="space-y-3 pt-4 border-t border-[var(--border-color)]">
                      {/* Admin Note Input */}
                      <div>
                        <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide block mb-2">
                          Admin Note (Optional)
                        </label>
                        <textarea
                          value={adminNote[volunteer._id] || ''}
                          onChange={(e) => setAdminNote(prev => ({ ...prev, [volunteer._id]: e.target.value }))}
                          placeholder="Add a note for your records..."
                          className="w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded text-white text-sm focus:outline-none focus:border-blue-500 resize-none"
                          rows="2"
                          disabled={Boolean(actionLoading[volunteer._id])}
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <Button
                          variant="primary"
                          onClick={() => handleApproveVolunteer(volunteer._id, volunteer.user._id)}
                          disabled={Boolean(actionLoading[volunteer._id])}
                          className="flex-1"
                        >
                          {actionLoading[volunteer._id] === 'approving' ? 'Approving...' : '✓ Approve'}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => handleRejectVolunteer(volunteer._id)}
                          disabled={Boolean(actionLoading[volunteer._id])}
                          className="flex-1"
                        >
                          {actionLoading[volunteer._id] === 'rejecting' ? 'Rejecting...' : '✗ Reject'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border-color)] p-6 bg-[var(--bg-tertiary)] flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const textToCopy = JSON.stringify(volunteers, null, 2);
              navigator.clipboard.writeText(textToCopy);
              alert('Volunteers data copied to clipboard!');
            }}
          >
            Copy All
          </Button>
        </div>
      </div>
    </div>
  );
}
