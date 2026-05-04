'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
    getEventById, 
    getRoundsAction,
    createRoundAction,
    activateRoundAction,
    deleteRoundAction
} from '@/actions/dashboard.actions';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Badge from '@/components/Badge';
import { FaTrash, FaPlay, FaPlus } from 'react-icons/fa';

export default function RoundsManagementPage() {
  const params = useParams();
  const router = useRouter();
  const { eventId } = params;

  const [event, setEvent] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newRound, setNewRound] = useState({
    name: '',
    description: '',
    qualifyingTeams: 0,
  });

  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const evtRes = await getEventById(eventId);
        setEvent(evtRes.data || evtRes);

        const roundsRes = await getRoundsAction(eventId);
        setRounds(Array.isArray(roundsRes) ? roundsRes : roundsRes?.data || []);
      } catch (err) {
        console.error('Error loading rounds:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [eventId]);

  const handleCreateRound = async () => {
    if (!newRound.name.trim()) {
      alert('Please enter a round name');
      return;
    }

    // Check if event has a valid requiredPassType
    if (!event?.requiredPassType || event.requiredPassType.trim() === '') {
      alert('⚠️ This event needs a Pass Type before creating rounds.\n\nPlease:\n1. Go back to Events\n2. Edit this event\n3. Select a Pass Type\n4. Save\n5. Then return here to create rounds');
      router.push(`/dashboard/events/${eventId}/edit`);
      return;
    }

    try {
      setSaving(true);
      const response = await createRoundAction(eventId, {
        name: newRound.name,
        description: newRound.description,
        qualifyingTeams: parseInt(newRound.qualifyingTeams) || 0,
      });

      setRounds([...rounds, response?.data || response]);
      setNewRound({ name: '', description: '', qualifyingTeams: 0 });
      setShowCreateForm(false);
      alert('Round created successfully!');
    } catch (err) {
      alert(err.message || 'Failed to create round');
    } finally {
      setSaving(false);
    }
  };

  const handleActivateRound = async (roundId) => {
    if (!confirm('Activate this round? This will allow result submission for this round.')) return;

    try {
      setSaving(true);
      await activateRoundAction(eventId, roundId);
      
      // Update UI
      const updatedRounds = rounds.map(r => 
        r._id === roundId ? { ...r, isActive: true } : { ...r, isActive: false }
      );
      setRounds(updatedRounds);
      alert('Round activated!');
    } catch (err) {
      alert(err.message || 'Failed to activate round');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRound = async (roundId) => {
    if (!confirm('Delete this round? This cannot be undone.')) return;

    try {
      setSaving(true);
      await deleteRoundAction(eventId, roundId);
      setRounds(rounds.filter(r => r._id !== roundId));
      alert('Round deleted!');
    } catch (err) {
      alert(err.message || 'Failed to delete round');
    } finally {
      setSaving(false);
    }
  };

  const handleNavigateToResults = (roundId) => {
    router.push(`/dashboard/results/${eventId}/round/${roundId}`);
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="wp-heading">Manage Rounds: {event?.name}</h1>
          <p className="text-[var(--text-secondary)] mt-2">Create and manage competition rounds</p>
        </div>
        <Button variant="secondary" onClick={() => router.back()}>Back</Button>
      </div>

      {/* Create Round Form */}
      {showCreateForm && (
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Create New Round</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Round Name</label>
              <Input 
                placeholder="e.g., Preliminary Round, Finals"
                value={newRound.name}
                onChange={(e) => setNewRound({ ...newRound, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Description</label>
              <Input 
                placeholder="e.g., Online MCQ assessment"
                value={newRound.description}
                onChange={(e) => setNewRound({ ...newRound, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Teams Qualifying to Next Round</label>
              <Input 
                type="number"
                placeholder="0 for final round"
                value={newRound.qualifyingTeams}
                onChange={(e) => setNewRound({ ...newRound, qualifyingTeams: e.target.value })}
              />
            </div>
            <div className="flex gap-3">
              <Button 
                variant="primary" 
                onClick={handleCreateRound}
                disabled={saving}
              >
                Create Round
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Rounds List */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg overflow-hidden">
        {rounds.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[var(--text-secondary)] mb-4">No rounds created yet</p>
            {!showCreateForm && (
              <Button 
                variant="primary"
                onClick={() => setShowCreateForm(true)}
              >
                <FaPlus className="mr-2" /> Create First Round
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {rounds.map((round, index) => (
              <div key={round._id} className="p-6 hover:bg-[var(--bg-tertiary)] transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{index + 1}. {round.name}</h3>
                      <Badge variant={round.isActive ? 'green' : 'secondary'}>
                        {round.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </Badge>
                    </div>
                    <p className="text-[var(--text-secondary)] mt-1">{round.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                  <div className="bg-[var(--bg-tertiary)] rounded p-3">
                    <p className="text-[var(--text-secondary)]">Qualifying Teams</p>
                    <p className="font-semibold mt-1">{round.qualifyingTeams || 'Final Round'}</p>
                  </div>
                  <div className="bg-[var(--bg-tertiary)] rounded p-3">
                    <p className="text-[var(--text-secondary)]">Results Published</p>
                    <p className="font-semibold mt-1">{round.resultsPublished ? 'Yes' : 'No'}</p>
                  </div>
                  <div className="bg-[var(--bg-tertiary)] rounded p-3">
                    <p className="text-[var(--text-secondary)]">Created</p>
                    <p className="font-semibold mt-1">{new Date(round.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    variant="primary"
                    size="sm"
                    onClick={() => handleNavigateToResults(round._id)}
                  >
                    Manage Results
                  </Button>
                  
                  {!round.isActive && (
                    <Button 
                      variant="secondary"
                      size="sm"
                      onClick={() => handleActivateRound(round._id)}
                      disabled={saving}
                    >
                      <FaPlay className="mr-2" /> Activate
                    </Button>
                  )}
                  
                  <Button 
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteRound(round._id)}
                    disabled={saving}
                  >
                    <FaTrash className="mr-2" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {rounds.length > 0 && !showCreateForm && (
        <Button 
          variant="primary"
          onClick={() => setShowCreateForm(true)}
        >
          <FaPlus className="mr-2" /> Add Another Round
        </Button>
      )}
    </div>
  );
}
