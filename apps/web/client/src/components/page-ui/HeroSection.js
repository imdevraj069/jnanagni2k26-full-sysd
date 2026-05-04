'use client';

import { motion } from 'framer-motion';

export default function HeroSection({ timeLeft }) {
  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/hero-bg.jpg" 
          alt="Technology Background" 
          className="w-full h-full object-cover opacity-30 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050b14] via-[#050b14]/80 to-transparent"></div>
        <div className="absolute inset-0 opacity-20" 
             style={{backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '50px 50px'}}>
        </div>
      </div>

      {/* HUD Frame */}
      <div className="absolute inset-2 sm:inset-4 md:inset-8 z-10 pointer-events-none border-x border-gray-700/30">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gray-700/50"></div>
        <div className="absolute top-0 left-0 w-4 sm:w-6 md:w-8 h-[1px] bg-[#00F0FF]"></div>
        <div className="absolute top-0 left-0 h-4 sm:h-6 md:h-8 w-[1px] bg-[#00F0FF]"></div>
        <div className="absolute top-0 right-0 w-4 sm:w-6 md:w-8 h-[1px] bg-[#00F0FF]"></div>
        <div className="absolute top-0 right-0 h-4 sm:h-6 md:h-8 w-[1px] bg-[#00F0FF]"></div>

        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gray-700/50"></div>
        <div className="absolute bottom-0 left-0 w-4 sm:w-6 md:w-8 h-[1px] bg-[#00F0FF]"></div>
        <div className="absolute bottom-0 left-0 h-4 sm:h-6 md:h-8 w-[1px] bg-[#00F0FF]"></div>
        <div className="absolute bottom-0 right-0 w-4 sm:w-6 md:w-8 h-[1px] bg-[#00F0FF]"></div>
        <div className="absolute bottom-0 right-0 h-4 sm:h-6 md:h-8 w-[1px] bg-[#00F0FF]"></div>
        
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-32 sm:w-40 md:w-48 h-4 sm:h-5 md:h-6 border-b border-l border-r border-gray-700/50 bg-[#050b14]/50 hidden sm:flex justify-center items-center gap-2">
          <div className="w-1 h-1 bg-[#00F0FF] rounded-full animate-pulse"></div>
          <div className="w-1 h-1 bg-[#00F0FF] rounded-full animate-pulse delay-75"></div>
          <div className="w-1 h-1 bg-[#00F0FF] rounded-full animate-pulse delay-150"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-20 flex flex-col h-full px-4 py-8 md:px-16 md:py-12 my-auto">
        {/* Hero Content */}
        <main className="flex-1 flex flex-col justify-center items-center text-center relative my-8 md:my-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-6 md:mb-8"
          >
            <img 
              src="/logo.webp" 
              alt="JNANAGNI Logo" 
              className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 object-contain drop-shadow-[0_0_30px_rgba(0,240,255,0.6)] bg-[#050b14] rounded-full bg-white p-4"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </motion.div>

          {/* University Name */}
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gray-400 text-xs sm:text-sm md:text-base uppercase tracking-widest mb-6 font-[var(--font-rajdhani)] px-4"
          >
            Faculty of Engineering & Technology (FET) <br className="hidden sm:block" />
            <span className="sm:hidden">GKV, </span>
            Gurukula Kangri (Deemed to be University) (GKV)
          </motion.p>

          {/* Main Title */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="mb-8 md:mb-12 px-4"
          >
            <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black uppercase leading-none tracking-tighter text-white">
              <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">JÑĀN</span>
              <span className="bg-gradient-to-r from-[#00F0FF] to-[#00A0B0] bg-clip-text text-transparent">ĀGNI</span>
            </h1>
            <p className="text-[#00F0FF] text-sm sm:text-base md:text-lg uppercase tracking-[0.5em] font-[var(--font-rajdhani)] mt-4">2 0 2 6</p>
          </motion.div>

          {/* Countdown Timer */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-8 mb-8 md:mb-12 px-4"
          >
            {[
              { label: 'Days', value: timeLeft.days },
              { label: 'Hours', value: timeLeft.hours },
              { label: 'Minutes', value: timeLeft.minutes },
              { label: 'Seconds', value: timeLeft.seconds }
            ].map((item, index) => (
              <div key={item.label} className="relative">
                <div className="bg-gray-900/80 backdrop-blur-md border border-gray-700/50 p-2 sm:p-4 md:p-6">
                  <div className="absolute top-0 left-0 w-2 sm:w-3 h-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute top-0 left-0 h-2 sm:h-3 w-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute bottom-0 right-0 w-2 sm:w-3 h-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute bottom-0 right-0 h-2 sm:h-3 w-[1px] bg-[#00F0FF]"></div>
                  
                  <div className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-[#00F0FF] font-mono tabular-nums">
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="text-xs sm:text-sm md:text-base uppercase text-gray-500 mt-1 md:mt-2 tracking-wider font-[var(--font-rajdhani)]">
                    {item.label}
                  </div>
                </div>
              </div>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 sm:gap-6 px-4"
          >
            <motion.a
              href="#events"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[#00F0FF] text-black font-bold text-sm sm:text-base uppercase tracking-wider px-6 sm:px-8 py-3 sm:py-4 hover:bg-white transition-all duration-300 clip-chamfer relative overflow-hidden group"
              style={{boxShadow: '0 0 30px rgba(0,240,255,0.4)'}}
            >
              <span className="relative z-10">Explore Events</span>
              <div className="absolute inset-0 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
            </motion.a>

            <motion.a
              href="#about"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="border-2 border-[#00F0FF] text-[#00F0FF] font-bold text-sm sm:text-base uppercase tracking-wider px-6 sm:px-8 py-3 sm:py-4 hover:bg-[#00F0FF] hover:text-black transition-all duration-300 clip-chamfer"
            >
              <span className="relative z-10">Learn More</span>
            </motion.a>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
