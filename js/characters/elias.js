import { defineCharacter } from "./shared.js";

// Elias is a lamp-headed traveller. The fisherman is a separate character.
export default defineCharacter("elias", {
  outline:"#241d24", hair:"#241d24", skin:"#f0d9a0", coat:"#786071",
  trim:"#e6bd69", pants:"#28202e", shoes:"#17151e"
}, {
  height:136,
  role:"lamp-guide",
  head:"table-lamp",
  humanFace:false,
  humanHair:false,
  notes:"A complete traveller with a broad cream-and-gold table-lamp shade, socket, stem and pull chain."
});

/**
 * Elias: unmistakably a table lamp, not a candle or handheld lantern.
 * The broad trapezoid is a fabric lampshade; the dark socket and stem
 * visibly connect it to the traveller's body. No flame, face or hair.
 */
export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, coat, trim, pants, shoes } = palette;
  const step = walkFrame ? 1 : 0;

  // Small finial/cap and narrow top of the lampshade.
  rect(10,0,4,1,outline);
  rect(11,0,2,1,trim);
  rect(9,1,6,1,outline);
  rect(10,1,4,1,"#d4a94f");

  // Broad fabric shade: flat top, sloping sides, wide lower rim.
  rect(8,2,8,1,outline);
  rect(7,3,10,1,outline);
  rect(6,4,12,1,outline);
  rect(5,5,14,1,outline);
  rect(4,6,16,1,outline);
  rect(3,7,18,1,outline);
  rect(2,8,20,1,outline);
  rect(2,9,20,1,outline);
  rect(2,10,20,2,outline);

  // Ivory cloth panels and warm gold piping; no candle flame.
  rect(9,2,6,1,"#f8e8ad");
  rect(8,3,8,1,"#f5df9b");
  rect(7,4,10,1,"#f8e6a8");
  rect(6,5,12,1,"#f3d889");
  rect(5,6,14,1,"#f8e6a8");
  rect(4,7,16,1,"#f3d889");
  rect(3,8,18,1,"#f8e6a8");
  rect(3,9,18,1,"#e8c66f");
  rect(3,10,18,1,"#d4a94f");
  rect(7,3,1,7,"#e8c66f");
  rect(10,3,2,7,"#fff1c5");
  rect(15,3,1,7,"#e4bd63");
  rect(18,6,1,4,"#d4a94f");

  // Distinct lower metal rim and pull chain hanging from its side.
  rect(2,11,20,2,outline);
  rect(3,11,18,1,"#e6bd69");
  rect(20,12,1,3,outline);
  rect(20,14,1,2,trim);
  rect(19,16,3,2,outline);
  rect(20,16,1,1,"#f2d17b");

  // Clearly visible lamp socket, neck and stem above the shoulders.
  rect(9,13,6,1,outline);
  rect(10,14,4,1,"#d4a94f");
  rect(10,15,4,2,"#29212d");
  rect(9,17,6,1,outline);

  // Full traveller body: long mauve coat, arms, hands and boots.
  rect(7,18,10,2,outline);
  rect(5,19,14,10,outline);
  rect(6,20,12,8,coat);
  rect(7,21,3,6,"#947b83");
  rect(14,21,3,6,"#62505f");
  rect(11,20,2,8,trim);
  rect(10,23,4,2,pants);
  rect(3,20,4,7,outline);
  rect(4,21,2,5,coat);
  rect(17,20,4,7,outline);
  rect(18,21,2,5,coat);
  rect(4,26,3,2,"#b69a91");
  rect(17,26,3,2,"#b69a91");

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
