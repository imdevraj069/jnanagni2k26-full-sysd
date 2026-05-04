'use client';

import { useState, useEffect } from 'react';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { createOrUpdatePass, getAllPasses } from '@/lib/api';

export default function CreatePassPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passes, setPasses] = useState([]);
  const [loadingPasses, setLoadingPasses] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    type: 'egames',
    price: '',
    description: '',
    upiId: '',
  });

  // Fetch existing passes
  useEffect(() => {
    fetchPasses();
  }, []);

  const fetchPasses = async () => {
    try {
      setLoadingPasses(true);
      const response = await getAllPasses();
      const passesData = Array.isArray(response?.data) ? response.data : response?.data?.data || [];
      setPasses(passesData);
    } catch (err) {
      console.error('Failed to fetch passes:', err);
    } finally {
      setLoadingPasses(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.price) {
      setError('Name and Price are required');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const data = {
        name: formData.name,
        type: formData.type,
        price: parseFloat(formData.price),
        description: formData.description,
      };
      
      if (formData.upiId) {
        data.upiId = formData.upiId;
      }

      await createOrUpdatePass(data);

      setFormData({
        name: '',
        type: 'egames',
        price: '',
        description: '',
        upiId: '',
      });

      // Refresh passes list
      await fetchPasses();
    } catch (err) {
      setError(err.message || 'Failed to create pass');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="wp-heading">Create Pass</h1>

      {error && (
        <div className="p-3 bg-red-500/20 text-red-200 rounded">
          {error}
        </div>
      )}

      {/* EXISTING PASSES */}
      <div className="space-y-3">
        <h2 className="wp-subheading">Available Passes</h2>
        
        {loadingPasses ? (
          <div className="p-4 bg-[var(--bg-card)] rounded border border-[var(--border-color)] text-center">
            <p className="text-[var(--text-secondary)]">Loading passes...</p>
          </div>
        ) : passes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {passes.map(pass => (
              <div key={pass._id} className="bg-[var(--bg-card)] p-4 rounded border border-[var(--border-color)] space-y-2">
                <div>
                  <p className="text-sm text-[var(--text-secondary)]">Pass Type</p>
                  <p className="font-bold text-white text-lg">{pass.name}</p>
                </div>
                <div className="flex justify-between">
                  <div>
                    <p className="text-xs text-[var(--text-secondary)]">Type</p>
                    <p className="text-sm text-white font-semibold capitalize">{pass.type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-secondary)]">Price</p>
                    <p className="text-sm text-white font-semibold">₹{pass.price}</p>
                  </div>
                </div>
                {pass.description && (
                  <div>
                    <p className="text-xs text-[var(--text-secondary)]">Description</p>
                    <p className="text-xs text-white">{pass.description}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-[var(--bg-card)] rounded border border-[var(--border-color)] text-center">
            <p className="text-[var(--text-secondary)]">No passes created yet. Create one below!</p>
          </div>
        )}
      </div>

      {/* CREATE FORM */}
      <div className="space-y-3">
        <h2 className="wp-subheading">Create New Pass</h2>

        <form onSubmit={handleSubmit} className="bg-[var(--bg-card)] p-4 rounded border border-[var(--border-color)] space-y-4">
          <Input 
            label="Pass Name" 
            name="name" 
            value={formData.name} 
            onChange={handleChange}
            placeholder="e.g., Premium Pass"
            required 
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Pass Type</label>
              <select 
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[var(--wp-primary)]"
              >
                <option value="egames">E-Games</option>
                <option value="workshop">Workshop</option>
                <option value="edm">EDM</option>
                <option value="supersaver">SuperSaver</option>
              </select>
            </div>

            <Input 
              label="Price (₹)" 
              name="price" 
              type="number"
              value={formData.price} 
              onChange={handleChange}
              placeholder="500"
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-white">Description</label>
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the pass benefits..."
              className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-4 py-3 text-white text-sm focus:outline-none focus:border-[var(--wp-primary)]"
              rows="3"
            />
          </div>

          {/* UPI ID INPUT */}
          <div className="border-t border-[var(--border-color)] pt-4">
            <Input 
              label="UPI ID (Optional)" 
              name="upiId" 
              value={formData.upiId} 
              onChange={handleChange}
              placeholder="e.g., payment@upi"
            />
          </div>

          <div className="pt-4 flex gap-4">
            <Button type="button" variant="secondary" onClick={() => window.history.back()} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="flex-1" disabled={loading}>
              {loading ? 'Creating...' : 'Create Pass'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
