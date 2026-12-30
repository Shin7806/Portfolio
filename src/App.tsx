import { Component, Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router';
import { Toaster } from 'sonner';
import Home from './home/Home';
import { lazyPage } from './lazyPage';
import { seo } from './data/seo';
import { Nav, Page, useMeta, useTheme } from './ui/Chrome';
import { KeyLink } from './ui/Key';
import { Scroller } from './ui/Scroller';
import { Pointer } from './ui/Pointer';
import { PosterHost, type PosterState } from './ui/PosterViewer';
import { glide, startGlide } from './lib/scroll';
import { arrived } from './lib/load';
import { sheets } from './data/sheets';
import { canMove, enter, findShown, hearBack, keepClicks, land, landed, move, startPlaces, tie, tint } from './lib/move';

const WorkIndex = lazyPage(() => import('./pages/WorkIndex'));
const WorkStory = lazyPage(() => import('./pages/WorkStory'));
const PlayIndex = lazyPage(() => import('./pages/PlayIndex'));
const PlayGame = lazyPage(() => import('./pages/PlayGame'));
const PostersPage = lazyPage(() => import('./pages/PostersPage'));
const Resume = lazyPage(() => import('./pages/ResumePage'));

/** Loads the code of the page at this address, so built HTML is taken over instead of redrawn. */
export function preloadPage(pathname: string) {
  const [first, second] = pathname.split('/').filter(Boolean);
  const page = first === 'work' ? (second ? WorkStory : WorkIndex) : first === 'play' ? (second ? PlayGame : PlayIndex) : first === 'posters' ? PostersPage : first === 'resume' ? Resume : undefined;
  return page?.preload() ?? Promise.resolve();
}

const trim = (path: string) => path.replace(/\/$/, '');
/** Which picture on one page is the larger or smaller self of a picture on the next: a project card and its case study. */
const slugOf = (path: string) => /^\/work\/([^/]+)/.exec(path)?.[1];
const cardOf = (path: string) => { const slug = slugOf(path); return slug ? findShown(`[data-shot="${slug}"]`) : undefined; };
const colour = (slug?: string) => { const sheet = sheets.find(item => item.id === slug); if (sheet) tint(sheet.glow, sheet.bg); };
const posterOf = (id: string) => findShown(`[data-poster="${id}"] img`);

/** Moves between pages. Links, Back links and the browser's own Back and Forward all pass through here, so each gets the right motion. */
function Turn() {
  // The router hands out a new navigate on every page. It is kept in a ref so the listeners, the gliding and the saved places are set up once and last the whole visit.
  const now = useNavigate(), go = useRef(now), { pathname, state } = useLocation(), shown = useRef({ pathname, poster: '', idx: 0 });
  useLayoutEffect(() => { go.current = now; });
  useLayoutEffect(() => { shown.current = { pathname, poster: (state as PosterState | null)?.poster ?? '', idx: (history.state as { idx?: number } | null)?.idx ?? 0 }; }, [pathname, state]);
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a'); if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download') || link.origin !== location.origin) return;
      if (link.dataset.back !== undefined && shown.current.idx > 0) { event.preventDefault(); history.back(); return; }
      const host = link.closest<HTMLElement>('[data-poster]'), poster = host?.dataset.poster;
      if (poster) { event.preventDefault(); const thumb = host!.querySelector('img'), state: PosterState = { poster, slide: Number(host!.dataset.slide ?? 0) }, free = tie('poster', thumb); move('open', () => land(() => void go.current({ pathname: location.pathname, search: location.search, hash: /^\/posters\/?$/.test(location.pathname) ? poster : location.hash }, { state })).then(free)); return; }
      const to = link.pathname + link.search + link.hash;
      if (trim(link.pathname) === trim(location.pathname)) { if (link.hash === location.hash) { event.preventDefault(); const target = link.hash && document.getElementById(decodeURIComponent(link.hash.slice(1))); glide(target || 0); } return; }
      if (!canMove()) return;
      event.preventDefault(); void preloadPage(link.pathname).catch(() => {}).then(() => {
        const slug = slugOf(link.pathname), card = slug ? link.closest<HTMLElement>('[data-shot-in]')?.querySelector<HTMLElement>(`[data-shot="${slug}"]`) ?? null : null, free = tie('shot', card); if (card) document.documentElement.dataset.shot = '';
        move('next', () => land(() => void go.current(to)).then(free)); colour(slug);
      });
    };
    /* Back and Forward. The router hears about it from us, inside the transition, once the old page has been captured. */
    let ours = false; const tell = () => { ours = true; dispatchEvent(new PopStateEvent('popstate', { state: history.state as unknown })); ours = false; };
    const pop = (event: PopStateEvent) => {
      if (ours || !canMove() || event.hasUAVisualTransition) return; const from = shown.current, next = history.state as { idx?: number; usr?: PosterState } | null, forward = (next?.idx ?? 0) > from.idx;
      if (trim(location.pathname) === trim(from.pathname)) { const poster = next?.usr?.poster; if (!from.poster && !poster) return; event.stopImmediatePropagation(); if (poster) tie('poster', posterOf(poster)); move('open', () => land(tell).then(() => { if (poster) return; tie('poster', posterOf(from.poster)); })); return; }
      event.stopImmediatePropagation(); void preloadPage(location.pathname).catch(() => {}).then(() => { if (slugOf(from.pathname)) document.documentElement.dataset.shot = ''; move(forward ? 'next' : 'back', () => land(tell).then(() => { const card = cardOf(from.pathname); if (card) tie('shot', card); else delete document.documentElement.dataset.shot; })); colour(slugOf(from.pathname) ?? slugOf(location.pathname)); });
    };
    /* A page is fetched as soon as it looks like it will be needed: on pointing at a link, and all of them once the first page has settled. */
    const warm = (event: PointerEvent) => { const link = (event.target as Element).closest?.('a'); if (link?.origin === location.origin) void preloadPage(link.pathname).catch(() => {}); };
    document.addEventListener('click', click, true); const deaf = hearBack(pop); document.addEventListener('pointerover', warm, { passive: true }); const idle = window.setTimeout(() => ['/work', '/work/x', '/play', '/play/x', '/posters', '/resume'].forEach(path => void preloadPage(path).catch(() => {})), 1200), stop = startGlide(), forget = startPlaces(), clicks = keepClicks();
    return () => { document.removeEventListener('click', click, true); deaf(); document.removeEventListener('pointerover', warm); clearTimeout(idle); stop(); forget(); clicks(); };
  }, []);
  return null;
}

/** Where the page stands after a change: Back and reload return to the saved spot, a link with a # goes to its target, anything else starts at the top with focus on the heading. */
function PagePosition() {
  useEffect(() => arrived('page'), []);
  const { pathname, hash, key, state } = useLocation(), type = useNavigationType(), previous = useRef<string | null>(null), poster = (state as PosterState | null)?.poster;
  useLayoutEffect(() => {
    const first = previous.current === null, same = previous.current === pathname, place = enter(key + trim(pathname)); previous.current = pathname; let frame = 0, tries = 0;
    const fresh = first && (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate';
    // Pictures and widgets may still be growing the page, so the spot is taken again until it can be reached or the visitor scrolls.
    const hold = (top: number) => { glide(top, true); if (Math.abs(scrollY - top) > 2 && tries++ < 60) frame = requestAnimationFrame(() => hold(top)); }, let_go = () => cancelAnimationFrame(frame);
    const seek = () => { const target = document.getElementById(decodeURIComponent(hash.slice(1))); if (!target) { if (tries++ < 30) frame = requestAnimationFrame(seek); return; } glide(target, !same); target.focus({ preventScroll: true }); };
    if (type === 'POP' && place !== undefined && !fresh) { if (same && !first) { if (Math.abs(place - scrollY) > 4) glide(place); } else hold(place); }
    else if (poster) { /* A poster opens over the page, which stays where it is. */ }
    else if (hash) seek();
    else if (!same && !first) { glide(0, true); const title = document.querySelector('h1'); title?.setAttribute('tabindex', '-1'); title?.focus({ preventScroll: true }); }
    landed(); addEventListener('wheel', let_go, { passive: true, once: true }); addEventListener('touchstart', let_go, { passive: true, once: true });
    return () => { let_go(); removeEventListener('wheel', let_go); removeEventListener('touchstart', let_go); };
  }, [pathname, hash, key, type, poster]);
  return null;
}

function NotFound() {
  useMeta(seo.missing); useTheme();
  return <Page><section className="message"><h1 className="big">This page isn’t here</h1><p className="lead">The address may have changed. Everything is still reachable from the home page.</p><KeyLink to="/" icon="left">Back home</KeyLink></section></Page>;
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <main className="message"><h1 className="mid">The page couldn’t load.</h1><p><a href="/">Reload the site</a> or email <a href="mailto:dhruvp0629@gmail.com">dhruvp0629@gmail.com</a></p></main> : this.props.children; }
}

export default function App() {
  return <Boundary><Suspense fallback={<main className="message" role="status">Loading…</main>}><Nav /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/work" element={<WorkIndex />} />
    <Route path="/work/:slug" element={<WorkStory />} />
    <Route path="/play" element={<PlayIndex />} />
    <Route path="/play/:id" element={<PlayGame />} />
    <Route path="/posters" element={<PostersPage />} />
    <Route path="/resume" element={<Resume />} />
    <Route path="/archive" element={<Navigate to="/posters" replace />} />
    <Route path="/timeline" element={<Navigate to="/#years" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes><i className="wave-a" aria-hidden="true" /><i className="wave-b" aria-hidden="true" /><PosterHost /><PagePosition /><Turn /><Scroller /></Suspense><Toaster position="bottom-center" offset={{ bottom: 28 }} mobileOffset={{ bottom: 96 }} /><Pointer /></Boundary>;
}
