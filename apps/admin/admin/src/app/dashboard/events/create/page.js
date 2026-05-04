'use client';

import { useEffect, useState } from 'react';
import { getCategories, createEventAction } from '@/actions/dashboard.actions';
import { getAllPasses } from '@/lib/api';
import Input from '@/components/Input';
import Button from '@/components/Button';
import UserSearchModal from '@/components/UserSearchModal';
import { useRouter } from 'next/navigation';
import { FaTimes, FaPlus } from 'react-icons/fa';

export default function CreateEventPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [userSearchMode, setUserSearchMode] = useState(null); // 'coordinator' or 'volunteer'

  // File uploads
  const [files, setFiles] = useState({ poster: null, ruleset: null });
  const [posterPreview, setPosterPreview] = useState(null);
  const [rulesetPreview, setRulesetPreview] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryId: '',
    requiredPassType: '',
    date: '',
    time: '',
    venue: '',
    participationType: 'solo', // 'solo' or 'group'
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

  useEffect(() => {
    fetchCategories();
    fetchPasses();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response?.data || response || []);
    } catch (err) {
      setError('Failed to fetch categories');
      console.error(err);
    }
  };

  const fetchPasses = async () => {
    try {
      const response = await getAllPasses();
      setPasses(response?.data || response || []);
    } catch (err) {
      console.error('Failed to fetch passes', err);
      // Don't show error for passes since it's optional
    }
  };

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

    // Reset team sizes if participationType changes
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
  };

  const handleRemoveRuleset = () => {
    setFiles((prev) => ({ ...prev, ruleset: null }));
    setRulesetPreview(null);
  };

  const handleUserSelect = (user) => {
    if (userSearchMode === 'coordinator') {
      setFormData((prev) => ({
        ...prev,
        coordinators: [
          ...prev.coordinators,
          { id: user.id, name: user.fullName || user.name, email: user.email },
        ],
      }));
    } else if (userSearchMode === 'volunteer') {
      setFormData((prev) => ({
        ...prev,
        volunteers: [
          ...prev.volunteers,
          { id: user.id, name: user.fullName || user.name, email: user.email },
        ],
      }));
    }
    setShowUserSearch(false);
    setUserSearchMode(null);
  };

  const removeCoordinator = (id) => {
    setFormData((prev) => ({
      ...prev,
      coordinators: prev.coordinators.filter((c) => c.id !== id),
    }));
  };

  const removeVolunteer = (id) => {
    setFormData((prev) => ({
      ...prev,
      volunteers: prev.volunteers.filter((v) => v.id !== id),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError('Event name is required');
      return;
    }

    if (!formData.categoryId) {
      setError('Category is required');
      return;
    }

    if (!formData.date) {
      setError('Date is required');
      return;
    }

    if (!formData.venue) {
      setError('Venue is required');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const data = new FormData();

      // Basic fields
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

      // CRITICAL: Send as JSON strings
      data.append(
        'coordinatorIds',
        JSON.stringify(formData.coordinators.map((c) => c.id))
      );
      data.append(
        'volunteerIds',
        JSON.stringify(formData.volunteers.map((v) => v.id))
      );

      // CRITICAL: Three separate field arrays
      data.append('registrationFields', JSON.stringify(formData.registrationFields));
      data.append('memberFields', JSON.stringify(formData.memberFields));
      data.append('volunteerFields', JSON.stringify(formData.volunteerFields));

      // File uploads
      if (files.poster) {
        data.append('poster', files.poster);
      }

      if (files.ruleset) {
        data.append('rulesetFile', files.ruleset);
      }

      await createEventAction(data);
      alert('Event created successfully!');
      router.push('/dashboard/events');
    } catch (err) {
      setError(err?.message || 'Failed to create event');
      console.error('Event creation error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="wp-heading mb-2">Create Event</h1>
        <p className="text-var--text-secondary">
          Set up a new event with custom registration and volunteer forms
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
          {error}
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
            placeholder="e.g., Web Development Championship"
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
              placeholder="Detailed description of the event..."
              className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-var--wp-primary transition-colors resize-none"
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
                className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white focus:outline-none focus:border-var--wp-primary transition-colors"
                required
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
                className="w-full bg-var--bg-tertiary border border-var--border-color rounded-lg px-4 py-3 text-white focus:outline-none focus:border-var--wp-primary transition-colors"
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
              placeholder="e.g., Main Auditorium"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
            />

            <Input
              label="Time"
              name="time"
              type="time"
              value={formData.time}
              onChange={handleChange}
            />
          </div>

          <Input
            label="Ruleset URL"
            name="rulesetUrl"
            type="url"
            value={formData.rulesetUrl}
            onChange={handleChange}
            placeholder="https://example.com/rules"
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
                className="w-4 h-4 accent-var--wp-primary"
              />
              <span className="text-white">Solo Event (Individual Participants)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="participationType"
                value="group"
                checked={formData.participationType === 'group'}
                onChange={handleChange}
                className="w-4 h-4 accent-var--wp-primary"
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
                min={2}
              />

              <Input
                label="Max Team Size"
                name="maxTeamSize"
                type="number"
                value={formData.maxTeamSize}
                onChange={handleChange}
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
            min={0}
          />
        </div>

        {/* ===== MEDIA & DOCUMENTS ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6 space-y-6">
          <h2 className="text-xl font-bold text-white mb-4">Media & Documents</h2>

          {/* Poster Upload */}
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
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      type="button"
                      onClick={handleRemovePoster}
                      className="bg-var--wp-danger text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      Remove Image
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label htmlFor="poster-upload" className="block">
                <div className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-var--border-color rounded-lg bg-var--bg-tertiary hover:bg-var--bg-secondary cursor-pointer transition-colors group">
                  <svg className="w-12 h-12 text-var--text-secondary group-hover:text-var--wp-primary transition-colors mb-3">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      fill="none"
                      stroke="currentColor"
                    />
                  </svg>
                  <p className="text-sm font-medium text-white mb-1">
                    Click to upload event poster
                  </p>
                  <p className="text-xs text-var--text-secondary">PNG, JPG, GIF up to 10MB</p>
                </div>
                <input
                  id="poster-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePosterChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Ruleset File Upload */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Ruleset File (PDF)
            </label>
            {rulesetPreview ? (
              <div className="p-4 bg-var--bg-tertiary rounded-lg border border-var--border-color">
                <div className="flex justify-between items-center">
                  <p className="text-white font-semibold">{rulesetPreview}</p>
                  <button
                    type="button"
                    onClick={handleRemoveRuleset}
                    className="text-var--wp-danger hover:text-red-600"
                  >
                    <FaTimes size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <label htmlFor="ruleset-upload" className="block">
                <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-var--border-color rounded-lg bg-var--bg-tertiary hover:bg-var--bg-secondary cursor-pointer transition-colors">
                  <svg className="w-12 h-12 text-var--text-secondary mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm font-medium text-white mb-1">
                    Click to upload ruleset file
                  </p>
                  <p className="text-xs text-var--text-secondary">PDF files only</p>
                </div>
                <input
                  id="ruleset-upload"
                  type="file"
                  accept=".pdf"
                  onChange={handleRulesetChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* ===== COORDINATORS & VOLUNTEERS ===== */}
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
                className="text-var--wp-primary hover:text-var--wp-primary/80 text-sm font-semibold flex items-center gap-1"
              >
                <FaPlus size={12} /> Add Coordinator
              </button>
            </div>

            <div className="space-y-2">
              {formData.coordinators.length > 0 ? (
                formData.coordinators.map((coord) => (
                  <div
                    key={coord.id}
                    className="p-3 bg-var--bg-tertiary border border-var--border-color rounded-lg flex justify-between items-center"
                  >
                    <div>
                      <p className="text-white font-semibold">{coord.name}</p>
                      <p className="text-xs text-var--text-secondary">{coord.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCoordinator(coord.id)}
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
                className="text-var--wp-primary hover:text-var--wp-primary/80 text-sm font-semibold flex items-center gap-1"
              >
                <FaPlus size={12} /> Add Volunteer
              </button>
            </div>

            <div className="space-y-2">
              {formData.volunteers.length > 0 ? (
                formData.volunteers.map((vol) => (
                  <div
                    key={vol.id}
                    className="p-3 bg-var--bg-tertiary border border-var--border-color rounded-lg flex justify-between items-center"
                  >
                    <div>
                      <p className="text-white font-semibold">{vol.name}</p>
                      <p className="text-xs text-var--text-secondary">{vol.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeVolunteer(vol.id)}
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

        {/* ===== REGISTRATION FIELDS FORM BUILDER ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Registration Form Builder</h2>
              <p className="text-sm text-var--text-secondary mt-1">
                Create custom fields for participant registration
              </p>
            </div>
            <button
              type="button"
              onClick={addRegistrationField}
              className="flex items-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg font-semibold hover:bg-var--wp-primary/90 transition-colors text-sm"
            >
              <FaPlus size={14} /> Add Field
            </button>
          </div>

          <div className="space-y-4">
            {formData.registrationFields.map((field, index) => (
              <div
                key={index}
                className="group bg-var--bg-secondary border border-var--border-color rounded-lg p-4 hover:border-var--wp-primary transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-var--wp-primary rounded-full flex items-center justify-center text-white text-sm font-semibold mt-1">
                    {index + 1}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Field Label */}
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Question Label
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., GitHub Profile URL"
                          value={field.fieldLabel}
                          onChange={(e) =>
                            updateRegistrationField(index, 'fieldLabel', e.target.value)
                          }
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                        />
                      </div>

                      {/* Field Type */}
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Answer Type
                        </label>
                        <select
                          value={field.fieldType}
                          onChange={(e) =>
                            updateRegistrationField(index, 'fieldType', e.target.value)
                          }
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                        >
                          <option value="text">Short Text</option>
                          <option value="number">Number</option>
                          <option value="email">Email</option>
                          <option value="url">URL Link</option>
                          <option value="tel">Phone Number</option>
                          <option value="select">Dropdown Select</option>
                          <option value="textarea">Long Text</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="file">File Upload</option>
                        </select>
                      </div>
                    </div>

                    {/* Field Name */}
                    <div>
                      <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                        Field Name (backend reference)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., github_url (no spaces)"
                        value={field.fieldName}
                        onChange={(e) =>
                          updateRegistrationField(
                            index,
                            'fieldName',
                            e.target.value.replace(/\s/g, '_').toLowerCase()
                          )
                        }
                        className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                      />
                    </div>

                    {/* Options for Select */}
                    {field.fieldType === 'select' && (
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Options (comma-separated)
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
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                        />
                      </div>
                    )}

                    {/* Required Checkbox */}
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`req-reg-${index}`}
                        checked={field.required}
                        onChange={(e) =>
                          updateRegistrationField(index, 'required', e.target.checked)
                        }
                        className="w-4 h-4 rounded border-var--border-color text-var--wp-primary focus:ring-var--wp-primary"
                      />
                      <label
                        htmlFor={`req-reg-${index}`}
                        className="text-sm text-white cursor-pointer select-none"
                      >
                        Mark as required
                      </label>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => removeRegistrationField(index)}
                    className="flex-shrink-0 w-8 h-8 text-var--text-secondary hover:text-var--wp-danger hover:bg-var--wp-danger/10 rounded transition-colors flex items-center justify-center"
                    title="Remove field"
                  >
                    <FaTimes size={16} />
                  </button>
                </div>
              </div>
            ))}

            {formData.registrationFields.length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-var--border-color rounded-lg">
                <svg
                  className="w-12 h-12 mx-auto text-var--text-secondary mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="text-sm text-var--text-secondary mb-2">No custom fields added yet</p>
                <p className="text-xs text-var--text-muted">Click "Add Field" to create registration questions</p>
              </div>
            )}
          </div>
        </div>

        {/* ===== MEMBER FIELDS FORM BUILDER ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Member Fields Form Builder</h2>
              <p className="text-sm text-var--text-secondary mt-1">
                Fields team members fill when accepting the invite
              </p>
            </div>
            <button
              type="button"
              onClick={addMemberField}
              className="flex items-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg font-semibold hover:bg-var--wp-primary/90 transition-colors text-sm"
            >
              <FaPlus size={14} /> Add Field
            </button>
          </div>

          <div className="space-y-4">
            {formData.memberFields.map((field, index) => (
              <div
                key={index}
                className="group bg-var--bg-secondary border border-var--border-color rounded-lg p-4 hover:border-var--wp-primary transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-var--wp-primary rounded-full flex items-center justify-center text-white text-sm font-semibold mt-1">
                    {index + 1}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Question Label
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Your Role in Team"
                          value={field.fieldLabel}
                          onChange={(e) =>
                            updateMemberField(index, 'fieldLabel', e.target.value)
                          }
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Answer Type
                        </label>
                        <select
                          value={field.fieldType}
                          onChange={(e) =>
                            updateMemberField(index, 'fieldType', e.target.value)
                          }
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                        >
                          <option value="text">Short Text</option>
                          <option value="number">Number</option>
                          <option value="email">Email</option>
                          <option value="url">URL Link</option>
                          <option value="tel">Phone Number</option>
                          <option value="select">Dropdown Select</option>
                          <option value="textarea">Long Text</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="file">File Upload</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                        Field Name (backend reference)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., member_role (no spaces)"
                        value={field.fieldName}
                        onChange={(e) =>
                          updateMemberField(
                            index,
                            'fieldName',
                            e.target.value.replace(/\s/g, '_').toLowerCase()
                          )
                        }
                        className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                      />
                    </div>

                    {field.fieldType === 'select' && (
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Options (comma-separated)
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
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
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
                        className="w-4 h-4 rounded border-var--border-color text-var--wp-primary focus:ring-var--wp-primary"
                      />
                      <label
                        htmlFor={`req-mem-${index}`}
                        className="text-sm text-white cursor-pointer select-none"
                      >
                        Mark as required
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeMemberField(index)}
                    className="flex-shrink-0 w-8 h-8 text-var--text-secondary hover:text-var--wp-danger hover:bg-var--wp-danger/10 rounded transition-colors flex items-center justify-center"
                    title="Remove field"
                  >
                    <FaTimes size={16} />
                  </button>
                </div>
              </div>
            ))}

            {formData.memberFields.length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-var--border-color rounded-lg">
                <svg
                  className="w-12 h-12 mx-auto text-var--text-secondary mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="text-sm text-var--text-secondary mb-2">No member fields added yet</p>
                <p className="text-xs text-var--text-muted">Click "Add Field" to create member submission questions</p>
              </div>
            )}
          </div>
        </div>

        {/* ===== VOLUNTEER FIELDS FORM BUILDER ===== */}
        <div className="bg-var--bg-card border border-var--border-color rounded-lg p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Volunteer Fields Form Builder</h2>
              <p className="text-sm text-var--text-secondary mt-1">
                Fields volunteers submit when accepting volunteer role
              </p>
            </div>
            <button
              type="button"
              onClick={addVolunteerField}
              className="flex items-center gap-2 px-4 py-2 bg-var--wp-primary text-white rounded-lg font-semibold hover:bg-var--wp-primary/90 transition-colors text-sm"
            >
              <FaPlus size={14} /> Add Field
            </button>
          </div>

          <div className="space-y-4">
            {formData.volunteerFields.map((field, index) => (
              <div
                key={index}
                className="group bg-var--bg-secondary border border-var--border-color rounded-lg p-4 hover:border-var--wp-primary transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-var--wp-primary rounded-full flex items-center justify-center text-white text-sm font-semibold mt-1">
                    {index + 1}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Question Label
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Your Volunteer Expertise"
                          value={field.fieldLabel}
                          onChange={(e) =>
                            updateVolunteerField(index, 'fieldLabel', e.target.value)
                          }
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Answer Type
                        </label>
                        <select
                          value={field.fieldType}
                          onChange={(e) =>
                            updateVolunteerField(index, 'fieldType', e.target.value)
                          }
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                        >
                          <option value="text">Short Text</option>
                          <option value="number">Number</option>
                          <option value="email">Email</option>
                          <option value="url">URL Link</option>
                          <option value="tel">Phone Number</option>
                          <option value="select">Dropdown Select</option>
                          <option value="textarea">Long Text</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="file">File Upload</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                        Field Name (backend reference)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., volunteer_expertise (no spaces)"
                        value={field.fieldName}
                        onChange={(e) =>
                          updateVolunteerField(
                            index,
                            'fieldName',
                            e.target.value.replace(/\s/g, '_').toLowerCase()
                          )
                        }
                        className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
                      />
                    </div>

                    {field.fieldType === 'select' && (
                      <div>
                        <label className="block text-xs font-semibold text-var--text-secondary mb-1 uppercase">
                          Options (comma-separated)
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
                          className="w-full bg-var--bg-tertiary border border-var--border-color rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-var--wp-primary focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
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
                        className="w-4 h-4 rounded border-var--border-color text-var--wp-primary focus:ring-var--wp-primary"
                      />
                      <label
                        htmlFor={`req-vol-${index}`}
                        className="text-sm text-white cursor-pointer select-none"
                      >
                        Mark as required
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeVolunteerField(index)}
                    className="flex-shrink-0 w-8 h-8 text-var--text-secondary hover:text-var--wp-danger hover:bg-var--wp-danger/10 rounded transition-colors flex items-center justify-center"
                    title="Remove field"
                  >
                    <FaTimes size={16} />
                  </button>
                </div>
              </div>
            ))}

            {formData.volunteerFields.length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-var--border-color rounded-lg">
                <svg
                  className="w-12 h-12 mx-auto text-var--text-secondary mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="text-sm text-var--text-secondary mb-2">No volunteer fields added yet</p>
                <p className="text-xs text-var--text-muted">Click "Add Field" to create volunteer submission questions</p>
              </div>
            )}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 px-4 py-3 bg-var--bg-tertiary border border-var--border-color text-white rounded-lg font-semibold hover:bg-var--bg-secondary transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-3 bg-var--wp-primary text-white rounded-lg font-bold hover:bg-var--wp-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Event...' : 'Create Event'}
          </button>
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
