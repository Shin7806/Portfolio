import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ColourPicker } from '../ui/ColourPicker';
import { say } from '../ui/say';
import { makeInk } from '../lib/colour';
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, rectIntersection, useSensor, useSensors, type CollisionDetection, type DragOverEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { firstBoard, get, set, useSaved, type Placed, type Size, type Tone, type WidgetKind } from '../state/store';
import { sfx } from '../lib/sound';
import { Icon } from '../ui/Icon';
import { Key } from '../ui/Key';
import { kinds } from './parts';
import { arrive, leave } from './arrive';
import '../styles/board.css';

const change = (id: string, patch: Partial<Placed>) => set({ board: get().board.map(item => item.id === id ? { ...item, ...patch } : item) });
const sizeName: Record<Size, string> = { s: 'Small', m: 'Wide', l: 'Large' }, toneName: Record<Tone, string> = { plain: 'Plain', ink: 'Site', black: 'Black', own: 'Own' };

function Choice({ label, value, values, pick }: { label: string; value: string; values: [string, string][]; pick: (value: string) => void }) {
  if (values.length > 4) return <label className="tile-row"><span>{label}</span><select value={value} onChange={event => pick(event.target.value)}>{values.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>;
  return <div className="tile-row" role="group" aria-label={label}><span>{label}</span><div className="w-seg">{values.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => { sfx.tap(); pick(id); }}>{name}</button>)}</div></div>;
}

/** A widget with its own colour carries it here; the words on it turn dark or light to match. */
const ownTone = (item: Placed) => { if (item.tone !== 'own') return {}; const own = makeInk(item.opt.colour ?? '#0FA3B1'); return { '--tile-bg': own.ink, '--tile-fg': own.on, '--lead': own.on, '--tile-glow': own.a } as CSSProperties; };
function OwnColour({ item }: { item: Placed }) {
  const [open, setOpen] = useState(false), button = useRef<HTMLButtonElement>(null), value = item.opt.colour ?? '#0FA3B1', put = (hex: string) => change(item.id, { opt: { ...item.opt, colour: hex } });
  return <><button ref={button} type="button" className="tile-own" aria-haspopup="dialog" aria-expanded={open} onClick={() => { sfx.tap(); setOpen(!open); }}><i style={{ background: value }} />{value}</button>{open && <ColourPicker anchor={button} value={value} pick={put} done={hex => say(`${kinds[item.kind].name} recoloured`, { swatch: hex })} close={() => setOpen(false)} />}</>;
}

function Settings({ item, close }: { item: Placed; close: () => void }) {
  const kind = kinds[item.kind];
  return <div className="tile-settings" role="group" aria-label={`${kind.name} settings`}>
    <p><strong>{kind.name}</strong><button type="button" onClick={close} aria-label="Done"><Icon name="check" size={20} /></button></p>
    {kind.sizes.length > 1 && <Choice label="Size" value={item.size} values={kind.sizes.map(size => [size, sizeName[size]])} pick={size => change(item.id, { size: size as Size })} />}
    <Choice label="Colour" value={item.tone} values={(['plain', 'ink', 'black', 'own'] as Tone[]).map(tone => [tone, toneName[tone]])} pick={tone => change(item.id, { tone: tone as Tone })} />
    {item.tone === 'own' && <OwnColour item={item} />}
    {kind.choices?.map(choice => <Choice key={choice.key} label={choice.label} value={item.opt[choice.key] ?? choice.values[0][0]} values={choice.values} pick={value => change(item.id, { opt: { ...item.opt, [choice.key]: value } })} />)}
  </div>;
}

function Show({ item }: { item: Placed }) { const kind = kinds[item.kind]; return <kind.View opt={item.opt} size={item.size} />; }

function Tile({ item, editing, open, setOpen, drop }: { item: Placed; editing: boolean; open: boolean; setOpen: (id: string | null) => void; drop: (kind: WidgetKind) => void }) {
  const kind = kinds[item.kind], { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !editing, animateLayoutChanges: () => true, transition: { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' } });
  return <li ref={setNodeRef} className="tile" data-size={item.size} data-tone={item.tone} data-kind={item.kind} data-gone={isDragging || undefined} style={{ transform: CSS.Translate.toString(transform), transition, ...ownTone(item) } as CSSProperties}>
    <div className="tile-in" inert={editing}><Show item={item} /></div>
    {/* The whole tile is the handle; the two buttons sit in its corner. */}
    {editing && !open && <><button type="button" ref={setActivatorNodeRef} className="tile-grip" data-cursor="drag" data-tip="" {...attributes} {...listeners} aria-label={`Move ${kind.name}`} />
      <div className="tile-tools"><button type="button" onClick={() => { sfx.tap(); setOpen(item.id); }} aria-label={`${kind.name} settings`} data-tip="Settings"><Icon name="tune" size={17} /></button>
        <button type="button" onClick={() => drop(item.kind)} aria-label={`Remove ${kind.name}`} data-tip="Remove"><Icon name="close" size={17} /></button></div></>}
    {editing && open && <Settings item={item} close={() => setOpen(null)} />}
  </li>;
}

const under: CollisionDetection = args => args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args);

/** The widgets, one of each at most. Visitors can move, resize, recolour, add and remove them; the layout is kept in their browser. */
export default function Board({ side = false }: { side?: boolean }) {
  const saved = useSaved(), [editing, setEditing] = useState(false), [open, setOpen] = useState<string | null>(null), [held, setHeld] = useState<string | null>(null), moved = useRef(0), board = useRef<HTMLDivElement>(null), [going, setGoing] = useState<WidgetKind[]>([]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  // Tiles differ in size, so the grid can shift under the cursor. A short pause after each move stops two tiles swapping back and forth.
  const over = ({ active, over }: DragOverEvent) => { if (!over || active.id === over.id || performance.now() - moved.current < 260) return; const list = get().board, from = list.findIndex(item => item.id === active.id), to = list.findIndex(item => item.id === over.id); if (from < 0 || to < 0) return; moved.current = performance.now(); set({ board: arrayMove(list, from, to) }); };
  const used = new Set(saved.board.map(item => item.kind).filter(kind => !going.includes(kind)));
  // Adding and removing both go to the widget first, so the change always happens in view (arrive.ts).
  const add = (kind: WidgetKind) => { if (going.includes(kind)) return; sfx.coin(); void arrive(board.current!, kind, () => set({ board: [...get().board, { id: kind, kind, ...kinds[kind].start }] })); say(`${kinds[kind].name} added`, { icon: 'plus' }); };
  /** Puts a removed widget back where it was. */
  const back = (item: Placed, at: number) => { const put = () => { const list = get().board; if (!list.some(other => other.kind === item.kind)) set({ board: [...list.slice(0, at), item, ...list.slice(at)] }); }; if (board.current) void arrive(board.current, item.kind, put); else put(); };
  const drop = async (kind: WidgetKind) => {
    if (going.includes(kind)) return; setOpen(null); setGoing(list => [...list, kind]); let item: Placed | undefined, at = 0;
    await leave(board.current!, kind, () => { const list = get().board; at = list.findIndex(other => other.kind === kind); item = list[at]; sfx.drop(); set({ board: list.filter(other => other.kind !== kind) }); setGoing(all => all.filter(other => other !== kind)); });
    const gone = item; if (gone) say(`${kinds[kind].name} removed`, { icon: 'trash', undo: () => back(gone, at) });
  };
  // The bar belongs to the board: it steps aside while the visitor is somewhere else on the page.
  const [near, setNear] = useState(true); useEffect(() => { if (!editing) return; const watch = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '-25% 0px' }); watch.observe(board.current!); return () => { watch.disconnect(); setNear(true); }; }, [editing]);
  const same = JSON.stringify(saved.board) === JSON.stringify(firstBoard), reset = () => { const before = get().board; set({ board: firstBoard }); setOpen(null); say('Board reset', { icon: 'reload', undo: () => set({ board: before }) }); };
  /** Starts or finishes changing the board. The keyboard's place moves to the button that undoes this press. */
  const turn = () => { setEditing(!editing); setOpen(null); say(editing ? 'Layout saved in this browser' : 'Drag, resize, recolour or remove', { icon: editing ? 'check' : 'grip' }); requestAnimationFrame(() => board.current?.querySelector<HTMLElement>(editing ? '.board-head .key' : '.board-bar .is-done')?.focus({ preventScroll: true })); };
  const lifted = saved.board.find(item => item.id === held);
  return <div ref={board} className="board" data-side={side || undefined} data-editing={editing || undefined}>
    <div className="board-head"><h2 className={side ? 'mid' : 'big'}>{side ? 'Widgets' : 'Make this page yours'}</h2>
      {!editing && <Key tone="ink" icon="tune" onClick={turn}>Customise</Key>}</div>
    {editing && <div className="board-add" role="group" aria-label="Add or remove widgets">{(Object.keys(kinds) as WidgetKind[]).map(kind => { const on = used.has(kind); return <button key={kind} type="button" data-used={on || undefined} aria-label={`${on ? 'Remove' : 'Add'} ${kinds[kind].name}`} onClick={() => { if (on) void drop(kind); else add(kind); }}><Icon name="plus" size={18} />{kinds[kind].name}</button>; })}</div>}
    <DndContext sensors={sensors} collisionDetection={under} onDragStart={({ active }) => { sfx.tap(); setOpen(null); setHeld(String(active.id)); }} onDragOver={over} onDragEnd={() => { sfx.drop(); setHeld(null); }} onDragCancel={() => setHeld(null)}>
      <SortableContext items={saved.board.map(item => item.id)} strategy={() => null}><ul className="tiles">{saved.board.map(item => <Tile key={item.id} item={item} editing={editing} open={open === item.id} setOpen={setOpen} drop={drop} />)}</ul></SortableContext>
      <DragOverlay>{lifted && <div className="tile is-held" data-size={lifted.size} data-tone={lifted.tone} data-kind={lifted.kind} style={ownTone(lifted)}><div className="tile-in" inert><Show item={lifted} /></div></div>}</DragOverlay>
    </DndContext>
    {!saved.board.length && <p className="lead">Nothing here. Choose Customise to add a widget.</p>}
    {/* Stays in view at the bottom for as long as the board is being changed. */}
    {editing && <div className="board-bar" data-off={!near || undefined} inert={!near} role="group" aria-label="Finish"><button type="button" disabled={same} onClick={reset}><Icon name="reload" size={18} />Reset</button><button type="button" className="is-done" onClick={turn}>Done<Icon name="check" size={18} /></button></div>}
  </div>;
}
