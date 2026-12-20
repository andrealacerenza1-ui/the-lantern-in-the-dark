# The Lantern in the Dark — Project Guide

## Working rules
- Work on `fix/pixel-sprites-size-and-10-boss-attacks`; do not change `main` unless explicitly requested.
- Keep the backup branch `backup/pre-reorganization-2026-12-20` as the pre-refactor restore point.
- Preserve existing gameplay, story, room progression, dialogue, puzzles, combat, saves, audio, and pixel-art assets unless a change is explicitly requested.
- Before changing character art, verify the intended character identity and compare the result in-game. Do not invent replacement designs.
- Test the game after structural changes; avoid broad rewrites when a focused change is safer.

## Current structure
- `index (5).html`: page shell and canvas.
- `css/style.css`: page styling.
- `js/game.js`: game logic. It is intentionally kept as one script during this first safe extraction because its top-level state and functions are shared throughout the game. Split it into modules only after mapping dependencies.
- Root-level WebP files and `risorsa/`: existing character art and soundtrack resources.

## Verified media extraction
- The embedded prologue MP3 was byte-for-byte identical to `risorsa/2026-12-19 19-32-12.mp3`; the game now loads that existing file.
- The embedded `hero`, `shadow`, and `mask` WebP data were byte-for-byte identical to `hero.webp`, `boss-shadow.webp`, and `boss-mask.webp`; the game now loads those existing files.
- Other embedded character images were left untouched because the corresponding repository files did not match byte-for-byte.

## Known game context
- The game is an original pixel-art RPG inspired by the exploration and battle presentation of Undertale/Deltarune.
- The protagonist is the girl with a purple shirt and brown hair.
- Elia/Elias is the lantern-headed character; do not confuse him with the fisherman.
- The player character has directional facing logic; preserve and test it when editing movement or sprites.

## Next safe refactor stages
1. Validate this HTML/CSS/JS extraction in the browser.
2. Map top-level shared variables and function dependencies in `js/game.js`.
3. Extract independent data (room definitions, dialogue content, enemy/battle patterns) into modules only where dependencies are clear.
4. Keep binary assets external and avoid duplicate embedded copies.


## Data modules

- `js/data/content.js` contains the room names, room cutscene dialogue/positions, puzzle definitions, boss definitions, intro captions, and music theme tables. It exports these as data-only ES module bindings.
- `js/game.js` imports those definitions and retains the runtime systems and shared state. Keep behavior in the runtime until dependencies are explicitly mapped; do not move functions by text range alone.
- The HTML loads `js/game.js` as an ES module so the data imports resolve in the browser.

- `js/data/content.js` also owns the room-object placement tables and pixel-character palette/style definitions. Character rendering remains in `js/game.js`; the extracted styles preserve the existing palette values.
