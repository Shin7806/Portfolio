// Opens the running dev site in real Chrome and saves pictures.
// node scripts/look.mjs <out folder> <desktop|phone> <step> [step…]
// Steps: a path ("/work"), "y:1.3" (screens down), "in:walk:0.4" (part of a section), "wait:800", "shot:name", "click:selector", "key:KeyA", "js:code", "fps"
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const [out, device, ...steps] = process.argv.slice(2), phone = device === 'phone', base = process.env.BASE ?? 'http://127.0.0.1:5191';
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars', '--force_high_performance_gpu', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage(), issues = new Set();
await page.setViewport(phone ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: Number(process.env.W ?? 1440), height: Number(process.env.H ?? 860), deviceScaleFactor: 1 });
if (process.env.THEME) await page.evaluateOnNewDocument(theme => { localStorage.setItem('portfolio.v2', JSON.stringify({ ...JSON.parse(localStorage.getItem('portfolio.v2') ?? '{}'), theme })); }, process.env.THEME);
if (process.env.REDUCED) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
page.on('pageerror', error => issues.add(`error: ${error.message}`));
page.on('console', message => { if (['error', 'warn'].includes(message.type())) issues.add(`${message.type()}: ${message.text().slice(0, 300)}`); });
page.on('response', response => { if (response.status() >= 400) issues.add(`${response.status()}: ${response.url()}`); });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
try { for (const step of steps) {
  const [kind, ...rest] = step.split(':'), value = rest.join(':');
  if (step.startsWith('/')) { await page.goto(base + step, { waitUntil: 'load' }); await sleep(900); }
  else if (kind === 'y') await page.evaluate(n => scrollTo(0, innerHeight * n), Number(value));
  else if (kind === 'in') { const [id, part] = value.split(':'); await page.evaluate((id, part) => { const node = document.getElementById(id) ?? document.querySelector(id); scrollTo(0, node.getBoundingClientRect().top + scrollY + Math.max(0, node.offsetHeight - innerHeight) * part); }, id, Number(part ?? 0)); }
  else if (kind === 'wait') await sleep(Number(value));
  else if (kind === 'shot') { await page.screenshot({ path: `${out}/${value}.jpg`, type: 'jpeg', quality: 82 }); }
  else if (kind === 'click') await page.click(value);
  else if (kind === 'key') await page.keyboard.press(value);
  else if (kind === 'js') console.log(JSON.stringify(await page.evaluate(value)));
  else if (kind === 'fps') console.log('fps', await page.evaluate(async () => { let n = 0; const start = performance.now(); await new Promise(done => { const tick = () => { n++; if (performance.now() - start < 1500) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); }); return Math.round(n / 1.5); }));
} } catch (error) { issues.add(`stopped: ${error.message.split('\n')[0]}`); }
const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
if (wide > 0) issues.add(`page is ${wide}px wider than the screen`);
console.log([...issues].join('\n') || 'no console errors');
await browser.close();
