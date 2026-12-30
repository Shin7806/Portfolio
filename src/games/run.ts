import { sfx } from '../lib/sound';

/* The rules of Pointer Run, on a flat field 160 wide with the ground at 88. RunGame.tsx draws them. */
export const RUN_W = 160, GROUND = 88, HERO_X = 34;
export type Thing = { id: number; kind: 'window' | 'tall' | 'twin' | 'banner' | 'node'; x: number; y: number; w: number; h: number; look: number; got?: boolean; passed?: boolean };
export type News = { kind: 'node' | 'clear' | 'close' | 'jump' | 'land' | 'end'; x: number; y: number; combo: number; worth: number };
/** How long a combo waits for the next good thing, in seconds. */
export const HOLD = 3.2;

/** One button: jump, and hold for a higher jump. Pop-ups are in the way, cookie banners hang overhead. Clearing things and collecting points builds a combo, and every five in a row makes the points worth more. */
export class PointerRun {
  score = 0; over = false; things: Thing[] = []; y = 0; vy = 0; air = false; far = 0; speed = 74; combo = 0; left = 0; private held = false; private coyote = 0; private buffer = 0; private gap = 90; private bonus = 0; private count = 0;
  constructor(private tell: (news: News) => void, private demo = false) {}
  press() { this.held = true; this.buffer = 0.11; }
  release() { this.held = false; }
  /** What the next point is worth: 10, then 20, then 30… */
  get worth() { return 10 * (1 + Math.min(4, Math.floor(this.combo / 5))); }
  private good(kind: News['kind'], x: number, y: number, worth: number) { this.combo++; this.left = HOLD; this.bonus += worth; this.tell({ kind, x, y, combo: this.combo, worth }); }
  private jump() { this.vy = -196; this.air = true; this.coyote = 0; this.buffer = 0; if (!this.demo) sfx.jump(); this.tell({ kind: 'jump', x: HERO_X, y: GROUND, combo: this.combo, worth: 0 }); }
  private spawn() {
    const level = Math.min(1, this.far / 3200), roll = Math.random(), x = RUN_W + 46, add = (kind: Thing['kind'], dx: number, y: number, w: number, h: number) => this.things.push({ id: ++this.count, kind, x: x + dx, y, w, h, look: Math.floor(Math.random() * 5) });
    let high = true; if (roll < 0.34) add('window', 0, GROUND - 15, 17, 15); else if (roll < 0.52) add('tall', 0, GROUND - 24, 14, 24); else if (roll < 0.62 + level * 0.12) add('twin', 0, GROUND - 14, 27, 14); else if (roll < 0.8 && this.far > 500) { add('banner', 0, GROUND - 47, 34, 20); high = false; } else add('window', 0, GROUND - 15, 17, 15);
    if (Math.random() < 0.66) for (let i = 0; i < 3; i++) add('node', (high ? 2 : 6) + i * 10 - (high ? 6 : 0), high ? GROUND - 42 - (i === 1 ? 5 : 0) : GROUND - 12, 5, 5);
    this.gap = 62 + Math.random() * 70 + this.speed * 0.34;
  }
  tick(dt: number) {
    if (this.over) return; this.speed = Math.min(168, 74 + this.far / 42); const step = this.speed * dt; this.far += step; this.gap -= step; if (this.gap <= 0) this.spawn(); for (const thing of this.things) thing.x -= step; this.things = this.things.filter(thing => thing.x > -70 && !thing.got);
    if (this.demo) { const next = this.things.find(thing => thing.kind !== 'node' && thing.kind !== 'banner' && thing.x + thing.w > HERO_X); this.held = this.vy < 0; if (next && !this.air && next.x - HERO_X - 10 < this.speed * 0.17) this.jump(); }
    this.buffer -= dt; this.coyote -= dt; if (this.buffer > 0 && (!this.air || this.coyote > 0)) this.jump(); this.vy += (this.held && this.vy < 0 ? 430 : 860) * dt; this.y += this.vy * dt; if (this.y >= 0) { if (this.air) this.tell({ kind: 'land', x: HERO_X, y: GROUND, combo: this.combo, worth: 0 }); this.y = 0; this.vy = 0; this.air = false; this.coyote = 0.06; }
    this.left -= dt; if (this.left <= 0) this.combo = 0;
    const hx = HERO_X + 2, hy = GROUND - 11 + this.y, hw = 5, hh = 10;
    for (const thing of this.things) {
      if (thing.kind !== 'node' && !thing.passed && thing.x + thing.w < hx) { thing.passed = true; const room = thing.kind === 'banner' ? 99 : thing.y - (hy + hh); if (room < 3.6 && this.air) { this.good('close', thing.x + thing.w / 2, thing.y, 5); if (!this.demo) sfx.coin(); } else this.good('clear', thing.x + thing.w / 2, thing.y, 0); }
      if (!(hx < thing.x + thing.w - 1 && hx + hw > thing.x + 1 && hy < thing.y + thing.h - 1 && hy + hh > thing.y + 1)) continue;
      if (thing.kind === 'node') { thing.got = true; this.good('node', thing.x + 2, thing.y + 2, this.worth); if (!this.demo) sfx.coin(); } else if (!this.demo) { this.over = true; this.held = false; sfx.hit(); this.tell({ kind: 'end', x: HERO_X, y: GROUND - 6 + this.y, combo: this.combo, worth: 0 }); break; }
    }
    this.score = Math.floor(this.far / 10) + this.bonus;
  }
}
