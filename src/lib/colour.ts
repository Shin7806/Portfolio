/** Colour maths for the picker: a visitor's colour becomes a full ink, with readable words on it and two neighbours for the gradients. */
export type Ink = { ink: string; on: string; a: string; b: string; up: string };
type Three = [number, number, number];

export const toRgb = (hex: string): Three => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Three;
const toHex = (rgb: Three) => `#${rgb.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const linear = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const gamma = (v: number) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const light = (hex: string) => { const [r, g, b] = toRgb(hex).map(linear); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (one: string, two: string) => { const a = light(one), b = light(two); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };

function toLch(hex: string): Three {
  const [r, g, b] = toRgb(hex).map(linear), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  const A = 1.978 * l - 2.4286 * m + 0.4506 * s, B = 0.0259 * l + 0.7828 * m - 0.8087 * s; return [0.2105 * l + 0.7936 * m - 0.0041 * s, Math.hypot(A, B), Math.atan2(B, A)];
}
function fromLch(L: number, C: number, h: number): string {
  for (let c = C; ; c *= 0.94) {
    const A = c * Math.cos(h), B = c * Math.sin(h), l = (L + 0.3963 * A + 0.2158 * B) ** 3, m = (L - 0.1056 * A - 0.0639 * B) ** 3, s = (L - 0.0895 * A - 1.2915 * B) ** 3;
    const rgb = [4.0767 * l - 3.3077 * m + 0.231 * s, -1.2684 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s] as Three;
    if (c < 0.004 || rgb.every(v => v > -0.002 && v < 1.002)) return toHex(rgb.map(v => gamma(Math.max(0, v))) as Three);
  }
}

/** Neighbouring hues, moved until words on them stay readable. */
export function makeInk(ink: string): Ink {
  const on = contrast(ink, '#111214') >= contrast(ink, '#FFFFFF') ? '#111214' : '#FFFFFF', away = on === '#111214' ? 1 : -1, [L, C, h] = toLch(ink);
  const near = (turn: number) => { let l = L + away * 0.03, hex = fromLch(l, Math.max(C, 0.03), h + turn); for (let i = 0; i < 14 && contrast(hex, on) < 4.5; i++) { l += away * 0.03; hex = fromLch(Math.min(1, Math.max(0, l)), C, h + turn); } return hex; };
  let up = ink; for (let l = L; contrast(up, '#111214') < 5 && l < 1; l += 0.04) up = fromLch(l, C, h);
  return { ink: ink.toUpperCase(), on, a: near(-0.62), b: near(0.62), up };
}

export function toHsv(hex: string): Three {
  const [r, g, b] = toRgb(hex).map(v => v / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, max ? d / max : 0, max];
}
export function fromHsv(h: number, s: number, v: number) { const f = (n: number) => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return toHex([f(5), f(3), f(1)]); }
/** Accepts "#1d49e8", "1D49E8" and "#abc". */
export function readHex(text: string) { const raw = text.trim().replace(/^#/, ''), full = /^[\da-f]{3}$/i.test(raw) ? [...raw].map(c => c + c).join('') : raw; return /^[\da-f]{6}$/i.test(full) ? `#${full.toUpperCase()}` : null; }
