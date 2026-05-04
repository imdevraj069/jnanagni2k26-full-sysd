'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { getAllPasses, createOrUpdatePass, deletePass } from '@/lib/api';
import { FaEdit, FaTrash, FaPlus, FaTimes } from 'react-icons/fa';

export default function PassesManagementPage() {
  const router = useRouter();
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [editFormData, setEditFormData] = useState({
    name: '',
    type: 'egames',
    price: '',
    description: '',
  });
  const [editQrCodeFile, setEditQrCodeFile] = useState(null);
  const [editQrCodePreview, setEditQrCodePreview] = useState(null);

  useEffect(() => {
    fetchPasses();
  }, []);

  const fetchPasses = async () => {
    try {
      setLoading(true);
      const response = await getAllPasses();
      const passesData = Array.isArray(response?.data) ? response.data : response?.data?.data || [];
      setPasses(passesData);
      setError('');
    } catch (err) {
      console.error('Failed to fetch passes:', err);
      setError('Failed to fetch passes');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (pass) => {
    setEditingId(pass._id);
    setEditFormData({
      name: pass.name,
      type: pass.type,
      price: pass.price,
      description: pass.description || '',
    });
    setEditQrCodeFile(null);
    setEditQrCodePreview(null);
    setShowEditModal(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditQrCodeChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditQrCodeFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditQrCodePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeEditQrCode = () => {
    setEditQrCodeFile(null);
    setEditQrCodePreview(null);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!editFormData.name || !editFormData.price) {
      setError('Name and Price are required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const data = new FormData();
      data.append('_id', editingId);
      data.append('name', editFormData.name);
      data.append('type', editFormData.type);
      data.append('price', parseFloat(editFormData.price));
      data.append('description', editFormData.description);
      
      if (editQrCodeFile) {
        data.append('qrCode', editQrCodeFile);
      }

      await createOrUpdatePass(data);

      setShowEditModal(false);
      setEditingId(null);
      setEditQrCodeFile(null);
      setEditQrCodePreview(null);
      await fetchPasses();
    } catch (err) {
      setError(err.message || 'Failed to update pass');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;

    try {
      setLoading(true);
      setError('');

      await deletePass(deleteConfirm);

      setDeleteConfirm(null);
      await fetchPasses();
    } catch (err) {
      setError(err.message || 'Failed to delete pass');
    } finally {
      setLoading(false);
    }
  };

  const passTypeLabels = {
    egames: 'E-Games',
    workshop: 'Workshop',
    edm: 'EDM',
    supersaver: 'SuperSaver',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Passes Management</h1>
          <p className="text-var--text-secondary mt-2">Manage and configure event passes</p>
        </div>
        <Button
          onClick={() => router.push('/dashboard/passes/create')}
          className="flex items-center gap-2"
        >
          <FaPlus size={16} />
          Create Pass
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-var--wp-danger/20 border border-var--wp-danger text-var--wp-danger px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && passes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-var--text-secondary">Loading passes...</p>
        </div>
      )}

      {/* Passes Grid */}
      {!loading && passes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {passes.map((pass) => (
            <div
              key={pass._id}
              className="bg-var--bg-card border border-var--border-color rounded-lg p-6 space-y-4 hover:border-var--wp-primary transition-colors"
            >
              {/* Pass Type Badge */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{pass.name}</h3>
                  <p className="text-sm text-var--text-secondary capitalize mt-1">
                    {passTypeLabels[pass.type] || pass.type}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    pass.isActive
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {pass.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Price */}
              <div>
                <p className="text-var--text-secondary text-sm">Price</p>
                <p className="text-2xl font-bold text-var--wp-primary">${pass.price}</p>
              </div>

              {/* Description */}
              {pass.description && (
                <div>
                  <p className="text-var--text-secondary text-sm">Description</p>
                  <p className="text-white text-sm line-clamp-2">{pass.description}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-var--border-color">
                <button
                  onClick={() => handleEditClick(pass)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg hover:bg-opacity-90 transition-colors font-medium text-sm"
                >
                  <FaEdit size={14} />
                  Edit
                </button>
                <button
                  onClick={() => setDeleteConfirm(pass._id)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-var--wp-danger text-white rounded-lg hover:bg-opacity-90 transition-colors font-medium text-sm"
                >
                  <FaTrash size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && passes.length === 0 && (
        <div className="text-center py-12 bg-var--bg-card border border-var--border-color rounded-lg">
          <p className="text-var--text-secondary mb-4">No passes created yet</p>
          <Button onClick={() => router.push('/dashboard/passes/create')}>
            Create First Pass
          </Button>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-var--bg-card border border-var--border-color rounded-lg max-w-md w-full space-y-6 p-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Edit Pass</h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingId(null);
                }}
                className="text-var--text-secondary hover:text-white"
              >
                <FaTimes size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <Input
                label="Pass Name"
                name="name"
                value={editFormData.name}
                onChange={handleEditChange}
                placeholder="e.g., E-Games Pass"
                required
              />

              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Pass Type
                </label>
                <select
                  name="type"
                  value={editFormData.type}
                  onChange={handleEditChange}
                  className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white focus:outline-none focus:border-var--wp-primary transition-colors"
                  required
                >
                  <option value="egames">E-Games</option>
                  <option value="workshop">Workshop</option>
                  <option value="edm">EDM</option>
                  <option value="supersaver">SuperSaver</option>
                </select>
              </div>

              <Input
                label="Price"
                name="price"
                type="number"
                value={editFormData.price}
                onChange={handleEditChange}
                placeholder="0.00"
                step="0.01"
                required
              />

              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Description (Optional)
                </label>
                <textarea
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditChange}
                  placeholder="Pass description..."
                  className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-var--wp-primary transition-colors resize-none"
                  rows={3}
                />
              </div>

              {/* QR Code Upload */}
              <div className="border-t border-var--border-color pt-4">
                <label className="block text-sm font-semibold text-white mb-3">
                  QR Code (Optional)
                </label>
                
                {editQrCodePreview ? (
                  <div className="space-y-3">
                    <div className="relative rounded-lg overflow-hidden border border-var--border-color bg-var--bg-tertiary aspect-square max-w-xs">
                      <img 
                        src={editQrCodePreview} 
                        alt="QR Code preview" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                          type="button" 
                          onClick={removeEditQrCode}
                          className="bg-var--wp-danger text-white px-3 py-2 rounded text-xs font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-var--text-secondary">
                      {editQrCodeFile?.name}
                    </p>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-var--border-color rounded-lg p-4 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-6 h-6 text-var--text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <label className="cursor-pointer">
                        <span className="text-xs text-var--wp-primary hover:underline">Click to upload</span>
                        <input 
                          type="file"
                          accept="image/*"
                          onChange={handleEditQrCodeChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-var--text-secondary">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingId(null);
                  }}
                  className="flex-1 px-4 py-2 bg-var--bg-tertiary text-white rounded-lg hover:bg-var--bg-secondary transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-var--wp-primary text-white rounded-lg hover:bg-opacity-90 transition-colors font-medium disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-var--bg-card border border-var--border-color rounded-lg max-w-sm w-full space-y-6 p-6">
            <h2 className="text-xl font-bold text-white">Delete Pass?</h2>
            <p className="text-var--text-secondary">
              This action cannot be undone. All users will lose access to this pass.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 bg-var--bg-tertiary text-white rounded-lg hover:bg-var--bg-secondary transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-var--wp-danger text-white rounded-lg hover:bg-opacity-90 transition-colors font-medium disabled:opacity-50"
              >
                {loading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
