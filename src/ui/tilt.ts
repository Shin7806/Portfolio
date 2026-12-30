import { useEffect, type RefObject } from 'react';
import { reducedMotion } from '../state/store';

/** Leans an element toward the cursor while it is over `area`. Sets --rx and --ry, and --gx and --gy for where light would fall. */
export function useTilt(target: RefObject<HTMLElement | null>, area: string, { turn = 11, rest = [-0.5, 0.25] as [number, number], ready = true } = {}) {
  const [restX, restY] = rest;
  useEffect(() => {
    const node = target.current, host = node?.closest<HTMLElement>(area); if (!ready || !node || !host || reducedMotion() || !matchMedia('(hover: hover)').matches) return;
    let frame = 0, x = restX, y = restY, tx = x, ty = y, last = 0; const hold = (n: number) => Math.min(1, Math.max(-1, n));
    const draw = (time: number) => { const k = 1 - Math.exp(-Math.min(0.05, Math.max(0, time - last) / 1000) * 7); last = time; x += (tx - x) * k; y += (ty - y) * k; node.style.setProperty('--ry', `${(x * turn).toFixed(2)}deg`); node.style.setProperty('--rx', `${(-y * turn * 0.82).toFixed(2)}deg`); node.style.setProperty('--gx', `${(50 + x * 50).toFixed(1)}%`); node.style.setProperty('--gy', `${(50 + y * 50).toFixed(1)}%`); frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(draw) : 0; };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const move = (event: PointerEvent) => { const box = host === node ? node.getBoundingClientRect() : node.parentElement!.getBoundingClientRect(); tx = hold((event.clientX - box.left - box.width / 2) / (box.width * 0.75)); ty = hold((event.clientY - box.top - box.height / 2) / (box.height * 0.75)); wake(); }, leave = () => { tx = restX; ty = restY; wake(); };
    host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave); wake(); return () => { cancelAnimationFrame(frame); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); };
  }, [target, area, turn, restX, restY, ready]);
}
