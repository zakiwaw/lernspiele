"use strict";
/* =====================================================================
   Superhelden Mathe – Plus & Minus (kombinierte App)
   Vanilla-Neubau, Verhalten treu nach der Plus-App (Emergent-Build).
   Vier Modi: + bis 10, + bis 20, − bis 10, − bis 20, je 10 Aufgaben.
   Ablauf pro Aufgabe: 1. Klick = zweiter Teil erscheint,
   2. Klick = Antwort + Lob, 3. Klick = nächste Aufgabe.
   Keine Analytics, kein Tracking.
   ===================================================================== */

// ---------------- Daten ----------------
var WORDS = ["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun","zehn",
  "elf","zwölf","dreizehn","vierzehn","fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn","zwanzig"];
var PRAISE = ["Super!","Toll gemacht!","Klasse!","Spitze!","Prima!"];
// Belohnungs-Pool (alles in ./audio/reward/): Bei jeder richtigen Antwort
// (2. Klick) und auf der Endfolie spielt die App ZUFÄLLIG einen Eintrag.
// Gesprochene Sätze: Fish Audio, Stimme „Epic Game Announcer" (tief,
// heldenhaft, deutsch). Effekte: freie Sounds von Freesound (alle CC0),
// leise bis mittel, damit es Spaß macht, aber nicht erschreckt.
var REWARD_VOICES = ["Super!","Stark gemacht!","Du bist ein Held!","Weiter so, Held!",
  "Richtig, super gemacht!","Wow, klasse!","Du bist unschlagbar!","Mega!","Toll gemacht!",
  "Du rockst!","Genial!","Perfekt!","Spitze!","Du bist ein Superheld!","Bärenstark!",
  "Fantastisch!","Juhu, richtig!","Stark, Noah!","Klasse, weiter so!","Weiter so, Superheld!",
  "Yeah!","Juhu!","Woohoo!","Ja, geschafft!"];
var REWARD_EFFECTS = [
  { file:"fanfare-applause.mp3", vol:0.4 },
  { file:"crowd-cheer.mp3", vol:0.45 },
  { file:"cheers-yays.mp3", vol:0.45 },
  { file:"lion-roar.mp3", vol:0.4 },
  { file:"lion-growl.mp3", vol:0.45 },
  { file:"monster-roar.mp3", vol:0.4 },
  { file:"whoosh-impact.mp3", vol:0.4 },
  { file:"win-jingle.mp3", vol:0.45 }
];
var COMIC = ["BAM!","POW!","WOW!","ZACK!","BUMM!"];
var END_TEXT = "Juhu! Du bist ein Mathe-Superheld!";
var HEROES = [
  { id:"blitz",  name:"Blitz-Boy",   img:"./heroes/blitz.png",  color:"#FF3344" },
  { id:"sterni", name:"Stella Stern",img:"./heroes/sterni.png", color:"#0088FF" },
  { id:"gruen",  name:"Grün-Riese",  img:"./heroes/gruen.png",  color:"#7BC74D" },
  { id:"donner", name:"Donner-Max",  img:"./heroes/donner.png", color:"#FFD200" }
];
// Vier Modi: Plus oben, Minus unten (2x2 auf der Startseite).
var MODES = [
  { id:"plus10",  op:"plus",  level:10, label:"bis 10", sign:"+", cls:"lvl-yellow" },
  { id:"plus20",  op:"plus",  level:20, label:"bis 20", sign:"+", cls:"lvl-red" },
  { id:"minus10", op:"minus", level:10, label:"bis 10", sign:"\u2212", cls:"lvl-blue" },
  { id:"minus20", op:"minus", level:20, label:"bis 20", sign:"\u2212", cls:"lvl-green" }
];
var CONFETTI_COLORS = ["#FFC93C","#FF8A5B","#7EC4CF","#9BD770","#FFB347","#FFF6E5"];
var MINUS = "\u2212"; // −
var STAR = "\u2605";  // ★
var HO = Math.floor(10 * Math.random());

// ---------------- Helfer ----------------
function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
function taskText(t){
  return state.op === "plus"
    ? cap(WORDS[t.a]) + " plus " + WORDS[t.b] + "?"
    : cap(WORDS[t.a]) + " minus " + WORDS[t.b] + "?";
}
function resultText(t){ return cap(WORDS[t.c]) + "!"; }
function slug(s){
  return s.toLowerCase()
    .replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss")
    .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
}
function audioUrl(text){ return "./audio/" + slug(text) + ".mp3"; }
function rewardUrl(text){ return "./audio/reward/" + slug(text) + ".mp3"; }
function shuffle(arr){
  var t = arr.slice();
  for(var n = t.length - 1; n > 0; n--){
    var e = Math.floor(Math.random() * (n + 1));
    var tmp = t[n]; t[n] = t[e]; t[e] = tmp;
  }
  return t;
}
// Aufgaben, exakt wie in den Original-Audios belegt:
// Plus bis 10: Summen 3..10, Summanden je >= 1 (1+1=2 ausgeschlossen).
// Plus bis 20: Summen 11..20, Summanden je >= 2 (kein 1+x mit x >= 10).
// Minus bis 10: Minuend 3..10, Subtrahend 1..Minuend.
// Minus bis 20: Minuend 11..20, Subtrahend 2..Minuend.
// Ergebnis nie negativ.
function genTasks(mode){
  var t = [];
  var a, b, s;
  if(mode.op === "plus"){
    if(mode.level === 10){
      for(s = 3; s <= 10; s++) for(a = 1; a < s; a++) t.push({ a:a, b:s - a, c:s });
    } else {
      for(s = 11; s <= 20; s++) for(a = 2; a <= s - 2; a++) t.push({ a:a, b:s - a, c:s });
    }
  } else {
    if(mode.level === 10){
      for(a = 3; a <= 10; a++) for(b = 1; b <= a; b++) t.push({ a:a, b:b, c:a - b });
    } else {
      for(a = 11; a <= 20; a++) for(b = 2; b <= a; b++) t.push({ a:a, b:b, c:a - b });
    }
  }
  return shuffle(t).slice(0, 10);
}

// ---------------- Audio (MP3-Dateien) ----------------
var epoch = 0, currentAudio = null, effectAudio = null;
function stopEffect(){
  if(effectAudio){ try{ effectAudio.pause(); }catch(e){} effectAudio = null; }
}
function stopAudio(){
  epoch++;
  if(currentAudio){ try{ currentAudio.pause(); }catch(e){} currentAudio = null; }
  stopEffect();
}
// Effekt-Sound aus dem Belohnungs-Pool (Freesound, CC0), leise bis mittel.
// Lange Dateien (Applaus, Gebrüll, Jubel) werden nach 3,5 s gestoppt,
// damit es kurz und fröhlich bleibt.
function playEffectFile(file, vol){
  return new Promise(function(res){
    var a = new Audio("./audio/reward/" + file);
    var done = false;
    function fin(){ if(!done){ done = true; if(effectAudio === a) effectAudio = null; res(); } }
    try{ a.volume = vol; }catch(e){}
    effectAudio = a;
    a.onended = a.onerror = a.onpause = fin;
    try{
      var p = a.play();
      if(p && p.catch) p.catch(function(){ fin(); });
    }catch(e){ fin(); return; }
    setTimeout(function(){
      if(effectAudio === a){ try{ a.pause(); }catch(e){} }
    }, 3500);
  });
}
function playFile(text){
  return new Promise(function(res){
    var a = new Audio(audioUrl(text));
    currentAudio = a;
    a.onended = a.onerror = a.onpause = function(){ res(); };
    try{ var p = a.play(); if(p && p.catch) p.catch(function(){ res(); }); }
    catch(e){ res(); }
  });
}
async function playSeq(texts){
  stopAudio();
  var e = epoch;
  for(var i = 0; i < texts.length; i++){
    if(e !== epoch) return;
    await playFile(texts[i]);
  }
}
function playRewardFile(text){
  return new Promise(function(res){
    var a = new Audio(rewardUrl(text));
    currentAudio = a;
    a.onended = a.onerror = a.onpause = function(){ res(); };
    try{ var p = a.play(); if(p && p.catch) p.catch(function(){ res(); }); }
    catch(e){ res(); }
  });
}
// Ein zufälliger Eintrag aus dem Belohnungs-Pool: gesprochener Satz oder
// Effekt-Sound. Effekte laufen allein (nicht unter der Stimme), damit die
// Stimme immer klar verständlich bleibt.
function playRandomReward(){
  var total = REWARD_VOICES.length + REWARD_EFFECTS.length;
  var pick = Math.floor(Math.random() * total);
  if(pick < REWARD_VOICES.length) return playRewardFile(REWARD_VOICES[pick]);
  var fx = REWARD_EFFECTS[pick - REWARD_VOICES.length];
  return playEffectFile(fx.file, fx.vol);
}
// Spielt die Texte der Reihe nach und danach (nur bei aufgedeckter Antwort
// bzw. auf der Endfolie) einen zufälligen Belohnungs-Sound aus dem Pool.
// Abbruch über epoch, wie bei playSeq: ein neuer Klick stoppt die Kette.
async function playSeqWithReward(texts, wantReward){
  stopAudio();
  var e = epoch;
  for(var i = 0; i < texts.length; i++){
    if(e !== epoch) return;
    await playFile(texts[i]);
  }
  if(!wantReward || e !== epoch) return;
  if(state.screen !== "deck" && state.screen !== "end") return;
  await playRandomReward();
}

// ---------------- Synthese-Sounds (Web Audio) ----------------
var actx = null;
function audioCtx(){
  if(!actx){
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    actx = new AC();
  }
  if(actx.state === "suspended") actx.resume();
  return actx;
}
function tone(freq, dur, opts){
  opts = opts || {};
  var ctx = audioCtx();
  if(!ctx) return;
  var type = opts.type || "sine";
  var start = opts.start || 0;
  var gainV = (opts.gain === undefined) ? 0.12 : opts.gain;
  var to = opts.to;
  var o = ctx.currentTime + start;
  var u = ctx.createOscillator(), s = ctx.createGain();
  u.type = type;
  u.frequency.setValueAtTime(freq, o);
  if(to) u.frequency.exponentialRampToValueAtTime(to, o + dur);
  s.gain.setValueAtTime(gainV, o);
  s.gain.exponentialRampToValueAtTime(0.0001, o + dur);
  u.connect(s); s.connect(ctx.destination);
  u.start(o); u.stop(o + dur + 0.02);
}
function swoosh(){ tone(300, 0.35, { type:"sawtooth", to:1400, gain:0.05 }); }
function chime(){
  tone(160, 0.3, { type:"square", to:50, gain:0.2 });
  [523,659,784,1047].forEach(function(f,i){ tone(f, 0.2, { type:"triangle", start:0.12 + 0.08*i, gain:0.12 }); });
}
function fanfare(){
  [392,523,659,784,1047].forEach(function(f,i){ tone(f, 0.4, { type:"square", start:0.13*i, gain:0.07 }); });
}

// ---------------- SVG-Helfer ----------------
function svgIcon(paths, cls, strokeWidth, fill){
  var inner = paths.map(function(d){ return '<path d="' + d + '"/>'; }).join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="' +
    (fill || "none") + '" stroke="currentColor" stroke-width="' + (strokeWidth || 2) +
    '" stroke-linecap="round" stroke-linejoin="round" class="' + cls + '" aria-hidden="true">' + inner + "</svg>";
}
var ICON_ZAP = ["M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"];
var ICON_STAR = ["M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"];
var ICON_ROTATE = ["M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8","M3 3v5h5"];
var ICON_HOME = ["M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8","M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"];
var ICON_CHEVRON_L = ["m15 18-6-6 6-6"];
var ICON_CHEVRON_R = ["m9 18 6-6-6-6"];
var ICON_VOLUME = ["M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z","M16 9a5 5 0 0 1 0 6","M19.364 18.364a9 9 0 0 0 0-12.728"];
var ICON_MAXIMIZE = ["M8 3H5a2 2 0 0 0-2 2v3","M21 8V5a2 2 0 0 0-2-2h-3","M3 16v3a2 2 0 0 0 2 2h3","M16 21h3a2 2 0 0 0 2-2v-3"];

// Sternen-Burst (Polygon), wie im Plus-Build
function starburst(n, fill, cls){
  var pts = [];
  for(var k = 0; k < 2 * n; k++){
    var r = (k % 2 === 0) ? 49 : 34;
    var ang = Math.PI * k / n - Math.PI / 2;
    pts.push((50 + r * Math.cos(ang)).toFixed(2) + "," + (50 + r * Math.sin(ang)).toFixed(2));
  }
  return '<svg viewBox="0 0 100 100" class="' + cls + '" aria-hidden="true"><polygon points="' +
    pts.join(" ") + '" fill="' + fill + '" stroke="#181829" stroke-width="2.5" stroke-linejoin="round"/></svg>';
}
function tokenHTML(kind, order){
  var icon = kind === "a"
    ? svgIcon(ICON_ZAP, "token-icon", 1.5, "currentColor")
    : svgIcon(ICON_STAR, "token-icon", 1.5, "currentColor");
  return '<div class="token token-' + kind + '" style="animation-delay:' + (110 * order) + 'ms">' + icon + "</div>";
}
function confettiHTML(count){
  var html = '<div class="confetti" data-testid="confetti" aria-hidden="true">';
  for(var i = 0; i < count; i++){
    var left = 100 * Math.random();
    var delay = 0.6 * Math.random();
    var dur = 1.8 + 1.6 * Math.random();
    var color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    var star = i % 3 === 0;
    var size = 1 + 1.4 * Math.random();
    var drift = 20 * (Math.random() - 0.5);
    html += '<span class="' + (star ? "confetti-star" : "confetti-bit") + '" style="left:' + left.toFixed(2) +
      '%;animation-delay:' + delay.toFixed(2) + 's;animation-duration:' + dur.toFixed(2) +
      's;--c:' + color + ';--s:' + size.toFixed(2) + 'cqw;--d:' + drift.toFixed(2) + 'cqw"></span>';
  }
  return html + "</div>";
}

// ---------------- Zustand ----------------
var state = {
  screen: "start",   // start | deck | end
  mode: "plus10",
  op: "plus",
  level: 10,
  selected: "plus10",
  tasks: [],
  idx: 0,
  revealed: false,
  showB: false,
  tap: [],       // Minus-Wegtipp: true = Objekt weggetippt (je Minuend-Objekt)
  tapOrder: []   // Stack der weggetippten Indizes (Reihenfolge, für Zurück)
};
var audioTimer = null;
var root = document.getElementById("root");

function modeById(id){
  for(var i = 0; i < MODES.length; i++) if(MODES[i].id === id) return MODES[i];
  return MODES[0];
}
function audioFor(){
  if(state.screen === "end") return [END_TEXT];
  if(state.screen !== "deck") return [];
  var t = state.tasks[state.idx];
  if(!t) return [];
  return state.revealed ? [resultText(t), PRAISE[state.idx % PRAISE.length]] : [taskText(t)];
}
function scheduleAudio(){
  clearTimeout(audioTimer);
  stopAudio();
  if(state.screen !== "deck" && state.screen !== "end") return;
  var delay = (state.screen !== "deck" || state.idx !== 0 || state.revealed) ? 450 : 1200;
  // Belohnung nur, wenn die Antwort aufgedeckt ist oder die Runde geschafft ist.
  var wantReward = (state.screen === "end") || (state.screen === "deck" && state.revealed);
  audioTimer = setTimeout(function(){ playSeqWithReward(audioFor(), wantReward); }, delay);
}

// ---------------- Aktionen ----------------
function startLevel(modeId){
  var mode = modeById(modeId);
  state.mode = mode.id;
  state.op = mode.op;
  state.level = mode.level;
  state.selected = mode.id;
  var tasks = genTasks(mode);
  // Audios vorladen (wie Plus-App)
  tasks.forEach(function(t){
    [taskText(t), resultText(t)].forEach(function(txt){
      var a = new Audio(); a.preload = "auto"; a.src = audioUrl(txt);
    });
  });
  PRAISE.concat([END_TEXT]).forEach(function(txt){
    var a = new Audio(); a.preload = "auto"; a.src = audioUrl(txt);
  });
  REWARD_VOICES.forEach(function(txt){
    var a = new Audio(); a.preload = "auto"; a.src = rewardUrl(txt);
  });
  REWARD_EFFECTS.forEach(function(fx){
    var a = new Audio(); a.preload = "auto"; a.src = "./audio/reward/" + fx.file;
  });
  swoosh();
  state.tasks = tasks;
  state.idx = 0;
  state.revealed = false;
  state.showB = false;
  resetTap();
  state.screen = "deck";
  playSeq(["Los geht's!"]);
  render();
}
function goHome(){
  stopAudio();
  state.screen = "start";
  render();
}
function next(){
  if(state.screen === "start"){ startLevel(state.selected); return; }
  if(state.screen !== "deck") return;
  if(state.showB){
    if(state.revealed){
      if(state.idx + 1 < state.tasks.length){
        swoosh();
        state.idx++;
        state.revealed = false;
        state.showB = false;
        resetTap();
        render();
      } else {
        fanfare();
        state.screen = "end";
        render();
      }
    } else {
      // Minus: erst die richtige Anzahl weg tippen, dann Antwort aufdecken.
      if(state.op === "minus" && !tapDone()){
        pulseTapHint();
        return;
      }
      chime();
      state.revealed = true;
      updateStage();
    }
  } else {
    swoosh();
    state.showB = true;
    updateStage();
  }
}
function back(){
  if(state.screen === "end"){
    state.screen = "deck";
    state.showB = true;
    state.revealed = true;
    render();
    return;
  }
  if(state.screen !== "deck") return;
  if(state.revealed){ state.revealed = false; updateStage(); }
  else if(state.showB){
    // Minus-Wegtipp: Zurück holt das zuletzt weggetippte Objekt zurück.
    if(state.op === "minus" && tapCount() > 0){ restoreLastTap(); return; }
    state.showB = false; updateStage();
  }
  else if(state.idx > 0){
    state.idx--;
    if(state.op === "minus") setTapRevealed();
    state.showB = true;
    state.revealed = true;
    render();
  }
  else goHome();
}
function repeat(){ playSeq(audioFor()); }
function toggleFullscreen(){
  if(document.fullscreenElement){
    if(document.exitFullscreen) document.exitFullscreen();
  } else if(document.documentElement.requestFullscreen){
    document.documentElement.requestFullscreen().catch(function(){});
  }
}

// ---------------- Ansichten ----------------
function startSlideHTML(){
  var heroes = HEROES.map(function(h, i){
    return '<img src="' + h.img + '" alt="' + h.name + '" class="start-hero" style="animation-delay:' +
      (0.2 + 0.25 * i).toFixed(2) + 's, ' + (1.2 + 0.3 * i).toFixed(2) + 's" data-testid="start-hero-' + h.id + '"/>';
  }).join("");
  var levels = MODES.map(function(m){
    return '<button data-testid="level-btn-' + m.id + '" class="level-btn ' + m.cls +
      (state.selected === m.id ? " level-selected" : "") + '" data-mode="' + m.id + '">' +
      '<span class="level-plus">' + m.sign + '</span><span>' + m.label + "</span></button>";
  }).join("");
  return '<div class="slide start-slide" data-testid="start-slide">' +
    '<div class="sunburst" aria-hidden="true"></div>' +
    '<h1 class="title" data-testid="start-title"><span class="title-top">SUPERHELDEN</span>' +
    '<span class="title-bottom">MATHE</span></h1>' +
    '<div class="start-heroes">' + heroes + "</div>" +
    '<div class="levels">' + levels + "</div>" +
    '<div class="sound-credit" data-testid="sound-credit">Sound: Freesound (CC0)</div>' +
    "</div>";
}

// Zehnerfeld, Stufe 1 und 2:
// Plus: Stufe 1 zeigt Summand 1 als rote Blitze; Stufe 2 (showB) hängt
// Summand 2 als blaue Sterne hinten dran.
// Minus: Stufe 1 zeigt den ganzen Minuenden als rote Blitze; Stufe 2
// (showB) färbt die letzten b Plättchen blau (der Teil, der weggenommen wird).
function slotKind(offset, i, a, b, showB){
  var o = offset + i;
  if(state.op === "plus"){
    if(o < a) return "a";
    if(showB && o < a + b) return "b";
    return null;
  }
  if(showB){
    if(o < a - b) return "a";
    if(o < a) return "b";
    return null;
  }
  return o < a ? "a" : null;
}
function frameHTML(offset, a, b, revealed, showB){
  var html = '<div class="frame">';
  for(var i = 0; i < 10; i++){
    var kind = slotKind(offset, i, a, b, showB);
    var cls = "slot" + (revealed && kind ? " slot-gold" : "") + (showB ? " slot-show" : "");
    html += '<div class="' + cls + '" data-testid="frame-slot-' + (offset + i + 1) +
      '" data-filled="' + (kind || "none") + '">' +
      (kind ? tokenHTML(kind, kind === "a" ? offset + i : offset + i + 3) : "") + "</div>";
  }
  return html + "</div>";
}
function framesHTML(level, a, b, revealed, showB){
  var cls = "frames " + (level === 20 ? "frames-20" : "frames-10");
  var html = '<div class="' + cls + '" data-testid="ten-frame">' + frameHTML(0, a, b, revealed, showB);
  if(level === 20) html += frameHTML(10, a, b, revealed, showB);
  return html + "</div>";
}

// ---------------- Minus-Wegtipp (nur Minus-Modi) ----------------
// Nach dem 1. Klick zeigt die Aufgabe große Sterne (Minuend). Noah tippt
// so viele weg, wie der Subtrahend sagt. Erst bei genau der richtigen
// Anzahl ist der Schritt geschafft, dann geht der normale Ablauf weiter
// (Antwort aufdecken -> Belohnung -> nächste Aufgabe).
var TAP_COLORS = ["#FF3344", "#0088FF", "#7BC74D", "#FFD200"]; // Heldenfarben
var TAP_ANIMS = ["tap-anim-fly", "tap-anim-pop", "tap-anim-spin"];
function tapActive(){
  return state.screen === "deck" && state.op === "minus" && state.showB && !state.revealed;
}
function tapCount(){
  var n = 0;
  for(var i = 0; i < state.tap.length; i++) if(state.tap[i]) n++;
  return n;
}
function tapDone(){
  var t = state.tasks[state.idx];
  return !!(t && tapCount() === t.b);
}
function resetTap(){
  var t = state.tasks[state.idx];
  var n = t ? t.a : 0;
  state.tap = [];
  for(var i = 0; i < n; i++) state.tap.push(false);
  state.tapOrder = [];
}
// Tipp-Zustand für eine bereits aufgedeckte Minus-Aufgabe (z. B. beim
// Zurückblättern): die letzten b Objekte sind weg, der Rest bleibt.
function setTapRevealed(){
  var t = state.tasks[state.idx];
  if(!t) return;
  state.tap = [];
  state.tapOrder = [];
  for(var i = 0; i < t.a; i++){
    var weg = i >= t.a - t.b;
    state.tap.push(weg);
    if(weg) state.tapOrder.push(i);
  }
}
function tapHintText(){
  var t = state.tasks[state.idx];
  if(!t) return "";
  var c = tapCount();
  if(state.revealed) return "Übrig: " + (t.a - t.b) + "!";
  if(c === t.b) return "Geschafft! " + (t.a - t.b) + " bleiben übrig.";
  if(c > t.b) return "Ups, zu viele! Tippe eins zurück.";
  if(c === 0) return "Tippe " + t.b + " weg!";
  return "Noch " + (t.b - c) + " weg tippen!";
}
function tapAreaHTML(){
  var t = state.tasks[state.idx];
  if(!t) return "";
  var size = t.a <= 6 ? "9cqw" : "6cqw";
  var objs = "";
  for(var i = 0; i < t.a; i++){
    var tapped = !!state.tap[i];
    objs += '<button type="button" class="tap-obj ' + TAP_ANIMS[i % TAP_ANIMS.length] +
      (tapped ? " tapped" : "") + '" data-testid="tap-obj-' + (i + 1) + '" data-tap="' + i +
      '" data-tapped="' + (tapped ? "1" : "0") + '" style="--tap-size:' + size +
      '" aria-label="Objekt ' + (i + 1) + '">' +
      starburst(12, TAP_COLORS[i % TAP_COLORS.length], "tap-star") + "</button>";
  }
  return '<div class="tap-area' + (tapDone() ? " tap-done" : "") + (state.revealed ? " tap-locked" : "") +
    '" data-testid="tap-area">' +
    '<div class="tap-hint-row"><div class="tap-hint" data-testid="tap-hint">' + tapHintText() + "</div>" +
    '<button type="button" class="tap-back-btn" data-testid="tap-back-btn">' +
    svgIcon(ICON_ROTATE, "tap-back-icon", 3) + "<span>Zurück</span></button></div>" +
    '<div class="tap-objects">' + objs + "</div>" +
    "</div>";
}
function updateTapHint(){
  var area = root.querySelector(".tap-area");
  if(!area) return;
  var hint = area.querySelector(".tap-hint");
  if(hint) hint.textContent = tapHintText();
  area.classList.toggle("tap-done", tapDone());
}
function updateTapArea(){
  var slide = root.querySelector(".slide");
  if(!slide) return;
  var main = slide.querySelector(".task-main");
  if(!main) return;
  var old = slide.querySelector(".tap-area");
  var want = state.screen === "deck" && state.op === "minus" && state.showB;
  if(!want){ if(old) old.remove(); return; }
  if(!old){
    main.insertAdjacentHTML("beforeend", tapAreaHTML());
    bindTapArea();
    return;
  }
  old.classList.toggle("tap-done", tapDone());
  old.classList.toggle("tap-locked", state.revealed);
  updateTapHint();
  // Objekte mit dem Zustand abgleichen (ohne Animation neu zu starten)
  old.querySelectorAll(".tap-obj").forEach(function(btn){
    var i = parseInt(btn.getAttribute("data-tap"), 10);
    var tapped = !!state.tap[i];
    btn.classList.toggle("tapped", tapped);
    btn.setAttribute("data-tapped", tapped ? "1" : "0");
  });
}
function bindTapArea(){
  root.querySelectorAll(".tap-obj").forEach(function(btn){
    btn.addEventListener("click", function(e){
      e.stopPropagation();
      tapObject(parseInt(btn.getAttribute("data-tap"), 10), btn);
    });
  });
  var backBtn = root.querySelector('[data-testid="tap-back-btn"]');
  if(backBtn) backBtn.addEventListener("click", function(e){
    e.stopPropagation();
    restoreLastTap();
  });
}
function tapObject(i, btn){
  if(!tapActive()) return;
  var t = state.tasks[state.idx];
  if(!t || i < 0 || i >= t.a) return;
  if(!state.tap[i]){
    state.tap[i] = true;
    state.tapOrder.push(i);
    btn.classList.add("tapping");
    btn.setAttribute("data-tapped", "1");
    if(btn._tapTimer) clearTimeout(btn._tapTimer);
    btn._tapTimer = setTimeout(function(){
      btn.classList.remove("tapping");
      btn.classList.add("tapped");
      btn._tapTimer = null;
    }, 600);
    if(tapCount() === t.b) chime();
  } else {
    state.tap[i] = false;
    var k = state.tapOrder.indexOf(i);
    if(k !== -1) state.tapOrder.splice(k, 1);
    if(btn._tapTimer){ clearTimeout(btn._tapTimer); btn._tapTimer = null; }
    btn.classList.remove("tapped", "tapping");
    btn.classList.add("tap-back");
    btn.setAttribute("data-tapped", "0");
    setTimeout(function(){ btn.classList.remove("tap-back"); }, 380);
  }
  updateTapHint();
}
function restoreLastTap(){
  if(!tapActive()) return;
  var i = state.tapOrder[state.tapOrder.length - 1];
  if(i === undefined) return;
  var btn = root.querySelector('[data-testid="tap-obj-' + (i + 1) + '"]');
  if(btn){ tapObject(i, btn); return; }
  state.tap[i] = false;
  state.tapOrder.pop();
  updateTapArea();
}
function pulseTapHint(){
  var hint = root.querySelector(".tap-hint");
  if(!hint) return;
  hint.classList.remove("tap-pulse");
  void hint.offsetWidth;
  hint.classList.add("tap-pulse");
}
function taskSlideHTML(){
  var r = state.idx;
  var t = state.tasks[r];
  var hero = HEROES[r % HEROES.length];
  var odd = r % 2 === 1;
  var imgSrc = (hero.id === "gruen" && state.revealed)
    ? "./hulk/hulk-" + (((HO + r) % 10) + 1) + ".png"
    : hero.img;
  var stars = "";
  for(var i = 0; i < state.tasks.length; i++){
    stars += '<span class="pstar' + (i < r ? " pstar-done" : "") + (i === r ? " pstar-now" : "") + '">' + STAR + "</span>";
  }
  var sign = state.op === "plus" ? "+" : MINUS;
  var answerBox = state.revealed
    ? '<span class="answer" data-testid="answer">' + starburst(14, "#FFD200", "answer-burst") +
      '<span class="answer-num">' + t.c + "</span></span>"
    : '<span class="question" data-testid="answer-question">?</span>';
  var comic = state.revealed
    ? '<div class="comic-word" data-testid="comic-word">' + starburst(11, "#FF3344", "comic-word-bg") +
      "<span>" + COMIC[r % COMIC.length] + "</span></div>"
    : "";
  var confetti = state.revealed ? confettiHTML(70) : "";
  return '<div class="slide" data-testid="task-slide-' + (r + 1) + '">' +
    '<div class="progress-stars" data-testid="slide-progress">' + stars + "</div>" +
    '<div class="slide-number" data-testid="slide-number">' + (r + 1) + "</div>" +
    '<img src="' + imgSrc + '" alt="' + hero.name + '" data-testid="task-hero" class="task-hero hero-' + hero.id +
    (odd ? " fly-right" : " fly-left") + (state.revealed ? " hero-cheer" : "") + '"/>' +
    '<div class="task-main">' +
      '<div class="equation" data-testid="task-equation">' +
        '<span class="num num-a" data-testid="addend-a">' + t.a + "</span>" +
        '<span class="sign">' + sign + "</span>" +
        '<span class="num num-b" data-testid="addend-b">' + t.b + "</span>" +
        '<span class="sign">=</span>' +
        '<span class="answer-box">' + answerBox + "</span>" +
      "</div>" +
      framesHTML(state.level, t.a, t.b, state.revealed, state.showB) +
      ((state.op === "minus" && state.showB) ? tapAreaHTML() : "") +
    "</div>" +
    comic + confetti +
    "</div>";
}
function endSlideHTML(){
  var picks = [HEROES[0], HEROES[2], HEROES[3]];
  var heroes = picks.map(function(h, i){
    var src = (h.id === "gruen") ? "./hulk/hulk-" + (((HO + 8) % 10) + 1) + ".png" : h.img;
    return '<img src="' + src + '" alt="' + h.name + '" class="end-hero" style="animation-delay:' + (0.2 * i).toFixed(1) + 's"/>';
  }).join("");
  return '<div class="slide end-slide" data-testid="end-slide">' +
    '<div class="sunburst" aria-hidden="true"></div>' +
    confettiHTML(120) +
    '<div class="medal" data-testid="reward-medal">' + starburst(16, "#FFD200", "medal-burst") +
    '<div class="medal-face">' + STAR + "</div></div>" +
    '<div class="end-title" data-testid="end-title">SUPER!</div>' +
    '<div class="end-heroes">' + heroes + "</div>" +
    '<div class="end-buttons">' +
      '<button data-testid="end-restart-btn" class="end-btn lvl-yellow">' + svgIcon(ICON_ROTATE, "end-btn-icon", 3) + "</button>" +
      '<button data-testid="end-home-btn" class="end-btn lvl-blue">' + svgIcon(ICON_HOME, "end-btn-icon", 3) + "</button>" +
    "</div>" +
    "</div>";
}
function controlsHTML(){
  return '<div class="controls" data-testid="slide-controls">' +
    '<button data-testid="prev-slide-btn" title="Zurück (←)" class="ctrl-btn">' + svgIcon(ICON_CHEVRON_L, "", 3) + "</button>" +
    '<button data-testid="repeat-voice-btn" title="Nochmal hören (R)" class="ctrl-btn">' + svgIcon(ICON_VOLUME, "", 3) + "</button>" +
    '<button data-testid="fullscreen-btn" title="Vollbild (F)" class="ctrl-btn">' + svgIcon(ICON_MAXIMIZE, "", 3) + "</button>" +
    '<button data-testid="next-slide-btn" title="Weiter (→)" class="ctrl-btn">' + svgIcon(ICON_CHEVRON_R, "", 3) + "</button>" +
    "</div>";
}

// ---------------- Stufen-Update (ohne Neuaufbau, damit Animationen nicht neu starten) ----------------
function updateStage(){
  var slide = root.querySelector(".slide");
  if(!slide) return;
  var t = state.tasks[state.idx];
  // Gleichung: Antwortfeld
  var box = slide.querySelector(".answer-box");
  if(box){
    box.innerHTML = state.revealed
      ? '<span class="answer" data-testid="answer">' + starburst(14, "#FFD200", "answer-burst") +
        '<span class="answer-num">' + t.c + "</span></span>"
      : '<span class="question" data-testid="answer-question">?</span>';
  }
  // Zehnerfeld: zweiten Teil einblenden / umfärben
  slide.querySelectorAll(".frame").forEach(function(frame, fi){
    var offset = fi * 10;
    frame.querySelectorAll(".slot").forEach(function(slot, i){
      var kind = slotKind(offset, i, t.a, t.b, state.showB);
      slot.setAttribute("data-filled", kind || "none");
      slot.classList.toggle("slot-gold", !!(state.revealed && kind));
      slot.classList.toggle("slot-show", state.showB);
      var cur = slot.querySelector(".token");
      var curKind = cur ? (cur.classList.contains("token-b") ? "b" : "a") : null;
      if(kind !== curKind){
        slot.innerHTML = kind ? tokenHTML(kind, kind === "a" ? offset + i : offset + i + 3) : "";
      }
    });
  });
  // Held: Jubel + ggf. Hulk-Bild
  var heroImg = slide.querySelector(".task-hero");
  if(heroImg){
    var hero = HEROES[state.idx % HEROES.length];
    heroImg.classList.toggle("hero-cheer", state.revealed);
    heroImg.src = (hero.id === "gruen" && state.revealed)
      ? "./hulk/hulk-" + (((HO + state.idx) % 10) + 1) + ".png"
      : hero.img;
  }
  // Comic-Wort + Konfetti bei Antwort
  var oldComic = slide.querySelector(".comic-word");
  if(oldComic) oldComic.remove();
  var oldConf = slide.querySelector(".confetti");
  if(oldConf) oldConf.remove();
  if(state.revealed){
    slide.insertAdjacentHTML("beforeend",
      '<div class="comic-word" data-testid="comic-word">' + starburst(11, "#FF3344", "comic-word-bg") +
      "<span>" + COMIC[state.idx % COMIC.length] + "</span></div>" + confettiHTML(70));
  }
  // Minus-Wegtipp-Bereich einblenden / aktualisieren / sperren
  updateTapArea();
  scheduleAudio();
}

// ---------------- Render ----------------
function render(){
  var html = "";
  if(state.screen === "start") html = startSlideHTML();
  else if(state.screen === "deck" && state.tasks.length > 0) html = taskSlideHTML();
  else if(state.screen === "end") html = endSlideHTML();
  if(state.screen !== "start") html += controlsHTML();
  root.innerHTML = '<div class="stage-wrap" data-testid="stage-wrap"><div class="stage" data-testid="stage">' + html + "</div></div>";

  var stage = root.querySelector(".stage");
  stage.addEventListener("click", function(){
    if(state.screen !== "end") next();
  });
  // Start: Modus wählen / starten
  root.querySelectorAll(".level-btn").forEach(function(btn){
    var modeId = btn.getAttribute("data-mode");
    btn.addEventListener("mouseenter", function(){
      if(state.selected !== modeId){
        state.selected = modeId;
        root.querySelectorAll(".level-btn").forEach(function(b){
          b.classList.toggle("level-selected", b.getAttribute("data-mode") === modeId);
        });
      }
    });
    btn.addEventListener("click", function(e){
      e.stopPropagation();
      startLevel(modeId);
    });
  });
  // Ende: neu starten / nach Hause
  var restartBtn = root.querySelector('[data-testid="end-restart-btn"]');
  if(restartBtn) restartBtn.addEventListener("click", function(e){
    e.stopPropagation(); HO = (HO + 3) % 10; startLevel(state.mode);
  });
  var homeBtn = root.querySelector('[data-testid="end-home-btn"]');
  if(homeBtn) homeBtn.addEventListener("click", function(e){
    e.stopPropagation(); HO = (HO + 3) % 10; goHome();
  });
  // Steuerung
  function bindCtrl(testid, fn){
    var b = root.querySelector('[data-testid="' + testid + '"]');
    if(b) b.addEventListener("click", function(e){ e.stopPropagation(); fn(); });
  }
  bindCtrl("prev-slide-btn", back);
  bindCtrl("repeat-voice-btn", repeat);
  bindCtrl("fullscreen-btn", toggleFullscreen);
  bindCtrl("next-slide-btn", next);
  // Minus-Wegtipp: Sterne antippen / Zurück-Knopf
  bindTapArea();
  scheduleAudio();
}

// ---------------- Tastatur ----------------
function cycleMode(dir){
  var i = 0;
  for(var k = 0; k < MODES.length; k++) if(MODES[k].id === state.selected) i = k;
  i = (i + dir + MODES.length) % MODES.length;
  state.selected = MODES[i].id;
  if(state.screen === "start") render();
}
window.addEventListener("keydown", function(e){
  var k = e.key;
  if(["ArrowRight","Enter"," ","PageDown","ArrowDown"].indexOf(k) !== -1){
    e.preventDefault();
    if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
    next();
  } else if(["ArrowLeft","PageUp","Backspace","ArrowUp"].indexOf(k) !== -1){
    e.preventDefault();
    if(state.screen === "start") cycleMode(-1);
    else back();
  } else if(k === "r" || k === "R"){ repeat(); }
  else if(k === "f" || k === "F"){ toggleFullscreen(); }
  else if(k === "Escape"){ goHome(); }
  else if(k >= "1" && k <= "4"){
    state.selected = MODES[parseInt(k, 10) - 1].id;
    if(state.screen === "start") render();
  }
});

// ---------------- Start ----------------
render();
