'use client';

import { useState } from 'react';
import { createCategoryAction } from '@/actions/dashboard.actions';
import Input from '@/components/Input';
import Button from '@/components/Button';
import UserSearchModal from '@/components/UserSearchModal';
import { useRouter } from 'next/navigation';

export default function CreateCategoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showUserSearch, setShowUserSearch] = useState(false);
  
  const [banner, setBanner] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    leaduserId: null,
    leadUserName: '',
    leadUserEmail: '',
  });

  const handleUserSelect = (user) => {
    setFormData({
      ...formData,
      leaduserId: user._id,
      leadUserName: user.fullName || user.name,
      leadUserEmail: user.email,
    });
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBanner(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBanner = () => {
    setBanner(null);
    setBannerPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.leaduserId) {
        setError("Name and Lead are required");
        return;
    }

    setLoading(true);
    try {
        const data = new FormData();
        data.append('name', formData.name);
        data.append('description', formData.description);
        data.append('leaduserId', formData.leaduserId);
        if (banner) data.append('banner', banner);

        await createCategoryAction(data);
        router.push('/dashboard/categories');
    } catch (err) {
        setError(err.message || "Failed to create category");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="wp-heading">Create Category</h1>
      
      {error && <div className="p-3 bg-red-500/20 text-red-200 rounded">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-[var(--bg-card)] p-4 rounded border border-[var(--border-color)] space-y-4">
        <Input label="Category Name" name="name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
        
        <div className="mb-4">
            <label className="block text-sm font-semibold mb-2 text-white">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-4 py-3 text-white" rows="3" />
        </div>

        <div>
            <label className="block text-sm font-semibold mb-2 text-white">Category Lead</label>
            {formData.leaduserId ? (
                <div className="p-3 border border-[var(--wp-primary)] rounded flex justify-between items-center bg-[var(--wp-primary)]/10">
                    <div>
                        <p className="font-bold text-white">{formData.leadUserName}</p>
                        <p className="text-xs text-gray-400">{formData.leadUserEmail}</p>
                    </div>
                    <button type="button" onClick={() => setFormData({...formData, leaduserId: null})} className="text-red-400 text-sm">Remove</button>
                </div>
            ) : (
                <Button variant="secondary" onClick={() => setShowUserSearch(true)} type="button" className="w-full">Select Lead</Button>
            )}
        </div>

        <div>
            <label className="block text-sm font-semibold mb-2 text-white">Banner Image</label>
            {bannerPreview ? (
              <div className="space-y-3 max-w-xs">
                <div className="relative rounded overflow-hidden border border-[var(--border-color)] bg-[var(--bg-tertiary)] aspect-[4/5]">
                  <img 
                    src={bannerPreview} 
                    alt="Banner preview" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      type="button"
                      onClick={handleRemoveBanner}
                      className="bg-[var(--wp-danger)] text-white px-4 py-2 rounded text-sm font-medium hover:bg-[var(--wp-danger)]/80 transition-colors"
                    >
                      Remove Image
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {banner?.name} ({(banner?.size / 1024).toFixed(1)} KB)
                </p>
              </div>
            ) : (
              <div className="relative max-w-xs">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="hidden"
                  id="banner-upload"
                />
                <label
                  htmlFor="banner-upload"
                  className="flex flex-col items-center justify-center w-full aspect-[4/5] border-2 border-dashed border-[var(--border-color)] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--bg-secondary)] cursor-pointer transition-colors group"
                >
                  <svg 
                    className="w-12 h-12 text-[var(--text-secondary)] group-hover:text-[var(--wp-primary)] transition-colors mb-3" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
                    />
                  </svg>
                  <p className="text-sm font-medium text-[var(--text-primary)] mb-1">
                    Click to upload banner image
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    PNG, JPG, GIF up to 10MB
                  </p>
                </label>
              </div>
            )}
        </div>

        <div className="pt-4 flex gap-4">
            <Button type="button" variant="secondary" onClick={() => router.back()} className="flex-1">Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" disabled={loading}>{loading ? 'Creating...' : 'Create'}</Button>
        </div>
      </form>

      <UserSearchModal isOpen={showUserSearch} onClose={() => setShowUserSearch(false)} onSelect={handleUserSelect} title="Select Category Lead" />
    </div>
  );
}