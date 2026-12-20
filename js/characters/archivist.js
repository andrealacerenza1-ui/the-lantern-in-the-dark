import { defineCharacter } from "./shared.js";

export default defineCharacter("archivist", {
  outline:"#292437", hair:"#c4c6d1", skin:"#e3d1c0", coat:"#382d49",
  trim:"#c8a86c", pants:"#332b3e", shoes:"#211e2c"
}, { height:136, role:"hooded-scholar", accessories:["round-glasses","ornate-book","gold-chain"] });

export function drawArchivistSprite(pixel, rect, palette, walkFrame = 0) {
  const { outline, hair, skin, coat, trim, shoes } = palette;
  const step = walkFrame ? 1 : 0;
  const gold = "#d6b875";
  const robe = "#241f31";
  const book = "#684a36";

  // Deep pointed hood with a gold-edged opening.
  rect(10,0,4,2,outline); rect(8,1,8,2,outline);
  rect(7,3,10,1,outline); rect(5,4,14,2,outline);
  rect(4,6,16,3,outline); rect(5,9,14,5,outline);
  rect(8,2,8,2,"#574467"); rect(7,4,10,2,"#51405f");
  rect(6,6,12,2,"#493c58"); rect(7,8,10,5,"#30283e");
  // Silver hair falls in two long locks beside a pale face.
  rect(8,6,8,8,skin); rect(7,8,2,6,hair); rect(15,8,2,6,hair);
  rect(8,6,2,4,hair); rect(14,6,2,4,hair);
  rect(8,12,2,3,"#e3e1e6"); rect(14,12,2,3,"#e3e1e6");
  // Round spectacles and small eyes.
  rect(8,9,4,1,gold); rect(8,10,1,2,gold); rect(11,10,1,2,gold);
  rect(13,9,4,1,gold); rect(13,10,1,2,gold); rect(16,10,1,2,gold);
  rect(9,10,2,1,outline); rect(14,10,2,1,outline);
  rect(12,10,1,1,gold); rect(11,13,2,1,"#b47f78");
  // Gold stars and stitched border on the hood.
  rect(11,3,1,1,gold); rect(10,4,3,1,gold);
  rect(6,6,1,1,gold); rect(17,7,1,1,gold);

  // Long dark scholar's robe with broad sleeves and gold edging.
  rect(5,14,14,16,outline); rect(6,15,12,14,coat);
  rect(3,17,4,9,outline); rect(4,18,3,7,coat);
  rect(17,17,4,9,outline); rect(17,18,3,7,coat);
  rect(4,24,3,2,skin);
  // Central embroidered panel and hanging chain.
  rect(9,15,6,14,robe); rect(8,16,1,12,gold); rect(15,16,1,12,gold);
  rect(10,16,4,2,"#51405f"); rect(11,18,2,8,"#3d334b");
  rect(8,17,2,3,gold); rect(14,17,2,3,gold);
  rect(9,20,1,4,gold); rect(14,20,1,4,gold);
  rect(11,23,2,1,gold); rect(10,24,4,1,gold); rect(11,25,2,1,gold);
  // Ornate book held on the viewer's right.
  rect(17,16,5,8,outline); rect(18,16,3,7,book);
  rect(18,17,3,1,"#9a7148"); rect(18,18,3,1,gold);
  rect(19,19,1,2,gold); rect(18,21,3,1,gold);
  rect(17,23,5,1,outline);
  // Robe hem and small shoes.
  rect(6,29,12,3,outline); rect(7,30,4,2,shoes);
  rect(13,30,4,2,shoes); rect(7,31+step,4,2,shoes);
  rect(13,31+(1-step),4,2,shoes);
}
