import { defineCharacter } from "./shared.js";
export default defineCharacter("mira", {
  outline:"#30202d", hair:"#57283f", skin:"#f0cbb5", coat:"#91445f",
  trim:"#e6a2b9", pants:"#493044", shoes:"#281e2c"
}, { height:116, role:"child" });


export function drawMiraSprite(pixel, rect, palette, walkFrame = 0) {
  const step = walkFrame ? 1 : 0;
  const { outline, coat, trim, skin, shoes } = palette;
  rect(9,2,6,1,outline); rect(7,3,10,2,outline);
  rect(6,5,12,7,"#704653"); rect(8,5,8,7,skin);
  rect(7,7,2,4,"#704653"); rect(15,7,2,4,"#704653");
  rect(9,8,2,2,outline); rect(13,8,2,2,outline);
  rect(9,8,1,1,"#fff0df"); rect(13,8,1,1,"#fff0df");
  rect(10,11,4,1,"#b87982");
  rect(5,8,3,11,palette.hair); rect(16,7,3,12,palette.hair);
  rect(6,13,12,2,outline); rect(6,15,12,10,outline);
  rect(7,16,10,8,coat); rect(8,17,8,2,trim);
  rect(4,17,3,7,coat); rect(17,17,3,7,coat);
  rect(4,23,3,2,skin); rect(17,23,3,2,skin);
  rect(8,25,8,4,outline); rect(9,29+step,2,3,shoes); rect(13,29+(1-step),2,3,shoes);
  rect(6,32+step,6,2,outline); rect(12,32+(1-step),6,2,outline);
}
