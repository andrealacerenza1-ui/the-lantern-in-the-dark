import { defineCharacter } from "./shared.js";

export default defineCharacter("mira", {
  outline:"#30202d", hair:"#674252", skin:"#f0cbb5", coat:"#b45f86",
  trim:"#e6a2b9", pants:"#211d2b", shoes:"#30233f"
}, { height:116, role:"child", accessories:["pink-scarf","crossbody-satchel","star-hairpin"] });

export function drawMiraSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, hair, skin, coat, trim, shoes } = palette;
  const step = walkFrame ? 1 : 0;
  const gold = "#d5a85f";
  const bag = "#49303f";
  const boot = "#30233f";

  // Long plum-brown hair frames the face and falls to the shoulders.
  rect(8,1,8,2,outline); rect(7,2,10,2,hair);
  rect(5,4,14,7,outline); rect(6,5,12,7,hair);
  rect(4,8,3,7,outline); rect(17,8,3,7,outline);
  rect(5,9,2,6,hair); rect(17,9,2,6,hair);
  rect(6,13,3,3,hair); rect(15,13,3,3,hair);
  rect(8,4,8,2,"#805267");
  // Soft fringe, face and eyes.
  rect(8,6,8,8,skin); rect(7,8,1,4,skin); rect(16,8,1,4,skin);
  rect(8,6,8,2,hair); rect(9,8,2,1,outline); rect(13,8,2,1,outline);
  rect(9,9,1,1,"#fff0df"); rect(13,9,1,1,"#fff0df");
  rect(10,12,4,1,"#b87982");
  // Small star hair clip on the right side of her fringe.
  rect(16,4,1,1,gold); rect(15,5,3,1,gold); rect(16,6,1,1,gold);

  // Pink scarf wrapped around the neck, with a folded end.
  rect(8,14,8,3,outline); rect(7,14,10,2,trim);
  rect(9,15,6,1,"#f3bfd0"); rect(14,16,3,3,trim);

  // Short rose jacket, separate sleeves and visible cuffs.
  rect(6,17,12,9,outline); rect(7,17,10,8,coat);
  rect(5,17,3,6,outline); rect(16,17,3,6,outline);
  rect(5,18,2,5,coat); rect(17,18,2,5,coat);
  rect(6,22,2,2,skin); rect(17,22,2,2,skin);
  rect(8,18,2,6,"#d47d9c"); rect(14,18,2,6,"#d47d9c");
  rect(10,18,4,1,trim); rect(11,20,2,2,outline);

  // Cross-body strap from her shoulder to the right hip.
  rect(8,17,1,1,gold); rect(9,18,1,1,gold); rect(10,19,1,1,gold);
  rect(11,20,1,1,gold); rect(12,21,1,1,gold); rect(13,22,1,1,gold);

  // Pleated dark skirt, striped socks and sturdy purple boots.
  rect(7,25,10,4,outline); rect(8,26,8,2,"#292131");
  // The satchel is drawn over the jacket/skirt so its full shape stays visible.
  rect(15,22,5,5,outline); rect(16,23,4,3,bag);
  rect(16,23,4,1,"#765064"); rect(17,24,2,1,gold);
  rect(17,25,1,1,"#f2d18a");
  rect(8,28,3,3,"#e6a2b9"); rect(13,28,3,3,"#e6a2b9");
  rect(8,29+step,3,1,"#f2d5a4"); rect(13,29+(1-step),3,1,"#f2d5a4");
  rect(7,31+step,5,3,boot); rect(13,31+(1-step),5,3,boot);
  rect(6,33+step,6,1,outline); rect(12,33+(1-step),6,1,outline);
}
