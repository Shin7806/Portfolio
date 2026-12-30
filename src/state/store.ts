import { useSyncExternalStore } from 'react';
import { makeInk, type Ink } from '../lib/colour';

export type GameId = 'run' | 'breaker' | 'stack' | 'popups' | 'match';
export type InkId = 'signal' | 'cobalt' | 'pine' | 'plain' | 'coral' | 'lilac' | 'sky' | 'lime' | 'blush' | 'own';
export type Theme = 'light' | 'dark';
export type WidgetKind = 'music' | 'clock' | 'calendar' | 'focus' | 'ink' | 'light' | 'note' | 'poster' | 'hello' | 'scores';
export type Size = 's' | 'm' | 'l';
export type Tone = 'plain' | 'ink' | 'black' | 'own';
export type Placed = { id: string; kind: WidgetKind; size: Size; tone: Tone; opt: Record<string, string> };
export type Saved = { best: Partial<Record<GameId, number>>; plays: Partial<Record<GameId, number>>; ink: InkId; own: Ink; theme: Theme | 'auto'; sound: boolean; board: Placed[]; note: string; track: number; volume: number; posters: number[] };

const KEY = 'portfolio.v2';
/** What a new visitor sees: one full row. Everything else is a click away under Customise. */
export const firstBoard: Placed[] = [
  { id: 'clock', kind: 'clock', size: 's', tone: 'black', opt: { face: 'analogue', city: 'bengaluru' } },
  { id: 'calendar', kind: 'calendar', size: 'm', tone: 'plain', opt: {} },
  { id: 'ink', kind: 'ink', size: 's', tone: 'plain', opt: {} },
];
/** Boards the site used to start with. A saved board that still matches one was never customised, so it gets the new start. */
const oldBoards = ['music:l:black clock:s:plain ink:s:plain calendar:m:plain poster:s:plain light:m:ink focus:s:plain', 'clock:s:black calendar:m:plain focus:s:ink'];
const defaults: Saved = { best: {}, plays: {}, ink: 'signal', own: makeInk('#0FA3B1'), theme: 'auto', sound: false, board: firstBoard, note: '', track: 0, volume: 0.7, posters: [] };

/** The ready-made colours for the site. `up` is a lighter version for inks that would vanish on black. The full set of shades for each is in base.css. A visitor's own colour is saved in `own`. */
export const inks: { id: Exclude<InkId, 'own'>; name: string; swatch: string; up?: string }[] = [
  { id: 'signal', name: 'Signal', swatch: '#FFD21F' },
  { id: 'cobalt', name: 'Cobalt', swatch: '#1D49E8', up: '#7C98FF' },
  { id: 'pine', name: 'Pine', swatch: '#0E4B3A', up: '#62C9A6' },
  { id: 'plain', name: 'Plain', swatch: '#E4E6E9' },
  { id: 'coral', name: 'Coral', swatch: '#FF6348' },
  { id: 'lilac', name: 'Lilac', swatch: '#C3AEF2' },
  { id: 'sky', name: 'Sky', swatch: '#9CCBF5' },
  { id: 'lime', name: 'Lime', swatch: '#C6EB4F' },
  { id: 'blush', name: 'Blush', swatch: '#F6B9C4' },
];
/** The colour in use, whichever kind it is. */
export function inkOf(saved: Pick<Saved, 'ink' | 'own'>) { const ink = inks.find(item => item.id === saved.ink); return ink ? { name: ink.name, swatch: ink.swatch, up: ink.up ?? ink.swatch } : { name: 'Your colour', swatch: saved.own.ink, up: saved.own.up }; }

/** A score worth chasing in each game. */
export const targets: Record<GameId, number> = { run: 300, breaker: 60, stack: 15, popups: 35, match: 40 };

const listeners = new Set<() => void>();
let state: Saved = defaults;
let loaded = false;

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
    state = { ...defaults, ...raw, best: { ...raw.best }, plays: { ...raw.plays }, board: Array.isArray(raw.board) && !oldBoards.includes(raw.board.map(item => `${item.kind}:${item.size}:${item.tone}`).join(' ')) ? raw.board.filter((item, i, all) => all.findIndex(other => other.kind === item.kind) === i) : firstBoard };
    if (state.ink !== 'own' && !inks.some(ink => ink.id === state.ink)) state.ink = 'signal';
  } catch { /* Private windows and blocked storage: carry on without saving. */ }
}

export function set(patch: Partial<Saved>) {
  load();
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Not saved, still usable. */ }
  listeners.forEach(listener => listener());
}
export function get() { load(); return state; }

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const useSaved = () => useSyncExternalStore(subscribe, get, () => defaults);

/** Saves a finished round. Says whether it was a best score, and whether it passed the target for the first time. */
export function record(game: GameId, score: number) {
  const before = get(), last = before.best[game] ?? 0, isBest = score > last;
  set({ best: isBest ? { ...before.best, [game]: score } : before.best, plays: { ...before.plays, [game]: (before.plays[game] ?? 0) + 1 } });
  return { isBest: isBest && score > 0, best: Math.max(last, score), beat: last < targets[game] && score >= targets[game] };
}

/** The hour in Bengaluru, as a decimal. India has one time zone and no summer time. */
export const bengaluruHour = () => (Date.now() / 36e5 + 5.5) % 24;
/** On auto the site is light while it is day in Bengaluru and dark at night. */
export const resolveTheme = (pick: Saved['theme']): Theme => { if (pick !== 'auto') return pick; const h = bengaluruHour(); return h >= 6 && h < 18.75 ? 'light' : 'dark'; };
export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
