import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

const fallbackItems = [
  {
    title: "TDMYMB - Anadolu Mandası Islah Çalışmaları",
    image: "https://images.unsplash.com/photo-1700164805522-83b6f272a8cb?auto=format&fit=crop&q=80&w=1200",
    cleanDesc: "Türkiye'deki manda gen kaynaklarının korunması ve ıslahı çalışmalarımız devam ediyor.",
    fullDesc: "Türkiye'deki manda gen kaynaklarının korunması ve ıslahı çalışmalarımız tüm hızıyla devam ediyor. Yetiştiricilerimizle birlikte omuz omuza...",
    link: "#"
  },
  {
    title: "Yetiştirici Destekleri Açıklandı",
    image: "https://images.unsplash.com/photo-1596733228028-2ce23dcd20ec?auto=format&fit=crop&q=80&w=1200",
    cleanDesc: "2026 yılı manda yetiştiriciliği destekleme ödemeleri hakkında bilgilendirme.",
    fullDesc: "Tarım ve Orman Bakanlığı tarafından açıklanan 2026 yılı tarımsal desteklemeleri kapsamında manda yetiştiricilerimize verilecek destekler belli oldu.",
    link: "#"
  },
  {
    title: "Kaliteli Süt İçin Verim Kontrolleri",
    image: "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&q=80&w=1200",
    cleanDesc: "Süt verimi ve kalitesini artırmak için düzenli kontrollerimiz sürüyor.",
    fullDesc: "Süt verimi ve kalitesini artırmak için il birliklerimiz koordinasyonunda periyodik verim kontrollerimiz titizlikle gerçekleştirilmektedir.",
    link: "#"
  }
];

export const HeroCarousel = () => {
  const [items, setItems] = useState<any[]>([]);
  const [allItems, setAllItems] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAllNewsModalOpen, setIsAllNewsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    const fetchNews = async () => {
      try {
        const noCache = new Date().getTime();
        const response = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=https://fetchrss.com/feed/1wac2F5ii9PX1wac4g1Gz8FG.rss&_nocache=${noCache}`);
        const data = await response.json();
        
        if (data.status === 'ok' && data.items && data.items.length > 0 && mounted) {
          const formattedItems = data.items.map((item: any) => {
              const imgMatch = item.content ? item.content.match(/<img[^>]*src="([^">]+)"/) : null;
              const descImgMatch = item.description ? item.description.match(/<img[^>]*src="([^">]+)"/) : null;
              
              let imageUrl = item.thumbnail || (item.enclosure && item.enclosure.link) || (imgMatch ? imgMatch[1] : null) || (descImgMatch ? descImgMatch[1] : null);
              if (imageUrl) {
                 imageUrl = imageUrl.replace(/&amp;/g, '&');
              }

              const rawDesc = item.description || item.content || '';
              const plainFullDesc = rawDesc
                .replace(/<[^>]*>?/gm, '')
                .replace(/\(Feed generated with FetchRSS\)/gi, '')
                .replace(/Feed generated with FetchRSS/gi, '')
                .trim();

              const fullDesc = rawDesc
                .replace(/<[^>]*>?/gm, '')
                .replace(/\(Feed generated with FetchRSS\)/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">(Feed generated with FetchRSS)</span>')
                .replace(/Feed generated with FetchRSS/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">Feed generated with FetchRSS</span>')
                .trim();
              
              const cleanDesc = plainFullDesc.substring(0, 150) + (plainFullDesc.length > 150 ? '...' : '');

              let title = '';
              let hasRealTitle = false;

              // 1. Check if item.title is a real title
              if (item.title && item.title.trim() !== '' && item.title !== '.' && !item.title.includes('A post from')) {
                title = item.title
                  .replace(/\(Feed generated with FetchRSS\)/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">(Feed generated with FetchRSS)</span>')
                  .replace(/Feed generated with FetchRSS/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">Feed generated with FetchRSS</span>')
                  .trim();
                hasRealTitle = true;
              }

              // Split description into lines to see if there is a short first-line headline (excluding feed gen notice)
              const descWithNewlines = rawDesc
                .replace(/<br\s*\/?>/gi, '\n')
                .replace(/\(Feed generated with FetchRSS\)/gi, '')
                .replace(/Feed generated with FetchRSS/gi, '')
                .trim();
              const lines = descWithNewlines.split('\n').map((l: string) => l.replace(/<[^>]*>?/gm, '').trim()).filter(Boolean);

              // 2. If no item.title, check if the first line in the description looks like a headline (news title)
              if (!hasRealTitle && lines.length > 0) {
                const firstLine = lines[0];
                // A headline is usually short, doesn't end with a dot, and is followed by other text
                if (firstLine.length > 5 && firstLine.length <= 110 && !firstLine.endsWith('.')) {
                  title = firstLine;
                  hasRealTitle = true;
                }
              }

              // 3. If still no real title, extract a one-sentence summary of the news
              if (!hasRealTitle) {
                if (plainFullDesc.length > 0) {
                  const abbreviations = ['Sn', 'Prof', 'Dr', 'Av', 'Müh', 'Yard', 'Doc', 'Doç', 'Sayın'];
                  let tempDesc = plainFullDesc;
                  abbreviations.forEach(abbr => {
                    tempDesc = tempDesc.replace(new RegExp(`\\b${abbr}\\.\\s`, 'gi'), `${abbr}_DOT_ `);
                  });

                  const firstSentenceMatch = tempDesc.match(/^[\s\S]*?[.!?]+(?=\s|$)/);
                  if (firstSentenceMatch && firstSentenceMatch[0]) {
                    title = firstSentenceMatch[0].trim().replace(/_DOT_/g, '.');
                  } else {
                    title = plainFullDesc.split(/\n/)[0].trim();
                    if (title.length > 120) {
                      title = title.substring(0, 117) + '...';
                    }
                  }
                } else {
                  title = '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">Feed generated with FetchRSS</span>TDMYMB Güncel Gelişmeler';
                }
              }

              return {
                title,
                image: imageUrl || 'https://images.unsplash.com/photo-1700164805522-83b6f272a8cb?auto=format&fit=crop&q=80&w=1200', // default fallback image
                cleanDesc,
                fullDesc,
                link: item.link || '#'
              };
            });

          if (formattedItems.length > 0) {
            setAllItems(formattedItems);
            setItems(formattedItems.slice(0, 5));
          }
        }
      } catch (err) {
        console.warn("Carousel fetch error:", err);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchNews();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (items.length <= 1 || isModalOpen) return;
    const timer = setInterval(() => {
      setCurrentIndex((p) => (p + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [items, isModalOpen]);

  if (isLoading) {
    return (
      <div className="relative w-full mx-auto rounded-2xl sm:rounded-3xl overflow-hidden bg-gray-100 animate-pulse flex items-center justify-center aspect-[4/3] sm:aspect-video lg:aspect-[21/9]">
        <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex];

  const goNext = () => setCurrentIndex((p) => (p + 1) % items.length);
  const goPrev = () => setCurrentIndex((p) => (p - 1 + items.length) % items.length);

  return (
    <div className="relative w-full">
      <div 
        className="relative w-full mx-auto rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl bg-emerald-950 aspect-[4/3] sm:aspect-video lg:aspect-[21/9] group cursor-pointer"
        onClick={() => setIsModalOpen(true)}
      >
        {/* Main Image */}
        <img
          src={currentItem?.image || fallbackItems[0].image}
          alt={currentItem?.title || 'Haber'}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 z-10"
        />

        {/* Elegant News Info Overlay */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-emerald-950/95 via-emerald-900/60 to-transparent p-4 sm:p-6 md:p-8 pt-16 sm:pt-24 text-white z-20 flex flex-col justify-end">
          <div className="max-w-4xl">
            <span className="inline-block bg-emerald-600 text-white text-[9px] sm:text-[11px] md:text-xs font-bold tracking-wider uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full mb-1.5 sm:mb-2 shadow-sm">
              ÖNE ÇIKAN HABER
            </span>
            <h2 
              className="text-sm sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold line-clamp-2 sm:line-clamp-3 text-white drop-shadow-md leading-tight sm:leading-snug"
              dangerouslySetInnerHTML={{ __html: currentItem?.title || '' }}
            />
          </div>
        </div>

        {/* Navigation */}
        {items.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/80 md:bg-black/50 md:hover:bg-black/90 text-white flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all shadow-lg z-30"
              aria-label="Önceki"
            >
              <ArrowLeft size={16} className="sm:size-[20px]" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/80 md:bg-black/50 md:hover:bg-black/90 text-white flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all shadow-lg z-30"
              aria-label="Sonraki"
            >
              <ArrowRight size={16} className="sm:size-[20px]" />
            </button>
            <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 z-30">
              {items.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                  className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all ${
                    idx === currentIndex ? 'bg-white w-3 sm:w-4' : 'bg-white/50 hover:bg-white/85'
                  }`}
                  aria-label={`Slayt ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* "Tüm Haberleri Gör" Button */}
      {allItems.length > 0 && (
        <div className="mt-4 sm:mt-6 flex justify-center">
          <button
            onClick={() => setIsAllNewsModalOpen(true)}
            className="px-5 py-2 sm:px-6 sm:py-2.5 bg-emerald-50 text-emerald-700 font-bold text-xs sm:text-sm rounded-full hover:bg-emerald-100 transition-colors shadow-sm inline-flex items-center gap-1.5 sm:gap-2"
          >
            Tüm Haberleri Gör <ArrowRight size={14} className="sm:size-[16px]" />
          </button>
        </div>
      )}

      {/* Modal - portal based to avoid stacking context issues */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[2147483647] flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
          <div 
            className="bg-white rounded-xl sm:rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 sm:p-4 md:p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 
                className={`font-bold text-emerald-900 pr-6 sm:pr-8 text-sm sm:text-base md:text-xl leading-tight`}
                dangerouslySetInnerHTML={{ __html: currentItem?.title || 'TDMYMB' }}
              />
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-emerald-700 bg-gray-200 hover:bg-gray-300 rounded-full w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center transition-colors flex-shrink-0"
              >
                <X size={16} className="sm:size-[18px]" />
              </button>
            </div>
            
            <div className="overflow-y-auto w-full flex-1">
              <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={currentItem?.image}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-50 scale-125"
                />
                <img 
                  src={currentItem?.image} 
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="relative max-w-full max-h-[45vh] sm:max-h-[50vh] object-contain z-10" 
                  alt=""
                />
              </div>
              
              <div className="p-4 sm:p-6">
                <div 
                  className="text-gray-800 whitespace-pre-wrap leading-relaxed text-xs sm:text-sm md:text-base"
                  dangerouslySetInnerHTML={{ __html: currentItem?.fullDesc || '' }}
                />
                <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-center sm:justify-end gap-2.5 sm:gap-4">
                  <a 
                    href={currentItem?.link || '#'} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="px-6 py-2.5 sm:px-8 sm:py-3 bg-emerald-600 text-white font-medium text-xs sm:text-sm md:text-base rounded-xl hover:bg-emerald-700 transition-colors shadow-lg hover:shadow-xl inline-flex items-center justify-center gap-2"
                  >
                    Haberi Aç
                  </a>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-2.5 sm:px-8 sm:py-3 bg-gray-200 text-gray-800 font-medium text-xs sm:text-sm md:text-base rounded-xl hover:bg-gray-300 transition-colors shadow-sm hover:shadow-md inline-flex items-center justify-center gap-2"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Tüm Haberler Modal */}
      {isAllNewsModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[2147483647] flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-sm" onClick={() => setIsAllNewsModalOpen(false)}>
          <div 
            className="bg-white rounded-xl sm:rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 sm:p-4 md:p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-emerald-900 pr-6 sm:pr-8 text-base sm:text-xl leading-tight">
                Tüm Haberler
              </h3>
              <button 
                onClick={() => setIsAllNewsModalOpen(false)}
                className="text-gray-500 hover:text-emerald-700 bg-gray-200 hover:bg-gray-300 rounded-full w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center transition-colors flex-shrink-0"
              >
                <X size={16} className="sm:size-[18px]" />
              </button>
            </div>
            
            <div className="overflow-y-auto w-full flex-1 p-4 sm:p-6 space-y-4 sm:space-y-6">
              {allItems.map((item, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-4 sm:gap-6 bg-white border border-gray-100 rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-full md:w-1/3 aspect-video bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                    <img 
                      src={item.image} 
                      alt="Haber Görseli" 
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-col flex-1">
                    <h4 
                      className="font-bold text-sm sm:text-base md:text-lg text-gray-900 mb-1.5 sm:mb-2 leading-snug"
                      dangerouslySetInnerHTML={{ __html: item.title }}
                    />
                    <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3">{item.cleanDesc}</p>
                    <div className="mt-auto">
                      <a 
                        href={item.link} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="inline-flex items-center text-emerald-600 font-medium text-xs sm:text-sm hover:text-emerald-700 hover:underline"
                      >
                        Haberi Oku <ArrowRight size={14} className="ml-1 sm:size-[16px]" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
