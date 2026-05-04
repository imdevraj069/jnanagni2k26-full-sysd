'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TeamSection from '@/components/page-ui/TeamSection';

export default function Team() {
  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-32 pb-20 px-6">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070&auto=format&fit=crop" 
            alt="Team Background" 
            className="w-full h-full object-cover opacity-20 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050b14] via-[#050b14]/80 to-[#050b14]"></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center max-w-4xl"
        >
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-wider mb-6">
            Our <span className="text-[#00F0FF]">Team</span>
          </h1>
          <div className="w-32 h-1 bg-[#00F0FF] mx-auto mb-8"></div>
          <p className="text-xl md:text-2xl text-gray-300 font-light">
            Meet the brilliant minds organizing JÑĀNĀGNI
          </p>
        </motion.div>
      </section>

      {/* Team Section */}
      <TeamSection />

      <Footer />
    </>
  );
}
