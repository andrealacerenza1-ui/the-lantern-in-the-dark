import { defineCharacter } from "./shared.js";

// The bearded fisherman is a distinct character, never an alias for Elias.
export default defineCharacter("fisherman", {
  outline:"#30251f", hair:"#aaa2a0", skin:"#d8b58c", coat:"#536b72",
  trim:"#d2b47b", pants:"#3d4549", shoes:"#252b30"
}, { height:136, role:"fisherman", head:"human", beard:true, accessories:["wide-hat","walking-staff","lantern","satchel"] });

export function drawFishermanSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, coat, trim, pants, shoes, skin } = palette;
  const step = walkFrame ? 1 : 0;
  const hat = "#846c4d";
  const lightHat = "#b99a65";
  const beard = "#b8b2ad";
  const darkBeard = "#77757b";
  const darkCoat = "#344d56";

  // Wide weathered hat with crown, stitched band and side ornament.
  rect(7,1,10,1,outline); rect(5,2,14,2,outline);
  rect(3,4,18,2,outline); rect(4,4,16,1,hat);
  rect(7,2,10,2,hat); rect(8,2,8,1,lightHat);
  rect(7,4,10,1,lightHat); rect(17,3,2,2,lightHat);
  rect(18,3,1,1,"#e1c98b"); rect(15,3,1,1,outline);

  // Weathered face, brows and nose.
  rect(8,6,8,7,outline); rect(9,6,6,6,skin);
  rect(9,8,2,1,outline); rect(13,8,2,1,outline);
  rect(11,9,2,2,"#c58d68");
  // Full grey beard and moustache, prominent in the reference.
  rect(8,10,8,5,outline); rect(9,10,6,4,beard);
  rect(8,12,2,3,darkBeard); rect(14,12,2,3,darkBeard);
  rect(10,13,4,2,"#d0c8c0"); rect(11,14,2,2,beard);

  // Heavy blue-green coat with raised collar and dark inner shirt.
  rect(6,15,12,14,outline); rect(7,16,10,12,coat);
  rect(7,15,3,4,lightHat); rect(14,15,3,4,lightHat);
  rect(9,16,2,5,darkCoat); rect(13,16,2,5,darkCoat);
  rect(11,18,2,9,darkCoat); rect(10,22,4,1,trim);
  rect(8,26,8,1,"#40515a");
  // Broad sleeves and hands.
  rect(3,17,4,9,outline); rect(4,18,3,7,coat);
  rect(17,17,4,9,outline); rect(17,18,3,7,coat);
  rect(4,25,2,2,skin); rect(18,25,2,2,skin);
  // Dark satchel held low on the left.
  rect(1,26,5,5,outline); rect(2,27,3,3,"#493c3b");
  rect(2,27,3,1,"#78604d"); rect(3,28,1,1,trim);
  // Tall walking staff on the right with a curved grip.
  rect(21,11,1,22,outline); rect(22,12,1,18,"#76513b");
  rect(20,10,3,2,hat); rect(21,9,2,2,outline);
  // Small glowing lantern hanging from the staff/coat side.
  rect(18,27,4,1,outline); rect(19,28,3,4,outline);
  rect(20,28,1,3,"#f0b94f"); rect(19,28,3,1,trim);
  // Trousers and alternating worn boots.
  rect(8,28,4,5,pants); rect(13,28,4,5,pants);
  rect(7,33+step,5,2,shoes); rect(13,33+(1-step),5,2,shoes);
  rect(6,34+step,6,1,outline); rect(12,34+(1-step),6,1,outline);
}
