import { defineCharacter } from "./shared.js";

// Never alias this character to Elias: this is the bearded fisherman.
export default defineCharacter("fisherman", {
  outline:"#30251f", hair:"#76533a", skin:"#d8b58c", coat:"#536b72",
  trim:"#d2b47b", pants:"#3d4549", shoes:"#252b30"
}, { height:136, role:"fisherman", head:"human", beard:true });


// Dedicated map sprite: the bearded fisherman, never Elias.
export function drawFishermanSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, coat, trim, pants, shoes, skin } = palette;
  const step = walkFrame ? 1 : 0;
  // Broad weathered hat.
  rect(5, 3, 14, 2, outline);
  rect(7, 1, 10, 3, "#756044");
  rect(8, 2, 8, 1, "#b99a65");
  // Face, beard and nose.
  rect(7, 5, 10, 8, outline);
  rect(8, 6, 8, 6, skin);
  rect(8, 9, 8, 5, "#76513b");
  rect(9, 10, 6, 3, "#4a3028");
  rect(9, 8, 2, 1, "#292033");
  rect(14, 8, 2, 1, "#292033");
  rect(11, 9, 2, 2, "#c58d68");
  // Green travelling coat, collar and belt.
  rect(6, 14, 12, 15, outline);
  rect(7, 15, 10, 12, coat);
  rect(8, 15, 3, 8, trim);
  rect(13, 15, 3, 8, "#3d5960");
  rect(11, 17, 2, 10, "#26363b");
  rect(9, 25, 6, 2, "#b99a65");
  // Arms and hands.
  rect(3, 16, 4, 10, outline); rect(4, 17, 2, 8, coat);
  rect(17, 16, 4, 10, outline); rect(18, 17, 2, 8, coat);
  rect(4, 25, 2, 2, skin); rect(18, 25, 2, 2, skin);
  // Trousers and alternating boots.
  rect(8, 28, 4, 5, pants); rect(13, 28, 4, 5, pants);
  rect(7, 33 + step, 5, 2, shoes); rect(13, 33 + (1-step), 5, 2, shoes);
  // Walking staff and a small hanging lantern, identifying props.
  rect(21, 12, 1, 22, "#76513b");
  rect(20, 10, 3, 2, "#b99a65");
  rect(2, 23, 2, 4, outline); rect(1, 22, 4, 1, trim);
  rect(2, 24, 2, 2, "#f0b94f");
}
