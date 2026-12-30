import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { resolveTheme, useSaved, type Theme } from '../state/store';
import { useHydrated } from '../hydrated';
import { sfx } from '../lib/sound';
import { music, tracks, useMusic } from '../lib/music';
import { logoPaths } from '../resume/data';
import { socials } from '../data/content';
import { profile } from '../data/profile';
import { BrandIcon, type Brand } from './BrandIcon';
import { Icon, type IconName } from './Icon';
import { Toaster } from 'sonner';
import { say } from './say';
import { flipTheme } from '../lib/move';

const Board = lazy(() => import('../widgets/Board'));

export function Mark({ size = 28 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 180 180" aria-hidden="true">{logoPaths.map(d => <path key={d} d={d} fill="currentColor" />)}</svg>;
}

/** Keeps the page's light and ink in step with the visitor's choice, and with daytime in Bengaluru while the light is on auto. */
export function useTheme(): Theme {
  const saved = useSaved(), hydrated = useHydrated(), theme = hydrated ? resolveTheme(saved.theme) : 'light';
  useEffect(() => {
    const apply = () => {
      const root = document.documentElement, now = resolveTheme(saved.theme), { own } = saved; root.dataset.theme = now; root.dataset.ink = saved.ink;
      for (const [name, value] of [['--ink', own.ink], ['--on-ink', own.on], ['--ink-a', own.a], ['--ink-b', own.b], ['--ink-up', own.up]]) if (saved.ink === 'own') root.style.setProperty(name, value); else root.style.removeProperty(name);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', now === 'dark' ? '#111214' : '#F1F2F4');
    };
    apply(); const timer = window.setInterval(apply, 60_000); return () => clearInterval(timer);
  }, [saved]);
  return theme;
}

/** The widget board as a side panel, for every page that does not have it in the page. */
function Drawer({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const node = dialog.current!; if (!node.open) node.showModal(); }, []);
  // Backdrop clicks are a shortcut; Escape and the Close button do the same.
  /* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */
  return <dialog ref={dialog} className="drawer" aria-label="Widgets" onClose={close} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
    <div className="drawer-in"><Suspense fallback={null}><Board side /></Suspense><button type="button" className="drawer-close" onClick={() => dialog.current?.close()} aria-label="Close widgets"><Icon name="close" size={22} /></button></div><div data-notes><Toaster id="over" position="bottom-center" offset={{ bottom: 28 }} mobileOffset={{ bottom: 28 }} /></div>
  </dialog>;
}

const links: { to: string; label: string; icon: IconName }[] = [
  { to: '/work', label: 'Work', icon: 'briefcase' },
  { to: '/resume', label: 'Résumé', icon: 'script' },
  { to: '/play', label: 'Playground', icon: 'input' },
];

/** Three islands: home on the left, the pages in the middle, the tools on the right. On a phone the pages and tools become one island of icons at the bottom, and the light switch sits at the top right. A soft pill follows the cursor along the links and rests on the page you are on. */
export function Nav() {
  const { pathname } = useLocation(), playing = useMusic(), [open, setOpen] = useState(false), name = playing.own ?? tracks[playing.track].name, home = pathname === '/', list = useRef<HTMLElement>(null), glow = useRef<HTMLSpanElement>(null), [seenOn, setSeenOn] = useState(pathname);
  if (seenOn !== pathname) { setSeenOn(pathname); setOpen(false); }
  const toggle = () => { say(playing.on ? 'Music paused' : `Playing ${name}`, { icon: playing.on ? 'pause' : 'play' }); music.toggle(); };
  const rest = useCallback((to?: Element | null, soft = false) => { const pill = glow.current!, link = to ?? list.current!.querySelector('.active'); if (!link) { delete pill.dataset.on; return; } const node = link as HTMLElement; if (!('on' in pill.dataset)) { pill.style.transition = 'none'; } pill.style.transform = `translateX(${node.offsetLeft}px)`; pill.style.width = `${node.offsetWidth}px`; void pill.offsetWidth; pill.style.transition = ''; pill.dataset.on = soft ? 'soft' : 'full'; }, []);
  useEffect(() => { rest(); const fit = new ResizeObserver(() => rest()); fit.observe(list.current!); return () => fit.disconnect(); }, [pathname, rest]);
  useEffect(() => { let last = scrollY; /* On a phone the logo and the light switch leave on the way down and return on the way up. */ const read = () => { const y = Math.max(0, scrollY); if (y > 90 && Math.abs(y - last) < 8) return; document.documentElement.toggleAttribute('data-away', y > 90 && y > last); last = y; }; document.documentElement.toggleAttribute('data-away', scrollY > 90); addEventListener('scroll', read, { passive: true }); return () => removeEventListener('scroll', read); }, []);
  const over = (event: PointerEvent<HTMLAnchorElement>) => { if (event.pointerType === 'mouse') rest(event.currentTarget, !event.currentTarget.classList.contains('active')); };
  return <header className="nav">
    <Link to="/" className="nav-mark" aria-label="Dhruv Poddar, home" data-tip="Home"><Mark size={30} /></Link>
    <div className="nav-bar">
      <nav ref={list} aria-label="Main" onPointerLeave={() => rest()}><span ref={glow} className="nav-glow" aria-hidden="true" />{links.map(link => <NavLink key={link.to} to={link.to} onClick={sfx.tap} onPointerEnter={over}><Icon name={link.icon} size={20} /><span className="nav-name">{link.label}</span></NavLink>)}</nav>
      <div className="nav-tools">
        <button type="button" className="nav-music" data-on={playing.on || undefined} onClick={toggle} aria-label={playing.on ? `Pause music: ${name}` : `Play music: ${name}`} data-tip={playing.on ? `Pause ${name}` : 'Play music'}>{playing.on ? <span className="eq" aria-hidden="true"><i /><i /><i /><i /></span> : <Icon name="play" size={19} />}<span className="nav-word">Music</span></button>
        <button type="button" className="nav-light" aria-label="Light or dark" data-tip="Light or dark" onClick={() => { sfx.tap(); flipTheme(); }}><Icon name="sun" size={20} /><Icon name="moon" size={20} /></button>
        {home
          ? <Link to="/#board" className="nav-widgets" aria-label="Widgets" data-tip="Widgets"><Icon name="blocks" size={20} /><span className="nav-word">Widgets</span></Link>
          : <button type="button" className="nav-widgets" aria-label="Widgets" data-tip="Widgets" aria-haspopup="dialog" onClick={() => { sfx.tap(); setOpen(true); }}><Icon name="blocks" size={20} /><span className="nav-word">Widgets</span></button>}
      </div>
    </div>
    {open && <Drawer close={() => setOpen(false)} />}
  </header>;
}

/** One quiet row. A phone shows the profiles as icons, and leaves the row out where the contact card already has it all. */
export function Footer() {
  return <footer className="footer">
    <p>Dhruv Poddar<span>, {profile.location}</span></p>
    <ul><li><Link to="/posters">Posters</Link></li>{socials.map(item => <li key={item.label}><a href={item.href} target="_blank" rel="noopener noreferrer"><BrandIcon name={item.label.toLowerCase() as Brand} size={20} /><span className="foot-word">{item.label}<span className="sr-only"> (opens in a new tab)</span></span></a></li>)}</ul>
  </footer>;
}

/** Frame of every page except home. The header is in App.tsx, so it stays put while pages change. */
export function Page({ children, dark, footer = true, style, className = '' }: { children: ReactNode; dark?: boolean; footer?: boolean; style?: CSSProperties; className?: string }) {
  return <div className={`page ${dark ? 'on-dark' : ''} ${className}`} style={style}><main id="main">{children}</main>{footer && <Footer />}</div>;
}

/** Title and description for client-side navigation; built pages already carry them in their HTML. */
export function useMeta(meta: { title: string; description: string }) {
  useEffect(() => { document.title = meta.title; document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description); }, [meta.title, meta.description]);
}
