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
  targetProvince?: string;
}

const DEFAULT_FALLBACK_IMAGE =
  'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4ULDhFIx2x2Y5DZWyxaEBQXTxzPFuBTk_QOeOR4Ducpw3J_pcAC1Cpyiy2eMsoE-kaDWIwLjRGYm5uZ4f2B-rS6jPGnYUeB3g55DoOH1eiaEd94JxmrJlm58IN_Xe4YYYtNwV8YqRhkvfrC7-YF5ycpG33cmWk1V1JA5c34tktljXiTi9GTqacOgWaOk/w1600/thumbs_b_c_8d9a6d4e50b9d3440e3e048efacf7c09.jpg';

export const FALLBACK_NEWS_ITEMS: CleanNewsItem[] = [
  {
    id: 'fallback-1',
    title: 'TDMYMB - Anadolu Mandası Ulusal Islah Çalışmaları',
    tickerTitle: 'TDMYMB - Anadolu Mandası Ulusal Islah Çalışmaları Hız Kesmeden Sürüyor',
    image: DEFAULT_FALLBACK_IMAGE,
    cleanDesc:
      "Türkiye'deki manda gen kaynaklarının korunması ve halk elinde ıslahı çalışmalarımız 25 il birliğimizle devam ediyor.",
    fullText:
      "Türkiye'deki manda gen kaynaklarının korunması, soy kütüğü kayıtlarının güçlendirilmesi ve halk elinde ıslah çalışmaları 25 üye il birliğimizin koordinasyonunda tüm hızıyla devam ediyor.",
    link: '#activities',
  },
  {
    id: 'fallback-2',
    title: 'Manda Yetiştiriciliği Desteklemeleri ve Soy Kütüğü Bilgilendirmesi',
    tickerTitle: 'Anaç Manda ve Malak Destekleme İcmalleri Hakkında Yetiştirici Duyurusu',
    image: 'https://images.unsplash.com/photo-1596733228028-2ce23dcd20ec?auto=format&fit=crop&q=80&w=1200',
    cleanDesc:
      'Soy kütüğüne kayıtlı anaç manda ve malak destekleme ödemeleri ile askı takvimi hakkında bilgilendirme.',
    fullText:
      'Tarım ve Orman Bakanlığı hayvancılık desteklemeleri kapsamında soy kütüğüne kayıtlı anaç manda, malak ve suni tohumlama desteklerinden tam yararlanmak için il birliklerimiz üzerinden kayıt güncellemelerinizi takip edebilirsiniz.',
    link: '#calculator',
  },
  {
    id: 'fallback-3',
    title: 'Yüksek Kaliteli Süt İçin Düzenli Verim Kontrolleri',
    tickerTitle: 'İl Birliklerimiz Koordinasyonunda Süt ve Döl Verimi Kontrolleri Sürüyor',
    image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&q=80&w=1200',
    cleanDesc:
      'Süt verimi ve yağ oranını artırmak için saha ekiplerimizce periyodik ölçümler gerçekleştiriliyor.',
    fullText:
      'Anadolu mandasında laktasyon süt verimi ve kalitesini artırmak için il birliklerimiz bünyesindeki teknik personelimiz tarafından periyodik verim kontrolleri titizlikle yürütülmektedir.',
    link: '#stats',
  },
];

const CACHE_KEY_PRIMARY = 'tdmymb_primary_news_v5';
const CACHE_KEY_PRESS = 'tdmymb_press_news_v2';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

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
  if (trimmed.startsWith('#') || trimmed.startsWith('./') || trimmed.startsWith('/')) {
    return trimmed;
  }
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

export function mapCmsNewsToCleanItems(cmsNews: CmsNewsItem[]): CleanNewsItem[] {
  return cmsNews
    .filter((n) => n.status === 'published' && n.title)
    .map((n) => {
      const fullText = n.content || n.summary || n.title;
      const cleanDesc =
        n.summary || (fullText.length > 160 ? `${fullText.slice(0, 157)}...` : fullText);
      const safeImg = sanitizeExternalUrl(n.imageUrl);
      return {
        id: n.id,
        title: n.title,
        tickerTitle: n.category ? `[${n.category}] ${n.title}` : n.title,
        image: safeImg !== '#' ? safeImg : DEFAULT_FALLBACK_IMAGE,
        videoUrl: n.videoUrl || '',
        category: n.category || 'Haber',
        featured: Boolean(n.featured),
        cleanDesc,
        fullText,
        link: sanitizeExternalUrl(n.externalLink || '#'),
        pubDate: n.publishedAt,
        targetProvince: n.targetProvince || '',
      };
    });
}

function readCache(key: string): CleanNewsItem[] | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      Date.now() - parsed.timestamp < CACHE_TTL_MS &&
      Array.isArray(parsed.items) &&
      parsed.items.length > 0
    ) {
      return parsed.items;
    }
  } catch {
    // ignore storage restrictions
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
      // Load synced official Facebook Page feed (public/fb-feed.json)
      const fbRes = await fetch(`./fb-feed.json?_t=${Math.floor(Date.now() / 60000)}`);
      if (fbRes.ok) {
        const fbJson = await fbRes.json();
        if (Array.isArray(fbJson?.items) && fbJson.items.length > 0) {
          const normalized: CleanNewsItem[] = fbJson.items.map((item: any, idx: number) => ({
            id: item.id || `fb-${idx}`,
            title: item.title || 'TDMYMB Resmi Facebook Duyurusu',
            tickerTitle: item.tickerTitle || item.title || 'TDMYMB Resmi Facebook Duyurusu',
            image: sanitizeExternalUrl(item.image) !== '#' ? item.image : DEFAULT_FALLBACK_IMAGE,
            videoUrl: item.videoUrl || '',
            category: item.category === 'Facebook Resmi' ? '' : item.category || '',
            featured: item.featured !== false,
            cleanDesc: item.cleanDesc || item.fullText || '',
            fullText: item.fullText || item.cleanDesc || '',
            link: sanitizeExternalUrl(item.link),
            pubDate: item.pubDate,
            source: item.source || 'TDMYMB Facebook',
          }));

          writeCache(CACHE_KEY_PRIMARY, normalized);
          return normalized;
        }
      }
    } catch (err) {
      console.warn('Facebook synced feed load failed, using fallback announcements:', err);
    } finally {
      inflightPrimaryPromise = null;
    }

    return FALLBACK_NEWS_ITEMS;
  })();

  return inflightPrimaryPromise;
}

export async function fetchProvinceSocialNews(provinceSlug: string): Promise<CleanNewsItem[]> {
  if (!provinceSlug) return [];
  try {
    const res = await fetch(`./province-social-feed.json?_t=${Math.floor(Date.now() / 60000)}`);
    if (!res.ok) return [];
    const data = await res.json();
    const list = data?.provinces?.[provinceSlug];
    if (!Array.isArray(list)) return [];
    return list.filter((it: any) => it && it.title);
  } catch {
    return [];
  }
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
