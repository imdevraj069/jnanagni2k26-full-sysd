'use client';

import { useEffect, useState } from 'react';
import { getUnverifiedUsers } from '@/actions/dashboard.actions';
import Table from '@/components/Table';
import Badge from '@/components/Badge';
import Button from '@/components/Button';
import Link from 'next/link';

export default function UnverifiedPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchUnverifiedUsers();
  }, []);

  useEffect(() => {
    // Filter users based on search query
    if (searchQuery.trim() === '') {
      setFilteredUsers(users);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = users.filter(user => 
        user.jnanagniId?.toLowerCase().includes(query) ||
        user.fullName?.toLowerCase().includes(query) ||
        user.name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query)
      );
      setFilteredUsers(filtered);
    }
  }, [searchQuery, users]);

  const fetchUnverifiedUsers = async () => {
    try {
      setLoading(true);
      const response = await getUnverifiedUsers();
      const usersData = response.data || response || [];
      setUsers(usersData);
      setFilteredUsers(usersData);
    } catch (err) {
      setError(err.message || 'Failed to fetch unverified users');
      console.error('Error fetching unverified users:', err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Name',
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
      header: 'Registration Date',
      render: (row) => (
        <span className="text-sm text-[var(--text-secondary)]">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
        </span>
      ),
    },
    {
      header: 'College',
      render: (row) => (
        <span className="text-sm">{row.college || '-'}</span>
      ),
    },
    {
      header: 'Status',
      render: (row) => (
        <Badge variant="pink">Unverified</Badge>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <Link href={`/dashboard/users/${row._id}`}>
          <Button variant="secondary" size="sm">
            View
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="wp-heading mb-2">
          Unverified Users
        </h1>
        <p className="text-[var(--text-secondary)] text-sm">
          Review and manage pending user accounts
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
            Found {filteredUsers.length} result{filteredUsers.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      <div className="wp-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            Loading unverified users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[var(--text-secondary)]">
              {searchQuery ? 'No users found matching your search' : 'All users are verified!'}
            </p>
          </div>
        ) : (
          <>
            <Table columns={columns} data={filteredUsers} />
            <div className="p-4 border-t border-[var(--border-color)] text-sm text-[var(--text-secondary)]">
              {searchQuery ? `Showing ${filteredUsers.length} of ${users.length} users` : `Total unverified users: ${users.length}`}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
