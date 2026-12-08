# Stargazing Companion

A personal stargazing forecast: a plain Go / Maybe / No-go score for tonight and the next nights, built from cloud cover, moonlight, transparency, seeing and wind, plus special sky events (meteor showers, conjunctions, eclipses).

**Open the app:** https://deneyes.github.io/Stargazing-Companion/

**Install on Android:** open that link in Chrome, tap ⋮ (top right), then **Add to home screen** → **Install**.

Weather data comes from [Open-Meteo](https://open-meteo.com/) (free, no account). Sun, Moon and planet positions come from [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT license, included in `src/lib/`).

## What's in this repository

| File | What it is |
|---|---|
| `index.html` | The whole app in one file. This is what the website shows. |
| `src/v2.template.html` | The page layout and main code, with placeholders. |
| `src/astro.js`, `src/events.js`, `src/sky_render.js` | Sky maths, special events, and drawing. |
| `src/i18n.js` | Every word the app shows, in English, French and Spanish. The Language tile picks one. |
| `src/lib/astronomy.browser.min.js` | The Astronomy Engine library (v2.1.19). |
| `build.py` | Joins the pieces in `src/` into `index.html` and stamps a new version into `sw.js`. |
| `manifest.webmanifest`, `icons/` | Lets phones install the site as an app (name, colours, home-screen icons). |
| `sw.js` | Service worker: keeps the app opening offline and fetches new versions automatically. Forecasts are always live. |
| `icon.svg` | Master icon. The PNGs in `icons/` are rendered from it. |

## Updating the app

1. Edit the files in `src/`.
2. Run `python3 build.py` to rebuild `index.html`.
3. Commit and push. GitHub Pages updates the website within a minute or two.
