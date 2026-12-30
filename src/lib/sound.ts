import { get } from '../state/store';

/** Small soft tones. Nothing plays until the visitor turns sound on. */
let context: AudioContext | null = null;
let bus: GainNode | null = null;

function ready() {
  if (!get().sound || typeof window === 'undefined') return null;
  if (!context) {
    context = new AudioContext();
    bus = context.createGain();
    bus.gain.value = 0.16;
    bus.connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

export function tone(freq: number, length = 0.08, { type = 'sine' as OscillatorType, to = freq, volume = 1, delay = 0 } = {}) {
  const ctx = ready();
  if (!ctx || !bus) return;
  const start = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(bus);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export function noise(length = 0.12, volume = 0.6) {
  const ctx = ready();
  if (!ctx || !bus) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = volume;
  source.connect(gain).connect(bus);
  source.start();
}

export const sfx = {
  tap: () => tone(520, 0.04, { volume: 0.5 }),
  jump: () => tone(300, 0.12, { to: 720 }),
  coin: () => { tone(880, 0.06); tone(1320, 0.12, { delay: 0.06 }); },
  hit: () => { tone(200, 0.25, { type: 'triangle', to: 50 }); noise(0.18); },
  brick: (n = 0) => tone(420 + n * 40, 0.05, { volume: 0.7 }),
  perfect: (n = 0) => tone(440 * 2 ** (Math.min(n, 14) / 12), 0.16, { type: 'triangle', volume: 1.4 }),
  drop: () => tone(180, 0.08, { type: 'triangle', to: 120, volume: 1.4 }),
  slot: () => { noise(0.04, 0.5); tone(140, 0.07, { delay: 0.05, type: 'triangle', to: 90, volume: 1.6 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, { delay: i * 0.09 })),
};
