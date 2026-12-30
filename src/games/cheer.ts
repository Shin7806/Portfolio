import { reducedMotion } from '../state/store';

const COLOURS = ['#FF5B33', '#FFD21F', '#3FAE6A', '#4B6BFF', '#F7A6C4', '#FFFFFF'];
/** The feedback every game shares: words that pop up where something good happened, with a ring of clean shapes flying out of them, and a badge that counts the streak and shows how long it has left. */
export class Cheer {
  private box = document.createElement('div'); private badge = document.createElement('div'); private count = 0; private still = reducedMotion();
  constructor(host: HTMLElement) { this.box.className = 'cheer'; this.box.ariaHidden = 'true'; this.badge.className = 'streak'; this.badge.innerHTML = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" pathLength="1"/></svg><b></b><span></span>'; this.box.append(this.badge); host.append(this.box); }
  /** `x` and `y` are shares of the field, 0 to 1. `size` 1 is a small note, 3 is a big moment. */
  pop(text: string, x = 0.5, y = 0.3, size = 1, note = '') {
    const node = document.createElement('div'); node.className = 'cheer-pop'; node.style.cssText = `left:${(Math.min(0.88, Math.max(0.12, x)) * 100).toFixed(1)}%;top:${(Math.min(0.86, Math.max(0.14, y)) * 100).toFixed(1)}%;--s:${size}`; const word = document.createElement('b'); word.textContent = text; node.append(word); if (note) { const small = document.createElement('span'); small.textContent = note; node.append(small); }
    if (!this.still) { const n = 3 + size * 4, turn = Math.random() * 6.28; for (let i = 0; i < n; i++) { const bit = document.createElement('i'), a = turn + i / n * 6.28 + Math.random() * 0.3, far = (52 + Math.random() * 38) * (0.7 + size * 0.42); bit.dataset.shape = String(i % 5); bit.style.cssText = `--x:${(Math.cos(a) * far * 1.35).toFixed(0)}px;--y:${(Math.sin(a) * far).toFixed(0)}px;--r:${(Math.random() * 540 - 270).toFixed(0)}deg;--c:${COLOURS[(i + Math.floor(turn)) % COLOURS.length]};--d:${(Math.random() * 70).toFixed(0)}ms`; node.append(bit); } }
    this.box.append(node); window.setTimeout(() => node.remove(), 700 + size * 260);
    while (this.box.children.length > 9) this.box.children[1].remove();
  }
  /** The badge: `count` in a row, `left` of its time (0 to 1), and a word for what it gives. It hides below `from`. */
  streak(count: number, left = 1, word = 'in a row', from = 3) {
    const on = count >= from; this.badge.dataset.on = String(on); this.badge.style.setProperty('--left', left.toFixed(3)); if (!on) { this.count = 0; return; }
    if (count !== this.count) { this.badge.querySelector('b')!.textContent = `×${count}`; this.badge.querySelector('span')!.textContent = word; if (count > this.count && !this.still) this.badge.animate([{ scale: 1.32 }, { scale: 1 }], { duration: 320, easing: 'cubic-bezier(.2, 1.4, .4, 1)' }); this.count = count; }
  }
  /** One line of help near the bottom, or none. */
  hint(text: string) { let node = this.box.querySelector<HTMLElement>('.cheer-hint'); if (!text) { node?.remove(); return; } if (!node) { node = document.createElement('p'); node.className = 'cheer-hint'; this.box.prepend(node); this.box.prepend(this.badge); } if (node.textContent !== text) node.textContent = text; }
  dispose() { this.box.remove(); }
}
