import type { record, GameId } from '../state/store';
import { targets } from '../state/store';
import { say } from '../ui/say';
import { sfx } from '../lib/sound';

/** Says it once when a score passes the game's target. */
export function announce(game: GameId, result: ReturnType<typeof record>) { if (result.beat) { sfx.win(); say(`Target of ${targets[game]} beaten`, { icon: 'trophy', long: true }); } }
