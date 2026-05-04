'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Target, Users, Zap, Award } from 'lucide-react';

export default function About() {
  const router = useRouter();

  const handleTeamClick = () => {
    router.push('/team');
  };

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-32 pb-20 px-6">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format&fit=crop" 
            alt="About Background" 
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
            About <span className="text-[#00F0FF]">JÑĀNĀGNI</span>
          </h1>
          <div className="w-32 h-1 bg-[#00F0FF] mx-auto mb-8"></div>
          <p className="text-xl md:text-2xl text-gray-300 font-light">
            Igniting the Fire of Knowledge Through Innovation and Creativity
          </p>
        </motion.div>
      </section>

      {/* Main Content */}
      <section className="py-20 px-6 md:px-16 bg-[#050b14]">
        <div className="max-w-7xl mx-auto">
          {/* Story Section */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-24"
          >
            <h2 className="text-4xl md:text-5xl font-black uppercase mb-8">
              Our <span className="text-[#00F0FF]">Story</span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6 text-gray-300 text-lg leading-relaxed">
                <p>
                  JÑĀNĀGNI, derived from Sanskrit meaning "Fire of Knowledge," is the annual techno-cultural fest of the Faculty of Engineering & Technology at Gurukula Kangri (Deemed to be University), Haridwar.
                </p>
                <p>
                  Since its inception, JÑĀNĀGNI has been a melting pot of innovation, creativity, and talent, bringing together thousands of students from across the region to celebrate the fusion of technology and culture.
                </p>
                <p>
                  What started as a small college fest has evolved into one of Uttarakhand's most anticipated events, featuring cutting-edge technical competitions, vibrant cultural performances, and engaging workshops that inspire the next generation of innovators and leaders.
                </p>
              </div>
              <div className="relative">
                <div className="relative border border-[#00F0FF]/50 bg-gray-900/40 backdrop-blur-sm p-4">
                  <div className="absolute top-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute top-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute top-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute top-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>
                  <img 
                    src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=2070&auto=format&fit=crop" 
                    alt="Event" 
                    className="w-full h-auto"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Vision & Mission */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24"
          >
            <div className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-8">
              <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF]"></div>
              <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF]"></div>
              <Target className="w-12 h-12 text-[#00F0FF] mb-4" />
              <h3 className="text-2xl font-black uppercase text-[#00F0FF] mb-4">Our Vision</h3>
              <p className="text-gray-300 leading-relaxed">
                To create a platform that empowers students to explore, innovate, and showcase their talents while fostering a spirit of healthy competition and collaboration across disciplines.
              </p>
            </div>
            <div className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-8 relative">
              <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF]"></div>
              <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF]"></div>
              <Zap className="w-12 h-12 text-[#00F0FF] mb-4" />
              <h3 className="text-2xl font-black uppercase text-[#00F0FF] mb-4">Our Mission</h3>
              <p className="text-gray-300 leading-relaxed">
                To organize a world-class fest that bridges the gap between theoretical knowledge and practical application, inspiring students to push boundaries and achieve excellence.
              </p>
            </div>
          </motion.div>

          {/* Stats Section */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-24"
          >
            <h2 className="text-4xl md:text-5xl font-black uppercase mb-12 text-center">
              JÑĀNĀGNI in <span className="text-[#00F0FF]">Numbers</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-8 text-center"
              >
                <div className="text-5xl font-black text-[#00F0FF] mb-2">50+</div>
                <div className="text-gray-400 uppercase text-sm tracking-wider">Events</div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-8 text-center"
              >
                <div className="text-5xl font-black text-[#00F0FF] mb-2">5000+</div>
                <div className="text-gray-400 uppercase text-sm tracking-wider">Participants</div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-8 text-center"
              >
                <div className="text-5xl font-black text-[#00F0FF] mb-2">100+</div>
                <div className="text-gray-400 uppercase text-sm tracking-wider">Colleges</div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-8 text-center"
              >
                <div className="text-5xl font-black text-[#00F0FF] mb-2">3</div>
                <div className="text-gray-400 uppercase text-sm tracking-wider">Days</div>
              </motion.div>
            </div>
          </motion.div>

          {/* Team Section */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <Users className="w-16 h-16 text-[#00F0FF] mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-black uppercase mb-6">
              Organized by <span className="text-[#00F0FF]">Students</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              JÑĀNĀGNI is entirely organized and managed by dedicated students who work tirelessly to ensure an unforgettable experience for all participants.
            </p>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleTeamClick}
              className="bg-[#00F0FF] text-black font-bold text-lg uppercase tracking-wider px-10 py-4 hover:bg-white transition-colors clip-chamfer" 
              style={{boxShadow: '0 0 30px rgba(0,240,255,0.4)'}}
            >
              Meet the Team
            </motion.button>
          </motion.div>
        </div>
      </section>

      <Footer />
    </>
  );
}
