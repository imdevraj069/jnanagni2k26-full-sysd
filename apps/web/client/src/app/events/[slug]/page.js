'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  Calendar, Clock, MapPin, Users, Trophy, FileText, 
  ArrowLeft, UserPlus, Download, ExternalLink, Mail, Phone, Heart, Check, AlertCircle, MessageCircle
} from 'lucide-react';
import { eventsAPI, API_BASE_URL } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';
import useRegistrationStore from '@/store/useRegistrationStore';
import EventRegistrationModal from '@/components/EventRegistrationModal';
import VolunteerForm from '@/components/VolunteerForm';
import LoginModal from '@/components/LoginModal';
import PaymentModal from '@/components/PaymentModal';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { isRegisteredForEvent, isVolunteerForEvent, getRegistrationForEvent, getVolunteerRequestForEvent } = useRegistrationStore();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showVolunteerForm, setShowVolunteerForm] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setIsLoading(true);
        const response = await eventsAPI.getEventBySlug(params.slug);
        
        // Handle both formats
        let eventData = null;
        if (response && response.data) {
          eventData = response.data;
        } else if (response) {
          eventData = response;
        }
        
        setEvent(eventData);
      } catch (err) {
        console.error('Failed to fetch event:', err);
        setError('Failed to load event details');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.slug) {
      fetchEvent();
    }
  }, [params.slug]);

  // Check registration status
  const isUserRegistered = isRegisteredForEvent(event?._id);
  const userRegistration = getRegistrationForEvent(event?._id);
  const isUserVolunteer = isVolunteerForEvent(event?._id);
  const userVolunteerRequest = getVolunteerRequestForEvent(event?._id);

  const handleRegister = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    // Check if event requires a pass
    if (event?.requiredPass) {
      // Event requires a pass - check payment/pass status
      if (user?.paymentStatus !== 'verified') {
        setShowPaymentModal(true);
        return;
      }
    }
    // If event doesn't require a pass, skip payment check and proceed to registration

    setShowRegistrationModal(true);
  };

  const handleVolunteer = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    setShowVolunteerForm(true);
  };

  const getRegistrationButtonContent = () => {
    if (!isAuthenticated) {
      return 'Login to Register';
    }

    if (isUserRegistered) {
      return (
        <div className="flex items-center justify-center gap-2">
          <Check className="w-4 h-4" />
          Already Registered
        </div>
      );
    }

    if (user?.paymentStatus !== 'verified') {
      return 'Payment Required';
    }

    return event?.isRegistrationOpen ? 'Register Now' : 'Registration Closed';
  };

  const getRegistrationButtonState = () => {
    if (!event?.isRegistrationOpen) {
      return {
        disabled: true,
        className: 'bg-gray-700 text-gray-500 cursor-not-allowed'
      };
    }

    if (!isAuthenticated) {
      return {
        disabled: false,
        className: 'bg-[#00F0FF] text-black hover:bg-white'
      };
    }

    if (isUserRegistered) {
      return {
        disabled: true,
        className: 'bg-green-600/30 text-green-400 border border-green-500 cursor-not-allowed'
      };
    }

    if (user?.paymentStatus !== 'verified') {
      return {
        disabled: true,
        className: 'bg-yellow-600/30 text-yellow-400 border border-yellow-500 cursor-not-allowed'
      };
    }

    return {
      disabled: false,
      className: 'bg-[#00F0FF] text-black hover:bg-white'
    };
  };

  const registrationButtonState = getRegistrationButtonState();

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-[#050b14]">
          <div className="text-center">
            <div className="inline-block w-16 h-16 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-white/60 mt-4 text-lg">Loading event details...</p>
          </div>
        </div>
      </>
    );
  }

  if (error || !event) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-[#050b14]">
          <div className="text-center max-w-md">
            <Trophy className="w-20 h-20 text-white/20 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Event Not Found</h2>
            <p className="text-gray-400 mb-6">{error || 'The event you are looking for does not exist.'}</p>
            <button
              onClick={() => router.push('/events')}
              className="bg-[#00F0FF] text-black font-bold px-6 py-3 uppercase tracking-wider hover:bg-white transition-all"
            >
              Back to Events
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      
      {/* Hero Section with Event Banner */}
      <section className="relative min-h-[70vh] flex items-end overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          {event.poster ? (
            <img 
              src={`${API_BASE_URL}/${event.poster.replace(/^\/+/, '')}`}
              alt={event.name}
              crossOrigin="anonymous"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format&fit=crop';
              }}
            />
          ) : (
            <img 
              src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format&fit=crop"
              alt="Event Background"
              className="w-full h-full object-cover opacity-40"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050b14] via-[#050b14]/80 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 w-full px-6 md:px-16 pb-12 pt-32">
          <div className="max-w-7xl mx-auto">
            {/* Back Button */}
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-400 hover:text-[#00F0FF] mb-8 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Events</span>
            </motion.button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Event Info */}
              <div className="lg:col-span-2">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  {/* Category Badge */}
                  {event.category && (
                    <span className="inline-block bg-[#00F0FF]/10 border border-[#00F0FF] text-[#00F0FF] text-sm font-bold px-4 py-2 rounded-full mb-4">
                      {event.category.name}
                    </span>
                  )}

                  {/* Event Title */}
                  <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tight text-white mb-6">
                    {event.name}
                  </h1>

                  {/* Quick Info */}
                  <div className="flex flex-wrap gap-6 text-gray-300">
                    {event.date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#00F0FF]" />
                        <span>{new Date(event.date).toLocaleDateString('en-US', { 
                          month: 'long', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}</span>
                      </div>
                    )}
                    {event.time && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-[#00F0FF]" />
                        <span>{event.time}</span>
                      </div>
                    )}
                    {event.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-[#00F0FF]" />
                        <span>{event.venue}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>

              {/* Registration Card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="lg:col-span-1"
              >
                <div className="bg-gray-900/60 backdrop-blur-md border border-gray-700 p-6 relative">
                  {/* Corner Accents */}
                  <div className="absolute top-0 left-0 w-8 h-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute top-0 left-0 h-8 w-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute top-0 right-0 w-8 h-[1px] bg-[#00F0FF]"></div>
                  <div className="absolute top-0 right-0 h-8 w-[1px] bg-[#00F0FF]"></div>

                  <div className="space-y-4">
                    {event.isRegistrationOpen ? (
                      <div className="bg-green-500/10 border border-green-500 text-green-500 px-4 py-2 text-center font-bold uppercase text-sm">
                        Registration Open
                      </div>
                    ) : (
                      <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-2 text-center font-bold uppercase text-sm">
                        Registration Closed
                      </div>
                    )}

                    {event.prize ? (
                      <div className="text-center py-4">
                        <Trophy className="w-8 h-8 text-[#00F0FF] mx-auto mb-2" />
                        <p className="text-gray-400 text-sm mb-1">Prize Pool</p>
                        <p className="text-3xl font-black text-[#00F0FF]">{event.prize}</p>
                      </div>
                    ) : null}

                    {event.participationType ? (
                      <div className="border-t border-gray-700 pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm">Team Type</span>
                          <span className="text-white font-bold uppercase text-sm">
                            {event.participationType}
                          </span>
                        </div>
                        {event.participationType === 'group' && (
                          <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Users className="w-4 h-4" />
                            <span>
                              {event.minTeamSize} - {event.maxTeamSize} members
                            </span>
                          </div>
                        )}
                      </div>
                    ) : null}

                    {event.maxRegistrations ? (
                      <div className="border-t border-gray-700 pt-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-sm">Max Teams</span>
                          <span className="text-white font-bold">{event.maxRegistrations}</span>
                        </div>
                      </div>
                    ) : null}

                    {/* Registration Button */}
                    <button
                      onClick={handleRegister}
                      disabled={registrationButtonState.disabled}
                      className={`w-full py-4 font-bold uppercase tracking-wider transition-all ${registrationButtonState.className}`}
                    >
                      {getRegistrationButtonContent()}
                    </button>

                    {/* Payment Status Warning */}
                    {isAuthenticated && user?.paymentStatus !== 'verified' && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-yellow-500/10 border border-yellow-500 rounded p-4 space-y-3"
                      >
                        <div className="flex items-center gap-2 text-yellow-500">
                          <AlertCircle className="w-5 h-5" />
                          <span className="font-bold text-sm">Payment Not Verified</span>
                        </div>
                        <p className="text-yellow-500/80 text-xs">
                          Your payment is pending verification. Please complete payment or request verification.
                        </p>
                        <button
                          onClick={() => setShowPaymentModal(true)}
                          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded flex items-center justify-center gap-2 transition-colors text-sm"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Payment Options
                        </button>
                      </motion.div>
                    )}

                    {/* Volunteer Button */}
                    <button
                      onClick={handleVolunteer}
                      disabled={isUserVolunteer}
                      className={`w-full py-4 font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                        isUserVolunteer
                          ? 'bg-red-600/30 text-red-400 border border-red-500 cursor-not-allowed'
                          : 'bg-red-500/20 text-red-400 border border-red-500 hover:bg-red-500/30'
                      }`}
                    >
                      <Heart className="w-4 h-4" />
                      {isUserVolunteer ? 'Already a Volunteer' : 'Be a Volunteer'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Event Details Section */}
      <section className="py-20 px-6 md:px-16 bg-[#050b14]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-gray-900/40 border border-gray-700/30 p-8"
              >
                <h2 className="text-3xl font-black uppercase text-white mb-6 flex items-center gap-3">
                  <FileText className="w-8 h-8 text-[#00F0FF]" />
                  About This Event
                </h2>
                <p className="text-gray-300 text-lg leading-relaxed whitespace-pre-line">
                  {event.description || 'No description available.'}
                </p>
              </motion.div>

              {/* Rules and Regulations */}
              {(event.rulesetUrl || event.rulesetFile) && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-gray-900/40 border border-gray-700/30 p-8"
                >
                  <h2 className="text-3xl font-black uppercase text-white mb-6">
                    Rules & Regulations
                  </h2>
                  <div className="space-y-4">
                    {event.rulesetUrl && (
                      <a
                        href={event.rulesetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 text-[#00F0FF] hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-5 h-5" />
                        <span className="font-bold">View Rules Document</span>
                      </a>
                    )}
                    {event.rulesetFile && (
                      <a
                        href={`${API_BASE_URL}/${event.rulesetFile.replace(/^\/+/, '')}`}
                        download
                        className="flex items-center gap-3 text-[#00F0FF] hover:text-white transition-colors"
                      >
                        <Download className="w-5 h-5" />
                        <span className="font-bold">Download Ruleset PDF</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              )}


            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-8">
              {/* Coordinators */}
              {event.coordinators && event.coordinators.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-gray-900/40 border border-gray-700/30 p-6"
                >
                  <h3 className="text-xl font-black uppercase text-white mb-4">
                    Event Coordinators
                  </h3>
                  <div className="space-y-4">
                    {event.coordinators.map((coordinator, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#00F0FF]/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <UserPlus className="w-5 h-5 text-[#00F0FF]" />
                        </div>
                        <div>
                          <p className="text-white font-bold">{coordinator.name}</p>
                          {coordinator.email && (
                            <a href={`mailto:${coordinator.email}`} className="text-sm text-gray-400 hover:text-[#00F0FF] flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {coordinator.email}
                            </a>
                          )}
                          {coordinator.jnanagniId && (
                            <p className="text-xs text-gray-500">{coordinator.jnanagniId}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Event Stats */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-gray-900/40 border border-gray-700/30 p-6"
              >
                <h3 className="text-xl font-black uppercase text-white mb-4">
                  Event Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-gray-700/30 pb-2">
                    <span className="text-gray-400 text-sm">Category</span>
                    <span className="text-white font-bold">{event.category?.name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-700/30 pb-2">
                    <span className="text-gray-400 text-sm">Type</span>
                    <span className="text-white font-bold capitalize">{event.participationType || 'N/A'}</span>
                  </div>
                  {event.maxRegistrations ? (
                    <div className="flex justify-between items-center border-b border-gray-700/30 pb-2">
                      <span className="text-gray-400 text-sm">Max Participants</span>
                      <span className="text-white font-bold">{event.maxRegistrations}</span>
                    </div>
                  ): null}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Status</span>
                    <span className={`font-bold ${event.isRegistrationOpen ? 'text-green-400' : 'text-red-400'}`}>
                      {event.isRegistrationOpen ? 'Open' : 'Closed'}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Modal */}
      <EventRegistrationModal 
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        event={event}
      />

      {/* Volunteer Form Modal */}
      <VolunteerForm 
        isOpen={showVolunteerForm}
        onClose={() => setShowVolunteerForm(false)}
        event={event}
        onSuccess={() => {
          // Optional: You can refresh the page or show a success message
          alert('Thank you for volunteering! We will contact you soon.');
        }}
      />

      {/* Login Modal */}
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSwitchToRegister={() => {
          setShowLoginModal(false);
        }}
      />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        user={user}
        eventName={event?.name}
        passName={event?.requiredPass?.name}
      />

      <Footer />
    </>
  );
}

