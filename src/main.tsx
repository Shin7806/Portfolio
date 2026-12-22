import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App, { preloadPage } from './App';
// Self-hosted, Latin-only web fonts (OFL), bundled by Vite: no render-blocking third-party CSS.
import '@fontsource/instrument-sans/latin-400.css';
import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/newsreader/latin-400.css';
import '@fontsource/dm-mono/latin-400.css';
import './styles/app.css';
import './styles/base.css';

const root = document.getElementById('root')!;
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
// Built pages arrive with their HTML in place (scripts/prerender.mjs); dev and the 404 page start empty.
// If a page's code fails to load, the app still starts and shows its own message.
if (root.firstElementChild) preloadPage(location.pathname).catch(() => {}).then(() => hydrateRoot(root, app)); else createRoot(root).render(app);
