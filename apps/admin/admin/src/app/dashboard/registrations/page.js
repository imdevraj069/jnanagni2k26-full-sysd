'use client';

import { useEffect, useState } from 'react';
import { getAllRegistrationsAction, getEvents } from '@/actions/dashboard.actions';
import Table from '@/components/Table';
import Badge from '@/components/Badge';
import Button from '@/components/Button';
import Link from 'next/link';

export default function AllRegistrationsPage() {
  const [allRegistrations, setAllRegistrations] = useState([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [regRes, eventRes] = await Promise.all([
          getAllRegistrationsAction(),
          getEvents(1, 100) // Fetch list of events for filter dropdown
        ]);

        const regs = regRes.registrations || regRes.data || [];
        const evts = eventRes.data?.docs || [];

        setAllRegistrations(regs);
        setFilteredRegistrations(regs);
        setEvents(evts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Filter Logic
  useEffect(() => {
    let result = allRegistrations;

    // 1. Filter by Event
    if (selectedEvent !== 'all') {
      result = result.filter(r => r.event?._id === selectedEvent || r.event === selectedEvent);
    }

    // 2. Search Filter
    if (searchQuery) {
      const lower = searchQuery.toLowerCase();
      result = result.filter(r => 
        r.registeredBy?.name?.toLowerCase().includes(lower) ||
        r.registeredBy?.jnanagniId?.toLowerCase().includes(lower) ||
        r.teamName?.toLowerCase().includes(lower)
      );
    }

    setFilteredRegistrations(result);
  }, [selectedEvent, searchQuery, allRegistrations]);

  const columns = [
    {
      header: 'Participant/Team',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.teamName || row.registeredBy?.name}</p>
          {row.teamName && <p className="text-xs text-[var(--text-secondary)]">Leader: {row.registeredBy?.name}</p>}
          <p className="text-xs text-[var(--text-secondary)]">{row.registeredBy?.jnanagniId}</p>
        </div>
      ),
    },
    {
      header: 'Event',
      render: (row) => <span className="text-sm">{row.event?.name || 'Unknown Event'}</span>
    },
    {
      header: 'Contact',
      render: (row) => <span className="text-sm text-[var(--text-secondary)]">{row.registeredBy?.email}</span>
    },
    {
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : row.status === 'cancelled' ? 'danger' : 'warning'}>
          {row.status}
        </Badge>
      )
    },
    {
      header: 'Action',
      render: (row) => (
        <Link href={`/dashboard/events/${row.event?._id}/registrations`}>
            <Button size="sm" variant="secondary">Manage</Button>
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h1 className="wp-heading">All Registrations</h1>
        
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <select 
            value={selectedEvent} 
            onChange={(e) => setSelectedEvent(e.target.value)}
            className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[var(--wp-primary)]"
          >
            <option value="all">All Events</option>
            {events.map(e => (
              <option key={e._id} value={e._id}>{e.name}</option>
            ))}
          </select>

          <input 
            type="text" 
            placeholder="Search participant..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[var(--wp-primary)]"
          />
        </div>
      </div>

      <div className="wp-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading registrations...</div>
        ) : (
          <Table columns={columns} data={filteredRegistrations} />
        )}
      </div>
    </div>
  );
}