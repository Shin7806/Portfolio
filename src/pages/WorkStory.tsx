import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router';
import { Footer, Page, useMeta, useTheme } from '../ui/Chrome';
import { Back } from '../ui/Back';
import { Key, KeyLink } from '../ui/Key';
import { Clip, Picture } from '../ui/Media';
import { sheets } from '../data/sheets';
import { stories, storyBySlug, storyMeta, type Example, type Section, type Story } from '../data/work';
import { seo } from '../data/seo';
import { sfx } from '../lib/sound';
import '../styles/work.css';

/** A bar moves down the list of chapters as you read. */
function Chapters({ sections }: { sections: Section[] }) {
  const list = useRef<HTMLOListElement>(null), [active, setActive] = useState(0);
  useEffect(() => {
    let frame = 0;
    const read = () => { frame = 0; let now = 0; sections.forEach((_, i) => { const node = document.getElementById(`part-${i}`); if (node && node.getBoundingClientRect().top < innerHeight * 0.45) now = i; }); setActive(now); };
    const scroll = () => { frame ||= requestAnimationFrame(read); };
    read(); addEventListener('scroll', scroll, { passive: true }); return () => { removeEventListener('scroll', scroll); cancelAnimationFrame(frame); };
  }, [sections]);
  return <nav className="chapters" aria-label="Chapters"><span className="chapters-bar" aria-hidden="true" style={{ transform: `translateY(${active * 38}px)` }} />
    <ol ref={list}>{sections.map((section, i) => <li key={section.label}><a href={`#part-${i}`} aria-current={active === i || undefined}>{section.label}</a></li>)}</ol></nav>;
}

function Examples({ items }: { items: Example[] }) {
  const [active, setActive] = useState(0), [index, setIndex] = useState(0), [live, setLive] = useState(false), tabs = useRef<HTMLDivElement>(null);
  const choose = (to: number) => { sfx.slot(); setActive(to); setIndex(0); setLive(false); };
  const key = (event: KeyboardEvent) => { const to = { ArrowRight: (active + 1) % items.length, ArrowLeft: (active - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[event.key]; if (to === undefined) return; event.preventDefault(); choose(to); (tabs.current?.children[to] as HTMLElement)?.focus(); };
  return <div className="examples">
    <div className="examples-tabs" role="tablist" aria-label="Examples" ref={tabs}>{items.map((item, i) => <button key={item.id} type="button" role="tab" id={`tab-${item.id}`} aria-controls={`panel-${item.id}`} aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => choose(i)} onKeyDown={key}><strong>{item.name}</strong><span>{item.from}</span></button>)}</div>
    {items.map((item, i) => { const shot = item.shots[i === active ? index : 0]; return <div key={item.id} role="tabpanel" id={`panel-${item.id}`} aria-labelledby={`tab-${item.id}`} hidden={i !== active} className="examples-panel">
      <div className="examples-stage">{live && i === active ? <iframe src={item.live} title={`${item.name} in 3D`} allow="fullscreen" /> : <Picture shot={shot} sizes="(min-width: 1000px) 900px, 92vw" />}</div>
      <div className="examples-thumbs" role="group" aria-label={`${item.name}: pictures`}>{item.shots.map((thumb, k) => <button key={thumb.base} type="button" aria-pressed={!live && k === index} onClick={() => { sfx.tap(); setIndex(k); setLive(false); }}>{thumb.caption}</button>)}</div>
      <p>{item.body}</p>
      <dl className="facts">{item.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      <div className="row"><Key tone="pop" icon={live ? 'close' : 'play'} onClick={() => setLive(value => !value)}>{live ? 'Close 3D' : 'Try it in 3D'}</Key><a className="text-link" href={item.live} target="_blank" rel="noopener noreferrer">Open full page<span className="sr-only"> (opens in a new tab)</span></a></div>
      {item.credit && <p className="examples-credit">{item.credit.text} <a href={item.credit.href} target="_blank" rel="noopener noreferrer">{item.credit.label}</a></p>}
    </div>; })}
  </div>;
}

function Part({ section, index }: { section: Section; index: number }) {
  const shots = section.shots ?? [], phones = shots.length > 0 && shots.every(shot => shot.phone);
  return <section id={`part-${index}`} className="part" data-mark={section.label} aria-labelledby={`part-${index}-title`}>
    <p className="part-label">{section.label}</p>
    <h2 id={`part-${index}-title`} className="mid">{section.title}</h2>
    {section.body.map(text => <p key={text.slice(0, 24)} className="part-text">{text}</p>)}
    {section.list && <ul className="part-list">{section.list.map(item => <li key={item}>{item}</li>)}</ul>}
    {section.clip && <figure className="part-clip"><Clip base={section.clip.base} caption={section.clip.caption} ratio={section.clip.ratio} corner={section.clip.corner ?? 'top'} /><figcaption>{section.clip.caption}</figcaption></figure>}
    {section.side && <figure className="part-side"><Picture shot={section.side} sizes="(min-width: 800px) 480px, 92vw" /><figcaption>{section.side.caption}</figcaption></figure>}
    {section.table && <div className="part-table"><table><thead><tr>{section.table.columns.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead><tbody>{section.table.rows.map(([name, value]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td></tr>)}</tbody></table></div>}
    {section.examples && <Examples items={section.examples} />}
    {shots.length > 0 && <div className="part-shots" data-kind={phones ? 'phones' : shots.length === 1 ? 'one' : shots.length === 3 ? 'three' : 'two'}>{shots.map(shot => <figure key={shot.base}><Picture shot={shot} sizes={phones ? '(min-width: 800px) 240px, 45vw' : '(min-width: 1000px) 900px, 92vw'} />{shot.caption && <figcaption>{shot.caption}</figcaption>}</figure>)}</div>}
  </section>;
}

function Tale({ story }: { story: Story }) {
  const sheet = sheets.find(item => item.id === story.slug)!, next = stories[(stories.indexOf(story) + 1) % stories.length], after = sheets.find(item => item.id === next.slug)!;
  return <Page footer={false} className="is-story" style={{ '--bg': sheet.bg, '--on': sheet.fg, '--glow': sheet.glow, '--dark': sheet.dark } as CSSProperties}>
    <article className="story" aria-labelledby="story-title">
      <header className="story-head" data-mark="Top"><div className="wrap"><Back to="/work" />
        <h1 id="story-title">{story.title}</h1>
        <div className="story-line"><p className="lead">{story.tagline}</p><div className="row"><KeyLink to={story.link.href} tone="solid" icon="out">{story.link.label}</KeyLink>{story.source && <a className="text-link" href={story.source.href} target="_blank" rel="noopener noreferrer">{story.source.label}<span className="sr-only"> (opens in a new tab)</span></a>}</div></div>
      </div></header>
      <figure className="wrap story-show">{story.motion ? <Clip base={story.motion.base} caption={story.motion.caption} ratio={story.motion.ratio} /> : <Picture shot={story.cover} sizes="(min-width: 1300px) 1280px, 92vw" priority />}</figure>
      <div className="wrap story-facts"><p className="story-intro">{story.intro}</p><dl className="facts">{story.meta.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></div>
      {story.stats && <dl className="wrap story-stats">{story.stats.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl>}
      <div className="wrap story-body"><Chapters sections={story.sections} /><div className="story-parts">{story.sections.map((section, i) => <Part key={section.label} section={section} index={i} />)}</div></div>
      <div className="story-end on-dark">
        <div className="wrap">
          {story.outcome && <section aria-labelledby="outcome"><h2 id="outcome" className="big">{story.outcome.title}</h2>{story.outcome.body.map(text => <p key={text.slice(0, 24)} className="lead">{text}</p>)}</section>}
        </div>
        <Link to={`/work/${next.slug}`} className="story-next" data-shot-in data-cursor="Next project" onClick={sfx.slot} style={{ '--bg': after.bg, '--on': after.fg, '--glow': after.glow } as CSSProperties}><span className="wrap"><span>Next project</span><strong>{next.title}</strong><span className="lead">{next.tagline}</span><img data-shot={next.slug} src={after.still} alt="" loading="lazy" /></span></Link>
      </div>
      <Footer />
    </article>
  </Page>;
}

export default function WorkStory() {
  const { slug } = useParams(), story = storyBySlug(slug);
  useMeta(story ? storyMeta(story) : seo.missing); useTheme();
  if (!story) return <Page><section className="message"><h1 className="big">No such project</h1><KeyLink to="/work" icon="left">All work</KeyLink></section></Page>;
  return <Tale key={story.slug} story={story} />;
}
