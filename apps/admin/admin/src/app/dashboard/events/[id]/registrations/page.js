'use client';

import { useEffect, useState } from 'react';
import { getEventRegistrationsAction, updateRegistrationStatus } from '@/actions/dashboard.actions';
import { useAuthStore } from '@/store/authStore';
import Table from '@/components/Table';
import Button from '@/components/Button';
import Badge from '@/components/Badge';
import RegistrationResponsesModal from '@/components/modals/RegistrationResponsesModal';
import VolunteerRequestsModal from '@/components/modals/VolunteerRequestsModal';
import { useRouter, useParams } from 'next/navigation';

export default function EventRegistrationsPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id;
  const { user } = useAuthStore();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [eventName, setEventName] = useState('');
  const [eventData, setEventData] = useState(null);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [isResponseModalOpen, setIsResponseModalOpen] = useState(false);
  const [isVolunteerModalOpen, setIsVolunteerModalOpen] = useState(false);

  // Role Checks
  const isAdmin = user?.role === 'admin' || user?.specialRoles?.includes('admin');
  const isCategoryLead = user?.specialRoles?.includes('category_lead');
  const isCoordinator = user?.specialRoles?.includes('event_coordinator');
  
  // Volunteers cannot change status
  const canManage = isAdmin || isCategoryLead || isCoordinator;

  useEffect(() => {
    fetchRegistrations();
  }, [eventId]);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const response = await getEventRegistrationsAction(eventId);
      setRegistrations(response.registrations || []);
      if (response.registrations?.length > 0) {
        setEventName(response.registrations[0].event?.name);
        setEventData(response.registrations[0].event);
      }
    } catch (err) {
      setError("Failed to load registrations. You might not have permission.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (registrationId, newStatus) => {
    if (!canManage) return;
    try {
      await updateRegistrationStatus(registrationId, newStatus);
      setRegistrations(prev => prev.map(r => r._id === registrationId ? { ...r, status: newStatus } : r));
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleViewResponses = (registration) => {
    setSelectedRegistration(registration);
    setIsResponseModalOpen(true);
  };

  const handleViewVolunteers = () => {
    setIsVolunteerModalOpen(true);
  };

  const columns = [
    {
      header: 'Participant',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.registeredBy?.name}</p>
          <p className="text-xs text-[var(--text-secondary)]">{row.registeredBy?.jnanagniId}</p>
        </div>
      ),
    },
    { header: 'Email', accessor: 'email', render: (row) => <span className="text-sm">{row.registeredBy?.email}</span> },
    { header: 'Contact', render: (row) => <span className="text-sm">{row.registeredBy?.contactNo}</span> },
    { 
      header: 'Type', 
      render: (row) => <Badge variant={row.teamName ? 'purple' : 'cyan'}>{row.teamName ? 'Team' : 'Solo'}</Badge> 
    },
    {
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'confirmed' ? 'green' : row.status === 'rejected' ? 'pink' : 'cyan'}>
            {row.status || 'pending'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => handleViewResponses(row)}>
              Responses
            </Button>
            {canManage ? (
                <>
                    {row.status !== 'cancelled' && (
                        <Button size="sm" variant="warming" onClick={() => handleStatusChange(row._id, 'cancelled')}>Cancel</Button>
                    )}
                    {row.status !== 'disqualified' && (
                        <Button size="sm" variant="danger" onClick={() => handleStatusChange(row._id, 'disqualified')}>Disqualify</Button>
                    )}
                </>
            ) : (
                <span className="text-xs text-gray-500 italic">View Only</span>
            )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="wp-heading">Registrations</h1>
            <p className="text-gray-400">{eventName || 'Event'}</p>
        </div>
        <div className="flex gap-2">
            <Button variant="secondary" onClick={handleViewVolunteers}>View Volunteers</Button>
            <Button variant="secondary" onClick={() => router.back()}>Back</Button>
        </div>
      </div>

      {error && <div className="p-4 bg-red-900/20 text-red-200 rounded border border-red-500">{error}</div>}

      <div className="wp-card overflow-hidden">
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> : 
         registrations.length === 0 ? <div className="p-8 text-center text-gray-400">No registrations found.</div> :
         <Table columns={columns} data={registrations} />
        }
      </div>

      <RegistrationResponsesModal
        isOpen={isResponseModalOpen}
        onClose={() => setIsResponseModalOpen(false)}
        registration={selectedRegistration}
        event={eventData}
      />

      <VolunteerRequestsModal
        isOpen={isVolunteerModalOpen}
        onClose={() => setIsVolunteerModalOpen(false)}
        eventId={eventId}
        event={eventData}
      />
    </div>
  );
}