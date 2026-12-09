import React from 'react';

export interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  animation?: 'pulse' | 'shimmer' | 'wave';
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className = '', variant = 'rectangular', animation = 'pulse' }, ref) => {
    const baseStyles = 'bg-white/[0.06]';

    const variantStyles = {
      text: 'h-4 rounded',
      circular: 'rounded-full',
      rectangular: 'rounded-none',
      rounded: 'rounded-lg',
    };

    const animationStyles = {
      pulse: 'shimmer',
      shimmer: 'shimmer',
      wave: 'animate-pulse',
    };

    const finalClassName = `${baseStyles} ${variantStyles[variant]} ${animationStyles[animation]} ${className}`.trim();

    return <div ref={ref} className={finalClassName} aria-hidden="true" />;
  }
);

Skeleton.displayName = 'Skeleton';

export interface CardSkeletonProps {
  className?: string;
  count?: number;
}

export const CardSkeleton = ({ className = '', count = 1 }: CardSkeletonProps) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 ${className}`}>
          <Skeleton variant="text" className="h-6 w-3/4 mb-4" />
          <Skeleton variant="text" className="h-4 w-full mb-3" />
          <Skeleton variant="text" className="h-4 w-5/6 mb-4" />
          <div className="flex gap-2 mt-4">
            <Skeleton variant="rounded" className="h-9 w-24" />
            <Skeleton variant="rounded" className="h-9 w-24" />
          </div>
        </div>
      ))}
    </>
  );
};

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export const TableSkeleton = ({ rows = 5, columns = 4, className = '' }: TableSkeletonProps) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} variant="rounded" className="h-8 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
};
