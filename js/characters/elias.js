import { defineCharacter } from "./shared.js";

// Elias is a tall, slim traveller with a real table-lamp for a head.
// The fisherman is a separate character.
export default defineCharacter("elias", {
  outline:"#211b22", hair:"#211b22", skin:"#f0d9a0", coat:"#786071",
  trim:"#e6bd69", pants:"#28202e", shoes:"#17151e"
}, {
  height:148,
  role:"lamp-guide",
  head:"table-lamp",
  humanFace:false,
  humanHair:false,
  notes:"Narrower cream-and-gold flared lampshade, visible socket and pull-chain, tall slim coat, narrow trousers and boots."
});

export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  // The head is narrower than before; the long coat and legs make Elias taller
  // and slimmer while keeping the lamp silhouette unmistakable.
  const rows = [
    "........................",
    "..........GGGG..........",
    ".........GYYYYG.........",
    "........GYYYYYYG........",
    ".......GYYWWWWYYG.......",
    "......GYYWWWWWWYYG......",
    ".....GYYWWWWWWWWYYG.....",
    ".....GYYWWWWWWWWYYG.....",
    "......GYYWWWWWWYYG......",
    ".......GGYYYYYYGG.......",
    ".........GGGGGG..........",
    "..........TT............",
    "..........TT............",
    "..........TT............",
    ".........TTTT...........",
    ".........TTTT...........",
    "........CCCCCC..........",
    ".......CCCCCCCC..........",
    "......CCCCCCCCCC.........",
    "......CCCLLLLCCC.........",
    "......CCCCCCCCCC.........",
    ".......CCCCCCCC..........",
    ".......CCCCCCCC..........",
    "........CCCCCC............",
    "........CCCCCC............",
    "........CCCCCC............",
    "........PP..PP............",
    "........PP..PP............",
    "........PP..PP............",
    "........PP..PP............",
    ".......PPP..PPP...........",
    ".......PPP..PPP...........",
    ".......PPP..PPP...........",
    ".......PPP..PPP...........",
    ".......PPPPPPPP............",
    "........................"
  ];
  const colors = {
    G:"#211b22", Y:"#e7c56e", W:"#f7e6b2", T:"#29212d",
    C:"#786071", L:"#a18a91", P:"#28202e"
  };
  const walk=walkFrame?1:0;
  rows.forEach((row,y)=>{
    [...row].forEach((ch,x)=>{
      if(ch===".") return;
      let yy=y;
      if(y>=26 && x>=9 && x<=14){
        if((x<12 && walk)||(x>=12 && !walk)) yy+=1;
      }
      pixel.fillStyle=colors[ch];
      pixel.fillRect(x,yy,1,1);
    });
  });
  const dot=(x,y,c)=>{pixel.fillStyle=c;pixel.fillRect(x,y,1,1);};
  // Pleated shade highlights, warm inner glow and dark outer rim.
  [[8,4,"#d9ad4f"],[9,5,"#fff0c7"],[10,6,"#fff0c7"],[11,7,"#fff0c7"],
   [15,5,"#d9ad4f"],[14,6,"#fff0c7"],[13,7,"#fff0c7"],
   [7,8,"#c99d4d"],[16,8,"#c99d4d"],[10,8,"#fff0c7"],[13,8,"#fff0c7"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Pull chain is attached to the right rim and hangs beside the shoulder.
  [[17,9,"#211b22"],[17,10,"#e6bd69"],[18,11,"#211b22"],[18,12,"#e6bd69"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Socket and stem visibly join the shade to the body.
  [[10,10,"#e6bd69"],[11,10,"#e6bd69"],[12,10,"#e6bd69"],
   [11,11,"#211b22"],[12,11,"#211b22"],[11,12,"#211b22"],[12,12,"#211b22"],
   [11,13,"#211b22"],[12,13,"#211b22"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Long narrow lapels, buttons and coat cuffs.
  [[9,17,"#b69aa3"],[10,18,"#b69aa3"],[14,17,"#b69aa3"],[13,18,"#b69aa3"],
   [12,20,"#e6bd69"],[12,23,"#e6bd69"],[12,25,"#e6bd69"],
   [7,21,"#a18a91"],[16,21,"#a18a91"],[9,32,"#5a4a59"],[14,32,"#5a4a59"]]
    .forEach(([x,y,c])=>dot(x,y,c));
}
