/** A game is mounted when a round starts. It reports its score as it changes and calls `over` once. With `demo` it plays itself, which is how its preview is filmed (scripts/film-games.mjs). */
export type GameProps = { onScore: (score: number) => void; onOver: (score: number, note?: string) => void; over: boolean; demo?: boolean };
