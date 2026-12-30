import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Key } from '../ui/Key';
import { hex } from '../lib/draw';
import { posts } from '../data/archive-posts';

const palettes: { name: string; colours: string[] }[] = [
  { name: 'Graphite', colours: ['#11151F', '#5D6880', '#F4F6F9'] }, { name: 'Ember', colours: ['#1D1210', '#C2481B', '#F8E6D2'] }, { name: 'Harbour', colours: ['#0F2230', '#4A7F92', '#EAF2F2'] }, { name: 'Walnut', colours: ['#20140D', '#8A5F42', '#F3E8DA'] },
  { name: 'Orchid', colours: ['#1E1430', '#8E6BA8', '#F5ECF4'] }, { name: 'Pine', colours: ['#0F1F19', '#4C8069', '#EEF3E6'] }, { name: 'Dusk', colours: ['#1B1D38', '#A8627C', '#F6CFA0'] }, { name: 'Original', colours: [] },
];
const methods = ['Duotone', 'Tint', 'Cut-out'] as const;
type Settings = { strength: number; contrast: number; light: number; palette: number; method: (typeof methods)[number] };

/** Colour at 0 to 1 along the palette, for each of 256 brightness levels. */
function ramp(colours: string[], bands: boolean) {
  const stops = colours.map(hex), out = new Float32Array(256 * 3), n = stops.length - 1, levels = 5;
  for (let i = 0; i < 256; i++) {
    let v = i / 255;
    // Cut-out: flat steps with a short soft edge between them, so shapes stay smooth.
    if (bands) { const at = v * levels, base = Math.min(levels - 1, Math.floor(at)), edge = Math.min(1, Math.max(0, (at - base - 0.94) / 0.12 + 0.5)); v = Math.min(1, (base + (at - base > 0.88 ? edge : 0)) / (levels - 1)); }
    const k = Math.min(n - 1, Math.floor(v * n)), t = v * n - k; for (let c = 0; c < 3; c++) out[i * 3 + c] = stops[k][c] + (stops[k + 1][c] - stops[k][c]) * t;
  }
  return out;
}

function render(source: HTMLImageElement | ImageBitmap, out: HTMLCanvasElement, s: Settings) {
  const sw = 'naturalWidth' in source ? source.naturalWidth : source.width, sh = 'naturalHeight' in source ? source.naturalHeight : source.height, scale = Math.min(1, 1400 / Math.max(sw, sh));
  out.width = Math.round(sw * scale); out.height = Math.round(sh * scale); const g = out.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(source, 0, 0, out.width, out.height);
  const image = g.getImageData(0, 0, out.width, out.height), d = image.data, colours = palettes[s.palette].colours, map = colours.length ? ramp(colours, s.method === 'Cut-out') : null, mix = s.strength;
  const tone = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) tone[i] = ((i / 255 - 0.5) * s.contrast + 0.5 + s.light) * 255;
  for (let i = 0; i < d.length; i += 4) {
    const r = tone[d[i]], a = tone[d[i + 1]], b = tone[d[i + 2]]; if (!map) { d[i] = r; d[i + 1] = a; d[i + 2] = b; continue; }
    const luma = Math.round(r * 0.299 + a * 0.587 + b * 0.114), at = luma * 3; let x = map[at], y = map[at + 1], z = map[at + 2];
    // Tint keeps the picture's own colour differences on top of the palette's brightness.
    if (s.method === 'Tint') { x += (r - luma) * 0.7; y += (a - luma) * 0.7; z += (b - luma) * 0.7; }
    d[i] = r + (x - r) * mix; d[i + 1] = a + (y - a) * mix; d[i + 2] = b + (z - b) * mix;
  }
  g.putImageData(image, 0, 0);
}

const samples = [8, 7, 11].map(id => posts.find(post => post.id === id)!);
/** Regrades a picture in the browser. Nothing is uploaded. */
export default function Booth() {
  const canvas = useRef<HTMLCanvasElement>(null), input = useRef<HTMLInputElement>(null), source = useRef<HTMLImageElement | ImageBitmap | null>(null);
  const [settings, setSettings] = useState<Settings>({ strength: 1, contrast: 1.15, light: 0, palette: 1, method: 'Duotone' }), [stamp, setStamp] = useState(0), [over, setOver] = useState(false);
  const change = (patch: Partial<Settings>) => setSettings(old => ({ ...old, ...patch }));
  const sample = useCallback((id: number) => { const image = new Image(); image.onload = () => { source.current = image; setStamp(n => n + 1); }; image.src = `${samples[id].slides[0].base}-1200.webp`; }, []);
  useEffect(() => { sample(0); }, [sample]);
  useEffect(() => { const image = source.current; if (!image) return; const frame = requestAnimationFrame(() => render(image, canvas.current!, settings)); return () => cancelAnimationFrame(frame); }, [settings, stamp]);
  const open = async (file?: File | null) => { if (!file) return; if (!file.type.startsWith('image/')) { toast.error('That isn’t a picture.'); return; } try { source.current = await createImageBitmap(file, { imageOrientation: 'from-image' }); setStamp(n => n + 1); } catch { toast.error('This browser can’t open that picture. Try a JPG or PNG.'); } };
  useEffect(() => { const paste = (event: ClipboardEvent) => void open([...event.clipboardData?.files ?? []][0]); addEventListener('paste', paste); return () => removeEventListener('paste', paste); }, []);
  const save = () => canvas.current!.toBlob(blob => { if (!blob) return; const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = 'duotone.png'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 4000); toast.success('Saved as duotone.png'); });
  return <div className="toy toy-booth">
    {/* Dropping is a shortcut; the button beside it does the same with a keyboard. */}
    <div className="booth-stage" data-over={over || undefined} onDragOver={event => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={event => { event.preventDefault(); setOver(false); void open(event.dataTransfer.files[0]); }}><canvas ref={canvas} aria-label="Your regraded picture" /></div>
    <div className="booth-panel">
      <div className="row"><Key tone="pop" icon="image" onClick={() => input.current?.click()}>Choose a picture</Key><Key tone="ink" icon="download" onClick={save}>Save PNG</Key></div>
      <input ref={input} type="file" accept="image/*" hidden onChange={event => { void open(event.target.files?.[0]); event.target.value = ''; }} />
      <fieldset><legend>Or try one of mine</legend><div className="booth-samples">{samples.map((post, i) => <button key={post.id} type="button" onClick={() => sample(i)} aria-label={post.title}><img src={`${post.slides[0].base}-600.webp`} alt="" width="64" height="64" /></button>)}</div></fieldset>
      <fieldset><legend>Colours</legend><div className="booth-palettes">{palettes.map((palette, i) => <button key={palette.name} type="button" aria-pressed={settings.palette === i} onClick={() => change({ palette: i })}><span>{(palette.colours.length ? palette.colours : ['#C2481B', '#D9BC7C', '#4C8069']).map(c => <i key={c} style={{ background: c }} />)}</span>{palette.name}</button>)}</div></fieldset>
      <fieldset><legend>Method</legend><div className="booth-methods">{methods.map(method => <button key={method} type="button" aria-pressed={settings.method === method} onClick={() => change({ method })}>{method}</button>)}</div></fieldset>
      <label className="booth-range"><span>Strength</span><input type="range" min="0" max="1" step="0.01" value={settings.strength} onChange={event => change({ strength: Number(event.target.value) })} /></label>
      <label className="booth-range"><span>Contrast</span><input type="range" min="0.5" max="2.4" step="0.05" value={settings.contrast} onChange={event => change({ contrast: Number(event.target.value) })} /></label>
      <label className="booth-range"><span>Brightness</span><input type="range" min="-0.4" max="0.4" step="0.01" value={settings.light} onChange={event => change({ light: Number(event.target.value) })} /></label>
    </div>
  </div>;
}
