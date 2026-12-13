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

function makeShortTitle(fullText) {
  const lines = String(fullText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && !/^(\d+\s*[gsd]|az önce|dün)/i.test(l));

  if (lines.length === 0) return 'TDMYMB Resmi Facebook Duyurusu';
  let title = lines[0];
  if (title.length < 18 && lines.length > 1) {
    title = `${title} — ${lines[1]}`;
  }
  if (title.length > 120) {
    title = `${title.slice(0, 117)}...`;
  }
  return title;
}

async function downloadImage(url, destFile) {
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
  fs.writeFileSync(destFile, buf);
}

async function run() {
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

    // Dismiss optional cookie/login modal if close button exists
    for (const label of ['Kapat', 'Close', 'Decline optional cookies', 'Allow all cookies']) {
      const btn = page.locator(`[aria-label="${label}"], button:has-text("${label}")`).first();
      if ((await btn.count()) > 0 && (await btn.isVisible().catch(() => false))) {
        await btn.click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(800);
      }
    }

    if (page.url().includes('/login')) {
      console.warn('Facebook login duvarına yönlendirdi; mevcut fb-feed.json korunuyor.');
      return;
    }

    // Gently scroll once so the initial 5 posts are rendered in viewport without triggering deep-scroll login wall
    await page.evaluate(() => window.scrollBy(0, 900));
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollBy(0, 900));
    await page.waitForTimeout(1200);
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

        // Extract post message text from the post body, strictly skipping nested comment articles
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

          const txt = (node.innerText || '')
            .replace(/\s*(Daha fazlasını gör|Daha azını gör|See more|See less)\s*$/gi, '')
            .trim();

          if (
            txt.length >= 14 &&
            !/^(Beğen|Yorum Yap|Paylaş|Like|Comment|Share|Tüm ifadeler:|Türkiye Damızlık Manda)/i.test(
              txt
            ) &&
            !/^\d+\s*(beğeni|yorum|paylaşım|görüş)/i.test(txt)
          ) {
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
    const keepFiles = new Set();
    const items = [];

    for (let i = 0; i < rawPosts.length; i++) {
      const p = rawPosts[i];
      const cleanLink = cleanPermalink(p.permalink);
      const idHash = crypto
        .createHash('sha1')
        .update(`${cleanLink}|${p.fullText.slice(0, 80)}`)
        .digest('hex')
        .slice(0, 12);
      const id = `fb-${idHash}`;

      let localImagePath = '';
      if (p.imageUrl) {
        const fileName = `${id}.jpg`;
        const dest = path.join(MEDIA_DIR, fileName);
        try {
          await downloadImage(p.imageUrl, dest);
          localImagePath = `./fb-media/${fileName}`;
          keepFiles.add(fileName);
        } catch (err) {
          console.warn(`Görsel indirilemedi (${id}):`, err.message);
        }
      }

      const fullText = p.fullText || 'TDMYMB Resmi Facebook Paylaşımı';
      const title = makeShortTitle(p.fullText);
      const cleanDesc = fullText.length > 160 ? `${fullText.slice(0, 157)}...` : fullText;

      items.push({
        id,
        title,
        tickerTitle: title,
        image: localImagePath || FALLBACK_IMG,
        cleanDesc,
        fullText,
        link: cleanLink,
        category: 'Facebook Resmi',
        featured: true,
        pubDate: new Date().toISOString(),
        source: 'TDMYMB Facebook',
      });
    }

    for (const f of fs.readdirSync(MEDIA_DIR)) {
      if (f.startsWith('fb-') && !keepFiles.has(f)) {
        fs.rmSync(path.join(MEDIA_DIR, f), { force: true });
      }
    }

    const payload = {
      updatedAt: new Date().toISOString(),
      pageUrl: PAGE_URL,
      items,
    };

    fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
    console.log(`Başarılı: ${items.length} Facebook gönderisi public/fb-feed.json dosyasına yazıldı.`);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('Facebook senkronizasyon hatası:', err);
  process.exit(0);
});
