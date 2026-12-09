import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  hover?: 'lift' | 'glow' | 'scale' | 'none';
  variant?: 'default' | 'premium' | 'elevated' | 'flat';
  style?: React.CSSProperties;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({
    children,
    className = '',
    onClick,
    hoverable = false,
    hover = 'lift',
    variant = 'default',
    style,
  }, ref) => {
    const baseStyles = 'rounded-2xl border overflow-hidden transition-all duration-300';

    // Student surfaces: the same translucent navy panels the dashboard uses.
    const variantStyles = {
      default: 'border-white/[0.08] bg-white/[0.035] hover:border-white/15',
      premium:
        'border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] shadow-[0_22px_44px_-30px_rgba(2,8,23,0.95)]',
      elevated: 'border-white/10 bg-[#0a1526]/90 shadow-[0_22px_44px_-26px_rgba(2,8,23,0.95)]',
      flat: 'border-white/[0.06] bg-white/[0.02]',
    };

    const hoverStyles = {
      lift: 'hover:-translate-y-1',
      glow: 'hover:glow-blue',
      scale: 'hover:scale-105',
      none: '',
    };

    const hoverableStyles = hoverable
      ? 'cursor-pointer hover:border-cyan-400/30 hover:bg-white/[0.05]'
      : '';

    const finalClassName =
      `${baseStyles} ${variantStyles[variant]} ${hoverStyles[hover]} ${hoverableStyles} ${className}`.trim();

    return (
      <div
        ref={ref}
        className={finalClassName}
        onClick={onClick}
        style={style}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyPress={
          onClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onClick();
                }
              }
            : undefined
        }
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const CardHeader = ({ children, className = '' }: CardHeaderProps) => (
  <div className={`px-6 py-4 border-b border-white/[0.07] ${className}`.trim()}>{children}</div>
);

export interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const CardBody = ({ children, className = '', style }: CardBodyProps) => (
  <div className={`px-6 py-4 ${className}`.trim()} style={style}>
    {children}
  </div>
);

export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter = ({ children, className = '' }: CardFooterProps) => (
  <div
    className={`px-6 py-3 bg-white/[0.02] border-t border-white/[0.07] flex justify-end gap-2 ${className}`.trim()}
  >
    {children}
  </div>
);
