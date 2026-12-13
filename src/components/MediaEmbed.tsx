import React from 'react';

interface MediaEmbedProps {
  videoUrl?: string;
  title?: string;
}

export function getVideoEmbedInfo(rawUrl?: string): {
  kind: 'youtube' | 'drive' | 'video' | 'none';
  src: string;
} {
  if (!rawUrl) return { kind: 'none', src: '' };
  const url = rawUrl.trim();
  if (!url) return { kind: 'none', src: '' };

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { kind: 'none', src: '' };
    }

    // YouTube watch / short / live / embed
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      let videoId = parsed.searchParams.get('v') || '';
      if (!videoId && parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
      if (!videoId && parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
      if (!videoId && parsed.pathname.startsWith('/live/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
      if (videoId) {
        return {
          kind: 'youtube',
          src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
        };
      }
    }

    if (host === 'youtu.be') {
      const videoId = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (videoId) {
        return {
          kind: 'youtube',
          src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
        };
      }
    }

    // Google Drive video preview
    if (host === 'drive.google.com') {
      const match =
        url.match(/drive\.google\.com\/file\/d\/([^/]+)/i) ||
        url.match(/[?&]id=([^&]+)/i);
      if (match && match[1]) {
        return {
          kind: 'drive',
          src: `https://drive.google.com/file/d/${encodeURIComponent(match[1])}/preview`,
        };
      }
    }

    // Direct HTML5 video URL
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname)) {
      return { kind: 'video', src: parsed.toString() };
    }
  } catch {
    return { kind: 'none', src: '' };
  }

  return { kind: 'none', src: '' };
}

export function MediaEmbed({ videoUrl, title = 'Video' }: MediaEmbedProps) {
  const info = getVideoEmbedInfo(videoUrl);
  if (info.kind === 'none') return null;

  if (info.kind === 'video') {
    return (
      <div className="w-full aspect-video bg-black rounded-xl overflow-hidden border border-gray-200 mb-4">
        <video
          src={info.src}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="w-full aspect-video bg-black rounded-xl overflow-hidden border border-gray-200 mb-4">
      <iframe
        src={info.src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
        className="w-full h-full border-0"
      />
    </div>
  );
}
