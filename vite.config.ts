import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

// Page titles, canonical addresses, structured data and the sitemap are added by scripts/prerender.mjs.
const site = (process.env.SITE_URL ?? 'https://dhruvpoddar.is-a.dev').replace(/\/$/, '');

function seo(): Plugin {
  return {
    name: 'portfolio-seo',
    transformIndexHtml(html, ctx) {
      // Preload the face used by the hero name (the LCP element).
      const hero = Object.keys(ctx.bundle ?? {}).find(file => /instrument-sans-latin-500-normal.*\.woff2$/.test(file));
      if (hero) html = html.replace('</title>', `</title>
    <link rel="preload" href="/${hero}" as="font" type="font/woff2" crossorigin />`);
      return html;
    },
    generateBundle() {
      const robots = `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`;
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
  };
}

const vendor = (id: string) => {
  const path = id.replaceAll('\\', '/');
  if (/node_modules\/(react|react-dom|scheduler)\//.test(path)) return 'react';
  if (/node_modules\/(motion|motion-dom|motion-utils|framer-motion)\//.test(path)) return 'motion';
  if (/node_modules\/react-router/.test(path)) return 'router';
};

export default defineConfig(({ isSsrBuild }) => ({ build: { manifest: !isSsrBuild, rollupOptions: isSsrBuild ? {} : { output: { manualChunks: vendor } } }, plugins: [react(), tailwindcss(), seo()], resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } }, server: { port: 5174 }, preview: { port: 4174 } }));
