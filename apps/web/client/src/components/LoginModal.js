'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { authAPI } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';
import useRegistrationStore from '@/store/useRegistrationStore';
import PasswordResetModal from './PasswordResetModal';
import ResendVerificationModal from './ResendVerificationModal';

export default function LoginModal({ isOpen, onClose, onSwitchToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [showResendModal, setShowResendModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const { setAuth } = useAuthStore();
  const { initializeRegistrations } = useRegistrationStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authAPI.login(email, password);
      
      // Set auth in Zustand store
      setAuth(response.data.user, response.data.token);
      
      // Initialize registration store with user's registrations and invites
      await initializeRegistrations(response.data.token, response.data.user._id);
      
      // Close modal
      onClose();
      
      // Reset form
      setEmail('');
      setPassword('');
    } catch (err) {
      const errorMessage = err.message || 'Login failed. Please try again.';
      if (errorMessage.toLowerCase().includes('not verified') || errorMessage.toLowerCase().includes('unverified')) {
        setShowResendModal(true);
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await authAPI.forgotPassword(resetEmail);
      // Show the password reset modal instead of success message
      setShowPasswordResetModal(true);
      setShowForgotPassword(false);
    } catch (err) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen && !showPasswordResetModal && !showResendModal) return null;

  // If password reset modal is open, show it instead of login modal
  if (showPasswordResetModal) {
    return (
      <PasswordResetModal
        isOpen={showPasswordResetModal}
        email={resetEmail}
        onClose={() => setShowPasswordResetModal(false)}
        onSuccess={() => {
          setShowPasswordResetModal(false);
          setResetEmail('');
          setShowForgotPassword(false);
          onClose();
        }}
      />
    );
  }

  // If resend verification modal is open, show it
  if (showResendModal) {
    return (
      <ResendVerificationModal
        isOpen={showResendModal}
        email={email}
        onClose={() => setShowResendModal(false)}
        onSuccess={() => {
          setShowResendModal(false);
        }}
      />
    );
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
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
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-black border-2 border-[#00F0FF] w-full max-w-md p-8 clip-chamfer"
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
            {showForgotPassword ? 'Reset Password' : 'Login'}
          </h2>

          {showForgotPassword ? (
            // Forgot Password Form
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <>
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    required
                    disabled={isLoading}
                  />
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
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setError('');
                  }}
                  className="w-full text-white/60 hover:text-white text-sm transition-colors"
                >
                  Back to Login
                </button>
              </>
            </form>
          ) : (
            // Login Form
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                  required
                  disabled={isLoading}
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 text-sm">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-sm text-[#00F0FF] hover:text-white transition-colors"
              >
                Forgot Password?
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#00F0FF] text-black font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed clip-chamfer"
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </button>

              <div className="text-center text-sm text-white/60">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={onSwitchToRegister}
                  className="text-[#00F0FF] hover:text-white transition-colors font-semibold"
                >
                  Register
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
