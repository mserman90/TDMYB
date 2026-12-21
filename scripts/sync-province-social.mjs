import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const PROFILES_PATH = path.resolve('src/data/provinceProfiles.ts');
const OUT_JSON = path.resolve('public/province-social-feed.json');
const MEDIA_DIR = path.resolve('public/fb-media');
const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1700164805522-83b6f272a8cb?auto=format&fit=crop&q=80&w=1200';
const MAX_POSTS_PER_PROVINCE = 5;

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    throw new Error(
      'Playwright yüklü değil. Çalıştırmak için: npm i -D playwright veya npx playwright'
    );
  }
}

function sha1Hex(input) {
  return crypto.createHash('sha1').update(input).digest('hex');
}

function normalizeTextKey(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 180);
}

function makeShortTitle(fullText, fallbackTitle) {
  const lines = String(fullText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && !/^(\d+\s*[gsd]|az önce|dün)/i.test(l));

  if (lines.length === 0) return fallbackTitle;
  let title = lines[0];
  if (title.length < 18 && lines.length > 1) {
    title = `${title} — ${lines[1]}`;
  }
  if (title.length > 120) {
    title = `${title.slice(0, 117)}...`;
  }
  return title;
}

function cleanPermalink(rawUrl, fallbackUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.pathname.includes('permalink.php')) {
      const storyFbid = u.searchParams.get('story_fbid');
      const id = u.searchParams.get('id');
      if (storyFbid && id) {
        return `https://www.facebook.com/permalink.php?story_fbid=${encodeURIComponent(storyFbid)}&id=${encodeURIComponent(id)}`;
      }
    }
    u.searchParams.delete('__tn__');
    for (const k of [...u.searchParams.keys()]) {
      if (k.startsWith('__cft__')) u.searchParams.delete(k);
    }
    return u.toString();
  } catch {
    return fallbackUrl;
  }
}

function parseProvinceSocialAccounts() {
  if (!fs.existsSync(PROFILES_PATH)) return [];
  const src = fs.readFileSync(PROFILES_PATH, 'utf8');
  const results = [];
  // Match top-level keys inside DEFAULT_PROVINCE_PROFILES: { diyarbakir: { ... }, sivas: { ... }, tokat: { ... } }
  const blockRegex = /^\s{2}([a-z0-9-]+):\s*\{([\s\S]*?)^\s{2}\},/gm;
  let match;
  while ((match = blockRegex.exec(src)) !== null) {
    const slug = match[1];
    const body = match[2];
    const fbMatch = body.match(/facebookUrl:\s*['"]([^'"]+)['"]/);
    const igMatch = body.match(/instagramUrl:\s*['"]([^'"]+)['"]/);
    const webMatch = body.match(/websiteUrl:\s*['"]([^'"]+)['"]/);
    if (fbMatch || igMatch || webMatch) {
      results.push({
        slug,
        facebookUrl: fbMatch ? fbMatch[1] : undefined,
        instagramUrl: igMatch ? igMatch[1] : undefined,
        websiteUrl: webMatch ? webMatch[1] : undefined,
      });
    }
  }
  return results;
}

function decodeHtmlEntities(input) {
  return String(input || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return '';
      }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch {
        return '';
      }
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rsquo;/gi, '’')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”');
}

function htmlToPlainText(html) {
  return decodeHtmlEntities(
    String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function readExistingFeed() {
  if (!fs.existsSync(OUT_JSON)) return { updatedAt: '', provinces: {} };
  try {
    const raw = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
    if (raw && typeof raw.provinces === 'object') return raw;
  } catch {
    // ignore
  }
  return { updatedAt: '', provinces: {} };
}

async function downloadMedia(context, imgUrl, filePrefix) {
  if (!imgUrl || !imgUrl.startsWith('http')) return '';
  try {
    const res = await context.request.get(imgUrl, { timeout: 15000 });
    if (!res.ok()) return '';
    const ct = res.headers()['content-type'] || '';
    if (!ct.includes('image')) return '';
    const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
    const fileName = `${filePrefix}-${sha1Hex(imgUrl).slice(0, 12)}.${ext}`;
    const outPath = path.join(MEDIA_DIR, fileName);
    const buf = await res.body();
    if (buf.length < 2000) return '';
    fs.writeFileSync(outPath, buf);
    return `./fb-media/${fileName}`;
  } catch {
    return '';
  }
}

async function scrapeFacebookPage(context, slug, fbUrl) {
  const page = await context.newPage();
  const items = [];
  try {
    await page.goto(fbUrl, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await page.waitForTimeout(3500);

    // Dismiss login modal if present
    try {
      const closeBtn = page.locator('[aria-label="Close"], [aria-label="Kapat"]').first();
      if (await closeBtn.isVisible({ timeout: 2000 })) await closeBtn.click();
    } catch {
      // ignore
    }

    for (let s = 0; s < 4; s++) {
      await page.evaluate(() => window.scrollBy(0, 1200));
      await page.waitForTimeout(1400);
      try {
        const closeBtn = page.locator('[role="dialog"] [aria-label="Close"], [role="dialog"] [aria-label="Kapat"]').first();
        if (await closeBtn.isVisible({ timeout: 500 })) await closeBtn.click();
      } catch {
        // ignore
      }
    }

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('div[role="button"]')).filter((b) =>
        /(Daha fazlası|Daha fazlasını gör|See more)/i.test((b.innerText || '').trim())
      );
      for (const b of btns.slice(0, 8)) {
        try {
          b.click();
        } catch {}
      }
    });
    await page.waitForTimeout(1000);

    const rawPosts = await page.evaluate(() => {
      const msgNodes = Array.from(
        document.querySelectorAll('[data-ad-preview="message"], [data-ad-comet-preview="message"]')
      );
      const out = [];
      const seen = new Set();

      for (const msg of msgNodes) {
        const text = (msg.innerText || '').replace(/\s*Daha azını gör\s*$/i, '').trim();
        if (!text || text.length < 25) continue;
        const key = text.slice(0, 80).toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);

        let container = msg.closest('[aria-posinset]') || msg.closest('[role="article"]');
        if (!container) {
          let p = msg.parentElement;
          for (let d = 0; d < 10 && p; d++) {
            if (p.querySelectorAll('img').length >= 2) {
              container = p;
              break;
            }
            p = p.parentElement;
          }
        }

        let image = '';
        let link = '';
        if (container) {
          const imgs = Array.from(container.querySelectorAll('img'))
            .map((img) => ({
              src: img.src || '',
              w: img.naturalWidth || img.width || 0,
              h: img.naturalHeight || img.height || 0,
            }))
            .filter((i) => i.src.startsWith('https://scontent') && (i.w >= 200 || i.w === 0));
          image = imgs[0]?.src || '';
          const linkEl = container.querySelector(
            'a[href*="/posts/"], a[href*="permalink.php"], a[href*="/photo"], a[href*="/videos/"], a[href*="story_fbid"]'
          );
          link = linkEl ? linkEl.href : '';
        }

        out.push({ text, image, link });
        if (out.length >= 5) break;
      }

      if (out.length > 0) return out;

      // Fallback to article/posinset extraction if message selector yielded nothing
      const articles = Array.from(document.querySelectorAll('[aria-posinset], [role="article"]')).filter(
        (art) => !art.parentElement?.closest('[role="article"]')
      );
      return articles.slice(0, 5).map((art) => {
        const text = (art.innerText || '').trim();
        const imgs = Array.from(art.querySelectorAll('img'))
          .map((img) => ({
            src: img.src || '',
            w: img.naturalWidth || img.width || 0,
            h: img.naturalHeight || img.height || 0,
          }))
          .filter((i) => i.src.startsWith('http') && !i.src.includes('emoji') && (i.w >= 120 || i.w === 0));
        const linkEl = art.querySelector(
          'a[href*="/posts/"], a[href*="permalink.php"], a[href*="/photo"], a[href*="/videos/"]'
        );
        return {
          text,
          image: imgs[0]?.src || '',
          link: linkEl ? linkEl.href : '',
        };
      });
    });

    for (const post of rawPosts) {
      if (!post.text || post.text.length < 20) continue;
      const localImg = await downloadMedia(context, post.image, `prov-${slug}-fb`);
      const link = cleanPermalink(post.link, fbUrl);
      const id = `prov-${slug}-fb-${sha1Hex(normalizeTextKey(post.text) + link).slice(0, 12)}`;
      items.push({
        id,
        title: makeShortTitle(post.text, `${slug.toUpperCase()} Facebook Duyurusu`),
        summary: post.text.slice(0, 260),
        fullText: post.text,
        source: `${slug.toLocaleUpperCase('tr-TR')} Birliği (Facebook)`,
        link,
        image: localImg || FALLBACK_IMG,
        date: new Date().toISOString().slice(0, 10),
        targetProvince: slug,
        featured: true,
      });
    }
  } catch (err) {
    console.warn(`[${slug}] Facebook tarama uyarısı:`, err.message);
  } finally {
    await page.close();
  }
  return items;
}

async function scrapeInstagramProfile(context, slug, igUrl) {
  const page = await context.newPage();
  const items = [];
  try {
    await page.goto(igUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3500);

    // Try dismissing cookie/login overlays if present
    for (const label of ['Allow all cookies', 'Tüm çerezlere izin ver', 'Close', 'Kapat']) {
      try {
        const btn = page.getByRole('button', { name: label }).first();
        if (await btn.isVisible({ timeout: 600 })) {
          await btn.click({ timeout: 1000 });
          await page.waitForTimeout(600);
        }
      } catch {
        // ignore
      }
    }

    const rawPosts = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]'));
      return links.slice(0, 6).map((a) => {
        const img = a.querySelector('img');
        return {
          link: a.href,
          alt: (img?.alt || '').trim(),
          image: img?.src || '',
        };
      });
    });

    console.log(`[${slug}] Instagram tarama: ${rawPosts.length} gönderi bağlantısı (url: ${page.url()})`);

    for (const post of rawPosts) {
      if (!post.image) continue;
      const localImg = await downloadMedia(context, post.image, `prov-${slug}-ig`);
      const text = post.alt || `${slug.toLocaleUpperCase('tr-TR')} Birliği Instagram Paylaşımı`;
      const id = `prov-${slug}-ig-${sha1Hex(post.link).slice(0, 12)}`;
      items.push({
        id,
        title: makeShortTitle(text, `${slug.toLocaleUpperCase('tr-TR')} Instagram Duyurusu`),
        summary: text.slice(0, 260),
        fullText: text,
        source: `${slug.toLocaleUpperCase('tr-TR')} Birliği (Instagram)`,
        link: post.link || igUrl,
        image: localImg || FALLBACK_IMG,
        date: new Date().toISOString().slice(0, 10),
        targetProvince: slug,
        featured: true,
      });
    }
  } catch (err) {
    console.warn(`[${slug}] Instagram tarama uyarısı:`, err.message);
  } finally {
    await page.close();
  }
  return items;
}

async function scrapeWordPressPosts(context, slug, websiteUrl) {
  const items = [];
  if (!websiteUrl) return items;

  let origin = '';
  try {
    const normalized = /^https?:\/\//i.test(websiteUrl) ? websiteUrl : `https://${websiteUrl}`;
    origin = new URL(normalized).origin;
  } catch {
    return items;
  }

  const endpoint = `${origin}/wp-json/wp/v2/posts?per_page=8&_embed`;
  try {
    const res = await context.request.get(endpoint, {
      timeout: 15000,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok()) {
      console.log(`[${slug}] WordPress REST yanıtı (${endpoint}): HTTP ${res.status()}`);
      return items;
    }

    const posts = await res.json();
    if (!Array.isArray(posts) || posts.length === 0) return items;

    const seenBodyIndex = new Map();
    for (const post of posts) {
      const rawTitle = htmlToPlainText(post?.title?.rendered || '')
        .replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\s]+/u, '')
        .trim();
      const fullText = htmlToPlainText(post?.content?.rendered || post?.excerpt?.rendered || '');
      if (!rawTitle || fullText.length < 20) continue;

      const bodyKey = normalizeTextKey(fullText);
      const existingIdx = bodyKey ? seenBodyIndex.get(bodyKey) : undefined;
      if (existingIdx !== undefined) {
        // Prefer cleaner title if a duplicate draft ended with " 1"
        if (items[existingIdx].title.startsWith(rawTitle) && rawTitle.length < items[existingIdx].title.length) {
          items[existingIdx].title = rawTitle;
          items[existingIdx].link = String(post?.link || items[existingIdx].link);
        }
        continue;
      }

      const featuredUrl =
        post?._embedded?.['wp:featuredmedia']?.[0]?.source_url ||
        (String(post?.content?.rendered || '').match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i)?.[1] || '');
      const localImg = featuredUrl ? await downloadMedia(context, featuredUrl, `prov-${slug}-wp`) : '';

      const excerptText = htmlToPlainText(post?.excerpt?.rendered || '') || fullText;
      const summary = excerptText.replace(/\s+/g, ' ').slice(0, 260);
      const link = String(post?.link || origin);
      const date = String(post?.date || '').slice(0, 10) || new Date().toISOString().slice(0, 10);
      const id = `prov-${slug}-wp-${post?.id || sha1Hex(link).slice(0, 12)}`;

      if (bodyKey) seenBodyIndex.set(bodyKey, items.length);
      items.push({
        id,
        title: rawTitle,
        summary,
        fullText,
        source: `${slug.toLocaleUpperCase('tr-TR')} Birliği (Web Sitesi)`,
        link,
        image: localImg || featuredUrl || FALLBACK_IMG,
        date,
        targetProvince: slug,
        featured: true,
      });

      if (items.length >= MAX_POSTS_PER_PROVINCE) break;
    }

    console.log(`[${slug}] WordPress REST senkronizasyonu: ${items.length} gönderi.`);
  } catch (err) {
    console.warn(`[${slug}] WordPress REST uyarısı:`, err.message);
  }

  return items;
}

async function run() {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  const accounts = parseProvinceSocialAccounts();
  if (accounts.length === 0) {
    console.log('İl birliği sosyal medya hesabı bulunamadı.');
    return;
  }

  const existing = readExistingFeed();
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const context = await browser.newContext({
      locale: 'tr-TR',
      viewport: { width: 1366, height: 900 },
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    });

    const nextProvinces = { ...(existing.provinces || {}) };

    for (const acc of accounts) {
      const fresh = [];
      if (acc.facebookUrl) {
        fresh.push(...(await scrapeFacebookPage(context, acc.slug, acc.facebookUrl)));
      }
      if (acc.instagramUrl) {
        fresh.push(...(await scrapeInstagramProfile(context, acc.slug, acc.instagramUrl)));
      }
      if (acc.websiteUrl) {
        fresh.push(...(await scrapeWordPressPosts(context, acc.slug, acc.websiteUrl)));
      }

      const prevList = Array.isArray(nextProvinces[acc.slug]) ? nextProvinces[acc.slug] : [];
      const validPrev = prevList.filter((it) => {
        const img = String(it?.image || '');
        if (img.startsWith('./fb-media/')) {
          return fs.existsSync(path.join(MEDIA_DIR, path.basename(img)));
        }
        return Boolean(it?.id);
      });

      const merged = [];
      const seen = new Set();
      for (const item of [...fresh, ...validPrev]) {
        const key = normalizeTextKey(item.fullText || item.title) || item.link || item.id;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
        if (merged.length >= MAX_POSTS_PER_PROVINCE) break;
      }

      if (merged.length > 0) {
        nextProvinces[acc.slug] = merged;
      }
      console.log(`[${acc.slug}] Senkronize edildi: ${merged.length} gönderi (yeni: ${fresh.length}).`);
    }

    const payload = {
      updatedAt: new Date().toISOString(),
      provinces: nextProvinces,
    };

    fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
    console.log('public/province-social-feed.json güncellendi.');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('İl birliği sosyal medya senkronizasyon hatası:', err);
  process.exit(0);
});
