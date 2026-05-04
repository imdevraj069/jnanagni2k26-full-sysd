'use client';

import { useState } from 'react';
import Modal from './Modal';
import Button from './Button';

const AVAILABLE_SPECIAL_ROLES = [
  'None',
  'admin',
  'category_lead',
  'event_coordinator',
  'volunteer',
  'finance_team'
];

export default function ChangeRoleModal({ isOpen, onClose, user, onSave }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedSpecialRoles, setSelectedSpecialRoles] = useState(
    user?.specialRoles?.filter(role => role !== 'None') || []
  );

  const handleSpecialRoleToggle = (role) => {
    if (role === 'None') {
      setSelectedSpecialRoles([]);
      return;
    }

    setSelectedSpecialRoles(prev => {
      if (prev.includes(role)) {
        return prev.filter(r => r !== role);
      } else {
        return [...prev, role];
      }
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError('');

      const roleData = {
        specialRoles: selectedSpecialRoles.length > 0 ? selectedSpecialRoles : ['None']
      };

      await onSave(roleData);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update roles');
      console.error('Error updating roles:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Special Roles">
      <div className="space-y-6">
        {error && (
          <div className="bg-[var(--wp-danger)]/10 border border-[var(--wp-danger)]/20 rounded p-3">
            <p className="text-sm text-[var(--wp-danger)]">{error}</p>
          </div>
        )}

        {/* User Info */}
        <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded p-4">
          <p className="text-sm text-[var(--text-secondary)]">User</p>
          <p className="font-semibold text-white">{user?.name}</p>
          <p className="text-xs text-[var(--text-secondary)] font-mono mt-1">{user?.jnanagniId}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            Primary Role: <span className="text-[var(--wp-primary)] font-medium capitalize">{user?.role || 'student'}</span>
          </p>
        </div>

        {/* Special Roles */}
        <div>
          <label className="block text-sm font-semibold text-white mb-2">
            Special Roles
          </label>
          <p className="text-xs text-[var(--text-secondary)] mb-3">
            Select all administrative roles that apply to this user
          </p>
          
          <div className="space-y-2">
            {AVAILABLE_SPECIAL_ROLES.map(role => {
              const isSelected = role === 'None' 
                ? selectedSpecialRoles.length === 0
                : selectedSpecialRoles.includes(role);

              return (
                <label
                  key={role}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[var(--wp-primary)] bg-[var(--wp-primary)]/10'
                      : 'border-[var(--border-color)] bg-[var(--bg-tertiary)] hover:border-[var(--wp-primary)]/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleSpecialRoleToggle(role)}
                    disabled={loading}
                    className="w-4 h-4 rounded border-[var(--border-color)] bg-[var(--bg-tertiary)] text-[var(--wp-primary)] focus:ring-2 focus:ring-[var(--wp-primary)] focus:ring-offset-0"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">
                      {role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {role === 'None' && 'No special administrative privileges'}
                      {role === 'admin' && 'Full system access and control'}
                      {role === 'category_lead' && 'Manages event categories'}
                      {role === 'event_coordinator' && 'Coordinates specific events'}
                      {role === 'volunteer' && 'Event volunteer access'}
                      {role === 'finance_team' && 'Payment verification access'}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          {selectedSpecialRoles.length > 0 && (
            <div className="mt-3 p-3 bg-[var(--wp-primary)]/10 border border-[var(--wp-primary)]/20 rounded">
              <p className="text-xs font-semibold text-[var(--wp-primary)] mb-2">
                Selected Special Roles:
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedSpecialRoles.map(role => (
                  <span
                    key={role}
                    className="px-2 py-1 bg-[var(--wp-primary)] text-white text-xs rounded font-medium"
                  >
                    {role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-[var(--border-color)]">
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}
