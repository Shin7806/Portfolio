import { useLayoutEffect, useRef } from 'react';
import { reducedMotion } from '../state/store';

type Letter = { x: number; y: number; w: number; wide: number; vw: number; lift: number; vl: number; tint: number; sizes: number[] };
/** The font widths each letter is measured at, so any width between them can be worked out without asking the page. */
const STEPS = [76, 86, 93, 100, 107, 114, 124];
const sizeAt = (sizes: number[], stretch: number) => { let i = 1; while (i < STEPS.length - 1 && stretch > STEPS[i]) i++; const part = (stretch - STEPS[i - 1]) / (STEPS[i] - STEPS[i - 1]); return sizes[i - 1] + (sizes[i] - sizes[i - 1]) * part; };
const hold = (stretch: number) => Math.max(STEPS[0], Math.min(STEPS.at(-1)!, stretch));
/** How far the cursor may widen a letter, in points of the font's width (75 to 125). */
const REACH = 19;
/** A page's biggest words. The cursor swells the letters beneath it and warms them a little, while each word keeps its exact length, so its outline never moves. With `wave` (points of font width) a slow, slight wave also passes through them at rest, and they rise into place on arrival. Without it they stand still until pointed at. The name uses a wave, the contact heading does not. */
export function Breathe({ text, id, as: Tag, wave = 0 }: { text: string; id: string; as: 'h1' | 'h2'; wave?: number }) {
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const host = title.current!, area = host.closest('section')!, words = [...host.querySelectorAll<HTMLElement>(':scope > [data-word]')].map(node => ({ node, letters: [...node.querySelectorAll<HTMLElement>('b')].map(letter => ({ node: letter, l: { x: 0, y: 0, w: 1, wide: 0, vw: 0, lift: 0, vl: 0, tint: 0, sizes: STEPS.map(() => 1) } as Letter })) }));
    const all = words.flatMap(word => word.letters); let frame = 0, before = 0, time = 0, seen = false, tall = 1, mx = -9999, my = -9999;
    // Widths come from a hidden copy, so the letters on screen are left alone.
    const measure = () => {
      const copy = host.cloneNode(true) as HTMLElement; copy.removeAttribute('id'); copy.ariaHidden = 'true'; copy.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;width:max-content'; host.parentElement!.append(copy);
      const letters = [...copy.querySelectorAll('b')], taken = STEPS.map(stretch => { letters.forEach(node => { node.style.fontStretch = `${stretch}%`; }); return letters.map(node => node.getBoundingClientRect()); }), rest = taken[STEPS.indexOf(100)]; copy.remove(); tall = rest[0].height;
      const from = area.getBoundingClientRect(); let i = 0; words.forEach(word => { const box = word.node.getBoundingClientRect(); let x = box.left - from.left; word.letters.forEach(({ l }) => { l.sizes = taken.map(row => row[i].width); l.w = rest[i].width; l.x = x + l.w / 2; l.y = box.top - from.top + box.height / 2; x += l.w; i++; }); });
    };
    const loop = (now: number) => {
      const dt = Math.min(0.03, Math.max(0.001, (now - before) / 1000)); before = now; time += dt;
      words.forEach(({ letters }) => {
        const goals = letters.map(({ l }) => { const dx = (mx - l.x) / (tall * 0.75), dy = (my - l.y) / (tall * 0.8), near = Math.exp(-(dx * dx + dy * dy)); return { near, wide: Math.sin(time * 0.6 - l.x / tall * 1.05) * wave + near * REACH }; });
        // Whatever some letters gain, the others give up.
        const even = goals.reduce((sum, goal, i) => sum + goal.wide * letters[i].l.w, 0) / letters.reduce((sum, { l }) => sum + l.w, 0);
        letters.forEach(({ l }, i) => { const { near, wide } = goals[i]; l.vw += ((wide - even - l.wide) * 60 - l.vw * 15) * dt; l.wide += l.vw * dt; l.vl += ((near - l.lift) * 60 - l.vl * 15) * dt; l.lift += l.vl * dt; l.tint += (near - l.tint) * (1 - Math.exp(-dt * 5)); });
        // Find the one shift that leaves the word exactly as long as it is at rest.
        const full = letters.reduce((sum, { l }) => sum + sizeAt(l.sizes, 100), 0); let low = -40, high = 40; for (let k = 0; k < 22; k++) { const mid = (low + high) / 2; if (letters.reduce((sum, { l }) => sum + sizeAt(l.sizes, hold(100 + l.wide - mid)), 0) > full) low = mid; else high = mid; } const shift = low;
        letters.forEach(({ node, l }) => { node.style.fontStretch = `${hold(100 + l.wide - shift).toFixed(2)}%`; node.style.translate = `0 ${(-l.lift * 3.2).toFixed(2)}%`; node.style.color = l.tint > 0.01 ? `color-mix(in oklab, var(--ink-a) ${(l.tint * 34).toFixed(1)}%, var(--on-ink))` : ''; });
      });
      const moving = wave > 0 || mx > -999 || all.some(({ l }) => Math.abs(l.wide) + Math.abs(l.vw) + l.lift + l.tint > 0.02); if (!moving) all.forEach(({ node }) => node.removeAttribute('style'));
      frame = seen && moving ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!frame && seen && !document.hidden) { before = performance.now(); frame = requestAnimationFrame(loop); } };
    const move = (event: PointerEvent) => { if (event.pointerType !== 'mouse') return; const box = area.getBoundingClientRect(); mx = event.clientX - box.left; my = event.clientY - box.top; wake(); }, leave = () => { mx = my = -9999; };
    // The entrance waits for the loading screen to lift and for the words to be on screen, so it plays where it can be seen.
    const root = document.documentElement, lifted = () => !('loading' in root.dataset) || root.dataset.loading === 'out', begin = () => { if (seen && lifted()) { wait.disconnect(); host.dataset.in = ''; } }, wait = new MutationObserver(begin); if (wave) { host.dataset.wait = ''; wait.observe(root, { attributes: true, attributeFilter: ['data-loading'] }); }
    const sized = new ResizeObserver(measure), watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && wave) requestAnimationFrame(begin); wake(); }); measure(); sized.observe(area); watch.observe(host); area.addEventListener('pointermove', move, { passive: true }); area.addEventListener('pointerleave', leave); void document.fonts.ready.then(measure);
    return () => { cancelAnimationFrame(frame); wait.disconnect(); sized.disconnect(); watch.disconnect(); area.removeEventListener('pointermove', move); area.removeEventListener('pointerleave', leave); delete host.dataset.wait; delete host.dataset.in; all.forEach(({ node }) => node.removeAttribute('style')); };
  }, [wave]);
  let count = 0; const words = text.split(' ').map((word, w) => <span key={w} data-word aria-hidden="true">{[...word].map((letter, i) => <b key={i}><i style={{ transitionDelay: `${count++ * 28}ms` }}>{letter}</i></b>)}</span>).flatMap((node, i) => (i ? [' ', node] : [node]));
  return <Tag ref={title} id={id} className="breathe"><span className="sr-only">{text}</span>{words}</Tag>;
}
