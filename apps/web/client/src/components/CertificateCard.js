'use client';

import { motion } from 'framer-motion';
import { Award, FileText, Share2, Eye, Trophy, Medal, Star } from 'lucide-react';
import Link from 'next/link';

export default function CertificateCard({ certificate, isWinner = false }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getRankDisplay = (rank) => {
    if (!rank) return null;
    if (rank === 1) return '🥇 1st Place';
    if (rank === 2) return '🥈 2nd Place';
    if (rank === 3) return '🥉 3rd Place';
    return `Rank ${rank}`;
  };

  const getCertificateColor = () => {
    if (isWinner) return { border: 'border-yellow-500', bg: 'bg-yellow-500/10', accent: 'text-yellow-500' };
    if (certificate.type === 'completion') return { border: 'border-purple-500', bg: 'bg-purple-500/10', accent: 'text-purple-500' };
    return { border: 'border-[#00F0FF]', bg: 'bg-[#00F0FF]/10', accent: 'text-[#00F0FF]' };
  };

  const getCertificateIcon = () => {
    if (isWinner) return <Trophy className="w-5 h-5" />;
    if (certificate.type === 'completion') return <Star className="w-5 h-5" />;
    return <Medal className="w-5 h-5" />;
  };

  const getCertificateType = () => {
    if (isWinner) return 'Winner Certificate';
    if (certificate.type === 'completion') return 'Completion Certificate';
    return 'Participation Certificate';
  };

  const colors = getCertificateColor();

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className={`relative border ${colors.border} ${colors.bg} backdrop-blur-sm overflow-hidden transition-all duration-300 group`}
    >
      {/* Top accent line */}
      <div className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-current ${colors.accent} to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}></div>
      
      {/* Corner Accents */}
      <div className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 ${colors.border}`}></div>
      <div className={`absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 ${colors.border}`}></div>
      <div className={`absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 ${colors.border}`}></div>
      <div className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 ${colors.border}`}></div>

      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-700/50 bg-gray-900/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`${colors.accent}`}>
              {getCertificateIcon()}
            </div>
            <h3 className={`${colors.accent} font-bold text-sm font-[var(--font-rajdhani)] uppercase tracking-wider`}>
              {getCertificateType()}
            </h3>
          </div>
          {isWinner && getRankDisplay(certificate.winnerRank) && (
            <span className={`${colors.accent} text-xs font-semibold font-mono`}>
              {getRankDisplay(certificate.winnerRank)}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-4 space-y-3">
        {/* Event Name */}
        <div>
          <p className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-1">Event</p>
          <p className="text-base font-bold text-white font-[var(--font-rajdhani)]">
            {certificate.event?.name || 'Event'}
          </p>
        </div>

        {/* Team/Participant */}
        {certificate.registration?.teamName && (
          <div>
            <p className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-1">Team / Participant</p>
            <p className="text-sm font-semibold text-gray-300 font-[var(--font-rajdhani)]">
              {certificate.registration.teamName}
            </p>
          </div>
        )}

        {/* Date Issued */}
        <div>
          <p className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-1">Issued</p>
          <p className="text-sm text-gray-400 font-mono">{formatDate(certificate.createdAt)}</p>
        </div>

        {/* Certificate ID */}
        <div className="pt-3 border-t border-gray-700/50">
          <p className="text-xs text-gray-600 font-mono">
            ID: <span className={colors.accent}>{certificate.certificateId}</span>
          </p>
        </div>
      </div>

      {/* Footer with Actions */}
      <div className="px-6 py-4 border-t border-gray-700/50 bg-gray-900/30 flex gap-2">
        <Link
          href={`/certificates/${certificate.certificateId}`}
          className={`flex-1 py-2 px-4 font-medium text-center transition-all duration-300 flex items-center justify-center gap-2 border ${colors.border} ${colors.accent} hover:bg-current/10 font-[var(--font-rajdhani)] uppercase tracking-wider text-sm`}
        >
          <Eye className="w-4 h-4" />
          View
        </Link>
        <button
          onClick={() => {
            const url = `${window.location.origin}/certificates/${certificate.certificateId}`;
            navigator.clipboard.writeText(url);
            alert('Certificate link copied to clipboard!');
          }}
          className="py-2 px-4 font-medium text-gray-400 border border-gray-700 hover:border-gray-600 hover:bg-gray-800/50 transition-all duration-300 flex items-center justify-center gap-2"
          title="Copy share link"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

