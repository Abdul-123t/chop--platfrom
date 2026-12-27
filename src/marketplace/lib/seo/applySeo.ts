import type { RouteSeoMetadata } from './routeSeo';
import { OFFICIAL_LOGO_URL } from './site';

const JSON_LD_ID = 'chop-dynamic-jsonld';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function setJsonLd(data: Record<string, unknown> | undefined) {
  const existing = document.getElementById(JSON_LD_ID);
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing ?? document.createElement('script');
  script.id = JSON_LD_ID;
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

export function applySeoHeadMetadata(meta: RouteSeoMetadata): void {
  const ogImage = meta.ogImage || OFFICIAL_LOGO_URL;
  const ogImageAlt = meta.ogImageAlt || 'CHOP official logo';
  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', meta.robots);
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.ogDescription || meta.description);
  setMeta('property', 'og:url', meta.canonicalUrl);
  setMeta('property', 'og:type', meta.ogType);
  setMeta('property', 'og:image', ogImage);
  setMeta('property', 'og:image:alt', ogImageAlt);
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.ogDescription || meta.description);
  setMeta('name', 'twitter:image', ogImage);
  setMeta('name', 'twitter:image:alt', ogImageAlt);
  setCanonical(meta.canonicalUrl);
  setJsonLd(meta.structuredData);
}
