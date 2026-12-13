# Game Shelf

A cozy, **100% offline-first** collection of 21 calm touchscreen word, logic, tabletop, story, and sanctuary games—crafted with Microsoft Surface tablets, flights, and unhurried afternoons in mind.

**Live App:** [https://markdonehoo.github.io/game-shelf/](https://markdonehoo.github.io/game-shelf/)

---

## Core Design Principles

- **Zero Timers, Zero Ads, Zero Guilt:** No countdown stress, no paywalls, and no real-time decay penalties. Virtual pets and windowsill plants stay patient and happy whether you check in five times a day or once a month.
- **100% Offline Progressive Web App (PWA):** All fonts (`Fraunces` & `Plus Jakarta Sans`), SVG artwork, maps, lexicons, story trees, and solver-verified puzzle packs are bundled locally and precached by a Workbox service worker—zero external API calls required.
- **Surface Touchscreen & Keyboard Friendly:** Generous touch targets, drag-to-paint and pointer-stylus support, smart one-tap card moves, a global **Large Text** toggle in the top bar, and full physical keyboard shortcuts.
- **Automatic Local Persistence & Organized Shelves:** Every active board, note, sketchbook, and completed milestone is saved automatically in `localStorage`—organized across **5 wooden shelves** (*Wordplay*, *Logic & Cards*, *Stories & History*, *Cozy Sims*, and *Party*) with `★` pinned Favorites, a *Continue Playing* top shelf, and clickable mood/theme filter tags.

---

## What's on The Shelf (21 Playable Boxes)

| # | Game | Genre / Style | Highlights |
| :- | :--- | :--- | :--- |
| 1 | **Word Hive** | 7-Letter Honeycomb | Curated pangram puzzles, rank ladder, hints & offline dictionary |
| 2 | **Wavelength** | Spectrum Party Dial | 140 family-friendly spectrum prompts, draggable SVG dial & privacy shutter |
| 3 | **Chrono-Line: US History** | Timeline Builder | 160 verified US History events (1607–2024), Relaxed, Classic & Pass-the-Device Co-Op |
| 4 | **Tea-Time Whodunit** | Cozy Logic Mysteries | 36 solver-verified Murdle-style deduction grids across 3 difficulty tiers |
| 5 | **Cryptogram Postcards** | Quote Cipher | 66 history, literature & wit quotes on derangement ciphers + collectible vintage postcards |
| 6 | **Postmark USA** | Offline Map & Clue Guesser | Self-contained 50-state SVG map with Northeast callout pills, 65 rounds & Travel Passport |
| 7 | **Folding Story** | Pass-the-Device Storytelling | Exquisite-corpse collaborative story builder with 48 prompts & Storybook Archive |
| 8 | **Cozy Mini Crosswords** | 5×5 & 7×7 Crosswords | 36 validated themed minis across US History, Classic Lit & British Culture, and Wordplay |
| 9 | **Telephone Sketchbook** | Draw & Guess Party Chain | Surface Pen / touch HTML5 canvas, privacy curtains, comic-strip reveal & saved albums |
| 10 | **Parlor Solitaire** | Klondike & Spider | Draw 1/3 & 1/2/4-Suit Spider, 4-Color Deck toggle, One-Tap Smart Move & winnable deals |
| 11 | **Cozy Sudoku** | 9×9 Logic & 3×3 Notes | Fixed 3×3 pencil-mark grid, unmistakable Pen/Pencil modes, smart highlights & gentle hints |
| 12 | **Connections** | 4×4 Word Grouping | 44 curated boards across 4 packs, Relaxed & Classic modes, "One away!" & two-stage hints |
| 13 | **Pocket Menagerie** | Zero-Guilt Virtual Pets | 4 hybrid critters, daily mood cravings, clover foraging, rhythm tricks & adult keepsakes |
| 14 | **Quilt Grid** | Cozy Nonograms / Picross | 36 uniquely solvable 5×5, 8×8 & 10×10 puzzles that bloom into a stitched Quilt Gallery |
| 15 | **The Country Estate** | Regency Interactive Fiction | 48-scene Austen-inspired manor weekend with Wit/Charm/Curiosity & 6 distinct endings |
| 16 | **Crossroads of History** | US History Adventures | 3 branching eras (1776 Philadelphia, 1869 Express, 1893 World's Fair) + Real History Notes |
| 17 | **The Corner Bookshop** | Cozy Shopkeeper RPG | Curate daily book displays & brewed teas for 16 villagers + 8 perk-granting SVG shop upgrades |
| 18 | **Windowsill Botanist** | Sunny Plant Sanctuary | Turn-based sun cycles, discoverable species recipes, adjacent bee hybrids & 3-star blooms |
| 19 | **The Scenic Express** | Cozy Train Travelogue | 3 parallax routes, live window wildlife spotting, passenger favors & Golden Pullman Seals |
| 20 | **Packing for the Trip** | Rule Deduction (Green Glass Door) | 27 spelling & semantic rules across 1,050+ tagged everyday nouns + Traveler's Rulebook |
| 21 | **The Season's Gambit** | Illustrated Regency Text Adventure | Live syntax-highlighted parser, 10 SVG rooms, 2d6 society dice, 3 storylines & 9 endings |

---

## Installing Offline on a Microsoft Surface (or Any Tablet / Phone)

1. Open **[https://markdonehoo.github.io/game-shelf/](https://markdonehoo.github.io/game-shelf/)** in **Microsoft Edge** or **Chrome** while on Wi-Fi.
2. Tap the **Install App** icon in the address bar (or open the browser menu `⋯` → **Apps** → **Install Game Shelf**).
3. Pin it to the Start menu or taskbar—once opened once, all 21 games work completely offline in Airplane Mode. Whenever you open the app on Wi-Fi later, updates download automatically in the background.

---

## Local Development

### Prerequisites
- **Node.js** 20+ and **npm**

### Commands

```bash
# Install dependencies
npm install

# Start local dev server (http://localhost:5173)
npm run dev

# Type-check and build production PWA bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

### Offline Content Generation & Validation Scripts

All puzzle packs and branching story graphs are pre-generated and committed under `src/games/<game-id>/data/`, backed by deterministic generator and verification scripts in `scripts/`:

- `node scripts/build-whodunit-cases.mjs` — Generates & verifies 36 uniquely solvable logic mysteries.
- `node scripts/build-us-map.mjs` — Compiles the offline Albers-USA 50-state SVG paths.
- `node scripts/solve-mini-crosswords.mjs` & `node scripts/assemble-mini-crosswords.mjs` — Solves & validates all 36 5×5 and 7×7 mini crosswords.
- `node scripts/find-solitaire-seeds.mjs` — Verifies solvable Klondike deals.
- `node scripts/generate-sudoku-puzzles.mjs` — Generates, human-grades, and uniqueness-verifies 64 symmetric Sudokus.
- `node scripts/build-connections-puzzles.mjs` — Validates all 44 Connections boards.
- `node scripts/build-quilt-puzzles.mjs` — Verifies strict uniqueness and line-solvability of all 36 Nonogram quilt squares.
- `node scripts/build-country-estate-story.mjs` — Validates DAG reachability across all 48 Regency scenes and 6 endings.
- `node scripts/build-crossroads-stories.mjs` — Validates all 3 US History scenarios (48 scenes, 12 endings).
- `node scripts/build-bookshop-data.mjs` — Validates the 16-villager, 48-visit Corner Bookshop catalog.
- `node scripts/build-scenic-express-data.mjs` — Builds & validates the 3 train routes, 27 stops, and 42 passenger vignettes.
- `node scripts/build-packing-dictionary.mjs` — Builds & validates the 1,056-entry tagged everyday noun dictionary.

---

## Adding a New Game to The Shelf

Every game is a self-contained module under `src/games/<game-id>/` implementing `GameDefinition` (`src/types/game.ts`):

1. Create `src/games/<game-id>/index.tsx` exporting a `GameDefinition` object (`id`, `title`, `subtitle`, `description`, `status: 'playable'`, `accent`, `tags`, optional `category` & `filterTags`, `Artwork`, `Component`, and optional `getCardMeta`).
2. Add your exported game definition to `GAME_REGISTRY` in `src/games/gameRegistry.ts` (and optionally fine-tune its shelf placement in `src/games/shelfCatalog.ts`).
3. Run `npm run build`—the Home Shelf automatically renders its box cover, accent spine, live progress badge, and offline PWA cache!

---

## Tech Stack

- **UI:** React 19 + TypeScript 5.8
- **Styling:** Tailwind CSS v4 + self-hosted `@fontsource/fraunces` & `@fontsource/plus-jakarta-sans`
- **Icons & Art:** `lucide-react` + custom inline SVG illustrations
- **Bundler & Offline PWA:** Vite 6 + `vite-plugin-pwa` (Workbox `generateSW`)
- **Deployment:** GitHub Actions (`.github/workflows/deploy-pages.yml`) → GitHub Pages
