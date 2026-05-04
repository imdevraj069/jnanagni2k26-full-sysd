'use client';

import { motion } from 'framer-motion';
import { Code2, Bot, Gamepad2, Mic, Cpu } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

// Icon mapping for categories
const getCategoryIcon = (categoryName) => {
  const name = categoryName?.toLowerCase() || '';
  if (name.includes('cultural')) return Mic;
  if (name.includes('sport')) return Gamepad2;
  if (name.includes('technical') || name.includes('tech')) return Code2;
  if (name.includes('robot') || name.includes('ai')) return Bot;
  return Cpu;
};

export default function CategoriesSection({ categories, isLoading, onCategoryClick }) {
  return (
    <section id="events" className="relative w-full py-24 px-6 md:px-16 bg-[#050b14]">
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-20"
      >
        <h2 className="text-4xl md:text-5xl font-black uppercase tracking-widest mb-4">
          Event <span className="text-[#00F0FF]">Categories</span>
        </h2>
        <div className="w-24 h-1 bg-[#00F0FF] mx-auto"></div>
        <p className="text-center text-gray-400 mt-6 mb-16 max-w-2xl mx-auto">
          Explore a diverse range of events designed to ignite your passion, challenge your skills, and celebrate talent across various domains  
        </p>
      </motion.div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-white/60 mt-4">Loading categories...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-12 bg-gray-900/20 border border-gray-800 rounded-lg max-w-2xl mx-auto">
          <div className="text-6xl mb-4">🔌</div>
          <p className="text-white/80 text-lg font-bold mb-2">No categories available</p>
          <p className="text-white/60 text-sm mb-4">Please ensure the backend API is running</p>
          <div className="bg-black/40 border border-gray-700 p-4 rounded text-left max-w-md mx-auto">
            <p className="text-xs text-gray-400 mb-2">Backend URL:</p>
            <code className="text-[#00F0FF] text-sm break-all">{API_BASE_URL}/api/v1/events/categories</code>
            <p className="text-xs text-gray-500 mt-3">Check browser console (F12) for error details</p>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category, index) => {
            const IconComponent = getCategoryIcon(category.name);
            
            return (
              <motion.div 
                key={category._id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10, borderColor: "rgba(0, 240, 255, 0.5)" }}
                onClick={() => onCategoryClick(category.slug)}
                className="group relative bg-[#0b121e] border border-gray-800 overflow-hidden transition-all duration-300 cursor-pointer"
              >
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute top-0 right-0 w-6 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute top-0 right-0 h-6 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>

                {/* Category Banner Image */}
                {category.banner ? (
                  <div className="relative h-48 overflow-hidden bg-gray-900">
                    <img 
                      src={`${API_BASE_URL}/${category.banner.replace(/^\/+/, '')}`} 
                      alt={category.name}
                      crossOrigin="anonymous"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        console.error('Failed to load banner:', `${API_BASE_URL}/${category.banner.replace(/^\/+/, '')}`);
                        e.target.parentElement.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-[#00F0FF]/20 to-[#00A0B0]/20 flex items-center justify-center"><svg class="w-20 h-20 text-[#00F0FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>`;
                      }}
                      onLoad={() => {
                        console.log('Banner loaded:', category.name, `${API_BASE_URL}/${category.banner.replace(/^\/+/, '')}`);
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b121e] via-[#0b121e]/50 to-transparent"></div>
                  </div>
                ) : (
                  <div className="relative h-48 bg-gradient-to-br from-[#00F0FF]/20 to-[#00A0B0]/20 flex items-center justify-center">
                    <IconComponent className="w-20 h-20 text-[#00F0FF]" />
                  </div>
                )}

                {/* Category Content */}
                <div className="p-10 flex flex-col items-center text-center gap-6">
                  {/* Category Name */}
                  <h3 className="text-3xl font-black font-[var(--font-rajdhani)] uppercase text-[#00F0FF]">
                    {category.name}
                  </h3>

                  {/* Category Description */}
                  <p className="text-gray-400 text-base leading-relaxed">
                    {category.description || 'Explore amazing events in this category'}
                  </p>

                  {/* Lead Info */}
                  {category.lead && (
                    <div className="mt-2 text-sm text-gray-500">
                      <p>Lead: {category.lead.name}</p>
                    </div>
                  )}

                  {/* View Events Button */}
                  <button className="mt-auto px-6 py-2 bg-[#00F0FF]/10 border border-[#00F0FF] text-[#00F0FF] font-bold text-sm uppercase tracking-wider hover:bg-[#00F0FF] hover:text-black transition-all">
                    View Events
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
