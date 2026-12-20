import { defineCharacter } from "./shared.js";

export default defineCharacter("hero", {
  outline:"#241b2a", hair:"#68402f", skin:"#e8c9ad", coat:"#7946a5",
  trim:"#c99be8", pants:"#282333", shoes:"#30213f"
}, {
  height:116,
  role:"protagonist",
  notes:"Chestnut-brown bob, violet top, dark skirt and violet shoes."
});

/**
 * Compact Undertale/Deltarune-inspired overworld sprite.
 * Keep the silhouette readable: rounded bob, small expressive face,
 * fitted violet top, separate dark skirt and short boots.
 */
export function drawHeroSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, hair, skin, coat, trim, shoes } = palette;
  const step = walkFrame ? 1 : 0;

  // Rounded bob: stepped outline and layered fringe, never a square cap.
  rect(9,1,6,1,outline);
  rect(7,2,10,1,outline);
  rect(6,3,12,2,outline);
  rect(5,5,14,6,outline);
  rect(6,4,12,2,hair);
  rect(7,3,10,2,hair);
  rect(8,2,8,1,"#87583b");
  rect(6,6,2,6,hair);
  rect(16,6,2,6,hair);
  rect(7,10,2,3,"#80513a");
  rect(15,10,2,3,"#80513a");

  // Small face with restrained highlights and a soft fringe.
  rect(8,5,8,7,skin);
  rect(8,5,3,2,hair);
  rect(12,5,4,2,hair);
  rect(10,8,1,2,outline);
  rect(14,8,1,2,outline);
  rect(10,8,1,1,"#fff1dc");
  rect(14,8,1,1,"#fff1dc");
  rect(11,11,2,1,"#bd827d");

  // Neck and violet sweater, with a small collar highlight.
  rect(10,12,4,3,skin);
  rect(7,14,10,2,outline);
  rect(6,15,12,11,outline);
  rect(7,16,10,9,coat);
  rect(8,16,8,2,trim);
  rect(8,20,2,4,"#8c5bb2");
  rect(14,19,2,5,"#653783");
  rect(4,16,4,8,outline);
  rect(5,17,2,6,coat);
  rect(16,17,4,7,outline);
  rect(17,18,2,5,coat);
  rect(5,23,2,2,skin);
  rect(17,23,2,2,skin);

  // Separate dark skirt with a gentle A-line shape.
  rect(8,25,8,2,outline);
  rect(7,26,10,4,outline);
  rect(8,27,8,2,"#302a3b");
  rect(7,29,10,1,"#17141e");

  // Short legs and alternating little boots.
  rect(9,30,2,3+step,skin);
  rect(13,30,2,4-step,skin);
  rect(7,33+step,5,2,shoes);
  rect(12,33+(1-step),5,2,shoes);
  rect(6,35,6,1,outline);
  rect(12,35,6,1,outline);

  // Small warm travel lantern, kept separate from her silhouette.
  rect(19,20,3,6,outline);
  rect(20,21,1,4,"#f3c96e");
  rect(19,19,3,1,trim);
  rect(20,26,1,1,"#c28a4c");
}
