'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, FileText, Loader, Trophy, Medal, Star, Search } from 'lucide-react';
import useAuthStore from '@/store/useAuthStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CertificateCard from '@/components/CertificateCard';
import { certificateAPI } from '@/lib/api';

export default function CertificatesPage() {
  const router = useRouter();
  const { user, token, isAuthenticated } = useAuthStore();
  const [certificates, setCertificates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    
    // If not authenticated yet (undefined), don't do anything
    if (!isAuthenticated) {
      return;
    }
    // Only redirect if we've checked auth state and user is not authenticated
    if (isAuthenticated === false) {
      router.push('/');
      return;
    }

    // Fetch user's certificates
    const fetchCertificates = async () => {
      try {
        setIsLoading(true);
        const response = await certificateAPI.getUserCertificates(token, user._id);
        
        // Handle both wrapped and direct responses
        const data = response.data || response;
        setCertificates(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch certificates:', err);
        setError(err.message || 'Failed to load certificates');
        setCertificates([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCertificates();
  }, [isAuthenticated, token, user, router]);

  // Filter certificates
  const getFilteredCertificates = () => {
    let filtered = certificates;
    
    // Apply type filter
    if (filterType === 'winner') {
      filtered = filtered.filter(cert => cert.isWinner === true && cert.winnerRank <= 3);
    } else if (filterType === 'participation') {
      filtered = filtered.filter(cert => cert.type === 'participation');
    } else if (filterType === 'completion') {
      filtered = filtered.filter(cert => cert.type === 'completion');
    }
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(cert => 
        cert.event?.name?.toLowerCase().includes(query) ||
        cert.registration?.teamName?.toLowerCase().includes(query) ||
        cert.certificateId?.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  };

  const filteredCertificates = getFilteredCertificates();
  const winnerCerts = certificates.filter(cert => cert.isWinner === true && cert.winnerRank <= 3);
  const participationCerts = certificates.filter(cert => cert.type === 'participation');
  const completionCerts = certificates.filter(cert => cert.type === 'completion');

  return (
    <div className="flex flex-col min-h-screen bg-[#050b14]">
      <Navbar />

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 pt-24 pb-12">
        {/* Header with HUD Design */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="relative border border-gray-700/50 p-8 clip-chamfer bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm">
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#00F0FF]"></div>

            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-[#00F0FF]/10 border border-[#00F0FF]/30 rounded-lg">
                <Award className="w-8 h-8 text-[#00F0FF]" />
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-white font-[var(--font-rajdhani)] uppercase tracking-wider">
                  Your <span className="text-[#00F0FF]">Certificates</span>
                </h1>
                <p className="text-gray-400 mt-2 font-[var(--font-rajdhani)]">
                  View, download, and share your achievement certificates
                </p>
              </div>
            </div>

            {/* Status Bar */}
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-700/50">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#00F0FF] rounded-full animate-pulse"></div>
                <span className="text-xs text-gray-500 font-mono uppercase">System Active</span>
              </div>
              <div className="w-px h-4 bg-gray-700"></div>
              <span className="text-xs text-gray-500 font-mono">User: {user?.name || 'Guest'}</span>
              <div className="w-px h-4 bg-gray-700"></div>
              <span className="text-xs text-gray-500 font-mono">ID: {user?.jnanagniId || 'N/A'}</span>
            </div>
          </div>
        </motion.div>

        {/* Stats Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            {
              label: 'Total Certificates',
              value: certificates.length,
              icon: <FileText className="w-6 h-6" />,
              color: 'border-[#00F0FF] bg-[#00F0FF]/5',
              textColor: 'text-[#00F0FF]',
            },
            {
              label: 'Winner Certificates',
              value: winnerCerts.length,
              icon: <Trophy className="w-6 h-6" />,
              color: 'border-yellow-500 bg-yellow-500/5',
              textColor: 'text-yellow-500',
            },
            {
              label: 'Participation',
              value: participationCerts.length,
              icon: <Medal className="w-6 h-6" />,
              color: 'border-green-500 bg-green-500/5',
              textColor: 'text-green-500',
            },
            {
              label: 'Completion',
              value: completionCerts.length,
              icon: <Star className="w-6 h-6" />,
              color: 'border-purple-500 bg-purple-500/5',
              textColor: 'text-purple-500',
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className={`relative border ${stat.color} p-6 backdrop-blur-sm overflow-hidden group cursor-pointer`}
            >
              {/* Animated Background Line */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${stat.textColor} font-[var(--font-rajdhani)] uppercase tracking-wider mb-1`}>
                    {stat.label}
                  </p>
                  <p className="text-4xl font-bold text-white font-[var(--font-rajdhani)]">{stat.value}</p>
                </div>
                <div className={`${stat.textColor} opacity-20 group-hover:opacity-40 transition-opacity`}>
                  {stat.icon}
                </div>
              </div>
              
              {/* Corner Detail */}
              <div className={`absolute bottom-0 right-0 w-12 h-12 border-b border-r ${stat.color} opacity-30`}></div>
            </motion.div>
          ))}
        </motion.div>

        {/* Search and Filter Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8 space-y-4"
        >
          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-gray-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by event name, team name, or certificate ID..."
              className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-[#00F0FF] transition-colors font-mono text-sm"
            />
            <div className="absolute top-0 right-0 w-24 h-full border-l border-gray-700 flex items-center justify-center">
              <div className="w-2 h-2 bg-[#00F0FF] rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'All Certificates', value: 'all', icon: <FileText className="w-4 h-4" /> },
              { label: 'Winners', value: 'winner', icon: <Trophy className="w-4 h-4" /> },
              { label: 'Participation', value: 'participation', icon: <Medal className="w-4 h-4" /> },
              { label: 'Completion', value: 'completion', icon: <Star className="w-4 h-4" /> },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setFilterType(filter.value)}
                className={`relative px-6 py-2 font-[var(--font-rajdhani)] font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 ${
                  filterType === filter.value
                    ? 'bg-[#00F0FF]/20 border-2 border-[#00F0FF] text-[#00F0FF]'
                    : 'bg-gray-900/50 border-2 border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                {filter.icon}
                {filter.label}
                {filterType === filter.value && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-[#00F0FF]/10 -z-10"
                  />
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="relative">
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-gray-700 border-t-[#00F0FF] rounded-full"
              ></motion.div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-[#00F0FF] rounded-full opacity-50 animate-pulse"></div>
              </div>
            </div>
            <p className="text-gray-400 mt-6 text-lg font-[var(--font-rajdhani)] uppercase tracking-wider">
              Loading Certificates<span className="animate-pulse">...</span>
            </p>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative border-2 border-red-500 bg-red-500/10 p-8 text-center backdrop-blur-sm"
          >
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-red-500"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-red-500"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-red-500"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-red-500"></div>
            
            <Award className="w-16 h-16 text-red-500 mx-auto mb-4 opacity-50" />
            <p className="text-red-400 text-lg font-semibold mb-2 font-[var(--font-rajdhani)] uppercase">
              System Error Detected
            </p>
            <p className="text-red-300 font-mono text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-2 bg-red-500 hover:bg-red-600 text-white border border-red-400 transition-colors font-[var(--font-rajdhani)] uppercase tracking-wider"
            >
              Retry Connection
            </button>
          </motion.div>
        ) : filteredCertificates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative border border-gray-700 bg-gray-900/50 p-12 text-center backdrop-blur-sm"
          >
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#00F0FF]"></div>
            
            <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-white mb-2 font-[var(--font-rajdhani)] uppercase tracking-wider">
              {searchQuery ? 'No Results Found' : 'No Certificates Available'}
            </h3>
            <p className="text-gray-400 mb-6 font-[var(--font-rajdhani)]">
              {searchQuery 
                ? `No certificates match "${searchQuery}". Try a different search term.`
                : filterType === 'all'
                ? 'You haven\'t earned any certificates yet. Participate in JNANAGNI events to get one!'
                : `You don't have any ${filterType} certificates yet.`}
            </p>
            {!searchQuery && (
              <button
                onClick={() => router.push('/events')}
                className="px-6 py-2 bg-[#00F0FF] hover:bg-[#00F0FF]/80 text-[#050b14] border border-[#00F0FF] transition-colors font-[var(--font-rajdhani)] font-bold uppercase tracking-wider"
              >
                Explore Events
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredCertificates.map((cert, index) => (
                <motion.div
                  key={cert._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <CertificateCard
                    certificate={cert}
                    isWinner={cert.isWinner === true && cert.winnerRank <= 3}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}
