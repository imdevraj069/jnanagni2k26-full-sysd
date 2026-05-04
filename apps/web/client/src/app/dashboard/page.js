'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Calendar, Mail, Phone, CreditCard, Users, QrCode, Download, Bell, Clock, Check, X as XIcon, ShoppingCart } from 'lucide-react';
import QRCode from 'react-qr-code';
import useAuthStore from '@/store/useAuthStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MemberAcceptanceForm from '@/components/MemberAcceptanceForm';
import PaymentModal from '@/components/PaymentModal';
import { eventsAPI, API_BASE_URL, passOrderAPI } from '@/lib/api';

export default function Dashboard() {
  const router = useRouter();
  const { user, token, isAuthenticated } = useAuthStore();
  const [registrations, setRegistrations] = useState([]);
  const [invites, setInvites] = useState([]);
  const [passOrders, setPassOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showMemberInviteModal, setShowMemberInviteModal] = useState(false);
  const [showMemberAcceptanceForm, setShowMemberAcceptanceForm] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvite, setSelectedInvite] = useState(null);

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      router.push('/');
      return;
    }

    // Fetch user's registrations and invites
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        const [registrationsRes, invitesRes, passOrdersRes] = await Promise.all([
          eventsAPI.getMyRegistrations(token, user._id),
          eventsAPI.getMyInvites(token),
          passOrderAPI.getUserPassOrders(token, user._id)
        ]);

        setRegistrations(registrationsRes || []);
        setInvites(invitesRes || []);
        const passOrdersData = passOrdersRes.data || passOrdersRes;
        console.log('Fetched Pass Orders:', passOrdersData);
        setPassOrders(Array.isArray(passOrdersData) ? passOrdersData : []);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, router, token, user]);

  const handleInviteMember = async (registrationId, payload) => {
    try {
      await eventsAPI.inviteTeamMember(token, registrationId, payload);
      
      // Refresh registrations
      const registrationsRes = await eventsAPI.getMyRegistrations(token, user._id);
      setRegistrations(registrationsRes || []);
      
      alert('Invitation sent successfully');
    } catch (error) {
      console.error('Failed to invite team member:', error);
      alert(error.message || 'Failed to invite team member');
    }
  };

  const handleAcceptInvite = (invite) => {
    setSelectedInvite(invite);
    setShowMemberAcceptanceForm(true);
  };

  const handleMemberAcceptanceSuccess = async () => {
    // Refresh invites after successful acceptance
    try {
      const invitesRes = await eventsAPI.getMyInvites(token);
      setInvites(invitesRes || []);
      
      // Refresh registrations
      const registrationsRes = await eventsAPI.getMyRegistrations(token, user._id);
      setRegistrations(registrationsRes || []);
      
      setShowMemberAcceptanceForm(false);
      setSelectedInvite(null);
      alert('Invitation accepted successfully!');
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  };

  const handleRejectInvite = async (registrationId) => {
    if (confirm('Are you sure you want to reject this invitation?')) {
      try {
        await eventsAPI.respondToInvite(token, registrationId, { response: 'rejected' });
        
        // Refresh invites
        const invitesRes = await eventsAPI.getMyInvites(token);
        setInvites(invitesRes || []);
        
        alert('Invitation rejected successfully');
      } catch (error) {
        console.error('Failed to reject invite:', error);
        alert(error.message || 'Failed to reject invitation');
      }
    }
  };

  const handleRemoveTeamMember = async (registrationId, memberId) => {
    try {
      await eventsAPI.removeTeamMember(token, registrationId, memberId);
      
      // Refresh registrations
      const registrationsRes = await eventsAPI.getMyRegistrations(token, user._id);
      setRegistrations(registrationsRes || []);
      
      alert('Team member removed successfully');
    } catch (error) {
      console.error('Failed to remove team member:', error);
      alert(error.message || 'Failed to remove team member');
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'verified':
        return 'text-green-500';
      case 'pending':
        return 'text-yellow-500';
      case 'none':
      default:
        return 'text-red-500';
    }
  };

  const getPaymentStatusText = (status) => {
    switch (status) {
      case 'verified':
        return 'Verified';
      case 'pending':
        return 'Pending';
      case 'none':
      default:
        return 'Not Paid';
    }
  };

  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Define Card Dimensions (Portrait orientation)
    const cardWidth = 540;
    const cardHeight = 780;
    const cornerRadius = 40; // Radius for rounded corners

    canvas.width = cardWidth;
    canvas.height = cardHeight;

    // --- Helper Function: Draw Rounded Rectangle Path ---
    const roundedRectPath = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    };

    // 1. Create Vibrant Background Gradient (Dark Theme Colors)
    const gradient = ctx.createLinearGradient(0, 0, cardWidth, cardHeight);
    gradient.addColorStop(0, '#050A14');   // Deep dark blue/black at top
    gradient.addColorStop(0.6, '#0A1A2F'); // Mid-tone blue
    gradient.addColorStop(1, '#14283C');   // Slightly lighter blue at bottom

    // 2. Draw the Main Card Body with Rounded Corners
    ctx.clearRect(0, 0, cardWidth, cardHeight);
    
    // Add a glowing border effect before filling
    ctx.shadowColor = '#00F0FF'; // Cyan glow
    ctx.shadowBlur = 25;
    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 4;
    
    roundedRectPath(10, 10, cardWidth - 20, cardHeight - 20, cornerRadius);
    ctx.stroke(); // Draw the glowing border line
    
    ctx.shadowBlur = 0; // Reset shadow for the fill
    ctx.fillStyle = gradient;
    ctx.fill(); // Fill the card background

    // 3. Configure Text Styling (Header)
    ctx.textAlign = 'center';
    
    // Font setup
    const titleFont = '900 48px "Rajdhani", sans-serif';
    const subtitleFont = '600 20px "Rajdhani", sans-serif';
    
    // Draw Title with Glow
    ctx.shadowColor = '#00F0FF';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = titleFont;
    ctx.fillText('✨ JNANAGNI 2K26 ✨', cardWidth / 2, 90);
    ctx.shadowBlur = 0; // Reset glow

    // Subtitle
    ctx.fillStyle = '#00F0FF';
    ctx.font = subtitleFont;
    ctx.fillText('OFFICIAL EVENT PASS', cardWidth / 2, 130);

    // 4. Prepare QR Code Image and Container
    const img = new Image();
    
    img.onload = () => {
      // --- QR Code Container (Clean White Box for scanning) ---
      const qrBoxSize = 340;
      const qrBoxX = (cardWidth - qrBoxSize) / 2;
      const qrBoxY = 170;
      const qrBoxRadius = 25;

      // Draw the white container with a subtle shadow drop
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#FFFFFF';
      roundedRectPath(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, qrBoxRadius);
      ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; // Reset shadows

      // Draw the actual QR Code SVG inside the white box with padding
      const qrPadding = 25;
      const qrDrawSize = qrBoxSize - (qrPadding * 2);
      ctx.drawImage(img, qrBoxX + qrPadding, qrBoxY + qrPadding, qrDrawSize, qrDrawSize);

      // --- Footer Text (User Details with Icons) ---
      const footerStartY = qrBoxY + qrBoxSize + 70;
      const textFont = '700 28px "Rajdhani", sans-serif';
      const smallFont = '500 22px "Rajdhani", sans-serif';

      // User Name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = textFont;
      ctx.fillText(`👤 ${user?.name || 'Participant'}`, cardWidth / 2, footerStartY);

      // Email
      ctx.fillStyle = '#AAAAAA'; 
      ctx.font = smallFont;
      ctx.fillText(`📧 ${user?.email || ''}`, cardWidth / 2, footerStartY + 40);

      // --- ID Badge Section ---
      // CORRECTED VARIABLE NAME HERE:
      const badgeY = footerStartY + 100;
      
      // Draw a stylized badge background for the ID
      ctx.fillStyle = 'rgba(0, 240, 255, 0.15)'; // Transparent Cyan
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2;
      
      // Draw a rounded pill shape for the ID
      roundedRectPath(cardWidth/2 - 160, badgeY - 30, 320, 60, 30);
      ctx.fill();
      ctx.stroke();

      // The ID text itself
      ctx.fillStyle = '#00F0FF'; // Cyan text
      ctx.font = '900 32px "Rajdhani", sans-serif';
      ctx.fillText(`🆔 ${user?.jnanagniId || ''}`, cardWidth / 2, badgeY + 10);

      // --- Finalize Download ---
      const pngFile = canvas.toDataURL('image/png', 1.0);
      
      const downloadLink = document.createElement('a');
      downloadLink.download = `Jnanagni2K26-${user?.jnanagniId || 'Pass'}.png`;
      downloadLink.href = pngFile;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="pt-32 pb-20 px-8 md:px-16">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-wider text-[#00F0FF] font-[var(--font-rajdhani)]">
              Dashboard
            </h1>
            <p className="text-white/60 mt-2">Welcome back, {user?.name}!</p>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-4 mt-6">
              <button
                onClick={() => router.push('/events')}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm uppercase tracking-wider rounded-lg transition-colors"
              >
                Explore Events
              </button>
              <button
                onClick={() => router.push('/passes')}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm uppercase tracking-wider rounded-lg transition-colors"
              >
                View Passes
              </button>
              <button
                onClick={() => router.push('/certificates')}
                className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm uppercase tracking-wider rounded-lg transition-colors"
              >
                Your Certificates
              </button>
            </div>
          </div>

          {/* User Info Section */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Left Side - User Details */}
            <div className="md:col-span-2 space-y-6">
              {/* Profile Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/5 border border-white/20 p-6 clip-chamfer"
              >
                <div className="flex items-center gap-3 mb-3">
                  <User className="w-5 h-5 text-[#00F0FF]" />
                  <h3 className="font-bold uppercase tracking-wider">Profile</h3>
                </div>
                <p className="text-3xl font-black text-[#00F0FF] mb-2">{user?.name}</p>
                <p className="text-xl text-white/80">{user?.jnanagniId}</p>
                <p className="text-sm text-white/60 mt-2">{user?.role}</p>
                {user?.college && <p className="text-sm text-white/60">{user?.college}</p>}
                {user?.branch && <p className="text-sm text-white/60">{user?.branch}</p>}
                {user?.campus && <p className="text-sm text-white/60">Campus: {user?.campus}</p>}
              </motion.div>

              {/* Email Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/5 border border-white/20 p-6 clip-chamfer"
              >
                <div className="flex items-center gap-3 mb-3">
                  <Mail className="w-5 h-5 text-[#00F0FF]" />
                  <h3 className="font-bold uppercase tracking-wider">Email</h3>
                </div>
                <p className="text-lg text-white/80 break-words">{user?.email}</p>
                <p className={`text-sm mt-2 ${user?.isVerified ? 'text-green-500' : 'text-red-500'}`}>
                  {user?.isVerified ? '✓ Verified' : '✗ Not Verified'}
                </p>
              </motion.div>

              {/* Contact Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white/5 border border-white/20 p-6 clip-chamfer"
              >
                <div className="flex items-center gap-3 mb-3">
                  <Phone className="w-5 h-5 text-[#00F0FF]" />
                  <h3 className="font-bold uppercase tracking-wider">Contact</h3>
                </div>
                <p className="text-lg text-white/80 mb-2">Phone: {user?.contactNo}</p>
                <p className="text-lg text-white/80">WhatsApp: {user?.whatsappNo}</p>
              </motion.div>

              {/* Payment Status Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className={`border border-white/20 p-6 clip-chamfer ${
                  user?.isVerified && user?.paymentStatus !== 'verified'
                    ? 'bg-yellow-500/10 border-yellow-500'
                    : 'bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <CreditCard className="w-5 h-5 text-[#00F0FF]" />
                  <h3 className="font-bold uppercase tracking-wider">Payment Status</h3>
                </div>
                <p className={`text-2xl font-black ${getPaymentStatusColor(user?.paymentStatus)}`}>
                  {getPaymentStatusText(user?.paymentStatus)}
                </p>
                {user?.isVerified && user?.paymentStatus !== 'verified' && (
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold text-sm uppercase tracking-wider px-4 py-2 transition-colors clip-chamfer"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.413-2.404-1.483-.889-.79-1.487-1.769-1.66-2.066-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-4.781 1.158l-.338-.534c-1.171-1.859-1.151-4.023.361-5.535 1.512-1.512 3.976-1.532 5.535-.361l.534.338a9.87 9.87 0 011.158 4.781v.004c0 5.443-4.425 9.869-9.869 9.869-1.855 0-3.589-.508-5.083-1.393l-.383.063-.577-.121-2.103-.447-.448-2.104-.121-.577.063-.383C1.508 12.589 1 10.855 1 9.002 1 3.559 5.425-.866 10.868-.866c1.855 0 3.589.508 5.083 1.393l.383-.063.577.121 2.103.447.448 2.104.121.577-.063.383z"/>
                    </svg>
                    Payment Options
                  </button>
                )}
              </motion.div>
            </div>

            {/* Right Side - QR Code */}
            <div className="md:col-span-1 flex flex-col gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`bg-white/5 border border-white/20 p-6 clip-chamfer hover:border-[#00F0FF] transition-colors cursor-pointer ${!invites || invites.length === 0 ? 'sticky top-8' : ''}`}
                onClick={() => setShowQRModal(true)}
              >
                <div className="flex items-center gap-3 mb-4">
                  <QrCode className="w-5 h-5 text-[#00F0FF]" />
                  <h3 className="font-bold uppercase tracking-wider">QR Code</h3>
                </div>
                <div className="bg-white p-4 rounded-lg mb-4">
                  <QRCode
                    value={user?.jnanagniId || ''}
                    size={256}
                    level="H"
                    className="w-full h-auto"
                  />
                </div>
                <p className="text-center text-sm text-white/80 font-bold mb-1">{user?.jnanagniId}</p>
                <p className="text-xs text-white/60 text-center">Click to view details</p>
              </motion.div>

              {/* Invites Notification Card */}
              {invites && invites.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-yellow-500/10 border-2 border-yellow-500 p-6 clip-chamfer animate-pulse"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Bell className="w-5 h-5 text-yellow-500" />
                    <h3 className="font-bold uppercase tracking-wider text-yellow-500">Pending Invites</h3>
                  </div>
                  <p className="text-3xl font-black text-yellow-500 mb-2">{invites.length}</p>
                  <p className="text-sm text-white/80">You have team invitation{invites.length > 1 ? 's' : ''} waiting</p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Pending Invites Section */}
          {invites && invites.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mb-12"
            >
              <div className="flex items-center gap-3 mb-6">
                <Bell className="w-6 h-6 text-yellow-500" />
                <h2 className="text-2xl font-black uppercase tracking-wider text-[#00F0FF] font-[var(--font-rajdhani)]">
                  Team Invitations
                </h2>
                <span className="bg-yellow-500 text-black font-bold text-xs px-3 py-1 rounded-full">
                  {invites.length} New
                </span>
              </div>
              <div className="grid gap-6">
                {invites.map((invite, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-r from-yellow-500/10 to-transparent border-l-4 border-yellow-500 p-6 clip-chamfer hover:from-yellow-500/20 transition-all"
                  >
                    <div className="flex flex-col lg:flex-row justify-between gap-6">
                      {/* Invite Details */}
                      <div className="flex-1">
                        <div className="flex items-start gap-4">
                          <div className="bg-yellow-500/20 p-3 rounded-lg">
                            <Users className="w-6 h-6 text-yellow-500" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                              {invite.event?.name}
                              <span className="text-xs bg-[#00F0FF]/20 text-[#00F0FF] px-2 py-1 rounded">
                                {invite.event?.category?.name || 'Event'}
                              </span>
                            </h3>
                            
                            <div className="space-y-2 mb-4">
                              <div className="flex items-center gap-2 text-white/80">
                                <Users className="w-4 h-4 text-[#00F0FF]" />
                                <span className="text-sm">Team: <span className="font-semibold">{invite.teamName}</span></span>
                              </div>
                              
                              <div className="flex items-center gap-2 text-white/80">
                                <User className="w-4 h-4 text-[#00F0FF]" />
                                <span className="text-sm">
                                  Invited by: <span className="font-semibold">{invite.registeredBy?.name}</span>
                                  <span className="text-white/60 ml-1">({invite.registeredBy?.email})</span>
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-white/60">
                                <Clock className="w-4 h-4" />
                                <span className="text-xs">
                                  {invite.invitedAt ? new Date(invite.invitedAt).toLocaleDateString('en-US', { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  }) : 'Recently'}
                                </span>
                              </div>
                            </div>

                            {/* Event Details */}
                            {invite.event && (
                              <div className="bg-white/5 p-3 rounded-lg text-sm text-white/60">
                                <div className="grid grid-cols-2 gap-2">
                                  {invite.event.venue && (
                                    <div>
                                      <span className="text-white/40">Venue:</span> {invite.event.venue}
                                    </div>
                                  )}
                                  {invite.event.date && (
                                    <div>
                                      <span className="text-white/40">Date:</span> {new Date(invite.event.date).toLocaleDateString()}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex lg:flex-col gap-3 lg:justify-center">
                        <button
                          onClick={() => handleAcceptInvite(invite)}
                          className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-green-500 text-white font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-green-600 transition-all hover:scale-105 clip-chamfer"
                        >
                          <Check className="w-4 h-4" />
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectInvite(invite._id)}
                          className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-red-500 text-white font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-red-600 transition-all hover:scale-105 clip-chamfer"
                        >
                          <XIcon className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Registrations Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-2xl font-black uppercase tracking-wider text-[#00F0FF] mb-6 font-[var(--font-rajdhani)]">
              My Registrations
            </h2>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-white/60 mt-4">Loading registrations...</p>
              </div>
            ) : registrations.length === 0 ? (
              <div className="bg-white/5 border border-white/20 p-12 text-center clip-chamfer">
                <Calendar className="w-16 h-16 text-white/20 mx-auto mb-4" />
                <p className="text-white/60 text-lg">No registrations yet</p>
                <p className="text-white/40 text-sm mt-2">Register for events to see them here</p>
              </div>
            ) : (
              <div className="grid gap-6">
                {registrations.map((registration) => (
                  <div
                    key={registration._id}
                    className="bg-white/5 border border-white/20 p-6 clip-chamfer hover:border-[#00F0FF] transition-colors"
                  >
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Event Poster */}
                      {registration.event?.poster && (
                        <div className="w-full md:w-48 h-48 flex-shrink-0">
                          <img
                            src={`${API_BASE_URL}/${registration.event.poster.replace(/^\/+/, '')}`}
                            alt={registration.event.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {/* Event Details */}
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-[#00F0FF] mb-2">
                          {registration.event?.name}
                        </h3>
                        
                        {registration.teamName && (
                          <div className="flex items-center gap-2 mb-3">
                            <Users className="w-4 h-4 text-white/60" />
                            <span className="text-white/80">Team: {registration.teamName}</span>
                            <span className="text-xs bg-white/10 text-white/60 px-2 py-1 rounded">
                            {registration.registeredBy._id===user?._id ? 'Leader' : 'Member'}
                            </span>
                          </div>
                        )}

                        {/* Team Members */}
                        {registration.teamMembers && registration.teamMembers.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm text-white/60 mb-2">Team Members:</p>
                            <div className="flex flex-wrap gap-2">
                              {registration.teamMembers.map((member, idx) => (
                                <span
                                  key={idx}
                                  className={`text-xs px-3 py-1 border ${
                                    member.status === 'accepted'
                                      ? 'border-green-500 text-green-500'
                                      : 'border-yellow-500 text-yellow-500'
                                  }`}
                                >
                                  {member.user?.name || member.email} ({member.status})
                                    <button
                                      onClick={() => handleRemoveTeamMember(registration._id, member.user?._id || member.user)}
                                      className="ml-2 text-red-500 hover:text-red-700"
                                    >
                                      <XIcon className="w-3 h-3 inline-block" />
                                    </button>
                                  
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Invite Team Member */}
                        {registration.event?.participationType === 'group' && registration.registeredBy._id == user?._id && (
                          <div className="mt-4">
                            <InviteMemberForm onInvite={(payload) => handleInviteMember(registration._id, payload)} />
                          </div>
                        )}

                        {/* Registration Status */}
                        <div className="flex flex-wrap gap-3 mt-4">
                          <span className={`text-sm px-3 py-1 border ${
                            registration.status === 'active'
                              ? 'border-green-500 text-green-500'
                              : registration.status === 'cancelled'
                              ? 'border-red-500 text-red-500'
                              : 'border-yellow-500 text-yellow-500'
                          }`}>
                            Status: {registration.status}
                          </span>
                          <span className="text-sm text-white/40">
                            Registered: {new Date(registration.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Pass Orders Section */}
          {passOrders && passOrders.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-12"
            >
              <div className="flex items-center gap-3 mb-6">
                <ShoppingCart className="w-6 h-6 text-cyan-400" />
                <h2 className="text-2xl font-black uppercase tracking-wider text-[#00F0FF] font-[var(--font-rajdhani)]">
                  My Pass Orders
                </h2>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {passOrders.map((passOrder, index) => (
                  <motion.div
                    key={passOrder._id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-xl p-6 hover:border-cyan-500/50 transition-all"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Pass Type</p>
                        <p className="text-white font-bold text-lg capitalize">{passOrder.passId.type || 'Standard Pass'}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap ${
                          passOrder.paymentStatus === 'verified'
                            ? 'bg-green-500/20 text-green-400'
                            : passOrder.paymentStatus === 'pending'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : passOrder.paymentStatus === 'rejected'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        {passOrder.paymentStatus || 'Pending'}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between text-white/70">
                        <span>Amount Paid:</span>
                        <span className="text-cyan-400 font-bold">₹{passOrder.amountPaid || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-white/70">
                        <span>Transaction ID:</span>
                        <span className="text-white/90 font-mono text-xs">{passOrder.transactionId?.slice(-8).toUpperCase() || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-white/70">
                        <span>Ordered on:</span>
                        <span className="text-white/90">
                          {new Date(passOrder.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Action Button */}
                    {passOrder.paymentStatus === 'pending' && (
                      <button
                        onClick={() => router.push('/passes')}
                        className="w-full mt-4 px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 font-bold text-sm uppercase tracking-wider rounded-lg transition-colors"
                      >
                        Complete Payment
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQRModal(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-black border-2 border-[#00F0FF] w-full max-w-md p-8 clip-chamfer"
          >
            <button
              onClick={() => setShowQRModal(false)}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h2 className="text-2xl font-black uppercase tracking-wider text-[#00F0FF] mb-6 font-[var(--font-rajdhani)] text-center">
              Your QR Code
            </h2>

            <div className="bg-white p-6 rounded-lg mb-6">
              <QRCode
                id="qr-code-svg"
                value={user?.jnanagniId || ''}
                size={256}
                level="H"
                className="w-full h-auto"
              />
            </div>

            <div className="text-center mb-6">
              <p className="text-[#00F0FF] text-2xl font-black mb-1">{user?.jnanagniId}</p>
              <p className="text-white/60 text-sm">{user?.name}</p>
              <p className="text-white/40 text-xs mt-1">{user?.email}</p>
            </div>

            <button
              onClick={downloadQRCode}
              className="w-full flex items-center justify-center gap-2 bg-[#00F0FF] text-black font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-white transition-colors clip-chamfer"
            >
              <Download className="w-4 h-4" />
              Download QR Code
            </button>

            <p className="text-white/40 text-xs text-center mt-4">
              Show this QR code for event check-in and verification
            </p>
          </motion.div>
        </div>
      )}

      {/* Member Acceptance Form */}
      <MemberAcceptanceForm
        isOpen={showMemberAcceptanceForm}
        onClose={() => setShowMemberAcceptanceForm(false)}
        invite={selectedInvite}
        onSuccess={handleMemberAcceptanceSuccess}
      />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        user={user}
      />
    </div>
  );
}


const InviteMemberForm = ({ onInvite }) => {
  const [isInviting, setIsInviting] = useState(false);
  const [payload, setPayload] = useState({ email: '', jnanagniId: '' });
  const [error, setError] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate that at least one field is filled
    if (!payload.email && !payload.jnanagniId) {
      setError('Please provide either an email or Jnanagni ID');
      return;
    }

    setIsInviting(true);
    try {
      await onInvite(payload);
      setPayload({ email: '', jnanagniId: '' });
    } catch (error) {
      console.error('Invitation failed:', error);
      setError(error.message || 'Failed to send invitation');
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3">
        <input
          type="email"
          placeholder="Team Member's Email (optional)"
          value={payload.email}
          onChange={(e) => setPayload({...payload, email: e.target.value})}
          className="flex-1 px-4 py-2 bg-white/5 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:border-[#00F0FF] clip-chamfer"
        />
        <input
          type="text"
          placeholder="Team Member's Jnanagni ID (optional)"
          value={payload.jnanagniId}
          onChange={(e) => setPayload({...payload, jnanagniId: e.target.value})}
          className="flex-1 px-4 py-2 bg-white/5 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:border-[#00F0FF] clip-chamfer"
        />
        <button
          type="submit"
          disabled={isInviting}
          className="flex-shrink-0 bg-[#00F0FF] text-black font-bold text-sm uppercase tracking-wider px-6 py-2 hover:bg-white transition-colors clip-chamfer disabled:opacity-50"
        >
          {isInviting ? 'Inviting...' : 'Invite Member'}
        </button>
      </form>
      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  );
};