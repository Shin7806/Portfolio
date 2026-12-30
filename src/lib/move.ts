import { flushSync } from 'react-dom';
import { slide, slides, splash } from './splash';
import { get, reducedMotion, resolveTheme, set, type Saved } from '../state/store';

/** How one view gives way to another: `next` rises as a wave, `back` pours down from the top, `open` grows a picture into its viewer, `theme` is one soft shape sweeping across from the top right. The shapes are in splash.ts, the rest of the motion in base.css under "Moving between views". */
export type Kind = 'next' | 'back' | 'open' | 'theme';
let running: ViewTransition | null = null;
const waiting: (() => void)[] = [];
/** Resolves once no page is on the move: heavy work waits for this, so the motion has the computer to itself. */
export const still = () => new Promise<void>(resolve => { if (running) waiting.push(resolve); else resolve(); });
export const canMove = () => typeof document.startViewTransition === 'function' && !reducedMotion();

/** Gives the next wave a project's own two colours instead of the site's. */
export function tint(first: string, second: string) { const { style } = document.documentElement; style.setProperty('--wave-a', first); style.setProperty('--wave-b', second); }

/** Changes the page with motion. A new change cuts the last one short, so quick clicks are never kept waiting. */
export function move(kind: Kind, update: () => void | Promise<void>) {
  if (!canMove()) { void update(); return; }
  const root = document.documentElement; running?.skipTransition(); root.dataset.turn = kind;
  const mine = running = document.startViewTransition(update);
  mine.ready.then(() => { if (kind === 'theme') splash('sweep', 860, 0.055); else if (kind !== 'open' && slides()) slide(kind === 'back'); else if (kind !== 'open') splash(kind === 'back' ? 'fall' : 'rise', 640, 0.13); }).catch(() => {}); mine.updateCallbackDone.catch(() => {});
  void mine.finished.catch(() => {}).then(() => { if (running !== mine) return; running = null; delete root.dataset.turn; delete root.dataset.shot; root.style.removeProperty('--wave-a'); root.style.removeProperty('--wave-b'); root.style.removeProperty('--shape-a'); root.style.removeProperty('--shape-b'); waiting.splice(0).forEach(go => go()); named.forEach(node => { node.style.viewTransitionName = ''; }); named.clear(); });
}

const named = new Set<HTMLElement>(), onScreen = (node: Element) => { const box = node.getBoundingClientRect(); return box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth && getComputedStyle(node).visibility !== 'hidden'; };
/** Ties a picture on this page to its larger self on the next one. Returns a function that unties it. */
export function tie(name: 'shot' | 'poster', node: HTMLElement | null | undefined) {
  if (!node || !onScreen(node)) return () => {};
  node.style.viewTransitionName = name; named.add(node); return () => { node.style.viewTransitionName = ''; named.delete(node); };
}
export const findShown = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)].find(onScreen);

/* Landing: a page change is finished once the new page is drawn, scrolled to its place and done setting itself up. The two turns let React run the page's effects while the picture is held, not during the motion. */
let done: (() => void) | null = null;
export const landed = () => { done?.(); };
export const land = (go: () => void) => new Promise<void>(resolve => { done?.(); const late = window.setTimeout(() => done?.(), 900); done = () => { clearTimeout(late); done = null; setTimeout(() => setTimeout(resolve)); }; go(); });

/* Places: how far down each page in this tab's history was scrolled, so Back returns to the same spot. */
const KEY = 'portfolio.places';
let places: Record<string, number> = {}, here = '';
// Read at once: the first page asks for its place before anything else has started.
if (typeof window !== 'undefined') { history.scrollRestoration = 'manual'; try { places = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, number>; } catch { /* Blocked storage: Back still works within this visit. */ } }
/* Back and Forward have to reach us before the router, which would change the page at once and leave nothing to animate from. Listening from the moment this file loads puts us first in line. */
let onPop: ((event: PopStateEvent) => void) | null = null;
if (typeof window !== 'undefined') addEventListener('popstate', event => onPop?.(event), true);
export function hearBack(listener: (event: PopStateEvent) => void) { onPop = listener; return () => { if (onPop === listener) onPop = null; }; }

export function startPlaces() {
  const note = () => { if (here) places[here] = Math.round(scrollY); }, keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(places).slice(-60)))); } catch { /* Same as above. */ } };
  addEventListener('scroll', note, { passive: true }); addEventListener('pagehide', keep);
  return () => { removeEventListener('scroll', note); removeEventListener('pagehide', keep); };
}
export function enter(key: string) { here = key; return places[key] as number | undefined; }

/** While a page is moving the browser sends every press to the page as a whole, so a quick click would be lost. This ends the motion at the press and hands the click to whatever is under it. */
export function keepClicks() {
  const root = document.documentElement; let cut = false;
  const down = (event: PointerEvent) => { cut = !!running && event.target === root; if (cut) running!.skipTransition(); };
  const click = (event: MouseEvent) => { if (!cut || event.target !== root) return; cut = false; event.stopPropagation(); (document.elementFromPoint(event.clientX, event.clientY)?.closest('a, button, label, [role="button"]') as HTMLElement | null)?.click(); };
  document.addEventListener('pointerdown', down, true); document.addEventListener('click', click, true);
  return () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('click', click, true); };
}

/** Sets the light. */
export function setTheme(pick: Saved['theme']) {
  const root = document.documentElement, next = resolveTheme(pick), apply = () => { flushSync(() => set({ theme: pick })); root.dataset.theme = next; };
  if (next === root.dataset.theme) apply(); else move('theme', apply);
}
export const flipTheme = () => { const next = resolveTheme(get().theme) === 'light' ? 'dark' : 'light'; setTheme(next); return next; };
