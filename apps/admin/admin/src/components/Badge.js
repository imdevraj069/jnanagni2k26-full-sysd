'use client';

export default function Badge({ variant = 'primary', children }) {
  const variants = {
    primary: 'bg-[var(--wp-primary)]/20 text-[var(--wp-primary)] border border-[var(--wp-primary)]',
    success: 'bg-[var(--wp-success)]/20 text-[var(--wp-success)] border border-[var(--wp-success)]',
    danger: 'bg-[var(--wp-danger)]/20 text-[var(--wp-danger)] border border-[var(--wp-danger)]',
    warning: 'bg-[var(--wp-warning)]/20 text-[var(--wp-warning)] border border-[var(--wp-warning)]',
    info: 'bg-[var(--wp-info)]/20 text-[var(--wp-info)] border border-[var(--wp-info)]',
  };

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}
