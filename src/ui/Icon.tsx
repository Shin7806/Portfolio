// Line icons from Lucide (ISC), inlined so they take the text colour.
import play from 'lucide-static/icons/play.svg?raw';
import pause from 'lucide-static/icons/pause.svg?raw';
import sun from 'lucide-static/icons/sun.svg?raw';
import moon from 'lucide-static/icons/moon.svg?raw';
import soundOn from 'lucide-static/icons/volume-2.svg?raw';
import soundOff from 'lucide-static/icons/volume-x.svg?raw';
import right from 'lucide-static/icons/arrow-right.svg?raw';
import left from 'lucide-static/icons/arrow-left.svg?raw';
import up from 'lucide-static/icons/arrow-up.svg?raw';
import down from 'lucide-static/icons/arrow-down.svg?raw';
import out from 'lucide-static/icons/arrow-up-right.svg?raw';
import mail from 'lucide-static/icons/mail.svg?raw';
import copy from 'lucide-static/icons/copy.svg?raw';
import check from 'lucide-static/icons/check.svg?raw';
import close from 'lucide-static/icons/x.svg?raw';
import lock from 'lucide-static/icons/lock.svg?raw';
import input from 'lucide-static/icons/mouse-pointer-click.svg?raw';
import next from 'lucide-static/icons/skip-forward.svg?raw';
import back from 'lucide-static/icons/skip-back.svg?raw';
import plus from 'lucide-static/icons/plus.svg?raw';
import grip from 'lucide-static/icons/grip-vertical.svg?raw';
import tune from 'lucide-static/icons/sliders-horizontal.svg?raw';
import shuffle from 'lucide-static/icons/shuffle.svg?raw';
import folder from 'lucide-static/icons/folder-open.svg?raw';
import reload from 'lucide-static/icons/rotate-ccw.svg?raw';
import download from 'lucide-static/icons/download.svg?raw';
import image from 'lucide-static/icons/image.svg?raw';
import trophy from 'lucide-static/icons/trophy.svg?raw';
import briefcase from 'lucide-static/icons/briefcase.svg?raw';
import script from 'lucide-static/icons/file-text.svg?raw';
import pin from 'lucide-static/icons/map-pin.svg?raw';
import blocks from 'lucide-static/icons/blocks.svg?raw';
import palette from 'lucide-static/icons/palette.svg?raw';
import pipette from 'lucide-static/icons/pipette.svg?raw';
import contact from 'lucide-static/icons/contact.svg?raw';
import timer from 'lucide-static/icons/timer.svg?raw';
import undo from 'lucide-static/icons/undo-2.svg?raw';
import trash from 'lucide-static/icons/trash-2.svg?raw';
import share from 'lucide-static/icons/share-2.svg?raw';
import link from 'lucide-static/icons/link.svg?raw';

const icons = { play, pause, sun, moon, soundOn, soundOff, right, left, up, down, out, mail, copy, check, close, lock, input, next, back, plus, grip, tune, shuffle, folder, reload, download, image, trophy, briefcase, script, pin, trash, blocks, palette, pipette, contact, timer, undo, share, link };
export type IconName = keyof typeof icons;

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return <span className="icon" style={{ width: size, height: size }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} />;
}
