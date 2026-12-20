# Character assets

Each character has a dedicated folder. Portrait files are the original dialogue artwork extracted unchanged from the current game source.

- `mira/portrait.webp`: Mira dialogue portrait.
- `archivist/portrait.webp`: Archivist dialogue portrait.
- `actor/portrait.webp`: Actor dialogue portrait.
- `clockkeeper/portrait.webp`: Clockkeeper dialogue portrait.
- `elias/portrait.webp`: Elias dialogue portrait from the current game source. This is kept separate from the fisherman.

The heroine's approved design reference is the six-character pixel-art reference sheet. A standalone heroine map sprite will be prepared from that design rather than fabricated from an unrelated portrait. The fisherman is a separate character and must never be assigned Elias's assets.

These files are organized source assets; the existing dialogue rendering remains unchanged in this commit. Map sprite integration and directional animation are handled separately so the artwork can be verified before replacing the current map renderer.
