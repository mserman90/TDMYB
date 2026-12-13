import type { CmsNewsItem } from './cmsService';

export interface CleanNewsItem {
  id: string;
  title: string;
  tickerTitle: string;
  image: string;
  videoUrl?: string;
  category?: string;
  featured?: boolean;
  cleanDesc: string;
  fullText: string;
  link: string;
  pubDate?: string;
  source?: string;
}

export function mapCmsNewsToCleanItems(cmsNews: CmsNewsItem[]): CleanNewsItem[] {
  return cmsNews
    .filter((n) => n.status === 'published' && n.title)
    .map((n) => {
      const fullText = n.content || n.summary || n.title;
      const cleanDesc =
        n.summary || (fullText.length > 160 ? `${fullText.slice(0, 157)}...` : fullText);
      return {
        id: n.id,
        title: n.title,
        tickerTitle: n.category ? `[${n.category}] ${n.title}` : n.title,
        image: sanitizeExternalUrl(n.imageUrl) !== '#' ? n.imageUrl : DEFAULT_FALLBACK_IMAGE,
        videoUrl: n.videoUrl || '',
        category: n.category || 'Haber',
        featured: Boolean(n.featured),
        cleanDesc,
        fullText,
        link: sanitizeExternalUrl(n.externalLink || '#'),
        pubDate: n.publishedAt,
      };
    });
}

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1700164805522-83b6f272a8cb?auto=format&fit=crop&q=80&w=1200';

export const FALLBACK_NEWS_ITEMS: CleanNewsItem[] = [
  {
    id: 'fallback-1',
    title: 'TDMYMB - Anadolu Mandası Ulusal Islah Çalışmaları',
    tickerTitle: 'TDMYMB - Anadolu Mandası Ulusal Islah Çalışmaları Hız Kesmeden Sürüyor',
    image: DEFAULT_FALLBACK_IMAGE,
    cleanDesc: "Türkiye'deki manda gen kaynaklarının korunması ve halk elinde ıslahı çalışmalarımız 25 il birliğimizle devam ediyor.",
    fullText:
      "Türkiye'deki manda gen kaynaklarının korunması, soy kütüğü kayıtlarının güçlendirilmesi ve halk elinde ıslah çalışmaları 25 üye il birliğimizin koordinasyonunda tüm hızıyla devam ediyor.",
    link: '#activities',
  },
  {
    id: 'fallback-2',
    title: 'Manda Yetiştiriciliği Desteklemeleri ve Soy Kütüğü Bilgilendirmesi',
    tickerTitle: 'Anaç Manda ve Malak Destekleme İcmalleri Hakkında Yetiştirici Duyurusu',
    image: 'https://images.unsplash.com/photo-1596733228028-2ce23dcd20ec?auto=format&fit=crop&q=80&w=1200',
    cleanDesc: 'Soy kütüğüne kayıtlı anaç manda ve malak destekleme ödemeleri ile askı takvimi hakkında bilgilendirme.',
    fullText:
      'Tarım ve Orman Bakanlığı hayvancılık desteklemeleri kapsamında soy kütüğüne kayıtlı anaç manda, malak ve suni tohumlama desteklerinden tam yararlanmak için il birliklerimiz üzerinden kayıt güncellemelerinizi takip edebilirsiniz.',
    link: '#calculator',
  },
  {
    id: 'fallback-3',
    title: 'Yüksek Kaliteli Süt İçin Düzenli Verim Kontrolleri',
    tickerTitle: 'İl Birliklerimiz Koordinasyonunda Süt ve Döl Verimi Kontrolleri Sürüyor',
    image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&q=80&w=1200',
    cleanDesc: 'Süt verimi ve yağ oranını artırmak için saha ekiplerimizce periyodik ölçümler gerçekleştiriliyor.',
    fullText:
      'Anadolu mandasında laktasyon süt verimi ve kalitesini artırmak için il birliklerimiz bünyesindeki teknik personelimiz tarafından periyodik verim kontrolleri titizlikle yürütülmektedir.',
    link: '#stats',
  },
];

const PRIMARY_RSS_FEED =
  'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffetchrss.com%2Ffeed%2F1wac2F5ii9PX1wac4g1Gz8FG.rss';

const CACHE_KEY_PRIMARY = 'tdmymb_primary_news_v2';
const CACHE_KEY_PRESS = 'tdmymb_press_news_v2';
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes

let inflightPrimaryPromise: Promise<CleanNewsItem[]> | null = null;
let inflightPressPromise: Promise<CleanNewsItem[]> | null = null;

function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/<!\[CDATA\[/gi, '')
    .replace(/\]\]>/gi, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  const withLineBreaks = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]*>?/gm, '');

  return decodeHtmlEntities(withLineBreaks)
    .replace(/\(?\s*Feed generated with FetchRSS\s*\)?/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function sanitizeExternalUrl(url?: string): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // ignore invalid URL
  }
  return '#';
}

function extractImageFromItem(item: any): string {
  const rawHtml = `${item.content || ''} ${item.description || ''}`;
  const imgMatch = rawHtml.match(/<img[^>]*src=["']([^"'>]+)["']/i);
  let candidate: string | null =
    item.thumbnail ||
    (item.enclosure && item.enclosure.link) ||
    (imgMatch ? imgMatch[1] : null);

  if (candidate) {
    candidate = candidate.replace(/&amp;/g, '&').trim();
    const safe = sanitizeExternalUrl(candidate);
    if (safe !== '#') return safe;
  }
  return DEFAULT_FALLBACK_IMAGE;
}

function buildHeadline(item: any, plainFullText: string): { title: string; tickerTitle: string } {
  const cleanedRawTitle = stripHtmlToText(item.title || '');
  const lines = plainFullText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let title = '';

  if (
    cleanedRawTitle &&
    cleanedRawTitle !== '.' &&
    !/^A post from/i.test(cleanedRawTitle)
  ) {
    title = cleanedRawTitle;
  } else if (lines.length > 0 && lines[0].length > 5 && lines[0].length <= 115 && !lines[0].endsWith('.')) {
    title = lines[0];
  } else if (plainFullText.length > 0) {
    const abbreviations = ['Sn', 'Prof', 'Dr', 'Av', 'Müh', 'Yard', 'Doc', 'Doç', 'Sayın'];
    let tempDesc = plainFullText;
    abbreviations.forEach((abbr) => {
      tempDesc = tempDesc.replace(new RegExp(`\\b${abbr}\\.\\s`, 'gi'), `${abbr}_DOT_ `);
    });
    const firstSentenceMatch = tempDesc.match(/^[\s\S]*?[.!?]+(?=\s|$)/);
    if (firstSentenceMatch && firstSentenceMatch[0]) {
      title = firstSentenceMatch[0].trim().replace(/_DOT_/g, '.');
    } else {
      title = lines[0] || 'TDMYMB Güncel Duyuru';
    }
  } else {
    title = 'TDMYMB Güncel Gelişmeler';
  }

  if (title.length > 130) {
    title = `${title.slice(0, 127)}...`;
  }

  let tickerTitle = lines[0] || title;
  if (tickerTitle.length < 22 && lines.length > 1) {
    tickerTitle = `${tickerTitle} — ${lines[1]}`;
  }
  if (/^A post from/i.test(tickerTitle)) {
    tickerTitle = 'TDMYMB Yeni Paylaşım';
  }
  if (tickerTitle.length > 140) {
    tickerTitle = `${tickerTitle.slice(0, 137)}...`;
  }

  return { title, tickerTitle };
}

function readCache(key: string): CleanNewsItem[] | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp < CACHE_TTL_MS && Array.isArray(parsed.items) && parsed.items.length > 0) {
      return parsed.items;
    }
  } catch {
    // ignore storage restrictions (e.g. strict privacy mode)
  }
  return null;
}

function writeCache(key: string, items: CleanNewsItem[]): void {
  try {
    sessionStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), items }));
  } catch {
    // ignore
  }
}

export async function fetchPrimaryUnionNews(): Promise<CleanNewsItem[]> {
  const cached = readCache(CACHE_KEY_PRIMARY);
  if (cached) return cached;

  if (inflightPrimaryPromise) return inflightPrimaryPromise;

  inflightPrimaryPromise = (async () => {
    try {
      const response = await fetch(PRIMARY_RSS_FEED);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        const formatted: CleanNewsItem[] = data.items
          .map((item: any, idx: number) => {
            const fullText = stripHtmlToText(item.description || item.content || '');
            const { title, tickerTitle } = buildHeadline(item, fullText);
            const cleanDesc =
              fullText.length > 160 ? `${fullText.slice(0, 157)}...` : fullText || title;

            return {
              id: item.guid || item.link || `news-${idx}`,
              title,
              tickerTitle,
              image: extractImageFromItem(item),
              cleanDesc,
              fullText: fullText || title,
              link: sanitizeExternalUrl(item.link),
              pubDate: item.pubDate,
            };
          })
          .filter((item: CleanNewsItem) => Boolean(item.title));

        if (formatted.length > 0) {
          writeCache(CACHE_KEY_PRIMARY, formatted);
          return formatted;
        }
      }
    } catch (err) {
      console.warn('Primary RSS fetch failed, using fallback announcements:', err);
    } finally {
      inflightPrimaryPromise = null;
    }
    return FALLBACK_NEWS_ITEMS;
  })();

  return inflightPrimaryPromise;
}

export async function fetchSectorPressNews(): Promise<CleanNewsItem[]> {
  const cached = readCache(CACHE_KEY_PRESS);
  if (cached) return cached;

  if (inflightPressPromise) return inflightPressPromise;

  inflightPressPromise = (async () => {
    try {
      const queryUrl = encodeURIComponent(
        'https://news.google.com/rss/search?q="manda+yetiştiriciliği"+OR+"damızlık+manda"&hl=tr&gl=TR&ceid=TR:tr'
      );
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${queryUrl}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        const sorted = [...data.items].sort(
          (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
        );
        const formatted: CleanNewsItem[] = sorted.slice(0, 6).map((item: any, idx: number) => {
          const rawTitle = stripHtmlToText(item.title || '');
          const parts = rawTitle.split(' - ');
          const source =
            item.source || (parts.length > 1 ? parts[parts.length - 1] : 'Google Haberler');
          const cleanHeadline =
            parts.length > 1 ? parts.slice(0, -1).join(' - ') : rawTitle;

          return {
            id: item.guid || item.link || `press-${idx}`,
            title: cleanHeadline || rawTitle,
            tickerTitle: cleanHeadline || rawTitle,
            image: DEFAULT_FALLBACK_IMAGE,
            cleanDesc: source,
            fullText: stripHtmlToText(item.description || ''),
            link: sanitizeExternalUrl(item.link),
            pubDate: item.pubDate,
            source,
          };
        });

        writeCache(CACHE_KEY_PRESS, formatted);
        return formatted;
      }
    } catch (err) {
      console.warn('Press RSS fetch failed:', err);
    } finally {
      inflightPressPromise = null;
    }
    return [];
  })();

  return inflightPressPromise;
}
