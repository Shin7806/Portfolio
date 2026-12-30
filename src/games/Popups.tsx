import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { sfx } from '../lib/sound';
import { Cheer } from './cheer';
import type { GameProps } from './types';

type Kind = 'plain' | 'left' | 'cookie' | 'sure' | 'shy' | 'decoy';
type Win = { id: number; kind: Kind; x: number; y: number; w: number; hue: string; title: string; body: string; asked?: boolean; moved?: boolean };
/** Ten windows crash it. A streak lasts while the next close comes within `HOLD`, and every `GIFT` in a row an ad blocker clears a few. */
const LIMIT = 10, HOLD = 1700, GIFT = 8;
const words: Record<Kind, [string, string][]> = {
  plain: [['Rate us', 'Five stars takes one second. Four stars opens a form.'], ['You won!', 'You are visitor number 1,000,000. Again.'], ['Update ready', 'Restart now, or in the middle of your work?'], ['Hot deal', 'This offer ends in 00:03. It always ends in 00:03.']],
  left: [['Wrong side', 'We moved the close button to keep things fresh.'], ['Notifications', 'May we ping you at 3 am?']],
  cookie: [['Cookies', 'We value your privacy. Both of them.'], ['Cookies again', 'You said no. We heard maybe.']],
  sure: [['Newsletter', 'One email a week. Or a day. Or an hour.'], ['Leaving?', 'Our mascot is crying.']],
  shy: [['Catch me', 'Fitts’s law, but the target disagrees.']],
  decoy: [['Two buttons', 'One closes this. One is an ad.']],
};
const hues = ['#FFFFFF', '#F6EBD3', '#E3ECF6', '#E2F0E8', '#FFFFFF', '#F6E5E0'];
let serial = 0;

/** Close pop-ups faster than they open. Every trick in here is a real dark pattern. */
export default function Popups({ onScore, onOver, over, demo }: GameProps) {
  const field = useRef<HTMLDivElement>(null), calls = useRef({ onScore, onOver, over }), score = useRef(0), list = useRef<Win[]>([]), born = useRef(0);
  const [wins, setWins] = useState<Win[]>([]), cheer = useRef<Cheer>(null), streak = useRef({ n: 0, until: 0 });
  useEffect(() => { calls.current = { onScore, onOver, over }; });
  const put = useCallback((next: Win[]) => { list.current = next; setWins(next); }, []);
  const spot = useCallback((w: number) => { const box = field.current!; return { x: 8 + Math.random() * Math.max(0, box.clientWidth - w - 16), y: 12 + Math.random() * Math.max(0, box.clientHeight - 230) }; }, []);
  const open = useCallback((n = 1) => {
    if (calls.current.over) return;
    const made: Win[] = [];
    for (let i = 0; i < n; i++) {
      const at = born.current++, roll = Math.random(); let kind: Kind = 'plain';
      if (at > 4 && roll < 0.2) kind = 'left'; else if (at > 7 && roll < 0.4) kind = 'cookie'; else if (at > 14 && roll < 0.53) kind = 'sure'; else if (at > 20 && roll < 0.65) kind = 'decoy'; else if (at > 26 && roll < 0.74) kind = 'shy';
      const w = Math.min(field.current!.clientWidth - 24, 230 + Math.random() * 70), [title, body] = words[kind][Math.floor(Math.random() * words[kind].length)];
      made.push({ id: ++serial, kind, w, ...spot(w), hue: hues[serial % hues.length], title, body });
    }
    const next = [...list.current, ...made]; put(next); sfx.tap();
    if (next.length >= LIMIT) { sfx.hit(); streak.current.n = 0; calls.current.onOver(score.current); }
  }, [put, spot]);

  useEffect(() => {
    let timer = 0, alive = true; const start = performance.now();
    const tick = () => { if (!alive || calls.current.over) return; open(); const t = (performance.now() - start) / 1000; timer = window.setTimeout(tick, demo ? 620 : Math.max(330, 1150 - t * 13)); };
    timer = window.setTimeout(tick, 250);
    return () => { alive = false; clearTimeout(timer); list.current = []; born.current = 0; };
  }, [open, demo]);
  useEffect(() => {
    const voice = new Cheer(field.current!), run = streak.current; cheer.current = voice; let frame = 0; run.n = 0;
    const loop = (now: number) => { frame = requestAnimationFrame(loop); if (now > run.until || calls.current.over) run.n = 0; voice.streak(run.n, Math.max(0, (run.until - now) / HOLD), `ad blocker at ${(Math.floor(run.n / GIFT) + 1) * GIFT}`); };
    frame = requestAnimationFrame(loop); return () => { cancelAnimationFrame(frame); voice.dispose(); };
  }, []);

  const close = (win: Win, event: { clientX: number; clientY: number }) => {
    if (over) return;
    if (win.kind === 'sure' && !win.asked) { sfx.tap(); put(list.current.map(item => item.id === win.id ? { ...item, asked: true } : item)); return; }
    const box = field.current!.getBoundingClientRect(), run = streak.current, x = event.clientX ? (event.clientX - box.left) / box.width : (win.x + win.w / 2) / box.width, y = event.clientY ? (event.clientY - box.top) / box.height : (win.y + 40) / box.height;
    run.n++; run.until = performance.now() + HOLD; let rest = list.current.filter(item => item.id !== win.id), gone = 1; sfx.brick(run.n % 12);
    if (run.n % GIFT === 0) { const cleared = Math.min(4, rest.length); rest = rest.slice(cleared); gone += cleared; cheer.current?.pop('Ad blocker', 0.5, 0.42, 3, cleared ? `${cleared} more closed for you` : 'Nothing left to block'); sfx.win(); } else cheer.current?.pop(win.kind === 'plain' ? '+1' : ({ left: 'Found it', cookie: 'Rejected', sure: 'Very sure', shy: 'Caught', decoy: 'Not fooled' })[win.kind], x, y, win.kind === 'plain' ? 0 : 1);
    score.current += gone; calls.current.onScore(score.current); put(rest);
  };
  const trap = () => { if (over) return; sfx.hit(); streak.current.n = 0; cheer.current?.pop('It was a trap', 0.5, 0.3, 1, 'Two more open'); open(2); };
  const front = (win: Win) => { if (!over && list.current.at(-1)?.id !== win.id && list.current.some(item => item.id === win.id)) put([...list.current.filter(item => item.id !== win.id), win]); };
  const dodge = (win: Win) => { if (win.moved || over) return; put(list.current.map(item => item.id === win.id ? { ...item, ...spot(win.w), moved: true } : item)); };
  // Playing itself, it closes the window on top.
  const latest = useRef(close); useEffect(() => { latest.current = close; });
  useEffect(() => { if (!demo) return; const timer = window.setInterval(() => { const top = list.current.at(-1); if (top && list.current.length > 3) latest.current(top.kind === 'sure' ? { ...top, asked: true } : top, { clientX: 0, clientY: 0 }); }, 640); return () => clearInterval(timer); }, [demo]);
  const x = (win: Win) => <button type="button" className="pop-x" onClick={event => close(win, event)} aria-label={`Close ${win.title}`} />;

  return <div ref={field} className="field field-popups" data-hot={wins.length >= LIMIT - 3 || undefined}>
    <div className="desk" aria-hidden="true"><i /><i /><i /><b className="desk-app" /><b className="desk-app" /><b className="desk-app" /></div>
    {wins.map(win => <div key={win.id} className="pop" role="group" aria-label={win.title} data-shy={win.kind === 'shy' || undefined} style={{ width: win.w, left: win.x, top: win.y, '--c': win.hue } as CSSProperties} onPointerDown={event => { if (!(event.target as HTMLElement).closest('button')) front(win); }}>
      <div className="pop-bar" data-left={win.kind === 'left' || undefined}><span><i className="pop-icon" />{win.title}</span>{win.kind === 'decoy' ? <button type="button" className="pop-x" onClick={trap} aria-label="Ad" /> : null}{win.kind === 'shy' ? <span onPointerEnter={event => { if (event.pointerType === 'mouse') dodge(win); }}>{x(win)}</span> : win.kind !== 'cookie' && win.kind !== 'decoy' ? x(win) : null}</div>
      <p>{win.asked ? 'Are you sure you want to be sure?' : win.body}</p>
      {win.kind === 'cookie' && <div className="pop-row"><button type="button" onClick={trap}>Accept all</button><button type="button" onClick={event => close(win, event)}>Reject all</button></div>}
      {win.kind === 'decoy' && <div className="pop-row"><button type="button" onClick={trap}>OK</button><button type="button" className="pop-quiet" onClick={event => close(win, event)}>no thanks</button></div>}
      {win.kind === 'sure' && <div className="pop-row"><button type="button" onClick={trap}>Subscribe</button>{win.asked && <button type="button" onClick={event => close(win, event)}>Yes, close</button>}</div>}
    </div>)}
    <div className="desk-bar" aria-hidden="true"><span>{wins.length >= LIMIT - 3 ? 'Memory almost full' : 'Memory'}</span><p className="pop-count">{Array.from({ length: LIMIT }, (_, i) => <i key={i} data-on={i < wins.length || undefined} />)}</p></div>
  </div>;
}
