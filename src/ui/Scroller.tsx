import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { glide } from '../lib/scroll';
import { reducedMotion } from '../state/store';

const GAP = 42, REACH = 190;
type Pill = { x: number; v: number };
const clamp = (n: number, from = 0, to = 1) => Math.min(to, Math.max(from, n));

/** The site's scrollbar: a long track down the right margin that fills as you read. Every element with `data-mark` gets a notch on it. Point at the track and a pill slides out to its left for each of them; the one level with the cursor lights up and the rest stay dim. Press a pill to go there, press or drag the track to go anywhere. The keyboard scrolls the page as usual, so this is hidden from screen readers. */
export function Scroller() {
  const { pathname } = useLocation(), root = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), fill = useRef<HTMLElement>(null), head = useRef<HTMLElement>(null), list = useRef<HTMLDivElement>(null), [marks, setMarks] = useState<string[]>([]);
  useEffect(() => {
    const rail = root.current!, line = track.current!, done = fill.current!, knob = head.current!, names = list.current!, quick = reducedMotion();
    let frame = 0, last = 0, room = 0, tall = 0, stops: number[] = [], spots: number[] = [], pills: Pill[] = [], open = false, cursor = -1, lit = -1, now = -1, at = 0, first = true, idle = 0, closing = 0, grab: { on: boolean; y: number; pill: number } | null = null, known = '';

    /** The page's height and the track's, joined at every section, so the fill always meets a section's notch exactly as the section arrives. */
    const joined = (value: number, from: number[], to: number[]) => { let i = 0; while (i < from.length - 2 && value >= from[i + 1]) i++; return to[i] + (to[i + 1] - to[i]) * clamp((value - from[i]) / Math.max(1, from[i + 1] - from[i])); };
    const pages = () => [...stops, Math.max(room, (stops.at(-1) ?? 0) + 1)], places = () => [...spots, tall];
    const toTrack = (y: number) => stops.length ? joined(y, pages(), places()) : clamp(y / Math.max(1, room)) * tall, toPage = (y: number) => stops.length ? joined(y, places(), pages()) : clamp(y / tall) * room;

    const measure = () => {
      room = document.documentElement.scrollHeight - innerHeight; rail.hidden = room < 40; if (rail.hidden) return; tall = line.clientHeight;
      const found = [...document.querySelectorAll<HTMLElement>('main [data-mark]')], key = found.map(node => node.dataset.mark).join('|'); if (key !== known) { known = key; setMarks(found.map(node => node.dataset.mark!)); }
      stops = found.length > 1 ? found.map((node, i) => i ? Math.min(room, Math.max(0, node.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(node).scrollMarginTop) || 0))) : 0) : [];
      // Each notch sits where its section is on the page, nudged apart where two pills would touch.
      const gap = Math.min(GAP, tall / Math.max(1, stops.length)), low = gap / 2, high = tall - gap / 2; spots = stops.map(stop => clamp(stop / Math.max(1, room) * tall, low, high));
      for (let i = 1; i < spots.length; i++) spots[i] = Math.max(spots[i], spots[i - 1] + gap); for (let i = spots.length - 1; i >= 0; i--) spots[i] = Math.min(spots[i], high - (spots.length - 1 - i) * gap); if (spots.length) spots[0] = low;
      pills = stops.map((_, i) => pills[i] ?? { x: 0, v: 0 }); if (first) at = toTrack(scrollY); ask();
    };
    const draw = (time: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (time - last) / 1000)), want = toTrack(scrollY); last = time; first = false; at += (want - at) * (quick ? 1 : 1 - Math.exp(-dt * 26)); if (Math.abs(want - at) < 0.1) at = want;
      done.style.transform = `translate3d(0,${(at - tall).toFixed(2)}px,0)`; knob.style.transform = `translate3d(0,${at.toFixed(2)}px,0)`;
      const kids = names.children as HTMLCollectionOf<HTMLElement>, notches = line.querySelectorAll<HTMLElement>('b'); let moving = at !== want, nearest = -1, best = 34, here = 0;
      stops.forEach((stop, i) => { if (scrollY >= stop - innerHeight * 0.35) here = i; if (cursor >= 0 && Math.abs(spots[i] - cursor) < best) { best = Math.abs(spots[i] - cursor); nearest = i; } });
      pills.forEach((pill, i) => {
        const node = kids[i], notch = notches[i]; if (!node) return;
        // Pills near the cursor come out first and furthest, like something soft being drawn out of the bar.
        const near = cursor < 0 ? 0 : clamp(1 - Math.abs(spots[i] - cursor) / REACH), goal = open ? 1 + near * near * 0.09 : 0, stiff = open ? 210 + near * 260 : 380;
        if (quick) pill.x = goal ? 1 : 0; else { pill.v += ((goal - pill.x) * stiff - pill.v * (open ? 22 : 34)) * dt; pill.x += pill.v * dt; if (Math.abs(goal - pill.x) > 0.0015 || Math.abs(pill.v) > 0.02) moving = true; else { pill.x = goal; pill.v = 0; } }
        const x = Math.max(0, pill.x), shown = clamp(x * 1.5 - 0.1); node.style.opacity = shown.toFixed(3); node.style.visibility = shown < 0.01 ? 'hidden' : 'visible';
        node.style.transform = `translate3d(${((1 - x) * 46).toFixed(2)}px,${(spots[i] - 17).toFixed(2)}px,0) scale(${(0.35 + clamp(x, 0, 1.1) * 0.65).toFixed(4)},${(0.55 + clamp(x, 0, 1.1) * 0.45).toFixed(4)})`; if (notch) notch.style.transform = `translate3d(0,${spots[i].toFixed(1)}px,0)`;
      });
      if (nearest !== lit || here !== now) { lit = nearest; now = here; [...kids].forEach((node, i) => { node.toggleAttribute('data-lit', i === lit); node.toggleAttribute('data-now', i === now); }); notches.forEach((node, i) => { node.toggleAttribute('data-lit', i === lit); node.toggleAttribute('data-past', i <= now); }); }
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const ask = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const scroll = () => { rail.dataset.moving = ''; clearTimeout(idle); idle = window.setTimeout(() => { delete rail.dataset.moving; }, 900); ask(); };
    const local = (event: PointerEvent) => event.clientY - line.getBoundingClientRect().top;
    const enter = (event: PointerEvent) => { if (event.pointerType === 'touch') return; clearTimeout(closing); if (!open) { open = true; measure(); rail.dataset.open = ''; } cursor = local(event); ask(); };
    const leave = () => { clearTimeout(closing); closing = window.setTimeout(() => { if (grab) return; open = false; cursor = -1; delete rail.dataset.open; ask(); }, 160); };
    const down = (event: PointerEvent) => { if (event.button) return; event.preventDefault(); const pill = (event.target as Element).closest('.scroller-names span'); grab = { on: false, y: event.clientY, pill: pill ? [...names.children].indexOf(pill) : -1 }; };
    const move = (event: PointerEvent) => {
      if (open && (grab || rail.contains(event.target as Node))) { cursor = local(event); ask(); } if (!grab) return;
      if (!grab.on) { if (Math.abs(event.clientY - grab.y) < 4) return; grab.on = true; rail.setPointerCapture(event.pointerId); rail.dataset.held = ''; } glide(toPage(clamp(local(event), 0, tall)), true);
    };
    const up = (event: PointerEvent) => { const was = grab; grab = null; delete rail.dataset.held; if (!was) return; if (!was.on && event.type === 'pointerup') { const i = was.pill >= 0 ? was.pill : lit; glide(i >= 0 && stops.length ? stops[i] : toPage(clamp(local(event), 0, tall))); } if (!rail.matches(':hover')) leave(); };
    const sized = new ResizeObserver(measure); sized.observe(document.body); sized.observe(line);
    // Names arrive a moment later, once React has written them.
    const fresh = new MutationObserver(() => { lit = now = -2; ask(); }); fresh.observe(names, { childList: true });
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', measure); rail.addEventListener('pointerenter', enter); rail.addEventListener('pointerleave', leave); rail.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); measure();
    return () => { cancelAnimationFrame(frame); clearTimeout(idle); clearTimeout(closing); delete rail.dataset.open; sized.disconnect(); fresh.disconnect(); removeEventListener('scroll', scroll); removeEventListener('resize', measure); rail.removeEventListener('pointerenter', enter); rail.removeEventListener('pointerleave', leave); rail.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, [pathname]);
  return <div ref={root} className="scroller" aria-hidden="true" hidden>
    <div ref={track} className="scroller-track"><div className="scroller-fill"><i ref={fill} /></div>{marks.map(name => <b key={name} />)}<i ref={head} className="scroller-head" /></div>
    <div ref={list} className="scroller-names">{marks.map(name => <span key={name}>{name}</span>)}</div>
  </div>;
}
