import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

const ROUTES = [
  { urlPath: '/', view: 'marketplace', outFile: path.join(DIST, 'index.html') },
  { urlPath: '/ijebu-ode', view: 'ijebu-ode', outFile: path.join(DIST, 'ijebu-ode', 'index.html') },
  { urlPath: '/ijagun', view: 'ijagun', outFile: path.join(DIST, 'ijagun', 'index.html') },
  { urlPath: '/about', view: 'about', outFile: path.join(DIST, 'about', 'index.html') },
  { urlPath: '/for-vendors', view: 'for-vendors', outFile: path.join(DIST, 'for-vendors', 'index.html') },
];

const memoryStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => memoryStorage.get(k) ?? null,
  setItem: (k, v) => memoryStorage.set(k, String(v)),
  removeItem: (k) => memoryStorage.delete(k),
  clear: () => memoryStorage.clear(),
};
globalThis.sessionStorage = {
  getItem: (k) => memoryStorage.get(`__sess_${k}`) ?? null,
  setItem: (k, v) => memoryStorage.set(`__sess_${k}`, String(v)),
  removeItem: (k) => memoryStorage.delete(`__sess_${k}`),
  clear: () => {},
};

const winMock = {
  location: {
    origin: 'https://chopp.com.ng',
    href: 'https://chopp.com.ng/',
    pathname: '/',
    search: '',
    hash: '',
  },
  history: {
    replaceState: () => {},
    pushState: () => {},
  },
  addEventListener: () => {},
  removeEventListener: () => {},
  scrollTo: () => {},
  matchMedia: () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }),
  navigator: {
    userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    maxTouchPoints: 0,
    onLine: true,
  },
};

globalThis.window = winMock;

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteSeoIntoTemplate(templateHtml, meta, renderedRootHtml) {
  let html = templateHtml;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtmlText(meta.title)}</title>`
  );
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${escapeHtmlAttr(meta.ogType)}" />`
  );
  const ogImg = meta.ogImage || 'https://chopp.com.ng/chop-logo.jpg';
  const ogImgAlt = meta.ogImageAlt || 'CHOP official logo';
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImg)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(ogImgAlt)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImg)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(ogImgAlt)}" />`
  );

  // Remove any previously injected dynamic JSON-LD before adding current route JSON-LD
  html = html.replace(/<script\s+id="chop-dynamic-jsonld"[^>]*>[\s\S]*?<\/script>\s*/g, '');
  if (meta.structuredData) {
    const safeJson = JSON.stringify(meta.structuredData).replace(/</g, '\\u003c');
    html = html.replace(
      '</head>',
      `    <script id="chop-dynamic-jsonld" type="application/ld+json">${safeJson}</script>\n  </head>`
    );
  }

  // Inject rendered React HTML inside <div id="root"></div> cleanly
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', () => `<div id="root">${renderedRootHtml}</div>`);
  } else {
    html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<\/body>)/, () => `<div id="root">${renderedRootHtml}</div>\n  `);
  }

  return html;
}

async function main() {
  const baseHtmlPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(baseHtmlPath)) {
    throw new Error('dist/index.html missing — run vite build before prerender.');
  }
  const templateHtml = fs.readFileSync(baseHtmlPath, 'utf8');

  const vite = await createServer({
    root: ROOT,
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const seoMod = await vite.ssrLoadModule('/src/lib/seo.ts');
    const themeMod = await vite.ssrLoadModule('/src/lib/theme.tsx');
    const storeMod = await vite.ssrLoadModule('/src/lib/store.tsx');
    const appMod = await vite.ssrLoadModule('/src/App.tsx');

    for (const route of ROUTES) {
      memoryStorage.clear();
      winMock.location.pathname = route.urlPath;
      winMock.location.href = `https://chopp.com.ng${route.urlPath}`;

      const renderedRootHtml = renderToString(
        React.createElement(
          themeMod.ThemeProvider,
          null,
          React.createElement(storeMod.StoreProvider, null, React.createElement(appMod.default))
        )
      );

      const meta = seoMod.resolveRouteSeoMetadata({ activeView: route.view });
      const finalHtml = injectRouteSeoIntoTemplate(templateHtml, meta, renderedRootHtml);

      fs.mkdirSync(path.dirname(route.outFile), { recursive: true });
      fs.writeFileSync(route.outFile, finalHtml, 'utf8');
      console.log(`Prerendered ${route.urlPath} -> ${path.relative(ROOT, route.outFile)}`);
    }
  } finally {
    await vite.close();
  }
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
