import { defineCharacter } from "./shared.js";
export default defineCharacter("actor", {
  outline:"#321e31", hair:"#a84062", skin:"#ebc6a4", coat:"#a83f5d",
  trim:"#f0ca83", pants:"#58334e", shoes:"#2c2333"
}, { height:136, role:"performer", glasses:true });


export function drawActorSprite(pixel, rect, palette, walkFrame = 0) {
  const step = walkFrame ? 1 : 0;
  const { outline, coat, trim, skin, shoes } = palette;
  rect(6,2,12,9,outline); rect(8,1,8,4,palette.hair);
  rect(5,5,3,12,palette.hair); rect(16,5,3,12,palette.hair);
  rect(3,12,3,8,coat); rect(18,12,3,8,coat);
  rect(8,5,8,7,skin); rect(7,7,4,3,outline); rect(13,7,4,3,outline);
  rect(8,8,2,1,trim); rect(14,8,2,1,trim); rect(11,8,2,1,outline);
  rect(8,12,8,2,outline); rect(7,14,10,10,outline); rect(8,15,8,8,coat);
  rect(5,15,3,8,outline); rect(16,15,3,8,outline); rect(8,22,8,3,outline);
  rect(4,24,16,7,outline); rect(6,25,12,5,trim); rect(5,30,14,3,outline);
  rect(7,33+step,4,2,shoes); rect(13,33+(1-step),4,2,shoes);
}
