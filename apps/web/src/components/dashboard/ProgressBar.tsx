import { useEffect, useState } from 'react';

interface ProgressBarProps {
  /** Percentage 0–100. */
  value: number;
  tone?: 'cyan' | 'blue' | 'emerald';
  size?: 'sm' | 'md';
  label?: string;
}

const tones = {
  cyan: 'from-cyan-400 to-sky-500',
  blue: 'from-blue-500 to-indigo-500',
  emerald: 'from-emerald-400 to-teal-500',
};

/**
 * Progress bar that grows from zero once it is on screen.
 * The transition is disabled for visitors who prefer reduced motion (see index.css).
 */
export const ProgressBar = ({ value, tone = 'cyan', size = 'sm', label }: ProgressBarProps) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setWidth(clamped));
    return () => cancelAnimationFrame(frame);
  }, [clamped]);

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`w-full overflow-hidden rounded-full bg-white/10 ${size === 'md' ? 'h-2' : 'h-1.5'}`}
    >
      <div
        className={`dash-bar h-full rounded-full bg-gradient-to-r ${tones[tone]}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
};
