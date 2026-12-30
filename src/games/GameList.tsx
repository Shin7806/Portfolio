import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { reducedMotion, useSaved, type GameId } from '../state/store';
import { useHydrated } from '../hydrated';
import { sfx } from '../lib/sound';
import { toys, type Toy } from './list';
import '../styles/shelf.css';

/** A game's preview: a short film of the real thing (scripts/film-games.mjs). It plays while `live` and on screen, otherwise it is a picture. */
export function Cover({ id, live }: { id: Toy['id']; live: boolean }) {
  const film = useRef<HTMLVideoElement>(null), still = `/play/${id}.webp`;
  useEffect(() => { const node = film.current; if (!node || reducedMotion()) return; const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) node.play().catch(() => {}); else node.pause(); }); watch.observe(node); return () => watch.disconnect(); }, [id, live]);
  return live ? <video key={id} ref={film} poster={still} width={720} height={480} muted loop playsInline preload="metadata" aria-hidden="true"><source src={`/play/${id}.webm`} type="video/webm" /><source src={`/play/${id}.mp4`} type="video/mp4" /></video> : <img src={still} width={720} height={480} alt="" loading="lazy" />;
}

/** The games as a list of names. Whichever is level with the middle of the window lights up as you scroll, or the one you point at. Each fills with its own colour in its own way: lanes race in, bricks stack up, sand rises (`data-fill` in shelf.css). */
export function GameList() {
  const saved = useSaved(), hydrated = useHydrated(), [at, setAt] = useState<Toy['id']>('run'), list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    let frame = 0; const rows = [...list.current!.children] as HTMLElement[];
    const read = () => { frame = 0; const line = innerHeight * 0.5, box = list.current?.getBoundingClientRect(); if (!box || box.bottom < 0 || box.top > innerHeight) return; let near = 0, best = Infinity; rows.forEach((row, i) => { const { top, height } = row.getBoundingClientRect(), off = Math.abs(top + height / 2 - line); if (off < best) { best = off; near = i; } }); setAt(toys[near].id); };
    const ask = () => { frame ||= requestAnimationFrame(read); }; addEventListener('scroll', ask, { passive: true }); return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); };
  }, []);
  // Rows also slide under a resting cursor while the page scrolls. Only a cursor that really moves may choose.
  const point = (event: PointerEvent, id: Toy['id']) => { if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) setAt(id); };
  return <div className="games" data-at={at}>
    <div className="games-show" aria-hidden="true"><Cover id={at} live /></div>
    <ul ref={list}>{toys.map(toy => { const best = hydrated && toy.scored ? saved.best[toy.id as GameId] : undefined; return <li key={toy.id}><Link to={`/play/${toy.id}`} data-fill={toy.id} data-cursor="Play" data-on={at === toy.id || undefined} onPointerMove={event => point(event, toy.id)} onFocus={() => setAt(toy.id)} onClick={sfx.coin}><span className="games-fill" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</span><span className="games-thumb"><Cover id={toy.id} live={false} /></span><strong>{toy.name}</strong><span className="games-line">{toy.line}</span>{best ? <em>Best {best}</em> : null}</Link></li>; })}</ul>
  </div>;
}
