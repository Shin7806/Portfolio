import type { ButtonHTMLAttributes, PointerEvent, ReactNode } from 'react';
import { Link } from 'react-router';
import { sfx } from '../lib/sound';
import { Icon, type IconName } from './Icon';

type Look = { tone?: 'ink' | 'pop' | 'paper' | 'line' | 'solid'; icon?: IconName; size?: 'md' | 'lg' | 'sm'; children: ReactNode; className?: string };
const cls = ({ tone = 'ink', size = 'md', className = '' }: Partial<Look>) => `key key-${tone} key-${size} ${className}`.trim();

/** Remembers where the cursor came in, so the fill spreads from there. */
const enter = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty('--x', `${event.clientX - box.left}px`); event.currentTarget.style.setProperty('--y', `${event.clientY - box.top}px`); };

/** The site's one button: solid black, the current ink, or an outline. */
export function Key({ tone, icon, size, children, className, onClick, ...rest }: Look & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" onPointerEnter={enter} onPointerLeave={enter} className={cls({ tone, size, className })} onClick={event => { sfx.tap(); onClick?.(event); }} {...rest}><span className="key-face">{children}{icon && <Icon name={icon} size={20} />}</span></button>;
}

export function KeyLink({ to, tone, icon, size, children, className }: Look & { to: string }) {
  const face = <span className="key-face">{children}{icon && <Icon name={icon} size={20} />}</span>;
  if (/^(https?:|mailto:)/.test(to)) {
    const web = to.startsWith('http');
    return <a onPointerEnter={enter} onPointerLeave={enter} className={cls({ tone, size, className })} href={to} {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{face}{web && <span className="sr-only"> (opens in a new tab)</span>}</a>;
  }
  return <Link onPointerEnter={enter} onPointerLeave={enter} className={cls({ tone, size, className })} to={to} onClick={sfx.tap}>{face}</Link>;
}
