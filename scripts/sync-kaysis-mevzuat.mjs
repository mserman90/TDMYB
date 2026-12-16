import fs from 'fs';
import path from 'path';

const KAYSIS_URL = 'https://kms.kaysis.gov.tr/Home/Kurum/24308110?AspxAutoDetectCookieSupport=1';
const OUT_JSON = path.resolve('public/kaysis-mevzuat.json');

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

async function run() {
  const items = [];
  const seen = new Set();

  try {
    const res = await fetch(KAYSIS_URL, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();

    const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match;
    while ((match = linkRegex.exec(html)) !== null) {
      const rawHref = match[1];
      const title = stripHtml(match[2]);
      if (!title || title.length < 15) continue;
      if (!/(Mevzuat|Yönetmelik|Tebliğ|Kanun|Genelge|Yönerge|Detay|Belge)/i.test(rawHref + ' ' + title)) {
        continue;
      }

      const fullUrl = rawHref.startsWith('http')
        ? rawHref
        : `https://kms.kaysis.gov.tr${rawHref.startsWith('/') ? '' : '/'}${rawHref}`;

      if (seen.has(fullUrl)) continue;
      seen.add(fullUrl);

      items.push({
        title,
        url: fullUrl,
      });

      if (items.length >= 250) break;
    }
  } catch (err) {
    console.warn('KAYSİS mevzuat çekme uyarısı:', err.message);
  }

  if (items.length === 0 && fs.existsSync(OUT_JSON)) {
    console.log('Yeni KAYSİS verisi alınamadı, mevcut kaysis-mevzuat.json korunuyor.');
    return;
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    sourceUrl: KAYSIS_URL,
    items,
  };

  fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Başarılı: ${items.length} KAYSİS mevzuat kaydı public/kaysis-mevzuat.json dosyasına yazıldı.`);
}

run().catch((err) => {
  console.error('KAYSİS senkronizasyon hatası:', err);
  process.exit(0);
});
