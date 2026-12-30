import type { GameId } from '../state/store';
export type Toy = { id: GameId | 'sand' | 'booth'; name: string; line: string; how: string; keys?: string; touch?: string; unit?: string; scored: boolean };

/** The playground, in shelf order. `how` is the one instruction shown before a round; `keys` is shown with a mouse, `touch` on a phone. */
export const toys: Toy[] = [
  { id: 'run', name: 'Pointer Run', line: 'A cursor, a ruler, and a lot of pop-ups.', how: 'Jump the windows. Stay down for the cookie banners. Hold for a higher jump.', keys: 'Space, Up or tap', touch: 'Tap, hold to jump higher', unit: 'm', scored: true },
  { id: 'breaker', name: 'Poster Breaker', line: 'Bricks in front. One of my posters behind.', how: 'Clear the wall to reveal the poster. Later posters are faster.', keys: 'Mouse, arrows or drag', touch: 'Drag anywhere', unit: 'bricks', scored: true },
  { id: 'stack', name: 'Sheet Stack', line: 'Laminate sheets. My day job, but with gravity.', how: 'Drop each sheet on the last one. Overhang gets cut off. Line it up exactly and it grows back.', keys: 'Space or tap', touch: 'Tap to drop', unit: 'sheets', scored: true },
  { id: 'popups', name: 'Pop-up Panic', line: 'Close windows faster than they open.', how: 'Hit the real close button. Some of them lie. Ten open windows and it crashes.', keys: 'Mouse or touch', touch: 'Tap the close buttons', unit: 'closed', scored: true },
  { id: 'match', name: 'Eyedropper', line: 'See a colour. Lose it. Mix it again.', how: 'You get three seconds with each colour, then match it from memory. Five colours, ten points each.', keys: 'Sliders', touch: 'Sliders', unit: 'of 50', scored: true },
  { id: 'sand', name: 'Sandbox', line: 'Pour sand. Add lava. Get glass.', how: 'Pick a material and draw.', scored: false },
  { id: 'booth', name: 'Duotone Studio', line: 'Your photo, regraded in two or three inks.', how: 'Drop in a picture. It never leaves your browser.', scored: false },
];
