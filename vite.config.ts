import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {chopPwaBuildPlugin} from './vite/pwaBuildPlugin';
import {chopRouteMetaPagesPlugin} from './vite/routeMetaPagesPlugin';
import {chopSiteVerificationPlugin} from './vite/siteVerificationPlugin';

export default defineConfig(({mode}) => {
  const env = {...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env};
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
    },
  };
});
