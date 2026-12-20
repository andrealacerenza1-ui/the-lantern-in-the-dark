import { defineCharacter } from "./shared.js";

// Elias: a tall, dark-coated traveller with a long, stepped table-lamp head.
// No face, hair, eyes or human features on the lamp.
export default defineCharacter("elias", {
  outline:"#211b22", hair:"#211b22", skin:"#f0d9a0", coat:"#49362e",
  trim:"#e6bd69", pants:"#211d20", shoes:"#17151e"
}, {
  height:148,
  role:"lamp-guide",
  head:"long-stepped-table-lamp",
  humanFace:false,
  humanHair:false,
  notes:"Long, broad, squared cream-and-gold lampshade with stepped rim, right-side pull chain, dark socket, brown coat and black trousers."
});

export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const fill=(x,y,w,h,c)=>{pixel.fillStyle=c;pixel.fillRect(x,y,w,h);};
  const step=walkFrame?1:0;

  // Shade: taller than before, broad and squared with a softly rounded crown.
  // Its sides stay almost vertical; there is deliberately no pointed/conical tip.
  fill(7,0,10,1,"#211b22");
  fill(5,1,14,1,"#211b22");
  fill(4,2,16,2,"#211b22");
  fill(3,4,18,7,"#211b22");
  fill(4,11,16,2,"#211b22");
  fill(7,0,10,1,"#d4a94f");
  fill(5,1,14,1,"#f5df9b");
  fill(4,2,16,2,"#f0d58b");
  fill(3,4,18,2,"#f5df9b");
  fill(3,6,18,3,"#f0d58b");
  fill(3,9,18,2,"#e8c66f");
  fill(4,11,16,1,"#d4a94f");
  fill(5,12,14,1,"#211b22");
  // Bright inner fabric and layered gold lower rim.
  fill(6,4,2,6,"#fff0c7"); fill(8,3,2,7,"#f8e9b9");
  fill(10,3,5,7,"#f7e6b2"); fill(15,4,3,6,"#e6c77e");
  fill(3,9,18,1,"#c99d4d"); fill(4,11,16,1,"#f0ce76");

  // Right-side pull chain, attached directly to the lower rim.
  fill(20,10,1,3,"#211b22"); fill(20,13,1,2,"#e6bd69");
  fill(19,15,3,2,"#211b22"); fill(20,16,1,1,"#f7e6b2");

  // Socket and short dark stem.
  fill(9,13,6,1,"#e6bd69");
  fill(10,14,4,3,"#211b22");
  fill(9,16,6,2,"#211b22");

  // Long, compact dark-brown coat with a lighter central front panel.
  fill(5,18,14,11,"#211b22");
  fill(6,19,12,9,"#49362e");
  fill(7,19,3,8,"#76533a");
  fill(14,19,3,8,"#382a27");
  fill(10,19,4,9,"#9b7653");
  fill(11,20,2,7,"#b18a60");
  fill(4,19,3,8,"#211b22"); fill(17,19,3,8,"#211b22");
  fill(5,20,2,6,"#49362e"); fill(17,20,2,6,"#49362e");
  fill(8,27,8,2,"#211b22");
  fill(9,28,6,2,"#49362e");
  // Buttons and restrained coat seams.
  fill(12,21,1,1,"#e6bd69"); fill(12,24,1,1,"#e6bd69");
  fill(8,22,1,4,"#76533a"); fill(15,22,1,4,"#382a27");

  // Separate black trousers and shoes; alternate the stride by one pixel.
  fill(8,29,3,4,"#211d20"); fill(13,29,3,4,"#211d20");
  if(step){ fill(8,31,3,2,"#17151e"); fill(13,29,3,2,"#17151e"); }
  else { fill(8,29,3,2,"#17151e"); fill(13,31,3,2,"#17151e"); }
  fill(6,33+(step?1:0),6,2,"#17151e");
  fill(12,33+(step?0:1),6,2,"#17151e");
}