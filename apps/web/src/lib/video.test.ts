import { describe, expect, it } from 'vitest';
import {
  clampPosition,
  formatDuration,
  getEmbedUrl,
  isSupportedCaptionTrack,
  progressPercent,
  providerFromUrl,
  resumePosition,
  vimeoId,
  youtubeId,
} from './video';

describe('formatDuration', () => {
  it('formats minutes and seconds', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(9)).toBe('0:09');
    expect(formatDuration(83)).toBe('1:23');
    expect(formatDuration(600)).toBe('10:00');
  });

  it('formats hours', () => {
    expect(formatDuration(3723)).toBe('1:02:03');
  });

  it('treats invalid input as zero', () => {
    expect(formatDuration(Number.NaN)).toBe('0:00');
    expect(formatDuration(-5)).toBe('0:00');
  });
});

describe('resumePosition', () => {
  it('does not resume from the beginning', () => {
    expect(resumePosition(0, 600)).toBe(0);
    expect(resumePosition(3, 600)).toBe(0);
    expect(resumePosition(null, 600)).toBe(0);
  });

  it('resumes from a saved position inside the lesson', () => {
    expect(resumePosition(120, 600)).toBe(120);
  });

  it('does not resume at the end of the lesson', () => {
    expect(resumePosition(598, 600)).toBe(0);
    expect(resumePosition(600, 600)).toBe(0);
  });
});

describe('progressPercent', () => {
  it('computes a bounded percentage', () => {
    expect(progressPercent(0, 600)).toBe(0);
    expect(progressPercent(150, 600)).toBe(25);
    expect(progressPercent(700, 600)).toBe(100);
    expect(progressPercent(10, 0)).toBe(0);
  });
});

describe('clampPosition', () => {
  it('keeps positions inside the media', () => {
    expect(clampPosition(-4, 100)).toBe(0);
    expect(clampPosition(40, 100)).toBe(40);
    expect(clampPosition(140, 100)).toBe(100);
    expect(clampPosition(40, 0)).toBe(40);
  });
});

describe('provider detection and embeds', () => {
  it('detects the provider from the URL', () => {
    expect(providerFromUrl('https://youtu.be/dQw4w9WgXcQ')).toBe('YOUTUBE');
    expect(providerFromUrl('https://vimeo.com/123456789')).toBe('VIMEO');
    expect(providerFromUrl('https://cdn.example.com/lesson.mp4')).toBe('FILE');
    expect(providerFromUrl('https://cdn.example.com/lesson.m3u8')).toBe('HLS');
    expect(providerFromUrl('https://example.com/page')).toBeNull();
  });

  it('extracts provider ids', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(vimeoId('https://vimeo.com/123456789')).toBe('123456789');
    expect(vimeoId('https://example.com/123456789')).toBeNull();
  });

  it('builds privacy-friendly embed URLs with a start time', () => {
    expect(getEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1'
    );
    expect(getEmbedUrl('https://youtu.be/dQw4w9WgXcQ', 90)).toContain('start=90');
    expect(getEmbedUrl('https://vimeo.com/123456789', 90)).toContain('#t=90s');
  });

  it('leaves direct file URLs untouched', () => {
    const url = 'https://cdn.example.com/lesson.mp4';
    expect(getEmbedUrl(url)).toBe(url);
  });
});

describe('isSupportedCaptionTrack', () => {
  it('accepts HTTPS .vtt tracks', () => {
    expect(
      isSupportedCaptionTrack({ language: 'en', url: 'https://cdn.example.com/en.vtt' })
    ).toBe(true);
  });

  it('rejects http, other formats and missing languages', () => {
    expect(
      isSupportedCaptionTrack({ language: 'en', url: 'http://cdn.example.com/en.vtt' })
    ).toBe(false);
    expect(
      isSupportedCaptionTrack({ language: 'en', url: 'https://cdn.example.com/en.srt' })
    ).toBe(false);
    expect(isSupportedCaptionTrack({ url: 'https://cdn.example.com/en.vtt' })).toBe(false);
  });
});
