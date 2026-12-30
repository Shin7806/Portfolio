import { useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { Back } from '../ui/Back';
import { Page, useMeta, useTheme } from '../ui/Chrome';
import { categories, posts, type Post } from '../data/archive-posts';
import { seo } from '../data/seo';
import { sfx } from '../lib/sound';
import '../styles/posters.css';


/** One post on the wall. Moving the mouse across it flips through its slides. */
function Card({ post, index }: { post: Post; index: number }) {
  const [at, setAt] = useState(0), n = post.slides.length, slide = post.slides[at], first = post.slides[0];
  const scrub = (event: PointerEvent<HTMLElement>) => { if (event.pointerType !== 'mouse') return; const box = event.currentTarget.getBoundingClientRect(); setAt(Math.min(n - 1, Math.max(0, Math.floor((event.clientX - box.left) / box.width * n)))); };
  return <li id={post.post} data-poster={post.post} data-slide={at}><Link to={`/posters#${post.post}`} className="poster" data-cursor="Open" onPointerEnter={() => post.slides.forEach(item => { new Image().src = `${item.base}-600.webp`; })} onPointerMove={scrub} onPointerLeave={() => setAt(0)} onClick={sfx.slot}>
    <span className="poster-art" style={{ aspectRatio: `${first.width} / ${first.height}` }}><img src={`${slide.base}-600.webp`} srcSet={`${slide.base}-600.webp 600w, ${slide.base}-1200.webp 1200w`} sizes="(min-width: 900px) 420px, 46vw" width={first.width} height={first.height} alt={post.title} loading={index < 3 ? 'eager' : 'lazy'} /><span className="poster-ticks" aria-hidden="true">{post.slides.map((item, i) => <i key={item.base} data-on={i === at || undefined} />)}</span></span>
    <span className="poster-text"><strong>{post.title}</strong><span>{post.cat}, {post.year}</span></span>
  </Link></li>;
}

/** The kind being shown, kept while the visitor looks around so Back finds the same wall. */
let lastKind = 'All';
const keepKind = (name: string) => { lastKind = name; };
export default function PostersPage() {
  useMeta(seo.posters); useTheme();
  const [kind, setKind] = useState(lastKind), show = (name: string) => { keepKind(name); setKind(name); };
  return <Page dark><div className="wrap wall">
    <header><Back to="/" /><h1 className="huge is-long">Posters and identities</h1><p className="lead">Posts from Shinchan GFX since {posts.at(-1)!.year}: anime art, logos, banners and early interfaces. <span className="fine">Move across a poster to flip through it.</span><span className="coarse">Tap a poster to flip through it.</span></p>
      <div className="wall-kinds" role="group" aria-label="Show">{categories.map(name => <button key={name} type="button" aria-pressed={kind === name} onClick={() => { sfx.tap(); show(name); }}>{name}</button>)}</div></header>
    <ul className="wall-grid">{posts.map((post, i) => ({ post, i })).filter(({ post }) => kind === 'All' || post.cat === kind).map(({ post, i }) => <Card key={post.post} post={post} index={i} />)}</ul>
  </div></Page>;
}
