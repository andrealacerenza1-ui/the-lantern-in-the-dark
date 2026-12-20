import { defineCharacter } from "./shared.js";

export default defineCharacter("hero", {
  outline:"#211827", hair:"#4a2d37", skin:"#e8c5ae", coat:"#7946a5",
  trim:"#c99be8", pants:"#211d2b", shoes:"#30233f"
}, {
  height:116,
  role:"protagonist",
  notes:"Chestnut bob with layered fringe, striped violet sweater, black skirt, striped socks and violet boots."
});

// Pixel-by-pixel overworld sprite. The portrait's bob, sweater, skirt and boots
// are translated into a compact silhouette instead of being assembled from slabs.
export function drawHeroSprite(pixel, rect, palette, walkFrame = 0) {
  const rows = [
    "........................",
    ".........HHHHHH.........",
    ".......HHHHHHHHHH.......",
    "......HHHHHHHHHHHH......",
    ".....HHHHHHHHHHHHHH.....",
    "....HHHHHHHHHHHHHHHH....",
    "....HHHHHHHHHHHHHHHH....",
    "...HHHHHHHHHHHHHHHHHH...",
    "...HHHHHHHHHHHHHHHHHH...",
    "...HHHHHHHHHHHHHHHHHH...",
    "....HHHHHHHHHHHHHHHH....",
    ".....HHHHHHHHHHHHHH.....",
    "......HHHHHHHHHHHH......",
    ".......HHHHHHHHHH.......",
    "........HHHHHH..........",
    ".........SSSS...........",
    "......VVVVVVVVVV........",
    ".....VVVVVVVVVVVV.......",
    "....VVVVVVVVVVVVVV......",
    "....VVVvVVVVVVvVVV......",
    "....VVVVVVVVVVVVVV......",
    "....VVVVVVVVVVVVVV......",
    ".....VVVVVVVVVVVV.......",
    "......VVVVVVVVVV........",
    "......BBBBBBBBBB........",
    ".....BBBBBBBBBBBB.......",
    ".....BBBBBBBBBBBB.......",
    "......BBBBBBBBBB........",
    "........SS..SS...........",
    "........SS..SS...........",
    "........PP..PP...........",
    ".......PPPP.PPPP..........",
    "......PPPP..PPPP..........",
    "......PPPP..PPPP..........",
    ".......PPPPPPPP............",
    "........................"
  ];
  const colors = {
    H:"#4a2d37", h:"#76503f", S:"#e8c5ae", V:"#7946a5", v:"#c99be8",
    B:"#17151f", P:"#30233f"
  };
  const walk = walkFrame ? 1 : 0;
  rows.forEach((row,y) => {
    [...row].forEach((ch,x) => {
      if (ch === ".") return;
      let yy=y;
      // Alternate the feet and socks while leaving the body silhouette stable.
      if (y >= 28 && x >= 8 && x <= 15) {
        if ((x < 12 && walk) || (x >= 12 && !walk)) yy += 1;
      }
      pixel.fillStyle = colors[ch];
      pixel.fillRect(x+1,yy,1,1);
    });
  });
  // Face details and the portrait's signature striped sweater.
  const dot=(x,y,c)=>{pixel.fillStyle=c;pixel.fillRect(x,y,1,1);};
  [[9,9,"#f0d2bd"],[14,9,"#f0d2bd"],[10,10,"#211827"],[15,10,"#211827"],
   [12,12,"#b77f80"],[8,19,"#a77ac5"],[9,19,"#d4b0e8"],[15,19,"#a77ac5"],
   [8,22,"#a77ac5"],[9,22,"#d4b0e8"],[15,22,"#a77ac5"],
   [8,31,"#c99be8"],[9,31,"#c99be8"],[14,31,"#c99be8"],[15,31,"#c99be8"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Layered fringe and tapered side locks frame the face.
  [[8,7,"#76503f"],[9,8,"#76503f"],[10,7,"#76503f"],[13,7,"#76503f"],
   [14,8,"#76503f"],[15,7,"#76503f"],[7,10,"#76503f"],[17,10,"#76503f"],
   [7,11,"#4a2d37"],[17,11,"#4a2d37"],[8,13,"#76503f"],[16,13,"#76503f"]]
    .forEach(([x,y,c])=>dot(x,y,c));
}
