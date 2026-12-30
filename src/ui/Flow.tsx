import { useEffect, useRef } from 'react';
import { reducedMotion } from '../state/store';
import { toRgb } from '../lib/colour';
import { Liquid } from '../lib/liquid';

/* Three colours folded into each other by slow sine waves, pushed around by the cursor. */
const shader = `uniform vec3 ink, a, b;
void main() {
  vec2 v = push(uv), p = vec2(uv.x * size.x / size.y, uv.y) - v * .42;
  float x = p.x * 1.15 + sin(p.y * 1.9 + t * .31) * .42 + t * .05, y = p.y * 1.5 + cos(p.x * 1.6 - t * .23) * .46;
  float one = sin(x * 2.1 + cos(y * 1.7 + t * .19) * 1.3), two = cos(y * 2.3 - x * .9 + sin(x * 1.4 - t * .27) * 1.2);
  vec3 c = mix(ink, a, smoothstep(-.15, 1.05, one + length(v) * .7) * .92); c = mix(c, b, smoothstep(.05, 1.1, two + length(v) * .5) * .88);
  color = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 220., 1.);
}`;

/** A slow liquid gradient made from the site's colour. Sits behind a panel's content. Without WebGL the panel keeps its plain CSS gradient. */
export function Flow() {
  const spot = useRef<HTMLElement>(null);
  useEffect(() => {
    // The canvas is made here, not in the markup, so a remount always gets a fresh drawing context.
    const host = spot.current!.parentElement!, node = document.createElement('canvas'); node.className = 'flow'; node.setAttribute('aria-hidden', 'true'); spot.current!.after(node); const liquid = new Liquid(node, shader); if (!liquid.ok) { node.remove(); return; }
    const read = () => { const style = getComputedStyle(document.documentElement); return ['--ink', '--ink-a', '--ink-b'].flatMap(name => toRgb(style.getPropertyValue(name).trim() || '#FFD21F').map(v => v / 255)); };
    const still = reducedMotion(); let want = read(), now = [...want], frame = 0, last = 0, seen = true, clock = 20;
    const draw = (dt: number) => liquid.draw(dt, clock, { ink: now.slice(0, 3), a: now.slice(3, 6), b: now.slice(6) });
    const fit = () => { liquid.size(node.clientWidth / 2, node.clientHeight / 2); draw(0); };
    const loop = (time: number) => { frame = seen && !document.hidden ? requestAnimationFrame(loop) : 0; const dt = Math.min(0.06, Math.max(0, time - last) / 1000); if (dt < 0.012) return; last = time; clock += dt; const k = 1 - Math.exp(-dt * 5); now = now.map((v, i) => v + (want[i] - v) * k); draw(dt); };
    const wake = () => { if (!still && !frame && seen && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const move = (event: PointerEvent) => { if (event.pointerType === 'mouse') liquid.move(event.clientX, event.clientY); };
    const sized = new ResizeObserver(fit), inView = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); }), recolour = new MutationObserver(() => { want = read(); if (still) { now = [...want]; draw(0); } });
    sized.observe(node); inView.observe(node); recolour.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ink', 'style'] }); if (!still) host.addEventListener('pointermove', move, { passive: true }); document.addEventListener('visibilitychange', wake); fit(); wake();
    return () => { cancelAnimationFrame(frame); sized.disconnect(); inView.disconnect(); recolour.disconnect(); host.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', wake); liquid.dispose(); node.remove(); };
  }, []);
  return <i ref={spot} className="flow" hidden />;
}
