# Pokémon Type Quiz ⚡

A retro, Pokédex-style quiz game for the browser. No framework, no build step: plain HTML, CSS and JavaScript.

**Games** (all with a Pokédex-screen animation on the menu)

| Game | What you do |
|---|---|
| 🔴 Guess the types | Pick the 1–2 types of any of the 1025 Pokémon |
| ❔ Who's that Pokémon? | Name it from its silhouette |
| 🎮 Classic Gen 1 | Guess types of the original 151, drawn as 16-bit sprites |
| 🔊 Who's that cry? | Name the Pokémon (any of the 1025) from its cry |
| 🧬 Evolution chain | Who evolves into who? |
| 🃏 Memory match | 8 or 12 pairs of Gen 1 sprites |
| 📅 Pokédle | One mystery Pokémon per day, 8 guesses |

Quiz games run as **10 questions, 20 questions or Survival** (one miss ends the run). Everything you identify fills your
personal **Pokédex** (Bronze / Silver / Gold mastery per Pokémon) and your **trainer card**. The Pokédex screen has a
colour and a monochrome (Game Boy green) mode.

**Special appearances** (Types and Classic games): about 1 in 20 Pokémon shows up **shiny** (real shiny artwork / sprite,
sparkles, ★ tag, saved as a ★ in your Pokédex and counted on your trainer card). **Legendary and mythical** Pokémon get an
entrance of their own: night sky, rotating golden rays, aura, screen shake, golden burst, their cry and a fanfare. Poke any
Pokémon 6 times for the shiny easter egg. Change the odds with `SHINY_ODDS` in `js/config.js` (0 turns shinies off).

## Run it

```bash
# 1. just open index.html in a browser (works straight from the folder), or
# 2. serve the folder:
python3 -m http.server 8000        # then open http://localhost:8000     (same as: npm start)
```

Nothing is loaded from the internet: images, cries, fonts and data all live in this folder.

## Project layout

```
pokemon-quiz/
├─ index.html              page markup + the list of CSS/JS files to load (ORDER MATTERS, main.js last)
├─ css/                    one file per area, loaded in the order listed in index.html
│  ├─ fonts.css            @font-face for the two self-hosted fonts
│  ├─ loader.css           spinning Poké Ball shown while loading
│  ├─ base.css             colour variables + themes, page background, buttons, cards, Poké Ball sprite variables
│  ├─ title-screen.css  game.css  results.css  pokedex-view.css  overlays.css  transitions.css
│  ├─ pokedle.css  memory.css  trainer-card.css
│  ├─ pokedex-menu.css     the Pokédex device on the menu (screen, LCD, D-pad, list, options, phone layout)
│  ├─ scenes.css           animations shown on the Pokédex screen
│  └─ accessibility.css    animations-off setting + prefers-reduced-motion (keep last)
├─ js/                     plain scripts that share one scope; loaded in this order:
│  ├─ config.js            ★ WHERE FILES LIVE: the ASSET paths for artwork, sprites and cries
│  ├─ util.js  data.js     helpers · Pokémon data, type colours, ranks
│  ├─ storage.js           localStorage: settings, Pokédex progress, best scores, trainer card
│  ├─ audio.js             sound effects + cries
│  ├─ ui.js                screens, dialogue box, transitions, particles, settings panel
│  ├─ menu.js  scenes.js   the Pokédex menu · the animated scene of each game
│  ├─ effects.js           shiny sparkles + the legendary entrance
│  ├─ quiz.js              the quiz engine (types / silhouette / classic / cry / evolution) + easter egg
│  ├─ leaderboard.js       optional online leaderboard (pluggable backend)
│  ├─ results.js           results screen
│  ├─ pokedle.js  memory.js  pokedex.js (Pokédex view + trainer card)
│  └─ main.js              wiring and start-up (must be last)
├─ data/
│  ├─ pokemon.json         name, types, generation, evolves-from, height, weight for #1-#1025
│  ├─ pokemon.js           the same data as a script (so the page also works from file://)
│  └─ sfx.js               sound-effect note data
├─ assets/
│  ├─ artwork/0001.webp … 1025.webp    150 px official artwork          (all 1025)
│  ├─ artwork_shiny/…                  the same, shiny version          (all 1025)
│  ├─ sprites/0001.png  … 0151.png     16-bit FireRed/LeafGreen sprites (Gen 1)
│  ├─ sprites_shiny/…                  the same, shiny version          (Gen 1)
│  ├─ cries/0001.wav    … 1025.wav     cries, 8-bit 11 kHz mono         (all 1025, ~14 MB)
│  ├─ balls/                           Poké / Great / Ultra / Master Ball sprites
│  └─ fonts/                           Press Start 2P and VT323 (woff2) + their licences
├─ scripts/                Python tools (see below)
├─ tests/                  smoke.test.js (jsdom) and browser-check.py (real Chromium)
└─ .github/workflows/      CI (validate + tests) and GitHub Pages deployment
```

### Where the images and cries are referenced
* **Images and cries:** only through `ASSET` in `js/config.js` (`ASSET.art(25)` → `assets/artwork/0025.webp`,
  `ASSET.spr(25)` → `assets/sprites/0025.png`, `ASSET.cry(25)` → `assets/cries/0025.wav`, plus `ASSET.artS` / `ASSET.sprS` for the shiny folders). File names are the National Dex
  number padded to 4 digits. To move a folder, change `ASSET_BASE` / the paths there.
* **CSS images and fonts:** `url(...)` in `css/base.css` (Poké Ball sprites) and `css/fonts.css`, relative to the CSS file.
* **Data:** `<script src="data/…">` tags in `index.html`.

`npm run validate` checks every one of these references and every asset file (see Scripts).

## Scripts (Python 3, `pip install -r requirements.txt`)

| Command | What it does |
|---|---|
| `python3 scripts/fetch-assets.py [--only artwork\|artwork_shiny\|sprites\|sprites_shiny\|cries] [--range 1-151] [--normalize]` | Downloads/converts the images and cries into `assets/` (`--normalize` evens out the cry volume). Skips valid files, re-downloads missing or corrupt ones, writes atomically. Needs `ffmpeg` for cries. |
| `python3 scripts/build-data.py` | Rebuilds `data/pokemon.json` and `data/pokemon.js` (incl. legendary / mythical) from PokéAPI. |
| `python3 scripts/build-sfx.py` | Rebuilds `data/sfx.js` from Pokémon Emerald's sound-effect MIDI files (+ the hand-written legendary fanfare). |
| `python3 scripts/validate-assets.py` | Every artwork/sprite/cry/font/data file exists and is readable. |
| `python3 scripts/check-css.py` | No CSS class is styled by two files in a way that makes them fight (this once hid the Poké Ball's bottom half). |
| `python3 scripts/check-references.py` | Every file referenced by `index.html`/CSS/JS exists, every JS/CSS file is loaded, every `$("id")` has an element. |
| `python3 scripts/bundle-single-file.py` | Writes `dist/pokemon-quiz-single-file.html`: one ~40 MB file with everything embedded (too big for a claude.ai Artifact, fine for normal hosting). |

## Tests

```bash
npm install                      # jsdom, for the first test
npm test                         # clicks through every game/screen in a simulated browser (about 200 checks)
npm run test:browser             # real Chromium (pip install playwright && playwright install chromium):
                                 #   loads from file:// AND http, fails on any console error or missing file,
                                 #   decodes every artwork, shiny and cry, checks the CSS, the legendary/shiny entrance, plays every game
node tests/smoke.test.js dist/pokemon-quiz-single-file.html     # same test on the one-file build
```

## Controls

On the Pokédex menu: click a game, then a blue option button (10 / 20 / 💀 Survival, 8 / 12 pairs, GO). Or use the keyboard
/ on-screen D-pad: ↑↓ choose the game, ←→ choose the option, Enter or the **A** button starts it. **Mono / Color** switches the
screen. The settings button (⚙) has sound, animations, theme and screen options.

## Saved data
Everything is stored in the browser's `localStorage` on this device: `st` (settings), `pdx` (Pokédex), `best` (personal
bests), `tc` (trainer card), `dle` (today's Pokédle). Clearing site data resets them.

## Online leaderboard (optional)
The results screen compares you with other players when a backend is available. With none, it shows your personal best.
A backend is one object with one function (see `js/leaderboard.js`):

```js
window.LB_BACKEND = {
  async submit(play) {           // play = { n: questions (0 = survival), m: game id, p: score, t: timestamp }
    // store it, then return everybody's plays:
    return { uid: "this-player-id", docs: [ { id: "player-id", plays: [ { n, m, p, t }, ... ] }, ... ] };
  }
};
```
Define it in a `<script>` placed before `js/main.js` (Firebase, Supabase or any small API will do). Inside Claude the
artifact database is used automatically.

## Adding a game
1. `js/quiz.js`: add an entry to `GM` (`kind: "types"` or `"pick"`, `pool`, options) — or write a small module like `memory.js`.
2. `js/menu.js`: add a row to `MENU` (and `OPT` if its options differ).
3. `js/scenes.js` + `css/scenes.css`: add its animation scene (`SC.<id>`).
4. Run `npm run validate && npm test`.

## Credits and legal
See [CREDITS.md](CREDITS.md). Fan project, not affiliated with Nintendo / Game Freak. Code: MIT (`LICENSE`).
