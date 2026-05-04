'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, User, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { eventsAPI } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';
import useRegistrationStore from '@/store/useRegistrationStore';

export default function EventRegistrationModal({ isOpen, onClose, event }) {
  const { token, user } = useAuthStore();
  const { addRegistration } = useRegistrationStore();
  const [formData, setFormData] = useState({});
  const [teamName, setTeamName] = useState('');
  const [files, setFiles] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!event) return null;

  const isGroupEvent = event.participationType === 'group';

  const handleInputChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleFileChange = (fieldName, file) => {
    setFiles(prev => ({
      ...prev,
      [fieldName]: file
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // Validate required fields
      const missingFields = event.registrationFields
        ?.filter(field => field.required && !formData[field.fieldName] && !files[field.fieldName])
        .map(field => field.fieldLabel);

      if (missingFields && missingFields.length > 0) {
        setError(`Please fill in required fields: ${missingFields.join(', ')}`);
        setIsSubmitting(false);
        return;
      }

      if (isGroupEvent && !teamName.trim()) {
        setError('Team name is required for group events');
        setIsSubmitting(false);
        return;
      }

      // Prepare submission data
      const submissionData = {
        eventId: event._id,
        ...(isGroupEvent && { teamName: teamName.trim() }),
        submissionData: formData,
        files: files
      };


      // Submit registration
      const response = await eventsAPI.registerForEvent(token, submissionData);
      

      // Add registration to store
      const registrationData = response.data || response;
      if (registrationData) {
        addRegistration(registrationData);
      }

      setSuccess(true);
      
      // Close modal after 2 seconds
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setFormData({});
        setTeamName('');
        setFiles({});
      }, 2000);

    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Failed to submit registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field) => {
    const { fieldName, fieldLabel, fieldType, required, options } = field;

    switch (fieldType) {
      case 'text':
      case 'email':
      case 'url':
        return (
          <input
            type={fieldType}
            value={formData[fieldName] || ''}
            onChange={(e) => handleInputChange(fieldName, e.target.value)}
            required={required}
            className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 focus:border-[#00F0FF] focus:outline-none transition-colors"
            placeholder={`Enter ${fieldLabel.toLowerCase()}`}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={formData[fieldName] || ''}
            onChange={(e) => handleInputChange(fieldName, e.target.value)}
            required={required}
            className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 focus:border-[#00F0FF] focus:outline-none transition-colors"
            placeholder={`Enter ${fieldLabel.toLowerCase()}`}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={formData[fieldName] || ''}
            onChange={(e) => handleInputChange(fieldName, e.target.value)}
            required={required}
            rows={4}
            className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 focus:border-[#00F0FF] focus:outline-none transition-colors resize-none"
            placeholder={`Enter ${fieldLabel.toLowerCase()}`}
          />
        );

      case 'select':
        return (
          <select
            value={formData[fieldName] || ''}
            onChange={(e) => handleInputChange(fieldName, e.target.value)}
            required={required}
            className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 focus:border-[#00F0FF] focus:outline-none transition-colors"
          >
            <option value="">Select {fieldLabel.toLowerCase()}</option>
            {options?.map((option, idx) => (
              <option key={idx} value={option}>{option}</option>
            ))}
          </select>
        );

      case 'radio':
        return (
          <div className="space-y-2">
            {options?.map((option, idx) => (
              <label key={idx} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name={fieldName}
                  value={option}
                  checked={formData[fieldName] === option}
                  onChange={(e) => handleInputChange(fieldName, e.target.value)}
                  required={required}
                  className="w-4 h-4 text-[#00F0FF] bg-gray-900 border-gray-700 focus:ring-[#00F0FF]"
                />
                <span className="text-gray-300">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData[fieldName] || false}
              onChange={(e) => handleInputChange(fieldName, e.target.checked)}
              required={required}
              className="w-5 h-5 text-[#00F0FF] bg-gray-900 border-gray-700 rounded focus:ring-[#00F0FF]"
            />
            <span className="text-gray-300">{fieldLabel}</span>
          </label>
        );

      case 'file':
        return (
          <div className="space-y-2">
            <label className="flex items-center justify-center gap-3 w-full bg-gray-900 border-2 border-dashed border-gray-700 text-gray-400 px-4 py-6 hover:border-[#00F0FF] hover:text-[#00F0FF] transition-colors cursor-pointer">
              <Upload className="w-5 h-5" />
              <span>{files[fieldName] ? files[fieldName].name : `Upload ${fieldLabel}`}</span>
              <input
                type="file"
                onChange={(e) => handleFileChange(fieldName, e.target.files[0])}
                required={required}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
              />
            </label>
            {files[fieldName] && (
              <p className="text-xs text-[#00F0FF]">Selected: {files[fieldName].name}</p>
            )}
          </div>
        );

      default:
        return (
          <input
            type="text"
            value={formData[fieldName] || ''}
            onChange={(e) => handleInputChange(fieldName, e.target.value)}
            required={required}
            className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 focus:border-[#00F0FF] focus:outline-none transition-colors"
            placeholder={`Enter ${fieldLabel.toLowerCase()}`}
          />
        );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative bg-[#0b121e] border border-gray-700 w-full max-w-3xl max-h-[90vh] overflow-hidden"
          >
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>

            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div>
                <h2 className="text-2xl font-black uppercase text-white flex items-center gap-3">
                  {isGroupEvent ? <Users className="w-6 h-6 text-[#00F0FF]" /> : <User className="w-6 h-6 text-[#00F0FF]" />}
                  Register for {event.name}
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  {isGroupEvent ? `Group Event (${event.minTeamSize}-${event.maxTeamSize} members)` : 'Solo Event'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Success Message */}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-6 mt-6 p-4 bg-green-500/10 border border-green-500 text-green-500 flex items-center gap-3"
              >
                <CheckCircle className="w-5 h-5" />
                <span className="font-bold">Registration submitted successfully!</span>
              </motion.div>
            )}

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-6 mt-6 p-4 bg-red-500/10 border border-red-500 text-red-500 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)] p-6 space-y-6">
              {/* Team Name (for group events) */}
              {isGroupEvent && (
                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-2">
                    Team Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    required
                    className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 focus:border-[#00F0FF] focus:outline-none transition-colors"
                    placeholder="Enter your team name"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    You can invite team members after registration
                  </p>
                </div>
              )}

              {/* Dynamic Registration Fields */}
              {event.registrationFields && event.registrationFields.length > 0 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-black uppercase text-white border-b border-gray-700 pb-2">
                    Registration Details
                  </h3>
                  {event.registrationFields.map((field, index) => (
                    <div key={index}>
                      {field.fieldType !== 'checkbox' && (
                        <label className="block text-sm font-bold text-gray-300 mb-2">
                          {field.fieldLabel}
                          {field.required && <span className="text-red-400 ml-1">*</span>}
                        </label>
                      )}
                      {renderField(field)}
                    </div>
                  ))}
                </div>
              )}

              {/* Current User Info */}
              <div className="bg-gray-900/50 border border-gray-700/50 p-4 rounded">
                <p className="text-sm text-gray-400">
                  Registering as: <span className="text-white font-bold">{user?.name}</span> ({user?.jnanagniId})
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-4 border-t border-gray-700">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-gray-800 text-white font-bold py-4 uppercase tracking-wider hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || success}
                  className="flex-1 bg-[#00F0FF] text-black font-bold py-4 uppercase tracking-wider hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : success ? 'Registered!' : 'Submit Registration'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
