import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { Page, useMeta, useTheme } from '../ui/Chrome';
import { projects } from '../data/projects';
import { sheets } from '../data/sheets';
import { seo } from '../data/seo';
import { Flow } from '../ui/Flow';
import { Settle } from '../ui/Settle';
import { Preview } from '../ui/Preview';
import { reducedMotion } from '../state/store';
import { useHydrated } from '../hydrated';
import { Icon } from '../ui/Icon';
import { sfx } from '../lib/sound';
import '../styles/stage.css';
import '../styles/work.css';

const items = sheets.map(sheet => ({ sheet, project: projects.find(item => item.id === sheet.id)! }));
/** The filters, and which projects belong to each. */
const kinds: { name: string; ids: string[] }[] = [{ name: 'All', ids: items.map(item => item.sheet.id) }, { name: 'Live products', ids: ['rs360', 'rsgl', 'linknest', 'skillbridge'] }, { name: '3D and tools', ids: ['vesper', 'rittai'] }, { name: 'Design studies', ids: ['neurotwin', 'logofolio'] }];
const paint = ({ bg, fg, glow }: (typeof sheets)[number]) => ({ '--bg': bg, '--on': fg, '--glow': glow }) as CSSProperties;

/** The project shown beside the title. */
const newest = items.find(item => item.sheet.id === 'rittai')!;

/** A project's card. Its clip plays while it is on screen, and can be paused. */
function Swatch({ sheet, project, first }: (typeof items)[number] & { first: boolean }) {
  const clip = useRef<HTMLVideoElement>(null), hydrated = useHydrated(), [paused, setPaused] = useState(false), still = hydrated && reducedMotion();
  useEffect(() => { const node = clip.current; if (!node || still) return; const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !paused) node.play().catch(() => {}); else node.pause(); }, { threshold: 0.4 }); watch.observe(node); return () => watch.disconnect(); }, [paused, still]);
  return <li data-shot-in data-mark={project.title}><Link to={project.details} data-cursor="Open case study" onClick={sfx.slot} style={paint(sheet)}>
    <span className="swatch-show" data-shot={sheet.id}>{sheet.video ? <video ref={clip} poster={sheet.still} muted loop playsInline preload={first ? 'metadata' : 'none'} aria-hidden="true"><source src={`${sheet.video}.webm`} type="video/webm" /><source src={`${sheet.video}.mp4`} type="video/mp4" /></video> : <img src={sheet.still} alt="" loading={first ? 'eager' : 'lazy'} />}</span>
    <h2>{project.title}</h2><p>{project.summary}</p><p className="swatch-foot"><span>{project.role}</span><span>{project.year}</span></p>
  </Link>{sheet.video && !still && <button type="button" className="clip-key" aria-label={paused ? `Play the ${project.title} clip` : `Pause the ${project.title} clip`} onClick={() => setPaused(value => !value)}><Icon name={paused ? 'play' : 'pause'} size={18} /></button>}</li>;
}

/** The filter in use, kept while the visitor looks around so Back finds the same list. */
let lastKind = 0;
const keepKind = (i: number) => { lastKind = i; };

/** Every case study: the newest one beside the title, then all of them as swatches. */
export default function WorkIndex() {
  useMeta(seo.work); useTheme(); const [kind, setKind] = useState(lastKind), shown = items.filter(item => kinds[kind].ids.includes(item.sheet.id));
  return <Page className="is-stage">
    <section className="panel stage stage-work" data-mark="Top" aria-labelledby="work-name"><Flow /><div className="stage-text"><h1 id="work-name"><Settle>Work</Settle></h1><p className="lead">Eight projects: five shipped this year, one rebuilt, one researched, and a collection of identities.</p></div><Preview to={newest.project.details} label="Newest project" name={newest.project.title} note={`${newest.project.role}, ${newest.project.year}`} cursor="Open case study"><img src={newest.sheet.still} width={1440} height={900} alt="" /></Preview></section>
    <div className="wrap work">
      <div className="w-seg work-kinds" role="group" aria-label="Show">{kinds.map((item, i) => <button key={item.name} type="button" aria-pressed={kind === i} onClick={() => { sfx.tap(); keepKind(i); setKind(i); }}>{item.name}<sup>{item.ids.length}</sup></button>)}</div>
      <ul className="swatches" key={kind}>{shown.map((item, i) => <Swatch key={item.sheet.id} {...item} first={i < 2} />)}</ul>
    </div></Page>;
}
