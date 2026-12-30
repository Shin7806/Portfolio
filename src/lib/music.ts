import { useSyncExternalStore } from 'react';
import { get, set } from '../state/store';

/**
 * The site's own music: four short pieces played live by this file, so there is nothing to stream or license.
 * A visitor can also play a file of theirs; it stays on their device.
 */
type Track = { name: string; mood: string; bpm: number; swing: number; root: number; chords: number[][]; keys: number[][]; bass: number[]; kick: number[]; snare: number[]; hat: number[]; tone: 'soft' | 'glass' | 'pluck'; pad: number };
const every = (n: number, from = 0) => Array.from({ length: 16 }, (_, i) => i).filter(i => i % n === from);
export const tracks: Track[] = [
  { name: 'Site Visit', mood: 'Slow and warm', bpm: 78, swing: 0.2, root: 50, chords: [[0, 7, 10, 14, 15], [-5, 2, 5, 9, 12], [-7, 3, 5, 8, 12], [-2, 5, 8, 12, 14]], keys: [[0, 6, 10], [0, 3, 8, 14], [2, 6, 11], [0, 7, 10, 13]], bass: [0, 7, 10], kick: [0, 7, 10], snare: [4, 12], hat: every(2), tone: 'soft', pad: 0.5 },
  { name: 'Grid Paper', mood: 'Light and even', bpm: 104, swing: 0, root: 57, chords: [[0, 4, 7, 11], [-3, 4, 7, 9], [-7, 0, 5, 9], [-5, 2, 7, 11]], keys: [[0, 3, 6, 8, 11, 14], [0, 2, 6, 8, 12], [0, 3, 6, 10, 12, 14], [2, 4, 8, 11, 14]], bass: [0, 8, 14], kick: [0, 8], snare: [12], hat: every(4, 2), tone: 'pluck', pad: 0.35 },
  { name: 'After Hours', mood: 'Open and quiet', bpm: 62, swing: 0, root: 53, chords: [[0, 7, 11, 16, 19], [-3, 4, 12, 16, 19], [-7, 5, 9, 12, 16], [-5, 2, 7, 14, 19]], keys: [[0, 9], [4, 12], [2, 10], [6, 13]], bass: [0], kick: [], snare: [], hat: [], tone: 'glass', pad: 1 },
  { name: 'Offcut', mood: 'Steady, for making things', bpm: 116, swing: 0.08, root: 48, chords: [[0, 3, 7, 10, 14], [0, 3, 7, 10, 14], [-4, 3, 8, 12, 15], [-2, 5, 8, 10, 14]], keys: [[3, 6, 11, 14], [0, 3, 6, 11], [3, 6, 10, 14], [0, 6, 9, 14]], bass: [0, 3, 6, 10, 14], kick: every(4), snare: [4, 12], hat: every(4, 2), tone: 'soft', pad: 0.4 },
];
const BARS = 48;

export type Playing = { on: boolean; track: number; own?: string; at: number };
let state: Playing = { on: false, track: 0, at: 0 };
const listeners = new Set<() => void>(), quiet: Playing = { on: false, track: 0, at: 0 };
const tell = (patch: Partial<Playing>) => { state = { ...state, ...patch }; listeners.forEach(listener => listener()); };
export const useMusic = () => useSyncExternalStore(listener => { listeners.add(listener); if (!state.on && !state.own && !step && state.track !== get().track % tracks.length) state = { ...state, track: get().track % tracks.length }; return () => { listeners.delete(listener); }; }, () => state, () => quiet);

let ctx: AudioContext | null = null, master: GainNode, dry: GainNode, wet: GainNode, analyser: AnalyserNode, hiss: AudioBuffer, file: HTMLAudioElement | null = null, url = '';
let timer = 0, step = 0, when = 0;
const levels = new Uint8Array(1024);

function build() {
  if (ctx) return ctx;
  ctx = new AudioContext(); const rate = ctx.sampleRate;
  master = ctx.createGain(); dry = ctx.createGain(); wet = ctx.createGain(); analyser = ctx.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0.78; analyser.minDecibels = -84; analyser.maxDecibels = -20;
  const squeeze = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), space = ctx.createBuffer(2, rate * 2.6, rate); squeeze.threshold.value = -16;
  for (let c = 0; c < 2; c++) { const data = space.getChannelData(c); let low = 0; for (let i = 0; i < data.length; i++) { low += ((Math.random() * 2 - 1) - low) * 0.35; data[i] = low * (1 - i / data.length) ** 2.6; } }
  room.buffer = space; wet.gain.value = 0.5; wet.connect(room).connect(squeeze); dry.connect(squeeze); squeeze.connect(master); master.connect(analyser).connect(ctx.destination); master.gain.value = 0;
  hiss = ctx.createBuffer(1, rate, rate); const data = hiss.getChannelData(0); for (let i = 0; i < rate; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
function out(node: AudioNode, room: number) { node.connect(dry); if (room) { const send = ctx!.createGain(); send.gain.value = room; node.connect(send).connect(wet); } }
function shape(at: number, peak: number, attack: number, hold: number, release: number) { const g = ctx!.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + attack); g.gain.setValueAtTime(peak, at + attack + hold); g.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release); return g; }

function pad(notes: number[], at: number, length: number, level: number) {
  const tone = ctx!.createBiquadFilter(), env = shape(at, 0.05 * level, length * 0.35, length * 0.45, length * 0.6); tone.type = 'lowpass'; tone.frequency.setValueAtTime(420, at); tone.frequency.linearRampToValueAtTime(1100, at + length * 0.6); tone.frequency.linearRampToValueAtTime(480, at + length * 1.4);
  for (const note of notes) for (const bend of [-6, 5]) { const osc = ctx!.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = hz(note + 12); osc.detune.value = bend; osc.connect(tone); osc.start(at); osc.stop(at + length * 1.5); }
  tone.connect(env); out(env, 0.8);
}
function key(note: number, at: number, level: number, tone: Track['tone']) {
  const long = tone === 'glass' ? 3.4 : tone === 'soft' ? 1.5 : 0.7, carrier = ctx!.createOscillator(), mod = ctx!.createOscillator(), depth = ctx!.createGain(), env = shape(at, 0.12 * level, 0.006, 0.01, long), f = hz(note + 12);
  carrier.frequency.value = f; mod.frequency.value = f * (tone === 'glass' ? 3.01 : tone === 'soft' ? 1 : 2); depth.gain.setValueAtTime(f * (tone === 'pluck' ? 2.2 : 1.1) * level, at); depth.gain.exponentialRampToValueAtTime(0.01, at + long * 0.45);
  mod.connect(depth).connect(carrier.frequency); const place = ctx!.createStereoPanner(); place.pan.value = ((note * 7) % 11 - 5) / 9; carrier.connect(env).connect(place); out(place, tone === 'glass' ? 0.9 : 0.4); for (const osc of [carrier, mod]) { osc.start(at); osc.stop(at + long + 0.1); }
}
function low(note: number, at: number, length: number) { const osc = ctx!.createOscillator(), env = shape(at, 0.26, 0.012, length * 0.5, length * 0.6), cut = ctx!.createBiquadFilter(); osc.type = 'triangle'; osc.frequency.value = hz(note - 12); cut.type = 'lowpass'; cut.frequency.value = 340; osc.connect(cut).connect(env); out(env, 0); osc.start(at); osc.stop(at + length * 1.2 + 0.1); }
function kick(at: number) { const osc = ctx!.createOscillator(), env = shape(at, 0.5, 0.002, 0.02, 0.26); osc.frequency.setValueAtTime(130, at); osc.frequency.exponentialRampToValueAtTime(44, at + 0.13); osc.connect(env); out(env, 0); osc.start(at); osc.stop(at + 0.35); }
function brush(at: number, level: number, length: number, type: BiquadFilterType, f: number) { const src = ctx!.createBufferSource(), cut = ctx!.createBiquadFilter(), env = shape(at, level, 0.002, 0.005, length); src.buffer = hiss; cut.type = type; cut.frequency.value = f; src.connect(cut).connect(env); out(env, 0.15); src.start(at, Math.random() * 0.5); src.stop(at + length + 0.05); }

function schedule() {
  const song = tracks[state.track], beat = 60 / song.bpm / 4;
  while (when < ctx!.currentTime + 0.18) {
    const bar = Math.floor(step / 16), i = step % 16, at = when + (i % 2 ? beat * song.swing : 0), chord = song.chords[bar % song.chords.length], full = bar >= 4, part = Math.floor(bar / 8) % 3;
    // The same phrases come round with small changes: which notes, how loud, and when the drums rest.
    const vary = (n: number) => (Math.sin((step + 1) * 12.9898 + n * 78.233) * 43758.5453 % 1 + 1) % 1;
    if (i === 0) { pad(chord.map(n => song.root + n), at, beat * 16, song.pad); }
    if (song.keys[(bar + (part === 1 ? 1 : 0)) % 4].includes(i) && vary(1) > 0.08) { const n = chord[Math.floor(vary(2) * chord.length)]; key(song.root + n + (vary(3) > 0.78 ? 12 : 0), at, 0.55 + vary(4) * 0.45, song.tone); if (vary(5) > 0.72) key(song.root + chord[Math.floor(vary(6) * chord.length)], at + 0.015, 0.4, song.tone); }
    if (song.bass.includes(i) && bar >= 2) low(song.root + chord[0] + (i && vary(7) > 0.8 ? 12 : 0), at, beat * (song.bass.length > 1 ? 2.2 : 12));
    if (full && part !== 2) { if (song.kick.includes(i)) kick(at); if (song.snare.includes(i)) brush(at, 0.13, 0.16, 'bandpass', 1900); }
    if (full && song.hat.includes(i)) brush(at, 0.028 + vary(8) * 0.03, 0.045, 'highpass', 7800);
    step++; when += beat;
    if (i === 0) tell({ at: bar / BARS });
    if (step >= BARS * 16) { step = 0; tell({ track: (state.track + 1) % tracks.length, at: 0 }); set({ track: state.track }); }
  }
}
const fade = (to: number, over = 0.25) => { master.gain.cancelScheduledValues(ctx!.currentTime); master.gain.setTargetAtTime(to, ctx!.currentTime, over / 3); };

export const music = {
  async play() {
    build(); await ctx!.resume(); clearInterval(timer);
    if (state.own && file) { await file.play().catch(() => {}); }
    else { if (!state.on && !step) tell({ track: get().track % tracks.length }); when = ctx!.currentTime + 0.06; schedule(); timer = window.setInterval(schedule, 40); }
    fade(get().volume ** 1.6, 0.5); tell({ on: true });
  },
  pause() { clearInterval(timer); if (ctx) fade(0); file?.pause(); tell({ on: false }); },
  toggle() { if (state.on) music.pause(); else void music.play(); },
  /** Plays one of the four pieces, from its start. */
  pick(track: number) { const to = (track + tracks.length) % tracks.length; file?.pause(); step = 0; set({ track: to }); tell({ track: to, own: undefined, at: 0 }); if (state.on) void music.play(); },
  skip(by: number) { music.pick((state.own ? 0 : state.track) + (state.own ? 0 : by)); },
  volume(value: number) { set({ volume: value }); if (ctx && state.on) fade(value ** 1.6, 0.08); },
  async open(chosen: File) {
    build(); if (!file) { file = new Audio(); file.loop = true; ctx!.createMediaElementSource(file).connect(dry); file.addEventListener('timeupdate', () => { if (state.own && file!.duration) tell({ at: file!.currentTime / file!.duration }); }); }
    clearInterval(timer); URL.revokeObjectURL(url); url = URL.createObjectURL(chosen); file.src = url;
    try { await ctx!.resume(); await file.play(); tell({ own: chosen.name.replace(/\.[^.]+$/, ''), on: true, at: 0 }); fade(get().volume ** 1.6); return true; }
    catch { tell({ own: undefined, on: false }); return false; }
  },
  /** Loudness of 1024 bands of about 23 Hz each, low to high, 0 to 255. */
  levels() { if (analyser && state.on) analyser.getByteFrequencyData(levels); else levels.fill(0); return levels; },
};
