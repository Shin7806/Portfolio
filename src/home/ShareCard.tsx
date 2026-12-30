import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CARD_H, CARD_W, SITE, SITE_NAME, drawCard, paintCard } from '../lib/card';
import { profile } from '../data/profile';
import { Icon } from '../ui/Icon';
import { Key } from '../ui/Key';
import { say } from '../ui/say';
import { sfx } from '../lib/sound';
import { logoPaths } from '../resume/data';
import { Sigil } from '../ui/Sigil';
import { useTilt } from '../ui/tilt';

const FILE = 'Dhruv-Poddar-card.png';
/** Saves the card as a picture. */
export async function saveCard() {
  try { const url = URL.createObjectURL(await drawCard()), link = document.createElement('a'); link.href = url; link.download = FILE; link.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); sfx.coin(); say('Card saved to your downloads', { icon: 'download' }); } catch { say('The card couldn’t be saved. Please try again.', { icon: 'close' }); }
}
const copyLink = async () => { try { await navigator.clipboard.writeText(SITE); sfx.coin(); say('Link copied', { icon: 'copy' }); } catch { say(SITE_NAME, { icon: 'link', long: true }); } };

/** The monogram as a cut-out, for the red foil on the back of the card. */
const foil = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='14 4 152 172'>${logoPaths.map(d => `<path d='${d}'/>`).join('')}</svg>`)}")`;
/** One painted layer of the card. */
function Sheet({ of }: { of: HTMLCanvasElement }) { const spot = useRef<HTMLSpanElement>(null); useLayoutEffect(() => { spot.current!.replaceChildren(of); }, [of]); return <span ref={spot} className="share-sheet" aria-hidden="true" />; }

/** The pop-up behind the Share button: the card as others will see it, still alive under the cursor, with the link to the site under it. Pressing the card turns it over; nothing on the page says so. */
export function ShareCard({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), lean = useRef<HTMLDivElement>(null), [layers, setLayers] = useState<HTMLCanvasElement[] | null>(null), [file, setFile] = useState<File | null>(null), [turned, setTurned] = useState(false);
  useTilt(lean, '.share-card', { turn: 13, rest: [0, 0], ready: !!layers });
  useEffect(() => {
    const node = dialog.current!; if (!node.open) node.showModal(); let gone = false;
    void (async () => { const made = await Promise.all((['ground', 'face', 'words'] as const).map(paintCard)); if (gone) return; setLayers(made); const blob = await drawCard(); if (!gone) setFile(new File([blob], FILE, { type: 'image/png' })); })().catch(() => say('The picture couldn’t be made. The link still works.', { icon: 'close' }));
    return () => { gone = true; };
  }, []);
  const canSend = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  const send = () => { void navigator.share({ files: [file!], title: profile.name, text: `${profile.name}, product designer and developer`, url: SITE }).catch(() => { /* Closed without sending. */ }); };
  const copyPicture = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': file! })]); sfx.coin(); say('Picture copied', { icon: 'image' }); } catch { say('This browser can’t copy pictures. Download it instead.', { icon: 'close', long: true }); } };
  // Pressing outside is a shortcut; Escape and the Close button do the same.
  /* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */
  return createPortal(<dialog ref={dialog} className="share" aria-labelledby="share-title" onClose={close} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}><div className="share-in">
    <div className="share-head"><h2 id="share-title" className="mid">Share my card</h2><button type="button" onClick={() => dialog.current?.close()} aria-label="Close"><Icon name="close" size={21} /></button></div>
    <div className="share-card" style={{ aspectRatio: `${CARD_W} / ${CARD_H}` }}>{layers && <><Sheet of={layers[0]} /><div ref={lean} className="share-lean"><div className="share-turn" data-turned={turned || undefined}>
      <div className="share-front" role="img" aria-label={`Contact card of ${profile.name}: ${profile.email}, ${SITE_NAME}`}><Sheet of={layers[1]} /><Sigil /><Sheet of={layers[2]} /></div>
      <div className="share-back" aria-hidden="true"><svg className="share-ghost" viewBox="14 4 152 172">{logoPaths.map(d => <path key={d} d={d} />)}</svg><i style={{ maskImage: foil, WebkitMaskImage: foil }} /></div>
    </div><button type="button" className="share-flip" aria-label="Turn the card over" data-tip="" aria-pressed={turned} onClick={() => { sfx.slot(); setTurned(!turned); }} /></div></>}</div>
    <p className="share-link"><Icon name="link" size={19} /><a href={SITE} target="_blank" rel="noopener noreferrer">{SITE_NAME}<span className="sr-only"> (opens in a new tab)</span></a><button type="button" onClick={copyLink}>Copy link</button></p>
    <div className="row">{canSend && <Key tone="pop" icon="share" onClick={send}>Send it</Key>}<Key tone={canSend ? 'line' : 'pop'} icon="copy" disabled={!file} onClick={copyPicture}>Copy picture</Key><Key tone="line" icon="download" onClick={() => void saveCard()}>Download</Key></div>
  </div></dialog>, document.body);
}
