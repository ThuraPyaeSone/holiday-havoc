// The nightclub: remix the music, dance, talk to Olive at the bar, and mind the third cup.
// Every song is made up here and played by the browser itself. Nothing is copied from real songs.
// d: drums, 16 steps a bar (k kick, s snare, h hat, o open hat, c clap, b cowbell). b: bass, l: lead, semitones above the chord or the key.
const SONGS = [
  { name: "Neon Puddle", style: "House", bpm: 124, key: 45, colour: "#ff5ec8", chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], roots: [0, -4, 3, -2],
    d: { k: "x...x...x...x...", c: "....x.......x...", o: "..x...x...x...x.", h: "x.x.x.x.x.x.xxx." }, b: "..0.0..0..0.0.7.", stab: "x..x..x...x..x..", l: "12..15..19..17.15..12..10..12...", tone: "square", low: "sawtooth" },
  { name: "Midnight Goose", style: "Trap", bpm: 142, key: 41, colour: "#8a6aff", chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-5, -1, 2]], roots: [0, 0, -4, -5],
    d: { k: "x.....x...x.....", c: "........x.......", h: "x.x.x.xxx.x.xxxx", o: "..............x." }, b: "0.....0...0..3..", stab: "x...............", l: "24...22.19......24...27.26......", tone: "triangle", low: "sine", glide: true },
  { name: "Mango Sundown", style: "Afrobeat", bpm: 106, key: 43, colour: "#ffa03a", chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14]], roots: [0, -3, 5, 7],
    d: { k: "x..x..x.....x...", s: "...x..x....x..x.", h: "x.xxx.xxx.xxx.xx", c: "..........x....." }, b: "0..0..7...0.5...", stab: "...x..x....x..x.", l: "19.16.12..14.16...12.9...12.14..", tone: "triangle", low: "triangle" },
  { name: "Sugar Laser", style: "Dance pop", bpm: 128, key: 48, colour: "#5cf0ff", chords: [[0, 4, 7], [7, 11, 14], [-3, 0, 4], [5, 9, 12]], roots: [0, -5, -3, 5],
    d: { k: "x...x...x...x.x.", c: "....x.......x..x", h: "..x...x...x...x.", o: "......x.......x." }, b: "0.0.0.0.0.0.0.12", stab: "x..x..x.x..x..x.", l: "12.16.19.24.19.16.14.16.19.21.19", tone: "square", low: "sawtooth" },
  { name: "Ghost Garage", style: "Phonk", bpm: 134, key: 40, colour: "#ff4a4a", chords: [[0, 3, 7], [0, 3, 7], [1, 5, 8], [-2, 1, 5]], roots: [0, 0, 1, -2],
    d: { k: "x..x..x.x..x..x.", c: "....x.......x...", h: "xxxxxxxxxxxxxxxx" }, b: "0..0..0.0..0..0.", stab: "", l: "24..24.27.24.22.19..24.27..29.27.", tone: "bell", low: "square", dirty: true },
  { name: "Chrome Flamingo", style: "Synthwave", bpm: 104, key: 45, colour: "#ff7ab0", chords: [[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -4, 0, 5], [-2, 2, 5, 10]], roots: [0, -4, -7, -2],
    d: { k: "x...x...x...x...", s: "....x.......x...", h: "x.x.x.x.x.x.x.x." }, b: "0000000000000000", stab: "x...............", l: "19...15.12......17..15..14.12...", tone: "sawtooth", low: "sawtooth", long: true },
  { name: "Rain on Tape", style: "Lo-fi", bpm: 82, key: 46, colour: "#8af0b0", chords: [[0, 3, 7, 10, 14], [5, 8, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], roots: [0, 5, -2, 3],
    d: { k: "x......x..x.....", s: "....x.......x...", h: "x.x.x.x.x.x.x.xx" }, b: "0.....7...0.....", stab: "x.....x.........", l: "14...12.10...........7..10..12..", tone: "triangle", low: "sine", swing: 0.22 },
  { name: "Rocket Hamster", style: "Drum and bass", bpm: 174, key: 43, colour: "#b0ff4a", chords: [[0, 3, 7, 14], [0, 3, 7, 14], [-4, 0, 3, 10], [-2, 2, 5, 12]], roots: [0, 0, -4, -2],
    d: { k: "x.........x.....", s: "....x.......x...", h: "x.x.x.xxx.x.x.x.", o: "......x........." }, b: "0..0..3...0..-2.", stab: "x...............", l: "19......22..19....17......15....", tone: "sine", low: "sawtooth", long: true },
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
  const mix = { song: SONGS[saved] ? saved : 0, layers: { drums: true, bass: true, chords: true, lead: true }, speed: 100 };
  let clock = 0;

  // ---------- the music ----------
  let bus = null; let filter = null; let noise = null; let scope = null; let next = 0; let at16 = 0; let ears = 0; let drop = 0; let beatAt = 0;
  const hertz = (note) => 440 * 2 ** ((note - 69) / 12);
  function wire() {
    const ac = env.speaker();
    if (bus) return ac;
    bus = ac.createGain(); bus.gain.value = 0; filter = ac.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 18000; scope = ac.createAnalyser(); scope.fftSize = 256;
    bus.connect(filter); filter.connect(scope); scope.connect(env.output());
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return ac;
  }
  function voice(type, pitch, at, long, loud, { to = 0, cut = 0, open = 0, soft = 0.004 } = {}) {
    const ac = env.speaker(); const osc = ac.createOscillator(); const gain = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(pitch, at); if (to) osc.frequency.exponentialRampToValueAtTime(to, at + Math.min(long, 0.12));
    gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(loud, at + soft); gain.gain.exponentialRampToValueAtTime(0.0006, at + long);
    let last = osc;
    if (cut) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 4; f.frequency.setValueAtTime(open || cut, at); f.frequency.exponentialRampToValueAtTime(cut, at + long * 0.7); osc.connect(f); last = f; }
    last.connect(gain).connect(bus); osc.start(at); osc.stop(at + long + 0.03);
  }
  function hiss(at, long, loud, kind, pitch) {
    const ac = env.speaker(); const from = ac.createBufferSource(); const f = ac.createBiquadFilter(); const gain = ac.createGain();
    from.buffer = noise; f.type = kind; f.frequency.value = pitch; f.Q.value = kind === "bandpass" ? 0.9 : 0.6;
    gain.gain.setValueAtTime(loud, at); gain.gain.exponentialRampToValueAtTime(0.0006, at + long);
    from.connect(f).connect(gain).connect(bus); from.start(at, Math.random() * 0.5, long + 0.03);
  }
  const DRUM = {
    k: (at) => { voice("sine", 150, at, 0.3, 0.75, { to: 44 }); hiss(at, 0.012, 0.18, "highpass", 2500); },
    s: (at) => { hiss(at, 0.17, 0.34, "bandpass", 1900); voice("triangle", 210, at, 0.11, 0.24, { to: 140 }); },
    c: (at) => { [0, 0.011, 0.023].forEach((w) => hiss(at + w, w > 0.02 ? 0.16 : 0.02, 0.32, "bandpass", 1400)); },
    h: (at) => hiss(at, 0.035, 0.1, "highpass", 8200), o: (at) => hiss(at, 0.19, 0.11, "highpass", 7000),
  };
  const steps = (line) => line.match(/-?\d\d?(?=\.|$|-)|-?\d|\./g) || [];
  const numbers = (line, many) => { // "12..15." becomes a list with one entry for each step
    if (/^\d+$/.test(line)) return [...line].map(Number);
    const list = steps(line).map((s) => (s === "." ? null : Number(s)));
    return Array.from({ length: many }, (_, i) => (list[i] === undefined ? null : list[i]));
  };
  const parsed = SONGS.map((s) => ({ bass: numbers(s.b, 16), lead: numbers(s.l, 32) }));
  function playStep(n, at, len) {
    const s = SONGS[mix.song]; const part = n % 16; const bar = Math.floor(n / 16) % 4; const { layers } = mix; const full = Math.floor(n / 64) % 4; // the song changes every four bars
    const root = s.key + s.roots[bar];
    if (layers.drums) Object.entries(s.d).forEach(([kind, line]) => { if (line[part] === "x" && !(kind === "o" && full === 0) && !(drop > 0 && kind === "k")) DRUM[kind](at); });
    if (layers.drums && part > 11 && n % 64 > 59 && part % 2 === 0) DRUM.s(at);
    const low = parsed[mix.song].bass[part];
    if (layers.bass && low !== null) {
      const f = hertz(root - 12 + low);
      if (s.low === "sine") { voice("sine", f * (s.glide ? 1.5 : 1), at, 0.55, 0.6, { to: f }); voice("triangle", f * 2, at, 0.25, 0.1); } else voice(s.low, f, at, len * 1.7, s.dirty ? 0.3 : 0.24, { cut: 180, open: s.dirty ? 1500 : 900 });
    }
    if (layers.chords && s.stab[part] === "x") s.chords[bar].forEach((note, i) => { voice(s.long ? "sawtooth" : "triangle", hertz(s.key + 12 + note) * (i % 2 ? 1.003 : 0.998), at, s.long ? len * 15 : 0.32, s.long ? 0.045 : 0.1, s.long ? { cut: 700, open: 2200, soft: 0.08 } : {}); if (!s.long) voice("sawtooth", hertz(s.key + 12 + note), at, 0.16, 0.035, { cut: 900, open: 3200 }); });
    const tune = parsed[mix.song].lead[n % 32];
    if (layers.lead && tune !== null && (full || mix.speed)) {
      const f = hertz(s.key + 12 + tune);
      if (s.tone === "bell") { voice("square", f, at, 0.24, 0.07); voice("square", f * 1.48, at, 0.2, 0.06); } else { voice(s.tone, f, at, len * 2.6, s.tone === "sine" || s.tone === "triangle" ? 0.2 : 0.06, { cut: s.tone === "sawtooth" ? 1500 : 0, open: 3500 }); voice(s.tone === "sine" ? "sine" : "triangle", f, at + len * 3, len * 2, 0.045); }
    }
  }
  function sing(inside) {
    try {
      const ac = env.speaker();
      if (!inside) { if (bus && ears) { bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0, ac.currentTime, 0.12); ears = 0; } return; }
      wire();
      if (ac.state !== "running") return;
      if (!ears) { ears = 1; next = ac.currentTime + 0.1; at16 = 0; bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0.55, ac.currentTime, 0.3); }
      const s = SONGS[mix.song]; const len = 60 / (s.bpm * mix.speed / 100) / 4;
      if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
      while (next < ac.currentTime + 0.22) { playStep(at16, next + (at16 % 2 ? len * (s.swing || 0) : 0), len); if (at16 % 4 === 0) beatAt = next; at16 += 1; next += len; }
    } catch (e) {}
  }
  function theDrop() { // everything goes thin, then it all comes back
    if (drop > 0 || !bus) return;
    const ac = env.speaker(); const s = SONGS[mix.song]; const long = 60 / (s.bpm * mix.speed / 100) * 8; const t = ac.currentTime;
    drop = long;
    filter.type = "highpass"; filter.frequency.cancelScheduledValues(t); filter.frequency.setValueAtTime(30, t); filter.frequency.exponentialRampToValueAtTime(3200, t + long);
    const rise = ac.createOscillator(); const g = ac.createGain(); rise.type = "sawtooth"; rise.frequency.setValueAtTime(160, t); rise.frequency.exponentialRampToValueAtTime(1900, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + long); rise.connect(g).connect(env.output()); rise.start(t); rise.stop(t + long);
  }
  function landed() { filter.type = "lowpass"; const t = env.speaker().currentTime; filter.frequency.cancelScheduledValues(t); filter.frequency.setValueAtTime(18000, t); next = t + 0.02; at16 = 64; DRUM.k(t + 0.02); hiss(t + 0.02, 1.2, 0.3, "highpass", 4000); flash = 1; confetti(640, 420, 90); }
  const pulse = () => { // 1 on the beat, then it fades
    const len = 60 / (SONGS[mix.song].bpm * mix.speed / 100);
    let u = clock / len;
    if (ears) u = (env.speaker().currentTime - beatAt) / len;
    return 1 - (((u % 1) + 1) % 1);
  };
  const beat = () => Math.floor(clock / (60 / (SONGS[mix.song].bpm * mix.speed / 100)));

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
    if (drop > 0 && (drop -= dt) <= 0) { drop = 0; if (inside) landed(); else if (filter) { filter.type = "lowpass"; filter.frequency.cancelScheduledValues(0); filter.frequency.value = 18000; } }
    if (!inside) return;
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
  $("mixer-layers").replaceChildren(...[["drums", "Drums"], ["bass", "Bass"], ["chords", "Chords"], ["lead", "Melody"]].map(([key, name]) => { const b = document.createElement("button"); b.textContent = name; b.dataset.layer = key; b.addEventListener("click", () => { mix.layers[key] = !mix.layers[key]; decksUp(); tell(); }); return b; }));
  $("mixer-tempo").addEventListener("input", () => { mix.speed = Number($("mixer-tempo").value); tell(); });
  $("mixer-drop").addEventListener("click", () => { theDrop(); if (env.online()) env.send({ k: "club", drop: 1 }); });
  function choose(i) { if (i !== mix.song) { mix.song = i; at16 = 0; env.store("song", i); } decksUp(); }
  function decksUp() {
    [...$("mixer-songs").children].forEach((b, i) => b.setAttribute("aria-pressed", i === mix.song));
    [...$("mixer-layers").children].forEach((b) => b.setAttribute("aria-pressed", mix.layers[b.dataset.layer]));
    $("mixer-tempo").value = mix.speed;
  }
  function tell() { if (env.online()) env.send({ k: "club", song: mix.song, on: Object.values(mix.layers).map(Number), speed: mix.speed }); }
  function receive(data, from) {
    if (data.drop && env.place() === "club") theDrop();
    if (!SONGS[data.song] || !Array.isArray(data.on) || data.on.length !== 4 || !Number.isFinite(data.speed)) return;
    const other = data.song !== mix.song;
    choose(data.song); Object.keys(mix.layers).forEach((key, i) => { mix.layers[key] = Boolean(data.on[i]); }); mix.speed = Math.max(75, Math.min(130, data.speed)); decksUp();
    if (other && env.place() === "club") env.tip(env.nameOf(from) + " plays " + SONGS[mix.song].name + ".");
  }
  function wave() {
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
  function decks() { decksUp(); env.panel("mixer"); wave(); }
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
  return { step, stop, bar, decks, drink, verb, use, receive, under, things, over, choose, theDrop, mix, crowd, get cups() { return cups; }, get fuzzy() { return fuzzy; }, get level() { if (!scope) return 0; const d = new Uint8Array(128); scope.getByteFrequencyData(d); return Math.max(...d); } };
}
