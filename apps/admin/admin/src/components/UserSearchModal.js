'use client';

import { useState } from 'react';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';
import { getUserByJnanagniIdAction } from '@/actions/dashboard.actions';

export default function UserSearchModal({ isOpen, onClose, onSelect, title = 'Select User' }) {
  const [query, setQuery] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      setError('Please enter a Jnanagni ID');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSearched(true);
      const response = await getUserByJnanagniIdAction(query.trim());
      
      if (response.success && response.data) {
        setUser(response.data);
      } else if (response.data) {
        // Handle case where response doesn't have success property
        setUser(response.data);
      } else {
        setError('User not found');
        setUser(null);
      }
    } catch (err) {
      setError(err.message || 'User not found');
      console.error('Error searching user:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSelect = () => {
    if (user) {
      if (user.paymentStatus === 'verified') {
        onSelect(user);
        setQuery('');
        setUser(null);
        setSearched(false);
        setError('');
        onClose();
      } else {
        setError('Selected user has not completed the payment.');
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4 min-w-[400px]">
        <div className="space-y-2">
          <Input
            label="Search by Jnanagni ID"
            placeholder="e.g., JG25-A1B2"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            error={error}
          />
          <Button
            variant="primary"
            className="w-full"
            onClick={handleSearch}
            disabled={loading || !query.trim()}
          >
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </div>

        {error && (
          <div className="bg-[var(--cyber-pink)]/10 border border-[var(--cyber-pink)] rounded-lg p-3">
            <p className="text-[var(--cyber-pink)] text-sm">{error}</p>
          </div>
        )}

        {searched && !loading && !user && !error && (
          <div className="text-center py-4">
            <p className="text-[var(--text-secondary)]">No user found with this Jnanagni ID</p>
          </div>
        )}

        {user && (
          <div className="space-y-3">
            <div className="bg-[var(--bg-tertiary)] rounded p-3 border border-[var(--wp-primary)]">
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold uppercase">Name</p>
                  <p className="text-white font-semibold">{user.fullName || user.name}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold uppercase">Email</p>
                  <p className="text-white">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold uppercase">Jnanagni ID</p>
                  <p className="text-white font-mono">{user.jnanagniId}</p>
                </div>
                {user.college && (
                  <div>
                    <p className="text-xs text-[var(--text-secondary)] font-semibold uppercase">College</p>
                    <p className="text-white">{user.college}</p>
                  </div>
                )}
              </div>
            </div>

            <Button
              variant="success"
              className="w-full"
              onClick={handleSelect}
            >
              Select User
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
