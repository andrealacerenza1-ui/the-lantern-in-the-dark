import { defineCharacter } from "./shared.js";

export default defineCharacter("hero", {
  outline:"#211827", hair:"#4a2d37", skin:"#e8c5ae", coat:"#7946a5",
  trim:"#c99be8", pants:"#211d2b", shoes:"#30233f"
}, {
  height:116,
  role:"protagonist",
  notes:"Chestnut bob with layered fringe, violet striped sweater, black skirt, striped socks and violet boots."
});

export function drawHeroSprite(pixel, rect, palette, walkFrame = 0) {
  // 24x36 silhouette: rounded bob, tapered cheeks, shaped sleeves and skirt.
  const rows = [
    "........................",
    ".........HHHHHH.........",
    ".......HHHHHHHHHH.......",
    "......HHHHHHHHHHHH......",
    ".....HHHHHHHHHHHHHH.....",
    "....HHHHHHHHHHHHHHHH....",
    "....HHHHSSSSSSSSHHHH....",
    "...HHHSSSSSSSSSSHHH...",
    "...HHHSSSSSSSSSSHHH...",
    "...HHHHSSSSSSSSHHHH....",
    "....HHHHSSSSSSHHHH.....",
    ".....HHHHHHHHHHHH......",
    "......HHHHHHHHHH.......",
    ".......HHHHHHHH........",
    "........HHHHHH..........",
    ".........SSSS...........",
    "........VVVVVV...........",
    ".......VVVVVVVV..........",
    "......VVVVVVVVVV..........",
    ".....VVVvVVVVvVVV.........",
    ".....VVVVVVVVVVVV.........",
    "......VVVVVVVVVV..........",
    ".......VVVVVVVV...........",
    "........VVVVVV.............",
    ".......BBBBBBBB............",
    "......BBBBBBBBBB...........",
    "......BBBBBBBBBB...........",
    ".......BBBBBBBB............",
    "........SS..SS..............",
    "........SS..SS..............",
    "........PP..PP..............",
    ".......PPP..PPP.............",
    "......PPPP..PPPP............",
    "......PPPP..PPPP............",
    ".......PPPPPPPP..............",
    "........................"
  ];
  const colors = {
    H:"#4a2d37", S:"#e8c5ae", V:"#7946a5", v:"#c99be8",
    B:"#17151f", P:"#30233f"
  };
  const walk = walkFrame ? 1 : 0;
  rows.forEach((row,y) => {
    [...row].forEach((ch,x) => {
      if (ch === ".") return;
      let yy=y;
      if (y >= 28 && x >= 8 && x <= 15) {
        if ((x < 12 && walk) || (x >= 12 && !walk)) yy += 1;
      }
      pixel.fillStyle=colors[ch];
      pixel.fillRect(x,yy,1,1);
    });
  });
  const dot=(x,y,c)=>{pixel.fillStyle=c;pixel.fillRect(x,y,1,1);};
  // Face: eyes, soft cheek pixels and a small mouth; fringe remains visibly layered.
  [[9,9,"#30202a"],[14,9,"#30202a"],[9,8,"#fff0df"],[14,8,"#fff0df"],
   [11,11,"#c98e88"],[12,11,"#c98e88"],[8,10,"#d69f96"],[15,10,"#d69f96"],
   [8,19,"#c99be8"],[9,19,"#e0c2ef"],[14,19,"#e0c2ef"],[15,19,"#c99be8"],
   [8,22,"#c99be8"],[9,22,"#e0c2ef"],[14,22,"#e0c2ef"],[15,22,"#c99be8"],
   [8,31,"#c99be8"],[9,31,"#c99be8"],[14,31,"#c99be8"],[15,31,"#c99be8"]]
    .forEach(([x,y,c])=>dot(x,y,c));
  // Chestnut highlights, side locks and separate fringe tufts.
  [[8,5,"#76503f"],[9,4,"#76503f"],[10,5,"#76503f"],[12,4,"#76503f"],
   [14,5,"#76503f"],[15,4,"#76503f"],[7,7,"#76503f"],[16,7,"#76503f"],
   [7,10,"#76503f"],[16,10,"#76503f"],[7,11,"#4a2d37"],[16,11,"#4a2d37"],
   [8,13,"#76503f"],[15,13,"#76503f"]]
    .forEach(([x,y,c])=>dot(x,y,c));
}
