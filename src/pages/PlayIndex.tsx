import { useState } from 'react';
import { Page, useMeta, useTheme } from '../ui/Chrome';
import { Cover, GameList } from '../games/GameList';
import { toys } from '../games/list';
import { InkPicker } from '../widgets/parts';
import { Flow } from '../ui/Flow';
import { Key } from '../ui/Key';
import { Preview } from '../ui/Preview';
import { Settle } from '../ui/Settle';
import { seo } from '../data/seo';
import { targets, useSaved, type GameId } from '../state/store';
import { useHydrated } from '../hydrated';
import { sfx } from '../lib/sound';
import '../styles/games.css';
import '../styles/board.css';
import '../styles/stage.css';

/** The title, and beside it one game to try. The button swaps in another. */
function Opening() {
  const saved = useSaved(), hydrated = useHydrated(), [at, setAt] = useState(2), toy = toys[at], best = hydrated && toy.scored ? saved.best[toy.id as GameId] : undefined;
  const other = () => { sfx.slot(); setAt((at + 1 + Math.floor(Math.random() * (toys.length - 1))) % toys.length); };
  return <section className="panel stage stage-play" data-mark="Top" aria-labelledby="play-name"><Flow />
    <div className="stage-text"><h1 id="play-name"><Settle>Playground</Settle></h1><p className="lead">Five short games and two tools. Scores stay in this browser.</p><div className="row"><Key icon="shuffle" onClick={other}>Pick one for me</Key></div></div>
    <Preview to={`/play/${toy.id}`} label={toy.scored ? best ? `Your best is ${best}` : `Target to beat: ${targets[toy.id as GameId]}` : 'A tool, not a game'} name={toy.name} note={toy.line} cursor="Play"><Cover id={toy.id} live /></Preview>
  </section>;
}

export default function PlayIndex() {
  useMeta(seo.play); useTheme();
  return <Page className="is-stage"><Opening />
    <div className="wrap play-index">
    <section data-mark="Games" aria-labelledby="games-title"><h2 id="games-title" className="big">Pick a game</h2><GameList /></section>
    <section className="colours" data-mark="Colours" aria-labelledby="colours-title"><h2 id="colours-title" className="big">Colour the site</h2><p className="lead">Pick one, or mix your own. Every page follows, and it stays that way when you come back.</p><InkPicker named /></section>
  </div></Page>;
}
