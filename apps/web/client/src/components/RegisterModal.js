'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { authAPI } from '@/lib/api';

export default function RegisterModal({ isOpen, onClose, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    contactNo: '',
    whatsappNo: '',
    role: 'student',
    college: '',
    branch: '',
    campus: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // If email field is being changed, automatically set role and college based on domain and campus
    if (name === 'email') {
      let newRole = 'student'; // Default role
      let newCollege = ''; // Default college
      
      if (value.endsWith('@gkv.ac.in')) {
        // If email ends with @gkv.ac.in, set role and college based on campus
        if (formData.campus === 'FET') {
          newRole = 'fetian';
          newCollege = 'FACULTY OF ENGINEERING AND TECHNOLOGY, GKV';
        } else {
          newRole = 'gkvian';
          newCollege = 'GURUKULA KANGRI VISHWAVIDYALAYA';
        }
      }
      
      setFormData({
        ...formData,
        [name]: value,
        role: newRole,
        college: newCollege
      });
    } 
    // If campus field is being changed, update role and college if email is @gkv.ac.in
    else if (name === 'campus') {
      let newRole = formData.role;
      let newCollege = formData.college;
      
      if (formData.email.endsWith('@gkv.ac.in')) {
        // Email is GKV domain, set role and college based on campus
        if (value === 'FET') {
          newRole = 'fetian';
          newCollege = 'FACULTY OF ENGINEERING AND TECHNOLOGY, GKV';
        } else {
          newRole = 'gkvian';
          newCollege = 'GURUKULA KANGRI VISHWAVIDYALAYA';
        }
      }
      
      setFormData({
        ...formData,
        [name]: value,
        role: newRole,
        college: newCollege
      });
    }
    else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    try {
      const registerData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        contactNo: formData.contactNo,
        whatsappNo: formData.whatsappNo,
        role: formData.role,
        college: formData.college || undefined,
        branch: formData.branch || undefined,
        campus: formData.campus || null
      };

      await authAPI.register(registerData);
      
      setSuccess(true);
      
      // Show success message for 3 seconds then switch to login
      setTimeout(() => {
        onSwitchToLogin();
      }, 3000);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-black border-2 border-[#00F0FF] w-full max-w-2xl p-8 clip-chamfer my-8"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Title */}
          <h2 className="text-3xl font-black uppercase tracking-wider text-[#00F0FF] mb-6 font-[var(--font-rajdhani)]">
            Register
          </h2>

          {success ? (
            <div className="bg-green-500/10 border border-green-500 text-green-500 p-6 rounded-lg text-center">
              <h3 className="text-xl font-bold mb-2">Registration Successful!</h3>
              <p>Please verify your email before logging in.</p>
              <p className="text-sm mt-2">Redirecting to login...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    required
                    disabled={isLoading}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    required
                    disabled={isLoading}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    Password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    required
                    disabled={isLoading}
                    minLength={6}
                  />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    required
                    disabled={isLoading}
                  />
                </div>

                {/* Contact Number */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    name="contactNo"
                    value={formData.contactNo}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    required
                    disabled={isLoading}
                    pattern="[0-9]{10}"
                    placeholder="10 digit number"
                  />
                </div>

                {/* WhatsApp Number */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    name="whatsappNo"
                    value={formData.whatsappNo}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    required
                    disabled={isLoading}
                    pattern="[0-9]{10}"
                    placeholder="10 digit number"
                  />
                </div>

                {/* Campus - Only show if email is @gkv.ac.in */}
                {formData.email.endsWith('@gkv.ac.in') && (
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                      Campus *
                    </label>
                    <select
                      name="campus"
                      value={formData.campus}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                      required
                      disabled={isLoading}
                    >
                      <option value="">Select Campus</option>
                      <option value="FET">FET</option>
                      <option value="University">University</option>
                      <option value="KGC">KGC</option>
                    </select>
                  </div>
                )}

                {/* College */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    College
                  </label>
                  <input
                    type="text"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={formData.email.endsWith('@gkv.ac.in')}
                    placeholder="e.g., GKV University"
                  />
                </div>

                {/* Branch */}
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    Branch/Department
                  </label>
                  <input
                    type="text"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    disabled={isLoading}
                    placeholder="e.g., Computer Science"
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#00F0FF] text-black font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed clip-chamfer"
              >
                {isLoading ? 'Registering...' : 'Register'}
              </button>

              <div className="text-center text-sm text-white/60">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-[#00F0FF] hover:text-white transition-colors font-semibold"
                >
                  Login
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
