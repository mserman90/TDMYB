import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const PAGE_URL = 'https://www.facebook.com/profile.php?id=61586131240211';
const OUT_JSON = path.resolve('public/fb-feed.json');
const MEDIA_DIR = path.resolve('public/fb-media');
const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1700164805522-83b6f272a8cb?auto=format&fit=crop&q=80&w=1200';
const MAX_POSTS = 6;

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    throw new Error(
      'Playwright yüklü değil. Çalıştırmak için: npm i -D playwright veya npx playwright'
    );
  }
}

function cleanPermalink(rawUrl) {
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
    return PAGE_URL;
  }
}

const PLACEHOLDER_TEXT = 'TDMYMB Resmi Facebook Paylaşımı';
const PLACEHOLDER_TITLE = 'TDMYMB Resmi Facebook Duyurusu';

function isMeaningfulText(text) {
  const clean = String(text || '').trim();
  return clean.length >= 20 && clean !== PLACEHOLDER_TEXT;
}

function normalizeTextKey(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 180);
}

function getDedupeKey(item) {
  if (isMeaningfulText(item.fullText)) {
    return `txt:${normalizeTextKey(item.fullText)}`;
  }
  const img = String(item.image || '');
  if (img.startsWith('./fb-media/')) {
    return `img:${path.basename(img)}`;
  }
  return `link:${item.link || item.id}`;
}

function makeShortTitle(fullText) {
  const lines = String(fullText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && !/^(\d+\s*[gsd]|az önce|dün)/i.test(l));

  if (lines.length === 0) return PLACEHOLDER_TITLE;
  let title = lines[0];
  if (title.length < 18 && lines.length > 1) {
    title = `${title} — ${lines[1]}`;
  }
  if (title.length > 120) {
    title = `${title.slice(0, 117)}...`;
  }
  return title;
}

function sha1Hex(input) {
  return crypto.createHash('sha1').update(input).digest('hex');
}

function readValidExistingItems() {
  if (!fs.existsSync(OUT_JSON)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
    if (!Array.isArray(raw?.items)) return [];
    return raw.items.filter((item) => {
      if (!item || !item.id) return false;
      const img = String(item.image || '');
      if (img.startsWith('./fb-media/')) {
        return fs.existsSync(path.join(MEDIA_DIR, path.basename(img)));
      }
      return /^https?:\/\//i.test(img);
    });
  } catch {
    return [];
  }
}

function feedSignature(items) {
  return JSON.stringify(
    items.map((it) => ({
      id: it.id,
      title: it.title,
      fullText: it.fullText,
      image: it.image,
    }))
  );
}

async function downloadImageBuffer(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Referer: 'https://www.facebook.com/',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2000) throw new Error('Image too small');
  return buf;
}

async function dismissOverlays(page) {
  const selectors = [
    '[role="dialog"] [aria-label="Kapat"]',
    '[role="dialog"] [aria-label="Close"]',
    '[aria-label="Kapat"]',
    '[aria-label="Close"]',
    'button:has-text("Kapat")',
    'button:has-text("Close")',
    'button:has-text("Decline optional cookies")',
    'button:has-text("Allow all cookies")',
  ];

  for (const sel of selectors) {
    const btn = page.locator(sel).first();
    if ((await btn.count()) > 0 && (await btn.isVisible().catch(() => false))) {
      await btn.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(500);
    }
  }

  const dialogVisible = await page
    .locator('[role="dialog"]')
    .first()
    .isVisible()
    .catch(() => false);
  if (dialogVisible) {
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(400);
  }
}

async function run() {
  const existingItems = readValidExistingItems();
  const { chromium } = await loadPlaywright();

  const launchOpts = { headless: true };
  if (
    process.platform === 'win32' &&
    fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
  ) {
    launchOpts.executablePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  }

  const browser = await chromium.launch(launchOpts);
  try {
    const context = await browser.newContext({
      locale: 'tr-TR',
      viewport: { width: 1280, height: 1800 },
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    });

    const page = await context.newPage();
    await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(4500);
    await dismissOverlays(page);

    if (page.url().includes('/login')) {
      console.warn('Facebook login duvarına yönlendirdi; mevcut fb-feed.json korunuyor.');
      return;
    }

    // Incrementally scroll up to 5 rounds, closing popups so up to MAX_POSTS+2 top-level articles load
    for (let round = 0; round < 5; round++) {
      const articleCount = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('[role="article"]'));
        return all.filter((art) => !art.parentElement?.closest('[role="article"]')).length;
      });
      if (articleCount >= MAX_POSTS + 2) break;
      await page.evaluate(() => window.scrollBy(0, 1100));
      await page.waitForTimeout(1300);
      await dismissOverlays(page);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);

    // Expand "Daha fazlasını gör" / "See more" buttons inside top-level posts (instant DOM click)
    for (let round = 0; round < 2; round++) {
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('[role="article"] div[role="button"]'));
        for (const b of btns) {
          const t = (b.textContent || '').trim();
          if (t === 'Daha fazlasını gör' || t === 'See more') {
            b.click();
          }
        }
      });
      await page.waitForTimeout(800);
    }

    const rawPosts = await page.evaluate((maxPosts) => {
      // Only select top-level post articles (exclude nested comment [role="article"] nodes!)
      const allArticles = Array.from(document.querySelectorAll('[role="article"]'));
      const topArticles = allArticles.filter(
        (art) => !art.parentElement?.closest('[role="article"]')
      );

      const out = [];
      const seenPermalinks = new Set();

      for (const art of topArticles) {
        if (out.length >= maxPosts) break;

        // Find post permalink (ignore comment_id links)
        const links = Array.from(art.querySelectorAll('a[href]')).map((a) => a.href);
        const permalink =
          links.find(
            (h) =>
              !h.includes('comment_id=') &&
              (h.includes('permalink.php') || h.includes('/posts/') || h.includes('/videos/'))
          ) || 'https://www.facebook.com/profile.php?id=61586131240211';

        if (permalink !== 'https://www.facebook.com/profile.php?id=61586131240211') {
          const baseKey = permalink.split('&__cft__')[0];
          if (seenPermalinks.has(baseKey)) continue;
          seenPermalinks.add(baseKey);
        }

        // Extract post message text from the post body, strictly skipping nested comment articles & author headers
        const primaryMsgs = Array.from(
          art.querySelectorAll('[data-ad-preview="message"], [data-ad-comet-preview="message"]')
        );
        const msgNodes =
          primaryMsgs.length > 0
            ? primaryMsgs
            : Array.from(art.querySelectorAll('div[dir="auto"]'));
        const textParts = [];

        for (const node of msgNodes) {
          if (node.closest('[role="article"]') !== art) continue;
          if (node.closest('form')) continue;
          if (node.closest('h2, h3, h4')) continue;

          const txt = (node.innerText || '')
            .replace(/\s*(Daha fazlasını gör|Daha azını gör|See more|See less)\s*$/gi, '')
            .trim();

          const isUiNoise =
            /^(Beğen|Yorum Yap|Paylaş|Like|Comment|Share|Tüm ifadeler:|En alakalı|Tüm yorumlar|Gönder|Yanıtla)/i.test(
              txt
            ) || /^\d+\s*(beğeni|yorum|paylaşım|görüş)/i.test(txt);

          const isShortPageHeader =
            txt.length < 90 &&
            /^Türkiye Damızlık Manda Yetiştiricileri Merkez Birliği(\s+.*?(güncelledi|paylaştı|ekledi))?$/i.test(
              txt
            );

          if (txt.length >= 14 && !isUiNoise && !isShortPageHeader) {
            const norm = txt.replace(/\s+/g, ' ');
            const isDup = textParts.some((existing) => {
              const eNorm = existing.replace(/\s+/g, ' ');
              return eNorm.includes(norm) || norm.includes(eNorm);
            });
            if (!isDup) {
              textParts.push(txt);
            }
          }
        }

        const fullText = textParts.join('\n').trim();

        // Extract main post photos (exclude nested comments & tiny UI icons)
        const imgs = Array.from(art.querySelectorAll('img'))
          .filter((img) => img.closest('[role="article"]') === art)
          .map((img) => ({
            src: img.src || '',
            w: img.naturalWidth || img.width || 0,
          }))
          .filter(
            (i) =>
              i.src.includes('fbcdn.net') &&
              !i.src.includes('emoji') &&
              !i.src.includes('p50x50') &&
              !i.src.includes('p40x40') &&
              (i.w >= 180 || i.w === 0)
          );

        const hasVideo = Boolean(art.querySelector('video')) || permalink.includes('/videos/');

        if (!fullText && imgs.length === 0) continue;

        out.push({
          permalink,
          fullText,
          imageUrl: imgs[0]?.src || '',
          hasVideo,
        });
      }
      return out;
    }, MAX_POSTS);

    if (!rawPosts || rawPosts.length === 0) {
      console.warn('Facebook gönderisi okunamadı; mevcut fb-feed.json korunuyor.');
      return;
    }

    fs.mkdirSync(MEDIA_DIR, { recursive: true });
    const existingByImg = new Map();
    const existingByText = new Map();
    for (const ex of existingItems) {
      if (String(ex.image || '').startsWith('./fb-media/')) {
        existingByImg.set(path.basename(ex.image), ex);
      }
      if (isMeaningfulText(ex.fullText)) {
        existingByText.set(normalizeTextKey(ex.fullText), ex);
      }
    }

    const freshItems = [];

    for (const p of rawPosts) {
      const cleanLink = cleanPermalink(p.permalink);
      let imgBuffer = null;
      if (p.imageUrl) {
        try {
          imgBuffer = await downloadImageBuffer(p.imageUrl);
        } catch (err) {
          console.warn(`Görsel indirilemedi:`, err.message);
        }
      }

      const rawText = (p.fullText || '').trim();
      const meaningful = isMeaningfulText(rawText);

      // Derive deterministic ID independent of ephemeral Facebook pfbid links
      let id;
      if (meaningful) {
        id = `fb-${sha1Hex(normalizeTextKey(rawText)).slice(0, 12)}`;
      } else if (imgBuffer) {
        id = `fb-${sha1Hex(imgBuffer).slice(0, 12)}`;
      } else {
        id = `fb-${sha1Hex(cleanLink).slice(0, 12)}`;
      }

      let localImagePath = '';
      if (imgBuffer) {
        const fileName = `${id}.jpg`;
        const dest = path.join(MEDIA_DIR, fileName);
        if (!fs.existsSync(dest)) {
          fs.writeFileSync(dest, imgBuffer);
        }
        localImagePath = `./fb-media/${fileName}`;
      }

      // Preserve richer cached text if fresh scrape only got a shared image
      const matchedExisting =
        (meaningful && existingByText.get(normalizeTextKey(rawText))) ||
        (localImagePath && existingByImg.get(path.basename(localImagePath))) ||
        null;

      const resolvedFullText =
        meaningful
          ? rawText
          : matchedExisting && isMeaningfulText(matchedExisting.fullText)
            ? matchedExisting.fullText
            : PLACEHOLDER_TEXT;

      const title =
        meaningful || !matchedExisting || !isMeaningfulText(matchedExisting.fullText)
          ? makeShortTitle(resolvedFullText)
          : matchedExisting.title;
      const cleanDesc =
        resolvedFullText.length > 160
          ? `${resolvedFullText.slice(0, 157)}...`
          : resolvedFullText;

      freshItems.push({
        id,
        title,
        tickerTitle: title,
        image: localImagePath || matchedExisting?.image || FALLBACK_IMG,
        cleanDesc,
        fullText: resolvedFullText,
        link: cleanLink,
        category: '',
        featured: true,
        pubDate: matchedExisting?.pubDate || new Date().toISOString(),
        source: 'TDMYMB Facebook',
      });
    }

    // Merge freshItems first, then non-duplicate valid existingItems up to MAX_POSTS
    const mergedItems = [];
    const seenKeys = new Set();
    for (const candidate of [...freshItems, ...existingItems]) {
      const key = getDedupeKey(candidate);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      mergedItems.push(candidate);
      if (mergedItems.length >= MAX_POSTS) break;
    }

    // Remove only media files no longer referenced by mergedItems
    const keepFiles = new Set(
      mergedItems
        .map((it) => String(it.image || ''))
        .filter((img) => img.startsWith('./fb-media/'))
        .map((img) => path.basename(img))
    );
    for (const f of fs.readdirSync(MEDIA_DIR)) {
      if (f.startsWith('fb-') && !keepFiles.has(f)) {
        fs.rmSync(path.join(MEDIA_DIR, f), { force: true });
      }
    }

    if (feedSignature(mergedItems) === feedSignature(existingItems)) {
      console.log(`Değişiklik yok: ${mergedItems.length} Facebook gönderisi güncel.`);
      return;
    }

    const payload = {
      updatedAt: new Date().toISOString(),
      pageUrl: PAGE_URL,
      items: mergedItems,
    };

    fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
    console.log(
      `Başarılı: ${mergedItems.length} Facebook gönderisi (yeni taranan: ${freshItems.length}) public/fb-feed.json dosyasına yazıldı.`
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('Facebook senkronizasyon hatası:', err);
  process.exit(0);
});
