'use client';

import { motion } from 'framer-motion';
import { ShieldCheck, Cpu, Globe, Award, Target } from 'lucide-react';
import QRCode from 'react-qr-code';

export default function CertificateDisplay({ certificate, isWinner = false }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const verifyUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/certificates/${certificate.certificateId}`;

  // STRICT HEX COLORS ONLY - No Tailwind opacity modifiers allowed here
  const status = isWinner 
    ? { label: `Winner: ${certificate.winnerRank === 1 ? '1st' : certificate.winnerRank === 2 ? '2nd' : '3rd'} Place`, color: '#78350f', bg: '#fef3c7' }
    : { label: certificate.roundReached === 'final' ? 'Finalist' : `Reached Round ${certificate.roundReached}`, color: '#1e3a8a', bg: '#eff6ff' };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex justify-center">
      <div
        id="certificate-content"
        style={{
          width: '1123px',
          height: '794px',
          backgroundColor: '#faf8f3',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          // Decorative background pattern
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3z' fill='%23d1b57d' fill-opacity='0.1'/%3E%3C/svg%3E")`,
        }}
      >
        {/* BORDERS - Using inline styles to bypass Tailwind CSS Parser */}
        <div style={{ position: 'absolute', inset: 0, border: '16px solid #1e3a8a', pointerEvents: 'none' }}></div>
        <div style={{ position: 'absolute', inset: '32px', border: '2px solid #b45309', pointerEvents: 'none' }}></div>

        {/* HEADER */}
        <div style={{ position: 'relative', zIndex: 10, padding: '64px 80px 0 80px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '12px', backgroundColor: '#1e3a8a', borderRadius: '8px' }}>
              <Cpu size={32} color="#ffffff" />
            </div>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#1e3a8a', margin: 0, letterSpacing: '-0.05em' }}>JNANAGNI 2K26</h2>
              <p style={{ fontSize: '10px', fontWeight: 700, color: '#b45309', margin: 0, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Techno-Cultural Excellence</p>
            </div>
          </div>
          
          <div style={{ backgroundColor: '#ffffff', padding: '8px', border: '1px solid #e5e7eb', borderRadius: '4px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <QRCode value={verifyUrl} size={80} level="H" fgColor="#1e3a8a" />
            <p style={{ fontSize: '7px', fontWeight: 700, color: '#9ca3af', marginTop: '4px', textTransform: 'uppercase' }}>Scan to Verify</p>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div style={{ position: 'relative', zIndex: 10, flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 96px', textAlign: 'center' }}>
          <h3 style={{ fontFamily: 'serif', fontSize: '30px', fontStyle: 'italic', color: '#b45309', marginBottom: '8px' }}>Certificate of Achievement</h3>
          <div style={{ width: '128px', height: '2px', backgroundColor: '#b45309', marginBottom: '32px' }}></div>

          <p style={{ color: '#6b7280', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '16px' }}>This acknowledges that</p>
          
          <h1 style={{ fontFamily: 'serif', fontSize: '64px', fontWeight: 700, color: '#1e3a8a', margin: '0 0 24px 0', letterSpacing: '-0.02em' }}>
            {certificate.event?.participationType === 'solo' ? certificate.user?.name : certificate?.teamName}
          </h1>

          <p style={{ color: '#4b5563', fontSize: '18px', marginBottom: '16px' }}>
            has successfully demonstrated exceptional proficiency and is recognized as a
          </p>

          <div style={{ padding: '12px 40px', backgroundColor: status.bg, border: '2px solid #b45309', marginBottom: '24px' }}>
            <span style={{ fontSize: '30px', fontFamily: 'serif', fontWeight: 900, textTransform: 'uppercase', color: status.color }}>
              {status.label}
            </span>
          </div>

          <p style={{ color: '#4b5563', fontSize: '18px' }}>
            for the event <span style={{ fontWeight: 700, color: '#000000', borderBottom: '2px solid #1e3a8a' }}>{certificate.event?.name}</span>
          </p>
        </div>

        {/* FOOTER */}
        <div style={{ position: 'relative', zIndex: 10, padding: '0 80px 48px 80px', marginTop: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '40px', alignItems: 'flex-end' }}>
            
            <div style={{ borderLeft: '4px solid #1e3a8a', paddingLeft: '16px' }}>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ display: 'block', fontSize: '9px', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Certificate ID</span>
                <span style={{ fontSize: '12px', fontFamily: 'monospace', fontWeight: 700, color: '#000000' }}>{certificate.certificateId}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '9px', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Issued On</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#000000' }}>{formatDate(certificate.createdAt)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '96px', height: '96px', border: '4px double #b45309', borderRadius: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' }}>
                <ShieldCheck size={48} color="#1e3a8a" />
              </div>
              <span style={{ fontSize: '9px', fontWeight: 900, color: '#1e3a8a', marginTop: '8px', textTransform: 'uppercase' }}>Official Seal</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ height: '40px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', fontFamily: 'serif', fontSize: '18px', color: '#000000', fontStyle: 'italic' }}>Organizing Team</div>
                <div style={{ height: '1px', backgroundColor: '#d1d5db' }}></div>
                <span style={{ fontSize: '8px', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase', marginTop: '4px', display: 'block' }}>Jnanagni Coordinator</span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Globe size={24} color="#1e3a8a" style={{ opacity: 0.4 }} />
                </div>
                <div style={{ height: '1px', backgroundColor: '#d1d5db' }}></div>
                <span style={{ fontSize: '8px', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase', marginTop: '4px', display: 'block' }}>Event Director</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}