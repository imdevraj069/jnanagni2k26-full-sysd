'use client';

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  onClick, 
  type = 'button',
  disabled = false,
  className = ''
}) {
  const baseStyles = 'font-medium rounded border cursor-pointer transition-all duration-150 inline-flex items-center justify-center';
  
  const variants = {
    primary: 'bg-[var(--wp-primary)] text-white border-[var(--wp-primary)] hover:bg-[var(--wp-blue-dark)] hover:border-[var(--wp-blue-dark)] shadow-sm',
    secondary: 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-light)]',
    danger: 'bg-[var(--wp-danger)] text-white border-[var(--wp-danger)] hover:bg-[#b32d2e] hover:border-[#b32d2e] shadow-sm',
    success: 'bg-[var(--wp-success)] text-white border-[var(--wp-success)] hover:bg-[#008a24] hover:border-[#008a24] shadow-sm',
    ghost: 'bg-transparent text-[var(--wp-primary)] border-[var(--wp-primary)] hover:bg-[var(--wp-primary)] hover:text-white',
    warming: 'bg-[var(--wp-warning)] text-white border-[var(--wp-warning)] hover:bg-[#e6a700] hover:border-[#e6a700] shadow-sm',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-2.5 text-base',
  };

  const disabledStyles = 'opacity-50 cursor-not-allowed';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${disabled ? disabledStyles : ''} ${className}`}
    >
      {children}
    </button>
  );
}
