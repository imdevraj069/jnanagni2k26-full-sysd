import { Instagram, Linkedin, Youtube, Facebook, Twitter } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <footer className="w-full bg-[#02050a] text-white py-16 px-6 border-t border-gray-800">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        {/* Left Side - Logo and Name */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-4"
        >
          <img src="/logo.webp" alt="JNANAGNI Logo" className="w-16 h-16 object-contain rounded-full bg-white" />
          <h2 className="text-4xl font-black italic uppercase tracking-widest text-white">JNANAGNI</h2>
        </motion.div>

        {/* Right Side - Social Media */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center md:items-end gap-4"
        >
          <p className="text-gray-400 text-sm uppercase tracking-wider">Follow us on</p>
          <div className="flex gap-4">
            <motion.a 
              whileHover={{ scale: 1.1, borderColor: "rgba(0, 240, 255, 1)", backgroundColor: "rgba(0, 240, 255, 0.1)" }}
              href="#" 
              className="w-10 h-10 border border-gray-700 flex items-center justify-center transition-all duration-300 group"
            >
              <Instagram className="w-5 h-5 text-gray-400 group-hover:text-[#00F0FF] transition-colors" />
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.1, borderColor: "rgba(0, 240, 255, 1)", backgroundColor: "rgba(0, 240, 255, 0.1)" }}
              href="#" 
              className="w-10 h-10 border border-gray-700 flex items-center justify-center transition-all duration-300 group"
            >
              <Linkedin className="w-5 h-5 text-gray-400 group-hover:text-[#00F0FF] transition-colors" />
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.1, borderColor: "rgba(0, 240, 255, 1)", backgroundColor: "rgba(0, 240, 255, 0.1)" }}
              href="#" 
              className="w-10 h-10 border border-gray-700 flex items-center justify-center transition-all duration-300 group"
            >
              <Youtube className="w-5 h-5 text-gray-400 group-hover:text-[#00F0FF] transition-colors" />
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.1, borderColor: "rgba(0, 240, 255, 1)", backgroundColor: "rgba(0, 240, 255, 0.1)" }}
              href="#" 
              className="w-10 h-10 border border-gray-700 flex items-center justify-center transition-all duration-300 group"
            >
              <Facebook className="w-5 h-5 text-gray-400 group-hover:text-[#00F0FF] transition-colors" />
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.1, borderColor: "rgba(0, 240, 255, 1)", backgroundColor: "rgba(0, 240, 255, 0.1)" }}
              href="#" 
              className="w-10 h-10 border border-gray-700 flex items-center justify-center transition-all duration-300 group"
            >
              <Twitter className="w-5 h-5 text-gray-400 group-hover:text-[#00F0FF] transition-colors" />
            </motion.a>
          </div>
        </motion.div>
      </div>
      
      {/* Copyright */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="max-w-7xl mx-auto mt-8 pt-8 border-t border-gray-800/50"
      >
        <p className="text-center text-gray-600 text-xs">© 2026 Jnanagni. All Rights Reserved.</p>
      </motion.div>
    </footer>
  );
}
