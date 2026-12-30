import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { Icon, type IconName } from './Icon';

type Extra = { icon?: IconName; swatch?: string; undo?: () => void; action?: { label: string; onClick: () => void }; long?: boolean };
/** A window that is open over the page covers the page's own notes, so it shows them itself: it holds <Toaster id="over" />. */
const over = () => document.querySelector('dialog[open] [data-notes]') ? 'over' : undefined;
/** A small note at the bottom of the screen after something is done. A new one replaces the last, so they never pile up. */
export function say(text: ReactNode, { icon = 'check', swatch, undo, action, long }: Extra = {}) {
  const act = undo ? { label: 'Undo', onClick: undo } : action;
  toast(text, { id: 'say', toasterId: over(), duration: long || act ? 6000 : 2200, icon: swatch ? <i className="say-swatch" style={{ background: swatch }} /> : <Icon name={icon} size={18} />, action: act });
}
