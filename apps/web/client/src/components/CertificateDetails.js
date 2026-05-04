'use client';

import { motion } from 'framer-motion';
import { Mail, User, Users, Calendar, Shield, Building, Award, FileText } from 'lucide-react';

export default function CertificateDetails({ certificate }) {
    console.log('Certificate Details:', certificate);
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const isTeam = certificate?.event?.participationType === 'team';
  const isSolo = certificate?.event?.participationType === 'solo';

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full space-y-8"
    >
      {/* Section: Participant Details */}
      <motion.div
        variants={itemVariants}
        className="p-8 bg-gradient-to-br from-white/10 to-white/5 rounded-3xl border border-white/10 backdrop-blur-sm hover:border-cyan-500/30 transition-colors"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-cyan-500/20 rounded-xl">
            <User className="w-6 h-6 text-cyan-400" />
          </div>
          <h3 className="text-2xl font-black uppercase tracking-tight">
            Participant Information
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              {isTeam ? 'Team Name' : 'Full Name'}
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
              <User className="w-5 h-5 text-cyan-400/60" />
              <span className="text-lg font-semibold text-white">
                {isTeam ? certificate?.teamName : certificate?.user?.name}
              </span>
            </div>
          </div>

          {/* Email */}
          {isSolo && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
                Email Address
              </label>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                <Mail className="w-5 h-5 text-cyan-400/60" />
                <span className="text-lg font-semibold text-white truncate">
                  {certificate?.user?.email}
                </span>
              </div>
            </div>
          )}

          {/* Jnanagni ID */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              Jnanagni ID
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
              <Shield className="w-5 h-5 text-purple-400/60" />
              <span className="text-lg font-mono font-semibold text-white">
                {certificate?.user?.jnanagniId || 'N/A'}
              </span>
            </div>
          </div>

          {/* College/Institution */}
          {certificate?.user?.college && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
                Institution
              </label>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                <Building className="w-5 h-5 text-purple-400/60" />
                <span className="text-lg font-semibold text-white">
                  {certificate?.user?.college}
                </span>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Section: Team Details (if team event) */}
      {isTeam && certificate?.teamMembers && certificate.teamMembers.length > 0 && (
        <motion.div
          variants={itemVariants}
          className="p-8 bg-gradient-to-br from-purple-500/10 to-purple-500/5 rounded-3xl border border-purple-500/20 backdrop-blur-sm hover:border-purple-500/40 transition-colors"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tight">
              Team Members ({certificate.teamMembers.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificate.teamMembers.map((member, index) => (
              <motion.div
                key={member._id || index}
                variants={itemVariants}
                className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-purple-500/40 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-white">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-white">{member.name}</p>
                      <p className="text-xs text-white/50">{member.role || 'Member'}</p>
                    </div>
                  </div>
                </div>
                {member.email && (
                  <p className="text-xs text-white/40 truncate ml-13">
                    {member.email}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Section: Event & Achievement Details */}
      <motion.div
        variants={itemVariants}
        className="p-8 bg-gradient-to-br from-amber-500/10 to-amber-500/5 rounded-3xl border border-amber-500/20 backdrop-blur-sm hover:border-amber-500/40 transition-colors"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-amber-500/20 rounded-xl">
            <Award className="w-6 h-6 text-amber-400" />
          </div>
          <h3 className="text-2xl font-black uppercase tracking-tight">
            Achievement Details
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Event Name */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              Event Name
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
              <FileText className="w-5 h-5 text-amber-400/60" />
              <span className="text-lg font-semibold text-white">
                {certificate?.event?.name}
              </span>
            </div>
          </div>

          {/* Event Category */}
          {certificate?.event?.category && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
                Category
              </label>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                <Award className="w-5 h-5 text-amber-400/60" />
                <span className="text-lg font-semibold text-white capitalize">
                  {typeof certificate.event.category === 'object' 
                    ? certificate.event.category.name 
                    : certificate.event.category}
                </span>
              </div>
            </div>
          )}

          {/* Achievement Status */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              Achievement Status
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
              <Award className="w-5 h-5 text-amber-400/60" />
              <div>
                <span className="text-lg font-semibold text-white">
                  {certificate?.isWinner && certificate?.winnerRank <= 3
                    ? `Winner - ${
                        certificate.winnerRank === 1
                          ? '1st Place'
                          : certificate.winnerRank === 2
                          ? '2nd Place'
                          : '3rd Place'
                      }`
                    : certificate?.roundReached === 'final'
                    ? 'Finalist'
                    : `Reached ${certificate?.roundReached || 'N/A'}`}
                </span>
              </div>
            </div>
          </div>

          {/* Round Reached */}
          {!certificate?.isWinner && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
                Round Reached
              </label>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                <Award className="w-5 h-5 text-amber-400/60" />
                <span className="text-lg font-semibold text-white capitalize">
                  {certificate?.roundReached || 'N/A'}
                </span>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Section: Certificate & Authority Details */}
      <motion.div
        variants={itemVariants}
        className="p-8 bg-gradient-to-br from-green-500/10 to-green-500/5 rounded-3xl border border-green-500/20 backdrop-blur-sm hover:border-green-500/40 transition-colors"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-green-500/20 rounded-xl">
            <Shield className="w-6 h-6 text-green-400" />
          </div>
          <h3 className="text-2xl font-black uppercase tracking-tight">
            Certificate Authority & Details
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Certificate ID */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              Certificate ID
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10 font-mono">
              <Shield className="w-5 h-5 text-green-400/60 flex-shrink-0" />
              <span className="text-lg font-semibold text-white break-all">
                {certificate?.certificateId}
              </span>
            </div>
          </div>

          {/* Issued Date */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              Issued On
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
              <Calendar className="w-5 h-5 text-green-400/60" />
              <span className="text-lg font-semibold text-white">
                {formatDate(certificate?.createdAt)}
              </span>
            </div>
          </div>

          {/* Issuing Authority */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              Issuing Authority
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
              <Building className="w-5 h-5 text-green-400/60" />
              <span className="text-lg font-semibold text-white">
                Jnanagni 2K26 - Official Committee
              </span>
            </div>
          </div>

          {/* Verification Status */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">
              Verification Status
            </label>
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
              <span className="text-lg font-semibold text-white">
                ✓ Verified & Authentic
              </span>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
          <p className="text-sm text-white/70">
            <span className="font-bold text-white">Official Recognition: </span>
            This certificate is digitally verified and registered with Jnanagni 2K26 official database.
            Any organization can verify this certificate's authenticity using the Certificate ID.
          </p>
        </div>
      </motion.div>

      {/* Section: Additional Metadata */}
      {(certificate?.score || certificate?.feedback) && (
        <motion.div
          variants={itemVariants}
          className="p-8 bg-gradient-to-br from-blue-500/10 to-blue-500/5 rounded-3xl border border-blue-500/20 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tight">
              Additional Information
            </h3>
          </div>

          <div className="space-y-4">
            {certificate?.score && (
              <div>
                <label className="text-xs font-bold text-white/50 uppercase tracking-widest block mb-2">
                  Score
                </label>
                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                  <Award className="w-5 h-5 text-blue-400/60" />
                  <span className="text-lg font-semibold text-white">
                    {certificate.score} / 100
                  </span>
                </div>
              </div>
            )}

            {certificate?.feedback && (
              <div>
                <label className="text-xs font-bold text-white/50 uppercase tracking-widest block mb-2">
                  Feedback / Remarks
                </label>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <p className="text-white/80 leading-relaxed">
                    {certificate.feedback}
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
