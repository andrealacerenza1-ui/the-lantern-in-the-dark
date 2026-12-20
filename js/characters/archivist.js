import { defineCharacter } from "./shared.js";
export default defineCharacter("archivist", {
  outline:"#292437", hair:"#51405f", skin:"#d9c2a8", coat:"#765c89",
  trim:"#d5bbdf", pants:"#493b59", shoes:"#282336"
}, { height:136, role:"hooded-scholar" });


export function drawArchivistSprite(pixel, rect, palette, walkFrame = 0) {
  const step = walkFrame ? 1 : 0;
  const { outline, coat, trim, skin, shoes } = palette;
  rect(6,2,12,8,outline); rect(7,1,10,4,palette.hair); rect(5,5,14,8,coat);
  rect(8,5,8,7,"#d8d1df"); rect(9,6,6,6,skin);
  rect(7,8,2,5,trim); rect(15,8,2,5,trim);
  rect(9,8,2,2,outline); rect(13,8,2,2,outline);
  rect(6,12,12,3,outline); rect(4,15,16,15,outline); rect(6,16,12,12,coat);
  rect(5,18,3,8,trim); rect(16,18,3,8,trim);
  rect(8,17,2,10,"#c4a56e"); rect(14,17,2,10,"#c4a56e");
  rect(10,17,4,10,outline); rect(11,18,2,7,"#b99b69");
  rect(5,29,14,3,coat); rect(6,32+step,5,2,shoes); rect(13,32+(1-step),5,2,shoes);
}
