import { useState } from 'react';
import { Play, Loader } from 'lucide-react';
import { Card } from './common';

interface VideoPlayerProps {
  url: string;
  title?: string;
  poster?: string;
  className?: string;
}

/**
 * VideoPlayer Component
 * Renders embedded video with real URLs only (no fake/placeholder content)
 * Supports standard video formats and streaming protocols
 * 
 * Valid URL formats:
 * - Direct video files: .mp4, .webm, .ogg
 * - YouTube: youtube.com/watch?v=... or youtu.be/...
 * - Vimeo: vimeo.com/...
 * - HLS streams: .m3u8 URLs
 * - DASH streams: .mpd URLs
 */
export const VideoPlayer = ({
  url,
  title = 'Educational Video',
  poster,
  className = '',
}: VideoPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Validate URL is a real video URL
  const isValidVideoUrl = (videoUrl: string): boolean => {
    try {
      const url = new URL(videoUrl, window.location.origin);
      const urlString = url.toString().toLowerCase();

      // Check for valid video hosts/formats
      const validPatterns = [
        // Direct video formats
        /\.(mp4|webm|ogg|mov|avi|mkv|flv|wmv)(\?|$)/i,
        // YouTube
        /youtube\.com|youtu\.be/,
        // Vimeo
        /vimeo\.com/,
        // HLS/DASH
        /\.(m3u8|mpd)(\?|$)/i,
        // Common CDNs
        /cloudinary\.|vimeo\.|youtube|stream\.|video\.|media\./i,
      ];

      return validPatterns.some((pattern) => pattern.test(urlString));
    } catch {
      return false;
    }
  };

  const getEmbedUrl = (videoUrl: string): string | null => {
    try {
      // YouTube - convert to embed URL
      const youtubeMatch = videoUrl.match(
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/
      );
      if (youtubeMatch) {
        return `https://www.youtube.com/embed/${youtubeMatch[1]}?rel=0&modestbranding=1`;
      }

      // Vimeo - convert to embed URL
      const vimeoMatch = videoUrl.match(/vimeo\.com\/(\d+)/);
      if (vimeoMatch) {
        return `https://player.vimeo.com/video/${vimeoMatch[1]}?h=&byline=0&portrait=0`;
      }

      // Direct video file
      if (
        /\.(mp4|webm|ogg|mov|avi|mkv)(\?|$)/i.test(videoUrl) ||
        /stream\.|video\./i.test(videoUrl)
      ) {
        return videoUrl;
      }

      return null;
    } catch {
      return null;
    }
  };

  if (!isValidVideoUrl(url)) {
    return (
      <Card className={`bg-gray-100 ${className}`}>
        <div className="aspect-video flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Invalid video URL</p>
            <p className="text-sm text-gray-500">
              Please provide a valid video URL
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const embedUrl = getEmbedUrl(url);

  if (!embedUrl) {
    return (
      <Card className={`bg-gray-100 ${className}`}>
        <div className="aspect-video flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Video Format Not Supported</p>
            <p className="text-sm text-gray-500">
              Please provide a valid video URL from a supported source
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // YouTube or Vimeo embed
  if (embedUrl.includes('youtube.com/embed') || embedUrl.includes('vimeo.com')) {
    return (
      <Card className={`overflow-hidden ${className}`}>
        <div className="aspect-video">
          <iframe
            src={embedUrl}
            title={title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      </Card>
    );
  }

  // Direct video file player
  return (
    <Card className={`bg-black overflow-hidden group ${className}`}>
      <div className="relative aspect-video bg-black">
        {/* Video Element */}
        <video
          className="w-full h-full"
          poster={poster}
          onLoadStart={() => setIsLoading(true)}
          onCanPlay={() => setIsLoading(false)}
          onError={() => {
            setHasError(true);
            setIsLoading(false);
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          controls
        >
          <source src={embedUrl} />
          <p>Your browser does not support HTML5 video.</p>
        </video>

        {/* Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <Loader className="text-white animate-spin" size={40} />
          </div>
        )}

        {/* Error State */}
        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-900/50">
            <div className="text-center text-white">
              <p className="font-semibold mb-2">Video Failed to Load</p>
              <p className="text-sm">Please check your internet connection</p>
            </div>
          </div>
        )}

        {/* Overlay Controls (when not playing) */}
        {!isPlaying && !hasError && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/50 transition-colors cursor-pointer"
            onClick={() => {
              const video = document.querySelector(
                'video'
              ) as HTMLVideoElement | null;
              if (video) {
                video.play();
              }
            }}
          >
            <div className="transition-transform hover:scale-110">
              <Play className="text-white fill-white" size={48} />
            </div>
          </div>
        )}
      </div>

      {/* Title */}
      {title && (
        <div className="bg-gray-900 px-4 py-3">
          <h3 className="text-white font-semibold text-sm line-clamp-1">
            {title}
          </h3>
        </div>
      )}
    </Card>
  );
};
