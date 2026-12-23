import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {chopPwaBuildPlugin} from './vite/pwaBuildPlugin';
import {chopRouteMetaPagesPlugin} from './vite/routeMetaPagesPlugin';
import {chopSiteVerificationPlugin} from './vite/siteVerificationPlugin';

export default defineConfig(({mode, command}) => {
  const env = {...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env};
  const apiProxy =
    command === 'serve' && env.VITE_API_URL
      ? {
          '/api': {
            target: env.VITE_API_URL.trim().replace(/\/+$/, ''),
            changeOrigin: true,
            secure: true,
          },
        }
      : undefined;
  return {
    plugins: [
      react(),
      tailwindcss(),
      chopRouteMetaPagesPlugin(),
      chopPwaBuildPlugin(env.VITE_API_URL),
      chopSiteVerificationPlugin(env.VITE_GOOGLE_SITE_VERIFICATION),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: apiProxy,
    },
  };
});
