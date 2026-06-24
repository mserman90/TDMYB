/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Menu as MenuIcon,
  X,
  Globe,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Users,
  Facebook,
  Twitter,
  Instagram,
  BarChart3,
  FileText,
  Activity,
  Scale,
  ExternalLink,
  Home,
  Building2,
  GraduationCap,
  Handshake,
  Briefcase,
  HelpCircle,
  ChevronUp,
  Download,
  Smile
} from 'lucide-react';
import {
  content,
  HERO_BG_SRC,
  CSV_DATA,
  boardMembers,
  supervisoryMembers,
} from './data';
import {
  OfficialLogo,
  PresidentMessage,
  FAQ,
  HeritageBanner,
  SocialMediaSection,
  Corporate,
} from './components/Sections';
import { Members } from './components/Members';
import { NewsTicker } from './components/NewsTicker';
import { HeroCarousel } from './components/HeroCarousel';

const Navbar = ({ t, lang, setLang, isScrolled }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuItems = [
    'home',
    'corporate',
    'activities',
    'education',
    'collaborations',
    'legislation',
    'stats',
    'members',
    'board',
    'contact',
    'faq',
  ];

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/70 backdrop-blur-lg shadow-sm border-b border-gray-100 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <OfficialLogo className="w-12 h-12 rounded-full bg-white shadow-sm" />
          <div>
            <h1 className="font-bold text-xl leading-none">TDMYMB</h1>
            <span className="text-[10px] font-bold text-emerald-700 uppercase">
              Merkez Birliği
            </span>
          </div>
        </div>
        <div className="hidden xl:flex items-center gap-5">
          {menuItems.map((item) => {
            const Icon = () => {
              switch (item) {
                case 'home': return <Home size={20} className="mb-1 text-emerald-600" />;
                case 'corporate': return <Building2 size={20} className="mb-1 text-emerald-600" />;
                case 'activities': return <Activity size={20} className="mb-1 text-emerald-600" />;
                case 'education': return <GraduationCap size={20} className="mb-1 text-emerald-600" />;
                case 'collaborations': return <Handshake size={20} className="mb-1 text-emerald-600" />;
                case 'legislation': return <Scale size={20} className="mb-1 text-emerald-600" />;
                case 'stats': return <BarChart3 size={20} className="mb-1 text-emerald-600" />;
                case 'members': return <Users size={20} className="mb-1 text-emerald-600" />;
                case 'board': return <Briefcase size={20} className="mb-1 text-emerald-600" />;
                case 'contact': return <Phone size={20} className="mb-1 text-emerald-600" />;
                case 'faq': return <HelpCircle size={20} className="mb-1 text-emerald-600" />;
                default: return <FileText size={20} className="mb-1 text-emerald-600" />;
              }
            };
            
            return item === 'education' ? (
              <a
                key={item}
                href="https://tdmymb-egitim.blogspot.com/"
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
                title={t.nav[item]}
              >
                <Icon />
                <span className="flex items-center gap-1">{t.nav[item]} <ExternalLink size={10} /></span>
              </a>
            ) : (
              <a
                key={item}
                href={`#${item}`}
                className="flex flex-col items-center justify-center text-xs font-semibold text-gray-700 hover:text-emerald-700 transition-colors"
                title={t.nav[item]}
              >
                <Icon />
                <span>{t.nav[item]}</span>
              </a>
            );
          })}
        </div>
        <div className="hidden xl:flex items-center gap-4">
          <a
            href="https://tdmymbcocuk.blogspot.com/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-400 via-pink-500 to-purple-500 text-white rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all animate-bounce-slow border-2 border-white"
            title="Çocuklar İçin"
          >
            <Smile size={18} className="animate-pulse" />
            Çocuklar İçin
          </a>
          <button
            onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
            className="text-sm font-bold flex items-center gap-1 bg-gray-100 px-3 py-1.5 rounded-full hover:bg-gray-200 transition-colors"
          >
            <Globe size={16} /> {lang.toUpperCase()}
          </button>
        </div>
        <button className="xl:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <MenuIcon />}
        </button>
      </div>
      {isOpen && (
        <div className="absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 p-6 flex flex-col gap-4 xl:hidden max-h-[80vh] overflow-y-auto z-50">
          {menuItems.map((item) => {
            const Icon = () => {
              switch (item) {
                case 'home': return <Home size={18} className="text-emerald-600" />;
                case 'corporate': return <Building2 size={18} className="text-emerald-600" />;
                case 'activities': return <Activity size={18} className="text-emerald-600" />;
                case 'education': return <GraduationCap size={18} className="text-emerald-600" />;
                case 'collaborations': return <Handshake size={18} className="text-emerald-600" />;
                case 'legislation': return <Scale size={18} className="text-emerald-600" />;
                case 'stats': return <BarChart3 size={18} className="text-emerald-600" />;
                case 'members': return <Users size={18} className="text-emerald-600" />;
                case 'board': return <Briefcase size={18} className="text-emerald-600" />;
                case 'contact': return <Phone size={18} className="text-emerald-600" />;
                case 'faq': return <HelpCircle size={18} className="text-emerald-600" />;
                default: return <FileText size={18} className="text-emerald-600" />;
              }
            };

            return (
              <a
                key={item}
                href={
                  item === 'education'
                    ? 'https://tdmymb-egitim.blogspot.com/'
                    : `#${item}`
                }
                onClick={() => setIsOpen(false)}
                className="text-gray-800 font-medium py-3 border-b border-gray-50 flex items-center gap-3"
              >
                <Icon />
                <span>{t.nav[item]}</span>
                {item === 'education' && <ExternalLink size={14} className="ml-auto text-emerald-700" />}
              </a>
            );
          })}
          <a
            href="https://tdmymbcocuk.blogspot.com/"
            target="_blank"
            rel="noreferrer"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 py-3 px-4 bg-gradient-to-r from-orange-400 via-pink-500 to-purple-500 text-white rounded-xl font-bold shadow-sm mt-2"
          >
            <Smile size={18} />
            <span>Çocuklar İçin</span>
            <ExternalLink size={14} className="ml-auto" />
          </a>
        </div>
      )}
    </nav>
  );
};

export default function App() {
  const [lang, setLang] = useState('tr');
  const [isScrolled, setIsScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const t = content[lang];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="font-sans text-gray-800 selection:bg-emerald-100 overflow-x-hidden min-h-screen">
      <Navbar lang={lang} setLang={setLang} t={t} isScrolled={isScrolled} />
      <main>
        <section
          id="home"
          className="relative pt-32 pb-16 lg:pt-48 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_BG_SRC})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/60 to-white/95"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-5xl mx-auto w-full mb-12">
              <HeroCarousel />
            </div>

            <div className="flex flex-col items-center text-center">
              <OfficialLogo className="w-24 h-24 mx-auto mb-6 shadow-2xl rounded-full bg-white p-1 border-4 border-emerald-50 animate-fade-in-up" />
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold mb-6 text-gray-900 tracking-tight leading-tight">
                Türkiye Damızlık Manda Yetiştiricileri <br className="hidden md:block" />
                <span className="text-emerald-700 block md:inline mt-2 md:mt-0">
                  Merkez Birliği
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { i: Users, v: '5,856', l: t.stats.breeders },
                { i: OfficialLogo, v: '160K+', l: t.stats.buffalo },
                { i: MapPin, v: '25', l: t.stats.provinces },
                { i: BarChart3, v: '%25', l: t.stats.efficiency },
              ].map((s, i) => (
                <div
                  key={i}
                  className="bg-white/60 backdrop-blur-md p-6 border-t-4 border-emerald-600 rounded-2xl shadow-xl border border-white/40 flex flex-col items-center justify-center"
                >
                  <s.i className="w-8 h-8 text-emerald-700 mb-2" />
                  <div className="text-3xl font-bold text-gray-900">{s.v}</div>
                  <div className="text-xs font-bold text-gray-500 uppercase mt-1 text-center">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <PresidentMessage t={t} />

        <HeritageBanner />

        <Corporate t={t} />

        <section id="activities" className="py-16 bg-slate-50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-8">{t.activities.title}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {t.activities.items.map((item: any, i: number) => {
                const isEducation =
                  item.title.includes('Eğitim') || item.title.includes('Training');
                const Wrapper: any = isEducation ? 'a' : 'div';
                const props = isEducation
                  ? {
                      href: 'https://tdmymb-egitim.blogspot.com/',
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      className:
                        'p-6 border border-gray-200 bg-white rounded-xl hover:shadow-lg transition-all block cursor-pointer group hover:border-emerald-300',
                    }
                  : {
                      className:
                        'p-6 border border-gray-200 bg-white rounded-xl hover:shadow-lg transition-all',
                    };
                return (
                  <Wrapper key={i} {...props}>
                    <h3 className="font-bold text-emerald-800 mb-2 flex items-center justify-center gap-2">
                      {item.title} {isEducation && <ExternalLink size={14} />}
                    </h3>
                    <p className="text-sm text-gray-600">{item.desc}</p>
                  </Wrapper>
                );
              })}
            </div>
          </div>
        </section>

        <section id="collaborations" className="py-16 bg-emerald-900 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-8">{t.collaborations.title}</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {t.collaborations.projects.map((p: any, i: number) => (
                <div key={i} className="bg-white/10 p-6 rounded-xl border border-white/10">
                  <h3 className="font-bold mb-2">{p.title}</h3>
                  <p className="text-sm opacity-80">{p.desc}</p>
                  <span className="text-xs text-emerald-300 uppercase font-bold mt-2 block">
                    {p.partner}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="legislation" className="py-16 bg-slate-50 border-t">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8">{t.legislation.title}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {t.legislation.docs.map((doc: any, i: number) => (
                <div
                  key={i}
                  onClick={() => window.open(doc.link, '_blank')}
                  className="bg-white p-6 rounded-xl border hover:border-emerald-500 cursor-pointer shadow-sm flex items-center gap-4 group transition-all"
                >
                  <div className="bg-emerald-50 p-3 rounded-lg text-emerald-700 flex-shrink-0">
                    <Scale />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-bold group-hover:text-emerald-700">
                        {doc.name}
                      </h3>
                      <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-bold uppercase border border-gray-200">
                        {doc.type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{doc.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <SocialMediaSection t={t} />

        <Members t={t} />

        <section id="board" className="py-16 bg-white border-t">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">{t.board.title}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
              {boardMembers.map((m, i) => (
                <div
                  key={`board-${i}`}
                  className="text-center p-6 border rounded-xl hover:shadow-lg transition-all"
                >
                  <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-gray-400">
                    {m.img}
                  </div>
                  <h3 className="font-bold">{m.name}</h3>
                  <p className="text-xs text-emerald-600 font-bold uppercase mt-2">
                    {(t.board.roles as any)[m.roleKey]}
                  </p>
                </div>
              ))}
            </div>

            <h3 className="text-2xl font-bold text-center mb-8">{t.board.audit_title}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {supervisoryMembers.map((m, i) => (
                <div
                  key={`audit-${i}`}
                  className="bg-white text-center p-6 border border-gray-100 rounded-xl hover:shadow-lg hover:border-emerald-200 transition-all"
                >
                  <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-gray-400">
                    {m.img}
                  </div>
                  <h3 className="font-bold">{m.name}</h3>
                  <p className="text-xs text-gray-500 font-bold uppercase mt-2">
                    {(t.board.roles as any)[m.roleKey]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <FAQ t={t} />
      </main>

      <footer id="contact" className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <OfficialLogo className="w-10 h-10 bg-white rounded-full p-0.5" />
                <div className="text-white font-bold leading-tight">
                  TDMYMB
                  <br />
                  <span className="text-xs text-emerald-500">Merkez Birliği</span>
                </div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Anadolu mandasının geleceği için çalışıyor, üreticimizle birlikte
                büyüyoruz.
              </p>
              <div className="flex gap-4">
                <a
                  href="https://www.facebook.com/profile.php?id=61586131240211"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-slate-700 p-2 rounded-full hover:bg-emerald-600 transition-colors text-white"
                >
                  <Facebook size={18} />
                </a>
                <a
                  href="#"
                  className="bg-slate-700 p-2 rounded-full hover:bg-emerald-600 transition-colors text-white"
                >
                  <Twitter size={18} />
                </a>
                <a
                  href="#"
                  className="bg-slate-700 p-2 rounded-full hover:bg-emerald-600 transition-colors text-white"
                >
                  <Instagram size={18} />
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4 border-b border-slate-700 pb-2">
                {t.footer.links_title}
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#home" className="hover:text-emerald-400 transition-colors">
                    Ana Sayfa
                  </a>
                </li>
                <li>
                  <a
                    href="#corporate"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Kurumsal
                  </a>
                </li>
                <li>
                  <a href="#members" className="hover:text-emerald-400 transition-colors">
                    Üye Birlikler
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-emerald-400 transition-colors">
                    İletişim
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4 border-b border-slate-700 pb-2">
                {t.footer.external_title}
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="https://www.tarimorman.gov.tr/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    Tarım ve Orman Bak. <ExternalLink size={12} />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.tarimorman.gov.tr/HAYGEM"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    HAYGEM <ExternalLink size={12} />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.tarimorman.gov.tr/TRGM"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    TRGM <ExternalLink size={12} />
                  </a>
                </li>
                <li>
                  <a
                    href="https://arastirma.tarimorman.gov.tr/tagem"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    TAGEM <ExternalLink size={12} />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4 border-b border-slate-700 pb-2">
                İletişim
              </h4>
              <div className="space-y-3 text-sm text-slate-400">
                <div className="flex gap-2 items-start">
                  <MapPin size={16} className="mt-1 text-emerald-500 shrink-0" />
                  <span>
                    Meşrutiyet Mah. Meşrutiyet Cad. No: 15/13 Çankaya/Ankara
                  </span>
                </div>
                <div className="flex gap-2 items-center">
                  <Phone size={16} className="text-emerald-500 shrink-0" />
                  <span>+90 312 419 60 56</span>
                </div>
                <div className="flex gap-2 items-start">
                  <Mail size={16} className="mt-1 text-emerald-500 shrink-0" />
                  <div className="flex flex-col">
                    <span>damizlikmandayetiştiriciligi@hs01.kep.tr</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 pb-10">
            {t.footer.copyright}
          </div>
        </div>
      </footer>
      <NewsTicker />

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-[72px] lg:bottom-8 right-6 p-3 bg-emerald-600 text-white rounded-full shadow-2xl hover:bg-emerald-700 transition-all duration-300 z-50 ${
          showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
        aria-label="Yukarı Kaydır"
      >
        <ChevronUp size={24} />
      </button>
    </div>
  );
}

