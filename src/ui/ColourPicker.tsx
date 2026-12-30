import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Press, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { fromHsv, readHex, toHsv } from '../lib/colour';
import { Icon } from './Icon';

type Eye = { open: () => Promise<{ sRGBHex: string }> };
/** A colour square, a hue bar and a hex field. `pick` runs live while dragging; `done` runs once a choice settles. */
export function ColourPicker({ value, anchor, pick, done, close }: { value: string; anchor: RefObject<HTMLElement | null>; pick: (hex: string) => void; done: (hex: string) => void; close: () => void }) {
  const [hsv, setHsv] = useState(() => toHsv(value)), [text, setText] = useState(value), [spot, setSpot] = useState<CSSProperties>({ opacity: 0 }), box = useRef<HTMLDivElement>(null), field = useRef<HTMLDivElement>(null), end = useRef(close);
  const [h, s, v] = hsv, hex = fromHsv(h, s, v), Eyedropper = (globalThis as { EyeDropper?: new () => Eye }).EyeDropper;
  const choose = (next: [number, number, number], settled = false) => { const to = fromHsv(...next); setHsv(next); setText(to); pick(to); if (settled) done(to); };
  useEffect(() => { end.current = close; });
  useEffect(() => {
    const node = box.current!, from = anchor.current!, leave = () => { end.current(); from.focus({ preventScroll: true }); };
    const place = () => { const at = from.getBoundingClientRect(), w = node.offsetWidth, tall = node.offsetHeight, below = at.bottom + 10 + tall < innerHeight - 10; setSpot({ left: Math.max(12, Math.min(innerWidth - w - 12, at.left + at.width / 2 - w / 2)), top: Math.max(12, below ? at.bottom + 10 : at.top - tall - 10) }); };
    const outside = (event: PointerEvent) => { if (!node.contains(event.target as Node) && !from.contains(event.target as Node)) end.current(); };
    const key = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); leave(); } };
    place(); field.current?.focus({ preventScroll: true }); addEventListener('resize', place); addEventListener('scroll', place, { passive: true }); document.addEventListener('pointerdown', outside); node.addEventListener('keydown', key);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place); document.removeEventListener('pointerdown', outside); node.removeEventListener('keydown', key); };
  }, [anchor]);
  const drag = (event: Press<HTMLDivElement>) => { if (event.type === 'pointerdown') event.currentTarget.setPointerCapture(event.pointerId); else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return; const area = event.currentTarget.getBoundingClientRect(), hold = (n: number) => Math.min(1, Math.max(0, n)); choose([h, hold((event.clientX - area.left) / area.width), 1 - hold((event.clientY - area.top) / area.height)]); };
  const nudge = (event: KeyboardEvent) => { const by = event.shiftKey ? 0.1 : 0.02, to = { ArrowRight: [by, 0], ArrowLeft: [-by, 0], ArrowUp: [0, by], ArrowDown: [0, -by] }[event.key]; if (!to) return; event.preventDefault(); choose([h, Math.min(1, Math.max(0, s + to[0])), Math.min(1, Math.max(0, v + to[1]))], true); };
  // Inside an open dialog the picker has to live in that dialog, or the dialog would cover it.
  const [home] = useState(() => document.querySelector('dialog[open]') ?? document.body);
  return createPortal(<div ref={box} className="picker" role="dialog" aria-label="Pick a colour" style={{ ...spot, '--hue': `hsl(${h} 100% 50%)`, '--now': hex } as CSSProperties}>
    <div ref={field} className="picker-field" role="slider" tabIndex={0} aria-label="Strength and brightness. Use the arrow keys." aria-valuenow={Math.round(v * 100)} aria-valuetext={`${Math.round(s * 100)}% strong, ${Math.round(v * 100)}% bright`} onPointerDown={drag} onPointerMove={drag} onPointerUp={() => done(hex)} onKeyDown={nudge}><i style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%` }} /></div>
    <input className="picker-hue" type="range" min="0" max="359" value={Math.round(h)} aria-label="Hue" onChange={event => choose([Number(event.target.value), s < 0.08 ? 0.75 : s, v < 0.15 ? 0.8 : v])} onPointerUp={() => done(hex)} onKeyUp={() => done(hex)} />
    <div className="picker-row"><i aria-hidden="true" /><input value={text} aria-label="Hex code" maxLength={7} spellCheck={false} onChange={event => { setText(event.target.value); const found = readHex(event.target.value); if (found) { setHsv(toHsv(found)); pick(found); } }} onBlur={() => { setText(hex); }} onKeyDown={event => { if (event.key === 'Enter') { done(hex); close(); } }} />
      {Eyedropper && <button type="button" aria-label="Pick a colour from the screen" data-tip="Pick from the screen" onClick={() => { new Eyedropper().open().then(({ sRGBHex }) => { const found = readHex(sRGBHex); if (found) choose(toHsv(found), true); }, () => {}); }}><Icon name="pipette" size={18} /></button>}
      <button type="button" className="is-done" aria-label="Done" onClick={() => { close(); anchor.current?.focus({ preventScroll: true }); }}><Icon name="check" size={18} /></button></div>
  </div>, home);
}
