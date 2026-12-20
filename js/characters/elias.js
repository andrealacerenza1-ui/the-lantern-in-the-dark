import { defineCharacter } from "./shared.js";

// Elias is a complete traveller with a table-lamp for a head.
// The fisherman is a separate character and must never be used as Elias.
export default defineCharacter("elias", {
  outline:"#211b22", hair:"#211b22", skin:"#f0d9a0", coat:"#786071",
  trim:"#e6bd69", pants:"#28202e", shoes:"#17151e"
}, {
  height:136,
  role:"lamp-guide",
  head:"table-lamp",
  humanFace:false,
  humanHair:false,
  notes:"Broad pleated cream lampshade, dark socket and stem, side pull-chain, mauve-brown long coat and boots."
});

// Fine-grained pixel sprite based on the original portrait.
// No flame, eyes, mouth, hair or human head: the shade itself is his head.
export function drawEliasSprite(pixel, rect, palette, walkFrame = 0) {
  const rows = [
    "........................",
    ".........GGGGGG.........",
    "........GYYYYYYG........",
    ".......GYYYYYYYYG.......",
    "......GYYWWWWWWYYG......",
    ".....GYYWWWWWWWWYYG.....",
    "....GYYWWWWWWWWWWYYG....",
    "...GYYWWWWWWWWWWWWYYG...",
    "..GYYWWWWWWWWWWWWWWYYG..",
    "..GYYWWWWWWWWWWWWWWYYG..",
    "...GGYYYYYYYYYYYYYYGG...",
    "......GGGGGGGGGGGG.......",
    "..........TT............",
    "..........TT............",
    "..........TT............",
    ".........TTTT...........",
    "........TTTTTT..........",
    ".......CCCCCCCC.........",
    "......CCCCCCCCCC........",
    ".....CCCCCCCCCCCC.......",
    "....CCCCCCCCCCCCCC......",
    "....CCCLCCCCCCLCCC......",
    "...CCCCCCCCCCCCCCCC.....",
    "...CCCCCCCCCCCCCCCC.....",
    "...CCCCCCCCCCCCCCCC.....",
    "....CCCCCCCCCCCCCC......",
    ".....CCCCCCCCCCCC.......",
    "......CCCCCCCCCC........",
    "......PPPP..PPPP........",
    "......PPPP..PPPP........",
    "......PPPP..PPPP........",
    ".....PPPPP..PPPPP.......",
    "....PPPPPP..PPPPPP......",
    "...PPPPPPP..PPPPPPP.....",
    "...PPPPPP....PPPPPP.....",
    "........................"
  ];
  const colors = {
    G:"#211b22", Y:"#e7c56e", W:"#f7e6b2", T:"#29212d",
    C:"#786071", L:"#a18a91", P:"#28202e"
  };
  const walk = walkFrame ? 1 : 0;
  rows.forEach((row,y) => {
    [...row].forEach((ch,x) => {
      if (ch === ".") return;
      let yy=y;
      if (y >= 28 && x >= 8 && x <= 15) {
        if ((x < 12 && walk) || (x >= 12 && !walk)) yy += 1;
      }
      pixel.fillStyle = colors[ch];
      pixel.fillRect(x+1,yy,1,1);
    });
  });
  const dot=(x,y,c)=>{pixel.fillStyle=c;pixel.fillRect(x,y,1,1);};
  // Fabric folds and warm illuminated panels on the flared shade.
  [[7,6,"#d9ad4f"],[8,7,"#fff0c7"],[9,8,"#fff0c7"],[10,9,"#fff0c7"],
   [15,8,"#d9ad4f"],[16,7,"#c99d4d"],[17,6,"#d9ad4f"],
   [5,10,"#c99d4d"],[18,10,"#c99d4d"],[11,10,"#fff0c7"],[12,10,"#fff0c7"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Pull chain hangs from the right edge of the shade.
  [[20,11,"#211b22"],[20,12,"#e6bd69"],[20,13,"#211b22"],[21,14,"#e6bd69"],[21,15,"#211b22"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Socket/stem clearly connects the lampshade to the coat.
  [[10,12,"#e6bd69"],[11,12,"#e6bd69"],[12,12,"#e6bd69"],
   [11,13,"#211b22"],[12,13,"#211b22"],[11,14,"#211b22"],[12,14,"#211b22"],
   [11,15,"#211b22"],[12,15,"#211b22"],[11,16,"#211b22"],[12,16,"#211b22"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Coat lapels, buttons, cuffs and boot highlights.
  [[10,18,"#b69aa3"],[11,19,"#b69aa3"],[14,18,"#b69aa3"],[13,19,"#b69aa3"],
   [12,21,"#e6bd69"],[12,24,"#e6bd69"],[12,27,"#e6bd69"],
   [5,25,"#a18a91"],[18,25,"#a18a91"],[8,33,"#5a4a59"],[15,33,"#5a4a59"]]
    .forEach(([x,y,c])=>dot(x,y,c));
}
