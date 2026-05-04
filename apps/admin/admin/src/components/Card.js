'use client';

export default function Card({ title, value, icon, trend, color = 'primary' }) {
  const colorStyles = {
    primary: {
      text: 'var(--wp-primary)',
      iconBg: 'var(--wp-primary)',
    },
    success: {
      text: 'var(--wp-success)',
      iconBg: 'var(--wp-success)',
    },
    danger: {
      text: 'var(--wp-danger)',
      iconBg: 'var(--wp-danger)',
    },
    warning: {
      text: 'var(--wp-warning)',
      iconBg: 'var(--wp-warning)',
    },
  };

  const currentColor = colorStyles[color] || colorStyles.primary;

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex-1">
          <p className="text-[var(--text-secondary)] text-xs font-medium uppercase mb-1">{title}</p>
          <h3 
            className="text-3xl font-semibold"
            style={{ color: currentColor.text }}
          >
            {value}
          </h3>
          {trend && (
            <p className="text-xs mt-2 text-[var(--text-secondary)] font-medium">
              {trend}
            </p>
          )}
        </div>
        <div 
          className="text-5xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"
          style={{ 
            filter: `drop-shadow(0 0 15px ${currentColor.text})`,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
