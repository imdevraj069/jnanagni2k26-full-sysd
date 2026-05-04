'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, CheckCircle, XCircle, Loader } from 'lucide-react';
import { authAPI } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function VerifyPage() {
  const params = useParams();
  const router = useRouter();
  const { jnanagniId, token } = params;

  const [verificationStatus, setVerificationStatus] = useState('loading'); // loading, success, error, expired
  const [message, setMessage] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    verifyEmail();
  }, [jnanagniId, token]);

  const verifyEmail = async () => {
    try {
      setVerificationStatus('loading');
      setMessage('Verifying your email...');

      const response = await authAPI.verifyEmail(jnanagniId, token);

      setVerificationStatus('success');
      setMessage('Email verified successfully! Redirecting to login...');

      // Redirect to home after 3 seconds
      setTimeout(() => {
        router.push('/');
      }, 3000);
    } catch (error) {
      console.error('Verification error:', error);
      
      // Check if error is due to expired token
      if (error.message && error.message.toLowerCase().includes('expired')) {
        setVerificationStatus('expired');
        setMessage('Your verification link has expired. Please request a new one.');
      } else {
        setVerificationStatus('error');
        setMessage(error.message || 'Failed to verify email. Please try again.');
      }
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim()) {
      alert('Please enter your email address');
      return;
    }

    setIsResending(true);
    try {
      await authAPI.resendVerification(email);
      alert('Verification email sent! Please check your inbox.');
      setEmail('');
    } catch (error) {
      alert(error.message || 'Failed to send verification email');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-8 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/5 border border-white/20 p-8 clip-chamfer text-center">
            {/* Loading State */}
            {verificationStatus === 'loading' && (
              <>
                <div className="flex justify-center mb-6">
                  <Loader className="w-16 h-16 text-[#00F0FF] animate-spin" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-wider text-[#00F0FF] mb-4 font-[var(--font-rajdhani)]">
                  Verifying Email
                </h2>
                <p className="text-white/80 mb-4">{message}</p>
              </>
            )}

            {/* Success State */}
            {verificationStatus === 'success' && (
              <>
                <div className="flex justify-center mb-6">
                  <CheckCircle className="w-16 h-16 text-green-500" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-wider text-green-500 mb-4 font-[var(--font-rajdhani)]">
                  Verified!
                </h2>
                <p className="text-white/80 mb-4">{message}</p>
                <p className="text-sm text-white/60">You will be redirected to login shortly...</p>
              </>
            )}

            {/* Error State */}
            {verificationStatus === 'error' && (
              <>
                <div className="flex justify-center mb-6">
                  <XCircle className="w-16 h-16 text-red-500" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-wider text-red-500 mb-4 font-[var(--font-rajdhani)]">
                  Verification Failed
                </h2>
                <p className="text-white/80 mb-6">{message}</p>
                <button
                  onClick={() => router.push('/')}
                  className="w-full bg-[#00F0FF] text-black font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-white transition-colors clip-chamfer"
                >
                  Back to Home
                </button>
              </>
            )}

            {/* Expired State */}
            {verificationStatus === 'expired' && (
              <>
                <div className="flex justify-center mb-6">
                  <Mail className="w-16 h-16 text-yellow-500" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-wider text-yellow-500 mb-4 font-[var(--font-rajdhani)]">
                  Link Expired
                </h2>
                <p className="text-white/80 mb-6">{message}</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-2 uppercase tracking-wider">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white/5 border border-white/20 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                      placeholder="Enter your email"
                      disabled={isResending}
                    />
                  </div>

                  <button
                    onClick={handleResendVerification}
                    disabled={isResending || !email.trim()}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold text-sm uppercase tracking-wider px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors clip-chamfer"
                  >
                    {isResending ? 'Sending...' : 'Resend Verification Email'}
                  </button>

                  <button
                    onClick={() => router.push('/')}
                    className="w-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm uppercase tracking-wider px-6 py-3 transition-colors clip-chamfer"
                  >
                    Back to Home
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
