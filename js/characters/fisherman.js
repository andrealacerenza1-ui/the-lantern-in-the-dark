import { defineCharacter } from "./shared.js";

// Never alias this character to Elias: this is the bearded fisherman.
export default defineCharacter("fisherman", {
  outline:"#30251f", hair:"#76533a", skin:"#d8b58c", coat:"#536b72",
  trim:"#d2b47b", pants:"#3d4549", shoes:"#252b30"
}, { height:136, role:"fisherman", head:"human", beard:true });
