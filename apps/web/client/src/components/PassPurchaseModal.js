'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, QrCode, Check, AlertCircle, Zap, CheckCircle } from 'lucide-react';
import QRCode from 'react-qr-code';
import useAuthStore from '@/store/useAuthStore';
import { passOrderAPI, API_BASE_URL } from '@/lib/api';

export default function PassPurchaseModal({ isOpen, onClose, pass }) {
  const { user, token } = useAuthStore();
  const [step, setStep] = useState('form'); // 'form' or 'confirmation'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [passOrder, setPassOrder] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [imageError, setImageError] = useState(false);

  // Cyberpunk Color Palette Constants
  const CYBER_CYAN = '#00F0FF';
  const CYBER_RED = '#FF003C';
  const CYBER_YELLOW = '#FCEE0A';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!transactionId.trim()) {
      setError('Transaction ID/UTR is required');
      return;
    }

    if (user?.role !== 'student') {
      setError('Only outsider students can purchase passes');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await passOrderAPI.requestPassPurchase(token, {
        userId: user?._id,
        passId: pass?._id,
        paymentMethod: 'upi',
        transactionId: transactionId.trim(),
      });
      const orderData = response.data || response;

      setPassOrder(orderData);
      setStep('confirmation');
    } catch (err) {
      console.error('Pass purchase error:', err);
      setError(err.message || 'Failed to process pass purchase. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep('form');
    setError('');
    setPassOrder(null);
    setTransactionId('');
    setImageError(false);
    onClose();
  };

  const qrValue = passOrder?._id ? `${passOrder._id}` : '';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative bg-[#0b121e] border border-[#00F0FF]/60 w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-[0_0_40px_rgba(0,240,255,0.15)] flex flex-col"
          >
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-8 h-[2px] bg-[#00F0FF] z-20"></div>
            <div className="absolute top-0 left-0 h-8 w-[2px] bg-[#00F0FF] z-20"></div>
            <div className="absolute top-0 right-0 w-8 h-[2px] bg-[#00F0FF] z-20"></div>
            <div className="absolute top-0 right-0 h-8 w-[2px] bg-[#00F0FF] z-20"></div>
            <div className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#00F0FF] z-20"></div>
            <div className="absolute bottom-0 left-0 h-8 w-[2px] bg-[#00F0FF] z-20"></div>
            <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-[#00F0FF] z-20"></div>
            <div className="absolute bottom-0 right-0 h-8 w-[2px] bg-[#00F0FF] z-20"></div>

            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#00F0FF]/30 bg-[#0b121e]/95 backdrop-blur shrink-0">
              <div>
                <h2 className="text-xl sm:text-2xl font-black uppercase text-white flex items-center gap-3 font-[var(--font-rajdhani)] tracking-wider">
                  <Zap className="w-6 h-6 text-[#00F0FF]" />
                  Pass Purchase
                </h2>
                <div className="flex items-center gap-2 mt-2">
                    <span className="text-[#FCEE0A] text-xs font-bold uppercase tracking-widest border border-[#FCEE0A]/30 px-2 py-0.5 rounded-full">
                       {pass?.name}
                    </span>
                    <span className="text-white/50 text-xs uppercase tracking-wider">
                        // SECURE TRANSACTION
                    </span>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="text-white/60 hover:text-[#FF003C] transition-colors"
              >
                <X className="w-8 h-8" />
              </button>
            </div>

            {/* Scrollable Content Area */}
            <div className="overflow-y-auto p-6 space-y-6 custom-scrollbar flex-1">
              
              {step === 'form' ? (
                <>
                  {/* Error Message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-[#FF003C]/10 border border-[#FF003C] text-[#FF003C] flex items-start gap-3 font-bold text-sm shadow-[0_0_20px_rgba(255,0,60,0.1)]"
                    >
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <form id="pass-purchase-form" onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Pass Details Card */}
                    <div className="relative bg-[#050b14] border border-[#FCEE0A]/30 p-4 group">
                      {/* Inner Corner Accents - Yellow */}
                      <div className="absolute top-0 left-0 w-2 h-[2px] bg-[#FCEE0A]"></div>
                      <div className="absolute top-0 left-0 h-2 w-[2px] bg-[#FCEE0A]"></div>
                      <div className="absolute bottom-0 right-0 w-2 h-[2px] bg-[#FCEE0A]"></div>
                      <div className="absolute bottom-0 right-0 h-2 w-[2px] bg-[#FCEE0A]"></div>

                      <div className="flex justify-between items-start mb-2">
                        <p className="text-[#FCEE0A] text-xs font-bold uppercase tracking-widest font-[var(--font-rajdhani)]">Target Item</p>
                        <CreditCard className="w-5 h-5 text-[#FCEE0A]" />
                      </div>
                      
                      <div className="flex justify-between items-end">
                         <h3 className="text-white font-black text-xl uppercase tracking-wide font-[var(--font-rajdhani)]">{pass?.name}</h3>
                         <div className="text-right">
                            <span className="block text-3xl font-black text-[#FCEE0A] font-[var(--font-rajdhani)]" style={{textShadow: '0 0 10px rgba(252, 238, 10, 0.3)'}}>₹{pass?.price}</span>
                            <span className="text-xs text-white/50 uppercase tracking-wider">Total Amount</span>
                         </div>
                      </div>
                      {pass?.description && (
                        <p className="text-white/60 text-sm mt-3 pt-3 border-t border-[#FCEE0A]/20">{pass.description}</p>
                      )}
                    </div>

                    {/* QR Code Section - Dynamic Render from Payment URL */}
                    <div className="bg-[#050b14] border border-[#00F0FF]/20 p-6 flex flex-col items-center gap-4">
                        <div className="flex items-center gap-2 text-[#00F0FF] text-sm font-bold uppercase tracking-widest font-[var(--font-rajdhani)]">
                            <QrCode className="w-4 h-4" />
                            <span>Scan to Initiate Payment</span>
                        </div>
                        
                        {pass?.paymentUrl ? (
                            <div className="bg-white p-3 relative group">
                                <div className="absolute -inset-1 bg-gradient-to-r from-[#00F0FF] to-[#FCEE0A] opacity-50 blur group-hover:opacity-75 transition duration-200"></div>
                                <div className="relative z-10">
                                    <QRCode value={pass.paymentUrl} size={150} />
                                </div>
                            </div>
                        ) : (
                            <div className="w-40 h-40 bg-[#00F0FF]/10 flex items-center justify-center border border-[#00F0FF]/30 text-[#00F0FF]">
                                <QrCode className="w-16 h-16" />
                            </div>
                        )}
                        <p className="text-white/40 text-xs font-mono">// AWAITING TRANSACTION...</p>
                    </div>

                    {/* Transaction Input */}
                    <div className="space-y-2">
                        <label className="text-white/70 text-xs font-bold uppercase tracking-widest font-[var(--font-rajdhani)]">
                            Transaction Reference / UTR <span className="text-[#FF003C]">*</span>
                        </label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={transactionId}
                                onChange={(e) => setTransactionId(e.target.value)}
                                placeholder="Enter Transaction ID"
                                className="w-full bg-[#050b14] border border-[#00F0FF]/30 text-white px-4 py-3 focus:border-[#00F0FF] focus:outline-none transition-colors placeholder-white/30 font-mono"
                            />
                            <div className="absolute inset-0 border border-[#00F0FF] opacity-0 group-hover:opacity-20 pointer-events-none transition-opacity"></div>
                        </div>
                        <p className="text-xs text-white/40 font-mono">
                            // Verification required for clearance
                        </p>
                    </div>

                    {/* User Info Read-only */}
                    <div className="bg-[#050b14] border border-[#00F0FF]/20 p-4 space-y-2 relative">
                         {/* Inner corners */}
                        <div className="absolute top-0 left-0 w-2 h-[1px] bg-[#00F0FF]"></div>
                        <div className="absolute top-0 left-0 h-2 w-[1px] bg-[#00F0FF]"></div>
                        
                        <p className="text-[#00F0FF] text-xs font-bold uppercase tracking-widest font-[var(--font-rajdhani)]">Buyer Identity</p>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-white/60">Name</span>
                            <span className="text-white font-bold">{user?.name}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-white/60">Jnanagni ID</span>
                            <span className="text-[#00F0FF] font-mono">{user?.jnanagniId}</span>
                        </div>
                    </div>

                  </form>
                </>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    {/* Success Message */}
                    <div className="p-6 bg-green-500/10 border border-green-500 text-green-400 flex flex-col items-center justify-center gap-3 text-center">
                        <motion.div 
                            initial={{ scale: 0 }} animate={{ scale: 1 }}
                            className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500"
                        >
                            <Check className="w-6 h-6" />
                        </motion.div>
                        <h3 className="font-black uppercase tracking-widest font-[var(--font-rajdhani)] text-lg">Order Created Successfully</h3>
                        <p className="text-sm text-green-400/80">Your pass order has been logged in the mainframe. Pending admin verification.</p>
                    </div>

                    {/* Payment QR Code - Dynamic Render on Confirmation */}
                    {pass?.paymentUrl && (
                        <div className="bg-[#050b14] border border-[#00F0FF]/20 p-6 flex flex-col items-center gap-4">
                            <div className="flex items-center gap-2 text-[#00F0FF] text-sm font-bold uppercase tracking-widest font-[var(--font-rajdhani)]">
                                <QrCode className="w-4 h-4" />
                                <span>Payment QR Code</span>
                            </div>
                            <div className="bg-white p-3">
                                <QRCode value={pass.paymentUrl} size={150} />
                            </div>
                            <p className="text-white/40 text-xs font-mono text-center">// Scan to complete payment</p>
                            <p className="text-white/40 text-xs font-mono text-center">If Qr is not visible click on this link</p>
                            <a
                                href={pass.paymentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#00F0FF] underline text-xs break-all"
                            >
                                Click here to pay
                            </a>
                        </div>
                    )}

                    {/* Order ID QR Code */}
                    <div className="bg-[#050b14] border border-[#00F0FF]/20 p-6 flex flex-col items-center gap-4">
                        <div className="flex items-center gap-2 text-[#00F0FF] text-sm font-bold uppercase tracking-widest font-[var(--font-rajdhani)]">
                            <QrCode className="w-4 h-4" />
                            <span>Order Identifier</span>
                        </div>
                        {qrValue && (
                            <div className="bg-white p-3">
                                <QRCode value={qrValue} size={150} />
                            </div>
                        )}
                    </div>

                    {/* Order Summary */}
                    <div className="bg-[#050b14] border border-[#00F0FF]/20 p-4 space-y-3">
                        <div className="flex justify-between text-sm border-b border-[#00F0FF]/10 pb-2">
                             <span className="text-white/60 uppercase text-xs tracking-wider">Order ID</span>
                             <span className="text-white font-mono">{passOrder?._id?.slice(-8).toUpperCase()}</span>
                        </div>
                        <div className="flex justify-between text-sm border-b border-[#00F0FF]/10 pb-2">
                             <span className="text-white/60 uppercase text-xs tracking-wider">Transaction Ref</span>
                             <span className="text-white font-mono">{transactionId}</span>
                        </div>
                        <div className="flex justify-between text-sm pt-1">
                             <span className="text-white/60 uppercase text-xs tracking-wider">Status</span>
                             <span className="text-[#FCEE0A] font-bold uppercase tracking-widest bg-[#FCEE0A]/10 px-2 py-0.5 rounded-sm border border-[#FCEE0A]/30">
                                {passOrder?.paymentStatus || 'Pending'}
                             </span>
                        </div>
                    </div>
                </motion.div>
              )}

            </div>

            {/* Footer / Actions */}
            <div className="p-6 border-t border-[#00F0FF]/30 bg-[#0b121e] shrink-0 flex gap-4">
              {step === 'form' ? (
                <>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="flex-1 bg-transparent border border-[#00F0FF]/30 text-white font-bold py-4 uppercase tracking-wider hover:border-[#00F0FF] hover:text-[#00F0FF] transition-all font-[var(--font-rajdhani)] text-sm"
                    >
                        Abort
                    </button>
                    <button
                        form="pass-purchase-form"
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-[#00F0FF] text-black font-black py-4 uppercase tracking-wider hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed font-[var(--font-rajdhani)] text-sm relative overflow-hidden group shadow-[0_0_20px_rgba(0,240,255,0.3)]"
                    >
                        <span className="relative z-10">{isSubmitting ? 'Processing...' : 'Confirm Order'}</span>
                        <div className="absolute inset-0 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                    </button>
                </>
              ) : (
                <button
                    onClick={handleClose}
                    className="w-full bg-[#00F0FF] text-black font-black py-4 uppercase tracking-wider hover:bg-white transition-all font-[var(--font-rajdhani)] text-sm relative overflow-hidden group shadow-[0_0_20px_rgba(0,240,255,0.3)]"
                >
                     <span className="relative z-10">Return to Dashboard</span>
                     <div className="absolute inset-0 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                </button>
              )}
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}