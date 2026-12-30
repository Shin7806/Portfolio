import Lenis from 'lenis';
import { reducedMotion } from '../state/store';

let lenis: Lenis | null = null;
/** Gives the wheel some weight. Dialogs, text boxes and the colour picker keep their own scrolling. */
export function startGlide() {
  if (lenis || reducedMotion()) return () => {};
  lenis = new Lenis({ lerp: 0.14, autoRaf: true, prevent: node => !!node.closest('dialog, textarea, .picker') });
  return () => { lenis?.destroy(); lenis = null; };
}
/** Scrolls to a height or an element: gliding, or at once with `now`. */
export function glide(to: number | HTMLElement, now = false) {
  const top = typeof to === 'number' ? to : to.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(to).scrollMarginTop) || 0);
  if (lenis) { lenis.resize(); lenis.scrollTo(top, now ? { immediate: true, force: true } : { duration: Math.min(1.05, 0.5 + Math.abs(top - scrollY) / 9000), easing: t => 1 - (1 - t) ** 4 }); } else scrollTo({ top, behavior: 'instant' });
}
