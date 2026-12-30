import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './Icon';
import { sfx } from '../lib/sound';

/** The one card beside a page's title: a picture with a name and a line. It is as tall as the words next to it and keeps still. */
export function Preview({ to, label, name, note, cursor, children }: { to: string; label: string; name: string; note: string; cursor: string; children: ReactNode }) {
  return <Link to={to} className="preview" data-cursor={cursor} onClick={sfx.slot}><span key={name} className="preview-show">{children}</span><span key={`${name} text`} className="preview-text"><small>{label}</small><strong>{name}</strong><span>{note}</span></span><Icon name="right" size={20} /></Link>;
}
