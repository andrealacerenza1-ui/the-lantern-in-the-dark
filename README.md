# The Lantern in the Dark

A pixel-art RPG built with HTML, CSS and JavaScript.

## Windows desktop application (Electron)

The project now includes an Electron desktop-app build. GitHub Actions automatically creates two Windows downloads on changes to the `itchio-release` branch:

- **Setup installer** — installs the game and can create a desktop shortcut.
- **Portable EXE** — runs without installing.

To download them, open the successful **Build Windows desktop app** workflow run in the repository's Actions tab and download the `The-Lantern-in-the-Dark-Windows` artifact. Extract the downloaded artifact ZIP first, then run the installer or portable EXE.

The Windows executables are currently unsigned, so Windows may display a SmartScreen warning. Do not bypass security warnings unless you trust the source.

## Play the browser build locally

This project uses JavaScript ES modules. Do not open `index.html` directly with `file://`, because browsers may block module loading.

You can use **AVVIA GIOCO.bat** to start a local server with Windows PowerShell, or run a local web server yourself, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## itch.io HTML5 build

The separate HTML5 ZIP workflow creates a browser-playable package. It is not the Windows desktop application. For an actual Windows app download on itch.io, upload the Windows installer and/or portable EXE produced by the **Build Windows desktop app** workflow as downloadable files, not as an HTML/browser-play file.

## Release contents

- `index.html` — game entry point.
- `css/style.css` — game styling.
- `js/` — game engine, dialogue/content data, translations and character sprites.
- `assets/characters/` — character portraits used by the dialogue UI.
- Root WebP/PNG files — artwork used by the game.
- `risorsa/` — game audio.
- `electron/main.cjs` — Electron desktop window entry point.
- `package.json` — Electron and Windows packaging configuration.
