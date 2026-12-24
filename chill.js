// Chill remixes for the seaside: famous old tunes (all of them free for everybody) played by the browser
// with a soft piano, a round bass, brushed drums and a bit of vinyl crackle.
// A tune is written as "note:beats note:beats". Chords are one for each bar.
const CHILL = [
  { name: "Canon at Sunset", from: "Canon in D, Johann Pachelbel", colour: "#ff9a6a", bpm: 74, bar: 4, chords: "D A Bm F#m G D G A D A Bm F#m G D G A",
    tune: "F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 F#5:1 D5:1 E5:1 C#5:1 D5:1 A4:1 B4:1 F#4:1 G4:1 B4:1 A4:1 F#4:1 G4:1 B4:1 C#5:2 F#5:.5 E5:.5 F#5:1 A5:1 G5:.5 F#5:.5 E5:1 C#5:1 D5:.5 E5:.5 F#5:1 D5:1 F#4:.5 G4:.5 A4:1 B4:.5 A4:.5 G4:1 F#4:.5 G4:.5 A4:1 G4:.5 A4:.5 B4:1 G4:1 A4:2 D5:4 -:4 F#5:2 A5:2 F#5:2 E5:2" },
  { name: "For Elise, After Midnight", from: "F\u00fcr Elise, Ludwig van Beethoven", colour: "#8a9aff", bpm: 82, bar: 3, chords: "Am Am E Am Am E Am Am Am E Am Am E Am C G Am E E Am",
    tune: "E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 -:.5 C4:.5 E4:.5 A4:.5 B4:1.5 -:.5 E4:.5 G#4:.5 B4:.5 C5:1.5 -:.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 -:.5 C4:.5 E4:.5 A4:.5 B4:1.5 -:.5 E4:.5 C5:.5 B4:.5 A4:2 B4:.5 C5:.5 D5:.5 E5:1.5 G4:.5 F5:.5 E5:.5 D5:1.5 F4:.5 E5:.5 D5:.5 C5:1.5 E4:.5 D5:.5 C5:.5 B4:2 -:1 E5:3" },
  { name: "Slow Dance on the Deck", from: "Gymnop\u00e9die No. 1, Erik Satie", colour: "#7ad8c8", bpm: 72, bar: 3, chords: "Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7",
    tune: "-:3 -:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 F#4:6 -:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 -:3" },
  { name: "Greensleeves by the Sea", from: "Greensleeves, a very old English song", colour: "#8ad86a", bpm: 96, bar: 3, chords: "Am Am G G Am Am E E Am Am G G Am E Am Am C C G G Am Am E E C C G G Am E Am Am",
    tune: "C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2 A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3 A4:3 G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:3 G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3 A4:3" },
  { name: "Swan Lagoon", from: "Swan Lake, Pyotr Tchaikovsky", colour: "#d8a8ff", bpm: 76, bar: 4, chords: "Bm Bm G Bm Em G Bm F#m Bm Bm G Bm Em G Bm Bm",
    tune: "F#5:2 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:1.5 D5:.5 F#5:1.5 D5:.5 F#5:1.5 B4:.5 D5:.5 B4:.5 G4:.5 D5:.5 B4:3 -:1 E5:1 D5:1 C#5:1 B4:1 G4:1 B4:1 D5:1 E5:1 F#5:2 D5:2 C#5:4 F#5:2 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:1.5 D5:.5 F#5:1.5 D5:.5 F#5:1.5 B4:.5 D5:.5 B4:.5 G4:.5 D5:.5 B4:3 -:1 E5:1 D5:1 C#5:1 B4:1 G4:1 B4:1 D5:1 C#5:1 B4:4 -:4" },
  { name: "Moonlight, Low Tide", from: "Moonlight Sonata, Ludwig van Beethoven", colour: "#6a8ad8", bpm: 66, bar: 4, chords: "C#m C#m A F#m E E C#m G#7 C#m C#m A F#m G#7 G#7 C#m C#m",
    tune: "G#4:.667 C#5:.667 E5:.666 G#4:.667 C#5:.667 E5:.666 G#4:.667 C#5:.667 E5:.666 G#4:.667 C#5:.667 E5:.666 A4:.667 C#5:.667 E5:.666 A4:.667 C#5:.667 E5:.666 A4:.667 C#5:.667 F#5:.666 A4:.667 C#5:.667 F#5:.666 G#5:3 G#5:.75 G#5:.25 G#5:3 G#5:.75 G#5:.25 A5:2 G#5:1 F#5:1 B5:2 G#5:2 G#4:.667 C#5:.667 E5:.666 G#4:.667 C#5:.667 E5:.666 G#5:3 G#5:.75 G#5:.25 A5:2 E5:2 C#5:2 F#5:2 G#5:2 F#5:1 D#5:1 C5:2 D#5:2 C#5:4 -:4" },
  { name: "Ode to Palm Trees", from: "Ode to Joy, Ludwig van Beethoven", colour: "#ffd64a", bpm: 88, bar: 4, chords: "C G C G C G C G G C G C C G C C",
    tune: "E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 E5:1.5 D5:.5 D5:2 E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 D5:1.5 C5:.5 C5:2 D5:1 D5:1 E5:1 C5:1 D5:1 E5:.5 F5:.5 E5:1 C5:1 D5:1 E5:.5 F5:.5 E5:1 D5:1 C5:1 D5:1 G4:2 E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 D5:1.5 C5:.5 C5:2" },
];

function makeChill(env) {
  const $ = (id) => document.getElementById(id);
  const saved = Number(env.store("chill"));
  let song = CHILL[saved] ? saved : 0;
  let muted = env.store("chilloff") === "1";
  const NOTE = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  const pitch = (name) => { const at = name.length - 1; return 440 * 2 ** ((NOTE[name.slice(0, at)] + (Number(name[at]) + 1) * 12 - 69) / 12); };
  const chord = (name) => { const [, root, kind] = name.match(/^([A-G]#?)(.*)$/); return [NOTE[root], { "": [0, 4, 7, 14], m: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 7: [0, 4, 7, 10] }[kind]]; };
  const ready = CHILL.map((s) => { let at = 0; const notes = s.tune.split(" ").map((bit) => { const [n, long] = bit.split(":"); const o = { at, long: Number(long), f: n === "-" ? 0 : pitch(n) }; at += Number(long); return o; }).filter((o) => o.f); const chords = s.chords.split(" ").map(chord); return { notes, chords, long: Math.max(Math.round(at), chords.length * s.bar) }; });
  let bus = null; let warm = null; let hiss = null; let on = false; let beat = 0; let next = 0; let round = 0; let bars = []; let lane = null; let solo = null; // solo: you at the piano, the band waits
  function wire() {
    const ac = env.speaker();
    if (bus) return ac;
    bus = ac.createGain(); bus.gain.value = 0; warm = ac.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 3200;
    const late = ac.createDelay(1); late.delayTime.value = 0.31; const again = ac.createGain(); again.gain.value = 0.28; const wet = ac.createGain(); wet.gain.value = 0.24;
    warm.connect(bus); warm.connect(late); late.connect(again).connect(late); late.connect(wet).connect(bus); bus.connect(env.music());
    hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const data = hiss.getChannelData(0); for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const dust = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const d = dust.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * 0.02 + (Math.random() < 0.00012 ? (Math.random() * 2 - 1) * 0.8 : 0); // an old record
    const src = ac.createBufferSource(); const g = ac.createGain(); src.buffer = dust; src.loop = true; g.gain.value = 0.12; src.connect(g).connect(warm); src.start();
    return ac;
  }
  function fresh(ac) { hushLane(ac); lane = ac.createGain(); lane.connect(warm); } // every song has a lane of its own, so that an old one never rings under a new one
  function hushLane(ac) { if (!lane) return; const old = lane; lane = null; old.gain.cancelScheduledValues(ac.currentTime); old.gain.setValueAtTime(1, ac.currentTime); old.gain.linearRampToValueAtTime(0, ac.currentTime + 0.12); setTimeout(() => old.disconnect(), 260); }
  function keys(ac, f, at, long, loud, bright) { // a soft electric piano
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(loud, at + 0.012); g.gain.exponentialRampToValueAtTime(loud * 0.35, at + Math.min(0.5, long * 0.6)); g.gain.exponentialRampToValueAtTime(0.0004, at + long + 0.5); g.connect(lane);
    [[1, "sine", 1], [2, "sine", bright ? 0.28 : 0.12], [1.003, "triangle", 0.3]].forEach(([k, type, much]) => { const o = ac.createOscillator(); const v = ac.createGain(); o.type = type; o.frequency.value = f * k; o.detune.value = Math.sin(at * 2.2) * 7; v.gain.value = much; o.connect(v).connect(g); o.start(at); o.stop(at + long + 0.55); });
  }
  function drum(ac, kind, at, loud) {
    const g = ac.createGain(); g.connect(lane);
    if (kind === "kick") { const o = ac.createOscillator(); o.frequency.setValueAtTime(120, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.12); g.gain.setValueAtTime(loud, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.26); o.connect(g); o.start(at); o.stop(at + 0.28); return; }
    const s = ac.createBufferSource(); const f = ac.createBiquadFilter(); s.buffer = hiss; f.type = kind === "snare" ? "bandpass" : "highpass"; f.frequency.value = kind === "snare" ? 1500 : 6500; const long = kind === "snare" ? 0.17 : 0.05; g.gain.setValueAtTime(loud, at); g.gain.exponentialRampToValueAtTime(0.001, at + long); s.connect(f).connect(g); s.start(at, Math.random()); s.stop(at + long);
  }
  function half(ac, n, at) { // everything that sounds in this half beat
    const which = solo ? solo.song : song; const s = CHILL[which]; const { notes, chords, long } = ready[which]; const b = 60 / s.bpm; const now = (n / 2) % long; const loop = Math.floor(n / 2 / long);
    const bar = Math.floor(now / s.bar) % chords.length; const inBar = now % s.bar; const [root, steps] = chords[bar];
    const f = (semi, oct) => 440 * 2 ** ((root + semi + (oct + 1) * 12 - 69) / 12);
    if (inBar === 0) { steps.forEach((k, i) => keys(ac, f(k, root > 6 ? 3 : 4) * (i === 3 && k > 11 ? 0.5 : 1), at + i * 0.024, b * s.bar * 0.85, 0.05)); keys(ac, f(0, 2), at, b * 1.5, 0.2); bars = steps.map((k) => (root + k) % 12); }
    if (inBar === (s.bar === 4 ? 2.5 : 2)) { keys(ac, f(7, root > 4 ? 1 : 2), at, b * 0.8, 0.15); if (s.bar === 4) steps.slice(1).forEach((k) => keys(ac, f(k, root > 6 ? 3 : 4), at, b, 0.026)); }
    notes.forEach((o) => { if (o.at >= now && o.at < now + 0.5) keys(ac, o.f * (loop % 3 === 2 ? 0.5 : 1), at + (o.at - now) * b + Math.random() * 0.012, o.long * b, 0.125, true); });
    if (!solo && (loop || now >= s.bar * 2)) { // the drums come in after two bars
      if (s.bar === 4) { if (inBar === 0 || inBar === 2.5) drum(ac, "kick", at, 0.42); if (inBar === 1 || inBar === 3) drum(ac, "snare", at, 0.16); } else { if (inBar === 0) drum(ac, "kick", at, 0.4); if (inBar === 2) drum(ac, "snare", at, 0.12); }
      drum(ac, "hat", at, inBar % 1 ? 0.035 : 0.06);
    }
  }
  function step(inside) {
    try {
      const want = Boolean(solo) || (inside && !muted); if (!want && !on) return; const ac = env.speaker();
      if (!want) { if (on) { on = false; hushLane(ac); bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0, ac.currentTime, 0.2); } return; }
      wire(); if (ac.state !== "running") return;
      if (!on) { on = true; fresh(ac); beat = 0; next = ac.currentTime + 0.25; bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0.8, ac.currentTime, 0.4); }
      if (next < ac.currentTime - 0.5) next = ac.currentTime + 0.05; // the page was asleep
      const b = 60 / CHILL[solo ? solo.song : song].bpm; if (solo && beat / 2 >= ready[solo.song].long) { solo = null; on = false; return; } // the piece is over, the band comes back
      while (next < ac.currentTime + 0.3) { half(ac, beat, next + (beat % 2 ? b * 0.06 : 0)); beat += 1; next += b / 2; round += 1; }
    } catch (e) {}
  }
  $("chill-songs").replaceChildren(...CHILL.map((s, i) => { const b = document.createElement("button"); const dot = document.createElement("i"); const name = document.createElement("b"); const small = document.createElement("small"); dot.style.background = s.colour; name.textContent = s.name; small.textContent = s.from; b.append(dot, name, small); b.addEventListener("click", () => { muted = false; env.store("chilloff", 0); choose(i); if (env.online()) env.send({ k: "chill", song: i }); }); return b; }));
  $("chill-off").addEventListener("click", () => { muted = !muted; env.store("chilloff", muted ? 1 : 0); show(); });
  function recital(play) { if (Boolean(solo) === play) return; solo = play ? { song: (song + 1 + Math.floor(Math.random() * (CHILL.length - 1))) % CHILL.length } : null; on = false; }
  function choose(i) { if (solo) { solo = null; on = false; } if (i !== song) { song = i; env.store("chill", i); on = false; } show(); }
  function show() { [...$("chill-songs").children].forEach((b, i) => b.setAttribute("aria-pressed", !muted && i === song)); $("chill-off").textContent = muted ? "Music on" : "Music off"; }
  return { step, open() { show(); env.panel("chill"); }, receive(data, from) { if (!CHILL[data.song]) return; choose(data.song); if (env.here()) env.tip(env.nameOf(from) + " plays " + CHILL[song].name + "."); }, get song() { return song; }, get on() { return on; }, get beats() { return round; }, choose, recital, wake() { if (muted) { muted = false; env.store("chilloff", 0); show(); } }, get solo() { return Boolean(solo); }, get beat() { return on ? beat / 2 : 0; } };
}
