import { defineCharacter } from "./shared.js";

// Elias is a very slim traveller with a broad, flat-topped stepped table-lamp for a head.
export default defineCharacter("elias", {
  outline:"#211b22", hair:"#211b22", skin:"#f0d9a0", coat:"#493329",
  trim:"#e6bd69", pants:"#17151e", shoes:"#100f15"
}, {
  height:148, role:"lamp-guide", head:"broad-flat-stepped-table-lamp",
  humanFace:false, humanHair:false,
  notes:"Broad flat crown with a gradual stepped flare, short visible socket/neck, right pull-chain, very slim dark coat and legs."
});

export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const d="#211b22", g="#e6bd69", r="#8b5d2c";
  const c="#f4e3b0", w="#fff0c8", b="#493329";
  const m="#76513a", q="#a07850", p="#17151e", s="#100f15";
  const f=(x,y,a,h,col)=>{pixel.fillStyle=col;pixel.fillRect(x,y,a,h);};

  // Broad, flat crown: the shade widens in clear steps instead of forming a point.
  f(9,0,6,1,d); f(9,0,6,1,g);
  f(8,1,8,1,d); f(8,1,8,1,c);
  f(8,2,8,1,d); f(8,2,8,1,w);
  f(7,3,10,1,d); f(7,3,10,1,g);
  f(7,4,10,1,d); f(7,4,10,1,w);
  f(6,5,12,1,d); f(6,5,12,1,c);
  f(6,6,12,1,d); f(6,6,12,1,w);
  f(6,7,12,1,d); f(6,7,12,1,g);
  f(6,8,12,1,g); f(7,8,10,1,r);
  // Fine pull-chain on the right.
  f(17,6,1,2,d); f(17,8,1,2,g);

  // Short socket and neck: only four rows between the shade and shoulders.
  f(9,9,6,1,g); f(10,10,4,1,d); f(10,11,4,1,d); f(9,12,6,1,d);
  // Shoulders join directly beneath the shortened neck.
  f(8,13,8,2,d); f(7,14,10,2,d);
  f(9,13,1,2,g); f(14,13,1,2,g);

  // Slim coat, lengthened slightly to preserve the original overall proportions.
  f(9,16,6,1,d); f(7,17,10,10,d);
  f(8,17,8,9,b); f(9,18,6,7,m);
  f(11,18,2,8,q); f(10,18,1,7,"#8b6545");
  f(6,18,2,8,d); f(16,18,2,8,d);
  f(7,19,1,6,m); f(16,19,1,6,m);
  f(8,26,8,2,d);

  // Thin separated trousers and small shoes.
  const step=walkFrame?1:0;
  f(9,28,2,5,p); f(13,28,2,5,p);
  f(9,32+step,2,1,p); f(13,32+(1-step),2,1,p);
  f(7,33+step,5,2,s); f(12,33+(1-step),5,2,s);
  f(7,33+step,4,1,d); f(13,33+(1-step),4,1,d);
  f(11,20,2,1,g); f(11,24,2,1,g);
}
