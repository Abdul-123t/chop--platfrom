import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

function apiOrigin(raw: string | undefined): string {
  try {
    return raw ? new URL(raw.trim()).origin : '';
  } catch {
    return '';
  }
}

export function chopPwaBuildPlugin(apiUrl: string | undefined): Plugin {
  let outDir = 'dist';
  return {
    name: 'chop-pwa-build',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir || 'dist');
    },
    closeBundle() {
      const swPath = path.join(outDir, 'sw.js');
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(swPath) || !fs.existsSync(indexPath)) return;
      const version = crypto
        .createHash('sha256')
        .update(fs.readFileSync(indexPath))
        .update(fs.readFileSync(swPath))
        .digest('hex')
        .slice(0, 12);
      const source = fs
        .readFileSync(swPath, 'utf8')
        .replace('__CHOP_CACHE_VERSION__', version)
        .replace('__CHOP_API_ORIGIN__', apiOrigin(apiUrl));
      fs.writeFileSync(swPath, source, 'utf8');
    },
  };
}
