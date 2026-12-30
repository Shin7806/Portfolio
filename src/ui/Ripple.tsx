import { useEffect, useRef } from 'react';
import { reducedMotion } from '../state/store';
import { Liquid } from '../lib/liquid';

const shader = `uniform sampler2D picture; void main() { vec2 v = push(uv); color = texture(picture, uv - v * .055); }`;
/** Lies over a picture or clip and turns it to liquid while the cursor moves across it, with the cursor's own label on top (ui/Pointer.tsx). The original stays underneath, so nothing is lost without WebGL or on touch. */
export function Ripple() {
  const spot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const tag = spot.current!, host = tag.parentElement!; if (reducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let liquid: Liquid | null = null, canvas: HTMLCanvasElement | null = null, frame = 0, last = 0, inside = false;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; liquid?.dispose(); canvas?.remove(); liquid = canvas = null; };
    const loop = (time: number) => {
      const dt = Math.min(0.05, Math.max(0, time - last) / 1000); last = time;
      if (liquid && canvas) { const source = host.querySelector<HTMLVideoElement | HTMLImageElement>('video, img')!, ready = source instanceof HTMLVideoElement ? source.readyState > 1 : source.complete && source.naturalWidth > 0; if (ready) { liquid.show(source); liquid.draw(dt, 0); canvas.style.opacity = '1'; } if (liquid.energy < 0.02) canvas.style.opacity = '0'; if (!inside && liquid.energy < 0.006) { stop(); return; } }
      frame = requestAnimationFrame(loop);
    };
    const enter = (event: PointerEvent) => { inside = true; move(event); if (!liquid) { canvas = document.createElement('canvas'); canvas.className = 'ripple'; canvas.setAttribute('aria-hidden', 'true'); tag.before(canvas); liquid = new Liquid(canvas, shader); if (!liquid.ok) { canvas.remove(); liquid = canvas = null; } else liquid.size(canvas.clientWidth * Math.min(devicePixelRatio, 1.5), canvas.clientHeight * Math.min(devicePixelRatio, 1.5)); } if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const move = (event: PointerEvent) => { liquid?.move(event.clientX, event.clientY); };
    const leave = () => { inside = false; if (!liquid) stop(); };
    host.addEventListener('pointerenter', enter); host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave);
    return () => { stop(); host.removeEventListener('pointerenter', enter); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); };
  }, []);
  return <span ref={spot} hidden />;
}
