import { useState } from 'react';
import { say } from '../ui/say';
import { pdfFileName } from './data';
import { sfx } from '../lib/sound';

/** Builds the one-page PDF in the browser and saves it. The PDF code loads on the first click. */
export function useSavePdf() {
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try { const { buildResumePdf } = await import('./pdf'), file = await buildResumePdf(), link = document.createElement('a'); link.href = file.url; link.download = pdfFileName; link.click(); setTimeout(() => URL.revokeObjectURL(file.url), 8000); sfx.win(); say(`Saved ${pdfFileName}, ${file.size}`, { icon: 'download', long: true }); }
    catch { say('The PDF couldn’t be made. Try again, or print this page.', { icon: 'close', long: true }); }
    setBusy(false);
  };
  return { busy, save };
}
