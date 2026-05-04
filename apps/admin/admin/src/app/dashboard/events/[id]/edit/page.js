'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import {
  getEventById,
  updateEventAction,
  deleteEventAction,
  getCategories,
} from '@/actions/dashboard.actions';
import { getAllPasses } from '@/lib/api';
import Input from '@/components/Input';
import Button from '@/components/Button';
import UserSearchModal from '@/components/UserSearchModal';
import { FaTimes, FaPlus } from 'react-icons/fa';

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id;
  const user = useAuthStore((state) => state.user);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [passes, setPasses] = useState([]);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [userSearchMode, setUserSearchMode] = useState(null);

  // File uploads
  const [files, setFiles] = useState({ poster: null, ruleset: null });
  const [posterPreview, setPosterPreview] = useState(null);
  const [rulesetPreview, setRulesetPreview] = useState(null);
  const [existingPoster, setExistingPoster] = useState(null);
  const [existingRuleset, setExistingRuleset] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryId: '',
    requiredPassType: '',
    date: '',
    time: '',
    venue: '',
    participationType: 'solo',
    minTeamSize: 1,
    maxTeamSize: 1,
    maxRegistrations: 0,
    rulesetUrl: '',
    coordinators: [],
    volunteers: [],
    // THREE SEPARATE FIELD ARRAYS
    registrationFields: [],
    memberFields: [],
    volunteerFields: [],
  });

  // PERMISSIONS
  const isAdmin = user?.role === 'admin' || user?.specialRoles?.includes('admin');
  const isCategoryLead = user?.specialRoles?.includes('category_lead');
  const isCoordinator = user?.specialRoles?.includes('event_coordinator');
  const isVolunteer = user?.specialRoles?.includes('volunteer');
  const isReadOnly = isVolunteer && !isCoordinator && !isCategoryLead && !isAdmin;

  useEffect(() => {
    const init = async () => {
      if (!eventId) {
        setError('Event ID is missing');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [evtRes, catRes, passesRes] = await Promise.all([
          getEventById(eventId),
          getCategories(),
          getAllPasses(),
        ]);

        const evt = evtRes?.data || evtRes;
        setCategories(catRes?.data || catRes || []);
        const passesData = Array.isArray(passesRes?.data) ? passesRes.data : passesRes?.data?.data || [];
        setPasses(passesData);

        // Check Authority
        const isMyEvent =
          evt.coordinators?.some((c) => c.id === user?.id || c._id === user?.id) ||
          evt.volunteers?.some((v) => v.id === user?.id || v._id === user?.id);
        const isMyCategory = evt.category?.lead?.id === user?.id || evt.category?.lead === user?.id;

        if (!isAdmin && !isMyCategory && !isMyEvent) {
          alert('Unauthorized Access');
          router.push('/dashboard/events');
          return;
        }

        // Load existing media
        if (evt.poster) {
          let posterUrl = evt.poster.replace(/^\/+/, '');
          setExistingPoster(posterUrl);
          const finalPosterUrl = process.env.NEXT_PUBLIC_BACKEND_URL
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL}${posterUrl.startsWith('/') ? '' : '/'}${posterUrl}`
            : posterUrl;
          setPosterPreview(finalPosterUrl);
        }

        if (evt.rulesetFile) {
          let rulesetUrl = evt.rulesetFile;
          setExistingRuleset(evt.rulesetFile);
          const finalRulesetUrl = process.env.NEXT_PUBLIC_BACKEND_URL ? `${process.env.NEXT_PUBLIC_BACKEND_URL.replace(/\/api\/v1$/, '')}${rulesetUrl.startsWith('/') ? '' : '/'}${rulesetUrl}` : rulesetUrl;
          setRulesetPreview(finalRulesetUrl);
        }

        // Load event data
        setFormData({
          name: evt.name || '',
          description: evt.description || '',
          categoryId: evt.category?.id || evt.categoryId || '',
          requiredPassType: evt.requiredPassType || '',
          date: evt.date ? new Date(evt.date).toISOString().slice(0, 16) : '',
          time: evt.time || '',
          venue: evt.venue || '',
          participationType: evt.participationType || 'solo',
          minTeamSize: evt.minTeamSize || 1,
          maxTeamSize: evt.maxTeamSize || 1,
          maxRegistrations: evt.maxRegistrations || 0,
          rulesetUrl: evt.rulesetUrl || '',
          coordinators: evt.coordinators || [],
          volunteers: evt.volunteers || [],
          registrationFields: evt.registrationFields || [],
          memberFields: evt.memberFields || [],
          volunteerFields: evt.volunteerFields || [],
        });
      } catch (e) {
        setError(e?.message || 'Failed to load event');
        console.error('Error loading event:', e);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      init();
    }
  }, [eventId, user]);

  // ============================================================================
  // REGISTRATION FIELDS FORM BUILDER
  // ============================================================================

  const addRegistrationField = () => {
    setFormData((prev) => ({
      ...prev,
      registrationFields: [
        ...prev.registrationFields,
        {
          fieldLabel: '',
          fieldType: 'text',
          fieldName: '',
          required: false,
          options: [],
        },
      ],
    }));
  };

  const removeRegistrationField = (index) => {
    setFormData((prev) => ({
      ...prev,
      registrationFields: prev.registrationFields.filter((_, i) => i !== index),
    }));
  };

  const updateRegistrationField = (index, key, value) => {
    setFormData((prev) => {
      const updated = [...prev.registrationFields];
      updated[index][key] = value;
      return { ...prev, registrationFields: updated };
    });
  };

  // ============================================================================
  // MEMBER FIELDS FORM BUILDER
  // ============================================================================

  const addMemberField = () => {
    setFormData((prev) => ({
      ...prev,
      memberFields: [
        ...prev.memberFields,
        {
          fieldLabel: '',
          fieldType: 'text',
          fieldName: '',
          required: false,
          options: [],
        },
      ],
    }));
  };

  const removeMemberField = (index) => {
    setFormData((prev) => ({
      ...prev,
      memberFields: prev.memberFields.filter((_, i) => i !== index),
    }));
  };

  const updateMemberField = (index, key, value) => {
    setFormData((prev) => {
      const updated = [...prev.memberFields];
      updated[index][key] = value;
      return { ...prev, memberFields: updated };
    });
  };

  // ============================================================================
  // VOLUNTEER FIELDS FORM BUILDER
  // ============================================================================

  const addVolunteerField = () => {
    setFormData((prev) => ({
      ...prev,
      volunteerFields: [
        ...prev.volunteerFields,
        {
          fieldLabel: '',
          fieldType: 'text',
          fieldName: '',
          required: false,
          options: [],
        },
      ],
    }));
  };

  const removeVolunteerField = (index) => {
    setFormData((prev) => ({
      ...prev,
      volunteerFields: prev.volunteerFields.filter((_, i) => i !== index),
    }));
  };

  const updateVolunteerField = (index, key, value) => {
    setFormData((prev) => {
      const updated = [...prev.volunteerFields];
      updated[index][key] = value;
      return { ...prev, volunteerFields: updated };
    });
  };

  // ============================================================================
  // GENERAL FORM HANDLERS
  // ============================================================================

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'participationType') {
      if (value === 'solo') {
        setFormData((prev) => ({
          ...prev,
          minTeamSize: 1,
          maxTeamSize: 1,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          minTeamSize: 2,
          maxTeamSize: 5,
        }));
      }
    }
  };

  const handlePosterChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFiles((prev) => ({ ...prev, poster: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPosterPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRulesetChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFiles((prev) => ({ ...prev, ruleset: file }));
      setRulesetPreview(file.name);
    }
  };

  const handleRemovePoster = () => {
    setFiles((prev) => ({ ...prev, poster: null }));
    setPosterPreview(null);
    setExistingPoster(null);
  };

  const handleRemoveRuleset = () => {
    setFiles((prev) => ({ ...prev, ruleset: null }));
    setRulesetPreview(null);
    setExistingRuleset(null);
  };

  const handleUserSelect = (user) => {
    const userId = user.id || user._id;
    if (userSearchMode === 'coordinator') {
      setFormData((prev) => ({
        ...prev,
        coordinators: [
          ...prev.coordinators,
          { id: userId, name: user.fullName || user.name, email: user.email },
        ],
      }));
    } else if (userSearchMode === 'volunteer') {
      setFormData((prev) => ({
        ...prev,
        volunteers: [
          ...prev.volunteers,
          { id: userId, name: user.fullName || user.name, email: user.email },
        ],
      }));
    }
    setShowUserSearch(false);
    setUserSearchMode(null);
  };

  const removeCoordinator = (id) => {
    setFormData((prev) => ({
      ...prev,
      coordinators: prev.coordinators.filter(
        (c) => (c.id || c._id) !== id
      ),
    }));
  };

  const removeVolunteer = (id) => {
    setFormData((prev) => ({
      ...prev,
      volunteers: prev.volunteers.filter(
        (v) => (v.id || v._id) !== id
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isReadOnly) {
      alert('You do not have permission to edit this event');
      return;
    }

    if (!formData.name.trim()) {
      setError('Event name is required');
      return;
    }

    if (!formData.categoryId) {
      setError('Category is required');
      return;
    }

    setError(null);
    setSaving(true);

    try {
      const data = new FormData();

      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('categoryId', formData.categoryId);
      // Only append requiredPassType if it has a value
      if (formData.requiredPassType && formData.requiredPassType.trim()) {
        data.append('requiredPassType', formData.requiredPassType);
      }
      data.append('date', formData.date);
      data.append('time', formData.time || '10:00');
      data.append('venue', formData.venue);
      data.append('participationType', formData.participationType);
      data.append('minTeamSize', formData.minTeamSize);
      data.append('maxTeamSize', formData.maxTeamSize);
      data.append('maxRegistrations', formData.maxRegistrations);

      if (formData.rulesetUrl) {
        data.append('rulesetUrl', formData.rulesetUrl);
      }

      data.append(
        'coordinatorIds',
        JSON.stringify(
          formData.coordinators.map((c) => c.id || c._id)
        )
      );
      data.append(
        'volunteerIds',
        JSON.stringify(
          formData.volunteers.map((v) => v.id || v._id)
        )
      );

      data.append('registrationFields', JSON.stringify(formData.registrationFields));
      data.append('memberFields', JSON.stringify(formData.memberFields));
      data.append('volunteerFields', JSON.stringify(formData.volunteerFields));

      if (files.poster) {
        data.append('poster', files.poster);
      }

      if (files.ruleset) {
        data.append('rulesetFile', files.ruleset);
      }

      await updateEventAction(eventId, data);
      alert('Event updated successfully!');
      router.push('/dashboard/events');
    } catch (err) {
      setError(err?.message || 'Failed to update event');
      console.error('Event update error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin && !isCategoryLead) {
      alert('Only Admins or Category Leads can delete events.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteEventAction(eventId);
      alert('Event deleted successfully!');
      router.push('/dashboard/events');
    } catch (err) {
      alert(err?.message || 'Failed to delete event');
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-400">
        <p>Loading event...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="wp-heading mb-2">
            {isReadOnly ? 'View Event' : 'Edit Event'}
          </h1>
          <p className="text-var--text-secondary">
            Manage event details and configurations
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 bg-var--bg-tertiary border border-var--border-color text-white rounded-lg hover:bg-var--bg-secondary transition-colors"
        >
          Back
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
          {error}
        </div>
      )}

      {/* Read-only Notice */}
      {isReadOnly && (
        <div className="p-4 bg-blue-500/20 border border-blue-500 rounded-lg text-blue-300">
          You are viewing this event as a Volunteer. You cannot make changes.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ===== BASIC INFO ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-bold text-white mb-4">Basic Information</h2>

          <Input
            label="Event Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            disabled={isReadOnly}
            required
          />

          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              disabled={isReadOnly}
              className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-var--wp-primary transition-colors resize-none disabled:opacity-50"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Category
              </label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                disabled={isReadOnly}
                className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white focus:outline-none focus:border-var--wp-primary transition-colors disabled:opacity-50"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Required Pass Type
              </label>
              <select
                name="requiredPassType"
                value={formData.requiredPassType}
                onChange={handleChange}
                disabled={isReadOnly}
                className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white focus:outline-none focus:border-var--wp-primary transition-colors disabled:opacity-50"
              >
                <option value="">No Pass Required</option>
                {passes.map((pass) => (
                  <option key={pass._id} value={pass.type}>
                    {pass.type.charAt(0).toUpperCase() + pass.type.slice(1)} - ${pass.price}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Venue"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              disabled={isReadOnly}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              disabled={isReadOnly}
            />

            <Input
              label="Time"
              name="time"
              type="time"
              value={formData.time}
              onChange={handleChange}
              disabled={isReadOnly}
            />
          </div>

          <Input
            label="Ruleset URL"
            name="rulesetUrl"
            type="url"
            value={formData.rulesetUrl}
            onChange={handleChange}
            disabled={isReadOnly}
          />
        </div>

        {/* ===== PARTICIPATION TYPE ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-bold text-white mb-4">Participation Type</h2>

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="participationType"
                value="solo"
                checked={formData.participationType === 'solo'}
                onChange={handleChange}
                disabled={isReadOnly}
                className="w-4 h-4 accent-var--wp-primary disabled:opacity-50"
              />
              <span className="text-white">Solo Event</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="participationType"
                value="group"
                checked={formData.participationType === 'group'}
                onChange={handleChange}
                disabled={isReadOnly}
                className="w-4 h-4 accent-var--wp-primary disabled:opacity-50"
              />
              <span className="text-white">Group Event (Team Based)</span>
            </label>
          </div>

          {formData.participationType === 'group' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <Input
                label="Min Team Size"
                name="minTeamSize"
                type="number"
                value={formData.minTeamSize}
                onChange={handleChange}
                disabled={isReadOnly}
                min={2}
              />

              <Input
                label="Max Team Size"
                name="maxTeamSize"
                type="number"
                value={formData.maxTeamSize}
                onChange={handleChange}
                disabled={isReadOnly}
                min={formData.minTeamSize}
              />
            </div>
          )}

          <Input
            label="Max Registrations (0 = Unlimited)"
            name="maxRegistrations"
            type="number"
            value={formData.maxRegistrations}
            onChange={handleChange}
            disabled={isReadOnly}
            min={0}
          />
        </div>

        {/* ===== MEDIA ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6 space-y-6">
          <h2 className="text-xl font-bold text-white mb-4">Media & Documents</h2>

          {/* Event Poster */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Event Poster
            </label>
            {posterPreview ? (
              <div className="space-y-3">
                <div className="relative rounded-lg overflow-hidden border border-var--border-color bg-var--bg-tertiary aspect-video max-w-xs">
                  <img
                    src={posterPreview}
                    alt="Poster preview"
                    className="w-full h-full object-cover"
                  />
                  {!isReadOnly && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        type="button"
                        onClick={handleRemovePoster}
                        className="bg-var--wp-danger text-white px-4 py-2 rounded-lg text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              !isReadOnly && (
                <label htmlFor="poster-upload" className="block">
                  <div className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-var--border-color rounded-lg bg-var--bg-tertiary hover:bg-var--bg-secondary cursor-pointer transition-colors">
                    <svg className="w-12 h-12 text-var--text-secondary mb-3">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        fill="none"
                        stroke="currentColor"
                      />
                    </svg>
                    <p className="text-sm font-medium text-white mb-1">Upload poster image</p>
                  </div>
                  <input
                    id="poster-upload"
                    type="file"
                    accept="image/*"
                    onChange={handlePosterChange}
                    className="hidden"
                  />
                </label>
              )
            )}
          </div>

          {/* Event Ruleset */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Event Ruleset
            </label>
            {rulesetPreview ? (
              <div className="space-y-3">
                <div className="p-4 bg-var--bg-tertiary border border-var--border-color rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <svg className="w-6 h-6 text-var--wp-primary flex-shrink-0">
                      <path
                        fill="currentColor"
                        d="M8 16a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H8z"
                      />
                      <path
                        fill="white"
                        d="M7 9h2v6H7V9zm3 0h2v6h-2V9zm3 0h2v6h-2V9z"
                      />
                    </svg>
                    <div>
                      <p className="text-white font-semibold">{rulesetPreview}</p>
                      <p className="text-xs text-var--text-secondary">PDF Document</p>
                    </div>
                  </div>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={handleRemoveRuleset}
                      className="bg-var--wp-danger text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ) : (
              !isReadOnly && (
                <label htmlFor="ruleset-upload" className="block">
                  <div className="flex flex-col items-center justify-center w-full p-8 border-2 border-dashed border-var--border-color rounded-lg bg-var--bg-tertiary hover:bg-var--bg-secondary cursor-pointer transition-colors">
                    <svg className="w-12 h-12 text-var--text-secondary mb-3">
                      <path
                        fill="currentColor"
                        d="M7 2a2 2 0 012-2h6a2 2 0 012 2v1h3a2 2 0 012 2v3h1a2 2 0 110 4h-1v3a2 2 0 01-2 2h-3v1a2 2 0 01-2 2H9a2 2 0 01-2-2v-1H4a2 2 0 01-2-2v-3H1a2 2 0 110-4h1V7a2 2 0 012-2h3V2zm4 2v10h4V4h-4z"
                      />
                    </svg>
                    <p className="text-sm font-medium text-white mb-1">Upload ruleset document</p>
                    <p className="text-xs text-var--text-secondary">PDF, DOC, DOCX</p>
                  </div>
                  <input
                    id="ruleset-upload"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleRulesetChange}
                    className="hidden"
                  />
                </label>
              )
            )}
          </div>
        </div>

        {/* ===== COORDINATORS & VOLUNTEERS ===== */}
        {!isReadOnly && (
          <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6 space-y-6">
            <h2 className="text-xl font-bold text-white mb-4">Staff Assignment</h2>

            {/* Coordinators */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-semibold text-white">
                  Event Coordinators
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setUserSearchMode('coordinator');
                    setShowUserSearch(true);
                  }}
                  className="text-var--wp-primary text-sm font-semibold flex items-center gap-1"
                >
                  <FaPlus size={12} /> Add
                </button>
              </div>

              <div className="space-y-2">
                {formData.coordinators.length > 0 ? (
                  formData.coordinators.map((coord) => (
                    <div
                      key={coord.id || coord._id}
                      className="p-3 bg-var--bg-tertiary border border-var--border-color rounded-lg flex justify-between items-center"
                    >
                      <div>
                        <p className="text-white font-semibold">{coord.name}</p>
                        <p className="text-xs text-var--text-secondary">{coord.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCoordinator(coord.id || coord._id)}
                        className="text-var--wp-danger hover:text-red-600"
                      >
                        <FaTimes size={18} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-var--text-secondary">No coordinators assigned</p>
                )}
              </div>
            </div>

            {/* Volunteers */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-semibold text-white">
                  Event Volunteers
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setUserSearchMode('volunteer');
                    setShowUserSearch(true);
                  }}
                  className="text-var--wp-primary text-sm font-semibold flex items-center gap-1"
                >
                  <FaPlus size={12} /> Add
                </button>
              </div>

              <div className="space-y-2">
                {formData.volunteers.length > 0 ? (
                  formData.volunteers.map((vol) => (
                    <div
                      key={vol.id || vol._id}
                      className="p-3 bg-var--bg-tertiary border border-var--border-color rounded-lg flex justify-between items-center"
                    >
                      <div>
                        <p className="text-white font-semibold">{vol.name}</p>
                        <p className="text-xs text-var--text-secondary">{vol.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVolunteer(vol.id || vol._id)}
                        className="text-var--wp-danger hover:text-red-600"
                      >
                        <FaTimes size={18} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-var--text-secondary">No volunteers assigned</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===== REGISTRATION FIELDS ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <div className="flex justify-between items-center gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Registration Form</h2>
              <p className="text-sm text-var--text-secondary mt-1">Custom participant fields</p>
            </div>
            {!isReadOnly && (
              <button
                type="button"
                onClick={addRegistrationField}
                className="flex items-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg text-sm font-semibold hover:bg-var--wp-primary/90"
              >
                <FaPlus size={14} /> Add Field
              </button>
            )}
          </div>

          <div className="space-y-4">
            {formData.registrationFields.map((field, index) => (
              <div
                key={index}
                className="bg-var--bg-secondary border border-var--border-color rounded-lg p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-var--wp-primary rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {index + 1}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Label
                        </label>
                        <input
                          type="text"
                          placeholder="Question label"
                          value={field.fieldLabel}
                          onChange={(e) =>
                            updateRegistrationField(index, 'fieldLabel', e.target.value)
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Type
                        </label>
                        <select
                          value={field.fieldType}
                          onChange={(e) =>
                            updateRegistrationField(index, 'fieldType', e.target.value)
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        >
                          <option value="text">Text</option>
                          <option value="email">Email</option>
                          <option value="number">Number</option>
                          <option value="url">URL</option>
                          <option value="tel">Phone</option>
                          <option value="select">Select</option>
                          <option value="textarea">Textarea</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="file">File</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                        Field Name
                      </label>
                      <input
                        type="text"
                        placeholder="field_name"
                        value={field.fieldName}
                        onChange={(e) =>
                          updateRegistrationField(
                            index,
                            'fieldName',
                            e.target.value.replace(/\s/g, '_').toLowerCase()
                          )
                        }
                        disabled={isReadOnly}
                        className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                      />
                    </div>

                    {field.fieldType === 'select' && (
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Options
                        </label>
                        <input
                          type="text"
                          placeholder="Option 1, Option 2, Option 3"
                          value={field.options.join(', ')}
                          onChange={(e) =>
                            updateRegistrationField(
                              index,
                              'options',
                              e.target.value.split(',').map((o) => o.trim())
                            )
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`req-reg-${index}`}
                        checked={field.required}
                        onChange={(e) =>
                          updateRegistrationField(index, 'required', e.target.checked)
                        }
                        disabled={isReadOnly}
                        className="w-4 h-4 rounded accent-var--wp-primary"
                      />
                      <label
                        htmlFor={`req-reg-${index}`}
                        className="text-sm text-white cursor-pointer"
                      >
                        Required
                      </label>
                    </div>
                  </div>

                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => removeRegistrationField(index)}
                      className="text-var--wp-danger hover:text-red-600"
                    >
                      <FaTimes size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===== MEMBER FIELDS ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <div className="flex justify-between items-center gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Member Fields</h2>
              <p className="text-sm text-var--text-secondary mt-1">Fields for team members</p>
            </div>
            {!isReadOnly && (
              <button
                type="button"
                onClick={addMemberField}
                className="flex items-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg text-sm font-semibold hover:bg-var--wp-primary/90"
              >
                <FaPlus size={14} /> Add Field
              </button>
            )}
          </div>

          <div className="space-y-4">
            {formData.memberFields.map((field, index) => (
              <div
                key={index}
                className="bg-var--bg-secondary border border-var--border-color rounded-lg p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-var--wp-primary rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {index + 1}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Label
                        </label>
                        <input
                          type="text"
                          placeholder="Question label"
                          value={field.fieldLabel}
                          onChange={(e) =>
                            updateMemberField(index, 'fieldLabel', e.target.value)
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Type
                        </label>
                        <select
                          value={field.fieldType}
                          onChange={(e) =>
                            updateMemberField(index, 'fieldType', e.target.value)
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        >
                          <option value="text">Text</option>
                          <option value="email">Email</option>
                          <option value="number">Number</option>
                          <option value="url">URL</option>
                          <option value="tel">Phone</option>
                          <option value="select">Select</option>
                          <option value="textarea">Textarea</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="file">File</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                        Field Name
                      </label>
                      <input
                        type="text"
                        placeholder="field_name"
                        value={field.fieldName}
                        onChange={(e) =>
                          updateMemberField(
                            index,
                            'fieldName',
                            e.target.value.replace(/\s/g, '_').toLowerCase()
                          )
                        }
                        disabled={isReadOnly}
                        className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                      />
                    </div>

                    {field.fieldType === 'select' && (
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Options
                        </label>
                        <input
                          type="text"
                          placeholder="Option 1, Option 2, Option 3"
                          value={field.options.join(', ')}
                          onChange={(e) =>
                            updateMemberField(
                              index,
                              'options',
                              e.target.value.split(',').map((o) => o.trim())
                            )
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`req-mem-${index}`}
                        checked={field.required}
                        onChange={(e) =>
                          updateMemberField(index, 'required', e.target.checked)
                        }
                        disabled={isReadOnly}
                        className="w-4 h-4 rounded accent-var--wp-primary"
                      />
                      <label
                        htmlFor={`req-mem-${index}`}
                        className="text-sm text-white cursor-pointer"
                      >
                        Required
                      </label>
                    </div>
                  </div>

                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => removeMemberField(index)}
                      className="text-var--wp-danger hover:text-red-600"
                    >
                      <FaTimes size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===== VOLUNTEER FIELDS ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <div className="flex justify-between items-center gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Volunteer Fields</h2>
              <p className="text-sm text-var--text-secondary mt-1">Fields for volunteers</p>
            </div>
            {!isReadOnly && (
              <button
                type="button"
                onClick={addVolunteerField}
                className="flex items-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg text-sm font-semibold hover:bg-var--wp-primary/90"
              >
                <FaPlus size={14} /> Add Field
              </button>
            )}
          </div>

          <div className="space-y-4">
            {formData.volunteerFields.map((field, index) => (
              <div
                key={index}
                className="bg-var--bg-secondary border border-var--border-color rounded-lg p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-var--wp-primary rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {index + 1}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Label
                        </label>
                        <input
                          type="text"
                          placeholder="Question label"
                          value={field.fieldLabel}
                          onChange={(e) =>
                            updateVolunteerField(index, 'fieldLabel', e.target.value)
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Type
                        </label>
                        <select
                          value={field.fieldType}
                          onChange={(e) =>
                            updateVolunteerField(index, 'fieldType', e.target.value)
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        >
                          <option value="text">Text</option>
                          <option value="email">Email</option>
                          <option value="number">Number</option>
                          <option value="url">URL</option>
                          <option value="tel">Phone</option>
                          <option value="select">Select</option>
                          <option value="textarea">Textarea</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="file">File</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                        Field Name
                      </label>
                      <input
                        type="text"
                        placeholder="field_name"
                        value={field.fieldName}
                        onChange={(e) =>
                          updateVolunteerField(
                            index,
                            'fieldName',
                            e.target.value.replace(/\s/g, '_').toLowerCase()
                          )
                        }
                        disabled={isReadOnly}
                        className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                      />
                    </div>

                    {field.fieldType === 'select' && (
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Options
                        </label>
                        <input
                          type="text"
                          placeholder="Option 1, Option 2, Option 3"
                          value={field.options.join(', ')}
                          onChange={(e) =>
                            updateVolunteerField(
                              index,
                              'options',
                              e.target.value.split(',').map((o) => o.trim())
                            )
                          }
                          disabled={isReadOnly}
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary disabled:opacity-50"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`req-vol-${index}`}
                        checked={field.required}
                        onChange={(e) =>
                          updateVolunteerField(index, 'required', e.target.checked)
                        }
                        disabled={isReadOnly}
                        className="w-4 h-4 rounded accent-var--wp-primary"
                      />
                      <label
                        htmlFor={`req-vol-${index}`}
                        className="text-sm text-white cursor-pointer"
                      >
                        Required
                      </label>
                    </div>
                  </div>

                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => removeVolunteerField(index)}
                      className="text-var--wp-danger hover:text-red-600"
                    >
                      <FaTimes size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 px-4 py-3 bg-var--bg-tertiary border border-var--border-color text-white rounded-lg font-semibold hover:bg-var--bg-secondary transition-colors"
          >
            Cancel
          </button>
          {!isReadOnly && (
            <>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-3 bg-var--wp-primary text-white rounded-lg font-bold hover:bg-var--wp-primary/90 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              {(isAdmin || isCategoryLead) && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-3 bg-var--wp-danger text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              )}
            </>
          )}
        </div>
      </form>

      {/* User Search Modal */}
      <UserSearchModal
        isOpen={showUserSearch}
        onClose={() => {
          setShowUserSearch(false);
          setUserSearchMode(null);
        }}
        onSelect={handleUserSelect}
        title={
          userSearchMode === 'coordinator'
            ? 'Select Event Coordinator'
            : 'Select Volunteer'
        }
      />
    </div>
  );
}