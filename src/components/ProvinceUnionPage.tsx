import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Calculator,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Facebook,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  Instagram,
  Lock,
  Mail,
  MapPin,
  Menu as MenuIcon,
  Newspaper,
  Phone,
  Scale,
  ShieldCheck,
  TrendingUp,
  User,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { Lang, MemberUnion } from '../data';
import { processChartData } from '../chartData';
import { useCms } from '../context/CmsContext';
import { OfficialLogo } from './Sections';
import { SubsidyCalculator } from './SubsidyCalculator';
import { NewsTicker } from './NewsTicker';
import { HeroCarousel } from './HeroCarousel';
import {
  CleanNewsItem,
  FALLBACK_NEWS_ITEMS,
  fetchPrimaryUnionNews,
  fetchProvinceSocialNews,
  mapCmsNewsToCleanItems,
} from '../services/newsService';
import { cityToSlug, downloadTextTemplate, parsePhoneNumbers } from '../utils/unionSlug';
import { applyPageSeo } from '../utils/seo';
import { DEFAULT_PROVINCE_NEWS } from '../data/provinceProfiles';

function ProvinceLogo({
  logoUrl,
  alt,
  className,
}: {
  logoUrl?: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);
  if (logoUrl && !failed) {
    return (
      <img
        src={logoUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} object-contain`}
      />
    );
  }
  return <OfficialLogo className={className} />;
}

interface ProvinceUnionPageProps {
  member: MemberUnion;
  allMembers: MemberUnion[];
  lang: Lang;
  setLang: (l: Lang) => void;
  onBackHome: () => void;
  onSelectUnionSlug: (slug: string) => void;
  onOpenAdmin: () => void;
  showOwnerControls: boolean;
}

function renderProvinceMenuIcon(id: string, size: number) {
  const cls = size >= 20 ? 'mb-1 text-emerald-600' : 'text-emerald-600 shrink-0';
  switch (id) {
    case 'union-home':
      return <Home size={size} className={cls} />;
    case 'union-corporate':
      return <Building2 size={size} className={cls} />;
    case 'union-stats':
      return <BarChart3 size={size} className={cls} />;
    case 'union-news':
      return <Newspaper size={size} className={cls} />;
    case 'calculator':
      return <Calculator size={size} className={cls} />;
    case 'union-legislation':
      return <Scale size={size} className={cls} />;
    case 'union-contact':
      return <Phone size={size} className={cls} />;
    default:
      return <FileText size={size} className={cls} />;
  }
}

function extractYear(dateStr: string): string {
  const match = (dateStr || '').match(/(\d{4})/);
  return match ? match[1] : '-';
}

export function ProvinceUnionPage({
  member,
  allMembers,
  lang,
  setLang,
  onBackHome,
  onSelectUnionSlug,
  onOpenAdmin,
  showOwnerControls,
}: ProvinceUnionPageProps) {
  const {
    brand,
    getTranslatedContent,
    boardMembers,
    supervisoryMembers,
    cmsNews,
    overrides,
    formPublicUrl,
  } = useCms();
  const t = getTranslatedContent(lang);
  const locale = lang === 'en' ? 'en-US' : 'tr-TR';
  const isEn = lang === 'en';
  const provOverride = (overrides.provinces || {})[cityToSlug(member.city)] || {};

  const [menuOpen, setMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [hoveredYearIdx, setHoveredYearIdx] = useState<number | null>(null);
  const [rssNews, setRssNews] = useState<CleanNewsItem[]>([]);
  const [provinceSocialNews, setProvinceSocialNews] = useState<CleanNewsItem[]>([]);

  useEffect(() => {
    setMenuOpen(false);
    setHoveredYearIdx(null);
    window.scrollTo({ top: 0, behavior: 'auto' });

    const slug = cityToSlug(member.city);
    const title = isEn
      ? `${member.city} Water Buffalo Breeders' Association | TDMYMB`
      : `${member.city} İli Damızlık Manda Yetiştiricileri Birliği | TDMYMB`;
    const description =
      provOverride.heroSubtitle ||
      (isEn
        ? `Official provincial portal of ${member.city} Water Buffalo Breeders' Association: pedigree registration, productivity tracking, news, and breeder support.`
        : `${member.city} İli Damızlık Manda Yetiştiricileri Birliği resmi il portalı: ıslah, soy kütüğü, haberler, istatistikler ve yetiştirici destekleri.`);
    const url = `https://www.tdmymb.org.tr/#birlik/${slug}`;

    applyPageSeo({
      title,
      description,
      url,
      image: provOverride.logoUrl || brand.logoUrl,
      keywords: `${member.city} manda birliği, ${member.city} damızlık manda yetiştiricileri birliği, TDMYMB, Anadolu mandası, manda destekleme`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: `${member.city} İli Damızlık Manda Yetiştiricileri Birliği`,
          url,
          logo: provOverride.logoUrl || brand.logoUrl,
          email: member.email || undefined,
          telephone: member.contact || undefined,
          address: member.address
            ? {
                '@type': 'PostalAddress',
                streetAddress: member.address,
                addressLocality: member.city,
                addressCountry: 'TR',
              }
            : undefined,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'TDMYMB',
              item: 'https://www.tdmymb.org.tr/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: `${member.city} Birliği`,
              item: url,
            },
          ],
        },
      ],
    });
  }, [member.city, member.email, member.contact, member.address, isEn, provOverride.heroSubtitle, provOverride.logoUrl, brand.logoUrl]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let mounted = true;
    const slug = cityToSlug(member.city);
    fetchPrimaryUnionNews().then((fetched) => {
      if (mounted) setRssNews(fetched.length > 0 ? fetched : FALLBACK_NEWS_ITEMS);
    });
    fetchProvinceSocialNews(slug).then((fetched) => {
      if (mounted) setProvinceSocialNews(fetched);
    });
    return () => {
      mounted = false;
    };
  }, [member.city]);

  // Province statistical history (2004-2025) & national ranking
  const { provStat, nationalRank, nationalTotal2025, yearlyHistory, trendSummary } = useMemo(() => {
    const { allProvinces2025 } = processChartData();
    const sorted = [...allProvinces2025].sort((a, b) => b.count - a.count);
    const cityUpper = member.city.toLocaleUpperCase('tr-TR');
    const rankIdx = sorted.findIndex((p) => p.upperName === cityUpper);
    const found = rankIdx >= 0 ? sorted[rankIdx] : sorted[0];
    const total2025 = sorted.reduce((acc, p) => acc + p.count, 0) || 161749;
    const hist = found?.history || [];
    const y2010 = hist.find((h) => h.year === 2010)?.count || hist[0]?.count || 0;
    const latest = found?.count || 0;
    const peak = hist.reduce((acc, cur) => (cur.count > acc.count ? cur : acc), hist[0] || { year: 2025, count: latest });
    const growthPct = y2010 > 0 ? Math.round(((latest - y2010) / y2010) * 100) : 0;
    const sharePct = total2025 > 0 ? ((latest / total2025) * 100).toFixed(1) : '0.0';

    return {
      provStat: found,
      nationalRank: rankIdx >= 0 ? rankIdx + 1 : '-',
      nationalTotal2025: total2025,
      yearlyHistory: hist,
      trendSummary: { y2010, latest, peak, growthPct, sharePct },
    };
  }, [member.city]);

  // SVG Chart for the selected province
  const chartPlot = useMemo(() => {
    const w = 640;
    const h = 220;
    const padX = 36;
    const padY = 24;
    if (yearlyHistory.length === 0) {
      return { w, h, padX, padY, points: [], linePath: '', areaPath: '' };
    }
    const maxVal = Math.max(...yearlyHistory.map((d) => d.count), 10) * 1.1;
    const minVal = 0;

    const points = yearlyHistory.map((d, idx) => {
      const x = padX + (idx / Math.max(yearlyHistory.length - 1, 1)) * (w - padX * 2);
      const y = h - padY - ((d.count - minVal) / Math.max(maxVal - minVal, 1)) * (h - padY * 2);
      return { ...d, x, y };
    });

    const linePath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${h - padY} L ${points[0].x.toFixed(1)} ${h - padY} Z`;

    return { w, h, padX, padY, points, linePath, areaPath };
  }, [yearlyHistory]);

  const activePoint =
    hoveredYearIdx !== null
      ? chartPlot.points[hoveredYearIdx]
      : chartPlot.points[chartPlot.points.length - 1];

  // Central Union board/supervisory role if any
  const centralRoleBadge = useMemo(() => {
    const cityUpper = member.city.toLocaleUpperCase('tr-TR');
    const b = boardMembers.find((m) => (m.province || '').toLocaleUpperCase('tr-TR') === cityUpper);
    if (b) return t.board.roles[b.roleKey] || '';
    const s = supervisoryMembers.find((m) => (m.province || '').toLocaleUpperCase('tr-TR') === cityUpper);
    if (s) return t.board.roles[s.roleKey] || '';
    return '';
  }, [member.city, boardMembers, supervisoryMembers, t.board.roles]);

  // Union-relevant news (prioritize explicit targetProvince + built-in province news, deduplicated)
  const unionNews = useMemo(() => {
    const slug = cityToSlug(member.city);
    const needle = member.city.toLocaleLowerCase('tr-TR');
    const bundledLocal = mapCmsNewsToCleanItems(
      DEFAULT_PROVINCE_NEWS.filter(
        (n) => n.targetProvince && cityToSlug(n.targetProvince) === slug
      )
    );
    const mergedRaw = [
      ...mapCmsNewsToCleanItems(cmsNews),
      ...provinceSocialNews,
      ...bundledLocal,
      ...(rssNews.length > 0 ? rssNews : FALLBACK_NEWS_ITEMS),
    ];
    const seen = new Set<string>();
    const all = mergedRaw.filter((n) => {
      const k = `${n.id}|${n.title.toLocaleLowerCase('tr-TR')}`;
      if (seen.has(n.id) || seen.has(n.title.toLocaleLowerCase('tr-TR'))) return false;
      seen.add(n.id);
      seen.add(n.title.toLocaleLowerCase('tr-TR'));
      return Boolean(k);
    });
    const local = all.filter(
      (n) =>
        (n.targetProvince && cityToSlug(n.targetProvince) === slug) ||
        n.title.toLocaleLowerCase('tr-TR').includes(needle) ||
        n.fullText.toLocaleLowerCase('tr-TR').includes(needle)
    );
    const general = all.filter((n) => !local.includes(n) && !n.targetProvince);
    return {
      localCount: local.length,
      items: [...local, ...general].slice(0, 6),
    };
  }, [cmsNews, provinceSocialNews, rssNews, member.city]);

  // Previous / Next provincial union for browsing
  const { prevUnion, nextUnion } = useMemo(() => {
    const idx = allMembers.findIndex((m) => m.city === member.city);
    if (idx < 0 || allMembers.length < 2) return { prevUnion: null, nextUnion: null };
    return {
      prevUnion: allMembers[(idx - 1 + allMembers.length) % allMembers.length],
      nextUnion: allMembers[(idx + 1) % allMembers.length],
    };
  }, [allMembers, member.city]);

  const scrollToSection = (sectionId: string) => {
    setMenuOpen(false);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const unionFullName = provOverride.heroTitle
    ? provOverride.heroTitle
    : isEn
      ? `${member.city} Water Buffalo Breeders' Association`
      : `${member.city} İli Damızlık Manda Yetiştiricileri Birliği`;
  const displayPresidentName = provOverride.presidentName || member.president;
  const displayPresidentTitle = provOverride.presidentTitle || `${member.city} ${t.members.president_title}`;
  const heroBg = provOverride.heroImageUrl || brand.heroBgUrl;

  const foundedYear = extractYear(member.foundedDate || member.registeredDate);
  const cleanWebsite = member.website
    ? member.website.startsWith('http')
      ? member.website
      : `https://${member.website}`
    : '';
  const mapsUrl = member.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(member.address)}`
    : '';
  const phoneNumbers = parsePhoneNumbers(member.contact);

  const navLinks = [
    { id: 'union-home', label: isEn ? 'Overview' : 'Genel Bakış' },
    { id: 'union-corporate', label: isEn ? 'About & Board' : 'Kurumsal & Yönetim' },
    { id: 'union-stats', label: isEn ? 'Statistics' : 'İl İstatistikleri' },
    { id: 'union-news', label: isEn ? 'News' : 'Haberler' },
    { id: 'calculator', label: isEn ? 'Subsidy Calc' : 'Destekleme' },
    { id: 'union-legislation', label: isEn ? 'Legislation' : 'Mevzuat' },
    { id: 'union-contact', label: isEn ? 'Contact' : 'İletişim' },
  ];

  return (
    <div className="font-sans text-gray-800 selection:bg-emerald-100 overflow-x-clip min-h-screen bg-white">
      {/* Provincial Sticky Navbar */}
      <nav
        aria-label={unionFullName}
        className="fixed w-full z-50 bg-white/92 backdrop-blur-lg shadow-sm border-b border-emerald-100 py-2.5"
      >
        <div className="container mx-auto px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-10 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs inline-flex items-center gap-1.5 border border-emerald-200 transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">{isEn ? 'Central Union' : 'Merkez Birliği'}</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('union-home')}
              className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
            >
              <ProvinceLogo
                logoUrl={provOverride.logoUrl}
                alt={unionFullName}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <span className="font-extrabold text-sm sm:text-base leading-none block text-gray-900 truncate">
                  {member.city} {isEn ? 'DMYB' : 'İli DMYB'}
                </span>
                <span className="text-[10px] font-bold text-emerald-700 uppercase block truncate">
                  {isEn ? 'TDMYMB Member Union' : 'TDMYMB Üye İl Birliği'}
                </span>
              </div>
            </button>
          </div>

          <div className="hidden xl:flex items-center gap-4">
            {navLinks.map((lnk) => (
              <button
                key={lnk.id}
                type="button"
                onClick={() => scrollToSection(lnk.id)}
                className="flex flex-col items-center text-[11px] font-semibold text-gray-700 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                {renderProvinceMenuIcon(lnk.id, 20)}
                <span>{lnk.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <select
              aria-label={isEn ? 'Switch Provincial Union' : 'Başka İl Birliğine Geç'}
              value={cityToSlug(member.city)}
              onChange={(e) => onSelectUnionSlug(e.target.value)}
              className="hidden md:block bg-gray-50 border border-gray-200 text-gray-800 text-xs font-bold rounded-xl px-2.5 py-2 min-h-10 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {allMembers.map((m) => (
                <option key={m.city} value={cityToSlug(m.city)}>
                  {m.city} ({m.membersCount})
                </option>
              ))}
            </select>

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
              className="xl:hidden w-11 h-11 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer"
              aria-label={menuOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((p) => !p)}
            >
              {menuOpen ? <X size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 p-4 sm:p-6 flex flex-col gap-2 xl:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto z-50">
            <div className="mb-2">
              <label className="block text-[11px] font-bold uppercase text-emerald-700 mb-1">
                {isEn ? 'Select Provincial Union' : 'İl Birliği Seçin'}
              </label>
              <select
                value={cityToSlug(member.city)}
                onChange={(e) => {
                  setMenuOpen(false);
                  onSelectUnionSlug(e.target.value);
                }}
                className="w-full min-h-11 bg-gray-50 border border-gray-200 text-gray-900 text-base font-bold rounded-xl px-3 py-2"
              >
                {allMembers.map((m) => (
                  <option key={m.city} value={cityToSlug(m.city)}>
                    {m.city} Birliği ({m.membersCount} {t.members.member_unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {navLinks.map((lnk) => (
                <button
                  key={lnk.id}
                  type="button"
                  onClick={() => scrollToSection(lnk.id)}
                  className="flex items-center gap-3 text-left text-gray-800 font-medium min-h-11 px-3 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  {renderProvinceMenuIcon(lnk.id, 18)}
                  <span>{lnk.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onBackHome}
              className="mt-2 w-full min-h-11 px-4 py-2.5 bg-emerald-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft size={16} />
              {isEn ? 'Back to Central Union Homepage' : 'Merkez Birliği Ana Sayfasına Dön'}
            </button>
          </div>
        )}
      </nav>

      <main>
        {/* Provincial Hero & 4 KPI Stats */}
        <section
          id="union-home"
          className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBg})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/92 via-white/80 to-white"></div>
          <div className="container mx-auto px-4 max-w-6xl relative z-10">
            <div className="flex flex-col items-center text-center">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-4 border border-emerald-200">
                <MapPin size={13} />
                {isEn
                  ? `TDMYMB Member Provincial Union • ${member.city}`
                  : `TDMYMB Üye İl Birliği • ${member.city}`}
              </span>

              <ProvinceLogo
                logoUrl={provOverride.logoUrl}
                alt={unionFullName}
                className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-5 shadow-xl rounded-full bg-white p-1 border-4 border-emerald-50"
              />

              <h1 className="text-[clamp(1.65rem,1.05rem+2.6vw,3.35rem)] font-extrabold mb-4 text-gray-900 tracking-tight leading-tight max-w-4xl">
                {provOverride.heroTitle ? (
                  provOverride.heroTitle
                ) : isEn ? (
                  <>
                    <span className="text-emerald-700">{member.city}</span> Water Buffalo
                    Breeders&apos; Association
                  </>
                ) : (
                  <>
                    <span className="text-emerald-700">{member.city}</span> İli Damızlık Manda
                    Yetiştiricileri Birliği
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-gray-600 mb-6 max-w-2xl leading-relaxed">
                {provOverride.heroSubtitle
                  ? provOverride.heroSubtitle
                  : isEn
                    ? `Official provincial breeding, pedigree registration, productivity tracking and breeder support portal serving registered buffalo farms across ${member.city}.`
                    : `${member.city} il genelindeki kayıtlı damızlık manda işletmelerine yönelik ıslah, soy kütüğü, küpeleme, verim kaydı ve yetiştirici destek hizmetleri resmi il portalı.`}
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3 w-full sm:w-auto max-w-sm sm:max-w-none mx-auto">
                <button
                  type="button"
                  onClick={() => scrollToSection('union-contact')}
                  className="min-h-11 px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Phone size={15} />
                  {isEn ? 'Contact Association' : 'Birlik İletişim Bilgileri'}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('calculator')}
                  className="min-h-11 px-6 py-3 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-sm rounded-xl shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calculator size={16} />
                  {t.hero.cta_secondary}
                </button>
                {cleanWebsite && (
                  <a
                    href={cleanWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-11 px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl shadow-sm transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Globe size={15} />
                    {isEn ? 'Official Web' : 'Birlik Web Sitesi'}
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>

            {/* Provincial Hero Carousel */}
            <div className="mt-8 sm:mt-10 max-w-5xl mx-auto">
              <HeroCarousel t={t} itemsOverride={unionNews.items} isLoadingOverride={false} />
            </div>

            {/* 4 Adapted Provincial KPI Cards */}
            <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white/85 backdrop-blur-md p-4 sm:p-6 border-t-4 border-emerald-600 rounded-2xl shadow-xl border border-white/50 flex flex-col items-center justify-center text-center">
                <Users className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-700 mb-2" />
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {member.membersCount || '-'}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-1 leading-snug">
                  {isEn ? 'Registered Breeders' : 'Kayıtlı Üye Yetiştirici'}
                </div>
              </div>

              <div className="bg-white/85 backdrop-blur-md p-4 sm:p-6 border-t-4 border-emerald-600 rounded-2xl shadow-xl border border-white/50 flex flex-col items-center justify-center text-center">
                <OfficialLogo className="w-7 h-7 sm:w-8 sm:h-8 mb-2" />
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {provStat ? provStat.count.toLocaleString(locale) : '-'}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-1 leading-snug">
                  {isEn ? '2025 Buffalo Herd' : '2025 Manda Varlığı (Baş)'}
                </div>
              </div>

              <div className="bg-white/85 backdrop-blur-md p-4 sm:p-6 border-t-4 border-emerald-600 rounded-2xl shadow-xl border border-white/50 flex flex-col items-center justify-center text-center">
                <BarChart3 className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-700 mb-2" />
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                  #{nationalRank}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-1 leading-snug">
                  {isEn
                    ? `National Rank (${trendSummary.sharePct}% Share)`
                    : `Türkiye Sıralaması (%${trendSummary.sharePct} Pay)`}
                </div>
              </div>

              <div className="bg-white/85 backdrop-blur-md p-4 sm:p-6 border-t-4 border-emerald-600 rounded-2xl shadow-xl border border-white/50 flex flex-col items-center justify-center text-center">
                <Calendar className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-700 mb-2" />
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">{foundedYear}</div>
                <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-1 leading-snug">
                  {isEn ? 'Founded Year' : 'Birlik Kuruluş Yılı'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Provincial Union Leadership & Institutional Identity */}
        <section id="union-corporate" className="py-12 sm:py-16 bg-white border-t border-gray-100">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              {/* President & Registry Card */}
              <div className="lg:col-span-5 bg-emerald-50/70 rounded-2xl border border-emerald-100 p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                <div>
                  <span className="text-emerald-700 font-bold tracking-wider uppercase text-xs mb-2 block">
                    {isEn ? 'Association Presidency' : 'İl Birliği Yönetimi'}
                  </span>
                  <div className="flex items-center gap-4 mb-5">
                    {provOverride.presidentPhotoUrl ? (
                      <img
                        src={provOverride.presidentPhotoUrl}
                        alt={displayPresidentName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-full object-cover object-top shrink-0 border-2 border-white shadow-md bg-white transition-transform duration-300 transform-gpu hover:scale-[3] relative hover:z-50 cursor-zoom-in"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-emerald-700 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                        {displayPresidentName
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-tight break-words">
                        {displayPresidentName}
                      </h2>
                      <p className="text-xs font-bold text-emerald-700 uppercase mt-1">
                        {displayPresidentTitle}
                      </p>
                      {centralRoleBadge && (
                        <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold uppercase">
                          TDMYMB {centralRoleBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {provOverride.presidentMessage && (
                    <blockquote className="mb-5 p-4 rounded-xl bg-white/90 border border-emerald-100 text-sm text-gray-700 italic leading-relaxed shadow-sm">
                      &ldquo;{provOverride.presidentMessage}&rdquo;
                    </blockquote>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 text-sm border-t border-emerald-200/70 pt-4">
                    <div className="flex justify-between items-center bg-white/80 rounded-xl px-3.5 py-2.5 border border-emerald-100">
                      <span className="text-xs text-gray-500 font-semibold">
                        {isEn ? 'Founded' : 'Kuruluş Tarihi'}
                      </span>
                      <span className="font-bold text-gray-900">{member.foundedDate || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/80 rounded-xl px-3.5 py-2.5 border border-emerald-100">
                      <span className="text-xs text-gray-500 font-semibold">
                        {isEn ? 'Registration' : 'Tescil Tarihi'}
                      </span>
                      <span className="font-bold text-gray-900">{member.registeredDate || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/80 rounded-xl px-3.5 py-2.5 border border-emerald-100">
                      <span className="text-xs text-gray-500 font-semibold">
                        {isEn ? 'Last General Assembly' : 'Son Genel Kurul'}
                      </span>
                      <span className="font-bold text-gray-900">
                        {member.lastGeneralAssembly || '-'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Provincial Mission, Vision & Services */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                <div className="bg-slate-50 rounded-2xl border border-gray-200/80 p-6 sm:p-8 flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-700">
                      <Building2 size={22} />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                      {isEn
                        ? `Mission & Field Operations in ${member.city}`
                        : `${member.city} İl Birliği Görev ve Hizmet Alanları`}
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4">
                    {provOverride.missionText
                      ? provOverride.missionText
                      : isEn
                        ? `Operating under Law No. 5996 in coordination with the Central Union (TDMYMB), our ${member.city} association coordinates herd-book registration, progeny testing, raw buffalo milk yield monitoring, and breeder subsidy advisory across the province.`
                        : `5996 Sayılı Veteriner Hizmetleri, Bitki Sağlığı, Gıda ve Yem Kanunu kapsamında TDMYMB koordinasyonunda faaliyet gösteren ${member.city} Birliğimiz; ilimizdeki damızlık manda yetiştiricilerinin soy kütüğü ve ön soy kütüğü kayıtlarını yürütür, verim kontrollerini takip eder ve devlet desteklemelerinden eksiksiz yararlanmalarını sağlar.`}
                  </p>

                  {provOverride.visionText && (
                    <div className="mb-5 p-4 rounded-xl bg-white border border-emerald-100 shadow-sm">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                        {isEn ? 'Vision' : 'Vizyonumuz'}
                      </span>
                      <p className="text-sm text-gray-700 leading-relaxed">{provOverride.visionText}</p>
                    </div>
                  )}

                  {provOverride.activities && provOverride.activities.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {provOverride.activities.map((act, idx) => (
                        <div
                          key={`${act.title}-${idx}`}
                          className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
                        >
                          <ShieldCheck size={18} className="text-emerald-600 mb-1.5" />
                          <h4 className="font-bold text-sm text-gray-900 mb-1">{act.title}</h4>
                          <p className="text-xs text-gray-500 leading-relaxed">{act.desc}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <ShieldCheck size={20} className="text-emerald-600 mb-2" />
                        <h4 className="font-bold text-sm text-gray-900 mb-1">
                          {isEn ? 'Herd Book & Ear Tagging' : 'Soy Kütüğü & Küpeleme'}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {isEn
                            ? `Pedigree & calf registration for ${member.city} farms.`
                            : `${member.city} işletmelerinde anaç manda ve malak kimliklendirme.`}
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <TrendingUp size={20} className="text-emerald-600 mb-2" />
                        <h4 className="font-bold text-sm text-gray-900 mb-1">
                          {isEn ? 'Yield & Breeding' : 'Süt & Döl Verimi Takibi'}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {isEn
                            ? 'On-farm lactation & artificial insemination support.'
                            : 'TAGEM/HAYGEM ıslah projeleri ve suni tohumlama sahaları.'}
                        </p>
                      </div>
                      <a
                        href={brand.educationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white p-4 rounded-xl border border-gray-100 hover:border-emerald-300 shadow-sm transition-colors block group"
                      >
                        <GraduationCap size={20} className="text-emerald-600 mb-2" />
                        <h4 className="font-bold text-sm text-gray-900 group-hover:text-emerald-700 mb-1 flex items-center gap-1">
                          {isEn ? 'Breeder Training' : 'Yetiştirici Eğitimi'}
                          <ExternalLink size={12} />
                        </h4>
                        <p className="text-xs text-gray-500">
                          {isEn
                            ? 'Technical guides on feeding, hygiene & herd health.'
                            : 'Bakım, besleme, sağım hijyeni ve sürü sağlığı portalı.'}
                        </p>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {provOverride.projects && provOverride.projects.length > 0 && (
              <div className="mt-8 bg-emerald-50/40 rounded-2xl border border-emerald-100 p-6 sm:p-8">
                <div className="flex items-center gap-2.5 mb-5">
                  <Briefcase size={20} className="text-emerald-700" />
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    {isEn
                      ? `${member.city} Regional Projects`
                      : `${member.city} Merkezli Projelerimiz`}
                  </h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {provOverride.projects.map((proj, idx) => (
                    <div
                      key={`${proj.title}-${idx}`}
                      className="bg-white rounded-xl border border-emerald-100 p-4 shadow-sm flex flex-col"
                    >
                      <span className="inline-block self-start px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase mb-2">
                        {proj.partner}
                      </span>
                      <h4 className="font-bold text-sm text-gray-900 mb-1">{proj.title}</h4>
                      <p className="text-xs text-gray-600 leading-relaxed">{proj.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {((provOverride.boardMembers && provOverride.boardMembers.length > 0) ||
              (provOverride.supervisoryMembers && provOverride.supervisoryMembers.length > 0)) && (
              <div className="mt-8 space-y-6">
                {provOverride.boardMembers && provOverride.boardMembers.length > 0 && (
                  <div className="bg-slate-50 rounded-2xl border border-gray-200/80 p-6 sm:p-8">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Users size={20} className="text-emerald-700" />
                      {isEn
                        ? `${member.city} Board of Directors`
                        : `${member.city} Birliği Yönetim Kurulu`}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                      {provOverride.boardMembers.map((bm, idx) => {
                        const initials = bm.name
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('');
                        return (
                          <div
                            key={`${bm.name}-${idx}`}
                            className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm"
                          >
                            <div className="w-11 h-11 rounded-full bg-emerald-700 text-white font-bold text-sm flex items-center justify-center mx-auto mb-2.5">
                              {initials}
                            </div>
                            <div className="font-bold text-xs sm:text-sm text-gray-900 leading-snug">
                              {bm.name}
                            </div>
                            <div className="text-[11px] font-semibold text-emerald-700 uppercase mt-1">
                              {bm.role}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {provOverride.supervisoryMembers && provOverride.supervisoryMembers.length > 0 && (
                  <div className="bg-slate-50 rounded-2xl border border-gray-200/80 p-6 sm:p-8">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <ShieldCheck size={20} className="text-emerald-700" />
                      {isEn
                        ? `${member.city} Supervisory Board`
                        : `${member.city} Birliği Denetleme Kurulu`}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      {provOverride.supervisoryMembers.map((sm, idx) => {
                        const initials = sm.name
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('');
                        return (
                          <div
                            key={`${sm.name}-${idx}`}
                            className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-3 shadow-sm"
                          >
                            <div className="w-10 h-10 rounded-full bg-slate-800 text-white font-bold text-xs flex items-center justify-center shrink-0">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-sm text-gray-900 truncate">
                                {sm.name}
                              </div>
                              <div className="text-[11px] font-semibold text-emerald-700 uppercase">
                                {sm.role}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Provincial Historical Buffalo Statistics (2004-2025) */}
        <section id="union-stats" className="py-12 sm:py-16 lg:py-20 bg-slate-900 text-white">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
                  <BarChart3 size={14} />
                  {isEn ? 'TÜİK & Union Provincial Data (2004–2025)' : 'TÜİK & Birlik İl Verileri (2004–2025)'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  {isEn
                    ? `${member.city} Water Buffalo Population Trend`
                    : `${member.city} Manda Varlığı Gelişimi`}
                </h2>
              </div>
              {activePoint && (
                <div className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold">
                  {activePoint.year}: {activePoint.count.toLocaleString(locale)} {t.stats_section.head_unit}
                </div>
              )}
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8 bg-slate-800/75 border border-slate-700/80 rounded-2xl p-4 sm:p-6 shadow-xl">
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartPlot.w} ${chartPlot.h}`}
                    className="w-full h-auto"
                    onMouseLeave={() => setHoveredYearIdx(null)}
                    role="img"
                    aria-label={`${member.city} 2004-2025`}
                  >
                    <defs>
                      <linearGradient id="provTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {chartPlot.areaPath && <path d={chartPlot.areaPath} fill="url(#provTrendGrad)" />}
                    {chartPlot.linePath && (
                      <path
                        d={chartPlot.linePath}
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                    {chartPlot.points.map((pt, idx) => {
                      const isActive = activePoint?.year === pt.year;
                      const showLabel =
                        idx === 0 || idx === chartPlot.points.length - 1 || pt.year % 5 === 0;
                      return (
                        <g
                          key={pt.year}
                          onMouseEnter={() => setHoveredYearIdx(idx)}
                          onClick={() => setHoveredYearIdx(idx)}
                          className="cursor-pointer"
                        >
                          <rect x={pt.x - 11} y={0} width={22} height={chartPlot.h} fill="transparent" />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isActive ? 5.5 : 3}
                            fill={isActive ? '#ffffff' : '#10b981'}
                            stroke="#064e3b"
                            strokeWidth="1.5"
                          />
                          {showLabel && (
                            <text
                              x={pt.x}
                              y={chartPlot.h - 4}
                              textAnchor="middle"
                              fill="#94a3b8"
                              fontSize="10"
                              fontWeight="600"
                            >
                              {pt.year}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                <div className="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-4 sm:p-5">
                  <div className="text-xs text-slate-400 mb-1">
                    {isEn ? 'Change Since 2010' : '2010 Sonrası Değişim'}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-400">
                    {trendSummary.growthPct >= 0 ? `+${trendSummary.growthPct}%` : `${trendSummary.growthPct}%`}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {trendSummary.y2010.toLocaleString(locale)} → {trendSummary.latest.toLocaleString(locale)}
                  </div>
                </div>

                <div className="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-4 sm:p-5">
                  <div className="text-xs text-slate-400 mb-1">
                    {isEn ? 'Historical Peak Year' : 'En Yüksek Manda Yılı'}
                  </div>
                  <div className="text-2xl font-extrabold text-white">
                    {trendSummary.peak?.year || 2025}
                  </div>
                  <div className="text-xs text-emerald-300 mt-1">
                    {(trendSummary.peak?.count || 0).toLocaleString(locale)} {t.stats_section.head_unit}
                  </div>
                </div>

                <div className="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-4 sm:p-5">
                  <div className="text-xs text-slate-400 mb-1">
                    {isEn ? 'Share in National Herd' : 'Türkiye Manda Payı'}
                  </div>
                  <div className="text-2xl font-extrabold text-white">%{trendSummary.sharePct}</div>
                  <div className="text-xs text-slate-400 mt-1">
                    {isEn
                      ? `Out of ${nationalTotal2025.toLocaleString(locale)} total`
                      : `Toplam ${nationalTotal2025.toLocaleString(locale)} baş içinde`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Provincial & Central Announcements */}
        <section id="union-news" className="py-12 sm:py-16 bg-slate-50 border-t border-gray-200">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2.5">
                  <Newspaper className="text-emerald-700 shrink-0" size={26} />
                  {isEn
                    ? `${member.city} & Central Union Announcements`
                    : `${member.city} ve Merkez Birliği Duyuruları`}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {unionNews.localCount > 0
                    ? isEn
                      ? `${unionNews.localCount} provincial update(s) highlighted alongside central union notices.`
                      : `${member.city} ile ilgili ${unionNews.localCount} haber ve ortak Merkez Birliği duyuruları.`
                    : isEn
                      ? 'Official announcements and breeding updates from TDMYMB.'
                      : 'TDMYMB ve il birliklerimize yönelik güncel resmi duyuru ve haberler.'}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {unionNews.items.map((item) => {
                const isLocalMatch =
                  (item.targetProvince &&
                    cityToSlug(item.targetProvince) === cityToSlug(member.city)) ||
                  item.title.toLocaleLowerCase('tr-TR').includes(member.city.toLocaleLowerCase('tr-TR')) ||
                  item.fullText.toLocaleLowerCase('tr-TR').includes(member.city.toLocaleLowerCase('tr-TR'));
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="aspect-video bg-emerald-950 relative overflow-hidden">
                      <img
                        src={item.image || brand.heroBgUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2.5 left-2.5 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow ${
                          isLocalMatch ? 'bg-emerald-600 text-white' : 'bg-slate-900/80 text-white'
                        }`}
                      >
                        {isLocalMatch
                          ? `${member.city}`
                          : isEn
                            ? 'Central Notice'
                            : 'Merkez Duyurusu'}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-bold text-sm text-gray-900 line-clamp-2 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-gray-600 line-clamp-3 mb-3 flex-1">
                        {item.cleanDesc}
                      </p>
                      {item.link && item.link !== '#' && (
                        <a
                          href={item.link}
                          target={item.link.startsWith('#') ? undefined : '_blank'}
                          rel={item.link.startsWith('#') ? undefined : 'noopener noreferrer'}
                          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline mt-auto"
                        >
                          {t.hero.read_more_btn} <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Breeder Subsidy Calculator */}
        <SubsidyCalculator t={t} lang={lang} />

        {/* Legislation & Petition Templates */}
        <section id="union-legislation" className="py-12 sm:py-16 bg-white border-t border-gray-200">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                {t.legislation.title}
              </h2>
              <p className="text-sm text-gray-600">
                {isEn
                  ? `Ready-to-use breeder forms and official regulations for ${member.city} members.`
                  : `${member.city} üyesi yetiştiricilerimiz için geçerli resmi mevzuat ve hazır dilekçe şablonları.`}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {t.legislation.docs.slice(0, 4).map((doc: any, i: number) => (
                <a
                  key={i}
                  href={doc.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-gray-200 hover:border-emerald-500 flex items-center gap-3.5 group transition-all"
                >
                  <div className="bg-emerald-100 p-2.5 rounded-lg text-emerald-700 shrink-0">
                    <Scale size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-sm text-gray-900 group-hover:text-emerald-700 truncate">
                      {doc.name}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1">{doc.desc}</p>
                  </div>
                  <ExternalLink size={15} className="text-gray-400 shrink-0" />
                </a>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {t.legislation.templates.map((tpl: any) => (
                <div
                  key={tpl.id}
                  className="p-4 sm:p-5 rounded-xl border border-emerald-100 bg-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-gray-900 flex items-center gap-2 mb-1">
                      <FileText size={16} className="text-emerald-700 shrink-0" />
                      {tpl.name}
                    </h4>
                    <p className="text-xs text-gray-600">{tpl.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadTextTemplate(tpl.filename, tpl.body)}
                    className="min-h-11 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Download size={14} />
                    {t.legislation.download_template}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Provincial FAQ Section (if configured) */}
        {provOverride.faqs && provOverride.faqs.length > 0 && (
          <section className="py-12 sm:py-16 bg-slate-50 border-t border-gray-200">
            <div className="container mx-auto px-4 max-w-4xl">
              <div className="text-center mb-8">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
                  <HelpCircle size={13} />
                  {isEn ? 'FAQ' : 'Merak Edilenler'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {isEn ? `${member.city} Frequently Asked Questions` : 'Sık Sorulan Sorular'}
                </h2>
              </div>
              <div className="space-y-3">
                {provOverride.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className="group bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm"
                  >
                    <summary className="flex items-center justify-between gap-3 font-bold text-sm sm:text-base text-gray-900 cursor-pointer list-none">
                      <span>{faq.q}</span>
                      <ChevronDown
                        size={18}
                        className="text-emerald-700 shrink-0 transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <p className="mt-3 pt-3 border-t border-gray-100 text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Provincial Union Contact & Neighbor Navigation */}
        <section id="union-contact" className="py-12 sm:py-16 bg-emerald-900 text-white">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="bg-slate-900/60 border border-emerald-700/60 rounded-2xl p-6 sm:p-8 shadow-xl">
              <div className="grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 block">
                    {isEn ? 'Direct Contact' : 'Birlik İletişim Merkezi'}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold">{unionFullName}</h2>
                  <p className="text-sm text-emerald-100/85 flex items-center gap-2">
                    <User size={16} className="text-emerald-300 shrink-0" />
                    <span>
                      <strong>{t.members.president_title}:</strong> {member.president}
                    </span>
                  </p>
                  {member.address && (
                    <p className="text-sm text-slate-300 flex items-start gap-2">
                      <MapPin size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span>{member.address}</span>
                    </p>
                  )}
                </div>

                <div className="md:col-span-5 flex flex-col gap-3">
                  {phoneNumbers.length === 1 && (
                    <a
                      href={phoneNumbers[0].href}
                      className="min-h-11 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <Phone size={16} />
                      {phoneNumbers[0].display}
                    </a>
                  )}
                  {phoneNumbers.length > 1 && (
                    <div className="flex flex-col gap-2">
                      {phoneNumbers.map((phone) => (
                        <a
                          key={phone.href}
                          href={phone.href}
                          className="min-h-10 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                        >
                          <Phone size={15} className="shrink-0" />
                          {phone.display}
                        </a>
                      ))}
                    </div>
                  )}
                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      className="min-h-11 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors truncate"
                    >
                      <Mail size={16} className="shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </a>
                  )}
                  {provOverride.kepAddress && (
                    <a
                      href={`mailto:${provOverride.kepAddress}`}
                      className="min-h-11 px-4 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-emerald-700/60 text-emerald-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors truncate"
                    >
                      <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                      <span className="truncate">KEP: {provOverride.kepAddress}</span>
                    </a>
                  )}
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-11 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <MapPin size={16} />
                      {isEn ? 'Open in Google Maps' : 'Haritada Yol Tarifi Al'}
                      <ExternalLink size={14} />
                    </a>
                  )}
                  {(provOverride.facebookUrl || provOverride.youtubeUrl || provOverride.instagramUrl) && (
                    <div className="flex flex-wrap gap-2">
                      {provOverride.facebookUrl && (
                        <a
                          href={provOverride.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[110px] min-h-11 px-3 py-2.5 rounded-xl bg-[#1877F2] hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                        >
                          <Facebook size={15} /> Facebook
                        </a>
                      )}
                      {provOverride.youtubeUrl && (
                        <a
                          href={provOverride.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[110px] min-h-11 px-3 py-2.5 rounded-xl bg-[#FF0000] hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                        >
                          <Youtube size={15} /> YouTube
                        </a>
                      )}
                      {provOverride.instagramUrl && (
                        <a
                          href={provOverride.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[110px] min-h-11 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                        >
                          <Instagram size={15} /> Instagram
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {provOverride.partnerLinks && provOverride.partnerLinks.length > 0 && (
                <div className="mt-6 pt-5 border-t border-emerald-800/70 flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="text-emerald-300 font-bold uppercase tracking-wider mr-1">
                    {isEn ? 'Institutional Links:' : 'Kurumsal Bağlantılar:'}
                  </span>
                  {provOverride.partnerLinks.map((pl, idx) => (
                    <a
                      key={`${pl.name}-${idx}`}
                      href={pl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
                    >
                      {pl.name} <ExternalLink size={12} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Previous / Next Provincial Union Switcher */}
            {(prevUnion || nextUnion) && (
              <div className="mt-6 flex flex-col sm:flex-row justify-between gap-3">
                {prevUnion && (
                  <button
                    type="button"
                    onClick={() => onSelectUnionSlug(cityToSlug(prevUnion.city))}
                    className="min-h-11 px-4 py-2.5 rounded-xl bg-emerald-800/70 hover:bg-emerald-800 border border-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft size={15} />
                    {prevUnion.city} Birliği
                  </button>
                )}
                {nextUnion && (
                  <button
                    type="button"
                    onClick={() => onSelectUnionSlug(cityToSlug(nextUnion.city))}
                    className="min-h-11 px-4 py-2.5 rounded-xl bg-emerald-800/70 hover:bg-emerald-800 border border-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {nextUnion.city} Birliği
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 pb-16 sm:pb-14">
        <div className="container mx-auto px-4 max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="text-center sm:text-left">
            © 2026 {unionFullName} — TDMYMB Üye Kuruluşu
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="text-emerald-400 hover:underline font-bold cursor-pointer"
            >
              {isEn ? 'TDMYMB Homepage' : 'TDMYMB Ana Sayfa'}
            </button>
            <a href="./privacy.html" className="hover:text-emerald-400">
              Gizlilik Politikası
            </a>
            <a href="./terms.html" className="hover:text-emerald-400">
              Kullanım Koşulları
            </a>
            <a href="./disclaimer.html" className="hover:text-emerald-400">
              Sorumsuzluk Beyanı
            </a>
            {showOwnerControls ? (
              <>
                {formPublicUrl && (
                  <a
                    href={formPublicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-emerald-400"
                  >
                    <FileText size={12} />
                    Google Form Haber Girişi
                  </a>
                )}
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-slate-200 hover:bg-emerald-800 cursor-pointer"
                >
                  <Lock size={11} />
                  Yetkili Girişi
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Yetkili Erişimi"
                className="text-slate-700 hover:text-emerald-400 p-1 cursor-pointer"
              >
                <Lock size={12} />
              </button>
            )}
          </div>
        </div>
      </footer>

      <NewsTicker t={t} lang={lang} />

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-14 right-3 sm:right-6 w-11 h-11 flex items-center justify-center bg-emerald-600/95 backdrop-blur-sm text-white rounded-full shadow-2xl hover:bg-emerald-700 transition-all duration-300 z-40 cursor-pointer ${
          showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
        aria-label={t.scroll_top}
      >
        <ChevronUp size={22} />
      </button>
    </div>
  );
}
