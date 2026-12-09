import { useTranslation } from 'react-i18next';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface AnatomyModelErrorProps {
  onRetry: () => void;
  /** Diagnostic detail, shown small. Never rendered as an error stack. */
  detail?: string;
}

/**
 * AnatomyModelError — shown when the model file is missing, invalid, or the
 * WebGL context was lost. The still illustration stays visible behind it, so
 * the panel never collapses or shows a blank frame.
 */
export const AnatomyModelError = ({ onRetry, detail }: AnatomyModelErrorProps) => {
  const { t } = useTranslation();

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#04101f]/72 px-6 text-center backdrop-blur-[2px]">
      <span className="grid h-10 w-10 place-items-center rounded-full border border-amber-300/35 bg-amber-400/10 text-amber-200">
        <AlertTriangle size={18} aria-hidden />
      </span>
      <h3 className="text-[13px] font-semibold text-white">{t('explorer3d.loadError')}</h3>
      <p className="max-w-xs text-[11.5px] leading-snug text-slate-300">
        {t('explorer3d.loadErrorBody')}
      </p>
      {detail && <p className="max-w-xs truncate text-[10.5px] text-slate-500">{detail}</p>}
      <button
        type="button"
        onClick={onRetry}
        className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-cyan-300/45 bg-cyan-400/10 px-3.5 py-1.5 text-[11.5px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-400/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        <RefreshCw size={12} aria-hidden />
        {t('explorer3d.retry')}
      </button>
    </div>
  );
};
