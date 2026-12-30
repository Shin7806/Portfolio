import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { timeline } from '../data/site';
import { reducedMotion } from '../state/store';
import { eras, paintYear, ready } from './scenes';

const tones: [bg: string, fg: string][] = [['#E4E6E9', '#111214'], ['#FF6348', '#17100E'], ['#9CCBF5', '#111214'], ['#1D49E8', '#FFFFFF'], ['#C6EB4F', '#14170C'], ['#0E4B3A', '#FFFFFF'], ['#C3AEF2', '#17131F'], ['#FFD21F', '#111214']];
const years = eras.map((era, i) => {
  const all = timeline.find(item => item.year === era.year)?.entries ?? [], main = all.find(entry => ['milestone', 'education'].includes(entry.kind) && entry.title !== 'BCA completed') ?? all.find(entry => entry.kind === 'project') ?? all[0], shipped = all.filter(entry => entry.kind === 'project'), last = i === eras.length - 1;
  return { era, tone: tones[i], title: last ? 'Designing and shipping' : main?.title ?? '', body: last ? 'Five products live, a degree finished, and a full-time job building the tools a laminate business runs on.' : main?.body ?? '', links: last ? shipped : shipped.filter(entry => entry !== main), more: all.filter(entry => entry.kind === 'behance'), insta: all.find(entry => entry.kind === 'instagram')?.title };
});

/** One poster per year. Scrolling down moves the row sideways. With reduced motion, or on a screen too short to hold a poster, it is a row to swipe. */
export function Years() {
  const section = useRef<HTMLElement>(null), hold = useRef<HTMLDivElement>(null), track = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const host = section.current!, row = track.current!, canvases = [...row.querySelectorAll('canvas')], wide = matchMedia('(min-width: 900px)'), pinned = matchMedia('(min-width: 900px), (min-height: 520px)'), still = reducedMotion(); let frame = 0, last: string[] = [];
    const paint = (i: number, shift: number) => { const node = canvases[i], w = node.clientWidth, h = node.clientHeight, k = Math.min(devicePixelRatio, 2); if (!w) return; if (node.width !== Math.round(w * k)) { node.width = Math.round(w * k); node.height = Math.round(h * k); } paintYear(node.getContext('2d')!, eras[i], w, h, [0.52, 0.32, 0.4, 0.4, 0.5, 0.5, 0.5, 0.5][i], shift, k); };
    const read = () => {
      frame = 0; const box = host.getBoundingClientRect(); if (box.bottom < -200 || box.top > innerHeight + 400) return;
      // What stays put is the dark panel on a wide screen, and the heading together with the panel on a phone.
      if (pinned.matches && !still) { const pin = row.parentElement!, stays = wide.matches ? pin : hold.current!, before = wide.matches ? (pin.previousElementSibling as HTMLElement).offsetHeight : 0, now = stays.getBoundingClientRect(), part = Math.min(1, Math.max(0, (now.top - box.top - before) / (box.height - before - now.height))); row.scrollLeft = 0; row.style.transform = `translate3d(${-part * (row.scrollWidth - row.parentElement!.clientWidth)}px,0,0)`; } else row.style.transform = '';
      canvases.forEach((node, i) => { const at = node.getBoundingClientRect(); if (at.right < -50 || at.left > innerWidth + 50) return; const shift = still ? 0 : Math.round((at.left + at.width / 2 - innerWidth / 2) * -0.12), key = `${shift}:${node.clientWidth}`; if (last[i] !== key) { last[i] = key; paint(i, shift); } });
    };
    const ask = () => { frame ||= requestAnimationFrame(read); }, fit = () => { last = []; ask(); };
    const watch = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) return; watch.disconnect(); eras.forEach(era => void ready(era).then(fit)); }, { rootMargin: '1200px' }); watch.observe(host);
    fit(); addEventListener('scroll', ask, { passive: true }); row.addEventListener('scroll', ask, { passive: true }); addEventListener('resize', fit);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); removeEventListener('scroll', ask); row.removeEventListener('scroll', ask); removeEventListener('resize', fit); };
  }, []);
  return <section id="years" className="years" data-mark="Years" ref={section} aria-labelledby="years-title" tabIndex={-1}><div ref={hold} className="years-hold"><div className="wrap years-head"><h2 id="years-title" className="big">Since 2019</h2><p className="lead">Five years on a 2 GB RAM tablet, then a laptop.</p></div><div className="years-pin">
    <ol ref={track} className="years-row">{years.map(({ era, tone, title, body, links, more, insta }) => <li key={era.year} style={{ '--bg': tone[0], '--on': tone[1] } as CSSProperties}>
      <div className="year"><strong>{era.year}</strong><canvas aria-hidden="true" /></div>
      <div className="year-text"><h3>{title}</h3><p>{body}</p>
        {(links.length > 0 || more.length > 0 || insta) && <p className="year-links">{links.map(entry => <Link key={entry.title} to={entry.href!}>{entry.title}</Link>)}{more.map(entry => <a key={entry.title} href={entry.href} target="_blank" rel="noopener noreferrer">{entry.title}<span className="sr-only"> (opens in a new tab)</span></a>)}{insta && <Link to="/posters">{insta}</Link>}</p>}</div>
    </li>)}</ol>
  </div></div></section>;
}
