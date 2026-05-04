'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Mail, Phone, MapPin, Send, User, MessageSquare } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { queryAPI } = await import('@/lib/api');
      
      await queryAPI.createQuery({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
      });

      alert('Thank you for contacting us! We will get back to you soon.');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      console.error('Error submitting query:', error);
      alert('Failed to submit your query. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-32 pb-20 px-6">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1423666639041-f56000c27a9a?q=80&w=2074&auto=format&fit=crop" 
            alt="Contact Background" 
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
            Get in <span className="text-[#00F0FF]">Touch</span>
          </h1>
          <div className="w-32 h-1 bg-[#00F0FF] mx-auto mb-8"></div>
          <p className="text-xl md:text-2xl text-gray-300 font-light">
            Have Questions? We're Here to Help!
          </p>
        </motion.div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-6 md:px-16 bg-[#050b14]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-black uppercase mb-8">
                Send us a <span className="text-[#00F0FF]">Message</span>
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full bg-gray-900/50 border border-gray-700/30 text-white pl-12 pr-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                      placeholder="Enter your name"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full bg-gray-900/50 border border-gray-700/30 text-white pl-12 pr-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                      placeholder="your.email@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full bg-gray-900/50 border border-gray-700/30 text-white pl-12 pr-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full bg-gray-900/50 border border-gray-700/30 text-white px-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors"
                    placeholder="What is this about?"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Message *
                  </label>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-gray-500" />
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows="6"
                      className="w-full bg-gray-900/50 border border-gray-700/30 text-white pl-12 pr-4 py-3 focus:outline-none focus:border-[#00F0FF] transition-colors resize-none"
                      placeholder="Tell us more about your inquiry..."
                    ></textarea>
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                  whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                  className="w-full bg-[#00F0FF] text-black font-bold text-lg uppercase tracking-wider px-8 py-4 hover:bg-white transition-colors clip-chamfer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{boxShadow: '0 0 30px rgba(0,240,255,0.4)'}}
                >
                  <Send className="w-5 h-5" />
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </motion.button>
              </form>
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl md:text-4xl font-black uppercase mb-8">
                  Contact <span className="text-[#00F0FF]">Information</span>
                </h2>
                <p className="text-gray-300 text-lg mb-8">
                  Feel free to reach out to us through any of the following channels. We're always happy to hear from you!
                </p>
              </div>

              <motion.div 
                whileHover={{ x: 10 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-6 relative"
              >
                <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF]"></div>
                <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF]"></div>
                <div className="flex items-start gap-4">
                  <MapPin className="w-8 h-8 text-[#00F0FF] mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-xl font-black uppercase mb-2">Location</h3>
                    <p className="text-gray-300">
                      Faculty of Engineering & Technology<br />
                      Gurukula Kangri (Deemed to be University)<br />
                      Haridwar, Uttarakhand - 249404
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ x: 10 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-6 relative"
              >
                <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF]"></div>
                <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF]"></div>
                <div className="flex items-start gap-4">
                  <Mail className="w-8 h-8 text-[#00F0FF] mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-xl font-black uppercase mb-2">Email</h3>
                    <a href="mailto:jnanagni@gkv.ac.in" className="text-gray-300 hover:text-[#00F0FF] transition-colors">
                      jnanagni@gkv.ac.in
                    </a>
                    <br />
                    <a href="mailto:contact@jnanagni.in" className="text-gray-300 hover:text-[#00F0FF] transition-colors">
                      contact@jnanagni.in
                    </a>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ x: 10 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-6 relative"
              >
                <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF]"></div>
                <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF]"></div>
                <div className="flex items-start gap-4">
                  <Phone className="w-8 h-8 text-[#00F0FF] mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-xl font-black uppercase mb-2">Phone</h3>
                    <a href="tel:+911334246001" className="text-gray-300 hover:text-[#00F0FF] transition-colors">
                      +91 133 424 6001
                    </a>
                    <br />
                    <a href="tel:+911334246002" className="text-gray-300 hover:text-[#00F0FF] transition-colors">
                      +91 133 424 6002
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* Map */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="border border-gray-700/30 bg-gray-900/40 backdrop-blur-sm p-4 relative"
              >
                <div className="absolute top-0 left-0 w-6 h-[1px] bg-[#00F0FF]"></div>
                <div className="absolute top-0 left-0 h-6 w-[1px] bg-[#00F0FF]"></div>
                <div className="absolute bottom-0 right-0 w-6 h-[1px] bg-[#00F0FF]"></div>
                <div className="absolute bottom-0 right-0 h-6 w-[1px] bg-[#00F0FF]"></div>
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3457.0167744986814!2d78.11899831512!3d29.945454581939395!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3909451d0c2a9b69%3A0x4f1d0f5b5e5e5e5e!2sGurukula%20Kangri%20University!5e0!3m2!1sen!2sin!4v1234567890123!5m2!1sen!2sin"
                  width="100%" 
                  height="300" 
                  style={{border: 0}} 
                  allowFullScreen="" 
                  loading="lazy"
                  className="grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                ></iframe>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
