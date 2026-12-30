import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const site = (process.env.SITE_URL ?? 'https://dhruvpoddar.is-a.dev').replace(/\/$/, '');

/** Page titles, structured data and the sitemap are added later by scripts/prerender.mjs. */
function robots(): Plugin {
  return {
    name: 'portfolio-robots',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  build: { manifest: !isSsrBuild, chunkSizeWarningLimit: 900 },
  plugins: [react(), robots()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Pages and the 3D book are prepared when the server starts, so the first click on each is quick in development too.
  server: { port: 5191, strictPort: true, warmup: { clientFiles: ['./src/pages/*.tsx', './src/widgets/*.tsx', './src/fan/fan.ts', './src/games/*.tsx'] } },
  preview: { port: 4191 },
}));
