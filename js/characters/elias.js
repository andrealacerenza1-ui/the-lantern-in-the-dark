import { defineCharacter } from "./shared.js";

// Elias is the lantern-headed traveller. The fisherman is a different person.
export default defineCharacter("elias", {
  outline:"#2c211d", hair:"#9b7041", skin:"#f5d98d", coat:"#76513a",
  trim:"#f3c96e", pants:"#49362e", shoes:"#28211f"
}, {
  height:136,
  role:"lantern-guide",
  head:"lantern",
  humanFace:false,
  humanHair:false,
  notes:"A complete travelling figure with a warm, faceless lantern for a head."
});

/**
 * Elias map sprite.
 * The head is a framed lantern: glass, warm light and a top handle only.
 * No human face, eyes, mouth, nose, ears or hair are drawn.
 */
export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, coat, trim, pants, shoes } = palette;
  const step = walkFrame ? 1 : 0;

  // Lantern handle and metal crown.
  rect(10,0,4,1,outline);
  rect(9,1,6,1,outline);
  rect(7,2,10,2,outline);
  rect(6,4,12,8,outline);

  // Glass body and contained golden flame.
  rect(8,4,8,1,"#b77b35");
  rect(7,5,10,6,"#9b642f");
  rect(8,6,8,4,"#d18f3d");
  rect(10,6,4,5,"#f2bd55");
  rect(11,5,2,2,"#fff0b0");
  rect(9,8,1,2,"#ffe08a");
  rect(14,8,1,2,"#ffe08a");
  rect(6,5,2,6,trim);
  rect(16,5,2,6,trim);
  rect(7,11,10,2,outline);
  rect(9,12,6,1,"#c58a43");

  // Collar, shoulders and full travelling coat.
  rect(10,13,4,2,pants);
  rect(7,14,10,2,outline);
  rect(6,15,12,12,outline);
  rect(7,16,10,10,coat);
  rect(8,17,3,8,"#8a6345");
  rect(13,17,3,8,"#60432f");
  rect(11,16,2,10,trim);
  rect(10,19,4,2,pants);
  rect(9,22,6,1,"#a77b54");

  // Arms and gloved hands.
  rect(3,16,4,8,outline);
  rect(4,17,2,6,pants);
  rect(17,16,4,8,outline);
  rect(18,17,2,6,pants);
  rect(4,23,3,2,"#c18a42");
  rect(17,23,3,2,"#c18a42");

  // Split coat tails and trousers.
  rect(7,26,10,4,outline);
  rect(8,27,3,3,coat);
  rect(13,27,3,3,coat);
  rect(9,29,2,4,pants);
  rect(13,29,2,4,pants);

  // Alternating boots keep the body planted and readable while walking.
  rect(7,33+step,5,2,shoes);
  rect(12,33+(1-step),5,2,shoes);
  rect(6,35,6,1,outline);
  rect(12,35,6,1,outline);
}
