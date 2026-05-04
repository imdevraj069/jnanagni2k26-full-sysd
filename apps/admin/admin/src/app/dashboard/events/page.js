'use client';

import { useEffect, useState } from 'react';
import { getEvents, getMyEvents, deleteEventAction } from '@/actions/dashboard.actions';
import { useAuthStore } from '@/store/authStore';
import Table from '@/components/Table';
import Link from 'next/link';
import Button from '@/components/Button';
import Input from '@/components/Input';

export default function EventsPage() {
  const { user } = useAuthStore();
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  
  // Role checks
  const isAdmin = user?.role === 'admin' || user?.specialRoles?.includes('admin');
  const isCategoryLead = user?.specialRoles?.includes('category_lead');
  const canCreate = isAdmin || isCategoryLead;

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    // Client-side filtering
    const lower = search.toLowerCase();
    const filtered = events.filter(e => 
      e.name.toLowerCase().includes(lower) || 
      e.venue?.toLowerCase().includes(lower) ||
      e.category?.name?.toLowerCase().includes(lower)
    );
    setFilteredEvents(filtered);
  }, [search, events]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      let response;

      // Smart Fetch Logic
      if (isAdmin) {
        // Admin fetches everything (paginated usually, here we fetch first batch for table)
        response = await getEvents(1, 100); 
      } else {
        // Leads, Coordinators, Volunteers fetch ONLY their events
        response = await getMyEvents(); 
      }

      // Handle different response structures
      const data = response.data?.docs || response.data || response || [];
      // Normalize data if array
      const eventsArray = Array.isArray(data) ? data : [];
      
      setEvents(eventsArray);
      setFilteredEvents(eventsArray);
    } catch (error) {
      console.error('Error fetching events:', error);
      setError('Failed to fetch events. ' + (error.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!isAdmin && !isCategoryLead) {
      alert("Only Admins or Category Leads can delete events.");
      return;
    }
    if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      try {
        await deleteEventAction(eventId);
        setEvents(events.filter(e => e._id !== eventId));
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to delete event');
      }
    }
  };

  const columns = [
    {
      header: 'Event',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--wp-primary)]">{row.name}</p>
          <p className="text-xs text-[var(--text-secondary)]">{new Date(row.date).toLocaleDateString()}</p>
        </div>
      ),
    },
    {
      header: 'Category',
      render: (row) => (
        <span>{row.category?.name || 'N/A'}</span>
      ),
    },
    {
      header: 'Venue',
      accessor: 'venue',
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2 flex-wrap">
          <Link href={`/dashboard/events/${row._id}/edit`}>
            <Button variant="secondary" size="sm">
              Edit
            </Button>
          </Link>
          <Link href={`/dashboard/events/${row._id}/registrations`}>
            <Button variant="secondary" size="sm">
              Registrations
            </Button>
          </Link>
          <Link href={`/dashboard/events/${row._id}/attendance`}>
            <Button variant="secondary" size="sm">
              Attendance
            </Button>
          </Link>
          <Link href={`/dashboard/events/${row._id}/certificates`}>
            <Button variant="secondary" size="sm">
              Certificates
            </Button>
          </Link>
          <Link href={`/dashboard/results/${row._id}/rounds`}>
            <Button variant="secondary" size="sm">
              Rounds
            </Button>
          </Link>
          {(isAdmin || isCategoryLead) && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => handleDelete(row._id)}
            >
              Delete
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="wp-heading mb-2">
            Events Management
          </h1>
          <p className="text-[var(--text-secondary)]">
            {isAdmin ? 'Manage all system events' : 'Manage your assigned events'}
          </p>
        </div>
        
        {canCreate && (
            <Link href="/dashboard/events/create">
            <Button variant="primary" className="w-full md:w-auto">+ Create Event</Button>
            </Link>
        )}
      </div>

      {error && (
        <div className="wp-notice wp-notice-error">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-[var(--bg-card)] p-4 rounded border border-[var(--border-color)]">
        <Input 
            placeholder="Search events by name, venue, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mb-0"
        />
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">Loading events...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[var(--text-secondary)] mb-4">No events found</p>
            {canCreate && (
                <Link href="/dashboard/events/create">
                <Button variant="primary">Create First Event</Button>
                </Link>
            )}
          </div>
        ) : (
          <Table columns={columns} data={filteredEvents} />
        )}
      </div>
    </div>
  );
}