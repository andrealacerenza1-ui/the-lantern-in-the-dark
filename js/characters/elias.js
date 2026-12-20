import { defineCharacter } from "./shared.js";

// Elias is the lantern-headed man. The fisherman is a separate character.
export default defineCharacter("elias", {
  outline:"#30251f", hair:"#9b7041", skin:"#f5d98d", coat:"#76533a",
  trim:"#ffd879", pants:"#49362e", shoes:"#28211f"
}, { height:136, role:"lantern-guide", head:"lantern", humanFace:false, humanHair:false });
