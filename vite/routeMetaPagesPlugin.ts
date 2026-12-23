import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { resolveRouteSeoMetadata, type RouteSeoMetadata } from '../src/marketplace/lib/seo/routeSeo';
import type { AppView } from '../src/marketplace/lib/routes';

export const STATIC_META_ROUTES: { path: string; view: AppView }[] = [
  { path: '/ijebu-ode', view: 'ijebu-ode' },
  { path: '/ijagun', view: 'ijagun' },
  { path: '/about', view: 'about' },
  { path: '/for-vendors', view: 'for-vendors' },
  { path: '/privacy', view: 'privacy' },
  { path: '/terms', view: 'terms' },
];

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function setTag(html: string, pattern: RegExp, replacement: string): string {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `    ${replacement}\n  </head>`);
}

function metaPattern(attr: string, key: string): RegExp {
  return new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);
}

function renderHead(html: string, meta: RouteSeoMetadata): string {
  const title = escapeAttr(meta.title);
  const description = escapeAttr(meta.description);
  let out = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`);
  out = out.replace(/<meta\s+name="description"\s*\n\s*content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`);
  out = setTag(out, metaPattern('name', 'robots'), `<meta name="robots" content="${meta.robots}" />`);
  out = setTag(out, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${meta.canonicalUrl}" />`);
  out = setTag(out, metaPattern('property', 'og:title'), `<meta property="og:title" content="${title}" />`);
  out = setTag(out, metaPattern('property', 'og:description'), `<meta property="og:description" content="${description}" />`);
  out = setTag(out, metaPattern('property', 'og:url'), `<meta property="og:url" content="${meta.canonicalUrl}" />`);
  const ogImage = escapeAttr(meta.ogImage || 'https://chopp.com.ng/chop-logo.jpg');
  const ogImageAlt = escapeAttr(meta.ogImageAlt || 'CHOP official logo');
  out = setTag(out, metaPattern('property', 'og:image'), `<meta property="og:image" content="${ogImage}" />`);
  out = setTag(out, metaPattern('property', 'og:image:alt'), `<meta property="og:image:alt" content="${ogImageAlt}" />`);
  out = setTag(out, metaPattern('name', 'twitter:title'), `<meta name="twitter:title" content="${title}" />`);
  out = setTag(out, metaPattern('name', 'twitter:description'), `<meta name="twitter:description" content="${description}" />`);
  out = setTag(out, metaPattern('name', 'twitter:image'), `<meta name="twitter:image" content="${ogImage}" />`);
  out = setTag(out, metaPattern('name', 'twitter:image:alt'), `<meta name="twitter:image:alt" content="${ogImageAlt}" />`);
  if (meta.structuredData) {
    const json = JSON.stringify(meta.structuredData).replace(/</g, '\\u003c');
    out = out.replace('</head>', `    <script type="application/ld+json" id="chop-dynamic-jsonld">${json}</script>\n  </head>`);
  }
  return out;
}

export function chopRouteMetaPagesPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'chop-route-meta-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir || 'dist');
    },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const base = fs.readFileSync(indexPath, 'utf8');
      for (const route of STATIC_META_ROUTES) {
        const target = path.join(outDir, route.path.slice(1), 'index.html');
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, renderHead(base, resolveRouteSeoMetadata({ activeView: route.view })), 'utf8');
      }
    },
  };
}
