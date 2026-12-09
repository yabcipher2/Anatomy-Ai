import type { ReactNode } from 'react';

interface AnatomyFallbackProps {
  image: string;
  label: string;
  /** Short explanation shown under the still (device, motion, error). */
  notice?: string;
  /** Optional action, e.g. "Load 3D view" on small screens. */
  action?: ReactNode;
}

/**
 * AnatomyFallback — the static illustration used when the interactive scene
 * cannot or should not run: no WebGL, a context loss, a failed model, or a
 * narrow viewport before the user opts in. Never claims to be interactive.
 */
export const AnatomyFallback = ({ image, label, notice, action }: AnatomyFallbackProps) => (
  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6">
    <img
      src={image}
      alt={label}
      className="max-h-[72%] w-auto max-w-[86%] object-contain"
      loading="lazy"
      decoding="async"
    />
    {notice && (
      <p className="max-w-xs text-center text-[11px] leading-snug text-slate-400">{notice}</p>
    )}
    {action}
  </div>
);
