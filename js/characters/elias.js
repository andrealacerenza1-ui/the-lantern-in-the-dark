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

  // Front: 8px shade plus a 1px chain = 9px overall, against 10px shoulders.
  // The head is shorter and clearly narrower, while retaining the gradual lampshade flare.
  f(11,0,2,1,d); f(11,0,2,1,g);
  f(10,1,4,1,d); f(10,1,4,1,c);
  f(10,2,4,1,d); f(10,2,4,1,w);
  f(9,3,6,1,d); f(9,3,6,1,g);
  f(9,4,6,1,d); f(9,4,6,1,w);
  f(8,5,8,1,d); f(8,5,8,1,c);
  f(8,6,8,1,d); f(8,6,8,1,w);
  f(8,7,8,1,d); f(8,7,8,1,g);
  f(8,8,8,1,g); f(9,8,6,1,r);
  // Fine pull-chain on the right, within the 9px overall head silhouette.
  f(15,6,1,2,d); f(15,8,1,2,g);
  // Socket continues into a visible dark lamp stem: no floating head.
  f(9,9,6,1,g); f(10,10,4,2,d); f(9,12,6,1,d);
  f(10,13,4,4,d);
  // Narrow shoulders join the stem and the coat into one continuous silhouette.
  f(8,16,8,2,d); f(7,17,10,2,d);
  f(9,16,1,2,g); f(14,16,1,2,g);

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
