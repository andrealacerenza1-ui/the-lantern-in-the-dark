# Character sprite modules

The map sprite renderer is separated from the game runtime.

- `world-sprites.js` dispatches rendering and caches pixel frames.
- Each character file owns its palette, identity notes and dedicated front-view drawing routine where implemented.
- `shared.js` contains small registry helpers only.
- Dialogue portraits remain in each character's asset folder and are not used as map sprites.

The heroine, Elias, fisherman, Mira, Archivist, Actor and Clockkeeper have dedicated map drawing functions. Elias is always the lantern-headed traveller with a complete body and no human facial features. The fisherman is a separate bearded character with a hat, green coat, staff and lantern.

Directional back/profile artwork is still a separate improvement step; the current directional renderer has not yet been replaced by fully hand-drawn four-view sprite sheets.
