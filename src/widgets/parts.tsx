import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { Icon } from '../ui/Icon';
import { ColourPicker } from '../ui/ColourPicker';
import { say } from '../ui/say';
import { makeInk } from '../lib/colour';
import { useHydrated } from '../hydrated';
import { get, inkOf, inks, set, useSaved, type GameId, type Placed, type Size, type WidgetKind } from '../state/store';
import { music, tracks, useMusic } from '../lib/music';
import { sfx } from '../lib/sound';
import { setTheme } from '../lib/move';
import { focusGroups } from '../data/content';
import { categories, posts } from '../data/archive-posts';
import { profile } from '../data/profile';
import { toys } from '../games/list';

type Props = { opt: Record<string, string>; size: Size };
type Choice = { key: string; label: string; values: [value: string, label: string][] };

/* Music */
/** Draws what is playing right now. At rest it settles into a quiet hill. */
function Levels({ look }: { look: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), { on } = useMusic();
  useEffect(() => {
    const node = canvas.current!, g = node.getContext('2d')!, heights = new Float32Array(40); let frame = 0, still = 0;
    const draw = () => {
      const k = Math.min(devicePixelRatio, 2), w = node.clientWidth, h = node.clientHeight; if (node.width !== Math.round(w * k) || node.height !== Math.round(h * k)) { node.width = Math.round(w * k); node.height = Math.round(h * k); }
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); const style = getComputedStyle(node), main = style.getPropertyValue('--lead'), levels = music.levels(), n = Math.min(40, Math.max(14, Math.floor(w / 15)));
      let moving = 0; for (let i = 0; i < n; i++) { const from = 3 * 130 ** (i / n), to = Math.max(from + 1, 3 * 130 ** ((i + 1) / n)); let peak = 0; for (let k = Math.floor(from); k < to; k++) peak = Math.max(peak, levels[k]); const want = on ? Math.min(1, (peak / 255) ** 1.7 * (0.8 + i / n)) : 0.05 + 0.34 * Math.exp(-(((i / n - 0.5) / 0.26) ** 2)) * (0.62 + 0.38 * Math.sin(i * 1.9)), was = heights[i]; heights[i] += (want - was) * (want > was ? 0.45 : 0.12); moving += Math.abs(heights[i] - was); }
      g.fillStyle = g.strokeStyle = main; g.lineCap = 'round';
      if (look === 'rings') { const r = Math.min(w, h) / 2; for (let i = 0; i < 9; i++) { const v = heights[i * 2]; g.globalAlpha = 0.25 + v * 0.75; g.lineWidth = 1.5 + v * r * 0.09; g.beginPath(); g.arc(w / 2, h / 2, r * (0.1 + i * 0.1), 0, 7); g.stroke(); } g.globalAlpha = 1; }
      else if (look === 'line') { g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= n - 1; i++) { const x = 4 + i / (n - 1) * (w - 8), y = h / 2 + (i % 2 ? 1 : -1) * heights[i] * h * 0.46; if (!i) g.moveTo(x, y); else { const px = 4 + (i - 1) / (n - 1) * (w - 8), py = h / 2 + ((i - 1) % 2 ? 1 : -1) * heights[i - 1] * h * 0.46; g.bezierCurveTo((px + x) / 2, py, (px + x) / 2, y, x, y); } } g.stroke(); }
      else { const step = w / n, bar = step * 0.62; for (let i = 0; i < n; i++) { const tall = Math.max(bar, heights[i] * h); g.beginPath(); g.roundRect(i * step + (step - bar) / 2, h - tall, bar, tall, bar / 2); g.fill(); } }
      still = moving < 0.002 ? still + 1 : 0; frame = on || still < 20 ? requestAnimationFrame(draw) : 0;
    };
    draw(); const fit = new ResizeObserver(() => { still = 0; if (!frame) frame = requestAnimationFrame(draw); }); fit.observe(node);
    return () => { cancelAnimationFrame(frame); fit.disconnect(); };
  }, [on, look]);
  return <canvas ref={canvas} className="w-levels" aria-hidden="true" />;
}
function Music({ opt, size }: Props) {
  const playing = useMusic(), saved = useSaved(), picker = useRef<HTMLInputElement>(null), track = tracks[playing.track];
  return <div className="w-music" data-size={size}>
    <Levels look={opt.look ?? 'bars'} />
    <div className="w-music-name"><strong>{playing.own ?? track.name}</strong><span>{playing.own ? 'Your file' : track.mood}</span></div>
    <i className="w-progress" aria-hidden="true"><i style={{ transform: `scaleX(${playing.at})` }} /></i>
    <div className="w-music-keys">
      <button type="button" onClick={() => music.skip(-1)} aria-label="Previous track"><Icon name="back" size={22} /></button>
      <button type="button" className="is-main" onClick={music.toggle} aria-label={playing.on ? 'Pause' : 'Play'}><Icon name={playing.on ? 'pause' : 'play'} size={24} /></button>
      <button type="button" onClick={() => music.skip(1)} aria-label="Next track"><Icon name="next" size={22} /></button>
      {size !== 's' && <><input type="range" className="w-range" style={{ '--v': saved.volume } as CSSProperties} min="0" max="1" step="0.02" value={saved.volume} onChange={event => music.volume(Number(event.target.value))} aria-label="Volume" />
        <button type="button" onClick={() => picker.current?.click()} aria-label="Play a file from your device" data-tip="Play your own file"><Icon name="folder" size={21} /></button>
        <input ref={picker} type="file" accept="audio/*" hidden onChange={async event => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; if (await music.open(file)) say(`Playing ${file.name}`, { icon: 'play' }); else say('This browser can’t play that file. Try an MP3.', { icon: 'close', long: true }); }} /></>}
    </div>
    {size === 'l' && <ol className="w-tracks">{tracks.map((item, i) => <li key={item.name}><button type="button" aria-pressed={!playing.own && playing.track === i} onClick={() => { music.pick(i); if (!playing.on) void music.play(); say(`Playing ${item.name}`, { icon: 'play' }); }}>{item.name}</button></li>)}</ol>}
  </div>;
}

/* Clock */
const cities: Record<string, { name: string; zone?: string }> = { bengaluru: { name: 'Bengaluru', zone: 'Asia/Kolkata' }, here: { name: 'Where you are' }, london: { name: 'London', zone: 'Europe/London' }, newyork: { name: 'New York', zone: 'America/New_York' }, tokyo: { name: 'Tokyo', zone: 'Asia/Tokyo' }, sydney: { name: 'Sydney', zone: 'Australia/Sydney' } };
/** The time in a city, refreshed every second. Null until the page is live, so the built HTML never shows a stale time. */
export function useTime(zone?: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { const tick = () => setNow(Date.now()); tick(); const timer = window.setInterval(tick, 1000); return () => clearInterval(timer); }, []);
  if (now === null) return null;
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(item => [item.type, item.value]));
  return { h: Number(part.hour), m: Number(part.minute), s: Number(part.second), text: `${part.hour}:${part.minute}` };
}
const numbers = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'], steps = ['', 'five past ', 'ten past ', 'quarter past ', 'twenty past ', 'twenty-five past ', 'half past ', 'twenty-five to ', 'twenty to ', 'quarter to ', 'ten to ', 'five to '];
const words = (h: number, m: number) => { const five = Math.round(m / 5), to = five > 6 ? 1 : 0, at = numbers[(h + to) % 12]; return five % 12 === 0 ? `${numbers[(h + (five === 12 ? 1 : 0)) % 12]} o’clock` : `${steps[five]}${at}`; };
function Clock({ opt }: Props) {
  const city = cities[opt.city] ?? cities.bengaluru, time = useTime(city.zone), face = opt.face ?? 'analogue', { h, m, s } = time ?? { h: 10, m: 9, s: 0 };
  return <div className="w-clock" data-face={face}>
    {face === 'analogue' ? <svg viewBox="-50 -50 100 100" role="img" aria-label={time ? `${time.text} in ${city.name}` : city.name}>
      <circle r="49.5" className="w-dial" />{Array.from({ length: 60 }, (_, i) => <line key={i} x1="0" x2="0" y1="-47" y2={i % 5 ? -44.5 : -39} transform={`rotate(${i * 6})`} strokeWidth={i % 5 ? 0.8 : 2.4} />)}
      <line x1="0" x2="0" y1="6" y2="-24" strokeWidth="6" transform={`rotate(${h * 30 + m / 2})`} /><line x1="0" x2="0" y1="6" y2="-37" strokeWidth="4" transform={`rotate(${m * 6 + s / 10})`} /><line className="is-lead" x1="0" x2="0" y1="10" y2="-41" strokeWidth="1.6" transform={`rotate(${s * 6})`} /><circle r="3" className="is-lead" />
    </svg> : <p className="w-time">{face === 'words' ? (time ? words(h, m) : ' ') : time?.text ?? '--:--'}</p>}
    <p className="w-foot"><span>{city.name}</span>{face === 'analogue' && <span>{time?.text}</span>}</p>
  </div>;
}

/* Calendar */
function Calendar({ opt }: Props) {
  const hydrated = useHydrated(), [shift, setShift] = useState(0), [chosen, setChosen] = useState<string | null>(null), [opened] = useState(() => Date.now()), today = new Date(hydrated ? opened + 5.5 * 36e5 : Date.UTC(2026, 0, 1)), first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + shift, 1));
  const monday = opt.start !== 'sunday', lead = (first.getUTCDay() + (monday ? 6 : 0)) % 7, days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate(), name = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }), start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return <div className="w-cal">
    <div className="w-cal-side"><strong>{hydrated ? name.split(' ')[0] : ' '}</strong><span>{hydrated ? name.split(' ')[1] : ' '}</span>
      {chosen ? <a href={`mailto:${profile.email}?subject=${encodeURIComponent(`A call on ${chosen}`)}`}>Ask for a call on {chosen}</a> : <p>Pick a day to ask for a call.</p>}
      <div><button type="button" onClick={() => setShift(n => n - 1)} aria-label="Previous month" disabled={shift < 1}><Icon name="left" size={18} /></button><button type="button" onClick={() => setShift(n => n + 1)} aria-label="Next month"><Icon name="right" size={18} /></button></div></div>
    <div className="w-days" role="group" aria-label={name}>{(monday ? 'MTWTFSS' : 'SMTWTFS').split('').map((day, i) => <span key={i} aria-hidden="true">{day}</span>)}
      {hydrated && Array.from({ length: days }, (_, i) => { const at = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1), label = new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }); return <button key={i} type="button" style={i ? undefined : { gridColumnStart: lead + 1 }} aria-label={label} aria-pressed={chosen === label} data-today={at === start || undefined} disabled={at < start} onClick={() => { sfx.tap(); setChosen(chosen === label ? null : label); }}>{i + 1}</button>; })}</div>
  </div>;
}

/* Focus timer */
function Focus({ opt }: Props) {
  const total = Number(opt.length ?? 25) * 60, [left, setLeft] = useState(total), [ends, setEnds] = useState<number | null>(null), [length, setLength] = useState(total);
  if (length !== total) { setLength(total); setLeft(total); setEnds(null); }
  useEffect(() => { if (ends === null) return; const timer = window.setInterval(() => { const now = Math.max(0, Math.round((ends - Date.now()) / 1000)); setLeft(now); if (!now) { setEnds(null); setLeft(total); sfx.win(); say('Time is up. Take a break.', { icon: 'timer', long: true }); } }, 250); return () => clearInterval(timer); }, [ends, total]);
  const lit = Math.ceil(left / total * 60), going = ends !== null, begin = () => { sfx.tap(); setEnds(going ? null : Date.now() + left * 1000); say(going ? 'Timer paused' : `${Math.ceil(left / 60)} minutes of focus`, { icon: 'timer' }); };
  return <div className="w-focus" data-going={going || undefined}>
    <div className="w-focus-dial"><svg viewBox="-50 -50 100 100" aria-hidden="true">{Array.from({ length: 60 }, (_, i) => <line key={i} x1="0" x2="0" y1="-47" y2={i % 5 ? -42 : -38.5} transform={`rotate(${i * 6})`} data-lit={i < lit || undefined} />)}</svg>
      <p role="timer" aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds`}>{`${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`.split('').map((sign, i) => <span key={i}>{sign}</span>)}</p></div>
    <div className="w-foot"><span>{going ? 'Focusing' : left < total ? 'Paused' : 'Focus timer'}</span><span className="w-focus-keys">{left < total && <button type="button" aria-label="Start over" onClick={() => { setEnds(null); setLeft(total); }}><Icon name="reload" size={17} /></button>}<button type="button" className="is-main" aria-label={going ? 'Pause timer' : left < total ? 'Carry on' : 'Start focus'} onClick={begin}><Icon name={going ? 'pause' : 'play'} size={17} /></button></span></div>
  </div>;
}

/* The page's own settings */
/** The ready-made colours, and a picker for any other. */
export function InkPicker({ named = false }: { named?: boolean }) {
  const saved = useSaved(), hydrated = useHydrated(), [open, setOpen] = useState(false), button = useRef<HTMLButtonElement>(null), group = useRef<HTMLDivElement>(null), ring = useRef<HTMLSpanElement>(null), was = useRef({ ink: saved.ink, own: saved.own }), now = hydrated ? saved.ink : null;
  // One outline for all of them. It has the swatches' own corners plus its distance from them, and slides to whichever is chosen.
  useLayoutEffect(() => {
    const line = ring.current!, place = () => { const at = group.current!.querySelector<HTMLElement>('[aria-pressed="true"] > i'); if (!at) return; /* The swatch shrinks while it is pressed or pointed at, so its place comes from the button around it and its size from the layout, which never shrink. */ const { left, top } = at.parentElement!.getBoundingClientRect(), size = getComputedStyle(at), wide = parseFloat(size.width), high = parseFloat(size.height), from = group.current!.getBoundingClientRect(), first = !('on' in line.dataset); if (first) line.style.transition = 'none'; line.style.transform = `translate(${left - from.left - 5}px,${top - from.top - 5}px)`; line.style.width = `${wide + 10}px`; line.style.height = `${high + 10}px`; if (first) { void line.offsetWidth; line.style.transition = ''; line.dataset.on = ''; } };
    place(); const fit = new ResizeObserver(() => { delete line.dataset.on; place(); }); fit.observe(group.current!); return () => fit.disconnect();
  }, [now]);
  const settle = (hex: string) => say('Your colour is on', { swatch: hex, undo: () => set(was.current) });
  return <div ref={group} className="w-inks" role="group" aria-label="Site colour" data-named={named || undefined}><span ref={ring} className="w-ring" aria-hidden="true" />{inks.map(ink => <button key={ink.id} type="button" aria-pressed={now === ink.id} aria-label={ink.name} style={{ '--c': ink.swatch } as CSSProperties} onClick={() => { const from = get().ink; sfx.slot(); set({ ink: ink.id }); if (from !== ink.id) say(ink.name, { swatch: ink.swatch, undo: () => set({ ink: from }) }); }}><i />{named && <span>{ink.name}</span>}</button>)}
    <button ref={button} type="button" className="is-own" aria-pressed={now === 'own'} aria-haspopup="dialog" aria-expanded={open} aria-label="Your own colour" style={now === 'own' ? { '--c': saved.own.ink, '--on': saved.own.on } as CSSProperties : undefined} onClick={() => { sfx.tap(); if (!open) was.current = { ink: get().ink, own: get().own }; setOpen(!open); }}><i><Icon name="palette" size={named ? 28 : 19} /></i>{named && <span>Your own</span>}</button>
    {open && <ColourPicker anchor={button} value={inkOf(saved).swatch} pick={hex => set({ ink: 'own', own: makeInk(hex) })} done={settle} close={() => setOpen(false)} />}</div>;
}
const InkWidget = () => { const saved = useSaved(); return <div className="w-ink"><InkPicker /><p className="w-foot"><span>Site colour</span><span>{inkOf(saved).name}</span></p></div>; };
/** A small sky. The sun or moon stands where it really is over Bengaluru, or at noon or midnight when the visitor has chosen the light themselves. */
function Light() {
  const saved = useSaved(), hydrated = useHydrated(), pick = hydrated ? saved.theme : 'auto', time = useTime('Asia/Kolkata'), hour = pick === 'light' ? 12.4 : pick === 'dark' ? 0.4 : time ? time.h + time.m / 60 : 12.4;
  const day = hour >= 6 && hour < 18.75, part = day ? (hour - 6) / 12.75 : ((hour - 18.75 + 24) % 24) / 11.25, spot = (on: boolean) => ({ '--x': on ? part : 1, '--h': on ? Math.sin(Math.PI * part) : -0.7 }) as CSSProperties;
  return <div className="w-light" data-sky={day ? 'day' : 'night'}><div className="w-sky" aria-hidden="true"><b /><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={`M${Array.from({ length: 25 }, (_, i) => `${8 + i / 24 * 84} ${84 - Math.sin(Math.PI * i / 24) * 60}`).join('L')}`} /></svg><i className="w-sun" style={spot(day)} /><i className="w-moon" style={spot(!day)} /></div>
    <p className="w-foot"><span>{pick === 'auto' ? 'With the sun in Bengaluru' : pick === 'light' ? 'Always light' : 'Always dark'}</span><span>{pick === 'auto' ? time?.text : ''}</span></p>
    <div className="w-seg" role="group" aria-label="Light">{([['light', 'Light'], ['dark', 'Dark'], ['auto', 'By the sun']] as const).map(([id, name]) => <button key={id} type="button" aria-pressed={pick === id} onClick={() => { sfx.tap(); setTheme(id); say(id === 'auto' ? 'Following daylight in Bengaluru' : name, { icon: id === 'dark' ? 'moon' : 'sun' }); }}>{name}</button>)}</div></div>;
}

/* Small things */
const Note = () => { const saved = useSaved(); return <label className="w-note"><span className="sr-only">Your note</span><textarea value={saved.note} maxLength={600} placeholder="Leave yourself a note. It stays in this browser." onChange={event => set({ note: event.target.value })} /></label>; };
function Poster({ opt }: Props) {
  const list = posts.filter(post => !opt.kind || opt.kind === 'All' || post.cat === opt.kind), [at, setAt] = useState(3), post = list[at % list.length], slide = post.slides[0];
  return <div className="w-poster" data-poster={post.post}><Link to={`/posters#${post.post}`} aria-label={`${post.title}, ${post.year}`} data-cursor="Open"><img key={slide.base} src={`${slide.base}-600.webp`} alt="" loading="lazy" /></Link><p className="w-foot"><span>{post.title}</span></p><button type="button" onClick={() => { sfx.tap(); setAt(n => n + 1); }} aria-label="Another poster"><Icon name="shuffle" size={18} /></button></div>;
}
const topics: Record<string, number> = { building: 0, learning: 1, reading: 3 };
function Hello({ opt }: Props) { const group = focusGroups[topics[opt.topic] ?? 3]; return <div className="w-hello"><strong>{group.category}</strong><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></div>; }
function Scores() { const saved = useSaved(), hydrated = useHydrated(); return <div className="w-scores"><strong>Your best scores</strong><ul>{toys.filter(toy => toy.scored).map(toy => <li key={toy.id}><Link to={`/play/${toy.id}`}>{toy.name}</Link><span>{hydrated ? saved.best[toy.id as GameId] ?? 'Not played' : ''}</span></li>)}</ul></div>; }

export const kinds: Record<WidgetKind, { name: string; View: ComponentType<Props>; sizes: Size[]; choices?: Choice[]; start: Pick<Placed, 'size' | 'tone' | 'opt'> }> = {
  music: { name: 'Music', View: Music, sizes: ['s', 'm', 'l'], start: { size: 'm', tone: 'black', opt: { look: 'bars' } }, choices: [{ key: 'look', label: 'Shape', values: [['bars', 'Bars'], ['line', 'Line'], ['rings', 'Rings']] }] },
  clock: { name: 'Clock', View: Clock, sizes: ['s', 'm', 'l'], start: { size: 's', tone: 'plain', opt: { face: 'digital', city: 'here' } }, choices: [{ key: 'face', label: 'Face', values: [['analogue', 'Hands'], ['digital', 'Digits'], ['words', 'Words']] }, { key: 'city', label: 'City', values: Object.entries(cities).map(([id, city]) => [id, city.name]) }] },
  calendar: { name: 'Calendar', View: Calendar, sizes: ['m', 'l'], start: { size: 'm', tone: 'plain', opt: { start: 'monday' } }, choices: [{ key: 'start', label: 'Week starts', values: [['monday', 'Monday'], ['sunday', 'Sunday']] }] },
  focus: { name: 'Focus timer', View: Focus, sizes: ['s', 'm'], start: { size: 's', tone: 'plain', opt: { length: '25' } }, choices: [{ key: 'length', label: 'Minutes', values: [['5', '5'], ['15', '15'], ['25', '25'], ['50', '50']] }] },
  ink: { name: 'Site colour', View: InkWidget, sizes: ['s', 'm'], start: { size: 's', tone: 'plain', opt: {} } },
  light: { name: 'Light', View: Light, sizes: ['m'], start: { size: 'm', tone: 'ink', opt: {} } },
  note: { name: 'Note', View: Note, sizes: ['s', 'm', 'l'], start: { size: 's', tone: 'ink', opt: {} } },
  poster: { name: 'Poster', View: Poster, sizes: ['s', 'm', 'l'], start: { size: 's', tone: 'plain', opt: {} }, choices: [{ key: 'kind', label: 'Show', values: categories.map(name => [name, name]) }] },
  hello: { name: 'On my desk', View: Hello, sizes: ['m', 'l'], start: { size: 'm', tone: 'plain', opt: { topic: 'reading' } }, choices: [{ key: 'topic', label: 'Topic', values: [['reading', 'Reading'], ['learning', 'Learning'], ['building', 'Building']] }] },
  scores: { name: 'Best scores', View: Scores, sizes: ['m', 'l'], start: { size: 'm', tone: 'plain', opt: {} } },
};
