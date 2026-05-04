'use client';

import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export default function TimelineSection({ openDay, toggleDay }) {
  return (
    <section id="timeline" className="py-24 bg-[#050b14] relative overflow-hidden">
      <div className="absolute inset-0 opacity-5" 
           style={{backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '30px 30px'}}>
      </div>

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-widest mb-4 text-white">
            Event <span className="text-[#00F0FF]">Timeline</span>
          </h2>
          <div className="w-24 h-1 bg-[#00F0FF] mx-auto"></div>
          <p className="text-center text-gray-400 mt-6">
            3 days of innovation, competition, and celebration
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* DAY 1 */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative border border-gray-700/50 overflow-hidden bg-gray-900/40 backdrop-blur-sm"
          >
            <div className="absolute top-0 left-0 w-6 h-[1px] bg-gray-600"></div>
            <div className="absolute top-0 left-0 h-6 w-[1px] bg-gray-600"></div>
            <div className="absolute top-0 right-0 w-6 h-[1px] bg-gray-600"></div>
            <div className="absolute top-0 right-0 h-6 w-[1px] bg-gray-600"></div>

            <button
              onClick={() => toggleDay(1)}
              className="relative z-10 w-full flex items-center justify-between p-6 md:p-8 hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#00F0FF] flex items-center justify-center font-black text-black text-xl">
                  1
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-black text-white font-[var(--font-rajdhani)] uppercase">Day 1</h3>
                  <p className="text-sm text-gray-400 font-mono">February 27, 2026</p>
                </div>
              </div>
              <ChevronDown 
                className={`w-6 h-6 text-[#00F0FF] transition-transform duration-300 ${openDay === 1 ? 'rotate-180' : ''}`}
              />
            </button>
            
            <div className={`overflow-hidden transition-all duration-300 ${openDay === 1 ? 'max-h-[500px]' : 'max-h-0'}`}>
              <div className="p-6 md:p-8 pt-0 space-y-6 border-t border-gray-700/30">
                {[
                  { time: '10:00 AM', title: 'Inauguration & Keynote', desc: 'Opening ceremony at the main auditorium followed by inspirational guest lectures from industry experts.' },
                  { time: '02:00 PM', title: 'Hackathon Begins', desc: '24-hour coding marathon kick-off. Teams start building their innovative prototypes and solutions.' },
                  { time: '05:00 PM', title: 'Technical Workshops', desc: 'Hands-on workshops and seminars on emerging technologies and industry trends.' }
                ].map((event, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-[#00F0FF] rounded-full mt-2" style={{boxShadow: '0 0 10px rgba(0,240,255,0.6)'}}></div>
                      {i < 2 && <div className="w-[2px] h-full bg-gradient-to-b from-[#00F0FF] to-transparent"></div>}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="text-[#00F0FF] font-mono text-xs mb-1 font-bold">{event.time}</div>
                      <h4 className="text-xl font-bold text-white mb-2 font-[var(--font-rajdhani)] uppercase">{event.title}</h4>
                      <p className="text-gray-400 text-sm">{event.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* DAY 2 */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative border border-gray-700/50 overflow-hidden bg-gray-900/40 backdrop-blur-sm"
          >
            <div className="absolute top-0 left-0 w-6 h-[1px] bg-gray-600"></div>
            <div className="absolute top-0 left-0 h-6 w-[1px] bg-gray-600"></div>
            <div className="absolute top-0 right-0 w-6 h-[1px] bg-gray-600"></div>
            <div className="absolute top-0 right-0 h-6 w-[1px] bg-gray-600"></div>

            <button
              onClick={() => toggleDay(2)}
              className="relative z-10 w-full flex items-center justify-between p-6 md:p-8 hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#00F0FF] flex items-center justify-center font-black text-black text-xl">
                  2
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-black text-white font-[var(--font-rajdhani)] uppercase">Day 2</h3>
                  <p className="text-sm text-gray-400 font-mono">February 28, 2026</p>
                </div>
              </div>
              <ChevronDown 
                className={`w-6 h-6 text-[#00F0FF] transition-transform duration-300 ${openDay === 2 ? 'rotate-180' : ''}`}
              />
            </button>
            
            <div className={`overflow-hidden transition-all duration-300 ${openDay === 2 ? 'max-h-[500px]' : 'max-h-0'}`}>
              <div className="p-6 md:p-8 pt-0 space-y-6 border-t border-gray-700/30">
                {[
                  { time: '10:00 AM', title: 'RoboWars & Gaming Tournaments', desc: 'Intense elimination rounds for robotics battles and esports tournaments across multiple gaming titles.' },
                  { time: '03:00 PM', title: 'Sports Events', desc: 'Various sports competitions including cricket, football, and athletics events.' },
                  { time: '07:00 PM', title: 'Cultural Night', desc: 'Evening filled with mesmerizing performances, music, dance, and entertainment showcasing diverse talents.' }
                ].map((event, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-[#00F0FF] rounded-full mt-2" style={{boxShadow: '0 0 10px rgba(0,240,255,0.6)'}}></div>
                      {i < 2 && <div className="w-[2px] h-full bg-gradient-to-b from-[#00F0FF] to-transparent"></div>}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="text-[#00F0FF] font-mono text-xs mb-1 font-bold">{event.time}</div>
                      <h4 className="text-xl font-bold text-white mb-2 font-[var(--font-rajdhani)] uppercase">{event.title}</h4>
                      <p className="text-gray-400 text-sm">{event.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* DAY 3 */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative border border-[#00F0FF]/50 overflow-hidden bg-gradient-to-br from-[#00F0FF]/5 to-transparent backdrop-blur-sm"
          >
            <div className="absolute top-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>

            <button
              onClick={() => toggleDay(3)}
              className="relative z-10 w-full flex items-center justify-between p-6 md:p-8 hover:bg-[#00F0FF]/5 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#00F0FF] flex items-center justify-center font-black text-black text-xl">
                  3
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-black text-white font-[var(--font-rajdhani)] uppercase">Day 3</h3>
                  <p className="text-sm text-gray-400 font-mono">March 1, 2026</p>
                </div>
              </div>
              <ChevronDown 
                className={`w-6 h-6 text-[#00F0FF] transition-transform duration-300 ${openDay === 3 ? 'rotate-180' : ''}`}
              />
            </button>
            
            <div className={`overflow-hidden transition-all duration-300 ${openDay === 3 ? 'max-h-[500px]' : 'max-h-0'}`}>
              <div className="p-6 md:p-8 pt-0 space-y-6 border-t border-[#00F0FF]/30">
                {[
                  { time: '10:00 AM', title: 'Finals & Competitions', desc: 'Final rounds of all major competitions including hackathon presentations and gaming championships.' },
                  { time: '04:00 PM', title: 'Prize Distribution', desc: 'Award ceremony recognizing winners and participants across all event categories.' },
                  { time: '06:00 PM', title: 'Closing Ceremony', desc: 'Grand finale with performances and farewell celebration marking the end of JÑĀNĀGNI 2026.' }
                ].map((event, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-[#00F0FF] rounded-full mt-2" style={{boxShadow: '0 0 10px rgba(0,240,255,0.6)'}}></div>
                      {i < 2 && <div className="w-[2px] h-full bg-gradient-to-b from-[#00F0FF] to-transparent"></div>}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="text-[#00F0FF] font-mono text-xs mb-1 font-bold">{event.time}</div>
                      <h4 className="text-xl font-bold text-white mb-2 font-[var(--font-rajdhani)] uppercase">{event.title}</h4>
                      <p className="text-gray-400 text-sm">{event.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
