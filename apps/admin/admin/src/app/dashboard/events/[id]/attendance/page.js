'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
    getEventById, 
    getRoundsAction,
    markAttendanceAction,
    markAbsentAction,
    getAttendanceStatsAction,
    getAttendanceListAction,
    getUserByJnanagniIdAction
} from '@/actions/dashboard.actions';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Badge from '@/components/Badge';
import QRCodeScanner from '@/components/QRCodeScanner';
import { FaTimes, FaQrcode } from 'react-icons/fa';

export default function AttendanceMarkingPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id;

  const [event, setEvent] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRound, setSelectedRound] = useState(null);
  const [jnanagniInput, setJnanagniInput] = useState('');
  const [attendanceData, setAttendanceData] = useState([]);
  const [stats, setStats] = useState(null);
  const [marking, setMarking] = useState(false);
  const [force, setForce] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const evtRes = await getEventById(eventId);
        setEvent(evtRes.data || evtRes);

        const roundsRes = await getRoundsAction(eventId);
        const roundsArray = Array.isArray(roundsRes) ? roundsRes : roundsRes?.data || [];
        setRounds(roundsArray);
        
        // Auto-select first active round
        const activeRound = roundsArray.find(r => r.isActive);
        if (activeRound) {
          setSelectedRound(activeRound._id);
          await loadAttendanceData(activeRound._id);
        }
      } catch (err) {
        console.error('Error loading attendance data:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [eventId]);

  const loadAttendanceData = async (roundId) => {
    try {
      setRefreshing(true);
      // Load both stats and attendance list in parallel
      const [statsRes, listRes] = await Promise.all([
        getAttendanceStatsAction(eventId, roundId),
        getAttendanceListAction(eventId, roundId)
      ]);
      
      console.log('Attendance Stats Response:', statsRes);
      console.log('Attendance List Response:', listRes);
      
      // Extract stats from summary
      if (listRes && listRes.summary) {
        setStats({
          presentCount: listRes.summary.totalPresent || 0,
          totalTeamsPresent: listRes.summary.totalTeamsPresent || 0,
          totalRegistrations: statsRes?.totalRegistrations || 0
        });
      } else {
        const statsData = statsRes?.data || statsRes;
        setStats(statsData);
      }
      
      // Extract attendance list - flatten presentMembers from all registrations
      let attendanceList = [];
      if (listRes && Array.isArray(listRes.attendanceList)) {
        // Flatten all presentMembers from each registration
        attendanceList = listRes.attendanceList.flatMap(registration => {
          if (registration.presentMembers && Array.isArray(registration.presentMembers)) {
            return registration.presentMembers.map(member => ({
              _id: member.userId || member._id,
              user: {
                name: member.name,
                jnanagniId: member.jnanagniId,
                email: member.email
              },
              jnanagniId: member.jnanagniId,
              name: member.name,
              markedAt: member.scannedAt,
              scannedBy: member.scannedBy,
              registrationId: registration.registrationId,
              teamName: registration.teamName
            }));
          }
          return [];
        });
      }
      
      console.log('Parsed Attendance List:', attendanceList);
      setAttendanceData(attendanceList);
    } catch (err) {
      console.error('Error loading attendance data:', err);
      setAttendanceData([]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleRoundChange = (roundId) => {
    setSelectedRound(roundId);
    loadAttendanceData(roundId);
    setJnanagniInput('');
  };

  const handleQRCodeScanned = async (scannedData) => {
    // The scanned data from QR code should be the Jnanagni ID
    const jnanagniId = scannedData.trim().toUpperCase();
    setJnanagniInput(jnanagniId);
    
    // Auto mark attendance after a brief delay
    setTimeout(() => {
      markAttendanceForQRCode(jnanagniId);
    }, 300);
  };

  const markAttendanceForQRCode = async (jnanagniId) => {
    if (!jnanagniId) {
      alert('Invalid QR code - no Jnanagni ID found');
      return;
    }

    if (!selectedRound) {
      alert('Please select a round first');
      setQrScannerOpen(false);
      return;
    }

    try {
      setMarking(true);
      
      // Lookup user first
      const user = await getUserByJnanagniIdAction(jnanagniId);
      
      const response = await markAttendanceAction(
        jnanagniId,
        eventId,
        selectedRound,
        force
      );

      alert(`✓ Attendance marked for ${user?.data?.name || jnanagniId}`);
      setJnanagniInput('');
      setQrScannerOpen(false);
      
      // Refresh attendance list
      await loadAttendanceData(selectedRound);
    } catch (err) {
      alert(err.message || 'Failed to mark attendance. Check if user qualifies for this round.');
      // Don't close scanner on error - allow retry
    } finally {
      setMarking(false);
    }
  };


  const handleMarkPresent = async () => {
    if (!jnanagniInput.trim()) {
      alert('Please enter a Jnanagni ID');
      return;
    }

    if (!selectedRound) {
      alert('Please select a round');
      return;
    }

    try {
      setMarking(true);
      
      // Lookup user first
      const user = await getUserByJnanagniIdAction(jnanagniInput.toUpperCase());
      
      const response = await markAttendanceAction(
        jnanagniInput.toUpperCase(),
        eventId,
        selectedRound,
        force
      );

      alert(`✓ Attendance marked for ${user?.data?.name || jnanagniInput}`);
      setJnanagniInput('');
      setForce(false);
      
      // Refresh attendance list
      await loadAttendanceData(selectedRound);
    } catch (err) {
      alert(err.message || 'Failed to mark attendance. Check if user qualifies for this round.');
    } finally {
      setMarking(false);
    }
  };

  const handleUnmark = async (attendanceId, jnanagniId) => {
    if (!confirm('Remove attendance for this participant?')) return;

    try {
      setMarking(true);
      await markAbsentAction(
        jnanagniId,
        eventId,
        selectedRound
      );
      
      alert('Attendance removed');
      
      // Refresh attendance list
      await loadAttendanceData(selectedRound);
    } catch (err) {
      alert(err.message || 'Failed to remove attendance');
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading...</div>;

  const activeRound = rounds.find(r => r._id === selectedRound);
  const activeRounds = rounds.filter(r => r.isActive);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="wp-heading">Mark Attendance: {event?.name}</h1>
          <p className="text-[var(--text-secondary)] mt-2">Scan or enter Jnanagni IDs to mark attendance</p>
        </div>
        <Button variant="secondary" onClick={() => router.back()}>Back</Button>
      </div>

      {activeRounds.length === 0 ? (
        <div className="bg-yellow-900 border border-yellow-700 rounded p-4 text-yellow-100">
          <p>⚠ No active rounds. <a href={`/dashboard/results/${eventId}`} className="underline">Create and activate a round first.</a></p>
        </div>
      ) : (
        <>
          {/* Round Selection */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-6">
            <label className="block text-sm font-semibold mb-3">Select Round</label>
            <select 
              value={selectedRound || ''}
              onChange={(e) => handleRoundChange(e.target.value)}
              className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-4 py-3 text-white focus:outline-none focus:border-[var(--wp-primary)]"
            >
              <option value="">Choose a round...</option>
              {activeRounds.map(round => (
                <option key={round._id} value={round._id}>
                  {round.name} {round.isActive && '(Active)'}
                </option>
              ))}
            </select>
          </div>

          {selectedRound && (
            <>
              {/* Attendance Marking Form */}
              <div className="bg-[var(--bg-card)] border border-[var(--wp-primary)] rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Mark Attendance</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Jnanagni ID</label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="JGN26-XXXX (or scan QR)"
                        value={jnanagniInput}
                        onChange={(e) => setJnanagniInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleMarkPresent()}
                        className="flex-1"
                      />
                      <Button 
                        variant="primary"
                        onClick={handleMarkPresent}
                        disabled={marking || !jnanagniInput.trim()}
                        title="Mark attendance for entered Jnanagni ID"
                      >
                        {marking ? 'Processing...' : 'Mark Present'}
                      </Button>
                      <Button 
                        variant="secondary"
                        onClick={() => setQrScannerOpen(true)}
                        disabled={marking || !selectedRound}
                        title="Open QR code scanner"
                        className="aspect-square flex items-center justify-center p-0"
                      >
                        <FaQrcode size={20} />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="force-check"
                      checked={force}
                      onChange={(e) => setForce(e.target.checked)}
                      className="mr-2"
                    />
                    <label htmlFor="force-check" className="text-sm cursor-pointer">
                      Force mark (even if not qualified)
                    </label>
                  </div>
                </div>
              </div>

              {/* Stats */}
              {stats && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-4">
                    <p className="text-[var(--text-secondary)] text-sm">Total Present</p>
                    <p className="text-2xl font-bold text-[var(--wp-primary)] mt-2">
                      {stats.presentCount || 0}
                    </p>
                  </div>
                  <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-4">
                    <p className="text-[var(--text-secondary)] text-sm">Total Registrations</p>
                    <p className="text-2xl font-bold mt-2">{stats.totalRegistrations || 0}</p>
                  </div>
                  <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-4">
                    <p className="text-[var(--text-secondary)] text-sm">Attendance %</p>
                    <p className="text-2xl font-bold text-[var(--wp-primary)] mt-2">
                      {stats.totalRegistrations > 0 
                        ? Math.round((stats.presentCount / stats.totalRegistrations) * 100)
                        : 0}%
                    </p>
                  </div>
                </div>
              )}

              {/* Marked Attendees List - FROM BACKEND */}
              {attendanceData.length > 0 ? (
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg overflow-hidden">
                  <div className="p-4 bg-[var(--bg-tertiary)] border-b border-[var(--border-color)] flex justify-between items-center">
                    <h3 className="font-semibold">Attendance List ({attendanceData.length})</h3>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={() => loadAttendanceData(selectedRound)}
                      disabled={refreshing}
                    >
                      {refreshing ? 'Refreshing...' : 'Refresh'}
                    </Button>
                  </div>
                  <div className="max-h-96 overflow-y-auto divide-y divide-[var(--border-color)]">
                    {attendanceData.map((attendee) => (
                      <div key={attendee._id} className="p-4 flex justify-between items-center hover:bg-[var(--bg-tertiary)]">
                        <div className="flex-1">
                          <p className="font-semibold">{attendee.user?.name || 'Unknown'}</p>
                          <p className="text-sm text-[var(--text-secondary)]">
                            {attendee.user?.jnanagniId || attendee.jnanagniId}
                          </p>
                          {attendee.markedAt && (
                            <p className="text-xs text-[var(--text-secondary)] mt-1">
                              Marked: {new Date(attendee.markedAt).toLocaleTimeString()}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="green">Present</Badge>
                          <button 
                            onClick={() => handleUnmark(attendee._id, attendee.user?.jnanagniId || attendee.jnanagniId)}
                            className="text-red-400 hover:text-red-500"
                            disabled={marking}
                            title="Remove attendance"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-8 text-center">
                  <p className="text-[var(--text-secondary)]">No attendance marked yet for this round</p>
                  <Button 
                    variant="secondary" 
                    size="sm"
                    onClick={() => loadAttendanceData(selectedRound)}
                    disabled={refreshing}
                    className="mt-4"
                  >
                    {refreshing ? 'Refreshing...' : 'Refresh List'}
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* QR Code Scanner Modal */}
      <QRCodeScanner 
        isOpen={qrScannerOpen}
        onScan={handleQRCodeScanned}
        onClose={() => setQrScannerOpen(false)}
      />
    </div>
  );
}
