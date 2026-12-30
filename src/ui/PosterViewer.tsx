import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { posts, type Post } from '../data/archive-posts';
import { useHydrated } from '../hydrated';
import { Icon } from './Icon';
import { Key } from './Key';
import { reducedMotion } from '../state/store';
import '../styles/viewer.css';

export type PosterState = { poster: string; slide?: number };
/** The poster open right now, if any. It opens over whichever page it was clicked on, and has its own address on /posters. */
export function useOpenPoster() { const { hash, state, pathname } = useLocation(), hydrated = useHydrated(), id = !hydrated ? '' : (state as PosterState | null)?.poster ?? (/^\/posters\/?$/.test(pathname) ? hash.slice(1) : ''); return posts.find(post => post.post === id); }

/** A post, full screen. The slide being looked at sits in the middle at full strength and its neighbours wait right beside it, dimmed, so there is always a preview of what is next. How bright a slide is follows its place on the screen, so it fades with the finger, wheel or arrow that moves it. */
function Viewer({ post, from, close }: { post: Post; from: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), strip = useRef<HTMLUListElement>(null), now = useRef(from), [at, setAt] = useState(from), n = post.slides.length;
  const go = (to: number, smooth = true) => { const node = strip.current, slide = node?.children[Math.min(n - 1, Math.max(0, to))] as HTMLElement | undefined; if (node && slide) node.scrollTo({ left: slide.offsetLeft + slide.offsetWidth / 2 - node.clientWidth / 2, behavior: smooth && !reducedMotion() ? 'smooth' : 'instant' }); };
  useLayoutEffect(() => {
    const node = dialog.current!, row = strip.current!, slides = [...row.children] as HTMLElement[]; if (!node.open) node.showModal(); node.focus(); document.documentElement.style.overflow = 'hidden';
    let frame = 0, turned = 0, drag: { x: number; left: number; speed: number; last: number; far: boolean } | null = null;
    const read = () => { frame = 0; const middle = row.scrollLeft + row.clientWidth / 2; let best = 0, least = Infinity; slides.forEach((slide, i) => { const off = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle), near = Math.max(0, 1 - off / slide.offsetWidth); slide.style.setProperty('--near', near.toFixed(3)); if (off < least) { least = off; best = i; } }); if (best !== now.current) { now.current = best; setAt(best); } }, ask = () => { frame ||= requestAnimationFrame(read); };
    // A wheel turns one slide at a time. Sideways swipes on a trackpad scroll freely.
    const wheel = (event: WheelEvent) => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.ctrlKey) return; event.preventDefault(); if (Math.abs(event.deltaY) < 4 || event.timeStamp - turned < 340) return; turned = event.timeStamp; go(now.current + Math.sign(event.deltaY)); };
    const down = (event: PointerEvent) => { if (event.pointerType === 'mouse' && !event.button) drag = { x: event.clientX, left: row.scrollLeft, speed: 0, last: event.clientX, far: false }; };
    const pull = (event: PointerEvent) => { if (!drag) return; if (!drag.far && Math.abs(event.clientX - drag.x) < 6) return; drag.far = true; row.dataset.held = ''; drag.speed = drag.speed * 0.6 + (event.clientX - drag.last) * 0.4; drag.last = event.clientX; row.scrollLeft = drag.left - (event.clientX - drag.x); };
    const up = () => { if (!drag) return; const { far, speed, left } = drag; drag = null; if (!far) return; const moved = row.scrollLeft - left; read(); const was = now.current; go(Math.abs(speed) > 4 && Math.sign(moved) === -Math.sign(speed) && Math.abs(moved) < slides[was].offsetWidth / 2 ? was - Math.sign(speed) : was); window.setTimeout(() => { delete row.dataset.held; }, 420); };
    const press = (event: MouseEvent) => { if ('held' in row.dataset) event.stopPropagation(); };
    const fit = new ResizeObserver(() => { go(now.current, false); read(); }); go(now.current, false); read(); fit.observe(row); row.addEventListener('scroll', ask, { passive: true }); node.addEventListener('wheel', wheel, { passive: false }); row.addEventListener('pointerdown', down); addEventListener('pointermove', pull); addEventListener('pointerup', up); row.addEventListener('click', press, true);
    return () => { cancelAnimationFrame(frame); fit.disconnect(); row.removeEventListener('scroll', ask); node.removeEventListener('wheel', wheel); row.removeEventListener('pointerdown', down); removeEventListener('pointermove', pull); removeEventListener('pointerup', up); row.removeEventListener('click', press, true); document.documentElement.style.overflow = ''; };
  // The handlers read everything that changes through refs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Presses on the dark ground and on a waiting slide are shortcuts; Escape, Close and the arrows do the same.
  /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */
  return <dialog ref={dialog} className="viewer" tabIndex={-1} aria-label={post.title} data-lenis-prevent onCancel={event => { event.preventDefault(); close(); }} onKeyDown={event => { if (event.key === 'ArrowRight') { event.preventDefault(); go(at + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); go(at - 1); } }}>
    <div className="viewer-in">
      <ul className="viewer-strip" tabIndex={-1} ref={strip} data-many={n > 1 || undefined} onClick={event => { if (event.target === event.currentTarget) close(); }}>{post.slides.map((slide, i) => <li key={slide.base} data-now={i === at || undefined} style={{ '--r': slide.width / slide.height, '--near': i === from ? 1 : 0 } as CSSProperties} onClick={i === at ? undefined : () => go(i)}><picture><source type="image/avif" srcSet={`${slide.base}-1200.avif`} /><img src={`${slide.base}-1200.webp`} width={slide.width} height={slide.height} alt={slide.alt} draggable={false} style={{ backgroundImage: `url(${slide.base}-600.webp)` }} /></picture></li>)}</ul>
      <button type="button" className="viewer-close" onClick={close} aria-label="Close" data-tip="Close"><Icon name="close" size={22} /></button>
      <div className="viewer-bar"><div><h2>{post.title}</h2><p>{post.cat}{post.date ? `, ${post.date}` : ''}. <a href={post.postUrl} target="_blank" rel="noopener noreferrer">On Instagram<span className="sr-only"> (opens in a new tab)</span></a></p></div>
        {n > 1 && <div className="viewer-keys"><span aria-live="polite">{at + 1} of {n}</span><Key tone="paper" size="sm" onClick={() => go(at - 1)} aria-disabled={at === 0 || undefined} aria-label="Previous slide"><Icon name="left" size={20} /></Key><Key tone="paper" size="sm" onClick={() => go(at + 1)} aria-disabled={at === n - 1 || undefined} aria-label="Next slide"><Icon name="right" size={20} /></Key></div>}</div>
    </div>
  </dialog>;
  /* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */
}

export function PosterHost() {
  const post = useOpenPoster(), { state } = useLocation(), navigate = useNavigate(), inside = state as PosterState | null;
  return post ? <Viewer key={post.post} post={post} from={Math.min(inside?.slide ?? 0, post.slides.length - 1)} close={() => { if (inside?.poster) history.back(); else navigate({ hash: '' }, { replace: true }); }} /> : null;
}
