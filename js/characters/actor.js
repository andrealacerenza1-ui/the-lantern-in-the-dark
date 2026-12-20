import { defineCharacter } from "./shared.js";

export default defineCharacter("actor", {
  outline:"#251a32", hair:"#9f3157", skin:"#f0c9b3", coat:"#4b315e",
  trim:"#d8b36c", pants:"#31233d", shoes:"#211b2b"
}, { height:136, role:"performer", accessories:["violet-mask","rose-hair-ornament","long-gown"] });

export function drawActorSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, hair, skin, coat, trim, shoes } = palette;
  const step = walkFrame ? 1 : 0;
  const red = "#b43e63";
  const purple = "#382542";
  const gold = "#e0bd79";

  // Big wavy crimson hair silhouette and side curls.
  rect(8,1,8,2,outline); rect(6,3,12,3,outline);
  rect(5,5,14,7,outline); rect(4,9,4,10,outline); rect(16,9,4,10,outline);
  rect(5,6,3,10,red); rect(16,6,3,10,red);
  rect(4,12,3,7,"#752846"); rect(17,12,3,7,"#752846");
  rect(6,3,10,4,red); rect(8,2,7,2,"#c64c72");
  rect(5,15,3,4,"#9b315b"); rect(16,15,3,4,"#9b315b");
  // Pale face framed by the fringe.
  rect(8,6,8,8,skin); rect(8,6,8,2,red);
  rect(7,8,2,4,red); rect(15,8,2,4,red);
  // Ornate violet masquerade mask with gold edges and eye openings.
  rect(7,8,10,4,outline); rect(8,8,8,1,gold);
  rect(8,9,3,2,"#5a3b78"); rect(13,9,3,2,"#5a3b78");
  rect(9,9,1,1,"#171321"); rect(14,9,1,1,"#171321");
  rect(11,10,2,1,gold); rect(9,12,6,1,"#7e526b");
  // Large rose/spiral hairpiece on the upper right, plus tiny gold pins.
  rect(15,3,4,4,outline); rect(16,3,3,3,"#59244b");
  rect(17,4,2,2,"#bd4c79"); rect(17,4,1,1,"#f0a3b8");
  rect(14,2,1,2,gold); rect(18,7,1,2,gold);
  // Bare shoulders, dark violet bodice and fitted gold corset.
  rect(7,14,10,3,skin); rect(5,15,4,4,outline); rect(15,15,4,4,outline);
  rect(6,17,12,8,outline); rect(7,18,10,6,coat);
  rect(8,18,8,1,"#9a6a87"); rect(9,19,6,5,purple);
  rect(10,19,4,1,gold); rect(10,20,4,1,"#8d5c77");
  rect(11,21,2,3,gold); rect(9,23,6,1,gold);
  // Small puffed sleeves and hands.
  rect(4,17,4,5,outline); rect(5,18,3,3,coat);
  rect(16,17,4,5,outline); rect(16,18,3,3,coat);
  rect(5,22,2,2,skin); rect(17,22,2,2,skin);
  // Dramatic bell-shaped purple skirt, wider at the hem like the portrait.
  rect(8,24,8,2,outline); rect(6,25,12,2,outline);
  rect(4,27,16,2,outline); rect(2,29,20,3,outline);
  rect(5,26,14,2,coat); rect(3,29,18,2,coat);
  rect(6,27,2,3,"#6b4a78"); rect(11,26,2,5,"#5a3a68");
  rect(16,27,2,3,"#6b4a78");
  // Gold seams and gem at the waist.
  rect(8,25,1,5,gold); rect(15,25,1,5,gold);
  rect(11,24,2,2,gold); rect(11,25,2,1,"#f6dda0");
  // Shoes peeking below the gown.
  rect(6,32+step,5,2,shoes); rect(13,32+(1-step),5,2,shoes);
  rect(5,34+step,6,1,outline); rect(13,34+(1-step),6,1,outline);
}
