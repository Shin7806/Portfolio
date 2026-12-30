import { useEffect, useRef } from 'react';
import { FIELD_W, Tattoo } from '../lib/sigil';
import { reducedMotion } from '../state/store';

/** The liquid tattoo on the contact card (lib/sigil.ts). It never stops flowing; a cursor on the card turns the liquid around itself and stirs it into new shapes. Rests while it is off screen. */
export function Sigil() {
  const holder = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // A fresh canvas each time, because a canvas cannot get its WebGL back once it has been let go.
    const canvas = document.createElement('canvas'), box = holder.current!, card = box.parentElement!, still = reducedMotion(); box.append(canvas); const tattoo = new Tattoo(canvas); let frame = 0, last = 0, t = 4.6, seen = false, grown = still ? 1 : 0, twist = 0, stir = 0, over = false; const at = { x: 3.6, y: 0.7 }, to = { x: 3.6, y: 0.7 };
    const draw = () => tattoo.draw(t, at.x, at.y, twist, grown);
    const loop = (now: number) => { frame = seen ? requestAnimationFrame(loop) : 0; const dt = Math.min(0.05, (now - last) / 1000), ease = 1 - Math.exp(-dt * 5); last = now; stir *= Math.exp(-dt * 1.6); t += dt * (0.75 + stir * 2.4); grown = Math.min(1, grown + dt / 1.6); at.x += (to.x - at.x) * ease; at.y += (to.y - at.y) * ease; twist += ((over ? 1.5 : 0) - twist) * (1 - Math.exp(-dt * 2.6)); draw(); };
    const move = (event: PointerEvent) => { if (event.pointerType !== 'mouse') return; const area = box.getBoundingClientRect(), unit = 5 / area.width; to.x = (event.clientX - area.left) * unit; to.y = (event.clientY - area.top) * unit; over = true; stir = Math.min(1, stir + Math.hypot(event.movementX, event.movementY) / 260); }, leave = () => { over = false; };
    const fit = new ResizeObserver(() => { tattoo.size(box.clientWidth * Math.min(2, devicePixelRatio) || FIELD_W); draw(); }), watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && !still && !frame && tattoo.ok) { last = performance.now(); frame = requestAnimationFrame(loop); } }, { threshold: 0.2 });
    fit.observe(box); watch.observe(box); card.addEventListener('pointermove', move, { passive: true }); card.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(frame); fit.disconnect(); watch.disconnect(); card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); tattoo.dispose(); canvas.remove(); };
  }, []);
  return <span ref={holder} className="sigil" aria-hidden="true" />;
}
