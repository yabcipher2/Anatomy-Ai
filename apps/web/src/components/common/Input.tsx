import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  variant?: 'default' | 'filled';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, variant = 'default', className = '', ...props }, ref) => {
    const baseStyles =
      'w-full px-4 py-2 text-base rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:ring-offset-0';

    // Student surfaces: dark field on the navy canvas, cyan focus ring.
    const variantStyles = {
      default:
        'border border-white/10 hover:border-white/20 focus:border-cyan-400/60 bg-white/[0.04] text-slate-100 placeholder:text-slate-500',
      filled:
        'border-b border-white/10 hover:border-white/20 focus:border-cyan-400/60 bg-white/[0.06] text-slate-100 placeholder:text-slate-500 rounded-b-none',
    };

    const errorStyles = error ? 'border-2 border-red-500 focus:ring-red-500' : '';

    const finalClassName = `${baseStyles} ${variantStyles[variant]} ${errorStyles} ${className}`.trim();

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
        )}
        <input ref={ref} className={finalClassName} {...props} />
        {error && <p className="text-sm text-red-400 mt-1">{error}</p>}
        {helperText && !error && <p className="text-sm text-slate-500 mt-1">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
