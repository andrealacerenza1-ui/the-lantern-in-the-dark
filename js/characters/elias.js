import { defineCharacter } from "./shared.js";

// Elias is the lantern-headed man. The fisherman is a separate character.
export default defineCharacter("elias", {
  outline:"#30251f", hair:"#9b7041", skin:"#f5d98d", coat:"#76533a",
  trim:"#ffd879", pants:"#49362e", shoes:"#28211f"
}, { height:136, role:"lantern-guide", head:"lantern", humanFace:false, humanHair:false });


export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, coat, trim, pants, shoes } = palette;
  const step = walkFrame ? 1 : 0;
  // Elias has a complete body and a glowing lantern instead of a human head.
  // No eyes, mouth, nose, ears or hair are ever drawn.
  rect(8,1,8,1,outline); rect(6,2,12,2,outline);
  rect(5,4,14,8,outline); rect(7,5,10,6,"#9b6b35");
  rect(8,6,8,4,"#c18a42"); rect(10,6,4,5,"#f0b94f");
  rect(11,5,2,1,"#fff0b0"); rect(7,4,2,2,trim); rect(15,4,2,2,trim);
  rect(6,11,12,2,outline); rect(9,13,6,2,pants);
  rect(6,15,12,12,outline); rect(7,16,10,10,coat);
  rect(8,17,3,8,"#8b6545"); rect(13,17,3,8,"#60432f");
  rect(11,16,2,10,trim); rect(10,19,4,2,pants);
  rect(4,16,3,8,pants); rect(17,16,3,8,pants);
  rect(4,23,3,2,"#c18a42"); rect(17,23,3,2,"#c18a42");
  rect(8,26,8,4,outline);
  rect(8,29,3,4,pants); rect(13,29,3,4,pants);
  rect(7,32+step,5,2,shoes); rect(12,32+(1-step),5,2,shoes);
  rect(6,34+step,6,1,outline); rect(12,34+(1-step),6,1,outline);
}
