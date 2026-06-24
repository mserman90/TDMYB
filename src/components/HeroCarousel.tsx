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
  const [items, setItems] = useState<any[]>(fallbackItems);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    
    const fetchNews = async () => {
      try {
        const response = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https://fetchrss.com/feed/1wac2F5ii9PX1wac4g1Gz8FG.rss');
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
              const fullDesc = rawDesc
                .replace(/<[^>]*>?/gm, '')
                .replace(/\(Feed generated with FetchRSS\)/i, '')
                .trim();
              
              const cleanDesc = fullDesc.substring(0, 150) + (fullDesc.length > 150 ? '...' : '');

              let title = item.title || '';
              if (title === '.' || title.trim() === '' || title.includes('A post from')) {
                 if (fullDesc.length > 0) {
                    const abbreviations = ['Sn', 'Prof', 'Dr', 'Av', 'Müh', 'Yard', 'Doc', 'Doç'];
                    let tempDesc = fullDesc;
                    abbreviations.forEach(abbr => {
                      tempDesc = tempDesc.replace(new RegExp(`\\b${abbr}\\.\\s`, 'gi'), `${abbr}_DOT_ `);
                    });

                    const firstSentenceMatch = tempDesc.match(/^[\s\S]*?[.!?]+(?=\s|$)/);
                    if (firstSentenceMatch && firstSentenceMatch[0]) {
                       title = firstSentenceMatch[0].trim().replace(/_DOT_/g, '.');
                    } else {
                       title = fullDesc.split(/\n/)[0].trim();
                    }
                 } else {
                    title = 'TDMYMB Güncel Gelişmeler';
                 }
              }

              return {
                title,
                image: imageUrl || fallbackItems[0].image,
                cleanDesc,
                fullDesc,
                link: item.link || '#'
              };
            });

          if (formattedItems.length > 0) {
            setItems(formattedItems.slice(0, 5));
          }
        }
      } catch (err) {
        console.warn("Carousel fetch error:", err);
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

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex];

  const goNext = () => setCurrentIndex((p) => (p + 1) % items.length);
  const goPrev = () => setCurrentIndex((p) => (p - 1 + items.length) % items.length);

  return (
    <div className="relative w-full">
      <div 
        className="relative w-full mx-auto rounded-3xl overflow-hidden shadow-2xl bg-transparent aspect-square sm:aspect-video lg:aspect-[21/9] group cursor-pointer"
        onClick={() => setIsModalOpen(true)}
      >
        {/* Background Blur Image */}
        <div className="absolute inset-0 overflow-hidden bg-black">
          <img
            src={currentItem?.image || fallbackItems[0].image}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            alt=""
            className="w-full h-full object-cover blur-2xl opacity-50 scale-150"
          />
        </div>
        
        {/* Main Image */}
        <img
          src={currentItem?.image || fallbackItems[0].image}
          alt={currentItem?.title || 'Haber'}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-contain transition-transform duration-700 group-hover:scale-105 z-10"
        />

        {/* Navigation */}
        {items.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-black/90 transition-all shadow-lg z-30"
            >
              <ArrowLeft size={20} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-black/90 transition-all shadow-lg z-30"
            >
              <ArrowRight size={20} />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30">
              {items.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === currentIndex ? 'bg-white w-4' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal - portal based to avoid stacking context issues */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[2147483647] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
          <div 
            className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className={`font-bold text-emerald-900 pr-8 ${
                (currentItem?.title?.length || 0) > 100 ? 'text-base' : 'text-xl'
              }`}>
                {currentItem?.title || 'TDMYMB'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-emerald-700 bg-gray-200 hover:bg-gray-300 rounded-full w-8 h-8 flex items-center justify-center transition-colors flex-shrink-0"
              >
                <X size={18} />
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
                  className="relative max-w-full max-h-[50vh] object-contain z-10" 
                  alt={currentItem?.title}
                />
              </div>
              
              <div className="p-6">
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed text-base md:text-lg">
                  {currentItem?.fullDesc}
                </p>
                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center md:justify-end gap-4">
                  <a 
                    href={currentItem?.link || '#'} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="px-8 py-3 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors shadow-lg hover:shadow-xl inline-flex items-center gap-2"
                  >
                    Haberi Aç
                  </a>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-8 py-3 bg-gray-200 text-gray-800 font-medium rounded-xl hover:bg-gray-300 transition-colors shadow-sm hover:shadow-md inline-flex items-center gap-2"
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
    </div>
  );
};
