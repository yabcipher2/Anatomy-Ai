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
      'w-full px-4 py-2 text-base rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2';

    const variantStyles = {
      default:
        'border-2 border-gray-300 hover:border-gray-400 focus:border-blue-500 bg-white text-gray-900',
      filled:
        'border-b-2 border-gray-300 hover:border-gray-400 focus:border-blue-500 bg-gray-100 text-gray-900 rounded-b-none',
    };

    const errorStyles = error ? 'border-2 border-red-500 focus:ring-red-500' : '';

    const finalClassName = `${baseStyles} ${variantStyles[variant]} ${errorStyles} ${className}`.trim();

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
        )}
        <input ref={ref} className={finalClassName} {...props} />
        {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
        {helperText && !error && <p className="text-sm text-gray-600 mt-1">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
