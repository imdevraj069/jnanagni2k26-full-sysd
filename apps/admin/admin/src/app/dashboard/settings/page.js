'use client';

import { useState } from 'react';
import Input from '@/components/Input';
import Button from '@/components/Button';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    siteName: 'Jnanagni',
    siteDescription: 'Techno-Cultural Event',
    maintenanceMode: false,
    registrationOpen: true,
    maxEventsPerUser: 5,
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value,
    });
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTimeout(() => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="wp-heading mb-2">Settings</h1>
        <p className="text-[var(--text-secondary)]">Manage admin dashboard settings</p>
      </div>

      {saved && (
        <div className="wp-notice wp-notice-success">
          <p className="text-sm">✓ Settings saved successfully!</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">General Settings</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Site Name"
              name="siteName"
              value={settings.siteName}
              onChange={handleChange}
              placeholder="Enter site name"
            />

            <div>
              <label className="block text-sm font-semibold mb-2 text-[var(--text-primary)] uppercase tracking-wide">
                Site Description
              </label>
              <textarea
                name="siteDescription"
                value={settings.siteDescription}
                onChange={handleChange}
                placeholder="Enter site description"
                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-4 py-3 text-base focus:outline-none focus:border-[var(--wp-primary)] transition-all duration-300 resize-none"
                rows="3"
              ></textarea>
            </div>

            <Button type="submit" variant="primary" className="w-full">
              Save Settings
            </Button>
          </form>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Feature Settings</h2>
          <div className="space-y-4">
            <label className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-tertiary)] cursor-pointer hover:bg-[var(--bg-tertiary)]/80 transition-all">
              <input
                type="checkbox"
                name="maintenanceMode"
                checked={settings.maintenanceMode}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Maintenance Mode</p>
                <p className="text-xs text-[var(--text-secondary)]">Enable maintenance mode for the dashboard</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-tertiary)] cursor-pointer hover:bg-[var(--bg-tertiary)]/80 transition-all">
              <input
                type="checkbox"
                name="registrationOpen"
                checked={settings.registrationOpen}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Registrations Open</p>
                <p className="text-xs text-[var(--text-secondary)]">Allow users to register for events</p>
              </div>
            </label>

            <Input
              label="Max Events Per User"
              type="number"
              name="maxEventsPerUser"
              value={settings.maxEventsPerUser}
              onChange={handleChange}
              min="1"
              max="50"
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              onClick={handleSubmit}
            >
              Save Features
            </Button>
          </div>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4 lg:col-span-2">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">System Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">Platform</p>
              <p className="text-lg font-bold text-[var(--wp-primary)]">Jnanagni Admin</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">Version</p>
              <p className="text-lg font-bold text-[var(--wp-primary)]">1.0.0</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">Last Updated</p>
              <p className="text-lg font-bold text-[var(--wp-primary)]">{new Date().toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">Status</p>
              <p className="text-lg font-bold text-[var(--wp-success)]">Active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
