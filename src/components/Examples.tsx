import { useRef, useState, type KeyboardEvent } from 'react';
import { Box, X } from 'lucide-react';
import type { Example, Shot } from '../data/work';
import { External, Arrow } from './Primitives';
import { Button } from '@/components/ui/button';

function Picture({ shot, sizes }: { shot: Shot; sizes: string }) {
  const [small, large] = shot.widths;
  return <picture>
    <source type="image/avif" srcSet={`${shot.base}-${small}.avif ${small}w, ${shot.base}-${large}.avif ${large}w`} sizes={sizes} />
    <img src={`${shot.base}-${large}.webp`} srcSet={`${shot.base}-${small}.webp ${small}w, ${shot.base}-${large}.webp ${large}w`} sizes={sizes} width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" decoding="async" className={shot.small ? 'is-small' : undefined} />
  </picture>;
}

/** One example: a stage, its pictures in a row, and the live 3D page, loaded only when asked for. */
function Panel({ example, active }: { example: Example; active: boolean }) {
  const [index, setIndex] = useState(0);
  const [live, setLive] = useState(false);
  const shot = example.shots[index];
  return <div role="tabpanel" id={`example-${example.id}`} aria-labelledby={`example-tab-${example.id}`} hidden={!active} className="example-panel">
    <div className="example-view">
      <div className={live ? 'example-stage is-live' : 'example-stage'}>
        {live && active ? <iframe src={example.live} title={`${example.name} in 3D`} allow="fullscreen" /> : <Picture shot={shot} sizes="(min-width: 1300px) 800px, 92vw" />}
      </div>
      <div className="example-thumbs" role="group" aria-label={`${example.name}: pictures`}>
        {example.shots.map((item, i) => <button key={item.base} type="button" aria-pressed={!live && i === index} onClick={() => { setIndex(i); setLive(false); }}>
          <Picture shot={item} sizes="130px" /><span aria-hidden="true">{item.caption}</span>
        </button>)}
      </div>
    </div>
    <div className="example-text">
      <h3>{example.name}</h3>
      <p>{example.body}</p>
      <dl>{example.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="example-actions">
        <Button size="sm" variant={live ? 'outline' : 'default'} onClick={() => setLive(value => !value)}>{live ? <><X />Close 3D</> : <><Box />Try it in 3D</>}</Button>
        <External href={example.live} className="underlined">Open full page<Arrow /></External>
      </div>
      {example.credit && <p className="example-credit">{example.credit.text} <External href={example.credit.href} className="underlined">{example.credit.label}</External></p>}
    </div>
  </div>;
}

/** Examples side by side behind tabs, so a story stays short and visitors open only what interests them. */
export default function Examples({ items }: { items: Example[] }) {
  const [active, setActive] = useState(items[0].id);
  const tabs = useRef<HTMLDivElement>(null);
  const onKeyDown = (event: KeyboardEvent) => {
    const at = items.findIndex(item => item.id === active);
    const to = { ArrowRight: (at + 1) % items.length, ArrowLeft: (at - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setActive(items[to].id);
    tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[to]?.focus();
  };
  return <div className="wrap examples">
    <div ref={tabs} role="tablist" aria-label="Examples" className="example-tabs">
      {items.map(item => <button key={item.id} type="button" role="tab" id={`example-tab-${item.id}`} aria-controls={`example-${item.id}`} aria-selected={item.id === active} tabIndex={item.id === active ? 0 : -1} onClick={() => setActive(item.id)} onKeyDown={onKeyDown}><strong>{item.name}</strong><span>{item.from}</span></button>)}
    </div>
    {items.map(item => <Panel key={item.id} example={item} active={item.id === active} />)}
  </div>;
}
