import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  Captions,
  Loader,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PLAYBACK_RATES,
  formatDuration,
  getEmbedUrl,
  providerFromUrl,
  resumePosition,
  type VideoProviderName,
} from '../lib/video';

export interface VideoPlayerCaption {
  language: string;
  label: string;
  url: string;
}

interface VideoPlayerProps {
  url: string;
  title?: string;
  poster?: string | null;
  provider?: VideoProviderName;
  captions?: VideoPlayerCaption[];
  /** Saved position in seconds; the player resumes from here when sensible. */
  startAt?: number;
  onProgress?: (positionSeconds: number, durationSeconds: number) => void;
  onEnded?: () => void;
  className?: string;
}

const PROGRESS_INTERVAL_MS = 15_000;

/**
 * VideoPlayer — plays direct/HLS media with native-quality controls and embeds
 * YouTube/Vimeo for provider-hosted lessons. Only real, allow-listed sources are
 * rendered; there is no placeholder media.
 */
export const VideoPlayer = ({
  url,
  title,
  poster,
  provider: providerProp,
  captions = [],
  startAt = 0,
  onProgress,
  onEnded,
  className = '',
}: VideoPlayerProps) => {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastReportRef = useRef(0);
  const resumeAppliedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const provider = providerProp ?? providerFromUrl(url);
  const isEmbed = provider === 'YOUTUBE' || provider === 'VIMEO';

  const report = useCallback(
    (position: number, total: number) => {
      if (!onProgress || !Number.isFinite(position)) return;
      lastReportRef.current = Date.now();
      onProgress(Math.max(0, Math.floor(position)), Math.max(0, Math.floor(total)));
    },
    [onProgress]
  );

  // Resume from the saved position, but never on the last few seconds.
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration);
    setIsLoading(false);

    if (!resumeAppliedRef.current) {
      resumeAppliedRef.current = true;
      const resumeAt = resumePosition(startAt, video.duration);
      if (resumeAt > 0) {
        video.currentTime = resumeAt;
        setCurrentTime(resumeAt);
      }
    }
  };

  // Periodic checkpoint while playing so a closed tab still keeps progress.
  useEffect(() => {
    if (isEmbed || !onProgress) return;
    const interval = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.paused) return;
      if (Date.now() - lastReportRef.current < PROGRESS_INTERVAL_MS) return;
      report(video.currentTime, video.duration);
    }, 5_000);
    return () => window.clearInterval(interval);
  }, [isEmbed, onProgress, report]);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // HLS (.m3u8) only plays natively in some browsers; flag it up front instead of
  // showing a black frame that looks like a broken lesson.
  const [hlsUnsupported] = useState(() => {
    if (provider !== 'HLS' || typeof document === 'undefined') return false;
    return !document.createElement('video').canPlayType('application/vnd.apple.mpegurl');
  });

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try {
        await video.play();
      } catch {
        setHasError(true);
      }
    } else {
      video.pause();
    }
  };

  const seekTo = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    const next = Math.min(Math.max(0, seconds), video.duration || seconds);
    video.currentTime = next;
    setCurrentTime(next);
  };

  const changeVolume = (nextVolume: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = nextVolume;
    video.muted = nextVolume === 0;
    setVolume(nextVolume);
    setIsMuted(nextVolume === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const changeRate = (nextRate: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = nextRate;
    setRate(nextRate);
  };

  const toggleCaptions = () => {
    const video = videoRef.current;
    if (!video || !video.textTracks) return;
    const next = !captionsOn;
    for (let index = 0; index < video.textTracks.length; index += 1) {
      video.textTracks[index].mode = next ? 'showing' : 'hidden';
    }
    setCaptionsOn(next);
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await containerRef.current?.requestFullscreen();
      }
    } catch {
      // Fullscreen can be blocked by browser policy; the controls stay usable.
    }
  };

  if (!provider) {
    return (
      <div
        className={`flex aspect-video items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-400/[0.06] p-6 text-center ${className}`}
      >
        <div>
          <AlertCircle className="mx-auto mb-2 text-rose-300" size={28} aria-hidden="true" />
          <p className="text-sm font-semibold text-rose-100">
            {t('videos.unsupportedSource', {
              defaultValue: 'This video source is not supported',
            })}
          </p>
        </div>
      </div>
    );
  }

  if (isEmbed) {
    return (
      <div className={`overflow-hidden rounded-2xl border border-white/10 bg-black ${className}`}>
        <div className="relative aspect-video">
          <iframe
            src={getEmbedUrl(url, startAt)}
            title={title ?? t('videos.title', { defaultValue: 'Video lesson' })}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        </div>
        <p className="bg-white/[0.03] px-4 py-2 text-[11px] text-slate-500">
          {provider === 'YOUTUBE'
            ? t('videos.controlsByYoutube', { defaultValue: 'Playback controls are provided by YouTube.' })
            : t('videos.controlsByVimeo', { defaultValue: 'Playback controls are provided by Vimeo.' })}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={title ?? t('videos.playerRegion', { defaultValue: 'Video player' })}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'k') {
          event.preventDefault();
          void togglePlay();
        }
        if (event.key === 'ArrowRight') seekTo(currentTime + 5);
        if (event.key === 'ArrowLeft') seekTo(currentTime - 5);
      }}
      className={`group overflow-hidden rounded-2xl border border-white/10 bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${className}`}
    >
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          className="h-full w-full"
          poster={poster ?? undefined}
          preload="metadata"
          playsInline
          onLoadStart={() => setIsLoading(true)}
          onLoadedMetadata={handleLoadedMetadata}
          onCanPlay={() => setIsLoading(false)}
          onWaiting={() => setIsLoading(true)}
          onPlaying={() => setIsLoading(false)}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onPlay={() => setIsPlaying(true)}
          onPause={(event) => {
            setIsPlaying(false);
            report(event.currentTarget.currentTime, event.currentTarget.duration);
          }}
          onError={() => {
            setHasError(true);
            setIsLoading(false);
          }}
          onEnded={(event) => {
            setIsPlaying(false);
            report(event.currentTarget.duration, event.currentTarget.duration);
            onEnded?.();
          }}
          onClick={() => void togglePlay()}
        >
          <source src={url} />
          {captions.map((track, index) => (
            <track
              key={`${track.language}-${track.url}`}
              kind="captions"
              src={track.url}
              srcLang={track.language}
              label={track.label}
              default={index === 0 && captionsOn}
            />
          ))}
          {t('videos.noHtml5', { defaultValue: 'Your browser does not support HTML5 video.' })}
        </video>

        {isLoading && !hasError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
            <Loader className="animate-spin text-white" size={36} aria-hidden="true" />
          </div>
        )}

        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/75 px-6 text-center">
            <div>
              <AlertCircle className="mx-auto mb-2 text-rose-300" size={28} aria-hidden="true" />
              <p className="text-sm font-semibold text-rose-100">
                {t('videos.playbackError', { defaultValue: 'This video could not be loaded' })}
              </p>
            </div>
          </div>
        )}

        {!isPlaying && !hasError && !isLoading && (
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={t('videos.play', { defaultValue: 'Play' })}
            className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors hover:bg-black/50"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-cyan-400/90 text-[#04121f] shadow-lg">
              <Play size={28} className="ms-1" fill="currentColor" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="space-y-2 bg-[#071223] px-3 py-3">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={1}
          value={Math.min(currentTime, duration || 0)}
          onChange={(event) => seekTo(Number(event.target.value))}
          aria-label={t('videos.seek', { defaultValue: 'Seek' })}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan-400"
        />

        <div className="flex flex-wrap items-center gap-2 text-slate-300">
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={
              isPlaying
                ? t('videos.pause', { defaultValue: 'Pause' })
                : t('videos.play', { defaultValue: 'Play' })
            }
            className="grid h-9 w-9 place-items-center rounded-lg transition-colors hover:bg-white/10"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <span className="text-xs tabular-nums text-slate-400" dir="ltr">
            {formatDuration(currentTime)} / {formatDuration(duration)}
          </span>

          <div className="ms-auto flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={
                isMuted
                  ? t('videos.unmute', { defaultValue: 'Unmute' })
                  : t('videos.mute', { defaultValue: 'Mute' })
              }
              className="grid h-9 w-9 place-items-center rounded-lg transition-colors hover:bg-white/10"
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(event) => changeVolume(Number(event.target.value))}
              aria-label={t('videos.volume', { defaultValue: 'Volume' })}
              className="hidden h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan-400 sm:block"
            />

            <label className="flex items-center gap-1 text-xs text-slate-400">
              <span className="sr-only">
                {t('videos.playbackSpeed', { defaultValue: 'Playback speed' })}
              </span>
              <select
                value={rate}
                onChange={(event) => changeRate(Number(event.target.value))}
                className="rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 text-xs text-slate-200 focus:border-cyan-400/50 focus:outline-none"
              >
                {PLAYBACK_RATES.map((option) => (
                  <option key={option} value={option} className="bg-[#0b1526]">
                    {option}×
                  </option>
                ))}
              </select>
            </label>

            {captions.length > 0 && (
              <button
                type="button"
                onClick={toggleCaptions}
                aria-pressed={captionsOn}
                aria-label={t('videos.captions', { defaultValue: 'Captions' })}
                className={`grid h-9 w-9 place-items-center rounded-lg transition-colors hover:bg-white/10 ${
                  captionsOn ? 'text-cyan-300' : ''
                }`}
              >
                <Captions size={18} />
              </button>
            )}

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={
                isFullscreen
                  ? t('videos.exitFullscreen', { defaultValue: 'Exit fullscreen' })
                  : t('videos.fullscreen', { defaultValue: 'Fullscreen' })
              }
              className="grid h-9 w-9 place-items-center rounded-lg transition-colors hover:bg-white/10"
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          </div>
        </div>

        {hlsUnsupported && (
          <p className="text-[11px] text-amber-200/80">
            {t('videos.hlsUnsupported', {
              defaultValue:
                'HLS streams play natively in Safari. Use an MP4 file for other browsers.',
            })}
          </p>
        )}
      </div>
    </div>
  );
};
