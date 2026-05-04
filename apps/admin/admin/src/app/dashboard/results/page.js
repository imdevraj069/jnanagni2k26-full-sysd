'use client';

import { useEffect, useState } from 'react';
import { getMyEvents } from '@/actions/dashboard.actions';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Button from '@/components/Button';

export default function ResultsIndexPage() {
  const { user } = useAuthStore();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'admin' || user?.specialRoles?.includes('admin');
  const isCategoryLead = user?.specialRoles?.includes('category_lead');
  const isCoordinator = user?.specialRoles?.includes('event_coordinator');
  const canManage = isAdmin || isCategoryLead || isCoordinator;

  useEffect(() => {
    async function load() {
      try {
        const res = await getMyEvents(); 
        const data = res.data || res || [];
        setEvents(Array.isArray(data) ? data : []);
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
        <h1 className="wp-heading">Results & Rounds Management</h1>
        <p className="text-[var(--text-secondary)]">Manage event rounds, results, attendance, and certificates</p>
      </div>

      {!canManage && (
        <div className="bg-yellow-900 border border-yellow-700 rounded p-4 text-yellow-100">
          <p>⚠ You don't have permission to manage results. Contact your administrator.</p>
        </div>
      )}

      {canManage && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Help Section */}
          <div className="wp-card p-6 bg-gradient-to-br from-blue-900 to-blue-800 border-blue-700">
            <h3 className="text-lg font-semibold text-blue-100 mb-4">📚 Quick Guide</h3>
            <div className="space-y-3 text-sm text-blue-100">
              <div>
                <p className="font-semibold">1. Create Rounds</p>
                <p className="text-xs text-blue-200 mt-1">Set up preliminary, semifinal, final rounds</p>
              </div>
              <div>
                <p className="font-semibold">2. Mark Attendance</p>
                <p className="text-xs text-blue-200 mt-1">Scan/enter Jnanagni IDs for each round</p>
              </div>
              <div>
                <p className="font-semibold">3. Publish Results</p>
                <p className="text-xs text-blue-200 mt-1">Enter winners and publish for public view</p>
              </div>
              <div>
                <p className="font-semibold">4. Generate Certificates</p>
                <p className="text-xs text-blue-200 mt-1">Auto-generated for top 3, download anytime</p>
              </div>
            </div>
          </div>

          {/* Events List */}
          <div className="lg:col-span-2">
            {loading ? (
                <p className="text-[var(--text-secondary)]">Loading events...</p>
            ) : events.length === 0 ? (
                <div className="wp-card p-8 text-center">
                  <p className="text-[var(--text-secondary)] mb-4">You are not assigned to any events.</p>
                  <p className="text-sm text-[var(--text-secondary)]">Once an event is assigned to you, it will appear here.</p>
                </div>
            ) : (
                <div className="space-y-4">
                  {events.map(event => (
                    <div key={event._id} className="wp-card p-5 hover:border-[var(--wp-primary)] transition-all">
                      <div className="mb-3">
                          <h3 className="text-lg font-bold text-[var(--wp-primary)]">{event.name}</h3>
                          <p className="text-sm text-[var(--text-secondary)] mt-1">
                              📅 {new Date(event.date).toLocaleDateString()} • 🏢 {event.venue || 'TBA'}
                          </p>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <Link href={`/dashboard/results/${event._id}/rounds`}>
                            <Button variant="primary" size="sm">
                              🔄 Manage Rounds
                            </Button>
                        </Link>
                        <Link href={`/dashboard/events/${event._id}/attendance`}>
                            <Button variant="secondary" size="sm">
                              ✓ Attendance
                            </Button>
                        </Link>
                        <Link href={`/dashboard/results/${event._id}`}>
                            <Button variant="secondary" size="sm">
                              📊 Results
                            </Button>
                        </Link>
                        <Link href={`/dashboard/events/${event._id}/certificates`}>
                            <Button variant="secondary" size="sm">
                              🏆 Certificates
                            </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}