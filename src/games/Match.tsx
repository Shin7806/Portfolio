import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Key } from '../ui/Key';
import { sfx } from '../lib/sound';
import { Cheer } from './cheer';
import type { GameProps } from './types';

type HSB = [number, number, number];
const ROUNDS = 5, LOOK = 3000;
const css = ([h, s, b]: HSB) => { const v = b / 100, sv = s / 100, l = v * (1 - sv / 2), sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l); return `hsl(${h} ${sl * 100}% ${l * 100}%)`; };
const rgb = ([h, s, b]: HSB) => { const f = (n: number) => { const k = (n + h / 60) % 6; return b / 100 * (1 - s / 100 * Math.max(0, Math.min(k, 4 - k, 1))); }; return [f(5), f(3), f(1)]; };
/** Distance in OKLab, which is close to how different two colours look. */
const lab = (colour: HSB) => { const [r, g, b] = rgb(colour).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
const points = (a: HSB, b: HSB) => { const p = lab(a), q = lab(b), d = Math.hypot(...p.map((v, i) => v - q[i])); return Math.max(0, Math.round((10 - Math.max(0, d - 0.008) * 38) * 10) / 10); };
const pick = (): HSB => [Math.floor(Math.random() * 360), 35 + Math.floor(Math.random() * 60), 45 + Math.floor(Math.random() * 50)];
const remark = (p: number) => p >= 9.5 ? 'Is that the same colour?' : p >= 8 ? 'Very close.' : p >= 6 ? 'Same family.' : p >= 3 ? 'Distant cousins.' : 'That is a different colour.';

/** Colour memory: look, forget, mix it again. */
export default function Match({ onScore, onOver, over, demo }: GameProps) {
  const [goal, setGoal] = useState<HSB>(pick), [mine, setMine] = useState<HSB>([180, 50, 70]), [phase, setPhase] = useState<'look' | 'mix' | 'result'>('look'), [done, setDone] = useState<{ goal: HSB; mine: HSB; points: number }[]>([]);
  const first = useRef<HTMLInputElement>(null), field = useRef<HTMLDivElement>(null), cheer = useRef<Cheer>(null);
  useEffect(() => { const voice = new Cheer(field.current!); cheer.current = voice; return () => voice.dispose(); }, []);
  useEffect(() => { if (phase !== 'look') return; const timer = window.setTimeout(() => { setPhase('mix'); setMine([Math.floor(Math.random() * 360), 50, 70]); sfx.drop(); }, LOOK); return () => clearTimeout(timer); }, [phase, goal]);
  const controls = useRef<HTMLDivElement>(null);
  // Keep keyboard players on the control they need next.
  useEffect(() => { if (demo) return; if (phase === 'mix') first.current?.focus({ preventScroll: true }); if (phase === 'result') controls.current?.querySelector('button')?.focus({ preventScroll: true }); }, [phase, demo]);
  const total = done.reduce((sum, item) => sum + item.points, 0), now = done.at(-1);
  const guess = () => { const p = points(goal, mine), next = [...done, { goal, mine, points: p }]; setDone(next); setPhase('result'); onScore(Math.round(next.reduce((sum, item) => sum + item.points, 0))); if (p >= 8) sfx.coin(); else sfx.drop(); let run = 0; for (const item of next) run = item.points >= 8 ? run + 1 : 0; if (p >= 9.5) cheer.current?.pop('Spot on', 0.5, 0.22, 3); else if (p >= 8) cheer.current?.pop(run > 1 ? `${run} close ones in a row` : 'So close', 0.5, 0.22, run > 1 ? 2 : 1); cheer.current?.streak(run, 1, 'close', 2); };
  const next = () => { if (done.length >= ROUNDS) { onOver(Math.round(total), `${total.toFixed(1)} out of 50`); return; } setGoal(pick()); setPhase('look'); };
  const set = (i: number, value: number) => setMine(old => old.map((v, k) => k === i ? value : v) as HSB);
  // Playing itself, it slides towards the answer and stops a little short.
  const step = useRef(() => {}); useEffect(() => { step.current = () => { if (phase === 'result') next(); else if (phase === 'mix') { const near = goal.map((v, i) => v + [3, -4, 3][i]), far = near.some((v, i) => Math.abs(v - mine[i]) > 1.5); if (far) setMine(mine.map((v, i) => v + (near[i] - v) * 0.13) as HSB); else guess(); } }; });
  useEffect(() => { if (!demo) return; const timer = window.setInterval(() => step.current(), phase === 'result' ? 1900 : 34); return () => clearInterval(timer); }, [demo, phase]);
  const code = `DP ${String(goal[0]).padStart(3, '0')}-${goal[1]}${goal[2]}`, [h, s, b] = mine;
  const tracks = [`linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => css([i * 30, s, b])).join(',')})`, `linear-gradient(90deg, ${css([h, 0, b])}, ${css([h, 100, b])})`, `linear-gradient(90deg, ${css([h, s, 0])}, ${css([h, s, 100])})`];

  return <div ref={field} className="field field-match" data-phase={phase} style={{ '--goal': css(goal), '--mine': css(mine) } as CSSProperties}>
    <div className="match-swatch">
      {phase === 'result' && now ? <>
        <div className="chip" data-side="mine"><i /><p><b>Yours</b><span>Mixed from memory</span></p></div>
        <div className="chip" data-side="goal"><i /><p><b>The real one</b><span>{code}</span></p></div>
        <p className="match-points"><strong>{now.points.toFixed(1)}</strong>{remark(now.points)}</p>
      </> : <div className="chip" data-side={phase === 'look' ? 'goal' : 'mine'} key={`${done.length}${phase}`}><i>{phase === 'look' && <u className="match-timer" />}</i><p><b>{phase === 'look' ? 'Remember this one' : 'Your mix'}</b><span>{phase === 'look' ? code : `Colour ${done.length + 1} of ${ROUNDS}`}</span></p></div>}
    </div>
    <div className="match-controls" ref={controls}>
      {phase === 'result' ? <>
        <ol className="match-log">{Array.from({ length: ROUNDS }, (_, i) => <li key={i} style={done[i] && { background: `linear-gradient(135deg, ${css(done[i].mine)} 50%, ${css(done[i].goal)} 50%)` }}>{done[i] && <span>{done[i].points.toFixed(1)}</span>}</li>)}</ol>
        {!over && <Key tone="pop" size="lg" icon="right" onClick={next}>{done.length >= ROUNDS ? 'See the total' : 'Next colour'}</Key>}
      </> : <>
        {(['Hue', 'Saturation', 'Brightness'] as const).map((name, i) => <label key={name}><span>{name}</span><input ref={i === 0 ? first : undefined} type="range" min="0" max={i ? 100 : 359} value={mine[i]} disabled={phase === 'look'} onChange={event => set(i, Number(event.target.value))} style={{ '--track': tracks[i] } as CSSProperties} /></label>)}
        <Key tone="pop" size="lg" disabled={phase === 'look'} onClick={guess}>That’s it</Key>
      </>}
    </div>
  </div>;
}
