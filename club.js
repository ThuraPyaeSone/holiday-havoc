// The nightclub: remix the music, dance, talk to Olive at the bar, and mind the third cup.
// The songs are our own: art/make_tracks.py makes them from nothing. Only the song that plays is loaded.
// key: its place on the DJs' key wheel, level: how wild it is (1-5), drops: the bars where the full beat lands, outs: the bars where it can be left
const SONGS = [
  { name: "Neon Highway", style: "Heavy bass", file: "highway", bpm: 136, colour: "#b04aff", key: "8A", level: 4, bars: 48, drops: [16, 36], outs: [32, 44] },
  { name: "Dragon Drop", style: "Huge bass", file: "dragon", bpm: 140, colour: "#ff4a4a", key: "5A", level: 5, bars: 48, drops: [16, 36], outs: [32, 44] },
  { name: "Turbo Dumpling", style: "Super fast", file: "turbo", bpm: 155, colour: "#b0ff4a", key: "6A", level: 5, bars: 48, drops: [16, 36], outs: [32, 44] },
  { name: "Coconut Bounce", style: "Reggaeton", file: "coconut", bpm: 96, colour: "#ffd64a", key: "8A", level: 3, bars: 32, drops: [4, 18], outs: [16, 28] },
  { name: "Rainy Window", style: "Lo-fi chill", file: "rain", bpm: 82, colour: "#5cc8ff", key: "8B", level: 1, bars: 24, drops: [4, 14], outs: [12, 20] },
  { name: "Final Boss", style: "8-bit arcade", file: "arcade", bpm: 160, colour: "#5cf0a0", key: "8A", level: 4, bars: 44, drops: [4, 28], outs: [20, 36] },
  { name: "Jungle Cloud", style: "Drum & bass", file: "jungle", bpm: 174, colour: "#8a7aff", key: "7A", level: 4, bars: 48, drops: [8, 32], outs: [24, 44] },
  { name: "Savanna Moon", style: "Afro house", file: "savanna", bpm: 120, colour: "#ffa03a", key: "8A", level: 3, bars: 40, drops: [8, 28], outs: [24, 36] },
  { name: "Sugar Dumpling", style: "1950s soul", file: "sugar", bpm: 116, colour: "#ff9ab0", key: "5B", level: 2, bars: 36, drops: [4, 20], outs: [16, 32] },
  { name: "Butter Shoes", style: "Slow funk", file: "butter", bpm: 104, colour: "#ff5ec8", key: "9A", level: 2, bars: 32, drops: [8, 20], outs: [16, 28] },
];
const DRINKS = {
  neon: { name: "Neon fizz", price: 20, cups: 1 }, sunset: { name: "Sunset", price: 25, cups: 1 }, lime: { name: "Lime zing", price: 20, cups: 1 }, galaxy: { name: "Galaxy", price: 40, cups: 2 },
  cola: { name: "Cola", price: 8, cups: 0 }, water: { name: "Water", price: 0, cups: -9 },
};
const FUZZY = { cups: 3, lasts: 30, forget: 240 }; // seconds the picture is blurred, and until a cup is forgotten

// Olive says something, you pick an answer.
const BARTALK = {
  hello: ["Evening! I'm Olive. First time here, or did you just forget last time?", ["Who are you, really?", "who"], ["Any gossip?", "gossip"], ["How is business?", "work"]],
  who: ["I used to be a pirate chef. One day a parrot insulted my soup. Now I only do drinks.", ["What happened to the parrot?", "parrot"], ["Do you miss the sea?", "sea"], ["Something else", "hello"]],
  parrot: ["He runs a soup blog. Four stars. FOUR. I'm fine. I'm totally fine.", ["You don't look fine", "fine"], ["Something else", "hello"]],
  fine: ["Okay, I read it every night. He writes beautifully. Don't tell anybody.", ["Your secret is safe", "hello"]],
  sea: ["The sea is just a very big glass with bad ice. Here I have good ice.", ["Fair point", "hello"]],
  gossip: ["See the panda by the speaker? He has been doing the same dance for nine years.", ["Is he good?", "panda"], ["Tell me about the DJ", "dj"], ["Something else", "hello"]],
  panda: ["Terrible. But nobody ever danced it with more love. That's what counts.", ["That's sweet", "hello"]],
  dj: ["DJ Wobble? Sleeps in the speaker. Says the bass is like a hug. Go and change the song, it doesn't mind.", ["I'll try that", "hello"]],
  work: ["The bank next door sends me people who just took a loan. I send them home with a glass of water.", ["Any advice about money?", "money"], ["What should I drink?", "tip"], ["Something else", "hello"]],
  money: ["Save a little every day, never borrow for a hat, and water your pumpkins.", ["Wise words", "hello"]],
  tip: ["Two cups and you're a star. Three and the room gets very soft. Water fixes it.", ["Good to know", "hello"]],
};

// The dances. b: beats since the song began. They say how to hold the picture: x, y (up is minus), turn, wide and tall, face, and which pose.
// low: the body turns around its middle, close to the floor. all: everybody knows these for the big drop.
const DANCES = {
  bounce: (b) => ({ y: -Math.abs(Math.sin(b * Math.PI)) * 7, face: Math.floor(b / 4) % 2 ? -1 : 1, pose: Math.floor(b) % 2 }),
  spin: (b) => ({ y: -Math.abs(Math.sin(b * Math.PI)) * 4, wide: Math.cos(b * Math.PI * 2) || 0.05, pose: 4 }),
  backflip: (b) => { const p = b % 2; return p < 1 ? { y: Math.sin(p * Math.PI) * -46, turn: -p * Math.PI * 2, pose: 3 } : { y: 0, tall: 1 - Math.sin(p * Math.PI) * -0.12, pose: 0 }; },
  headspin: (b) => ({ y: -4, turn: Math.PI, wide: Math.cos(b * Math.PI * 2) || 0.05, pose: 4 }),
  worm: (b) => ({ x: Math.sin(b * Math.PI / 4) * 16, y: 16 - Math.abs(Math.sin(b * Math.PI)) * 10, turn: Math.PI / 2 + Math.sin(b * Math.PI * 2) * 0.35, tall: 1 + Math.sin(b * Math.PI * 2) * 0.1, pose: 3 }),
  windmill: (b) => ({ y: 10, turn: b * Math.PI, pose: 4 }),
  moonwalk: (b) => ({ x: ((b / 4) % 2 < 1 ? 1 : -1) * ((b % 4) * 11 - 22), face: (b / 4) % 2 < 1 ? -1 : 1, turn: ((b / 4) % 2 < 1 ? 1 : -1) * 0.12, pose: Math.floor(b * 2) % 2 }),
  robot: (b) => { const p = Math.floor(b * 2) % 8; return { turn: [0, 0.22, 0.22, 0, 0, -0.22, -0.22, 0][p], y: [0, 0, -5, 0, 0, 0, -5, 0][p], face: p > 3 ? -1 : 1, pose: [0, 1, 3, 4, 0, 1, 3, 4][p] }; },
  jelly: (b) => ({ wide: 1 + Math.sin(b * Math.PI * 2) * 0.28, tall: 1 - Math.sin(b * Math.PI * 2) * 0.24, turn: Math.sin(b * Math.PI) * 0.16, pose: 3 }),
  rocket: (b) => { const p = b % 4; return p < 2 ? { tall: 1 - p * 0.16, wide: 1 + p * 0.12, x: Math.sin(b * 40) * p, pose: 0 } : { y: -Math.sin((p - 2) / 2 * Math.PI) * 74, wide: Math.cos((p - 2) * Math.PI * 2) || 0.05, tall: 1.08, pose: 3 }; },
  disco: (b) => ({ turn: (Math.floor(b) % 2 ? 1 : -1) * 0.2, x: (Math.floor(b) % 2 ? 1 : -1) * 5, y: -Math.abs(Math.sin(b * Math.PI)) * 5, face: Math.floor(b) % 2 ? 1 : -1, pose: 1 }),
  splits: (b) => { const p = b % 2; return p < 1 ? { y: -Math.sin(p * Math.PI) * 24, pose: 3 } : { y: 0, tall: 0.78, wide: 1.2, pose: 4 }; },
};
const CRAZY_DANCES = Object.keys(DANCES).filter((k) => k !== "bounce");
function holdDance(c, x, y, face, d) { // put the paper where the dancer is: afterwards 0, 0 is at the feet
  c.translate(Math.round(x + (d.x || 0)), Math.round(y + (d.y || 0)) - 32); c.rotate(d.turn || 0); c.scale((d.wide || 1) * (d.face || 1) * face, d.tall || 1); c.translate(0, 32 + (d.tall ? 32 / d.tall - 32 : 0) * ((d.turn || 0) ? 0 : 1));
}
function makeClub(env) {
  const $ = (id) => document.getElementById(id);
  const any = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const saved = Number(env.store("song"));
  const mix = { song: SONGS[saved] ? saved : 0, layers: { boom: false, echo: false, radio: false, wobble: false, hall: false, chipmunk: false, pump: false, muffle: false }, speed: 100, bass: 0, treble: 0, stop: false };
  const own = { vol: env.store("clubvol") === null ? 100 : Math.max(0, Math.min(100, Number(env.store("clubvol")) || 0)), again: env.store("clubagain") === "1", tab: "songs", held: false }; // only on this device
  let clock = 0;

  // ---------- the music ----------
  let bus = null; let filter = null; let noise = null; let scope = null; let ears = 0; let drop = 0; let dropAt = 0; let tape = null; let deck = null; let spare = null; let playing = -1; let retry = 0; let fx = null;
  function wire() {
    const ac = env.speaker();
    if (bus) return ac;
    const knob = (value) => { const g = ac.createGain(); g.gain.value = value; return g; };
    const sieve = (type, pitch, q = 0.7) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = pitch; f.Q.value = q; return f; };
    bus = knob(0); filter = sieve("highpass", 10); scope = ac.createAnalyser(); scope.fftSize = 256;
    [deck, spare] = [0, 1].map((n) => { // two record players, so that one song can go over into the next
      const el = new Audio(); el.preload = "auto"; el.preservesPitch = true; if (n) el.src = hush();
      el.addEventListener("ended", () => { if (el !== tape) return; if (bot.mine) { choose(think().to); tell(); } else skip(1, false); }); // on to the next song
      const low = sieve("lowshelf", 210); const loud = knob(n ? 0 : 1); ac.createMediaElementSource(el).connect(low).connect(loud).connect(bus); return { el, low, loud, free: false };
    });
    tape = deck.el; tape.loop = own.again;
    // the song goes through every effect, and each of them has its own knob
    const boom = sieve("lowshelf", 120); const wah = sieve("lowpass", 20000, 1); const sharp = sieve("highshelf", 3800); const thin = sieve("highpass", 10); const dull = sieve("lowpass", 20000);
    const late = ac.createDelay(1); const into = knob(1); const again = knob(0.42); const wet = knob(0); const chop = knob(1);
    const lfo = ac.createOscillator(); const deep = knob(0); lfo.frequency.value = 2; lfo.connect(deep).connect(wah.detune); lfo.start();
    const beatGain = knob(1); const pumpDeep = knob(0); pumpDeep.connect(beatGain.gain); // breathes with the beat
    const breath = ac.createBuffer(1, 8000, 8000); const curve = breath.getChannelData(0); for (let i = 0; i < 8000; i += 1) { const p = i / 8000; curve[i] = -(p < 0.6 ? 0.5 + 0.5 * Math.cos(p / 0.6 * Math.PI) : p > 0.97 ? 0.5 - 0.5 * Math.cos((p - 0.97) / 0.03 * Math.PI) : 0); }
    const room = ac.createConvolver(); const tail = ac.createBuffer(2, ac.sampleRate * 2, ac.sampleRate); for (let k = 0; k < 2; k += 1) { const d = tail.getChannelData(k); for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; } room.buffer = tail; const hall = knob(0);
    bus.connect(chop).connect(beatGain).connect(boom).connect(sharp).connect(wah).connect(thin).connect(dull).connect(filter);
    filter.connect(scope); filter.connect(room).connect(hall).connect(scope); filter.connect(into).connect(late); late.connect(again).connect(late); late.connect(wet).connect(scope); scope.connect(env.music());
    fx = { chop, sharp, hall, breath, pumper: null, pumpKey: "", pumpDeep, beatGain, boom, wah, thin, dull, late, into, again, wet, lfo, deep };
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return ac;
  }

  // ---------- DJ Wobble's freestyle ----------
  // He works like a good DJ. The set starts softly, climbs to a peak and gives everybody a rest. He looks at the dance floor before
  // he picks a song, mixes on the bar where the full beat lands, only lays songs over each other when speed and key fit, lets just
  // one bass play at a time, and keeps the toys for the end of a phrase.
  const MOVES = ["chop", "hats", "roll", "scratch", "horn", "stomp", "clap"]; const PADS = { horn: "Air horn", scratch: "Scratch", roll: "Drum roll", clap: "Claps", stomp: "Big drum", hats: "Hi-hats", chop: "Chop", siren: "Siren", laser: "Laser", hey: "Hey!", bell: "Bell", boom: "Boom" };
  const bot = { on: false, mine: false, last: -1, bars: 0, drops: 0, name: "", seen: "", heard: 0, songs: [], vibe: 0.55, push: 0, kind: "", since: 0 };
  const NAMES = [["Wobble's", "Midnight", "Soft", "Turbo", "Fluffy", "Cosmic", "Sleepy", "Golden", "Bubbly"], ["Penguin", "Noodle", "Laser", "Pancake", "Thunder", "Dumpling", "Rocket", "Jelly", "Moon"], ["Remix", "Freestyle", "Edit", "Bootleg", "Mash", "Dub"]];
  const called = () => NAMES.map(pick).join(" ");
  function noisy(t, type, pitch, to, loud, long) { const ac = env.speaker(); const s = ac.createBufferSource(); const f = ac.createBiquadFilter(); const g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = type === "bandpass" ? 2.2 : 0.7; f.frequency.setValueAtTime(pitch, t); f.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.001, t + long); s.connect(f).connect(g).connect(env.music()); s.start(t, Math.random() * 0.4, long + 0.02); }
  function tone(t, type, pitch, to, loud, long) { const ac = env.speaker(); const o = ac.createOscillator(); const g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(pitch, t); o.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + long); o.connect(g).connect(env.music()); o.start(t); o.stop(t + long + 0.02); }
  const kick = (t, loud = 0.42) => tone(t, "sine", 140, 42, loud, 0.2); const clap = (t, loud = 0.2) => { noisy(t, "bandpass", 1700, 1300, loud, 0.13); noisy(t + 0.012, "bandpass", 2100, 1500, loud * 0.7, 0.1); }; const hat = (t, loud = 0.06) => noisy(t, "highpass", 8500, 8000, loud, 0.045);
  function perform(move) {
    if (!bus || !ears || drop > 0 || tape.paused || !Object.hasOwn(PADS, move)) return;
    const q = beatLong(); const t = env.speaker().currentTime + Math.max(0.03, (1 - beats() % 1) % 1 * q); // on the next beat
    if (move === "chop") { const cut = pick([2, 2, 3, 4]); for (let i = 0; i < 4 * cut; i += 1) { const at = t + i * q / cut; fx.chop.gain.setTargetAtTime(1, at, 0.004); fx.chop.gain.setTargetAtTime(0.06, at + q / cut * 0.5, 0.008); } fx.chop.gain.setTargetAtTime(1, t + 4 * q, 0.01); }
    if (move === "hats") for (let i = 0; i < 28; i += 1) if (i % 4 !== 1 || Math.random() < 0.4) hat(t + i * q / 4, i % 4 === 2 ? 0.1 : 0.05);
    if (move === "roll") { let at = 0; for (const n of [1, 1, 2, 2, 4, 4]) for (let i = 0; i < n; i += 1) { clap(t + (at + i / n) * q, 0.08 + at * 0.022); if (i === n - 1) at += 1; } }
    if (move === "scratch") { const way = pick([[0, 0.5, 0.75, 1, 1.5, 2, 2.25, 2.5, 3], [0, 0.25, 0.5, 1, 1.25, 1.5, 2, 3, 3.5]]); way.forEach((b, i) => noisy(t + b * q, "bandpass", i % 2 ? 3200 : 700, i % 2 ? 600 : 3400, 0.3, q * 0.24)); }
    if (move === "horn") [[0, 0.22], [0.33, 0.22], [0.66, 0.22], [1, 1.4]].forEach(([b, long]) => [1, 1.26, 1.5].forEach((k) => tone(t + b * q, "sawtooth", 466 * k, 440 * k, 0.05, long * q)));
    if (move === "stomp") [0, 0.75, 1.5, 2, 2.75, 3.5, 4, 4.75, 5.5, 6].forEach((b, i) => { kick(t + b * q); if (i % 3 === 2) clap(t + b * q, 0.16); });
    if (move === "clap") [1, 3, 4.5, 5, 7].forEach((b) => clap(t + b * q));
    if (move === "siren") [0, 1, 2, 3].forEach((b) => { tone(t + b * q, "square", 620, 1240, 0.05, q * 0.5); tone(t + (b + 0.5) * q, "square", 1240, 620, 0.05, q * 0.5); });
    if (move === "laser") [0, 0.25, 0.5, 1, 1.25, 1.5].forEach((b) => tone(t + b * q, "sawtooth", 2600, 180, 0.09, q * 0.3));
    if (move === "hey") [0, 2].forEach((b) => [392, 494, 587].forEach((p) => { tone(t + b * q, "sawtooth", p * 0.8, p, 0.05, 0.2); noisy(t + b * q, "bandpass", p * 3.2, p * 2.4, 0.1, 0.18); }));
    if (move === "bell") [1, 2.76, 5.4].forEach((k, i) => tone(t, "sine", 523 * k, 523 * k, 0.2 / (i + 1), 1.6 / (i + 1)));
    if (move === "boom") { tone(t, "sine", 120, 26, 0.7, 1.3); noisy(t, "lowpass", 900, 80, 0.4, 0.5); }
    bot.seen = move; if (move === "horn" || move === "stomp") flash = Math.max(flash, 0.5);
  }
  function shuffle() { // new effects, never too many at once
    const keys = Object.keys(mix.layers); keys.forEach((key) => { mix.layers[key] = false; });
    keys.sort(() => Math.random() - 0.5).slice(0, pick([1, 1, 2])).forEach((key) => { if (key !== "radio" || Math.random() < 0.3) mix.layers[key] = true; });
  }
  const both = (move) => { perform(move); if (env.online()) env.send({ k: "club", move }); };
  function dropAll() { theDrop(); if (env.online()) env.send({ k: "club", drop: 1 }); }
  // ---------- what he knows about mixing ----------
  const KINDS = { blend: "Long blend", echo: "Echo out", drop: "Build and drop", brake: "Record stop" };
  const ARC = [2, 3, 4, 5, 5, 3, 1, 3, 4, 5, 4, 2]; // how wild the set is, song after song
  let trans = null; let plan = null; let left_ = { song: -1, at: -99 };
  let taste = {}; try { taste = JSON.parse(env.store("djtaste")) || {}; } catch (e) {}
  const likes = (i, by) => { taste[i] = Math.max(-3, Math.min(3, (Number(taste[i]) || 0) + by)); env.store("djtaste", JSON.stringify(taste)); };
  function keyFit(a, b) { // neighbours on the key wheel sound good together
    const [m, n] = [a, b].map((i) => parseInt(SONGS[i].key, 10)); const same = SONGS[a].key.slice(-1) === SONGS[b].key.slice(-1); const step = (n - m + 12) % 12;
    return step === 0 ? (same ? 2 : 1.6) : same && (step === 1 || step === 11) ? 1.6 : same && step === 2 ? 1 : 0;
  }
  function speedFor(to, q) { // how fast the new song must run to match the beat, also at half or double time
    return [0.5, 1, 2].map((f) => 60 / q * f / SONGS[to].bpm).sort((a, b) => Math.abs(Math.log(a)) - Math.abs(Math.log(b)))[0];
  }
  const canBlend = (to) => keyFit(mix.song, to) > 0 && Math.abs(speedFor(to, 60 / SONGS[mix.song].bpm) - 1) < 0.09;
  function think() {
    const now = SONGS[mix.song]; let want = ARC[bot.songs.length % ARC.length] + bot.push;
    if (bot.vibe < 0.4 && !bot.push) want = now.level >= 4 ? now.level - 2 : now.level + 1; // the floor is getting empty: change something
    else if (bot.vibe > 0.8 && now.level >= 4 && !bot.push && SONGS[bot.songs[bot.songs.length - 2]]?.level !== now.level) want = now.level; // a full floor: ride it once more
    const old = bot.songs.slice(-5);
    const score = (i) => -1.6 * Math.abs(SONGS[i].level - want) + (canBlend(i) ? 1.7 : 0) + 0.3 * keyFit(mix.song, i) + 0.5 * (Number(taste[i]) || 0) + Math.random() * 0.9;
    const to = SONGS.map((_, i) => i).filter((i) => i !== mix.song && !old.includes(i)).map((i) => [score(i), i]).sort((a, b) => b[0] - a[0])[0][1];
    const up = SONGS[to].level - now.level; let kind = canBlend(to) ? "blend" : up > 0 ? "drop" : up < 0 ? pick(["brake", "echo", "echo"]) : pick(["echo", "drop"]);
    if (kind !== "blend" && kind === bot.kind) kind = kind === "echo" ? "drop" : "echo";
    const bar = beats() / 4; const outs = now.outs.filter((o) => o - bar >= 6); let out = outs[0];
    if (outs[1] && bot.vibe > 0.7 && Math.random() < 0.6) out = outs[1]; // they love it, let it play
    if (!out) { out = Math.ceil(bar + 3); if (out > now.bars - 2) out = 0; } // too late for a mix, the song just ends
    return { from: mix.song, to, kind, out };
  }
  function hush() { // a very short silence, so that a phone lets the second player start later
    const b = new Uint8Array(844).fill(128); const v = new DataView(b.buffer); [[0, 0x52494646], [8, 0x57415645], [12, 0x666d7420], [36, 0x64617461]].forEach(([at, w]) => v.setUint32(at, w)); [[4, 836], [16, 16], [24, 8000], [28, 8000], [40, 800]].forEach(([at, w]) => v.setUint32(at, w, true)); [[20, 1], [22, 1], [32, 1], [34, 8]].forEach(([at, w]) => v.setUint16(at, w, true));
    return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
  }
  const slide = (knob, value, time = 0.02) => { const t = env.speaker().currentTime; knob.cancelScheduledValues(t); knob.setTargetAtTime(value, t, time); };
  const soon = (ms) => new Promise((go) => { setTimeout(go, ms); }); // time for the old sound to fade
  function calmDown() { // stop a mix that is under way
    if (!trans) return; const off = trans.phase === "out" ? trans.old : spare;
    slide(off.loud.gain, 0, 0.012); setTimeout(() => { if (off !== deck) off.el.pause(); }, 60); slide(deck.loud.gain, 1); slide(deck.low.gain, 0); tape.preservesPitch = !mix.layers.chipmunk; slide(fx.into.gain, 1); slide(fx.again.gain, 0.42);
    trans = null; plan = null; turnKnobs();
  }
  function mixTo(to, kind, out) {
    calmDown(); const m = trans = { to, kind, out, phase: "wait", ready: false }; const s = spare;
    Promise.all([fetched(to), soon(90)]).then(([url]) => { if (trans !== m) return; const el = s.el; el.loop = false; el.src = url; el.addEventListener("loadedmetadata", () => { if (trans === m) m.ready = true; }, { once: true }); el.load(); });
  }
  function mixing() {
    const m = trans; if (!m) return; const ac = env.speaker(); const now = ac.currentTime;
    if (m.phase === "out") { if (now >= m.until) { m.old.el.pause(); m.old.loud.gain.cancelScheduledValues(now); m.old.loud.gain.value = 0; slide(fx.into.gain, 1); slide(fx.again.gain, 0.42); trans = null; turnKnobs(); } return; }
    if (tape.paused || !loaded) return; const q = beatLong(); const s = SONGS[m.to]; const chip = mix.layers.chipmunk ? 1.22 : 1;
    const left = m.at ? m.at - now : (m.out * 4 - beats()) * q; // seconds until the new song takes over
    if (m.phase === "wait") {
      if (left < 0.15) return calmDown(); // missed it, he makes a new plan
      const land = s.drops[0] * 240 / s.bpm; m.rate = m.kind === "blend" ? speedFor(m.to, q) : chip; const room = land / m.rate - 0.05;
      m.lead = m.kind === "blend" ? [32, 16, 8].map((n) => n * q).find((long) => long < 16 && long <= room) || room : Math.min(2.6, room);
      if (!m.ready) return; const el = spare.el;
      if (!m.set) { m.set = true; m.land = land; el.preservesPitch = !mix.layers.chipmunk; el.playbackRate = m.rate; el.currentTime = land - m.lead * m.rate; }
      if (left > m.lead) return;
      m.phase = "in"; m.began = now; m.land = land; el.play().catch(() => { m.failed = true; });
      const g = spare.loud.gain; g.cancelScheduledValues(now); g.setValueAtTime(0, now); spare.low.gain.cancelScheduledValues(now); spare.low.gain.setValueAtTime(m.kind === "blend" ? -30 : 0, now);
      m.offs = []; m.look = now + 0.3; m.tries = 0;
      return;
    }
    if (m.failed) { calmDown(); if (bot.mine) { choose(m.to); tell(); } return; }
    if (!m.locked && now > m.look && !spare.el.seeking) lineUp(m, m.land - left * m.rate, now, left);
    if (now - m.began > 0.3) m.off = spare.el.currentTime - (m.land - left * m.rate);
    if (m.kind === "drop" && !m.done && left <= 8 * q) { m.done = true; theDrop(left); }
    if (m.kind === "echo" && !m.done && left <= 4 * q) { m.done = true; slide(fx.wet.gain, 0.6, q); slide(fx.again.gain, 0.62, q); }
    if (m.kind === "brake" && left <= 2 * q) { if (!m.at) { m.at = now + left; m.slow = left; tape.preservesPitch = false; } tape.playbackRate = Math.max(0.1, mix.speed / 100 * chip * Math.max(0, left) / m.slow); }
    if (left < 0.012) swap(m, q, chip);
  }
  // Puts the two beats exactly together while the new song is still silent. After that its speed stays as it is: changing it all the time is what sounds broken.
  function lineUp(m, want, now, left) {
    const el = spare.el; const off = el.currentTime - want;
    if (m.nudge) { if (now < m.nudge) return; el.playbackRate = m.rate; m.nudge = 0; m.offs = []; m.look = now + 0.1; return; }
    m.offs.push(off); if (m.offs.length < 9) return; // the clock of a player is a bit shaky, so look nine times
    const middle = m.offs.sort((x, y) => x - y)[4]; m.tries += 1;
    if (Math.abs(middle) < 0.005 || m.tries > 4 || now - m.began > 2.4) {
      m.locked = true; if (m.kind === "blend") { const g = spare.loud.gain; g.cancelScheduledValues(now); g.setValueAtTime(0, now); g.linearRampToValueAtTime(0.85, now + Math.max(0.5, left * 0.75)); } return;
    }
    if (Math.abs(middle) > 0.25) { el.currentTime -= middle; m.offs = []; m.look = now + 0.2; return; }
    m.over = m.tries > 1 ? (m.over || 0) + middle : 0; const much = middle + m.over; // a player loses a moment with every change, so aim a bit further next time
    const long = Math.max(0.15, Math.abs(much) / 0.4); el.playbackRate = m.rate - much / long; m.nudge = now + long;
  }
  function swap(m, q, chip) { // the new song has the bass now
    const now = env.speaker().currentTime; const old = deck; left_ = { song: mix.song, at: clock }; deck = spare; spare = old; tape = deck.el; playing = mix.song = m.to; loaded = true; mix.speed = m.rate * 100 / chip; env.store("song", m.to);
    slide(deck.loud.gain, 1, 0.008); slide(deck.low.gain, 0, 0.015); m.old = old; m.phase = "out"; bot.kind = m.kind;
    if (m.kind === "blend") { slide(old.low.gain, -30, 0.02); const g = old.loud.gain; g.cancelScheduledValues(now); g.setValueAtTime(1, now); g.linearRampToValueAtTime(0.0001, now + 8 * q); m.until = now + 8 * q; flash = 0.8; confetti(640, 420, 40); } else { slide(old.loud.gain, 0, 0.008); m.until = now + (m.kind === "echo" ? 5 * q : 0.2); }
    if (m.kind === "echo") slide(fx.into.gain, 0, 0.008);
    if (m.kind === "drop" && drop > 0) landed(now);
    if (m.kind === "brake") { kick(now + 0.01, 0.5); flash = 0.8; }
    plan = null; if (bot.on) bot.name = called(); if (bot.mine) { bot.songs.push(m.to); bot.since = clock; bot.push = 0; }
    decksUp(); if (bot.mine) tell();
  }
  function jam() { // only on the device of the player who asked him
    if (!ears || !loaded || tape.paused || playing !== mix.song) return;
    if (!plan || plan.from !== mix.song) { if (trans) return; plan = think(); if (plan.out) { mixTo(plan.to, plan.kind, plan.out); if (env.online()) env.send({ k: "club", next: [plan.to, plan.kind, plan.out] }); } decksUp(); }
    const b = beat(); if (b === bot.last) return; bot.last = b; bot.bars += 1;
    if (trans && trans.phase !== "wait") return; // two songs at once is busy enough
    const s = SONGS[mix.song]; const spot = b % 32; const close = plan.out && plan.out * 4 - b < 12;
    if (b % 16 === 0 && Math.abs(mix.speed - 100) > 0.1) { mix.speed += Math.max(-1.5, Math.min(1.5, 100 - mix.speed)); decksUp(); } // slowly back to its own speed
    if (spot === 24 && bot.fx) { mix.layers[bot.fx] = false; bot.fx = ""; decksUp(); tell(); } else if (spot === 0) tell();
    if (close || drop > 0) return;
    if (s.drops.includes(b / 4 + 2)) { bot.drops += 1; return dropAll(); } // build up to the song's own drop
    if (spot === 16 && Math.random() < 0.4) { bot.fx = pick(s.level > 2 ? ["pump", "echo", "muffle", "wobble"] : ["hall", "echo", "radio"]); mix.layers[bot.fx] = true; decksUp(); tell(); } // one effect at a time, eight beats long
    if (spot === 25 && Math.random() < 0.35 + s.level * 0.1) both(pick((s.level > 2 ? ["chop", "roll", "scratch", "stomp", "horn"] : ["hats", "scratch", "bell"]).filter((move) => move !== bot.seen)));
  }
  function feel(dt) { // how much the guests like it
    const s = SONGS[mix.song]; const fit = crowd.reduce((sum, o) => sum + Math.max(0, 1 - Math.abs(s.level - o.likes) / 2.5), 0) / crowd.length; const stale = Math.max(0, clock - bot.since - 70) / 120;
    const goal = 0.25 + fit * 0.75 + (Number(taste[mix.song]) || 0) * 0.08 + (onFloor(env.me) ? 0.15 : 0) - stale; bot.vibe += (Math.max(0.05, Math.min(1, goal)) - bot.vibe) * Math.min(1, dt / 14);
  }
  function react(how) { // a heart, wilder or calmer; friends can do it too
    if (!bot.mine) { if (env.online()) env.send({ k: "club", cheer: how }); return; }
    if (how === "love") { likes(mix.song, 1); bot.vibe = Math.min(1, bot.vibe + 0.2); confetti(640, 420, 26); } else { bot.push = Math.max(-2, Math.min(2, bot.push + (how === "up" ? 1 : -1))); if (!trans || trans.phase === "wait") calmDown(); }
    decksUp();
  }
  function surprise(loud = true) {
    shuffle(); mix.speed = Math.round(any(94, 112)); bot.name = called(); bot.last = -1;
    choose(pick(SONGS.map((_, i) => i).filter((i) => i !== mix.song))); tell();
    if (loud) setTimeout(() => both(pick(MOVES)), 1500);
  }
  function freestyle(on, mine = true) {
    calmDown(); bot.on = on; bot.mine = on && mine; bot.last = -1; bot.bars = 0; bot.drops = 0; bot.songs = [mix.song]; bot.vibe = 0.55; bot.push = 0; bot.fx = ""; bot.since = clock; plan = null;
    if (on && mine) { bot.name = called(); mix.stop = false; Object.keys(mix.layers).forEach((key) => { mix.layers[key] = false; }); mix.speed = 100; }
    if (!on) { bot.name = ""; if (mine) { Object.keys(mix.layers).forEach((key) => { mix.layers[key] = false; }); mix.speed = 100; } }
    decksUp();
  }
  const beatLong = () => 60 / (SONGS[mix.song].bpm * mix.speed / 100 * (mix.layers.chipmunk ? 1.22 : 1)); // seconds
  function breathe() { // starts on a beat, and again whenever the beat changes
    const key = mix.layers.pump ? [mix.song, mix.speed.toFixed(2), mix.layers.chipmunk, tape.paused || !loaded].join() : ""; if (key === fx.pumpKey) return; fx.pumpKey = key; const t = env.speaker().currentTime;
    if (fx.pumper) { fx.pumper.stop(t + (key ? 0 : 0.3)); fx.pumper = null; } if (!key) return;
    const q = beatLong(); const at = t + Math.max(0.02, (1 - beats() % 1) % 1 * q); const s = env.speaker().createBufferSource(); s.buffer = fx.breath; s.loop = true; s.playbackRate.value = 1 / q; s.connect(fx.pumpDeep); s.start(at); fx.pumper = s; fx.pumpAt = at;
  }
  function turnKnobs() {
    if (!fx) return;
    const t = env.speaker().currentTime; const { boom, echo, radio, wobble, hall, chipmunk, pump, muffle } = mix.layers; const to = (knob, value) => knob.setTargetAtTime(value, t, 0.05);
    to(fx.boom.gain, (boom ? 7 : 0) + mix.bass); to(fx.sharp.gain, mix.treble); to(fx.hall.gain, hall ? 0.16 : 0); to(fx.pumpDeep.gain, pump ? 0.7 : 0);  breathe(); if (!trans || trans.kind !== "echo" || !trans.done) to(fx.wet.gain, echo ? 0.5 : 0); fx.late.delayTime.setTargetAtTime(Math.min(0.9, beatLong() * 0.75), t, 0.1);
    to(fx.thin.frequency, radio ? 480 : 10); to(fx.dull.frequency, radio ? 2600 : muffle ? 420 : 20000);
    to(fx.wah.frequency, wobble ? 900 : 20000); to(fx.wah.Q, wobble ? 7 : 1); to(fx.deep.gain, wobble ? 2200 : 0); fx.lfo.frequency.setTargetAtTime(2 / beatLong(), t, 0.05);
    if (!trans || !trans.at || trans.phase === "out") { tape.preservesPitch = !chipmunk; tape.playbackRate = mix.speed / 100 * (chipmunk ? 1.22 : 1); } tape.loop = own.again && !bot.on;
    if (ears) bus.gain.setTargetAtTime(0.85 * own.vol / 100, t, 0.05);
  }
  let loaded = false; let resume = null;
  const kept = {}; // whole songs, so that you can jump to any place in them
  function fetched(n) {
    const url = "audio/club/own_" + SONGS[n].file + ".mp3";
    return kept[n] = kept[n] || fetch(url).then((got) => { if (!got.ok) throw new Error(got.status); return got.blob(); }).then((blob) => URL.createObjectURL(blob)).catch(() => { delete kept[n]; return url; });
  }
  function start() { // a phone may refuse until the next tap, so it is tried again
    if (playing !== mix.song) { playing = mix.song; const n = mix.song; loaded = false; slide(deck.loud.gain, 0, 0.012); Promise.all([fetched(n), soon(70)]).then(([url]) => { if (playing !== n || loaded) return; loaded = true; tape.pause(); tape.src = url; slide(deck.loud.gain, 1, 0.012); if (resume && resume.song === n) tape.currentTime = resume.at + clock - resume.when; resume = null; turnKnobs(); retry = 0; }); }
    if (mix.stop) { calmDown(); if (!tape.paused) tape.pause(); return; }
    if (tape.paused && loaded && clock > retry) { retry = clock + 0.8; tape.play().catch(() => {}); }
  }
  function sing(inside) {
    try {
      const ac = env.speaker();
      if (!inside) { if (bus && ears) { calmDown(); bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0, ac.currentTime, 0.12); ears = 0; clearTimeout(sing.quiet); sing.quiet = setTimeout(() => { if (!ears) tape.pause(); }, 700); } return; }
      wire();
      if (ac.state !== "running") return;
      if (!ears) { ears = 1; retry = 0; turnKnobs(); bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0.85 * own.vol / 100, ac.currentTime, 0.3); }
      start();
    } catch (e) {}
  }
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((name) => addEventListener(name, () => { if (ears && spare && !spare.free && !trans) { const s = spare; s.free = true; s.el.play().then(() => { if (!trans && s === spare) s.el.pause(); }).catch(() => { s.free = false; }); } if (ears && tape && tape.paused && loaded && !mix.stop && !tape.ended) tape.play().catch(() => {}); })); // a phone wants a tap first
  function theDrop(time) { // everything goes thin, then it all comes back
    if (drop > 0 || !bus) return;
    const ac = env.speaker(); const long = time || beatLong() * 8; const t = ac.currentTime;
    drop = long; dropAt = t + long; // on the clock of the music, not of the pictures
    filter.frequency.cancelScheduledValues(t); filter.frequency.setValueAtTime(20, t); filter.frequency.exponentialRampToValueAtTime(3200, dropAt - 0.01); filter.frequency.setTargetAtTime(10, dropAt - 0.01, 0.003);
    const rise = ac.createOscillator(); const g = ac.createGain(); rise.type = "sawtooth"; rise.frequency.setValueAtTime(160, t); rise.frequency.exponentialRampToValueAtTime(1900, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + long); rise.connect(g).connect(env.music()); rise.start(t); rise.stop(t + long);
  }
  function landed(at) { // a deep boom and a crash
    const ac = env.speaker(); const t = Math.max(at, ac.currentTime); drop = 0;
    const kick = ac.createOscillator(); const g = ac.createGain(); kick.frequency.setValueAtTime(150, t); kick.frequency.exponentialRampToValueAtTime(38, t + 0.16); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); kick.connect(g).connect(env.music()); kick.start(t); kick.stop(t + 0.75);
    const crash = ac.createBufferSource(); const f = ac.createBiquadFilter(); const h = ac.createGain(); crash.buffer = noise; f.type = "highpass"; f.frequency.value = 4000; h.gain.setValueAtTime(0.22, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.95); crash.connect(f).connect(h).connect(env.music()); crash.start(t);
    flash = 1; confetti(640, 420, 90); mob = beatLong() * 16; mobDance = CRAZY_DANCES[Math.floor(Math.abs(beats() + mix.song * 7)) % CRAZY_DANCES.length]; // now everybody does the same
  }
  const beats = () => (ears && tape && loaded && !tape.paused && playing === mix.song ? tape.currentTime * SONGS[mix.song].bpm / 60 : clock / beatLong());
  const pulse = () => 1 - beats() % 1; // 1 on the beat, then it fades
  const beat = () => Math.floor(beats());

  // ---------- the guests ----------
  const LINES = { bunny: ["I only know one move. Watch!", "Is it louder now, or is it me?"], bear: ["My feet hurt. I love it.", "I lost my friend. He is a panda."], frog: ["This is my song! They're all my song.", "Hop. Hop. Hop."], cat: ["I'm not dancing. I'm just standing with style.", "Who spilled the galaxy?"], fox: ["Try the DJ booth, press Drop!", "I know the owner. I think."], panda: ["Nine years. Same dance.", "Feel it in the belly."] };
  const crowd = Array.from({ length: 11 }, (_, i) => { const x = any(430, 850); const y = any(360, 590); return { k: ["bunny", "bear", "frog", "cat", "fox", "panda"][i % 6], x, y, tx: x, ty: y, likes: [5, 2, 4, 3, 4, 3][i % 6], look: ["", "-1", "-2", "-3"][(i * 3 + Math.floor(i / 6)) % 4], dance: "bounce", does: "dance", left: any(4, 20), face: i % 2 ? 1 : -1, off: Math.random(), says: "", talk: 0 }; });
  const barman = { x: 240, tx: 240 };
  function send(o, does) {
    const spot = spotFor(o, does) || spotFor(o, does = "dance"); o.left = any(9, 26); if (!spot) return; o.does = does; o.spot = spot; o.tx = spot[0]; o.ty = spot[1]; o.stuck = 0; o.moving = true;
    if (does === "dance") o.dance = learn(); else if (Math.random() < 0.3) o.look = pick(["", "-1", "-2", "-3"]); // back with other clothes on
  }
  const learn = () => (Math.random() < 0.25 + SONGS[mix.song].level * 0.1 ? pick(CRAZY_DANCES) : "bounce"); // the wilder the song, the wilder they dance
  function walk(o, dt) {
    const dx = o.tx - o.x; const dy = o.ty - o.y; const far = Math.hypot(dx, dy); const v = 62 * dt; if (far <= Math.max(2, v)) { o.x = o.tx; o.y = o.ty; o.moving = false; o.stuck = 0; return; }
    let gx = dx / far; let gy = dy / far; o.stuck = (o.stuck || 0) + dt;
    if (o.stuck < 14) crowd.forEach((q) => { // a small curve around the others
      if (q === o) return; const ex = o.x - q.x; const ey = (o.y - q.y) * 1.5; const d = Math.hypot(ex, ey) || 1; if (d > 50 || far < 40) return; const side = (gx * ey - gy * ex) >= 0 ? 1 : -1; const k = (50 - d) / 50 * 1.5; gx += -dy / far * side * k; gy += dx / far * side * k;
    });
    const n = Math.hypot(gx, gy) || 1; o.x += gx / n * v; o.y = Math.max(300, o.y + gy / n * v); if (Math.abs(dx) > 10) o.face = Math.sign(dx);
  }
  let flash = 0; let bits = []; let mob = 0; let mobDance = "spin";
  function confetti(x, y, many) { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-200, 200), y: y + any(-200, 0), vx: any(-60, 60), vy: any(-120, 40), life: any(1, 2.4), colour: pick(["#ff5ec8", "#5cf0ff", "#ffd64a", "#b0ff4a", "#fff"]) }); }
  let cups = 0; let fuzzy = 0; let sober = 0;
  function step(dt, inside) {
    clock += dt;
    if (cups && !fuzzy && (sober -= dt) <= 0) { cups -= 1; sober = FUZZY.forget; }
    if (fuzzy > 0 && (fuzzy -= dt) <= 0) { fuzzy = 0; cups = 0; blur(); env.tip("Your head is clear again."); }
    sing(inside);
    if (drop > 0 && (drop = dropAt - env.speaker().currentTime) < 0.05) { drop = 0; if (inside) landed(dropAt); }
    if (!inside) { if (bot.mine) { freestyle(false); tell(); } return; }
    if (mix.layers.pump && fx && fx.pumper && loaded && !tape.paused && env.speaker().currentTime > fx.pumpAt + 1) { const off = ((env.speaker().currentTime - fx.pumpAt) / beatLong() - beats()) % 1; const far = Math.abs(off - Math.round(off)); if (far > 0.1) { fx.pumpKey = "again"; breathe(); } } // still on the beat?
    if (bot.on) feel(dt); if (bot.mine) jam(); mixing(); if (bot.mine) {} else if (bot.on && clock > bot.heard + 45) freestyle(false, false); // the friend who asked him is gone
    flash = Math.max(0, flash - dt * 1.4);
    crowd.forEach((o) => {
      if (o.talk > 0) { o.talk -= dt; o.face = env.me.x < o.x ? -1 : 1; o.moving = false; return; }
      if (!o.spot) { send(o, "dance"); if (o.spot) { o.x = o.tx; o.y = o.ty; } }
      if (o.moving) return walk(o, dt);
      if (o.does === "dance" && Math.hypot(o.x - env.me.x, (o.y - env.me.y) * 1.3) < 44) { o.crowded = (o.crowded || 0) + dt; if (o.crowded > 0.5) { o.crowded = 0; send(o, "dance"); return; } } else o.crowded = 0; // makes room for you
      if (o.does === "dance" && (o.next = (o.next || any(4, 12)) - dt) <= 0) { o.next = any(6, 14); o.dance = learn(); }
      if ((o.left -= dt) <= 0) send(o, bot.on ? (Math.random() < bot.vibe ? "dance" : pick(["drink", "rest"])) : o.does === "dance" ? pick(["drink", "drink", "rest", "dance"]) : "dance");
      if (Math.random() < dt * 0.02) { o.says = pick(["\u266a", "!", "\u2665", "\u266b"]); o.sayLeft = 1.8; }
      if (o.sayLeft > 0) o.sayLeft -= dt; else if (o.talk <= 0) o.says = "";
    });
    if (inside && mob > 0) mob -= dt;
    if (Math.abs(barman.tx - barman.x) < 2) { if (Math.random() < dt * 0.4) barman.tx = any(150, 330); } else barman.x += Math.sign(barman.tx - barman.x) * 34 * dt;
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; }); bits = bits.filter((p) => p.life > 0);
    if (env.open() === "mixer") { wave(); if (bot.on && own.tab === "bot") card(); }
  }
  // Everybody has a place of their own, so nobody has to push.
  const SPOTS = { dance: [], drink: [], rest: [] };
  for (let j = 0; j < 5; j += 1) for (let i = 0; i < 6 + j % 2; i += 1) SPOTS.dance.push([436 + i * 72 + (j % 2 ? 0 : 36) - 12, 366 + j * 58]);
  for (let i = 0; i < 5; i += 1) SPOTS.drink.push([124 + i * 62, 322 + i % 2 * 8]);
  [[180, 470], [170, 560], [300, 540], [190, 690], [310, 700], [980, 480], [970, 560], [1100, 540], [1100, 660], [980, 680]].forEach((p) => SPOTS.rest.push(p));
  function spotFor(o, does) { // free, and not on top of you
    const free = SPOTS[does].filter((p) => p !== o.spot && !crowd.some((q) => q !== o && q.spot === p) && Math.hypot(p[0] - env.me.x, (p[1] - env.me.y) * 1.3) > 74); return free.length ? pick(free) : null;
  }
  const near = (me) => crowd.filter((o) => !o.moving).map((o) => [Math.hypot(o.x - me.x, (o.y - me.y) * 1.3), o]).filter(([far]) => far < 46).sort((a, b) => a[0] - b[0])[0]?.[1];
  const onFloor = (me) => Math.abs(me.x - 640) < 252 && Math.abs(me.y - 470) < 148;
  function verb(me) { return onFloor(me) ? "Dance" : near(me) ? "Chat" : ""; }
  let last = -1;
  function use(me) {
    if (onFloor(me)) { last = (last + 1 + Math.floor(Math.random() * 3)) % CRAZY_DANCES.length; me.dance = CRAZY_DANCES[last]; confetti(me.x, me.y - 30, 10); env.play("tick", 0.3); if (env.online()) env.send({ k: "club", dance: me.dance }); return; }
    const o = near(me); if (o) { o.says = pick(LINES[o.k]); o.talk = 4; env.play("nibble", 0.5); }
  }

  // ---------- the DJ booth ----------
  $("mixer-songs").replaceChildren(...SONGS.map((s, i) => { const b = document.createElement("button"); const dot = document.createElement("i"); const name = document.createElement("b"); const small = document.createElement("small"); dot.style.background = s.colour; name.textContent = s.name; small.textContent = s.style; b.append(dot, name, small); b.addEventListener("click", () => { if (bot.mine && i !== mix.song) likes(mix.song, -1); choose(i); tell(); }); return b; }));
  $("mixer-layers").replaceChildren(...[["boom", "Bass"], ["echo", "Echo"], ["hall", "Big hall"], ["pump", "Pump"], ["wobble", "Wobble"], ["radio", "Radio"], ["muffle", "Next door"], ["chipmunk", "Chipmunk"]].map(([key, name]) => { const b = document.createElement("button"); b.textContent = name; b.dataset.layer = key; b.addEventListener("click", () => { mix.layers[key] = !mix.layers[key]; decksUp(); tell(); }); return b; }));
  $("mixer-pads").replaceChildren(...Object.entries(PADS).map(([key, name]) => { const b = document.createElement("button"); b.textContent = name; b.addEventListener("click", () => { if (mix.stop) return env.tip("Press play first."); both(key); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }); return b; }));
  const tab = (key) => { own.tab = key; ["songs", "sound", "pads", "bot"].forEach((one) => { $("mixer-tab-" + one).setAttribute("aria-pressed", one === key); $("mixer-in-" + one).hidden = one !== key; }); };
  ["love", "up", "down"].forEach((how) => $("mixer-" + how).addEventListener("click", () => { react(how); env.play("tick", 0.4); }));
  ["songs", "sound", "pads", "bot"].forEach((one) => $("mixer-tab-" + one).addEventListener("click", () => tab(one)));
  function skip(by, share = true) { mix.stop = false; choose((mix.song + by + SONGS.length) % SONGS.length); if (share) tell(); }
  $("mixer-prev").addEventListener("click", () => { if (tape && tape.currentTime > 4) { tape.currentTime = 0; return; } skip(-1); }); // first back to the start, like every player
  $("mixer-skip").addEventListener("click", () => { if (bot.mine) likes(mix.song, -1); skip(1); }); // he remembers what you skip
  $("mixer-play").addEventListener("click", () => { mix.stop = !mix.stop; retry = 0; if (ears) start(); decksUp(); tell(); });
  $("mixer-again").addEventListener("click", () => { own.again = !own.again; env.store("clubagain", own.again ? "1" : "0"); decksUp(); });
  $("mixer-seek").addEventListener("input", () => { own.held = true; if (tape && tape.duration) tape.currentTime = $("mixer-seek").value / 1000 * tape.duration * 0.995; });
  $("mixer-seek").addEventListener("change", () => { own.held = false; });
  $("mixer-vol").addEventListener("input", () => { own.vol = Number($("mixer-vol").value); env.store("clubvol", own.vol); turnKnobs(); });
  ["bass", "treble"].forEach((key) => $("mixer-" + key).addEventListener("input", () => { mix[key] = Number($("mixer-" + key).value); turnKnobs(); tell(); }));
  $("mixer-reset").addEventListener("click", () => { Object.keys(mix.layers).forEach((key) => { mix.layers[key] = false; }); mix.speed = 100; mix.bass = mix.treble = 0; decksUp(); tell(); });
  $("mixer-tempo").addEventListener("input", () => { mix.speed = Number($("mixer-tempo").value); turnKnobs(); tell(); });
  $("mixer-drop").addEventListener("click", dropAll);
  $("mixer-free").addEventListener("click", () => { freestyle(!bot.on); tell(); if (bot.on) env.tip("DJ Wobble takes over!"); });
  $("mixer-dice").addEventListener("click", () => surprise());
  function choose(i) { if (i !== mix.song) { calmDown(); mix.song = i; if (bot.mine) { bot.songs.push(i); bot.since = clock; } retry = 0; env.store("song", i); if (ears) start(); } decksUp(); }
  function decksUp() {
    [...$("mixer-songs").children].forEach((b, i) => b.setAttribute("aria-pressed", i === mix.song));
    [...$("mixer-layers").children].forEach((b) => b.setAttribute("aria-pressed", mix.layers[b.dataset.layer]));
    $("mixer-tempo").value = mix.speed; $("mixer-bass").value = mix.bass; $("mixer-treble").value = mix.treble; $("mixer-vol").value = own.vol;
    $("mixer-play").className = mix.stop ? "main play" : "main pause"; $("mixer-play").setAttribute("aria-label", mix.stop ? "Play" : "Pause"); $("mixer-again").setAttribute("aria-pressed", own.again); $("mixer-now").textContent = SONGS[mix.song].name;
    const s = SONGS[mix.song];
    $("mixer-free").setAttribute("aria-pressed", bot.on); $("mixer-remix").textContent = bot.name ? s.name + ", " + bot.name : "";
    $("mixer-set").hidden = !bot.on; const next = bot.mine ? plan && plan.out ? plan : null : trans; const sure = next && next.to !== mix.song; $("mixer-plan").textContent = sure ? "Next: " + SONGS[next.to].name + ". " + KINDS[next.kind] + (next.kind === "blend" ? ", the keys fit." : ".") : "";
    turnKnobs();
  }
  function tell() { if (env.online()) env.send({ k: "club", song: mix.song, on: Object.values(mix.layers).map(Number), speed: mix.speed, stop: mix.stop ? 1 : 0, eq: [mix.bass, mix.treble], free: bot.on ? 1 : 0, name: bot.name, at: bot.mine && tape && loaded && playing === mix.song ? tape.currentTime : -1 }); }
  function receive(data, from) {
    if (Object.hasOwn(DANCES, data.dance)) { const p = env.friend(from); if (p) p.dance = data.dance; return; }
    if (data.drop && env.place() === "club") theDrop();
    bot.heard = clock;
    if (typeof data.move === "string" && env.place() === "club") perform(data.move);
    if (["love", "up", "down"].includes(data.cheer)) { if (bot.mine) react(data.cheer); return; }
    if (Array.isArray(data.next)) { const [to, kind, out] = data.next; if (SONGS[to] && to !== mix.song && Object.hasOwn(KINDS, kind) && Number.isFinite(out) && env.place() === "club" && ears && !bot.mine) { mixTo(to, kind, out); decksUp(); } return; }
    if (!SONGS[data.song] || !Array.isArray(data.on) || data.on.length > 8 || !Number.isFinite(data.speed)) return;
    if (data.free && data.song === left_.song && clock - left_.at < 4) return; // his song changed a moment earlier here
    const busy = trans && trans.phase === "in" && data.song === trans.to; const other = data.song !== mix.song;
    if (data.free !== undefined && Boolean(data.free) !== bot.on) { freestyle(Boolean(data.free), false); if (bot.on && env.place() === "club") env.tip(env.nameOf(from) + " lets DJ Wobble freestyle."); }
    bot.name = typeof data.name === "string" ? data.name.slice(0, 50) : "";
    if (busy) return; if (data.free && Number.isFinite(data.at) && data.at >= 0) { if (other || !loaded) resume = { song: data.song, at: data.at, when: clock }; else if (tape && !trans && Math.abs(tape.currentTime - data.at - 0.1) > 0.7) tape.currentTime = data.at + 0.1; } // friends hear the same place
    choose(data.song); Object.keys(mix.layers).forEach((key, i) => { mix.layers[key] = Boolean(data.on[i]); }); mix.speed = Math.max(60, Math.min(150, data.speed)); mix.stop = Boolean(data.stop); if (Array.isArray(data.eq) && data.eq.length === 2 && data.eq.every(Number.isFinite)) [mix.bass, mix.treble] = data.eq.map((v) => Math.max(-14, Math.min(14, v))); decksUp();
    if (other && env.place() === "club") env.tip(env.nameOf(from) + " plays " + SONGS[mix.song].name + ".");
  }
  const mins = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function wave() {
    if (tape && tape.duration) { if (!own.held) $("mixer-seek").value = tape.currentTime / tape.duration * 1000; $("mixer-time").textContent = mins(tape.currentTime) + " / " + mins(tape.duration); }
    const board = $("mixer-wave"); const c = board.getContext("2d"); const { width: w, height: h } = board;
    c.fillStyle = "#160a34"; c.fillRect(0, 0, w, h);
    const data = new Uint8Array(64); if (scope) scope.getByteFrequencyData(data);
    for (let i = 0; i < 44; i += 1) { const v = Math.round(data[i] / 255 * h / 5); for (let q = 0; q < Math.max(1, v); q += 1) { c.fillStyle = q > 8 ? "#fff" : SONGS[mix.song].colour; c.fillRect(i * 10 + 1, h - 5 - q * 5, 8, 4); } }
  }

  function card() { // his set: how wild each song is, and how full the floor is
    const board = $("mixer-card"); const c = board.getContext("2d"); const { width: w, height: h } = board; const next = bot.mine ? plan && plan.out ? plan.to : -1 : trans ? trans.to : -1;
    c.fillStyle = "#160a34"; c.fillRect(0, 0, w, h); const list = [...(bot.mine ? bot.songs.slice(-6) : [mix.song])]; const at = (i) => [34 + i * 54, h - 14 - SONGS[list[i]].level * 13]; if (next >= 0 && next !== mix.song) list.push(next);
    c.strokeStyle = "#8a7ae0"; c.lineWidth = 3; list.forEach((_, i) => { if (!i) return; c.setLineDash(list[i] === next && i === list.length - 1 ? [5, 5] : []); c.beginPath(); c.moveTo(...at(i - 1)); c.lineTo(...at(i)); c.stroke(); }); c.setLineDash([]);
    list.forEach((n, i) => { const [x, y] = at(i); const now = i === list.length - 1 - (list.length > 1 && next >= 0 && next !== mix.song ? 1 : 0); const r = now ? 9 + (env.calm() ? 0 : Math.round(pulse() * 3)) : 7; c.fillStyle = now ? "#fff" : "#1a0c34"; c.fillRect(x - r - 3, y - r - 3, r * 2 + 6, r * 2 + 6); c.fillStyle = SONGS[n].colour; c.fillRect(x - r, y - r, r * 2, r * 2); });
    for (let i = 0; i < 8; i += 1) { c.fillStyle = i < Math.round(bot.vibe * 8) ? (bot.vibe > 0.7 ? "#5cf0a0" : bot.vibe > 0.4 ? "#ffd64a" : "#ff7a5a") : "#3a2a6a"; c.fillRect(w - 26, h - 14 - i * 9, 16, 7); }
  }

  // ---------- the bar ----------
  function talk(key) {
    const [line, ...answers] = BARTALK[key];
    $("bar-says").textContent = line;
    $("bar-talk").replaceChildren(...answers.map(([words, to]) => { const b = document.createElement("button"); b.textContent = words; b.addEventListener("click", () => { env.play("nibble", 0.4); talk(to); }); return b; }));
  }
  $("bar-drinks").replaceChildren(...Object.entries(DRINKS).map(([key, d]) => { const b = document.createElement("button"); const image = document.createElement("img"); image.src = "art/club/drink_" + key + ".png"; image.alt = ""; const name = document.createElement("span"); name.textContent = d.name; const cost = document.createElement("small"); if (d.price) { const dot = document.createElement("i"); dot.className = "coin"; cost.append(dot, String(d.price)); } else cost.textContent = "Free"; b.append(image, name, cost); b.addEventListener("click", () => drink(key)); return b; }));
  function counted() { $("bar-cups").replaceChildren(...Array.from({ length: FUZZY.cups }, (_, i) => { const image = document.createElement("img"); image.src = "art/club/drink_neon.png"; image.alt = ""; image.className = i < cups ? "full" : ""; return image; })); $("bar-cups").setAttribute("aria-label", cups + " of " + FUZZY.cups + " cups"); }
  let glass = { key: "", left: 0 };
  function drink(key) {
    const d = DRINKS[key];
    if (d.price && !env.money(-d.price)) { $("bar-says").textContent = "No coins, no fizz. Water is free, though!"; return env.play("nibble"); }
    env.me.act = 0.9; env.play("back", 0.6); glass = { key, until: clock + 8 };
    if (key === "water") { cups = 0; if (fuzzy > 0) { fuzzy = 0; blur(); } $("bar-says").textContent = "Good choice. Clear head, happy feet."; } else {
      cups = Math.min(FUZZY.cups, cups + d.cups); sober = FUZZY.forget;
      $("bar-says").textContent = cups >= FUZZY.cups ? "Easy now! That's your third. The room will feel a bit soft." : d.cups ? pick(["Cheers!", "That one glows in the dark.", "Slowly, it's strong."]) : "Bubbles without trouble.";
      if (cups >= FUZZY.cups && !fuzzy) { fuzzy = FUZZY.lasts; blur(); setTimeout(() => { if (env.open() === "barcounter") env.panel(""); env.tip("Everything is so fuzzy\u2026"); }, 1300); }
    }
    counted();
  }
  function blur() { document.body.classList.toggle("fuzzy", fuzzy > 0); }
  function bar() { talk("hello"); counted(); env.panel("barcounter"); }
  $("bar-wear").addEventListener("click", () => { env.panel(""); env.wear(); });
  function decks() { tab(own.tab); decksUp(); env.panel("mixer"); wave(); }
  function stop() { sing(false); fuzzy = 0; blur(); }

  // ---------- drawing ----------
  const COLOURS = ["#ff5ec8", "#5cf0ff", "#ffd64a", "#8a6aff", "#b0ff4a", "#ff8a3a"];
  const text = (c, words, x, y, size, colour = "#fff") => { c.font = size + "px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "#1a0c34"; c.strokeText(words, x, y); c.fillStyle = colour; c.fillText(words, x, y); };
  function under(c) { // the dance floor lights up tile by tile
    const now = env.calm() ? 0 : beat(); const p = env.calm() ? 0.5 : pulse(); const main = SONGS[mix.song].colour;
    for (let i = 0; i < 12; i += 1) for (let j = 0; j < 7; j += 1) {
      const kind = Math.floor(now / 16) % 3;
      const lit = kind === 0 ? (i + j + now) % 4 === 0 : kind === 1 ? Math.floor(Math.hypot(i - 5.5, (j - 3) * 1.4)) % 4 === now % 4 : Math.abs(Math.sin(i * 12.9 + j * 78.2 + now * 3.7) * 43758) % 1 < 0.3;
      c.globalAlpha = lit ? 0.34 + p * 0.4 : 0.13; c.fillStyle = lit ? ((i + j) % 2 ? main : COLOURS[(i * 2 + j + Math.floor(now / 8)) % 6]) : (i + j) % 2 ? "#8a7ae0" : "#5a48b0";
      c.fillRect(396 + i * 41 + 1, 329 + Math.round(j * 40.4) + 1, 39, 38);
      if (lit) { c.globalAlpha = 0.5; c.fillStyle = "#fff"; c.fillRect(396 + i * 41 + 4, 329 + Math.round(j * 40.4) + 4, 10, 3); }
    }
    c.globalAlpha = 1;
  }
  function person(c, k, x, y, frame, face, hop = 0, d = null) {
    const image = env.picture("club/" + k + frame); if (!image.naturalWidth) return;
    c.fillStyle = "rgba(10,4,30,.4)"; c.beginPath(); c.ellipse(x, y - 1, 16, 5, 0, 0, 7); c.fill();
    c.save(); if (d) holdDance(c, x, y, face, d); else { c.translate(Math.round(x), Math.round(y - hop)); c.scale(face, 1); } c.drawImage(image, -32, -77); c.restore();
  }
  const moveOf = (name, later = 0) => (DANCES[name] || DANCES.bounce)(beats() + later);
  function things(list, c) {
    const still = env.calm(); const p = still ? 0 : pulse(); const now = still ? 0 : beat();
    crowd.forEach((o) => list.push({ y: o.y, draw() {
      const dancing = o.does === "dance" && !o.moving && o.talk <= 0;
      if (dancing && !still) { const d = moveOf(mob > 0 ? mobDance : o.dance, mob > 0 ? 0 : o.off > 0.5 ? 1 : 0); return person(c, o.k + o.look, o.x, o.y, d.pose, o.face, 0, d); }
      person(c, o.k + o.look, o.x, o.y, o.does === "drink" && !o.moving ? 2 : dancing ? (now + (o.off > 0.5 ? 1 : 0)) % 2 : o.moving ? Math.floor(clock * 6) % 2 : 0, dancing && now % 8 > 3 ? -o.face : o.face, dancing ? Math.round(Math.abs(Math.sin(p * Math.PI)) * 7) : 0);
    } }));
    const bar1 = WORLD.places.club.props.find((q) => q[5] === "clubbar"); const booth = WORLD.places.club.props.find((q) => q[5] === "djbooth");
    if (bar1) list.push({ y: bar1[2] - 1, draw: () => person(c, "barman", bar1[1] - 240 + barman.x, bar1[2] - 26, Math.floor(clock * 1.5) % 4 === 0 ? 1 : 0, 1) });
    if (booth) list.push({ y: booth[2] - 1, draw: () => person(c, "dj", booth[1], booth[2] - 34, mob > 0 ? 3 : now % 2, 1, Math.round(p * 4)) });
    if (booth && bot.on) list.push({ y: 9000, draw() { text(c, trans && trans.phase !== "wait" ? KINDS[trans.kind].toUpperCase() + "!" : "FREESTYLE!", booth[1], booth[2] - 124 + Math.round(p * -4), 17, SONGS[mix.song].colour); } });
    if (glass.key && clock < glass.until) list.push({ y: env.me.y + 0.3, draw() { const image = env.picture("club/drink_" + glass.key); if (image.naturalWidth) c.drawImage(image, Math.round(env.me.x + env.me.face * 15 - 12), Math.round(env.me.y - 36), 24, 24); } });
  }
  function over(c, view) {
    const still = env.calm(); const p = still ? 0.4 : pulse(); const t = still ? 0 : clock;
    c.fillStyle = "rgba(14,4,46,.36)"; c.fillRect(view.x - 1, view.y - 1, view.w + 2, view.h + 2);
    c.save(); c.globalCompositeOperation = "lighter";
    const glow = (x, y, r, colour, power) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha = power; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    for (let i = 0; i < 6; i += 1) { // moving lamps on the ceiling
      const x0 = 340 + i * 120; const x1 = 640 + Math.sin(t * 0.7 + i * 1.3) * 300; const y1 = 480 + Math.cos(t * 0.5 + i * 2.1) * 110; const colour = i % 2 ? SONGS[mix.song].colour : COLOURS[i];
      const g = c.createLinearGradient(x0, 90, x1, y1); g.addColorStop(0, colour); g.addColorStop(1, "rgba(0,0,0,0)");
      c.globalAlpha = 0.13 + p * 0.09; c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 5, 90); c.lineTo(x0 + 5, 90); c.lineTo(x1 + 60, y1); c.lineTo(x1 - 60, y1); c.fill();
      glow(x1, y1, 78, colour, 0.22 + p * 0.12);
    }
    glow(240, 230, 210, "#ffb04a", 0.3); glow(640, 220, 190, SONGS[mix.song].colour, 0.24 + p * 0.16); glow(env.me.x, env.me.y - 24, 80, "#8a7aff", 0.25);
    for (let i = 0; i < 26; i += 1) { const a = i * 2.4 + t * 0.35; c.globalAlpha = 0.5; c.fillStyle = "#fff"; c.fillRect(Math.round(640 + Math.cos(a) * (120 + (i * 53) % 420)), Math.round(440 + Math.sin(a) * (60 + (i * 37) % 240)), 4, 3); }
    if (flash > 0 && !still) { c.globalAlpha = flash * 0.4; c.fillStyle = SONGS[mix.song].colour; c.fillRect(view.x, view.y, view.w, view.h); }
    c.restore();
    bits.forEach((q) => { c.globalAlpha = Math.min(1, q.life); c.fillStyle = q.colour; c.fillRect(Math.round(q.x), Math.round(q.y), 4, 4); }); c.globalAlpha = 1;
    crowd.forEach((o) => { if (o.says && (o.talk > 0 || o.sayLeft > 0)) text(c, o.says, o.x, o.y - 86, 14, o.talk > 0 ? "#fff" : SONGS[mix.song].colour); });
  }
  return { moveOf, get mob() { return mob; }, step, stop, bar, decks, drink, verb, use, receive, under, things, over, choose, theDrop, mix, crowd, bot, get trans() { return trans; }, get plan() { return plan; }, get decks2() { return [deck, spare]; }, mixTo, think, react, perform, surprise, freestyle, get cups() { return cups; }, get fuzzy() { return fuzzy; }, get level() { if (!scope) return 0; const d = new Uint8Array(128); scope.getByteFrequencyData(d); return Math.max(...d); } };
}
