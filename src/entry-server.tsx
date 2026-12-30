import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import App from './App';
import { profile } from './data/profile';
import { playMeta, seo, siteName, type PageMeta } from './data/seo';
import { toys } from './games/list';
import { stories, storyMeta } from './data/work';

/** Every indexable page. `source` is the lazy page module, whose CSS must be linked in the built HTML. */
export type Page = PageMeta & { path: string; source?: string; updated: string; image: string; data: object[]; /** Left out of the sitemap, so search engines spend their visits on the pages that matter. Still open to them. */ minor?: boolean };

/** Bump a page's date when its content really changes: search engines use it to decide what to fetch again. */
const updated: Record<string, string> = { '/': '2026-12-30', '/work/': '2026-12-30', '/play/': '2026-12-30', '/posters/': '2026-12-30', '/resume/': '2026-12-30' };

export function pages(site: string): Page[] {
  const person = {
    '@type': 'Person', '@id': `${site}/#person`, name: siteName, alternateName: 'Shinchan GFX', url: `${site}/`, description: seo.home.description, jobTitle: profile.role,
    // Several people share this name; the workplace and college tell search engines which one this is.
    worksFor: { '@type': 'Organization', name: 'RadheShyam Laminates', address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' } }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'ASC Degree College' },
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
    knowsAbout: ['Product design', 'UX design', 'Interface design', 'Design systems', '3D modelling', 'Brand identity', 'Front-end development'],
    sameAs: ['https://www.linkedin.com/in/dhruvpoddar/', 'https://github.com/Shin7806', 'https://www.behance.net/shinchangfx', 'https://www.instagram.com/_shinchan_op/'],
  };
  const author = { '@id': person['@id'] };
  const website = { '@type': 'WebSite', '@id': `${site}/#website`, name: siteName, url: `${site}/`, inLanguage: 'en', publisher: author };
  const crumbs = (...trail: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: ([['Home', '/'], ...trail] as [string, string][]).map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: site + path })) });
  const page = (path: string, meta: PageMeta, source: string | undefined, data: object[], image = '/og-image.png', date = updated[path]): Page => ({ path, ...meta, source, data, image, updated: date });
  const base = (type: string, path: string, meta: PageMeta) => ({ '@type': type, '@id': `${site}${path}#page`, url: site + path, name: meta.title, description: meta.description, inLanguage: 'en', isPartOf: { '@id': website['@id'] } });
  return [
    page('/', seo.home, undefined, [website, person, { ...base('ProfilePage', '/', seo.home), mainEntity: author }]),
    page('/work/', seo.work, 'src/pages/WorkIndex.tsx', [website, person, { ...base('CollectionPage', '/work/', seo.work), author, mainEntity: { '@type': 'ItemList', itemListElement: stories.map((story, index) => ({ '@type': 'ListItem', position: index + 1, name: story.title, url: `${site}/work/${story.slug}/` })) } }, crumbs(['Work', '/work/'])]),
    ...stories.map(story => {
      const path = `/work/${story.slug}/`, meta = storyMeta(story), image = `/og/${story.slug}.jpg`;
      return page(path, meta, 'src/pages/WorkStory.tsx', [website, person,
        { ...base('WebPage', path, meta), primaryImageOfPage: site + image, dateModified: story.updated },
        { '@type': 'CreativeWork', name: story.title, headline: `${story.title}: ${story.kind}`, description: story.tagline, url: site + path, image: site + image, author, creator: author, dateModified: story.updated, sameAs: story.link.href },
        crumbs(['Work', '/work/'], [story.title, path])], image, story.updated);
    }),
    page('/play/', seo.play, 'src/pages/PlayIndex.tsx', [website, person, { ...base('CollectionPage', '/play/', seo.play), author }, crumbs(['Playground', '/play/'])]),
    ...toys.map(toy => ({ ...page(`/play/${toy.id}/`, playMeta(toy), 'src/pages/PlayGame.tsx', [website, person, { ...base('WebPage', `/play/${toy.id}/`, playMeta(toy)), author }, crumbs(['Playground', '/play/'], [toy.name, `/play/${toy.id}/`])], '/og-image.png', updated['/play/']), minor: true })),
    page('/posters/', seo.posters, 'src/pages/PostersPage.tsx', [website, person, { ...base('CollectionPage', '/posters/', seo.posters), author }, crumbs(['Posters', '/posters/'])]),
    page('/resume/', seo.resume, 'src/pages/ResumePage.tsx', [website, person, { ...base('ProfilePage', '/resume/', seo.resume), mainEntity: author }, crumbs(['Résumé', '/resume/'])]),
  ];
}
export const missing = seo.missing;

/** The page's full HTML, with lazy pages loaded and nothing streamed in later. */
export async function render(path: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(<StrictMode><StaticRouter location={path}><App /></StaticRouter></StrictMode>, { progressiveChunkSize: Number.MAX_SAFE_INTEGER, onError: error => { throw error; } });
  let html = '';
  for await (const chunk of prelude) html += chunk;
  return html;
}
