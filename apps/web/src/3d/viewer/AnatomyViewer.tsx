import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Boxes } from 'lucide-react';
import { getAnatomyAsset, hasLicensedModel } from '../anatomy/anatomyAssets';
import type { AnatomyModelSelection } from './modelResolver';
import type { CameraRequest } from './cameraPresets';
import type { LabelProjection } from './labelAnchors';
import {
  AnatomyLabelOverlay,
  type AnatomyLabelItem,
} from '../../components/3d/AnatomyLabelOverlay';
import { AnatomyControls } from './AnatomyControls';
import { AnatomyFallback } from './AnatomyFallback';
import { AnatomyLoadingScreen } from './AnatomyLoadingScreen';
import { AnatomyModelError } from './AnatomyModelError';

const AnatomyScene = lazy(() => import('./AnatomyScene'));

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.2;
const NARROW_QUERY = '(min-width: 768px)';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const detectWebgl = (): boolean => {
  try {
    const probe = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl'))
    );
  } catch {
    return false;
  }
};

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isWideViewport = (): boolean =>
  typeof window.matchMedia !== 'function' || window.matchMedia(NARROW_QUERY).matches;

/** Catches a model that fails to parse mid-render and downgrades to the still. */
class SceneBoundary extends Component<{ onError: (detail?: string) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    this.props.onError(error instanceof Error ? error.message : undefined);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface AnatomyViewerProps {
  /** Structure/system slug resolved through the asset manifest. */
  slug: string;
  /** Human readable name for headings and alt text. */
  label: string;
  className?: string;
  /** Controlled selection; omit to let the viewer track it internally. */
  selectedStructureSlug?: string | null;
  /**
   * Slugs to highlight in addition to the selection. Used for group nodes such
   * as "Skull", which own no mesh but contain selectable bones.
   */
  highlightSlugs?: readonly string[];
  /** Slugs whose bones/meshes should not be drawn. Optional and per viewer. */
  hiddenSlugs?: readonly string[];
  /** When provided, only these slugs are drawn (isolate mode). */
  isolateSlugs?: readonly string[];
  /**
   * Anatomical camera preset or region focus request. Camera only: it never
   * touches selection or visibility.
   */
  cameraRequest?: CameraRequest | null;
  /**
   * Structures that may be called out in the 3D view. Only published records
   * whose slugs are mapped to meshes are passed in, so a label can never point
   * at geometry the model does not contain.
   */
  labels?: readonly AnatomyLabelItem[];
  /** `selected` shows only the selected structure's callout. */
  labelMode?: 'off' | 'all' | 'selected';
  /** Name and Latin name for the selected-structure callout. */
  selectedLabel?: { name: string; scientificName?: string | null } | null;
  onSelectStructure?: (selection: AnatomyModelSelection) => void;
}

/**
 * AnatomyViewer — reusable 3D anatomy viewer.
 *
 * Owns everything that is not three.js: capability and motion detection,
 * visibility-based mounting, the loading/error/fallback states, the toolbar,
 * fullscreen, keyboard shortcuts and selection state. The scene itself is
 * lazy-loaded, so pages that never scroll to the viewer never pay for it.
 */
export const AnatomyViewer = ({
  slug,
  label,
  className,
  selectedStructureSlug,
  highlightSlugs,
  hiddenSlugs,
  isolateSlugs,
  cameraRequest,
  labels,
  labelMode = 'off',
  selectedLabel,
  onSelectStructure,
}: AnatomyViewerProps) => {
  const { t } = useTranslation();
  const asset = useMemo(() => getAnatomyAsset(slug), [slug]);
  const licensed = hasLicensedModel(asset);

  const containerRef = useRef<HTMLDivElement>(null);
  // Shared with the scene: the live camera and the model's real mesh anchors.
  const labelProjection = useRef<LabelProjection | null>(null);
  const handleLabelProjection = useCallback((projection: LabelProjection) => {
    labelProjection.current = projection;
  }, []);

  const [capable] = useState(detectWebgl);
  const [wide, setWide] = useState(isWideViewport);
  const [reduceMotion] = useState(prefersReducedMotion);
  const [mobileOptIn, setMobileOptIn] = useState(false);
  const [everSeen, setEverSeen] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [modelReady, setModelReady] = useState(() => !hasLicensedModel(getAnatomyAsset(slug)));
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [failureDetail, setFailureDetail] = useState<string | undefined>(undefined);
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion());
  const [panEnabled, setPanEnabled] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [sceneKey, setSceneKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [selection, setSelection] = useState<AnatomyModelSelection | null>(null);

  // A preset is a deliberate still view, so idle drift pauses while one is
  // active. Resuming rotation clears the request, which is also what makes the
  // preset stay exactly where it was put until the user asks for movement.
  // `resumedRequest` records the preset whose pause the visitor dismissed, so
  // resuming rotation after a preset works without an effect and without
  // calling back into the page.
  const [resumedRequest, setResumedRequest] = useState<number | null>(null);
  const presetActive = Boolean(cameraRequest) && resumedRequest !== cameraRequest?.id;
  const rotating = autoRotate && !presetActive;

  const toggleAutoRotate = useCallback(() => {
    if (rotating) {
      setAutoRotate(false);
      return;
    }
    setAutoRotate(true);
    setResumedRequest(cameraRequest?.id ?? null);
  }, [rotating, cameraRequest]);

  // Track viewport changes; capability and motion are read once at mount.
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const wideQuery = window.matchMedia(NARROW_QUERY);
    const onWide = (event: MediaQueryListEvent) => setWide(event.matches);
    wideQuery.addEventListener('change', onWide);
    return () => wideQuery.removeEventListener('change', onWide);
  }, []);

  // Mount only when the viewer is actually near the viewport.
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      setEverSeen(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setEverSeen(true);
      },
      { rootMargin: '120px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause the render loop for a hidden tab.
  useEffect(() => {
    const onVisibility = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Keep the toolbar in sync when the user leaves fullscreen with Esc.
  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const needsOptIn = capable && !wide && !mobileOptIn;
  const mounted = capable && !needsOptIn && everSeen && !failed;
  const rendering = inView && tabVisible;

  const handleReady = useCallback(() => {
    setReady(true);
    setProgress(100);
  }, []);

  const handleModelLoaded = useCallback(() => {
    setModelReady(true);
    setProgress(100);
  }, []);

  const handleFailure = useCallback((detail?: string) => {
    setFailed(true);
    setFailureDetail(detail);
  }, []);

  const retry = useCallback(() => {
    setFailed(false);
    setFailureDetail(undefined);
    setReady(false);
    setModelReady(!hasLicensedModel(asset));
    setProgress(0);
    setSceneKey((value) => value + 1);
  }, [asset]);

  const resetView = useCallback(() => {
    setZoom(1);
    setPanEnabled(false);
    setResetKey((value) => value + 1);
    setAutoRotate(!reduceMotion);
    setSelection(null);
  }, [reduceMotion]);

  const zoomBy = useCallback((factor: number) => {
    setZoom((value) => clamp(value * factor, MIN_ZOOM, MAX_ZOOM));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const node = containerRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> })
      | null;
    if (!node) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (node.requestFullscreen) {
        await node.requestFullscreen();
      } else if (node.webkitRequestFullscreen) {
        await node.webkitRequestFullscreen();
      }
    } catch {
      // Fullscreen can be blocked by the browser; the viewer stays usable.
    }
  }, []);

  const handleSelect = useCallback(
    (next: AnatomyModelSelection) => {
      setSelection(next);
      onSelectStructure?.(next);
    },
    [onSelectStructure]
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Let toolbar buttons keep their own key handling.
    if (event.target !== event.currentTarget) return;

    switch (event.key) {
      case '+':
      case '=':
        event.preventDefault();
        zoomBy(1.2);
        break;
      case '-':
      case '_':
        event.preventDefault();
        zoomBy(1 / 1.2);
        break;
      case 'r':
      case 'R':
        event.preventDefault();
        resetView();
        break;
      case ' ':
        event.preventDefault();
        toggleAutoRotate();
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        void toggleFullscreen();
        break;
      default:
        break;
    }
  };

  const activeSelection = selectedStructureSlug ?? selection?.structureSlug ?? null;
  const statusId = `viewer-status-${slug}`;
  const notice = !capable
    ? t('explorer3d.staticNotice')
    : failed
      ? t('explorer3d.loadErrorBody')
      : needsOptIn
        ? t('explorer3d.mobileNotice')
        : undefined;

  return (
    <div className={`w-full ${className ?? ''}`}>
      <div
        ref={containerRef}
        role="group"
        aria-label={label}
        aria-describedby={statusId}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={`relative w-full overflow-hidden rounded-xl border border-slate-700/60 bg-[radial-gradient(120%_110%_at_50%_0%,#0d2647_0%,#071426_55%,#040d18_100%)] outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
          fullscreen ? 'h-full min-h-[320px]' : 'h-[420px] sm:h-[480px] lg:h-[560px]'
        }`}
      >
        {!licensed && (
          <div className="absolute start-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 backdrop-blur-sm">
            <Box size={12} aria-hidden />
            {t('explorer3d.placeholderBadge')}
          </div>
        )}

        {(!mounted || failed) && (
          <AnatomyFallback
            image={asset.stillImage}
            label={label}
            notice={notice}
            action={
              needsOptIn ? (
                <button
                  type="button"
                  onClick={() => setMobileOptIn(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/45 bg-cyan-400/10 px-3.5 py-1.5 text-[11.5px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-400/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <Boxes size={12} aria-hidden />
                  {t('explorer3d.enable3D')}
                </button>
              ) : undefined
            }
          />
        )}

        {mounted && (
          <div className="absolute inset-0">
            <SceneBoundary onError={handleFailure}>
              <Suspense fallback={null}>
                <AnatomyScene
                  key={sceneKey}
                  asset={asset}
                  zoom={zoom}
                  autoRotate={rotating}
                  panEnabled={panEnabled}
                  resetKey={resetKey}
                  active={rendering}
                  reduceMotion={reduceMotion}
                  selectedStructureSlug={activeSelection}
                  highlightSlugs={highlightSlugs}
                  hiddenSlugs={hiddenSlugs}
                  isolateSlugs={isolateSlugs}
                  cameraRequest={cameraRequest}
                  onLabelProjection={handleLabelProjection}
                  onSelect={licensed ? handleSelect : undefined}
                  onReady={handleReady}
                  onModelLoaded={handleModelLoaded}
                  onProgress={setProgress}
                  onContextLost={() => handleFailure(t('explorer3d.contextLost'))}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {mounted && rendering && !failed && (!ready || !modelReady) && (
          <AnatomyLoadingScreen progress={progress} label={t('explorer3d.loadingModel')} />
        )}

        {mounted && failed && <AnatomyModelError onRetry={retry} detail={failureDetail} />}

        {mounted && ready && !failed && (
          <>
            <AnatomyControls
              autoRotate={rotating}
              onToggleRotate={toggleAutoRotate}
              panEnabled={panEnabled}
              onTogglePan={() => setPanEnabled((value) => !value)}
              canZoomIn={zoom < MAX_ZOOM}
              canZoomOut={zoom > MIN_ZOOM}
              onZoomIn={() => zoomBy(1.2)}
              onZoomOut={() => zoomBy(1 / 1.2)}
              onReset={resetView}
              fullscreen={fullscreen}
              onToggleFullscreen={() => void toggleFullscreen()}
            />

            <p className="pointer-events-none absolute bottom-3 start-3 z-20 hidden max-w-[55%] text-[10.5px] leading-tight text-slate-400 lg:block">
              {t('explorer3d.dragHint')}
              <span className="mt-0.5 block text-slate-500">{t('explorer3d.keyboardHint')}</span>
            </p>

            {selection && (
              <p
                className="pointer-events-none absolute start-3 top-12 z-20 max-w-[70%] truncate rounded-full border border-cyan-300/35 bg-[#04101f]/80 px-2.5 py-1 text-[10.5px] font-medium text-cyan-100"
                aria-live="polite"
              >
                {selectedLabel?.name ?? selection.structureSlug ?? selection.name}
                {selectedLabel?.scientificName && (
                  <span className="ms-1.5 font-normal italic text-cyan-200/70">
                    {selectedLabel.scientificName}
                  </span>
                )}
              </p>
            )}
          </>
        )}

        {mounted && ready && !failed && labelMode !== 'off' && labels && labels.length > 0 && (
          <AnatomyLabelOverlay
            labels={labels}
            selectedSlug={activeSelection}
            projection={labelProjection}
            onSelect={(label) =>
              handleSelect({ name: label.name, structureSlug: label.slug })
            }
          />
        )}
      </div>

      <p id={statusId} className="mt-2 text-[11.5px] leading-snug text-gray-500" aria-live="polite">
        {licensed ? t('explorer3d.modelStatusLicensed') : t('explorer3d.placeholderNotice')}
      </p>
    </div>
  );
};
