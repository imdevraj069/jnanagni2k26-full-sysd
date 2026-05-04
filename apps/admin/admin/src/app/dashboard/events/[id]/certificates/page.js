'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
    getEventById, 
    getWinnerCertificatesByEventAction,
    getParticipationCertificatesByEventAction,
    getRoundsAction
} from '@/actions/dashboard.actions';
import Button from '@/components/Button';
import Badge from '@/components/Badge';
import { FaDownload, FaFileDownload } from 'react-icons/fa';

export default function CertificatesPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id;

  const [event, setEvent] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [selectedRound, setSelectedRound] = useState(null);
  const [certificateType, setCertificateType] = useState('winner'); // 'winner' or 'participation'
  
  const [winnerCertificates, setWinnerCertificates] = useState([]);
  const [participationCertificates, setParticipationCertificates] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [searchUser, setSearchUser] = useState('');

  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        
        // 1. Fetch Event Info
        const evtRes = await getEventById(eventId);
        setEvent(evtRes.data || evtRes);

        // 2. Fetch All Rounds for this event
        const roundsRes = await getRoundsAction(eventId);
        const roundsList = Array.isArray(roundsRes) ? roundsRes : roundsRes?.data || [];
        setRounds(roundsList);
        if (roundsList.length > 0) {
          setSelectedRound(roundsList[0]._id || roundsList[0].id);
        }

        // 3. Fetch Winner Certificates
        const winnersRes = await getWinnerCertificatesByEventAction(eventId);
        console.log('Winner Certificates Response:', winnersRes);
        let winnersList = [];
        if (Array.isArray(winnersRes)) {
          winnersList = winnersRes;
        } else if (winnersRes?.data && Array.isArray(winnersRes.data)) {
          winnersList = winnersRes.data;
        }
        console.log('Parsed Winner Certificates:', winnersList);
        setWinnerCertificates(winnersList);

        // 4. Fetch Participation Certificates
        const partRes = await getParticipationCertificatesByEventAction(eventId);
        console.log('Participation Certificates Response:', partRes);
        let partList = [];
        if (Array.isArray(partRes)) {
          partList = partRes;
        } else if (partRes?.data && Array.isArray(partRes.data)) {
          partList = partRes.data;
        }
        console.log('Parsed Participation Certificates:', partList);
        if (partList.length > 0) {
          console.log('First Participation Certificate Full Object:', JSON.stringify(partList[0], null, 2));
          console.log('Certificate roundId:', partList[0].roundId);
          console.log('Certificate round:', partList[0].round);
          console.log('Certificate registration:', partList[0].registration);
        }
        setParticipationCertificates(partList);

      } catch (err) {
        console.error('Error loading certificates:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [eventId]);

  // Filter certificates by selected round
  const filteredCertificates = certificateType === 'winner' 
    ? winnerCertificates.filter(c => {
        // Winner certificates only show for FINAL round
        // Only include if roundReached is "Final"
        return c.roundReached === 'Final' || c.roundReached?.toLowerCase() === 'final';
      })
    : participationCertificates; // Participation certificates are event-wide, not round-specific

  const handleDownloadCertificate = (certificate) => {
    alert(`Download certificate: ${certificate.certificateId}\nEvent: ${certificate.event?.name}\nUser: ${certificate.user?.name}`);
  };

  if (loading && !event) return <div className="p-8 text-center text-gray-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="wp-heading">Certificates: {event?.name}</h1>
          <p className="text-[var(--text-secondary)] mt-2">View and download certificates for participants</p>
        </div>
        <Button variant="secondary" onClick={() => router.back()}>Back</Button>
      </div>

      {/* Round Tabs - Only for Participation Certificates */}
      {rounds.length > 0 && certificateType === 'participation' && (
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-4">
          <p className="text-sm font-semibold mb-3 text-[var(--text-secondary)]">Filter by Round:</p>
          <div className="flex flex-wrap gap-2">
            {rounds.map((round) => (
              <button
                key={round._id || round.id}
                onClick={() => setSelectedRound(round._id || round.id)}
                className={`px-4 py-2 rounded font-semibold transition-all ${
                  selectedRound === (round._id || round.id)
                    ? 'bg-[var(--wp-primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                {round.name || `Round ${round.roundNumber || 1}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Certificate Type Toggle */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-4">
        <p className="text-sm font-semibold mb-3 text-[var(--text-secondary)]">Certificate Type:</p>
        <div className="flex gap-3">
          <button
            onClick={() => setCertificateType('winner')}
            className={`px-6 py-2 rounded font-semibold transition-all ${
              certificateType === 'winner'
                ? 'bg-[var(--wp-primary)] text-white'
                : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
            }`}
          >
            🏆 Winner Certificates
          </button>
          <button
            onClick={() => setCertificateType('participation')}
            className={`px-6 py-2 rounded font-semibold transition-all ${
              certificateType === 'participation'
                ? 'bg-[var(--wp-primary)] text-white'
                : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
            }`}
          >
            📜 Participation Certificates
          </button>
        </div>
      </div>

      {/* Certificates List */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          {certificateType === 'winner' ? '🏆 Winner Certificates' : '📜 Participation Certificates'}
          <Badge variant={certificateType === 'winner' ? 'gold' : 'blue'} size="sm">
            {filteredCertificates.length}
          </Badge>
        </h2>

        {console.log('Filtered Certificates:', filteredCertificates)}

        {filteredCertificates.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-secondary)] text-lg mb-2">
              {certificateType === 'winner'
                ? 'No winner certificates found'
                : rounds.length === 0
                ? 'No rounds created yet'
                : 'No participation certificates for this round'}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {certificateType === 'winner' 
                ? 'Winner certificates are auto-generated only after the final round results are published. Winners get excellence or achievement certificates.'
                : 'Participation certificates are issued to all participants in the event'}
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredCertificates.map((cert, idx) => (
              <div
                key={cert._id || idx}
                className="flex items-center justify-between p-4 bg-[var(--bg-tertiary)] rounded hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    {certificateType === 'winner' && (
                      <span className="text-lg font-bold text-[var(--wp-primary)]">
                        #{idx + 1}
                      </span>
                    )}
                    <div>
                      <p className="font-semibold">{cert.user?.name || cert.userName || 'Unknown'}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {cert.user?.jnanagniId || cert.jnanagniId || 'N/A'} • {cert.event?.name || cert.eventName || 'N/A'}
                      </p>
                      {(cert.roundId || cert.round?._id || cert.roundName) && (
                        <p className="text-xs text-[var(--text-secondary)] mt-1">
                          Round: {cert.roundName || cert.round?.name || cert.roundId}
                        </p>
                      )}
                      {cert.certificateId && (
                        <p className="text-xs text-[var(--text-secondary)] mt-1">
                          ID: {cert.certificateId}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {certificateType === 'winner' && (
                    <Badge variant={idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze'}>
                      {idx === 0 ? '1st' : idx === 1 ? '2nd' : '3rd'}
                    </Badge>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDownloadCertificate(cert)}
                  >
                    <FaDownload />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bulk Export */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Bulk Export</h3>
        <p className="text-[var(--text-secondary)] text-sm mb-4">
          Export all {certificateType === 'winner' ? 'winner' : 'participation'} certificates for this event
        </p>
        <Button variant="primary" size="lg">
          <FaFileDownload className="mr-2" /> Export {certificateType === 'winner' ? 'Winner' : 'Participation'} Certificates (CSV)
        </Button>
      </div>

      {/* Info Box */}
      <div className="bg-blue-900 border border-blue-700 rounded p-4 text-blue-100 text-sm">
        <p className="font-semibold mb-2">📋 Certificate Management</p>
        <ul className="space-y-1 text-xs">
          <li>✓ Certificates auto-generate when results are published</li>
          <li>✓ Filter certificates by round to view specific certificates</li>
          <li>✓ Toggle between winner and participation certificates</li>
          <li>✓ Download and print certificates anytime</li>
        </ul>
      </div>
    </div>
  );
}
