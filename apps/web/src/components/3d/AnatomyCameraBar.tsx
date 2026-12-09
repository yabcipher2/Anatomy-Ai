import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  BringToFront,
  ChevronsDown,
  ChevronsUp,
  EyeOff,
  MoveVertical,
  PersonStanding,
  RefreshCcw,
  RotateCcw,
  SendToBack,
  Tag,
  Tags,
} from 'lucide-react';
import type { CameraDirection } from '../../3d/viewer/cameraPresets';

export type RegionFocus = 'axial-skeleton' | 'appendicular-skeleton';

export interface AnatomyCameraBarProps {
  /** Direction the camera was last sent to, or null before any preset. */
  activeDirection: CameraDirection | null;
  /** Region currently framed, if any. */
  activeRegion: RegionFocus | null;
  onDirection: (direction: CameraDirection) => void;
  onResetView: () => void;
  onFocusRegion: (region: RegionFocus) => void;
  onResetAll: () => void;
  /** Callout visibility: all labels, only the selection, or none. */
  labelMode: 'off' | 'all' | 'selected';
  onLabelMode: (mode: 'off' | 'all' | 'selected') => void;
  /**
   * Region shortcuts only exist for models whose hierarchy has real top-level
   * regions (the skeleton). Other organs keep the camera and label controls.
   */
  showRegions?: boolean;
  /** Replaces the hint line, e.g. when the chosen region is fully hidden. */
  notice?: string | null;
}

const button =
  'inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:bg-cyan-400/10 hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300';

const activeButton = 'border-cyan-300/70 bg-cyan-400/15 text-cyan-100';

const DIRECTION_BUTTONS: { direction: CameraDirection; label: string; Icon: typeof ArrowLeft }[] = [
  { direction: 'anterior', label: 'viewAnterior', Icon: BringToFront },
  { direction: 'posterior', label: 'viewPosterior', Icon: SendToBack },
  // Anatomical sides, not reading direction: these never mirror in RTL.
  { direction: 'left', label: 'viewLeft', Icon: ArrowLeft },
  { direction: 'right', label: 'viewRight', Icon: ArrowRight },
  { direction: 'superior', label: 'viewSuperior', Icon: ChevronsUp },
  { direction: 'inferior', label: 'viewInferior', Icon: ChevronsDown },
];

/**
 * AnatomyCameraBar — anatomical camera presets and region shortcuts.
 *
 * Lives above the canvas with the visibility bar, so neither overlays the
 * model. Every control is a real button with `aria-pressed`, and the two groups
 * (directions, regions) are labelled, so the bar is usable from a screen reader
 * and the keyboard alone. Purely a camera control: nothing here hides a bone or
 * changes the selection.
 */
export const AnatomyCameraBar = ({
  activeDirection,
  activeRegion,
  onDirection,
  onResetView,
  onFocusRegion,
  onResetAll,
  labelMode,
  onLabelMode,
  showRegions = true,
  notice,
}: AnatomyCameraBarProps) => {
  const { t } = useTranslation();

  return (
    <div
      role="toolbar"
      aria-label={t('explorer3d.cameraTitle')}
      className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-2"
    >
      <span className="me-1 hidden text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:inline">
        {t('explorer3d.cameraTitle')}
      </span>

      <div
        role="group"
        aria-label={t('explorer3d.cameraDirections')}
        className="flex flex-wrap items-center gap-1.5"
      >
        {DIRECTION_BUTTONS.map(({ direction, label, Icon }) => {
          const active = activeDirection === direction;
          return (
            <button
              key={direction}
              type="button"
              onClick={() => onDirection(direction)}
              aria-pressed={active}
              title={t(`explorer3d.${label}`)}
              className={`${button} ${active ? activeButton : ''}`}
            >
              <Icon size={13} aria-hidden />
              {t(`explorer3d.${label}`)}
            </button>
          );
        })}
      </div>

      <span className="mx-0.5 hidden h-5 w-px bg-white/10 sm:block" aria-hidden />

      <button
        type="button"
        onClick={onResetView}
        title={t('explorer3d.cameraReset')}
        className={button}
      >
        <RotateCcw size={13} aria-hidden />
        {t('explorer3d.cameraReset')}
      </button>

      {/* Skeleton-only shortcuts: organs have no axial/appendicular split, so the
          group is not rendered at all. `hidden` alone would lose to `flex`. */}
      {showRegions && (
        <>
          <span className="mx-0.5 hidden h-5 w-px bg-white/10 sm:block" aria-hidden />

          <div
            role="group"
            aria-label={t('explorer3d.cameraRegions')}
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => onFocusRegion('axial-skeleton')}
              aria-pressed={activeRegion === 'axial-skeleton'}
              title={t('explorer3d.focusAxial')}
              className={`${button} ${activeRegion === 'axial-skeleton' ? activeButton : ''}`}
            >
              <MoveVertical size={13} aria-hidden />
              {t('explorer3d.focusAxial')}
            </button>
            <button
              type="button"
              onClick={() => onFocusRegion('appendicular-skeleton')}
              aria-pressed={activeRegion === 'appendicular-skeleton'}
              title={t('explorer3d.focusAppendicular')}
              className={`${button} ${activeRegion === 'appendicular-skeleton' ? activeButton : ''}`}
            >
              <PersonStanding size={13} aria-hidden />
              {t('explorer3d.focusAppendicular')}
            </button>
          </div>
        </>
      )}

      <span className="mx-0.5 hidden h-5 w-px bg-white/10 sm:block" aria-hidden />

      <div
        role="group"
        aria-label={t('explorer3d.labelsTitle')}
        className="flex flex-wrap items-center gap-1.5"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {t('explorer3d.labelsTitle')}
        </span>
        <button
          type="button"
          onClick={() => onLabelMode('all')}
          aria-pressed={labelMode === 'all'}
          title={t('explorer3d.labelsAll')}
          className={`${button} ${labelMode === 'all' ? activeButton : ''}`}
        >
          <Tags size={13} aria-hidden />
          {t('explorer3d.labelsAll')}
        </button>
        <button
          type="button"
          onClick={() => onLabelMode('selected')}
          aria-pressed={labelMode === 'selected'}
          title={t('explorer3d.labelsSelected')}
          className={`${button} ${labelMode === 'selected' ? activeButton : ''}`}
        >
          <Tag size={13} aria-hidden />
          {t('explorer3d.labelsSelected')}
        </button>
        <button
          type="button"
          onClick={() => onLabelMode('off')}
          aria-pressed={labelMode === 'off'}
          title={t('explorer3d.labelsOff')}
          className={`${button} ${labelMode === 'off' ? activeButton : ''}`}
        >
          <EyeOff size={13} aria-hidden />
          {t('explorer3d.labelsOff')}
        </button>
      </div>

      <span className="mx-0.5 hidden h-5 w-px bg-white/10 sm:block" aria-hidden />

      <button type="button" onClick={onResetAll} title={t('explorer3d.resetAll')} className={button}>
        <RefreshCcw size={13} aria-hidden />
        {t('explorer3d.resetAll')}
      </button>

      <p className="w-full text-[10.5px] leading-snug text-slate-500" aria-live="polite">
        {notice ?? t('explorer3d.cameraHint')}
      </p>
    </div>
  );
};
