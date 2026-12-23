// The nightclub: remix the music, dance, talk to Olive at the bar, and mind the third cup.
// The songs are real ones by musicians who let everybody use them. Their names are shown in the DJ booth.
// first: seconds until the first beat. Only the song that plays is loaded.
const SONGS = [
  { name: "Raving Energy", style: "Dance", by: "Kevin MacLeod", file: "raving", bpm: 134, first: 0.366, colour: "#ff5ec8", from: "https://incompetech.com/music/royalty-free/music.html", terms: "CC BY 4.0" },
  { name: "Funky House", style: "House", by: "Of Far Different Nature", file: "funky", bpm: 120, first: 0.362, colour: "#ffa03a", from: "https://opengameart.org/content/funky-house", terms: "CC0" },
  { name: "Moonlight Sonata", style: "Cyber remix", by: "Joth", file: "moonlight", bpm: 144, first: 0.031, colour: "#8a6aff", from: "https://opengameart.org/content/cyberpunk-moonlight-sonata", terms: "CC0" },
  { name: "Voxel Revolution", style: "Electro", by: "Kevin MacLeod", file: "voxel", bpm: 122.18, first: 0.393, colour: "#b0ff4a", from: "https://incompetech.com/music/royalty-free/music.html", terms: "CC BY 4.0" },
  { name: "Club Diver", style: "Hard club", by: "Kevin MacLeod", file: "diver", bpm: 140, first: 0.415, colour: "#ff4a4a", from: "https://incompetech.com/music/royalty-free/music.html", terms: "CC BY 4.0" },
  { name: "Neon Laser Horizon", style: "Synthwave", by: "Kevin MacLeod", file: "neon", bpm: 160, first: 0.011, colour: "#5cf0ff", from: "https://incompetech.com/music/royalty-free/music.html", terms: "CC BY 4.0" },
  { name: "Trance Menu", style: "Trance", by: "rezoner", file: "trance", bpm: 130, first: 0.272, colour: "#ff7ab0", from: "https://opengameart.org/content/trance-menu", terms: "CC BY 3.0" },
  { name: "Black Diamond", style: "Drum and bass", by: "Joth", file: "diamond", bpm: 143, first: 0.414, colour: "#8af0b0", from: "https://opengameart.org/content/black-diamond", terms: "CC0" },
];
const TERMS = { "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/", "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/", CC0: "https://creativecommons.org/publicdomain/zero/1.0/" };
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
  const mix = { song: SONGS[saved] ? saved : 0, layers: { boom: false, echo: false, radio: false, wobble: false }, speed: 100 };
  let clock = 0;

  // ---------- the music ----------
  let bus = null; let filter = null; let noise = null; let scope = null; let ears = 0; let drop = 0; let tape = null; let playing = -1; let retry = 0; let fx = null;
  function wire() {
    const ac = env.speaker();
    if (bus) return ac;
    const knob = (value) => { const g = ac.createGain(); g.gain.value = value; return g; };
    const sieve = (type, pitch, q = 0.7) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = pitch; f.Q.value = q; return f; };
    bus = knob(0); filter = sieve("allpass", 1000); scope = ac.createAnalyser(); scope.fftSize = 256;
    tape = new Audio(); tape.loop = true; tape.preload = "auto"; tape.preservesPitch = true;
    // the song goes through every effect, and each of them has its own knob
    const boom = sieve("lowshelf", 120); const wah = sieve("lowpass", 20000, 1); const thin = sieve("highpass", 10); const dull = sieve("lowpass", 20000);
    const late = ac.createDelay(1); const again = knob(0.42); const wet = knob(0);
    const lfo = ac.createOscillator(); const deep = knob(0); lfo.frequency.value = 2; lfo.connect(deep).connect(wah.detune); lfo.start();
    ac.createMediaElementSource(tape).connect(bus);
    bus.connect(boom).connect(wah).connect(thin).connect(dull).connect(filter);
    filter.connect(scope); filter.connect(late); late.connect(again).connect(late); late.connect(wet).connect(scope); scope.connect(env.music());
    fx = { boom, wah, thin, dull, late, wet, lfo, deep };
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return ac;
  }
  const beatLong = () => 60 / (SONGS[mix.song].bpm * mix.speed / 100); // seconds
  function turnKnobs() {
    if (!fx) return;
    const t = env.speaker().currentTime; const { boom, echo, radio, wobble } = mix.layers; const to = (knob, value) => knob.setTargetAtTime(value, t, 0.05);
    to(fx.boom.gain, boom ? 9 : 0); to(fx.wet.gain, echo ? 0.5 : 0); fx.late.delayTime.setTargetAtTime(Math.min(0.9, beatLong() * 0.75), t, 0.1);
    to(fx.thin.frequency, radio ? 480 : 10); to(fx.dull.frequency, radio ? 2600 : 20000);
    to(fx.wah.frequency, wobble ? 900 : 20000); to(fx.wah.Q, wobble ? 7 : 1); to(fx.deep.gain, wobble ? 2200 : 0); fx.lfo.frequency.setTargetAtTime(2 / beatLong(), t, 0.05);
    tape.playbackRate = mix.speed / 100;
  }
  function start() { // a phone may refuse until the next tap, so it is tried again
    if (playing !== mix.song) { playing = mix.song; tape.src = "audio/club/" + SONGS[mix.song].file + ".mp3"; turnKnobs(); }
    if (tape.paused && clock > retry) { retry = clock + 0.8; tape.play().catch(() => {}); }
  }
  function sing(inside) {
    try {
      const ac = env.speaker();
      if (!inside) { if (bus && ears) { bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0, ac.currentTime, 0.12); ears = 0; clearTimeout(sing.quiet); sing.quiet = setTimeout(() => { if (!ears) tape.pause(); }, 700); } return; }
      wire();
      if (ac.state !== "running") return;
      if (!ears) { ears = 1; retry = 0; turnKnobs(); bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0.85, ac.currentTime, 0.3); }
      start();
    } catch (e) {}
  }
  addEventListener("pointerdown", () => { if (ears && tape && tape.paused) tape.play().catch(() => {}); });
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
  const beats = () => (ears && tape && !tape.paused && playing === mix.song ? Math.max(0, tape.currentTime - SONGS[mix.song].first) * SONGS[mix.song].bpm / 60 : clock / beatLong());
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
  $("mixer-layers").replaceChildren(...[["boom", "Bass"], ["echo", "Echo"], ["radio", "Radio"], ["wobble", "Wobble"]].map(([key, name]) => { const b = document.createElement("button"); b.textContent = name; b.dataset.layer = key; b.addEventListener("click", () => { mix.layers[key] = !mix.layers[key]; decksUp(); tell(); }); return b; }));
  $("mixer-tempo").addEventListener("input", () => { mix.speed = Number($("mixer-tempo").value); turnKnobs(); tell(); });
  $("mixer-drop").addEventListener("click", () => { theDrop(); if (env.online()) env.send({ k: "club", drop: 1 }); });
  function choose(i) { if (i !== mix.song) { mix.song = i; retry = 0; env.store("song", i); if (ears) start(); } decksUp(); }
  function decksUp() {
    [...$("mixer-songs").children].forEach((b, i) => b.setAttribute("aria-pressed", i === mix.song));
    [...$("mixer-layers").children].forEach((b) => b.setAttribute("aria-pressed", mix.layers[b.dataset.layer]));
    $("mixer-tempo").value = mix.speed;
    const s = SONGS[mix.song]; const link = (words, to) => { const a = document.createElement("a"); a.href = to; a.target = "_blank"; a.rel = "noopener"; a.textContent = words; return a; };
    $("mixer-credit").replaceChildren("\u201c", link(s.name, s.from), "\u201d by " + s.by + ", ", link(s.terms, TERMS[s.terms]), s.terms === "CC0" ? "" : ". Made smaller for the game.");
    turnKnobs();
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
