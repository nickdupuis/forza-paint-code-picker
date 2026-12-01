# Forza Horizon 6 Paint Code Picker

## **[Live App](https://nickdupuis.github.io/forza-paint-code-picker/)**

---

## What is this?

In Forza Horizon, you can create custom paint jobs by dialing in HSB (Hue, Saturation, Brightness) values on sliders. This app is a reference tool that lets you look up exact slider values for thousands of real-world car colors — so you can recreate manufacturer paints in-game without guessing.

**Features:**
- Browse 10,000+ real car colors by manufacturer and color name
- See the exact HSB slider positions for Color 1 and Color 2 (for two-tone / metal flake paints)
- Live color preview so you know what it looks like before you start painting
- Sample colors from a photo or screenshot and find the closest paint-code matches, optionally filtered by manufacturer
- Hex-to-HSB converter for matching any color you find online
- Save paints locally, compare up to four colors, and copy/share exact slider values
- Installable offline experience with cached app assets and paint data
- Automatically follows your system's light or dark appearance preference

## Credits

Color data sourced from the [Colour Creation Database](https://www.gtplanet.net/forum/threads/forza-horizon-4-colour-creation-database-work-in-progress.384407/) on GTPlanet.

## Development

```sh
npm run dev
```

`colorsheet.csv` is the source of truth for paint data. The build generates the
compact `public/colors.json` dataset with stable, order-independent IDs before
starting the app:

```sh
npm run generate-colors
```

The client validates and caches that dataset so navigation between tools does
not trigger redundant downloads or parsing.

Quality checks:

```sh
npm run lint
npm run typecheck
npm test
```

## Deploy to GitHub Pages

```sh
npm run deploy
```
