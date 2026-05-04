'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroSection from '@/components/page-ui/HeroSection';
import AboutSection from '@/components/page-ui/AboutSection';
import CategoriesSection from '@/components/page-ui/CategoriesSection';
import TimelineSection from '@/components/page-ui/TimelineSection';
import { eventsAPI } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const [openDay, setOpenDay] = useState(null);

  const toggleDay = (day) => {
    setOpenDay(openDay === day ? null : day);
  };

  // Countdown timer effect
  useEffect(() => {
    const eventDate = new Date('2026-02-27T00:00:00').getTime();
    
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = eventDate - now;

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const response = await eventsAPI.getAllCategories();
        
        // Handle both formats: direct array or wrapped in { data }
        let categoriesData = [];
        if (Array.isArray(response)) {
          categoriesData = response;
        } else if (response && response.data) {
          categoriesData = response.data;
        }
        setCategories(categoriesData);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        console.error('Error details:', error.message);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Handle category click
  const handleCategoryClick = (categorySlug) => {
    router.push(`/events?category=${categorySlug}`);
  };

  return (
    <>
      <Navbar />
      <HeroSection timeLeft={timeLeft} />
      <AboutSection />
      <CategoriesSection 
        categories={categories}
        isLoading={isLoadingCategories}
        onCategoryClick={handleCategoryClick}
      />
      <TimelineSection openDay={openDay} toggleDay={toggleDay} />
      
      {/* Glimpses of JNANAGNI - Photo Gallery */}
      <section className="py-20 px-6 md:px-16 bg-[#050b14]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black uppercase mb-4">
              Glimpses of <span className="text-[#00F0FF]">JÑĀNĀGNI</span>
            </h2>
            <div className="w-32 h-1 bg-[#00F0FF] mx-auto mb-6"></div>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Relive the moments from our previous editions filled with energy, creativity, and innovation
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((num) => (
              <div
                key={num}
                className="relative overflow-hidden border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm group"
              >
                <div className="absolute top-0 left-0 w-4 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute top-0 left-0 h-4 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <img 
                  src={`/photos/${num}.jpg`}
                  alt={`Event ${num}`}
                  className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 md:px-16 bg-gradient-to-br from-[#050b14] via-gray-900 to-[#050b14]">
        <div className="max-w-4xl mx-auto">
          <div className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-12 relative">
            <div className="absolute top-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>

            <div className="text-center space-y-6">
              <h2 className="text-4xl md:text-5xl font-black uppercase">
                Get Your <span className="text-[#00F0FF]">Pass</span>
              </h2>
              
              <p className="text-gray-300 text-lg">
                Join us for 3 days of innovation, culture, and competition
              </p>

              <div className="py-6">
                <div className="text-center">
                  <div className="text-sm text-gray-400 uppercase tracking-wider mb-3">Event Pass</div>
                  <div className="text-2xl md:text-3xl font-bold text-gray-500 line-through mb-2">₹2500</div>
                  <div className="text-5xl md:text-6xl font-black text-[#00F0FF]">₹1000</div>
                  <div className="text-xs text-green-400 mt-2 font-semibold">Save ₹1500 (60% OFF)</div>
                </div>
              </div>

              <button 
                className="bg-[#00F0FF] text-black font-bold text-lg uppercase tracking-wider px-12 py-4 hover:bg-white transition-colors clip-chamfer mx-auto"
                style={{boxShadow: '0 0 30px rgba(0,240,255,0.4)'}}
              >
                Register Now
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}