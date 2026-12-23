import type { Plugin } from 'vite';

export function chopSiteVerificationPlugin(token: string | undefined): Plugin {
  const safe = (token ?? '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  return {
    name: 'chop-google-site-verification',
    transformIndexHtml(html) {
      if (!safe) return html;
      return html.replace('</head>', `    <meta name="google-site-verification" content="${safe}" />\n  </head>`);
    },
  };
}
