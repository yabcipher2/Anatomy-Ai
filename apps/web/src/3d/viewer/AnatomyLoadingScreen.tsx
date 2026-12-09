import { useTranslation } from 'react-i18next';
import { Activity } from 'lucide-react';

interface AnatomyLoadingScreenProps {
  /** 0–100. */
  progress: number;
  label?: string;
}

/**
 * AnatomyLoadingScreen — overlay shown while the scene or model is loading.
 * Purely presentational: progress is reported by the scene, so the shell never
 * has to import three.js.
 */
export const AnatomyLoadingScreen = ({ progress, label }: AnatomyLoadingScreenProps) => {
  const { t } = useTranslation();
  const percent = Math.round(Math.min(100, Math.max(0, progress)));

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#04101f]/45 backdrop-blur-[1px] motion-safe:transition-opacity"
      role="status"
      aria-live="polite"
    >
      <span className="grid h-11 w-11 place-items-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-cyan-200">
        <Activity size={18} className="motion-safe:animate-pulse" aria-hidden />
      </span>
      <p className="text-[12px] font-medium text-slate-200">
        {label ?? t('explorer3d.loadingModel')}
        <span className="ms-1 tabular-nums text-cyan-200">
          {t('explorer3d.modelProgress', { percent })}
        </span>
      </p>
      <div className="h-[3px] w-40 overflow-hidden rounded-full bg-white/15" aria-hidden>
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300 transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
