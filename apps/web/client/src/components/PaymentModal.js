'use client';

import { useState } from 'react';
import { X, CreditCard, MessageCircle, ShoppingCart, AlertCircle, Ticket } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { PAYMENT_FORM_URL } from '@/lib/api';

export default function PaymentModal({ isOpen, onClose, user, eventName = null, passName = null }) {
  const router = useRouter();
  const [step, setStep] = useState('options'); // 'options', 'member-form', 'outsider-pass', or 'outsider-verify'
  const isOutsider = user?.role === 'student';

  const getPaymentWhatsAppMessage = () => {
    const message = `Hello! Please verify my payment. My details are:\nEmail: ${user?.email}\nJnanagni ID: ${user?.jnanagniId}`;
    return encodeURIComponent(message);
  };

  const getPassVerificationWhatsAppMessage = () => {
    const message = `Hello! I have a pending pass order. Please verify my pass order so I can register for events. My details are:\nEmail: ${user?.email}\nJnanagni ID: ${user?.jnanagniId}`;
    return encodeURIComponent(message);
  };

  const handleMemberPayment = () => {
    window.open(PAYMENT_FORM_URL, '_blank');
    setStep('member-form');
  };

  const handlePurchasePass = () => {
    router.push('/passes');
    handleClose();
  };

  const handleRequestVerification = () => {
    const message = isOutsider ? getPassVerificationWhatsAppMessage() : getPaymentWhatsAppMessage();
    const whatsappUrl = `https://wa.me/919341144845?text=${message}`;
    window.open(whatsappUrl, '_blank');
    onClose();
  };

  const handleClose = () => {
    setStep('options');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            // Main Container with Cyan Border and Glow
            className="relative bg-[#0b121e] border border-[#00F0FF]/60 max-w-md w-full overflow-hidden shadow-[0_0_40px_rgba(0,240,255,0.15)]"
            onClick={(e) => e.stopPropagation()}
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
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-[#00F0FF]/30 bg-[#0b121e]/95 backdrop-blur">
              <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-widest font-[var(--font-rajdhani)]">
                {isOutsider ? (
                   <><Ticket className="w-5 h-5 text-[#00F0FF]" /> Pass Required</>
                ) : (
                   <><CreditCard className="w-5 h-5 text-[#00F0FF]" /> Verification</>
                )}
              </h2>
              <button
                onClick={handleClose}
                className="text-white/60 hover:text-[#00F0FF] transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              {step === 'options' ? (
                <div className="space-y-6">
                  {isOutsider ? (
                    // OUTSIDER FLOW
                    <>
                      {/* Info Card */}
                      <div className="relative bg-[#050b14] border border-[#00F0FF]/20 p-4">
                        <div className="flex gap-3">
                          <AlertCircle className="w-5 h-5 text-[#00F0FF] flex-shrink-0 mt-0.5" />
                          <div className="text-sm">
                            <p className="font-bold text-white mb-2 font-[var(--font-rajdhani)] uppercase tracking-wide">
                              Pass Required
                            </p>
                            <p className="text-white/70 text-xs leading-relaxed">
                              You need to purchase <span className="text-[#00F0FF] font-bold">{passName || 'a pass'}</span> to cover this event. Please get your pass to proceed.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Purchase Button */}
                      <button
                        onClick={handlePurchasePass}
                        className="w-full bg-[#00F0FF] hover:bg-white text-[#050b14] font-black py-3 px-4 transition-all duration-300 uppercase tracking-wider text-sm font-[var(--font-rajdhani)] flex items-center justify-center gap-2 group relative overflow-hidden"
                        style={{boxShadow: '0 0 20px rgba(0,240,255,0.3)'}}
                      >
                         <span className="relative z-10 flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4" /> Purchase Pass
                         </span>
                         <div className="absolute inset-0 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                      </button>

                      {/* Divider */}
                      <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-[#00F0FF]/20"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                          <span className="px-2 bg-[#0b121e] text-[#00F0FF] font-[var(--font-rajdhani)] uppercase tracking-widest text-xs">Or</span>
                        </div>
                      </div>

                      {/* Verify Button */}
                      <button
                        onClick={() => setStep('outsider-verify')}
                        className="w-full bg-transparent border border-[#00F0FF]/50 text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#050b14] font-bold py-3 px-4 transition-all duration-300 uppercase tracking-wider text-sm font-[var(--font-rajdhani)] flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Already Have a Pass?
                      </button>
                    </>
                  ) : (
                    // MEMBER (GKVIAN/FETIAN) FLOW
                    <>
                      <div className="relative bg-[#050b14] border border-[#00F0FF]/20 p-4">
                         <p className="text-white/80 text-sm leading-relaxed text-center">
                           Please verify your payment to proceed with registration for this event.
                         </p>
                      </div>

                      <button
                        onClick={handleMemberPayment}
                        className="w-full bg-[#00F0FF] hover:bg-white text-[#050b14] font-black py-3 px-4 transition-all duration-300 uppercase tracking-wider text-sm font-[var(--font-rajdhani)] flex items-center justify-center gap-2 group relative overflow-hidden"
                        style={{boxShadow: '0 0 20px rgba(0,240,255,0.3)'}}
                      >
                        <span className="relative z-10 flex items-center gap-2">
                           <CreditCard className="w-4 h-4" /> Make Payment
                        </span>
                        <div className="absolute inset-0 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                      </button>

                      <button
                        onClick={handleRequestVerification}
                        className="w-full bg-green-500/10 border border-green-500/50 text-green-400 hover:bg-green-500 hover:text-[#050b14] font-bold py-3 px-4 transition-all duration-300 uppercase tracking-wider text-sm font-[var(--font-rajdhani)] flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Already Paid?
                      </button>
                    </>
                  )}
                </div>
              ) : step === 'member-form' ? (
                // MEMBER: AFTER PAYMENT FORM OPENED
                <div className="space-y-6">
                  <div className="relative bg-[#050b14] border border-[#00F0FF]/20 p-4">
                    {/* Corner Accents for inner card */}
                    <div className="absolute top-0 left-0 w-2 h-[1px] bg-[#00F0FF]"></div>
                    <div className="absolute top-0 left-0 h-2 w-[1px] bg-[#00F0FF]"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-[1px] bg-[#00F0FF]"></div>
                    <div className="absolute bottom-0 right-0 h-2 w-[1px] bg-[#00F0FF]"></div>
                    
                    <p className="text-white/80 text-sm leading-relaxed">
                      Payment form opened in a new tab. After completing the payment, please request verification below.
                    </p>
                  </div>

                  <button
                    onClick={handleRequestVerification}
                    className="w-full bg-green-500 hover:bg-green-400 text-[#050b14] font-black py-3 px-4 transition-all duration-300 uppercase tracking-wider text-sm font-[var(--font-rajdhani)] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Request Payment Verification
                  </button>

                  <button
                    onClick={() => setStep('options')}
                    className="w-full text-white/50 hover:text-[#00F0FF] text-xs font-bold uppercase tracking-widest font-[var(--font-rajdhani)] transition-colors py-2"
                  >
                    Back to options
                  </button>
                </div>
              ) : step === 'outsider-verify' ? (
                // OUTSIDER: REQUEST VERIFICATION OF PASS ORDER
                <div className="space-y-6">
                  <div className="relative bg-[#050b14] border border-[#00F0FF]/20 p-4">
                     {/* Corner Accents for inner card */}
                    <div className="absolute top-0 left-0 w-2 h-[1px] bg-[#00F0FF]"></div>
                    <div className="absolute top-0 left-0 h-2 w-[1px] bg-[#00F0FF]"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-[1px] bg-[#00F0FF]"></div>
                    <div className="absolute bottom-0 right-0 h-2 w-[1px] bg-[#00F0FF]"></div>

                    <p className="text-white/80 text-sm leading-relaxed mb-3">
                      If you already purchased <span className="font-bold text-[#00F0FF] uppercase">{passName || 'a pass'}</span>, let us verify it for you.
                    </p>
                    <p className="text-white/50 text-xs">
                      We'll contact our finance team to confirm your purchase.
                    </p>
                  </div>

                  <button
                    onClick={handleRequestVerification}
                    className="w-full bg-green-500 hover:bg-green-400 text-[#050b14] font-black py-3 px-4 transition-all duration-300 uppercase tracking-wider text-sm font-[var(--font-rajdhani)] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Verify My Pass
                  </button>

                  <button
                    onClick={() => setStep('options')}
                    className="w-full text-white/50 hover:text-[#00F0FF] text-xs font-bold uppercase tracking-widest font-[var(--font-rajdhani)] transition-colors py-2"
                  >
                    Back
                  </button>
                </div>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}