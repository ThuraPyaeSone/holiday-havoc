// The nightclub: remix the music, dance, talk to Olive at the bar, and mind the third cup.
// The songs are our own: art/make_tracks.py makes them from nothing. Only the song that plays is loaded.
const SONGS = [
  { name: "Neon Highway", style: "Heavy bass", file: "highway", bpm: 136, colour: "#b04aff" },
  { name: "Dragon Drop", style: "Huge bass", file: "dragon", bpm: 140, colour: "#ff4a4a" },
  { name: "Turbo Dumpling", style: "Super fast", file: "turbo", bpm: 155, colour: "#b0ff4a" },
  { name: "Coconut Bounce", style: "Reggaeton", file: "coconut", bpm: 96, colour: "#ffd64a" },
  { name: "Rainy Window", style: "Lo-fi chill", file: "rain", bpm: 82, colour: "#5cc8ff" },
  { name: "Final Boss", style: "8-bit arcade", file: "arcade", bpm: 160, colour: "#5cf0a0" },
  { name: "Jungle Cloud", style: "Drum & bass", file: "jungle", bpm: 174, colour: "#8a7aff" },
  { name: "Savanna Moon", style: "Afro house", file: "savanna", bpm: 120, colour: "#ffa03a" },
  { name: "Sugar Dumpling", style: "1950s soul", file: "sugar", bpm: 116, colour: "#ff9ab0" },
  { name: "Butter Shoes", style: "Slow funk", file: "butter", bpm: 104, colour: "#ff5ec8" },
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

function makeClub(env) {
  const $ = (id) => document.getElementById(id);
  const any = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const saved = Number(env.store("song"));
  const mix = { song: SONGS[saved] ? saved : 0, layers: { boom: false, echo: false, radio: false, wobble: false, hall: false, chipmunk: false, pump: false, muffle: false }, speed: 100, bass: 0, treble: 0, stop: false };
  const own = { vol: env.store("clubvol") === null ? 100 : Math.max(0, Math.min(100, Number(env.store("clubvol")) || 0)), again: env.store("clubagain") === "1", tab: "songs", held: false }; // only on this device
  let clock = 0;

  // ---------- the music ----------
  let bus = null; let filter = null; let noise = null; let scope = null; let ears = 0; let drop = 0; let tape = null; let playing = -1; let retry = 0; let fx = null;
  function wire() {
    const ac = env.speaker();
    if (bus) return ac;
    const knob = (value) => { const g = ac.createGain(); g.gain.value = value; return g; };
    const sieve = (type, pitch, q = 0.7) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = pitch; f.Q.value = q; return f; };
    bus = knob(0); filter = sieve("allpass", 1000); scope = ac.createAnalyser(); scope.fftSize = 256;
    tape = new Audio(); tape.loop = own.again; tape.preload = "auto"; tape.preservesPitch = true;
    tape.addEventListener("ended", () => skip(1, false)); // on to the next song
    // the song goes through every effect, and each of them has its own knob
    const boom = sieve("lowshelf", 120); const wah = sieve("lowpass", 20000, 1); const sharp = sieve("highshelf", 3800); const thin = sieve("highpass", 10); const dull = sieve("lowpass", 20000);
    const late = ac.createDelay(1); const again = knob(0.42); const wet = knob(0); const chop = knob(1);
    const lfo = ac.createOscillator(); const deep = knob(0); lfo.frequency.value = 2; lfo.connect(deep).connect(wah.detune); lfo.start();
    ac.createMediaElementSource(tape).connect(bus);
    const beatGain = knob(1); const pumper = ac.createOscillator(); const pumpDeep = knob(0); pumper.type = "sawtooth"; pumper.connect(pumpDeep).connect(beatGain.gain); pumper.start(); // breathes with the beat
    const room = ac.createConvolver(); const tail = ac.createBuffer(2, ac.sampleRate * 2, ac.sampleRate); for (let k = 0; k < 2; k += 1) { const d = tail.getChannelData(k); for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; } room.buffer = tail; const hall = knob(0);
    bus.connect(chop).connect(beatGain).connect(boom).connect(sharp).connect(wah).connect(thin).connect(dull).connect(filter);
    filter.connect(scope); filter.connect(room).connect(hall).connect(scope); filter.connect(late); late.connect(again).connect(late); late.connect(wet).connect(scope); scope.connect(env.music());
    fx = { chop, sharp, hall, pumper, pumpDeep, beatGain, boom, wah, thin, dull, late, wet, lfo, deep };
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return ac;
  }

  // ---------- DJ Wobble's freestyle ----------
  // Every eight beats he makes something up: drums on top, chopping, scratching, a horn, new effects, a drop or the next song.
  const MOVES = ["chop", "hats", "roll", "scratch", "horn", "stomp", "clap"]; const PADS = { horn: "Air horn", scratch: "Scratch", roll: "Drum roll", clap: "Claps", stomp: "Big drum", hats: "Hi-hats", chop: "Chop", siren: "Siren", laser: "Laser", hey: "Hey!", bell: "Bell", boom: "Boom" };
  const bot = { on: false, mine: false, last: -1, bars: 0, drops: 0, name: "", seen: "", heard: 0 };
  const NAMES = [["Wobble's", "Midnight", "Soft", "Turbo", "Fluffy", "Cosmic", "Sleepy", "Golden", "Bubbly"], ["Penguin", "Noodle", "Laser", "Pancake", "Thunder", "Dumpling", "Rocket", "Jelly", "Moon"], ["Remix", "Freestyle", "Edit", "Bootleg", "Mash", "Dub"]];
  const called = () => NAMES.map(pick).join(" ");
  function noisy(t, type, pitch, to, loud, long) { const ac = env.speaker(); const s = ac.createBufferSource(); const f = ac.createBiquadFilter(); const g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = type === "bandpass" ? 2.2 : 0.7; f.frequency.setValueAtTime(pitch, t); f.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.001, t + long); s.connect(f).connect(g).connect(env.music()); s.start(t, Math.random() * 0.4, long + 0.02); }
  function tone(t, type, pitch, to, loud, long) { const ac = env.speaker(); const o = ac.createOscillator(); const g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(pitch, t); o.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + long); o.connect(g).connect(env.music()); o.start(t); o.stop(t + long + 0.02); }
  const kick = (t, loud = 0.42) => tone(t, "sine", 140, 42, loud, 0.2); const clap = (t, loud = 0.2) => { noisy(t, "bandpass", 1700, 1300, loud, 0.13); noisy(t + 0.012, "bandpass", 2100, 1500, loud * 0.7, 0.1); }; const hat = (t, loud = 0.06) => noisy(t, "highpass", 8500, 8000, loud, 0.045);
  function perform(move) {
    if (!bus || !ears || drop > 0 || tape.paused || !Object.hasOwn(PADS, move)) return;
    const q = beatLong(); const t = env.speaker().currentTime + Math.max(0.03, (1 - beats() % 1) % 1 * q); // on the next beat
    if (move === "chop") { const cut = pick([2, 2, 3, 4]); for (let i = 0; i < 4 * cut; i += 1) { const at = t + i * q / cut; fx.chop.gain.setValueAtTime(1, at); fx.chop.gain.setTargetAtTime(0.06, at + q / cut * 0.5, 0.008); } fx.chop.gain.setTargetAtTime(1, t + 4 * q, 0.01); }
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
  function jam() { // only on the device of the player who asked him
    const b = beat(); if (b % 8 || b === bot.last || drop > 0 || !ears || tape.paused) return;
    bot.last = b; bot.bars += 1;
    if (bot.bars % 6 === 0) { bot.drops += 1; return dropAll(); }
    if (bot.bars % 6 === 1 && bot.drops && bot.drops % 2 === 0) { bot.drops += 1; surprise(false); return; } // the next song
    if (Math.random() < 0.45) { shuffle(); if (Math.random() < 0.4) mix.speed = Math.round(Math.max(92, Math.min(112, mix.speed + any(-6, 6)))); decksUp(); tell(); }
    both(pick(MOVES.filter((move) => move !== bot.seen)));
    if (Math.random() < 0.35) both(pick(["hats", "clap"]));
  }
  function surprise(loud = true) {
    shuffle(); mix.speed = Math.round(any(94, 112)); bot.name = called(); bot.last = -1;
    choose(pick(SONGS.map((_, i) => i).filter((i) => i !== mix.song))); tell();
    if (loud) setTimeout(() => both(pick(MOVES)), 1500);
  }
  function freestyle(on, mine = true) {
    bot.on = on; bot.mine = on && mine; bot.last = -1; bot.bars = 0; bot.drops = 0;
    if (on && mine) { bot.name = called(); shuffle(); }
    if (!on) { bot.name = ""; if (mine) { Object.keys(mix.layers).forEach((key) => { mix.layers[key] = false; }); mix.speed = 100; } }
    decksUp();
  }
  const beatLong = () => 60 / (SONGS[mix.song].bpm * mix.speed / 100 * (mix.layers.chipmunk ? 1.22 : 1)); // seconds
  function turnKnobs() {
    if (!fx) return;
    const t = env.speaker().currentTime; const { boom, echo, radio, wobble, hall, chipmunk, pump, muffle } = mix.layers; const to = (knob, value) => knob.setTargetAtTime(value, t, 0.05);
    to(fx.boom.gain, (boom ? 7 : 0) + mix.bass); to(fx.sharp.gain, mix.treble); to(fx.hall.gain, hall ? 0.16 : 0); to(fx.pumpDeep.gain, pump ? 0.42 : 0); to(fx.beatGain.gain, pump ? 0.62 : 1); fx.pumper.frequency.setTargetAtTime(1 / beatLong(), t, 0.03); to(fx.wet.gain, echo ? 0.5 : 0); fx.late.delayTime.setTargetAtTime(Math.min(0.9, beatLong() * 0.75), t, 0.1);
    to(fx.thin.frequency, radio ? 480 : 10); to(fx.dull.frequency, radio ? 2600 : muffle ? 420 : 20000);
    to(fx.wah.frequency, wobble ? 900 : 20000); to(fx.wah.Q, wobble ? 7 : 1); to(fx.deep.gain, wobble ? 2200 : 0); fx.lfo.frequency.setTargetAtTime(2 / beatLong(), t, 0.05);
    tape.preservesPitch = !chipmunk; tape.playbackRate = mix.speed / 100 * (chipmunk ? 1.22 : 1); tape.loop = own.again;
    if (ears) bus.gain.setTargetAtTime(0.85 * own.vol / 100, t, 0.05);
  }
  let loaded = false;
  const kept = {}; // whole songs, so that you can jump to any place in them
  function fetched(n) {
    const url = "audio/club/own_" + SONGS[n].file + ".mp3";
    return kept[n] = kept[n] || fetch(url).then((got) => { if (!got.ok) throw new Error(got.status); return got.blob(); }).then((blob) => URL.createObjectURL(blob)).catch(() => { delete kept[n]; return url; });
  }
  function start() { // a phone may refuse until the next tap, so it is tried again
    if (playing !== mix.song) { playing = mix.song; const n = mix.song; loaded = false; tape.pause(); fetched(n).then((url) => { if (playing !== n) return; loaded = true; tape.src = url; turnKnobs(); retry = 0; }); }
    if (mix.stop) { if (!tape.paused) tape.pause(); return; }
    if (tape.paused && loaded && clock > retry) { retry = clock + 0.8; tape.play().catch(() => {}); }
  }
  function sing(inside) {
    try {
      const ac = env.speaker();
      if (!inside) { if (bus && ears) { bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0, ac.currentTime, 0.12); ears = 0; clearTimeout(sing.quiet); sing.quiet = setTimeout(() => { if (!ears) tape.pause(); }, 700); } return; }
      wire();
      if (ac.state !== "running") return;
      if (!ears) { ears = 1; retry = 0; turnKnobs(); bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0.85 * own.vol / 100, ac.currentTime, 0.3); }
      start();
    } catch (e) {}
  }
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((name) => addEventListener(name, () => { if (ears && tape && tape.paused && loaded && !mix.stop && !tape.ended) tape.play().catch(() => {}); })); // a phone wants a tap first
  function theDrop() { // everything goes thin, then it all comes back
    if (drop > 0 || !bus) return;
    const ac = env.speaker(); const long = beatLong() * 8; const t = ac.currentTime;
    drop = long;
    filter.type = "highpass"; filter.frequency.cancelScheduledValues(t); filter.frequency.setValueAtTime(30, t); filter.frequency.exponentialRampToValueAtTime(3200, t + long);
    const rise = ac.createOscillator(); const g = ac.createGain(); rise.type = "sawtooth"; rise.frequency.setValueAtTime(160, t); rise.frequency.exponentialRampToValueAtTime(1900, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + long); rise.connect(g).connect(env.music()); rise.start(t); rise.stop(t + long);
  }
  function landed() { // a deep boom and a crash
    const ac = env.speaker(); const t = ac.currentTime;
    filter.type = "allpass"; filter.frequency.cancelScheduledValues(t); filter.frequency.setValueAtTime(1000, t);
    const kick = ac.createOscillator(); const g = ac.createGain(); kick.frequency.setValueAtTime(150, t); kick.frequency.exponentialRampToValueAtTime(38, t + 0.16); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); kick.connect(g).connect(env.music()); kick.start(t); kick.stop(t + 0.75);
    const crash = ac.createBufferSource(); const f = ac.createBiquadFilter(); const h = ac.createGain(); crash.buffer = noise; f.type = "highpass"; f.frequency.value = 4000; h.gain.setValueAtTime(0.22, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.95); crash.connect(f).connect(h).connect(env.music()); crash.start(t);
    flash = 1; confetti(640, 420, 90);
  }
  const beats = () => (ears && tape && !tape.paused && playing === mix.song ? tape.currentTime * SONGS[mix.song].bpm / 60 : clock / beatLong());
  const pulse = () => 1 - beats() % 1; // 1 on the beat, then it fades
  const beat = () => Math.floor(beats());

  // ---------- the guests ----------
  const LINES = { bunny: ["I only know one move. Watch!", "Is it louder now, or is it me?"], bear: ["My feet hurt. I love it.", "I lost my friend. He is a panda."], frog: ["This is my song! They're all my song.", "Hop. Hop. Hop."], cat: ["I'm not dancing. I'm just standing with style.", "Who spilled the galaxy?"], fox: ["Try the DJ booth, press Drop!", "I know the owner. I think."], panda: ["Nine years. Same dance.", "Feel it in the belly."] };
  const crowd = Array.from({ length: 11 }, (_, i) => { const x = any(430, 850); const y = any(360, 590); return { k: ["bunny", "bear", "frog", "cat", "fox", "panda"][i % 6], x, y, tx: x, ty: y, does: "dance", left: any(4, 20), face: i % 2 ? 1 : -1, off: Math.random(), says: "", talk: 0 }; });
  const barman = { x: 240, tx: 240 };
  function send(o, does) {
    o.does = does; o.left = any(9, 26);
    if (does === "dance") { o.tx = any(420, 860); o.ty = any(355, 600); } else if (does === "drink") { o.tx = any(120, 390); o.ty = any(300, 345); } else { o.tx = pick([any(960, 1160), any(150, 330)]); o.ty = any(470, 680); }
  }
  let flash = 0; let bits = [];
  function confetti(x, y, many) { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-200, 200), y: y + any(-200, 0), vx: any(-60, 60), vy: any(-120, 40), life: any(1, 2.4), colour: pick(["#ff5ec8", "#5cf0ff", "#ffd64a", "#b0ff4a", "#fff"]) }); }
  let cups = 0; let fuzzy = 0; let sober = 0;
  function step(dt, inside) {
    clock += dt;
    if (cups && !fuzzy && (sober -= dt) <= 0) { cups -= 1; sober = FUZZY.forget; }
    if (fuzzy > 0 && (fuzzy -= dt) <= 0) { fuzzy = 0; cups = 0; blur(); env.tip("Your head is clear again."); }
    sing(inside);
    if (drop > 0 && (drop -= dt) <= 0) { drop = 0; if (inside) landed(); else if (filter) { filter.type = "allpass"; filter.frequency.cancelScheduledValues(0); filter.frequency.value = 1000; } }
    if (!inside) { if (bot.mine) { freestyle(false); tell(); } return; }
    if (bot.mine) jam(); else if (bot.on && clock > bot.heard + 45) freestyle(false, false); // the friend who asked him is gone
    flash = Math.max(0, flash - dt * 1.4);
    crowd.forEach((o) => {
      if (o.talk > 0) { o.talk -= dt; o.face = env.me.x < o.x ? -1 : 1; o.moving = false; return; }
      const dx = o.tx - o.x; const dy = o.ty - o.y; const far = Math.hypot(dx, dy); o.moving = far > 4;
      if (o.moving) { const v = Math.min(1, 58 * dt / far); o.x += dx * v; o.y += dy * v; if (Math.abs(dx) > 2) o.face = Math.sign(dx); return; }
      if ((o.left -= dt) <= 0) send(o, o.does === "dance" ? pick(["drink", "drink", "rest", "dance"]) : "dance");
      if (Math.random() < dt * 0.02) { o.says = pick(["\u266a", "!", "\u2665", "\u266b"]); o.sayLeft = 1.8; }
      if (o.sayLeft > 0) o.sayLeft -= dt; else if (o.talk <= 0) o.says = "";
    });
    for (let i = 0; i < crowd.length; i += 1) for (let j = i + 1; j < crowd.length; j += 1) { const a = crowd[i]; const b = crowd[j]; const dx = a.x - b.x; const dy = (a.y - b.y) * 1.8; const far = Math.hypot(dx, dy) || 1; if (far < 46) { const v = (46 - far) / far * Math.min(1, dt * 3) * 0.5; a.x += dx * v; a.y += dy * v * 0.5; b.x -= dx * v; b.y -= dy * v * 0.5; } }
    if (Math.abs(barman.tx - barman.x) < 2) { if (Math.random() < dt * 0.4) barman.tx = any(150, 330); } else barman.x += Math.sign(barman.tx - barman.x) * 34 * dt;
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; }); bits = bits.filter((p) => p.life > 0);
    if (env.open() === "mixer") wave();
  }
  const near = (me) => crowd.filter((o) => !o.moving).map((o) => [Math.hypot(o.x - me.x, (o.y - me.y) * 1.3), o]).filter(([far]) => far < 46).sort((a, b) => a[0] - b[0])[0]?.[1];
  const onFloor = (me) => Math.abs(me.x - 640) < 252 && Math.abs(me.y - 470) < 148;
  function verb(me) { return onFloor(me) ? "Dance" : near(me) ? "Chat" : ""; }
  function use(me) {
    if (onFloor(me)) { me.act = 1.2; confetti(me.x, me.y - 30, 10); env.play("tick", 0.3); if (env.online()) env.send({ k: "act" }); return; }
    const o = near(me); if (o) { o.says = pick(LINES[o.k]); o.talk = 4; env.play("nibble", 0.5); }
  }

  // ---------- the DJ booth ----------
  $("mixer-songs").replaceChildren(...SONGS.map((s, i) => { const b = document.createElement("button"); const dot = document.createElement("i"); const name = document.createElement("b"); const small = document.createElement("small"); dot.style.background = s.colour; name.textContent = s.name; small.textContent = s.style; b.append(dot, name, small); b.addEventListener("click", () => { choose(i); tell(); }); return b; }));
  $("mixer-layers").replaceChildren(...[["boom", "Bass"], ["echo", "Echo"], ["hall", "Big hall"], ["pump", "Pump"], ["wobble", "Wobble"], ["radio", "Radio"], ["muffle", "Next door"], ["chipmunk", "Chipmunk"]].map(([key, name]) => { const b = document.createElement("button"); b.textContent = name; b.dataset.layer = key; b.addEventListener("click", () => { mix.layers[key] = !mix.layers[key]; decksUp(); tell(); }); return b; }));
  $("mixer-pads").replaceChildren(...Object.entries(PADS).map(([key, name]) => { const b = document.createElement("button"); b.textContent = name; b.addEventListener("click", () => { if (mix.stop) return env.tip("Press play first."); both(key); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }); return b; }));
  const tab = (key) => { own.tab = key; ["songs", "sound", "pads"].forEach((one) => { $("mixer-tab-" + one).setAttribute("aria-pressed", one === key); $("mixer-in-" + one).hidden = one !== key; }); };
  ["songs", "sound", "pads"].forEach((one) => $("mixer-tab-" + one).addEventListener("click", () => tab(one)));
  function skip(by, share = true) { mix.stop = false; choose((mix.song + by + SONGS.length) % SONGS.length); if (share) tell(); }
  $("mixer-prev").addEventListener("click", () => { if (tape && tape.currentTime > 4) { tape.currentTime = 0; return; } skip(-1); }); // first back to the start, like every player
  $("mixer-skip").addEventListener("click", () => skip(1));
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
  function choose(i) { if (i !== mix.song) { mix.song = i; retry = 0; env.store("song", i); if (ears) start(); } decksUp(); }
  function decksUp() {
    [...$("mixer-songs").children].forEach((b, i) => b.setAttribute("aria-pressed", i === mix.song));
    [...$("mixer-layers").children].forEach((b) => b.setAttribute("aria-pressed", mix.layers[b.dataset.layer]));
    $("mixer-tempo").value = mix.speed; $("mixer-bass").value = mix.bass; $("mixer-treble").value = mix.treble; $("mixer-vol").value = own.vol;
    $("mixer-play").className = mix.stop ? "main play" : "main pause"; $("mixer-play").setAttribute("aria-label", mix.stop ? "Play" : "Pause"); $("mixer-again").setAttribute("aria-pressed", own.again); $("mixer-now").textContent = SONGS[mix.song].name;
    const s = SONGS[mix.song];
    $("mixer-free").setAttribute("aria-pressed", bot.on); $("mixer-remix").textContent = bot.name ? s.name + ", " + bot.name : "";
    turnKnobs();
  }
  function tell() { if (env.online()) env.send({ k: "club", song: mix.song, on: Object.values(mix.layers).map(Number), speed: mix.speed, stop: mix.stop ? 1 : 0, eq: [mix.bass, mix.treble], free: bot.on ? 1 : 0, name: bot.name }); }
  function receive(data, from) {
    bot.heard = clock;
    if (data.drop && env.place() === "club") theDrop();
    if (typeof data.move === "string" && env.place() === "club") perform(data.move);
    if (!SONGS[data.song] || !Array.isArray(data.on) || data.on.length > 8 || !Number.isFinite(data.speed)) return;
    const other = data.song !== mix.song;
    if (data.free !== undefined && Boolean(data.free) !== bot.on) { freestyle(Boolean(data.free), false); if (bot.on && env.place() === "club") env.tip(env.nameOf(from) + " lets DJ Wobble freestyle."); }
    bot.name = typeof data.name === "string" ? data.name.slice(0, 50) : "";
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
  function person(c, k, x, y, frame, face, hop = 0) {
    const image = env.picture("club/" + k + frame); if (!image.naturalWidth) return;
    c.fillStyle = "rgba(10,4,30,.4)"; c.beginPath(); c.ellipse(x, y - 1, 16, 5, 0, 0, 7); c.fill();
    c.save(); c.translate(Math.round(x), Math.round(y - hop)); c.scale(face, 1); c.drawImage(image, -32, -77); c.restore();
  }
  function things(list, c) {
    const still = env.calm(); const p = still ? 0 : pulse(); const now = still ? 0 : beat();
    crowd.forEach((o) => list.push({ y: o.y, draw() {
      const dancing = o.does === "dance" && !o.moving && o.talk <= 0;
      person(c, o.k, o.x, o.y, o.does === "drink" && !o.moving ? 2 : dancing ? (now + (o.off > 0.5 ? 1 : 0)) % 2 : o.moving ? Math.floor(clock * 6) % 2 : 0, dancing && now % 8 > 3 ? -o.face : o.face, dancing ? Math.round(Math.abs(Math.sin(p * Math.PI)) * 7) : 0);
    } }));
    const bar1 = WORLD.places.club.props.find((q) => q[5] === "clubbar"); const booth = WORLD.places.club.props.find((q) => q[5] === "djbooth");
    if (bar1) list.push({ y: bar1[2] - 1, draw: () => person(c, "barman", bar1[1] - 240 + barman.x, bar1[2] - 26, Math.floor(clock * 1.5) % 4 === 0 ? 1 : 0, 1) });
    if (booth) list.push({ y: booth[2] - 1, draw: () => person(c, "dj", booth[1], booth[2] - 34, now % 2, 1, Math.round(p * 4)) });
    if (booth && bot.on) list.push({ y: 9000, draw() { text(c, "FREESTYLE!", booth[1], booth[2] - 124 + Math.round(p * -4), 17, SONGS[mix.song].colour); } });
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
  return { step, stop, bar, decks, drink, verb, use, receive, under, things, over, choose, theDrop, mix, crowd, bot, perform, surprise, freestyle, get cups() { return cups; }, get fuzzy() { return fuzzy; }, get level() { if (!scope) return 0; const d = new Uint8Array(128); scope.getByteFrequencyData(d); return Math.max(...d); } };
}
