'use client';

import { useEffect, useState } from 'react';
import { getCategoryById, updateCategoryAction } from '@/actions/dashboard.actions';
import Input from '@/components/Input';
import Button from '@/components/Button';
import UserSearchModal from '@/components/UserSearchModal';
import { useRouter, useParams } from 'next/navigation';

export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams();
  const categoryId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [banner, setBanner] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [existingBanner, setExistingBanner] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    leaduserId: null,
    leadUserName: '',
    leadUserEmail: '',
  });

  useEffect(() => {
    fetchCategory();
  }, [categoryId]);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      const response = await getCategoryById(categoryId);
      const category = response.data || response;
      
      setFormData({
        name: category.name || '',
        description: category.description || '',
        leaduserId: category.lead?._id || null,
        leadUserName: category.lead?.name || '',
        leadUserEmail: category.lead?.email || '',
      });
      
      if (category.banner) {
        // Convert file path to HTTP URL through Next.js proxy
        let bannerUrl = category.banner.replace(/^\/+/, '')
                
        setExistingBanner(bannerUrl);
        const finalBannerUrl = process.env.NEXT_PUBLIC_BACKEND_URL
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}${bannerUrl.startsWith('/') ? '' : '/'}${bannerUrl}`
          : bannerUrl;
        setBannerPreview(finalBannerUrl);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch category');
      console.error('Error fetching category:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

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
    setExistingBanner(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Category name is required');
      return;
    }

    if (!formData.leaduserId) {
      setError('Please select a category lead');
      return;
    }

    setError('');
    setSaving(true);

    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('leaduserId', formData.leaduserId);
      if (banner) data.append('banner', banner);
      
      await updateCategoryAction(categoryId, data);
      router.push('/dashboard/categories');
    } catch (err) {
      setError(err.message || 'Failed to update category');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveLead = () => {
    setFormData({
      ...formData,
      leaduserId: null,
      leadUserName: '',
      leadUserEmail: '',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[var(--text-secondary)]">Loading category...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="wp-heading mb-2">
          Edit Category
        </h1>
        <p className="text-[var(--text-secondary)]">
          Update category details and manage the lead
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-[var(--bg-card)] rounded p-4 border border-[var(--border-color)">
          {error && (
            <div className="mb-4 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
              {error}
            </div>
          )}

          <Input
            label="Category Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Technical, Cultural, Sports"
            required
          />

          <div className="mb-4">
            <label className="block text-sm font-semibold text-white mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the category"
              className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-4 py-3 text-base focus:outline-none focus:border-[var(--wp-primary)] transition-all duration-300 placeholder:text-[var(--text-secondary)] placeholder:opacity-50 resize-none"
              rows="4"
            ></textarea>
          </div>

          {/* Banner Image Section */}
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2 text-white">Banner Image</label>
            {bannerPreview ? (
              <div className="space-y-3 max-w-xs">
                <div className="relative rounded overflow-hidden border border-[var(--border-color)] bg-[var(--bg-tertiary)] aspect-[4/5]">
                  <img 
                    src={bannerPreview}
                    alt="Banner preview" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      console.error('Image failed to load:', bannerPreview);
                      e.target.style.display = 'none';
                    }}
                    onLoad={() => console.log('Image loaded successfully:', bannerPreview)}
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
                  {banner ? `${banner.name} (${(banner.size / 1024).toFixed(1)} KB)` : 'Current banner'}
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

          {/* Category Lead Section */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-white mb-2">
              Category Lead
            </label>
            {formData.leaduserId ? (
              <div className="p-4 bg-[var(--wp-primary)]/10 border border-[var(--wp-primary)] rounded flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">{formData.leadUserName}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{formData.leadUserEmail}</p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleRemoveLead}
                  type="button"
                >
                  Change
                </Button>
              </div>
            ) : (
              <Button
                variant="secondary"
                type="button"
                onClick={() => setShowUserSearch(true)}
                className="w-full"
              >
                Select Category Lead
              </Button>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => router.push('/dashboard/categories')}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={saving || !formData.leaduserId}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>

      <UserSearchModal
        isOpen={showUserSearch}
        onClose={() => setShowUserSearch(false)}
        onSelect={handleUserSelect}
        title="Select Category Lead"
      />
    </div>
  );
}
