import { useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { profile } from '../data/profile';
import { socials } from '../data/content';
import { useTime } from '../widgets/parts';
import { BrandIcon, type Brand } from '../ui/BrandIcon';
import { Flow } from '../ui/Flow';
import { Breathe } from '../ui/Breathe';
import { useTilt } from '../ui/tilt';
import { Icon } from '../ui/Icon';
import { KeyLink } from '../ui/Key';
import { Mark } from '../ui/Chrome';
import { say } from '../ui/say';
import { sfx } from '../lib/sound';
import { SITE } from '../lib/card';
import { Sigil } from '../ui/Sigil';
import { ShareCard, saveCard } from './ShareCard';

const colour: Record<string, [bg: string, on: string]> = { LinkedIn: ['#0A66C2', '#FFFFFF'], GitHub: ['#F4F5F6', '#111214'], Behance: ['#1769FF', '#FFFFFF'], Instagram: ['#E1306C', '#FFFFFF'] };
const handle = (href: string) => href.replace(/\/$/, '').split('/').pop()!;
const copy = async () => { try { await navigator.clipboard.writeText(profile.email); sfx.coin(); say('Email copied', { icon: 'copy' }); } catch { say(profile.email, { icon: 'mail', long: true }); } };
/** A contact file that phones and address books open directly. */
const saveContact = () => {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Poddar;Dhruv;;;', `FN:${profile.name}`, 'TITLE:Product Designer and Developer', `EMAIL:${profile.email}`, `URL:${SITE}`, ...socials.map(item => `URL:${item.href}`), 'END:VCARD'];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/vcard' })), link = document.createElement('a'); link.href = url; link.download = 'Dhruv-Poddar.vcf'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); sfx.coin(); say('Contact saved to your downloads', { icon: 'contact' });
};

/** The contact card. It leans toward the cursor and takes the colour of the link you point at. The red tattoo is printed flat on it. */
function Card() {
  const card = useRef<HTMLDivElement>(null), [over, setOver] = useState<string | null>(null), [sharing, setSharing] = useState(false), link = socials.find(item => item.label === over);
  useTilt(card, 'section');
  return <div className="card3d"><div ref={card} className="card3d-in" style={{ '--tint': over ? colour[over][0] : 'transparent' } as CSSProperties}>
    <div className="card3d-face" aria-hidden="true" /><Sigil />
    <div className="card3d-top"><Mark size={46} /><div><strong>{profile.name}</strong><span>Product designer and developer</span></div></div>
    <div className="card3d-mail"><Icon name="mail" size={20} /><a href={`mailto:${profile.email}`}>{profile.email}</a><button type="button" onClick={copy} aria-label="Copy email"><Icon name="copy" size={19} /></button></div>
    <ul className="card3d-links" onPointerLeave={() => setOver(null)}>{socials.map(item => <li key={item.label}><a href={item.href} target="_blank" rel="noopener noreferrer" style={{ '--c': colour[item.label][0], '--co': colour[item.label][1] } as CSSProperties} onPointerEnter={() => setOver(item.label)} onFocus={() => setOver(item.label)} onBlur={() => setOver(null)}><BrandIcon name={item.label.toLowerCase() as Brand} size={24} /><span className="sr-only">{item.label} (opens in a new tab)</span></a></li>)}
      <li><Link to="/resume" onPointerEnter={() => setOver(null)}><Icon name="script" size={23} /><span className="sr-only">Résumé</span></Link></li></ul>
    <p className="card3d-foot"><span key={over} className="card3d-say">{link ? <><b>{link.label}</b> {handle(link.href)}</> : profile.location}</span><span className="card3d-acts"><button type="button" onClick={saveContact} aria-label="Save contact"><Icon name="contact" size={20} /></button><button type="button" onClick={() => void saveCard()} aria-label="Download card"><Icon name="download" size={20} /></button><button type="button" onClick={() => { sfx.tap(); setSharing(true); }} aria-label="Share card" aria-haspopup="dialog"><Icon name="share" size={20} /></button></span></p>
  </div>{sharing && <ShareCard close={() => setSharing(false)} />}</div>;
}

export function Contact() {
  const time = useTime('Asia/Kolkata'), awake = time && time.h >= 9 && time.h < 23;
  return <section id="contact" className="panel contact" data-mark="Contact" aria-labelledby="contact-title" tabIndex={-1}><Flow />
    <div className="contact-in">
      <div className="contact-text"><Breathe as="h2" id="contact-title" text="Let’s build something" /><p>{profile.fullTime}, and for select freelance work. {time ? `It is ${time.text} in Bengaluru, so ${awake ? 'I am probably at my desk' : 'I am probably asleep'}.` : ''}</p><div className="row"><KeyLink to={`mailto:${profile.email}?subject=${encodeURIComponent('Let’s build something')}`} tone="ink" size="lg" icon="mail">Start a project</KeyLink></div></div>
      <Card />
    </div>
  </section>;
}
