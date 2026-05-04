'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Download, 
  Share2, 
  Check, 
  Loader, 
  ArrowLeft, 
  Shield, 
  Zap, 
  Award, 
  Cpu, 
  ExternalLink 
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CertificateDisplay from '@/components/CertificateDisplay';
import CertificateDetails from '@/components/CertificateDetails';
import { certificateAPI } from '@/lib/api';

/**
 * TECHNO-CULTURAL PREVIEW COMPONENT
 * A dark-themed, high-energy layout for web display only.
 */
const TechnoPreview = ({ certificate, isWinner }) => {
  const status = isWinner 
    ? { 
        label: `CHAMPION: ${certificate.winnerRank === 1 ? '1ST' : certificate.winnerRank === 2 ? '2ND' : '3RD'}`, 
        color: '#facc15', 
        shadow: '0 0 30px rgba(234, 179, 8, 0.4)',
        border: 'border-yellow-500/50'
      }
    : { 
        label: certificate.roundReached === 'final' ? 'FINALIST' : `Reached ${certificate.roundReached} Round`, 
        color: '#22d3ee', 
        shadow: '0 0 30px rgba(34, 211, 238, 0.4)',
        border: 'border-cyan-500/50'
      };

  return (
    <div className="relative w-full max-w-[1000px] aspect-[1.414/1] bg-[#08080a] overflow-hidden rounded-2xl border border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.8)] group">
      {/* 1. CYBER BACKGROUND ELEMENTS */}
      <div className="absolute inset-0 opacity-10" 
           style={{ backgroundImage: `linear-gradient(#444 1px, transparent 1px), linear-gradient(90deg, #444 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />
      
      {/* Glowing Orbs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />

      {/* 2. MAIN FRAME CONTENT */}
      <div className="absolute inset-6 border border-white/5 rounded-xl flex flex-col items-center justify-between p-12 z-10">
        
        {/* Header Section */}
        <div className="w-full flex justify-between items-start">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-lg">
                  <Cpu size={24} className="text-white" />
               </div>
               <h2 className="text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-white to-cyan-400">
                JNANAGNI 2K26
              </h2>
            </div>
            <p className="text-[10px] tracking-[0.6em] text-cyan-400/60 font-black uppercase">Techno-Cultural Excellence</p>
          </div>
          
          <div className="bg-white/5 backdrop-blur-md p-3 border border-white/10 rounded-xl text-right">
            <p className="text-[9px] text-white/30 font-mono uppercase tracking-widest mb-1">Node Verification</p>
            <p className="text-xs font-mono text-white/80">{certificate.certificateId}</p>
          </div>
        </div>

        {/* Center Content Section */}
        <div className="flex flex-col items-center text-center">
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }}
            className="mb-6"
          >
            <span className="px-4 py-1 rounded-full border border-purple-500/30 bg-purple-500/10 text-[10px] font-bold tracking-[0.3em] text-purple-300 uppercase">
              Official Recognition
            </span>
          </motion.div>

          <h3 className="text-white/40 text-sm font-medium tracking-[0.2em] uppercase mb-4">This digital asset confirms that</h3>
          
          <h1 className="text-7xl font-black tracking-tighter text-white uppercase italic drop-shadow-2xl mb-6">
            {certificate.event?.participationType === 'solo' ? certificate.user?.name : certificate?.teamName}
          </h1>

          <div className="flex items-center gap-6 mb-8">
             <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-white/20" />
             <p className="text-xl text-white/60 font-light italic">conquered the challenge of</p>
             <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-white/20" />
          </div>

          <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 to-cyan-600 tracking-tight">
            {certificate.event?.name}
          </h2>
        </div>

        {/* Status Badge */}
        <div 
          className={`mt-10 px-16 py-5 border-2 skew-x-[-12deg] bg-black/40 backdrop-blur-2xl transition-all duration-500 group-hover:scale-105 ${status.border}`}
          style={{ boxShadow: status.shadow }}
        >
          <span className="text-5xl font-black italic block skew-x-[12deg]" style={{ color: status.color }}>
             {status.label}
          </span>
        </div>

        {/* Footer Section */}
        <div className="w-full flex justify-between items-end border-t border-white/10 pt-10">
           <div className="flex items-center gap-5">
              <div className="relative">
                <div className="absolute inset-0 bg-cyan-500 blur-lg opacity-20 animate-pulse" />
                <div className="relative w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <Shield className="w-7 h-7 text-cyan-400" />
                </div>
              </div>
              <div className="text-left">
                <p className="text-[10px] text-white/40 uppercase font-black tracking-widest">Digital Integrity</p>
                <p className="text-xs text-white/80 font-bold uppercase">Jnanagni Core Authorized</p>
              </div>
           </div>
           
           <div className="text-right">
              <p className="text-[10px] text-white/40 uppercase font-black tracking-widest mb-1">Protocol Date</p>
              <p className="text-lg font-black text-white italic">
                {new Date(certificate.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
              </p>
           </div>
        </div>
      </div>

      {/* Decorative Cyber Corners */}
      <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-purple-600 rounded-tl-2xl" />
      <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-cyan-600 rounded-br-2xl" />
    </div>
  );
};

export default function CertificateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const certificateId = params.certificateId;

  const [certificate, setCertificate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        setIsLoading(true);
        const response = await certificateAPI.getCertificateById(certificateId);
        setCertificate(response.data || response);
      } catch (err) {
        console.error("Error loading certificate:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCertificate();
  }, [certificateId]);

  const handleDownloadUltraHQ = async () => {
    try {
      setIsDownloading(true);
      const html2canvas = (await import("html2canvas")).default;
      
      const element = document.getElementById("classic-certificate-hidden");
      if (!element) return;

      // Render the hidden classic certificate at 4x resolution
      const canvas = await html2canvas(element, {
        scale: 4, 
        useCORS: true,
        logging: false,
        backgroundColor: "#faf8f3", // Matches original component bg
        onclone: (clonedDoc) => {
          const target = clonedDoc.getElementById("classic-certificate-hidden");
          if (target) target.style.display = "block";
        },
      });

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png", 1.0);
      link.download = `Jnanagni_Official_Cert_${certificate.certificateId}.png`;
      link.click();
    } catch (err) {
      console.error("Download failure:", err);
      alert("High-resolution render failed. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
        <Zap className="text-cyan-400 w-12 h-12" />
      </motion.div>
    </div>
  );

  const isWinner = certificate?.isWinner === true && certificate?.winnerRank <= 3;

  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-cyan-500/30">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-32 pb-24">
        {/* Navigation & Header */}
        <div className="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <button
              onClick={() => router.push("/certificates")}
              className="group flex items-center gap-2 text-white/40 hover:text-white transition-all text-xs font-black tracking-widest uppercase"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
              Terminal / My Certificates
            </button>
            <h1 className="text-6xl font-black uppercase italic tracking-tighter leading-none">
              The <span className="text-cyan-500">Hall</span> <br /> Of Fame
            </h1>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleDownloadUltraHQ}
              disabled={isDownloading}
              className="relative group px-10 py-5 bg-white text-black font-black uppercase italic rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              {isDownloading ? (
                <Loader className="animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
              {isDownloading ? "Generating 4K..." : "Download Official PNG"}
            </button>
          </div>
        </div>

        {/* 1. THE DARK TECHNO PREVIEW (Web Display) */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full flex justify-center mb-24"
        >
          <TechnoPreview certificate={certificate} isWinner={isWinner} />
        </motion.div>

        {/* 1.5 CERTIFICATE DETAILS SECTION */}
        <div className="max-w-6xl mx-auto mb-24">
          <CertificateDetails certificate={certificate} />
        </div>

        {/* 2. THE HIDDEN CLASSIC CERTIFICATE (For Download Snapping) */}
        <div className="fixed left-[-9999px] top-0 pointer-events-none">
          <div id="classic-certificate-hidden" style={{ width: '1123px', height: '794px' }}>
             <CertificateDisplay certificate={certificate} isWinner={isWinner} />
          </div>
        </div>

        {/* 3. VERIFICATION & METADATA SECTION */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="p-8 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm group hover:border-cyan-500/30 transition-colors">
              <Zap className="text-cyan-400 w-8 h-8 mb-4 group-hover:animate-pulse" />
              <h3 className="text-lg font-black uppercase tracking-tight mb-2">Instant Validation</h3>
              <p className="text-sm text-white/40 leading-relaxed mb-6">
                This achievement is hard-coded into our database. Employers and institutions can verify your rank instantly.
              </p>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-widest hover:underline"
              >
                {copied ? <Check size={14} /> : <Share2 size={14} />}
                {copied ? "Link Copied" : "Copy Verification Link"}
              </button>
           </div>

           <div className="p-8 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
              <Award className="text-purple-500 w-8 h-8 mb-4" />
              <h3 className="text-lg font-black uppercase tracking-tight mb-2">Event Excellence</h3>
              <p className="text-sm text-white/40 leading-relaxed">
                Ranked <span className="text-white font-bold">{isWinner ? status.label : 'Competitor'}</span> in {certificate.event?.name}. 
                This certificate represents proficiency in technical and cultural domains.
              </p>
           </div>

           <div className="p-8 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
              <Shield className="text-white/40 w-8 h-8 mb-4" />
              <h3 className="text-lg font-black uppercase tracking-tight mb-2">Secure Asset</h3>
              <p className="text-sm text-white/40 leading-relaxed mb-4">
                Reference ID: <span className="font-mono text-cyan-500">{certificate.certificateId}</span>
              </p>
              <div className="flex items-center gap-2 text-[10px] font-black text-white/20 uppercase tracking-tighter">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Signed by Jnanagni Systems 2026
              </div>
           </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}