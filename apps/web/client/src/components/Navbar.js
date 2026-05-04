'use client';

import { useState, useEffect } from 'react';
import { Menu, X, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '@/store/useAuthStore';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <>
      {/* Navbar */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="absolute top-0 left-0 right-0 z-50 flex justify-between items-center px-4 py-6 md:px-8 md:py-12 lg:px-16"
      >
        <Link href="/" className='flex items-center gap-2'>
          <div className="text-xl md:text-2xl font-black tracking-widest uppercase italic font-[var(--font-rajdhani)]">
            JNANAGNI
          </div>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          {isAuthenticated ? (
            <>
              <button 
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2 bg-[#00F0FF] text-black font-bold text-xs uppercase tracking-wider px-4 md:px-6 py-2 md:py-3 hover:bg-white transition-colors clip-chamfer"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
              <button 
                onClick={handleLogout}
                className="bg-red-500 text-white font-bold text-xs uppercase tracking-wider px-4 md:px-6 py-2 md:py-3 hover:bg-red-600 transition-colors clip-chamfer"
              >
                <span className="hidden sm:inline">Logout</span>
                <span className="sm:hidden">Exit</span>
              </button>
            </>
          ) : (
            <button 
              onClick={() => setShowLoginModal(true)}
              className="bg-[#00F0FF] text-black font-bold text-xs uppercase tracking-wider px-4 md:px-6 py-2 md:py-3 hover:bg-white transition-colors clip-chamfer"
            >
              Login
            </button>
          )}
          <button 
            onClick={() => setIsOpen(true)}
            className="p-1 md:p-2 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6 md:w-8 md:h-8 text-[#00F0FF]" />
          </button>
        </div>
      </motion.header>

      {/* Sidebar Menu */}
      <AnimatePresence>
      {isOpen && (
      <div 
        className="fixed inset-0 z-[100]"
      >
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        ></motion.div>

        {/* Menu Panel */}
        <motion.div 
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="absolute right-0 top-0 h-full w-full max-w-md bg-[#0b121e] border-l border-[#00F0FF]/30"
        >
          {/* Close Button */}
          <div className="flex justify-end p-8">
            <button 
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Close menu"
            >
              <X className="w-8 h-8 text-[#00F0FF]" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="flex flex-col gap-8 px-12 py-8">
            <motion.a 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              href="/" 
              onClick={() => setIsOpen(false)}
              whileHover={{ x: 10, color: "#00F0FF" }}
              className="text-3xl font-bold uppercase tracking-wider text-white transition-colors border-b border-gray-800 pb-4"
            >
              Home
            </motion.a>
            <motion.a 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
              href="/about" 
              onClick={() => setIsOpen(false)}
              whileHover={{ x: 10, color: "#00F0FF" }}
              className="text-3xl font-bold uppercase tracking-wider text-white transition-colors border-b border-gray-800 pb-4"
            >
              About
            </motion.a>
            <motion.a 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              href="/events" 
              onClick={() => setIsOpen(false)}
              whileHover={{ x: 10, color: "#00F0FF" }}
              className="text-3xl font-bold uppercase tracking-wider text-white transition-colors border-b border-gray-800 pb-4"
            >
              Events
            </motion.a>
            <motion.a 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.25 }}
              href="/passes" 
              onClick={() => setIsOpen(false)}
              whileHover={{ x: 10, color: "#00F0FF" }}
              className="text-3xl font-bold uppercase tracking-wider text-white transition-colors border-b border-gray-800 pb-4"
            >
              Passes
            </motion.a>
            {isAuthenticated && (
              <motion.a 
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.275 }}
                href="/certificates" 
                onClick={() => setIsOpen(false)}
                whileHover={{ x: 10, color: "#00F0FF" }}
                className="text-3xl font-bold uppercase tracking-wider text-white transition-colors border-b border-gray-800 pb-4"
              >
                Certificates
              </motion.a>
            )}
            <motion.a 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              href="/contact" 
              onClick={() => setIsOpen(false)}
              whileHover={{ x: 10, color: "#00F0FF" }}
              className="text-3xl font-bold uppercase tracking-wider text-white transition-colors border-b border-gray-800 pb-4"
            >
              Contact
            </motion.a>

            {/* Login Button */}
            {isAuthenticated ? (
              <motion.button 
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setIsOpen(false);
                  router.push('/dashboard');
                }}
                className="mt-8 bg-[#00F0FF] text-black font-bold text-lg uppercase tracking-wider px-8 py-4 hover:bg-white transition-colors clip-chamfer"
              >
                Dashboard
              </motion.button>
            ) : (
              <motion.button 
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setIsOpen(false);
                  setShowLoginModal(true);
                }}
                className="mt-8 bg-[#00F0FF] text-black font-bold text-lg uppercase tracking-wider px-8 py-4 hover:bg-white transition-colors clip-chamfer"
              >
                Login
              </motion.button>
            )}
          </nav>
        </motion.div>
      </div>
      )}
      </AnimatePresence>

      {/* Login Modal */}
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSwitchToRegister={() => {
          setShowLoginModal(false);
          setShowRegisterModal(true);
        }}
      />

      {/* Register Modal */}
      <RegisterModal 
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onSwitchToLogin={() => {
          setShowRegisterModal(false);
          setShowLoginModal(true);
        }}
      />
    </>
  );
}
