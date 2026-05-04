'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
    getEventById, 
    getEventRegistrationsAction, 
    getEventResultsAction,
    saveResultsAction,
    deleteEventResultsAction,
    getRoundsAction,
    createRoundAction
} from '@/actions/dashboard.actions';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Badge from '@/components/Badge';

export default function ResultEditorPage() {
  const params = useParams();
  const router = useRouter();
  const { eventId } = params;

  const [event, setEvent] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [selectedRound, setSelectedRound] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [winners, setWinners] = useState([{ rank: 1, registrationId: '', score: '' }]);
  const [isPublished, setIsPublished] = useState(false);
  const [isFinalRound, setIsFinalRound] = useState(false);
  const [qualifiedRegistrations, setQualifiedRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // New round creation
  const [showNewRound, setShowNewRound] = useState(false);
  const [newRoundName, setNewRoundName] = useState('');
  const [newRoundNumber, setNewRoundNumber] = useState('');

  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        
        // 1. Fetch Event Info
        const evtRes = await getEventById(eventId);
        setEvent(evtRes.data || evtRes);

        // 2. Fetch All Rounds
        const roundsRes = await getRoundsAction(eventId);
        const roundsList = Array.isArray(roundsRes) ? roundsRes : roundsRes?.data || [];
        setRounds(roundsList);
        if (roundsList.length > 0) {
          setSelectedRound(roundsList[0]._id || roundsList[0].id);
        }

        // 3. Fetch Valid Registrations
        const regRes = await getEventRegistrationsAction(eventId, 1, 1000);
        const validRegs = (regRes.registrations || []).filter(r => r.status === 'active' || r.status === 'confirmed');
        setRegistrations(validRegs);

      } catch (err) {
        console.error('Error loading event data:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [eventId]);

  // Load results when round is selected
  useEffect(() => {
    async function loadResults() {
      if (!selectedRound || !rounds.length) return;
      try {
        const resRes = await getEventResultsAction(eventId, selectedRound);
        console.log('Raw getEventResults response:', resRes);
        
        // Get the selected round object to check if it's final
        const roundObj = rounds.find(r => (r._id || r.id) === selectedRound);
        const roundName = roundObj?.name?.toLowerCase() || '';
        const roundSeq = roundObj?.sequenceNumber || rounds.length;
        const isFinal = roundName.includes('final') && roundSeq === rounds.length;
        setIsFinalRound(isFinal);
        
        if (resRes) {
          // Handle both wrapped and unwrapped responses
          const resultData = resRes.data || resRes;
          console.log('Extracted resultData:', resultData);
          
          // Check if results array exists
          const resultsArray = resultData?.results || resultData?.winners || [];
          
          if (Array.isArray(resultsArray) && resultsArray.length > 0) {
            const existingWinners = resultsArray.map(w => ({
              rank: w.rank,
              registrationId: w.registration?._id || w.registration || w.registrationId,
              score: w.score
            }));
            console.log('Mapped winners:', existingWinners);
            setWinners(existingWinners);
            setIsPublished(resultData.published || false);
            
            // Set existing qualified registrations
            const qualified = resultData?.qualifiedForNextRound || [];
            setQualifiedRegistrations(
              qualified.map(q => (typeof q === 'string' ? q : q._id || q.id))
            );
          } else {
            console.log('No results found, showing empty form');
            setWinners([{ rank: 1, registrationId: '', score: '' }]);
            setIsPublished(false);
            setQualifiedRegistrations([]);
          }
        } else {
          console.log('No response received');
          setWinners([{ rank: 1, registrationId: '', score: '' }]);
          setIsPublished(false);
          setQualifiedRegistrations([]);
        }
      } catch (err) {
        console.error('Error loading results:', err);
        setWinners([{ rank: 1, registrationId: '', score: '' }]);
        setIsPublished(false);
        setQualifiedRegistrations([]);
      }
    }
    loadResults();
  }, [selectedRound, eventId, rounds]);

  const handleCreateRound = async () => {
    if (!newRoundName.trim()) {
      alert('Please enter a round name');
      return;
    }
    try {
      setSaving(true);
      const roundData = {
        name: newRoundName,
        roundNumber: parseInt(newRoundNumber) || rounds.length + 1
      };
      const res = await createRoundAction(eventId, roundData);
      const newRound = res?.data || res;
      setRounds([...rounds, newRound]);
      setSelectedRound(newRound._id || newRound.id);
      setShowNewRound(false);
      setNewRoundName('');
      setNewRoundNumber('');
      alert('Round created successfully!');
    } catch (err) {
      alert(err.message || 'Failed to create round');
    } finally {
      setSaving(false);
    }
  };

  const handleWinnerChange = (index, field, value) => {
    const newWinners = [...winners];
    newWinners[index][field] = value;
    setWinners(newWinners);
  };

  const addWinnerRow = () => {
    setWinners([...winners, { rank: winners.length + 1, registrationId: '', score: '' }]);
  };

  const removeWinnerRow = (index) => {
    setWinners(winners.filter((_, i) => i !== index));
  };

  const toggleQualification = (registrationId) => {
    setQualifiedRegistrations(prev => {
      if (prev.includes(registrationId)) {
        return prev.filter(id => id !== registrationId);
      } else {
        return [...prev, registrationId];
      }
    });
  };

  const handleSave = async (publishStatus = false) => {
    if (!selectedRound) {
      alert('Please select a round first');
      return;
    }

    try {
      setSaving(true);
      const validWinners = winners.filter(w => w.registrationId);
      
      if (validWinners.length === 0) {
        alert("Please add at least one winner.");
        setSaving(false);
        return;
      }

      await saveResultsAction(eventId, selectedRound, {
        results: validWinners,
        qualifiedRegistrations: isFinalRound ? [] : qualifiedRegistrations,
        published: publishStatus
      });

      setIsPublished(publishStatus);
      alert(publishStatus ? "Results Published Live!" : "Draft Saved Successfully.");
    } catch (err) {
      alert(err.message || "Failed to save results");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedRound) {
      alert('Please select a round first');
      return;
    }
    if(confirm("Are you sure? This will delete all results for this round.")) {
        try {
          setSaving(true);
          await deleteEventResultsAction(eventId, selectedRound);
          setWinners([{ rank: 1, registrationId: '', score: '' }]);
          setIsPublished(false);
          alert('Results deleted successfully');
        } catch (err) {
          alert(err.message || 'Failed to delete results');
        } finally {
          setSaving(false);
        }
    }
  };

  if (loading && !event) return <div className="p-8 text-center text-gray-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
            <h1 className="wp-heading">Manage Results: {event?.name}</h1>
            <div className="flex items-center gap-2 mt-1">
                <p className="text-[var(--text-secondary)]">Status:</p>
                <Badge variant={isPublished ? 'green' : 'warning'}>
                    {isPublished ? 'LIVE (Visible to Public)' : 'DRAFT (Hidden)'}
                </Badge>
            </div>
        </div>
        <Button variant="secondary" onClick={() => router.back()}>Back</Button>
      </div>

      {/* Rounds Management */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Select Round</h2>
          <Button variant="primary" size="sm" onClick={() => setShowNewRound(!showNewRound)}>
            + New Round
          </Button>
        </div>

        {/* Create New Round Form */}
        {showNewRound && (
          <div className="mb-6 p-4 bg-[var(--bg-tertiary)] rounded border border-[var(--border-color)]">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <Input
                type="text"
                label="Round Name"
                placeholder="e.g., Qualifying Round"
                value={newRoundName}
                onChange={(e) => setNewRoundName(e.target.value)}
              />
              <Input
                type="number"
                label="Round Number"
                placeholder="e.g., 1"
                value={newRoundNumber}
                onChange={(e) => setNewRoundNumber(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="primary" size="sm" onClick={handleCreateRound} disabled={saving}>
                Create Round
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setShowNewRound(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Rounds List */}
        {rounds.length === 0 ? (
          <p className="text-[var(--text-secondary)]">No rounds created yet. Create one to add results.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {rounds.map(round => (
              <button
                key={round._id || round.id}
                onClick={() => setSelectedRound(round._id || round.id)}
                className={`p-3 rounded font-semibold transition-all ${
                  selectedRound === (round._id || round.id)
                    ? 'bg-[var(--wp-primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                {round.name || `Round ${round.roundNumber || 1}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Editor */}
      {selectedRound && (
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Enter Results</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-4 font-semibold text-[var(--text-secondary)] text-sm mb-2 uppercase">
                <div className="col-span-1">Rank</div>
                <div className="col-span-6">Participant / Team</div>
                <div className="col-span-4">Score / Note</div>
                <div className="col-span-1"></div>
            </div>

            {winners.map((winner, index) => (
                <div key={index} className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-1">
                        <Input 
                            type="number" 
                            value={winner.rank} 
                            onChange={(e) => handleWinnerChange(index, 'rank', e.target.value)}
                            className="mb-0"
                        />
                    </div>
                    <div className="col-span-6">
                        <select 
                            value={winner.registrationId}
                            onChange={(e) => handleWinnerChange(index, 'registrationId', e.target.value)}
                            className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[var(--wp-primary)]"
                        >
                            <option value="">Select Winner...</option>
                            {registrations.map(r => (
                                <option key={r._id} value={r._id}>
                                    {r.teamName ? `[TEAM] ${r.teamName}` : `[SOLO] ${r.registeredBy.name}`}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-span-4">
                        <Input 
                            placeholder="e.g. 98/100" 
                            value={winner.score} 
                            onChange={(e) => handleWinnerChange(index, 'score', e.target.value)}
                            className="mb-0"
                        />
                    </div>
                    <div className="col-span-1 text-center">
                        <button 
                            onClick={() => removeWinnerRow(index)}
                            className="text-red-400 hover:text-red-500 font-bold"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            ))}

            <Button variant="secondary" onClick={addWinnerRow} className="w-full mt-4 border-dashed">
                + Add Another Winner
            </Button>
          </div>

          {/* Qualification Selection for Non-Final Rounds */}
          {!isFinalRound && winners.filter(w => w.registrationId).length > 0 && (
            <div className="mt-8 pt-6 border-t border-[var(--border-color)]">
              <h3 className="text-base font-semibold mb-4">Select Teams Qualifying for Next Round</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-4">
                Check the teams below that will advance to the next round.
              </p>
              <div className="space-y-2">
                {winners
                  .filter(w => w.registrationId)
                  .map((winner, index) => {
                    const registration = registrations.find(r => r._id === winner.registrationId);
                    return (
                      <label key={winner.registrationId} className="flex items-center gap-3 p-3 bg-[var(--bg-tertiary)] rounded cursor-pointer hover:bg-[var(--bg-secondary)]">
                        <input
                          type="checkbox"
                          checked={qualifiedRegistrations.includes(winner.registrationId)}
                          onChange={() => toggleQualification(winner.registrationId)}
                          className="w-4 h-4 rounded cursor-pointer"
                        />
                        <span className="text-sm font-semibold text-[var(--wp-primary)]">Rank {winner.rank}</span>
                        <span className="text-sm">
                          {registration?.teamName ? `${registration.teamName}` : `${registration?.registeredBy?.name || 'Unknown'}`}
                        </span>
                        {winner.score && (
                          <span className="ml-auto text-sm text-[var(--text-secondary)]">Score: {winner.score}</span>
                        )}
                      </label>
                    );
                  })}
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-3">
                {qualifiedRegistrations.length} of {winners.filter(w => w.registrationId).length} teams selected to advance.
              </p>
            </div>
          )}

        <div className="mt-8 pt-6 border-t border-[var(--border-color)] flex justify-between items-center">
            <Button variant="danger" onClick={handleDelete} disabled={saving}>Delete Results</Button>
            
            <div className="flex gap-3">
                <Button 
                    variant="secondary" 
                    onClick={() => handleSave(false)} 
                    disabled={saving}
                >
                    Save Draft
                </Button>
                <Button 
                    variant="primary" 
                    onClick={() => handleSave(true)} 
                    disabled={saving}
                >
                    {isPublished ? 'Update Live Results' : 'Publish Results'}
                </Button>
            </div>
        </div>
      </div>
      )}
    </div>
  );
}