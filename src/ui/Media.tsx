import { useEffect, useRef, useState } from 'react';
import type { Shot } from '../data/work';
import { useHydrated } from '../hydrated';
import { reducedMotion } from '../state/store';
import { Icon } from './Icon';

export function Picture({ shot, sizes, priority = false }: { shot: Shot; sizes: string; priority?: boolean }) {
  const [small, large] = shot.widths;
  return <picture>
    <source type="image/avif" srcSet={`${shot.base}-${small}.avif ${small}w, ${shot.base}-${large}.avif ${large}w`} sizes={sizes} />
    <img src={`${shot.base}-${large}.webp`} srcSet={`${shot.base}-${small}.webp ${small}w, ${shot.base}-${large}.webp ${large}w`} sizes={sizes} width={shot.width} height={shot.height} alt={shot.alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />
  </picture>;
}

/** A muted clip that plays only while it is on screen, with a pause button. */
export function Clip({ base, caption, ratio = 1.6, corner = 'bottom', play = true }: { base: string; caption: string; ratio?: number; corner?: 'top' | 'bottom'; play?: boolean }) {
  const video = useRef<HTMLVideoElement>(null), hydrated = useHydrated(), [paused, setPaused] = useState(false), still = hydrated && reducedMotion();
  useEffect(() => {
    const node = video.current!; if (still) return;
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !paused && play) node.play().catch(() => {}); else node.pause(); }, { threshold: 0.35 });
    watch.observe(node); return () => watch.disconnect();
  }, [paused, still, play]);
  return <div className="clip" style={{ aspectRatio: String(ratio) }}>
    <video ref={video} muted loop playsInline preload="metadata" poster={`${base}-poster.webp`} width={1280} height={Math.round(1280 / ratio)} aria-label={caption}><source src={`${base}.webm`} type="video/webm" /><source src={`${base}.mp4`} type="video/mp4" /></video>
    {!still && <button type="button" className="clip-key" data-corner={corner} aria-label={paused ? 'Play clip' : 'Pause clip'} onClick={() => setPaused(value => !value)}><Icon name={paused ? 'play' : 'pause'} size={20} /></button>}
  </div>;
}
