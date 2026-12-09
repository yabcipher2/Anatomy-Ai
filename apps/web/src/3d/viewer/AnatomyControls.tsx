import { useTranslation } from 'react-i18next';
import {
  Hand,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export interface AnatomyControlsProps {
  autoRotate: boolean;
  onToggleRotate: () => void;
  panEnabled: boolean;
  onTogglePan: () => void;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}

const button =
  'grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-300/60 hover:text-cyan-200 disabled:opacity-40 disabled:hover:border-white/15 disabled:hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300';

const activeButton = 'border-cyan-300/70 bg-cyan-400/15 text-cyan-100';

/**
 * AnatomyControls — the toolbar over the canvas. Every control is a real
 * `<button>` with a label and, for toggles, `aria-pressed`, so the whole viewer
 * is operable from the keyboard without pointer input.
 */
export const AnatomyControls = ({
  autoRotate,
  onToggleRotate,
  panEnabled,
  onTogglePan,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onReset,
  fullscreen,
  onToggleFullscreen,
}: AnatomyControlsProps) => {
  const { t } = useTranslation();

  return (
    <div className="absolute bottom-2 end-2 z-20 flex items-center gap-1">
      <button
        type="button"
        onClick={onToggleRotate}
        className={`${button} ${autoRotate ? activeButton : ''}`}
        aria-label={autoRotate ? t('explorer3d.rotatePause') : t('explorer3d.rotatePlay')}
        title={autoRotate ? t('explorer3d.rotatePause') : t('explorer3d.rotatePlay')}
        aria-pressed={autoRotate}
      >
        {autoRotate ? <Pause size={14} /> : <Play size={14} className="fill-current" />}
      </button>

      <button
        type="button"
        onClick={onTogglePan}
        className={`${button} ${panEnabled ? activeButton : ''}`}
        aria-label={panEnabled ? t('explorer3d.panOff') : t('explorer3d.panOn')}
        title={panEnabled ? t('explorer3d.panOff') : t('explorer3d.panOn')}
        aria-pressed={panEnabled}
      >
        <Hand size={14} />
      </button>

      <button
        type="button"
        onClick={onZoomIn}
        className={button}
        aria-label={t('explorer3d.zoomIn')}
        title={t('explorer3d.zoomIn')}
        disabled={!canZoomIn}
      >
        <ZoomIn size={14} />
      </button>

      <button
        type="button"
        onClick={onZoomOut}
        className={button}
        aria-label={t('explorer3d.zoomOut')}
        title={t('explorer3d.zoomOut')}
        disabled={!canZoomOut}
      >
        <ZoomOut size={14} />
      </button>

      <button
        type="button"
        onClick={onReset}
        className={button}
        aria-label={t('explorer3d.resetView')}
        title={t('explorer3d.resetView')}
      >
        <RotateCcw size={14} />
      </button>

      <button
        type="button"
        onClick={onToggleFullscreen}
        className={`${button} ${fullscreen ? activeButton : ''}`}
        aria-label={fullscreen ? t('explorer3d.exitFullscreen') : t('explorer3d.fullscreen')}
        title={fullscreen ? t('explorer3d.exitFullscreen') : t('explorer3d.fullscreen')}
        aria-pressed={fullscreen}
      >
        {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
      </button>
    </div>
  );
};
