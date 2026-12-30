import { useEffect, useRef, useState } from 'react';
import { Key } from '../ui/Key';
import { hex } from '../lib/draw';
import { reducedMotion } from '../state/store';

const EMPTY = 0, SAND = 1, WATER = 2, LAVA = 3, WALL = 4, GLASS = 5, SEED = 6, PLANT = 7, STEAM = 8, FIRE = 9;
const tools = [
  { id: SAND, name: 'Sand', hue: '#D9B67C' }, { id: WATER, name: 'Water', hue: '#4A7CB5' }, { id: LAVA, name: 'Lava', hue: '#E2561E' }, { id: WALL, name: 'Laminate', hue: '#83593B' }, { id: SEED, name: 'Seeds', hue: '#4C8B69' }, { id: EMPTY, name: 'Eraser', hue: '#FFFFFF' },
];
const shades: Record<number, [number, number, number][]> = Object.fromEntries(([[EMPTY, ['#1B2130', '#1B2130']], [SAND, ['#D9B67C', '#D3AF74', '#DEBD86', '#D6B278']], [WATER, ['#4A7CB5', '#5386BF', '#4F81BA']], [LAVA, ['#E2561E', '#EC7A2C', '#F2A443', '#D2430F']], [WALL, ['#83593B', '#8E6344', '#7A5235']], [GLASS, ['#BFD9E2', '#CDE4EA', '#B0CFDA', '#EAF5F8']], [SEED, ['#C7E07A']], [PLANT, ['#4C8B69', '#3F7B5B', '#5E9C7A']], [STEAM, ['#A9B4C6', '#97A3B7']], [FIRE, ['#F2C464', '#EF9A45', '#E2662E']]] as [number, string[]][]).map(([key, list]) => [key, list.map(hex)]));

/** A falling-sand toy. Lava melts sand into glass, water turns lava to stone and steam, seeds grow where they are wet. */
export default function Sand() {
  const canvas = useRef<HTMLCanvasElement>(null), brush = useRef(SAND), wipe = useRef(false), [tool, setTool] = useState(SAND);
  useEffect(() => {
    const node = canvas.current!, view = node.getContext('2d')!, cells = document.createElement('canvas'), g = cells.getContext('2d')!; const box = node.getBoundingClientRect();
    const cell = box.width < 500 ? 1.5 : 2, W = Math.max(60, Math.floor(box.width / cell)), H = Math.max(60, Math.floor(box.height / cell));
    const sharp = Math.min(devicePixelRatio, 2); cells.width = W; cells.height = H; node.width = Math.round(box.width * sharp); node.height = Math.round(box.height * sharp); view.imageSmoothingQuality = 'high';
    let grid = new Uint8Array(W * H), life = new Uint8Array(W * H); const tint = new Uint8Array(W * H), moved = new Uint8Array(W * H), image = g.createImageData(W, H);
    for (let i = 0; i < tint.length; i++) tint[i] = Math.random() * 251;
    let frame = 0, tick = 0, last = performance.now(), owed = 0, held = false, mx = 0, my = 0, px = 0, py = 0, idle = 0;
    const put = (x: number, y: number, type: number, r: number) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) { const at = (y + j) * W + x + i; if (x + i < 0 || x + i >= W || y + j < 0 || y + j >= H) continue; const loose = type === SAND || type === WATER || type === LAVA || type === SEED; if (loose && (grid[at] !== EMPTY || Math.random() > (type === SEED ? 0.05 : 0.45))) continue; grid[at] = type; life[at] = type === SEED ? 0 : 200; tint[at] = Math.random() * 251; } };
    const swap = (a: number, b: number) => { const t = grid[a], l = life[a], c = tint[a]; grid[a] = grid[b]; life[a] = life[b]; tint[a] = tint[b]; grid[b] = t; life[b] = l; tint[b] = c; moved[b] = moved[a] = 1; };
    const start = () => { // A dune, a shelf and a trickle, so there is something to poke at.
      for (let x = 0; x < W; x++) { const hill = H * 0.12 + Math.sin(x / W * 7) * H * 0.05 + Math.exp(-(((x - W * 0.3) / (W * 0.14)) ** 2)) * H * 0.2; for (let y = H - 1; y > H - hill; y--) { grid[y * W + x] = SAND; } }
      for (let x = Math.floor(W * 0.56); x < W * 0.86; x++) for (let k = 0; k < 6; k++) grid[(Math.floor(H * 0.52) + k) * W + x] = WALL;
      for (let k = 0; k < H * 0.1; k++) for (let j = 0; j < 6; j++) { grid[(Math.floor(H * 0.52) - k) * W + Math.floor(W * 0.56) + j] = WALL; grid[(Math.floor(H * 0.52) - k) * W + Math.floor(W * 0.86) - j - 1] = WALL; }
      for (let x = Math.floor(W * 0.56) + 6; x < W * 0.86 - 6; x++) for (let k = 1; k < H * 0.07; k++) grid[(Math.floor(H * 0.52) - k) * W + x] = WATER;
    };
    const near = (x: number, y: number, type: number) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = x + i, b = y + j; if ((i || j) && a >= 0 && a < W && b >= 0 && b < H && grid[b * W + a] === type) return b * W + a; } return -1; };
    const step = () => {
      moved.fill(0); tick++;
      for (let y = H - 1; y >= 0; y--) { const ltr = (tick + y) % 2 === 0; for (let n = 0; n < W; n++) {
        const x = ltr ? n : W - 1 - n, i = y * W + x, type = grid[i]; if (!type || type === WALL || type === GLASS || moved[i]) continue;
        const below = y < H - 1 ? i + W : -1, side = Math.random() < 0.5 ? 1 : -1, open = (at: number, dx: number) => at >= 0 && x + dx >= 0 && x + dx < W;
        if (type === SAND || type === SEED) {
          if (type === SAND) { const hot = near(x, y, LAVA); if (hot >= 0 && Math.random() < 0.05) { grid[i] = GLASS; if (Math.random() < 0.3) { grid[hot] = FIRE; life[hot] = 20; } continue; } }
          else if (near(x, y, WATER) >= 0 && Math.random() < 0.06) { grid[i] = PLANT; life[i] = 48; continue; }
          if (below >= 0 && (grid[below] === EMPTY || grid[below] === WATER || grid[below] === STEAM)) swap(i, below); else for (const d of [side, -side]) if (open(below, d) && (grid[below + d] === EMPTY || grid[below + d] === WATER)) { swap(i, below + d); break; }
        } else if (type === WATER || type === LAVA) {
          if (type === LAVA) { const wet = near(x, y, WATER); if (wet >= 0) { grid[wet] = STEAM; life[wet] = 90; if (Math.random() < 0.5) { grid[i] = WALL; tint[i] = 2; } continue; } const leaf = near(x, y, PLANT); if (leaf >= 0 && Math.random() < 0.3) { grid[leaf] = FIRE; life[leaf] = 30; } if (Math.random() < 0.12) tint[i] = Math.random() * 251; if (tick % 3) continue; }
          if (below >= 0 && (grid[below] === EMPTY || grid[below] === STEAM)) { swap(i, below); continue; }
          let done = false; for (const d of [side, -side]) if (open(below, d) && grid[below + d] === EMPTY) { swap(i, below + d); done = true; break; }
          if (!done) { let at = i; for (let k = 1; k <= (type === WATER ? 8 : 2); k++) { const to = i + side * k; if (x + side * k < 0 || x + side * k >= W || grid[to] !== EMPTY) break; at = to; } if (at !== i) swap(i, at); }
        } else if (type === STEAM) { if (--life[i] < 2) { grid[i] = Math.random() < 0.35 ? WATER : EMPTY; continue; } const up = i - W + (Math.random() < 0.5 ? side : 0); if (y > 0 && x + side >= 0 && x + side < W && grid[up] === EMPTY) swap(i, up); }
        else if (type === FIRE) { const leaf = near(x, y, PLANT); if (leaf >= 0 && Math.random() < 0.2) { grid[leaf] = FIRE; life[leaf] = 30; } if (--life[i] < 2) { grid[i] = EMPTY; continue; } if (y > 0 && grid[i - W] === EMPTY && Math.random() < 0.6) swap(i, i - W); }
        else if (type === PLANT && life[i] > 1 && Math.random() < 0.05) { const to = i - W + Math.floor(Math.random() * 3) - 1; if (y > 1 && grid[to] === EMPTY || grid[to] === WATER) { grid[to] = PLANT; life[to] = life[i] - 1; tint[to] = Math.random() * 251; if (Math.random() < 0.72) life[i] = 1; } }
      } }
    };
    // Light falls from the top left: a grain with nothing above it catches it, one with nothing below it is in shade, and piles darken with depth. Lava and fire light what is around them.
    const glow = document.createElement('canvas'), gw = glow.width = Math.ceil(W / 6), gh = glow.height = Math.ceil(H / 6), hot = glow.getContext('2d')!, heat = hot.createImageData(gw, gh), deep = new Uint8Array(W), soft = [1, 2.5, 6].map(k => { const small = document.createElement('canvas'); small.width = Math.ceil(gw / k); small.height = Math.ceil(gh / k); small.getContext('2d')!.imageSmoothingQuality = 'high'; return small; });
    const draw = () => {
      const d = image.data, e = heat.data; e.fill(0); deep.fill(0);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, type = grid[i], o = i * 4, set = shades[type], c = set[(type === GLASS ? tint[i] % 29 === 0 ? 3 : tint[i] % 3 : tint[i]) % set.length];
        if (type === EMPTY || type === STEAM || type === FIRE) { deep[x] = 0; const k = type ? 1 : 1.5 - y / H * 0.75; d[o] = c[0] * k; d[o + 1] = c[1] * k; d[o + 2] = c[2] * k; } else {
          if (deep[x] < 90) deep[x]++; const lit = x > 0 && y > 0 && grid[i - W - 1] === EMPTY, dark = x < W - 1 && y < H - 1 && grid[i + W + 1] === EMPTY, own = type === LAVA ? 1.12 : 1.1 - deep[x] * (type === WATER ? 0.0058 : 0.0036), k = own * (1 + (tint[i] % 17 - 8) * (type === SAND ? 0.012 : 0.004)), up = type === LAVA ? 0 : deep[x] < 3 && type === WATER ? 70 : lit ? 34 : dark ? -30 : 0;
          d[o] = c[0] * k + up; d[o + 1] = c[1] * k + up; d[o + 2] = c[2] * k + up;
        }
        d[o + 3] = 255; if (type === LAVA || type === FIRE) { const at = (Math.floor(y / 6) * gw + Math.floor(x / 6)) * 4; e[at] = 255; e[at + 1] = 96; e[at + 2] = 22; e[at + 3] = Math.min(255, e[at + 3] + 9); }
      }
      g.putImageData(image, 0, 0); hot.putImageData(heat, 0, 0); [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]].forEach(([x, y], i) => { view.globalAlpha = 1 / (i + 1); view.drawImage(cells, x, y, W - 0.5, H - 0.5, 0, 0, node.width, node.height); });
      view.globalCompositeOperation = 'lighter'; let from = glow; soft.forEach((small, i) => { const pen = small.getContext('2d')!; pen.clearRect(0, 0, small.width, small.height); pen.drawImage(from, 0, 0, small.width, small.height); from = small; view.globalAlpha = [0.55, 0.6, 0.5][i]; view.drawImage(small, 0, 0, node.width, node.height); }); view.globalAlpha = 1; view.globalCompositeOperation = 'source-over';
    };
    // Grains live on a small grid; the picture is drawn at the screen's own resolution so their edges stay soft.
    // The rules run 120 times a second whatever the screen's refresh rate.
    const loop = (now: number) => { frame = requestAnimationFrame(loop); owed = Math.min(3, owed + (now - last) * 0.12); last = now; if (wipe.current) { wipe.current = false; grid = new Uint8Array(W * H); life = new Uint8Array(W * H); }
      if (held) { const n = Math.max(1, Math.ceil(Math.hypot(mx - px, my - py) / 4)); for (let k = 1; k <= n; k++) put(Math.round(px + (mx - px) * k / n), Math.round(py + (my - py) * k / n), brush.current, brush.current === WALL ? 4 : brush.current === EMPTY ? 10 : 7); px = mx; py = my; idle = 0; } else if (idle++ < 420 && !reducedMotion()) { if (idle % 3 === 0) put(Math.floor(W * 0.3 + Math.sin(idle * 0.02) * 4), 2, SAND, 2); if (idle > 60 && idle % 4 === 0) put(Math.floor(W * 0.32), 2, LAVA, 2); }
      while (owed >= 1) { step(); owed--; } draw(); };
    const at = (event: PointerEvent) => { const r = node.getBoundingClientRect(); mx = Math.floor((event.clientX - r.left) / r.width * W); my = Math.floor((event.clientY - r.top) / r.height * H); };
    const down = (event: PointerEvent) => { at(event); px = mx; py = my; held = true; node.setPointerCapture(event.pointerId); }, move = (event: PointerEvent) => { if (held) at(event); }, up = () => { held = false; idle = 999; };
    start(); frame = requestAnimationFrame(loop); node.addEventListener('pointerdown', down); node.addEventListener('pointermove', move); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
    return () => { cancelAnimationFrame(frame); node.removeEventListener('pointerdown', down); node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); };
  }, []);
  return <div className="toy toy-sand">
    <canvas ref={canvas} style={{ touchAction: 'none' }} aria-label="Sandbox: draw with the chosen material" />
    <div className="toy-bar" role="group" aria-label="Material">{tools.map(item => <button key={item.id} type="button" aria-pressed={tool === item.id} onClick={() => { brush.current = item.id; setTool(item.id); }}><i style={{ background: item.hue }} />{item.name}</button>)}<Key size="sm" icon="trash" onClick={() => { wipe.current = true; }}>Clear</Key></div>
  </div>;
}
