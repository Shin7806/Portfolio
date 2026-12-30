import sizes from './work-images.json';

/** One image on a story page: <base>-<width>.(avif|webp) under public/. */
export type Shot = { base: string; alt: string; widths: [number, number]; width: number; height: number; caption?: string; phone?: boolean; small?: boolean };
/** One finished build in the tabbed example viewer. `live` opens on the page only after a click. */
export type Example = { id: string; name: string; from: string; body: string; facts: [string, string][]; live: string; shots: Shot[]; credit?: { text: string; label: string; href: string } };
/** A short muted clip shown beside a section's text (compact, not full width). `ratio` is width / height. */
/** `corner` moves the pause control when the clip's own controls sit top-right. */
export type Clip = { base: string; caption: string; ratio: number; corner?: 'top' | 'bottom' };
/** A two-column fact table inside a section (e.g. Part | What it does). */
export type Table = { columns: [string, string]; rows: [string, string][] };
export type Section = { label: string; title: string; body: string[]; list?: string[]; shots?: Shot[]; clip?: Clip; table?: Table; examples?: Example[]; side?: Shot };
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
  /** A second, quieter link, such as the source code. */
  source?: { label: string; href: string };
  cover: Shot;
  /** A short clip of the live product's main page, shown in place of the cover image. */
  motion?: { base: string; caption: string; ratio?: number };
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
/** Vesper images from scripts/vesper-media.mjs (720/1440 stills, 390/780 phone). */
const vs = (file: string, alt: string, phone = false): Shot => phone
  ? { base: `/work/vesper/${file}`, alt, widths: [390, 780], width: 780, height: 1688, phone }
  : { base: `/work/vesper/${file}`, alt, widths: [720, 1440], width: 1440, height: 720 };
const bench: Shot = { ...vs('workbench', 'The Vesper workbench: a part list on the left, the diaphragm picked out in the middle with its size and materials, and three sliders below.'), height: 810 };
/** rittai images from scripts/rittai-media.mjs (720/1440, or 640/1280 for the smaller originals). */
const rt = (file: string, alt: string, caption?: string, width = 1440, height = 810): Shot => ({ base: `/work/rittai/${file}`, alt, caption, widths: [width / 2, width], width, height });

export const stories: Story[] = [
  {
    slug: 'rs360',
    title: 'RS360',
    kind: 'commerce platform case study',
    updated: '2026-12-30',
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
      { label: 'Under the hood', title: 'A small stack, plus tools for the work behind the shop.', body: ['Alongside the storefront I built custom tools for catalogue imports, pricing, quotations and operations, with repeatable workflows for importing, matching and maintaining product data. One of them is a stock manager, which the team works with today.'] },
    ],
    outcome: { title: 'In use at RadheShyam.', body: ['When a customer asks for a catalogue, the team shares RS360. Quotations used to take a lot of time, and now they are made in the quotation tool. The same pages are the product reference for the company’s reels and new ideas.', 'What I’m proudest of is that a business that ran on printed books now has one place for its products, prices and quotations.'] },
  },
  {
    slug: 'rsgl',
    title: 'RSGL',
    kind: 'Radheshyam Greenlam’s laminate website and 3D room visualizer case study',
    updated: '2026-12-30',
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
    outcome: { title: 'Live in three days, and in use.', body: ['The team keeps its stock up to date here, makes quotations from the same catalogue, and opens the visualizer when a customer wants to see a shade in a room.', 'The site launched on 28 November 2026. Two weeks later the first visualizer, one shade on four rooms, was replaced by the one above.'] },
  },
  {
    slug: 'linknest',
    title: 'LinkNest',
    kind: 'video bookmarking app case study',
    updated: '2026-12-30',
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
    outcome: { title: 'My first open-source project.', body: ['It started with my own problem: videos saved in too many places, and no way to keep the one moment I wanted from each. LinkNest 1.0 went live on 2 December 2026, free and MIT licensed. Anyone can open it and look around a sample library of Blender’s open films before saving anything of their own.', 'Building it without a server meant designing for the hard parts in the open: backups people actually make, imports that can be undone, and copy that says exactly where the data is.'] },
  },
  {
    slug: 'vesper',
    title: 'Vesper',
    kind: '3D concept speaker in Blender and three.js',
    updated: '2026-12-30',
    tagline: 'A concept speaker that plays to one person and leaves the rest of the table quiet. Modelled in Blender, then brought to the browser, where you can take it apart.',
    intro: 'You want music. The person across the table wants quiet. Headphones shut you off, and a speaker fills the room. For a while I’d been imagining something in between: a beautiful object that builds the sound around you and disturbs no one else. Vesper is that idea, modelled down to the screws.',
    stats: [
      { value: '37', label: 'components, each one modelled' },
      { value: '24', label: 'emitters that aim the sound' },
      { value: '8', label: 'chapters, told as one evening' },
      { value: '2 weeks', label: 'from first version to final rebuild' },
    ],
    meta: [
      { label: 'Role', value: 'Concept, product design and direction, built with Claude' },
      { label: 'Year', value: '2026' },
      { label: 'Tools', value: 'Blender, Python, three.js, GLSL, React, Web Audio, Figma' },
      { label: 'Status', value: 'Self-initiated concept, live to explore' },
    ],
    link: { label: 'Explore Vesper', href: 'https://vesper-01.vercel.app/' },
    cover: vs('dusk', 'Vesper at dusk: a dark ring between two curved porcelain shells, standing on still water in front of its own name.'),
    motion: { base: '/work/vesper/motion', caption: 'Vesper from dusk to night: the shells open, the ring comes apart, sound crosses the water, and the object turns into a drawing.', ratio: 16 / 9 },
    sections: [
      { label: 'The object', title: 'Open to listen. Close for quiet.', body: ['Two porcelain shells hang on hinges around a ring. Open them and Vesper is listening. Close them and it’s off. The shape itself tells you which.'], shots: [vs('folds', 'Close-up of the ring: fine titanium folds glowing amber beside the edge of a porcelain shell.'), vs('hinge', 'Close-up of the hinge where a porcelain shell meets the dark metal base.')] },
      { label: 'Inside', title: 'Nothing in there is a prop', body: ['I wanted it to hold up when you open it. The circuit boards, magnets, battery cells and threaded screws are all modelled in real measurements, and every one can be pulled out and looked at.'], clip: { base: '/work/vesper/apart-clip', caption: 'All 37 components separating, then closing again.', ratio: 1000 / 560 }, table: { columns: ['Part', 'Detail'], rows: [
        ['Diaphragm', '120 folds of titanium, coloured by heat from straw to blue'],
        ['Voice coil', '27 turns of wire'],
        ['Base', 'Battery cells, main board, ballast and a dial'],
        ['Size', '269.8 × 265.9 × 105.6 mm'],
      ] }, shots: [vs('exploded', 'Vesper fully apart above the water: the rings in a row, one shell split into layers, and the base opened up below.')] },
      { label: 'The story', title: 'One scroll is one evening', body: ['Vesper means evening, so the sun runs the page. It starts just below the horizon and ends in full night, and the light, the colours and the stars all follow it.'], shots: [vs('dusk', 'The opening at dusk, with a pink horizon behind the VESPER wordmark.'), vs('night', 'The closing at night: the ring glows amber against a deep blue sky.')] },
      { label: 'Sound', title: 'Sound you can see', body: ['How do you show quiet? Drag a listener across the water and the beam follows, with the loudness worked out for everyone else at the table. The bells you hear are made live in the browser, and each note sends a ripple out from the base.'], clip: { base: '/work/vesper/waves-clip', caption: 'Each note crosses the water as one thin wave.', ratio: 1000 / 560 }, shots: [vs('field', 'The sound field at night: one bright beam reaches the listener while the paths to everyone else stay dim.')] },
      { label: 'Workbench', title: 'Then it’s yours to take apart', body: ['At the end you get the controls: turn it, slice through it, change the hour, inspect any part or save a picture. The first version was hard to use, so I simplified it.'], shots: [bench], table: { columns: ['First version', 'Now'], rows: [
        ['Controls that looked like knobs', 'Three sliders that show what they do: rings spreading apart, a cut line and a strip of sky'],
        ['All 37 parts in one long list', 'Three menus: ring, shells and base. Point at a part and its menu opens.'],
      ] } },
      { label: 'Making it', title: 'From a rough idea to porcelain', body: ['The model is built by scripts in real measurements, so one command rebuilds everything from the screws to the web files. Glaze, machined metal and heat colour are calculated rather than painted on, which keeps them sharp up close.'], table: { columns: ['Step', 'How'], rows: [
        ['First ideas', 'ChatGPT, to talk the concept through and get it started'],
        ['Model and rebuild', 'Blender and Python, working with Claude'],
        ['Design tweaks', 'Figma'],
        ['Interface', 'React, with components chosen through my own UI library skill'],
        ['Real-time 3D', 'three.js and custom shaders'],
      ] }, shots: [vs('drawing', 'Vesper as a fine ink line drawing on pale grey, made live from the 3D scene.'), vs('making', 'One Vesper split into bands of clay, soft shadow and rainbow-coloured surface directions.')] },
      { label: 'Hardest part', title: 'Making all that detail run', body: ['The model was the hardest part, and getting it light enough for a browser came right behind.'], table: { columns: ['Problem', 'Fix'], rows: [
        ['Too heavy for phones', 'A second model with less than half the triangles: 3.9 MB instead of 6.9 MB'],
        ['Different graphics cards', 'It times each frame, then adjusts detail to stay smooth'],
        ['Saving a picture froze the page for about 7 seconds', 'Moved to the background. It now takes 1 to 1.5 seconds.'],
        ['Text got lost in the sunset', 'Every line was measured against the live picture and the shading adjusted'],
      ] } },
      { label: 'Mobile', title: 'The whole evening, on a phone', body: ['Every chapter and the full workbench fit a small screen, using the lighter model.'], shots: [vs('mobile-opening', 'Vesper on a phone: the opening at dusk with “Take it apart” and “Turn on sound”.', true), vs('mobile-inside', 'Vesper on a phone: the shells open and the ring turned to the side.', true), vs('mobile-field', 'Vesper on a phone: “Move the listener”, with loudness figures around the beam.', true), vs('mobile-workbench', 'Vesper on a phone: the workbench with its three sliders.', true)] },
    ],
    outcome: { title: 'A concept, and a clear one.', body: ['Vesper hasn’t been manufactured, and private sound from an object this size hasn’t been tested. What’s real is the design, the model and the site, all live to explore.', 'It answers a curiosity more than a business problem: can something that only existed in my head become an object anyone can turn around? The idea and the design are mine. I described it piece by piece, and Claude wrote the code that models it.', 'Next, I’d make it simpler still. It looks futuristic, but the idea is an easy one: your music, only for you.'] },
  },
  {
    slug: 'rittai',
    title: 'rittai',
    kind: 'blueprint and picture to 3D web page tool',
    updated: '2026-12-30',
    tagline: 'Give Claude Code a blueprint or a picture of an object. Get a 3D page where it turns, comes apart and goes back together.',
    intro: 'A blueprint is flat. So is a photo. Showing the object in 3D normally takes modelling skills and a lot of time. I wanted it to take one message: send a picture, get an interactive page, and keep the object’s own art style. That became rittai (立体, Japanese for “solid”), a free skill for Claude Code.',
    meta: [
      { label: 'Credit', value: 'Made by Dhruv Poddar, with Claude Code' },
      { label: 'Date', value: 'December 2026' },
      { label: 'Tools', value: 'Claude Code, Three.js, Vite, Python with OpenCV, Playwright' },
      { label: 'Status', value: 'Version 1.0.2, open source (MIT)' },
    ],
    link: { label: 'Open the guide', href: 'https://shin7806.github.io/rittai/' },
    source: { label: 'GitHub', href: 'https://github.com/Shin7806/rittai' },
    cover: rt('truck', 'The finished wooden log truck in 3D: a red cab, pale wood and a stack of brown logs, standing on a workbench.'),
    motion: { base: '/work/rittai/motion', caption: 'The log truck starts in pieces and puts itself together, part by part.', ratio: 16 / 9 },
    sections: [
      { label: 'How it works', title: 'You approve it before it’s built', body: ['My part was the idea, the direction and the quality bar. The rule I cared about most: nothing gets built until you’ve seen every side and said yes.'], table: { columns: ['Step', 'What happens'], rows: [
        ['Send', 'One message with a blueprint or a picture'],
        ['Measure', 'It measures the picture and names every part'],
        ['Approve', 'You check one sheet that shows all sides'],
        ['Build and test', 'It builds the object from parts in code, then tests it against your picture'],
      ] }, shots: [rt('blueprint-views', 'The log truck blueprint: side, front and top views in white lines on blue, with sizes and a parts list.', 'The blueprint'), rt('truck', 'The finished log truck in 3D, built from that blueprint.', 'The result')] },
      { label: 'Examples', title: 'Pick one and take it apart', body: ['Four finished builds. Click through the pictures, or open one in 3D right here.'], examples: [
        { id: 'truck', name: 'Log truck', from: 'From a blueprint', body: 'The sheet had three views, 13 sizes and eight steps. rittai also caught a mistake on it: the 8 mm axle couldn’t fit, so it used 5 mm.', facts: [['Parts', '39'], ['Outline match', '99.998% with the blueprint’s side view']], live: 'https://shin7806.github.io/rittai/examples/log-truck.html', shots: [
          rt('truck', 'The log truck finished and standing on a workbench.', 'Finished'), { ...rt('blueprint', 'The full log truck blueprint with three views, a parts list and eight building steps.', 'Blueprint'), height: 1056 }, rt('steps', 'Step 6 of 8: the truck half built, with the bonnet going on in front of the cab.', 'Step by step'), rt('truck-apart', 'The log truck taken apart, with every part floating and named.', 'Apart'), rt('sizes', 'The log truck in a dark studio with its written sizes drawn on it.', 'Sizes')] },
        { id: 'katanas', name: 'Three katanas', from: 'From one picture', body: 'Zoro’s swords from One Piece. Each one opens with its own story card, and the scene switches between a night dojo and a dark studio.', facts: [['Parts', '48, plus one rope'], ['Outline match', '99.989%, from the picture’s own angle']], live: 'https://shin7806.github.io/rittai/examples/katanas.html', credit: { text: 'Reference picture:', label: 'Rolimons', href: 'https://www.rolimons.com/item/127789079141727' }, shots: [
          rt('dojo', 'Three crossed katanas tied with rope, in front of a round window in a night dojo.', 'Night dojo'), { base: '/work/rittai/katanas-reference', alt: 'Reference picture: three crossed katanas tied with rope, on a plain purple background.', caption: 'Reference', widths: [210, 420], width: 420, height: 420, small: true }, rt('open', 'The three swords side by side, each with a story card beside it.', 'Stories'), rt('apart', 'One katana taken apart, with the blade, guard, grip and scabbard named.', 'Apart'), rt('rope', 'The rope coming off the swords in one long piece.', 'Rope')] },
        { id: 'caldera', name: 'Caldera', from: 'An original bike', body: 'My own battle bike, inspired by Flame Kaiser from Idaten Jump. It has its own crest, a rider and a riding showcase.', facts: [['Part groups', '15'], ['Outline match', '99.98% with its own approved side drawing']], live: 'https://shin7806.github.io/rittai/examples/caldera.html', shots: [
          rt('caldera', 'Caldera and its rider on a volcano trail at sunset.', 'With rider'), rt('caldera-apart', 'Caldera taken apart into named groups in front of a volcano.', 'Apart'), rt('caldera-crest', 'The hexagon Caldera crest up close: a cut-open volcano with three embers.', 'Crest', 1280, 720)] },
        { id: 'tsubame', name: 'Tsubame', from: 'An original flight rig', body: 'Inspired by the ODM gear from Attack on Titan. The same rig in four views: assembled, in its trunk, sorted by material and in flight.', facts: [['Views', '4'], ['Outline match', 'None. It’s an own design, so there’s no picture to match']], live: 'https://shin7806.github.io/rittai/examples/tsubame.html', shots: [
          rt('tsubame', 'The Tsubame flight rig on a pale figure, with every part named.', 'Assembled', 1280, 764), rt('tsubame-case', 'The rig packed into an open travel trunk, each part in its own bed.', 'In its trunk', 1280, 764), rt('tsubame-materials', 'The same parts sorted by material on six stands.', 'By material', 1280, 764), rt('tsubame-flight', 'A dark figure swinging between towers with the rig at sunset.', 'In flight', 1280, 764)] },
      ] },
      { label: 'Feedback', title: 'The first katanas weren’t good enough', body: ['I kept sending them back until they felt right. These are the notes that changed them most.'], table: { columns: ['First version', 'After my feedback'], rows: [
        ['No gloss or texture, and morphed shapes', 'Rebuilt with clean shapes and proper highlights'],
        ['The middle sword was a bare blade', 'It sits in a white cover, like in the picture'],
        ['The rope', 'Now comes off as one full rope'],
        ['The studio and buttons', 'A darker studio with a vignette, and curved frosted glass buttons'],
      ] } },
      { label: 'The limit', title: 'Great with objects, weak with hands', body: ['I tried characters too. Hands, faces and loose cloth were weak, so I aimed rittai at objects and blueprints instead.'], side: rt('nao', 'Nao, a test character with purple hair and a green coat, holding up a lantern at dusk.', 'Nao, the character test. The front matches the drawing, but the hands stay one simple shape.', 1280, 720) },
      { label: 'Measured', title: 'What the numbers mean', body: ['A match compares the outline from one angle. It doesn’t say the whole model is that accurate.'], table: { columns: ['Compared', 'Outline match'], rows: [
        ['Log truck, side view', '99.998% with the blueprint'],
        ['Log truck, other drawn sides', '99.4% to 99.6%, at most 0.8 mm off'],
        ['Katanas', '99.989% with the picture'],
        ['Caldera', '99.98% with its approved side drawing. A stricter side check gave 96.5%, below the 99% target.'],
        ['Speed at 1920 × 1080', '136 to 145 frames a second on an RTX 3050 laptop, 56 to 130 on a built-in Intel chip'],
      ] } },
    ],
    outcome: { title: 'Free for anyone to use.', body: ['rittai is out with five live examples and an interactive guide. What you get is one HTML file that opens with a double click. There’s no AI mesh generator behind it: the 3D is built from parts in code.', 'It was inspired by dotta-experiments and img2threejs.'] },
  },
  {
    slug: 'skillbridge',
    title: 'SkillBridge',
    kind: 'skill-swap platform case study',
    updated: '2026-12-30',
    tagline: 'A free peer-to-peer skill exchange: teach something you know, learn something you want, and no money changes hands.',
    intro: 'SkillBridge pairs people whose skills fit both ways, so each can teach what the other wants to learn. This is the second version: I audited the first build, rethought the product around a single idea, the swap, and rebuilt it full stack, with every rule that matters enforced by the database.',
    meta: [
      { label: 'Role', value: 'Product design and full-stack development' },
      { label: 'Year', value: '2026' },
      { label: 'Stack', value: 'React 19, TypeScript, Tailwind CSS 4, TanStack Query, Supabase' },
      { label: 'Status', value: 'College project, live' },
    ],
    link: { label: 'Visit the live app', href: 'https://the-skillbridge.vercel.app/' },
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
    slug: 'neurotwin',
    title: 'NeuroTwin',
    kind: 'AI productivity app case study',
    updated: '2026-12-30',
    tagline: 'A productivity app design that brings sleep, focus and habits onto one screen, with a daily check-in and a focus timer. Every element was drawn by hand in Figma, without AI.',
    intro: 'NeuroTwin is a product design case study. I took it through the full cycle, from research to high-fidelity UI and a design system, covering onboarding, the dashboard, the productivity tools and settings. The product idea uses AI; the design work did not. I drew every element from scratch in Figma.',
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
    outcome: { title: 'Designed for better focus. Built for better habits.', body: ['NeuroTwin is a design, not a working app. The full case study, with every screen, is on Behance.'] },
  },
  {
    slug: 'logofolio',
    title: 'LogoFolio',
    kind: 'logo design collection',
    updated: '2026-12-30',
    tagline: 'Logos for real people and companies who use them: lettering, characters and symbols, each drawn from scratch without AI.',
    intro: 'LogoFolio 2025, Collection I gathers identity work across four kinds of mark: anime logotypes, illustrated character marks, text logos and symbols.',
    meta: [
      { label: 'Role', value: 'Brand identity' },
      { label: 'Year', value: '2025' },
      { label: 'Collection', value: 'Collection I' },
      { label: 'Tools', value: 'Photoshop, Illustrator, Figma' },
    ],
    link: { label: 'View on Behance', href: 'https://www.behance.net/gallery/240883105/LogoFolio-2025-Collection-I' },
    cover: { base: '/projects/logofolio-banner', alt: 'LogoFolio, Collection 1, 2025: Anime, Illustration, Minimal.', widths: [720, 1440], width: 1440, height: 900 },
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
