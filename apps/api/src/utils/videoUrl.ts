export type VideoProviderName = 'FILE' | 'HLS' | 'YOUTUBE' | 'VIMEO';

export interface ParsedVideoUrl {
  provider: VideoProviderName;
  /** Canonical URL stored in the database and given to the player. */
  url: string;
  /** Provider-specific identifier (YouTube/Vimeo id) when applicable. */
  providerVideoId: string | null;
}

export type VideoUrlResult = { ok: true; video: ParsedVideoUrl } | { ok: false; error: string };

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtu.be',
]);

const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

const FILE_EXTENSIONS = ['.mp4', '.webm', '.ogg', '.ogv', '.mov'];

/**
 * Optional storage/CDN allowlist for direct files and HLS manifests.
 * `VIDEO_ALLOWED_HOSTS=cdn.example.com,media.example.org` — when unset, any
 * HTTPS media file is accepted (provider hosts are always restricted).
 */
const allowedMediaHosts = (): string[] =>
  (process.env.VIDEO_ALLOWED_HOSTS ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

/**
 * Validates a video URL against the providers this product supports and
 * returns the canonical form to store.
 *
 * Rejects non-HTTPS URLs, embedded credentials, `javascript:`/`data:` schemes
 * and any host that is not YouTube, Vimeo or a direct/HLS media file.
 */
export const parseVideoUrl = (raw: unknown): VideoUrlResult => {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return { ok: false, error: 'A video URL is required' };
  }

  const value = raw.trim();

  // Reject anything with control characters or whitespace in the middle.
  if (/\s/.test(value)) {
    return { ok: false, error: 'Video URL must not contain whitespace' };
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: 'Video URL is not a valid URL' };
  }

  if (url.protocol !== 'https:') {
    return { ok: false, error: 'Video URL must use HTTPS' };
  }

  if (url.username || url.password) {
    return { ok: false, error: 'Video URL must not contain credentials' };
  }

  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const id =
      host === 'youtu.be' || host === 'www.youtu.be'
        ? url.pathname.slice(1).split('/')[0]
        : url.searchParams.get('v') ||
          (path.startsWith('/embed/') || path.startsWith('/shorts/')
            ? url.pathname.split('/')[2]
            : null);

    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) {
      return { ok: false, error: 'YouTube URL does not contain a valid video id' };
    }

    return {
      ok: true,
      video: {
        provider: 'YOUTUBE',
        url: `https://www.youtube.com/watch?v=${id}`,
        providerVideoId: id,
      },
    };
  }

  if (VIMEO_HOSTS.has(host)) {
    const match = url.pathname.match(/\/(\d{5,12})(?:$|\/|\?)/);
    if (!match) {
      return { ok: false, error: 'Vimeo URL does not contain a valid video id' };
    }

    return {
      ok: true,
      video: {
        provider: 'VIMEO',
        url: `https://vimeo.com/${match[1]}`,
        providerVideoId: match[1],
      },
    };
  }

  const hosts = allowedMediaHosts();
  if (hosts.length > 0 && !hosts.includes(host)) {
    return {
      ok: false,
      error: 'Video host is not in the approved list for direct media',
    };
  }

  if (path.endsWith('.m3u8')) {
    return { ok: true, video: { provider: 'HLS', url: url.toString(), providerVideoId: null } };
  }

  if (FILE_EXTENSIONS.some((extension) => path.endsWith(extension))) {
    return {
      ok: true,
      video: { provider: 'FILE', url: url.toString(), providerVideoId: null },
    };
  }

  return {
    ok: false,
    error:
      'Unsupported video source. Use an HTTPS .mp4/.webm/.ogg/.mov file, an .m3u8 stream, or a YouTube/Vimeo link',
  };
};

/** Captions must be HTTPS VTT files so the browser can load them as tracks. */
export const isSupportedCaptionUrl = (raw: unknown): boolean => {
  if (typeof raw !== 'string' || raw.trim() === '') return false;
  try {
    const url = new URL(raw.trim());
    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      url.pathname.toLowerCase().endsWith('.vtt')
    );
  } catch {
    return false;
  }
};

/** Thumbnails are images served over HTTPS from the project's own storage/CDN. */
export const isSupportedImageUrl = (raw: unknown): boolean => {
  if (typeof raw !== 'string' || raw.trim() === '') return false;
  try {
    const url = new URL(raw.trim());
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};
