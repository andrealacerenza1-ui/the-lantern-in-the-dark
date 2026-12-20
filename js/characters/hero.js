import { defineCharacter } from "./shared.js";

export default defineCharacter("hero", {
  outline:"#241b2a", hair:"#68402f", skin:"#e8c9ad", coat:"#7946a5",
  trim:"#c99be8", pants:"#282333", shoes:"#30213f"
}, {
  height:116,
  role:"protagonist",
  notes:"Chestnut-brown bob, violet shirt, dark skirt and violet shoes."
});

/**
 * Heroine map sprite.
 * The design is intentionally readable at 24x36: a shaped chestnut bob,
 * a violet fitted shirt, a separate dark skirt, and small violet boots.
 * walkFrame changes the feet and arms without changing her silhouette.
 */
export function drawHeroSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, hair, skin, coat, trim, shoes } = palette;
  const step = walkFrame ? 1 : 0;

  // Hair cap and back edge.
  rect(9,1,6,1,outline);
  rect(7,2,10,2,outline);
  rect(7,3,10,2,hair);
  rect(6,5,12,7,outline);

  // Face: visible only on the front-facing base sprite.
  rect(8,5,8,7,skin);
  rect(7,7,1,3,hair);
  rect(16,7,1,3,hair);
  rect(9,8,2,2,outline);
  rect(13,8,2,2,outline);
  rect(9,8,1,1,"#fff1dc");
  rect(13,8,1,1,"#fff1dc");
  rect(10,11,4,1,"#bd827d");

  // Short, layered locks frame the cheeks and stop at the shoulders.
  rect(6,6,2,6,outline);
  rect(7,6,2,6,hair);
  rect(16,6,2,6,outline);
  rect(15,6,2,6,hair);
  rect(7,11,2,3,"#80513a");
  rect(15,11,2,3,"#80513a");
  rect(8,13,2,2,hair);
  rect(14,13,2,2,hair);

  // Neck and violet shirt.
  rect(10,13,4,3,skin);
  rect(7,15,10,1,outline);
  rect(6,16,12,10,outline);
  rect(7,17,10,8,coat);
  rect(8,18,8,1,trim);
  rect(8,22,8,1,"#653783");
  rect(4,17,3,6,outline);
  rect(17,17,3,6,outline);
  rect(5,18,2,5,coat);
  rect(17,18,2,5,coat);
  rect(5,23,2,2,skin);
  rect(17,23,2,2,skin);

  // Dark skirt with a slight flared hem.
  rect(8,25,8,2,outline);
  rect(7,26,10,4,outline);
  rect(8,27,8,2,"#292333");
  rect(7,29,10,1,"#17141e");

  // Legs and alternating boots.
  rect(9,30,2,3+step,skin);
  rect(13,30,2,4-step,skin);
  rect(7,33+step,5,2,shoes);
  rect(12,33+(1-step),5,2,shoes);
  rect(6,35,6,1,outline);
  rect(12,35,6,1,outline);

  // Small travel lantern, held at her right side.
  rect(19,20,3,6,outline);
  rect(20,21,1,4,"#f3c96e");
  rect(19,19,3,1,trim);
  rect(20,26,1,1,"#c28a4c");
}
