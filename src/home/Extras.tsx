import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { posts } from '../data/archive-posts';
import { KeyLink } from '../ui/Key';
import { reducedMotion } from '../state/store';

/** Two rows of posters. On a computer they slide past each other with the scroll; on a phone or tablet they are swiped by hand. */
export function Extras() {
  const band = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion()) return; const node = band.current!, rows = [...node.children] as HTMLElement[], wide = matchMedia('(min-width: 900px)'); let frame = 0;
    const read = () => { frame = 0; if (!wide.matches) { rows.forEach(row => { row.style.transform = ''; }); return; } const box = node.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) return; const part = (innerHeight - box.top) / (innerHeight + box.height); rows.forEach((row, i) => { const room = row.scrollWidth - node.clientWidth; row.style.transform = `translate3d(${-room * (i ? 0.75 - part * 0.5 : 0.25 + part * 0.5)}px,0,0)`; }); };
    const ask = () => { frame ||= requestAnimationFrame(read); }; read(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  return <section className="band" data-mark="Posters" aria-labelledby="band-title"><div className="wrap band-head"><h2 id="band-title" className="big">Posters and identities</h2><KeyLink to="/posters" tone="line" icon="right">See all of them</KeyLink></div>
      <div ref={band} className="band-rows">{[posts.slice(0, 6), posts.slice(6)].map((row, i) => <ul key={i}>{row.map(post => <li key={post.post} data-poster={post.post} style={{ aspectRatio: `${post.slides[0].width} / ${post.slides[0].height}` }}><Link to={`/posters#${post.post}`} aria-label={post.title} data-cursor="Open"><img src={`${post.slides[0].base}-600.webp`} width={post.slides[0].width} height={post.slides[0].height} alt="" loading="lazy" /></Link></li>)}</ul>)}</div>
    </section>;
}
