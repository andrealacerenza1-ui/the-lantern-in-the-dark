import { defineCharacter } from "./shared.js";

export default defineCharacter("hero", {
  outline:"#211827", hair:"#4a2d37", skin:"#e8c5ae", coat:"#7946a5",
  trim:"#c99be8", pants:"#211d2b", shoes:"#30233f"
}, {
  height:116, role:"protagonist",
  notes:"Chestnut rounded bob with side-swept fringe, violet sweater, black skirt, striped socks and violet boots."
});

export function drawHeroSprite(pixel, rect, palette, walkFrame = 0) {
  const p=(x,y,w,h,c)=>{pixel.fillStyle=c;pixel.fillRect(x,y,w,h);};
  const hair="#4a2d37", light="#76503f", skin="#e8c5ae";
  const dark="#211827", violet="#7946a5", lilac="#c99be8";
  const skirt="#17151f", sock="#e4b7cf", boot="#30233f";
  const step=walkFrame?1:0;
  p(8,1,8,1,dark); p(6,2,12,2,dark); p(5,4,14,7,dark);
  p(5,8,3,5,dark); p(16,8,3,5,dark);
  p(7,3,10,3,hair); p(6,5,12,5,hair); p(6,10,2,2,hair); p(16,10,2,2,hair);
  p(8,6,8,7,skin); p(7,8,1,3,skin); p(16,8,1,3,skin);
  p(8,5,8,2,hair); p(8,7,3,1,hair); p(12,6,3,2,hair);
  p(9,4,3,1,light); p(13,4,2,1,light);
  p(10,9,1,1,dark); p(14,9,1,1,dark);
  p(9,10,1,1,"#fff0df"); p(13,10,1,1,"#fff0df");
  p(9,11,1,1,"#d69f96"); p(15,11,1,1,"#d69f96"); p(11,12,2,1,"#bd827d");
  p(6,11,2,3,hair); p(16,11,2,3,hair); p(7,13,3,2,light); p(14,13,3,2,light);
  p(10,14,4,3,skin); p(9,15,6,2,dark);
  p(7,16,10,10,dark); p(8,17,8,8,violet);
  p(6,17,3,7,dark); p(7,18,2,5,violet);
  p(15,17,3,7,dark); p(15,18,2,5,violet);
  p(8,18,8,1,lilac); p(9,22,6,1,"#68408f");
  p(6,23,3,2,skin); p(16,23,2,2,skin);
  p(8,25,8,1,dark); p(7,26,10,4,dark); p(8,26,8,3,skirt);
  p(8,29,3,3,sock); p(13,29,3,3,sock);
  p(8,30,3,1,"#76503f"); p(13,30,3,1,"#76503f");
  p(7,32+(step?1:0),5,3,boot); p(13,32+(step?0:1),5,3,boot);
  p(6,34+(step?1:0),7,1,dark); p(12,34+(step?0:1),7,1,dark);
  // The right hand grips the lantern handle: one hand on each side, never a third hand.\n  p(17,23,2,2,skin); p(18,22,2,1,dark);\n  p(16,22,3,1,dark); p(17,21,3,1,lilac);\n  p(17,22,3,5,dark); p(18,23,1,3,"#f1cb75"); p(17,27,3,1,dark);
}
