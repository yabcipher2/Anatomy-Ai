import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Focus, Undo2 } from 'lucide-react';

export interface AnatomyVisibilityBarProps {
  /** A structure is selected, so the per-selection actions can act on it. */
  hasSelection: boolean;
  /** The selected structure's branch is currently hidden. */
  selectionHidden: boolean;
  /** Selection exists and is not the whole model, so isolating it is meaningful. */
  canIsolate: boolean;
  /** Name of the isolated structure, or null when the full model is shown. */
  isolatedName: string | null;
  /** How many bones are currently hidden (isolation counts the rest as hidden). */
  hiddenCount: number;
  onHide: () => void;
  onShow: () => void;
  onIsolate: () => void;
  onShowAll: () => void;
}

const button =
  'inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:bg-cyan-400/10 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/12 disabled:hover:bg-white/[0.04] disabled:hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300';

/**
 * AnatomyVisibilityBar — hide / show / isolate controls for the skeleton.
 *
 * It lives above the viewer (never over the canvas) and is driven entirely by
 * the page's visibility state, so it stays understandable: two per-selection
 * actions, one isolate action, and a single reset.
 */
export const AnatomyVisibilityBar = ({
  hasSelection,
  selectionHidden,
  canIsolate,
  isolatedName,
  hiddenCount,
  onHide,
  onShow,
  onIsolate,
  onShowAll,
}: AnatomyVisibilityBarProps) => {
  const { t } = useTranslation();
  const isolating = Boolean(isolatedName);
  const canReset = isolating || hiddenCount > 0;

  return (
    <div
      role="toolbar"
      aria-label={t('explorer3d.visibilityTitle')}
      className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-2"
    >
      <span className="me-1 hidden text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:inline">
        {t('explorer3d.visibilityTitle')}
      </span>

      <button
        type="button"
        onClick={onHide}
        disabled={!hasSelection || selectionHidden}
        title={t('explorer3d.hideSelected')}
        className={button}
      >
        <EyeOff size={13} aria-hidden />
        {t('explorer3d.hideSelected')}
      </button>

      <button
        type="button"
        onClick={onShow}
        disabled={!hasSelection || !selectionHidden}
        title={t('explorer3d.showSelected')}
        className={button}
      >
        <Eye size={13} aria-hidden />
        {t('explorer3d.showSelected')}
      </button>

      <button
        type="button"
        onClick={onIsolate}
        disabled={!canIsolate}
        aria-pressed={isolating}
        title={t('explorer3d.isolateSelected')}
        className={`${button} ${isolating ? 'border-cyan-300/60 bg-cyan-400/10 text-cyan-100' : ''}`}
      >
        <Focus size={13} aria-hidden />
        {t('explorer3d.isolateSelected')}
      </button>

      <span className="mx-0.5 hidden h-5 w-px bg-white/10 sm:block" aria-hidden />

      <button
        type="button"
        onClick={onShowAll}
        disabled={!canReset}
        title={t('explorer3d.showAll')}
        className={`${button} ${canReset ? 'border-cyan-300/40 text-cyan-100' : ''}`}
      >
        <Undo2 size={13} className="rtl:-scale-x-100" aria-hidden />
        {t('explorer3d.showAll')}
      </button>

      <span className="ms-auto flex flex-wrap items-center gap-1.5 text-[11px]">
        {isolating && (
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/40 bg-cyan-400/10 px-2 py-0.5 font-medium text-cyan-100">
            <Focus size={11} aria-hidden />
            {t('explorer3d.isolatingNamed', { name: isolatedName })}
          </span>
        )}
        {hiddenCount > 0 && (
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-slate-400">
            {t('explorer3d.hiddenCount', { count: hiddenCount })}
          </span>
        )}
      </span>

      <p className="w-full text-[10.5px] leading-snug text-slate-500">
        {isolating ? t('explorer3d.isolationHint') : t('explorer3d.visibilityHint')}
      </p>
    </div>
  );
};
