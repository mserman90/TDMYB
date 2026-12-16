/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Menu as MenuIcon,
  X,
  Globe,
  MapPin,
  Phone,
  Mail,
  Users,
  Facebook,
  Youtube,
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
  Smile,
  Calculator,
  Lock,
  EyeOff,
} from 'lucide-react';
import { Lang } from './data';
import { useCms } from './context/CmsContext';
import { saveCmsConnectionConfig } from './config/cmsConfig';
import {
  getStoredSession,
  isRecognizedAdminBrowser,
  setRecognizedAdminBrowser,
} from './services/cmsService';
import { AdminPortal } from './components/AdminPortal';
import {
  OfficialLogo,
  PresidentMessage,
  FAQ,
  HeritageBanner,
  Corporate,
} from './components/Sections';
import { Members } from './components/Members';
import { NewsTicker } from './components/NewsTicker';
import { HeroCarousel } from './components/HeroCarousel';
import { StatsAtlas } from './components/StatsAtlas';
import { SubsidyCalculator } from './components/SubsidyCalculator';
import { LegislationAssistant } from './components/LegislationAssistant';
import { ProvinceUnionPage } from './components/ProvinceUnionPage';
import {
  cityToSlug,
  downloadTextTemplate,
  extractUnionSlugFromHash,
} from './utils/unionSlug';

const MENU_ITEMS = [
  'home',
  'corporate',
  'activities',
  'stats',
  'calculator',
  'education',
  'collaborations',
  'legislation',
  'members',
  'board',
  'faq',
  'contact',
] as const;

function renderMenuIcon(item: string, size: number) {
  const cls = size >= 20 ? 'mb-1 text-emerald-600' : 'text-emerald-600 shrink-0';
  switch (item) {
    case 'home':
      return <Home size={size} className={cls} />;
    case 'corporate':
      return <Building2 size={size} className={cls} />;
    case 'activities':
      return <Activity size={size} className={cls} />;
    case 'stats':
      return <BarChart3 size={size} className={cls} />;
    case 'calculator':
      return <Calculator size={size} className={cls} />;
    case 'education':
      return <GraduationCap size={size} className={cls} />;
    case 'collaborations':
      return <Handshake size={size} className={cls} />;
    case 'legislation':
      return <Scale size={size} className={cls} />;
    case 'members':
      return <Users size={size} className={cls} />;
    case 'board':
      return <Briefcase size={size} className={cls} />;
    case 'contact':
      return <Phone size={size} className={cls} />;
    case 'faq':
      return <HelpCircle size={size} className={cls} />;
    default:
      return <FileText size={size} className={cls} />;
  }
}

const Navbar = ({
  t,
  lang,
  setLang,
  isScrolled,
  educationUrl,
  kidsUrl,
}: {
  t: any;
  lang: Lang;
  setLang: (l: Lang) => void;
  isScrolled: boolean;
  educationUrl: string;
  kidsUrl: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <nav
      aria-label="Ana Gezinti Menüsü"
      className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-lg shadow-sm border-b border-gray-100 py-2 sm:py-2.5'
          : 'bg-white/80 backdrop-blur-md py-3 sm:py-4'
      }`}
    >
      <div className="container mx-auto px-4 flex justify-between items-center gap-2">
        <a href="#home" className="flex items-center gap-3 shrink-0">
          <OfficialLogo className="w-11 h-11 rounded-full bg-white shadow-sm" />
          <div>
            <span className="font-bold text-xl leading-none block text-gray-900">TDMYMB</span>
            <span className="text-[10px] font-bold text-emerald-700 uppercase">
              {t.brand_sub}
            </span>
          </div>
        </a>

        <div className="hidden xl:flex items-center gap-4">
          {MENU_ITEMS.map((item) =>
            item === 'education' ? (
              <a
                key={item}
                href={educationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
                title={t.nav[item]}
              >
                {renderMenuIcon(item, 19)}
                <span className="flex items-center gap-0.5">
                  {t.nav[item]} <ExternalLink size={10} />
                </span>
              </a>
            ) : (
              <a
                key={item}
                href={`#${item}`}
                className="flex flex-col items-center justify-center text-[11px] font-semibold text-gray-700 hover:text-emerald-700 transition-colors"
                title={t.nav[item]}
              >
                {renderMenuIcon(item, 19)}
                <span>{t.nav[item]}</span>
              </a>
            )
          )}
        </div>

        <div className="hidden xl:flex items-center gap-3 shrink-0">
          <a
            href={kidsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white rounded-full font-bold text-xs shadow-md hover:shadow-lg hover:scale-105 transition-all border-2 border-white"
            title={t.for_kids}
          >
            <Smile size={16} />
            {t.for_kids}
          </a>
          <button
            type="button"
            onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
            aria-label={lang === 'tr' ? 'Switch language to English' : 'Dili Türkçe yap'}
            className="text-xs font-bold flex items-center gap-1.5 bg-gray-100 px-3 py-2 rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <Globe size={15} /> {lang.toUpperCase()}
          </button>
        </div>

        <div className="flex items-center gap-1.5 xl:hidden">
          <button
            type="button"
            onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
            aria-label={lang === 'tr' ? 'Switch language to English' : 'Dili Türkçe yap'}
            className="text-xs font-bold flex items-center gap-1 bg-gray-100 px-3 min-h-10 rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <Globe size={14} /> {lang.toUpperCase()}
          </button>
          <button
            type="button"
            className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer"
            aria-label={isOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 p-4 sm:p-6 flex flex-col gap-1 xl:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto z-50">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {MENU_ITEMS.map((item) => (
              <a
                key={item}
                href={item === 'education' ? educationUrl : `#${item}`}
                target={item === 'education' ? '_blank' : undefined}
                rel={item === 'education' ? 'noopener noreferrer' : undefined}
                onClick={() => setIsOpen(false)}
                className="text-gray-800 font-medium min-h-11 px-3 py-2.5 rounded-xl border border-transparent hover:border-emerald-100 hover:bg-emerald-50/70 flex items-center gap-3 hover:text-emerald-700 transition-colors"
              >
                {renderMenuIcon(item, 18)}
                <span>{t.nav[item]}</span>
                {item === 'education' && <ExternalLink size={14} className="ml-auto text-emerald-700" />}
              </a>
            ))}
          </div>
          <a
            href={kidsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 min-h-12 py-3 px-4 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white rounded-xl font-bold shadow-sm mt-2"
          >
            <Smile size={18} />
            <span>{t.for_kids}</span>
            <ExternalLink size={14} className="ml-auto" />
          </a>
        </div>
      )}
    </nav>
  );
};

export default function App() {
  const {
    brand,
    getTranslatedContent,
    boardMembers,
    supervisoryMembers,
    cmsMembers,
    formPublicUrl,
    refreshPublicCms,
  } = useCms();
  const [lang, setLang] = useState<Lang>('tr');
  const [isScrolled, setIsScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [selectedUnionCity, setSelectedUnionCity] = useState<string>('');
  const [selectedUnionSlug, setSelectedUnionSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractUnionSlugFromHash(window.location.hash) : null
  );
  const [showOwnerFooterControls, setShowOwnerFooterControls] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isRecognizedAdminBrowser() || Boolean(getStoredSession()) : false
  );
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.hash === '#admin' ||
      new URLSearchParams(window.location.search).get('admin') === '1'
    );
  });

  const t = getTranslatedContent(lang);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#admin') {
        setIsAdminOpen(true);
        setSelectedUnionSlug(null);
        return;
      }
      const slug = extractUnionSlugFromHash(window.location.hash);
      setSelectedUnionSlug(slug);
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const openAdminPortal = useCallback(() => {
    window.history.replaceState(null, '', '#admin');
    setIsAdminOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        openAdminPortal();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [openAdminPortal]);

  const closeAdminPortal = useCallback(() => {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setShowOwnerFooterControls(isRecognizedAdminBrowser() || Boolean(getStoredSession()));
    setIsAdminOpen(false);
  }, []);

  const hideOwnerControlsOnDevice = useCallback(() => {
    setRecognizedAdminBrowser(false);
    saveCmsConnectionConfig({ googleFormUrl: '' });
    refreshPublicCms();
    setShowOwnerFooterControls(false);
  }, [refreshPublicCms]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnionCityFromAtlas = useCallback((cityName: string) => {
    setSelectedUnionCity(cityName);
    document.getElementById('members')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const activeUnionMember = selectedUnionSlug
    ? (cmsMembers || []).find((m) => cityToSlug(m.city) === selectedUnionSlug) || null
    : null;

  useEffect(() => {
    document.title = activeUnionMember
      ? `${activeUnionMember.city} İli Damızlık Manda Yetiştiricileri Birliği | TDMYMB`
      : 'TDMYMB - Türkiye Damızlık Manda Yetiştiricileri Merkez Birliği';
  }, [activeUnionMember]);

  const openUnionSlug = useCallback((slug: string) => {
    window.location.hash = `#birlik/${slug}`;
    setSelectedUnionSlug(slug);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const closeUnionPage = useCallback(() => {
    window.history.pushState(null, '', window.location.pathname + window.location.search);
    setSelectedUnionSlug(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (isAdminOpen) {
    return <AdminPortal onClosePortal={closeAdminPortal} />;
  }

  if (activeUnionMember) {
    return (
      <ProvinceUnionPage
        member={activeUnionMember}
        allMembers={cmsMembers || []}
        lang={lang}
        setLang={setLang}
        onBackHome={closeUnionPage}
        onSelectUnionSlug={openUnionSlug}
        onOpenAdmin={openAdminPortal}
        showOwnerControls={showOwnerFooterControls}
      />
    );
  }

  return (
    <div className="font-sans text-gray-800 selection:bg-emerald-100 overflow-x-clip min-h-screen">
      <Navbar
        lang={lang}
        setLang={setLang}
        t={t}
        isScrolled={isScrolled}
        educationUrl={brand.educationUrl}
        kidsUrl={brand.kidsUrl}
      />
      <main>
        <section
          id="home"
          className="relative pt-22 pb-12 sm:pt-28 sm:pb-16 lg:pt-36 bg-cover bg-center"
          style={{ backgroundImage: `url(${brand.heroBgUrl})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/70 to-white/95"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-5xl mx-auto w-full mb-8 sm:mb-12">
              <HeroCarousel t={t} />
            </div>

            <div className="flex flex-col items-center text-center">
              <OfficialLogo className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 shadow-2xl rounded-full bg-white p-1 border-4 border-emerald-50 animate-fade-in-up" />
              <h1 className="text-[clamp(1.65rem,1.05rem+2.8vw,3.75rem)] font-extrabold mb-4 sm:mb-6 text-gray-900 tracking-tight leading-tight">
                {t.hero.title_top} <br className="hidden md:block" />
                <span className="text-emerald-700 block md:inline mt-1.5 md:mt-0">
                  {t.hero.title_accent}
                </span>
              </h1>
              <p className="text-base sm:text-xl text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3 w-full sm:w-auto max-w-sm sm:max-w-none mx-auto">
                <a
                  href="#members"
                  className="min-h-11 px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-lg transition-colors inline-flex items-center justify-center"
                >
                  {t.hero.cta_primary}
                </a>
                <a
                  href="#calculator"
                  className="min-h-11 px-6 py-3 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-sm rounded-xl shadow-sm transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Calculator size={16} />
                  {t.hero.cta_secondary}
                </a>
              </div>
            </div>

            <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                { i: Users, v: brand.statsBreeders, l: t.stats.breeders },
                { i: OfficialLogo, v: brand.statsBuffalo, l: t.stats.buffalo },
                { i: MapPin, v: brand.statsProvinces, l: t.stats.provinces },
                { i: BarChart3, v: brand.statsEfficiency, l: t.stats.efficiency },
              ].map((s, i) => (
                <div
                  key={i}
                  className="bg-white/75 backdrop-blur-md p-4 sm:p-6 border-t-4 border-emerald-600 rounded-2xl shadow-xl border border-white/50 flex flex-col items-center justify-center text-center"
                >
                  <s.i className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-700 mb-2" />
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">{s.v}</div>
                  <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-1 leading-snug">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <PresidentMessage t={t} />

        <HeritageBanner quote={t.heritage_quote} />

        <Corporate t={t} />

        <section id="activities" className="py-12 sm:py-16 bg-slate-50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">{t.activities.title}</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-8 sm:mb-10">{t.activities.subtitle}</p>
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {t.activities.items.map((item: any, i: number) => {
                const isEducation =
                  item.title.includes('Eğitim') || item.title.includes('Training');
                return isEducation ? (
                  <a
                    key={i}
                    href={brand.educationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-6 border border-gray-200 bg-white rounded-xl hover:shadow-lg transition-all block group hover:border-emerald-300"
                  >
                    <h3 className="font-bold text-emerald-800 mb-2 flex items-center justify-center gap-2">
                      {item.title} <ExternalLink size={14} />
                    </h3>
                    <p className="text-sm text-gray-600">{item.desc}</p>
                  </a>
                ) : (
                  <div
                    key={i}
                    className="p-6 border border-gray-200 bg-white rounded-xl hover:shadow-lg transition-all"
                  >
                    <h3 className="font-bold text-emerald-800 mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-600">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive National Buffalo Atlas & Statistics (#stats) */}
        <Members t={t} externalCityFilter={selectedUnionCity} />

        <StatsAtlas
          t={t}
          lang={lang}
          onSelectUnionCity={handleSelectUnionCityFromAtlas}
        />

        {/* Breeder Livestock Subsidy Calculator (#calculator) */}
        <SubsidyCalculator t={t} lang={lang} />

        <section id="collaborations" className="py-12 sm:py-16 bg-emerald-900 text-white">
          <div className="container mx-auto px-4 text-center max-w-6xl">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">{t.collaborations.title}</h2>
            <p className="text-emerald-200 mb-8 sm:mb-10 text-sm sm:text-base">
              {t.collaborations.subtitle}
            </p>
            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              {t.collaborations.projects.map((p: any, i: number) => (
                <div
                  key={i}
                  className="bg-white/10 p-5 sm:p-6 rounded-xl border border-white/15 text-left"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-2 mb-2">
                    <h3 className="font-bold text-base sm:text-lg">{p.title}</h3>
                    <span className="text-[11px] bg-emerald-800/80 border border-emerald-400/30 text-emerald-200 uppercase font-bold px-2.5 py-0.5 rounded-full shrink-0">
                      {p.partner}
                    </span>
                  </div>
                  <p className="text-sm text-emerald-50/85 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Legislation & Downloadable Petition Document Center */}
        <section id="legislation" className="py-12 sm:py-16 lg:py-20 bg-slate-50 border-t border-gray-200">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{t.legislation.title}</h2>
              <p className="text-gray-600 text-sm sm:text-base">{t.legislation.subtitle}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-8 sm:mb-12">
              {t.legislation.docs.map((doc: any, i: number) => (
                <a
                  key={i}
                  href={doc.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 hover:border-emerald-500 hover:shadow-md flex items-center gap-3.5 sm:gap-4 group transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <div className="bg-emerald-50 p-3 rounded-lg text-emerald-700 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Scale size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900 group-hover:text-emerald-700">
                        {doc.name}
                      </h3>
                      <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-bold uppercase border border-gray-200">
                        {doc.type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{doc.desc}</p>
                  </div>
                  <ExternalLink
                    size={16}
                    className="text-gray-400 group-hover:text-emerald-600 shrink-0"
                  />
                </a>
              ))}
            </div>

            {/* Downloadable Breeder Petition Templates */}
            <div className="bg-white rounded-2xl border border-emerald-100 p-5 sm:p-8 shadow-sm">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-5 flex items-center gap-2">
                <FileText size={20} className="text-emerald-600 shrink-0" />
                {t.legislation.templates_title}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {t.legislation.templates.map((tpl: any) => (
                  <div
                    key={tpl.id}
                    className="p-4 sm:p-5 rounded-xl border border-gray-100 bg-slate-50/70 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1.5">{tpl.name}</h4>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{tpl.desc}</p>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => downloadTextTemplate(tpl.filename, tpl.body)}
                        className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        <Download size={14} />
                        {t.legislation.download_template}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 sm:mt-12">
              <LegislationAssistant lang={lang} />
            </div>
            <div className="mt-10 sm:mt-12">
              <FAQ t={t} />
            </div>
          </div>
        </section>

        <section id="board" className="py-12 sm:py-16 bg-white border-t border-gray-100">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">{t.board.title}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-10 sm:mb-12">
              {boardMembers.map((m, i) => (
                <div
                  key={`board-${i}`}
                  className="text-center p-4 sm:p-6 border border-gray-100 rounded-xl hover:shadow-lg hover:border-emerald-200 transition-all min-w-0"
                >
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-emerald-50 rounded-full mx-auto mb-3 sm:mb-4 flex items-center justify-center text-sm sm:text-base font-bold text-emerald-700">
                    {m.img}
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-gray-900 break-words">{m.name}</h3>
                  <p className="text-[11px] sm:text-xs text-emerald-700 font-bold uppercase mt-1.5 sm:mt-2 leading-snug">
                    {t.board.roles[m.roleKey]}
                  </p>
                  {m.province && (
                    <span className="text-[11px] text-gray-400 mt-1 block">{m.province}</span>
                  )}
                </div>
              ))}
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-center mb-6 sm:mb-8">{t.board.audit_title}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
              {supervisoryMembers.map((m, i) => (
                <div
                  key={`audit-${i}`}
                  className="bg-white text-center p-5 sm:p-6 border border-gray-100 rounded-xl hover:shadow-lg hover:border-emerald-200 transition-all"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-100 rounded-full mx-auto mb-3 sm:mb-4 flex items-center justify-center font-bold text-gray-600">
                    {m.img}
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-gray-900">{m.name}</h3>
                  <p className="text-[11px] sm:text-xs text-gray-500 font-bold uppercase mt-1.5 sm:mt-2 leading-snug">
                    {t.board.roles[m.roleKey]}
                  </p>
                  {m.province && (
                    <span className="text-[11px] text-gray-400 mt-1 block">{m.province}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <footer
        id="contact"
        className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800"
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <OfficialLogo className="w-10 h-10 bg-white rounded-full p-0.5" />
                <div className="text-white font-bold leading-tight">
                  TDMYMB
                  <br />
                  <span className="text-xs text-emerald-400">{t.brand_sub}</span>
                </div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">{t.footer.slogan}</p>
              <div className="flex gap-3">
                <a
                  href={brand.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TDMYMB Resmi Facebook Sayfası"
                  className="w-11 h-11 flex items-center justify-center bg-slate-800 rounded-full hover:bg-[#1877F2] transition-colors text-white"
                >
                  <Facebook size={18} />
                </a>
                <a
                  href={brand.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TDMYMB Resmi YouTube Kanalı"
                  className="w-11 h-11 flex items-center justify-center bg-slate-800 rounded-full hover:bg-[#FF0000] transition-colors text-white"
                >
                  <Youtube size={18} />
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
                    {t.nav.home}
                  </a>
                </li>
                <li>
                  <a href="#corporate" className="hover:text-emerald-400 transition-colors">
                    {t.nav.corporate}
                  </a>
                </li>
                <li>
                  <a href="#stats" className="hover:text-emerald-400 transition-colors">
                    {t.nav.stats}
                  </a>
                </li>
                <li>
                  <a href="#calculator" className="hover:text-emerald-400 transition-colors">
                    {t.nav.calculator}
                  </a>
                </li>
                <li>
                  <a href="#members" className="hover:text-emerald-400 transition-colors">
                    {t.nav.members}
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
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    {t.footer.ministry_name} <ExternalLink size={12} />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.tarimorman.gov.tr/HAYGEM"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    HAYGEM <ExternalLink size={12} />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.tarimorman.gov.tr/TRGM"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    TRGM <ExternalLink size={12} />
                  </a>
                </li>
                <li>
                  <a
                    href="https://arastirma.tarimorman.gov.tr/tagem"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 transition-colors flex items-center gap-2"
                  >
                    TAGEM <ExternalLink size={12} />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4 border-b border-slate-700 pb-2">
                {t.contact.title}
              </h4>
              <div className="space-y-3 text-sm text-slate-400">
                <div className="flex gap-2 items-start">
                  <MapPin size={16} className="mt-1 text-emerald-500 shrink-0" />
                  <span>{t.contact.address}</span>
                </div>
                <div className="flex gap-2 items-center">
                  <Phone size={16} className="text-emerald-500 shrink-0" />
                  <a href="tel:+903124196056" className="hover:text-emerald-400">
                    {t.contact.phone}
                  </a>
                </div>
                <div className="flex gap-2 items-start">
                  <Mail size={16} className="mt-1 text-emerald-500 shrink-0" />
                  <a
                    href={`mailto:${t.contact.email}`}
                    className="hover:text-emerald-400 break-all"
                  >
                    {t.contact.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 text-center sm:text-left pb-16 sm:pb-14">
            <span>{t.footer.copyright}</span>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a
                href="./privacy.html"
                className="text-slate-400 hover:text-emerald-400 transition-colors py-1"
              >
                Gizlilik Politikası
              </a>
              <a
                href="./terms.html"
                className="text-slate-400 hover:text-emerald-400 transition-colors py-1"
              >
                Kullanım Koşulları
              </a>
              <a
                href="./disclaimer.html"
                className="text-slate-400 hover:text-emerald-400 transition-colors py-1"
              >
                Sorumsuzluk Beyanı
              </a>
              {showOwnerFooterControls ? (
                <>
                  {formPublicUrl && (
                    <a
                      href={formPublicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-9 px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-emerald-400 transition-colors"
                    >
                      <FileText size={13} />
                      Google Form Haber Girişi
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={openAdminPortal}
                    className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-800 text-slate-200 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                  >
                    <Lock size={12} />
                    Yetkili Girişi (Google CMS)
                  </button>
                  <button
                    type="button"
                    onClick={hideOwnerControlsOnDevice}
                    title="Yetkili butonlarını bu tarayıcıda gizle"
                    aria-label="Yetkili butonlarını bu tarayıcıda gizle"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <EyeOff size={13} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={openAdminPortal}
                  aria-label="Yetkili Erişimi"
                  title="Yetkili Girişi"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-700 hover:text-emerald-400 hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  <Lock size={13} />
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      <NewsTicker t={t} lang={lang} />

      {/* Scroll to Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        className={`fixed bottom-14 right-3 sm:right-6 w-11 h-11 flex items-center justify-center bg-emerald-600/95 backdrop-blur-sm text-white rounded-full shadow-2xl hover:bg-emerald-700 transition-all duration-300 z-40 cursor-pointer ${
          showScrollTop
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
        aria-label={t.scroll_top}
      >
        <ChevronUp size={22} />
      </button>
    </div>
  );
}
