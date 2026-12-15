import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Video } from 'lucide-react';
import {
  CleanNewsItem,
  FALLBACK_NEWS_ITEMS,
  fetchPrimaryUnionNews,
  mapCmsNewsToCleanItems,
} from '../services/newsService';
import { useCms } from '../context/CmsContext';
import { ModalDialog } from './ModalDialog';
import { MediaEmbed } from './MediaEmbed';

export const HeroCarousel = ({
  t,
  itemsOverride,
  isLoadingOverride,
}: {
  t: any;
  itemsOverride?: CleanNewsItem[];
  isLoadingOverride?: boolean;
}) => {
  const { cmsNews } = useCms();
  const [rssItems, setRssItems] = useState<CleanNewsItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAllNewsModalOpen, setIsAllNewsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(!itemsOverride);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (itemsOverride) {
      setIsLoading(false);
      return;
    }
    let mounted = true;

    fetchPrimaryUnionNews()
      .then((fetched) => {
        if (!mounted) return;
        setRssItems(fetched.length > 0 ? fetched : FALLBACK_NEWS_ITEMS);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [itemsOverride]);

  const allItems = useMemo(() => {
    if (itemsOverride && itemsOverride.length > 0) {
      return itemsOverride;
    }
    const mappedCms = mapCmsNewsToCleanItems(cmsNews);
    const merged = [...mappedCms, ...(rssItems.length > 0 ? rssItems : FALLBACK_NEWS_ITEMS)];
    return merged;
  }, [itemsOverride, cmsNews, rssItems]);

  const items = useMemo(() => {
    const featuredCms = allItems.filter((i) => i.featured !== false);
    return (featuredCms.length > 0 ? featuredCms : allItems).slice(0, 6);
  }, [allItems]);

  useEffect(() => {
    if (currentIndex >= items.length) setCurrentIndex(0);
  }, [items.length, currentIndex]);

  useEffect(() => {
    if (items.length <= 1 || isModalOpen || isAllNewsModalOpen) return;
    const timer = setInterval(() => {
      setCurrentIndex((p) => (p + 1) % items.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [items.length, isModalOpen, isAllNewsModalOpen]);

  if ((isLoadingOverride ?? isLoading) && !itemsOverride && cmsNews.length === 0) {
    return (
      <div className="relative w-full mx-auto rounded-2xl sm:rounded-3xl overflow-hidden bg-gray-100 animate-pulse flex items-center justify-center aspect-[4/3] sm:aspect-video lg:aspect-[21/9]">
        <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex] || items[0];

  const goNext = () => setCurrentIndex((p) => (p + 1) % items.length);
  const goPrev = () => setCurrentIndex((p) => (p - 1 + items.length) % items.length);

  return (
    <div className="relative w-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsModalOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsModalOpen(true);
          }
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || items.length <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const dx = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(dx) > 45) {
            if (dx < 0) goNext();
            else goPrev();
          }
        }}
        className="relative w-full mx-auto rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl bg-emerald-950 aspect-[4/3] sm:aspect-video lg:aspect-[21/9] group cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-500/50 touch-pan-y"
      >
        <img
          src={currentItem?.image || FALLBACK_NEWS_ITEMS[0].image}
          alt={currentItem?.title || 'TDMYMB'}
          referrerPolicy="no-referrer"
          fetchPriority="high"
          decoding="async"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src !== FALLBACK_NEWS_ITEMS[0].image) {
              img.src = FALLBACK_NEWS_ITEMS[0].image;
            }
          }}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 z-10"
        />

        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-emerald-950/95 via-emerald-900/70 to-transparent p-3.5 pb-9 sm:p-6 sm:pb-9 md:p-8 pt-14 sm:pt-24 text-white z-20 flex flex-col justify-end">
          <div className="max-w-4xl text-left">
            {(() => {
              const rawCat = (currentItem?.category || '').trim();
              const isFacebookLabel =
                rawCat.toLocaleLowerCase('tr-TR') === 'facebook resmi' ||
                (!rawCat && currentItem?.source === 'TDMYMB Facebook');
              const badgeText = isFacebookLabel ? '' : rawCat || t.hero.featured_badge;
              if (!badgeText && !currentItem?.videoUrl) return null;
              return (
                <div className="flex flex-wrap items-center gap-2 mb-1.5 sm:mb-2">
                  {badgeText && (
                    <span className="inline-block bg-emerald-600 text-white text-[9px] sm:text-[11px] md:text-xs font-bold tracking-wider uppercase px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full shadow-sm">
                      {badgeText}
                    </span>
                  )}
                  {currentItem?.videoUrl && (
                    <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[9px] sm:text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow-sm">
                      <Video size={11} /> Video
                    </span>
                  )}
                </div>
              );
            })()}
            <h2 className="text-sm sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold line-clamp-2 sm:line-clamp-3 text-white drop-shadow-md leading-tight sm:leading-snug">
              {currentItem?.title}
            </h2>
          </div>
        </div>

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              className="absolute left-2 sm:left-4 top-[42%] sm:top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/80 text-white flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all shadow-lg z-30 cursor-pointer"
              aria-label="Önceki Slayt"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              className="absolute right-2 sm:right-4 top-[42%] sm:top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/80 text-white flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all shadow-lg z-30 cursor-pointer"
              aria-label="Sonraki Slayt"
            >
              <ArrowRight size={18} />
            </button>
            <div className="absolute bottom-2 sm:bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-0.5 sm:gap-1 z-30">
              {items.map((it, idx) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                  className="p-1.5 flex items-center justify-center cursor-pointer"
                  aria-label={`Slayt ${idx + 1}`}
                >
                  <span
                    className={`h-2 rounded-full transition-all block ${
                      idx === currentIndex ? 'bg-white w-5' : 'bg-white/55 hover:bg-white/85 w-2'
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {allItems.length > 0 && (
        <div className="mt-4 sm:mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setIsAllNewsModalOpen(true)}
            className="min-h-11 px-5 py-2.5 sm:px-6 bg-emerald-50 text-emerald-800 font-bold text-xs sm:text-sm rounded-full hover:bg-emerald-100 border border-emerald-200/70 transition-colors shadow-sm inline-flex items-center gap-2 cursor-pointer"
          >
            {t.hero.all_news_btn} <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Single News Detail Native Modal Dialog */}
      <ModalDialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={currentItem?.title || 'TDMYMB'}
        titleId="hero-news-detail-title"
        maxWidthClass="max-w-3xl"
      >
        {currentItem?.videoUrl ? (
          <div className="p-4 pb-0">
            <MediaEmbed videoUrl={currentItem.videoUrl} title={currentItem.title} />
          </div>
        ) : (
          <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
            <img
              src={currentItem?.image}
              referrerPolicy="no-referrer"
              fetchPriority="low"
              loading="lazy"
              decoding="async"
              alt=""
              className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-50 scale-125"
            />
            <img
              src={currentItem?.image}
              referrerPolicy="no-referrer"
              fetchPriority="low"
              loading="lazy"
              decoding="async"
              className="relative max-w-full max-h-[46vh] object-contain z-10"
              alt={currentItem?.title || ''}
            />
          </div>
        )}

        <div className="p-5 sm:p-6">
          <p className="text-gray-800 whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
            {currentItem?.fullText}
          </p>
          <div className="mt-6 pt-5 border-t border-gray-100 flex flex-col sm:flex-row justify-end gap-3">
            {currentItem?.link && currentItem.link !== '#' && (
              <a
                href={currentItem.link}
                target={currentItem.link.startsWith('#') ? undefined : '_blank'}
                rel={currentItem.link.startsWith('#') ? undefined : 'noopener noreferrer'}
                onClick={() => {
                  if (currentItem.link.startsWith('#')) setIsModalOpen(false);
                }}
                className="px-6 py-2.5 bg-emerald-600 text-white font-semibold text-sm rounded-xl hover:bg-emerald-700 transition-colors shadow-md inline-flex items-center justify-center gap-2"
              >
                {t.hero.open_news_btn}
                {!currentItem.link.startsWith('#') && <ExternalLink size={15} />}
              </a>
            )}
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-2.5 bg-gray-200 text-gray-800 font-semibold text-sm rounded-xl hover:bg-gray-300 transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              {t.hero.close_btn}
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* All News Native Modal Dialog */}
      <ModalDialog
        open={isAllNewsModalOpen}
        onClose={() => setIsAllNewsModalOpen(false)}
        title={t.hero.all_news_title}
        titleId="hero-all-news-title"
        maxWidthClass="max-w-4xl"
      >
        <div className="p-4 sm:p-6 space-y-4">
          {allItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col md:flex-row gap-4 sm:gap-6 bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-full md:w-1/3 aspect-video bg-gray-100 rounded-xl overflow-hidden shrink-0 relative">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  fetchPriority="low"
                  loading="lazy"
                />
                {item.videoUrl && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                    <Video size={10} /> Video
                  </span>
                )}
              </div>
              <div className="flex flex-col flex-1">
                <h2 className="font-bold text-sm sm:text-base md:text-lg text-gray-900 mb-2 leading-snug">
                  {item.title}
                </h2>
                <p className="text-gray-600 text-xs sm:text-sm mb-3 line-clamp-3">
                  {item.cleanDesc}
                </p>
                <div className="mt-auto">
                  {item.link && item.link !== '#' && (
                    <a
                      href={item.link}
                      target={item.link.startsWith('#') ? undefined : '_blank'}
                      rel={item.link.startsWith('#') ? undefined : 'noopener noreferrer'}
                      onClick={() => {
                        if (item.link.startsWith('#')) setIsAllNewsModalOpen(false);
                      }}
                      className="inline-flex items-center text-emerald-700 font-semibold text-xs sm:text-sm hover:text-emerald-800 hover:underline gap-1"
                    >
                      {t.hero.read_more_btn} <ArrowRight size={14} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ModalDialog>
    </div>
  );
};
