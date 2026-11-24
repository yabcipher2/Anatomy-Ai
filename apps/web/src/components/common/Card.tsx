import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  style?: React.CSSProperties;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ children, className = '', onClick, hoverable = false, style }, ref) => {
    const baseStyles = 'bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden';
    const hoverStyles = hoverable ? 'hover:shadow-md hover:scale-[1.02] transition-all duration-200 cursor-pointer' : '';

    return (
      <div
        ref={ref}
        className={`${baseStyles} ${hoverStyles} ${className}`.trim()}
        onClick={onClick}
        style={style}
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
  <div className={`px-6 py-4 border-b border-gray-200 ${className}`.trim()}>{children}</div>
);

export interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const CardBody = ({ children, className = '', style }: CardBodyProps) => (
  <div className={`px-6 py-4 ${className}`.trim()} style={style}>{children}</div>
);

export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter = ({ children, className = '' }: CardFooterProps) => (
  <div className={`px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-end gap-2 ${className}`.trim()}>
    {children}
  </div>
);
