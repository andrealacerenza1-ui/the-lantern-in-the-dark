import { defineCharacter } from "./shared.js";

// Elias is the lamp-headed traveller. The fisherman is a separate character.
export default defineCharacter("elias", {
  outline:"#241d24", hair:"#241d24", skin:"#f0d9a0", coat:"#786071",
  trim:"#e6bd69", pants:"#28202e", shoes:"#17151e"
}, {
  height:136,
  role:"lamp-guide",
  head:"lampshade",
  humanFace:false,
  humanHair:false,
  notes:"A complete traveller with a warm cream-and-gold lampshade for a head and a small pull chain."
});

/**
 * Elias map sprite, based on the original dialogue portrait:
 * a flared cream lampshade, dark lamp stem, dangling pull chain,
 * long mauve-brown coat, trousers and boots. No human facial features.
 */
export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, coat, trim, pants, shoes } = palette;
  const step = walkFrame ? 1 : 0;

  // Narrow top of the shade, widening into its characteristic flared rim.
  rect(9,0,6,1,outline);
  rect(8,1,8,1,outline);
  rect(7,2,10,2,outline);
  rect(6,4,12,2,outline);
  rect(5,6,14,2,outline);
  rect(4,8,16,2,outline);
  rect(3,10,18,2,outline);
  rect(2,12,20,1,outline);
  rect(4,13,16,1,outline);

  // Fabric glow: pale ivory centre with warm gold side panels and folds.
  rect(9,1,6,1,"#f8e8ad");
  rect(8,2,8,2,"#f5df9b");
  rect(7,4,10,2,"#f8e6a8");
  rect(6,6,12,2,"#f3d889");
  rect(5,8,14,2,"#f8e6a8");
  rect(4,10,16,2,"#e8c66f");
  rect(4,12,16,1,"#d4a94f");
  rect(7,3,2,8,"#e8c66f");
  rect(10,3,2,8,"#fff1c5");
  rect(14,3,2,8,"#e4bd63");
  rect(17,7,1,4,"#d4a94f");

  // Small pull chain hanging from the right edge of the lampshade.
  rect(21,11,1,4,outline);
  rect(21,14,1,2,trim);
  rect(20,16,3,2,outline);
  rect(21,16,1,1,"#f2d17b");

  // Dark lamp stem descending from the shade into the coat collar.
  rect(9,13,6,1,outline);
  rect(10,14,4,3,"#29212d");
  rect(9,16,6,2,outline);

  // Long mauve-brown travelling coat and shoulders.
  rect(7,17,10,2,outline);
  rect(5,18,14,11,outline);
  rect(6,19,12,9,coat);
  rect(7,20,3,7,"#947b83");
  rect(14,20,3,7,"#62505f");
  rect(11,19,2,9,trim);
  rect(10,22,4,2,pants);
  rect(11,25,2,1,"#b49a8d");
  rect(6,20,2,6,"#a58c8d");
  rect(16,20,2,6,"#59495b");

  // Arms tucked alongside the coat, with visible hands.
  rect(3,19,4,8,outline);
  rect(4,20,2,6,coat);
  rect(17,19,4,8,outline);
  rect(18,20,2,6,coat);
  rect(4,26,3,2,"#b69a91");
  rect(17,26,3,2,"#b69a91");

  // Split coat hem, dark trousers and sturdy boots.
  rect(6,28,12,3,outline);
  rect(7,29,4,2,coat);
  rect(13,29,4,2,coat);
  rect(9,30,3,4,pants);
  rect(13,30,3,4,pants);
  rect(7,33+step,5,2,shoes);
  rect(12,33+(1-step),5,2,shoes);
  rect(6,35,6,1,outline);
  rect(12,35,6,1,outline);
}
