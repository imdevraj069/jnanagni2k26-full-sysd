'use client';

import { useEffect, useState } from 'react';
import { getEvents } from '@/actions/dashboard.actions';
import Link from 'next/link';
import Button from '@/components/Button';

export default function RegistrationsIndexPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // Fetch first page of events
        const res = await getEvents(1, 100); 
        setEvents(res.data?.docs || []);
      } catch(e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="wp-heading">Event Registrations</h1>
        <p className="text-[var(--text-secondary)]">Select an event to view its registrations</p>
      </div>

      <div className="wp-card p-4">
        {loading ? (
            <p className="text-[var(--text-secondary)]">Loading events...</p>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {events.map(event => (
                    <div key={event._id} className="p-4 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded hover:border-[var(--wp-primary)] transition-colors">
                        <h3 className="font-bold text-lg mb-1">{event.name}</h3>
                        <p className="text-sm text-[var(--text-secondary)] mb-4">{new Date(event.date).toLocaleDateString()}</p>
                        <Link href={`/dashboard/events/${event._id}/registrations`}>
                            <Button variant="secondary" size="sm" className="w-full">View Registrations</Button>
                        </Link>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}