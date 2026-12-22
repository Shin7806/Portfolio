import sizes from './work-images.json';

/** One image on a story page: <base>-<width>.(avif|webp) under public/. */
export type Shot = { base: string; alt: string; widths: [number, number]; width: number; height: number; caption?: string; phone?: boolean };
/** A short muted clip shown beside a section's text (compact, not full width). `ratio` is width / height. */
/** `corner` moves the pause control when the clip's own controls sit top-right. */
export type Clip = { base: string; caption: string; ratio: number; corner?: 'top' | 'bottom' };
/** A two-column fact table inside a section (e.g. Part | What it does). */
export type Table = { columns: [string, string]; rows: [string, string][] };
export type Section = { label: string; title: string; body: string[]; list?: string[]; shots?: Shot[]; clip?: Clip; table?: Table };
export type Story = {
  slug: string;
  title: string;
  /** What it is, in the words someone would search for: completes the page title. */
  kind: string;
  /** Date of the last real change, for the sitemap. */
  updated: string;
  tagline: string;
  intro: string;
  /** Key numbers shown as a row under the overview. */
  stats?: { value: string; label: string }[];
  meta: { label: string; value: string }[];
  link: { label: string; href: string };
  cover: Shot;
  /** A short clip of the live product's main page, shown in place of the cover image. */
  motion?: { base: string; caption: string };
  sections: Section[];
  outcome?: { title: string; body: string[] };
};

const known: Record<string, number[]> = sizes;
/** Images produced by scripts/stories.mjs (700 and 1400 wide). */
const shot = (key: string, alt: string, caption?: string): Shot => {
  const [width, height] = known[key] ?? [1400, 875];
  return { base: `/work/${key}`, alt, widths: [700, 1400], width, height, caption };
};
/** Radheshyam Greenlam captures from scripts/rsgl-capture.mjs (720/1440 desktop, 390/780 phone). */
const rg = (file: string, alt: string, phone = false): Shot => phone
  ? { base: `/work/rsgl/${file}`, alt, widths: [390, 780], width: 780, height: 1688, phone }
  : { base: `/work/rsgl/${file}`, alt, widths: [720, 1440], width: 1440, height: 900 };
/** The 3D kitchen at one time of day, with its name as a caption. */
const room = (file: string, caption: string, alt: string): Shot => ({ base: `/work/rsgl/${file}`, alt, caption, widths: [720, 1440], width: 1440, height: 958 });
/** LinkNest captures from scripts/linknest-capture.mjs (720/1440 desktop, 390/780 phone). */
const ln = (file: string, alt: string, phone = false): Shot => phone
  ? { base: `/work/linknest/${file}`, alt, widths: [390, 780], width: 780, height: 1688, phone }
  : { base: `/work/linknest/${file}`, alt, widths: [720, 1440], width: 1440, height: 900 };
/** RS360 captures from scripts/capture.mjs (720/1440 desktop, 390/780 phone). */
const rs = (file: string, alt: string, phone = false): Shot => phone
  ? { base: `/work/rs360/${file}`, alt, widths: [390, 780], width: 780, height: 1688, phone }
  : { base: `/work/rs360/${file}`, alt, widths: [720, 1440], width: 1440, height: 900 };

export const stories: Story[] = [
  {
    slug: 'rs360',
    title: 'RS360',
    kind: 'commerce platform case study',
    updated: '2026-12-22',
    tagline: 'A digital catalogue and commerce platform for RadheShyam Laminates, a Bengaluru supplier of laminates and architectural hardware with more than 25 years in the trade.',
    intro: 'RadheShyam carries a 7,000+ laminate range and hardware from 22+ brands, and choosing from it used to mean leafing through bulky printed catalogues. The work was to turn a complex offline catalogue business into one digital experience that connects product information, pricing, customer journeys and internal operations.',
    meta: [
      { label: 'Role', value: 'Product designer, full-stack developer and creative lead' },
      { label: 'Timeline', value: '2026 – present' },
      { label: 'Built with', value: 'RadheShyam Laminates' },
      { label: 'Stack', value: 'React 19, TypeScript, Vite, Tailwind CSS v4, Supabase, Vercel, Cashfree' },
    ],
    link: { label: 'Visit rs360.in', href: 'https://rs360.in/' },
    cover: rs('home', 'RS360 homepage: “Your interior materials. Delivered in 4 hours.” with no minimum order, free delivery, RS360 assured and secure payments.'),
    motion: { base: '/work/rs360/motion', caption: 'Browsing the RS360 homepage, from the first banner into the brands and the collection.' },
    sections: [
      { label: 'Landing', title: 'The promise, then the catalogue', body: ['The homepage opens on what matters to a contractor or homeowner: materials across Bengaluru in four hours, no minimum order, free delivery and secure payments. Partner brands and the RS360 collection follow, so the next click is already a product.'], shots: [rs('home', 'RS360 homepage: “Your interior materials. Delivered in 4 hours.” with no minimum order, free delivery, RS360 assured and secure payments.')] },
      { label: 'Scope', title: 'Everything from the database to the launch posts.', body: ['I worked across design, development, catalogue operations and launch content: the website and database, product listings, pricing workflows, promotional videos, social posts and support for offline marketing.'], list: ['Responsive UI and UX', 'Authentication and accounts', 'Multi-brand product discovery', 'Stock and pricing management', 'Customer and Pro pricing', 'Cart, checkout and payments', 'PDF quotations', 'Order management', 'Internal operations tools', 'Product imagery and catalogue cleanup', 'Brand presentation', 'Promotional videos and social posts'] },
      { label: 'Discovery', title: 'One catalogue across many brands', body: ['Laminates filter by brand and thickness (0.8 mm, 1.0 mm, 6 mm). Hardware filters by brand and by subcategory: handles and locks, sliding and folding systems, kitchen storage, cabinet hinges and drawer slides. Per-brand e-catalogues replace the printed books customers used to leaf through.'], shots: [rs('catalogue', 'The RS360 laminate catalogue, filterable by brand and thickness.')] },
      { label: 'Product', title: 'Everything to decide on one page', body: ['A product page carries the code, finish, stock status, price and quantity, with add-to-cart and enquiry side by side. Variants such as SF and HGF laminate finishes, and hardware options, live under one product instead of separate pages.'], shots: [rs('product', 'An RS360 laminate product page showing the product code, finish and stock status.')] },
      { label: 'Quotation', title: 'A quotation in seconds, two ways', body: ['Write a list or upload one, with no account needed. Or build the quotation while browsing: add products and quantities to the cart, then download a PDF quotation, usually ready in seconds.'], shots: [rs('quotation', 'The RS360 Smart Quotation page: write or upload a requirements list, with no account needed.')] },
      { label: 'RS360 Pro', title: 'Dealer pricing without a second account', body: ['GST-registered businesses apply with their GSTIN and GST certificate, and the team reviews it within 12–24 hours. Existing members are upgraded in place and keep their login, orders and saved details.'], shots: [rs('pro', 'The RS360 Pro page: an account for GST-registered dealers, with dealer pricing and priority support.')] },
      { label: 'Mobile', title: 'Designed for the phone as well', body: ['Every page is responsive, and on phones a bottom navigation bar keeps the main sections within reach.'], shots: [rs('mobile-home', 'RS360 on a phone: the homepage with the bottom navigation bar.', true), rs('mobile-catalogue', 'RS360 on a phone: the laminate catalogue in a single column.', true)] },
      { label: 'Under the hood', title: 'A small stack, plus tools for the work behind the shop.', body: ['Alongside the storefront I built custom tools for catalogue imports, pricing, quotations and operations, with repeatable workflows for importing, matching and maintaining product data.'] },
    ],
    outcome: { title: 'A live platform, end to end.', body: ['RS360 is live with searchable multi-brand catalogues, account-based pricing, downloadable quotations, checkout and the operations tools behind them. What I’m proudest of is turning a complex offline catalogue business into one cohesive digital experience, connecting product information, pricing, customer journeys and internal operations, while building the visual identity and launch material around it.', 'Traffic, revenue and conversion figures aren’t public yet.'] },
  },
  {
    slug: 'rsgl',
    title: 'Radheshyam Greenlam',
    kind: 'laminate website and 3D room visualizer case study',
    updated: '2026-12-22',
    tagline: 'The website and stock system for an authorised Greenlam laminate distributor. Find any shade by its code, see it in a room, and ask for a quote.',
    intro: 'Radheshyam Greenlam supplies laminates across Karnataka. Its old website showed none of its stock. I designed and built a new one, with a visualizer that puts any shade on real-looking cabinets and walls.',
    stats: [
      { value: '1,046', label: 'shades, searchable by code' },
      { value: '11', label: 'rooms to try them in, three in 360°' },
      { value: '6', label: 'warehouses across Karnataka' },
      { value: '3 days', label: 'from first commit to live' },
    ],
    meta: [
      { label: 'Role', value: 'Product design and full-stack development' },
      { label: 'Year', value: '2026' },
      { label: 'Stack', value: 'Next.js 16, React 19, Tailwind CSS 4, three.js, Supabase, Vercel' },
      { label: 'Status', value: 'Live' },
    ],
    link: { label: 'Visit rsgl.in', href: 'https://rsgl.in/' },
    cover: rg('home', 'The rsgl.in homepage: “Greenlam surfaces, in stock near you.” over a living room with an oak media wall.'),
    motion: { base: '/work/rsgl/motion', caption: 'Browsing the rsgl.in homepage: the hero, the three collections, featured shades and the visualizer.' },
    sections: [
      { label: 'Problem', title: 'A catalogue stuck in PDFs', body: ['Shades lived in three brochures and stock lived in Tally, where only staff could see it. Outside the office, there was no way to check what was available.'] },
      { label: 'Catalogue', title: 'Every shade, by code', body: ['The trade asks for laminates by code, so the code comes first. Each shade has its own page with specs, stock status, similar shades and one button to enquire.'], shots: [rg('laminates', 'The laminates listing: “Every shade, by code.” with search, filters and a grid of swatches labelled by code and name.'), rg('shade', 'The 1884 PGL Mango Wood page: a large swatch beside its stock status, specifications and enquiry buttons.')] },
      { label: 'Visualizer, 2D', title: 'Pick a shade, see eight rooms', body: ['A small swatch says little about a whole kitchen. Choose one shade for cabinets and one for walls, and every room updates. Open a room to change a single cabinet.'], clip: { base: '/work/rsgl/rooms-clip', caption: 'Three cabinet shades, then a new wall. Inside the kitchen, only the base units turn to walnut.', ratio: 2448 / 1456 }, table: { columns: ['You can', 'How'], rows: [
        ['Colour one cabinet', 'Tap it, then pick a shade. The rest stay as they are.'],
        ['Turn the grain', 'Vertical or horizontal, for one unit or all of them'],
        ['Compare', 'Switch back to the original room and see the difference'],
        ['Share or save', 'A link that reopens the exact design, or a picture listing every shade used'],
      ] } },
      { label: 'Visualizer, 3D', title: 'Then stand inside one', body: ['The kitchen, bedroom and living room also open in 360°. Laminate looks different through the day, so the light can change from day to afternoon to night.'], clip: { base: '/work/rsgl/tour-clip', caption: 'Looking around the kitchen as the light goes from day to night.', ratio: 992 / 660, corner: 'bottom' }, shots: [room('day', 'Day', 'The 3D kitchen by day: pale oak cabinets and a walnut back wall in cool daylight.'), room('afternoon', 'Afternoon', 'The same kitchen in the afternoon, with low warm sun across the cabinets.'), room('night', 'Night', 'The same kitchen at night, lit by pendant lamps and strip lights, with a dark window.')] },
      { label: 'Behind the rooms', title: 'Real light, small files', body: ['The light is worked out once, ahead of time, so a phone only has to show it. A finished 3D room can also be downloaded and opened offline, to show a client on site.'], table: { columns: ['Part', 'How it works'], rows: [
        ['2D rooms', 'Eight photo-real room images with the laminate panels traced by hand. Only the panels change; shadows and handles stay.'],
        ['3D rooms', 'Modelled in Blender, with the light path-traced and baked in for each time of day'],
        ['Size', 'About 100 KB for a 2D room, 2 to 3 MB for a 3D one, loaded only when opened'],
        ['Offline copy', 'One HTML file with the 360° view, all three lights and a shade list'],
      ] } },
      { label: 'Admin', title: 'Stock from a sheet staff already make', body: ['Staff upload the daily Tally export, review the matches and publish. Every change is logged, and an upload can be rolled back. Quotations with GST come from the same catalogue. The admin is private, so it isn’t shown here.'], table: { columns: ['Role', 'Can'], rows: [
        ['Sales', 'See stock, make quotations, read enquiries'],
        ['Manager', 'Also edit stock, shades, prices, catalogues and warehouses'],
        ['Owner', 'Also create and remove staff logins'],
      ] } },
      { label: 'Warehouses', title: 'Six warehouses, one team', body: ['A map links the Peenya head office to the other five, with the areas each one covers.'], shots: [rg('warehouses', 'The “Six warehouses, one team” map: Peenya linked to Kalkere, Mylsandra, Hubli, Mysore and Mangalore.')] },
      { label: 'Mobile', title: 'Made for a phone on site', body: ['Filters open from the bottom, Enquire stays within thumb reach, and the 3D rooms turn with a swipe.'], shots: [rg('mobile-home', 'rsgl.in on a phone: the homepage hero.', true), rg('mobile-laminates', 'rsgl.in on a phone: the laminates listing with search.', true), rg('mobile-shade', 'rsgl.in on a phone: the Mango Wood page with the Enquire bar.', true), rg('mobile-visualizer', 'rsgl.in on a phone: the 3D kitchen with its three chosen shades.', true)] },
      { label: 'Under the hood', title: 'The stack', body: [], table: { columns: ['Layer', 'Choice'], rows: [
        ['Site', 'Next.js 16, prerendered. An admin save refreshes only what changed.'],
        ['Data', 'Supabase Postgres, with row level security on every table'],
        ['Files', 'Supabase Storage for shades, catalogue pages and PDFs'],
        ['Visualizer', 'A small WebGL2 shader for 2D, three.js for 3D'],
        ['Hosting', 'Vercel'],
      ] } },
    ],
    outcome: { title: 'Live in three days, then better.', body: ['The site launched on 28 November 2026. Two weeks later the first visualizer, one shade on four rooms, was replaced by the one above.'] },
  },
  {
    slug: 'linknest',
    title: 'LinkNest',
    kind: 'video bookmarking app case study',
    updated: '2026-12-22',
    tagline: 'A private library for video links and the moments in them worth returning to: save from anywhere, mark the second that matters, search what you wrote. It runs in the browser, with no account and no server.',
    intro: 'A bookmark keeps the video but not the reason you saved it. I wanted the useful part of a video to be as easy to get back to as the link. LinkNest saves links from YouTube, Vimeo, Instagram, TikTok, X, Google Drive and plain video files, lets you mark a moment while it plays and give it a name, and finds that moment again from one search box. I designed and built it, and released it on 2 December 2026.',
    meta: [
      { label: 'Role', value: 'Product design and front-end development' },
      { label: 'Year', value: '2026' },
      { label: 'Stack', value: 'React 19, TypeScript, Vite 8, IndexedDB, Base UI, Vercel' },
      { label: 'Status', value: 'Live, open source (MIT)' },
    ],
    link: { label: 'Open LinkNest', href: 'https://the-linknest.vercel.app/' },
    cover: ln('landing', 'The LinkNest landing page: “Save a video link. Come back to the exact second.” above a picture of the library.'),
    motion: { base: '/work/linknest/motion', caption: 'Browsing the LinkNest landing page: the promise, what plays where, marking, search, saving and the closing save box.' },
    sections: [
      { label: 'Problem', title: 'The link survives, the reason doesn’t', body: ['Video links end up spread across browser bookmarks, Watch Later lists and chats with yourself. Finding one again means remembering where you put it, and then scrubbing through it for the part you meant.', 'Tools that fix this usually want an account and keep your list on their server. For a personal collection of references, that felt like the wrong trade.'] },
      { label: 'Decisions', title: 'Four rules before any screen', body: ['Every feature had to fit these. They are why there is no sign-up page and no backend.'], table: { columns: ['Rule', 'What it meant'], rows: [
        ['No account, no server', 'The library lives in the browser’s IndexedDB. There is nothing to sign up for and nothing of yours on a server.'],
        ['Play from the source', 'Videos play through each provider’s official player or open the original. Nothing is downloaded or rehosted.'],
        ['Mark the second, not just the video', 'Moments are stored apart from where you stopped and from the start time in a pasted link, so none overwrites another.'],
        ['Easy to leave', 'A full backup, a merge, or bookmarks any browser can read, from Settings at any time.'],
      ] } },
      { label: 'Landing', title: 'Say what it does in one line', body: ['The page leads with the promise and a real picture of the library, then shows each idea with the app doing it. It ends on a link box: paste a video there and it opens straight in the save dialog.'], shots: [ln('landing-own', 'The end of the landing page: “Your list stays with you”, “Leave whenever you like” and “Free, with the code open”, above a box to paste a video link.')] },
      { label: 'Library', title: 'Pick up where you left off', body: ['Home opens on what you were part-way through, with the time left on each, then your folders and every video as covers. Tags, nested folders, favorites and saved filters sit in the sidebar, and the grid can switch to a list.'], shots: [ln('library', 'The LinkNest library: “Continue watching” with Sintel and Spring, two folders, and a grid of film covers with durations, folders and tags.')] },
      { label: 'Saving', title: 'Paste anywhere', body: ['Paste a link anywhere on the page, drop it on a folder, use the bookmark button from another site, or share to it from an Android phone once installed. YouTube, Vimeo and TikTok fill in the title and cover; a start time in the link is kept.'], clip: { base: '/work/linknest/save-clip', caption: 'Pasting a link, adding a tag and saving it.', ratio: 16 / 9 }, table: { columns: ['Source', 'In LinkNest'], rows: [
        ['YouTube', 'Plays inside, remembers progress, mark moments while it plays'],
        ['Video files and HLS streams', 'Plays inside where the browser and server allow, with progress and moments'],
        ['Vimeo', 'Plays inside; type a time to add a moment'],
        ['Google Drive', 'Plays inside with access to the file'],
        ['Instagram, TikTok, X', 'Public posts, through the provider’s own embed'],
        ['Dailymotion, Facebook, any page', 'Saved as a bookmark that opens the original'],
      ] } },
      { label: 'Moments', title: 'The part worth coming back to', body: ['Press “Mark this moment” while a video plays and type what happens there. Moments line up beside the player with the note and tags, and one click jumps the video to that second.'], clip: { base: '/work/linknest/mark-clip', caption: 'Marking a moment, naming it and jumping to another.', ratio: 16 / 9 }, shots: [ln('player', 'The Sintel trailer paused at 0:24, with three moments, a note and tags in the panel beside it.')] },
      { label: 'Search', title: 'Find it by what you wrote', body: ['One search covers titles, makers, notes, tags and moments. Type “dusk” and the Sintel trailer comes up at 0:24, where that moment was written, and opens there.'], clip: { base: '/work/linknest/search-clip', caption: 'Searching for “dusk” and opening the video at that moment.', ratio: 16 / 9 }, shots: [ln('search', 'The search box with “dusk” typed, showing Sintel trailer at “0:24 · Dusk over the rooftops”.')] },
      { label: 'Your data', title: 'Local first, and honest about it', body: ['Keeping everything in the browser has a cost: another browser or device starts empty, and clearing site data deletes the library. The app says so plainly, shows when you last backed up, and can ask the browser to protect its storage.', 'Every import goes through one validation step and keeps the previous library aside, so any restore or merge can be undone. Backing up to your own Google Drive is optional and only happens when you press it.'], shots: [ln('backup', 'Settings, Backup & import: “No backup yet” with Download backup, Google Drive backup, export as bookmarks, import and browser storage.')], table: { columns: ['Detail', 'How it works'], rows: [
        ['Where it lives', 'IndexedDB in this browser, for this web address only'],
        ['Offline', 'The app and your library open without a connection; videos need one'],
        ['Backups', 'Download, merge or restore, with a way back after any import'],
        ['Import', 'Browser bookmarks, CSV, a list of links or a LinkNest backup'],
        ['Google Drive', 'Optional manual backup to a private app folder; no refresh token is stored'],
        ['Limits', '10,000 videos, 1,000 folders and 28 MB of library data'],
      ] } },
      { label: 'Details', title: 'Made to be lived in', body: ['Light and dark themes, accent colours, spacing and text size, keyboard shortcuts, a queue that can play the next video by itself, history, bulk actions and a trash that keeps removed videos for 30 days. Reduced motion is respected throughout.'], shots: [ln('appearance', 'Settings, Appearance: Dark, Light and System themes, accent colours, spacing, text size and motion switches.')] },
      { label: 'Mobile', title: 'Installable, and fine one-handed', body: ['On a phone the sidebar folds into a menu, search and Add stay at the top, and the player stacks the moments under the video. Installed from the browser, it can receive links from the share sheet and opens offline.'], shots: [ln('mobile-landing', 'LinkNest on a phone: the landing page.', true), ln('mobile-library', 'LinkNest on a phone: Continue watching, folders and videos.', true), ln('mobile-search', 'LinkNest on a phone: searching “dusk” finds the Sintel trailer at 0:24.', true), ln('mobile-player', 'LinkNest on a phone: the Sintel trailer with its moments underneath.', true)] },
      { label: 'Under the hood', title: 'Small, tested, no backend', body: ['A static site: the main page loads first and the player, settings, dialogs, search and HLS support load when needed. A content security policy only lets YouTube, Google sign-in and X run scripts.'], table: { columns: ['Layer', 'Choice'], rows: [
        ['Interface', 'React 19 and TypeScript, built with Vite 8; Base UI, cmdk and Sonner for dialogs, search and toasts'],
        ['Storage', 'One IndexedDB record, changed in single transactions so edits from other tabs are kept'],
        ['Offline', 'A service worker that caches only the app’s own files, never library data or video'],
        ['Tests', '152 unit and component tests, plus the built site checked in real Chrome, all in GitHub Actions'],
        ['Hosting', 'Vercel, deployed from main on every push; the build also runs under a sub-path'],
      ] } },
    ],
    outcome: { title: 'Released as 1.0.', body: ['LinkNest 1.0 went live on 2 December 2026, free and MIT licensed. Anyone can open it and look around a sample library of Blender’s open films before saving anything of their own.', 'Building it without a server meant designing for the hard parts in the open: backups people actually make, imports that can be undone, and copy that says exactly where the data is.'] },
  },
  {
    slug: 'neurotwin',
    title: 'NeuroTwin',
    kind: 'AI productivity app case study',
    updated: '2026-12-22',
    tagline: 'An AI-powered productivity companion that helps people build healthier routines through personalised insights, focus sessions, readiness scoring and daily habit tracking.',
    intro: 'NeuroTwin is a product design case study. I took it through the full cycle, from research to high-fidelity UI and a design system, covering onboarding, the dashboard, the productivity tools and settings.',
    meta: [
      { label: 'Role', value: 'Product design' },
      { label: 'Year', value: '2026' },
      { label: 'Type', value: 'Design case study' },
      { label: 'Tools', value: 'Figma' },
    ],
    link: { label: 'View on Behance', href: 'https://www.behance.net/gallery/251900711/NeuroTwin-Product-Design-Case-Study' },
    cover: { base: '/projects/neurotwin', alt: 'NeuroTwin cover: the product name above Focus, Sleep and Habits tags and the line “Your AI productivity twin, built around you.”', widths: [720, 1440], width: 1440, height: 900 },
    sections: [
      { label: 'Problem', title: 'A system before screens', body: ['The starting point: students struggle to balance study consistency, sleep, focus and daily performance. NeuroTwin answers with an AI productivity system that analyses daily behaviour, optimises focus sessions, improves lifestyle balance and gives personal insights.', 'Everything sits on a small system: one typeface, Inter, in several weights, and a short set of primary and secondary colour tokens built on a calm violet.'], shots: [shot('neurotwin/system', 'The NeuroTwin problem and solution, the Inter type specimen, and the primary and secondary colour tokens.')] },
      { label: 'Landing', title: 'A calm first impression', body: ['The landing page introduces the product with a quiet, AI-forward identity: clear product messaging, a minimal SaaS layout and one focused call to action.'], shots: [shot('neurotwin/landing', 'The NeuroTwin landing page: “Your AI productivity twin, built around you.” beside a glowing orb.')] },
      { label: 'Onboarding', title: 'Personalised from the start', body: ['After signing in, people build a productivity profile, so the first dashboard they see is already shaped around them.'], shots: [shot('neurotwin/onboarding', 'NeuroTwin onboarding: the login screen, then the “Build your productivity profile” form.')] },
      { label: 'Dashboard', title: 'Understand your performance', body: ['The dashboard brings the day’s scores, a weekly performance chart and personalised insights onto one screen.'], shots: [shot('neurotwin/dashboard', 'The NeuroTwin dashboard with summary scores, a weekly performance bar chart and personalised insights.')] },
      { label: 'Daily rhythm', title: 'Measure, improve, repeat', body: ['Daily use is built around a loop: personalised insights, a daily check-in and a focused work session with a timer.'], shots: [shot('neurotwin/rhythm', 'Three NeuroTwin screens: personalised insights, the daily check-in and a 25-minute focus session.')] },
      { label: 'Settings', title: 'Personalised control', body: ['Settings keep the profile, preferences and appearance in one place, so the product adapts without getting in the way.'], shots: [shot('neurotwin/settings', 'NeuroTwin settings: profile details, preferences and appearance options.')] },
    ],
    outcome: { title: 'Designed for better focus. Built for better habits.', body: ['The full case study, with every screen, is on Behance.'] },
  },
  {
    slug: 'skillbridge',
    title: 'SkillBridge',
    kind: 'skill-swap platform case study',
    updated: '2026-12-22',
    tagline: 'A free peer-to-peer skill exchange: teach something you know, learn something you want, and no money changes hands.',
    intro: 'SkillBridge pairs people whose skills fit both ways, so each can teach what the other wants to learn. This is the second version: I audited the first build, rethought the product around a single idea, the swap, and rebuilt it full stack, with every rule that matters enforced by the database.',
    meta: [
      { label: 'Role', value: 'Product design and full-stack development' },
      { label: 'Year', value: '2026' },
      { label: 'Stack', value: 'React 19, TypeScript, Tailwind CSS 4, TanStack Query, Supabase' },
      { label: 'Status', value: 'Live' },
    ],
    link: { label: 'Visit the live app', href: 'https://skill-bridge-shin7806s-projects.vercel.app/' },
    cover: { base: '/projects/skillbridge', alt: 'SkillBridge landing page: “Teach what you know. Learn what you don’t.” with Get started free and a live count of members and skills.', widths: [720, 1440], width: 1440, height: 900 },
    motion: { base: '/work/skillbridge/motion', caption: 'Browsing the SkillBridge landing page, from the promise into the four-step demo.' },
    sections: [
      { label: 'Problem', title: 'It looked finished. The loop didn’t work.', body: ['An audit of the first build found that sign-up, profiles and chat worked, but the three things that make it an exchange did not: the Matches page listed profiles whatever their skills, there was no way to propose a swap to a person, and sessions could not be reached. Every rule lived in the browser.', 'The data showed the harder problem. Among the 17 members who had listed skills, only 3 of 136 possible pairs fitted both ways. Strict two-way matching on its own would show most people an empty page.'] },
      { label: 'Decisions', title: 'Make the swap the product', body: ['I rebuilt SkillBridge around one object: a swap, an agreement between two people with its own chat, sessions and progress. Everything else exists to get people into a swap or to keep one going.'], list: ['Two-way matches first, then one-way fits, labelled', 'An Asks board for specific requests', 'Chat only after a proposal is accepted', 'Vouches after a real session, instead of star ratings', 'No credits, no payments, no leaderboards', 'Bring your own meeting link instead of building video', 'Block, report and hide from the first release'] },
      { label: 'Landing', title: 'The whole idea in two lines', body: ['The page leads with the promise and one action. Underneath, a live count of members and skills comes straight from the database, so the first thing a visitor sees is real. The rest of the page explains the product with four short demos built from the app’s own components; they appear beside each feature below.'], shots: [shot('skillbridge/landing', 'The SkillBridge hero: “Teach what you know. Learn what you don’t.” with Get started free, How it works and a live member count.')] },
      { label: 'Matching', title: 'Two-way matches first', body: ['Matches are computed in Postgres from everyone’s teach and learn lists. People who fit both ways come first, with the exact skills shown; one-way fits are labelled “can teach you” or “wants your skill”, because one-way help is still free peer learning. Discover also has a directory by category and the Asks board.'], clip: { base: '/work/skillbridge/demo-match-clip', caption: 'Rohan teaches Photoshop and wants Python, so he rises to the top as a two-way match, with the swap laid out before anyone asks.', ratio: 1254 / 1126 } },
      { label: 'Swaps', title: 'One skill each way', body: ['A proposal is one skill in each direction and a short note. The other person accepts or declines, and there is only ever one open swap per pair. Once accepted, the swap becomes the home for everything the two of them do together.'], clip: { base: '/work/skillbridge/demo-propose-clip', caption: 'Asha opens Rohan’s profile, picks Python for Photoshop, adds a short note and sends it. Rohan accepts, and the swap is on.', ratio: 1254 / 1126 } },
      { label: 'Messages', title: 'Chat opens only after a yes', body: ['Every accepted swap gets a private conversation, visible only to its two members and delivered in realtime. Nobody can message you before you have said yes, which keeps unwanted contact out by design.'], clip: { base: '/work/skillbridge/demo-chat-clip', caption: 'The chat stays locked while the proposal is pending. Rohan accepts, it unlocks, and they agree to start on Saturday.', ratio: 1254 / 1126 } },
      { label: 'Sessions', title: 'The same moment in two timezones', body: ['Either person suggests a time and the other confirms or suggests another. Sessions are stored as an absolute instant and shown in each person’s own timezone, with a meeting link and a calendar file. After a completed session, the learner can vouch for their teacher.'], clip: { base: '/work/skillbridge/demo-schedule-clip', caption: 'Asha suggests 7 PM Saturday in Bengaluru. Rohan sees 1:30 PM in London, confirms, and it is added to the calendar.', ratio: 1254 / 1126 } },
      { label: 'Safety', title: 'The rules live in the database', body: ['Row level security covers every table, and anything with a business rule (proposing a swap, answering it, booking a session, vouching) runs as a Postgres function. The browser only ever holds the publishable key.', 'Members can hide from Discover, block, report or delete their account, and emails are never shown. A three-account end-to-end test runs matching, proposals, realtime chat, sessions, privacy and blocking through the same API the app uses.'], shots: [shot('skillbridge/safety', 'The SkillBridge safety section: email never shown, chat only after a yes, hide when you like, block and report, enforced by the database, delete everything.')] },
      { label: 'Accounts', title: 'In and set up in a few minutes', body: ['Sign up with email or Google, with the password rules shown as you type. Onboarding asks for at least one skill to teach and one to learn before you enter the app, so every match has something to work with.'], shots: [shot('skillbridge/signup', 'The SkillBridge sign-up screen: name, email, optional college, password rules and Continue with Google.'), shot('skillbridge/login', 'The SkillBridge log-in screen, with email, password and Continue with Google.')] },
      { label: 'What I took from it', title: 'Measure before you design', body: ['The most useful number in the project was not on any screen: 3 two-way pairs out of 136. It changed the matching design more than any mockup did, and it is why one-way matches and Asks exist. Auditing the live product and its data before redesigning saved building the wrong thing twice.'] },
    ],
    outcome: { title: 'A working exchange, end to end.', body: ['Version two is live. Matching, proposals, chat, sessions, vouches and the safety controls all work end to end, and each rule is enforced by Postgres rather than the browser. The first version’s tables were moved to a separate schema rather than dropped, so nothing was lost in the rebuild.', 'In November 2026, 18 members share 20 skills. The idea the plan leaves for later is swap circles, where A teaches B, B teaches C and C teaches A, once there is enough real usage to justify a three-way flow.'] },
  },
  {
    slug: 'logofolio',
    title: 'LogoFolio',
    kind: 'logo design collection',
    updated: '2026-12-22',
    tagline: 'A curated set of logo designs exploring typography, symbols and visual identity, with a focus on minimal, character-driven and conceptual marks.',
    intro: 'LogoFolio 2025, Collection I gathers identity work across four kinds of mark: anime logotypes, illustrated character marks, text logos and symbols.',
    meta: [
      { label: 'Role', value: 'Brand identity' },
      { label: 'Year', value: '2025' },
      { label: 'Collection', value: 'Collection I' },
      { label: 'Tools', value: 'Photoshop, Illustrator, Figma' },
    ],
    link: { label: 'View on Behance', href: 'https://www.behance.net/gallery/240883105/LogoFolio-2025-Collection-I' },
    cover: shot('logofolio/cover', 'LogoFolio 2025, Collection I: “Anime · Illustration · Minimal”.'),
    sections: [
      { label: 'Anime', title: 'Logotypes with a character', body: ['Name marks built around anime characters, where the lettering carries as much attitude as the artwork behind it.'], shots: [shot('logofolio/anime-1', 'Two anime logotypes: Obito and Kakashi.'), shot('logofolio/anime-2', 'Two anime logotypes: Arthyst and ShinChan.')] },
      { label: 'Illustration', title: 'From outline to colour', body: ['Character marks drawn twice: once as a clean outline, then fully coloured, so each works in a single colour as well as in full.'], shots: [shot('logofolio/illustration-1', 'An illustrated character mark shown as an outline and in colour.'), shot('logofolio/illustration-2', 'A second character mark shown as an outline and in colour.')] },
      { label: 'Text and symbols', title: 'Down to the essentials', body: ['Text logos, including one for an esports team, then a set of symbols reduced to a few confident shapes.'], shots: [shot('logofolio/text', 'Two text logos: “Text” and “B4R Esports”.'), shot('logofolio/symbols', 'Six minimal symbol marks in black on white.')] },
    ],
  },
];

export const storyBySlug = (slug?: string) => stories.find(story => story.slug === slug);
/** Page title and description of a story. */
export const storyMeta = (story: Story) => ({ title: `${story.title}: ${story.kind} — Dhruv Poddar`, description: story.tagline });
