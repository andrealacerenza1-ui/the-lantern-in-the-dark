import { defineCharacter } from "./shared.js";

// Elias: a full table lamp, never a candle or a human-headed character.
// His shade is deliberately tall and stepped, with a broad flat silhouette.
export default defineCharacter("elias", {
  outline:"#211b22", hair:"#211b22", skin:"#f0d9a0", coat:"#493329",
  trim:"#e6bd69", pants:"#17151e", shoes:"#100f15"
}, {
  height:148,
  role:"lamp-guide",
  head:"long-stepped-table-lamp",
  humanFace:false,
  humanHair:false,
  notes:"Long, broad, stepped cream-and-gold lampshade; flat non-pointed crown; right-side pull chain; dark socket; dark brown coat and black legs."
});

export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const dark="#211b22", rim="#8b5d2c", gold="#e6bd69";
  const cream="#f4e3b0", light="#fff0c8", brown="#493329";
  const coat="#30231f", mid="#76513a", panel="#a07850";
  const pants="#17151e", shoes="#100f15";
  const p=(x,y,w,h,c)=>{pixel.fillStyle=c;pixel.fillRect(x,y,w,h);};

  // Broad, vertically elongated shade. Its crown and lower rim are stepped,
  // but the sides stay almost vertical: absolutely no pointed/conical shape.
  p(6,0,12,1,dark); p(5,1,14,1,rim);
  p(3,2,18,1,dark); p(2,3,20,1,dark);
  p(2,4,20,7,dark); p(3,11,18,1,dark);
  p(4,12,16,1,dark);
  p(6,1,12,1,gold); p(4,2,16,1,cream);
  p(3,3,18,1,gold); p(3,4,18,2,light);
  p(3,6,18,3,cream); p(3,9,18,2,light);
  p(3,11,18,1,gold); p(4,12,16,1,rim);
  // Horizontal pleats and warm highlights.
  p(5,4,2,1,"#d4a14b"); p(17,4,2,1,"#d4a14b");
  p(5,8,2,1,"#e8c66f"); p(17,8,2,1,"#e8c66f");
  p(8,5,1,4,light); p(15,5,1,4,light);

  // The pull chain hangs from the right edge of the shade.
  p(20,10,1,3,dark); p(20,13,1,2,gold); p(19,15,2,1,dark);
  p(20,15,1,1,gold);

  // Distinct dark socket and short stem between shade and coat.
  p(9,13,6,1,gold); p(10,14,4,1,dark);
  p(10,15,4,2,dark); p(9,16,6,1,dark);

  // Full dark-brown coat, with a lighter rectangular front panel.
  p(7,17,10,1,dark); p(5,18,14,10,dark);
  p(6,18,12,9,brown); p(8,19,8,7,mid);
  p(10,19,4,8,panel); p(11,19,2,8,"#8b6545");
  p(4,19,3,8,dark); p(17,19,3,8,dark);
  p(5,20,2,6,coat); p(17,20,2,6,coat);
  p(7,27,10,2,dark);

  // Separate narrow black trousers and chunky dark shoes.
  const step=walkFrame?1:0;
  p(8,28,3,5,pants); p(13,28,3,5,pants);
  p(8,31+step,3,2,pants); p(13,31+(1-step),3,2,pants);
  p(6,33+step,6,2,shoes); p(12,33+(1-step),6,2,shoes);
  p(6,33+step,5,1,dark); p(13,33+(1-step),5,1,dark);

  // Tiny coat buttons and sleeve seams.
  p(11,22,2,1,gold); p(11,25,2,1,gold);
  p(5,24,1,2,mid); p(18,24,1,2,mid);
}
