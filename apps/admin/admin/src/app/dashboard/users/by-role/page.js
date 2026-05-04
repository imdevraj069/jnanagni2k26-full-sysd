'use client';

import { useEffect, useState } from 'react';
import Table from '@/components/Table';
import Button from '@/components/Button';
import Badge from '@/components/Badge';
import Link from 'next/link';
import { getUsersByRoleAction } from '@/actions/dashboard.actions';

export default function ByRolePage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState('student');
  const [searchQuery, setSearchQuery] = useState('');
  
  const roles = [
    { value: 'student', label: 'Student' },
    { value: 'fetian', label: 'Fetian' },
    { value: 'gkvian', label: 'Gkvian' },
    { value: 'faculty', label: 'Faculty' },
  ];

  useEffect(() => {
    fetchUsersByRole();
  }, [selectedRole]);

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

  const fetchUsersByRole = async () => {
    try {
      setLoading(true);
      const response = await getUsersByRoleAction(selectedRole);
      const usersData = response.data || response || [];
      setUsers(usersData);
      setFilteredUsers(usersData);
      setSearchQuery(''); // Reset search when role changes
    } catch (err) {
      setError(err.message || 'Failed to fetch users');
      console.error('Error fetching users:', err);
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
      header: 'Role',
      render: (row) => (
        <Badge variant="cyan">{row.role || selectedRole}</Badge>
      ),
    },
    {
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isVerified ? 'green' : 'pink'}>
          {row.isVerified ? 'Verified' : 'Unverified'}
        </Badge>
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
          Users by Role
        </h1>
        <p className="text-[var(--text-secondary)] text-sm">
          Filter and manage users by their primary role
        </p>
      </div>

      {error && (
        <div className="wp-notice wp-notice-error">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Role Filter and Search */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div className="wp-card p-3 md:p-4">
          <label className="block text-sm font-medium mb-2 text-[var(--text-primary)]">
            Filter by Role
          </label>
          <div className="grid grid-cols-2 gap-2">
            {roles.map(role => (
              <Button
                key={role.value}
                variant={selectedRole === role.value ? 'primary' : 'secondary'}
                onClick={() => setSelectedRole(role.value)}
                size="sm"
                className="w-full"
              >
                {role.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="wp-card p-3 md:p-4">
          <label className="block text-sm font-medium mb-2 text-[var(--text-primary)]">
            Search Users
          </label>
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
      </div>

      {/* Users Table */}
      <div className="wp-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[var(--text-secondary)]">
              {searchQuery ? 'No users found matching your search' : `No users found with role '${selectedRole}'`}
            </p>
          </div>
        ) : (
          <>
            <Table columns={columns} data={filteredUsers} />
            <div className="p-4 border-t border-[var(--border-color)] text-sm text-[var(--text-secondary)]">
              {searchQuery ? `Showing ${filteredUsers.length} of ${users.length} users` : `Total users: ${users.length}`}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
