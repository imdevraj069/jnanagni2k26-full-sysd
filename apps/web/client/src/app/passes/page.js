'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Zap, CreditCard, Check, ArrowRight, Shield, Clock, Users, Ticket } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import useAuthStore from '@/store/useAuthStore';
import { passAPI, passOrderAPI, API_BASE_URL } from '@/lib/api';
import PassPurchaseModal from '@/components/PassPurchaseModal';
import LoginModal from '@/components/LoginModal';

// Helper for the corner accents to keep JSX clean
const CornerAccents = () => (
  <>
    <div className="absolute top-0 left-0 w-4 h-[1px] bg-[#00F0FF] transition-all group-hover:w-8"></div>
    <div className="absolute top-0 left-0 h-4 w-[1px] bg-[#00F0FF] transition-all group-hover:h-8"></div>
    <div className="absolute top-0 right-0 w-4 h-[1px] bg-[#00F0FF] transition-all group-hover:w-8"></div>
    <div className="absolute top-0 right-0 h-4 w-[1px] bg-[#00F0FF] transition-all group-hover:h-8"></div>
    <div className="absolute bottom-0 left-0 w-4 h-[1px] bg-[#00F0FF] transition-all group-hover:w-8"></div>
    <div className="absolute bottom-0 left-0 h-4 w-[1px] bg-[#00F0FF] transition-all group-hover:h-8"></div>
    <div className="absolute bottom-0 right-0 w-4 h-[1px] bg-[#00F0FF] transition-all group-hover:w-8"></div>
    <div className="absolute bottom-0 right-0 h-4 w-[1px] bg-[#00F0FF] transition-all group-hover:h-8"></div>
  </>
);

export default function PassesPage() {
  const router = useRouter();
  const { isAuthenticated, user, token } = useAuthStore();
  const [passes, setPasses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedPass, setSelectedPass] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [userPassOrders, setUserPassOrders] = useState([]);

  // Check access control
  useEffect(() => {
    if (isAuthenticated && user) {
      const isMember = user?.role === 'gkvian' || user?.role === 'fetian';
      if (isMember) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    const fetchPasses = async () => {
      try {
        setIsLoading(true);
        const response = await passAPI.getAllPasses();
        const passData = response.data || response;
        setPasses(Array.isArray(passData) ? passData : []);
      } catch (error) {
        console.error('Failed to fetch passes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPasses();
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?._id && token) {
      const fetchUserPassOrders = async () => {
        try {
          const response = await passOrderAPI.getUserPassOrders(token, user._id);
          const ordersData = response.data || response;
          setUserPassOrders(Array.isArray(ordersData) ? ordersData : []);
        } catch (error) {
          console.error('Failed to fetch user pass orders:', error);
        }
      };

      fetchUserPassOrders();
    }
  }, [isAuthenticated, user, token]);

  const handleBuyPass = (pass) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    setSelectedPass(pass);
    setShowPurchaseModal(true);
  };

  const getPassFeatures = (passType) => {
    const features = {
      basic: ['Entry to Jnanagni 2025', '1 Event Access', 'Digital Badge', 'Standard Support'],
      premium: ['All Basic Features', 'Priority Entry', 'Exclusive Merchandise', '5 Event Access'],
      vip: ['All Premium Features', 'VIP Lounge Access', 'Meet & Greet', 'Unlimited Events', 'Exclusive Merch'],
    };
    return features[passType] || ['Entry to Jnanagni 2025', 'Event Access', 'Digital ID'];
  };

  const isOutsider = user?.role === 'student';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="relative">
             <div className="absolute inset-0 bg-[#00F0FF]/20 blur-xl rounded-full"></div>
             <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="relative z-10">
               <Zap className="w-16 h-16 text-[#00F0FF]" />
             </motion.div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#00F0FF] selection:text-black font-sans">
      <Navbar />

      {/* Background Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-[#00F0FF]/5 to-transparent opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#00F0FF]/5 rounded-full blur-[100px]"></div>
      </div>

      <main className="relative max-w-7xl mx-auto px-4 py-24 z-10">
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-4 py-1 rounded-full mb-4">
            <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse"></span>
            <span className="text-[#00F0FF] text-xs font-bold uppercase tracking-widest font-[var(--font-rajdhani)]">Access Control</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter font-[var(--font-rajdhani)]">
            Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] to-[#00A0B0]" style={{textShadow: '0 0 30px rgba(0, 240, 255, 0.3)'}}>Pass</span>
          </h1>
          
          <p className="text-white/60 text-lg max-w-2xl mx-auto leading-relaxed">
            {isOutsider
              ? 'Secure your clearance level. Unlock exclusive access to Jnanagni events, zones, and experiences.'
              : 'Manage your digital credentials and event clearance levels.'}
          </p>
        </motion.div>

        {/* Info Banner for Role */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-16 relative bg-[#0b121e] border border-[#00F0FF]/30 p-6 max-w-3xl mx-auto overflow-hidden group"
          >
            <CornerAccents />
            <div className="flex items-start gap-4 relative z-10">
               <div className="p-3 bg-[#00F0FF]/10 border border-[#00F0FF]/30 rounded-none">
                 <Shield className="w-6 h-6 text-[#00F0FF]" />
               </div>
               <div>
                  <h3 className="text-[#00F0FF] font-bold uppercase tracking-widest font-[var(--font-rajdhani)] mb-1">
                    {isOutsider ? 'Outsider Clearance' : 'Member Clearance'}
                  </h3>
                  <p className="text-white/70 text-sm">
                    {isOutsider
                      ? 'As an external operative, purchase a pass below to gain entry to the mainframe.'
                      : 'Clearance verified. Your membership grants you automatic access to base functions.'}
                  </p>
               </div>
            </div>
            {/* Scanline effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(transparent_50%,rgba(0,240,255,0.025)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
          </motion.div>
        )}

        {/* Passes Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-24">
          {passes.length > 0 ? (
            passes.map((pass, index) => (
              <motion.div
                key={pass._id || index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative h-full"
              >
                {/* Card Container */}
                <div className="relative h-full bg-[#0b121e] border border-white/10 hover:border-[#00F0FF]/60 transition-all duration-300 p-8 flex flex-col group-hover:shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                  <CornerAccents />
                  
                  {/* Card Header */}
                  <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-6">
                    <div>
                      <p className="text-[#00F0FF] text-xs font-bold uppercase tracking-widest mb-2 font-[var(--font-rajdhani)]">Class {index + 1}</p>
                      <h3 className="text-2xl font-black text-white capitalize font-[var(--font-rajdhani)] tracking-wide">{pass.name}</h3>
                    </div>
                    <Ticket className="w-8 h-8 text-[#00F0FF] opacity-50 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Price */}
                  <div className="mb-8">
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-black text-white font-[var(--font-rajdhani)]">₹{pass.price}</span>
                      <span className="text-white/40 font-[var(--font-rajdhani)] text-lg">INR</span>
                    </div>
                    <p className="text-xs text-[#00F0FF]/70 mt-1 uppercase tracking-wider font-mono">// One-time payment</p>
                  </div>

                  {/* Features */}
                  <div className="space-y-4 mb-8 flex-grow">
                    {getPassFeatures(pass.type).map((feature, i) => (
                      <div key={i} className="flex items-center gap-3 group/item">
                        <div className="w-5 h-5 flex items-center justify-center bg-[#00F0FF]/10 border border-[#00F0FF]/30 rounded-sm">
                          <Check className="w-3 h-3 text-[#00F0FF]" />
                        </div>
                        <span className="text-white/70 text-sm group-hover/item:text-white transition-colors">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <button
                    onClick={() => handleBuyPass(pass)}
                    className="w-full bg-[#00F0FF] hover:bg-white text-[#050b14] font-black py-4 px-4 transition-all duration-300 uppercase tracking-wider text-sm font-[var(--font-rajdhani)] flex items-center justify-center gap-2 group/btn relative overflow-hidden"
                    style={{boxShadow: '0 0 15px rgba(0,240,255,0.2)'}}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                       Initialize Order <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-white transform scale-x-0 group-hover/btn:scale-x-100 transition-transform origin-left duration-300"></div>
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-3 border border-white/10 bg-[#0b121e] p-12 text-center relative">
              <CornerAccents />
              <div className="inline-block p-4 bg-white/5 rounded-full mb-4">
                 <Clock className="w-8 h-8 text-white/40" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 font-[var(--font-rajdhani)] uppercase">System Offline</h3>
              <p className="text-white/50">No pass configurations available in the database.</p>
            </div>
          )}
        </div>

        {/* User Pass Orders Section */}
        {isAuthenticated && userPassOrders.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-20 border-t border-white/10 pt-16">
            <h2 className="text-3xl font-black text-white mb-10 flex items-center gap-3 uppercase tracking-widest font-[var(--font-rajdhani)]">
              <span className="w-1 h-8 bg-[#00F0FF]"></span>
              Active Credentials
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userPassOrders.map((order, index) => (
                <motion.div
                  key={order._id || index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-[#0b121e] border border-white/10 hover:border-[#00F0FF]/40 transition-all p-6 relative group overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-16 h-16 bg-[#00F0FF]/5 rounded-bl-full -mr-8 -mt-8 transition-all group-hover:bg-[#00F0FF]/10"></div>
                  
                  <div className="flex items-start justify-between mb-6 relative z-10">
                    <div>
                      <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold font-[var(--font-rajdhani)] mb-1">Pass Type</p>
                      <p className="text-white font-bold text-xl capitalize font-[var(--font-rajdhani)]">{order.passType || 'Standard Access'}</p>
                    </div>
                    <div className={`px-3 py-1 border text-[10px] font-bold uppercase tracking-widest font-[var(--font-rajdhani)] ${
                        order.paymentStatus === 'verified'
                          ? 'bg-green-500/10 border-green-500 text-green-400'
                          : order.paymentStatus === 'pending'
                            ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400'
                            : 'bg-red-500/10 border-red-500 text-red-400'
                      }`}>
                      {order.paymentStatus || 'Pending'}
                    </div>
                  </div>
                  
                  <div className="space-y-3 relative z-10 border-t border-white/5 pt-4">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-white/40 font-mono text-xs">ID</span>
                        <span className="text-[#00F0FF] font-mono text-xs">{order.transactionId ? order.transactionId.slice(0, 10) + '...' : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-white/40 font-mono text-xs">DATE</span>
                        <span className="text-white/80 font-mono text-xs">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Hover effect line */}
                  <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#00F0FF] transition-all duration-300 group-hover:w-full"></div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      <Footer />

      {/* Modals */}
      <PassPurchaseModal isOpen={showPurchaseModal} onClose={() => setShowPurchaseModal(false)} pass={selectedPass} />
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}