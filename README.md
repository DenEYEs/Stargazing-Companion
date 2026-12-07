# Stargazing Companion

A personal stargazing forecast: a plain Go / Maybe / No-go score for tonight and the next nights, built from cloud cover, moonlight, transparency, seeing and wind, plus special sky events (meteor showers, conjunctions, eclipses).

**Open the app:** https://deneyes.github.io/Stargazing-Companion/

Weather data comes from [Open-Meteo](https://open-meteo.com/) (free, no account). Sun, Moon and planet positions come from [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT license, included in `src/lib/`).

## What's in this repository

| File | What it is |
|---|---|
| `index.html` | The whole app in one file. This is what the website shows. |
| `src/v2.template.html` | The page layout and main code, with placeholders. |
| `src/astro.js`, `src/events.js`, `src/sky_render.js` | Sky maths, special events, and drawing. |
| `src/lib/astronomy.browser.min.js` | The Astronomy Engine library (v2.1.19). |
| `build.py` | Joins the pieces in `src/` into `index.html`. |

## Updating the app

1. Edit the files in `src/`.
2. Run `python3 build.py` to rebuild `index.html`.
3. Commit and push. GitHub Pages updates the website within a minute or two.
