/** Shared canvas drawing for the games and the year posters. Everything is vector, at the screen's own resolution. */
export type Pen = CanvasRenderingContext2D;
export const INK = '#11151F', ACCENT = '#F2542D', PAPER = '#FFFFFF';
export const FACE = '"Mona Sans Variable", system-ui, sans-serif', TEXT = FACE;

export const rect = (g: Pen, fill: string | CanvasGradient, x: number, y: number, w: number, h: number, r: number | number[] = 0) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const disc = (g: Pen, fill: string | CanvasGradient, x: number, y: number, r: number) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const poly = (g: Pen, fill: string | CanvasGradient, ...p: number[]) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
export const fade = (g: Pen, stops: string[], x0: number, y0: number, x1: number, y1: number) => { const out = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((colour, i) => out.addColorStop(i / Math.max(1, stops.length - 1), colour)); return out; };
/** Runs `paint` with a soft shadow under whatever it fills. */
export const lifted = (g: Pen, blur: number, down: number, alpha: number, paint: () => void) => { g.save(); const k = g.getTransform().a; g.shadowColor = `rgba(17,21,31,${alpha})`; g.shadowBlur = blur * k; g.shadowOffsetY = down * k; paint(); g.restore(); };
export const label = (g: Pen, value: string, x: number, y: number, size: number, colour: string, { align = 'left' as CanvasTextAlign, weight = 600, wide = true } = {}) => { g.fillStyle = colour; g.textAlign = align; g.textBaseline = 'alphabetic'; g.font = `${weight} ${size}px ${wide ? FACE : TEXT}`; g.fillText(value, x, y); };

export type RGB = [number, number, number];
export const hex = (value: string): RGB => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)) as RGB;

/** The character: a designer's cursor. The tip sits at x, y and `size` is its height. */
export function cursor(g: Pen, x: number, y: number, size: number, { fill = ACCENT, edge = PAPER, turn = 0, tag = '', shade = 0.28 } = {}) {
  const k = size / 20;
  g.save(); g.translate(x, y); g.rotate(turn);
  lifted(g, 5 * k, 2.4 * k, shade, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(5.6 * k, 19.2 * k); g.quadraticCurveTo(6.2 * k, 20.6 * k, 7 * k, 19.2 * k); g.lineTo(9.9 * k, 12.2 * k); g.lineTo(17 * k, 9.4 * k); g.quadraticCurveTo(18.4 * k, 8.6 * k, 17 * k, 8 * k); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 2.6 * k; g.strokeStyle = edge; g.stroke(); g.fillStyle = fill; g.fill(); });
  g.restore();
  if (!tag) return;
  g.font = `600 ${size * 0.42}px ${TEXT}`; const w = g.measureText(tag).width, tx = x + size * 0.72, ty = y + size * 0.86;
  lifted(g, 4 * k, 2 * k, shade * 0.8, () => rect(g, fill, tx, ty, w + size * 0.5, size * 0.72, [size * 0.12, size * 0.3, size * 0.3, size * 0.3]));
  g.fillStyle = edge; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(tag, tx + size * 0.25, ty + size * 0.38); g.textBaseline = 'alphabetic';
}
