import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { tools, type Tool } from '../data/tools';
import { reducedMotion } from '../state/store';
import { useHydrated } from '../hydrated';
import { Key } from '../ui/Key';
import { sfx } from '../lib/sound';

type Chip = { node: HTMLElement; hx: number; hy: number; x: number; y: number; vx: number; vy: number; turn: number; spin: number; lift: number; rest: number };
const groups = ['All', 'Design', 'Build', 'AI'] as const;

/** The tools as sample chips. They rise under the cursor like keys, and tip out into a loose heap that can be moved around. Pointing at one shows what it is for. */
export function Toolkit() {
  const field = useRef<HTMLUListElement>(null), engine = useRef<{ tip: () => void; tidy: () => void } | null>(null), hydrated = useHydrated(), [loose, setLoose] = useState(false), [group, setGroup] = useState<(typeof groups)[number]>('All'), [at, setAt] = useState<Tool>(tools.find(item => item.name === 'React')!), fixed = hydrated && reducedMotion();
  useEffect(() => {
    const host = field.current!; if (reducedMotion()) return;
    const chips: Chip[] = [...host.children].map((node, i) => ({ node: node as HTMLElement, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, turn: 0, spin: 0, lift: 0, rest: (i * 7 % 13 - 6) * 2 })), mouse = { x: -999, y: -999, vx: 0, vy: 0, at: 0, on: false }; let size = 100, wide = 1, tall = 1, free = false, frame = 0, last = 0, seen = false, held: Chip | null = null, calm = 0, layer = 1, settle = 0;
    // x and y are how far a chip is from its own place in the grid.
    const measure = () => { wide = host.clientWidth; tall = host.clientHeight; size = chips[0].node.offsetWidth; chips.forEach(chip => { chip.hx = chip.node.offsetLeft + size / 2; chip.hy = chip.node.offsetTop + chip.node.offsetHeight / 2; }); };
    const step = (dt: number) => {
      // The chips drop flat, like samples let go over a desk: they slide off and lie on top of each other, each a little askew, and never roll.
      const r = size * 0.385; let top: Chip | null = held, best = size * 0.5;
      if (free && !held && mouse.on) for (const c of chips) { const d = Math.max(Math.abs(mouse.x - c.hx - c.x), Math.abs(mouse.y - c.hy - c.y)); if (d < best) { best = d; top = c; } }
      for (const c of chips) {
        const px = c.hx + c.x, py = c.hy + c.y, turn = free ? c.rest : 0; c.spin += ((turn - c.turn) * 70 - c.spin * 17) * dt; c.turn += c.spin * dt;
        const d = Math.hypot(mouse.x - px, mouse.y - py) / size, want = free ? +(c === top) : mouse.on ? Math.exp(-d * d * 0.75) : 0; c.lift += (want - c.lift) * (1 - Math.exp(-dt * 12));
        if (!free) { c.vx += (-c.x * 120 - c.vx * 20) * dt; c.vy += (-c.y * 120 - c.vy * 20) * dt; c.x += c.vx * dt; c.y += c.vy * dt; continue; }
        if (settle <= 0 && !held) { c.vx = c.vy = 0; continue; } // Once it has settled, the heap stays exactly where it is.
        if (c === held) { c.vx = (mouse.x - px) * 18; c.vy = (mouse.y - py) * 18; } else c.vy += 2600 * dt;
        c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= Math.exp(-dt * 2.2); const x = c.hx + c.x, y = c.hy + c.y, edge = size * 0.52;
        if (y + edge > tall) { c.y = tall - edge - c.hy; if (c.vy > 0) c.vy *= c.vy > 500 ? -0.12 : 0; c.vx *= Math.exp(-dt * 14); } if (x - edge < 0) { c.x = edge - c.hx; c.vx = 0; } else if (x + edge > wide) { c.x = wide - edge - c.hx; c.vx = 0; }
      }
      if (!free || (settle <= 0 && !held)) return; settle -= dt; const reach = r * 2;
      for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) { const a = chips[i], b = chips[j], dx = b.hx + b.x - a.hx - a.x, dy = b.hy + b.y - a.hy - a.y; if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue; const d = Math.hypot(dx, dy) || 0.01, over = reach - d; if (over <= 0) continue; const nx = dx / d, ny = dy / d, wa = a === held ? 0 : b === held ? 1 : 0.5, push = Math.min(over, 0.4 + over * 0.35); a.x -= nx * push * wa; a.y -= ny * push * wa; b.x += nx * push * (1 - wa); b.y += ny * push * (1 - wa); const hit = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (hit < 0) { a.vx += nx * hit * wa; a.vy += ny * hit * wa; b.vx -= nx * hit * (1 - wa); b.vy -= ny * hit * (1 - wa); } const rub = ((b.vx - a.vx) * -ny + (b.vy - a.vy) * nx) * Math.min(0.5, dt * 9); if (a !== held && b !== held) { a.vx += -ny * rub; a.vy += nx * rub; b.vx -= -ny * rub; b.vy -= nx * rub; } }
    };
    const draw = () => { for (const c of chips) { const dx = (mouse.x - c.hx - c.x) / size, dy = (mouse.y - c.hy - c.y) / size; c.node.style.transform = `translate3d(${c.x.toFixed(1)}px,${(c.y - c.lift * 13).toFixed(1)}px,0) rotate(${c.turn.toFixed(2)}deg) perspective(500px) rotateX(${(-dy * 15 * c.lift).toFixed(2)}deg) rotateY(${(dx * 15 * c.lift).toFixed(2)}deg)`; c.node.style.setProperty('--lift', c.lift.toFixed(3)); } };
    const loop = (now: number) => { frame = 0; const dt = Math.min(0.03, Math.max(0.001, (now - last) / 1000)); last = now; const was = chips.map(c => c.x + c.y * 3 + c.turn + c.lift * 20); for (let i = 0; i < 3; i++) step(dt / 3); draw(); const busy = held || chips.some((c, i) => Math.abs(c.x + c.y * 3 + c.turn + c.lift * 20 - was[i]) > 0.25 || (!free && (Math.abs(c.x) + Math.abs(c.y) > 0.3 || c.lift > 0.004))); calm = busy ? 0 : calm + 1; if (calm < 40 && seen) frame = requestAnimationFrame(loop); else if (!free) chips.forEach(c => { c.x = c.y = c.turn = c.vx = c.vy = c.spin = 0; }); };
    const wake = () => { calm = 0; if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const spot = (event: PointerEvent) => { const box = host.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, gap = Math.max(8, event.timeStamp - mouse.at) / 1000; if (gap < 0.12) { mouse.vx = mouse.vx * 0.5 + (x - mouse.x) / gap * 0.5; mouse.vy = mouse.vy * 0.5 + (y - mouse.y) / gap * 0.5; } mouse.x = x; mouse.y = y; mouse.at = event.timeStamp; };
    const move = (event: PointerEvent) => { if (event.pointerType !== 'mouse' && !held) return; spot(event); mouse.on = true; wake(); }, out = () => { mouse.on = false; wake(); };
    const down = (event: PointerEvent) => { if (!free || event.button) return; const node = (event.target as Element).closest('li'); held = chips.find(chip => chip.node === node) ?? null; if (held) { held.node.style.zIndex = String(++layer); event.preventDefault(); spot(event); mouse.vx = mouse.vy = 0; wake(); } }, up = () => { if (!held) return; const k = Math.min(1, 1400 / (Math.hypot(mouse.vx, mouse.vy) || 1)) * 0.6; held.vx = mouse.vx * k; held.vy = mouse.vy * k; held = null; settle = 1.6; wake(); };
    const sized = new ResizeObserver(() => { measure(); settle = 1.6; wake(); }), watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); }); sized.observe(host); watch.observe(host); measure();
    host.addEventListener('pointerleave', out); addEventListener('pointermove', move, { passive: true }); host.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    engine.current = { tip: () => { measure(); free = true; settle = 2.4; chips.forEach(c => { c.vx = (Math.random() - 0.5) * 260; c.vy = 0; c.rest = (Math.random() - 0.5) * 30; }); wake(); }, tidy: () => { free = false; held = null; chips.forEach(c => { c.node.style.zIndex = ''; }); wake(); } };
    return () => { cancelAnimationFrame(frame); sized.disconnect(); watch.disconnect(); host.removeEventListener('pointerleave', out); removeEventListener('pointermove', move); host.removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); engine.current = null; };
  }, []);
  const flip = () => { if (loose) { sfx.slot(); engine.current?.tidy(); } else { sfx.drop(); engine.current?.tip(); } setLoose(!loose); };
  return <section id="toolkit" className="wrap toolkit" data-mark="Toolkit" aria-labelledby="toolkit-title">
    <div className="toolkit-side"><h2 id="toolkit-title" className="big">My toolkit</h2><p className="lead">What I design, build and automate with.</p>
      <div className="w-seg" role="group" aria-label="Show">{groups.map(name => <button key={name} type="button" aria-pressed={group === name} onClick={() => { sfx.tap(); setGroup(name); }}>{name}</button>)}</div>
      <div className="toolkit-now" style={{ '--c': at.colour } as CSSProperties}><img key={at.icon} className="toolkit-icon" src={`/icons/${at.icon}.svg`} width={46} height={46} alt="" data-mono={at.mono || undefined} /><div key={at.name} className="toolkit-words"><strong>{at.name}</strong><span>{at.what}</span><p>{at.line}</p></div></div>
      {!fixed && <Key tone="ink" icon={loose ? 'undo' : 'shuffle'} onClick={flip}>{loose ? 'Tidy up' : 'Tip them out'}</Key>}
    </div>
    <ul ref={field} className="toolkit-chips" data-loose={loose || undefined}>{tools.map(tool => <li key={tool.name} data-off={(group !== 'All' && group !== tool.group) || undefined} data-now={tool === at || undefined} data-cursor={loose ? 'drag' : undefined} style={{ '--c': tool.colour } as CSSProperties} onPointerEnter={() => setAt(tool)} onPointerDown={() => setAt(tool)}><img src={`/icons/${tool.icon}.svg`} width={44} height={44} alt="" loading="lazy" draggable={false} data-mono={tool.mono || undefined} /><span>{tool.name}</span></li>)}</ul>
  </section>;
}
