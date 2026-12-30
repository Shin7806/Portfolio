# Professional portfolio

**Idea:** Dhruv designs products and works for a laminate business, so the portfolio is a laminate sample book. Each project is a strip with its own colour. The same colours carry the project sheets, the case studies and the index.

## Pages
- `/` Name and 3D sample book, widget board, the work (an index with a progress rail beside a deck of eight cards), résumé, toolkit, one poster per year, posters, and a contact card. The Playground has its own page only.
- `/work`, `/work/:slug`, `/resume` (with PDF), `/play`, `/play/:id`, `/posters`.

## Rules
- Project text says what is true and in use, in plain words. No AI is credited on NeuroTwin or LogoFolio, and Vesper is credited as designed by Dhruv and built with Claude.
- One typeface: Mona Sans. Names are huge and tight; the year numbers use its narrowest width.
- Colour carries the page, and each colour has a second one that glows into it. Words sit on the calm part of a gradient. One site colour at a time on the first and last screens.
- Margins: content lines up on `--edge`, the same line as the header. Coloured panels reach `--lip` past it, and words inside them start `--within` from their sides. Columns sit `--mid` apart (top of `src/styles/base.css`).
- Motion is soft and reacts to the visitor: gliding scroll, liquid under the cursor, buttons that fill from where you enter, pages that wash in like a wave, light and dark that sweep across as one smooth shape from the top right, pictures that fly into the page they open and back again. Page changes take about 0.7 of a second and never block a click. Settling words are for the biggest lines only.
- Back always returns to the same spot, whether it is the page's Back button, the browser's, or Escape in a poster.
- An icon with no words gets a small label on hover. It comes from its `aria-label`, or `data-tip` to say it differently (`data-tip=""` for none).
- The name on the home page keeps its exact length while its letters breathe, slowly. "Let's build something" holds still until the cursor is on it. Plain dark letters: no colours, outlines or bouncing.
- The Work and Playground pages open with a short coloured panel: the same space under the words as above them, and one still preview card on the right.
- Project pictures are the real clips and screens. No made-up covers.
- In a game, only what the player needs is close and in full colour. Scenery stays far back and faded.
- Games are lit 3D scenes or real-looking objects. Every streak answers with words and clean shapes (`src/games/cheer.ts`).
- No 3D shapes or stickers. The tattoo on the contact card is flat red, one connected flow from the top right corner, and stays inside the card.
- Each widget can be on the board once. Adding or removing one goes to it first when it is out of view, then pops it in or shrinks it away (`src/widgets/arrive.ts`).
- While the board is being changed, Reset and Done sit in a dark bar at the bottom of the window, like the header. In the side panel it stays inside the panel.
- Phones get their own sizes, not a shrunken desktop: smaller type, buttons and gaps, no progress bar in the work, and every game fits between the header and the menu.
- The toolkit gives each tool a keyword and one line. It lists no projects, so it never goes out of date.
- The résumé on the home page uses the short wording (`short` in `src/resume/data.ts`) in three clear levels, and folds behind "See more" on a phone. The résumé page and the PDF keep the full text.
- On a computer the years and the two poster rows slide sideways as you scroll; on phones and tablets they are swiped by hand. On phones the logo and light switch leave on the way down and return on the way up. The 2019 picture shows a tablet on purpose: Dhruv designed on one with 2 GB of RAM until 2024.
- The phone menu is icons only. Phones leave out what is already close by, such as the footer under the contact card.
- Corners nest: something inside a rounded block takes the block's radius minus the space between them.
- Anything a visitor changes gets one small note, with Undo when it can be undone.
- Everything a visitor changes is saved in their browser under `portfolio.v2`. Nothing is sent anywhere.
- The light follows daylight in Bengaluru unless the visitor picks light or dark.
- Reduced motion: no gliding, liquid or page slides; the cards become a plain list, the year row becomes a normal sideways scroll, the sample book holds still.

## Make it yours
| To change | Edit |
| --- | --- |
| Project text, order and colours | `src/data/projects.ts`, `src/data/sheets.ts` |
| Case studies | `src/data/work.ts` |
| Résumé and its PDF | `src/resume/data.ts` |
| Site colours | `inks` in `src/state/store.ts`, shades at the top of `src/styles/base.css`; the maths for a visitor's own colour is in `src/lib/colour.ts` |
| Work deck and index | `src/home/Work.tsx` |
| The name's movement | `wave` where `<Breathe>` is used in `src/home/Home.tsx` (0 holds still), reach in `src/ui/Breathe.tsx` |
| Anything on phones (up to 760 px wide) | `src/styles/phone.css`, which wins over the other style files |
| Toolkit | `src/data/tools.ts` (tools), `src/home/Toolkit.tsx` (the heap) |
| Liquid tattoo | `src/lib/sigil.ts` (the shape), `src/ui/Sigil.tsx` (speed and cursor) |
| Share card front and its QR code | `src/lib/card.ts`; the code holds the site's address, so replace it if that changes |
| Share card back (click the card to turn it) | `.share-back` in `src/styles/home.css` |
| Preview card on Work and Playground | `src/ui/Preview.tsx`; the project it shows is `newest` in `src/pages/WorkIndex.tsx` |
| Contact card | `src/home/Contact.tsx`, links in `src/data/content.ts` |
| Liquid gradient and pictures | `src/lib/liquid.ts`, `src/ui/Flow.tsx`, `src/ui/Ripple.tsx` |
| Header | `Nav` in `src/ui/Chrome.tsx` |
| Loading screen | markup and styles in `index.html`, timing in `src/lib/load.ts` |
| Page changes, Back, light and dark spread | `src/lib/move.ts`, wave and sweep in `src/lib/splash.ts`, `Turn` in `src/App.tsx`, the motion under "Moving between views" in `src/styles/base.css` |
| Cursor and icon labels | `src/ui/Pointer.tsx`; `data-cursor="Words"` on anything puts words in it, `data-cursor="drag"` shows arrows |
| Picture that flies between two pages | the same `data-shot="slug"` on both, inside `data-shot-in` |
| Poster viewer | `src/ui/PosterViewer.tsx`; any link inside `data-poster="id"` opens it in place |
| Scrollbar stops | any element with `data-mark="Name"` |
| Notes after an action | `say()` in `src/ui/say.tsx` |
| Which widgets a new visitor sees | `firstBoard` in `src/state/store.ts` |
| Add a widget | write a component in `src/widgets/parts.tsx`, add it to `kinds` there and to `WidgetKind` in `src/state/store.ts` |
| Music | `tracks` in `src/lib/music.ts` (played live, no audio files) |
| Year posters | `src/home/scenes.ts` (pictures), `src/home/Years.tsx` (colours and text) |
| 3D sample book | `src/fan/fan.ts` |
| Games and their targets | `src/games/`, `src/games/list.ts`, `targets` in `src/state/store.ts` |
| 3D stage, debris and shake shared by the games | `src/games/set.ts` |
| Posters in Poster Breaker | `order` in `src/games/Breaker.tsx`; pick ones close to the frame's shape |
| Films of the games in the menu (Duotone Studio's is drawn in `scripts/duotone-scene.js`) | `node scripts/film-games.mjs`, with the dev server running, after changing how a game looks |

## Going live
GitHub Pages publishes the newest branch named `redesign-YYYY-MM-DD`. Push to that branch to update the site. Delete it and the design on `main` is published again (`.github/workflows/deploy.yml`, the same file on both branches).

## Commands
`npm run dev -- --port 5191`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run preview`.
