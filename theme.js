/* Sets light or dark, and the ink, before the first paint: the visitor's choice, or daytime in Bengaluru (UTC+5:30). */
(function () {
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem('portfolio.v2') || '{}'); } catch (_) {}
  var pick = saved.theme || 'auto', h = ((Date.now() / 36e5 + 5.5) % 24), root = document.documentElement.dataset;
  root.theme = pick === 'auto' ? (h >= 6 && h < 18.75 ? 'light' : 'dark') : pick;
  root.ink = saved.ink || 'signal';
  /* The loading screen, in the visitor's colour. If the app never arrives it steps aside by itself. */
  var shades = { signal: ['#FFD21F', '#111214'], cobalt: ['#1D49E8', '#FFFFFF'], pine: ['#0E4B3A', '#FFFFFF'], plain: ['#E4E6E9', '#111214'], coral: ['#FF6348', '#111214'], lilac: ['#C3AEF2', '#111214'], sky: ['#9CCBF5', '#111214'], lime: ['#C6EB4F', '#111214'], blush: ['#F6B9C4', '#111214'], own: saved.own ? [saved.own.ink, saved.own.on] : ['#FFD21F', '#111214'] }, shade = shades[root.ink] || shades.signal;
  document.documentElement.style.setProperty('--load', shade[0]); document.documentElement.style.setProperty('--load-on', shade[1]); root.loading = '';
  setTimeout(function () { if (root.loading === '') delete root.loading; }, 7000);
  if (root.ink === 'own' && saved.own) { var style = document.documentElement.style, own = saved.own; style.setProperty('--ink', own.ink); style.setProperty('--on-ink', own.on); style.setProperty('--ink-a', own.a); style.setProperty('--ink-b', own.b); style.setProperty('--ink-up', own.up); }
})();
