import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ProgressBar } from './ProgressBar';

export type StatAccent = 'cyan' | 'blue' | 'violet' | 'amber';

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  accent?: StatAccent;
  /** Percentage 0–100. Rendered as an animated bar when provided. */
  progress?: number;
  /** Marks a metric the API does not track yet, so it reads as unavailable. */
  muted?: boolean;
  delay?: number;
}

const accents: Record<StatAccent, { badge: string; icon: string; bar: 'cyan' | 'blue' | 'emerald' }> = {
  cyan: { badge: 'bg-cyan-400/10 ring-cyan-300/20', icon: 'text-cyan-300', bar: 'cyan' },
  blue: { badge: 'bg-blue-500/10 ring-blue-400/20', icon: 'text-blue-300', bar: 'blue' },
  violet: { badge: 'bg-violet-500/10 ring-violet-400/20', icon: 'text-violet-300', bar: 'blue' },
  amber: { badge: 'bg-amber-400/10 ring-amber-300/20', icon: 'text-amber-300', bar: 'emerald' },
};

/**
 * Statistics tile. Values come straight from the dashboard data hook — nothing
 * here invents a number. `muted` is used where the API has no data yet.
 */
export const StatsCard = ({
  icon: Icon,
  label,
  value,
  hint,
  accent = 'cyan',
  progress,
  muted = false,
  delay = 0,
}: StatsCardProps) => {
  const tone = accents[accent];

  return (
    <div
      className="dash-card dash-rise rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5"
      style={{ '--dash-delay': `${delay}ms` } as CSSProperties}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          {label}
        </p>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ${tone.badge}`}
          aria-hidden="true"
        >
          <Icon size={17} className={tone.icon} />
        </span>
      </div>

      <p
        className={`mt-3 text-2xl font-semibold tracking-tight sm:text-[1.65rem] ${
          muted ? 'text-slate-500' : 'text-white'
        }`}
      >
        {value}
      </p>

      {hint ? <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p> : null}

      {typeof progress === 'number' ? (
        <div className="mt-4">
          <ProgressBar value={progress} tone={tone.bar} label={label} />
        </div>
      ) : null}
    </div>
  );
};
