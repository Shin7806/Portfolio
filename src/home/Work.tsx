import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { projects } from '../data/projects';
import { sheets } from '../data/sheets';
import { storyBySlug } from '../data/work';
import { useHydrated } from '../hydrated';
import { reducedMotion } from '../state/store';
import { Clip } from '../ui/Media';
import { Ripple } from '../ui/Ripple';
import { glide } from '../lib/scroll';
import { Icon } from '../ui/Icon';
import { KeyLink } from '../ui/Key';
import { sfx } from '../lib/sound';

const items = sheets.map(sheet => { const project = projects.find(item => item.id === sheet.id)!, story = storyBySlug(sheet.id)!, { meta } = story, shots = story.sections.flatMap(part => [...part.shots ?? [], ...part.examples?.map(example => example.shots[0]) ?? []]).filter(shot => !shot.phone && shot.base !== story.cover.base).slice(0, 3); return { sheet, project, shots, made: meta.find(row => ['Stack', 'Tools'].includes(row.label))?.value }; }), LAST = items.length - 1;
const clamp = (n: number, from = 0, to = 1) => Math.min(to, Math.max(from, n)), ease = (t: number) => t * t * (3 - 2 * t);
/** Each project rests for a while before the next one slides over it. */
const rest = (raw: number) => { const i = Math.floor(raw); return i + ease(clamp((raw - i - 0.2) / 0.6)); };

/** The work: an index with a progress rail on the left, a deck of cards on the right. Scrolling deals the cards; finished ones stay as edges at the top and the next one waits at the bottom. */
export function Work() {
  const section = useRef<HTMLElement>(null), deck = useRef<HTMLDivElement>(null), rail = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), hydrated = useHydrated(), [at, setAt] = useState(0), flat = hydrated && reducedMotion();
  const go = useCallback((to: number) => {
    const host = section.current!, i = clamp(to, 0, LAST); sfx.slot();
    if (reducedMotion()) { deck.current!.children[i].scrollIntoView(); return; }
    glide(host.getBoundingClientRect().top + scrollY + (host.offsetHeight - pin.current!.offsetHeight) * i / LAST);
  }, []);
  useEffect(() => {
    if (reducedMotion()) return;
    const host = section.current!, cards = [...deck.current!.children] as HTMLElement[]; let frame = 0, now = -1, last = 0, shown = 0, gone = false;
    const target = () => rest(clamp(-host.getBoundingClientRect().top / Math.max(1, host.offsetHeight - (pin.current?.offsetHeight ?? innerHeight))) * LAST);
    const place = () => {
      if (!deck.current || gone) return; // A last frame can still arrive while the page is leaving.
      const tall = cards[0].offsetHeight, peek = parseFloat(getComputedStyle(deck.current!).getPropertyValue('--peek'));
      cards.forEach((card, i) => {
        const d = i - now, back = clamp(-d, 0, 3);
        const y = d > 1 ? tall + 12 + (d - 1) * (peek + 30) : d > 0 ? d * (tall + 12) : -14 * back + back * back * 1.4, scale = d > 0 ? 1 - 0.035 * clamp(d) : 1 - 0.042 * back;
        card.style.transform = `translate3d(0,${y.toFixed(2)}px,0) rotateX(${(d > 0 ? -7 * Math.sin(clamp(d) * Math.PI) : 0).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.visibility = d > 2 || d < -3 ? 'hidden' : 'visible'; card.style.setProperty('--in', clamp(d).toFixed(3)); card.style.setProperty('--dim', (back * 0.16).toFixed(3));
      });
      rail.current?.style.setProperty('--at', now.toFixed(3));
      const near = clamp(Math.round(now), 0, LAST); if (near !== shown) { shown = near; setAt(near); }
    };
    const loop = (time: number) => { const want = target(), dt = Math.min(0.05, Math.max(0, time - last) / 1000); last = time; now += (want - now) * (1 - Math.exp(-dt * 18)); if (Math.abs(want - now) < 0.0006) now = want; place(); frame = now === want ? 0 : requestAnimationFrame(loop); };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const fit = () => { now = target(); place(); };
    const key = (event: KeyboardEvent) => { const box = host.getBoundingClientRect(), by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (!by || box.top > innerHeight / 2 || box.bottom < innerHeight / 2 || document.querySelector('dialog[open]') || (event.target as HTMLElement).closest('input, textarea, select, [role="slider"]')) return; event.preventDefault(); go(Math.round(now) + by); };
    fit(); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', fit); addEventListener('keydown', key);
    return () => { gone = true; cancelAnimationFrame(frame); removeEventListener('scroll', wake); removeEventListener('resize', fit); removeEventListener('keydown', key); };
  }, [go]);

  return <section id="work" ref={section} className="works" data-mark="Work" data-flat={flat || undefined} aria-label="Work" tabIndex={-1} style={{ '--n': LAST, '--bg': items[at].sheet.bg, '--glow': items[at].sheet.glow } as CSSProperties}><div ref={pin} className="works-pin">
    <div className="works-wash" aria-hidden="true" />
    <div className="works-side">
      <header><h2>Work</h2><p className="sr-only" aria-live="polite">Showing {items[at].project.title}</p></header>
      <nav ref={rail} className="works-index" aria-label="Projects" style={{ '--at': 0 } as CSSProperties}>
        <span className="works-rail" aria-hidden="true"><i /><b /></span>
        <ol>{items.map(({ sheet, project }, i) => <li key={sheet.id}><button type="button" aria-current={i === at || undefined} aria-label={project.title} onClick={() => go(i)}><span>{project.title}</span><img src={sheet.still} alt="" loading="lazy" /></button></li>)}</ol>
      </nav>
      <div className="works-keys"><button type="button" aria-label="Previous project" disabled={at === 0} onClick={() => go(at - 1)}><Icon name="up" size={20} /></button><button type="button" aria-label="Next project" disabled={at === LAST} onClick={() => go(at + 1)}><Icon name="down" size={20} /></button><Link to="/work" className="text-link">See all</Link></div>
    </div>
    <div ref={deck} className="works-deck">{items.map(({ sheet, project, made, shots }, i) => { const on = i === at || flat; return <article key={sheet.id} className="work-card" data-shot-in style={{ '--bg': sheet.bg, '--on': sheet.fg, '--glow': sheet.glow, '--letters': Math.max(...project.title.split(' ').map(word => word.length)), '--in': Math.min(1, i) } as CSSProperties}>
      <div className="work-in" inert={hydrated && !on}>
        <p className="work-bar" aria-hidden="true"><b>{project.title}</b><span>{project.year}</span></p>
        <div className="work-text"><p className="work-role"><span>{project.role}</span><span>{project.year}</span></p><h3><Link to={project.details} onClick={sfx.slot}>{project.title.split(' ').map((word, k) => <span key={k}>{k > 0 && ' '}<span style={{ '--i': k } as CSSProperties}>{word}</span></span>)}</Link></h3><p>{project.summary}</p>{made && <dl><dt>Made with</dt><dd>{made.split(', ').map((tool, k) => <span key={tool}>{k > 0 && <i>, </i>}{tool}</span>)}</dd></dl>}
          <div className="row"><KeyLink to={project.details} tone="solid" icon="right">Case study</KeyLink><a className="text-link" href={project.href} target="_blank" rel="noopener noreferrer">{project.hrefLabel}<span className="sr-only"> (opens in a new tab)</span></a></div></div>
        <div className="work-show"><div data-shot={sheet.id}>{sheet.video ? <Clip base={sheet.video} caption={project.preview.alt} play={on} /> : <img className="clip" src={sheet.still} alt={project.preview.alt} width={1440} height={900} loading="lazy" />}{on && <Ripple />}<Link to={project.details} tabIndex={-1} aria-hidden="true" data-cursor="Open case study" onClick={sfx.slot} /></div>{shots.length > 1 && <ul className="work-shots" aria-hidden="true">{shots.map(shot => <li key={shot.base}><img src={`${shot.base}-${shot.widths[0]}.webp`} alt="" loading="lazy" /></li>)}</ul>}</div>
      </div>
      {!on && <button type="button" className="work-peek" data-cursor={project.title} data-tip="" tabIndex={-1} aria-hidden="true" onClick={() => go(i)} />}
    </article>; })}</div>
  </div></section>;
}
