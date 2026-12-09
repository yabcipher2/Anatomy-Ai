export type VideoProviderName = 'FILE' | 'HLS' | 'YOUTUBE' | 'VIMEO';

export const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

/** Detects the provider from a URL when the API did not supply one. */
export const providerFromUrl = (url: string): VideoProviderName | null => {
  if (/youtube\.com|youtu\.be/i.test(url)) return 'YOUTUBE';
  if (/vimeo\.com/i.test(url)) return 'VIMEO';
  if (/\.m3u8(\?|$)/i.test(url)) return 'HLS';
  if (/\.(mp4|webm|ogg|ogv|mov)(\?|$)/i.test(url)) return 'FILE';
  return null;
};

export const youtubeId = (url: string): string | null => {
  const match =
    url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
};

export const vimeoId = (url: string): string | null => {
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d{5,12})/);
  return match ? match[1] : null;
};

/**
 * Turns a stored URL into the URL the browser should load. Direct files and HLS
 * play in a <video>; YouTube/Vimeo are embedded in an iframe.
 * `startAt` is only applied for embeds because <video> seeks after metadata.
 */
export const getEmbedUrl = (url: string, startAt = 0): string => {
  const youtube = youtubeId(url);
  if (youtube) {
    const start = startAt > 0 ? `&start=${Math.floor(startAt)}` : '';
    return `https://www.youtube.com/embed/${youtube}?rel=0&modestbranding=1${start}`;
  }

  const vimeo = vimeoId(url);
  if (vimeo) {
    const start = startAt > 0 ? `#t=${Math.floor(startAt)}s` : '';
    return `https://player.vimeo.com/video/${vimeo}?byline=0&portrait=0${start}`;
  }

  return url;
};

/** 83 -> "1:23", 3723 -> "1:02:03" */
export const formatDuration = (totalSeconds: number): string => {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '0:00';
  const seconds = Math.floor(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
};

export const clampPosition = (position: number, duration: number): number => {
  if (!Number.isFinite(position) || position <= 0) return 0;
  if (!Number.isFinite(duration) || duration <= 0) return Math.floor(position);
  return Math.min(Math.floor(position), Math.floor(duration));
};

/**
 * Resume is only offered when the saved position is inside the lesson and not
 * essentially at the end, otherwise the lesson would open on its credits.
 */
export const resumePosition = (
  savedSeconds: number | null | undefined,
  durationSeconds: number,
  minimum = 5
): number => {
  if (!savedSeconds || savedSeconds < minimum) return 0;
  if (durationSeconds > 0 && savedSeconds >= durationSeconds - minimum) return 0;
  return Math.floor(savedSeconds);
};

export const progressPercent = (position: number, duration: number): number => {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((position / duration) * 100)));
};

export const isSupportedCaptionTrack = (track: {
  language?: string;
  url?: string;
}): boolean =>
  typeof track.language === 'string' &&
  track.language.length >= 2 &&
  typeof track.url === 'string' &&
  /^https:\/\//i.test(track.url) &&
  /\.vtt(\?|$)/i.test(track.url);
