# Game Table / Spieltisch

Two games for one table, each in English and German: https://gummihurdal.github.io/trivia-game/

- **Trivia Duel** (`/trivia/`): 200 questions, two to four players on one phone.
- **Stadt Land Fluss / City, Country, River** (`/stadt-land-fluss/`): two to eight players on one phone, on everyone's own phone (joined by a game code, no server) or on paper. The classic set is City, Country, Sport, First name, Animal, Job; River is one of the optional categories.

Plain HTML, CSS and JavaScript: no build step, no request to any other host, no accounts, no service worker. Everything is kept in the player's own browser. GitHub Pages serves the `main` branch; a push is live after a minute or two.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `assets/hub.*` | the start page: language and game |
| `assets/site.css`, `assets/site.js` | shared look, language, names, sound, question boxes, sharing, clock, random numbers |
| `trivia/` | `questions.js` (both languages side by side), `strings.js` (texts), `trivia.js` (the game) |
| `stadt-land-fluss/` | `categories.js`, `strings.js`, `rules.js` (points), `code.js` (game code and letters), `game.js` (screens) |
| `tools/pictures.js` | makes the icons and the share picture; run it only after changing them |
| `tests/` | the tests |

When you change a `.js`, `.css` or picture, raise the number in `?v=2` in **all three** HTML files (`sed -i 's/?v=2"/?v=3"/' index.html */index.html`). Browsers keep files for ten minutes; the number makes them fetch the new ones.

Add questions and categories only at the end of their lists: saved games and game codes refer to their position.

## Tests

    tests/run.sh                 # everything (about four minutes)
    tests/run.sh units slf       # only some: units, trivia, slf, screens, smoke
    BASE=https://gummihurdal.github.io/trivia-game/ node tests/smoke.js   # short walk on the public site

They need Node, Python 3 and Playwright with Chromium. `NODE_MODULES` names the folder that holds `playwright` and, for the accessibility checks, `@axe-core/playwright`.

The typeface is Atkinson Hyperlegible Next (SIL Open Font License, `assets/fonts/LICENSE.txt`).
