'use client';

import { useState } from 'react';
import Button from '@/components/Button';
import Badge from '@/components/Badge';

export default function RegistrationResponsesModal({ isOpen, onClose, registration, event }) {
  const [viewMode, setViewMode] = useState('group'); // 'group' or 'individual'

  if (!isOpen || !registration) return null;

  const isTeam = registration.teamName && registration.teamMembers?.length > 0;
  const leader = registration.registeredBy;
  const leaderResponses = registration.submissionData || {};
  const teamMembers = registration.teamMembers || [];

  // Create field label mappings from event
  const registrationFieldMap = {};
  const memberFieldMap = {};

  if (event?.registrationFields) {
    event.registrationFields.forEach(field => {
      registrationFieldMap[field._id] = field.fieldLabel;
    });
  }

  if (event?.memberFields) {
    event.memberFields.forEach(field => {
      memberFieldMap[field._id] = field.fieldLabel;
    });
  }

  // Helper function to get field label
  const getFieldLabel = (fieldId, isMemberField = false) => {
    const fieldMap = isMemberField ? memberFieldMap : registrationFieldMap;
    return fieldMap[fieldId] || fieldId;
  };

  // Get all responses with field labels
  const allResponses = {
    [leader?.name || 'Leader']: {
      jnanagniId: leader?.jnanagniId,
      email: leader?.email,
      type: 'leader',
      data: leaderResponses,
      status: 'accepted',
      isMemberField: false,
    },
    ...Object.fromEntries(
      teamMembers.map(member => [
        member.user?.name || member.email,
        {
          jnanagniId: member.user?.jnanagniId,
          email: member.email,
          type: 'member',
          data: member.submissionData || {},
          status: member.status,
          isMemberField: true,
        },
      ])
    ),
  };

  const renderResponseData = (data, isMemberField = false) => {
    if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
      return <p className="text-[var(--text-secondary)] text-sm italic">No data submitted</p>;
    }

    return (
      <div className="space-y-2">
        {Object.entries(data).map(([fieldId, value]) => {
          // Skip empty string values
          if (value === '') return null;

          const fieldLabel = getFieldLabel(fieldId, isMemberField);
          
          return (
            <div key={fieldId} className="bg-[var(--bg-tertiary)] p-3 rounded border border-[var(--border-color)]">
              <p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-1">
                {fieldLabel}
              </p>
              <p className="text-sm text-white break-words">
                {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b border-[var(--border-color)] p-6 bg-[var(--bg-tertiary)]">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Registration Responses</h2>
              <p className="text-[var(--text-secondary)] text-sm">
                {registration.teamName ? (
                  <>
                    Team: <span className="font-semibold text-white">{registration.teamName}</span>
                  </>
                ) : (
                  <>
                    Registered by: <span className="font-semibold text-white">{leader?.name}</span>
                  </>
                )}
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

          {/* View Mode Toggle - Only show if team */}
          {isTeam && (
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('group')}
                className={`px-4 py-2 rounded text-sm font-medium transition-all ${
                  viewMode === 'group'
                    ? 'bg-[var(--wp-primary)] text-white'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-[var(--wp-primary)]'
                }`}
              >
                Leader + Members
              </button>
              <button
                onClick={() => setViewMode('individual')}
                className={`px-4 py-2 rounded text-sm font-medium transition-all ${
                  viewMode === 'individual'
                    ? 'bg-[var(--wp-primary)] text-white'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-[var(--wp-primary)]'
                }`}
              >
                Individual
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {viewMode === 'group' ? (
            // Group View - Show all responses together
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4">All Responses</h3>
              {Object.entries(allResponses).map(([name, response]) => (
                <div key={name} className="bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold text-white">{name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{response.email}</p>
                      {response.jnanagniId && (
                        <p className="text-xs text-[var(--text-secondary)]">ID: {response.jnanagniId}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={response.type === 'leader' ? 'purple' : 'cyan'}>
                        {response.type === 'leader' ? 'Leader' : 'Member'}
                      </Badge>
                      {response.status && (
                        <Badge
                          variant={
                            response.status === 'accepted'
                              ? 'green'
                              : response.status === 'rejected'
                              ? 'pink'
                              : 'orange'
                          }
                        >
                          {response.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">{renderResponseData(response.data, response.isMemberField)}</div>
                </div>
              ))}
            </div>
          ) : (
            // Individual View - Show each person's response separately
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4">Individual Responses</h3>
              {Object.entries(allResponses).map(([name, response]) => (
                <div key={name} className="bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)] p-4">
                  <div className="mb-4 pb-4 border-b border-[var(--border-color)]">
                    <p className="font-semibold text-white">{name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{response.email}</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] p-3 rounded">{renderResponseData(response.data, response.isMemberField)}</div>
                </div>
              ))}
            </div>
          )}

          {Object.keys(allResponses).length === 0 && (
            <div className="text-center py-8">
              <p className="text-[var(--text-secondary)]">No responses available</p>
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
              // Copy to clipboard functionality
              const textToCopy = JSON.stringify(allResponses, null, 2);
              navigator.clipboard.writeText(textToCopy);
              alert('Responses copied to clipboard!');
            }}
          >
            Copy All
          </Button>
        </div>
      </div>
    </div>
  );
}
