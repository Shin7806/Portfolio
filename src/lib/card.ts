import { profile } from '../data/profile';
import { socials } from '../data/content';
import { brandPath, type Brand } from '../ui/BrandIcon';
import { logoPaths } from '../resume/data';
import { toRgb } from './colour';
import { FACE } from './draw';
import { stampTattoo } from './sigil';

export const SITE = 'https://dhruvpoddar.is-a.dev', SITE_NAME = 'dhruvpoddar.is-a.dev';
/** A QR code for the site's address, one number per row. Make a new one if the address changes. */
const code = ['8tn9tr', '4ixsn5', '6h75ul', '6hdvfh', '6h0yfx', '4jhkjl', '8tz2pr', '1569s', '6ll5z0', '5zc8z5', '6s4xtc', '50px4q', '4aeu5o', '2n0nld', '48yaa4', '2oqmxe', '34ot2k', '7ygws5', '4shxsk', '6fve4i', '4xtmuv', '1271b', '8tou3g', '4ji0pe', '6hetit', '6hel8s', '6gvcvy', '4ik2sa', '8twotw'], MODULES = 29;
export const CARD_W = 1600, CARD_H = 1000;

/** Where the card lies on its picture, and how round its corners are. */
export const CARD = { x: 170, y: 140, w: 1260, h: 720, r: 64 };
/** The pop-up asks for the layers on their own and lays the living tattoo between `face` and `words`. */
export type Layer = 'all' | 'ground' | 'face' | 'words';
const line = { mail: ['M22 7l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7', 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'], web: ['M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20', 'M12 2a14.5 14.5 0 0 0 0 20a14.5 14.5 0 0 0 0-20', 'M2 12h20'], pin: ['M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0', 'M12 7a3 3 0 1 0 0 6a3 3 0 1 0 0-6'] };

/** The contact card, drawn for sharing. It lies on the site's current colour: the name, the role with the city beside it and the social icons, then one thin divider with the address and the site below. */
export async function paintCard(layer: Layer = 'all'): Promise<HTMLCanvasElement> {
  await Promise.all(['800', '700', '600'].map(weight => document.fonts.load(`${weight} 60px ${FACE}`))).catch(() => {});
  const canvas = document.createElement('canvas'); canvas.width = CARD_W; canvas.height = CARD_H; const g = canvas.getContext('2d')!, style = getComputedStyle(document.documentElement), ink = (name: string) => style.getPropertyValue(name).trim(), on = (...names: Layer[]) => layer === 'all' || names.includes(layer);
  const { x: X, y: Y, w: W, h: H } = CARD, face = new Path2D(), PAD = 66; face.roundRect(X, Y, W, H, CARD.r);
  if (on('ground')) {
    g.fillStyle = ink('--ink'); g.fillRect(0, 0, CARD_W, CARD_H);
    for (const [x, y, r, colour] of [[1450, 60, 900, ink('--ink-a')], [120, 980, 820, ink('--ink-b')]] as const) { const wash = g.createRadialGradient(x, y, 0, x, y, r); wash.addColorStop(0, colour); wash.addColorStop(1, `rgba(${toRgb(colour).join(',')},0)`); g.fillStyle = wash; g.fillRect(0, 0, CARD_W, CARD_H); }
    if (layer === 'ground') return canvas;
  }
  if (on('face')) {
    g.save(); g.shadowColor = 'rgba(17,18,20,.42)'; g.shadowBlur = 90; g.shadowOffsetY = 44; g.fillStyle = '#15161A'; g.fill(face); g.restore();
    g.save(); g.clip(face); const dark = g.createLinearGradient(X, Y, X + W * 0.7, Y + H); dark.addColorStop(0, '#2A2C33'); dark.addColorStop(0.6, '#121316'); dark.addColorStop(1, '#1B0B0E'); g.fillStyle = dark; g.fillRect(X, Y, W, H);
    if (layer === 'all') { g.translate(X, Y); stampTattoo(g, W, 4.6); } g.restore(); g.save(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.stroke(face); g.restore();
    if (layer === 'face') return canvas;
  }
  const words = (text: string, x: number, y: number, font: string, colour: string, spacing: string) => { g.font = `${font} ${FACE}`; g.fillStyle = colour; g.letterSpacing = spacing; g.textBaseline = 'alphabetic'; g.fillText(text, x, y); const wide = g.measureText(text).width; g.letterSpacing = '0px'; return x + wide; };
  const icon = (paths: string[], x: number, y: number, size: number, colour: string, solid = false) => { g.save(); g.translate(x, y - size / 2); g.scale(size / 24, size / 24); g.fillStyle = g.strokeStyle = colour; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; for (const d of paths) if (solid) g.fill(new Path2D(d), 'evenodd'); else g.stroke(new Path2D(d)); g.restore(); };
  const left = X + PAD, right = X + W - PAD, soft = '#C3C7CE';
  g.save(); g.translate(left - 6, Y + PAD - 8); g.scale(0.4, 0.4); g.fillStyle = '#FFFFFF'; logoPaths.forEach(d => g.fill(new Path2D(d))); g.restore();
  words(profile.name, left - 5, Y + 300, '800 116px', '#FFFFFF', '-6px');
  const role = words('Product designer and developer', left, Y + 358, '600 33px', soft, '-.9px'); icon(line.pin, role + 30, Y + 348, 29, soft); words(profile.location, role + 68, Y + 358, '600 33px', soft, '-.9px');
  socials.forEach((item, i) => icon([brandPath(item.label.toLowerCase() as Brand)], left + i * 72, Y + 429, 40, '#FFFFFF', true));
  // The one divider, with the address and the site under it. The code sits on white with a clear border, which phone cameras need.
  const size = 156, at = { x: right - size, y: Y + H - 46 - size }, row = at.y + size / 2, cell = (size - 24) / MODULES; g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(left, Y + 490, right - left, 1.5);
  icon(line.mail, left, row, 34, '#FFFFFF'); const mail = words(profile.email, left + 52, row + 11, '680 33px', '#FFFFFF', '-.9px'); icon(line.web, mail + 62, row, 33, '#FFFFFF'); words(SITE_NAME, mail + 112, row + 11, '680 33px', '#FFFFFF', '-.9px');
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(at.x, at.y, size, size, 20); g.fill(); g.fillStyle = '#111214';
  code.forEach((line, v) => [...parseInt(line, 36).toString(2).padStart(MODULES, '0')].forEach((bit, u) => { if (bit === '1') g.fillRect(at.x + 12 + u * cell, at.y + 12 + v * cell, cell + 0.4, cell + 0.4); }));
  return canvas;
}
/** The finished card as a file, for downloading and sending. */
export async function drawCard() { const canvas = await paintCard(); return new Promise<Blob>((done, fail) => canvas.toBlob(blob => (blob ? done(blob) : fail(new Error('The card could not be drawn'))), 'image/png')); }
