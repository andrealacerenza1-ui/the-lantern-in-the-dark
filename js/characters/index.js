import hero from "./hero.js";
import elias from "./elias.js";
import fisherman from "./fisherman.js";
import mira from "./mira.js";
import archivist from "./archivist.js";
import actor from "./actor.js";
import clockkeeper from "./clockkeeper.js";
import whisper from "./whisper.js";
import murmur from "./murmur.js";
import choir from "./choir.js";
import shadow from "./shadow.js";
import mask from "./mask.js";
import echo from "./echo.js";
import { createCharacterRegistry } from "./shared.js";

export const characters = createCharacterRegistry([
  hero, elias, fisherman, mira, archivist, actor, clockkeeper,
  whisper, murmur, choir, shadow, mask, echo
]);

// Compatibility palette map used by the existing pixel renderer.
export const pixelCharacterStyle = Object.freeze(
  Object.fromEntries(Object.values(characters).map(character => [character.id, character.palette]))
);
