# Character assets

Each character has a dedicated folder. Portrait files are the original dialogue artwork extracted unchanged from the current game source.

- `mira/portrait.webp`: Mira dialogue portrait.
- `archivist/portrait.webp`: Archivist dialogue portrait.
- `actor/portrait.webp`: Actor dialogue portrait.
- `clockkeeper/portrait.webp`: Clockkeeper dialogue portrait.
- `elias/portrait.webp`: Elias dialogue portrait from the current game source. This is kept separate from the fisherman.

The heroine's original portrait is stored in `hero/portrait.webp`. Her map sprite and directional frames will be built to match this approved design. The fisherman is a separate character and must never be assigned Elias's assets.

The game now loads these dialogue portraits from their dedicated asset folders instead of embedding their base64 data inside `js/game.js`. Map sprite integration and directional animation are handled separately so each character's artwork can be verified before replacing the current map renderer.
