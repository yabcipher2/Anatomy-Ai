import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { HeroSceneControls } from '../3d/HologramBody';
import type { AnatomyViewMode } from '../3d/AnatomyScene';

const AnatomyScene = lazy(() => import('../3d/AnatomyScene'));

const MAX_SPIN = 0.95;
const MIN_ZOOM = 1;
const MAX_ZOOM = 1.9;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const controlButton =
  'grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-[#071731]/80 text-slate-300 backdrop-blur-md transition-colors hover:border-cyan-300/60 hover:text-cyan-200 disabled:opacity-40';

interface AnatomyHeroVisualProps {
  alt: string;
}

/**
 * AnatomyHeroVisual — cinematic 3D hero.
 *
 * The WebGL scene is lazy-loaded and only mounted on wide viewports with a
 * motion-capable, WebGL-capable browser. Everything else gets the static render.
 */
export const AnatomyHeroVisual = ({ alt }: AnatomyHeroVisualProps) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HeroSceneControls>({ spin: 0, paused: false });
  const dragRef = useRef<{ active: boolean; startX: number; base: number } | null>(null);

  const [capable, setCapable] = useState(false);
  const [everSeen, setEverSeen] = useState(false);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [mode, setMode] = useState<AnatomyViewMode>('body');

  // Capability check: wide viewport, WebGL, and no reduced-motion preference.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 768px)').matches;

    let webgl = false;
    try {
      const canvas = document.createElement('canvas');
      webgl = Boolean(
        window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
    } catch {
      webgl = false;
    }

    setCapable(webgl && wide && !reduce);
  }, []);

  // Only render while the hero is on screen and the tab is visible.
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

  useEffect(() => {
    const onVisibility = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    controlsRef.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = '';
    };
  }, []);

  // Mount once the hero has been seen; keep it mounted so tab switches don't reload the texture.
  const mounted = capable && everSeen && !failed;
  const rendering = inView && visible;
  const active = mounted && rendering;

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!active || event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('button, a')) return;
    dragRef.current = { active: true, startX: event.clientX, base: controlsRef.current.spin };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag?.active) return;
    const delta = (event.clientX - drag.startX) * 0.006;
    controlsRef.current.spin = clamp(drag.base + delta, -MAX_SPIN, MAX_SPIN);
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current?.active) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const resetView = useCallback(() => {
    controlsRef.current.spin = 0;
    setZoom(1);
    setMode('body');
    setPaused(false);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-[460px] touch-pan-y select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={resetView}
    >
      <div className="relative h-[340px] w-full sm:h-[430px] md:h-[450px] lg:h-[620px] xl:h-[660px]">
        {/* Static render: always present underneath, and the only visual on fallback. */}
        <div
          className={`absolute inset-0 flex justify-center transition-opacity duration-700 ${
            ready && !failed ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <img
            src="/images/anatomy-body.jpg"
            alt={alt}
            className="h-full w-auto object-contain mix-blend-screen"
          />
          <span
            aria-hidden
            className="absolute left-1/2 top-[32%] h-16 w-16 -translate-x-1/2 animate-pulse rounded-full bg-rose-400/25 blur-xl"
          />
        </div>

        {mounted && (
          <div
            className="anatomy-hero-canvas absolute inset-0"
            role="img"
            aria-label={alt}
            onContextMenu={(event) => event.preventDefault()}
          >
            <SceneBoundary onError={() => setFailed(true)}>
              <Suspense fallback={null}>
                <AnatomyScene
                  controls={controlsRef}
                  mode={mode}
                  zoom={zoom}
                  active={rendering}
                  onHeartSelect={() => setMode('heart')}
                  onReady={() => setReady(true)}
                  onError={() => setFailed(true)}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {/* Controls */}
        {mounted && (
          <div className="absolute bottom-1 end-0 z-20 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              className={controlButton}
              aria-label={paused ? t('landing.hero3dPlay') : t('landing.hero3dPause')}
              title={paused ? t('landing.hero3dPlay') : t('landing.hero3dPause')}
            >
              {paused ? <Play size={14} className="fill-current" /> : <Pause size={14} />}
            </button>
            <button
              type="button"
              onClick={() => setZoom((value) => clamp(value * 1.25, MIN_ZOOM, MAX_ZOOM))}
              className={controlButton}
              aria-label={t('landing.hero3dZoomIn')}
              title={t('landing.hero3dZoomIn')}
              disabled={zoom >= MAX_ZOOM}
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={() => setZoom((value) => clamp(value / 1.25, MIN_ZOOM, MAX_ZOOM))}
              className={controlButton}
              aria-label={t('landing.hero3dZoomOut')}
              title={t('landing.hero3dZoomOut')}
              disabled={zoom <= MIN_ZOOM && mode === 'body'}
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === 'heart' ? 'body' : 'heart')}
              className={`${controlButton} ${
                mode === 'heart' ? 'border-rose-300/60 text-rose-200' : ''
              }`}
              aria-label={t('landing.hero3dHeart')}
              title={t('landing.hero3dHeart')}
              aria-pressed={mode === 'heart'}
            >
              <HeartPulse size={14} />
            </button>
            <button
              type="button"
              onClick={resetView}
              className={controlButton}
              aria-label={t('landing.hero3dReset')}
              title={t('landing.hero3dReset')}
            >
              <RotateCcw size={14} />
            </button>
          </div>
        )}

        {mounted && !paused && (
          <span className="pointer-events-none absolute bottom-1 start-0 z-20 hidden text-[10px] text-slate-400/80 lg:block">
            {t('landing.hero3dHint')}
          </span>
        )}

        {/* Heart panel */}
        {mounted && mode === 'heart' && (
          <div className="absolute bottom-10 start-0 z-30 w-[250px] overflow-hidden rounded-xl border border-rose-300/25 bg-[#0a1a33]/95 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="flex items-start gap-3 p-3">
              <img
                src="/images/heart-hero.webp"
                alt=""
                className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-rose-300/25"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white">{t('landing.heartPanelTitle')}</h3>
                <p className="mt-1 text-[10.5px] leading-snug text-slate-400">
                  {t('landing.heartPanelDesc')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-white/10 px-3 py-2">
              <Link
                to="/anatomy/explorer/heart"
                className="inline-flex items-center gap-1.5 rounded-md bg-rose-500 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-rose-400"
              >
                {t('landing.heartPanelCta')}
                <ArrowRight size={12} className="rtl:rotate-180" />
              </Link>
              <button
                type="button"
                onClick={() => setMode('body')}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:text-white"
              >
                <ArrowLeft size={12} className="rtl:rotate-180" />
                {t('landing.hero3dBack')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
