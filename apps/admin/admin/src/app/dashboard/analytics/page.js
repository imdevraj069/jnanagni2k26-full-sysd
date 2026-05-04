'use client';

import { useEffect, useState } from 'react';
import { getAnalytics } from '@/actions/dashboard.actions';

const SimpleBarChart = ({ data, color = 'var(--wp-primary)' }) => {
  if (!data || data.length === 0) return <p className="text-sm text-[var(--text-secondary)]">No data available</p>;
  
  const max = Math.max(...data.map(d => d.count));
  
  return (
    <div className="space-y-3 pt-4">
      {data.map((item, i) => (
        <div key={i} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-white font-medium">{item._id || 'Unknown'}</span>
            <span className="text-[var(--text-secondary)]">{item.count}</span>
          </div>
          <div className="h-2 w-full bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `${(item.count / max) * 100}%`,
                backgroundColor: color 
              }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await getAnalytics();
      setData(res);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="p-8 text-center text-[var(--text-secondary)]">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="wp-heading mb-2">Analytics</h1>
        <p className="text-[var(--text-secondary)]">Real-time system insights</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Registrations by Category */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Registrations by Category</h2>
          <SimpleBarChart data={data?.registrationsByCategory} color="var(--wp-warning)" />
        </div>

        {/* User Growth */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">User Growth (Months)</h2>
          <SimpleBarChart data={data?.userGrowth} color="var(--wp-primary)" />
        </div>

        {/* College Distribution */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Top 5 Colleges</h2>
          <SimpleBarChart data={data?.collegeStats} color="var(--wp-danger)" />
        </div>

        {/* Payment Stats */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Payment Status</h2>
          <div className="flex flex-wrap gap-4 pt-4">
            {data?.paymentStats?.map((stat) => (
               <div key={stat._id} className="bg-[var(--bg-tertiary)] px-4 py-3 rounded-lg border border-[var(--border-color)] flex-1 min-w-[120px] text-center">
                  <p className="text-xs text-[var(--text-secondary)] uppercase mb-1">{stat._id}</p>
                  <p className="text-2xl font-bold text-white">{stat.count}</p>
               </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}