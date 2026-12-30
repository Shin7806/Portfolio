import { ACCENT, INK, disc, fade, label, lifted, poly, rect, type Pen } from '../lib/draw';

/**
 * Pictures for the year posters, drawn as vectors at the screen's own resolution.
 * One flat, softly lit style from the first desk to the products that went live.
 */
type Tools = { g: Pen; w: number; h: number; floor: number; far: number; img: (i: number) => HTMLImageElement | null; t: number };
export type Era = { year: string; paint: (tools: Tools) => void; images?: string[] };

const wash = (g: Pen, w: number, h: number, stops: string[]) => rect(g, fade(g, stops, 0, 0, 0, h), -2, -2, w + 4, h + 4);
const stroke = (g: Pen, colour: string, width: number, ...p: number[]) => { g.strokeStyle = colour; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const frame = (g: Pen, colour: string, width: number, x: number, y: number, w: number, h: number, r = 0) => { g.strokeStyle = colour; g.lineWidth = width; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };
const ground = (g: Pen, w: number, h: number, floor: number, top: string, low: string) => rect(g, fade(g, [top, low], 0, floor, 0, h), -2, floor, w + 4, h - floor + 2);
const picture = (g: Pen, image: HTMLImageElement | null, x: number, y: number, w: number, h: number, r = 0) => {
  rect(g, '#1B2230', x, y, w, h, r); if (!image) return;
  const ratio = image.naturalWidth / image.naturalHeight, want = w / h, sw = ratio > want ? image.naturalHeight * want : image.naturalWidth, sh = ratio > want ? image.naturalHeight : image.naturalWidth / want;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, x, y, w, h); g.restore();
};
const ridge = (g: Pen, colour: string, w: number, floor: number, base: number, tall: number, wave: number, shift: number) => { g.fillStyle = colour; g.beginPath(); g.moveTo(-2, floor + 2); for (let x = -2; x <= w + 14; x += 14) { const a = (x + shift) / wave; g.lineTo(x, floor - base - Math.sin(a) * tall - Math.sin(a * 0.43 + 2) * tall * 0.7); } g.lineTo(w + 14, floor + 2); g.fill(); };
const tree = (g: Pen, x: number, floor: number, s: number, lit: string, shade: string) => { g.fillStyle = 'rgba(17,21,31,.12)'; g.beginPath(); g.ellipse(x + s * 0.1, floor + 3, s * 0.36, s * 0.04, 0, 0, 7); g.fill(); rect(g, '#6B5546', x - s * 0.028, floor - s * 0.55, s * 0.056, s * 0.56, s * 0.02); g.fillStyle = fade(g, [lit, shade], x - s * 0.2, floor - s * 1.1, x + s * 0.25, floor - s * 0.35); g.beginPath(); g.ellipse(x, floor - s * 0.74, s * 0.27, s * 0.38, 0, 0, 7); g.fill(); };

/* 2019: the first desk, with a first picture open on the screen. */
const desk: Era['paint'] = ({ g, w, h, floor, far }) => {
  wash(g, w, h, ['#CBD7E2', '#EAEFF2']); const dark = '#262C3B', wood = '#C98F63', deep = '#9E6A46', top = floor - h * 0.2;
  // The window, and the light it throws on the wall.
  const wx = w * 0.055 - far * 0.08, wy = h * 0.13, ww = h * 0.38, wh = h * 0.42;
  poly(g, 'rgba(255,255,255,.34)', wx + h * 0.62, h * 0.08, wx + h * 0.98, h * 0.08, wx + h * 1.2, top, wx + h * 0.84, top);
  lifted(g, h * 0.03, h * 0.01, 0.16, () => rect(g, '#FBFAF6', wx - h * 0.018, wy - h * 0.018, ww + h * 0.036, wh + h * 0.036, 4));
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); rect(g, fade(g, ['#7FB4E0', '#D8ECF6'], 0, wy, 0, wy + wh), wx, wy, ww, wh); disc(g, '#FFF3D2', wx + ww * 0.74, wy + wh * 0.26, h * 0.036); g.fillStyle = '#FFFFFF'; for (const [a, b, r] of [[0.14, 0.36, 0.022], [0.24, 0.32, 0.032], [0.36, 0.35, 0.024]]) { g.beginPath(); g.arc(wx + ww * a, wy + wh * b, h * r, 0, 7); g.fill(); }
  g.translate(wx, 0); ridge(g, '#9DBFA8', ww, wy + wh, h * 0.09, h * 0.022, w * 0.05, -far * 0.3); ridge(g, '#6F9A80', ww, wy + wh, h * 0.035, h * 0.016, w * 0.035, 40 - far * 0.15); g.restore();
  rect(g, '#FBFAF6', wx + ww / 2 - h * 0.006, wy, h * 0.012, wh); rect(g, '#FBFAF6', wx, wy + wh * 0.46, ww, h * 0.012); rect(g, '#FFFFFF', wx - h * 0.034, wy + wh + h * 0.016, ww + h * 0.068, h * 0.02, 3);
  // A shelf of books and a print.
  const sx = w * 0.765 - far * 0.03, sy = h * 0.295; lifted(g, h * 0.02, h * 0.01, 0.2, () => rect(g, wood, sx, sy, h * 0.36, h * 0.018, 2));
  ([['#1D49E8', 0.1], ['#F4EFE6', 0.118], ['#D9573B', 0.092], [dark, 0.112], ['#F0B84A', 0.1]] as const).forEach(([c, tall], i) => { rect(g, c, sx + h * (0.018 + i * 0.027), sy - h * tall, h * 0.024, h * tall, 1.5); rect(g, 'rgba(255,255,255,.4)', sx + h * (0.022 + i * 0.027), sy - h * (tall - 0.016), h * 0.016, h * 0.005); });
  rect(g, '#FBFAF6', sx + h * 0.262, sy - h * 0.05, h * 0.058, h * 0.05, [2, 2, h * 0.01, h * 0.01]); for (const [a, b, c] of [[-0.035, -0.07, '#6F9A80'], [0, -0.095, '#84AE90'], [0.036, -0.066, '#5F8A6B']] as const) { g.fillStyle = c; g.beginPath(); g.ellipse(sx + h * (0.291 + a * 0.6), sy + h * (b + 0.012), h * 0.014, h * 0.04, a * 14, 0, 7); g.fill(); }
  const px = sx + h * 0.055, py = sy + h * 0.055; lifted(g, h * 0.02, h * 0.008, 0.16, () => rect(g, '#FBFAF6', px, py, h * 0.2, h * 0.15, 2)); label(g, 'Aa', px + h * 0.1, py + h * 0.108, h * 0.1, '#D9573B', { align: 'center', weight: 750 });
  // The desk stands on the floor, so that is painted first.
  ground(g, w, h, floor, '#C2B3A2', '#A99886'); g.fillStyle = 'rgba(38,28,20,.2)'; g.beginPath(); g.ellipse(w * 0.55, floor + h * 0.03, w * 0.36, h * 0.022, 0, 0, 7); g.fill();
  const left = w * 0.24, wide = w * 0.63; rect(g, 'rgba(38,28,20,.1)', left + h * 0.03, top + h * 0.024, wide - h * 0.06, h * 0.05); rect(g, deep, left + h * 0.05, top, h * 0.022, floor - top + h * 0.03, 2); rect(g, fade(g, [wood, deep], left + wide - h * 0.3, 0, left + wide, 0), left + wide - h * 0.3, top, h * 0.26, floor - top + h * 0.02, 3); for (let i = 0; i < 2; i++) { const dy = top + h * (0.042 + i * 0.086); rect(g, '#D8A379', left + wide - h * 0.284, dy, h * 0.228, h * 0.074, 3); rect(g, dark, left + wide - h * 0.194, dy + h * 0.033, h * 0.048, h * 0.008, 9); }
  rect(g, fade(g, ['#DDA97E', wood], 0, top - h * 0.012, 0, top + h * 0.022), left, top - h * 0.008, wide, h * 0.03, 4);
  // The screen: a photo editor with one shape selected.
  const s = h * 0.62, x = w * 0.545, y = top - s * 0.8, sw = s * 1.14, sh = s * 0.67, cx = x - sw / 2; rect(g, 'rgba(38,28,20,.16)', x - s * 0.26, top - h * 0.014, s * 0.56, h * 0.008, 9); rect(g, fade(g, ['#C4CBD5', '#8E98A8'], x, y + sh, x, top), x - s * 0.055, y + sh, s * 0.11, top - y - sh - h * 0.01); rect(g, '#B4BDC9', x - s * 0.17, top - h * 0.021, s * 0.34, h * 0.014, [h * 0.008, h * 0.008, 0, 0]);
  lifted(g, h * 0.05, h * 0.018, 0.3, () => rect(g, '#171B26', cx, y, sw, sh, h * 0.018)); const ix = cx + s * 0.022, iy = y + s * 0.022, iw = sw - s * 0.044, ih = sh - s * 0.044; rect(g, '#2B3242', ix, iy, iw, ih, h * 0.007); rect(g, '#394155', ix, iy, iw, s * 0.046, [h * 0.007, h * 0.007, 0, 0]); for (let i = 0; i < 3; i++) disc(g, ['#FF6348', '#FFC23D', '#62C9A6'][i], ix + s * (0.028 + i * 0.03), iy + s * 0.023, s * 0.0085);
  for (let i = 0; i < 6; i++) rect(g, i === 1 ? '#FF6348' : '#56607A', ix + s * 0.016, iy + s * (0.068 + i * 0.06), s * 0.04, s * 0.04, s * 0.009);
  const ax = ix + s * 0.076, ay = iy + s * 0.066, aw = iw - s * 0.276, ah = ih - s * 0.09; g.save(); g.beginPath(); g.rect(ax, ay, aw, ah); g.clip(); rect(g, fade(g, ['#FF8A5C', '#FFD08A', '#FFF0CF'], 0, ay, 0, ay + ah), ax, ay, aw, ah); disc(g, '#FFF7E2', ax + aw * 0.6, ay + ah * 0.42, s * 0.095); g.translate(ax, 0); ridge(g, '#B9617A', aw, ay + ah, ah * 0.26, ah * 0.07, aw * 0.13, 20); ridge(g, '#5B3F73', aw, ay + ah, ah * 0.1, ah * 0.055, aw * 0.1, 90); g.restore();
  const bx = ax + aw * 0.6 - s * 0.12, by = ay + ah * 0.42 - s * 0.12, bs = s * 0.24, line = Math.max(1.3, h * 0.0034); frame(g, '#1D49E8', line, bx, by, bs, bs); for (const [a, b] of [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1]]) { const q = s * 0.0115; rect(g, '#FFFFFF', bx + a * bs - q, by + b * bs - q, q * 2, q * 2); frame(g, '#1D49E8', line * 0.85, bx + a * bs - q, by + b * bs - q, q * 2, q * 2); }
  const mx = bx + bs + s * 0.012, my = by + bs + s * 0.008; g.fillStyle = '#FFFFFF'; g.strokeStyle = '#171B26'; g.lineWidth = line; g.beginPath(); for (const [a, b] of [[0, 0], [0, 0.062], [0.016, 0.047], [0.028, 0.073], [0.041, 0.067], [0.029, 0.042], [0.05, 0.041]]) g.lineTo(mx + s * a, my + s * b); g.closePath(); g.fill(); g.stroke();
  const lx = ix + iw - s * 0.184; for (let i = 0; i < 4; i++) { const ly = iy + s * (0.068 + i * 0.09); rect(g, i === 1 ? '#4A5673' : '#363E51', lx, ly, s * 0.168, s * 0.078, s * 0.01); rect(g, ['#FFF7E2', '#FF8A5C', '#B9617A', '#5B3F73'][i], lx + s * 0.01, ly + s * 0.012, s * 0.054, s * 0.054, s * 0.006); rect(g, '#A9B2C6', lx + s * 0.076, ly + s * 0.026, s * (0.072 - (i % 2) * 0.018), s * 0.009, 9); rect(g, '#6B7690', lx + s * 0.076, ly + s * 0.045, s * 0.04, s * 0.008, 9); }
  // Lamp, keyboard, mouse and a pot of pencils.
  const dx = left + h * 0.07; g.fillStyle = 'rgba(255,214,120,.22)'; g.beginPath(); g.moveTo(dx, top - h * 0.284); g.lineTo(dx + h * 0.106, top - h * 0.24); g.lineTo(dx + h * 0.15, top - h * 0.008); g.lineTo(dx - h * 0.02, top - h * 0.008); g.fill(); stroke(g, dark, h * 0.009, dx, top - h * 0.016, dx - h * 0.045, top - h * 0.2, dx + h * 0.045, top - h * 0.31); disc(g, dark, dx - h * 0.045, top - h * 0.2, h * 0.011); rect(g, dark, dx - h * 0.05, top - h * 0.022, h * 0.1, h * 0.015, [h * 0.012, h * 0.012, 0, 0]); poly(g, '#FF6348', dx + h * 0.03, top - h * 0.345, dx + h * 0.07, top - h * 0.328, dx + h * 0.112, top - h * 0.24, dx - h * 0.006, top - h * 0.288);
  rect(g, '#F4F1EA', x - s * 0.32, top - h * 0.013, s * 0.42, h * 0.011, 3); rect(g, '#CFCBC2', x - s * 0.32, top - h * 0.005, s * 0.42, h * 0.004, 2); rect(g, '#F4F1EA', x + s * 0.17, top - h * 0.018, s * 0.075, h * 0.016, [h * 0.014, h * 0.014, 2, 2]);
  const cupx = left + wide - h * 0.15; for (const [a, c, tall] of [[0.012, '#F0B84A', 0.12], [0.028, '#1D49E8', 0.138], [0.044, '#FF6348', 0.112]] as const) stroke(g, c, h * 0.0085, cupx + h * a, top - h * 0.05, cupx + h * (a * 1.5 - 0.012), top - h * tall); rect(g, fade(g, ['#FFFFFF', '#D5DAE1'], cupx, 0, cupx + h * 0.058, 0), cupx, top - h * 0.076, h * 0.058, h * 0.069, [2, 2, h * 0.01, h * 0.01]); rect(g, '#FF6348', cupx, top - h * 0.052, h * 0.058, h * 0.011);
};

/* 2020: posters on a rail, printed in two inks. */
const wall: Era['paint'] = ({ g, w, h, floor, far }) => {
  wash(g, w, h, ['#E6DCCD', '#F1E9DD']); const dark = '#262C3B', rust = '#C2583A', cream = '#FAF5EC';
  rect(g, 'rgba(38,44,59,.06)', 0, floor - h * 0.12, w, h * 0.12); rect(g, dark, 0, h * 0.215, w, h * 0.006);
  for (let i = 0; i < 4; i++) {
    const s = h * 0.29, x = w * (0.055 + i * 0.25) - far * 0.02, y = h * 0.27, tall = s * 1.38; stroke(g, 'rgba(38,44,59,.5)', 1.2, x + s * 0.2, h * 0.22, x + s * 0.2, y); stroke(g, 'rgba(38,44,59,.5)', 1.2, x + s * 0.8, h * 0.22, x + s * 0.8, y);
    lifted(g, h * 0.03, h * 0.014, 0.2, () => rect(g, [rust, cream, dark, cream][i], x, y, s, tall));
    if (i === 0) { disc(g, cream, x + s * 0.5, y + tall * 0.42, s * 0.33); g.fillStyle = dark; g.beginPath(); g.arc(x + s * 0.5, y + tall * 0.42, s * 0.33, 0, Math.PI); g.fill(); rect(g, cream, x + s * 0.1, y + tall * 0.84, s * 0.5, s * 0.03); rect(g, cream, x + s * 0.1, y + tall * 0.89, s * 0.32, s * 0.03); }
    if (i === 1) { for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 3 ? dark : rust; g.beginPath(); const cx = x + s * (0.2 + c * 0.2), cy = y + s * (0.22 + r * 0.2); g.arc(cx, cy, s * 0.09, r * 1.57, r * 1.57 + (c % 2 ? Math.PI : 7)); g.fill(); } }
    if (i === 2) { for (let r = 6; r > 0; r--) { g.strokeStyle = r % 2 ? rust : cream; g.lineWidth = s * 0.045; g.beginPath(); g.arc(x + s * 0.5, y + tall * 0.78, r * s * 0.068, Math.PI, 0); g.stroke(); } rect(g, cream, x + s * 0.1, y + s * 0.12, s * 0.6, s * 0.03); }
    if (i === 3) { g.save(); g.beginPath(); g.rect(x, y, s, tall); g.clip(); poly(g, dark, x, y + tall, x + s, y + tall * 0.4, x + s, y + tall); poly(g, rust, x, y + tall * 0.62, x + s * 0.62, y + tall * 0.22, x + s * 0.62, y + tall * 0.62); g.restore(); }
  }
  ground(g, w, h, floor, '#C9BBA6', '#B5A58E');
  for (const at of [0.3, 0.8]) { const x = w * at; g.fillStyle = 'rgba(38,44,59,.16)'; g.beginPath(); g.ellipse(x + h * 0.13, floor + h * 0.045, h * 0.17, h * 0.012, 0, 0, 7); g.fill(); rect(g, dark, x, floor - h * 0.035, h * 0.26, h * 0.014, 3); rect(g, dark, x + h * 0.02, floor - h * 0.022, h * 0.008, h * 0.066); rect(g, dark, x + h * 0.232, floor - h * 0.022, h * 0.008, h * 0.066); }
};

/* 2021: a street of small businesses, in flat colour. */
const street: Era['paint'] = ({ g, w, h, floor, far }) => {
  wash(g, w, h, ['#B9CDD3', '#EDF1EE']); disc(g, 'rgba(255,255,255,.75)', w * 0.78 - far * 0.3, h * 0.26, h * 0.075);
  for (let i = 0; i < 9; i++) rect(g, '#A9BFC5', i * w * 0.13 - far * 0.22 - w * 0.1, floor - h * (0.46 + ((i * 37) % 5) * 0.045), w * 0.1, h * 0.8);
  const shops: [string, string, string, string][] = [['STUDIO', '#C4785A', '#A9614A', '#F3E8DC'], ['CAFÉ', '#33475A', '#273748', '#E8CFA0'], ['PRINT', '#6E9490', '#5A7F7B', '#F4F1EA'], ['STORE', '#DDBB86', '#C7A46E', '#33475A']];
  shops.forEach(([name, body, shade, trim], i) => {
    const bw = w * 0.215, x = w * (0.025 + i * 0.245), top = floor - h * (0.45 + (i % 2) * 0.05);
    rect(g, fade(g, [body, shade], x, 0, x + bw, 0), x, top, bw, floor - top + 1); rect(g, shade, x - bw * 0.02, top - h * 0.014, bw * 1.04, h * 0.018);
    for (let c = 0; c < 3; c++) { const wx = x + bw * (0.1 + c * 0.29); rect(g, trim, wx - 2, top + h * 0.045, bw * 0.22 + 4, h * 0.095, 2); rect(g, fade(g, ['#7E97A6', '#B8CAD2'], wx, top, wx + bw * 0.2, top + h * 0.14), wx, top + h * 0.05, bw * 0.22, h * 0.085); rect(g, trim, wx + bw * 0.105, top + h * 0.05, bw * 0.012, h * 0.085); }
    const sy = floor - h * 0.265; rect(g, trim, x + bw * 0.05, sy, bw * 0.9, h * 0.05, 2); label(g, name, x + bw / 2, sy + h * 0.035, Math.min(h * 0.028, bw * 0.12), i === 3 ? '#F3E8DC' : INK, { align: 'center', weight: 650 });
    const ay = sy + h * 0.058, n = 9; for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? '#F8F5EF' : shade; const a = x + bw * (0.05 + 0.9 * k / n), b = bw * 0.9 / n; g.beginPath(); g.moveTo(a, ay); g.lineTo(a + b, ay); g.lineTo(a + b, ay + h * 0.032); g.arc(a + b / 2, ay + h * 0.032, b / 2, 0, Math.PI); g.lineTo(a, ay); g.fill(); }
    rect(g, fade(g, ['#F6E3BC', '#E4C78F'], 0, ay, 0, floor), x + bw * 0.08, ay + h * 0.055, bw * 0.5, floor - ay - h * 0.085, 2); rect(g, 'rgba(255,255,255,.35)', x + bw * 0.12, ay + h * 0.055, bw * 0.06, floor - ay - h * 0.085); for (let k = 0; k < 3; k++) rect(g, [shade, body, INK][k], x + bw * (0.2 + k * 0.12), floor - h * (0.075 + (k % 2) * 0.02), bw * 0.08, h * (0.045 + (k % 2) * 0.02), 2);
    rect(g, trim, x + bw * 0.655, ay + h * 0.055, bw * 0.27, floor - ay - h * 0.055); rect(g, fade(g, ['#5F7988', '#91A9B5'], x, ay, x + bw, floor), x + bw * 0.685, ay + h * 0.065, bw * 0.21, floor - ay - h * 0.09); disc(g, INK, x + bw * 0.87, floor - h * 0.075, h * 0.004);
  });
  ground(g, w, h, floor, '#C6CCCD', '#AEB7B9'); for (const at of [0.255, 0.745]) tree(g, w * at, floor, h * 0.26, '#8DAA8A', '#5C7F68');
};

/* 2022: that year's posters on billboards at dusk, and a first design tool frame. */
const boards: Era['paint'] = ({ g, w, h, floor, far, img }) => {
  wash(g, w, h, ['#4C5478', '#A77C8C', '#E9BC98']); const sx = w * 0.52 - far * 0.35, glow = g.createRadialGradient(sx, floor - h * 0.1, 0, sx, floor - h * 0.1, h * 0.42); glow.addColorStop(0, 'rgba(255,240,214,.95)'); glow.addColorStop(0.26, 'rgba(255,236,205,.9)'); glow.addColorStop(0.28, 'rgba(255,220,180,.35)'); glow.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = glow; g.fillRect(0, 0, w, floor);
  ridge(g, '#8E6D83', w, floor, h * 0.12, h * 0.035, w * 0.09, -far * 0.4); ridge(g, '#5E5470', w, floor, h * 0.055, h * 0.022, w * 0.06, -far * 0.2);
  ([[0.04, 0.2, 0.32], [0.285, 0.3, 0.27], [0.58, 0.19, 0.34], [0.83, 0.29, 0.29]] as const).forEach(([x, y, s], i) => { const px = w * x, py = h * y, bw = h * s, bh = bw * (i === 2 ? 1.25 : 1); for (const leg of [0.2, 0.8]) rect(g, '#252A3E', px + bw * leg - h * 0.004, py, h * 0.008, floor - py); lifted(g, h * 0.035, h * 0.014, 0.35, () => rect(g, '#F6F4F0', px - h * 0.008, py - h * 0.008, bw + h * 0.016, Math.min(bh, floor - py - h * 0.1) + h * 0.016, 3)); picture(g, img(i), px, py, bw, Math.min(bh, floor - py - h * 0.1)); for (const at of [0.25, 0.75]) { stroke(g, '#252A3E', 2, px + bw * at, py - h * 0.008, px + bw * at, py - h * 0.032, px + bw * at + h * 0.014, py - h * 0.036); } });
  ground(g, w, h, floor, '#39374F', '#262638');
};

/* 2023: the college. */
const campus: Era['paint'] = ({ g, w, h, floor, far }) => {
  wash(g, w, h, ['#9DBBDA', '#E8F0F6']); for (let i = 0; i < 3; i++) { const x = w * (0.08 + i * 0.36) - far * 0.35, y = h * (0.19 + (i % 2) * 0.07); g.fillStyle = '#F6F9FC'; for (const [a, b, r] of [[0, 0, 0.034], [0.05, -0.016, 0.05], [0.11, -0.006, 0.042], [0.16, 0.004, 0.028]]) { g.beginPath(); g.arc(x + h * a, y + h * b, h * r, 0, 7); g.fill(); } }
  ridge(g, '#B5CBBE', w, floor, h * 0.14, h * 0.03, w * 0.11, -far * 0.4);
  const bw = h * 1.12, x = w * 0.5 - bw / 2, top = floor - h * 0.34, stone = '#EADFCB', edge = '#D2C3A8';
  g.fillStyle = 'rgba(17,21,31,.1)'; g.beginPath(); g.ellipse(w * 0.5, floor + h * 0.008, bw * 0.56, h * 0.016, 0, 0, 7); g.fill();
  rect(g, fade(g, [stone, edge], x, 0, x + bw, 0), x, top, bw, h * 0.34); rect(g, '#F6EEDF', x - bw * 0.012, top - h * 0.016, bw * 1.024, h * 0.022); rect(g, edge, x - bw * 0.004, top + h * 0.162, bw * 1.008, h * 0.008);
  for (const side of [0.04, 0.72]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const wx = x + bw * (side + i * 0.083), wy = top + h * (0.04 + j * 0.158); rect(g, '#F6EEDF', wx - 2, wy - 2, bw * 0.05 + 4, h * 0.092 + 4, 2); rect(g, fade(g, ['#5F83A6', '#A5C0D6'], wx, wy, wx + bw * 0.05, wy + h * 0.09), wx, wy, bw * 0.05, h * 0.092); rect(g, '#F6EEDF', wx + bw * 0.023, wy, bw * 0.004, h * 0.092); }
  const px = x + bw * 0.3, pw = bw * 0.4; rect(g, '#DCCDB2', px, top - h * 0.01, pw, h * 0.35); poly(g, '#F6EEDF', px - pw * 0.05, top - h * 0.006, px + pw / 2, top - h * 0.125, px + pw * 1.05, top - h * 0.006); poly(g, edge, px + pw * 0.09, top - h * 0.018, px + pw / 2, top - h * 0.1, px + pw * 0.91, top - h * 0.018); disc(g, '#F6EEDF', px + pw / 2, top - h * 0.046, h * 0.024); stroke(g, INK, 1.6, px + pw / 2, top - h * 0.062, px + pw / 2, top - h * 0.046, px + pw / 2 + h * 0.01, top - h * 0.04);
  rect(g, '#8A6A50', px + pw * 0.42, floor - h * 0.17, pw * 0.16, h * 0.17, [h * 0.04, h * 0.04, 0, 0]); for (let i = 0; i < 6; i++) { const cx = px + pw * (0.04 + i * 0.172); rect(g, fade(g, ['#FFFAF0', '#D8C9AE'], cx, 0, cx + pw * 0.06, 0), cx, top + h * 0.02, pw * 0.06, h * 0.305); rect(g, '#F6EEDF', cx - pw * 0.012, top + h * 0.008, pw * 0.084, h * 0.014); }
  for (let i = 0; i < 3; i++) rect(g, ['#F3EADA', '#E6DAC4', '#D9CBB2'][i], px - pw * (0.02 + i * 0.03), floor - h * (0.024 - i * 0.008), pw * (1.04 + i * 0.06), h * 0.009);
  ground(g, w, h, floor, '#9DB99A', '#7FA184'); poly(g, '#E3D8C3', w * 0.47, floor, w * 0.53, floor, w * 0.6, h, w * 0.4, h);
  tree(g, w * 0.07, floor, h * 0.42, '#9CBB92', '#5F8A6B'); tree(g, w * 0.15, floor, h * 0.32, '#A9C49D', '#6C9676'); tree(g, w * 0.88, floor, h * 0.46, '#9CBB92', '#5F8A6B'); tree(g, w * 0.96, floor, h * 0.34, '#A9C49D', '#6C9676');
};

/* 2024: a skyline built from interface components. */
const city: Era['paint'] = ({ g, w, h, floor, far, t }) => {
  wash(g, w, h, ['#CDD5E4', '#F4F1EE']); for (let i = 0; i < 12; i++) rect(g, '#D9DEE9', i * w * 0.1 - far * 0.3 - w * 0.08, floor - h * (0.3 + ((i * 41) % 6) * 0.055), w * 0.075, h, 6);
  const line = '#DDE2EA', soft = '#C3CBD8', tower = (x: number, bw: number, tall: number, c: string) => { lifted(g, h * 0.04, h * 0.012, 0.14, () => rect(g, c, x, floor - tall, bw, tall + 2, [h * 0.018, h * 0.018, 0, 0])); return floor - tall; };
  let x = w * 0.035, y = tower(x, h * 0.3, h * 0.5, '#FFFFFF'); label(g, 'Settings', x + h * 0.028, y + h * 0.05, h * 0.022, INK); for (let i = 0; i < 5; i++) { const on = i % 2 === 0, r = y + h * (0.085 + i * 0.075); rect(g, soft, x + h * 0.028, r + h * 0.012, h * (0.13 - (i % 3) * 0.02), h * 0.01, 9); rect(g, on ? ACCENT : soft, x + h * 0.215, r, h * 0.058, h * 0.033, 99); disc(g, '#FFFFFF', x + h * (on ? 0.256 : 0.232), r + h * 0.0165, h * 0.012); if (i < 4) rect(g, line, x + h * 0.028, r + h * 0.055, h * 0.244, 1); }
  x = w * 0.27; y = tower(x, h * 0.36, h * 0.4, '#1B2230'); label(g, 'Throughput', x + h * 0.03, y + h * 0.05, h * 0.022, '#FFFFFF'); g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(x + h * (0.03 + i * 0.01), y + h * (0.18 - Math.sin(i * 0.33 + t * 0.5) * 0.028 - i * 0.0022)); g.strokeStyle = '#F0B84A'; g.lineWidth = h * 0.0035; g.lineJoin = 'round'; g.stroke(); for (let i = 0; i < 9; i++) { const tall = h * (0.03 + 0.045 * Math.abs(Math.sin(i * 1.3 + 1))); rect(g, i === 6 ? ACCENT : '#3C4860', x + h * (0.03 + i * 0.034), y + h * 0.335 - tall, h * 0.022, tall, 3); }
  x = w * 0.53; y = tower(x, h * 0.32, h * 0.56, '#F7F8FA'); label(g, 'Colour', x + h * 0.028, y + h * 0.05, h * 0.022, INK); ['#11151F', '#4A5262', '#8E9AAC', '#D24614', '#F0B84A', '#6E9490', '#7F97B3', '#C4785A', '#DDE2EA'].forEach((c, i) => rect(g, c, x + h * (0.028 + (i % 3) * 0.091), y + h * (0.075 + Math.floor(i / 3) * 0.091), h * 0.081, h * 0.081, h * 0.01)); label(g, 'Aa', x + h * 0.028, y + h * 0.43, h * 0.07, INK, { weight: 650 }); rect(g, soft, x + h * 0.15, y + h * 0.385, h * 0.14, h * 0.01, 9); rect(g, line, x + h * 0.15, y + h * 0.41, h * 0.1, h * 0.01, 9);
  x = w * 0.775; y = tower(x, h * 0.38, h * 0.45, '#FFFFFF'); rect(g, fade(g, ['#C9D6E4', '#EFE3D8'], x, y, x + h * 0.34, y + h * 0.2), x + h * 0.024, y + h * 0.024, h * 0.332, h * 0.19, h * 0.01); poly(g, '#8FA3BA', x + h * 0.05, y + h * 0.214, x + h * 0.15, y + h * 0.1, x + h * 0.22, y + h * 0.17, x + h * 0.27, y + h * 0.13, x + h * 0.34, y + h * 0.214); for (let i = 0; i < 3; i++) rect(g, i ? soft : INK, x + h * 0.024, y + h * (0.245 + i * 0.03), h * (0.24 - i * 0.05), h * (i ? 0.01 : 0.015), 9); rect(g, ACCENT, x + h * 0.024, y + h * 0.355, h * 0.13, h * 0.048, h * 0.01); label(g, 'Continue', x + h * 0.089, y + h * 0.386, h * 0.019, '#FFFFFF', { align: 'center' }); frame(g, soft, 1.5, x + h * 0.168, y + h * 0.355, h * 0.11, h * 0.048, h * 0.01);
  ground(g, w, h, floor, '#C5CCD8', '#ACB5C4');
};

/* 2025: identities, hung in a gallery. */
const gallery: Era['paint'] = ({ g, w, h, floor, far, img }) => {
  wash(g, w, h, ['#CFCBD8', '#E9E6EE', '#DAD6E2']); rect(g, '#B9B4C6', 0, 0, w, h * 0.1); rect(g, '#2A2838', 0, h * 0.1, w, h * 0.006); rect(g, '#F6F4F9', 0, floor - h * 0.022, w, h * 0.022); rect(g, 'rgba(255,255,255,.3)', w * 0.45 - far * 0.05, h * 0.106, w * 0.002, floor - h * 0.128);
  ([[0.05, 0.25, 0.56, 0.35], [0.41, 0.25, 0.35, 0.35], [0.65, 0.25, 0.58, 0.326]] as const).forEach(([a, b, c, d], i) => { const x = w * a, y = h * b, bw = Math.min(h * c, w * 0.31), bh = bw * d / c, mid = x + bw / 2; g.fillStyle = fade(g, ['rgba(255,255,255,.62)', 'rgba(255,255,255,0)'], 0, h * 0.11, 0, y + bh * 1.2); g.beginPath(); g.moveTo(mid - h * 0.012, h * 0.125); g.lineTo(mid + h * 0.012, h * 0.125); g.lineTo(x + bw * 1.08, y + bh * 1.2); g.lineTo(x - bw * 0.08, y + bh * 1.2); g.fill(); rect(g, '#2A2838', mid - h * 0.012, h * 0.103, h * 0.024, h * 0.026, 3); lifted(g, h * 0.035, h * 0.016, 0.28, () => rect(g, '#FFFFFF', x - h * 0.016, y - h * 0.016, bw + h * 0.032, bh + h * 0.032, 2)); picture(g, img(i), x, y, bw, bh); rect(g, '#FFFFFF', x + bw + h * 0.034, y + bh - h * 0.035, h * 0.045, h * 0.032, 1); });
  ground(g, w, h, floor, '#A8A2B6', '#8B859B'); for (const at of [0.2, 0.74]) { const x = w * at; g.fillStyle = 'rgba(30,26,44,.22)'; g.beginPath(); g.ellipse(x + h * 0.15, floor + h * 0.05, h * 0.18, h * 0.012, 0, 0, 7); g.fill(); rect(g, '#3A3649', x, floor - h * 0.03, h * 0.3, h * 0.03, 5); rect(g, '#2A2838', x + h * 0.03, floor, h * 0.02, h * 0.048); rect(g, '#2A2838', x + h * 0.25, floor, h * 0.02, h * 0.048); }
};

/* 2026: glass towers carrying the products that went live. */
const now: Era['paint'] = ({ g, w, h, floor, far, img }) => {
  wash(g, w, h, ['#6F93BF', '#B9CFE4', '#F2E3D0', '#F0CDA6']);
  const sx = w * 0.56 - far * 0.45, sy = floor - h * 0.17, glow = g.createRadialGradient(sx, sy, 0, sx, sy, h * 0.6); glow.addColorStop(0, 'rgba(255,248,226,1)'); glow.addColorStop(0.14, 'rgba(255,240,205,.95)'); glow.addColorStop(0.17, 'rgba(255,220,170,.45)'); glow.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = glow; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { g.globalAlpha = 0.45; rect(g, '#93A9C6', i * w * 0.085 - far * 0.3, floor - h * (0.18 + ((i * 47) % 7) * 0.035), w * 0.06, h, 4); } g.globalAlpha = 1;
  const sites: [number, number, string, string][] = [[0.02, 0.44, '#B9CFC6', '#4F7F6D'], [0.21, 0.37, '#B5CDD6', '#456F80'], [0.4, 0.42, '#E3D3B4', '#A78149'], [0.59, 0.35, '#CFC3D8', '#77638C'], [0.78, 0.46, '#E6C5B0', '#A8623F']];
  sites.forEach(([at, tall, a, b], i) => {
    const x = w * at, bw = Math.min(h * 0.42, w * 0.18), high = h * tall, top = floor - high;
    rect(g, fade(g, [a, b], x, top, x + bw, floor), x, top, bw, high + 2, [h * 0.012, h * 0.012, 0, 0]); g.fillStyle = 'rgba(255,255,255,.2)'; for (let k = 1; k * h * 0.032 < high; k++) g.fillRect(x + bw * 0.05, top + k * h * 0.032, bw * 0.9, 1.2);
    const shine = fade(g, ['rgba(255,255,255,.5)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.22)'], x, 0, x + bw, 0); rect(g, shine, x, top, bw, high, [h * 0.012, h * 0.012, 0, 0]);
    lifted(g, h * 0.03, h * 0.01, 0.32, () => rect(g, '#1B2230', x + bw * 0.05, top + h * 0.03, bw * 0.9, bw * 0.5625, h * 0.01)); picture(g, img(i), x + bw * 0.065, top + h * 0.03 + bw * 0.015, bw * 0.87, bw * 0.5325, h * 0.007);
  });
  ground(g, w, h, floor, '#4A556E', '#2A3246');
};

const poster = (id: string) => `/archive/${id}/01-600.webp`;
export const eras: Era[] = [
  { year: '2019', paint: desk }, { year: '2020', paint: wall }, { year: '2021', paint: street },
  { year: '2022', paint: boards, images: ['Ci4OedhrS72', 'ChMlB0chOC-', 'ChRYLNCrR_u', 'CgoYIxuLGhE'].map(poster) },
  { year: '2023', paint: campus }, { year: '2024', paint: city },
  { year: '2025', paint: gallery, images: ['/projects/logofolio-banner-720.webp', poster('DMmO8WTpRVC'), poster('DIvTF19JNGE')] },
  { year: '2026', paint: now, images: ['rs360', 'rsgl', 'linknest', 'vesper', 'rittai'].map(id => `/work/${id}/motion-poster.webp`) },
];

const images = new Map<string, HTMLImageElement>();
const load = (src: string) => { let image = images.get(src); if (!image) { image = new Image(); image.src = src; images.set(src, image); } return image.complete && image.naturalWidth ? image : null; };

/** Paints a year into a box of `w` by `h`, looking at `focus` (0 to 1 across the scene). `shift` slides the far layers, for depth while scrolling. */
export function paintYear(target: Pen, era: Era, w: number, h: number, focus: number, shift: number, ratio: number) {
  const width = Math.max(h * 1.75, w), left = Math.min(width - w, Math.max(0, width * focus - w / 2));
  target.save(); target.setTransform(ratio, 0, 0, ratio, -left * ratio, 0);
  era.paint({ g: target, w: width, h, floor: h * 0.84, far: shift, img: i => era.images ? load(era.images[i]) : null, t: 1.2 });
  target.restore();
}
export const ready = (era: Era) => Promise.all((era.images ?? []).map(src => { load(src); const image = images.get(src)!; return image.complete ? null : new Promise(done => { image.onload = image.onerror = done; }); }));
