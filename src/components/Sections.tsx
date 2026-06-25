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
import { LOGO_SRC, FB_PAGE_URL } from '../data';

export const OfficialLogo = memo(({ className = 'w-12 h-12' }: { className?: string }) => {
  const [imgError, setImgError] = useState(false);
  if (imgError)
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none">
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
      src={LOGO_SRC}
      alt="TDMYMB"
      className={`${className} object-contain`}
      onError={() => setImgError(true)}
    />
  );
});
OfficialLogo.displayName = 'OfficialLogo';

export const PresidentMessage = memo(({ t }: { t: any }) => (
  <section className="py-16 bg-white border-b border-gray-100">
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 max-w-6xl mx-auto">
        <div className="w-full md:w-1/3 flex justify-center">
          <div className="relative group">
            <div className="absolute inset-0 bg-emerald-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
            <div className="w-48 h-48 md:w-64 md:h-64 bg-gray-50 rounded-full flex items-center justify-center border-4 border-white shadow-xl overflow-hidden relative z-10">
              <img
                src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEizrzG1Ze2uWwh7H3GeviQsRohFxNQtRjnOmytAfZSSo4cof7hamTLhyam9OtWw_CPlLc2ghqepRSNRtGmt3EyHoohxL1EAZ3RWLX2Ymsj5Y0yt4UWcvP0rn7YxOe4tbCrhhJLy3e8l4mpb1mngOHd0GKI10M4FGk6rjTCaAL-3atNCfA/s1600/PhotoshopExtension_Image%20(1).jpeg"
                alt="Muzaffer KESER"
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
          <span className="text-emerald-600 font-bold tracking-wider uppercase text-sm mb-2 block">
            {t.president_msg.role}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            {t.president_msg.title}
          </h2>
          <blockquote className="text-xl text-gray-600 leading-relaxed italic mb-8 relative">
            <span className="absolute -top-4 -left-2 text-6xl text-emerald-100 font-serif opacity-50">
              "
            </span>
            {t.president_msg.text}
            <span className="absolute -bottom-10 right-0 text-6xl text-emerald-100 font-serif opacity-50 transform rotate-180">
              "
            </span>
          </blockquote>
          <div>
            <div className="font-bold text-2xl text-gray-900">{t.president_msg.name}</div>
            <div className="h-1 w-24 bg-emerald-500 rounded-full mt-2 mx-auto md:mx-0"></div>
          </div>
        </div>
      </div>
    </div>
  </section>
));
PresidentMessage.displayName = 'PresidentMessage';

export const FAQ = memo(({ t }: { t: any }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section id="faq" className="py-16 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <span className="text-emerald-700 font-bold tracking-wider uppercase text-sm mb-2 block">
            Merak Edilenler
          </span>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.faq.title}</h2>
          <p className="text-gray-600">{t.faq.subtitle}</p>
        </div>
        <div className="space-y-4">
          {t.faq.items.map((item: any, i: number) => (
            <div
              key={i}
              className={`bg-white rounded-xl border transition-all duration-300 ${
                openIndex === i
                  ? 'border-emerald-500 shadow-md ring-1 ring-emerald-100'
                  : 'border-gray-200 hover:border-emerald-300'
              }`}
            >
              <button
                onClick={() => toggle(i)}
                className="w-full flex justify-between items-center p-5 text-left font-bold text-gray-800 hover:bg-gray-50/50 transition-colors rounded-xl focus:outline-none"
              >
                <span className="flex items-center gap-3">
                  <HelpCircle className="text-emerald-500 shrink-0" size={20} />
                  {item.q}
                </span>
                <ChevronDown
                  size={20}
                  className={`text-gray-400 transform transition-transform duration-300 ${
                    openIndex === i ? 'rotate-180 text-emerald-600' : ''
                  }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out`}
                style={{
                  maxHeight: openIndex === i ? '500px' : '0',
                  opacity: openIndex === i ? 1 : 0,
                }}
              >
                <div className="p-5 pt-0 text-gray-600 leading-relaxed text-sm border-t border-transparent">
                  <div className="pl-8">{item.a}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
FAQ.displayName = 'FAQ';

export const HeritageBanner = memo(() => {
  return (
    <section className="py-16 bg-white overflow-hidden">
      <div className="container mx-auto px-4 flex justify-center">
        <div className="aspect-square sm:aspect-video md:aspect-[21/9] rounded-3xl overflow-hidden relative shadow-2xl group border-8 border-white bg-emerald-800 flex items-center justify-center p-8 md:p-12 w-full max-w-5xl">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
            style={{
              backgroundImage:
                'url("https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4kVPCpu6S7shyphenhyphenHxxoz9xZmXBicKRhU39D5i2OkEFHLW2KctnNNarA0x2b9v0BoHUh1cMhc8_pN2owhwyDfKxjwl-UZ5ZETG2v1QOdnIaYX4bSIqOmS3aBRqYielyLMOLtGei3Jq10hUgmXuhcl1h-XpYcCvK7IyNoFqg5zVv1O-v6fw/s1600/videosuda.gif")',
            }}
          ></div>
          <div className="absolute inset-0 bg-emerald-900/40 backdrop-blur-[2px]"></div>

          <div className="relative z-10 text-center flex flex-col items-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-full flex items-center justify-center mb-6 md:mb-8 backdrop-blur-sm shadow-xl">
              <OfficialLogo className="w-12 h-12 md:w-16 md:h-16" />
            </div>
            <p className="text-white font-medium text-xl md:text-3xl italic leading-relaxed drop-shadow-lg max-w-3xl">
              "Anadolu Mandası, ulusal gen kaynağımız ve kültürel mirasımızdır."
            </p>
            <div className="w-20 h-1 bg-emerald-400 mx-auto mt-8 rounded-full shadow-lg"></div>
          </div>
        </div>
      </div>
    </section>
  );
});
HeritageBanner.displayName = 'HeritageBanner';

export const SocialMediaSection = memo(({ t }: { t: any }) => {
  const [news, setNews] = useState<any[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);

  useEffect(() => {
    // Load Facebook SDK
    const loadFb = () => {
      const fbWindow = window as any;
      if (fbWindow.FB) {
        fbWindow.FB.XFBML.parse();
        return;
      }
      const fjs = document.getElementsByTagName('script')[0];
      if (document.getElementById('facebook-jssdk')) return;
      const js = document.createElement('script');
      js.id = 'facebook-jssdk';
      js.src = 'https://connect.facebook.net/tr_TR/sdk.js#xfbml=1&version=v18.0';
      if (fjs && fjs.parentNode) {
        fjs.parentNode.insertBefore(js, fjs);
      } else {
        document.head.appendChild(js);
      }
    };
    loadFb();

    // Fetch Google News RSS via rss2json
    const fetchNews = async () => {
      try {
        const rssUrl1 = encodeURIComponent("https://news.google.com/rss/search?q=manda+yetiştiriciliği&hl=tr&gl=TR&ceid=TR:tr");
        const rssUrl2 = encodeURIComponent("https://news.google.com/rss/search?q=damızlık+manda+yetiştirici&hl=tr&gl=TR&ceid=TR:tr");
        
        const [res1, res2] = await Promise.all([
          fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl1}`),
          fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl2}`)
        ]);
        
        const data1 = await res1.json();
        const data2 = await res2.json();
        
        let allItems: any[] = [];
        if (data1.status === 'ok') allItems = [...allItems, ...data1.items];
        if (data2.status === 'ok') allItems = [...allItems, ...data2.items];
        
        allItems.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
        
        if (allItems.length > 0) {
          setNews(allItems.slice(0, 5));
        }
      } catch (err) {
        console.warn("News fetch error:", err);
      } finally {
        setLoadingNews(false);
      }
    };

    fetchNews();
  }, []);

  return (
    <section className="py-16 lg:py-24 bg-gray-50 border-t border-b border-gray-100" id="social">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.socialNewsTitle || "Sosyal Medya ve Haberler"}</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Sektörden güncel gelişmeler ve sosyal medya paylaşımlarımız.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="flex flex-col items-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Facebook className="text-[#1877F2]" /> {t.social?.title || "Facebook Sayfamız"}
            </h3>

            <div className="w-full max-w-[450px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mx-auto">
              <div
                className="fb-page"
                data-href={FB_PAGE_URL}
                data-tabs="timeline,events,messages"
                data-width="450"
                data-height="450"
                data-small-header="false"
                data-adapt-container-width="true"
                data-hide-cover="false"
                data-show-facepile="true"
              >
                <blockquote cite={FB_PAGE_URL} className="fb-xfbml-parse-ignore">
                  <a href={FB_PAGE_URL}>TDMYMB</a>
                </blockquote>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center w-full">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Youtube className="text-[#FF0000]" /> YouTube Kanalımız
            </h3>
            
            <a href="https://youtube.com/@turkiyedamizlikmanda?si=44SEisqPSCFGpsmb" target="_blank" rel="noopener noreferrer" className="w-full max-w-[450px] h-[450px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mx-auto flex flex-col hover:shadow-md transition-shadow group">
              <div className="bg-slate-50 h-48 w-full flex items-center justify-center border-b border-gray-100 relative overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: 'url("https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4kVPCpu6S7shyphenhyphenHxxoz9xZmXBicKRhU39D5i2OkEFHLW2KctnNNarA0x2b9v0BoHUh1cMhc8_pN2owhwyDfKxjwl-UZ5ZETG2v1QOdnIaYX4bSIqOmS3aBRqYielyLMOLtGei3Jq10hUgmXuhcl1h-XpYcCvK7IyNoFqg5zVv1O-v6fw/s1600/videosuda.gif")' }}></div>
                <Youtube size={64} className="text-[#FF0000] group-hover:scale-110 transition-transform relative z-10 drop-shadow-md" />
              </div>
              <div className="p-8 text-center flex-1 flex flex-col justify-center items-center">
                <h4 className="font-bold text-gray-900 group-hover:text-emerald-700 mb-4 text-lg">Türkiye Damızlık Manda Yetiştiricileri Merkez Birliği</h4>
                <p className="text-gray-500 text-sm mb-6 flex-1">Eğitim, bilgilendirme videoları ve etkinliklerimizi izlemek için kanalımıza abone olabilirsiniz.</p>
                <div className="bg-[#FF0000] text-white px-6 py-2.5 rounded-lg font-medium inline-flex items-center gap-2 shadow-sm group-hover:bg-red-700 transition-colors">
                  <Youtube size={20} />
                  Kanala Git
                </div>
              </div>
            </a>
          </div>

          <div className="flex flex-col items-center w-full">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Newspaper className="text-emerald-600" /> Google News (Manda)
            </h3>
            
            <div className="w-full max-w-[450px] h-[450px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-y-auto p-4 mx-auto">
              {loadingNews ? (
                <div className="flex items-center justify-center h-full text-emerald-600">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                </div>
              ) : news.length > 0 ? (
                <div className="space-y-4">
                  {news.map((item, index) => (
                    <a key={index} href={item.link} target="_blank" rel="noopener noreferrer" className="block p-4 border border-gray-100 rounded-lg hover:border-emerald-300 hover:shadow-md transition-all group bg-slate-50 hover:bg-white text-left">
                      <h4 className="font-bold text-gray-800 group-hover:text-emerald-700 transition-colors text-sm mb-3 xl:text-base">{item.title.split(' - ')[0]}</h4>
                      <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
                        <span>{item.source || (item.title.split(' - ')[1]) || "Google News"}</span>
                        <span>{new Date(item.pubDate).toLocaleDateString('tr-TR')}</span>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  Haberler yüklenemedi.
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
  <section id="corporate" className="py-16 lg:py-24 bg-white">
    <div className="container mx-auto px-4 md:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">{t.corporate.title}</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-emerald-50/50 p-8 rounded-2xl shadow-sm border border-emerald-100 flex flex-col items-center md:items-start text-center md:text-left hover:shadow-md transition-shadow">
            <div className="bg-emerald-100 p-4 rounded-full mb-6">
              <Activity className="text-emerald-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">{t.corporate.mission_title}</h3>
            <p className="text-gray-600 leading-relaxed text-base">{t.corporate.mission_text}</p>
          </div>

          <div className="bg-gray-50 p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center md:items-start text-center md:text-left hover:shadow-md transition-shadow">
            <div className="bg-gray-200 p-4 rounded-full mb-6">
              <ShieldCheck className="text-gray-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">{t.corporate.vision_title}</h3>
            <p className="text-gray-600 leading-relaxed text-base">{t.corporate.vision_text}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {t.corporate.features.map((f: any, i: number) => (
            <div
              key={i}
              className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-emerald-200 transition-all text-center sm:text-left group"
            >
              <div className="inline-flex sm:flex bg-emerald-50 p-4 rounded-xl text-emerald-600 mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <ShieldCheck size={28} />
              </div>
              <h4 className="font-bold text-gray-900 text-lg mb-3">{f.title}</h4>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
));
Corporate.displayName = 'Corporate';
