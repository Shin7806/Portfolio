// Films each game playing itself, for the previews in the Playground. The dev server must be running.
// node scripts/film-games.mjs [ids…]   env: BASE, FFMPEG. Writes public/play/<id>.webm, .mp4 and .webp
import puppeteer from 'puppeteer-core'; import sharp from 'sharp'; import { execFileSync } from 'node:child_process'; import { mkdirSync, readFileSync, rmSync, mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const { BASE = 'http://localhost:5191', FFMPEG = 'ffmpeg' } = process.env, ids = process.argv.slice(2).length ? process.argv.slice(2) : ['run', 'breaker', 'stack', 'popups', 'match', 'sand', 'booth'], W = 960, H = 640, LONG = 8, wait = ms => new Promise(done => setTimeout(done, ms)), out = 'public/play', temp = mkdtempSync(join(tmpdir(), 'film-')); mkdirSync(out, { recursive: true });
const lead = { run: 4000, breaker: 2500, stack: 5500, popups: 4000, match: 4200, sand: 300 };
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
// Duotone Studio is a tool, so its preview is a drawn scene of someone using it (duotone-scene.js), painted frame by frame.
async function duotone(page) {
  await page.goto(`${BASE}/play/`, { waitUntil: 'load' }); await wait(1500); await page.evaluate(() => { window.photo = '/work/vesper/mobile-opening-780.webp'; }); await page.addScriptTag({ type: 'module', content: readFileSync(new URL('./duotone-scene.js', import.meta.url), 'utf8') }); await page.waitForFunction('window.ready');
  const n = Math.round(8.1 * 30); for (let i = 0; i < n; i++) { const data = await page.evaluate(t => { window.draw(t); return document.querySelector('body > canvas').toDataURL('image/jpeg', 0.95); }, i / 30); writeFileSync(join(temp, `d${String(i).padStart(4, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64')); }
  const make = (...args) => execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-framerate', '30', '-i', join(temp, 'd%04d.jpg'), '-vf', 'scale=960:640:flags=lanczos,format=yuv420p', ...args]); make('-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-row-mt', '1', '-cpu-used', '4', `${out}/booth.webm`); make('-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-movflags', '+faststart', `${out}/booth.mp4`);
  await sharp(join(temp, 'd0036.jpg')).resize(960).webp({ quality: 86 }).toFile(`${out}/booth.webp`); await page.close(); console.log('booth filmed');
}
for (const id of ids) {
  const page = await browser.newPage(); await page.setViewport({ width: W, height: H }); if (id === 'booth') { await duotone(page); continue; } await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('portfolio.seen', '1'); } catch { /* private window */ } });
  await page.goto(`${BASE}/play/${id}`, { waitUntil: 'load' });
  await page.addStyleTag({ content: `.cabinet-card, .toy-bar, .nav, .scroller, .footer, .pointer, body > *:not(#root) { display: none !important; } :is(.cabinet-field, .toy-sand canvas) { position: fixed !important; z-index: 99999 !important; inset: 0 !important; width: ${W}px !important; height: ${H}px !important; min-height: 0 !important; max-height: none !important; border-radius: 0 !important; } .field { border-radius: 0 !important; } * { cursor: none !important; } :has(> .game), .wrap, main, .page { transform: none !important; }` });
  await page.evaluate(() => dispatchEvent(new Event('resize'))); await wait(1200 + lead[id]);
  const raw = join(temp, `${id}.webm`), film = await page.screencast({ path: raw, ffmpegPath: FFMPEG, fps: 30, quality: 14 });
  await wait(LONG * 1000);
  await film.stop(); await page.close();
  // The last half second fades into the first, so the loop has no jump.
  const loop = `[0:v]fps=30,scale=720:480,split[a][b];[a]trim=0:0.5,setpts=PTS-STARTPTS[head];[b]trim=0.5:${LONG - 0.5},setpts=PTS-STARTPTS[body];[body][head]xfade=transition=fade:duration=0.5:offset=${LONG - 1.5},format=yuv420p[v]`, make = (...args) => execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', raw, '-filter_complex', loop, '-map', '[v]', ...args]);
  make('-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-row-mt', '1', '-cpu-used', '4', `${out}/${id}.webm`); make('-c:v', 'libx264', '-crf', '25', '-preset', 'medium', '-movflags', '+faststart', `${out}/${id}.mp4`);
  const frame = join(temp, `${id}.png`); execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', `${out}/${id}.mp4`, '-frames:v', '1', frame]); await sharp(frame).webp({ quality: 84 }).toFile(`${out}/${id}.webp`); console.log(id, 'filmed');
}
await browser.close(); rmSync(temp, { recursive: true, force: true });
