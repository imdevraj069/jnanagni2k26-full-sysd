'use client';

export default function Select({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  required = false,
  error,
  className = '',
}) {
  return (
    <div className={`mb-3 ${className}`}>
      {label && (
        <label className="block text-sm font-medium mb-1 text-[var(--text-primary)]">
          {label}
          {required && <span className="text-[var(--wp-danger)] ml-1">*</span>}
        </label>
      )}
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--wp-primary)] focus:shadow-[0_0_0_1px_var(--wp-primary)] transition-all"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-[var(--wp-danger)] text-xs mt-1 font-medium">{error}</p>
      )}
    </div>
  );
}
