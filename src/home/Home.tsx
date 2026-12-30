import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { Footer, useMeta, useTheme } from '../ui/Chrome';
import { KeyLink } from '../ui/Key';
import { projects } from '../data/projects';
import { sheets } from '../data/sheets';
import { profile } from '../data/profile';
import { seo } from '../data/seo';
import { get, inkOf, useSaved } from '../state/store';
import { Flow } from '../ui/Flow';
import { arrived } from '../lib/load';
import { still } from '../lib/move';
import { Breathe } from '../ui/Breathe';
import { Settle } from '../ui/Settle';
import { useTime } from '../widgets/parts';
import type { Fan } from '../fan/fan';
import Board from '../widgets/Board';
import { Work } from './Work';
import { Brief } from './Brief';
import { Years } from './Years';
import { Extras } from './Extras';
import { Toolkit } from './Toolkit';
import { Contact } from './Contact';
import '../styles/home.css';

/** The sample book without WebGL: the same strips, drawn by the browser. */
const PlainFan = () => <div className="plain-fan" aria-hidden="true">{sheets.map((sheet, i) => <span key={sheet.id} style={{ background: sheet.bg, color: sheet.fg, zIndex: 9 - i, '--turn': `${-50 + i * 14}deg` } as CSSProperties}><b>{projects.find(item => item.id === sheet.id)!.title}</b></span>)}</div>;

function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null), fan = useRef<Fan | null>(null), links = useRef<HTMLElement>(null), saved = useSaved(), [mode, setMode] = useState<'wait' | 'live' | 'plain'>('wait');
  useEffect(() => {
    let dead = false, was = -1; const node = canvas.current!;
    void still().then(() => import('../fan/fan')).then(async ({ Fan }) => {
      if (dead) return; const made = new Fan(node); fan.current = made; made.setInk(inkOf(get()).up);
      made.onPick = index => { links.current?.querySelectorAll('a')[index]?.click(); };
      made.onHover = index => { if (index === was) return; was = index; node.dataset.cursor = index < 0 ? 'none' : projects.find(item => item.id === sheets[index].id)!.title; document.dispatchEvent(new Event('recheck')); };
      await made.start(); if (!dead) { setMode('live'); arrived('fan'); }
    }).catch(() => { if (!dead) { setMode('plain'); arrived('fan'); } });
    const scroll = () => { if (fan.current) { fan.current.scroll = scrollY / innerHeight; fan.current.setActive(scrollY < innerHeight * 1.1); } };
    addEventListener('scroll', scroll, { passive: true });
    return () => { dead = true; removeEventListener('scroll', scroll); fan.current?.dispose(); fan.current = null; };
  }, []);
  const { up } = inkOf(saved), time = useTime('Asia/Kolkata');
  useEffect(() => { fan.current?.setInk(up); }, [up]);
  return <section className="panel hero" data-mark="Top" aria-labelledby="name"><Flow />
    <Breathe as="h1" id="name" wave={5} text="Dhruv Poddar" />
    <div className="hero-fan" data-mode={mode}>{mode === 'plain' ? <PlainFan /> : <canvas ref={canvas} aria-hidden="true" />}<nav ref={links} className="sr-only" aria-label="Projects in the sample book">{sheets.map(sheet => <Link key={sheet.id} to={`/work/${sheet.id}`} tabIndex={-1}>{projects.find(item => item.id === sheet.id)!.title}</Link>)}</nav></div>
    <div className="hero-text"><p><Settle>I design products and write the code that ships them.</Settle></p><div className="row"><KeyLink to="/#work" icon="down">See the work</KeyLink><KeyLink to="/resume" tone="line">Résumé</KeyLink></div></div>
    <ul className="hero-foot"><li>Product designer and developer</li><li>Bengaluru{time ? `, ${time.text}` : ''}</li><li><i className="pulse" aria-hidden="true" />{profile.availability}</li></ul>
  </section>;
}

export default function Home() {
  useMeta(seo.home); useTheme();
  return <div className="home"><main id="main">
    <Hero />
    <section id="board" className="wrap home-board" data-mark="Widgets" tabIndex={-1}><Board /></section>
    <Work /><Brief /><Toolkit /><Years /><Extras /><Contact />
  </main><Footer /></div>;
}
