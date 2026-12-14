import React, { memo, useState, useEffect } from 'react';
import {
  HelpCircle,
  ChevronDown,
  Facebook,
  Activity,
  ShieldCheck,
  Newspaper,
  Youtube,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { CleanNewsItem, fetchSectorPressNews } from '../services/newsService';

export const OfficialLogo = memo(({ className = 'w-12 h-12' }: { className?: string }) => {
  const { brand } = useCms();
  const [imgError, setImgError] = useState(false);
  if (imgError)
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" aria-label="TDMYMB">
        <circle cx="100" cy="100" r="98" fill="#047857" />
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dy=".3em"
          fill="white"
          fontSize="40"
          fontWeight="bold"
        >
          T
        </text>
      </svg>
    );
  return (
    <img
      src={brand.logoUrl}
      alt="TDMYMB Resmi Logosu"
      referrerPolicy="no-referrer"
      className={`${className} object-contain`}
      onError={() => setImgError(true)}
    />
  );
});
OfficialLogo.displayName = 'OfficialLogo';

export const PresidentMessage = memo(({ t }: { t: any }) => {
  const { brand } = useCms();
  return (
  <section className="py-12 sm:py-16 bg-white border-b border-gray-100">
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8 md:gap-16 max-w-6xl mx-auto">
        <div className="w-full md:w-1/3 flex justify-center">
          <div className="relative group">
            <div className="absolute inset-0 bg-emerald-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
            <div className="w-40 h-40 sm:w-48 sm:h-48 md:w-64 md:h-64 bg-gray-50 rounded-full flex items-center justify-center border-4 border-white shadow-xl overflow-hidden relative z-10">
              <img
                src={brand.presidentPhotoUrl}
                alt={t.president_msg.name}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top transform group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="absolute bottom-4 right-4 bg-emerald-600 text-white p-2 rounded-full z-20 shadow-lg">
              <div className="w-3 h-3 bg-white rounded-full animate-ping absolute"></div>
              <div className="w-3 h-3 bg-white rounded-full relative"></div>
            </div>
          </div>
        </div>
        <div className="w-full md:w-2/3 text-center md:text-left">
          <span className="text-emerald-700 font-bold tracking-wider uppercase text-sm mb-2 block">
            {t.president_msg.role}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-6">
            {t.president_msg.title}
          </h2>
          <blockquote className="text-base sm:text-xl text-gray-600 leading-relaxed italic mb-6 sm:mb-8 relative px-2 sm:px-0">
            <span className="hidden sm:inline absolute -top-4 -left-2 text-6xl text-emerald-100 font-serif opacity-50">
              "
            </span>
            {t.president_msg.text}
            <span className="hidden sm:inline absolute -bottom-10 right-0 text-6xl text-emerald-100 font-serif opacity-50 transform rotate-180">
              "
            </span>
          </blockquote>
          <div>
            <div className="font-bold text-xl sm:text-2xl text-gray-900">{t.president_msg.name}</div>
            <div className="h-1 w-24 bg-emerald-500 rounded-full mt-2 mx-auto md:mx-0"></div>
          </div>
        </div>
      </div>
    </div>
  </section>
  );
});
PresidentMessage.displayName = 'PresidentMessage';

export const FAQ = memo(({ t }: { t: any }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section id="faq" className="py-12 sm:py-16 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-8 sm:mb-12">
          <span className="text-emerald-700 font-bold tracking-wider uppercase text-xs sm:text-sm mb-2 block">
            {t.faq.badge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">{t.faq.title}</h2>
          <p className="text-sm sm:text-base text-gray-600">{t.faq.subtitle}</p>
        </div>
        <div className="space-y-3 sm:space-y-4">
          {t.faq.items.map((item: any, i: number) => {
            const isOpen = openIndex === i;
            const panelId = `faq-panel-${i}`;
            return (
              <div
                key={i}
                className={`bg-white rounded-xl border transition-all duration-300 ${
                  isOpen
                    ? 'border-emerald-500 shadow-md ring-1 ring-emerald-100'
                    : 'border-gray-200 hover:border-emerald-300'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(i)}
                  className="w-full flex justify-between items-center gap-3 p-4 sm:p-5 text-left text-sm sm:text-base font-bold text-gray-800 hover:bg-gray-50/50 transition-colors rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
                >
                  <span className="flex items-start sm:items-center gap-2.5 sm:gap-3">
                    <HelpCircle className="text-emerald-600 shrink-0 mt-0.5 sm:mt-0" size={18} />
                    <span>{item.q}</span>
                  </span>
                  <ChevronDown
                    size={20}
                    className={`text-gray-400 transform transition-transform duration-300 shrink-0 ${
                      isOpen ? 'rotate-180 text-emerald-600' : ''
                    }`}
                  />
                </button>
                <div
                  id={panelId}
                  className="overflow-hidden transition-all duration-300 ease-in-out"
                  style={{
                    maxHeight: isOpen ? '800px' : '0',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="p-4 pt-0 sm:p-5 sm:pt-0 text-gray-600 leading-relaxed text-sm">
                    <div className="pl-0 sm:pl-8">{item.a}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
FAQ.displayName = 'FAQ';

export const HeritageBanner = memo(({ quote }: { quote: string }) => {
  const { brand } = useCms();
  return (
    <section className="py-10 sm:py-16 bg-white overflow-hidden">
      <div className="container mx-auto px-4 flex justify-center">
        <div className="min-h-[260px] sm:aspect-video md:aspect-[21/9] rounded-2xl sm:rounded-3xl overflow-hidden relative shadow-2xl group border-4 sm:border-8 border-white bg-emerald-800 flex items-center justify-center p-6 sm:p-8 md:p-12 w-full max-w-5xl">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
            style={{
              backgroundImage: `url("${brand.heritageBgUrl}")`,
            }}
          ></div>
          <div className="absolute inset-0 bg-emerald-900/45 backdrop-blur-[2px]"></div>

          <div className="relative z-10 text-center flex flex-col items-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-white rounded-full flex items-center justify-center mb-4 sm:mb-6 md:mb-8 backdrop-blur-sm shadow-xl">
              <OfficialLogo className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16" />
            </div>
            <p className="text-white font-medium text-lg sm:text-xl md:text-3xl italic leading-relaxed drop-shadow-lg max-w-3xl">
              {quote}
            </p>
            <div className="w-16 sm:w-20 h-1 bg-emerald-400 mx-auto mt-5 sm:mt-8 rounded-full shadow-lg"></div>
          </div>
        </div>
      </div>
    </section>
  );
});
HeritageBanner.displayName = 'HeritageBanner';

export const SocialMediaSection = memo(({ t, lang }: { t: any; lang: string }) => {
  const { brand } = useCms();
  const [news, setNews] = useState<CleanNewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const locale = lang === 'en' ? 'en-US' : 'tr-TR';
  const fbEmbedWidth =
    typeof window !== 'undefined' ? Math.min(450, Math.max(260, window.innerWidth - 48)) : 340;

  useEffect(() => {
    const loadFb = () => {
      const fbWindow = window as any;
      if (fbWindow.FB) {
        fbWindow.FB.XFBML.parse();
        return;
      }
      if (document.getElementById('facebook-jssdk')) return;
      const js = document.createElement('script');
      js.id = 'facebook-jssdk';
      js.async = true;
      js.defer = true;
      js.src = 'https://connect.facebook.net/tr_TR/sdk.js#xfbml=1&version=v18.0';
      document.head.appendChild(js);
    };

    // Defer Facebook third-party SDK slightly so it does not compete with LCP
    const fbTimer = window.setTimeout(loadFb, 1200);

    let mounted = true;
    fetchSectorPressNews()
      .then((items) => {
        if (mounted) setNews(items);
      })
      .finally(() => {
        if (mounted) setLoadingNews(false);
      });

    return () => {
      mounted = false;
      window.clearTimeout(fbTimer);
    };
  }, []);

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-gray-50 border-t border-b border-gray-100" id="social">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">{t.social.section_title}</h2>
          <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto">{t.social.section_subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="flex flex-col items-center w-full">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
              <Facebook className="text-[#1877F2]" /> {t.social.fb_title}
            </h3>

            <div className="w-full max-w-[450px] min-h-[380px] sm:min-h-[450px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mx-auto">
              <div
                className="fb-page"
                data-href={brand.facebookUrl}
                data-tabs="timeline,events,messages"
                data-width={fbEmbedWidth}
                data-height="450"
                data-small-header="false"
                data-adapt-container-width="true"
                data-hide-cover="false"
                data-show-facepile="true"
              >
                <blockquote cite={brand.facebookUrl} className="fb-xfbml-parse-ignore p-6 text-center">
                  <a
                    href={brand.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-bold hover:underline"
                  >
                    TDMYMB Facebook
                  </a>
                </blockquote>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center w-full">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
              <Youtube className="text-[#FF0000]" /> {t.social.yt_title}
            </h3>

            <a
              href={brand.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full max-w-[450px] min-h-[360px] sm:h-[450px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mx-auto flex flex-col hover:shadow-md transition-shadow group"
            >
              <div className="bg-slate-900 h-40 sm:h-48 w-full flex items-center justify-center border-b border-gray-100 relative overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-35"
                  style={{
                    backgroundImage: `url("${brand.heritageBgUrl}")`,
                  }}
                ></div>
                <Youtube
                  size={64}
                  className="text-[#FF0000] group-hover:scale-110 transition-transform relative z-10 drop-shadow-md"
                />
              </div>
              <div className="p-6 sm:p-8 text-center flex-1 flex flex-col justify-center items-center">
                <h4 className="font-bold text-gray-900 group-hover:text-emerald-700 mb-3 sm:mb-4 text-base sm:text-lg">
                  Türkiye Damızlık Manda Yetiştiricileri Merkez Birliği
                </h4>
                <p className="text-gray-500 text-sm mb-5 sm:mb-6 flex-1">{t.social.yt_desc}</p>
                <div className="bg-[#FF0000] text-white px-6 py-2.5 rounded-lg font-medium inline-flex items-center gap-2 shadow-sm group-hover:bg-red-700 transition-colors min-h-11">
                  <Youtube size={20} />
                  {t.social.yt_btn}
                </div>
              </div>
            </a>
          </div>

          <div className="flex flex-col items-center w-full">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
              <Newspaper className="text-emerald-600" /> {t.social.news_title}
            </h3>

            <div className="w-full max-w-[450px] max-h-[420px] sm:h-[450px] sm:max-h-[450px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-y-auto p-3.5 sm:p-4 mx-auto">
              {loadingNews ? (
                <div className="flex items-center justify-center h-full text-emerald-600">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                </div>
              ) : news.length > 0 ? (
                <div className="space-y-4">
                  {news.map((item) => (
                    <a
                      key={item.id}
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-4 border border-gray-100 rounded-lg hover:border-emerald-300 hover:shadow-md transition-all group bg-slate-50 hover:bg-white text-left"
                    >
                      <h4 className="font-bold text-gray-800 group-hover:text-emerald-700 transition-colors text-sm mb-3 xl:text-base">
                        {item.title}
                      </h4>
                      <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
                        <span>{item.source || 'Basın'}</span>
                        {item.pubDate && (
                          <span>{new Date(item.pubDate).toLocaleDateString(locale)}</span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 text-sm text-center px-4">
                  {t.social.news_empty}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
SocialMediaSection.displayName = 'SocialMediaSection';

export const Corporate = memo(({ t }: { t: any }) => (
  <section id="corporate" className="py-12 sm:py-16 lg:py-24 bg-white">
    <div className="container mx-auto px-4 md:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">{t.corporate.title}</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6 sm:gap-8 mb-10 sm:mb-16">
          <div className="bg-emerald-50/50 p-6 sm:p-8 rounded-2xl shadow-sm border border-emerald-100 flex flex-col items-center md:items-start text-center md:text-left hover:shadow-md transition-shadow">
            <div className="bg-emerald-100 p-3.5 sm:p-4 rounded-full mb-4 sm:mb-6">
              <Activity className="text-emerald-700" size={30} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">{t.corporate.mission_title}</h3>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{t.corporate.mission_text}</p>
          </div>

          <div className="bg-gray-50 p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center md:items-start text-center md:text-left hover:shadow-md transition-shadow">
            <div className="bg-gray-200 p-3.5 sm:p-4 rounded-full mb-4 sm:mb-6">
              <ShieldCheck className="text-gray-700" size={30} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">{t.corporate.vision_title}</h3>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{t.corporate.vision_text}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
          {t.corporate.features.map((f: any, i: number) => (
            <div
              key={i}
              className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-emerald-200 transition-all text-center sm:text-left group"
            >
              <div className="inline-flex sm:flex bg-emerald-50 p-3.5 sm:p-4 rounded-xl text-emerald-700 mb-4 sm:mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <ShieldCheck size={28} />
              </div>
              <h4 className="font-bold text-gray-900 text-base sm:text-lg mb-2 sm:mb-3">{f.title}</h4>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
));
Corporate.displayName = 'Corporate';
