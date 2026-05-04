'use client';

import { motion } from 'framer-motion';
import { Github, Linkedin, Instagram, Mail } from 'lucide-react';
import { teamMembers } from '@/data/teamMembers';

export default function TeamSection() {
  return (
    <section className="relative w-full bg-[#050b14] py-20 px-6 md:px-16 overflow-hidden">
      <div className="absolute right-0 top-20 w-1/3 h-[500px] bg-[#00F0FF]/5 blur-[100px] rounded-full pointer-events-none"></div>
      <div className="absolute left-0 bottom-20 w-1/3 h-[500px] bg-[#00F0FF]/5 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-4">
            Meet Our <span className="text-[#00F0FF]">Team</span>
          </h2>
          <div className="w-32 h-1 bg-[#00F0FF] mx-auto mb-6"></div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            The talented individuals behind JÑĀNĀGNI who work tirelessly to make this event unforgettable
          </p>
        </motion.div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {teamMembers.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative"
            >
              {/* Card Container */}
              <div className="relative border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm overflow-hidden hover:border-[#00F0FF]/50 transition-all duration-300">
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-4 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute top-0 left-0 h-4 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute top-0 right-0 w-4 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute top-0 right-0 h-4 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 w-4 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 h-4 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 right-0 w-4 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 right-0 h-4 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {/* Image Container */}
                <div className="relative w-full h-64 overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-1">{member.name}</h3>
                  <p className="text-[#00F0FF] text-sm font-semibold uppercase tracking-wider mb-4">{member.role}</p>

                  {/* Social Links */}
                  <div className="flex gap-3 pt-4 border-t border-gray-700/30">
                    <motion.a
                      href={member.social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.2, color: '#00F0FF' }}
                      className="text-gray-400 hover:text-[#00F0FF] transition-colors"
                      title="GitHub"
                    >
                      <Github size={18} />
                    </motion.a>
                    <motion.a
                      href={member.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.2, color: '#00F0FF' }}
                      className="text-gray-400 hover:text-[#00F0FF] transition-colors"
                      title="LinkedIn"
                    >
                      <Linkedin size={18} />
                    </motion.a>
                    <motion.a
                      href={member.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.2, color: '#00F0FF' }}
                      className="text-gray-400 hover:text-[#00F0FF] transition-colors"
                      title="Instagram"
                    >
                      <Instagram size={18} />
                    </motion.a>
                    <motion.a
                      href={`mailto:${member.social.email}`}
                      whileHover={{ scale: 1.2, color: '#00F0FF' }}
                      className="text-gray-400 hover:text-[#00F0FF] transition-colors"
                      title="Email"
                    >
                      <Mail size={18} />
                    </motion.a>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
