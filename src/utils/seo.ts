export interface SeoPayload {
  title: string;
  description: string;
  url: string;
  image?: string;
  keywords?: string;
  jsonLd?: Record<string, any> | Record<string, any>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content?: string) {
  if (!content || typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  if (!url || typeof document === 'undefined') return;
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

export function applyPageSeo(payload: SeoPayload) {
  if (typeof document === 'undefined') return;
  document.title = payload.title;
  upsertMeta('name', 'description', payload.description);
  if (payload.keywords) upsertMeta('name', 'keywords', payload.keywords);
  upsertMeta('property', 'og:title', payload.title);
  upsertMeta('property', 'og:description', payload.description);
  upsertMeta('property', 'og:url', payload.url);
  if (payload.image) upsertMeta('property', 'og:image', payload.image);
  upsertMeta('name', 'twitter:title', payload.title);
  upsertMeta('name', 'twitter:description', payload.description);
  upsertCanonical(payload.url);

  const scriptId = 'dynamic-jsonld';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (payload.jsonLd) {
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(payload.jsonLd);
  } else if (script) {
    script.remove();
  }
}
