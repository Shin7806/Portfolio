/** The loading screen. Its markup is in index.html and public/theme.js switches it on, so it shows before any of the app has arrived.
 *  It waits for the type, and on the home page for the 3D sample book. `arrived` reports one of them. */
const parts = new Map<string, boolean>(); let finish: (() => void) | null = null;
export function arrived(name: string) { if (parts.has(name)) parts.set(name, true); check(); }
function check() { const done = [...parts.values()].filter(Boolean).length; document.getElementById('load')?.style.setProperty('--p', String(parts.size ? 0.3 + 0.7 * done / parts.size : 1)); if (done === parts.size) finish?.(); }

export function startLoading() {
  const screen = document.getElementById('load'), root = document.documentElement; if (!screen) return; if (!('loading' in root.dataset)) { screen.remove(); return; }
  const home = location.pathname === '/' && !location.hash, again = sessionStorage.getItem('portfolio.seen') === '1', began = performance.now(); try { sessionStorage.setItem('portfolio.seen', '1'); } catch { /* Shown in full each time. */ }
  parts.set('type', false); parts.set('page', false); if (home) parts.set('fan', false); check();
  let over = false; const end = () => { if (over) return; over = true; screen.style.setProperty('--p', '1'); root.dataset.loading = 'out'; window.setTimeout(() => { screen.remove(); delete root.dataset.loading; }, 760); };
  // Long enough to be seen as a moment, not a flicker; shorter on repeat loads. Nothing is ever held longer than four seconds.
  finish = () => window.setTimeout(end, Math.max(0, (again ? 260 : 900) - (performance.now() - began))); window.setTimeout(end, 4000);
  void document.fonts.ready.then(() => arrived('type')); check();
}
