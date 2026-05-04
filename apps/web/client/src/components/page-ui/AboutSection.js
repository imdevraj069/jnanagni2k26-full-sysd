'use client';

import { motion } from 'framer-motion';

export default function AboutSection() {
  return (
    <section id="about" className="relative w-full bg-[#050b14] py-20 px-6 md:px-16 overflow-hidden">
      <div className="absolute right-0 top-20 w-1/3 h-[500px] bg-[#00F0FF]/5 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* HUD Frame */}
        <div className="relative border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-8 md:p-12">
          {/* Corner Accents */}
          <div className="absolute top-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
          <div className="absolute top-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
          <div className="absolute top-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
          <div className="absolute top-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>
          <div className="absolute bottom-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
          <div className="absolute bottom-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
          <div className="absolute bottom-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
          <div className="absolute bottom-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -100 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <h2 className="text-5xl md:text-6xl font-black uppercase tracking-tighter leading-none">
                What is <br />
                <span className="text-[#00F0FF]">JNANAGNI?</span>
              </h2>
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-gray-300 text-base md:text-lg leading-relaxed font-light"
              >
                It is a 3-day Techno-Cultural event which attracts participants from various colleges across the region. The fest features a wide range of events, including technical competitions, cultural performances, workshops, seminars, and sports activities.
              </motion.p>
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-gray-300 text-base md:text-lg leading-relaxed font-light"
              >
                The technical competitions include coding challenges, hackathons, robotics competitions, and gaming events. There are also cultural events such as music and dance performances, and talent shows.
              </motion.p>
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="text-gray-300 text-base md:text-lg leading-relaxed font-light"
              >
                JÑĀNĀGNI is known for its lively and energetic atmosphere, with participants from different colleges showcasing their talents and engaging in friendly competition. The fest provides a platform for students to showcase their skills and creativity and helps to foster a sense of community and collaboration among participants.
              </motion.p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 100 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8 }}
              className="relative h-full flex justify-center items-center"
            >
              <div className="relative w-full aspect-video overflow-hidden border border-[#00F0FF]/50 bg-gray-900" style={{boxShadow: '0 0 30px rgba(0,240,255,0.3)'}}>
                <video 
                  className="w-full h-full object-cover" 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                >
                  <source src="/intro.webm" type="video/webm" />
                  Your browser does not support the video tag.
                </video>
                
                <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-sm border border-[#00F0FF]/30 px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 animate-pulse"></div>
                    <span className="text-xs text-white font-bold uppercase tracking-wider">Live Highlights</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
