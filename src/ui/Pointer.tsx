import { useEffect, useRef } from 'react';
import { reducedMotion } from '../state/store';

const PRESS = 'a, button:not(:disabled), label, summary, select, [role="button"], [role="slider"], input[type="range"]', WRITE = 'input:not([type="range"], [type="file"], [type="checkbox"]), textarea';
/* Which colour the cursor takes depends on what it is over: the words' colour on coloured surfaces, a light ink on dark ones, the site's ink on the page. The nearest match wins. */
const COLOURED = '.work-card, .swatches a, .story-head, .story-next, .year, .key-solid', INKED = '.panel:has(> .flow), .key-pop, .tile[data-tone="ink"], .tile[data-tone="own"]', DARK = '.nav-mark, .nav nav, .nav-tools, .card3d, .on-dark, .years-pin, .tile[data-tone="black"], .picker, .scroller-body, .viewer, .clip, .key-ink, .cabinet-field, .back';
const ANY = [COLOURED, INKED, DARK].join(', '), POINTS = 14;

/** The words in a control that has no visible text: its `data-tip`, or the name screen readers get. */
function tipOf(target: Element | null) {
  const node = target?.closest<HTMLElement>('[data-tip], a, button'); if (!node) return null;
  if (node.dataset.tip !== undefined) return node.dataset.tip ? { node, text: node.dataset.tip } : null;
  if (node.offsetHeight > 84 || node.querySelector('img, canvas, video')) return null;
  const hidden = [...node.querySelectorAll<HTMLElement>('.sr-only')].map(part => part.textContent ?? '').join(' '), shown = node.innerText.replace(hidden, '').trim(); if (shown) return null;
  const text = (node.ariaLabel ?? hidden).replace(/\s*\(opens in a new tab\)/, '').trim(); return text ? { node, text } : null;
}

/** The cursor and the small labels under icons. Both sit in the browser's top layer, so they stay above the side panel and the poster viewer.
 *  Cursor: a dot with a tapering tail. It opens into a ring over anything you can press, into a disc with words over `data-cursor="Words"`, into arrows over `data-cursor="drag"`, and into a bar over text fields. Mouse only. */
export function Pointer() {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), head = useRef<HTMLDivElement>(null), words = useRef<HTMLSpanElement>(null), tip = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const layer = host.current!, trail = canvas.current!, pen = trail.getContext('2d')!, spot = head.current!, label = tip.current!, root = document.documentElement;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const custom = !reducedMotion(), raise = () => { try { if (layer.matches(':popover-open')) layer.hidePopover(); layer.showPopover(); } catch { /* Older browsers: it still works, below open dialogs. */ } }; raise();

    /* Labels under icons */
    let tipFor: HTMLElement | null = null, timer = 0, closed = 0;
    const place = (node: HTMLElement, text: string) => {
      label.textContent = text; const box = node.getBoundingClientRect(), w = label.offsetWidth, h = label.offsetHeight, below = box.bottom + 10 + h < innerHeight - 6, x = Math.max(8, Math.min(innerWidth - w - 8, box.left + box.width / 2 - w / 2));
      if (!('on' in label.dataset)) { label.style.transition = 'none'; } label.style.left = `${x}px`; label.style.top = `${below ? box.bottom + 10 : box.top - h - 10}px`; label.style.setProperty('--from', below ? '-8px' : '8px'); void label.offsetWidth; label.style.transition = ''; label.dataset.on = '';
    };
    const drop = () => { clearTimeout(timer); if (tipFor && 'on' in label.dataset) closed = performance.now(); tipFor = null; delete label.dataset.on; };
    const point = (target: Element | null, now = false) => { const found = tipOf(target); if (!found) { drop(); return; } if (found.node === tipFor && !now) return; clearTimeout(timer); tipFor = found.node; if (now || 'on' in label.dataset || performance.now() - closed < 300) place(found.node, found.text); else timer = window.setTimeout(() => place(found.node, found.text), 160); };
    const focus = (event: FocusEvent) => { const node = event.target as Element; if (node.matches?.(':focus-visible')) point(node); };

    /* Cursor */
    const at = { x: -99, y: -99, tx: -99, ty: -99 }, tail = Array.from({ length: POINTS }, () => ({ x: -99, y: -99 })); let seen = false, frame = 0, last = 0, width = 6, fill = '#111214', edge = '#111214', drawn: number[] | null = null, checked = 0, stale = false, over: Element | null = null;
    const size = () => { const k = Math.min(devicePixelRatio, 2); trail.width = Math.round(innerWidth * k); trail.height = Math.round(innerHeight * k); pen.setTransform(k, 0, 0, k, 0, 0); drawn = null; };
    const hover = (target: Element | null, again = false) => {
      if (target === over && !again) return; over = target; point(target); if (!custom) return;
      if (target?.closest('iframe')) { hide(); return; }
      const near = target?.closest<HTMLElement>(`[data-cursor], ${PRESS}, ${WRITE}`), say = near?.dataset.cursor, mode = !near || say === 'none' ? 'dot' : say === 'drag' ? 'drag' : say ? 'words' : near.matches(WRITE) ? 'text' : 'ring';
      if (mode === 'words' && words.current!.textContent !== say) words.current!.textContent = say!;
      spot.dataset.mode = mode; const ground = target?.closest<HTMLElement>(ANY), dark = root.dataset.theme === 'dark', style = getComputedStyle(ground ?? root), pick = (name: string) => style.getPropertyValue(name).trim();
      const kind = !ground ? dark ? 'up' : 'page' : ground.matches(COLOURED) && !ground.matches(DARK) ? 'on' : ground.matches(DARK) ? 'up' : ground.matches('.tile') ? 'tile' : 'ink';
      fill = kind === 'on' ? pick('--on') : kind === 'up' ? getComputedStyle(root).getPropertyValue('--ink-up').trim() : kind === 'tile' ? pick('--tile-fg') : kind === 'ink' ? getComputedStyle(root).getPropertyValue('--on-ink').trim() : pick('--ink');
      // On the light page a pale ink needs a darker rim to be seen; elsewhere the colour is enough.
      edge = kind === 'page' ? `color-mix(in oklab, ${fill} 58%, #111214)` : fill;
      const text = kind === 'on' ? pick('--bg') : kind === 'tile' ? pick('--tile-bg') : kind === 'ink' ? getComputedStyle(root).getPropertyValue('--ink').trim() : kind === 'up' ? '#111214' : pick('--on-ink');
      spot.style.setProperty('--c', fill); spot.style.setProperty('--e', edge); spot.style.setProperty('--t', text);
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const show = (x: number, y: number) => { at.tx = x; at.ty = y; if (!seen) { seen = true; at.x = x; at.y = y; tail.forEach(p => { p.x = x; p.y = y; }); spot.dataset.on = ''; root.dataset.mouse = ''; } wake(); };
    function hide() { if (!seen) return; seen = false; delete spot.dataset.on; delete root.dataset.mouse; wake(); }
    const paint = (length: number) => {
      if (drawn) { pen.clearRect(drawn[0], drawn[1], drawn[2], drawn[3]); drawn = null; } if (length < 2 || !seen) return;
      const xs = tail.map(p => p.x), ys = tail.map(p => p.y), left = Math.min(...xs) - 9, top = Math.min(...ys) - 9; drawn = [left, top, Math.max(...xs) - left + 9, Math.max(...ys) - top + 9];
      // Discs laid close together along a smooth curve through the points, each a little smaller than the last.
      for (const [colour, extra] of (edge === fill ? [[fill, 0]] : [[edge, 0.9], [fill, 0]]) as [string, number][]) {
        pen.fillStyle = colour; pen.beginPath();
        for (let i = 0; i < POINTS - 1; i++) { const a = tail[Math.max(0, i - 1)], p = tail[i], q = tail[i + 1], b = tail[Math.min(POINTS - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 1.4)); for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t, along = (i + t) / (POINTS - 1), r = (width / 2) * (1 - along) ** 1.3 + extra * (1 - along); if (r < 0.12) continue; const x = 0.5 * (2 * p.x + (q.x - a.x) * t + (2 * a.x - 5 * p.x + 4 * q.x - b.x) * u + (3 * p.x - a.x - 3 * q.x + b.x) * v), y = 0.5 * (2 * p.y + (q.y - a.y) * t + (2 * a.y - 5 * p.y + 4 * q.y - b.y) * u + (3 * p.y - a.y - 3 * q.y + b.y) * v); pen.moveTo(x + r, y); pen.arc(x, y, r, 0, 7); } }
        pen.fill();
      }
    };
    function loop(time: number) {
      const dt = Math.min(0.05, Math.max(0.001, (time - last) / 1000)); last = time; const k = 1 - Math.exp(-dt * 36), dx = (at.tx - at.x) * k, dy = (at.ty - at.y) * k; at.x += dx; at.y += dy;
      if (stale && time - checked > 80) { stale = false; checked = time; hover(document.elementFromPoint(at.tx, at.ty), true); }
      const big = ['words', 'ring', 'drag'].includes(spot.dataset.mode ?? ''), pull = big ? Math.min(0.2, Math.hypot(dx, dy) / dt / 9000) : 0, turn = Math.atan2(dy, dx);
      spot.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${turn.toFixed(3)}rad) scale(${(1 + pull).toFixed(3)},${(1 - pull * 0.7).toFixed(3)}) rotate(${(-turn).toFixed(3)}rad)`;
      tail[0].x = at.x; tail[0].y = at.y; const kt = 1 - Math.exp(-dt * 88); let length = 0; for (let i = 1; i < POINTS; i++) { tail[i].x += (tail[i - 1].x - tail[i].x) * kt; tail[i].y += (tail[i - 1].y - tail[i].y) * kt; length += Math.hypot(tail[i].x - tail[i - 1].x, tail[i].y - tail[i - 1].y); }
      width += ((spot.dataset.mode === 'dot' ? 9 : 5) - width) * (1 - Math.exp(-dt * 14)); paint(length);
      if (Math.abs(at.tx - at.x) + Math.abs(at.ty - at.y) > 0.05 || length > 0.6 || stale) frame = requestAnimationFrame(loop); else { frame = 0; paint(0); }
    }

    const moved = (event: PointerEvent) => { if (event.pointerType === 'touch') return; if (custom) show(event.clientX, event.clientY); hover(event.target as Element); }, recheck = () => { if (seen) { stale = true; wake(); } };
    const down = () => { drop(); spot.dataset.down = ''; }, up = () => { delete spot.dataset.down; };
    // After a press the thing under the cursor may have changed its name, or be gone.
    const click = () => { recheck(); window.setTimeout(() => { recheck(); if (over?.isConnected && over.matches(':hover')) point(over, true); }, 90); window.setTimeout(recheck, 560); };
    const scrolled = () => { drop(); recheck(); }, out = () => { drop(); over = null; hide(); }, dialogs = (event: Event) => { if (event.target instanceof HTMLDialogElement && event.target.open) raise(); };
    const fresh = new MutationObserver(list => { if (list.some(item => [...item.addedNodes].some(node => node instanceof Element && (node.matches('dialog') || node.querySelector('dialog'))))) { requestAnimationFrame(raise); recheck(); } }); fresh.observe(document.body, { childList: true, subtree: true });
    size(); addEventListener('resize', size); document.addEventListener('pointermove', moved, { passive: true }); document.addEventListener('pointerdown', down, true); document.addEventListener('pointerup', up, true); document.addEventListener('click', click, true); document.addEventListener('focusin', focus); document.addEventListener('focusout', drop); addEventListener('scroll', scrolled, { passive: true }); document.addEventListener('toggle', dialogs, true); document.addEventListener('recheck', recheck); root.addEventListener('pointerleave', out); addEventListener('blur', out);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); fresh.disconnect(); hide(); removeEventListener('resize', size); document.removeEventListener('pointermove', moved); document.removeEventListener('pointerdown', down, true); document.removeEventListener('pointerup', up, true); document.removeEventListener('click', click, true); document.removeEventListener('focusin', focus); document.removeEventListener('focusout', drop); removeEventListener('scroll', scrolled); document.removeEventListener('toggle', dialogs, true); document.removeEventListener('recheck', recheck); root.removeEventListener('pointerleave', out); removeEventListener('blur', out); };
  }, []);
  return <div ref={host} className="pointer" popover="manual" aria-hidden="true"><canvas ref={canvas} /><span ref={tip} className="tip" /><div ref={head} className="cursor" data-mode="dot"><i className="cursor-ring" /><i className="cursor-dot" /><b className="cursor-disc"><span ref={words} /></b><i className="cursor-drag"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></i></div></div>;
}
