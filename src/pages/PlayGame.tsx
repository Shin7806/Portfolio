import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react';
import { Link, useParams } from 'react-router';
import { Page, useMeta, useTheme } from '../ui/Chrome';
import { Back } from '../ui/Back';
import { Key, KeyLink } from '../ui/Key';
import { Icon } from '../ui/Icon';
import { toys } from '../games/list';
import { Cover } from '../games/GameList';
import { record, reducedMotion, targets, useSaved, type GameId } from '../state/store';
import { useHydrated } from '../hydrated';
import { announce } from '../games/announce';
import { playMeta, seo } from '../data/seo';
import type { GameProps } from '../games/types';
import '../styles/games.css';

const games: Record<GameId, ComponentType<GameProps>> = { run: lazy(() => import('../games/RunGame')), breaker: lazy(() => import('../games/Breaker')), stack: lazy(() => import('../games/Stack')), popups: lazy(() => import('../games/Popups')), match: lazy(() => import('../games/Match')) };
const play: Record<'sand' | 'booth', ComponentType> = { sand: lazy(() => import('../games/Sand')), booth: lazy(() => import('../games/Booth')) };
const cap = (id: GameId, score: number) => id === 'match' ? `${score} of 50` : id === 'run' ? `${score} m` : String(score);

const nothing = () => {};
/** The game playing itself behind the start card, or a picture of it when the visitor asked for less motion. */
function Attract({ id }: { id: GameId }) { const Game = games[id], [round, setRound] = useState(0), again = () => { window.setTimeout(() => setRound(n => n + 1), 1600); }; if (reducedMotion()) return <div className="cabinet-attract" aria-hidden="true"><Cover id={id} live={false} /></div>; return <div className="cabinet-attract" aria-hidden="true" inert><Suspense fallback={null}><Game key={round} demo over={false} onScore={nothing} onOver={again} /></Suspense></div>; }

function Round({ id }: { id: GameId }) {
  const saved = useSaved(), hydrated = useHydrated(), toy = toys.find(item => item.id === id)!, Game = games[id];
  const [state, setState] = useState<'ready' | 'play' | 'over'>('ready'), [round, setRound] = useState(0), [score, setScore] = useState(0), [note, setNote] = useState<string>(), [result, setResult] = useState<ReturnType<typeof record> | null>(null), [armed, setArmed] = useState(false);
  const best = hydrated ? saved.best[id] ?? 0 : 0, goal = targets[id];
  const start = useCallback(() => { setScore(0); setResult(null); setNote(undefined); setArmed(false); setRound(n => n + 1); setState('play'); }, []);
  const over = useCallback((final: number, text?: string) => { setScore(final); setNote(text); const kept = record(id, final); setResult(kept); announce(id, kept); setState('over'); }, [id]);
  // A short pause before restart keys work, so the last panicked press does not skip the result.
  useEffect(() => { if (state !== 'over') return; const timer = window.setTimeout(() => setArmed(true), 420); return () => clearTimeout(timer); }, [state]);
  useEffect(() => {
    if (state === 'play') return;
    const key = (event: KeyboardEvent) => { if (!['Space', 'Enter'].includes(event.code) || (event.target as HTMLElement).closest('a, button, input') || (state === 'over' && !armed)) return; event.preventDefault(); start(); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [state, armed, start]);
  // Space and the arrows belong to the game here, so they never scroll the page.
  useEffect(() => { const hold = (event: KeyboardEvent) => { if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code) && !(event.target as HTMLElement).closest('a, button, input, dialog')) event.preventDefault(); }; addEventListener('keydown', hold); return () => removeEventListener('keydown', hold); }, []);
  useEffect(() => { document.documentElement.dataset.playing = String(state === 'play'); return () => { delete document.documentElement.dataset.playing; }; }, [state]);

  return <div className="cabinet" data-state={state} data-game={id}>
    <div className="cabinet-score" aria-live={state === 'over' ? 'polite' : 'off'}><p><span>Score</span><strong>{score}</strong></p><p><span>Best</span><strong>{best}</strong></p></div>
    <div className="cabinet-field">
      {state !== 'ready' && <Suspense fallback={null}><Game key={round} onScore={setScore} onOver={over} over={state === 'over'} /></Suspense>}
      {state === 'ready' && <>{hydrated && <Attract id={id} />}<div className="cabinet-card glass"><p>{toy.how} {`Target: ${cap(id, goal)}.`}</p><p className="cabinet-keys"><Icon name="input" /><span className="fine">{toy.keys}</span><span className="coarse">{toy.touch}</span></p><Key tone="pop" size="lg" onClick={start}>Start</Key></div></>}
      {state === 'over' && <div className="cabinet-card glass is-over">
        <p className="cabinet-head">{score === 0 ? 'That was quick' : result?.isBest ? 'New best' : 'Round over'}</p>
        <p className="cabinet-final">{note ?? cap(id, score)}</p>
        <p>{result?.beat ? `You beat the target of ${cap(id, goal)}.` : best >= goal ? `Best so far: ${cap(id, best)}` : `Target: ${cap(id, goal)}`}</p>
        <Key tone="pop" size="lg" icon="reload" onClick={start} disabled={!armed}>Again</Key>
      </div>}
    </div>
  </div>;
}

export default function PlayGame() {
  const { id } = useParams(), toy = toys.find(item => item.id === id);
  useMeta(toy ? playMeta(toy) : seo.missing); useTheme();
  useEffect(() => { const key = (event: KeyboardEvent) => { if (event.key === 'Escape' && !document.querySelector('dialog[open]')) document.querySelector<HTMLElement>('[data-back]')?.click(); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, []);
  if (!toy) return <Page><section className="message"><h1 className="big">No such game</h1><KeyLink to="/play" icon="left">All games</KeyLink></section></Page>;
  const next = toys[(toys.indexOf(toy) + 1) % toys.length], Toy = toy.id === 'sand' || toy.id === 'booth' ? play[toy.id] : null;
  return <Page><section className="wrap game" data-toy={toy.id}>
    <header className="game-head"><Back to="/play" /><div><h1 className="mid">{toy.name}</h1><p>{toy.scored ? toy.line : toy.how}</p></div><Link to={`/play/${next.id}`} className="text-link game-next">Next: {next.name}</Link></header>
    {Toy ? <Suspense fallback={null}><Toy key={toy.id} /></Suspense> : <Round key={toy.id} id={toy.id as GameId} />}
  </section></Page>;
}
