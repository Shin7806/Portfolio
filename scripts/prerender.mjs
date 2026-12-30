// Second half of `npm run build`: turns the built app shell into one complete HTML file per page, so crawlers and
// link previews get the text, links and images without running JavaScript. Also writes sitemap.xml and 404.html.
// SITE_URL sets the absolute address (the deploy workflow passes it).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const site = (process.env.SITE_URL ?? 'https://dhruvpoddar.is-a.dev').replace(/\/$/, '');
const out = 'dist', temp = 'node_modules/.prerender';
await build({ logLevel: 'error', build: { ssr: 'src/entry-server.tsx', outDir: temp, emptyOutDir: true, manifest: false, copyPublicDir: false, rollupOptions: { output: { entryFileNames: 'server.mjs' } } } });
const { pages, missing, render } = await import(pathToFileURL(path.resolve(temp, 'server.mjs')).href);

const shell = fs.readFileSync(`${out}/index.html`, 'utf8');
const manifest = JSON.parse(fs.readFileSync(`${out}/.vite/manifest.json`, 'utf8'));
const attr = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Styles of a lazy page and everything it imports, minus what the shell already links. */
function styles(source, seen = new Set()) {
  if (!source || seen.has(source)) return [];
  seen.add(source);
  const chunk = manifest[source];
  if (!chunk) throw new Error(`Not in the build: ${source}`);
  return [...new Set([...(chunk.imports ?? []).flatMap(name => styles(name, seen)), ...(chunk.css ?? [])])].filter(file => !shell.includes(file));
}

function head({ title, description, path: route, image, data, source }) {
  const put = (html, pattern, value) => { if (!pattern.test(html)) throw new Error(`Missing ${pattern}`); pattern.lastIndex = 0; return html.replace(pattern, (_, a, b) => a + attr(value) + b); };
  let html = put(shell, /(<title>)[^<]*(<\/title>)/, title);
  html = put(html, /(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g, description);
  html = put(html, /(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, title);
  const url = site + route, own = image !== '/og-image.png';
  if (own) html = put(html, /(<meta property="og:image:alt" content=")[^"]*(")/, title);
  const links = [
    `<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${site}${image}" />`, `<meta name="twitter:image" content="${site}${image}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    ...styles(source).map(file => `<link rel="stylesheet" crossorigin href="/${file}">`),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(/</g, '\\u003c')}</script>`,
  ];
  return html.replace('</head>', () => `  ${links.join('\n    ')}\n  </head>`);
}

const all = pages(site);
const routes = new Set(all.map(page => page.path.replace(/\/$/, '')).filter(Boolean));
const entries = await Promise.all(all.map(async page => {
  // Link straight to the address that answers 200: GitHub Pages redirects /work to /work/.
  const body = (await render(page.path)).replace(/href="(\/[^"#?]*)([#?][^"]*)?"/g, (whole, to, rest = '') => routes.has(to) ? `href="${to}/${rest}"` : whole);
  if (!/<h1\b/.test(body) || /Loading…|<template|This page isn’t here/.test(body)) throw new Error(`${page.path} did not render in full`);
  const file = path.join(out, page.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, head(page).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`));
  if (page.minor) return '';
  const images = [...new Set([...body.matchAll(/<img\b[^>]*?\ssrc="(\/(?:work|archive|projects)\/[^"]+)"/g)].map(match => match[1]))];
  return `  <url>\n    <loc>${site}${page.path}</loc>\n    <lastmod>${page.updated}</lastmod>\n${images.map(src => `    <image:image><image:loc>${site}${src}</image:loc></image:image>\n`).join('')}  </url>`;
}));
fs.writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.filter(Boolean).join('\n')}\n</urlset>\n`);

// Addresses of the older site that search engines still know. GitHub Pages has no redirect rules, so each gets a page that forwards.
for (const [from, to] of [['archive', '/posters/'], ['timeline', '/#years']]) {
  fs.mkdirSync(`${out}/${from}`, { recursive: true });
  fs.writeFileSync(`${out}/${from}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${site}${to.split('#')[0]}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><a href="${to}">This page has moved</a></body></html>\n`);
}

// Unknown addresses: the app draws its own "not here" page, and search engines are told not to keep it.
fs.writeFileSync(`${out}/404.html`, shell
  .replace(/<title>[^<]*<\/title>/, `<title>${attr(missing.title)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*(")/, (_, a, b) => a + attr(missing.description) + b)
  .replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>'));
fs.rmSync(`${out}/.vite`, { recursive: true, force: true });
fs.rmSync(temp, { recursive: true, force: true });
console.log(`prerendered ${all.length} pages for ${site}`);
