import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App, { preloadPage } from './App';
import { startLoading } from './lib/load';
// Self-hosted web fonts (OFL).
import '@fontsource-variable/mona-sans/wdth.css';
import './styles/base.css';
import './styles/phone.css';

startLoading();
const root = document.getElementById('root')!;
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
// Built pages arrive with their HTML in place. Dev, the 404 page and hosts that answer every address with the home page start fresh.
const trim = (path: string) => path.replace(/\/$/, ''), built = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
if (root.firstElementChild && built && trim(new URL(built.href).pathname) === trim(location.pathname)) preloadPage(location.pathname).catch(() => {}).then(() => hydrateRoot(root, app));
else { root.replaceChildren(); createRoot(root).render(app); }
