/** The liquid that carries one page into the next, and light into dark. The wave is an outline drawn at a few dozen moments; the browser fills in between and clips a picture of the page with it, so nothing on the page itself has to move. Bands of colour run ahead of the new view and close behind it: two for a page, one for light and dark. */
type Point = [number, number];
const STEPS = 30, clamp = (n: number) => Math.min(1, Math.max(0, n));
const outline = (points: Point[]) => `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
/** Everything between a front and the one following it. */
const between = (front: Point[], rear: Point[]) => outline([...front, front[0], rear[0], ...rear.slice(1).reverse(), rear[0], front[0]]);

/** A wave that climbs the window: some tongues run ahead, others hang back, and they sway into each other on the way. `down` pours it from the top instead. */
function wave(down: boolean) {
  const w = innerWidth, h = innerHeight, n = Math.max(40, Math.round(w / 18)), a = Math.random() * 6.28, b = Math.random() * 6.28, tilt = Math.random() < 0.5 ? 1 : -1;
  // How long each column waits before it starts to rise, 0 to 1.
  const wait = Array.from({ length: n + 1 }, (_, i) => { const x = i / n; return clamp(0.5 + 0.27 * Math.sin(x * 5.4 + a) + 0.16 * Math.sin(x * 11.8 + b) + 0.14 * tilt * (x - 0.5)); });
  return (t: number): Point[] => {
    const points = wait.map((late, i): Point => { const x = i / n, p = clamp((t - late * 0.42) / 0.58), rise = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, sway = Math.sin(x * 9 + a + t * 5) * 0.035 * Math.sin(Math.PI * p), y = h * (1.06 - (rise + sway) * 1.16); return [x * w, down ? h - y : y]; });
    const floor = down ? -h * 0.2 : h * 1.2; return [[-2, floor], [-2, points[0][1]], ...points, [w + 2, points[n][1]], [w + 2, floor]];
  };
}
/** One soft shape that opens from the top right corner and sweeps down to the bottom left. Its edge is a few long curves that lean and settle as it goes. */
function sweep() {
  const w = innerWidth, h = innerHeight, far = Math.hypot(w, h) * 1.04, n = 90, a = Math.random() * 6.28;
  return (t: number): Point[] => {
    const run = far * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2), bend = Math.min(far * 0.09 * Math.sin(Math.PI * t), run * 0.3);
    const edge = Array.from({ length: n + 1 }, (_, i): Point => { const x = i / n, turn = -0.14 + x * (Math.PI / 2 + 0.28), r = run + bend * (Math.sin(x * 5.6 + a + t * 1.3) + 0.42 * Math.sin(x * 9.4 - a * 1.6 - t * 1.1)) - bend * 0.5; return [w - Math.cos(turn) * Math.max(0, r), Math.sin(turn) * Math.max(0, r)]; });
    return [[w + 40, -far * 0.2], ...edge, [w + 40, far * 0.2]];
  };
}

/** Runs the shape over the view change that has just begun. `lead` is how far the colours run ahead, as a share of the whole. */
export function splash(kind: 'rise' | 'fall' | 'sweep', length: number, lead: number) {
  const bands = kind === 'sweep' ? 1 : 2, front = kind === 'sweep' ? sweep() : wave(kind === 'fall'), total = 1 + lead * bands, at = (step: number, behind: number) => front(clamp(step / STEPS * total - behind * lead));
  const fronts = Array.from({ length: bands + 1 }, (_, behind) => Array.from({ length: STEPS + 1 }, (_, step) => at(step, behind))), run = (part: string, frames: string[]) => document.documentElement.animate({ clipPath: frames }, { duration: length, fill: 'both', easing: 'linear', pseudoElement: `::view-transition-${part}` });
  run('new(root)', fronts[bands].map(outline)); ['a', 'b'].slice(0, bands).forEach((band, k) => run(`group(wave-${band})`, fronts[k].map((f, i) => between(f, fronts[k + 1][i]))));
}
