'use client';

import { useEffect, useState } from 'react';
import { getUsers } from '@/actions/dashboard.actions';
import Table from '@/components/Table';
import Link from 'next/link';
import Button from '@/components/Button';
import Badge from '@/components/Badge';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [page]);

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

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await getUsers(page, limit);
      const usersData = response.data?.docs || response.data?.users || [];
      setUsers(usersData);
      setFilteredUsers(usersData);
      setTotal(response.data?.pagination?.totalDocs || 0);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users');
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
      header: 'Primary Role',
      accessor: 'role',
      render: (row) => (
        <Badge variant="cyan">{row.role || 'Student'}</Badge>
      ),
    },
    {
      header: 'Special Roles',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.specialRoles?.length > 0 ? (
            row.specialRoles.map(role => (
              <Badge key={role} variant="purple">
                {role}
              </Badge>
            ))
          ) : (
            <span className="text-[var(--text-secondary)] text-xs">-</span>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      render: (row) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          row.isVerified ? 'bg-[var(--wp-success)]/20 text-[var(--wp-success)]' : 'bg-[var(--wp-danger)]/20 text-[var(--wp-danger)]'
        }`}>
          {row.isVerified ? 'Verified' : 'Unverified'}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <Link href={`/dashboard/users/${row._id}`}>
            <Button variant="secondary" size="sm">
              View Details
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="wp-heading mb-2">
          Users Management
        </h1>
        <p className="text-[var(--text-secondary)] text-sm">Manage all users in the system</p>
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
          <div className="p-8 text-center text-[var(--text-secondary)]">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[var(--text-secondary)]">
              {searchQuery ? 'No users found matching your search' : 'No users found'}
            </p>
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={filteredUsers}
            />
            <div className="p-4 border-t border-[var(--border-color)] flex items-center justify-between">
              <p className="text-sm text-[var(--text-secondary)]">
                Showing {Math.min((page - 1) * limit + 1, total)} to {Math.min(page * limit, total)} of {total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded border border-[var(--border-color)] text-sm font-medium hover:border-[var(--wp-primary)] disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page * limit >= total}
                  className="px-4 py-2 rounded border border-[var(--border-color)] text-sm font-medium hover:border-[var(--wp-primary)] disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
