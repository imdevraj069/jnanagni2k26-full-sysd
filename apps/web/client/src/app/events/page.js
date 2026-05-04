'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Code2, Bot, Gamepad2, Mic, Cpu, Trophy, Calendar, Users, MapPin, Clock, ChevronDown } from 'lucide-react';
import { eventsAPI, API_BASE_URL } from '@/lib/api';

function EventsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [events, setEvents] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreEvents, setHasMoreEvents] = useState(true);
  const EVENTS_PER_PAGE = 10;

  useEffect(() => {
    // Get category from URL parameter
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setActiveCategory(categoryParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setCurrentPage(1);
        setEvents([]);
        
        // Fetch categories
        const categoriesRes = await eventsAPI.getAllCategories();
        // Handle both formats: direct array or wrapped in { data }
        let categoriesData = [];
        if (Array.isArray(categoriesRes)) {
          categoriesData = categoriesRes;
        } else if (categoriesRes && categoriesRes.data) {
          categoriesData = categoriesRes.data;
        }
        setCategories(categoriesData);
        
        // Fetch first page of events based on active category
        let eventsRes;
        if (activeCategory === 'all') {
          eventsRes = await eventsAPI.getAllEvents({ page: 1, limit: EVENTS_PER_PAGE });
        } else {
          // Find category ID by slug
          const category = categoriesData?.find(cat => cat.slug === activeCategory);
          if (category) {
            eventsRes = await eventsAPI.getEventsByCategory(category._id, { page: 1, limit: EVENTS_PER_PAGE });
          } else {
            eventsRes = await eventsAPI.getAllEvents({ page: 1, limit: EVENTS_PER_PAGE });
          }
        }
        
        // Handle both formats for events
        let eventsData = [];
        if (Array.isArray(eventsRes)) {
          eventsData = eventsRes;
          setHasMoreEvents(eventsData.length === EVENTS_PER_PAGE);
        } else if (eventsRes && eventsRes.data) {
          eventsData = eventsRes.data;
          setHasMoreEvents(eventsRes.hasMore !== false && eventsData.length === EVENTS_PER_PAGE);
        }
        
        setEvents(eventsData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeCategory]);

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      
      let eventsRes;
      if (activeCategory === 'all') {
        eventsRes = await eventsAPI.getAllEvents({ page: nextPage, limit: EVENTS_PER_PAGE });
      } else {
        // Find category ID by slug
        const category = categories?.find(cat => cat.slug === activeCategory);
        if (category) {
          eventsRes = await eventsAPI.getEventsByCategory(category._id, { page: nextPage, limit: EVENTS_PER_PAGE });
        } else {
          eventsRes = await eventsAPI.getAllEvents({ page: nextPage, limit: EVENTS_PER_PAGE });
        }
      }
      
      // Handle both formats for events
      let newEventsData = [];
      if (Array.isArray(eventsRes)) {
        newEventsData = eventsRes;
        setHasMoreEvents(newEventsData.length === EVENTS_PER_PAGE);
      } else if (eventsRes && eventsRes.data) {
        newEventsData = eventsRes.data;
        setHasMoreEvents(eventsRes.hasMore !== false && newEventsData.length === EVENTS_PER_PAGE);
      }
      
      // Append new events to existing ones
      setEvents([...events, ...newEventsData]);
      setCurrentPage(nextPage);
    } catch (error) {
      console.error('Failed to load more events:', error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleCategoryChange = (categorySlug) => {
    setActiveCategory(categorySlug);
    if (categorySlug === 'all') {
      router.push('/events');
    } else {
      router.push(`/events?category=${categorySlug}`);
    }
  };

  // Icon mapping for categories
  const getCategoryIcon = (categoryName) => {
    const name = categoryName?.toLowerCase() || '';
    if (name.includes('cultural')) return Mic;
    if (name.includes('sport')) return Gamepad2;
    if (name.includes('technical') || name.includes('tech')) return Code2;
    if (name.includes('robot') || name.includes('ai')) return Bot;
    return Cpu;
  };

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-32 pb-20 px-6">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2070&auto=format&fit=crop" 
            alt="Events Background" 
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
            Our <span className="text-[#00F0FF]">Events</span>
          </h1>
          <div className="w-32 h-1 bg-[#00F0FF] mx-auto mb-8"></div>
          <p className="text-xl md:text-2xl text-gray-300 font-light">
            50+ Exciting Events Across Technical, Cultural & Sports Categories
          </p>
        </motion.div>
      </section>

      {/* Events Section with Tabs */}
      <section className="py-20 px-6 md:px-16 bg-[#050b14]">
        <div className="max-w-7xl mx-auto">
          {/* Category Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {/* All Events Tab */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCategoryChange('all')}
                className={`relative px-8 py-4 font-black uppercase tracking-wider text-lg transition-all ${
                  activeCategory === 'all'
                    ? 'bg-[#00F0FF] text-black'
                    : 'bg-gray-900/40 text-gray-300 border border-gray-700/30 hover:border-[#00F0FF]/50'
                }`}
              >
                <Trophy className="inline-block w-6 h-6 mr-2 mb-1" />
                All Events
                {activeCategory === 'all' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-[#00F0FF]"
                    style={{ boxShadow: '0 0 20px rgba(0,240,255,0.6)' }}
                  />
                )}
              </motion.button>

              {/* Dynamic Category Tabs */}
              {categories.map((category) => {
                const IconComponent = getCategoryIcon(category.name);
                return (
                  <motion.button
                    key={category._id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleCategoryChange(category.slug)}
                    className={`relative px-8 py-4 font-black uppercase tracking-wider text-lg transition-all ${
                      activeCategory === category.slug
                        ? 'bg-[#00F0FF] text-black'
                        : 'bg-gray-900/40 text-gray-300 border border-gray-700/30 hover:border-[#00F0FF]/50'
                    }`}
                  >
                    <IconComponent className="inline-block w-6 h-6 mr-2 mb-1" />
                    {category.name}
                    {activeCategory === category.slug && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-1 bg-[#00F0FF]"
                        style={{ boxShadow: '0 0 20px rgba(0,240,255,0.6)' }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Event Cards */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-white/60 mt-4">Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <p className="text-white/60 text-lg">No events available in this category</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {events.map((event, index) => (
                  <motion.div
                    key={event._id}
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ y: -10, borderColor: "rgba(0, 240, 255, 0.5)" }}
                    className="group relative bg-[#0b121e] border border-gray-800 overflow-hidden transition-all"
                  >
                    {/* Event Poster */}
                    {event.poster && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={`${API_BASE_URL}/${event.poster.replace(/^\/+/, '')}`}
                          alt={event.name}
                          crossOrigin="anonymous"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0b121e] to-transparent"></div>
                        
                        {/* Registration Status Badge */}
                        {event.isRegistrationOpen && (
                          <div className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                            Open
                          </div>
                        )}
                      </div>
                    )}

                    {/* Event Content */}
                    <div className="p-6">
                      {/* Category Badge */}
                      <span className="inline-block bg-[#00F0FF]/10 border border-[#00F0FF] text-[#00F0FF] text-xs font-bold px-3 py-1 rounded-full mb-3">
                        {event.category?.name || 'Event'}
                      </span>

                      <h3 className="text-2xl font-black text-white mb-3 group-hover:text-[#00F0FF] transition-colors">
                        {event.name}
                      </h3>

                      <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                        {event.description}
                      </p>

                      {/* Event Details */}
                      <div className="space-y-2 mb-4">
                        {event.venue && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <MapPin className="w-4 h-4 text-[#00F0FF]" />
                            <span>{event.venue}</span>
                          </div>
                        )}
                        
                        {event.date && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Calendar className="w-4 h-4 text-[#00F0FF]" />
                            <span>{new Date(event.date).toLocaleDateString()}</span>
                          </div>
                        )}

                        {event.time && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Clock className="w-4 h-4 text-[#00F0FF]" />
                            <span>{event.time}</span>
                          </div>
                        )}

                        {event.participationType && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Users className="w-4 h-4 text-[#00F0FF]" />
                            <span className="capitalize">{event.participationType}</span>
                            {event.participationType === 'group' && event.minTeamSize && event.maxTeamSize && (
                              <span className="text-xs">({event.minTeamSize}-{event.maxTeamSize} members)</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Prize */}
                      {event.prize && (
                        <div className="flex items-center justify-between mb-4 p-3 bg-gradient-to-r from-yellow-500/10 to-transparent border-l-2 border-yellow-500">
                          <span className="text-sm text-gray-400">Prize Pool</span>
                          <span className="text-xl font-black text-yellow-500">{event.prize}</span>
                        </div>
                      )}

                      {/* Action Button */}
                      <button
                        onClick={() => router.push(`/events/${event.slug}`)}
                        className="w-full bg-[#00F0FF] text-black font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-white transition-colors"
                      >
                        View Details
                      </button>
                    </div>

                    {/* Corner Accents */}
                    <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute bottom-0 right-0 h-6 w-[1px] bg-[#00F0FF] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* Load More Button */}
      {hasMoreEvents && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex justify-center py-12 px-6"
        >
          <button
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="relative group px-10 py-4 bg-[#00F0FF] text-black font-bold text-lg uppercase tracking-wider transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-[0_0_40px_rgba(0,240,255,0.5)]"
          >
            <div className="flex items-center gap-3">
              {isLoadingMore ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  Loading More...
                </>
              ) : (
                <>
                  Load More Events
                  <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                </>
              )}
            </div>
          </button>
        </motion.div>
      )}

      {/* Results Count */}
      {!isLoading && events.length > 0 && (
        <div className="text-center py-4 px-6 bg-[#050b14]">
          <p className="text-gray-400 text-sm">
            Showing {events.length} events {!hasMoreEvents && '(All events loaded)'}
          </p>
        </div>
      )}
    </>
  );
}

export default function Events() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="inline-block w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <EventsContent />
    </Suspense>
  );
}