import { defineCharacter } from "./shared.js";

// Elias is a very slim traveller with a tall, stepped table-lamp for a head.
export default defineCharacter("elias", {
  outline:"#211b22", hair:"#211b22", skin:"#f0d9a0", coat:"#493329",
  trim:"#e6bd69", pants:"#17151e", shoes:"#100f15"
}, {
  height:148, role:"lamp-guide", head:"tall-slim-stepped-table-lamp",
  humanFace:false, humanHair:false,
  notes:"Vertically elongated shade, narrow profile, flat stepped crown, right pull-chain, very slim dark coat and legs."
});

export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const d="#211b22", g="#e6bd69", r="#8b5d2c";
  const c="#f4e3b0", w="#fff0c8", b="#493329";
  const m="#76513a", q="#a07850", p="#17151e", s="#100f15";
  const f=(x,y,a,h,col)=>{pixel.fillStyle=col;pixel.fillRect(x,y,a,h);};

  // Front: a slimmer, vertically elongated lampshade.
  // It narrows steadily toward the top and flares gently toward the lower rim.
  // Maximum width is 12 pixels, close to the width of Elias's shoulders.
  f(10,0,4,1,d); f(11,0,2,1,g);
  f(10,1,4,1,d); f(11,1,2,1,c);
  f(9,2,6,1,d); f(10,2,4,1,w);
  f(9,3,6,1,d); f(10,3,4,1,g);
  f(8,4,8,1,d); f(9,4,6,1,w);
  f(8,5,8,1,d); f(9,5,6,1,c);
  f(7,6,10,1,d); f(8,6,8,1,w);
  f(7,7,10,1,d); f(8,7,8,1,c);
  f(6,8,12,1,d); f(7,8,10,1,w);
  f(6,9,12,1,d); f(7,9,10,1,c);
  f(6,10,12,1,d); f(7,10,10,1,w);
  // Narrow stepped lower rim.
  f(6,11,12,1,d); f(7,11,10,1,g);
  f(6,12,12,1,g); f(7,12,10,1,r);
  // Pull-chain hangs just outside the right edge.
  f(18,9,1,3,d); f(18,12,1,2,g); f(17,14,2,1,d);
  // Socket and short stem below the shade.
  f(9,14,6,1,g); f(10,15,4,2,d); f(9,17,6,1,d);

  // Very slim dark coat: narrow shoulders, fitted waist, long silhouette.
  f(9,18,6,1,d); f(7,19,10,9,d);
  f(8,19,8,8,b); f(9,20,6,6,m);
  f(11,20,2,7,q); f(10,20,1,6,"#8b6545");
  f(6,20,2,7,d); f(16,20,2,7,d);
  f(7,21,1,5,m); f(16,21,1,5,m);
  f(8,27,8,2,d);

  // Thin separated trousers and small shoes.
  const step=walkFrame?1:0;
  f(9,28,2,5,p); f(13,28,2,5,p);
  f(9,32+step,2,1,p); f(13,32+(1-step),2,1,p);
  f(7,33+step,5,2,s); f(12,33+(1-step),5,2,s);
  f(7,33+step,4,1,d); f(13,33+(1-step),4,1,d);
  f(11,22,2,1,g); f(11,25,2,1,g);
}
