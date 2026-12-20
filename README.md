# The Lantern in the Dark

A browser-based pixel-art RPG.

## Play locally

This project uses JavaScript ES modules. Do not open `index.html` directly with `file://`, because browsers may block module loading.

Run a local web server from this folder, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## itch.io HTML5 release

1. Keep `index.html` at the root of the ZIP archive.
2. Include the `css/`, `js/`, `assets/` and `risorsa/` folders, plus the two boss images in the root.
3. Do not put the project inside an extra enclosing folder in the ZIP.
4. On itch.io, create a new project or edit the existing one, choose **HTML**, upload the ZIP, and enable **This file will be played in the browser**.
5. Test the uploaded build on the itch.io page before publishing it publicly.

## Release contents

- `index.html` — game entry point.
- `css/style.css` — game styling.
- `js/` — game engine, dialogue/content data, translations and character sprites.
- `assets/characters/` — character portraits used by the dialogue UI.
- `boss-mask.webp` and `boss-shadow.webp` — boss artwork.
- `risorsa/2026-12-19 19-32-12.mp3` — audio asset loaded by the game.

## Important

This is the HTML5/browser build. It is not a Windows or macOS desktop executable. A desktop build would need a separate packaging step (for example with Electron or Tauri).
