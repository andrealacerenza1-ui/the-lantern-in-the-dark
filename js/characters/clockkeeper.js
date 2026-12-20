import { defineCharacter } from "./shared.js";
export default defineCharacter("clockkeeper", {
  outline:"#302b24", hair:"#9b8052", skin:"#d8c19d", coat:"#81704a",
  trim:"#e2c77c", pants:"#504735", shoes:"#2d2924"
}, { height:136, role:"clockmaker", pocketWatch:true });


export function drawClockkeeperSprite(pixel, rect, palette, walkFrame = 0) {
  const step = walkFrame ? 1 : 0;
  const { outline, coat, trim, skin, shoes } = palette;
  rect(7,2,10,7,outline); rect(8,1,8,4,"#d7d2df");
  rect(6,4,3,6,"#b8b4c8"); rect(15,4,3,6,"#b8b4c8");
  rect(8,5,8,7,skin); rect(9,7,2,2,outline); rect(13,7,2,2,outline);
  rect(7,11,10,3,"#d7d2df"); rect(5,14,14,16,outline);
  rect(6,15,12,14,coat); rect(7,16,3,11,trim); rect(14,16,3,11,trim);
  rect(10,15,4,12,outline); rect(10,16,4,3,"#9d315d"); rect(11,19,2,3,"#c34b75");
  rect(4,18,3,8,coat); rect(17,18,3,8,coat); rect(4,24,3,2,skin); rect(17,24,3,2,skin);
  rect(8,29,8,3,outline); rect(9,31+step,2,3,shoes); rect(13,31+(1-step),2,3,shoes);
  rect(7,34,5,1,outline); rect(12,34,5,1,outline);
  rect(18,22,2,4,trim); rect(19,23,1,2,"#fff0b0");
}
