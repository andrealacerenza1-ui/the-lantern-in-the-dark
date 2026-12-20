export const rooms = [
  { name: "THE QUIET PLATFORM", subtitle: "Where every journey begins" },
  { name: "THE FLOODED GALLERY", subtitle: "The water remembers" },
  { name: "THE ARCHIVE OF UNFINISHED THINGS", subtitle: "Every forgotten thought is kept here" },
  { name: "THE HOLLOW THEATRE", subtitle: "The audience is always watching" },
  { name: "THE CLOCKWORK CHAPEL", subtitle: "Time has forgotten its purpose" },
  { name: "THE LAST CORRIDOR", subtitle: "There is nowhere left to hide" },
  { name: "THE ROOM BEHIND THE MIRROR", subtitle: "A place that should not exist" },
  { name: "THE CHAMBER OF FACES", subtitle: "Some truths need their own room" },
  { name: "THE SERVICE HALL", subtitle: "The station keeps what travellers leave behind" },
  { name: "THE DROWNED PASSAGE", subtitle: "Water stains the walls, even above the tide" },
  { name: "THE PAPER GALLERY", subtitle: "Every drawer contains an unfinished thought" },
  { name: "THE BACKSTAGE PASSAGE", subtitle: "The walls remember every performance" },
  { name: "THE CLOCKMAKER'S WALK", subtitle: "Something ticks behind the wallpaper" }
];

export const musicThemes = [
  {name:"platform",notes:[196,246.94,293.66,246.94,174.61,220,261.63,220,164.81,196,246.94,196],beat:430,wave:"sine"},
  {name:"flooded",notes:[146.83,174.61,220,261.63,220,174.61,164.81,196,246.94,220,174.61,146.83],beat:510,wave:"triangle"},
  {name:"archive",notes:[220,261.63,329.63,392,329.63,293.66,261.63,196,220,293.66,349.23,329.63],beat:390,wave:"sine"},
  {name:"theatre",notes:[164.81,246.94,329.63,293.66,220,329.63,392,329.63,196,293.66,349.23,246.94],beat:350,wave:"triangle"},
  {name:"chapel",notes:[130.81,164.81,196,233.08,196,164.81,146.83,174.61,220,196,164.81,130.81],beat:560,wave:"sine"},
  {name:"last corridor",notes:[174.61,207.65,246.94,311.13,246.94,207.65,185,220,277.18,246.94,207.65,174.61],beat:470,wave:"triangle"},
  {name:"mirror room",notes:[233.08,277.18,349.23,415.3,369.99,311.13,277.18,246.94,311.13,369.99,415.3,349.23],beat:420,wave:"sine"},
  {name:"faces",notes:[155.56,196,233.08,293.66,261.63,233.08,196,174.61,220,261.63,293.66,233.08],beat:440,wave:"triangle"},
  {name:"service hall",notes:[196,220,261.63,293.66,261.63,220,185,220,246.94,293.66,246.94,196],beat:490,wave:"sine"},
  {name:"drowned passage",notes:[138.59,164.81,207.65,246.94,207.65,185,164.81,146.83,174.61,220,207.65,164.81],beat:530,wave:"triangle"},
  {name:"paper gallery",notes:[207.65,246.94,311.13,369.99,311.13,277.18,246.94,220,261.63,311.13,349.23,277.18],beat:380,wave:"sine"},
  {name:"backstage",notes:[185,220,277.18,329.63,293.66,246.94,220,196,246.94,293.66,369.99,329.63],beat:360,wave:"triangle"},
  {name:"clockmaker walk",notes:[123.47,155.56,185,220,185,155.56,138.59,164.81,196,233.08,196,164.81],beat:500,wave:"sine"}
];

export const bossMusicThemes = {
  choir:{notes:[293.66,349.23,415.3,493.88,440,415.3,349.23,311.13,369.99,440,493.88,415.3],beat:245,wave:"sawtooth"},
  shadow:{notes:[110,164.81,146.83,220,130.81,196,123.47,185,146.83,220,164.81,246.94],beat:275,wave:"sawtooth"},
  mask:{notes:[233.08,277.18,369.99,311.13,415.3,369.99,277.18,246.94,311.13,415.3,369.99,277.18],beat:225,wave:"triangle"},
  echo:{notes:[261.63,311.13,392,466.16,415.3,349.23,311.13,277.18,349.23,415.3,466.16,392],beat:205,wave:"sawtooth"}
};

export const roomCutscenes = {
0:{start:{hero:[-80,455],elias:[560,455]},beats:[
{speaker:"NARRATOR",text:"The last train left years ago. The platform still hears its whistle. Tonight, for the first time, it sounds as though the train is slowing down.",fx:"train",positions:{hero:[225,455],elias:[560,455]}},
{speaker:"ELIAS",text:"There you are. A child, all alone on a platform that should have been empty. This is no place for someone your age.",fx:"lantern",positions:{hero:[295,455],elias:[505,455]}},
{speaker:"HERO",text:"I'm not lost. I just... don't know where I am.",fx:"lantern",positions:{hero:[325,455],elias:[485,455]}},
{speaker:"HERO",text:"I don't remember this place. Why does it feel as if I've already said goodbye?",fx:"lantern",positions:{hero:[350,455],elias:[455,455]}},
{speaker:"ELIAS",text:"Perhaps because you are much too young to have learned how many goodbyes a place can hold.",fx:"lantern",positions:{hero:[365,455],elias:[435,455]}},
{speaker:"ELIAS",text:"Because some goodbyes happen before we arrive. Here. Take the lantern. And if it flickers when you look at me... well, it has always been a terrible judge of character.",fx:"lantern",positions:{hero:[390,455],elias:[365,455]}}
]},
1:{start:{hero:[-80,455],mira:[570,455]},beats:[
{speaker:"NARRATOR",text:"The gallery is full of water, but not a single drop falls from the ceiling. The surface reflects a sky that cannot exist underground.",fx:"water",positions:{hero:[205,455],mira:[490,455]}},
{speaker:"MIRA",text:"Don't step there. The tiles look solid until they remember they're supposed to be underwater.",fx:"water",positions:{hero:[250,455],mira:[430,455]}},
{speaker:"HERO",text:"You sound as if you've warned a lot of people.",fx:"water",positions:{hero:[305,455],mira:[390,455]}},
{speaker:"MIRA",text:"I have. Most of them listened. One of them was my brother. He listened to the water instead.",fx:"water",positions:{hero:[350,455],mira:[360,455]}},
{speaker:"NARRATOR",text:"A second lantern glimmers beneath the surface. Its reflection waves, though the light above it remains perfectly still.",fx:"water",positions:{hero:[350,455],mira:[360,455],echo:[390,492]}}
]},
2:{start:{hero:[-80,455],archivist:[620,455]},beats:[
{speaker:"NARRATOR",text:"The Archive smells of dust, rain and paper left too close to a candle. Somewhere, a page turns by itself.",fx:"pages",positions:{hero:[210,455],archivist:[560,455]}},
{speaker:"THE ARCHIVIST",text:"Careful. The shelves are arranged by regret. If you put your hand in the wrong place, you may retrieve someone else's.",fx:"pages",positions:{hero:[270,455],archivist:[500,455]}},
{speaker:"HERO",text:"Can a person really forget something that happened to someone else?",fx:"pages",positions:{hero:[325,455],archivist:[450,455]}},
{speaker:"THE ARCHIVIST",text:"Certainly. It is much easier than forgetting something that happened to you. That is why the Archive is so full.",fx:"pages",positions:{hero:[360,455],archivist:[420,455]}},
{speaker:"NARRATOR",text:"A loose page drifts into your hand. The ink is faded, but the handwriting is unmistakably yours. The date has been scratched away.",fx:"pages",positions:{hero:[380,455],archivist:[420,455]}}
]},
3:{start:{hero:[-80,455],actor:[650,455]},beats:[
{speaker:"THE ACTOR",text:"Places, everyone! The leading role has arrived. A little late, perhaps, but all the best tragedies begin behind schedule.",fx:"spotlight",positions:{hero:[215,455],actor:[570,455]}},
{speaker:"HERO",text:"Who are you performing for?",fx:"spotlight",positions:{hero:[275,455],actor:[500,455]}},
{speaker:"THE ACTOR",text:"For the audience, naturally. Do try to keep up.",fx:"spotlight",positions:{hero:[315,455],actor:[455,455]}},
{speaker:"HERO",text:"There isn't anyone in the seats.",fx:"spotlight",positions:{hero:[350,455],actor:[430,455]}},
{speaker:"THE ACTOR",text:"Oh, they're there. They simply learned that faces are a distraction. And look—one of them has saved you a seat.",fx:"spotlight",positions:{hero:[370,455],actor:[410,455],shadow:[700,455]}},
{speaker:"NARRATOR",text:"The empty seat bears your name. The curtain trembles, as if something has just sat down.",fx:"spotlight",positions:{hero:[370,455],actor:[410,455],shadow:[650,455]}}
]},
4:{start:{hero:[-80,455],clockkeeper:[620,455]},beats:[
{speaker:"NARRATOR",text:"The chapel is full of clocks. None show the same hour. Their ticking almost forms a sentence, but one word is always missing.",fx:"gears",positions:{hero:[220,455],clockkeeper:[550,455]}},
{speaker:"THE CLOCKKEEPER",text:"Stop there. You are standing in yesterday. It is a difficult place to leave.",fx:"gears",positions:{hero:[280,455],clockkeeper:[490,455]}},
{speaker:"HERO",text:"Can you tell me what time it is?",fx:"gears",positions:{hero:[325,455],clockkeeper:[450,455]}},
{speaker:"THE CLOCKKEEPER",text:"I can tell you what the clocks claim. I can no longer promise that they are telling the truth.",fx:"gears",positions:{hero:[355,455],clockkeeper:[420,455]}},
{speaker:"THE CLOCKKEEPER",text:"The chapel is not keeping time. It is keeping count. One tick for every promise. One tock for every promise that was broken.",fx:"gears",positions:{hero:[380,455],clockkeeper:[400,455]}},
{speaker:"NARRATOR",text:"Every clock stops at once. Somewhere behind the walls, a child laughs—and someone answers in a voice much older.",fx:"gears",positions:{hero:[380,455],clockkeeper:[400,455]}}
]},
5:{start:{hero:[-80,455],whisper:[170,455],murmur:[650,455],choir:[900,455]},beats:[
{speaker:"WHISPER",text:"You have crossed the rooms and gathered their memories. But you have not asked who first decided they should be kept.",fx:"shadow",positions:{hero:[230,455],whisper:[150,455],murmur:[650,455],choir:[900,455]}},
{speaker:"MURMUR",text:"Whisper. Don't make it sound like a riddle. We were left here. That is all.",fx:"shadow",positions:{hero:[280,455],whisper:[160,455],murmur:[560,455],choir:[850,455]}},
{speaker:"HERO",text:"Left here by whom?",fx:"shadow",positions:{hero:[330,455],whisper:[185,455],murmur:[500,455],choir:[790,455]}},
{speaker:"WHISPER",text:"By someone who believed that a memory could be locked away without locking its owner with it.",fx:"shadow",positions:{hero:[360,455],whisper:[210,455],murmur:[470,455],choir:[730,455]}},
{speaker:"MURMUR",text:"The others are beyond that door. They have been listening to us argue for a very long time.",fx:"shadow",positions:{hero:[380,455],whisper:[220,455],murmur:[450,455],choir:[650,455]}}
]},
6:{start:{hero:[-80,455],echo:[620,455]},beats:[
{speaker:"NARRATOR",text:"The room behind the glass is perfectly still. Even the dust seems to be waiting for permission to fall.",fx:"mirror",positions:{hero:[240,455],echo:[560,455]}},
{speaker:"ECHO",text:"You found me. I wondered whether you would come as yourself, or as the person you keep pretending to be.",fx:"mirror",positions:{hero:[295,455],echo:[500,455]}},
{speaker:"HERO",text:"Do I know you?",fx:"mirror",positions:{hero:[335,455],echo:[455,455]}},
{speaker:"ECHO",text:"You know the shape of me. That is not the same thing as remembering.",fx:"mirror",positions:{hero:[360,455],echo:[430,455]}},
{speaker:"ECHO",text:"Every reflection here is a choice you almost made. Every shard is a life that might have been. And one of them is not a possibility. It is a memory.",fx:"mirror",positions:{hero:[380,455],echo:[410,455]}},
{speaker:"NARRATOR",text:"The mirror does not reflect your face. It reflects the place where your shadow should be.",fx:"mirror",positions:{hero:[385,455],echo:[405,455],shadow:[405,455]}}
]},
7:{start:{hero:[-80,455],shadow:[720,455],mask:[920,455]},beats:[
{speaker:"THE SHADOW",text:"So the corridor sent you here. It always sends someone when it can no longer bear to look at itself.",fx:"shadow",positions:{hero:[230,455],shadow:[620,455],mask:[920,455]}},
{speaker:"THE MASK",text:"Don't listen to it. The Shadow thinks every wound is a doorway. It has never learned the difference.",fx:"shadow",positions:{hero:[285,455],shadow:[560,455],mask:[820,455]}},
{speaker:"HERO",text:"Why are you hiding from each other?",fx:"shadow",positions:{hero:[330,455],shadow:[510,455],mask:[760,455]}},
{speaker:"THE SHADOW",text:"Because one of us remembers what happened. The other remembers what it cost.",fx:"shadow",positions:{hero:[355,455],shadow:[480,455],mask:[700,455]}},
{speaker:"THE MASK",text:"And neither remembers how to be a person without the other.",fx:"shadow",positions:{hero:[380,455],shadow:[455,455],mask:[650,455]}},
{speaker:"THE SHADOW",text:"The Choir has spoken. Now decide what you will do with the things that learned to hide behind it.",fx:"shadow",positions:{hero:[390,455],shadow:[450,455],mask:[620,455]}}
]}
};

export const puzzleData = {
  tide: {
    title: "THE TIDE DIAL", type: "timing",
    clue: "Catch five rising moon-tides. Press Z when the moving pearl enters the gold current.",
    time: 42
  },
  archive: {
    title: "THE ARCHIVE INDEX", type: "sorting",
    clue: "Restore the five records: Ash came before Key; Key before Bell; Bell before Echo; Crown was last.",
    solution: ["ASH", "KEY", "BELL", "ECHO", "CROWN"],
    time: 55
  },
  stage: { title: "THE HOLLOW PERFORMANCE", type: "sequence", time: 35 },
  clock: { title: "THE CLOCKWORK CHAPEL", type: "sequence", time: 22 }
};

export const bosses = {
  choir: { name: "THE CHOIR", hp: 42, mercy: 3, portrait: "choir", attack: "sweep" },
  shadow: { name: "THE SHADOW", hp: 55, mercy: 4, portrait: "shadow", attack: "converge" },
  mask: { name: "THE MASK", hp: 68, mercy: 5, portrait: "mask", attack: "alternating" },
  echo: { name: "ECHO", hp: 75, mercy: 5, portrait: "echo", attack: "drift" }
};

export const introScenes = [
  // Short chapter labels appear in the cinematic HUD, one for each shot.

  {lines:["Vespera was a city that never truly slept.","Even its smallest lights had a story to tell."],choir:"In every light, a memory."},
  {lines:["Behind every window, someone was loved.","And somewhere, someone was always expected home."],choir:"Every heart has a way back home."},
  {lines:["Then the great clock reached midnight.","It did not chime. The whole world simply went quiet."],choir:"When silence falls, remember."},
  {lines:["By morning, people had forgotten what mattered.","A mother's face. A brother's laugh. The reason for a name."],choir:"Do not let their names be lost."},
  {lines:["Elias lit the lamps anyway.","One by one, against a darkness that knew his name."],choir:"One small flame defies the night."},
  {lines:["Then a train arrived at a station with no timetable.","Its doors opened. No one stepped out... until her."],choir:"A child came where hope had gone."},
  {lines:["A little girl. A paper ticket. No memory of the journey.","She held that ticket as if it were the last thing she owned."],choir:"She carries what remains."},
  {lines:["Elias knelt so he would not seem so tall.","For the first time in years, he did not know what to say."],choir:"A hand may guide, but cannot choose."},
  {lines:["He offered his hand. The girl looked at the light, then at him.","And somewhere, deep in Vespera, one forgotten star began to burn."],choir:"Carry the light. Remember us."}
];

export const roomObjects = {
  0: [
    { id: "elias", name: "Elias", x: 430, y: 450 },
    { id: "exit", name: "The Station Gate", x: 765, y: 455 }
  ],
  1: [
    { id: "return_passage", name: "Back to the Station Corridor", x: 55, y: 455, target: 8 },
    { id: "mira", name: "Mira", x: 270, y: 450 },
    { id: "tide", name: "Tide Dial", x: 510, y: 455 },
    { id: "exit", name: "The Floodgate", x: 765, y: 455 }
  ],
  2: [
    { id: "return_passage", name: "Back to the Flooded Gallery", x: 55, y: 455, target: 9 },
    { id: "archivist", name: "The Archivist", x: 260, y: 450 },
    { id: "archive", name: "The Index", x: 510, y: 455 },
    { id: "exit", name: "The Archive Door", x: 765, y: 455 }
  ],
  3: [
    { id: "return_passage", name: "Back to the Archive Corridor", x: 55, y: 455, target: 10 },
    { id: "actor", name: "The Actor", x: 260, y: 450 },
    { id: "stage", name: "The Stage Mechanism", x: 510, y: 455 },
    { id: "exit", name: "The Fire Exit", x: 765, y: 455 }
  ],
  4: [
    { id: "return_passage", name: "Back to the Theatre Corridor", x: 55, y: 455, target: 11 },
    { id: "clockkeeper", name: "The Clockkeeper", x: 260, y: 450 },
    { id: "clock", name: "The Clockwork Device", x: 510, y: 455 },
    { id: "exit", name: "The Chapel Door", x: 765, y: 455 }
  ],
  5: [
    { id: "return_passage", name: "Back to the Chapel Corridor", x: 55, y: 455, target: 12 },
    { id: "whisper", name: "Whisper", x: 155, y: 450 },
    { id: "murmur", name: "Murmur", x: 350, y: 450 },
    { id: "choir", name: "The Choir", x: 535, y: 450 },
    { id: "mirror", name: "The Mirror", x: 650, y: 335 },
    { id: "annex_gate", name: "The Chamber Door", x: 650, y: 455 },
    { id: "exit", name: "The Final Door", x: 765, y: 455 }
  ],
  6: [
    { id: "echo", name: "Echo", x: 390, y: 450 },
    { id: "secret_exit", name: "The Return Mirror", x: 735, y: 455 }
  ],
  7: [
    { id: "shadow", name: "The Shadow", x: 270, y: 450 },
    { id: "mask", name: "The Mask", x: 520, y: 450 },
    { id: "return_corridor", name: "Back to the Last Corridor", x: 745, y: 455 }
  ],
  8: [
    { id: "corridor_back", name: "Back to the Platform", x: 55, y: 455, target: 0 },
    { id: "drawer", name: "Old station drawer", x: 260, y: 455, key: "drawer_8", item: "A brass luggage token" },
    { id: "shelf", name: "Dusty station shelves", x: 475, y: 455 },
    { id: "window", name: "Rain-streaked station window", x: 625, y: 340 },
    { id: "corridor_forward", name: "Passage to the Flooded Gallery", x: 750, y: 455, target: 1 }
  ],
  9: [
    { id: "corridor_back", name: "Back to the Gallery", x: 55, y: 455, target: 1 },
    { id: "drawer", name: "Waterlogged cabinet", x: 245, y: 455, key: "drawer_9", item: "A silver button" },
    { id: "shelf", name: "Soggy bookcase", x: 455, y: 455 },
    { id: "window", name: "Blue glass window", x: 625, y: 340 },
    { id: "corridor_forward", name: "Passage to the Archive", x: 750, y: 455, target: 2 }
  ],
  10: [
    { id: "corridor_back", name: "Back to the Archive", x: 55, y: 455, target: 2 },
    { id: "drawer", name: "Archivist's drawer", x: 245, y: 455, key: "drawer_10", item: "A folded note" },
    { id: "shelf", name: "Regret-indexed shelves", x: 455, y: 455 },
    { id: "window", name: "Dusty reading-room window", x: 625, y: 340 },
    { id: "corridor_forward", name: "Passage to the Theatre", x: 750, y: 455, target: 3 }
  ],
  11: [
    { id: "corridor_back", name: "Back to the Theatre", x: 55, y: 455, target: 3 },
    { id: "drawer", name: "Prop cabinet", x: 245, y: 455, key: "drawer_11", item: "A faded ticket stub" },
    { id: "shelf", name: "Costume shelves", x: 455, y: 455 },
    { id: "window", name: "Curtained theatre window", x: 625, y: 340 },
    { id: "corridor_forward", name: "Passage to the Chapel", x: 750, y: 455, target: 4 }
  ],
  12: [
    { id: "corridor_back", name: "Back to the Chapel", x: 55, y: 455, target: 4 },
    { id: "drawer", name: "Locked-looking wooden drawer", x: 245, y: 455, key: "drawer_12", item: "The Broken Glass Fragment" },
    { id: "shelf", name: "Clockmaker's shelves", x: 455, y: 455 },
    { id: "window", name: "Moonlit chapel window", x: 625, y: 340 },
    { id: "corridor_forward", name: "Passage to the Last Corridor", x: 750, y: 455, target: 5 }
  ]
};

export const pixelCharacterStyle = {
  hero:       { outline: "#292033", hair: "#70452f", skin: "#e4cda9", coat: "#8050a8", trim: "#c99be8", pants: "#303044", shoes: "#211d2b" },
  // Elias is the lantern-headed man, not the fisherman.
  elias:      { outline: "#30251f", hair: "#9b7041", skin: "#f5d98d", coat: "#76533a", trim: "#ffd879", pants: "#49362e", shoes: "#28211f" },
  mira:       { outline: "#30202d", hair: "#57283f", skin: "#f0cbb5", coat: "#91445f", trim: "#e6a2b9", pants: "#493044", shoes: "#281e2c" },
  archivist:  { outline: "#292437", hair: "#51405f", skin: "#d9c2a8", coat: "#765c89", trim: "#d5bbdf", pants: "#493b59", shoes: "#282336" },
  actor:      { outline: "#321e31", hair: "#a84062", skin: "#ebc6a4", coat: "#a83f5d", trim: "#f0ca83", pants: "#58334e", shoes: "#2c2333" },
  clockkeeper:{ outline: "#302b24", hair: "#9b8052", skin: "#d8c19d", coat: "#81704a", trim: "#e2c77c", pants: "#504735", shoes: "#2d2924" },
  whisper:    { outline: "#273448", hair: "#b7d9e7", skin: "#dff0ed", coat: "#86b7c8", trim: "#e3f7f2", pants: "#679aaf", shoes: "#486b83" },
  murmur:     { outline: "#2b2638", hair: "#62516f", skin: "#bba8c4", coat: "#6f5b82", trim: "#b99ac9", pants: "#45394f", shoes: "#292431" },
  choir:      { outline: "#211f32", hair: "#38364e", skin: "#aaa5bd", coat: "#4e4b68", trim: "#a7a4c7", pants: "#343247", shoes: "#211f2d" },
  shadow:     { outline: "#191722", hair: "#292536", skin: "#777183", coat: "#383344", trim: "#77708c", pants: "#292532", shoes: "#181720" },
  mask:       { outline: "#30251f", hair: "#5a3b30", skin: "#d2b58a", coat: "#806047", trim: "#e6c77e", pants: "#49362e", shoes: "#28211f" },
  echo:       { outline: "#203744", hair: "#8ed1dc", skin: "#d5f1ed", coat: "#5ca9bc", trim: "#e0ffff", pants: "#36788f", shoes: "#244e66" }
};
