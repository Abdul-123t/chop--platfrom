import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function chopPwaBuildPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'chop-pwa-build',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    closeBundle() {
      const distPath = path.resolve(process.cwd(), outDir);
      const swPath = path.join(distPath, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const precacheUrls = new Set<string>([
        '/offline.html',
        '/manifest.webmanifest',
        '/chop-logo.png',
        '/chop-logo.jpg',
        '/favicon.ico',
        '/icons/favicon-16x16.png',
        '/icons/favicon-32x32.png',
        '/icons/apple-touch-icon.png',
        '/icons/icon-192x192.png',
        '/icons/icon-512x512.png',
        '/icons/icon-maskable-512x512.png',
      ]);

      const assetsDir = path.join(distPath, 'assets');
      if (fs.existsSync(assetsDir)) {
        const walk = (dir: string) => {
          for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
              walk(fullPath);
            } else if (/\.(js|css)$/.test(entry.name)) {
              const rel = path.relative(distPath, fullPath).split(path.sep).join('/');
              precacheUrls.add(`/${rel}`);
            }
          }
        };
        walk(assetsDir);
      }

      const sortedUrls = Array.from(precacheUrls).sort();
      const hashInput = sortedUrls.join('|') + '|' + (
        fs.existsSync(path.join(distPath, 'offline.html'))
          ? fs.readFileSync(path.join(distPath, 'offline.html'), 'utf8').length
          : 0
      );
      const version = crypto.createHash('sha256').update(hashInput).digest('hex').slice(0, 12);

      let swSource = fs.readFileSync(swPath, 'utf8');
      swSource = swSource.replace('__CHOP_CACHE_VERSION__', version);
      swSource = swSource.replace(
        /const PRECACHE_URLS = \/\*__CHOP_PRECACHE_URLS__\*\/ \[[\s\S]*?\];/,
        `const PRECACHE_URLS = ${JSON.stringify(sortedUrls, null, 2)};`
      );
      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

function chopGoogleVerificationPlugin(): Plugin {
  return {
    name: 'chop-google-site-verification',
    transformIndexHtml(html) {
      const token = (process.env.VITE_GOOGLE_SITE_VERIFICATION || '').trim();
      if (!token) return html;
      const safeToken = token.replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeToken) return html;
      return html.replace(
        '</head>',
        `    <meta name="google-site-verification" content="${safeToken}" />\n  </head>`
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    chopPwaBuildPlugin(),
    chopGoogleVerificationPlugin(),
  ],
  server: {
    port: 5173,
    host: true,
  },
});
