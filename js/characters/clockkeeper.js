import { defineCharacter } from "./shared.js";

export default defineCharacter("clockkeeper", {
  outline:"#2c2527", hair:"#d7d3df", skin:"#e5c4aa", coat:"#795b3f",
  trim:"#d2ad6c", pants:"#2b2730", shoes:"#211d24"
}, { height:136, role:"clockmaker", accessories:["gold-monocle","magenta-cravat","pocket-watch"] });

export function drawClockkeeperSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, hair, skin, coat, trim, shoes } = palette;
  const step = walkFrame ? 1 : 0;
  const gold = "#d8b36e";
  const brown = "#5b4030";
  const dark = "#29242c";

  // Tousled silver-white hair with pointed locks on both sides.
  rect(9,1,7,1,outline); rect(7,2,11,3,outline);
  rect(6,4,12,5,outline); rect(5,6,3,4,outline); rect(16,5,3,5,outline);
  rect(8,2,8,3,hair); rect(7,4,10,3,"#c5c4d2");
  rect(6,6,3,3,hair); rect(16,6,2,3,hair);
  rect(9,5,6,1,"#eeebf1");
  // Face and ear.
  rect(8,6,8,8,skin); rect(7,8,1,3,skin); rect(16,8,1,3,skin);
  // Left-eye gold monocle, clearly a single lens rather than glasses.
  rect(8,7,4,1,gold); rect(8,8,1,3,gold); rect(11,8,1,3,gold);
  rect(9,7,2,3,"#d8be9d"); rect(9,8,1,1,dark);
  rect(13,9,1,1,outline); rect(12,12,2,1,"#a36f69");
  rect(11,11,2,1,"#fff0df");

  // Long tailored brown coat with gold piping and broad lapels.
  rect(5,14,14,16,outline); rect(6,15,12,14,coat);
  rect(4,17,3,9,outline); rect(17,17,3,9,outline);
  rect(5,18,2,7,"#76543b"); rect(17,18,2,7,"#76543b");
  rect(7,15,3,12,gold); rect(14,15,3,12,gold);
  rect(8,16,2,4,"#a27a55"); rect(14,16,2,4,"#a27a55");
  // White shirt, dark collar and magenta cravat.
  rect(9,14,6,7,"#e3d9d4"); rect(9,14,2,3,"#f3ece7");
  rect(13,14,2,3,"#f3ece7");
  rect(10,15,4,2,dark); rect(11,17,2,5,"#9f315d");
  rect(11,20,2,2,"#c34b75"); rect(10,22,4,1,gold);
  // Arms and hands.
  rect(4,20,3,5,coat); rect(17,20,3,5,coat);
  rect(4,25,2,2,skin); rect(17,25,2,2,skin);
  // Small gold pocket-watch chain and round watch at his right side.
  rect(16,20,1,4,gold); rect(17,23,1,3,gold);
  rect(17,25,5,5,outline); rect(18,26,3,3,gold);
  rect(19,27,1,1,"#f3e4bd"); rect(19,26,1,1,dark);
  rect(18,28,3,1,"#f3e4bd");
  // Coat hem, dark trousers and shoes.
  rect(6,29,12,2,outline); rect(8,30,3,3,dark); rect(13,30,3,3,dark);
  rect(7,32+step,5,2,shoes); rect(13,32+(1-step),5,2,shoes);
  rect(6,34+step,6,1,outline); rect(12,34+(1-step),6,1,outline);
}
