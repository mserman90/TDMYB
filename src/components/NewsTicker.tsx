import React, { useEffect, useState, useMemo, useRef } from 'react';
import { ExternalLink, Rss, Pause, Play } from 'lucide-react';
import {
  CleanNewsItem,
  fetchPrimaryUnionNews,
  mapCmsNewsToCleanItems,
} from '../services/newsService';
import { useCms } from '../context/CmsContext';
import { ModalDialog } from './ModalDialog';
import { MediaEmbed } from './MediaEmbed';

export function NewsTicker({ t, lang }: { t: any; lang: string }) {
  const { cmsNews } = useCms();
  const [rssNews, setRssNews] = useState<CleanNewsItem[]>([]);
  const [selectedNews, setSelectedNews] = useState<CleanNewsItem | null>(null);
  const [showAllNews, setShowAllNews] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [durationSec, setDurationSec] = useState(90);
  const trackRef = useRef<HTMLDivElement>(null);

  const locale = lang === 'en' ? 'en-US' : 'tr-TR';

  useEffect(() => {
    let mounted = true;
    fetchPrimaryUnionNews().then((items) => {
      if (mounted) setRssNews(items);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const allNews = useMemo(() => {
    const mappedCms = mapCmsNewsToCleanItems(cmsNews);
    return [...mappedCms, ...rssNews];
  }, [cmsNews, rssNews]);

  const news = useMemo(() => allNews.slice(0, 6), [allNews]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const updateDuration = () => {
      // translateX(-50%) moves across half of scrollWidth; ~45 px/s is comfortable reading speed
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        const READING_SPEED_PX_PER_SEC = 45;
        setDurationSec(Math.max(30, Math.round(halfWidth / READING_SPEED_PX_PER_SEC)));
      }
    };

    updateDuration();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateDuration);
    observer.observe(el);
    return () => observer.disconnect();
  }, [news]);

  if (news.length === 0) {
    return null;
  }

  const duplicatedNews = [...news, ...news];

  return (
    <>
      <div className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-emerald-800 text-white z-40 min-h-11 pb-[env(safe-area-inset-bottom)] flex items-stretch shadow-2xl">
        <div className="bg-emerald-800 px-3 sm:px-4 min-h-11 flex items-center gap-2 font-bold text-xs uppercase tracking-wider relative z-10 shrink-0 shadow-[4px_0_10px_rgba(0,0,0,0.5)]">
          <Rss size={14} className="text-emerald-300 shrink-0" />
          <span className="hidden sm:inline">{t.ticker.badge}</span>
        </div>

        <div className="flex-1 overflow-hidden relative min-h-11 flex items-center">
          <div
            ref={trackRef}
            className="flex w-max animate-marquee hover:[animation-play-state:paused] items-center will-change-transform"
            style={{
              animationDuration: `${durationSec}s`,
              animationPlayState: isPaused ? 'paused' : undefined,
            }}
          >
            {duplicatedNews.map((item, index) => (
              <button
                key={`${item.id}-${index}`}
                type="button"
                onClick={() => setSelectedNews(item)}
                className="flex items-center gap-2 hover:text-emerald-400 transition-colors mr-10 sm:mr-12 py-2.5 text-xs sm:text-sm whitespace-nowrap cursor-pointer focus:outline-none focus:underline"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shrink-0"></span>
                <span className="font-medium">{item.tickerTitle}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={isPaused ? t.ticker.play : t.ticker.pause}
          title={isPaused ? t.ticker.play : t.ticker.pause}
          className="w-11 min-h-11 bg-slate-800 hover:bg-slate-700 border-l border-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          {isPaused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>

      <ModalDialog
        open={Boolean(selectedNews)}
        onClose={() => setSelectedNews(null)}
        title={t.ticker.detail_title}
        titleId="ticker-detail-dialog-title"
        maxWidthClass="max-w-2xl"
      >
        {selectedNews && (
          <>
            <div className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold mb-3 text-slate-900">
                {selectedNews.title}
              </h2>
              {selectedNews.pubDate && (
                <p className="text-xs text-gray-500 mb-4">
                  {new Date(selectedNews.pubDate).toLocaleDateString(locale, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              )}
              {selectedNews.videoUrl ? (
                <MediaEmbed videoUrl={selectedNews.videoUrl} title={selectedNews.title} />
              ) : (
                selectedNews.image && (
                  <img
                    src={selectedNews.image}
                    alt={selectedNews.title}
                    loading="lazy"
                    fetchPriority="low"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-64 object-cover rounded-xl mb-4 border border-gray-100"
                  />
                )
              )}
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {selectedNews.fullText}
              </p>
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row justify-end gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedNews(null);
                  setShowAllNews(true);
                }}
                className="min-h-11 flex items-center justify-center gap-2 text-sm font-bold text-slate-700 bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                {t.ticker.view_all}
              </button>
              {selectedNews.link && selectedNews.link !== '#' && (
                <a
                  href={selectedNews.link}
                  target={selectedNews.link.startsWith('#') ? undefined : '_blank'}
                  rel={selectedNews.link.startsWith('#') ? undefined : 'noopener noreferrer'}
                  onClick={() => {
                    if (selectedNews.link.startsWith('#')) setSelectedNews(null);
                  }}
                  className="min-h-11 flex items-center justify-center gap-2 text-sm font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-4 py-2 rounded-lg transition-colors"
                >
                  {t.ticker.source_link}
                  {!selectedNews.link.startsWith('#') && <ExternalLink size={15} />}
                </a>
              )}
            </div>
          </>
        )}
      </ModalDialog>

      <ModalDialog
        open={showAllNews}
        onClose={() => setShowAllNews(false)}
        title={t.ticker.all_title}
        titleId="ticker-all-dialog-title"
        maxWidthClass="max-w-3xl"
      >
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
          {allNews.map((item) => (
            <div
              key={item.id}
              className="border-b border-gray-100 last:border-0 pb-6 last:pb-0"
            >
              <h2 className="text-base sm:text-lg font-bold mb-1.5 text-slate-800">
                {item.title}
              </h2>
              {item.pubDate && (
                <p className="text-xs text-emerald-700 font-bold mb-2.5 uppercase tracking-wider">
                  {new Date(item.pubDate).toLocaleDateString(locale, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              )}
              <p className="text-sm text-slate-600 line-clamp-3 mb-3">{item.cleanDesc}</p>
              <button
                type="button"
                onClick={() => {
                  setShowAllNews(false);
                  setSelectedNews(item);
                }}
                className="text-sm font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
              >
                {t.ticker.read_more}
              </button>
            </div>
          ))}
        </div>
      </ModalDialog>
    </>
  );
}
