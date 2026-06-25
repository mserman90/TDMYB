import React, { useEffect, useState } from 'react';
import { ExternalLink, Rss, X } from 'lucide-react';

interface FeedItem {
  title: string;
  link: string;
  description?: string;
  content?: string;
  pubDate?: string;
}

export function NewsTicker() {
  const [news, setNews] = useState<FeedItem[]>([]);
  const [allNews, setAllNews] = useState<FeedItem[]>([]);
  const [error, setError] = useState(false);
  const [selectedNews, setSelectedNews] = useState<FeedItem | null>(null);
  const [showAllNews, setShowAllNews] = useState(false);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const noCache = new Date().getTime();
        const response = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=https://fetchrss.com/feed/1wac2F5ii9PX1wac4g1Gz8FG.rss&_nocache=${noCache}`);
        const data = await response.json();
        if (data.status === 'ok') {
          const formattedItems = data.items.map((item: any) => {
            let tickerTitle = item.title;
            // Test if we can extract clear text from description
            if (item.description) {
              const lines = item.description.split(/<br\s*\/?>|\n/i)
                .map((l: string) => l.replace(/<!\[CDATA\[/gi, '').replace(/\]\]>/gi, '').replace(/<[^>]*>?/gm, '').trim())
                .filter((l: string) => l.length > 0 && !/Feed generated with FetchRSS/i.test(l));
              
              if (lines.length > 0) {
                tickerTitle = lines[0];
                if (tickerTitle.length < 20 && lines.length > 1) {
                  tickerTitle += ' ' + lines[1];
                }
              }
            }
            if (tickerTitle.startsWith('A post from')) {
              tickerTitle = '📸 Yeni Görsel Paylaşımı';
            }
            return {
              ...item,
              title: tickerTitle,
              content: item.content || item.description
            };
          }).filter((item: any) => item.title && item.title.length > 0);
          setAllNews(formattedItems);
          setNews(formattedItems.slice(0, 3));
        } else {
          setError(true);
        }
      } catch (err) {
        console.warn("Failed to fetch RSS", err);
        setError(true);
      }
    };
    
    fetchNews();
  }, []);

  if (error || news.length === 0) {
    return null;
  }

  // Duplicate items for seamless continuous scrolling
  const duplicatedNews = [...news, ...news];

  return (
    <>
      <div className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-emerald-800 text-white z-50 h-10 flex items-center shadow-2xl">
        <div className="bg-emerald-800 h-full px-4 flex items-center gap-2 font-bold text-xs uppercase tracking-wider relative z-10 shrink-0 shadow-[4px_0_10px_rgba(0,0,0,0.5)]">
          <Rss size={14} className="text-emerald-300" />
          <span className="hidden sm:inline">Haberler</span>
        </div>
        
        <div className="flex-1 overflow-hidden relative h-full flex items-center">
          <div className="flex w-max animate-marquee hover:[animation-play-state:paused] items-center">
            {duplicatedNews.map((item, index) => (
              <button
                key={index}
                onClick={() => setSelectedNews(item)}
                className="flex items-center gap-2 hover:text-emerald-400 transition-colors mr-12 text-sm whitespace-nowrap cursor-pointer focus:outline-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                <span className="font-medium">{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedNews && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white text-slate-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col animate-fade-in-up relative overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                <Rss size={18} />
                Haber Detayı
              </h3>
              <button 
                onClick={() => setSelectedNews(null)}
                className="p-1 rounded-full hover:bg-gray-200 transition-colors text-gray-500"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <h4 className="text-xl font-bold mb-4 text-slate-800">{selectedNews.title}</h4>
              {selectedNews.pubDate && (
                <p className="text-xs text-gray-500 mb-4">{new Date(selectedNews.pubDate).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
              )}
              {selectedNews.content && (
                <div 
                  className="max-w-none text-sm text-slate-700 leading-relaxed [&>p]:mb-4 [&>br]:mb-2 [&>img]:rounded-lg [&>img]:max-w-full [&>img]:h-auto [&>img]:mb-4 [&>a]:text-emerald-600 hover:[&>a]:text-emerald-700 [&>a]:underline"
                  dangerouslySetInnerHTML={{ 
                    __html: selectedNews.content
                      .replace(/<!\[CDATA\[/gi, '')
                      .replace(/\]\]>/gi, '')
                      .replace(/<span.*?\(Feed generated with FetchRSS\)<\/span>/gi, (match) => {
                        return `<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">${match.replace(/<[^>]*>?/gm, '')}</span>`;
                      })
                      .replace(/<span.*?Feed generated with FetchRSS<\/span>/gi, (match) => {
                        return `<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">${match.replace(/<[^>]*>?/gm, '')}</span>`;
                      })
                      .replace(/\(Feed generated with FetchRSS\)/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">(Feed generated with FetchRSS)</span>')
                      .replace(/Feed generated with FetchRSS/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">Feed generated with FetchRSS</span>')
                  }} 
                />
              )}
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 flex-wrap">
              <button
                onClick={() => {
                  setSelectedNews(null);
                  setShowAllNews(true);
                }}
                className="flex items-center gap-2 text-sm font-bold text-slate-700 bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-lg transition-colors"
              >
                Tüm Haberleri Görüntüle
              </button>
              <a 
                href={selectedNews.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-4 py-2 rounded-lg transition-colors"
              >
                Orijinal Kaynağa Git
                <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </div>
      )}
      {showAllNews && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white text-slate-900 rounded-xl shadow-2xl max-w-3xl w-full max-h-[80vh] flex flex-col animate-fade-in-up relative overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                <Rss size={18} />
                Tüm Haberler
              </h3>
              <button 
                onClick={() => setShowAllNews(false)}
                className="p-1 rounded-full hover:bg-gray-200 transition-colors text-gray-500"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              {allNews.map((item, idx) => (
                <div key={idx} className="border-b border-gray-100 last:border-0 pb-6 last:pb-0">
                  <h4 className="text-lg font-bold mb-2 text-slate-800">{item.title}</h4>
                  {item.pubDate && (
                    <p className="text-xs text-emerald-600 font-bold mb-3 uppercase tracking-wider">{new Date(item.pubDate).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  )}
                  {item.content && (
                    <div 
                      className="max-w-none text-sm text-slate-600 line-clamp-3 mb-3 [&>img]:hidden"
                      dangerouslySetInnerHTML={{ 
                        __html: item.content
                          .replace(/<!\[CDATA\[/gi, '')
                          .replace(/\]\]>/gi, '')
                          .replace(/<span.*?\(Feed generated with FetchRSS\)<\/span>/gi, (match) => {
                            return `<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">${match.replace(/<[^>]*>?/gm, '')}</span>`;
                          })
                          .replace(/<span.*?Feed generated with FetchRSS<\/span>/gi, (match) => {
                            return `<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">${match.replace(/<[^>]*>?/gm, '')}</span>`;
                          })
                          .replace(/\(Feed generated with FetchRSS\)/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">(Feed generated with FetchRSS)</span>')
                          .replace(/Feed generated with FetchRSS/gi, '<span class="text-transparent select-none opacity-0 pointer-events-none h-0 w-0 inline-block overflow-hidden" style="color: transparent !important; opacity: 0 !important; font-size: 0px !important;">Feed generated with FetchRSS</span>')
                      }} 
                    />
                  )}
                  <button
                    onClick={() => {
                      setShowAllNews(false);
                      setSelectedNews(item);
                    }}
                    className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                  >
                    Devamını Oku
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
