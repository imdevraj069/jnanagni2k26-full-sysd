'use client';

export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[var(--bg-primary)]">
      <div className="relative w-24 h-24">
        {/* Spinner */}
        <div className="absolute inset-0 rounded-full border-4 border-[var(--border-color)] border-t-[var(--wp-primary)] animate-spin"></div>
        
        {/* Center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Loading...</span>
        </div>
      </div>
    </div>
  );
}
