import { Link } from 'react-router';
import { Icon } from './Icon';

/** Goes back to where the visitor was, at the same spot. Someone who arrived straight on this page goes to `to` instead. App.tsx does the going back. */
export function Back({ to, label = 'Back' }: { to: string; label?: string }) {
  return <Link to={to} className="back" data-back><Icon name="left" size={19} /><span>{label}</span></Link>;
}
