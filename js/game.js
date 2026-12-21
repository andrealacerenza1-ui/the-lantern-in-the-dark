"use strict";

import { rooms, roomCutscenes, puzzleData, bosses, introScenes, musicThemes, bossMusicThemes, roomObjects } from "./data/content.js";
import { t, getLanguage, setLanguage } from "./i18n.js?v=it-natural-20261220b";

/* =========================================================
   THE LANTERN IN THE DARK
   Game runtime. Character palettes and identity metadata live in js/characters/.
   ========================================================= */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const nativeFillText = ctx.fillText.bind(ctx);
ctx.fillText = (value, ...args) => nativeFillText(t(value), ...args);
const W = 800, H = 600;
const helpElement=document.getElementById("help");
function selectLanguage(value) {
  setLanguage(value);
  if (document.documentElement) document.documentElement.lang = getLanguage();
  if (helpElement) helpElement.textContent = getLanguage() === "it"
    ? "MENU: ↑ / ↓ + INVIO O CLIC · MOVIMENTO: WASD / FRECCE · INTERAGISCI: Z / INVIO · INVENTARIO: X · STATO: C · SALVA: P · PAUSA: ESC"
    : "MENU: ↑ / ↓ + ENTER OR CLICK · MOVE: WASD / ARROWS · INTERACT: Z / ENTER · INVENTORY: X · STATUS: C · SAVE: P · PAUSE: ESC";
}
if(helpElement)selectLanguage(getLanguage());
ctx.imageSmoothingEnabled = false;

const PLAYER_HEIGHT = 1.6;
let playerFacing = "down";
const keys = Object.create(null);
const justPressed = new Set();
let introSkipRequested = false;
let cutsceneAdvanceRequested = false;
let cutsceneSkipRequested = false;

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (!keys[key]) justPressed.add(key);
  keys[key] = true;
  if (state === "loading" && ["z","enter"," "].includes(key)) beginIntroFromLoading();
  if (state === "intro" && ["z","enter"," "].includes(key)) introSkipRequested = true;
  if (state === "cutscene") {
    if (key === "escape") cutsceneSkipRequested = true;
    else if (["z","enter"," "].includes(key)) cutsceneAdvanceRequested = true;
  }
});
window.addEventListener("keyup", event => { keys[event.key.toLowerCase()] = false; });
window.addEventListener("blur", () => {
  for (const key of Object.keys(keys)) keys[key] = false;
});
function pressed(...names) { return names.some(name => justPressed.has(name)); }
function held(...names) { return names.some(name => keys[name]); }

const sprites = Object.create(null); // High-resolution portraits: dialogue only.
function loadEmbeddedImage(target, id, source) {
  const image = new Image();
  image.onload = () => { target[id] = image; };
  image.src = source;
}
loadEmbeddedImage(sprites, "mira", "assets/characters/mira/portrait.webp");
loadEmbeddedImage(sprites, "archivist", "assets/characters/archivist/portrait.webp");
loadEmbeddedImage(sprites, "actor", "assets/characters/actor/portrait.webp");
loadEmbeddedImage(sprites, "clockkeeper", "assets/characters/clockkeeper/portrait.webp");
loadEmbeddedImage(sprites, "hero", "assets/characters/hero/portrait.webp");
loadEmbeddedImage(sprites, "elias", "assets/characters/elias/portrait.webp");
loadEmbeddedImage(sprites, "shadow", "boss-shadow.webp");
loadEmbeddedImage(sprites, "mask", "boss-mask.webp");
// Elias's dialogue portrait is rendered from his lantern-headed pixel sprite.

const player = { x: 100, y: 450, speed: 190, hp: 40, maxHp: 40, level: 1, xp: 0, coins: 0 };
let eliasFollower = { x: 430, y: 450, moving: false, room: -1 };
let room = 0;
let state = "loading";
let loadingAge = 0;
let introAge = 0;
let introSceneIndex = 0;
let introSceneElapsed = 0;
let introSceneExitElapsed = -1;
let previousState = "world";
let dialogReturnState = "world";
let dialog = null;
let puzzle = null;
let battle = null;
let toast = "";
let toastTimer = 0;
let inventory = ["A cracked ticket"];
let memories = [];
let spared = 0;
let defeated = 0;
let musicEnabled = true;
let musicVolume = 72, effectsVolume = 78, narratorVolume = 100;
let settingsReturnState = "title", settingsSelection = 0;
let menuSelection = 0;
try {
  const savedAudio = JSON.parse(localStorage.getItem("lantern_dark_audio_settings") || "null");
  if (savedAudio) {
    musicVolume = Math.max(0, Math.min(100, Number(savedAudio.music ?? musicVolume)));
    effectsVolume = Math.max(0, Math.min(100, Number(savedAudio.effects ?? effectsVolume)));
    narratorVolume = Math.max(0, Math.min(100, Number(savedAudio.narrator ?? narratorVolume)));
  }
} catch (error) {}
function saveAudioSettings() {
  try { localStorage.setItem("lantern_dark_audio_settings", JSON.stringify({music:musicVolume,effects:effectsVolume,narrator:narratorVolume})); } catch(error) {}
}
function changeAudioVolume(index, delta) {
  if(index===0) { musicVolume=Math.max(0,Math.min(100,musicVolume+delta)); if(prologueVideoAudio){prologueVideoAudio.volume=musicVolume/100;if(musicVolume===0)prologueVideoAudio.pause();else syncPrologueAudio();} }
  else if(index===1) effectsVolume=Math.max(0,Math.min(100,effectsVolume+delta));
  else narratorVolume=Math.max(0,Math.min(100,narratorVolume+delta));
  saveAudioSettings();
}
let audioCtx = null;
const prologueVideoAudio = document.createElement("audio");
prologueVideoAudio.src = "risorsa/2026-12-19 19-32-12.mp3";
prologueVideoAudio.preload = "auto";
prologueVideoAudio.loop = false;
// The MP3 is embedded in this HTML: no external audio request, CORS, or raw GitHub server is needed.
prologueVideoAudio.preservesPitch = true;
prologueVideoAudio.volume = musicVolume / 100;
prologueVideoAudio.preload = "auto";
prologueVideoAudio.setAttribute("playsinline", "");
prologueVideoAudio.setAttribute("webkit-playsinline", "");
prologueVideoAudio.playsInline = true;
prologueVideoAudio.muted = false;
prologueVideoAudio.controls = false;
prologueVideoAudio.setAttribute("aria-hidden", "true");
prologueVideoAudio.style.cssText = "position:fixed;left:-10000px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
document.body.appendChild(prologueVideoAudio);
let prologueAudioLoadFailed = false;
prologueVideoAudio.addEventListener("canplay", () => { prologueAudioLoadFailed = false; preparePrologueAudio(); syncPrologueAudio(); });
prologueVideoAudio.addEventListener("canplaythrough", () => { prologueAudioLoadFailed = false; syncPrologueAudio(); });
prologueVideoAudio.addEventListener("playing", () => { prologueAudioLoadFailed = false; });
prologueVideoAudio.addEventListener("error", () => { prologueAudioLoadFailed = true; });
try { prologueVideoAudio.load(); } catch (error) {}
// Timings measured from the selected Suno recording (68.3 BPM, 4/4).
// Each new shot begins on the corresponding sung phrase, not at an arbitrary interval.
const PROLOGUE_LYRIC_MARKERS = [0,17.729,24.026,30.82,37.03,43.776,51.028,63.649,71.731];
const PROLOGUE_TRACK_DURATION = 95.164;
function getPrologueTotalDuration() {
  const duration = prologueVideoAudio.duration;
  return Number.isFinite(duration) && duration > 0 ? duration : PROLOGUE_TRACK_DURATION;
}
function getPrologueSceneStart(index) {
  return PROLOGUE_LYRIC_MARKERS[Math.max(0,Math.min(8,index))];
}
function getPrologueSceneDuration(index = introSceneIndex) {
  const start = getPrologueSceneStart(index);
  const end = index < 8 ? getPrologueSceneStart(index+1) : getPrologueTotalDuration();
  return Math.max(0.1,end-start);
}
function preparePrologueAudio() {
  // Keep the uploaded recording at its original tempo; the scene timeline adapts to it.
  prologueVideoAudio.playbackRate = 1;
}
function syncPrologueAudio() {
  if (!musicEnabled || !audioUnlocked || musicVolume <= 0) {
    if (!prologueVideoAudio.paused) prologueVideoAudio.pause();
    prologueVideoAudio.muted = false;
    return;
  }
  preparePrologueAudio();
  // Prime playback in the first user gesture, even while the MP3 is buffering.
  if (state === "loading") {
    prologueVideoAudio.muted = true;
    prologueVideoAudio.volume = 0;
    if (!prologueVideoAudio.error && prologueVideoAudio.paused && !prologueAudioLoadFailed) {
      const primingPlayback = prologueVideoAudio.play();
      if (primingPlayback && primingPlayback.catch) primingPlayback.catch(() => { prologueAudioLoadFailed = true; });
    }
    return;
  }
  if (state !== "intro") {
    if (!prologueVideoAudio.paused) prologueVideoAudio.pause();
    prologueVideoAudio.muted = false;
    return;
  }
  prologueVideoAudio.muted = false;
  // The prologue recording is mastered louder than the rest of the game.
  // Keep it cinematic but comfortably below full output, with gentle fades.
  const introFadeIn = Math.min(1, Math.max(0, introAge / 2.8));
  const introFadeOut = Math.min(1, Math.max(0, (getPrologueTotalDuration() - introAge) / 3.2));
  const introMaster = 0.38 * introFadeIn * introFadeOut;
  prologueVideoAudio.volume = (musicVolume / 100) * introMaster;
  const duration = prologueVideoAudio.duration;
  const target = introAge;
  if (Number.isFinite(duration) && target >= duration - 0.08) {
    if (!prologueVideoAudio.paused) prologueVideoAudio.pause();
    return;
  }
  // Do not wait for readyState >= 2 before calling play(): on a slow connection
  // that would defer play() until canplay, outside the user's browser gesture.
  if (prologueVideoAudio.readyState >= 1 && Math.abs(prologueVideoAudio.currentTime - target) > 0.22) {
    try { prologueVideoAudio.currentTime = Math.max(0, target); } catch (error) {}
  }
  if (prologueVideoAudio.paused && !prologueVideoAudio.error && !prologueAudioLoadFailed) {
    const playback = prologueVideoAudio.play();
    if (playback && playback.catch) playback.catch(() => { prologueAudioLoadFailed = true; });
  }
}
prologueVideoAudio.addEventListener("loadedmetadata", () => { preparePrologueAudio(); syncPrologueAudio(); });
let musicTimer = null;
let soundEffectsEnabled = true;
let dialogueSoundCursor = 0;
let musicStep = 0;
let audioUnlocked = false;
let audioUnlockJustOccurred = false;
let worldTime = 0;
let lastTime = 0;
let endingType = "";
let endingAge = 0;
let creditsAge = 0;

const flags = {
  lantern: false, met_mira: false, met_archivist: false, met_actor: false,
  met_clockkeeper: false, done_tide: false, done_archive: false,
  done_stage: false, done_clock: false, done_choir: false,
  done_shadow: false, done_mask: false, done_echo: false,
  met_whisper: false, met_murmur: false, secret_unlocked: false,
  echo_spared: false, ending: null,
  elias_asked_joke: false, elias_asked_personal: false, elias_asked_melancholy: false,
  seen_cutscene_0: false, seen_cutscene_1: false, seen_cutscene_2: false,
  seen_cutscene_3: false, seen_cutscene_4: false, seen_cutscene_5: false,
  seen_cutscene_6: false, seen_cutscene_7: false
};
let cutscene = null;

/* The normal exit in room 5 is separate from the optional mirror. */

function notify(message) { toast = t(message); toastTimer = 2.8; }
function addMemory(number) {
  if (!memories.includes(number)) {
    memories.push(number);
    memories.sort((a, b) => a - b);
    notify("Memory recovered: " + memories.length + "/7");
  }
}
function addXP(amount) {
  player.xp += amount;
  while (player.xp >= player.level * 30) {
    player.xp -= player.level * 30;
    player.level++;
    player.maxHp += 5;
    player.hp = player.maxHp;
    notify("LEVEL UP! You reached level " + player.level);
  }
}

/* -------------------------- AUDIO -------------------------- */
function audioReady() {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return true;
  } catch (error) { return false; }
}
function tone(frequency, duration = 0.12, type = "sine", volume = 0.035, channel = "effects") {
  if (!audioReady()) return;
  const channelVolume = channel === "music" ? musicVolume : effectsVolume;
  // Keep the synthesized soundtrack and UI feedback comfortably audible
  // on ordinary laptop speakers without approaching clipping.
  volume = Math.min(0.12, volume * channelVolume / 100 * 2.6);
  if (volume <= 0) return;
  try {
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (error) { /* Audio is optional; gameplay must continue. */ }
}
function soundEffect(kind, speaker = "") {
  if (!soundEffectsEnabled || !audioReady()) return;
  const voices={HERO:520,ELIAS:390,MIRA:610,ARCHIVIST:330,"THE ARCHIVIST":330,ACTOR:470,"THE ACTOR":470,CLOCKKEEPER:350,WHISPER:720,MURMUR:280,NARRATOR:440};
  const sounds={
    dialogue:[voices[speaker]||440,.027,"square",.007],
    advance:[660,.055,"sine",.016],select:[510,.045,"triangle",.014],
    confirm:[790,.09,"sine",.022],cancel:[260,.10,"triangle",.016],
    pickup:[880,.12,"sine",.024],puzzle:[740,.16,"triangle",.021],
    fail:[145,.20,"sawtooth",.018],hit:[105,.13,"square",.023],
    enemy:[speaker==="boss"?115:220,.16,"sawtooth",.012],
    save:[590,.12,"sine",.018],page:[920,.035,"sine",.009]
  };
  const p=sounds[kind]||sounds.select;
  tone(p[0],p[1],p[2],p[3]);
  if(["pickup","confirm","puzzle"].includes(kind)) tone(p[0]*1.5,p[1]*.55,"sine",p[3]*.32);
}
function playDialogueBlip(speaker) {
  dialogueSoundCursor++;
  if(dialogueSoundCursor%3!==0) soundEffect("dialogue",speaker);
}
let musicSceneKey = "";
let musicNextAt = 0;
function currentMusicTheme() {
  if (state === "title") return {key:"menu",theme:{name:"main menu",notes:[220,261.63,329.63,392,349.23,329.63,293.66,261.63,220,196,246.94,293.66,329.63,293.66,261.63,220],beat:720,wave:"sine"}};
  if (state === "battle" && battle) {
    const theme = bossMusicThemes[battle.id] || bossMusicThemes.shadow;
    return {key:"boss:"+battle.id,theme};
  }
  const base = musicThemes[Math.max(0,Math.min(musicThemes.length-1,room))] || musicThemes[0];
  if (state === "puzzle") {
    return {key:"puzzle:"+room,theme:{...base,beat:Math.max(190,base.beat*.72),wave:"triangle",notes:base.notes.map((n,i)=>n*(i%2?1.5:1.25))}};
  }
  if (state === "credits") {
    const themes = {
      pacifist:{notes:[261.63,329.63,392,523.25,493.88,392,329.63,293.66,349.23,440,523.25,440],beat:690,wave:"sine"},
      neutral:{notes:[174.61,207.65,233.08,293.66,261.63,233.08,196,174.61,155.56,196,233.08,207.65],beat:760,wave:"triangle"},
      secret:{notes:[293.66,369.99,440,587.33,659.25,587.33,493.88,440,523.25,659.25,783.99,659.25],beat:510,wave:"sine"}
    };
    return {key:"credits:"+endingType,theme:{name:"credits",...(themes[endingType]||themes.neutral)}};
  }
  if (state === "ending" || state === "gameover") {
    return {key:"ending:"+endingType,theme:{name:"ending",notes:[196,233.08,277.18,329.63,293.66,261.63,233.08,196,174.61,220,261.63,233.08],beat:620,wave:"sine"}};
  }
  if (state === "intro" || state === "loading") {
    return {key:"prologue",theme:{name:"prologue",notes:[293.66,349.23,440,523.25],beat:878.477,wave:"sine"}};
  }
  return {key:"room:"+room,theme:base};
}
function orchestralNote(frequency,duration,instrument,volume) {
  if(!audioReady()||musicVolume<=0||!Number.isFinite(frequency)||frequency<=0)return;
  const now=audioCtx.currentTime;
  const level=Math.min(.11,Math.max(0,volume)*musicVolume/100);
  if(level<=0)return;
  const end=Math.max(.08,duration);
  try {
    const master=audioCtx.createGain();
    master.gain.setValueAtTime(.0001,now);
    master.connect(audioCtx.destination);
    const addVoice=(wave,ratio,amp,detune=0,attack=.025,release=.16,filterHz=4200)=>{
      const osc=audioCtx.createOscillator(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
      osc.type=wave;osc.frequency.setValueAtTime(frequency*ratio,now);osc.detune.value=detune;
      filter.type="lowpass";filter.frequency.setValueAtTime(filterHz,now);filter.Q.value=.45;
      const peak=level*amp;
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.linearRampToValueAtTime(peak,now+Math.min(attack,end*.45));
      if(instrument==="bell"){
        gain.gain.exponentialRampToValueAtTime(Math.max(.0001,peak*.18),now+Math.max(.09,end*.38));
      }else{
        gain.gain.setValueAtTime(peak*.82,now+Math.max(attack+.02,end-release));
      }
      gain.gain.exponentialRampToValueAtTime(.0001,now+end);
      osc.connect(filter);filter.connect(gain);gain.connect(master);
      osc.start(now);osc.stop(now+end+.025);
    };
    if(instrument==="piano"){
      addVoice("triangle",1,1,0,.004,.22,5200);
      addVoice("sine",2,.28,0,.003,.3,6200);
      addVoice("sine",3,.09,0,.003,.34,7000);
    }else if(instrument==="bell"){
      addVoice("sine",1,.78,0,.003,.2,8000);
      addVoice("sine",2.71,.22,0,.003,.2,9000);
      addVoice("sine",4.08,.07,0,.003,.2,10000);
    }else if(instrument==="pad"){
      addVoice("triangle",1,.45,-8,.42,.55,1800);
      addVoice("triangle",1,.42,8,.48,.58,1900);
      addVoice("sine",.5,.22,0,.55,.65,1200);
    }else if(instrument==="strings"||instrument==="violin"){
      addVoice("sawtooth",1,.34,-5,.24,.28,2100);
      addVoice("sawtooth",1,.34,5,.3,.3,2300);
      addVoice("triangle",2,.08,0,.22,.35,3000);
    }else if(instrument==="flute"){
      addVoice("sine",1,.82,0,.12,.2,3200);
      addVoice("triangle",2,.12,0,.16,.22,4200);
    }else if(instrument==="bass"){
      addVoice("triangle",1,.78,0,.018,.12,750);
      addVoice("sine",.5,.25,0,.025,.14,500);
    }else if(instrument==="pluck"){
      addVoice("triangle",1,.7,0,.006,.12,3600);
      addVoice("sine",2,.14,0,.008,.15,4800);
    }else{
      addVoice("sine",1,.8,0,.07,.18,3000);
    }
    const attack=instrument==="pad"?.5:instrument==="strings"||instrument==="violin"?.24:.025;
    master.gain.setValueAtTime(.0001,now);
    master.gain.linearRampToValueAtTime(1,now+Math.min(attack,end*.45));
    master.gain.setValueAtTime(.88,now+Math.max(attack+.02,end-.12));
    master.gain.exponentialRampToValueAtTime(.0001,now+end+.03);
  } catch(error) {}
}
function orchestralChoir(frequency,duration,volume) {
  if(!audioReady()||musicVolume<=0)return;
  // A forward, vowel-shaped three-part choir. Choir is part of the music mix,
  // so it must not be silenced by the old narrator/detail control.
  const now=audioCtx.currentTime;
  const level=Math.min(.14,volume*2.05*musicVolume/100);
  if(level<=0)return;
  try {
    const master=audioCtx.createGain();
    master.gain.setValueAtTime(.0001,now);
    master.gain.linearRampToValueAtTime(level,now+.55);
    master.gain.setValueAtTime(level*.92,now+Math.max(.6,duration-.55));
    master.gain.exponentialRampToValueAtTime(.0001,now+duration);
    master.connect(audioCtx.destination);
    [-13,0,12].forEach((cents,index)=>{
      const osc=audioCtx.createOscillator();
      const vibrato=audioCtx.createOscillator(),vibratoGain=audioCtx.createGain();
      const voiceGain=audioCtx.createGain();
      osc.type=index===1?"sawtooth":"triangle";
      osc.frequency.setValueAtTime(frequency*(index===2?1.002:1),now);
      osc.detune.value=cents;
      vibrato.frequency.value=4.1+index*.35;
      vibratoGain.gain.value=frequency*.003;
      vibrato.connect(vibratoGain);vibratoGain.connect(osc.frequency);
      voiceGain.gain.value=index===1?.52:.43;
      osc.connect(voiceGain);voiceGain.connect(master);
      [[720,.32,5],[1180,.19,6],[2650,.055,7]].forEach(([hz,gainAmount,q])=>{
        const formant=audioCtx.createBiquadFilter(),formantGain=audioCtx.createGain();
        formant.type="bandpass";
        formant.frequency.value=hz*(index===0?.97:index===2?1.035:1);
        formant.Q.value=q;formantGain.gain.value=gainAmount;
        osc.connect(formant);formant.connect(formantGain);formantGain.connect(master);
      });
      vibrato.start(now);osc.start(now);
      vibrato.stop(now+duration+.06);osc.stop(now+duration+.06);
    });
  } catch(error) {}
}
function playOrchestralPrologue(step) {
  // Original Vespera theme: intimate piano, singing strings, clear flute and a soft three-part choir.
  const piano=[293.66,349.23,440,523.25,440,349.23,392,466.16,349.23,440,523.25,587.33,523.25,440,392,349.23];
  const flute=[587.33,523.25,440,392,440,523.25,587.33,698.46,659.25,587.33,523.25,440,392,440,523.25,587.33];
  const chords=[[146.83,174.61,220],[130.81,155.56,196],[116.54,146.83,174.61],[130.81,164.81,196]];
  const beat=step%16, bar=Math.floor(step/4)%4;
  orchestralNote(piano[beat],1.35,"piano",.035);
  if(beat%4===0){
    chords[bar].forEach((n,i)=>orchestralNote(n,2.25,"violin",i===0?.018:.013));
    orchestralNote(chords[bar][0]/2,2.8,"violin",.012);
    // Sustained, deliberately prominent choir chords; the low harmony anchors the lyric.
    chords[bar].forEach((n,i)=>orchestralChoir(n,4.2,i===0?.052:.041));
    orchestralChoir(chords[bar][0]/2,4.2,.032);
  }
  if(beat%2===0)orchestralNote(flute[beat],1.05,"flute",.019);
}
function playMenuMusic(step) {
  // A lyrical violin-led title theme: A minor, opening into warmer F, C and G chords.
  // Long bowed notes carry the melody; soft piano notes and lower strings give it depth.
  const melody=[220,261.63,329.63,392,349.23,329.63,293.66,261.63,220,196,246.94,293.66,329.63,293.66,261.63,220];
  const roots=[110,87.31,130.81,98];
  const beat=.72;
  const index=step%16;
  const bar=Math.floor(step/4)%4;
  const note=melody[index];
  orchestralNote(note,1.12,"violin",.038);
  if(index%2===0){
    const pianoNote=melody[(index+8)%16]/2;
    orchestralNote(pianoNote,.72,"piano",.012*(narratorVolume/100));
  }
  if(index%4===0){
    const root=roots[bar];
    const major=bar===1||bar===2||bar===3;
    const chord=major?[1,1.2599,1.4983]:[1,1.1892,1.4983];
    chord.forEach((ratio,i)=>orchestralNote(root*ratio,beat*3.85,"strings",(i===0?.018:.014)*(narratorVolume/100)));
    orchestralNote(root/2,beat*3.7,"cello",.012*(narratorVolume/100));
    orchestralNote(root*2,beat*3.2,"piano",.009*(narratorVolume/100));
  }
  if(index%4===2){
    orchestralNote(note*2,.72,"violin",.009*(narratorVolume/100));
  }
}
function playMusicBeat(theme, step) {
  if(!theme||!theme.notes||!theme.notes.length)return;
  const beat=Math.max(.16,theme.beat/1000);
  const notes=theme.notes;
  const note=notes[step%notes.length];
  const bar=Math.floor(step/4)%4;
  const isBattle=String(theme.name||"").toLowerCase().includes("boss");
  const lead=theme.lead||(isBattle?"strings":"piano");
  const pad=theme.pad||"pad";
  // A clear melodic voice carries the room's signature motif.
  orchestralNote(note,beat*(isBattle?.78:.86),lead,isBattle?.027:.024);
  // Slow harmonic movement underneath the melody makes each phrase feel composed,
  // rather than like a sequence of isolated beeps.
  if(step%4===0){
    const root=notes[(bar*4)%notes.length];
    const quality=theme.harmony==="major"?[1,1.2599,1.4983]:[1,1.1892,1.4983];
    quality.forEach((ratio,i)=>orchestralNote(root*ratio,beat*3.75,pad,(i===0?.013:.009)*(narratorVolume/100)));
    orchestralNote(root/2,beat*3.6,"bass",.018*(narratorVolume/100));
    orchestralNote(root*1.5,beat*2.7,"strings",.006*(narratorVolume/100));
  }
  // A quiet answering motif gives the melody a second voice.
  if(step%2===1){
    const answer=notes[(step+5)%notes.length]*2;
    orchestralNote(answer,beat*.68,theme.counter||"bell",(isBattle?.006:.0055)*(narratorVolume/100));
  }
  // A soft low pulse adds forward motion without turning exploration into combat music.
  if(step%2===0){
    const low=notes[(step+2)%notes.length]/4;
    orchestralNote(low,beat*.32,"bass",(isBattle?.012:.006)*(narratorVolume/100));
  }
  // Boss themes gain a tense upper harmony and stronger rhythmic accents.
  if(isBattle&&step%2===0){
    orchestralNote(note*1.05946,beat*.72,"strings",.009*(narratorVolume/100));
    orchestralNote(note/2,beat*.42,"pluck",.012*(narratorVolume/100));
  }
}
function startMusic() {
  if (musicTimer || !musicEnabled || !audioReady()) return;
  musicNextAt=0;
  musicTimer=setInterval(()=>{
    if(!musicEnabled||!audioReady())return;
    const active=currentMusicTheme();
    if(!active)return;
    if(active.key==="prologue") syncPrologueAudio();
    else if(!prologueVideoAudio.paused)prologueVideoAudio.pause();
    if(active.key!==musicSceneKey){musicSceneKey=active.key;musicStep=0;musicNextAt=0;}
    const now=audioCtx.currentTime;
    if(now>=musicNextAt){
      if(active.key==="prologue"){
        // The uploaded MP3 soundtrack is the only prologue music source.
        // No synthesized replacement or extra choir is layered over it.
        syncPrologueAudio();
      } else if(active.key==="menu"){
        playMenuMusic(musicStep);
      } else {
        playMusicBeat(active.theme,musicStep);
      }
      musicStep++;
      musicNextAt=now+active.theme.beat/1000;
    }
  },50);
}
function stopMusic() {
  if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
  if(prologueVideoAudio&&!prologueVideoAudio.paused)prologueVideoAudio.pause();
  musicSceneKey="";musicStep=0;musicNextAt=0;
}
function toggleMusic() {
  musicEnabled=!musicEnabled;
  if(musicEnabled)startMusic();else stopMusic();
  notify("Music "+(musicEnabled?"ON":"OFF"));
}
function toggleSoundEffects() {
  soundEffectsEnabled=!soundEffectsEnabled;
  notify("Sound effects "+(soundEffectsEnabled?"ON":"OFF"));
}

/* ------------------------- DIALOGUES ----------------------- */
function wrapTextFixed(text, maxWidth, font = "19px Georgia") {
  ctx.save();
  ctx.font = font;
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  ctx.restore();
  return lines.length ? lines : [""];
}
function paginateText(text, maxWidth = 550, maxLines = 4) {
  const lines = wrapTextFixed(text, maxWidth, "19px Georgia");
  const pages = [];
  for (let index = 0; index < lines.length; index += maxLines) {
    pages.push(lines.slice(index, index + maxLines));
  }
  return pages.length ? pages : [[""]];
}
/* ------------------------ CINEMATICS ------------------------ */
function beginRoomCutscene(roomIndex){
 const key="seen_cutscene_v2_"+roomIndex, scene=roomCutscenes[roomIndex];
 if(!scene||flags[key]){cutscene=null;state="world";return false;}
 cutscene={room:roomIndex,index:0,age:0,from:JSON.parse(JSON.stringify(scene.start)),to:JSON.parse(JSON.stringify(scene.beats[0].positions))};
 state="cutscene";return true;
}
function currentCutscenePositions(){
 const beat=roomCutscenes[cutscene.room].beats[cutscene.index],t=Math.max(0,Math.min(1,cutscene.age/.92)),e=t*t*(3-2*t),out={};
 for(const id of Object.keys(beat.positions)){
  const to=cutscene.to[id]||beat.positions[id],from=cutscene.from[id]||to;
  const dx=to[0]-from[0],dy=to[1]-from[1];
  // Each arrival has a little cinematic arc instead of a flat, identical slide.
  const arc=Math.sin(e*Math.PI)*(cutscene.room===1?15:cutscene.room===3?-10:cutscene.room===6?12:7);
  out[id]=[from[0]+dx*e,from[1]+dy*e+arc];
 }
 return out;
}
function finishCutscene(){if(!cutscene){state="world";return;}flags["seen_cutscene_v2_"+cutscene.room]=true;cutscene=null;state="world";tone(520,.08);}
function advanceCutscene(){
 if(!cutscene)return;const scene=roomCutscenes[cutscene.room];
 if(cutscene.index<scene.beats.length-1){cutscene.from=currentCutscenePositions();cutscene.index++;cutscene.to=JSON.parse(JSON.stringify(scene.beats[cutscene.index].positions));cutscene.age=0;soundEffect("advance");}
 else {soundEffect("confirm");finishCutscene();}
}
function drawCutsceneEffect(kind,age){
 ctx.save();
 if(kind==="train"){const x=800-((age*115)%1120);ctx.fillStyle="rgba(8,13,24,.82)";ctx.fillRect(x,245,245,68);ctx.fillStyle="rgba(190,221,226,.5)";for(let i=0;i<4;i++)ctx.fillRect(x+22+i*53,260,30,18);ctx.fillStyle="rgba(230,235,220,.45)";ctx.fillRect(x+210,282,20,3);}
 else if(kind==="lantern"){const glow=.12+.08*Math.sin(age*4),g=ctx.createRadialGradient(420,320,3,420,320,180);g.addColorStop(0,"rgba(255,195,91,"+glow+")");g.addColorStop(1,"rgba(255,195,91,0)");ctx.fillStyle=g;ctx.fillRect(220,120,400,390);for(let i=0;i<18;i++){const x=330+((i*43+age*27)%210),y=190+((i*61-age*19)%260+260)%260;ctx.fillStyle="rgba(255,220,150,"+(.25+.5*Math.abs(Math.sin(age+i)))+")";ctx.fillRect(x,y,2,3);}}
 else if(kind==="water"){ctx.strokeStyle="rgba(158,220,231,.42)";for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(380+Math.sin(age+i)*55,390+i*13,65+i*20+(age*14%18),5+i,0,0,Math.PI*2);ctx.stroke();}}
 else if(kind==="pages"){for(let i=0;i<13;i++){const x=(i*83+age*(18+i%4)*2)%800,y=100+((i*47+Math.sin(age+i)*35)%310);ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(age+i)*.35);ctx.fillStyle="rgba(235,220,177,.78)";ctx.fillRect(-5,-8,11,16);ctx.strokeStyle="rgba(104,79,63,.7)";ctx.strokeRect(-5,-8,11,16);ctx.restore();}}
 else if(kind==="spotlight"){const x=390+Math.sin(age*.8)*90;ctx.fillStyle="rgba(255,239,190,.07)";polygon([[x-18,75],[x+18,75],[x+170,430],[x-170,430]],"rgba(255,239,190,.07)");ctx.fillStyle="rgba(255,240,197,.16)";ctx.beginPath();ctx.ellipse(x,435,145,12,0,0,Math.PI*2);ctx.fill();}
 else if(kind==="gears"){drawGear(620,220,75,12,age*.45,"rgba(198,166,111,.35)");drawGear(700,320,43,10,-age*.65,"rgba(160,139,112,.3)");drawGear(535,330,32,9,age*.8,"rgba(218,190,135,.28)");}
 else if(kind==="shadow"){const p=.12+.08*Math.sin(age*2);ctx.fillStyle="rgba(5,5,15,"+p+")";ctx.beginPath();ctx.ellipse(620,320,105+Math.sin(age)*12,180,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="rgba(235,218,170,.65)";ctx.fillRect(590,270,7,3);ctx.fillRect(620,270,7,3);}
 else if(kind==="mirror"){for(let i=0;i<9;i++){const a=age*.4+i*Math.PI*2/9,x=400+Math.cos(a)*(120+i%3*28),y=265+Math.sin(a)*(75+i%2*24);ctx.save();ctx.translate(x,y);ctx.rotate(a);polygon([[0,-16],[9,0],[0,18],[-8,2]],"rgba(174,222,239,.58)");ctx.restore();}}
 ctx.restore();
}
function drawRoomArrivalMoment(roomIndex,age){
 const t=Math.max(0,Math.min(1,age/2.4)),ease=t*t*(3-2*t);
 ctx.save();
 // Each chamber gets its own entrance event, not the same generic fade.
 if(roomIndex===0){
  const beamX=800-((age*260)%1180);
  const beam=ctx.createLinearGradient(beamX-110,0,beamX+90,0);
  beam.addColorStop(0,"rgba(170,205,225,0)");beam.addColorStop(.5,"rgba(210,230,240,.12)");beam.addColorStop(1,"rgba(170,205,225,0)");
  ctx.fillStyle=beam;ctx.fillRect(beamX-110,90,200,340);
  for(let i=0;i<5;i++){const x=(i*173-age*(85+i*9)+1800)%900;ctx.fillStyle="rgba(220,232,238,"+(.07+(i%2)*.04)+")";ctx.fillRect(x,330+i*17,90,2);}
  ctx.fillStyle="rgba(255,218,153,"+(Math.max(0,1-Math.abs(((age*240)%800)-beamX)/95)*.18)+")";ctx.beginPath();ctx.arc(beamX,286,42,0,Math.PI*2);ctx.fill();
 }else if(roomIndex===1){
  // A submerged doorway: waterline rises, then breaks into rings and bubbles.
  const waterY=410-125*ease;
  ctx.fillStyle="rgba(68,164,183,"+(.10+.10*Math.sin(age*3))+")";ctx.fillRect(0,waterY,800,600-waterY);
  for(let i=0;i<9;i++){const x=55+i*91+Math.sin(age*1.7+i)*13,y=waterY+18+i%3*21;ctx.strokeStyle="rgba(169,239,239,"+(.18+.22*(.5+.5*Math.sin(age*2+i)))+")";ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,18+(age*26+i*7)%46,4+i%3,0,0,Math.PI*2);ctx.stroke();}
  for(let i=0;i<18;i++){const x=(i*47+Math.sin(age+i)*14)%800,y=390-((age*48+i*29)%300);ctx.fillStyle="rgba(190,245,245,.35)";ctx.beginPath();ctx.arc(x,y,1+i%3,0,Math.PI*2);ctx.fill();}
 }else if(roomIndex===2){
  // Loose archive pages spiral inward as if pulled toward an invisible index.
  for(let i=0;i<22;i++){const a=age*(.8+i%4*.12)+i*2.399,radius=35+(i*29)%260*(1-ease*.55),x=400+Math.cos(a)*radius,y=265+Math.sin(a)*radius*.62;
   ctx.save();ctx.translate(x,y);ctx.rotate(a*.55);ctx.globalAlpha=.18+.35*(1-ease*.35);ctx.fillStyle=i%4===0?"#d9c18c":"#eee4c9";ctx.fillRect(-5,-8,10,16);ctx.strokeStyle="rgba(94,71,55,.6)";ctx.strokeRect(-5,-8,10,16);ctx.restore();}
  ctx.globalAlpha=.12*(1-ease);ctx.strokeStyle="#e9d8ae";ctx.lineWidth=2;ctx.beginPath();ctx.arc(400,265,50+age*38,0,Math.PI*2);ctx.stroke();
 }else if(roomIndex===3){
  // Theatre curtains pull apart while a searching follow-spot finds the stage.
  const opening= Math.min(1,age/1.6),curtain=290*(1-opening);
  ctx.fillStyle="rgba(62,20,43,.78)";ctx.fillRect(0,75,curtain,355);ctx.fillRect(800-curtain,75,curtain,355);
  for(let i=0;i<7;i++){ctx.strokeStyle="rgba(211,143,158,.18)";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(i*42,75);ctx.lineTo(i*42+curtain*.25,430);ctx.stroke();ctx.beginPath();ctx.moveTo(800-i*42,75);ctx.lineTo(800-i*42-curtain*.25,430);ctx.stroke();}
  const sx=400+Math.sin(age*1.25)*175;ctx.fillStyle="rgba(255,232,177,.075)";polygon([[sx-12,80],[sx+12,80],[sx+185,430],[sx-185,430]],"rgba(255,232,177,.075)");
  ctx.fillStyle="rgba(255,229,170,.18)";ctx.beginPath();ctx.ellipse(sx,432,120,10,0,0,Math.PI*2);ctx.fill();
 }else if(roomIndex===4){
  // Clockwork chapel: pendulum sweeps across the room, gears pulse in sequence.
  drawGear(150,185,54,12,age*.6,"rgba(190,165,116,.27)");drawGear(660,175,84,16,-age*.42,"rgba(212,185,130,.28)");
  drawGear(575,355,43,10,age*.82,"rgba(156,139,112,.25)");
  const swing=Math.sin(age*1.8)*.58;ctx.translate(400,115);ctx.rotate(swing);ctx.strokeStyle="rgba(220,198,150,.6)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,230);ctx.stroke();ctx.fillStyle="#c7ad79";ctx.beginPath();ctx.arc(0,230,17,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#f1dfb8";ctx.lineWidth=2;ctx.stroke();
 }else if(roomIndex===5){
  // The four spirits appear as separate pools of darkness and light.
  for(let i=0;i<4;i++){const x=[145,330,535,710][i],phase=age*1.4+i*1.7,r=32+Math.sin(phase)*12;
   const g=ctx.createRadialGradient(x,270,2,x,270,r*2.4);g.addColorStop(0,i===2?"rgba(226,208,156,.22)":"rgba(122,133,170,.18)");g.addColorStop(1,"rgba(18,16,31,0)");ctx.fillStyle=g;ctx.fillRect(x-r*2.4,270-r*2.4,r*4.8,r*4.8);}
  for(let i=0;i<12;i++){const x=400+Math.sin(age*.7+i)*((i*37)%260),y=100+((i*61+age*30)%310);ctx.strokeStyle="rgba(175,177,212,.18)";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sin(age+i)*24,y+36);ctx.stroke();}
 }else if(roomIndex===6){
  // Mirror fragments orbit the visitor, then align into a broken halo.
  for(let i=0;i<13;i++){const a=age*.75+i*Math.PI*2/13,r=210-ease*70+(i%3)*16,x=400+Math.cos(a)*r,y=260+Math.sin(a)*r*.58;
   ctx.save();ctx.translate(x,y);ctx.rotate(a+age*.3);polygon([[0,-17],[7,-2],[2,17],[-7,4]],"rgba(177,224,238,.48)");ctx.strokeStyle="rgba(235,247,247,.7)";ctx.stroke();ctx.restore();}
  const flash=Math.max(0,1-Math.abs(age-1.15)*2.6);ctx.fillStyle="rgba(205,240,246,"+(flash*.10)+")";ctx.fillRect(0,75,800,360);
 }else if(roomIndex===7){
  // Shadow and Mask are announced by opposing red and blue pulses.
  for(let i=0;i<5;i++){const radius=40+i*48+((age*70)%48);ctx.strokeStyle=i%2?"rgba(172,70,102,.14)":"rgba(171,199,218,.14)";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(400,280,radius,radius*.48,0,0,Math.PI*2);ctx.stroke();}
  const pulse=.5+.5*Math.sin(age*3.2);ctx.fillStyle="rgba(121,33,61,"+(.07*pulse)+")";ctx.fillRect(0,75,800,360);
 }
 ctx.restore();
}

function drawCinematicCharacter(id,x,y,moving,facing="down"){
 const phase=worldTime+x*.003,motion=characterMotion(id,phase,moving,x);
 const frame=moving?Math.floor(worldTime*(id==="actor"?12:id==="elias"?7:10))%2:Math.floor(worldTime*1.8+x*.01)%2;
 const baseSprite=makePixelCharacter(id,frame),sprite=getDirectionalSprite(id,frame,baseSprite,facing);
 const height=id==="hero"?116:136,width=height*(sprite.width/sprite.height);
 const drawX=Math.round(x+motion.x-width/2),drawY=Math.round(y-height+motion.y);
 ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(x+motion.x,y-2,width*.24,5,0,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(sprite,drawX,drawY,Math.round(width),Math.round(height));
 ctx.restore();
}
function drawCutscene(){
 if(!cutscene){drawWorld();return;}
 const scene=roomCutscenes[cutscene.room],entry=scene.beats[cutscene.index];
 drawBackground();drawCutsceneEffect(entry.fx,cutscene.age);drawRoomArrivalMoment(cutscene.room,cutscene.age);
 const positions=currentCutscenePositions(),ids=Object.keys(positions).sort((a,b)=>positions[a][1]-positions[b][1]);
 for(const id of ids){const from=cutscene.from[id]||positions[id],to=cutscene.to[id]||positions[id],vx=to[0]-from[0],vy=to[1]-from[1],moving=Math.hypot(vx,vy)>8&&cutscene.age<.78,facing=Math.abs(vx)>Math.abs(vy)?(vx<0?"left":"right"):(vy<0?"up":"down");drawCinematicCharacter(id,positions[id][0],positions[id][1],moving,facing);}
 ctx.fillStyle="rgba(3,4,10,.94)";ctx.fillRect(0,0,W,45);ctx.fillRect(0,438,W,162);
 ctx.fillStyle="#bba77d";ctx.font="12px monospace";ctx.textAlign="left";ctx.fillText("CHAPTER "+(cutscene.room+1),30,28);
 ctx.textAlign="right";ctx.fillStyle="#8f8b96";ctx.fillText("Z / ENTER OR CLICK BELOW · ESC OR CLICK HERE TO SKIP",770,28);
 ctx.fillStyle="#080a12";ctx.fillRect(34,458,732,112);ctx.strokeStyle="#f0eee7";ctx.lineWidth=3;ctx.strokeRect(34,458,732,112);
 ctx.fillStyle="#e7c98e";ctx.font="bold 15px monospace";ctx.textAlign="left";ctx.fillText(t(entry.speaker),58,485);
 ctx.fillStyle="#f4f1e8";ctx.font="17px Georgia";
 const translatedText=t(entry.text);
 const revealProgress=Math.min(1,cutscene.age*42/Math.max(1,entry.text.length));
 const shown=Math.floor(translatedText.length*revealProgress);
 const visible=translatedText.slice(0,shown),lines=wrapTextFixed(visible,675,"17px Georgia");
 lines.slice(0,3).forEach((line,i)=>ctx.fillText(line,58,516+i*22));
 ctx.fillStyle="#b8b2a5";ctx.font="11px monospace";ctx.textAlign="right";ctx.fillText((cutscene.index+1)+" / "+scene.beats.length,744,552);
 if(revealProgress>=1&&Math.floor(worldTime*2.5)%2===0){ctx.fillStyle="#f2d89b";ctx.fillText("▼",744,538);}
}

function fullTextForSound(activeDialog, characterIndex) {
  const pages=activeDialog.pagesByLine[activeDialog.index]||[[""]];
  return (pages[activeDialog.page]||[""]).join("\n").charAt(characterIndex);
}
function startDialog(lines, portrait = "elias", returnState = "world", onEnd = null) {
  const rawLines = Array.isArray(lines) ? lines : [lines];
  const parsed = rawLines.map(value => {
    const match = String(value).match(/^([A-Z][A-Z ']+):\s*(.*)$/);
    return match ? { speaker: match[1], text: match[2] } : { speaker: "NARRATOR", text: String(value) };
  });
  dialog = {
    lines: parsed.map(line => line.text),
    speakers: parsed.map(line => line.speaker),
    pagesByLine: parsed.map(line => paginateText(t(line.text))),
    index: 0, page: 0, reveal: 0, portrait, onEnd
  };
  dialogReturnState = returnState;
  dialogueSoundCursor = 0;
  soundEffect("advance");
  state = "dialog";
}
function finishDialog() {
  const callback = dialog && dialog.onEnd;
  dialog = null;
  state = dialogReturnState;
  if (state === "battle" && battle) battle.action = "menu";
  if (callback) callback();
}
function advanceDialog() {
  if (!dialog) return;
  if(dialog.choice) return;
  const pages = dialog.pagesByLine[dialog.index] || [[""]];
  const currentPage = pages[dialog.page] || [""];
  const pageLength = currentPage.join("\n").length;
  if (dialog.reveal < pageLength) { dialog.reveal = pageLength; soundEffect("advance"); return; }
  if (dialog.page < pages.length - 1) { dialog.page++; dialog.reveal = 0; soundEffect("page"); }
  else if (dialog.index < dialog.lines.length - 1) { dialog.index++; dialog.page = 0; dialog.reveal = 0; dialogueSoundCursor=0; soundEffect("advance"); }
  else { soundEffect("confirm"); finishDialog(); }
}
function drawPortrait(id, x, y, width, height) {
  // The hero and Elias use their actual pixel sprites, never the generic bald fallback.
  if (id === "whisper" || id === "murmur" || ((id === "hero" || id === "elias" || id === "shadow" || id === "mask") && !(sprites[id] && sprites[id].complete && sprites[id].naturalWidth))) {
    const sprite = makePixelCharacter(id, 0);
    const scale = Math.min(width / sprite.width, height / sprite.height);
    const drawWidth = sprite.width * scale;
    const drawHeight = sprite.height * scale;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
    ctx.restore();
    return;
  }
  const image = sprites[id];
  if (image && image.complete && image.naturalWidth) {
    ctx.drawImage(image, x, y, width, height);
    return;
  }
  const palettes = {
    hero: "#8797ad", elias: "#78869a", mira: "#4e9aab", archivist: "#8e6d9d",
    actor: "#b05a70", clockkeeper: "#9b8758", whisper: "#7086b2", murmur: "#9677a5",
    choir: "#4a465e", shadow: "#353143", mask: "#a48b70", echo: "#8ab6c7"
  };
  ctx.fillStyle = palettes[id] || "#4a5269";
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = "#e4d7b4";
  ctx.fillRect(x + width * 0.27, y + height * 0.18, width * 0.46, height * 0.48);
  ctx.fillStyle = "#171923";
  ctx.fillRect(x + width * 0.39, y + height * 0.35, 7, 7);
  ctx.fillRect(x + width * 0.59, y + height * 0.35, 7, 7);
}

/* -------------------- BACKGROUND ART HELPERS ---------------- */
function fillBackground(color) { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); }
function polygon(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}
function drawGear(cx, cy, radius, teeth, rotation, color, inner = 0.56) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const angle = (i / (teeth * 4)) * Math.PI * 2;
    const step = i % 4;
    const r = step === 1 || step === 2 ? radius : radius * 0.88;
    const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#211f25";
  ctx.beginPath();
  ctx.arc(0, 0, radius * inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(238,207,139,.45)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
function drawRoomHeader() {
  ctx.fillStyle = "rgba(4,6,12,.54)";
  ctx.fillRect(15, 15, 560, 57);
  ctx.textAlign = "left";
  ctx.fillStyle = "#e5d9b8";
  ctx.font = "18px Georgia";
  ctx.fillText(rooms[room].name, 27, 39);
  ctx.fillStyle = "#a9a8b8";
  ctx.font = "13px Georgia";
  ctx.fillText(rooms[room].subtitle, 27, 59);
}

/* Room 0: abandoned station, ghost train, rails and drifting fog. */
function drawQuietPlatform() {
  fillBackground("#192235");
  const sky = ctx.createLinearGradient(0, 70, 0, 400);
  sky.addColorStop(0, "#172236"); sky.addColorStop(1, "#354052");
  ctx.fillStyle = sky; ctx.fillRect(0, 70, W, 340);
  ctx.fillStyle = "#d8d1b3"; ctx.globalAlpha = 0.65;
  ctx.beginPath(); ctx.arc(650, 145, 34, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  for (let i = 0; i < 7; i++) {
    const x = 35 + i * 125;
    ctx.fillStyle = "#252b3b"; ctx.fillRect(x, 115, 18, 290);
    ctx.fillStyle = "#51566a"; ctx.fillRect(x + 5, 120, 5, 270);
    ctx.fillStyle = "rgba(231,207,143,.15)"; ctx.fillRect(x - 24, 110, 66, 8);
  }
  /* The ghost train crosses the far platform on a slow loop. */
  const trainX = ((worldTime * 34 + 240) % 1120) - 330;
  ctx.fillStyle = "rgba(8,12,22,.86)";
  ctx.fillRect(trainX, 250, 300, 88);
  ctx.fillRect(trainX + 28, 220, 225, 30);
  ctx.fillStyle = "rgba(183,218,226,.5)";
  for (let i = 0; i < 5; i++) ctx.fillRect(trainX + 22 + i * 53, 265, 33, 30);
  ctx.fillStyle = "#090d17";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(trainX + 60 + i * 90, 340, 13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#373b49"; ctx.fillRect(0, 390, W, 210);
  ctx.fillStyle = "#62606a"; ctx.fillRect(0, 414, W, 8);
  for (let x = 0; x < W; x += 38) { ctx.fillStyle = "#292d3b"; ctx.fillRect(x, 424, 20, 72); }
  ctx.fillStyle = "#171d2b"; ctx.fillRect(0, 489, W, 111);
  ctx.strokeStyle = "#a2a0a0"; ctx.lineWidth = 5;
  for (const y of [505, 552]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = "#686c7a"; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 496); ctx.lineTo(x + 15, 562); ctx.stroke(); }
  /* Lamp halos and horizontal fog bands. */
  for (let i = 0; i < 3; i++) {
    const x = 120 + i * 280;
    const pulse = 0.10 + 0.035 * Math.sin(worldTime * 2.3 + i);
    ctx.fillStyle = `rgba(246,211,137,${pulse})`;
    ctx.beginPath(); ctx.arc(x, 175, 72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e3c88e"; ctx.fillRect(x - 4, 176, 8, 24);
  }
  for (let i = 0; i < 4; i++) {
    const x = ((worldTime * (12 + i * 3) + i * 230) % 1050) - 160;
    ctx.fillStyle = `rgba(198,207,220,${0.045 + i * 0.008})`;
    ctx.fillRect(x, 360 + i * 19, 210, 16);
  }
}

/* Room 1: submerged gallery, moving water, ripples and luminous fish. */
function drawFloodedGallery() {
  fillBackground("#102d40");
  const glow = ctx.createLinearGradient(0, 70, 0, 440);
  glow.addColorStop(0, "#1c5368"); glow.addColorStop(1, "#102637");
  ctx.fillStyle = glow; ctx.fillRect(0, 70, W, 370);
  for (let i = 0; i < 5; i++) {
    const x = 70 + i * 165;
    ctx.fillStyle = "#18394a"; ctx.fillRect(x, 130, 35, 300);
    ctx.fillStyle = "#447080"; ctx.fillRect(x + 7, 140, 7, 260);
    ctx.strokeStyle = "rgba(133,205,216,.45)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + 52, 150, 69, Math.PI, 0); ctx.stroke();
  }
  /* Water depth and animated wave lines. */
  ctx.fillStyle = "#0b2637"; ctx.fillRect(0, 395, W, 205);
  for (let j = 0; j < 11; j++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const y = 418 + j * 17 + Math.sin(x * 0.023 + worldTime * (1.2 + j * 0.03) + j) * (4 + j * 0.25);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(95,190,204,${0.18 - j * 0.009})`; ctx.lineWidth = 2; ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = (worldTime * (35 + i * 5) + i * 157) % 900 - 50;
    const y = 425 + (i % 3) * 47 + Math.sin(worldTime * 1.8 + i) * 13;
    ctx.fillStyle = i % 2 ? "#9be5d8" : "#8bd7ef";
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(x, y, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    polygon([[x - 11, y], [x - 21, y - 7], [x - 21, y + 7]], i % 2 ? "#68b9b2" : "#5aa6c7");
    ctx.fillStyle = "#10212c"; ctx.fillRect(x + 4, y - 2, 2, 2);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 7; i++) {
    const x = (i * 113 + 40) % 800;
    const y = 100 + (i % 3) * 72 + Math.sin(worldTime + i) * 9;
    ctx.fillStyle = "rgba(166,238,235,.16)"; ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a9e8dc"; ctx.fillRect(x - 2, y - 2, 4, 4);
  }
  ctx.fillStyle = "#314957"; ctx.fillRect(0, 382, W, 18);
  ctx.fillStyle = "#91a7a5"; ctx.fillRect(0, 382, W, 4);
}

/* Room 2: a deeper archive floor with shelves kept clear of the doorway. */
function drawArchive() {
  fillBackground("#211c2c");
  // Back wall ends higher so the library has a broad, clearly walkable floor.
  ctx.fillStyle = "#49364b"; ctx.fillRect(0, 75, W, 330);
  for (let row = 0; row < 3; row++) {
    const y = 105 + row * 100;
    for (let shelf = 0; shelf < 6; shelf++) {
      // Keep the lower-right wall clear: the archive door must never sit on books.
      if (row === 2 && shelf === 5) continue;
      const x = shelf * 137 - 8;
      ctx.fillStyle = "#241b26"; ctx.fillRect(x, y, 105, 88);
      ctx.fillStyle = "#795c4c"; ctx.fillRect(x, y + 82, 112, 9);
      for (let book = 0; book < 6; book++) {
        const bw = 10 + ((book * 7 + shelf * 3 + row) % 7);
        const bx = x + 5 + book * 16;
        const bh = 38 + ((book * 13 + shelf * 5) % 34);
        const colors = ["#a35c69", "#527b79", "#c09a5d", "#6e668e", "#8d7655"];
        ctx.fillStyle = colors[(book + shelf + row) % colors.length];
        ctx.fillRect(bx, y + 80 - bh, bw, bh);
        ctx.fillStyle = "rgba(239,217,168,.45)"; ctx.fillRect(bx + 2, y + 80 - bh + 7, 2, bh - 13);
      }
    }
  }
  /* A ladder slowly travels between the tall shelves. */
  const ladderX = 120 + (Math.sin(worldTime * 0.25) + 1) * 210;
  ctx.strokeStyle = "#a58a69"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(ladderX, 132); ctx.lineTo(ladderX - 18, 398); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ladderX + 36, 132); ctx.lineTo(ladderX + 18, 398); ctx.stroke();
  ctx.lineWidth = 4;
  for (let y = 165; y < 390; y += 34) { ctx.beginPath(); ctx.moveTo(ladderX - 8, y); ctx.lineTo(ladderX + 27, y + 2); ctx.stroke(); }
  /* Books float above the walking area. */
  for (let i = 0; i < 4; i++) {
    const x = 145 + i * 175 + Math.sin(worldTime * 0.55 + i * 2) * 18;
    const y = 160 + i % 2 * 92 + Math.cos(worldTime * 0.8 + i) * 14;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(worldTime * 0.7 + i) * 0.12);
    ctx.fillStyle = "#b58e65"; ctx.fillRect(-18, -13, 36, 26);
    ctx.fillStyle = "#423048"; ctx.fillRect(-13, -9, 26, 18);
    ctx.strokeStyle = "#e0c58f"; ctx.lineWidth = 2; ctx.strokeRect(-18, -13, 36, 26);
    ctx.restore();
  }
  // Deep stone-and-wood floor: the player and archive inhabitants stand here.
  ctx.fillStyle = "#302936"; ctx.fillRect(0, 405, W, 195);
  ctx.fillStyle = "#49394a"; ctx.fillRect(0, 405, W, 8);
  for (let x = 0; x < W; x += 85) {
    ctx.fillStyle = "#6b4c42"; ctx.fillRect(x, 420, 78, 9);
    ctx.strokeStyle = "rgba(211,174,128,.25)"; ctx.beginPath(); ctx.moveTo(x + 15, 435); ctx.lineTo(x + 15, 600); ctx.stroke();
    ctx.strokeStyle = "rgba(211,174,128,.13)"; ctx.beginPath(); ctx.moveTo(x + 62, 435); ctx.lineTo(x + 62, 600); ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const x = 70 + i * 165;
    const flicker = 0.16 + 0.07 * Math.sin(worldTime * 11 + i * 4);
    ctx.fillStyle = `rgba(255,194,111,${flicker})`; ctx.beginPath(); ctx.arc(x, 414, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#efc477"; ctx.fillRect(x - 3, 402, 6, 13);
  }
}
/* Room 3: theatre stage, moving curtains, footlights and spotlights. */
function drawTheatre() {
  fillBackground("#281827");
  ctx.fillStyle = "#4a2538"; ctx.fillRect(0, 75, W, 365);
  /* Audience silhouettes. */
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 15; i++) {
      const x = 12 + i * 55 + (row % 2) * 22;
      const y = 360 + row * 34;
      ctx.fillStyle = row % 2 ? "#171622" : "#201a28";
      ctx.beginPath(); ctx.arc(x, y, 13, Math.PI, 0); ctx.fill();
      ctx.fillRect(x - 13, y, 26, 23);
    }
  }
  /* Moving cones of warm stage light. */
  for (let i = 0; i < 3; i++) {
    const x = 170 + i * 230 + Math.sin(worldTime * 0.45 + i) * 65;
    polygon([[x - 16, 95], [x + 16, 95], [x + 125, 430], [x - 125, 430]], "rgba(255,220,154,.075)");
  }
  /* Pleated curtains sway slightly. */
  ctx.fillStyle = "#681f3a"; ctx.fillRect(0, 75, 74, 390); ctx.fillRect(726, 75, 74, 390);
  for (let i = 0; i < 8; i++) {
    const x = i * 12;
    const wave = Math.sin(worldTime * 1.1 + i * 0.7) * 5;
    ctx.fillStyle = i % 2 ? "#8a3450" : "#5a1d36";
    ctx.beginPath(); ctx.moveTo(x, 75); ctx.quadraticCurveTo(x + 18 + wave, 260, x + 9, 465); ctx.lineTo(x + 21, 465); ctx.quadraticCurveTo(x + 31 + wave, 260, x + 12, 75); ctx.fill();
    const rx = 726 + x;
    ctx.beginPath(); ctx.moveTo(rx, 75); ctx.quadraticCurveTo(rx - 18 - wave, 260, rx - 9, 465); ctx.lineTo(rx - 21, 465); ctx.quadraticCurveTo(rx - 31 - wave, 260, rx - 12, 75); ctx.fill();
  }
  ctx.fillStyle = "#7d3448"; ctx.fillRect(80, 368, 640, 105);
  ctx.fillStyle = "#d4a36a"; ctx.fillRect(80, 368, 640, 7);
  ctx.fillStyle = "#301d2b"; ctx.fillRect(0, 470, W, 130);
  ctx.fillStyle = "#a04a54"; ctx.fillRect(80, 480, 640, 7);
  for (let i = 0; i < 18; i++) {
    const x = 100 + i * 35;
    const flicker = 0.55 + 0.35 * Math.sin(worldTime * 8 + i);
    ctx.fillStyle = `rgba(255,203,123,${flicker})`; ctx.fillRect(x, 468, 5, 13);
  }
  ctx.fillStyle = "#c69a69"; ctx.fillRect(0, 78, W, 7);
}

/* Room 4: giant turning gears, stained glass and a swinging pendulum. */
function drawChapel() {
  fillBackground("#292720");
  ctx.fillStyle = "#494234"; ctx.fillRect(0, 75, W, 400);
  for (let i = 0; i < 5; i++) {
    const x = 58 + i * 165;
    ctx.fillStyle = "#222633"; ctx.fillRect(x, 115, 72, 250);
    ctx.fillStyle = i % 2 ? "#5c6872" : "#78654c";
    ctx.beginPath(); ctx.moveTo(x + 36, 88); ctx.lineTo(x + 70, 135); ctx.lineTo(x + 2, 135); ctx.closePath(); ctx.fill();
    ctx.fillStyle = i % 2 ? "rgba(92,184,190,.34)" : "rgba(199,139,92,.3)";
    ctx.fillRect(x + 9, 145, 54, 185);
    ctx.strokeStyle = "rgba(228,208,157,.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 36, 145); ctx.lineTo(x + 36, 330); ctx.moveTo(x + 9, 235); ctx.lineTo(x + 63, 235); ctx.stroke();
  }
  drawGear(180, 300, 116, 14, worldTime * 0.22, "#8e7950", 0.54);
  drawGear(620, 280, 145, 18, -worldTime * 0.16, "#776949", 0.58);
  drawGear(395, 180, 68, 12, worldTime * 0.31, "#a18a5a", 0.52);
  /* Pendulum swings beneath the central gear. */
  const angle = Math.sin(worldTime * 1.35) * 0.48;
  ctx.save(); ctx.translate(400, 245); ctx.rotate(angle);
  ctx.strokeStyle = "#d2b87d"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 170); ctx.stroke();
  ctx.fillStyle = "#bda16a"; ctx.beginPath(); ctx.arc(0, 176, 23, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#332b22"; ctx.beginPath(); ctx.arc(0, 176, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#28251f"; ctx.fillRect(0, 475, W, 125);
  ctx.strokeStyle = "rgba(205,183,130,.36)"; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 476); ctx.lineTo(x, 600); ctx.stroke(); }
  for (let y = 510; y < 600; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}

/* Room 5: a vanishing corridor with breathing shadows and dim lamps. */
function drawLastCorridor() {
  fillBackground("#171522");
  const vx = 400, vy = 110;
  polygon([[0, 80], [vx, vy], [vx, 420], [0, 520]], "#302a3c");
  polygon([[800, 80], [vx, vy], [vx, 420], [800, 520]], "#262235");
  polygon([[0, 520], [vx, 420], [800, 520], [800, 600], [0, 600]], "#171722");
  ctx.strokeStyle = "rgba(176,164,196,.23)"; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const x = i * 100;
    ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(vx + (x - vx) * 0.2, vy); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const x = i * 135;
    ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(vx + (x - vx) * 0.08, 420); ctx.stroke();
  }
  /* Wall lamps pulse in sequence, like a slow heartbeat. */
  for (let i = 0; i < 5; i++) {
    const x = 85 + i * 155;
    const pulse = 0.07 + 0.09 * Math.max(0, Math.sin(worldTime * 1.7 - i * 0.72));
    ctx.fillStyle = `rgba(176,159,213,${pulse})`; ctx.beginPath(); ctx.arc(x, 250, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a99abd"; ctx.fillRect(x - 3, 244, 6, 15);
  }
  /* Shadows stretch and contract along the walls. */
  for (let i = 0; i < 4; i++) {
    const x = 90 + i * 205 + Math.sin(worldTime * 0.5 + i) * 18;
    const stretch = 32 + 22 * Math.sin(worldTime * 1.1 + i * 2);
    ctx.fillStyle = "rgba(5,5,12,.35)";
    ctx.beginPath(); ctx.ellipse(x, 392 + i * 10, 24 + stretch, 9, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 14, 354 + i * 8, 8, 25 + stretch * 0.24, 0.12, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(207,195,225,.2)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(400, 110); ctx.lineTo(400, 420); ctx.stroke();
  ctx.fillStyle = "rgba(5,5,10,.23)"; ctx.fillRect(0, 520, W, 80);
}

/* Room 6: impossible mirror room, drifting shards and a reflective floor. */
function drawFaceChamber() {
  fillBackground("#17111e");
  const glow = ctx.createRadialGradient(400, 280, 20, 400, 280, 390);
  glow.addColorStop(0, "rgba(151,91,117,.25)");
  glow.addColorStop(1, "rgba(12,9,18,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 70, W, 500);
  /* Tall, empty portrait frames make the room feel like a private gallery. */
  for (let i = 0; i < 5; i++) {
    const x = 95 + i * 150;
    const pulse = .12 + .07 * Math.sin(worldTime * 1.4 + i);
    ctx.fillStyle = "rgba(185,139,160," + pulse + ")";
    ctx.fillRect(x - 34, 145, 68, 210);
    ctx.strokeStyle = "rgba(208,177,190,.48)";
    ctx.lineWidth = 3; ctx.strokeRect(x - 34, 145, 68, 210);
    ctx.fillStyle = "rgba(8,7,14,.82)";
    ctx.fillRect(x - 25, 154, 50, 192);
    ctx.fillStyle = "rgba(194,157,174,.22)";
    ctx.fillRect(x - 2, 170 + Math.sin(worldTime + i) * 8, 4, 150);
  }
  ctx.strokeStyle = "rgba(186,151,177,.2)"; ctx.lineWidth = 2;
  for (let y = 480; y < 600; y += 28) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let i = 0; i < 18; i++) {
    const x = (i * 97 + worldTime * (8 + i % 4)) % W;
    const y = 100 + (i * 61) % 360;
    ctx.fillStyle = "rgba(231,190,202," + (.12 + .12 * Math.sin(worldTime + i) ** 2) + ")";
    ctx.fillRect(x, y, 2, 3);
  }
}

/* Room 6: impossible mirror room, drifting shards and a reflective floor. */
function drawMirrorRoom() {
  fillBackground("#0d1426");
  const halo = ctx.createRadialGradient(400, 280, 15, 400, 280, 380);
  halo.addColorStop(0, "rgba(85,139,183,.28)"); halo.addColorStop(1, "rgba(10,15,34,0)");
  ctx.fillStyle = halo; ctx.fillRect(0, 70, W, 500);
  for (let i = 0; i < 55; i++) {
    const x = (i * 137) % 800;
    const y = 85 + ((i * 83) % 360);
    const twinkle = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(worldTime * (1 + (i % 4)) + i));
    ctx.fillStyle = `rgba(207,229,255,${twinkle})`; ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  /* Rotating floating mirror fragments. */
  for (let i = 0; i < 11; i++) {
    const angle = worldTime * (0.16 + (i % 3) * 0.05) + i * 2.1;
    const radius = 115 + (i % 4) * 48;
    const x = 400 + Math.cos(angle) * radius;
    const y = 275 + Math.sin(angle * 1.15) * (radius * 0.48);
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle * 0.8);
    polygon([[0, -19], [11, -3], [4, 22], [-10, 7]], i % 2 ? "rgba(157,205,231,.7)" : "rgba(190,171,226,.62)");
    ctx.strokeStyle = "rgba(235,247,255,.7)"; ctx.lineWidth = 1; ctx.strokeRect(-7, -11, 14, 28);
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(164,210,231,.46)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(400, 285, 116 + Math.sin(worldTime) * 4, 162, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(215,230,245,.18)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(400, 285, 135, 178, 0, 0, Math.PI * 2); ctx.stroke();
  /* Reflective floor with moving horizontal glints. */
  polygon([[0, 465], [400, 410], [800, 465], [800, 600], [0, 600]], "#111b30");
  for (let i = 0; i < 8; i++) {
    const y = 480 + i * 15;
    const width = 90 + (i % 3) * 65;
    const x = (worldTime * (20 + i * 4) + i * 125) % (800 + width) - width;
    ctx.fillStyle = `rgba(143,194,226,${0.12 - i * 0.009})`;
    ctx.fillRect(x, y, width, 2);
  }
}

function drawBackground() {
  switch (room) {
    case 0: drawQuietPlatform(); break;
    case 1: drawFloodedGallery(); break;
    case 2: drawArchive(); break;
    case 3: drawTheatre(); break;
    case 4: drawChapel(); break;
    case 5: drawLastCorridor(); break;
    case 6: drawMirrorRoom(); break;
    case 7: drawFaceChamber(); break;
    case 8: drawExplorationCorridor(0); break;
    case 9: drawExplorationCorridor(1); break;
    case 10: drawExplorationCorridor(2); break;
    case 11: drawExplorationCorridor(3); break;
    case 12: drawExplorationCorridor(4); break;
  }
  drawRoomHeader();
}

/* Five freely explorable connecting corridors with distinct palettes,
   windows, shelves and interactive drawers. */
function drawExplorationCorridor(style) {
  const p=[["#202a3b","#3a4050","#927c61","#c0a879"],["#172b39","#294553","#567d83","#8bc2c6"],["#2b2235","#49354b","#987b67","#d4b68a"],["#30202d","#553044","#a04c61","#e0b078"],["#272638","#454056","#857253","#d5c28b"]][style];
  fillBackground(p[0]);
  const wall=ctx.createLinearGradient(0,75,0,410);wall.addColorStop(0,p[1]);wall.addColorStop(1,p[0]);ctx.fillStyle=wall;ctx.fillRect(0,75,W,335);
  for(let x=22;x<800;x+=96){ctx.fillStyle="rgba(8,9,17,.22)";ctx.fillRect(x,105,72,270);ctx.strokeStyle="rgba(220,205,170,.15)";ctx.lineWidth=2;ctx.strokeRect(x,105,72,270);}
  for(const x of [115]){ctx.fillStyle="#101725";ctx.fillRect(x-42,125,84,172);ctx.fillStyle=style===1?"#426b7b":style===3?"#47334a":"#34465b";ctx.fillRect(x-35,132,70,158);ctx.fillStyle="rgba(210,226,228,.22)";ctx.fillRect(x-31,139,62,145);ctx.strokeStyle=p[3];ctx.lineWidth=5;ctx.strokeRect(x-42,125,84,172);ctx.fillRect(x-3,128,6,166);ctx.fillRect(x-39,205,78,5);ctx.fillStyle="rgba(240,220,170,.5)";for(let i=0;i<5;i++)ctx.fillRect(x-25+(i*17)%48,145+i*25+Math.sin(worldTime*1.1+i+style)*3,12,2);}
  ctx.fillStyle="#171720";ctx.fillRect(0,405,800,195);ctx.fillStyle=p[2];ctx.fillRect(0,420,800,12);
  for(let y=445;y<600;y+=27){ctx.strokeStyle="rgba(220,205,170,.12)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(800,y);ctx.stroke();}
  ctx.fillStyle="rgba(8,8,15,.55)";ctx.fillRect(0,465,800,105);ctx.fillStyle=p[2];ctx.fillRect(0,470,800,5);ctx.fillRect(0,565,800,5);
  for(const x of [360,535]){ctx.fillStyle="#211b20";ctx.fillRect(x,300,88,108);ctx.strokeStyle=p[3];ctx.lineWidth=3;ctx.strokeRect(x,300,88,108);for(let r=0;r<3;r++){const y=330+r*32;ctx.fillStyle=p[2];ctx.fillRect(x+4,y+23,80,4);for(let i=0;i<6;i++){ctx.fillStyle=["#8a6a55","#9c8b70","#596d79","#b39a6a"][i%4];ctx.fillRect(x+8+i*12,y+(i%2)*3,7,21+(i%3)*3);}}}
  ctx.fillStyle="rgba(255,211,137,.12)";ctx.beginPath();ctx.arc(400,190,80,0,Math.PI*2);ctx.fill();ctx.fillStyle=p[3];ctx.fillRect(392,145,16,24);ctx.fillRect(388,141,24,5);
}

/* --------------------------- WORLD ------------------------- */
/*
 * World characters are drawn from tiny, hand-built pixel canvases.
 * High-resolution artwork is loaded into `sprites` and used only by drawPortrait().
 */
// Character pixel drawing is isolated from the game runtime.
import { makePixelCharacter, getDirectionalSprite } from "./characters/world-sprites.js";

function drawCharacterSignature(id,x,y,width,height,phase,moving,isPlayer){
  const headY=y-height*.78, chestY=y-height*.49;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  if(id==="elias"){
    const flicker=.45+.45*Math.abs(Math.sin(phase*8)+.35*Math.sin(phase*17));
    const glow=ctx.createRadialGradient(x,headY,1,x,headY,24+flicker*7);
    glow.addColorStop(0,"rgba(255,222,133,"+(.2+flicker*.18)+")");glow.addColorStop(1,"rgba(255,170,70,0)");
    ctx.fillStyle=glow;ctx.fillRect(x-34,headY-34,68,68);
    ctx.fillStyle="#fff0b0";ctx.fillRect(x-2,headY-17-Math.round(flicker*3),4,7+Math.round(flicker*4));
    ctx.fillStyle="#e9a94f";ctx.fillRect(x-4,headY-10,8,4);
  }else if(id==="mira"){
    const sway=Math.round(Math.sin(phase*2.7)*3);
    ctx.fillStyle="#704653";ctx.fillRect(x-width*.22+sway,headY-9,4,19);
    ctx.fillRect(x+width*.16-sway,headY-7,4,18);
    if(Math.sin(phase*1.35+1.1)>.985){ctx.fillStyle="#4a2d39";ctx.fillRect(x-7,headY-1,4,2);ctx.fillRect(x+3,headY-1,4,2);}
  }else if(id==="archivist"){
    for(let i=0;i<2;i++){const a=phase*.8+i*Math.PI,px=x+Math.cos(a)*31,py=headY+Math.sin(a)*16-10;
      ctx.save();ctx.translate(px,py);ctx.rotate(Math.sin(phase+i)*.22);
      ctx.fillStyle="#e5d7b6";ctx.fillRect(-5,-7,10,14);ctx.fillStyle="#9c7d9d";ctx.fillRect(-3,-4,6,1);ctx.fillRect(-3,0,6,1);ctx.restore();}
  }else if(id==="actor"){
    const flourish=Math.max(0,Math.sin(phase*1.15))*.9;
    ctx.fillStyle="rgba(210,119,164,"+(.13+flourish*.12)+")";
    ctx.beginPath();ctx.moveTo(x-width*.25,chestY);ctx.lineTo(x-width*.55-flourish*9,y-12);ctx.lineTo(x-width*.2,y-22);ctx.fill();
    ctx.beginPath();ctx.moveTo(x+width*.25,chestY);ctx.lineTo(x+width*.55+flourish*9,y-12);ctx.lineTo(x+width*.2,y-22);ctx.fill();
    if(Math.sin(phase*2.1)>.92){ctx.fillStyle="#f5d69a";ctx.fillRect(x+22,headY-18,3,3);ctx.fillRect(x-25,headY-25,2,2);}
  }else if(id==="clockkeeper"){
    ctx.strokeStyle="#e6c77e";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+14,chestY+5,9,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="#fff0b0";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+14,chestY+5);ctx.lineTo(x+14+Math.cos(phase*2)*6,chestY+5+Math.sin(phase*2)*6);ctx.moveTo(x+14,chestY+5);ctx.lineTo(x+14+Math.cos(phase*.35)*4,chestY+5+Math.sin(phase*.35)*4);ctx.stroke();
    if(Math.sin(phase*1.4)>.96){ctx.fillStyle="#f4d98e";ctx.fillRect(x-24,headY-12,3,3);}
  }else if(id==="whisper"||id==="murmur"){
    const flap=Math.sin(phase*(id==="whisper"?8:5.2));
    const tint=id==="whisper"?"rgba(174,224,237,.72)":"rgba(179,151,204,.68)";
    ctx.strokeStyle=tint;ctx.lineWidth=2;
    for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(x+side*10,headY+10);ctx.quadraticCurveTo(x+side*(28+flap*9),headY-20-flap*8,x+side*(35+flap*5),headY+8);ctx.quadraticCurveTo(x+side*25,headY+25,x+side*10,headY+10);ctx.stroke();}
  }else if(id==="choir"){
    const pulse=.5+.5*Math.sin(phase*3.4);
    ctx.strokeStyle="rgba(190,190,224,"+(.18+pulse*.28)+")";ctx.lineWidth=2;
    for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y-height*.58,22+i*7,35+i*5,0,0,Math.PI*2);ctx.stroke();}
  }else if(id==="shadow"){
    const drift=Math.sin(phase*1.7)*5;
    ctx.fillStyle="rgba(12,9,22,.34)";ctx.beginPath();ctx.ellipse(x+drift,y-14,width*.34,8+Math.abs(drift),0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="rgba(168,143,204,.55)";ctx.fillRect(x-9+drift,headY+8,3,2);ctx.fillRect(x+6+drift,headY+8,3,2);
  }else if(id==="echo"){
    const pulse=.5+.5*Math.sin(phase*2.4);
    ctx.strokeStyle="rgba(157,231,242,"+(.2+pulse*.45)+")";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y-height*.55,27+pulse*5,phase*.4,phase*.4+Math.PI*1.45);ctx.stroke();
    ctx.fillStyle="rgba(190,247,250,"+(.3+pulse*.5)+")";ctx.fillRect(x+22,y-height*.63,3,3);
  }else if(isPlayer&&moving){
    const step=Math.sin(phase*18);
    ctx.fillStyle="rgba(225,213,183,"+(.25*Math.abs(step)) +")";
    ctx.fillRect(Math.round(x-12-step*5),Math.round(y-2),3,2);
    ctx.fillRect(Math.round(x+10+step*5),Math.round(y-5),2,2);
  }
  ctx.restore();
}
function characterMotion(id, phase, moving, x = 0) {
  // Each character has a recognisable motion language rather than sharing one bob.
  const wave = Math.sin(phase), fast = Math.sin(phase * 2.1);
  if (id === "hero") return { x: moving ? wave * 1.2 : wave * .45, y: moving ? -Math.abs(fast) * 2.4 : wave * 1.1 };
  if (id === "mira") return { x: wave * 2.8, y: Math.sin(phase * 2.7 + .6) * 1.8 };
  if (id === "elias") return { x: Math.sin(phase * .8) * 1.1, y: Math.sin(phase * 1.6) * .7 };
  if (id === "archivist") return { x: Math.sin(phase * .55 + x * .01) * 1.7, y: Math.sin(phase * 1.1) * 3.1 };
  if (id === "actor") return { x: Math.sin(phase * 1.45) * 3.6, y: Math.sin(phase * 3.1) * 1.5 };
  if (id === "clockkeeper") return { x: Math.sin(phase * .7) * .45, y: Math.pow(Math.max(0, Math.sin(phase * 2.4)), 12) * 2.5 };
  if (id === "whisper") return { x: Math.sin(phase * 1.8) * 3.5, y: Math.sin(phase * 2.4) * 5.2 };
  if (id === "murmur") return { x: Math.sin(phase * .9 + 1) * 2.2, y: Math.sin(phase * 1.7) * 4.2 };
  if (id === "echo") return { x: Math.cos(phase * 1.2) * 2.8, y: Math.sin(phase * 1.5 + 1) * 4.5 };
  if (id === "choir") return { x: Math.sin(phase * .65) * 1.2, y: Math.sin(phase * 2.2) * 1.7 };
  if (id === "shadow") return { x: Math.sin(phase * .72) * 4.8, y: Math.sin(phase * 1.05) * 3.4 };
  if (id === "mask") return { x: Math.sin(phase * 1.35) * 2.4, y: Math.sin(phase * 1.9) * 3.2 };
  return { x: 0, y: 0 };
}
function drawCharacter(id, x, y, isPlayer = false, movingOverride = null) {
  const moving = movingOverride === null ? (isPlayer && held("arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s")) : movingOverride;
  const phase = worldTime + x * .003;
  const motion = characterMotion(id, phase, moving, x);
  const frame = moving ? (Math.floor(worldTime * 10) % 2) : (Math.floor(worldTime * 1.8 + x * 0.01) % 2);
  // NPCs turn toward the heroine when she approaches; the heroine follows her last direction.
  let facing = playerFacing;
  if (!isPlayer) {
    const towardPlayerX = player.x - x;
    const towardPlayerY = player.y - y;
    facing = Math.abs(towardPlayerX) > Math.abs(towardPlayerY)
      ? (towardPlayerX < 0 ? "left" : "right")
      : (towardPlayerY < 0 ? "up" : "down");
  }
  const baseSprite = makePixelCharacter(id, frame);
  const sprite = getDirectionalSprite(id, frame, baseSprite, facing);
  const height = (isPlayer || id === "mira") ? 116 : 136;
  const width = height * (sprite.width / sprite.height);
  const drawX = Math.round(x + motion.x - width / 2);
  const drawY = Math.round(y - height + motion.y);
  ctx.fillStyle = "rgba(0,0,0,.32)";
  ctx.fillRect(Math.round(x + motion.x - width * .23), Math.round(y - 3), Math.round(width * .46), 3);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, drawX, drawY, Math.round(width), Math.round(height));
  drawCharacterSignature(id,x + motion.x,y + motion.y,width,height,phase,moving,isPlayer);
  if (isPlayer && flags.lantern) {
    const glow = .12 + .07 * (.5 + .5 * Math.sin(worldTime * 5));
    // The hand-held lantern is mirrored with the heroine's side-facing sprite.
    const lanternSide = facing === "left" ? -1 : 1;
    const lanternX = Math.round(x + motion.x + width * .23 * lanternSide);
    const lanternY = Math.round(y - height * .39 + motion.y);
    ctx.fillStyle = `rgba(255,211,125,${glow})`;
    ctx.fillRect(lanternX - 2, lanternY, 14, 14);
    ctx.fillStyle="rgba(255,232,174,"+(.35+.35*Math.abs(Math.sin(worldTime*9)))+")";
    ctx.fillRect(lanternX + 3, lanternY - 5 - Math.abs(Math.sin(worldTime*9))*3, 3, 5);
  }
}
function drawObject(object) {
  const { id, x, y } = object;
  if (id === "drawer" || id === "shelf" || id === "window") {
    const opened = id === "drawer" && !!flags[object.key];
    const roomPalette = [["#684b3b","#b18b5f","#e7c98a"],["#31566a","#6595a0","#b4dce0"],["#55405a","#9b795f","#e0c49a"],["#6d3548","#b85f70","#f0c58a"],["#4a465d","#9b895f","#e5d39e"]][Math.max(0,Math.min(4,room-8))] || ["#684b3b","#b18b5f","#e7c98a"];
    if (id === "drawer") {
      const [wood, trim, glow] = roomPalette;
      ctx.fillStyle="#17141d"; ctx.fillRect(x-39,y-62,78,59);
      ctx.fillStyle=wood; ctx.fillRect(x-35,y-58,70,51);
      ctx.fillStyle=trim; ctx.fillRect(x-32,y-54,64,6);
      ctx.fillStyle="#3a2927"; ctx.fillRect(x-31,y-45,62,4);
      ctx.fillStyle=opened?"#17151d":"#8e6849";
      ctx.fillRect(x-27,y-35-(opened?9:0),54,opened?25:18);
      ctx.strokeStyle=trim; ctx.lineWidth=2; ctx.strokeRect(x-27,y-35-(opened?9:0),54,opened?25:18);
      if(opened){ctx.fillStyle="rgba(10,12,20,.8)";ctx.fillRect(x-23,y-31,46,12);}
      else {ctx.fillStyle=glow;ctx.fillRect(x-3,y-29,6,5);}
      ctx.fillStyle="#d4b98b";ctx.fillRect(x-32,y-3,8,8);ctx.fillRect(x+24,y-3,8,8);
      ctx.fillStyle="#211a20";ctx.fillRect(x-42,y-67,84,5);
    } else if (id === "shelf") {
      ctx.fillStyle="#17141d";ctx.fillRect(x-47,y-110,94,108);
      ctx.fillStyle=roomPalette[0];ctx.fillRect(x-42,y-105,84,100);
      ctx.strokeStyle=roomPalette[1];ctx.lineWidth=4;ctx.strokeRect(x-44,y-107,88,104);
      for(let r=0;r<3;r++){
        const yy=y-83+r*32;
        const shelfTop=yy+22;
        // A dark contact shadow makes every book visibly rest on the board.
        ctx.fillStyle="rgba(8,7,13,.48)";ctx.fillRect(x-37,shelfTop-1,74,3);
        for(let i=0;i<6;i++){
          const book=["#8a6a55","#9c8b70","#596d79","#b39a6a","#7b5267","#71836e"][(i+r+room)%6];
          const bookH=16+((i+r)%3)*2;
          const bookX=x-35+i*12+(i%2);
          const bookY=shelfTop-bookH;
          // Dark page edge, coloured spine, cap and small title bands.
          ctx.fillStyle="#17131d";ctx.fillRect(bookX-1,bookY,10,bookH+1);
          ctx.fillStyle=book;ctx.fillRect(bookX,bookY,7,bookH);
          ctx.fillStyle="rgba(255,235,190,.34)";ctx.fillRect(bookX+1,bookY+3,1,Math.max(4,bookH-7));
          ctx.fillStyle="rgba(20,14,20,.5)";ctx.fillRect(bookX+5,bookY+2,1,bookH-3);
          ctx.fillStyle="rgba(230,205,157,.55)";ctx.fillRect(bookX+1,shelfTop-3,5,1);
        }
        // Thick front lip and side brackets anchor the row to the bookcase.
        ctx.fillStyle=roomPalette[1];ctx.fillRect(x-40,shelfTop,80,5);
        ctx.fillStyle="rgba(18,13,20,.7)";ctx.fillRect(x-40,shelfTop+5,80,2);
        ctx.fillStyle=roomPalette[2];ctx.fillRect(x-39,shelfTop,2,5);ctx.fillRect(x+37,shelfTop,2,5);
      }
      if(room===12){ctx.save();ctx.translate(x+27,y-78);ctx.rotate(-0.2);ctx.fillStyle="#d9e8e4";ctx.fillRect(-5,-8,10,16);ctx.fillStyle="#8cc6d0";ctx.fillRect(-2,-5,4,10);ctx.restore();}
    } else {
      const sky=room===9?"#4c91a6":room===11?"#71384c":room===12?"#77708c":"#526c7c";
      ctx.fillStyle="#11131e";ctx.fillRect(x-43,y-160,86,155);
      ctx.fillStyle=sky;ctx.fillRect(x-36,y-153,72,141);
      ctx.fillStyle="rgba(213,231,236,.18)";ctx.fillRect(x-32,y-149,64,133);
      ctx.strokeStyle=roomPalette[1];ctx.lineWidth=6;ctx.strokeRect(x-43,y-160,86,155);
      ctx.fillStyle=roomPalette[2];ctx.fillRect(x-4,y-157,8,149);ctx.fillRect(x-40,y-84,80,6);
      for(let i=0;i<5;i++){ctx.fillStyle="rgba(220,235,240,.42)";ctx.fillRect(x-27+i*13,y-140+(i*19)%105,2,18);}
      ctx.fillStyle="rgba(255,229,169,.75)";ctx.fillRect(x+16,y-132+Math.sin(worldTime*1.4+room)*4,9,3);
      if(room===12){ctx.strokeStyle="rgba(225,235,245,.75)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-15,y-130);ctx.lineTo(x-3,y-98);ctx.lineTo(x-12,y-75);ctx.stroke();}
    }
    return;
  }
  if (id === "exit" || id === "secret_exit" || id === "annex_gate" || id === "return_corridor" || id === "corridor_back" || id === "corridor_forward" || id === "return_passage") {
    const isSecretReturn = id === "secret_exit" || id === "return_corridor" || id === "corridor_back" || id === "return_passage";
    const isCorridor = id === "corridor_back" || id === "corridor_forward";
    const frame = isSecretReturn ? "#9bc7d7" : "#c7b17e";
    const glow = isSecretReturn ? "rgba(142,207,225,.24)" : "rgba(222,190,127,.15)";
    // Deep stone arch makes passages read as walkable doorways, not flat panels.
    ctx.fillStyle="#11101a";ctx.fillRect(x-38,y-119,76,122);
    ctx.fillStyle=isSecretReturn?"#17243a":"#302638";
    ctx.fillRect(x-31,y-112,62,115);
    ctx.fillStyle=glow;ctx.fillRect(x-23,y-103,46,94);
    ctx.fillStyle="#171521";ctx.fillRect(x-18,y-97,36,89);
    ctx.fillStyle=glow;ctx.fillRect(x-14,y-91,28,82);
    ctx.strokeStyle=frame;ctx.lineWidth=5;ctx.strokeRect(x-34,y-115,68,116);
    ctx.fillStyle=frame;ctx.fillRect(x-40,y-119,80,7);ctx.fillRect(x-40,y-7,80,7);
    ctx.fillStyle="#dfc98e";ctx.fillRect(x+15,y-53,5,5);
    if(isCorridor || id==="return_passage"){
      ctx.fillStyle="rgba(225,210,174,.32)";ctx.fillRect(x-11,y-3,22,3);
      ctx.fillStyle="rgba(255,226,164,.55)";ctx.fillRect(x-2,y-87+Math.sin(worldTime*2)*3,4,10);
      ctx.fillStyle="rgba(0,0,0,.35)";ctx.fillRect(x-29,y-22,58,16);
      ctx.fillStyle="#e6d5aa";ctx.font="8px monospace";ctx.textAlign="center";
      ctx.fillText(id==="corridor_back" || id==="return_passage"?"BACK":"NEXT",x,y-11);
    }
    return;
  }
  if (id === "mirror") {
    // The mirror now rests on the floor and is tall enough to show a reflection.
    const shimmer = 0.5 + Math.sin(worldTime * 2) * 0.15;
    ctx.fillStyle = `rgba(143,195,225,${0.12 + shimmer * 0.12})`;
    ctx.beginPath(); ctx.ellipse(x, y - 69, 43, 76, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#17263c"; ctx.fillRect(x - 31, y - 151, 62, 151);
    ctx.fillStyle = "#9ec9da"; ctx.fillRect(x - 25, y - 145, 50, 139);
    ctx.fillStyle = "rgba(25,48,72,.72)"; ctx.fillRect(x - 19, y - 139, 38, 127);
    // A small, reversed image of the heroine follows her position and direction.
    const reflectionFrame = Math.floor(worldTime * 1.8) % 2;
    const reflectionBase = makePixelCharacter("hero", reflectionFrame);
    const reflectionSprite = getDirectionalSprite("hero", reflectionFrame, reflectionBase,
      player.x < x ? "left" : "right");
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.translate(x, 0);
    ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(reflectionSprite, -10, y - 116, 20, 42);
    ctx.restore();
    ctx.strokeStyle = "#d6edf0"; ctx.lineWidth = 4;
    ctx.strokeRect(x - 31, y - 151, 62, 151);
    ctx.strokeStyle = "rgba(235,250,255,.55)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 20, y - 139); ctx.lineTo(x - 20, y - 10); ctx.stroke();
    return;
  }
  /* Each puzzle object has its own silhouette. */
  const colors = { tide: "#5b9da7", archive: "#a47b58", stage: "#a24e66", clock: "#b49a5e" };
  ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(x - 28, y - 8, 56, 9);
  ctx.fillStyle = "#2b2834"; ctx.fillRect(x - 23, y - 52, 46, 48);
  ctx.fillStyle = colors[id] || "#c6ad70"; ctx.fillRect(x - 19, y - 48, 38, 40);
  ctx.strokeStyle = "#dfcf9e"; ctx.lineWidth = 2; ctx.strokeRect(x - 19, y - 48, 38, 40);
  if (id === "tide") {
    ctx.strokeStyle = "#c4f1e7"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 28, 13, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#d9f4e7"; ctx.fillRect(x - 2, y - 35, 4, 16);
  } else if (id === "archive") {
    ctx.fillStyle = "#f0d9a8"; ctx.fillRect(x - 11, y - 40, 22, 24);
    ctx.strokeStyle = "#76563f"; ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x, y - 16); ctx.stroke();
  } else if (id === "stage") {
    ctx.fillStyle = "#f0c77b"; ctx.beginPath(); ctx.arc(x, y - 28, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#593044"; ctx.fillRect(x - 3, y - 36, 6, 17);
  } else if (id === "clock") {
    ctx.strokeStyle = "#f2d89a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 28, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x + 8, y - 36); ctx.moveTo(x, y - 28); ctx.lineTo(x - 3, y - 18); ctx.stroke();
  }
}
function nearestObject() {
  let nearest = null, bestDistance = Infinity;
  for (const object of roomObjects[room] || []) {
    const objectX = object.id === "elias" && flags.lantern ? eliasFollower.x : object.x;
    const objectY = object.id === "elias" && flags.lantern ? eliasFollower.y : object.y;
    const distance = Math.hypot(player.x - objectX, player.y - objectY);
    if (distance < 98 && distance < bestDistance) {
      nearest = object.id === "elias" && flags.lantern ? { ...object, x: objectX, y: objectY } : object;
      bestDistance = distance;
    }
  }
  return nearest;
}
/* LANTERN ATMOSPHERE: the light breathes with every room. */
function drawLanternAtmosphere() {
  const colours = [
    "255,204,128", "119,222,230", "218,183,255", "255,153,174",
    "255,218,139", "205,190,224", "139,231,239", "220,91,117",
    "255,207,139", "132,220,229", "211,174,237", "255,153,174", "255,220,157"
  ];
  const colour = colours[room] || colours[0];
  const pulse = 0.5 + 0.5 * Math.sin(worldTime * 2.15);
  const radius = (room === 6 || room === 7 ? 112 : 138) * (1 + Math.sin(worldTime * 1.35) * 0.055);
  // Keep the large pool of light centred on the hand holding the lantern.
  const lanternLightX = player.x + (playerFacing === "left" ? -18 : 18);
  const lanternLightY = player.y - 25;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const glow = ctx.createRadialGradient(lanternLightX, lanternLightY, 5, lanternLightX, lanternLightY, radius);
  glow.addColorStop(0, "rgba(" + colour + "," + (0.13 + pulse * 0.045) + ")");
  glow.addColorStop(0.42, "rgba(" + colour + ",0.055)");
  glow.addColorStop(1, "rgba(" + colour + ",0)");
  ctx.fillStyle = glow;
  ctx.fillRect(lanternLightX - radius, lanternLightY - radius, radius * 2, radius * 2);
  ctx.restore();
  // Slow motes drift through the pool of light, with a different tint in every room.
  for (let i = 0; i < 30; i++) {
    const x = (i * 137 + Math.sin(worldTime * 0.22 + i) * 24 + worldTime * (5 + (i % 5) * 2.4)) % 850 - 25;
    const y = 105 + ((i * 71 + Math.sin(worldTime * 0.48 + i * 1.7) * 22) % 390);
    ctx.globalAlpha = 0.18 + 0.42 * (0.5 + 0.5 * Math.sin(worldTime * (1.1 + (i % 4) * 0.25) + i));
    ctx.fillStyle = i % 3 === 0 ? "rgba(" + colour + ",1)" : "rgba(210,220,230,1)";
    ctx.fillRect(x, y, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
    if (i % 9 === 0) { ctx.fillRect(x - 2, y + 1, 7, 1); ctx.fillRect(x + 1, y - 2, 1, 7); }
  }
  ctx.globalAlpha = 1;
  // Underwater bubbles rise only in the flooded gallery.
  if (room === 1) {
    for (let i = 0; i < 12; i++) {
      const x = (i * 83 + Math.sin(worldTime * 0.7 + i) * 18) % W;
      const y = 410 - ((worldTime * (12 + (i % 4) * 3) + i * 47) % 330);
      ctx.strokeStyle = "rgba(165,238,238,.28)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, 2 + i % 3, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // A low veil of drifting mist gives the station and connecting halls depth.
  if ([0,5,8,9,10,11,12].includes(room)) {
    for (let i = 0; i < 3; i++) {
      const x = ((worldTime * (7 + i * 3) + i * 310) % 1120) - 160;
      const y = 365 + i * 39 + Math.sin(worldTime * 0.3 + i) * 7;
      const mist = ctx.createLinearGradient(x, y, x + 250, y);
      mist.addColorStop(0, "rgba(190,205,224,0)");
      mist.addColorStop(0.5, "rgba(190,205,224,0.035)");
      mist.addColorStop(1, "rgba(190,205,224,0)");
      ctx.fillStyle = mist; ctx.fillRect(x, y, 250, 22);
    }
  }
}

function drawAtmosphereVignette() {
  const flicker = 0.018 * (0.5 + 0.5 * Math.sin(worldTime * 7.1));
  const vignette = ctx.createRadialGradient(400, 310, 170, 400, 310, 570);
  vignette.addColorStop(0, "rgba(4,5,13,0)");
  vignette.addColorStop(0.72, "rgba(4,5,13,0.07)");
  vignette.addColorStop(1, "rgba(4,5,13," + (0.32 + flicker) + ")");
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
}

function drawWorld() {
  drawBackground();
  drawLanternAtmosphere();
  for (const object of roomObjects[room] || []) {
    if (object.id === "elias" && flags.lantern) continue;
    if (["exit", "secret_exit", "annex_gate", "return_corridor", "corridor_back", "corridor_forward", "return_passage", "drawer", "shelf", "window", "mirror", "tide", "archive", "stage", "clock"].includes(object.id)) drawObject(object);
    else drawCharacter(object.id, object.x, object.y);
  }
  if (flags.lantern && eliasFollower.y <= player.y) {
    drawCharacter("elias", eliasFollower.x, eliasFollower.y, false, eliasFollower.moving);
    drawCharacter("hero", player.x, player.y, true);
  } else {
    drawCharacter("hero", player.x, player.y, true);
    if (flags.lantern) drawCharacter("elias", eliasFollower.x, eliasFollower.y, false, eliasFollower.moving);
  }
  drawAtmosphereVignette();

  ctx.fillStyle = "rgba(0,0,0,.48)"; ctx.fillRect(17, 82, 190, 65);
  ctx.textAlign = "left"; ctx.font = "14px Arial"; ctx.fillStyle = "#fff";
  ctx.fillText("HP " + player.hp + "/" + player.maxHp, 28, 102);
  ctx.fillText("LV " + player.level + "   XP " + player.xp + "/" + (player.level * 30), 28, 123);
  ctx.fillText("MEMORIES " + memories.length + "/7", 28, 143);

  if (toastTimer > 0) {
    ctx.fillStyle = "rgba(0,0,0,.76)"; ctx.fillRect(210, 82, 380, 36);
    ctx.fillStyle = "#f1e4b7"; ctx.textAlign = "center"; ctx.font = "14px Arial";
    ctx.fillText(toast, 400, 105);
  }
  const nearby = nearestObject();
  if (nearby) {
    const action = nearby.id === "drawer" ? "OPEN DRAWER" : nearby.id === "shelf" ? "SEARCH SHELVES" : nearby.id === "window" ? "LOOK OUT" : nearby.id === "corridor_back" || nearby.id === "corridor_forward" || nearby.id === "return_passage" ? "ENTER DOOR" : "INTERACT";
    const prompt = t("Z / ENTER  —  ") + t(action) + " · " + t(nearby.name);
    ctx.font = "bold 12px Arial";
    const promptWidth = Math.min(510, Math.max(290, ctx.measureText(prompt).width + 34));
    ctx.fillStyle = "rgba(0,0,0,.82)"; ctx.fillRect(400-promptWidth/2, 539, promptWidth, 39);
    ctx.strokeStyle = "rgba(220,199,151,.65)";ctx.lineWidth=1;ctx.strokeRect(400-promptWidth/2,539,promptWidth,39);
    ctx.fillStyle = "#f4e3b8"; ctx.textAlign = "center";
    ctx.fillText(prompt, 400, 563);
  }
}

/* ---------------------- ROOM PROGRESSION ------------------- */
function roomRequirement(nextRoom) {
  if (nextRoom === 1 && !flags.lantern) return "Elias must give you the lantern first.";
  if (nextRoom === 2 && (!flags.met_mira || !flags.done_tide)) return "Mira and the Tide Dial are still waiting.";
  if (nextRoom === 3 && !flags.done_archive) return "The Archive has not released its passage.";
  if (nextRoom === 4 && !flags.done_stage) return "The theatre is still holding its curtain.";
  if (nextRoom === 5 && !flags.done_clock) return "The chapel clock has not been restored.";
  return null;
}
function moveRoom(nextRoom) {
  const requirement = roomRequirement(nextRoom);
  if (requirement) { notify(requirement); tone(110, 0.2, "square"); return; }
  room = nextRoom;
  player.x = 70;
  player.y = 455;
  state = "world";
  tone(330, 0.15);
  beginRoomCutscene(room);
}
function attemptExit() {
  if (room >= 0 && room <= 4) {
    const requirement = roomRequirement(room + 1);
    if (requirement) { notify(requirement); tone(110, 0.2, "square"); return; }
    moveRoom(8 + room);
  } else if (room === 5) {
    if (!flags.done_mask) {
      notify("The final door will open only after the Mask has been resolved.");
      return;
    }
    beginEnding();
  } else if (room === 6 || room === 7) returnToCorridor();
}
function returnToCorridor() {
  room = 5; player.x = 720; player.y = 455; state = "world";
  notify("You return to the Last Corridor.");
}

const CHOICE_IT = {"ELIAS: Before you go, tell me what you believe a person owes to someone who is afraid.":"ELIAS: Prima che tu vada, dimmi cosa deve una persona a qualcuno che ha paura.","MIRA: If you found your brother changed by the water, would you still reach for his hand?":"MIRA: Se trovassi tuo fratello cambiato dall'acqua, tenderesti comunque la mano?","THE ARCHIVIST: When a painful memory belongs to someone else, should it be preserved or allowed to rest?":"L'ARCHIVISTA: Quando un ricordo doloroso appartiene a qualcun altro, va conservato o lasciato riposare?","THE ACTOR: What makes a performance real: the applause, the audience, or the feeling behind it?":"L'ATTORE: Cosa rende reale uno spettacolo: gli applausi, il pubblico o il sentimento che lo anima?","THE CLOCKKEEPER: If you could repair one moment in your past, would you change it?":"IL CUSTODE DEGLI OROLOGI: Se potessi riparare un momento del tuo passato, lo cambieresti?","That is a kinder answer than most people manage. Patience is a lantern that does not burn out quickly.":"È una risposta più gentile di quanto riescano a fare in molti. La pazienza è una lanterna che non si spegne facilmente.","Yes. Though I have learned that truth needs a gentle hand, or it becomes another weapon.":"Sì. Ma la verità ha bisogno di una mano gentile, altrimenti diventa un'altra arma.","A hard answer. I hope the world gives you more mercy than you are prepared to give it.":"Una risposta dura. Spero che il mondo ti conceda più misericordia di quanta tu sia pronta a offrirne.","Thank you. I needed to hear someone say that. Maybe love can recognise us when memory cannot.":"Grazie. Avevo bisogno di sentirmelo dire. Forse l'amore ci riconosce quando la memoria non può.","That's fair. I keep deciding what he needs without asking. Maybe I should stop doing that.":"È giusto. Continuo a decidere di cosa abbia bisogno senza chiederglielo. Forse dovrei smettere.","Neither do I. At least you didn't pretend to be certain.":"Nemmeno io. Almeno tu non hai finto di esserne certa.","A principled choice. I shall make room for it, though I will not pretend that remembering is painless.":"Una scelta di principio. Gli farò spazio, anche se ricordare non è indolore.","An unexpectedly compassionate answer. Perhaps an archive should know when to close a drawer.":"Una risposta inaspettatamente compassionevole. Forse anche un archivio dovrebbe sapere quando chiudere un cassetto.","Consent. How unfashionably wise. I shall add that to the catalogue.":"Il consenso. Che saggezza fuori moda. Lo aggiungerò al catalogo.","Bravo! At last, someone who understands the stage is built inside the heart. No ticket required.":"Bravo! Finalmente qualcuno che capisce che il palcoscenico nasce nel cuore. Non serve alcun biglietto.","Ah, an audience-minded soul! Then perhaps I have not been performing to empty seats after all.":"Ah, un'anima che pensa al pubblico! Forse non mi sono esibito davanti a sedili vuoti.","A devastating review. And yet... even an illusion can leave a real ache.":"Una recensione spietata. Eppure anche un'illusione può lasciare un dolore reale.","I understand. But beware: remove one gear and the whole clock may tell a different story.":"Capisco. Ma attenzione: basta togliere un ingranaggio e l'intero orologio potrebbe raccontare una storia diversa.","A difficult wisdom. The past remains heavy, but it need not hold the pendulum.":"Una saggezza difficile. Il passato resta pesante, ma non deve trattenere il pendolo.","You think beyond your own clock. That is rarer than you imagine.":"Pensi oltre il tuo orologio. È più raro di quanto immagini."
};
Object.assign(CHOICE_IT, {
  "ELIAS: Before you go, tell me what you believe a person owes to someone who is afraid.":"Prima di andare, dimmi: cosa deve una persona a chi ha paura?",
  "MIRA: If you found your brother changed by the water, would you still reach for his hand?":"Se tuo fratello fosse cambiato a causa dell'acqua, gli tenderesti comunque la mano?",
  "THE ARCHIVIST: When a painful memory belongs to someone else, should it be preserved or allowed to rest?":"Se un ricordo doloroso appartiene a un'altra persona, è giusto conservarlo o sarebbe meglio lasciarlo riposare?",
  "THE ACTOR: What makes a performance real: the applause, the audience, or the feeling behind it?":"Che cosa rende autentico uno spettacolo: gli applausi, il pubblico o ciò che prova chi si esibisce?",
  "THE CLOCKKEEPER: If you could repair one moment in your past, would you change it?":"Se potessi cambiare un solo momento del tuo passato, lo faresti?",
  "That is a kinder answer than most people manage. Patience is a lantern that does not burn out quickly.":"Non capita spesso di ricevere una risposta così gentile. La pazienza è una lanterna che non si consuma in fretta.",
  "Yes. Though I have learned that truth needs a gentle hand, or it becomes another weapon.":"Già. Ma ho imparato che la verità va maneggiata con delicatezza, altrimenti diventa un'altra arma.",
  "A hard answer. I hope the world gives you more mercy than you are prepared to give it.":"È una risposta dura. Spero che il mondo sia più indulgente con te di quanto tu lo sia con gli altri.",
  "Thank you. I needed to hear someone say that. Maybe love can recognise us when memory cannot.":"Grazie. Avevo bisogno che qualcuno me lo dicesse. Forse l'amore sa riconoscerci anche quando la memoria fallisce.",
  "That's fair. I keep deciding what he needs without asking. Maybe I should stop doing that.":"Hai ragione. Continuo a decidere di cosa abbia bisogno senza nemmeno chiederglielo. Forse dovrei smetterla.",
  "Neither do I. At least you didn't pretend to be certain.":"Nemmeno io. Ma almeno tu non hai finto di avere una certezza.",
  "A principled choice. I shall make room for it, though I will not pretend that remembering is painless.":"Una scelta di principio. Le farò posto, anche se non fingerò che ricordare sia indolore.",
  "An unexpectedly compassionate answer. Perhaps an archive should know when to close a drawer.":"Non mi aspettavo una risposta così compassionevole. Forse anche un archivio dovrebbe sapere quando chiudere un cassetto.",
  "Consent. How unfashionably wise. I shall add that to the catalogue.":"Il consenso. Che idea saggia e fuori moda! Lo aggiungerò al catalogo.",
  "Bravo! At last, someone who understands the stage is built inside the heart. No ticket required.":"Bravo! Finalmente qualcuno che capisce che il palcoscenico prende vita nel cuore. E non serve nemmeno un biglietto.",
  "Ah, an audience-minded soul! Then perhaps I have not been performing to empty seats after all.":"Ah, qualcuno che pensa anche al pubblico! Allora forse non mi sono esibito davanti a una platea vuota, dopotutto.",
  "A devastating review. And yet... even an illusion can leave a real ache.":"Una recensione spietata. Eppure anche un'illusione può lasciare una ferita vera.",
  "I understand. But beware: remove one gear and the whole clock may tell a different story.":"Capisco. Ma bada bene: basta togliere un ingranaggio perché l'intero orologio racconti una storia diversa.",
  "A difficult wisdom. The past remains heavy, but it need not hold the pendulum.":"Una lezione difficile. Il passato continua a pesare, ma non deve per forza tenere fermo il pendolo.",
  "You think beyond your own clock. That is rarer than you imagine.":"Sai guardare oltre i tuoi interessi. È più raro di quanto immagini."
});
const CHOICE_LABEL_IT = {
  "A little patience.":"Un po' di pazienza.",
  "The truth, even when it hurts.":"La verità, anche quando fa male.",
  "Nothing. Fear is theirs to face.":"Niente. Ognuno deve affrontare le proprie paure.",
  "Yes. He is still my brother.":"Sì. È pur sempre mio fratello.",
  "I would ask him what he wants.":"Gli chiederei cosa vuole lui.",
  "I don't know if I could.":"Non so se ne sarei capace.",
  "Preserve it. It deserves to be remembered.":"Conservalo. Merita di essere ricordato.",
  "Let it rest. Not every wound needs a record.":"Lascia che riposi. Non tutte le ferite vanno registrate.",
  "Ask the person it belongs to.":"Chiedilo alla persona a cui appartiene.",
  "The feeling behind it.":"Il sentimento che ci sta dietro.",
  "The people who witness it.":"Le persone che assistono allo spettacolo.",
  "Nothing. It is all an illusion.":"Niente. È tutta un'illusione.",
  "Yes. Some things should never have happened.":"Sì. Alcune cose non sarebbero mai dovute accadere.",
  "No. I would rather learn from it.":"No. Preferisco imparare dal passato.",
  "I would ask who else was affected.":"Chiederei chi altro ne ha subito le conseguenze."
};
function startChoiceDialog(id, speaker, portrait, question, options) {
  dialog = { lines:[question], speakers:[speaker], pagesByLine:[paginateText(t(question))],
    index:0,page:0,reveal:9999,portrait,onEnd:null,
    choice:{id,options,selected:0} };
  dialogReturnState="world"; dialogueSoundCursor=0; soundEffect("advance"); state="dialog";
}
function chooseDialogOption(index) {
  if(!dialog?.choice) return;
  const choice=dialog.choice, option=choice.options[index];
  if(!option) return;
  dialog=null; state="world";
  const key="choice_"+choice.id;
  flags[key]=true;
  if(option.kind==="mercy") flags.choice_mercy=(Number(flags.choice_mercy)||0)+1;
  if(option.kind==="truth") flags.choice_truth=(Number(flags.choice_truth)||0)+1;
  if(option.kind==="trust") flags.choice_trust=(Number(flags.choice_trust)||0)+1;
  startDialog([choice.speaker+": "+option.response],choice.portrait,"world",()=>{
    if(option.kind==="mercy") spared++;
    if(option.kind==="cruel") defeated++;
  });
}

/* ---------------------- NPC INTERACTIONS ------------------- */
function interact(object) {
  if (!object) return;
  tone(520, 0.07);
  const choiceSets = {
    elias:{done:flags.lantern,speaker:"ELIAS",portrait:"elias",question:"ELIAS: Before you go, tell me what you believe a person owes to someone who is afraid.",options:[
      {label:"A little patience.",it:"Un po' di pazienza.",response:"That is a kinder answer than most people manage. Patience is a lantern that does not burn out quickly.",kind:"mercy"},
      {label:"The truth, even when it hurts.",it:"La verità, anche quando fa male.",response:"Yes. Though I have learned that truth needs a gentle hand, or it becomes another weapon.",kind:"truth"},
      {label:"Nothing. Fear is theirs to face.",it:"Niente. La paura spetta a loro affrontarla.",response:"A hard answer. I hope the world gives you more mercy than you are prepared to give it.",kind:"cruel"}
    ]},
    mira:{done:flags.met_mira,speaker:"MIRA",portrait:"mira",question:"MIRA: If you found your brother changed by the water, would you still reach for his hand?",options:[
      {label:"Yes. He is still my brother.",it:"Sì. È sempre mio fratello.",response:"Thank you. I needed to hear someone say that. Maybe love can recognise us when memory cannot.",kind:"mercy"},
      {label:"I would ask him what he wants.",it:"Gli chiederei cosa vuole lui.",response:"That's fair. I keep deciding what he needs without asking. Maybe I should stop doing that.",kind:"trust"},
      {label:"I don't know if I could.",it:"Non so se ne sarei capace.",response:"Neither do I. At least you didn't pretend to be certain.",kind:"truth"}
    ]},
    archivist:{done:flags.met_archivist,speaker:"THE ARCHIVIST",portrait:"archivist",question:"THE ARCHIVIST: When a painful memory belongs to someone else, should it be preserved or allowed to rest?",options:[
      {label:"Preserve it. It deserves to be remembered.",it:"Conservarlo. Merita di essere ricordato.",response:"A principled choice. I shall make room for it, though I will not pretend that remembering is painless.",kind:"truth"},
      {label:"Let it rest. Not every wound needs a record.",it:"Lasciarlo riposare. Non ogni ferita va registrata.",response:"An unexpectedly compassionate answer. Perhaps an archive should know when to close a drawer.",kind:"mercy"},
      {label:"Ask the person it belongs to.",it:"Chiederlo alla persona a cui appartiene.",response:"Consent. How unfashionably wise. I shall add that to the catalogue.",kind:"trust"}
    ]},
    actor:{done:flags.met_actor,speaker:"THE ACTOR",portrait:"actor",question:"THE ACTOR: What makes a performance real: the applause, the audience, or the feeling behind it?",options:[
      {label:"The feeling behind it.",it:"Il sentimento che c'è dietro.",response:"Bravo! At last, someone who understands the stage is built inside the heart. No ticket required.",kind:"mercy"},
      {label:"The people who witness it.",it:"Le persone che lo guardano.",response:"Ah, an audience-minded soul! Then perhaps I have not been performing to empty seats after all.",kind:"trust"},
      {label:"Nothing. It is all an illusion.",it:"Niente. È tutta un'illusione.",response:"A devastating review. And yet... even an illusion can leave a real ache.",kind:"truth"}
    ]},
    clockkeeper:{done:flags.met_clockkeeper,speaker:"THE CLOCKKEEPER",portrait:"clockkeeper",question:"THE CLOCKKEEPER: If you could repair one moment in your past, would you change it?",options:[
      {label:"Yes. Some things should never have happened.",it:"Sì. Certe cose non sarebbero mai dovute accadere.",response:"I understand. But beware: remove one gear and the whole clock may tell a different story.",kind:"truth"},
      {label:"No. I would rather learn from it.",it:"No. Preferisco imparare da ciò che è successo.",response:"A difficult wisdom. The past remains heavy, but it need not hold the pendulum.",kind:"mercy"},
      {label:"I would ask who else was affected.",it:"Chiederei chi altro ne ha subito le conseguenze.",response:"You think beyond your own clock. That is rarer than you imagine.",kind:"trust"}
    ]}
  };
  const set=choiceSets[object.id];
  if(set?.done&&!flags["choice_"+object.id]){
    const questionText=(getLanguage()==="it"?(CHOICE_IT[set.question]||set.question):set.question).replace(/^[A-Z ']+: */,"");
    startChoiceDialog(object.id,set.speaker,set.portrait,questionText,set.options.map(o=>({label:getLanguage()==="it"?(CHOICE_LABEL_IT[o.label]||o.it||o.label):o.label,response:getLanguage()==="it"?(CHOICE_IT[o.response]||o.response):o.response,kind:o.kind})));
    dialog.choice.speaker=set.speaker;dialog.choice.portrait=set.portrait;
    return;
  }
  switch (object.id) {
    case "elias":
      if (!flags.lantern) {
        startDialog([
          "ELIAS: Ah. There you are. I was beginning to suspect the station had invented you to keep me company.",
          "ELIAS: You're a child. You really shouldn't have to wander through a place like this alone.",
          "HERO: I'm not helpless. I can look after myself.",
          "ELIAS: I don't doubt that. Being brave and being safe are, unfortunately, two very different things.",
          "ELIAS: Don't look so alarmed. If I were a ghost, I would be considerably better dressed.",
          "ELIAS: Elias. Once the keeper of this platform, its clocks, its lost property, and—on particularly miserable evenings—its stray cats.",
          "ELIAS: You have no light. That is a problem. In Vespera, darkness is not an absence. It is a rather ambitious tenant. It moves in, rearranges the furniture, and starts answering questions nobody asked.",
          "ELIAS: Here. Take my lantern. Its flame is small, but it remembers every person who has trusted it.",
          "ELIAS: No, I am not giving it away because I have another one. I am giving it away because it has been waiting for you longer than I have.",
          "HERO: You say that as if you were expecting me.",
          "ELIAS: I was expecting someone. The station is not particular about the details. That is what worries me.",
          "ELIAS: The doors ahead will open when their rooms are ready to let you go. Solve what they ask. Listen to the people you meet. And please—do not mistake silence for safety.",
          "ELIAS: One final rule. If you hear your own voice calling from somewhere you cannot see... let it finish talking to itself.",
          "ELIAS: I'll accompany you for the first part of your journey. You shouldn't have to face the road ahead alone. Besides, someone ought to make sure you don't blame every wall you bump into on the architecture."
        ], "elias", "world", () => {
          flags.lantern = true; inventory.push("Elias's Lantern");
          eliasFollower.x = Math.min(780, player.x + 54); eliasFollower.y = player.y; eliasFollower.room = room; eliasFollower.moving = false;
          addMemory(0); notify("You received Elias's Lantern.");
        });
      } else if (flags.done_mask && !flags.elias_asked_melancholy) {
        flags.elias_asked_melancholy = true;
        startDialog([
          "ELIAS: May I ask you something? If you could hear one familiar voice again, just for a minute... whose would it be?",
          "ELIAS: You needn't tell me. Some answers are easier to carry when they remain your own.",
          "ELIAS: I used to think remembering was the same as keeping someone. I am no longer certain."
        ], "elias");
      } else if (flags.done_mask) startDialog([
        "ELIAS: You faced the Mask. I wondered whether you would recognise what it was hiding.",
        "ELIAS: Don't ask me what was beneath it. I have spent a very long time refusing to look.",
        "ELIAS: There are things I should have told you at the beginning. I keep arranging the words. They never seem to fit."
      ], "elias");
      else if (memories.length >= 4 && !flags.elias_asked_personal) {
        flags.elias_asked_personal = true;
        startDialog([
          "ELIAS: A small question, if you don't mind. When a difficult day is over, what helps you feel like yourself again?",
          "ELIAS: A familiar song? Something warm to drink? An extremely unreasonable amount of cake?",
          "ELIAS: I ask because everyone deserves at least one small light that belongs only to them."
        ], "elias");
      } else if (memories.length >= 4) startDialog([
        "ELIAS: Four memories already. The lantern is growing warmer.",
        "ELIAS: It used to do that when the station was full. People arguing over seats, children losing mittens, someone always arriving at the last possible second.",
        "ELIAS: I used to complain about the noise. Funny, isn't it? You spend years wishing for quiet, and then the quiet arrives."
      ], "elias");
      else if (!flags.elias_asked_joke) {
        flags.elias_asked_joke = true;
        startDialog([
          "ELIAS: One question before you go. Are you the sort of person who reads every sign, or the sort who walks into a wall and blames the architecture?",
          "ELIAS: No judgement. I have personally blamed several walls. Most of them deserved it."
        ], "elias");
      } else startDialog([
        "ELIAS: Still burning. Good. I was afraid it might have developed my talent for giving up.",
        "ELIAS: If you meet someone who remembers a detail that seems unimportant, listen anyway. Vespera has lost whole lives because somebody decided a little thing did not matter.",
        "ELIAS: And if you find a memory that feels familiar... don't force it. Some doors open more easily when you stop pushing."
      ], "elias");
      break;

    case "mira":
      if (!flags.met_mira) startDialog([
        "MIRA: Stop! Unless you have learned to walk on water, that patch is deeper than it looks.",
        "MIRA: ...You have a lantern. All right. You may continue being suspicious, but from a safer distance.",
        "MIRA: I'm Mira. I came looking for my brother. He was standing by that railing when the water changed.",
        "MIRA: First his reflection stayed behind after he moved. Then it started doing things he hadn't done. It waved at me. He didn't.",
        "MIRA: I know how that sounds. I have rehearsed the story a hundred times, and it still sounds like a lie.",
        "HERO: I believe you.",
        "MIRA: ...Don't do that. It's much harder to argue with someone who believes you.",
        "MIRA: The Tide Dial controls the floodgate. The currents follow a pattern—five rises, five chances to get it right. I can show you the mechanism, but I cannot make the water behave.",
        "MIRA: If you find a silver button, don't press it. I found one yesterday. It made a noise like a tiny man falling down a staircase.",
        "MIRA: ...I laughed. Then I felt awful for laughing. That's been happening a lot lately."
      ], "mira", "world", () => { flags.met_mira = true; addMemory(1); });
      else if (flags.done_tide) startDialog([
        "MIRA: Listen. No rushing water. No groaning pipes. I thought the silence would feel like a victory.",
        "MIRA: It does, a little. But now I can hear the space where my brother's voice used to be.",
        "MIRA: I keep thinking I should remember his laugh. I can remember that I loved it. I just can't remember the sound.",
        "MIRA: If you find him—or whatever is left of him—please don't promise to bring him back. Just promise you'll look."
      ], "mira");
      else startDialog([
        "MIRA: You're getting better at this. Either that, or the water has decided you're too much trouble.",
        "MIRA: I used to count ripples when I was nervous. One, two, three... It gave my hands something to do.",
        "MIRA: Now I count reflections. There are always more than there should be.",
        "MIRA: Be careful near the dial. The current likes to change its mind just when you start feeling clever."
      ], "mira");
      break;

    case "tide":
      if (!flags.done_tide) startPuzzle("tide");
      else startDialog(["The Tide Dial is still. The water no longer argues with it."], "mira");
      break;

    case "archivist":
      if (!flags.met_archivist) startDialog([
        "ARCHIVIST: Stop. That shelf is organised by regret. You are standing in the section for people who touched things without asking.",
        "ARCHIVIST: I am the Archivist. I preserve unfinished business: unsent letters, unasked questions, apologies that arrived after the person who needed them had gone.",
        "HERO: Do you remember everything?",
        "ARCHIVIST: No. I remember where I put everything. It is an entirely different and considerably less useful talent.",
        "ARCHIVIST: No, I do not alphabetise them. Alphabetical order is an excellent way to make a tragedy look tidy.",
        "ARCHIVIST: You have several loose memories about you. They make a dreadful noise. Like cutlery in a drawer being carried down a staircase.",
        "ARCHIVIST: The Index will ask you to restore a sequence. Do not arrange the records by the dates printed on them. Dates are merely numbers wearing respectable clothes.",
        "ARCHIVIST: Look for what causes what. A key cannot be used before it exists; an echo cannot precede the sound. Usually.",
        "ARCHIVIST: And should you find a page in your own handwriting, do not assume you wrote it. The dead are very good at borrowing a living person's pen."
      ], "archivist", "world", () => { flags.met_archivist = true; addMemory(3); });
      else if (flags.done_archive) startDialog([
        "ARCHIVIST: The Index is in order. I confess I expected to feel triumphant.",
        "ARCHIVIST: Instead, I found a blank space where a name used to be. It is astonishing how much room one absence can occupy.",
        "ARCHIVIST: I have catalogued thousands of regrets. I have yet to find one that improves with age."
      ], "archivist");
      else startDialog([
        "ARCHIVIST: You again. Good. I was beginning to worry the shelves had become more interesting company.",
        "ARCHIVIST: A memory is not a recording. It is an argument between what happened and what we can bear to remember.",
        "ARCHIVIST: The Index is waiting. Try not to take its criticism personally. It has no manners, but it is usually correct."
      ], "archivist");
      break;

    case "archive":
      if (!flags.done_archive) startPuzzle("archive");
      else startDialog(["The Index is closed. Every page has found its place."], "archivist");
      break;

    case "actor":
      if (!flags.met_actor) startDialog([
        "ACTOR: Places! Places, you beautiful collection of unfinished disasters!",
        "ACTOR: Ah. A visitor. And not even wearing a costume. How refreshingly literal.",
        "ACTOR: I am the Actor. I have played a king, a fool, a thunderstorm, and a very convincing ornamental vase. The vase received the best reviews.",
        "HERO: Do you ever stop performing?",
        "ACTOR: Only when I'm asleep. And even then, the reviews are dreadful.",
        "ACTOR: This theatre has no audience, which is unfortunate. I have prepared three bows and everything.",
        "ACTOR: The Stage Mechanism is our final act. Ten movements, no improvisation. The rhythm is simple; the terror of being watched is the difficult part.",
        "ACTOR: You feel those eyes, don't you? The seats are empty. They have been empty for years. And yet, whenever I make a mistake, someone applauds.",
        "ACTOR: If you hear laughter, darling, do not turn around. The audience hates being acknowledged."
      ], "actor", "world", () => { flags.met_actor = true; addMemory(4); });
      else if (flags.done_stage) startDialog([
        "ACTOR: The curtain has fallen. At last, a performance with an ending.",
        "ACTOR: I should be relieved. Instead, I keep waiting for the applause.",
        "ACTOR: Do you think an actor exists when nobody is watching? Don't answer too quickly. I have spent a century avoiding that question."
      ], "actor");
      else startDialog([
        "ACTOR: Still here? Splendid. I was afraid you had abandoned the production.",
        "ACTOR: The audience is restless. Or perhaps that is only the seats creaking. One learns not to distinguish the two.",
        "ACTOR: Remember: confidence is simply panic that has learned to stand up straight."
      ], "actor");
      break;

    case "stage":
      if (!flags.done_stage) startPuzzle("stage");
      else startDialog(["The stage lights are dark. The performance is over."], "actor");
      break;

    case "clockkeeper":
      if (!flags.met_clockkeeper) startDialog([
        "CLOCKKEEPER: You are early. Or late. I have stopped using those words without supervision.",
        "CLOCKKEEPER: I am the Clockkeeper. I once repaired watches for people who believed punctuality could save a marriage.",
        "CLOCKKEEPER: It cannot. I have tried. Repeatedly. With diagrams.",
        "CLOCKKEEPER: The chapel clock is broken. Its hands disagree about what happened, what is happening, and what ought to happen next.",
        "HERO: Does time really work like that here?",
        "CLOCKKEEPER: It works like that everywhere. Here, it has simply stopped pretending otherwise.",
        "CLOCKKEEPER: Restore the sequence and do not rush. The mechanism is precise, but it is not patient.",
        "CLOCKKEEPER: One tick for a promise. One tock for the moment it is broken. There used to be a third sound for forgiveness. I cannot remember what it was.",
        "CLOCKKEEPER: If you hear the clock strike thirteen, do not count the next one."
      ], "clockkeeper", "world", () => { flags.met_clockkeeper = true; addMemory(5); });
      else if (flags.done_clock) startDialog([
        "CLOCKKEEPER: Listen to it. A steady beat. I had forgotten that time could move without dragging something behind it.",
        "CLOCKKEEPER: I should be pleased. Instead, I keep checking my pocket for a watch I threw away.",
        "CLOCKKEEPER: Habit is a clock with no hands. It continues long after the reason has gone."
      ], "clockkeeper");
      else startDialog([
        "CLOCKKEEPER: Another second spent talking. Another second irretrievable.",
        "CLOCKKEEPER: I do not mean that as a criticism. I mean it as a confession.",
        "CLOCKKEEPER: The chapel is waiting. Please do not let the mechanism decide that you are part of its collection."
      ], "clockkeeper");
      break;

    case "clock":
      if (!flags.done_clock) startPuzzle("clock");
      else startDialog(["The chapel clock moves in perfect silence."], "clockkeeper");
      break;

    case "whisper":
      if (!flags.met_whisper) startDialog([
        "WHISPER: Oh. A light.",
        "WHISPER: I had forgotten they could be carried. I thought they only happened at the end of stories.",
        "WHISPER: There was a blue door. Behind it, someone sang while they worked. I remember the rhythm, but not the words.",
        "WHISPER: I tried to follow the song once. The corridor grew longer every time I took a step.",
        "HERO: Maybe it wanted you to stay.",
        "WHISPER: Or perhaps I wanted it to. It is difficult to tell the difference when you are lonely.",
        "WHISPER: You have gathered memories from the rooms. Do you ever wonder whether they belong to the people who gave them to you... or to the person who is listening?",
        "WHISPER: I am not asking you to answer. I am asking you to keep the question warm."
      ], "whisper", "world", () => { flags.met_whisper = true; addMemory(6); });
      else startDialog([
        "WHISPER: The blue door is still there.",
        "WHISPER: I think the song has changed. Or perhaps I have finally remembered the part that was missing.",
        "WHISPER: If you hear it, do not sing along unless you know whose voice you are borrowing."
      ], "whisper");
      break;

    case "murmur":
      if (!flags.met_murmur) startDialog([
        "MURMUR: Whisper tells you about beginnings. Whisper always does.",
        "MURMUR: I remember the end. A blue door. A song that stopped halfway through a note. Someone standing on the wrong side of it.",
        "MURMUR: You call it courage when someone stays. You call it cowardice when someone leaves. Convenient words. They make grief sound like a verdict.",
        "MURMUR: I do not know who stayed. I only know the door was closed when I arrived.",
        "HERO: What if I don't want the memory?",
        "MURMUR: Then it will wait. Memories are patient. They have nowhere else to go.",
        "MURMUR: Take the memory. It is heavy, but not because it is mine."
      ], "murmur", "world", () => { flags.met_murmur = true; addMemory(6); });
      else startDialog([
        "MURMUR: Whisper says the song is returning.",
        "MURMUR: I hope it does. I am tired of remembering the silence around it.",
        "MURMUR: You have enough fragments now. The hard part is deciding whether the truth deserves to be whole."
      ], "murmur");
      break;

    case "choir":
      if (!flags.done_choir) startBattle("choir");
      else startDialog(["The Choir is silent. Its voices have become a distant hum."], "choir");
      break;

    case "shadow":
      if (!flags.done_choir) { notify("The Choir must be resolved first."); return; }
      if (!flags.done_shadow) startBattle("shadow");
      else startDialog(["The Shadow has nothing more to say."], "shadow");
      break;

    case "mask":
      if (!flags.done_shadow) { notify("The Shadow must be resolved first."); return; }
      if (!flags.done_mask) startBattle("mask");
      else startDialog(["The Mask lies on the floor. There is nobody beneath it."], "mask");
      break;

    case "mirror":
      if (!flags.done_mask) { notify("The mirror is sealed until the Mask has been resolved."); return; }
      if (flags.secret_unlocked) { enterSecretRoom(); return; }
      if (memories.length >= 7 && spared >= 3 && flags.echo_fragment) {
        startDialog([
          "The mirror trembles.",
          "A second version of your reflection appears. It is smiling, but you are not.",
          "A thin voice says: 'You have remembered enough. You may enter now.'",
          "The glass becomes soft as water. A hidden room waits behind it."
        ], "echo", "world", () => { flags.secret_unlocked = true; enterSecretRoom(); });
      } else startDialog([
        "The mirror is cold.",
        "Seven memories, three spared souls, and a fragment of broken glass are required.",
        "The glass reflects your face, then looks away."
      ], "echo");
      break;

    case "echo":
      if (!flags.done_echo) startBattle("echo");
      else startDialog(["Echo has become part of the silence."], "echo");
      break;

    case "annex_gate":
      moveRoom(7);
      break;

    case "return_corridor":
      returnToCorridor();
      break;

    case "drawer":
      if (flags[object.key]) { startDialog(["NARRATOR: The drawer is empty now. A faint outline remains where something rested for years."], "hero"); break; }
      flags[object.key] = true;
      if (!inventory.includes(object.item)) inventory.push(object.item);
      if (object.item === "The Broken Glass Fragment") {
        flags.echo_fragment = true; tone(820, .24, "sine");
        startDialog([
          "NARRATOR: Beneath the folded cloth lies a shard of mirror glass. It is cold, but a tiny pulse moves through it like a heartbeat.",
          "NARRATOR: Your reflection appears in the shard. For a moment, it is not looking at you. It is looking past you.",
          "NARRATOR: A voice, too faint to belong to the room, whispers: 'You kept it.'",
          "NARRATOR: The voice is gone before you can turn around. The fragment feels heavier than glass should."
        ], "hero");
      } else {
        const drawerLines = {
          drawer_8: ["NARRATOR: A brass luggage token rests beneath a layer of coal dust.", "NARRATOR: Someone scratched a name into its back, then tried very hard to scratch the name away.", "NARRATOR: The token is warm. Somewhere far off, a train gives a single, lonely whistle."],
          drawer_9: ["NARRATOR: A silver button lies in the waterlogged cabinet. It is perfectly dry.", "MIRA: That's the button I told you about. I was hoping it had gone away.", "MIRA: Don't ask me why I kept looking for it. I suppose I wanted proof that I hadn't imagined the noise."],
          drawer_10: ["NARRATOR: The folded note is addressed to 'the person who remembers'.", "THE ARCHIVIST: The handwriting is mine. The sentence is not.", "THE ARCHIVIST: It says: 'If you find this, do not put the last page back.' I would very much like to know who gave me that instruction."],
          drawer_11: ["NARRATOR: A faded ticket stub is tucked inside the prop cabinet.", "THE ACTOR: Ah! A ticket. Someone once paid to see the final performance.", "THE ACTOR: I have been telling myself there was no audience. Apparently, I was wrong. How embarrassing. How wonderful."],
          drawer_12: ["NARRATOR: The drawer gives way with a soft wooden sigh. Inside, something catches the moonlight.", "THE CLOCKKEEPER: That drawer was empty yesterday. I know because I checked it. Three times.", "THE CLOCKKEEPER: ...No. I checked it tomorrow. This place is making a fool of me."]
        };
        startDialog(drawerLines[object.key] || ["NARRATOR: You find " + object.item + ".", "NARRATOR: It has been waiting here for someone to notice."], object.key === "drawer_9" ? "mira" : object.key === "drawer_10" ? "archivist" : object.key === "drawer_11" ? "actor" : object.key === "drawer_12" ? "clockkeeper" : "hero");
      }
      break;
    case "shelf":
      if (room === 12) startDialog([
        "NARRATOR: The clockmaker's shelves are covered in dust, except for one narrow space where the wood is clean.",
        "NARRATOR: A book lies upside down. Its pages have been cut out, leaving a hollow just large enough for a shard of glass.",
        "THE CLOCKKEEPER: Someone wanted the drawer found. They simply did not want it found too quickly."
      ], "clockkeeper");
      else if (room === 10) startDialog([
        "NARRATOR: The shelves are indexed by regret, not by title. The labels grow smaller toward the back.",
        "THE ARCHIVIST: That book is upside down. Either someone is trying to tell us something, or they have a very poor understanding of gravity."
      ], "archivist");
      else if (room === 11) startDialog([
        "NARRATOR: Costumes, props and old scripts are packed tightly together. A paper star has been pinned to the back board.",
        "THE ACTOR: A star! At last, a review. I was beginning to think the critics had all died.",
        "THE ACTOR: It is newer than the dust. Someone has been here recently. Someone who wanted to be remembered."
      ], "actor");
      else if (room === 9) startDialog([
        "NARRATOR: The books have swollen from the damp. A few pages cling together like hands that refuse to part.",
        "MIRA: I used to dry books on the windowsill. My brother said I was murdering them slowly.",
        "MIRA: He was right. Don't tell him I said that."
      ], "mira");
      else startDialog([
        "NARRATOR: The shelves are crowded with forgotten objects: a cracked cup, a glove, a train timetable with no destinations.",
        "ELIAS: People leave the strangest things behind. Usually the thing they meant to come back for.",
        "ELIAS: I used to keep a box for lost property. Eventually, the box became larger than the station."
      ], "elias");
      break;
    case "window":
      if (room === 12) startDialog([
        "NARRATOR: Beyond the chapel glass, the moon looks fractured into seven pale pieces.",
        "THE CLOCKKEEPER: That is not the moon. It is the reflection of a clock face that no longer exists.",
        "NARRATOR: A thin line of light crosses the floor and ends at the old drawer."
      ], "clockkeeper");
      else if (room === 9) startDialog([
        "NARRATOR: Rain crawls upward across the blue glass. The drops gather at the top as if the sky were beneath the floor.",
        "MIRA: My brother used to draw faces in steamed-up windows. I keep looking for one that looks like him.",
        "MIRA: I haven't found it. I don't know whether I'd be relieved or terrified if I did."
      ], "mira");
      else if (room === 11) startDialog([
        "NARRATOR: The curtain barely moves, though the window is closed. Beyond it, rows of seats vanish into darkness.",
        "THE ACTOR: Listen. Applause. A little uneven, but enthusiastic.",
        "THE ACTOR: ...You didn't hear it? Never mind. One must learn to accept one's own standing ovation."
      ], "actor");
      else startDialog([
        "NARRATOR: You look through the glass. The world outside does not match the weather in this place.",
        "ELIAS: That is the old road. It used to lead out of Vespera. Or perhaps it led in. I have told the story both ways.",
        "ELIAS: The lanterns along it went dark one by one. I remember the last one. I wish I did not."
      ], "elias");
      break;
    case "corridor_back":
    case "corridor_forward": room=object.target;player.x=object.id==="corridor_back"?735:70;player.y=455;state="world";notify(object.id==="corridor_back"?"You return to the previous room.":"You continue through the passage.");tone(330,.12);if(object.id==="corridor_forward")beginRoomCutscene(object.target);break;
    case "return_passage":
      room=object.target;player.x=735;player.y=455;state="world";
      notify("You return to the previous corridor.");tone(330,.12);break;
    case "exit": attemptExit(); break;
    case "secret_exit": returnToCorridor(); break;
  }
}
function enterSecretRoom() {
  room = 6; player.x = 75; player.y = 455; state = "world";
  notify("The secret room has opened.");
  beginRoomCutscene(6);
}

/* ------------------------- PUZZLES ------------------------- */
function shufflePuzzleItems(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
function makeArrowSequence(length) {
  const directions = ["up", "down", "left", "right"];
  const sequence = [];
  while (sequence.length < length) {
    const options = shufflePuzzleItems(directions).filter(direction =>
      !(sequence.length >= 2 && sequence[sequence.length - 1] === direction && sequence[sequence.length - 2] === direction)
    );
    sequence.push(options[0]);
  }
  return sequence;
}
function arrowSequenceClue(sequence, intro) {
  return intro + sequence.map(direction => t(direction.toUpperCase())).join(", ") + ".";
}
function startPuzzle(id) {
  const data = puzzleData[id];
  if (!data) return;
  const sequence = id === "stage" ? makeArrowSequence(10) :
    id === "clock" ? makeArrowSequence(24) : [];
  const targets = id === "tide"
    ? Array.from({length:5}, () => 0.16 + Math.random() * 0.68)
    : [];
  let tiles = id === "archive" ? shufflePuzzleItems(data.solution) : [];
  if (id === "archive" && tiles.every((tile, index) => tile === data.solution[index])) {
    tiles = [...tiles].reverse();
  }
  let clue = data.clue || "";
  if (id === "stage") clue = arrowSequenceClue(sequence, "The actor's rhythm: ");
  if (id === "clock") clue = arrowSequenceClue(sequence, "The hands move against the hour: ");
  puzzle = {
    id, type: data.type || "sequence", title: data.title, clue,
    sequence, index: 0, time: data.time, maxTime: data.time, flash: 0,
    phase: 0, targets, tiles,
    solution: data.solution ? [...data.solution] : [],
    cursor: 0, selected: null
  };
  state = "puzzle";
}
function completePuzzle() {
  const id = puzzle.id;
  puzzle = null; state = "world";
  if (id === "tide") { flags.done_tide = true; inventory.push("Tide Crystal"); addMemory(2); }
  if (id === "archive") { flags.done_archive = true; inventory.push("Unsent Letter"); }
  if (id === "stage") { flags.done_stage = true; inventory.push("The Actor's Ticket"); }
  if (id === "clock") { flags.done_clock = true; inventory.push("Broken Clock Hand"); }
  addXP(15);
  const rewardLines = {
    tide: ["MIRA: Did you hear that? The water has stopped arguing.", "MIRA: I used to think the tide was taking something from us. Maybe it was trying to return it.", "MIRA: Thank you. I know that is a small word for what you did. I don't have a larger one yet."],
    archive: ["THE ARCHIVIST: The records are in order. I confess I dislike admitting that someone else has done a thing correctly.", "THE ARCHIVIST: This letter was never sent. The ink is still wet in places.", "THE ARCHIVIST: Perhaps the past is not asking to be repaired. Perhaps it is asking to be read."],
    stage: ["THE ACTOR: And... scene!", "THE ACTOR: No applause? Honestly, this audience is impossible to please.", "THE ACTOR: You were magnificent. Not polished, perhaps, but magnificently alive. That is rarer."],
    clock: ["THE CLOCKKEEPER: The hands agree. I had forgotten what that sounded like.", "THE CLOCKKEEPER: For one moment, every second belongs to the same present.", "THE CLOCKKEEPER: Take the broken hand. It is not useless simply because it no longer tells time."]
  };
  startDialog(rewardLines[id] || ["NARRATOR: The mechanism settles. The way forward is open."], id === "tide" ? "mira" : id === "archive" ? "archivist" : id === "stage" ? "actor" : "clockkeeper");
}
function failPuzzle() {
  if (!puzzle) return;
  const failedId = puzzle.id;
  puzzle.time = Math.max(0, puzzle.time - 5);
  puzzle.index = 0;
  puzzle.flash = 0.4;
  tone(100, 0.3, "square");
  notify(t("Wrong sequence! Five seconds lost."));
  if (puzzle.time <= 0) {
    puzzle = null; state = "world";
    player.hp = Math.max(1, player.hp - 3);
    const warnings = {
      tide: ["MIRA: The current slipped away. Don't fight it—watch it. It always gives you another chance.", "MIRA: Breathe. I know, I know. Terrible advice when you're standing in a flooded room."],
      archive: ["THE ARCHIVIST: Incorrect. The records are not offended, merely disappointed. I, however, am both.", "THE ARCHIVIST: Read the relationships, not the labels. The order is hiding in the consequences."],
      stage: ["THE ACTOR: A missed cue! A dramatic disaster! Fortunately, the theatre has survived worse performances.", "THE ACTOR: Again. And this time, try not to let the audience smell your panic."],
      clock: ["THE CLOCKKEEPER: The sequence is broken. The clock has taken five seconds from you. It is a petty thief.", "THE CLOCKKEEPER: Start again. Slowly in your head, quickly with your hands."]
    };
    const portrait = failedId === "tide" ? "mira" : failedId === "archive" ? "archivist" : failedId === "stage" ? "actor" : "clockkeeper";
    startDialog(warnings[failedId] || ["NARRATOR: The mechanism rejects your attempt. You may try again."], portrait);
  }
}
function puzzleUpdate(dt) {
  if (!puzzle) return;
  if (pressed("escape")) { openPause(); return; }
  puzzle.time -= dt;
  puzzle.flash = Math.max(0, puzzle.flash - dt);
  if (puzzle.time <= 0) { failPuzzle(); return; }

  // Tide Dial: a moving pearl must be caught inside each changing current.
  if (puzzle.type === "timing") {
    puzzle.phase += dt * 2.15;
    if (pressed("z", "enter", "space")) {
      const pearl = (Math.sin(puzzle.phase) + 1) / 2;
      const target = puzzle.targets[puzzle.index];
      if (Math.abs(pearl - target) <= 0.105) {
        puzzle.index++;
        tone(470 + puzzle.index * 55, 0.1);
        if (puzzle.index >= puzzle.targets.length) completePuzzle();
      } else {
        puzzle.time = Math.max(0, puzzle.time - 4);
        puzzle.flash = 0.28;
        tone(115, 0.18, "square");
        notify(t("The current slipped away. Four seconds lost."));
        if (puzzle.time <= 0) failPuzzle();
      }
    }
    return;
  }

  // Archive Index: select two records to swap them into chronological order.
  if (puzzle.type === "sorting") {
    if (pressed("arrowleft", "a")) puzzle.cursor = (puzzle.cursor + puzzle.tiles.length - 1) % puzzle.tiles.length;
    else if (pressed("arrowright", "d")) puzzle.cursor = (puzzle.cursor + 1) % puzzle.tiles.length;
    if (pressed("z", "enter", "space")) {
      if (puzzle.selected === null) {
        puzzle.selected = puzzle.cursor;
        tone(360, 0.07);
      } else if (puzzle.selected === puzzle.cursor) {
        puzzle.selected = null;
      } else {
        const a = puzzle.selected, b = puzzle.cursor;
        [puzzle.tiles[a], puzzle.tiles[b]] = [puzzle.tiles[b], puzzle.tiles[a]];
        puzzle.selected = null;
        tone(520, 0.08);
        if (puzzle.tiles.every((tile, index) => tile === puzzle.solution[index])) completePuzzle();
      }
    }
    return;
  }

  let input = null;
  if (pressed("arrowup", "w")) input = "up";
  else if (pressed("arrowdown", "s")) input = "down";
  else if (pressed("arrowleft", "a")) input = "left";
  else if (pressed("arrowright", "d")) input = "right";
  if (input) {
    if (input === puzzle.sequence[puzzle.index]) {
      puzzle.index++;
      tone(420 + puzzle.index * 35, 0.08);
      if (puzzle.index >= puzzle.sequence.length) completePuzzle();
    } else failPuzzle();
  }
}
function drawPuzzle() {
  drawBackground();
  ctx.fillStyle = "rgba(0,0,0,.88)"; ctx.fillRect(45, 90, 710, 440);
  ctx.strokeStyle = "#d8c99a"; ctx.lineWidth = 3; ctx.strokeRect(45, 90, 710, 440);
  ctx.textAlign = "center"; ctx.fillStyle = "#f0dfb0"; ctx.font = "27px Georgia";
  ctx.fillText(t(puzzle.title), 400, 140);
  ctx.fillStyle = "#ddd"; ctx.font = "17px Georgia";
  const clueLines = wrapTextFixed(t(puzzle.clue), 620, "17px Georgia");
  clueLines.forEach((line, index) => ctx.fillText(line, 400, 185 + index * 25));

  if (puzzle.type === "timing") {
    const x0 = 135, width = 530, y = 335;
    ctx.fillStyle = "#252b3b"; ctx.fillRect(x0, y, width, 22);
    puzzle.targets.forEach((target, index) => {
      const tx = x0 + target * width;
      ctx.fillStyle = index < puzzle.index ? "#86b99a" : "#b99b58";
      ctx.fillRect(tx - 22, y - 8, 44, 38);
    });
    const pearl = (Math.sin(puzzle.phase) + 1) / 2;
    ctx.fillStyle = "#f6e8c1"; ctx.beginPath();
    ctx.arc(x0 + pearl * width, y + 11, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "20px Arial";
    ctx.fillText(t("CATCH THE GOLD CURRENT"), 400, 295);
    ctx.fillStyle = "#d8c99a"; ctx.font = "17px Arial";
    ctx.fillText(t("TIDES CAUGHT: ") + puzzle.index + " / " + puzzle.targets.length, 400, 415);
    ctx.fillText(t("PRESS Z / ENTER WHEN THE PEARL IS ON A GOLD MARK"), 400, 465);
  } else if (puzzle.type === "sorting") {
    const cardW = 112, gap = 12, startX = 400 - (cardW * puzzle.tiles.length + gap * (puzzle.tiles.length - 1)) / 2;
    puzzle.tiles.forEach((tile, index) => {
      const x = startX + index * (cardW + gap), selected = puzzle.selected === index, cursor = puzzle.cursor === index;
      ctx.fillStyle = selected ? "#806c9d" : cursor ? "#615b48" : "#25283a";
      ctx.fillRect(x, 310, cardW, 92);
      ctx.strokeStyle = cursor ? "#f5d98d" : "#827b69"; ctx.lineWidth = cursor ? 4 : 2;
      ctx.strokeRect(x, 310, cardW, 92);
      ctx.fillStyle = "#f0dfb0"; ctx.font = "bold 17px Georgia";
      ctx.fillText(t(tile), x + cardW / 2, 362);
      ctx.fillStyle = "#a9a4a0"; ctx.font = "12px Arial";
      ctx.fillText(String(index + 1), x + cardW / 2, 425);
    });
    ctx.fillStyle = "#fff"; ctx.font = "17px Arial";
    ctx.fillText(t(puzzle.selected === null ? "Z: PICK UP A RECORD · ARROWS: MOVE" : "CHOOSE A SECOND RECORD TO SWAP"), 400, 470);
  } else {
    ctx.fillStyle = "#fff"; ctx.font = "17px Arial"; ctx.fillText(t("SEQUENCE PROGRESS"), 400, 375);
    ctx.fillStyle = "#d8c99a"; ctx.font = "26px Arial";
    ctx.fillText(puzzle.sequence.map((step, index) => index < puzzle.index ? "●" : "○").join(" "), 400, 420);
    ctx.fillStyle = "#aaa"; ctx.font = "14px Arial";
    ctx.fillText(t("Use WASD or ARROW KEYS · ESC to pause"), 400, 480);
  }
  ctx.fillStyle = "#fff"; ctx.font = "18px Arial";
  ctx.fillText(t("TIME: ") + Math.ceil(puzzle.time) + "s", 400, 250);
  ctx.fillStyle = "#282b3c"; ctx.fillRect(130, 265, 540, 12);
  ctx.fillStyle = puzzle.time < 10 ? "#d65b58" : "#d6bd78";
  ctx.fillRect(130, 265, 540 * Math.max(0, puzzle.time / puzzle.maxTime), 12);
  if (puzzle.flash > 0) { ctx.fillStyle = "rgba(255,50,50,.18)"; ctx.fillRect(45, 90, 710, 440); }
}

/* ---------------------- BOSS BATTLES ----------------------- */
function startBattle(id) {
  const base = bosses[id];
  battle = {
    id, name: base.name, hp: base.hp, maxHp: base.hp, mercy: 0, mercyNeeded: base.mercy,
    portrait: base.portrait, attack: base.attack, action: "menu", choice: 0,
    bullets: [], timer: 0, turn: 0, attackSpawned: false,
    heart: { x: 400, y: 440, invuln: 0 }, attackDuration: 4.5,
    message: "", messageTimer: 0
  };
  state = "battle";
  const openings = {
    choir: ["THE CHOIR: One voice came here to be heard. Another came to be forgotten. We have become very bad at telling them apart.", "THE CHOIR: If you listen closely, you can hear us disagreeing about which one of us is afraid.", "NARRATOR: The voices gather into a single trembling note."],
    shadow: ["THE SHADOW: You brought a light. How inconsiderate. I had almost grown comfortable with the shape of things.", "THE SHADOW: Do you know what a shadow is? The part of you that stays when you walk away.", "NARRATOR: It stretches toward your feet, then recoils."],
    mask: ["THE MASK: At last. Someone who has come to look rather than simply pass through.", "THE MASK: Tell me—when you remember a face, do you remember the person, or the expression they wore for you?", "THE MASK: Choose carefully. I have worn every answer."],
    echo: ["ECHO: You took your time.", "ECHO: I have rehearsed this meeting so often that I no longer know which version of you I was waiting for.", "ECHO: Please. Don't make me explain what you already know."]
  };
  startDialog(openings[id] || [base.name + ": You have come a long way."], base.portrait, "battle", () => { if (battle) battle.action = "menu"; });
}
function battleMessage(message) { if (!battle) return; battle.message = message; battle.messageTimer = 2.1; }
function chooseBattle() {
  if (!battle) return;
  const choice = ["FIGHT", "ACT", "MERCY"][battle.choice];
  if (choice === "FIGHT") {
    const damage = 16 + player.level * 4;
    battle.hp = Math.max(0, battle.hp - damage);
    tone(180, 0.18, "sawtooth"); battleMessage(t("You strike. ") + damage + " " + t("damage."));
    if (battle.hp <= 0) { finishBattle(false); return; }
    battle.action = "enemy"; battle.timer = 0; battle.attackSpawned = false;
  } else if (choice === "ACT") {
    battle.mercy++;
    const acts = {
      choir: [
        ["THE CHOIR: Stop listening to the loudest voice. One of us has been trying to speak for years.", "THE CHOIR: ...Thank you. We had forgotten what it felt like to be heard separately."],
        ["THE CHOIR: There are names beneath the noise. Say one, and perhaps we will remember the rest.", "THE CHOIR: We were not meant to become one thing."],
        ["THE CHOIR: We can hear ourselves again. It hurts. It is wonderful."]
      ],
      shadow: [
        ["THE SHADOW: You admit you're afraid? How disappointing. I had prepared a much grander accusation.", "THE SHADOW: I am afraid too. I simply learned to make it look like anger."],
        ["THE SHADOW: You are not trying to outrun me. That is new.", "THE SHADOW: Perhaps I only wanted someone to stop and look."],
        ["THE SHADOW: I remember now. I was never chasing you. I was trying to keep up."]
      ],
      mask: [
        ["THE MASK: You ask what is beneath me. An excellent question. A dreadful one.", "THE MASK: I wore this so nobody would recognise the face. Then I forgot which face I meant."],
        ["THE MASK: You are still here, even after seeing the cracks.", "THE MASK: I thought being seen would be the end of me."],
        ["THE MASK: I don't know how to take it off. Will you wait while I try?"]
      ],
      echo: [
        ["ECHO: You remembered the room. Not the story you tell about it—the room itself.", "ECHO: The dust. The cold floor. The little scratch beside the door. You remember."],
        ["ECHO: I thought you would blame me for staying.", "ECHO: I thought you would blame yourself for leaving."],
        ["ECHO: I am tired of being the part of you that waits. I want to come home."]
      ]
    };
    const exchange = acts[battle.id] || [["NARRATOR: You choose to listen."]];
    const lines = exchange[Math.min(battle.mercy - 1, exchange.length - 1)];
    tone(350, 0.2);
    startDialog(lines, battle.portrait, "battle", () => {
      if (battle) { battle.action = "enemy"; battle.timer = 0; battle.attackSpawned = false; }
    });
    return;
  } else {
    if (battle.mercy >= battle.mercyNeeded) finishBattle(true);
    else {
      const refusals = {
        choir: "THE CHOIR: We are still too tangled to let go.",
        shadow: "THE SHADOW: Not yet. I still mistake you for the person who left.",
        mask: "THE MASK: Not until I can look at you without borrowing a face.",
        echo: "ECHO: Not yet. There is still one thing you have not remembered."
      };
      battleMessage(refusals[battle.id] || "It is not ready to be spared.");
      battle.action = "enemy"; battle.timer = 0; battle.attackSpawned = false;
    }
  }
}
function finishBattle(spare) {
  if (!battle) return;
  const id = battle.id;
  battle = null; state = "world";
  if (spare) {
    spared++; addXP(12);
    if (id === "choir") flags.done_choir = true;
    if (id === "shadow") flags.done_shadow = true;
    if (id === "mask") flags.done_mask = true;
    if (id === "echo") {
      flags.done_echo = true; flags.echo_spared = true;
      startDialog([
        "ECHO: You remembered me.",
        "ECHO: I thought you would forget. Everyone forgets eventually.",
        "ECHO: There is nothing left to fight. Only something left to understand."
      ], "echo", "world", finishSecretEnding);
      return;
    }
    const sparedScenes = {
      choir: ["THE CHOIR: We can be many voices again. We do not have to agree to exist.", "NARRATOR: The voices separate, each becoming a small, trembling light.", "THE CHOIR: Thank you for hearing the spaces between us."],
      shadow: ["THE SHADOW: I thought you would try to erase me.", "NARRATOR: It folds itself at your feet, no longer reaching for your ankles.", "THE SHADOW: I can walk beside you. I don't have to walk ahead."],
      mask: ["THE MASK: I have worn so many faces that I cannot tell which one is mine.", "NARRATOR: The Mask rests on the floor. Beneath it is not a monster, only a frightened silence.", "THE MASK: Stay until I learn how to be looked at."],
      echo: ["ECHO: You remembered me.", "ECHO: I thought you would forget. Everyone forgets eventually.", "ECHO: There is nothing left to fight. Only something left to understand."]
    };
    startDialog(sparedScenes[id] || ["NARRATOR: The room grows quiet. The silence no longer feels like a threat."], id);
  } else {
    defeated++; addXP(18);
    if (id === "choir") flags.done_choir = true;
    if (id === "shadow") flags.done_shadow = true;
    if (id === "mask") flags.done_mask = true;
    if (id === "echo") {
      flags.done_echo = true;
      startDialog([
        "Echo disappears.",
        "The mirror behind it cracks from top to bottom.",
        "Whatever secret waited here is gone."
      ], "echo", "world", () => beginEnding());
      return;
    }
    const defeatedScenes = {
      choir: ["NARRATOR: The voices fall silent one by one. The last note remains in the air long after its singer is gone.", "NARRATOR: You have won. You cannot tell whether anyone heard you."],
      shadow: ["THE SHADOW: At least... now I don't have to follow.", "NARRATOR: It collapses into the shape of an ordinary shadow. Yours is the only one left."],
      mask: ["NARRATOR: The Mask falls. Its empty face turns toward the ceiling.", "NARRATOR: There is no triumph in the room. Only the sound of something that will never be asked its name."]
    };
    startDialog(defeatedScenes[id] || ["NARRATOR: The room grows quiet. Something has ended, but the silence does not feel like peace."], id);
  }
}
function spawnBullet(x, y, vx, vy, size = 10) { battle.bullets.push({ x, y, vx, vy, size }); }
const attackPatterns = [
  { name: "SWEEPING WALL", fire: () => {
    for (let i = 0; i < 9; i++) spawnBullet(i % 2 ? 0 : 800, 365 + i * 21, i % 2 ? 185 : -185, 0, 9);
  }},
  { name: "RADIAL CONVERGENCE", fire: () => {
    for (let i = 0; i < 12; i++) { const a = Math.PI * 2 * i / 12; spawnBullet(400 + Math.cos(a) * 285, 445 + Math.sin(a) * 115, -Math.cos(a) * 115, -Math.sin(a) * 95, 9); }
  }},
  { name: "ALTERNATING PILLARS", fire: () => {
    for (let i = 0; i < 8; i++) spawnBullet(285 + i * 33, i % 2 ? 340 : 555, 0, i % 2 ? 115 : -115, 10);
  }},
  { name: "CROSSING DRIFT", fire: () => {
    for (let i = 0; i < 12; i++) spawnBullet(275 + i * 23, 350 + (i % 3) * 42, (i % 2 ? 1 : -1) * 75, 70 + (i % 3) * 12, 9);
  }},
  { name: "AIMED FAN", fire: () => {
    const h = battle.heart;
    for (let i = -3; i <= 3; i++) { const a = Math.atan2(h.y - 345, h.x - 400) + i * .17; spawnBullet(400, 345, Math.cos(a) * 145, Math.sin(a) * 145, 8); }
  }},
  { name: "SPIRAL", fire: () => {
    for (let i = 0; i < 14; i++) { const a = i * .48; spawnBullet(400 + Math.cos(a) * 18, 445 + Math.sin(a) * 18, Math.cos(a + Math.PI / 2) * 105, Math.sin(a + Math.PI / 2) * 105, 8); }
  }},
  { name: "FALLING STARS", fire: () => {
    for (let i = 0; i < 13; i++) spawnBullet(278 + i * 20, 325 - (i % 3) * 18, (i % 2 ? -1 : 1) * 16, 125 + (i % 4) * 8, 8);
  }},
  { name: "DIAGONAL CROSSFIRE", fire: () => {
    for (let i = 0; i < 7; i++) { spawnBullet(270 + i * 43, 350, 78, 105, 9); spawnBullet(530 - i * 43, 350, -78, 105, 9); }
  }},
  { name: "CLOSING RING", fire: () => {
    for (let i = 0; i < 16; i++) { const a = Math.PI * 2 * i / 16; spawnBullet(400 + Math.cos(a) * 145, 445 + Math.sin(a) * 82, -Math.cos(a) * 72, -Math.sin(a) * 58, 8); }
  }},
  { name: "ZIGZAG VOLLEY", fire: () => {
    for (let i = 0; i < 10; i++) spawnBullet(i % 2 ? 285 : 515, 350 + i * 18, i % 2 ? 115 : -115, 45 + (i % 3) * 22, 9);
  }}
];
function spawnAttack() {
  const current = battle;
  current.bullets = [];
  current.turn++;
  // Cycle through all ten patterns during every boss encounter.
  const pattern = attackPatterns[(current.turn - 1) % attackPatterns.length];
  current.attackName = pattern.name;
  pattern.fire();
}
function battleUpdate(dt) {
  if (!battle) return;
  if (pressed("escape")) { openPause(); return; }
  const current = battle;
  if (current.messageTimer > 0) current.messageTimer -= dt;
  current.heart.invuln = Math.max(0, current.heart.invuln - dt);
  if (current.action === "menu") {
    if (pressed("arrowleft", "a")) { current.choice = (current.choice + 2) % 3; soundEffect("select"); }
    if (pressed("arrowright", "d")) { current.choice = (current.choice + 1) % 3; soundEffect("select"); }
    if (pressed("enter", "z")) { soundEffect("confirm"); chooseBattle(); }
    return;
  }
  if (current.action === "enemy") {
    current.timer += dt;
    if (!current.attackSpawned) { spawnAttack(); current.attackSpawned = true; soundEffect("enemy","boss"); }
    if (held("arrowleft", "a")) current.heart.x -= 230 * dt;
    if (held("arrowright", "d")) current.heart.x += 230 * dt;
    if (held("arrowup", "w")) current.heart.y -= 230 * dt;
    if (held("arrowdown", "s")) current.heart.y += 230 * dt;
    current.heart.x = Math.max(270, Math.min(530, current.heart.x));
    current.heart.y = Math.max(370, Math.min(520, current.heart.y));
    for (const bullet of current.bullets) {
      bullet.x += bullet.vx * dt; bullet.y += bullet.vy * dt;
      if (current.heart.invuln <= 0 && Math.hypot(bullet.x - current.heart.x, bullet.y - current.heart.y) < bullet.size + 9) {
        player.hp = Math.max(0, player.hp - 2);
        current.heart.invuln = 0.8; soundEffect("hit");
        if (player.hp <= 0) {
          player.hp = 0;
          current.bullets = [];
          battle = null;
          state = "gameover";
          break;
        }
      }
    }
    current.bullets = current.bullets.filter(bullet => bullet.x > -30 && bullet.x < 830 && bullet.y > 300 && bullet.y < 570);
    if (current.timer >= current.attackDuration) {
      current.bullets = []; current.action = "menu"; current.timer = 0;
      current.heart.x = 400; current.heart.y = 440;
    }
  }
}
function drawBattle() {
  drawBackground();
  ctx.fillStyle = "rgba(0,0,0,.74)"; ctx.fillRect(0, 75, W, 525);
  ctx.textAlign = "center"; ctx.fillStyle = "#f0e2bc"; ctx.font = "25px Georgia";
  ctx.fillText(battle.name, 400, 65);
  drawPortrait(battle.portrait, 340, 85, 120, 115);
  ctx.fillStyle = "#3b2630"; ctx.fillRect(220, 215, 360, 14);
  ctx.fillStyle = "#d56d66"; ctx.fillRect(220, 215, 360 * (battle.hp / battle.maxHp), 14);
  ctx.fillStyle = "#fff"; ctx.font = "13px Arial";
  ctx.fillText("HP " + battle.hp + " / " + battle.maxHp, 400, 249);
  ctx.fillText("MERCY " + battle.mercy + " / " + battle.mercyNeeded, 400, 269);
  ctx.fillStyle = "#d8c99e"; ctx.font = "12px Arial";
  ctx.fillText("FIGHT deals " + (16 + player.level * 4) + " damage", 400, 292);
  ctx.strokeStyle = "#ddd"; ctx.lineWidth = 2; ctx.strokeRect(260, 340, 280, 210);
  if (battle.action === "enemy") {
    for (const bullet of battle.bullets) {
      ctx.fillStyle = "#f3e5b7"; ctx.fillRect(bullet.x - bullet.size / 2, bullet.y - bullet.size / 2, bullet.size, bullet.size);
    }
    if (battle.heart.invuln <= 0 || Math.floor(worldTime * 15) % 2 === 0) {
      ctx.fillStyle = "#ff6574"; ctx.beginPath();
      ctx.moveTo(battle.heart.x, battle.heart.y + 10);
      ctx.lineTo(battle.heart.x - 10, battle.heart.y - 2);
      ctx.lineTo(battle.heart.x - 7, battle.heart.y - 10);
      ctx.lineTo(battle.heart.x, battle.heart.y - 5);
      ctx.lineTo(battle.heart.x + 7, battle.heart.y - 10);
      ctx.lineTo(battle.heart.x + 10, battle.heart.y - 2);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#fff"; ctx.font = "14px Arial"; ctx.fillText("DODGE THE ATTACKS!", 400, 320);
    if (battle.attackName) { ctx.fillStyle = "#d8c99e"; ctx.font = "11px Arial"; ctx.fillText(battle.attackName, 400, 335); }
  } else {
    const options = ["FIGHT", "ACT", "MERCY"];
    options.forEach((label, index) => {
      ctx.fillStyle = index === battle.choice ? "#f1d78d" : "#aaa";
      ctx.font = index === battle.choice ? "bold 24px Georgia" : "21px Georgia";
      ctx.fillText(label, 310 + index * 90, 440);
    });
    ctx.fillStyle = "#bbb"; ctx.font = "14px Arial";
    ctx.fillText("LEFT / RIGHT TO CHOOSE · Z TO CONFIRM · ESC TO PAUSE", 400, 500);
  }
  if (battle.messageTimer > 0) {
    ctx.fillStyle = "#fff"; ctx.font = "15px Georgia"; ctx.fillText(battle.message, 400, 305);
  }
}

/* --------------------------- ENDINGS ----------------------- */
function beginEnding() {
  if (flags.echo_spared) { finishSecretEnding(); return; }
  endingType = defeated === 0 && spared >= 3 ? "pacifist" : "neutral";
  flags.ending = endingType; endingAge = 0; creditsAge = 0; state = "ending";
}
function finishSecretEnding() { endingType = "secret"; flags.ending = "secret"; endingAge = 0; creditsAge = 0; state = "ending"; }
function drawEnding() {
  fillBackground("#090b13");
  for (let i = 0; i < 48; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.fillStyle = `rgba(214,225,243,${0.15 + 0.2 * (0.5 + 0.5 * Math.sin(worldTime + i))})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.textAlign = "center";
  const titles = { pacifist: "THE QUIET LIGHT", neutral: "THE LAST REMAINING SOUND", secret: "THE MEMORY BEHIND THE GLASS" };
  ctx.fillStyle = "#e9dcb8"; ctx.font = "30px Georgia"; ctx.fillText(titles[endingType], 400, 150);
  const endings = {
    pacifist: [
      "You chose to listen when the world asked you to fight.",
      "The darkness has not disappeared, but it has learned your name.",
      "Somewhere, a lantern is still burning.",
      "And this time, nobody is alone."
    ],
    neutral: [
      "The doors close behind you.",
      "You have survived, but survival is not the same as understanding.",
      "The memories remain. Some are beautiful. Some are not.",
      "Perhaps another journey would lead somewhere different."
    ],
    secret: [
      "There was never a second world behind the mirror.",
      "There was only a memory you had refused to carry.",
      "Echo is no longer waiting.",
      "For the first time, the reflection moves when you move.",
      "The lantern shines without casting a shadow."
    ]
  }[endingType];
  ctx.fillStyle = "#d5d0c4"; ctx.font = "16px Georgia";
  const endingLines = endings.flatMap(line => wrapTextFixed(line, 680, "16px Georgia"));
  endingLines.slice(0, 8).forEach((line, index) => ctx.fillText(line, 400, 205 + index * 34));
  ctx.fillStyle = "#bcae83"; ctx.font = "15px Arial";
  ctx.fillText("THE STORY WILL CONTINUE...", 400, 520);
  if (endingAge > 14) {
    ctx.fillStyle = "rgba(3,4,10," + Math.min(.92,(endingAge-14)/2) + ")";
    ctx.fillRect(0,0,W,H);
  }
}

function drawCredits() {
  const palettes = {
    pacifist:{sky:"#111d2a",glow:"#d7c58f",accent:"#f0d9a1",city:"#263b46"},
    neutral:{sky:"#11101c",glow:"#9c91a8",accent:"#c5b8c9",city:"#282536"},
    secret:{sky:"#101a2d",glow:"#a8d7e8",accent:"#d4f1ef",city:"#263d58"}
  };
  const p=palettes[endingType]||palettes.neutral;
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,p.sky);sky.addColorStop(1,"#080a12");
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  for(let i=0;i<92;i++){
    const x=(i*149+Math.sin(worldTime*.18+i)*13)%W;
    const y=(i*83+worldTime*(endingType==="secret"?2.5:.65))%H;
    ctx.globalAlpha=.25+.55*(.5+.5*Math.sin(worldTime*1.3+i));
    ctx.fillStyle=i%5===0?p.accent:"#e9e4dc";ctx.fillRect(x,y,i%9===0?3:2,i%9===0?3:2);
  }
  ctx.globalAlpha=1;ctx.fillStyle=p.city;
  for(let i=0;i<16;i++){
    const x=i*56-10,h=75+(i*47%120);ctx.fillRect(x,420-h,45,h+180);
    for(let w=0;w<3;w++){
      ctx.fillStyle=endingType==="pacifist"?"rgba(238,207,139,.55)":endingType==="secret"?"rgba(164,218,233,.5)":"rgba(167,154,176,.18)";
      ctx.fillRect(x+9+w*12,430-h+(w%2)*24,4,7);
    }
    ctx.fillStyle=p.city;
  }
  ctx.fillStyle="#11121b";ctx.fillRect(0,420,W,180);
  const lx=400,ly=455,glow=ctx.createRadialGradient(lx,ly,3,lx,ly,150);
  glow.addColorStop(0,p.glow+"55");glow.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=glow;ctx.fillRect(lx-155,ly-155,310,310);
  ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.strokeRect(lx-8,ly-18,16,27);
  ctx.fillStyle=p.accent;ctx.fillRect(lx-4,ly-25,8,7);
  const credits = {
    pacifist:["THE QUIET LIGHT","A softer dawn over Vespera","","A GAME BY","ANDREA LACERENZA","","STORY & WORLD","The memories of Vespera","The people who kept a light alive","","CHARACTERS","Elias · Mira · The Archivist","The Actor · The Clockkeeper","Whisper · Murmur · Echo","","MUSIC & ATMOSPHERE","A melody for every memory","A light for every goodbye","","WITH GRATITUDE","To everyone who chose to listen","And to you, for staying until the end","","THE LANTERN IN THE DARK","Some lights never disappear."],
    neutral:["THE LAST REMAINING SOUND","Some echoes take longer to fade","","A GAME BY","ANDREA LACERENZA","","STORY & WORLD","Vespera, in the quiet after the storm","Every choice leaves a trace","","CHARACTERS","Elias · Mira · The Archivist","The Actor · The Clockkeeper","Whisper · Murmur · The Choir","","MUSIC & ATMOSPHERE","A song for what remains","Silence has its own memories","","WITH GRATITUDE","To every curious traveller","And to you, for reaching the end","","THE LANTERN IN THE DARK","Not every goodbye is the last."],
    secret:["THE MEMORY BEHIND THE GLASS","Beyond the reflection, a light","","A GAME BY","ANDREA LACERENZA","","STORY & WORLD","For the memories we almost lost","For the names we carried home","","CHARACTERS","Elias · Mira · Echo","The Archivist · The Actor","The Clockkeeper · Whisper · Murmur","","MUSIC & ATMOSPHERE","A choir beneath the stars","A melody that finds its way home","","WITH GRATITUDE","To those who looked a little closer","And to you, who found the hidden light","","THE LANTERN IN THE DARK","Every memory leaves a light behind."]
  }[endingType]||[];
  const offset=creditsAge*17;
  credits.forEach((line,i)=>{
    const y=675+i*34-offset;if(y<-25||y>H+30||!line)return;
    const heading=/^(THE |A GAME BY|STORY & WORLD|CHARACTERS|MUSIC & ATMOSPHERE|WITH GRATITUDE)/.test(line);
    const isName=line==="ANDREA LACERENZA";
    ctx.textAlign="center";ctx.globalAlpha=Math.max(0,Math.min(1,(y+35)/70,(H+35-y)/70));
    ctx.fillStyle=isName?"#fff0c8":heading?p.accent:"#ded9d1";
    ctx.font=isName?"bold 31px Georgia":heading?"bold 15px monospace":"18px Georgia";
    ctx.shadowColor=isName?p.glow:"transparent";ctx.shadowBlur=isName?18:0;ctx.fillText(line,400,y);
  });
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  ctx.textAlign="left";ctx.fillStyle="rgba(238,220,184,.72)";ctx.font="11px monospace";
  ctx.fillText("A GAME BY ANDREA LACERENZA",24,28);
  ctx.textAlign="right";ctx.fillStyle="rgba(238,220,184,.65)";ctx.fillText("THE LANTERN IN THE DARK",776,28);
  if(creditsAge>65){
    const a=Math.min(1,(creditsAge-65)/3);ctx.fillStyle="rgba(5,7,14,"+a+")";ctx.fillRect(0,0,W,H);
    ctx.textAlign="center";ctx.globalAlpha=a;ctx.fillStyle=p.accent;ctx.font="bold 29px Georgia";ctx.fillText("THANK YOU FOR PLAYING",400,270);
    ctx.fillStyle="#fff0cf";ctx.font="bold 23px Georgia";ctx.fillText("ANDREA LACERENZA",400,322);
    ctx.fillStyle="#b9b1ae";ctx.font="15px Georgia";ctx.fillText("Some lights never disappear.",400,365);ctx.globalAlpha=1;
  }
}

/* --------------------- INVENTORY / STATUS ------------------ */
function drawPanel(title, lines) {
  drawWorld();
  ctx.fillStyle = "rgba(0,0,0,.91)"; ctx.fillRect(100, 90, 600, 430);
  ctx.strokeStyle = "#d7c89b"; ctx.lineWidth = 3; ctx.strokeRect(100, 90, 600, 430);
  ctx.textAlign = "center"; ctx.fillStyle = "#efdfb5"; ctx.font = "27px Georgia"; ctx.fillText(title, 400, 135);
  ctx.textAlign = "left"; ctx.fillStyle = "#eee"; ctx.font = "17px Georgia";
  lines.forEach((line, index) => ctx.fillText(line, 140, 190 + index * 34));
  ctx.textAlign = "center"; ctx.fillStyle = "#aaa"; ctx.font = "13px Arial"; ctx.fillText("X / C / ESC TO RETURN", 400, 485);
}
function drawInventory() {
  drawPanel("INVENTORY", inventory.length ? inventory.map((item, index) => (index + 1) + ". " + item) : ["Your inventory is empty."]);
}
function drawStatus() {
  drawPanel("STATUS", [
    "LEVEL: " + player.level,
    "HP: " + player.hp + " / " + player.maxHp,
    "EXPERIENCE: " + player.xp + " / " + (player.level * 30),
    "SOULS SPARED: " + spared,
    "SOULS DEFEATED: " + defeated,
    "MEMORIES: " + memories.length + " / 7"
  ]);
}

/* ------------------------ PAUSE SYSTEM --------------------- */
function openPause() {
  if (state === "pause" || state === "title" || state === "ending") return;
  previousState = state;
  state = "pause";
}
function resumePause() { state = previousState; }
function drawUnderlyingState(baseState) {
  if (baseState === "cutscene") drawCutscene();
  else if (baseState === "battle" && battle) drawBattle();
  else if (baseState === "puzzle" && puzzle) drawPuzzle();
  else if (baseState === "dialog" && dialog) drawDialog();
  else if (baseState === "inventory") drawInventory();
  else if (baseState === "status") drawStatus();
  else drawWorld();
}
function drawPause() {
  drawUnderlyingState(previousState);
  ctx.fillStyle = "rgba(0,0,0,.87)"; ctx.fillRect(190, 125, 420, 355);
  ctx.strokeStyle = "#e1d3a9"; ctx.lineWidth = 3; ctx.strokeRect(190, 125, 420, 355);
  ctx.textAlign = "center"; ctx.fillStyle = "#f0dfb5"; ctx.font = "30px Georgia"; ctx.fillText("PAUSED", 400, 185);
  ctx.fillStyle = "#fff"; ctx.font = "19px Georgia"; ctx.fillText("ENTER — Resume", 400, 250);
  const canSave = previousState === "world";
  ctx.fillStyle = canSave ? "#fff" : "#777";
  ctx.fillText("P — " + (canSave ? "Save Game" : "Save unavailable here"), 400, 300);
  ctx.fillStyle = "#fff"; ctx.fillText("M — Toggle Music", 400, 350);
  ctx.fillText("T — Return to Title", 400, 400);
  ctx.fillStyle = "#a9a5a0"; ctx.font = "13px Arial";
  ctx.fillText("Saving is allowed only from a calm room.", 400, 445);
  if (toastTimer > 0) { ctx.fillStyle = "#f1d99f"; ctx.font = "13px Arial"; ctx.fillText(toast, 400, 465); }
}

/* -------------------------- SAVE DATA ---------------------- */
const SAVE_KEY = "lantern_dark_save_v8";
const LEGACY_SAVE_KEYS = ["lantern_dark_save_v6", "lantern_dark_save_v5"];
let lastSaveInfo = readSaveInfo();
function readStoredSave() {
  const current = localStorage.getItem(SAVE_KEY);
  if (current) return current;
  for (const key of LEGACY_SAVE_KEYS) {
    const legacy = localStorage.getItem(key);
    if (legacy) return legacy;
  }
  return null;
}
function safeToSave() {
  return state === "world" || (state === "pause" && previousState === "world");
}
function readSaveInfo() {
  try {
    const raw = readStoredSave();
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const savedRoom = Math.max(0, Math.min(12, Number.isFinite(Number(data.room)) ? Number(data.room) : 0));
    return {
      room: savedRoom,
      roomName: rooms[savedRoom]?.name || "UNKNOWN LOCATION",
      timestamp: typeof data.savedAt === "string" ? data.savedAt : null
    };
  } catch (error) { return null; }
}
function saveGame() {
  soundEffect("save");
  if (!safeToSave()) { notify("You can only save when the world is calm."); return false; }
  const data = {
    version: 8, room, roomName: rooms[room]?.name || "UNKNOWN LOCATION",
    savedAt: new Date().toISOString(),
    player: { ...player }, inventory: [...inventory],
    memories: [...memories], spared, defeated, flags: { ...flags }, musicEnabled
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    lastSaveInfo = { room, roomName: data.roomName, timestamp: data.savedAt };
    notify("Game saved in " + data.roomName + "."); tone(660, 0.12); return true;
  } catch (error) {
    notify("Unable to save. Storage may be unavailable."); return false;
  }
}
function loadGame() {
  try {
    const raw = readStoredSave();
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || !data.player) return false;
    room = Math.max(0, Math.min(12, Number.isFinite(Number(data.room)) ? Number(data.room) : 0));
    const sourcePlayer = data.player;
    player.x = Number.isFinite(Number(sourcePlayer.x)) ? Math.max(20, Math.min(780, Number(sourcePlayer.x))) : 100;
    player.y = Number.isFinite(Number(sourcePlayer.y)) ? Math.max(380, Math.min(500, Number(sourcePlayer.y))) : 450;
    player.hp = Number.isFinite(Number(sourcePlayer.hp)) ? Math.max(1, Number(sourcePlayer.hp)) : 40;
    player.maxHp = Number.isFinite(Number(sourcePlayer.maxHp)) ? Math.max(1, Number(sourcePlayer.maxHp)) : 40;
    player.hp = Math.min(player.hp, player.maxHp);
    player.level = Number.isFinite(Number(sourcePlayer.level)) ? Math.max(1, Number(sourcePlayer.level)) : 1;
    player.xp = Number.isFinite(Number(sourcePlayer.xp)) ? Math.max(0, Number(sourcePlayer.xp)) : 0;
    player.coins = Number.isFinite(Number(sourcePlayer.coins)) ? Math.max(0, Number(sourcePlayer.coins)) : 0;
    player.speed = 190;
    inventory = Array.isArray(data.inventory) ? data.inventory.filter(item => typeof item === "string") : ["A cracked ticket"];
    memories = Array.isArray(data.memories) ? [...new Set(data.memories.filter(value => Number.isInteger(value) && value >= 0 && value <= 6))] : [];
    spared = Number.isFinite(Number(data.spared)) ? Math.max(0, Number(data.spared)) : 0;
    defeated = Number.isFinite(Number(data.defeated)) ? Math.max(0, Number(data.defeated)) : 0;
    resetFlags();
    Object.assign(flags, data.flags && typeof data.flags === "object" ? data.flags : {});
    musicEnabled = data.musicEnabled !== false;
    lastSaveInfo = {
      room, roomName: rooms[room]?.name || "UNKNOWN LOCATION",
      timestamp: typeof data.savedAt === "string" ? data.savedAt : null
    };
    state = "world"; previousState = "world";
    puzzle = null; battle = null; dialog = null; cutscene = null;
    beginRoomCutscene(room);
    return true;
  } catch (error) { return false; }
}

/* ------------------------- LOADING SCREEN ------------------------- */
function beginIntroFromLoading() {
  if (state !== "loading") return;

  // This real button press unlocks both Web Audio and the prologue MP3.
  audioUnlocked = true;
  audioUnlockJustOccurred = true;
  prologueAudioLoadFailed = false;
  state = "intro";
  introAge = 0;
  introSceneIndex = 0;
  introSceneElapsed = 0;
  introSceneExitElapsed = -1;
  loadingAge = Math.max(3.4, loadingAge);

  try {
    prologueVideoAudio.pause();
    prologueVideoAudio.currentTime = 0;
    prologueVideoAudio.playbackRate = 1;
    prologueVideoAudio.muted = false;
    prologueVideoAudio.volume = musicVolume / 100;
  } catch (error) {}

  // Call play() synchronously from the Continue click so autoplay protection
  // cannot block the cinematic soundtrack.
  if (musicEnabled && musicVolume > 0) {
    const playback = prologueVideoAudio.play();
    if (playback && playback.catch) playback.catch(() => { prologueAudioLoadFailed = true; });
  }

  audioReady();
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  if (musicEnabled && !musicTimer) startMusic();
}

function drawLoading() {
  const t=loadingAge, soundtrackReady=prologueVideoAudio.readyState>=2&&!prologueVideoAudio.error;
  const progress=Math.min(1,t/3.4);
  // A close-up of the abandoned ticket hall: deliberately unlike the title menu.
  const bg=ctx.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,"#101a1b");bg.addColorStop(.52,"#26302b");bg.addColorStop(1,"#111617");
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);

  // Tall tiled walls and old brass architecture.
  ctx.fillStyle="#182321";ctx.fillRect(0,0,W,405);
  for(let x=0;x<W;x+=48){ctx.strokeStyle="rgba(174,167,126,.10)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,405);ctx.stroke();}
  for(let y=42;y<405;y+=42){ctx.strokeStyle="rgba(174,167,126,.09)";ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  ctx.fillStyle="#394039";ctx.fillRect(0,398,W,13);ctx.fillStyle="#77694b";ctx.fillRect(0,411,W,4);

  // Huge station clock, with hands that have almost stopped.
  ctx.fillStyle="#0a1112";ctx.beginPath();ctx.arc(400,190,126,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#8d805e";ctx.lineWidth=8;ctx.beginPath();ctx.arc(400,190,116,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle="rgba(218,201,155,.55)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(400,190,104,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2,x=400+Math.cos(a)*96,y=190+Math.sin(a)*96;ctx.fillStyle="#d7c79a";ctx.fillRect(Math.round(x-2),Math.round(y-3),4,7);}
  ctx.save();ctx.translate(400,190);ctx.rotate(.12+Math.sin(t*.35)*.018);
  ctx.strokeStyle="#d9c99d";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(0,-69);ctx.stroke();
  ctx.rotate(-.8+Math.sin(t*.18)*.025);ctx.strokeStyle="#b18b5c";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(54,0);ctx.stroke();
  ctx.fillStyle="#e0c58b";ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);ctx.fill();ctx.restore();

  // A distant train passes behind frosted glass; only its windows are visible.
  const trainX=((t*125)%1080)-280;
  ctx.fillStyle="#0b1214";ctx.fillRect(0,335,W,68);
  ctx.fillStyle="#34403b";ctx.fillRect(trainX,347,280,42);
  for(let i=0;i<5;i++){ctx.fillStyle="rgba(231,197,126,"+(.28+.35*Math.abs(Math.sin(t*2+i)))+")";ctx.fillRect(trainX+18+i*51,355,29,18);}
  ctx.fillStyle="rgba(205,190,147,.12)";ctx.fillRect(0,335,W,3);ctx.fillRect(0,402,W,2);

  // Foreground ticket counter and a single ticket slowly sliding into view.
  ctx.fillStyle="#292a23";ctx.fillRect(0,450,W,150);
  ctx.fillStyle="#746548";ctx.fillRect(0,449,W,7);
  ctx.fillStyle="#111716";ctx.fillRect(78,465,644,96);
  ctx.strokeStyle="#8d805e";ctx.lineWidth=2;ctx.strokeRect(78,465,644,96);
  ctx.save();const ticketY=485+Math.sin(t*1.6)*3;ctx.translate(400,ticketY);ctx.rotate(-.045+Math.sin(t*.7)*.012);
  ctx.fillStyle="#d7c69a";ctx.fillRect(-104,-28,208,56);
  ctx.fillStyle="#b6a57b";ctx.fillRect(-95,-21,190,2);ctx.fillRect(-95,19,190,2);
  ctx.fillStyle="#4a493b";ctx.font="bold 12px monospace";ctx.textAlign="center";ctx.fillText("VESPERA  /  ONE WAY",0,-5);
  ctx.font="10px monospace";ctx.fillText("NO RETURN DATE",0,12);
  ctx.strokeStyle="#8c3f37";ctx.lineWidth=3;ctx.beginPath();ctx.arc(77,0,15,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle="#8c3f37";ctx.font="bold 8px monospace";ctx.fillText("VOID",77,3);
  ctx.restore();

  // Dust catches the weak ceiling light.
  for(let i=0;i<34;i++){const x=(i*83+Math.sin(t*.8+i)*17+800-(t*(7+i%4)*2)%800)%800,y=35+(i*61+t*(9+i%3)*3)%400;ctx.globalAlpha=.12+.34*(.5+.5*Math.sin(t*1.9+i));ctx.fillStyle=i%4===0?"#e2c78e":"#c3c4a8";ctx.fillRect(x,y,2,2);}
  ctx.globalAlpha=1;

  // A clear Continue button sits on the ticket counter.
  const buttonPulse = .72 + .28 * Math.sin(t * 3.1);
  ctx.fillStyle = "rgba(10,17,17,.96)";
  ctx.fillRect(305,520,190,38);
  ctx.strokeStyle = "rgba(221,190,127," + buttonPulse + ")";
  ctx.lineWidth = 2;
  ctx.strokeRect(305,520,190,38);
  ctx.strokeStyle = "rgba(221,190,127,.28)";
  ctx.lineWidth = 1;
  ctx.strokeRect(311,526,178,26);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f3dfb7";
  ctx.font = "bold 14px Georgia";
  ctx.fillText("CONTINUE  ›",400,544);

  // A restrained loading indicator, integrated into the ticket-counter panel.
  ctx.textAlign="center";ctx.fillStyle="#c7b98e";ctx.font="bold 12px monospace";
  const messages=soundtrackReady?["SOUNDTRACK READY","THE LAST TRAIN IS APPROACHING","WELCOME TO VESPERA"]:
    ["LOADING YOUR ORIGINAL SOUNDTRACK","BUFFERING THE MUSIC","PREPARING THE LAST TRAIN"];
  ctx.fillText(messages[Math.min(2,Math.floor(progress*3))],400,579);
  ctx.fillStyle="#111817";ctx.fillRect(270,588,260,5);
  ctx.fillStyle="#c3a36a";ctx.fillRect(270,588,260*progress,5);
  ctx.textAlign="left";
}

/* ---------------------- CINEMATIC INTRO ---------------------- */
const introChapterNames = ["VESPERA · BEFORE THE SILENCE","THE LAST WARM WINDOWS","WHEN TIME STOPPED","THE NAMES WE LOST","A LIGHT THAT REMAINED","THE TRAIN WITH NO DESTINATION","THE GIRL WITH THE TICKET","A MOMENT OF KINDNESS","THE FIRST STAR RETURNS"];
function drawIntro() {
  const t=introAge, scene=introSceneIndex, local=Math.min(1,introSceneElapsed/getPrologueSceneDuration());
  const ease=v=>v*v*(3-2*v);
  const fadeIn=ease(Math.min(1,local*3.2));
  const fadeOut=introSceneExitElapsed>=0 ? 1-ease(Math.min(1,introSceneExitElapsed/0.85)) : 1;
  const fade=fadeIn*fadeOut;
  const drawSprite=(id,x,y,w,h,frame=0,alpha=1)=>{
    const sprite=makePixelCharacter(id,frame);
    ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));ctx.restore();
  };
  const glow=(x,y,r,color,alpha)=>{
    const g=ctx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color.replace("ALPHA",String(alpha)));g.addColorStop(1,color.replace("ALPHA","0"));
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  };
  const city=(shift,lit)=>{
    ctx.fillStyle="#101522";
    for(let i=0;i<18;i++){
      const x=((i*58-shift*0.32)%1120+1120)%1120-160,h=75+(i*37%112);
      ctx.fillRect(x,365-h,49,h+115);
      ctx.fillStyle=lit&&((i*3)%5!==0)?"rgba(238,190,119,.75)":"rgba(91,100,124,.35)";
      for(let wy=0;wy<3;wy++)for(let wx=0;wx<2;wx++)if((i+wx+wy)%3!==0)ctx.fillRect(x+10+wx*19,382-h+wy*24,6,9);
      ctx.fillStyle="#101522";
    }
    ctx.fillStyle="#080d17";ctx.fillRect(0,365,W,235);
  };
  const rails=()=>{
    ctx.strokeStyle="rgba(170,165,157,.55)";ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(0,492);ctx.lineTo(W,492);ctx.moveTo(0,565);ctx.lineTo(W,565);ctx.stroke();
    ctx.strokeStyle="rgba(170,165,157,.24)";ctx.lineWidth=2;
    for(let i=0;i<14;i++){const y=495+i*i*.62;ctx.beginPath();ctx.moveTo(270-i*23,y);ctx.lineTo(530+i*23,y);ctx.stroke();}
  };
  const vignette=()=>{
    const v=ctx.createRadialGradient(400,285,130,400,285,510);
    v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.68)");
    ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  };
  // Cinematic scenes are composed as moving shots, not title cards.
  const sky=ctx.createLinearGradient(0,0,0,H);
  const palettes=[
    ["#17263b","#d28b68","#20243a"],["#26354a","#e3aa78","#29283a"],
    ["#101a2d","#59445b","#080d19"],["#090f20","#25243b","#070a13"],
    ["#111827","#4a3540","#0a1019"],["#172033","#536071","#111724"],
    ["#101725","#343044","#080d17"],["#111827","#3b3546","#080c16"],
    ["#080e1a","#1b2032","#050810"]
  ][scene];
  sky.addColorStop(0,palettes[0]);sky.addColorStop(.58,palettes[1]);sky.addColorStop(1,palettes[2]);
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // Slow dolly, subtle tracking and a restrained handheld tremor for the catastrophe.
  const cameraZoom=1.035+0.078*Math.sin(Math.min(1,local)*Math.PI*.5)+(scene===2?local*.026:0);
  const cameraDrift=Math.sin(local*Math.PI*2+scene*.8)*13;
  const cameraX=scene===2?Math.sin(t*31)*4.8:scene===5?-local*42:scene===7?Math.sin(t*.7)*6:cameraDrift+Math.sin(t*.22+scene)*5;
  const cameraY=scene===2?Math.cos(t*27)*3.2:scene===6?-local*21:Math.sin(t*.18+scene)*4;
  ctx.save();ctx.translate(W/2+cameraX,H/2+cameraY);ctx.scale(cameraZoom,cameraZoom);ctx.translate(-W/2,-H/2);
  // Distant stars and drifting atmospheric particles.
  for(let i=0;i<88;i++){
    const x=(i*149+Math.sin(t*.12+i)*18+W-(t*(scene<2?1.8:5)+i*13)%W)%W;
    const y=(i*83+19)%370;
    ctx.globalAlpha=.12+.42*(.5+.5*Math.sin(t*1.15+i));
    ctx.fillStyle=i%8===0?"#ffe0a2":"#b9c9e8";
    ctx.fillRect(x,y,i%9===0?3:2,i%9===0?3:2);
  }
  ctx.globalAlpha=1;
  if(scene===0){
    // Establishing shot: warm Vespera, windows alive, a train gliding through.
    city(t*17,true);
    ctx.fillStyle="#283044";ctx.fillRect(0,355,W,14);
    for(let i=0;i<6;i++){const x=((i*170-t*28)%1100+1100)%1100-130;ctx.fillStyle="#252b3a";ctx.fillRect(x,290,145,72);ctx.fillStyle="#f6ca83";ctx.fillRect(x+15,306,25,30);ctx.fillRect(x+57,306,25,30);ctx.fillRect(x+99,306,25,30);}
    ctx.fillStyle="rgba(255,195,121,.12)";ctx.fillRect(0,390,W,210);
    glow(410,290,230,"rgba(255,186,112,ALPHA)",.18);
  }else if(scene===1){
    // A close, human moment: a little home seen through a rain-streaked window.
    ctx.fillStyle="#171b2a";ctx.fillRect(70,80,660,390);
    ctx.strokeStyle="#786a66";ctx.lineWidth=12;ctx.strokeRect(90,95,620,330);
    ctx.strokeStyle="rgba(204,190,171,.55)";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(400,100);ctx.lineTo(400,420);ctx.moveTo(95,260);ctx.lineTo(705,260);ctx.stroke();
    ctx.fillStyle="#e9b77d";ctx.fillRect(115,120,270,130);ctx.fillRect(415,120,270,130);
    ctx.fillStyle="#242538";ctx.fillRect(115,250,570,170);
    glow(400,270,250,"rgba(255,188,119,ALPHA)",.2);
    // Two distant silhouettes sharing a quiet moment, intentionally anonymous.
    drawSprite("hero",360,405,70,106,0,.8);
    ctx.fillStyle="#463b4a";ctx.fillRect(421,326,36,77);ctx.fillStyle="#b58a78";ctx.fillRect(425,306,28,28);ctx.fillStyle="#292334";ctx.fillRect(422,300,33,12);
    ctx.fillStyle="rgba(20,25,38,.22)";for(let i=0;i<18;i++){const x=105+i*34;ctx.fillRect(x,105,2,315);}
  }else if(scene===2){
    // The clock stops. The warm city drains of colour as a ring of darkness spreads.
    city(t*4,false);
    glow(400,240,190,"rgba(197,161,132,ALPHA)",.1*(1-local));
    ctx.fillStyle="#101522";ctx.beginPath();ctx.arc(400,226,125,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#a9a4a0";ctx.lineWidth=9;ctx.beginPath();ctx.arc(400,226,112,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2;ctx.fillStyle="#c8b99a";ctx.fillRect(397+Math.cos(a)*94,223+Math.sin(a)*94,6,10);}
    ctx.save();ctx.translate(400,226);ctx.rotate(.08);
    ctx.strokeStyle="#e0cba3";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-78);ctx.moveTo(0,0);ctx.lineTo(0,62);ctx.stroke();ctx.restore();
    const ring=35+local*470;ctx.strokeStyle="rgba(12,13,28,"+(.2+local*.55)+")";ctx.lineWidth=22;ctx.beginPath();ctx.arc(400,226,ring,0,Math.PI*2);ctx.stroke();
  }else if(scene===3){
    // The city after the silence: abandoned street, a family portrait losing its faces.
    city(t*2,false);
    ctx.fillStyle="#252437";ctx.fillRect(0,405,W,195);
    ctx.fillStyle="#9c8d7a";ctx.fillRect(310,180,180,130);ctx.fillStyle="#ded0b4";ctx.fillRect(320,190,160,110);
    ctx.fillStyle="#706578";ctx.fillRect(335,207,36,75);ctx.fillRect(380,207,36,75);ctx.fillRect(425,207,36,75);
    ctx.fillStyle="#b4a7a0";ctx.fillRect(342,214,22,22);ctx.fillRect(387,214,22,22);ctx.fillRect(432,214,22,22);
    ctx.fillStyle="#ded0b4";ctx.fillRect(345,243,16,30);ctx.fillRect(390,243,16,30);ctx.fillRect(435,243,16,30);
    ctx.globalAlpha=.35+local*.5;ctx.fillStyle="#0a0c17";ctx.fillRect(330,202,140,82);ctx.globalAlpha=1;
    for(let i=0;i<16;i++){const x=280+Math.sin(t+i*2)*120,y=190+i*12;ctx.fillStyle="rgba(170,178,205,.18)";ctx.fillRect(x,y,3,3);}
    ctx.fillStyle="#111522";ctx.fillRect(0,470,W,130);
  }else if(scene===4){
    // Elias alone on his rounds, carrying a small stubborn light.
    city(t*5,false);
    ctx.fillStyle="#191d2b";ctx.fillRect(0,410,W,190);
    for(let x=95;x<760;x+=170){ctx.fillStyle="#383344";ctx.fillRect(x,175,12,270);ctx.fillStyle="#8b7557";ctx.fillRect(x-18,165,48,9);glow(x+6,195,75,"rgba(255,188,96,ALPHA)",.12);}
    const lantern=makePixelCharacter("elias",Math.floor(t*2)%2);
    glow(548,330,225,"rgba(255,174,79,ALPHA)",.35);
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(lantern,470,180+Math.sin(t*1.5)*2,145,265);ctx.restore();
    ctx.fillStyle="rgba(7,10,18,.45)";ctx.fillRect(0,430,W,170);
  }else if(scene===5){
    // Arrival: a train dissolves into fog, leaving the child on the platform.
    ctx.fillStyle="#111a28";ctx.fillRect(0,330,W,270);city(t*10,false);
    const trainX=90-local*430;
    ctx.fillStyle="#202838";ctx.fillRect(trainX,260,420,130);
    ctx.fillStyle="#68717a";ctx.fillRect(trainX+12,275,390,8);
    for(let i=0;i<5;i++){ctx.fillStyle="rgba(222,194,143,.55)";ctx.fillRect(trainX+32+i*75,295,44,55);}
    ctx.globalAlpha=.4*(1-local);ctx.fillStyle="#a8b5c2";ctx.fillRect(0,260,W,145);ctx.globalAlpha=1;
    ctx.fillStyle="#202437";ctx.fillRect(0,420,W,180);rails();
    const ticketY=385+Math.sin(t*2)*4;
    ctx.save();ctx.translate(350+Math.sin(t*1.3)*20,ticketY);ctx.rotate(-.16+Math.sin(t)*.04);
    ctx.fillStyle="#e2d2ad";ctx.fillRect(-18,-28,36,56);ctx.fillStyle="#756b59";ctx.font="8px monospace";ctx.textAlign="center";ctx.fillText("VESPERA",0,3);ctx.restore();
    if(local>.35)drawSprite("hero",400,510,76,122,Math.floor(t*1.5)%2,Math.min(1,(local-.35)*4));
  }else if(scene===6){
    // Close shot: the child tries to be brave; her small hand grips the ticket.
    ctx.fillStyle="#0d1422";ctx.fillRect(0,0,W,H);
    glow(400,330,270,"rgba(185,151,131,ALPHA)",.12);
    drawSprite("hero",400,480,150,240,Math.floor(t*1.1)%2,.95);
    ctx.save();ctx.translate(450,385);ctx.rotate(-.22+Math.sin(t*1.4)*.03);
    ctx.fillStyle="#dfcfaa";ctx.fillRect(-19,-29,38,58);ctx.strokeStyle="#8e8067";ctx.lineWidth=2;ctx.strokeRect(-19,-29,38,58);ctx.restore();
    // Rain catches the light in front of the lens.
    for(let i=0;i<42;i++){const x=(i*67+t*18)%800,y=(i*41+t*85)%600;ctx.strokeStyle="rgba(181,199,218,.22)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+15);ctx.stroke();}
  }else if(scene===7){
    // Elias lowers himself to the child's height; two silhouettes meet in the lantern glow.
    ctx.fillStyle="#0c1320";ctx.fillRect(0,0,W,H);city(t*1,false);
    ctx.fillStyle="#161b29";ctx.fillRect(0,425,W,175);
    glow(400,365,245,"rgba(255,183,91,ALPHA)",.34);
    drawSprite("hero",325,510,90,145,Math.floor(t*1.3)%2,.98);
    // Keep Elias at the sprite's native 2:3 proportions; no sudden vertical stretch.
    drawSprite("elias",520,510,145,218,Math.floor(t*1.3)%2,.98);
    // A small lantern between them, the only warm point in the frame.
    ctx.fillStyle="#6b4c37";ctx.fillRect(408,390,20,28);ctx.fillStyle="#ffdf91";ctx.fillRect(413,394,10,18);glow(418,404,95,"rgba(255,207,119,ALPHA)",.65);
  }else{
    // Final wide shot: the child and Elias face the dark city together.
    ctx.fillStyle="#080d18";ctx.fillRect(0,0,W,H);city(t*1,false);
    ctx.fillStyle="#121a29";ctx.fillRect(0,430,W,170);
    glow(400,390,280,"rgba(255,177,89,ALPHA)",.22);
    drawSprite("hero",360,520,82,132,0,1);
    drawSprite("elias",465,520,127,190,0,1);
    // Distant lights begin to return, one by one.
    for(let i=0;i<7;i++){const a=(i*137+35)%760+20,y=220+(i*47)%150;ctx.globalAlpha=Math.max(0,(local-.25)*1.3);ctx.fillStyle="#f1ca8a";ctx.fillRect(a,y,3,3);}
    ctx.globalAlpha=1;
    if(local>.42){
      const titleIn=Math.min(1,(local-.42)*3.2),rise=(1-titleIn)*18;
      ctx.save();ctx.globalAlpha=titleIn;ctx.textAlign="center";ctx.shadowColor="rgba(255,190,105,.65)";ctx.shadowBlur=22*titleIn;
      ctx.fillStyle="#f8e9c9";ctx.font="bold 30px Georgia";ctx.fillText("THE LANTERN IN THE DARK",400,148+rise);
      ctx.shadowBlur=0;ctx.fillStyle="#d6b77d";ctx.font="11px monospace";ctx.fillText("A STORY OF WHAT WE CARRY",400,178+rise);
      ctx.strokeStyle="rgba(222,190,130,"+(titleIn*.8)+")";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(270,192+rise);ctx.lineTo(530,192+rise);ctx.stroke();ctx.restore();
    }
  }
  // End the moving shot before applying screen-space film effects.
  ctx.restore();
  // Cinematic transition package: sweeping light, sliding shutters and impact flashes.
  // All timing is derived from the soundtrack-locked scene clock, so the music stays aligned.
  const transitionIn=Math.max(0,1-Math.min(1,local/.72));
  const transitionOut=introSceneExitElapsed>=0?Math.min(1,introSceneExitElapsed/.85):0;
  const sweepPhase=(local*1.35+scene*.173)%1.65;
  if(transitionIn>0){
    ctx.save();
    const shutter=transitionIn*92;
    const shutterShade=ctx.createLinearGradient(0,0,W,0);
    shutterShade.addColorStop(0,"rgba(3,5,12,.9)");shutterShade.addColorStop(.5,"rgba(3,5,12,0)");shutterShade.addColorStop(1,"rgba(3,5,12,.9)");
    ctx.fillStyle=shutterShade;ctx.fillRect(0,0,shutter,H);ctx.fillRect(W-shutter,0,shutter,H);
    ctx.restore();
  }
  if(sweepPhase<.62){
    const sx=-260+(sweepPhase/.62)*(W+520),strength=Math.sin((sweepPhase/.62)*Math.PI)*.22*fade;
    ctx.save();ctx.globalCompositeOperation="screen";
    const streak=ctx.createLinearGradient(sx-115,0,sx+115,0);
    streak.addColorStop(0,"rgba(255,221,166,0)");streak.addColorStop(.5,"rgba(255,221,166,"+strength+")");streak.addColorStop(1,"rgba(255,221,166,0)");
    ctx.fillStyle=streak;ctx.fillRect(sx-115,0,230,H);ctx.fillStyle="rgba(255,231,190,"+(strength*.7)+")";ctx.fillRect(sx-2,0,4,H);
    ctx.restore();
  }
  if(scene===2||scene===3||scene===4||scene===6||scene===7){
    ctx.save();ctx.globalCompositeOperation="screen";
    if(scene===2){
      const pulse=(local*2.4)%1,rad=35+pulse*520;
      ctx.globalAlpha=(1-pulse)*.25*fade;ctx.strokeStyle="#d7c6a4";ctx.lineWidth=2+8*(1-pulse);ctx.beginPath();ctx.arc(400,226,rad,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<18;i++){const a=i*2.399+t*.12,d=70+((i*37+t*22)%340);ctx.globalAlpha=.35*fade;ctx.fillStyle="#e8d7b6";ctx.fillRect(400+Math.cos(a)*d,226+Math.sin(a)*d,2,7);}
    }else if(scene===3){
      for(let i=0;i<22;i++){const x=(i*91+t*(13+i%4*5))%W,y=(i*47+t*(22+i%5*7))%H;ctx.save();ctx.translate(x,y);ctx.rotate(t*.7+i);ctx.globalAlpha=.28*fade;ctx.fillStyle=i%3===0?"#d6c6a8":"#9eabc4";ctx.fillRect(-3,-7,6,14);ctx.restore();}
    }else if(scene===4){
      const beamX=548+Math.sin(t*1.7)*75,beam=ctx.createLinearGradient(beamX-70,0,beamX+70,0);beam.addColorStop(0,"rgba(255,199,112,0)");beam.addColorStop(.5,"rgba(255,199,112,.12)");beam.addColorStop(1,"rgba(255,199,112,0)");ctx.fillStyle=beam;ctx.fillRect(beamX-70,90,140,430);
    }else{
      for(let i=0;i<12;i++){const a=i*Math.PI/6+t*(scene===6?.18:-.12),d=125+Math.sin(t*1.4+i)*35;ctx.save();ctx.translate(400+Math.cos(a)*d,300+Math.sin(a)*d);ctx.rotate(a);ctx.globalAlpha=.2*fade;ctx.strokeStyle=scene===6?"#9bb4d1":"#ffd18d";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-5,-12);ctx.lineTo(5,12);ctx.stroke();ctx.restore();}
    }
    ctx.restore();
  }
  const flashAt=scene===2?1.18:scene===5?1.02:scene===7?1.34:scene===8?1.1:-1;
  if(flashAt>=0){const flash=Math.max(0,1-Math.abs(introSceneElapsed-flashAt)/.19);if(flash>0){ctx.fillStyle="rgba(255,224,177,"+(flash*.2*fade)+")";ctx.fillRect(0,0,W,H);}}
  if(transitionOut>0){ctx.fillStyle="rgba(3,5,12,"+(transitionOut*.22)+")";ctx.fillRect(0,H-34-transitionOut*10,W,34);}
  // Every shot fades through true black, not just its subtitles.
  ctx.globalAlpha=1-fade;ctx.fillStyle="#02040a";ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  // Fine rain and drifting ash make the abandoned city feel alive.
  if(scene===3||scene===5||scene===6){
    ctx.save();ctx.strokeStyle=scene===3?"rgba(150,174,205,.18)":"rgba(190,205,220,.25)";ctx.lineWidth=1;
    for(let i=0;i<64;i++){const x=(i*83+t*(scene===3?10:24))%W,y=(i*47+t*(scene===3?58:86))%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke();}
    ctx.restore();
  }
  // An anamorphic lantern flare: the only warmth left in the frame.
  if(scene===4||scene===7||scene===8){
    const lx=scene===4?548:scene===7?418:405,ly=scene===4?330:scene===7?404:390;
    const flare=ctx.createLinearGradient(lx-250,ly,lx+250,ly);
    flare.addColorStop(0,"rgba(255,214,145,0)");flare.addColorStop(.5,"rgba(255,214,145,.13)");flare.addColorStop(1,"rgba(255,214,145,0)");
    ctx.fillStyle=flare;ctx.fillRect(lx-250,ly-2,500,4);
  }
  // Letterbox, subtle film grain, lens vignette and slow camera drift.
  vignette();
  // Foreground fireflies/ash drift at a different speed from the background,
  // giving every shot a little depth without obscuring the characters.
  ctx.save();
  ctx.globalCompositeOperation="screen";
  for(let i=0;i<34;i++){
    const x=(i*127-t*(scene===2?7:scene===5?13:4)+W*3)%(W+40)-20;
    const y=118+((i*71+Math.sin(t*.8+i)*22)%390);
    const pulse=.18+.38*(.5+.5*Math.sin(t*2.1+i*1.7));
    ctx.globalAlpha=pulse*fade;
    ctx.fillStyle=(i%5===0||scene===4||scene===7||scene===8)?"#ffd99a":"#b9c9dc";
    ctx.fillRect(x,y,i%7===0?3:2,i%7===0?3:2);
  }
  ctx.restore();
  ctx.fillStyle="#03050a";ctx.fillRect(0,0,W,35);ctx.fillRect(0,H-35,W,35);
  ctx.globalAlpha=.08;for(let i=0;i<55;i++){const x=(i*137+t*9)%W,y=(i*71+t*17)%H;ctx.fillStyle="#f4e7ce";ctx.fillRect(x,y,1,1);}ctx.globalAlpha=1;
  // Velvet theatre curtains frame the prologue: they part at the beginning
  // and draw together again for the final blackout, following the soundtrack clock.
  {
    const total=getPrologueTotalDuration();
    const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
    const opening=smooth(introAge/2.35);
    const closing=smooth((introAge-(total-2.55))/2.55);
    const openness=Math.min(opening,1-closing);
    const panel=Math.max(0,(1-openness)*414);
    const drawVelvet=(left)=>{
      if(panel<1)return;
      ctx.save();ctx.beginPath();
      if(left){ctx.moveTo(0,0);ctx.lineTo(panel+18,0);ctx.quadraticCurveTo(panel-8,155,panel+12,300);ctx.quadraticCurveTo(panel+34,465,panel-6,H);ctx.lineTo(0,H);}
      else{ctx.moveTo(W,0);ctx.lineTo(W-panel-18,0);ctx.quadraticCurveTo(W-panel+8,155,W-panel-12,300);ctx.quadraticCurveTo(W-panel-34,465,W-panel+6,H);ctx.lineTo(W,H);}
      ctx.closePath();
      const edge=left?panel:W-panel,grad=ctx.createLinearGradient(left?0:W-panel,0,left?panel:W,0);
      if(left){grad.addColorStop(0,"#210914");grad.addColorStop(.28,"#6e1730");grad.addColorStop(.68,"#9b2940");grad.addColorStop(1,"#3a1023");}
      else{grad.addColorStop(0,"#3a1023");grad.addColorStop(.32,"#9b2940");grad.addColorStop(.72,"#6e1730");grad.addColorStop(1,"#210914");}
      ctx.fillStyle=grad;ctx.fill();ctx.save();ctx.clip();
      for(let f=0;f<7;f++){const x=left?panel*(f/7):W-panel+panel*(f/7);ctx.strokeStyle=f%2===0?"rgba(238,164,137,.16)":"rgba(15,3,12,.28)";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+(left?10:-10),170,x+(left?-13:13),390,x,H);ctx.stroke();}
      ctx.restore();ctx.strokeStyle="rgba(226,184,111,.8)";ctx.lineWidth=3;ctx.beginPath();
      if(left){ctx.moveTo(edge+8,0);ctx.quadraticCurveTo(edge-15,210,edge+3,H);}else{ctx.moveTo(edge-8,0);ctx.quadraticCurveTo(edge+15,210,edge-3,H);}ctx.stroke();
      if(openness>.28){const tx=left?Math.min(panel-18,104):Math.max(W-panel+18,W-104),ty=365;ctx.strokeStyle="#d5ad68";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(tx,ty-22);ctx.quadraticCurveTo(tx+(left?18:-18),ty,tx,ty+18);ctx.stroke();ctx.fillStyle="#e4c27e";ctx.beginPath();ctx.arc(tx,ty+20,5,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    };
    drawVelvet(true);drawVelvet(false);
    ctx.save();const pelmet=ctx.createLinearGradient(0,0,0,31);pelmet.addColorStop(0,"#310d20");pelmet.addColorStop(.55,"#81223a");pelmet.addColorStop(1,"#3b1024");ctx.fillStyle=pelmet;ctx.fillRect(0,0,W,24);
    ctx.strokeStyle="rgba(226,190,119,.85)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,23);ctx.lineTo(W,23);ctx.stroke();
    for(let x=14;x<W;x+=28){ctx.fillStyle="rgba(235,196,126,.65)";ctx.beginPath();ctx.arc(x,25,2,0,Math.PI*2);ctx.fill();}ctx.restore();
  }
  // Subtitles trail the scene clock slightly because the recorded vocal enters
  // later than the current caption reveal. Keep text from getting ahead of the singer.
  const PROLOGUE_SUBTITLE_DELAY = 2.4;
  const subtitleElapsed = Math.max(0,introSceneElapsed-PROLOGUE_SUBTITLE_DELAY);
  const caption=introScenes[scene];
  if(caption){
    ctx.save();
    const band=ctx.createLinearGradient(0,466,0,556);
    band.addColorStop(0,"rgba(4,7,14,0)");
    band.addColorStop(.24,"rgba(4,7,14,.68)");
    band.addColorStop(1,"rgba(4,7,14,.82)");
    ctx.globalAlpha=fade;ctx.fillStyle=band;ctx.fillRect(70,462,660,96);
    ctx.textAlign="center";ctx.shadowColor="rgba(0,0,0,.9)";ctx.shadowBlur=8;
    ctx.fillStyle="#f1e8d8";ctx.font="italic 18px Georgia";
    // Reveal the narration lines only after the vocal offset has elapsed.
    caption.lines.forEach((line,i)=>{
      const lineStart = i === 0 ? 0.35 : 2.35;
      const lineAlpha=Math.min(1,Math.max(0,(subtitleElapsed-lineStart)/.42));
      ctx.globalAlpha=fade*lineAlpha;
      ctx.fillText(line,400,493+i*23,630);
    });
    // The sung lyric follows the same delayed clock, avoiding subtitles that lead the voice.
    const lyricFadeIn=Math.min(1,Math.max(0,subtitleElapsed/.28));
    const lyricFadeOut=Math.min(1,Math.max(0,(5.0-subtitleElapsed)/.65));
    ctx.globalAlpha=fade*lyricFadeIn*lyricFadeOut;
    ctx.fillStyle="#e4c78e";ctx.font="italic 12px Georgia";
    ctx.fillText("♪  "+caption.choir+"  ♪",400,545,620);
    ctx.restore();
  }
  // Elegant chapter marker and a live film-reel progress line keep the intro feeling intentional.
  ctx.save();
  const hudAlpha=Math.min(1,Math.max(0,(introSceneElapsed-.2)*2.5))*fade;
  ctx.globalAlpha=hudAlpha;ctx.textAlign="left";ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=7;
  ctx.fillStyle="#d9c49a";ctx.font="10px monospace";
  ctx.fillText("CHAPTER 0"+(scene+1)+"  /  09",58,66);
  ctx.fillStyle="rgba(232,222,204,.88)";ctx.font="bold 12px Georgia";
  ctx.fillText(introChapterNames[scene],58,86);
  ctx.shadowBlur=0;
  ctx.fillStyle="rgba(232,222,204,.22)";ctx.fillRect(58,98,684,2);
  const total=getPrologueTotalDuration(),progress=total>0?Math.max(0,Math.min(1,introAge/total)):0;
  const pg=ctx.createLinearGradient(58,0,742,0);pg.addColorStop(0,"#a98151");pg.addColorStop(.65,"#e9d4a3");pg.addColorStop(1,"#fff0c8");
  ctx.fillStyle=pg;ctx.fillRect(58,98,684*progress,2);
  // Small corner marks frame the picture like a restored film print.
  ctx.strokeStyle="rgba(231,213,177,.32)";ctx.lineWidth=1;
  [[28,48,1,1],[772,48,-1,1],[28,552,1,-1],[772,552,-1,-1]].forEach(([x,y,dx,dy])=>{ctx.beginPath();ctx.moveTo(x,y+dy*17);ctx.lineTo(x,y);ctx.lineTo(x+dx*17,y);ctx.stroke();});
  ctx.restore();
  if(t>3){ctx.save();ctx.textAlign="right";ctx.fillStyle="rgba(218,207,184,.9)";ctx.font="10px monospace";ctx.shadowColor="#000";ctx.shadowBlur=5;ctx.fillText("CLICK TO SKIP  ·  Z / ENTER",742,576);ctx.restore();}
  ctx.globalAlpha=1;ctx.textAlign="left";
}

/* -------------------------- TITLE -------------------------- */
function activateTitleMenu(index) {
  switch(index){
    case 0:
      newGame();
      break;
    case 1:
      if(loadGame()){notify("Memory restored. Welcome back.");startMusic();}
      else notify("No saved journey yet. Begin a new journey first.");
      break;
    case 2:
      settingsReturnState="title";settingsSelection=0;state="settings";
      break;
    case 3:
      toggleMusic();
      break;
    case 4:
      toggleSoundEffects();
      break;
    case 5:
      endingType="neutral";creditsAge=0;state="credits";
      break;
  }
}
function drawTitle() {
  // A new illustrated title screen: a forgotten railway at blue hour.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#11152d");
  sky.addColorStop(0.52, "#34304b");
  sky.addColorStop(1, "#100f1b");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Huge pale moon, distant rooftops and tiny windows.
  ctx.fillStyle = "rgba(224, 213, 190, .08)";
  ctx.beginPath(); ctx.arc(590, 150, 112, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d9d2bc";
  ctx.beginPath(); ctx.arc(590, 150, 72, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b5b0a7";
  ctx.beginPath(); ctx.arc(565, 125, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(615, 174, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#191a2d";
  ctx.beginPath(); ctx.arc(620, 132, 66, 0, Math.PI * 2); ctx.fill();

  for (let i = 0; i < 64; i++) {
    const x = (i * 149 + 23) % W;
    const y = (i * 83 + 11) % 310;
    const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(worldTime * 1.8 + i));
    ctx.fillStyle = "rgba(245,226,190," + a + ")";
    ctx.fillRect(x, y, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
  }

  // Far city and the silhouette of the abandoned station.
  ctx.fillStyle = "#17182b";
  for (let i = 0; i < 15; i++) {
    const x = i * 58 - 8;
    const h = 45 + (i * 37 % 82);
    ctx.fillRect(x, 390 - h, 43, h + 95);
    ctx.fillStyle = "#d49b5c";
    for (let wy = 0; wy < 3; wy++) {
      if ((i + wy) % 3 !== 0) ctx.fillRect(x + 10, 405 - h + wy * 19, 4, 6);
    }
    ctx.fillStyle = "#17182b";
  }
  ctx.fillStyle = "#25243a";
  ctx.fillRect(0, 390, W, 210);
  // Platform edge and rails recede toward the horizon.
  ctx.strokeStyle = "#62566a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 472); ctx.lineTo(800, 472); ctx.stroke();
  ctx.strokeStyle = "#82717a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 545); ctx.lineTo(800, 545); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 585); ctx.lineTo(800, 585); ctx.stroke();
  ctx.strokeStyle = "rgba(190,164,139,.28)"; ctx.lineWidth = 2;
  for (let i = 0; i < 13; i++) {
    const y = 480 + i * i * 0.72;
    ctx.beginPath(); ctx.moveTo(250 - i * 22, y); ctx.lineTo(550 + i * 22, y); ctx.stroke();
  }

  // Elias stands on the right, lit by his own lantern.
  const pulse = 0.16 + 0.07 * Math.sin(worldTime * 2.4);
  const halo = ctx.createRadialGradient(610, 340, 5, 610, 340, 205);
  halo.addColorStop(0, "rgba(255,190,91," + pulse + ")");
  halo.addColorStop(1, "rgba(255,170,70,0)");
  ctx.fillStyle = halo; ctx.fillRect(390, 125, 410, 430);
  const elias = makePixelCharacter("elias", Math.floor(worldTime * 2) % 2);
  const bob = Math.sin(worldTime * 2) * 2.5;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(elias, 520, 195 + bob, 190, 285);
  ctx.restore();

  // Floating lantern sparks.
  for (let i = 0; i < 18; i++) {
    const x = 485 + ((i * 43 + worldTime * (12 + i % 4) * 3) % 285);
    const y = 220 + ((i * 67 - worldTime * 22) % 260 + 260) % 260;
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(worldTime * 2 + i);
    ctx.fillStyle = i % 2 ? "#f5c978" : "#fff0bd";
    ctx.fillRect(x, y, 2, 3);
  }
  ctx.globalAlpha = 1;

  // Left-side title: bold, readable, and deliberately different from the old framed plaque.
  ctx.textAlign = "left";
  ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 12;
  ctx.fillStyle = "#d5b77c"; ctx.font = "bold 13px monospace";
  ctx.fillText("AN ORIGINAL PIXEL RPG", 48, 82);
  ctx.fillStyle = "#fff0cf"; ctx.font = "bold 47px Georgia";
  ctx.fillText("THE LANTERN", 43, 145);
  ctx.fillStyle = "#e3ad61"; ctx.font = "bold 55px Georgia";
  ctx.fillText("IN THE DARK", 43, 202);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#c8bfbd"; ctx.font = "italic 16px Georgia";
  ctx.fillText("Some lights remember the way home.", 49, 232);

  // The menu is a real, keyboard- and mouse-driven list with clear focus states.
  const saveInfo = lastSaveInfo;
  const menuItems = [
    {label:"BEGIN JOURNEY",hint:"NEW GAME",enabled:true},
    {label:"CONTINUE JOURNEY",hint:"LOAD MEMORY",enabled:!!saveInfo},
    {label:"SETTINGS",hint:"AUDIO & CONTROLS",enabled:true},
    {label:"MUSIC",hint:musicEnabled?"ON":"OFF",enabled:true},
    {label:"SOUND EFFECTS",hint:soundEffectsEnabled?"ON":"OFF",enabled:true},
    {label:"CREDITS",hint:"THE PEOPLE OF VESPERA",enabled:true}
  ];
  ctx.strokeStyle = "#b99560"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(49, 259); ctx.lineTo(355, 259); ctx.stroke();
  ctx.fillStyle = "rgba(8,11,24,.94)";
  ctx.fillRect(42, 278, 350, 280);
  ctx.strokeStyle = "rgba(220,184,119,.9)"; ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 278, 350, 280);
  ctx.strokeStyle = "rgba(190,158,105,.24)";
  ctx.strokeRect(48, 284, 338, 268);
  ctx.textAlign = "left";
  ctx.fillStyle = "#e8d5ae"; ctx.font = "bold 12px monospace";
  ctx.fillText("CHOOSE YOUR PATH", 62, 306);
  ctx.fillStyle = "rgba(211,183,124,.55)"; ctx.fillRect(62, 319, 300, 1);
  menuItems.forEach((item,index)=>{
    const y=344+index*38,selected=index===menuSelection;
    if(selected){
      const pulse=.88+.12*Math.sin(worldTime*4);
      ctx.fillStyle="rgba(213,174,105,"+(.12*pulse)+")";
      ctx.fillRect(57,y-23,316,31);
      ctx.strokeStyle="rgba(223,190,130,.72)";ctx.lineWidth=1;
      ctx.strokeRect(57,y-23,316,31);
      ctx.fillStyle="#f5d99e";ctx.font="bold 20px Georgia";ctx.fillText("›",66,y);
    }
    ctx.globalAlpha=item.enabled?1:.42;
    ctx.textAlign="left";
    ctx.fillStyle=selected?"#fff0cf":"#d7cbbb";
    ctx.font=selected?"bold 16px Georgia":"15px Georgia";
    ctx.fillText(item.label,selected?88:82,y);
    ctx.textAlign="right";
    ctx.fillStyle=selected?"#e5c58d":"#a99d91";
    ctx.font="9px monospace";
    ctx.fillText(item.hint,357,y-2);
    ctx.globalAlpha=1;
  });
  ctx.textAlign="left";ctx.fillStyle="#b8a98f";ctx.font="9px monospace";
  ctx.fillText("↑ / ↓ SELECT     ENTER CONFIRM",58,548);
  // Low foreground mist stays behind the interface, never washing out the save details.
  const mist = ctx.createLinearGradient(0, 485, 0, 600);
  mist.addColorStop(0, "rgba(34,29,47,0)");
  mist.addColorStop(1, "rgba(13,12,23,.48)");
  ctx.fillStyle = mist; ctx.fillRect(0, 485, W, 115);

  // Last save card: clear, compact and fully above the foreground mist.
  ctx.fillStyle = "rgba(8,11,24,.94)";
  ctx.fillRect(425, 480, 345, 86);
  ctx.strokeStyle = "rgba(190,158,105,.82)"; ctx.lineWidth = 1;
  ctx.strokeRect(425, 480, 345, 86);
  ctx.strokeStyle = "rgba(190,158,105,.22)";
  ctx.strokeRect(431, 486, 333, 74);
  ctx.textAlign = "left"; ctx.fillStyle = "#d5b77c"; ctx.font = "bold 11px monospace";
  ctx.fillText("LAST MEMORY", 442, 500);
  if (saveInfo) {
    ctx.fillStyle = "#f4e8d0"; ctx.font = "12px monospace";
    ctx.fillText("ROOM: " + saveInfo.roomName, 442, 520, 310);
    ctx.fillStyle = "#bdb5b2"; ctx.font = "11px monospace";
    const savedDate = saveInfo.timestamp ? new Date(saveInfo.timestamp) : null;
    const dateLabel = savedDate && !Number.isNaN(savedDate.getTime())
      ? savedDate.toLocaleString()
      : "Date unavailable (older save)";
    ctx.fillText(dateLabel, 442, 541, 310);
    ctx.fillStyle = "#d8bd83"; ctx.fillText("SELECT CONTINUE JOURNEY TO RESUME", 442, 557);
  } else {
    ctx.fillStyle = "#c5bdc0"; ctx.font = "12px monospace";
    ctx.fillText("NO MEMORY FOUND", 442, 527);
    ctx.fillStyle = "#a9a0a8"; ctx.font = "11px monospace";
    ctx.fillText("BEGIN A JOURNEY TO CREATE A MEMORY.", 442, 546);
  }
}
function resetFlags() {
  for (const key of Object.keys(flags)) flags[key] = key === "ending" ? null : false;
}
function newGame() {
  room = 0;
  Object.assign(player, { x: 100, y: 450, speed: 190, hp: 40, maxHp: 40, level: 1, xp: 0, coins: 0 });
  inventory = ["A cracked ticket"]; memories = []; spared = 0; defeated = 0;
  resetFlags(); puzzle = null; battle = null; dialog = null; cutscene = null;
  previousState = "world"; state = "world";
  notify("Your journey begins."); startMusic();
  beginRoomCutscene(0);
}

/* --------------------------- UPDATE ------------------------ */
function getRoomWalkableTop(x) {
  // The hero's Y coordinate is the point where her feet touch the floor.
  // Keep her below the painted wall/floor boundary in every room.
  switch (room) {
    case 0: return 430; // Abandoned train platform
    case 1: return 430; // Flooded gallery
    case 2: return 405; // Archive: expanded floor
    case 3: return 450; // Theatre
    case 4: return 450; // Clockwork chapel
    case 5: return 430; // Last corridor
    case 6: return 418 + Math.abs(x - 400) * 0.1375; // Perspective floor
    case 7: return 490; // Face chamber floor
    default: return 430; // Connecting station corridors
  }
}
function updateEliasFollower(dt) {
  if (!flags.lantern) return;
  const offset = 72;
  let targetX = player.x, targetY = player.y;
  if (playerFacing === "left") targetX += offset;
  else if (playerFacing === "right") targetX -= offset;
  else if (playerFacing === "up") targetY += offset;
  else {
    // When the heroine faces the camera, keep Elias diagonally beside her,
    // rather than directly behind her where their sprites would overlap.
    targetX += player.x < 400 ? 72 : -72;
    targetY -= 18;
  }
  targetX = Math.max(24, Math.min(776, targetX));
  targetY = Math.max(getRoomWalkableTop(targetX), Math.min(500, targetY));

  // On entering every new room, place Elias behind the heroine.
  if (eliasFollower.room !== room) {
    eliasFollower.x = targetX;
    eliasFollower.y = targetY;
    eliasFollower.room = room;
    eliasFollower.moving = false;
    return;
  }
  const dx = targetX - eliasFollower.x, dy = targetY - eliasFollower.y;
  const distance = Math.hypot(dx, dy);
  eliasFollower.moving = distance > 9;
  if (distance > 260) {
    eliasFollower.x = targetX;
    eliasFollower.y = targetY;
    eliasFollower.moving = false;
  } else if (distance > 3) {
    const step = Math.min(distance, 245 * dt);
    eliasFollower.x += dx / distance * step;
    eliasFollower.y += dy / distance * step;
  }
  eliasFollower.x = Math.max(20, Math.min(780, eliasFollower.x));
  eliasFollower.y = Math.max(getRoomWalkableTop(eliasFollower.x), Math.min(500, eliasFollower.y));
}
function worldUpdate(dt) {
  if (toastTimer > 0) toastTimer = Math.max(0, toastTimer - dt);
  if (pressed("escape")) { openPause(); return; }
  if (pressed("x")) { state = "inventory"; return; }
  if (pressed("c")) { state = "status"; return; }
  if (pressed("p")) { saveGame(); return; }
  if (pressed("m")) { toggleMusic(); return; }

  let dx = 0, dy = 0;
  if (held("arrowleft", "a")) dx--;
  if (held("arrowright", "d")) dx++;
  if (held("arrowup", "w")) dy--;
  if (held("arrowdown", "s")) dy++;
  if (dx || dy) {
    if (Math.abs(dx) > Math.abs(dy)) playerFacing = dx < 0 ? "left" : "right";
    else if (dy !== 0) playerFacing = dy < 0 ? "up" : "down";
    const length = Math.hypot(dx, dy) || 1;
    player.x += dx / length * player.speed * dt;
    player.y += dy / length * player.speed * dt;
  }
  // Keep the heroine inside the walkable floor instead of allowing her
  // to move up into the room artwork and walls. Resolve the floor edge
  // from her current horizontal position (important in the perspective room).
  player.x = Math.max(20, Math.min(780, player.x));
  player.y = Math.max(getRoomWalkableTop(player.x), Math.min(500, player.y));
  if (pressed("z", "enter")) interact(nearestObject());
}
function update(dt) {
  if (state !== "pause") worldTime += dt;
  if (state === "loading") {
    // The title sequence waits here until the player presses CONTINUE.
    // The click itself is the browser-approved gesture that unlocks audio.
    loadingAge += dt;
  } else if (state === "intro") {
    // Once the MP3 is actually playing, its media clock is the master clock.
    // This keeps every shot aligned even if requestAnimationFrame is throttled.
    if (!prologueVideoAudio.paused && prologueVideoAudio.readyState >= 2 && Number.isFinite(prologueVideoAudio.currentTime)) {
      introAge = prologueVideoAudio.currentTime;
    } else {
      introAge += dt;
    }
    syncPrologueAudio();
    if (pressed("m")) toggleMusic();
    // Scene cuts and fades follow the real vocal phrase timestamps.
    while (introSceneIndex < 8 && introAge >= getPrologueSceneStart(introSceneIndex+1)) {
      introSceneIndex++;
      introSceneExitElapsed = -1;
    }
    const sceneStart = getPrologueSceneStart(introSceneIndex);
    const sceneEnd = sceneStart + getPrologueSceneDuration(introSceneIndex);
    introSceneElapsed = Math.max(0,introAge-sceneStart);
    const fadeStart = Math.max(sceneStart,sceneEnd-0.85);
    introSceneExitElapsed = introAge >= fadeStart ? Math.min(0.85,introAge-fadeStart) : -1;
    if (introAge >= getPrologueTotalDuration()) {
      state = "title";
    }
    if (introAge >= 3 && !audioUnlockJustOccurred && (introSkipRequested || pressed("z", "enter", " "))) {
      introSkipRequested=false;
      state="title";
      if (!prologueVideoAudio.paused) prologueVideoAudio.pause();
      musicSceneKey="";musicNextAt=0;
    }
  }
  else if (state === "world") worldUpdate(dt);
  else if (state === "cutscene") {
    if (cutscene) cutscene.age += dt;
    if (cutsceneSkipRequested || pressed("escape")) { cutsceneSkipRequested=false;cutsceneAdvanceRequested=false;finishCutscene(); }
    else if ((cutsceneAdvanceRequested || pressed("z", "enter", " ")) && cutscene) {
      cutsceneAdvanceRequested=false;
      const beat = roomCutscenes[cutscene.room].beats[cutscene.index];
      if (cutscene.age * 42 < beat.text.length) cutscene.age = beat.text.length / 42 + 0.05;
      else advanceCutscene();
    }
  } else if (state === "dialog") {
    if (toastTimer > 0) toastTimer = Math.max(0, toastTimer - dt);
    if (dialog) {
      const pages = dialog.pagesByLine[dialog.index] || [[""]];
      const pageLength = (pages[dialog.page] || [""]).join("\n").length;
      const oldVisible=Math.floor(dialog.reveal);
      dialog.reveal = Math.min(pageLength, dialog.reveal + dt * 54);
      const newVisible=Math.floor(dialog.reveal);
      if(newVisible>oldVisible){
        const speaker=dialog.speakers[dialog.index]||"NARRATOR";
        for(let i=oldVisible;i<newVisible;i++){
          const ch=fullTextForSound(dialog,i);
          if(/[A-Za-z0-9]/.test(ch)) playDialogueBlip(speaker);
        }
      }
    }
    if(dialog?.choice){
      if(pressed("arrowup","w"))dialog.choice.selected=(dialog.choice.selected+dialog.choice.options.length-1)%dialog.choice.options.length;
      else if(pressed("arrowdown","s"))dialog.choice.selected=(dialog.choice.selected+1)%dialog.choice.options.length;
      else if(pressed("z","enter"))chooseDialogOption(dialog.choice.selected);
      else if(pressed("escape"))openPause();
    } else if (pressed("escape")) openPause();
    else if (pressed("z", "enter")) advanceDialog();
  } else if (state === "puzzle") puzzleUpdate(dt);
  else if (state === "battle") battleUpdate(dt);
  else if (state === "pause") {
    if (pressed("enter", "escape")) resumePause();
    else if (pressed("p")) saveGame();
    else if (pressed("m")) toggleMusic();
    else if (pressed("s")) toggleSoundEffects();
    else if (pressed("t")) {
      state = "title"; previousState = "world";
      battle = null; puzzle = null; dialog = null;
    }
  } else if (state === "inventory" || state === "status") {
    if (pressed("x", "c", "escape", "enter")) state = "world";
  } else if (state === "gameover") {
    if (pressed("enter", "z")) { state = "title"; battle = null; puzzle = null; dialog = null; }
  } else if (state === "ending") {
    endingAge += dt;
    if (endingAge >= 16) { state = "credits"; creditsAge = 0; }
  } else if (state === "credits") {
    creditsAge += dt;
    if (creditsAge >= 3 && pressed("enter", "z", " ")) { state = "title"; flags.ending = null; }
    else if (creditsAge >= 72) { state = "title"; flags.ending = null; }
  } else if (state === "title") {
    if(pressed("arrowup","w"))menuSelection=(menuSelection+5)%6;
    else if(pressed("arrowdown","s")&&!held("shift"))menuSelection=(menuSelection+1)%6;
    else if(pressed("enter"))activateTitleMenu(menuSelection);
    else if(pressed("z"))newGame();
    else if(pressed("l"))activateTitleMenu(1);
    else if(pressed("m"))toggleMusic();
    else if(pressed("o"))activateTitleMenu(2);
  } else if (state === "settings") {
    if (pressed("escape", "enter", "o")) state = settingsReturnState;
    else if (pressed("arrowup", "w")) settingsSelection = (settingsSelection + 3) % 4;
    else if (pressed("arrowdown", "s")) settingsSelection = (settingsSelection + 1) % 4;
    else if (pressed("arrowleft", "a")) { if(settingsSelection===0)selectLanguage(getLanguage()==="it"?"en":"it"); else changeAudioVolume(settingsSelection-1, -5); }
    else if (pressed("arrowright", "d")) { if(settingsSelection===0)selectLanguage(getLanguage()==="it"?"en":"it"); else changeAudioVolume(settingsSelection-1, 5); }
    else if (pressed("home")&&settingsSelection>0) changeAudioVolume(settingsSelection-1, -100);
    else if (pressed("end")&&settingsSelection>0) changeAudioVolume(settingsSelection-1, 100);
  }
  if (flags.lantern && (state === "world" || state === "cutscene")) updateEliasFollower(dt);
}

/* --------------------------- RENDER ------------------------ */
function drawDialog() {
  if (dialogReturnState === "battle" && battle) drawBattle(); else drawWorld();
  ctx.fillStyle = "rgba(0,0,0,.88)"; ctx.fillRect(22, 390, 756, 188);
  ctx.strokeStyle = "#ddd8bd"; ctx.lineWidth = 3; ctx.strokeRect(22, 390, 756, 188);
  ctx.fillStyle = "rgba(220,194,139,.10)"; ctx.fillRect(34, 402, 145, 162);
  const pages = dialog.pagesByLine[dialog.index] || [[""]];
  const page = pages[dialog.page] || [""];
  const fullText = page.join("\n");
  const visibleLines = fullText.slice(0, Math.floor(dialog.reveal)).split("\n");
  const speaker = dialog.speakers[dialog.index] || "NARRATOR";
  const portraitBySpeaker = {
    ELIAS:"elias", MIRA:"mira", ARCHIVIST:"archivist", "THE ARCHIVIST":"archivist",
    ACTOR:"actor", "THE ACTOR":"actor", CLOCKKEEPER:"clockkeeper", "THE CLOCKKEEPER":"clockkeeper",
    WHISPER:"whisper", MURMUR:"murmur", ECHO:"echo", HERO:"hero",
    "THE SHADOW":"shadow", "THE MASK":"mask", "THE CHOIR":"choir"
  };
  const portraitId = portraitBySpeaker[speaker] || dialog.portrait;
  drawPortrait(portraitId, 43, 415 + Math.sin(worldTime * 2.4) * 1.5, 125, 145);
  const colours = {
    ELIAS:"#f1cb83", MIRA:"#e5a9c5", ARCHIVIST:"#c5b2df", "THE ARCHIVIST":"#c5b2df",
    ACTOR:"#e8a1a1", "THE ACTOR":"#e8a1a1", CLOCKKEEPER:"#d9c58d", "THE CLOCKKEEPER":"#d9c58d",
    WHISPER:"#a9c8e7", MURMUR:"#c5a9db", ECHO:"#a9dce7", HERO:"#ded6c9",
    "THE SHADOW":"#b9a9d5", "THE MASK":"#d8c6a9", "THE CHOIR":"#b6b0ce", NARRATOR:"#c7c2a8"
  };
  ctx.textAlign = "left"; ctx.fillStyle = colours[speaker] || "#e8d8b8";
  ctx.font = "bold 13px monospace"; ctx.fillText(t(speaker), 190, 424);
  ctx.fillStyle = "#fff"; ctx.font = "19px Georgia";
  visibleLines.forEach((line, index) => ctx.fillText(line, 190, 454 + index * 27));
  if(dialog.choice){
    ctx.fillStyle="rgba(12,17,29,.97)";ctx.fillRect(184,466,570,101);
    ctx.strokeStyle="#c4a36d";ctx.lineWidth=1;ctx.strokeRect(184,466,570,101);
    dialog.choice.options.forEach((option,i)=>{
      const y=488+i*25,selected=i===dialog.choice.selected;
      ctx.fillStyle=selected?"#f2d69b":"#d4d0c6";ctx.font=selected?"bold 14px monospace":"13px monospace";
      ctx.fillText((selected?"▶ ":"  ")+(i+1)+". "+option.label,198,y);
    });
    ctx.fillStyle="#b9a98e";ctx.font="10px monospace";ctx.fillText(getLanguage()==="it"?"↑ / ↓ SCEGLI · Z / INVIO CONFERMA":"↑ / ↓ CHOOSE · Z / ENTER CONFIRM",570,559);
    return;
  }
  const complete = dialog.reveal >= fullText.length;
  ctx.fillStyle = complete ? "#e5d19c" : "#aaa"; ctx.font = "12px Arial";
  ctx.fillText(complete ? "Z / ENTER — CONTINUE" : "Z / ENTER — REVEAL", 575, 558);
  if (pages.length > 1) {
    ctx.textAlign = "right"; ctx.fillStyle = "#c7c2a8";
    ctx.fillText("PAGE " + (dialog.page + 1) + " / " + pages.length, 750, 558);
  }
}
function drawSettings() {
  drawTitle();
  ctx.fillStyle="rgba(3,5,12,.84)";ctx.fillRect(0,0,W,H);
  ctx.fillStyle="rgba(9,12,25,.99)";ctx.fillRect(125,52,550,495);
  ctx.strokeStyle="#c4a36d";ctx.lineWidth=2;ctx.strokeRect(125,52,550,495);
  ctx.strokeStyle="rgba(196,163,109,.28)";ctx.lineWidth=1;ctx.strokeRect(133,60,534,479);
  ctx.textAlign="center";ctx.fillStyle="#f2dfb7";ctx.font="bold 29px Georgia";ctx.fillText(getLanguage()==="it"?"IMPOSTAZIONI":"SETTINGS",400,99);
  ctx.fillStyle="#b9a98e";ctx.font="12px monospace";ctx.fillText("PERSONALIZE YOUR JOURNEY",400,123);

  const languageSelected=settingsSelection===0;
  ctx.fillStyle=languageSelected?"rgba(210,178,121,.19)":"rgba(210,178,121,.09)";
  ctx.fillRect(158,145,484,83);
  ctx.strokeStyle=languageSelected?"#e1bd7d":"rgba(210,178,121,.62)";
  ctx.lineWidth=languageSelected?2:1;ctx.strokeRect(158,145,484,83);
  ctx.textAlign="left";ctx.fillStyle="#ffe4ad";ctx.font="bold 16px monospace";
  ctx.fillText(getLanguage()==="it"?"LINGUA":"LANGUAGE",180,174);
  ctx.textAlign="right";ctx.fillStyle="#fff0cf";ctx.font="bold 18px Georgia";
  ctx.fillText(getLanguage()==="it"?"ITALIANO":"ENGLISH",620,174);
  ctx.textAlign="center";ctx.fillStyle="#d2bd98";ctx.font="11px monospace";
  ctx.fillText("CLICK HERE TO SWITCH  ·  LEFT / RIGHT",400,205);
  ctx.fillText("CLICCA QUI PER CAMBIARE LINGUA",400,219);

  const rows=[
    {label:"MUSIC VOLUME",value:musicVolume,detail:"Background music and melodies"},
    {label:"SOUND EFFECTS",value:effectsVolume,detail:"Dialog blips, footsteps and effects"},
    {label:"ARRANGEMENT LAYERS",value:narratorVolume,detail:"Harmony, bass and answering melodies"}
  ];
  rows.forEach((row,i)=>{
    const y=276+i*65,selected=settingsSelection===i+1;
    if(selected){ctx.fillStyle="rgba(210,178,121,.10)";ctx.fillRect(158,y-27,484,56);ctx.strokeStyle="rgba(210,178,121,.55)";ctx.strokeRect(158,y-27,484,56);}
    ctx.textAlign="left";ctx.fillStyle=selected?"#ffe4ad":"#d8cbb6";ctx.font="bold 12px monospace";ctx.fillText((selected?"›  ":"   ")+row.label,180,y-8);
    ctx.textAlign="right";ctx.fillStyle="#f3dfb8";ctx.font="bold 13px monospace";ctx.fillText(row.value+"%",620,y-8);
    ctx.fillStyle="#302b35";ctx.fillRect(180,y+3,440,7);
    ctx.fillStyle="#d0a967";ctx.fillRect(180,y+3,440*row.value/100,7);
    ctx.fillStyle="#8e8790";ctx.font="9px monospace";ctx.textAlign="left";ctx.fillText(row.detail,180,y+25);
  });
  ctx.textAlign="center";ctx.fillStyle="#e9d8b7";ctx.font="11px monospace";ctx.fillText("UP / DOWN SELECT     LEFT / RIGHT CHANGE",400,490);
  ctx.fillStyle="#f0d7a7";ctx.font="bold 12px monospace";ctx.fillText("ENTER / ESC — BACK TO MENU",400,519);
  ctx.textAlign="left";
}
function drawGameOver() {
  drawBackground();
  ctx.fillStyle = "rgba(5, 4, 12, .88)"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#d86b78"; ctx.font = "bold 46px Georgia";
  ctx.fillText("THE LIGHT HAS FADED", 400, 245);
  ctx.fillStyle = "#e8dfc9"; ctx.font = "19px Georgia";
  ctx.fillText("Your lantern could not hold the darkness back.", 400, 300);
  ctx.fillStyle = "#d7c58f"; ctx.font = "17px Arial";
  ctx.fillText("PRESS ENTER TO RETURN TO THE TITLE", 400, 390);
}

function render() {
  if (state === "loading") drawLoading();
  else if (state === "intro") drawIntro();
  else if (state === "title") drawTitle();
  else if (state === "settings") drawSettings();
  else if (state === "world") drawWorld();
  else if (state === "cutscene") drawCutscene();
  else if (state === "dialog") drawDialog();
  else if (state === "puzzle") drawPuzzle();
  else if (state === "battle") drawBattle();
  else if (state === "pause") drawPause();
  else if (state === "inventory") drawInventory();
  else if (state === "status") drawStatus();
  else if (state === "ending") drawEnding();
  else if (state === "credits") drawCredits();
  else if (state === "gameover") drawGameOver();
}
function loop(timestamp) {
  const dt = Math.min(0.04, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;
  update(dt);
  audioUnlockJustOccurred = false;
  render();
  justPressed.clear();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* Unlock audio on the first ordinary interaction: no need to press M. */
function unlockGameAudio() {
  if (!audioUnlocked) audioUnlockJustOccurred = true;
  audioUnlocked = true;
  // A fresh user gesture is also the retry path if the browser rejected an earlier play().
  prologueAudioLoadFailed = false;
  // Start the MP3 directly inside the first user gesture. During loading it
  // runs muted, then is reset and unmuted exactly when the intro begins.
  if (state === "loading") {
    prologueVideoAudio.muted = true;
    prologueVideoAudio.volume = 0;
  } else {
    prologueVideoAudio.muted = false;
    prologueVideoAudio.volume = musicVolume / 100;
  }
  syncPrologueAudio();
  if (!audioReady()) return;
  const context=audioCtx;
  const resume=context.state==="suspended" ? context.resume() : Promise.resolve();
  Promise.resolve(resume).then(()=>{
    if(!musicEnabled)return;
    musicSceneKey="";musicNextAt=0;
    prologueVideoAudio.volume=musicVolume/100;
    syncPrologueAudio();
    if(!musicTimer)startMusic();
  }).catch(()=>{});
  if(musicEnabled&&!musicTimer)startMusic();
}
canvas.addEventListener("pointerleave",()=>{canvas.style.cursor="default";});
canvas.addEventListener("pointermove",event=>{
  if(state!=="title"&&state!=="settings"){canvas.style.cursor="default";return;}
  canvas.style.cursor="pointer";
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*W/rect.width;
  const y=(event.clientY-rect.top)*H/rect.height;
  if(state==="title"&&x>=52&&x<=378&&y>=321&&y<=540){
    menuSelection=Math.max(0,Math.min(5,Math.floor((y-321)/38)));
  }else if(state==="settings"&&x>=178&&x<=622&&y>=157&&y<=465){
    settingsSelection=y<228?0:Math.max(1,Math.min(3,Math.floor((y-243)/65)+1));
  }else{canvas.style.cursor="default";}
});
canvas.addEventListener("pointerdown", event=>{
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*W/rect.width;
  const y=(event.clientY-rect.top)*H/rect.height;

  // Continue is the only way out of the loading screen.
  if(state==="loading"){
    if(x>=305&&x<=495&&y>=520&&y<=558) beginIntroFromLoading();
    return;
  }

  // Main-menu entries respond to mouse/touch as well as keyboard.
  if(state==="title"){
    if(x>=52&&x<=378&&y>=321&&y<=540){
      const index=Math.max(0,Math.min(5,Math.floor((y-321)/38)));
      menuSelection=index;
      activateTitleMenu(index);
    }
    return;
  }
  if(state==="settings"){
    if(y>=145&&y<=455){
      if(y<=228){settingsSelection=0;selectLanguage(getLanguage()==="it"?"en":"it");}
      else{const index=Math.max(1,Math.min(3,Math.floor((y-243)/65)+1));settingsSelection=index;
        if(x>=180&&x<=620){const value=Math.round(Math.max(0,Math.min(100,(x-180)/440*100)));const current=[musicVolume,effectsVolume,narratorVolume][index-1];changeAudioVolume(index-1,value-current);}
      }
    }else if(x>=125&&x<=675&&y>=475&&y<=545){state=settingsReturnState;}
    return;
  }
  // The first later click only unlocks browser audio; it must never also skip the intro.
  if(state==="intro"&&audioUnlocked&&introAge>3&&x>560&&y>535){introSkipRequested=true;return;}
  if(state==="dialog"&&dialog?.choice){
    if(y>=470&&y<=555){
      const index=Math.max(0,Math.min(dialog.choice.options.length-1,Math.floor((y-477)/25)));
      dialog.choice.selected=index;chooseDialogOption(index);
    }
    return;
  }
    if(state==="cutscene"){if(x>555&&y<48)cutsceneSkipRequested=true;else if(y>=438)cutsceneAdvanceRequested=true;}
});
window.addEventListener("pointerdown", () => { if(state!=="loading") unlockGameAudio(); }, {passive:true});
window.addEventListener("keydown", () => { if(state!=="loading") unlockGameAudio(); });
