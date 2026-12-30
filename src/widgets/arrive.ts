import { flushSync } from 'react-dom';
import { glide } from '../lib/scroll';
import { reducedMotion } from '../state/store';

const OUT = 'cubic-bezier(.2, .8, .2, 1)', tiles = (board: HTMLElement) => [...board.querySelectorAll<HTMLElement>('.tiles > .tile')], find = (board: HTMLElement, kind: string) => board.querySelector<HTMLElement>(`.tiles > .tile[data-kind="${kind}"]`);
/** The box that scrolls around a widget: the drawer when the board is in it, otherwise the page. */
function scroller(node: HTMLElement) { for (let box = node.parentElement; box && box !== document.body; box = box.parentElement) if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box; return null; }

/** Where a widget stands at its full size, even while it is still small. */
const place = (node: HTMLElement) => { const now = node.getBoundingClientRect(), height = node.offsetHeight, top = now.top + (now.height - height) / 2; return { top, bottom: top + height, height }; };

/** Brings a widget fully into view by the shortest way, and waits until it is there. Nothing moves when it can already be seen. */
async function bring(node: HTMLElement) {
  const box = scroller(node), phone = innerWidth <= 760, frame = box?.getBoundingClientRect(), top = (frame?.top ?? 0) + (box ? 20 : phone ? 86 : 104), bottom = (frame?.bottom ?? innerHeight) - (box ? 90 : phone ? 190 : 156), tile = place(node);
  if (tile.top >= top && tile.bottom <= bottom) return;
  const by = tile.top < top || tile.height > bottom - top ? tile.top - top : tile.bottom - bottom;
  if (box) box.scrollBy({ top: by, behavior: reducedMotion() ? 'instant' : 'smooth' }); else glide(scrollY + by);
  // Done once the widget has moved and then held still for a few frames.
  await new Promise<void>(done => { const start = performance.now(); let last = tile.top, calm = 0; const look = (now: number) => { const at = node.getBoundingClientRect().top; calm = Math.abs(at - last) < 0.6 ? calm + 1 : 0; last = at; if (!node.isConnected || now - start > 1300 || (now - start > 120 && calm > 3)) done(); else requestAnimationFrame(look); }; requestAnimationFrame(look); });
}

/** Changes the board, and lets every widget that had to move slide from its old place to its new one. */
function settle(board: HTMLElement, change: () => void) {
  const list = board.querySelector<HTMLElement>('.tiles')!, was = new Map(tiles(board).map(node => [node.dataset.kind, [node.offsetLeft, node.offsetTop]])), height = list.offsetHeight; flushSync(change); if (reducedMotion()) return;
  for (const node of tiles(board)) { const old = was.get(node.dataset.kind), x = old ? old[0] - node.offsetLeft : 0, y = old ? old[1] - node.offsetTop : 0; if (x || y) node.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 520, easing: OUT }); }
  if (list.offsetHeight < height) list.animate([{ height: `${height}px` }, { height: `${list.offsetHeight}px` }], { duration: 520, easing: OUT });
}

/** Puts a widget on the board, goes to where it landed, then pops it in with one soft ring around it. */
export async function arrive(board: HTMLElement, kind: string, change: () => void) {
  settle(board, change); const node = find(board, kind); if (!node) return; if (reducedMotion()) { await bring(node); return; }
  const pop = node.animate([{ scale: 0.72, opacity: 0, easing: 'cubic-bezier(.2, .9, .3, 1)' }, { scale: 1.035, opacity: 1, offset: 0.6, easing: 'ease-in-out' }, { scale: 1, opacity: 1 }], { duration: 560, fill: 'backwards' }); pop.pause(); await bring(node); pop.play();
  const ring = document.createElement('i'); ring.className = 'tile-ring'; ring.ariaHidden = 'true'; node.append(ring); ring.animate([{ inset: '0px', opacity: 0 }, { inset: '-4px', opacity: 1, offset: 0.35 }, { inset: '-18px', opacity: 0 }], { duration: 900, delay: 160, easing: 'ease-out', fill: 'both' }).finished.finally(() => ring.remove());
}

/** Goes to a widget, shrinks it away, then closes the gap it leaves. */
export async function leave(board: HTMLElement, kind: string, change: () => void) {
  const node = find(board, kind); if (!node) { change(); return; } await bring(node); if (reducedMotion()) { change(); return; }
  node.style.zIndex = '5'; await node.animate([{ scale: 1, opacity: 1 }, { scale: 1.03, opacity: 1, offset: 0.3 }, { scale: 0.7, opacity: 0 }], { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).finished; settle(board, change);
}
