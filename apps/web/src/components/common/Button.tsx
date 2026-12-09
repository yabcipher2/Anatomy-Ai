import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled = false,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'font-medium transition-all duration-150 inline-flex items-center justify-center gap-2 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]';

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-base',
      xl: 'px-8 py-3.5 text-lg',
    };

    const variantStyles = {
      primary:
        'bg-gradient-to-r from-cyan-400 to-blue-500 font-semibold text-[#04101f] shadow-[0_14px_34px_-18px_rgba(34,211,238,0.9)] hover:from-cyan-300 hover:to-blue-400 active:from-cyan-500 active:to-blue-600',
      secondary:
        'border border-white/10 bg-white/[0.06] text-slate-100 hover:bg-white/[0.1] active:bg-white/[0.14]',
      outline: 'border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/10 active:bg-cyan-400/15',
      ghost: 'text-slate-300 hover:bg-white/[0.06] active:bg-white/[0.1]',
      danger: 'bg-red-500/90 text-white hover:bg-red-500 active:bg-red-600',
    };

    const widthStyle = fullWidth ? 'w-full' : '';

    const finalClassName = `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${widthStyle} ${className}`.trim();

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={finalClassName}
        {...props}
      >
        {isLoading && (
          <svg
            className="w-4 h-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
