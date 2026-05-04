'use client';

import { useEffect, useState } from 'react';
import { getCategories, deleteCategoryAction } from '@/actions/dashboard.actions';
import Table from '@/components/Table';
import Link from 'next/link';
import Button from '@/components/Button';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await getCategories();
      setCategories(response.data || response || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch categories');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      try {
        await deleteCategoryAction(id);
        setCategories(categories.filter(cat => cat._id !== id));
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to delete category');
      }
    }
  };

  const columns = [
    {
      header: 'Category Name',
      accessor: 'name',
      render: (row) => (
        <span className="font-semibold text-[var(--wp-primary)]">{row.name}</span>
      ),
    },
    {
      header: 'Category Lead',
      render: (row) => (
        <div>
          <p className="font-semibold">{row.lead?.name || 'N/A'}</p>
          <p className="text-xs text-[var(--text-secondary)]">{row.lead?.email}</p>
        </div>
      ),
    },
    {
      header: 'Description',
      accessor: 'description',
      render: (row) => (
        <span className="text-[var(--text-secondary)]">
          {row.description || '-'}
        </span>
      ),
    },
    {
      header: 'Created',
      render: (row) => (
        <span className="text-sm text-[var(--text-secondary)]">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <Link href={`/dashboard/categories/${row._id}/edit`}>
            <Button
              variant="secondary"
              size="sm"
            >
              Edit
            </Button>
          </Link>
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDelete(row._id)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="wp-heading mb-2">
            Categories Management
          </h1>
          <p className="text-[var(--text-secondary)]">Create and manage event categories</p>
        </div>
        <Link href="/dashboard/categories/create">
          <Button variant="primary">+ Create Category</Button>
        </Link>
      </div>

      {error && (
        <div className="wp-notice wp-notice-error">
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[var(--text-secondary)] mb-4">No categories found</p>
            <Link href="/dashboard/categories/create">
              <Button variant="primary">Create First Category</Button>
            </Link>
          </div>
        ) : (
          <Table
            columns={columns}
            data={categories}
          />
        )}
      </div>
    </div>
  );
}
