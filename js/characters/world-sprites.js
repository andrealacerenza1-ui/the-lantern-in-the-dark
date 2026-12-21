import { pixelCharacterStyle } from "./index.js";
import { drawFishermanSprite } from "./fisherman.js";
import { drawHeroSprite } from "./hero.js";
import { drawEliasSprite } from "./elias.js";
import { drawMiraSprite } from "./mira.js";
import { drawArchivistSprite } from "./archivist.js";
import { drawActorSprite } from "./actor.js";
import { drawClockkeeperSprite } from "./clockkeeper.js";

const pixelSpriteCache = Object.create(null);

export function makePixelCharacter(id, walkFrame = 0) {
  // Purpose-built full-body map sprites; close-up dialogue portraits stay separate.
  const cacheKey = id + ":" + walkFrame;
  if (pixelSpriteCache[cacheKey]) return pixelSpriteCache[cacheKey];

  const canvasSprite = document.createElement("canvas");
  canvasSprite.width = 24;
  canvasSprite.height = 36;
  const pixel = canvasSprite.getContext("2d");
  pixel.imageSmoothingEnabled = false;
  const style = pixelCharacterStyle[id] || pixelCharacterStyle.hero;
  const rect = (x, y, w, h, color) => {
    pixel.fillStyle = color;
    pixel.fillRect(x, y, w, h);
  };
  const { outline, hair, skin, coat, trim, pants, shoes } = style;

  if (id === "hero" || id === "elias") {
    (id === "hero" ? drawHeroSprite : drawEliasSprite)(pixel, rect, style, walkFrame);
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  const dedicatedRenderers = {
    mira: drawMiraSprite,
    archivist: drawArchivistSprite,
    actor: drawActorSprite,
    clockkeeper: drawClockkeeperSprite
  };
  if (dedicatedRenderers[id]) {
    dedicatedRenderers[id](pixel, rect, style, walkFrame);
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  if (id === "fisherman") {
    drawFishermanSprite(pixel, rect, style, walkFrame);
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  // Cute compact chibi sprites: small heads, slim silhouettes and readable outfits.
  // Dialogue portraits remain the original artwork.
  if (id === "hero") {
    // The heroine: compact chestnut bob with stepped, tapered locks (not square slabs).
    rect(9,1,6,1,"#211827"); rect(7,2,10,2,"#4a2b36");
    rect(6,4,12,6,"#392331"); rect(8,5,8,7,"#e4c4ae");
    rect(7,7,2,3,"#392331"); rect(15,7,2,3,"#392331");
    rect(9,8,2,2,"#292033"); rect(13,8,2,2,"#292033");
    rect(9,8,1,1,"#fff0df"); rect(13,8,1,1,"#fff0df");
    rect(10,11,4,1,"#bd8d83");
    // Short, staggered side strands frame the cheeks and stop above the shoulders.
    rect(6,7,2,5,"#70452f"); rect(16,7,2,5,"#70452f");
    rect(7,11,2,3,"#87583b"); rect(15,11,2,3,"#87583b");
    rect(8,13,2,2,"#70452f"); rect(14,13,2,2,"#70452f");
    rect(8,14,8,2,"#211827");
    // Violet shirt, arms, trousers and boots.
    rect(6,16,12,10,"#292033"); rect(7,17,10,8,"#8050a8");
    rect(8,18,8,1,"#c99be8"); rect(8,22,8,1,"#c99be8");
    rect(4,17,3,6,"#8050a8"); rect(17,17,3,6,"#8050a8");
    rect(4,22,3,2,"#e4cda9"); rect(17,22,3,2,"#e4cda9");
    rect(8,25,8,4,"#17151e"); rect(9,29,2,3,"#d5a5d7");
    rect(13,29,2,3,"#d5a5d7"); rect(7,32,5,2,"#30233f");
    rect(12,32,5,2,"#30233f"); rect(6,34,6,1,"#211827"); rect(12,34,6,1,"#211827");
  } else if (id === "elias") {
    // Legacy fallback only: Elias is rendered by drawEliasSprite above as a table-lamp-headed traveller.
    rect(8,1,8,1,"#30251f"); rect(6,2,12,2,"#30251f");
    rect(5,4,14,8,"#30251f"); rect(7,5,10,6,"#9b6b35");
    rect(8,6,8,4,"#c18a42"); rect(10,6,4,5,"#f0b94f");
    rect(11,5,2,1,"#fff0b0"); rect(7,4,2,2,"#e6bd68"); rect(15,4,2,2,"#e6bd68");
    rect(6,11,12,2,"#30251f"); rect(9,13,6,2,"#49362e");
    rect(6,15,12,12,"#30251f"); rect(7,16,10,10,"#76533a");
    rect(8,17,3,8,"#8b6545"); rect(13,17,3,8,"#60432f");
    rect(11,16,2,10,"#d0a15e"); rect(10,19,4,2,"#49362e");
    rect(4,16,3,8,"#49362e"); rect(17,16,3,8,"#49362e");
    rect(4,23,3,2,"#c18a42"); rect(17,23,3,2,"#c18a42");
    rect(8,26,8,4,"#30251f"); rect(8,29,3,4,"#49362e");
    rect(13,29,3,4,"#49362e"); rect(7,32,5,2,"#28211f");
    rect(12,32,5,2,"#28211f"); rect(6,34,6,1,"#30251f"); rect(12,34,6,1,"#30251f");
  } else if (id === "mira") {
    // Mira: softly rounded head, chestnut/plum hair framing her face,
    // visible eyes, and a distinct rose-coloured outfit.
    rect(9,2,6,1,"#35222e"); rect(7,3,10,2,"#35222e");
    rect(6,5,12,7,"#704653"); rect(8,5,8,7,"#efc7b5");
    rect(7,7,2,4,"#704653"); rect(15,7,2,4,"#704653");
    rect(9,8,2,2,"#27202b"); rect(13,8,2,2,"#27202b");
    rect(9,8,1,1,"#fff0df"); rect(13,8,1,1,"#fff0df");
    rect(10,11,4,1,"#b87982");
    rect(5,8,3,11,"#57283f"); rect(16,7,3,12,"#57283f");
    rect(6,13,12,2,"#4b293d");
    rect(6,15,12,10,"#542b49"); rect(7,16,10,8,"#b45f86");
    rect(8,17,8,2,"#e9a6bf"); rect(4,17,3,7,"#b45f86");
    rect(17,17,3,7,"#b45f86"); rect(4,23,3,2,"#efc7b5");
    rect(17,23,3,2,"#efc7b5"); rect(8,25,8,4,"#292333");
    rect(9,29,2,3,"#3b2b42"); rect(13,29,2,3,"#3b2b42");
    rect(6,32,6,2,"#17151e"); rect(12,32,6,2,"#17151e");
  } else if (id === "archivist") {
    rect(6,2,12,8,"#211d30"); rect(7,1,10,4,"#554765"); rect(5,5,14,8,"#76658a");
    rect(8,5,8,7,"#d8d1df"); rect(9,6,6,6,"#e5c4a8"); rect(7,8,2,5,"#e6e0e9");
    rect(15,8,2,5,"#e6e0e9"); rect(9,8,2,2,"#292033"); rect(13,8,2,2,"#292033");
    rect(6,12,12,3,"#292437"); rect(4,15,16,15,"#292437"); rect(6,16,12,12,"#51435f");
    rect(5,18,3,8,"#76658a"); rect(16,18,3,8,"#76658a"); rect(8,17,2,10,"#c4a56e");
    rect(14,17,2,10,"#c4a56e"); rect(10,17,4,10,"#30283d"); rect(11,18,2,7,"#b99b69");
    rect(5,29,14,3,"#51435f"); rect(6,32,5,2,"#d8d1df"); rect(13,32,5,2,"#d8d1df");
  } else if (id === "actor") {
    rect(6,2,12,9,"#3a1c35"); rect(8,1,8,4,"#a52f58"); rect(5,5,3,12,"#a52f58");
    rect(16,5,3,12,"#a52f58"); rect(3,12,3,8,"#7f244b"); rect(18,12,3,8,"#7f244b");
    rect(8,5,8,7,"#efc5ae"); rect(7,7,4,3,"#34213b"); rect(13,7,4,3,"#34213b");
    rect(8,8,2,1,"#b6a4d5"); rect(14,8,2,1,"#b6a4d5"); rect(11,8,2,1,"#3a2440");
    rect(8,12,8,2,"#3a1c35"); rect(7,14,10,10,"#34203f"); rect(8,15,8,8,"#5a376d");
    rect(5,15,3,8,"#3a1c35"); rect(16,15,3,8,"#3a1c35"); rect(8,22,8,3,"#30213d");
    rect(4,24,16,7,"#34203f"); rect(6,25,12,5,"#674477"); rect(5,30,14,3,"#2a2037");
    rect(7,33,4,2,"#201a2a"); rect(13,33,4,2,"#201a2a");
  } else if (id === "clockkeeper") {
    rect(7,2,10,7,"#282536"); rect(8,1,8,4,"#d7d2df"); rect(6,4,3,6,"#b8b4c8");
    rect(15,4,3,6,"#b8b4c8"); rect(8,5,8,7,"#e2c2a8"); rect(9,7,2,2,"#302437");
    rect(13,7,2,2,"#302437"); rect(7,11,10,3,"#d7d2df"); rect(5,14,14,16,"#2c2527");
    rect(6,15,12,14,"#896a45"); rect(7,16,3,11,"#b28a58"); rect(14,16,3,11,"#b28a58");
    rect(10,15,4,12,"#30283a"); rect(10,16,4,3,"#9d315d"); rect(11,19,2,3,"#c34b75");
    rect(4,18,3,8,"#896a45"); rect(17,18,3,8,"#896a45"); rect(4,24,3,2,"#e2c2a8");
    rect(17,24,3,2,"#e2c2a8"); rect(8,29,8,3,"#282332"); rect(9,31,2,3,"#25202d");
    rect(13,31,2,3,"#25202d"); rect(7,34,5,1,"#17151e"); rect(12,34,5,1,"#17151e");
    rect(18,22,2,4,"#e4c77c"); rect(19,23,1,2,"#fff0b0");
  } else if (id === "shadow") {
    // Floating hooded void, based on the boss portrait: no human face or legs.
    rect(10,0,4,2,"#20192c"); rect(8,2,8,2,"#30233f");
    rect(6,4,12,4,"#211a30"); rect(5,7,14,5,"#171321");
    rect(7,5,10,10,"#090811"); rect(8,6,8,7,"#05040a");
    // Only two glowing amber eyes in the dark hood.
    rect(8,8,3,3,"#ffe36a"); rect(13,8,3,3,"#ffe36a");
    rect(9,8,1,2,"#fff3a8"); rect(14,8,1,2,"#fff3a8");
    // Ragged cloak shoulders and torn side wisps.
    rect(3,11,18,7,"#171321"); rect(4,12,16,7,"#30233f");
    rect(2,14,3,8,"#211a30"); rect(19,13,3,9,"#211a30");
    rect(3,20,3,5,"#30233f"); rect(18,20,3,6,"#30233f");
    // Long tapering shadow robe, with uneven floating tatters instead of feet.
    rect(5,17,14,9,"#171321"); rect(7,18,10,10,"#20192c");
    rect(8,20,3,7,"#30233f"); rect(14,20,3,7,"#30233f");
    rect(6,26,4,5,"#171321"); rect(14,26,4,5,"#171321");
    rect(5,29,3,4,"#211a30"); rect(16,29,3,4,"#211a30");
    rect(7,31,2,4,"#30233f"); rect(10,30,2,5,"#171321");
    rect(13,31,2,4,"#30233f"); rect(17,30,2,4,"#171321");
    rect(8,17,1,5,"#51445f"); rect(15,17,1,5,"#51445f");
  } else if (id === "mask") {
    // A floating porcelain theatre mask framed by long curled crimson twin locks.
    // The mask has no human torso or legs.
    rect(5,3,3,5,"#54203c"); rect(16,3,3,5,"#54203c");
    rect(3,6,4,5,"#7d2947"); rect(17,6,4,5,"#7d2947");
    rect(3,11,3,8,"#a63c5c"); rect(18,11,3,8,"#a63c5c");
    rect(4,18,3,6,"#62213d"); rect(17,18,3,6,"#62213d");
    rect(5,23,3,5,"#8e2d4d"); rect(16,23,3,5,"#8e2d4d");
    rect(7,2,10,2,"#211b2a"); rect(6,4,12,15,"#211b2a");
    rect(7,5,10,13,"#eee3d5"); rect(8,6,8,11,"#f6eadc");
    // High brow and deep, angled black eye hollows.
    rect(8,7,4,1,"#d4c7c7"); rect(12,7,4,1,"#d4c7c7");
    rect(8,8,4,2,"#171321"); rect(12,8,4,2,"#171321");
    rect(7,9,2,2,"#171321"); rect(15,9,2,2,"#171321");
    rect(9,9,1,1,"#090811"); rect(14,9,1,1,"#090811");
    // Blue tear streaks, red cheek paint and a small dark mouth.
    rect(8,10,1,4,"#586d9b"); rect(15,10,1,4,"#586d9b");
    rect(7,13,2,2,"#b84e63"); rect(15,13,2,2,"#b84e63");
    rect(10,14,4,1,"#4b2737"); rect(11,15,2,1,"#a64c5d");
    rect(9,17,6,1,"#d7c7bc");
    // Curl highlights and small red-purple coils near the lower ends.
    rect(4,8,2,3,"#b94b66"); rect(18,8,2,3,"#b94b66");
    rect(4,24,3,3,"#b94b66"); rect(17,24,3,3,"#b94b66");
    rect(3,27,4,2,"#7d2947"); rect(17,27,4,2,"#7d2947");
  }
  if (["hero","mira","archivist","actor","clockkeeper","elias","shadow","mask"].includes(id)) {
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  // The Shadow is a floating, ragged silhouette with unmistakable glowing yellow eyes.
  // It is not a humanoid with a normal face or clothes.
  if (id === "shadow") {
    rect(10, 1, 4, 3, "#292536");
    rect(7, 4, 10, 3, "#201d2b");
    rect(4, 7, 16, 11, "#171520");
    rect(6, 8, 12, 9, "#302a3d");
    rect(3, 12, 4, 10, "#201d2b");
    rect(17, 11, 4, 12, "#201d2b");
    rect(5, 17, 4, 8, "#171520");
    rect(15, 17, 4, 9, "#171520");
    rect(8, 9, 3, 3, "#ffe36a");
    rect(14, 9, 3, 3, "#ffe36a");
    rect(9, 10, 1, 2, "#fff8c4");
    rect(15, 10, 1, 2, "#fff8c4");
    rect(11, 14, 2, 3, "#08080e");
    rect(2, 21, 3, 7, "#292536");
    rect(19, 22, 3, 7, "#292536");
    rect(7, 25, 3, 7, "#171520");
    rect(14, 25, 3, 7, "#171520");
    rect(4, 31, 4, 3, "#302a3d");
    rect(16, 31, 4, 3, "#302a3d");
    rect(9, 4, 2, 3, "#51445f");
    rect(14, 5, 2, 2, "#51445f");
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  // The Mask is a floating theatrical mask framed by long crimson hair.
  // The mask itself is the whole character silhouette, not a human head on a body.
  if (id === "mask") {
    rect(10, 0, 4, 3, "#6b2638");
    rect(7, 2, 3, 5, "#a33b50");
    rect(14, 2, 3, 5, "#a33b50");
    rect(4, 6, 4, 15, "#7e293f");
    rect(16, 6, 4, 15, "#7e293f");
    rect(6, 8, 12, 17, "#30212b");
    rect(7, 9, 10, 14, "#e8d4ae");
    rect(8, 10, 8, 11, "#f3e5c5");
    rect(5, 13, 2, 8, "#b94b5d");
    rect(17, 13, 2, 8, "#b94b5d");
    rect(8, 13, 3, 3, "#30212b");
    rect(13, 13, 3, 3, "#30212b");
    rect(9, 14, 1, 1, "#f6d67e");
    rect(14, 14, 1, 1, "#f6d67e");
    rect(10, 17, 4, 2, "#9d4c50");
    rect(11, 20, 2, 2, "#6d3540");
    rect(3, 5, 3, 4, "#a33b50");
    rect(18, 5, 3, 4, "#a33b50");
    rect(5, 23, 3, 7, "#6b2638");
    rect(16, 23, 3, 7, "#6b2638");
    rect(7, 29, 2, 4, "#a33b50");
    rect(15, 29, 2, 4, "#a33b50");
    rect(9, 5, 2, 2, "#d46a70");
    rect(14, 5, 2, 2, "#d46a70");
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  // Murmur is an ancient, floating bell-spirit: no moth wings, hair or human silhouette.
  if (id === "murmur") {
    rect(8, 1, 8, 3, "#4a3b59");
    rect(5, 5, 14, 4, outline);
    rect(3, 9, 18, 12, outline);
    rect(5, 8, 14, 12, "#77628a");
    rect(7, 10, 10, 8, "#bba8c4");
    rect(9, 12, 2, 2, "#292033"); rect(14, 12, 2, 2, "#292033");
    rect(10, 16, 4, 1, "#eee0f0");
    rect(6, 20, 12, 4, outline);
    rect(8, 21, 8, 3, "#8c76a0");
    rect(10, 24, 4, 3, "#c8b3d2");
    rect(11, 27, 2, 3, "#8c76a0");
    rect(2, 12, 2, 5, "#b99ac9"); rect(20, 12, 2, 5, "#b99ac9");
    rect(8, 31, 2, 2, "#d8c6df"); rect(14, 31, 2, 2, "#d8c6df");
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  // The Choir is a cluster of three overlapping, faceless masks wrapped in a dark robe.
  if (id === "choir") {
    rect(5, 15, 14, 18, outline);
    rect(7, 17, 10, 13, "#4e4b68");
    rect(9, 27, 6, 6, "#343247");
    rect(2, 19, 5, 9, outline); rect(17, 19, 5, 9, outline);
    rect(3, 20, 3, 7, "#5e5878"); rect(18, 20, 3, 7, "#5e5878");
    rect(6, 2, 12, 9, outline); rect(7, 3, 10, 7, "#aaa5bd");
    rect(9, 6, 2, 2, "#282638"); rect(14, 6, 2, 2, "#282638");
    rect(3, 9, 8, 7, outline); rect(4, 10, 6, 5, "#8f8aa5");
    rect(6, 12, 1, 1, "#282638"); rect(9, 12, 1, 1, "#282638");
    rect(13, 9, 8, 7, outline); rect(14, 10, 6, 5, "#8f8aa5");
    rect(16, 12, 1, 1, "#282638"); rect(19, 12, 1, 1, "#282638");
    rect(9, 17, 6, 2, "#c4bfd5");
    rect(10, 21, 4, 2, "#a7a4c7");
    rect(8, 30, 8, 2, "#a7a4c7");
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }

  // Legacy fallback only; the dedicated Elias renderer above draws his fabric lampshade, socket and stem.
  if (id === "elias") {
    pixel.clearRect(0, 0, canvasSprite.width, canvasSprite.height);
    rect(8,1,8,2,"#6b4828"); rect(9,0,6,2,"#e5bd69"); rect(7,3,10,2,"#3a2a20");
    rect(5,5,14,11,"#30251f"); rect(6,6,12,9,"#b87936");
    rect(8,7,8,7,"#f0b94f"); rect(9,8,6,5,"#ffe39a"); rect(10,7,4,2,"#fff0b0");
    rect(4,7,2,6,"#30251f"); rect(18,7,2,6,"#30251f");
    rect(4,8,1,4,"#e6bd68"); rect(19,8,1,4,"#e6bd68");
    rect(7,15,10,2,"#e6bd68"); rect(9,17,6,2,"#30251f");
    rect(6,19,12,10,"#30251f"); rect(7,20,10,8,"#76533a");
    rect(4,20,3,7,"#30251f"); rect(17,20,3,7,"#30251f");
    rect(5,21,2,5,"#76533a"); rect(17,21,2,5,"#76533a");
    rect(9,20,2,7,"#a17a55"); rect(13,20,2,7,"#a17a55"); rect(11,22,2,3,"#e6bd68");
    rect(8,29,3,4,"#28201e"); rect(13,29,3,4,"#28201e");
    rect(7,33,5,2,"#17151e"); rect(12,33,5,2,"#17151e");
    pixelSpriteCache[cacheKey] = canvasSprite;
    return canvasSprite;
  }
  const isSpirit = ["whisper", "murmur", "echo"].includes(id);
  const isDark = ["choir", "shadow"].includes(id);
  const legOffset = walkFrame ? 1 : 0;

  // Feet and legs (spirits deliberately float above the floor).
  if (!isSpirit && !isDark) {
    rect(7, 27, 5, 7 + (walkFrame ? 0 : 1), outline);
    rect(13, 27, 5, 7 + (walkFrame ? 1 : 0), outline);
    rect(8, 28 + legOffset, 3, 5, pants);
    rect(14, 28 + (walkFrame ? 0 : 1), 3, 5, pants);
    rect(6, 33 + (walkFrame ? 0 : 1), 6, 2, shoes);
    rect(13, 33 + (walkFrame ? 1 : 0), 6, 2, shoes);
  } else {
    // Tapered robe / ghost tail.
    rect(5, 25, 14, 5, outline);
    rect(6, 25, 12, 4, coat);
    rect(7, 29, 10, 2, trim);
    rect(8, 31, 3, 2, coat);
    rect(14, 31, 3, 2, coat);
  }

  // Torso silhouette, jacket and arms.
  rect(4, 15, 16, 14, outline);
  rect(6, 16, 12, 12, coat);
  rect(3, 17, 4, 10, outline);
  rect(17, 17, 4, 10, outline);
  rect(4, 18, 2, 8, coat);
  rect(18, 18, 2, 8, coat);
  rect(5, 25, 3, 3, skin);
  rect(16, 25, 3, 3, skin);
  rect(7, 16, 2, 10, trim);
  rect(15, 16, 2, 10, trim);
  rect(9, 17, 6, 9, coat);
  rect(8, 26, 8, 2, outline);
  rect(9, 26, 6, 1, trim);

  // Neck, head and ears.
  rect(9, 13, 6, 4, outline);
  rect(10, 13, 4, 3, skin);
  rect(6, 6, 3, 7, outline);
  rect(15, 6, 3, 7, outline);
  rect(7, 5, 10, 10, outline);
  rect(8, 6, 8, 8, skin);
  rect(6, 9, 2, 3, skin);
  rect(16, 9, 2, 3, skin);

  // Hair / hood silhouette varies by character.
  if (id === "archivist" || id === "murmur" || id === "whisper" || isDark) {
    rect(5, 4, 14, 5, outline);
    rect(6, 5, 12, 4, hair);
    rect(5, 7, 3, 8, hair);
    rect(16, 7, 3, 8, hair);
    if (id === "whisper" || id === "echo") {
      rect(7, 4, 10, 2, trim);
      rect(5, 15, 3, 9, coat);
      rect(16, 15, 3, 9, coat);
    }
  } else {
    rect(7, 4, 10, 4, outline);
    rect(8, 4, 8, 3, hair);
    rect(6, 6, 3, 5, hair);
    rect(15, 6, 3, 4, hair);
    if (id === "hero") {
      // Legacy fallback only; the dedicated heroine renderer above controls her bob silhouette.
      rect(6, 10, 2, 6, outline);
      rect(7, 10, 2, 6, hair);
      rect(16, 10, 2, 6, outline);
      rect(15, 10, 2, 6, hair);
      rect(7, 15, 2, 2, hair);
      rect(15, 15, 2, 2, hair);
      rect(8, 15, 1, 2, "#8b5a3d");
      rect(15, 15, 1, 2, "#8b5a3d");
    }
  }

  // Special hats, ornaments and recognizable silhouettes.
  if (id === "mira") {
    rect(5, 8, 3, 12, hair); rect(16, 7, 3, 13, hair);
    rect(8, 16, 8, 2, trim);
  } else if (id === "archivist") {
    rect(4, 5, 16, 3, outline); rect(6, 2, 12, 4, hair);
    rect(7, 10, 4, 2, trim); rect(13, 10, 4, 2, trim);
    rect(11, 10, 2, 1, outline); // glasses
  } else if (id === "actor") {
    rect(5, 4, 14, 2, outline); rect(8, 0, 8, 5, outline);
    rect(9, 1, 6, 2, trim); rect(6, 7, 3, 3, hair);
    rect(15, 7, 3, 3, hair);
  } else if (id === "clockkeeper") {
    rect(6, 3, 12, 3, outline); rect(8, 1, 8, 3, hair);
    rect(18, 17, 2, 8, trim); // pocket-watch chain
    rect(17, 23, 4, 4, trim);
  } else if (id === "choir") {
    rect(7, 3, 10, 7, outline); rect(8, 4, 8, 4, hair);
    rect(7, 10, 3, 2, trim); rect(11, 10, 3, 2, trim); rect(15, 10, 3, 2, trim);
    rect(8, 14, 8, 2, outline);
  } else if (id === "whisper" || id === "echo") {
    rect(4, 17, 3, 8, trim); rect(17, 17, 3, 8, trim);
    rect(8, 11, 2, 2, outline); rect(14, 11, 2, 2, outline);
    rect(10, 14, 4, 1, trim);
  } else if (id === "murmur") {
    rect(7, 8, 10, 7, outline);
    rect(9, 10, 2, 2, "#ded0e5"); rect(14, 10, 2, 2, "#ded0e5");
  }

  // Pixel highlights make each sprite readable at a distance.
  if (id !== "shadow" && id !== "choir" && id !== "mask" && id !== "elias") {
    rect(9, 10, 2, 2, outline); rect(14, 10, 2, 2, outline);
  }
  rect(8, 20, 2, 2, trim);
  rect(14, 20, 2, 2, trim);

  if (id === "hero") {
    // Legacy fallback only; the dedicated heroine renderer above uses a short rounded chestnut bob.
    rect(5, 8, 3, 12, hair);
    rect(16, 7, 3, 13, hair);
    rect(17, 8, 2, 8, "#87583b");
    rect(7, 3, 10, 2, "#87583b");
    rect(8, 4, 8, 2, hair);
    // Violet shirt highlights remain separate from the dark trousers.
    rect(9, 17, 6, 8, coat);
    rect(9, 18, 2, 5, trim);
    rect(13, 18, 2, 5, "#70418f");
    // Small lantern carried by the protagonist.
    rect(19, 20, 3, 5, outline);
    rect(20, 21, 1, 3, "#f1cb75");
    rect(19, 19, 3, 1, trim);
  }

  pixelSpriteCache[cacheKey] = canvasSprite;
  return canvasSprite;
}

// Directional pixel variants: front, back and profile views are cached per walk frame.
const directionalSpriteCache = Object.create(null);
export function getDirectionalSprite(id, walkFrame, sourceSprite, facing) {
  if (facing === "down") return sourceSprite;
  const key = id + ":" + walkFrame + ":" + facing;
  if (directionalSpriteCache[key]) return directionalSpriteCache[key];

  const directional = document.createElement("canvas");
  directional.width = sourceSprite.width;
  directional.height = sourceSprite.height;
  const ctx = directional.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const p = (x,y,w,h,c) => { ctx.fillStyle=c; ctx.fillRect(x,y,w,h); };
  const step = walkFrame ? 1 : 0;

  // Purpose-drawn views for the two protagonists. These are not front sprites
  // with a face painted over them: each direction gets its own silhouette.
  if (id === "hero") {
    if (facing === "up") {
      // Back of the heroine: rounded chestnut bob, violet shoulders and skirt.
      p(8,1,8,1,"#241b2a"); p(6,2,12,3,"#68402f");
      p(5,5,14,7,"#68402f"); p(6,8,2,5,"#80513a"); p(16,8,2,5,"#80513a");
      p(7,12,10,2,"#241b2a");
      p(8,14,8,2,"#e8c9ad");
      p(6,16,12,10,"#241b2a"); p(7,17,10,8,"#7946a5");
      p(8,18,8,1,"#c99be8"); p(7,25,10,1,"#241b2a");
      p(7,26,10,4,"#282333"); p(8,27,8,2,"#393344");
      p(9,30,2,3,"#e8c9ad"); p(13,30,2,3,"#e8c9ad");
      p(7,33+step,5,2,"#30213f"); p(12,33+(1-step),5,2,"#30213f");
      p(6,35,6,1,"#241b2a"); p(12,35,6,1,"#241b2a");
    } else {
      // Side profile: preserve the portrait's thick rounded chestnut bob.
      // A full crown, back mass, fringe and nape locks prevent a bald-looking scalp.
      const flip = facing === "left";
      if (flip) { ctx.translate(24,0); ctx.scale(-1,1); }

      // Outer hair silhouette wraps the entire crown and back of the head.
      p(8,1,7,1,"#241b2a");
      p(6,2,11,2,"#241b2a");
      p(5,4,13,3,"#241b2a");
      p(5,7,4,5,"#241b2a");
      p(6,11,4,4,"#241b2a");
      p(8,13,3,3,"#241b2a");

      // Chestnut fill and layered highlights across the crown.
      p(9,2,6,1,"#68402f");
      p(7,3,10,2,"#68402f");
      p(6,5,11,2,"#68402f");
      p(6,7,3,4,"#68402f");
      p(7,11,3,3,"#80513a");
      p(9,13,2,2,"#68402f");
      p(10,3,3,1,"#87583b");
      p(8,4,4,1,"#80513a");

      // Face in profile, partly framed by a heavy side-swept fringe.
      p(10,6,7,7,"#e8c9ad");
      p(12,5,5,2,"#68402f");
      p(14,6,3,2,"#80513a");
      p(16,7,2,3,"#68402f");
      p(16,9,2,2,"#e8c9ad");
      p(15,9,1,1,"#241b2a");
      p(15,9,1,1,"#fff1dc");
      p(16,11,2,1,"#bd827d");

      // Back and near-side locks reach the jaw/upper shoulder, like the portrait.
      p(7,9,3,5,"#68402f");
      p(8,12,3,3,"#80513a");
      p(10,13,2,2,"#68402f");
      p(7,14,4,2,"#241b2a");

      // Neck, violet shirt, sleeve, skirt and legs.
      p(11,14,4,2,"#e8c9ad");
      p(9,16,9,10,"#241b2a");
      p(10,17,7,8,"#7946a5");
      p(11,18,5,1,"#c99be8");
      // A slim, stepped sleeve and forearm: no large square block.
      // Keep the far arm hidden behind the torso in profile.
      p(15,18,2,3,"#241b2a");
      p(16,19,1,2,"#7946a5");
      p(17,20,2,1,"#e8c9ad");
      p(18,20,2,2,"#e8c9ad");
      p(8,26,9,4,"#282333");
      p(10,30,3,3,"#e8c9ad");
      p(14,30,2,3,"#e8c9ad");
      p(9,33+step,5,2,"#30213f");
      p(13,33+(1-step),5,2,"#30213f");
      p(8,35,6,1,"#241b2a");
      p(13,35,6,1,"#241b2a");
      // Small lantern held directly in the hand, ahead of the body.
      // Mirroring the complete profile keeps it in front when facing left.
      p(20,20,1,2,"#241b2a");
      p(20,21,2,1,"#c99be8");
      p(20,22,2,4,"#241b2a");
      p(21,23,1,2,"#f3c96e");
      p(20,26,2,1,"#241b2a");
    }
    directionalSpriteCache[key] = directional;
    return directional;
  }

  if (id === "elias") {
    const flip=facing==="left";
    if(flip){ctx.translate(24,0);ctx.scale(-1,1);}
    const d="#211b22",g="#e6bd69",r="#8b5d2c";
    const c="#f4e3b0",w="#fff0c8",b="#493329";
    const m="#76513a",q="#a07850",leg="#17151e",shoe="#100f15";
    if(facing==="up"){
      // Rear shade: 8px, plus its trim, still clearly smaller than the shoulders.
      p(11,0,2,1,d); p(10,1,4,1,d); p(10,2,4,1,d);
      p(9,3,6,1,d); p(9,4,6,1,d);
      p(8,5,8,1,d); p(8,6,8,1,d); p(8,7,8,1,d); p(8,8,8,1,d);
      p(11,0,2,1,g); p(10,1,4,1,c); p(10,2,4,1,r);
      p(9,3,6,1,g); p(9,4,6,1,c); p(8,5,8,1,g);
      p(8,6,8,1,w); p(8,7,8,1,c); p(8,8,8,1,r);
      p(9,9,6,1,g); p(10,10,4,3,d);
      // Lamp stem and shoulder collar connect the shade to the coat.
      p(10,13,4,3,d); p(8,16,8,1,d); p(7,17,10,1,d);
      // Narrow back of the coat, fitted waist and thin legs.
      p(8,18,8,1,d); p(7,19,10,9,d); p(8,19,8,8,b);
      p(9,20,2,6,m); p(13,20,2,6,m); p(11,20,2,7,q);
      p(6,20,2,7,d); p(16,20,2,7,d);
    }else{
      // Side-on: a broad, flared table-lamp shade, not a rectangular head.
      // Only the lampshade changes; the socket, neck and body stay the same.
      p(9,0,6,1,d);
      p(6,1,12,1,d);
      p(4,2,16,1,d);
      p(2,3,20,1,d);
      p(1,4,22,1,d);
      p(2,5,20,1,d);
      p(3,6,18,1,d);
      p(5,7,14,1,d);
      p(8,8,8,1,d);
      p(9,0,6,1,g);
      p(6,1,12,1,c);
      p(4,2,16,1,g);
      p(2,3,20,1,c);
      p(1,4,22,1,w);
      p(2,5,20,1,c);
      p(3,6,18,1,c);
      p(5,7,14,1,g);
      p(8,8,8,1,g);
      p(18,6,1,2,d); p(18,8,1,2,g);
      // Compact socket and slim side-on body.
      p(10,9,3,1,g); p(10,10,4,1,d); p(10,11,4,1,d);
      p(10,12,5,1,d); p(10,13,5,1,d); p(10,14,5,1,d);
      p(10,15,5,1,d); p(11,16,3,9,b); p(10,16,5,9,d);
      p(12,17,2,6,m); p(13,17,1,6,q);
      p(9,17,1,6,d); p(15,17,1,6,d);
      p(10,25,5,3,d);
    }
    const st=step;
    // The side-view legs begin directly under the coat hem; no floating gap.
    p(9,28,2,5,leg); p(13,28,2,5,leg);
    p(9,32+st,2,1,leg); p(13,32+(1-st),2,1,leg);
    p(7,33+st,5,2,shoe); p(12,33+(1-st),5,2,shoe);
    p(7,33+st,4,1,d); p(13,33+(1-st),4,1,d);
    if(facing==="up"){p(11,22,2,1,g);p(11,25,2,1,g);}
    else {p(13,22,1,1,g);p(13,25,1,1,g);}
    directionalSpriteCache[key]=directional;
    return directional;
  }

  // Existing direction handling remains in place for the supporting cast.
  ctx.drawImage(sourceSprite,0,0);
  const style = pixelCharacterStyle[id] || pixelCharacterStyle.hero;
  if (["shadow","mask","choir","murmur","whisper","echo"].includes(id)) {
    if (facing === "left") {
      ctx.clearRect(0,0,24,36); ctx.translate(24,0); ctx.scale(-1,1); ctx.drawImage(sourceSprite,0,0);
    }
    directionalSpriteCache[key] = directional;
    return directional;
  }
  if (facing === "up") {
    ctx.fillStyle=style.hair; ctx.fillRect(6,5,12,8); ctx.fillRect(8,3,8,3);
    ctx.fillStyle=style.outline; ctx.fillRect(7,12,10,2);
  } else {
    ctx.fillStyle=style.hair;
    if (facing === "right") { ctx.fillRect(7,6,4,7); ctx.fillStyle=style.skin; ctx.fillRect(11,7,5,5); }
    else { ctx.fillRect(13,6,4,7); ctx.fillStyle=style.skin; ctx.fillRect(8,7,5,5); }
  }
  directionalSpriteCache[key] = directional;
  return directional;
}
