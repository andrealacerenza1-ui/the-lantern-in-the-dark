import { defineCharacter } from "./shared.js";

export default defineCharacter("hero", {
  outline:"#292033", hair:"#70452f", skin:"#e4cda9", coat:"#8050a8",
  trim:"#c99be8", pants:"#303044", shoes:"#211d2b"
}, { height:116, role:"protagonist", notes:"Brown-haired girl, violet shirt, dark skirt and violet shoes." });


export function drawHeroSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, coat, trim, shoes } = palette;
  const step = walkFrame ? 1 : 0;
  // Brown bob, compact silhouette and violet top; the skirt stays dark.
  rect(9,1,6,1,"#211827"); rect(7,2,10,2,"#4a2b36");
  rect(6,4,12,6,"#392331"); rect(8,5,8,7,"#e4c4ae");
  rect(7,7,2,3,"#392331"); rect(15,7,2,3,"#392331");
  rect(9,8,2,2,outline); rect(13,8,2,2,outline);
  rect(9,8,1,1,"#fff0df"); rect(13,8,1,1,"#fff0df");
  rect(10,11,4,1,"#bd8d83");
  rect(6,7,2,5,"#70452f"); rect(16,7,2,5,"#70452f");
  rect(7,11,2,3,"#87583b"); rect(15,11,2,3,"#87583b");
  rect(8,13,2,2,"#70452f"); rect(14,13,2,2,"#70452f");
  rect(8,14,8,2,"#211827");
  rect(6,16,12,10,outline); rect(7,17,10,8,coat);
  rect(8,18,8,1,trim); rect(8,22,8,1,trim);
  rect(4,17,3,6,coat); rect(17,17,3,6,coat);
  rect(4,22,3,2,palette.skin); rect(17,22,3,2,palette.skin);
  rect(8,25,8,4,"#17151e");
  rect(9,29,2,3,"#d5a5d7"); rect(13,29,2,3,"#d5a5d7");
  rect(7,32+step,5,2,shoes); rect(12,32+(1-step),5,2,shoes);
  rect(6,34+step,6,1,outline); rect(12,34+(1-step),6,1,outline);
  // Small carried lantern.
  rect(19,20,3,5,outline); rect(20,21,1,3,"#f1cb75"); rect(19,19,3,1,trim);
}
