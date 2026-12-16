import fs from 'fs';
import path from 'path';

const ARCHIVE_URL = 'https://www.tarimorman.gov.tr/HaberArsivi';
const OUT_JSON = path.resolve('public/tarim-haber-arsivi.json');

function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTurkishDate(str) {
  const m = String(str || '').match(/(\d{2})\.(\d{2})\.(\d{4})/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return Number.isNaN(d.getTime()) ? null : d;
}

async function run() {
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const items = [];
  const seen = new Set();

  try {
    const res = await fetch(ARCHIVE_URL, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();

    // Extract anchor links to news items
    const linkRegex = /<a[^>]+href=["']([^"']*\/Haber\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match;
    while ((match = linkRegex.exec(html)) !== null) {
      const rawHref = match[1];
      const title = stripHtml(match[2]);
      if (!title || title.length < 12) continue;

      const fullUrl = rawHref.startsWith('http')
        ? rawHref
        : `https://www.tarimorman.gov.tr${rawHref.startsWith('/') ? '' : '/'}${rawHref}`;

      if (seen.has(fullUrl)) continue;
      seen.add(fullUrl);

      // Look around the match for a date dd.MM.yyyy
      const contextSlice = html.slice(Math.max(0, match.index - 250), match.index + match[0].length + 250);
      const dateMatch = contextSlice.match(/(\d{2}\.\d{2}\.\d{4})/);
      const dateStr = dateMatch ? dateMatch[1] : '';
      const parsedDate = parseTurkishDate(dateStr);

      if (parsedDate && parsedDate < oneYearAgo) {
        continue;
      }

      items.push({
        title,
        date: dateStr,
        url: fullUrl,
      });

      if (items.length >= 150) break;
    }
  } catch (err) {
    console.warn('Tarım ve Orman Bakanlığı Haber Arşivi çekme uyarısı:', err.message);
  }

  if (items.length === 0 && fs.existsSync(OUT_JSON)) {
    console.log('Yeni haber alınamadı, mevcut tarim-haber-arsivi.json korunuyor.');
    return;
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    sourceUrl: ARCHIVE_URL,
    items,
  };

  fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Başarılı: ${items.length} bakanlık haberi public/tarim-haber-arsivi.json dosyasına yazıldı.`);
}

run().catch((err) => {
  console.error('Tarım Haber Arşivi hatası:', err);
  process.exit(0);
});
