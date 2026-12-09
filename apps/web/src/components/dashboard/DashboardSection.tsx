import { useId, type CSSProperties, type ReactNode } from 'react';

interface DashboardSectionProps {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  /** Entrance delay in milliseconds. */
  delay?: number;
}

/** Section heading that fades and slides into place, plus its content. */
export const DashboardSection = ({
  title,
  hint,
  action,
  children,
  delay = 0,
}: DashboardSectionProps) => {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="dash-rise"
      style={{ '--dash-delay': `${delay}ms` } as CSSProperties}
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 id={headingId} className="text-base font-semibold text-white sm:text-lg">
            {title}
          </h2>
          {hint ? <p className="mt-0.5 text-sm text-slate-400">{hint}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};
