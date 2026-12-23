// The deep sea: up to four friends in one little submarine, seen from the inside.
// You look through the glass, glide forward and throw nets. Bigger animals need more
// nets. The first one on board, the captain, steers and runs the sea; everybody aims and throws.
// Every animal is let go again, and pearls only come from here.
const DIVE = {
  crew: 4, wait: 0.5, bigWait: 7, floor: 270, far: 1000, side: 420, up: -150, down: 130, speed: 120, net: 1400,
  turbo: 2.2, turboWait: 6, rush: 330, // the boost
  frenzy: 8, // seconds, when the bar is full
  zones: { reef: 60, blue: 70, deep: 70, whale: 80 },
  pay: (score, crew) => Math.min(800, Math.floor(Math.min(80, score / 25) + score / 130)) + (crew > 1 && score > 2000 ? 50 : 0),
};
// nets: how many it takes. big: world size of one picture dot. pearls: about how many it gives.
const SEA = {
  shrimp: { name: "Shrimp", nets: 1, big: 0.8, fast: 60, near: 60, pay: 40, pearls: 0.2, school: 5, fact: "Some shrimps can swim backwards by flicking their tail." },
  clownfish: { name: "Clownfish", nets: 1, big: 0.9, fast: 70, near: 55, pay: 45, pearls: 0.25, school: 3, fact: "It lives safely between the stinging arms of an anemone." },
  tang: { name: "Blue tang", nets: 1, big: 1, fast: 85, near: 60, pay: 50, pearls: 0.25, school: 4, fact: "It has a tiny sharp spine on each side of its tail." },
  seahorse: { name: "Seahorse", nets: 1, big: 1, fast: 25, near: 45, pay: 70, pearls: 0.6, fact: "The father carries the eggs in a pouch." },
  jelly: { name: "Jellyfish", nets: 2, big: 1.2, fast: 22, near: 55, pay: 90, pearls: 0.6, hurt: 8, fact: "It has no brain, no heart and no bones." },
  puffer: { name: "Pufferfish", nets: 2, big: 1.3, fast: 40, near: 50, pay: 90, pearls: 0.8, fact: "It gulps water to blow itself up like a ball." },
  turtle: { name: "Sea turtle", nets: 3, big: 1.5, fast: 45, near: 45, pay: 150, pearls: 1.1, fact: "Mothers often return to the beach where they hatched." },
  squid: { name: "Squid", nets: 3, big: 1.4, fast: 110, near: 55, pay: 160, pearls: 1.2, ink: true, fact: "It has three hearts and blue blood." },
  angler: { name: "Anglerfish", nets: 3, big: 1.5, fast: 60, near: 95, pay: 170, pearls: 1.3, hurt: 10, hunts: true, fact: "Its lamp is lit by tiny glowing bacteria." },
  ray: { name: "Eagle ray", nets: 4, big: 1.7, fast: 80, near: 50, pay: 200, pearls: 1.5, fact: "It can leap right out of the water." },
  octopus: { name: "Octopus", nets: 4, big: 1.6, fast: 50, near: 45, pay: 210, pearls: 1.6, ink: true, fact: "It can squeeze through a hole not much bigger than its beak." },
  swordfish: { name: "Swordfish", nets: 4, big: 1.7, fast: 190, near: 55, pay: 230, pearls: 2, fact: "It warms its eyes and brain to see better in cold water." },
  dolphin: { name: "Dolphin", nets: 5, big: 1.7, fast: 130, near: 40, pay: 260, pearls: 2.2, fact: "Each one has its own whistle, a bit like a name." },
  shark: { name: "Shark", nets: 6, big: 1.8, fast: 110, near: 95, pay: 340, pearls: 3, hurt: 14, hunts: true, fact: "Its skeleton is made of cartilage, like your ears." },
  orca: { name: "Orca", nets: 8, big: 2, fast: 90, near: 45, pay: 460, pearls: 4, fact: "It is really the largest dolphin in the world." },
  whale: { name: "Blue whale", nets: 18, big: 2.5, fast: 45, near: 30, pay: 1500, pearls: 10, fact: "The largest animal that has ever lived, and it eats tiny krill." },
  crab: { name: "Crab", nets: 2, big: 1.1, fast: 45, near: 50, pay: 85, pearls: 0.7, fact: "Most crabs walk sideways, because that is how their knees bend." },
  starfish: { name: "Starfish", nets: 1, big: 1, fast: 15, near: 45, pay: 75, pearls: 0.6, fact: "It has no brain, and it can grow a lost arm again." },
  penguin: { name: "Penguin", nets: 2, big: 1.3, fast: 150, near: 60, pay: 130, pearls: 1, school: 3, fact: "It flies under water: its wings work as flippers." },
  manatee: { name: "Manatee", nets: 5, big: 1.7, fast: 30, near: 35, pay: 270, pearls: 2.2, fact: "The gentle sea cow is a distant cousin of the elephant." },
  narwhal: { name: "Narwhal", nets: 6, big: 1.8, fast: 90, near: 45, pay: 380, pearls: 3.2, fact: "Its long horn is really a tooth." },
};
const SEA_KEYS = Object.keys(SEA);
const DRIFT = { coin: { nets: 1, big: 1.6, pay: 45 }, pearl: { nets: 1, big: 1.7, pay: 20 }, chest: { nets: 2, big: 1.6, pay: 200 }, mine: { nets: 1, big: 1.5, pay: 40, hurt: 18 }, power: { nets: 1, big: 1.7, pay: 20 }, ring: { nets: 1, big: 1, pay: 25 } };
// What an animal does when it gets to the glass. hurt: what it costs. seeks: it comes to have a look.
const REACT = {
  shark: { how: "bite", long: 1, hurt: 12, sound: "crunch" }, orca: { how: "bump", long: 1, hurt: 7, seeks: 90, sound: "slam", word: "Bump!" },
  swordfish: { how: "poke", long: 0.9, hurt: 7, seeks: 200, sound: "bonk", word: "Poke!" }, angler: { how: "dark", long: 2.6, hurt: 8, sound: "roar", word: "Lights out!" },
  jelly: { how: "zap", long: 1.6, hurt: 5, seeks: 18, sound: "sizzle", word: "Bzzzt!" }, puffer: { how: "puff", long: 1.7, hurt: 3, sound: "boing", word: "Puff!" },
  octopus: { how: "hug", long: 3, seeks: 60, sound: "splat", word: "Throw nets to shake it off!" }, squid: { how: "ink", long: 0.8, sound: "splat" },
  turtle: { how: "hello", long: 2.2, seeks: 45, sound: "chime", word: "Hello!" }, seahorse: { how: "hello", long: 2.2, seeks: 30, sound: "chime" },
  dolphin: { how: "push", long: 1.3, seeks: 130, sound: "squeak", word: "Dolphin boost!" }, ray: { how: "glide", long: 1.6, seeks: 70, sound: "dash" },
  shrimp: { how: "clean", long: 2, sound: "squeak" }, clownfish: { how: "hello", long: 1.6, sound: "plop" }, tang: { how: "hello", long: 1.4, sound: "plop" },
  whale: { how: "song", long: 3, sound: "hum" },
  crab: { how: "hello", long: 1.8, seeks: 30, sound: "squeak", word: "Snip snap!" }, starfish: { how: "clean", long: 2, sound: "chime" }, penguin: { how: "hello", long: 1.8, seeks: 80, sound: "squeak", word: "Hi hi!" },
  manatee: { how: "hello", long: 2.6, seeks: 60, sound: "hum", word: "Boop!" }, narwhal: { how: "glide", long: 1.8, seeks: 70, sound: "chime", word: "So shiny!" },
};
const DRIFT_KEYS = Object.keys(DRIFT);
const LIFE = [...SEA_KEYS, ...DRIFT_KEYS];
const kindOf = (kind) => SEA[kind] || DRIFT[kind];
const SEA_POWERS = [
  { key: "triple", name: "Three nets!", lasts: 12 }, { key: "rapid", name: "Fast nets!", lasts: 12 }, { key: "double", name: "Strong nets!", lasts: 12 },
  { key: "shield", name: "Shield!", lasts: 14 }, { key: "slow", name: "Slow sea!", lasts: 10 }, { key: "nova", name: "Net storm!", lasts: 0 },
];
const SEA_ZONES = {
  reef: { title: "The coral reef", sky: [[96, 224, 232], [36, 142, 196]], sand: 1, dark: 0, from: 10, to: 60, life: { crab: 1.8, starfish: 1.8, manatee: 0.9, shrimp: 3, clownfish: 3, tang: 3, seahorse: 2, turtle: 2, puffer: 1.6, octopus: 1, ray: 0.8 }, plants: ["coral1", "coral2", "coral3", "kelp", "coral1", "rock"] },
  blue: { title: "The open blue", sky: [[44, 140, 206], [22, 72, 146]], sand: 0.8, dark: 0.12, from: 60, to: 400, life: { penguin: 1.8, manatee: 1, tang: 1.4, jelly: 2.6, turtle: 1.4, squid: 2, ray: 1.6, swordfish: 1.6, dolphin: 1.6, shark: 1.5 }, plants: ["pillar", "kelp", "rock", "kelp", "pillar", "coral3"] },
  deep: { title: "The deep trench", sky: [[24, 48, 112], [12, 18, 58]], sand: 0.5, dark: 0.5, from: 400, to: 2000, life: { narwhal: 1.5, starfish: 1, angler: 3, squid: 2, jelly: 2.4, octopus: 1.4, shark: 1.5, orca: 1.3, shrimp: 1.5 }, plants: ["vent", "rock", "rock", "vent", "coral2", "pillar"] },
  whale: { title: "A blue whale!", sky: [[54, 150, 214], [22, 74, 152]], sand: 0.7, dark: 0.08, from: 2000, to: 300, life: { tang: 2, shrimp: 2, jelly: 1, dolphin: 1.2, narwhal: 0.8, penguin: 1 }, plants: ["rock", "kelp", "pillar", "kelp"] },
};
// Outfits and hats that shine, for pearls.
const SEAWEAR = {
  mermaid: { name: "Mermaid dress", price: 30, glow: "80,230,215", sparks: ["#7ff5e0", "#e2acf6", "#fff"] },
  coral: { name: "Coral ball gown", price: 35, glow: "255,130,170", sparks: ["#ff9ac0", "#ffe95a", "#fff"] },
  jelly: { name: "Jellyfish dress", price: 40, glow: "215,150,255", sparks: ["#e6b4ff", "#8ff5ee", "#ff9ae0"] },
  wave: { name: "Tidal wave gown", price: 45, glow: "90,170,255", sparks: ["#8fd0ff", "#fff", "#7ff5e0"] },
  admiral: { name: "Admiral coat", price: 45, glow: "255,205,90", sparks: ["#ffe95a", "#fff", "#ff8a6a"] },
  abyss: { name: "Neon abyss suit", price: 55, glow: "70,240,255", sparks: ["#5cf5ff", "#ff6edc", "#fff"] },
  pearl: { name: "Pearl queen gown", price: 65, glow: "255,235,250", sparks: ["#ffd6f0", "#fff", "#ffe95a"] },
  seaking: { name: "Sea king armour", price: 75, glow: "255,215,90", sparks: ["#ffe95a", "#5cf0dc", "#fff"] },
  shell: { name: "Shell hat", price: 15, hat: true, glow: "255,150,190", sparks: ["#ff9ac0", "#fff"] },
  jellyhat: { name: "Jellyfish hat", price: 20, hat: true, glow: "215,150,255", sparks: ["#e6b4ff", "#8ff5ee"] },
  seacrown: { name: "Coral crown", price: 25, hat: true, glow: "255,215,110", sparks: ["#ffe95a", "#7ff5e0"] },
};
const DIVE_STAGES = ["wait", "reef", "blue", "deep", "whale", "done"];

function makeDive(env) {
  const $ = (id) => document.getElementById(id);
  const canvas = $("dive-view");
  const c = canvas.getContext("2d");
  const pictures = {};
  const picture = (name) => {
    if (!pictures[name]) { pictures[name] = new Image(); pictures[name].src = "art/" + (name.startsWith("pow_") ? "space/" : "sea/") + name + ".png"; }
    return pictures[name];
  };
  const cap = (v, a, b) => Math.max(a, Math.min(b, v));
  const any = (a, b) => a + Math.random() * (b - a);
  const round = Math.round;

  let S = null; // the dive we know about
  let aboard = false;
  let asked = 0;
  let heard = 0;
  let crewed = {};
  let me = {};
  let clock = 0;
  let last = 0;
  let sent = 0;
  let paid = false;
  let dist = 0; // how far we have come
  let throws = []; // nets on their way
  let hauls = []; // animals in a net, coming in
  let words = [];
  let drops = []; // bubbles and sparks on the glass
  let cracks = [];
  let acts = []; // animals at the glass
  let ink = 0;
  let night = 0; // the lamps are out
  let tilt = 0; // the boat is pushed over
  let red = 0;
  let card = 0;
  let throwing = false;
  let point = null; // the mouse or finger that throws
  let cross = null; // where you aim, the middle when it is empty
  let stick = null;
  let last1 = "";
  let tone = null; // colours, sliding from zone to zone
  const lastNet = {};
  const keys = new Set();

  const captain = () => Boolean(S) && S.cap === env.id();
  const diving = () => Boolean(S) && Boolean(SEA_ZONES[S.stage]);
  const has = (key) => S.pow[SEA_POWERS.findIndex((p) => p.key === key)] > 0;
  const times = () => 1 + Math.min(4, Math.floor(S.combo / 6));
  const jolt = () => {}; // the picture stays still

  // ---------- the captain's sea ----------
  function fresh() {
    return { id: Math.floor(Math.random() * 1e9), epoch: 0, cap: env.id(), crew: [env.id()], stage: "wait", t: 0, hull: 100, safe: 0, down: 0, next: 1, score: 0, pearls: 0, caught: 0, combo: 0, still: 0, crash: 0, seen: 0,
      pow: SEA_POWERS.map(() => 0), sub: { x: 0, y: 0, vx: 0, vy: 0 }, fury: 0, frenzy: 0, turbo: 0, wait: 0, sing: 9, things: new Map(), spawn: 0.5, extra: 3, top: 0 };
  }
  function add(kind, x, y, z, more = {}) {
    const what = kindOf(kind);
    const turn = Math.random() < 0.5 ? -1 : 1;
    const t = { id: S.next, kind, x, y, z, vx: (what.fast || 0) * any(0.7, 1.1) * turn, vy: 0, vz: SEA[kind] ? what.near * any(0.85, 1.2) : 95, hp: what.nets, more: 0, age: 0, flash: 0, ex: 0, ey: 0, ...more };
    S.next += 1;
    S.things.set(t.id, t);
    return t;
  }
  function go(stage) {
    S.stage = stage;
    S.t = 0;
    S.things.clear();
    S.spawn = 0.3;
    S.extra = 4;
    S.safe = 2;
    if (stage === "whale") {
      const nets = SEA.whale.nets + 8 * (S.crew.length - 1);
      S.top = nets;
      add("whale", 500, -20, 980, { hp: nets, vx: -45 });
    }
    sent = 0;
    changed();
  }
  function pick(table) {
    let r = Math.random() * Object.values(table).reduce((a, b) => a + b, 0);
    for (const key in table) if ((r -= table[key]) <= 0) return key;
    return Object.keys(table)[0];
  }
  function spawn() {
    const { season } = CALENDAR.now();
    let kind = pick(Object.fromEntries(Object.entries(SEA_ZONES[S.stage].life).map(([key, often]) => [key, often * (!SEA_SEASONS[key] ? 1 : SEA_SEASONS[key] === season ? 1.9 : 0.6)])));
    if (SEA[kind].nets > 4 && [...S.things.values()].filter((t) => SEA[t.kind] && SEA[t.kind].nets > 4).length > 1) kind = S.stage === "deep" ? "shrimp" : "tang"; // not too many giants at once
    const { school = 1 } = SEA[kind];
    const z = any(620, 860);
    const x = S.sub.x + any(-0.55, 0.55) * z;
    const y = cap(S.sub.y + any(-0.17, 0.24) * z, -330, DIVE.floor - 60);
    const turn = x > S.sub.x ? -1 : 1;
    const many = school > 1 ? 2 + Math.floor(Math.random() * (school - 1)) : 1;
    const fast = SEA[kind].fast * any(0.8, 1.1) * turn;
    for (let i = 0; i < many; i += 1) add(kind, x + any(-70, 70) * (i ? 1 : 0), y + any(-45, 45) * (i ? 1 : 0), z + i * 25, { vx: fast, more: Math.random() < 0.05 ? 1 : 0 });
  }
  function extra() {
    const x = S.sub.x + any(-150, 150);
    const y = cap(S.sub.y + any(-90, 90), -220, 180);
    const r = Math.random();
    if (r < 0.32) add("power", x, y, 800, { more: Math.floor(Math.random() * SEA_POWERS.length) });
    else if (r < 0.46) add("chest", x, y, 800);
    else if (r < 0.62 && S.stage !== "reef") add("mine", x, y, 800);
    else if (r < 0.82) for (let i = 0; i < 2; i += 1) add("ring", x + i * any(-60, 60), y + i * any(-40, 40), 700 + i * 320);
    else { const a = any(0, 6.28); for (let i = 0; i < 6; i += 1) add(i === 5 ? "pearl" : "coin", x + Math.cos(a + i * 0.5) * 70, y + Math.sin(a + i * 0.5) * 50, 760 + i * 55); }
  }
  function harm(many) {
    if (S.safe > 0 || S.down > 0) return false;
    const i = SEA_POWERS.findIndex((p) => p.key === "shield");
    if (S.pow[i] > 0) { S.pow[i] = Math.max(0, S.pow[i] - 7); S.safe = 0.6; return false; }
    S.combo = 0;
    S.fury = Math.max(0, S.fury - 10);
    S.hull = Math.max(0, S.hull - many);
    S.safe = 1.2;
    if (S.hull <= 0) { S.down = 3; S.crash += 1; } // never the end: the pumps start and the glass is new again
    return true;
  }
  function boon(i) {
    const what = SEA_POWERS[i];
    if (!what) return;
    if (what.lasts) S.pow[i] = Math.min(what.lasts * 1.6, S.pow[i] + what.lasts);
    else [...S.things.values()].forEach((t) => { if (SEA[t.kind] && t.z < 800) netted(t, 2); });
  }
  const what1 = (t) => kindOf(t.kind);
  function netted(t, many) { // a net landed
    if (!S.things.has(t.id)) return;
    t.hp -= many;
    t.flash = 0.16;
    if (SEA[t.kind]) { // the little ones near it dart away
      S.things.forEach((o) => { if (o !== t && SEA[o.kind] && SEA[o.kind].nets < 3 && Math.hypot(o.x - t.x, o.y - t.y, (o.z - t.z) * 0.5) < 130) { o.vx = (o.x > t.x ? 1 : -1) * SEA[o.kind].fast * 1.9; o.scare = 0.7; o.vy = (o.y > t.y ? 1 : -1) * 70; } });
      if (t.kind === "squid") t.z += 60;
    }
    if (SEA[t.kind]) { t.z = Math.min(DIVE.far, t.z + (what1(t).hunts ? 5 : 16)); if (t.kind !== "whale" && Math.random() < 0.4) t.vx *= -1; }
    if (t.hp > 0) return;
    S.things.delete(t.id);
    const what = kindOf(t.kind);
    S.score += what.pay * times() * (t.more && SEA[t.kind] ? 3 : 1);
    if (SEA[t.kind]) {
      S.combo += 1;
      S.still = 5;
      S.caught += 1;
      if (S.frenzy <= 0 && (S.fury += (2 + what.nets * 2) / (1 + (S.crew.length - 1) * 0.4)) >= 100) { S.fury = 100; S.frenzy = DIVE.frenzy; S.spawn = 0; }
      const want = what.pearls * (S.pearls < 45 ? 0.42 : S.pearls < 70 ? 0.2 : 0.08) * (t.more ? 4 : 1);
      S.pearls += Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
      S.seen |= 1 << SEA_KEYS.indexOf(t.kind);
    } else take(t);
    gone(t, true);
  }
  function take(t) {
    if (t.kind === "pearl") S.pearls += 1;
    if (t.kind === "chest") S.pearls += 3;
    if (t.kind === "power") boon(t.more);
    if (t.kind === "ring") rush(DIVE.turbo);
  }
  function rush(long) { S.turbo = Math.max(S.turbo, long); S.safe = Math.max(S.safe, long); }
  function boost() { // everybody may press it
    if (!diving() || S.down > 0 || S.wait > 0) return;
    if (!captain()) { say("boost"); return; }
    S.wait = DIVE.turboWait;
    rush(DIVE.turbo);
    sent = 0;
  }
  function react(t) { // it reached the glass
    const what = REACT[t.kind];
    const s = S.sub;
    if (what.hurt && (S.safe > 0 || S.down > 0)) return;
    const at = see(t);
    const spot = [cap(at.x / canvas.width, 0.24, 0.76), cap(at.y / canvas.height, 0.32, 0.66)].map((v) => round(v * 100) / 100);
    const turn = t.vx < 0 ? -1 : 1;
    act(t.kind, ...spot, turn);
    say("act", { i: SEA_KEYS.indexOf(t.kind), a: [...spot, turn] });
    if (what.hurt) harm(what.hurt);
    if (what.how === "clean") S.hull = Math.min(100, S.hull + 6);
    if (what.how === "push") rush(DIVE.turbo);
    if (what.how === "hello" && S.frenzy <= 0) S.fury = Math.min(99, S.fury + 6);
    if (what.how === "glide") s.vx += turn * 260;
    if (what.how === "bump") s.vx -= turn * 320;
    if (what.how === "song") s.vy += 150;
  }
  function act(key, x, y, face) { // everybody on board sees it
    const what = REACT[key];
    if (acts.length > 3) acts.shift();
    acts.push({ key, ...what, x, y, face, t: 0 });
    env.play(what.sound, 0.7);
    if (what.word) word(what.word, x * canvas.width, y * canvas.height - 40, "#fff", 18);
    if (what.how === "bite") { cracks.push(jaws(x, y)); jolt(0.6); }
    if (what.how === "bump") { tilt = face * 0.2; jolt(0.5); }
    if (what.how === "poke") jolt(0.35);
    if (what.how === "dark") night = 2.6;
    if (what.how === "zap") { me.gun = 1.1; jolt(0.3); }
    if (what.how === "ink") ink = 2.6;
    if (what.how === "clean") cracks.shift();
    if (what.how === "song") tilt = 0.07;
    if (what.how === "glide") tilt = face * 0.09;
  }
  function lead(dt) {
    S.t += dt;
    S.safe = Math.max(0, S.safe - dt);
    if (S.down > 0 && (S.down -= dt) <= 0) { S.down = 0; S.hull = 100; S.safe = 3; }
    if (!diving()) return;
    S.pow = S.pow.map((v) => Math.max(0, v - dt));
    S.turbo = Math.max(0, S.turbo - dt);
    S.wait = Math.max(0, S.wait - dt);
    if (S.frenzy > 0 && (S.frenzy -= dt) <= 0) { S.frenzy = 0; S.fury = 0; }
    if (S.stage === "whale" && (S.sing -= dt) <= 0) { S.sing = any(11, 15); const w = [...S.things.values()].find((t) => t.kind === "whale"); if (w) react(w); }
    if (S.combo && (S.still -= dt) <= 0) S.combo = 0;
    const fish = [...S.things.values()].filter((t) => SEA[t.kind]).length;
    if ((S.spawn -= dt) <= 0) { S.spawn = any(0.8, 1.5) / (1 + (S.crew.length - 1) * 0.25) * (S.stage === "whale" ? 2.2 : 1) * (S.frenzy > 0 ? 0.45 : 1); if (fish < 18) spawn(); }
    if ((S.extra -= dt) <= 0) { S.extra = any(4.5, 7); extra(); }
    const s = S.sub;
    S.things.forEach((t) => {
      const what = kindOf(t.kind);
      if (SEA[t.kind]) {
        const wide = t.kind === "whale" ? 150 : t.z * 0.62 + 40;
        if ((t.x - s.x) * t.vx > 0 && Math.abs(t.x - s.x) > wide) t.vx *= -1; // stay where you can be seen
        const goal = t.kind === "whale" ? -10 : what.hunts && t.z < 420 ? s.y : null;
        if (t.scare > 0) t.scare -= dt; else if (goal === null && Math.abs(t.vx) > what.fast * 1.2) t.vx *= 0.96;
        if (!(t.scare > 0)) t.vy = goal === null ? Math.sin(t.id * 1.7 + S.t * 0.9) * 14 : cap(goal - t.y, -45, 45);
        if (t.y > DIVE.floor - 50) t.vy = -20;
        if (what.hunts && t.z < 330) { t.vx += cap((s.x - t.x) * 2.2 - t.vx, -240 * dt, 240 * dt); t.vz = what.near * 1.8; }
        const { seeks } = REACT[t.kind];
        if (seeks && !t.shy && t.z < 440) { t.vx += cap((s.x - t.x) * 1.8 - t.vx, -seeks * 3 * dt, seeks * 3 * dt); t.vy = cap(s.y - t.y, -seeks, seeks); if (t.kind === "swordfish") t.vz = 260; }
        if (t.kind === "whale") t.vz = cap((t.z - 560) * 0.35, -40, 60);
      }
      if (t.z > (SEA[t.kind] && what.nets > 4 && !what.hunts ? 200 : 75)) return;
      const far = Math.hypot(t.x - s.x, t.y - s.y);
      if (what.hunts && far < 190) { react(t); t.z = 460; t.vz = what.near; t.vx = (t.x > s.x ? 1 : -1) * what.fast; return; } // a bite, and off again
      S.things.delete(t.id);
      if (SEA[t.kind]) { if (far < (what.nets > 4 ? 230 : 130) && (what.nets > 1 || Math.random() < 0.4)) react(t); return; }
      if (what.hurt && far < 100) { if (harm(what.hurt) && t.kind === "mine") gone(t, true); return; }
      if (DRIFT[t.kind] && !what.hurt && far < 150) { S.score += what.pay; take(t); gone(t, true); }
    });
    const zone = DIVE.zones[S.stage];
    if (S.stage === "whale" ? ![...S.things.values()].some((t) => t.kind === "whale") && (S.over = (S.over || 0) + dt) > 2.6 || S.t > zone : S.t > zone) go(DIVE_STAGES[DIVE_STAGES.indexOf(S.stage) + 1]);
  }

  // ---------- together ----------
  const say = (w, more = {}) => { if (env.online() && S) env.send({ k: "dive", w, id: S.id, ...more }); };
  function pack() {
    const s = S.sub;
    return { epoch: S.epoch, crew: S.crew, stage: S.stage, n: [S.t, S.hull, S.safe, S.down, S.next, S.score, S.pearls, S.caught, S.combo, S.crash, S.seen, S.top, S.fury, S.frenzy, S.turbo, S.wait].map((v) => round(v * 100) / 100), pow: S.pow.map((v) => round(v * 10) / 10),
      sub: [round(s.x), round(s.y), round(s.vx), round(s.vy)], things: [...S.things.values()].map((t) => [t.id, LIFE.indexOf(t.kind), round(t.x), round(t.y), round(t.z), round(t.vx), round(t.vy), round(t.vz), t.hp, t.more]) };
  }
  const finite = (list, n) => Array.isArray(list) && list.length === n && list.every(Number.isFinite);
  const good = (d) => Number.isInteger(d.epoch) && Array.isArray(d.crew) && d.crew.length > 0 && d.crew.length <= DIVE.crew && d.crew.every((id) => typeof id === "string") && DIVE_STAGES.includes(d.stage)
    && finite(d.n, 16) && d.n[6] >= 0 && d.n[6] < 3000 && finite(d.pow, SEA_POWERS.length) && finite(d.sub, 4) && Array.isArray(d.things) && d.things.length < 160 && d.things.every((t) => finite(t, 10) && LIFE[t[1]]);
  function read(d, from) {
    if (!S || S.id !== d.id) { S = fresh(); S.id = d.id; S.stage = ""; }
    const before = S.things;
    const old = S.stage;
    const seen = S.seen;
    heard = performance.now();
    S.cap = from; S.epoch = d.epoch; S.crew = d.crew; S.pow = d.pow;
    [S.t, S.hull, S.safe, S.down, S.next, S.score, S.pearls, S.caught, S.combo, S.crash, S.seen, S.top, S.fury, S.frenzy, S.turbo, S.wait] = d.n;
    const [x, y, vx, vy] = d.sub;
    S.goal = [cap(x, -DIVE.side, DIVE.side), cap(y, -400, 400)];
    S.sub.vx = vx; S.sub.vy = vy;
    S.things = new Map();
    d.things.forEach(([id, kind, tx, ty, z, tvx, tvy, vz, hp, more]) => {
      const was = before.get(id);
      const t = { id, kind: LIFE[kind], x: tx, y: ty, z: Math.max(20, z), vx: tvx, vy: tvy, vz, hp, more, age: was ? was.age : 0, flash: was ? was.flash : 0, ex: 0, ey: 0 };
      if (was && Math.abs(was.z - z) < 150) { t.ex = was.x + was.ex - tx; t.ey = was.y + was.ey - ty; if (hp < was.hp) t.flash = 0.16; }
      S.things.set(id, t);
    });
    S.stage = d.stage;
    if (!aboard) return;
    if (old === d.stage) {
      before.forEach((t, id) => { if (!S.things.has(id) && (t.z > 110 || DRIFT[t.kind] && t.kind !== "mine" && Math.hypot(t.x - S.sub.x, t.y - S.sub.y) < 150)) gone(t, true); });
      if (seen !== S.seen) noticed(seen);
    } else changed();
  }
  function receive(d, from) {
    if (d.k !== "dive" || !Number.isInteger(d.id)) return;
    const mine = S && S.id === d.id;
    if (d.w === "st") {
      if (!good(d) || (S && !mine && (aboard || performance.now() - heard < 3500))) return; // one submarine at a time
      if (mine && (d.epoch < S.epoch || (d.epoch === S.epoch && from !== S.cap && from > S.cap))) return;
      read(d, from);
      if (aboard && S.crew.includes(env.id())) { asked = 0; if ($("dive").hidden) show(); }
      return;
    }
    if (!mine) return;
    crewed[from] = performance.now();
    if (d.w === "bye") { if (captain()) drop(from); else if (from === S.cap) heard = performance.now() - 4500; }
    if (d.w === "join" && captain() && !S.crew.includes(from) && S.crew.length < DIVE.crew && S.stage !== "done") { S.crew.push(from); sent = 0; env.play("pass"); env.tip(env.name(from) + " is on board!"); }
    if (d.w === "act" && from === S.cap && aboard && diving() && SEA_KEYS[d.i] && finite(d.a, 3)) act(SEA_KEYS[d.i], cap(d.a[0], 0.2, 0.8), cap(d.a[1], 0.2, 0.8), d.a[2] < 0 ? -1 : 1);
    if (d.w === "boost" && captain() && S.crew.includes(from)) boost();
    if (!S.crew.includes(from) || !aboard || !diving()) return;
    const now = performance.now();
    if (d.w === "net" && Array.isArray(d.a) && d.a.length < 4 && d.a.every((a) => finite(a, 2))) { // a friend throws
      const key = from + (d.big ? "!" : "");
      if (now - (lastNet[key] || 0) < 45) return;
      lastNet[key] = now;
      d.a.forEach(([x, y]) => cast(cap(x, -3, 3), cap(y, -3, 3), S.crew.indexOf(from), d.big === true, false));
    }
    if (d.w === "hit" && captain() && Array.isArray(d.at) && d.at.length < 30 && d.at.every(Number.isInteger)) { // and says what it hit
      const old = lastNet[from + "h"];
      const many = lastNet[from + "h"] = old && now - old.at < 1000 ? old : { at: now, n: 0, big: old ? old.big : 0 };
      if (d.big ? now - many.big < 5000 : (many.n += d.at.length) > 24) return;
      if (d.big) many.big = now;
      landed(d.at, d.big === true);
    }
  }
  function drop(id) {
    if (!S.crew.includes(id) || id === env.id()) return;
    S.crew = S.crew.filter((one) => one !== id);
    sent = 0;
    if (aboard) env.tip(env.name(id) + " went up for air.");
  }
  function watch() { // someone has to steer: the next one on board takes over
    const now = performance.now();
    if (!S) return;
    if (!aboard) { if (now - heard > 5000) S = null; return; }
    if (captain()) { S.crew.forEach((id) => { if (id !== env.id() && (!env.players().includes(id) || now - (crewed[id] || (crewed[id] = now)) > 7000)) drop(id); }); return; }
    if (asked) { if (now - asked > 9000) { env.tip("The submarine is already gone."); leave(); } else say("join"); return; }
    if (!S.crew.includes(env.id())) { say("join"); if (now - heard > 9000) leave(); return; }
    const next = S.crew.filter((id) => id !== S.cap && env.players().includes(id));
    if (now - heard > 4500 + Math.max(0, next.indexOf(env.id())) * 2500) {
      S.crew = [env.id(), ...next.filter((id) => id !== env.id())];
      S.cap = env.id();
      S.epoch += 1;
      S.spawn = S.extra = 1;
      S.crew.forEach((id) => { crewed[id] = now; });
      sent = 0;
      env.tip("You steer now!");
    }
  }

  // ---------- nets ----------
  const lens = () => Math.max(Math.min(canvas.height * 0.95, canvas.width * 1.1), canvas.width * 0.52);
  const horizon = () => canvas.height * 0.45;
  function see(t) { // where it is on the glass, and how big one unit looks
    const k = lens() / Math.max(SEA[t.kind] ? 190 : 120, t.z + 40); // never fills the window
    const bob = SEA[t.kind] ? Math.sin(clock * 1.6 + t.id) * 7 : Math.sin(clock * 2 + t.id) * 5;
    return { x: canvas.width / 2 + (t.x + t.ex - S.sub.x) * k, y: horizon() + (t.y + t.ey + bob - S.sub.y) * k, k };
  }
  function sizeOf(t) { if (t.kind === "ring") return [150, 150]; const image = picture(imageOf(t)); const big = kindOf(t.kind).big * (SEA[t.kind] ? (t.kind === "whale" ? 0.85 : SEA[t.kind].nets > 3 ? 0.62 : 0.75) : 0.65); return [(image.naturalWidth || 60) * big, (image.naturalHeight || 60) * big]; }
  const imageOf = (t) => (SEA[t.kind] ? t.kind + (env.calm() ? 0 : Math.floor(clock * (t.kind === "whale" ? 1.6 : 4) + t.id * 0.37) % 2) : t.kind === "power" ? "pow_" + SEA_POWERS[t.more].key : t.kind);
  function under(x, y) { // what you aim at
    let best = null;
    let near = 1;
    S.things.forEach((t) => {
      if (t.z > 900 || t.kind === "ring") return;
      const at = see(t);
      const [w, h] = sizeOf(t);
      const far = Math.max(Math.abs(at.x - x) / (w * at.k / 2 + 5), Math.abs(at.y - y) / (h * at.k / 2 + 5));
      if (far < near) { near = far; best = t; }
    });
    return best;
  }
  const eye = () => cross || { x: canvas.width / 2, y: horizon() };
  function toss(big = false, at = null) { // the net flies exactly where you aim
    if (!diving() || S.down > 0) return;
    if (big ? me.bomb > 0 : me.gun > 0) return;
    const wild = S.frenzy > 0;
    if (big) me.bomb = DIVE.bigWait; else me.gun = DIVE.wait * (has("rapid") ? 0.5 : 1) * (wild ? 0.42 : 1);
    const { x, y } = at || eye();
    const f = lens();
    const sx = (x - canvas.width / 2) / f;
    const sy = (y - horizon()) / f;
    const list = (!big && (has("triple") || wild) ? [0, -0.15, 0.15] : [0]).map((off) => [round((sx + off) * 1000) / 1000, round(sy * 1000) / 1000]);
    list.forEach(([a, b]) => cast(a, b, seat(), big, true));
    say("net", { a: list, big });
    acts.forEach((o) => { if (o.how === "hug") o.t += 0.3; });
    env.play("cast", big ? 0.9 : 0.5);
  }
  const seat = () => Math.max(0, S.crew.indexOf(env.id()));
  function cast(sx, sy, from, big, mine) { throws.push({ sx, sy, x0: S.sub.x, y0: S.sub.y, z: 0, seat: from, big, mine, t: 0 }); }
  const spotOf = (o) => { const k = lens() / (o.z + 40); return { x: canvas.width / 2 + (o.x0 + o.sx * (o.z + 40) - S.sub.x) * k, y: horizon() + (o.y0 + o.sy * (o.z + 40) - S.sub.y) * k, size: cap(52 * k, 24, canvas.height * 0.2) * (o.big ? 1.5 : 1) }; };
  function nets(dt) {
    throws = throws.filter((o) => {
      const before = o.z;
      o.t += dt;
      o.z += DIVE.net * dt;
      const at = spotOf(o);
      let hit = null;
      S.things.forEach((t) => { // the first one in its way
        if (t.kind === "ring" || t.z > o.z + 25 || t.z < before - 45 || (hit && hit.z < t.z)) return;
        const a = see(t);
        const [w, h] = sizeOf(t);
        if (Math.abs(a.x - at.x) < w * a.k * 0.42 + at.size * 0.42 && Math.abs(a.y - at.y) < h * a.k * 0.42 + at.size * 0.42) hit = t;
      });
      if (!hit && !(o.big && o.z > 520)) return o.z < 900;
      env.play("plop", 0.5);
      splash(at.x, at.y, o.big ? 22 : 8);
      if (hit) hit.flash = 0.16;
      if (!o.mine) return false;
      const ids = o.big ? [...S.things.values()].filter((t) => { const a = see(t); return t.kind !== "ring" && Math.hypot(a.x - at.x, a.y - at.y) < canvas.height * 0.34; }).map((t) => t.id).slice(0, 29) : [hit.id];
      if (captain()) landed(ids, o.big); else if (ids.length) say("hit", { at: ids, big: o.big });
      return false;
    });
  }
  function landed(ids, big) { ids.forEach((id) => { const t = S.things.get(id); if (t && t.kind !== "ring") netted(t, big ? 3 : has("double") || S.frenzy > 0 ? 2 : 1); }); }
  function splash(x, y, many) {
    if (env.calm()) return;
    for (let i = 0; i < many; i += 1) drops.push({ x, y, vx: any(-90, 90), vy: any(-110, 30), life: any(0.4, 1), size: any(2, 5) });
  }
  function gone(t) { // caught or picked up
    const at = see(t);
    const what = kindOf(t.kind);
    if (SEA[t.kind]) {
      hauls.push({ kind: t.kind, x: at.x, y: at.y, big: what.nets > 3, w: what.nets > 3 ? sizeOf(t)[0] * at.k : Math.min(sizeOf(t)[0] * at.k, canvas.height * 0.3), t: 0, face: t.vx < 0 ? -1 : 1, seat: seat() });
      splash(at.x, at.y, 16);
      env.play(what.nets > 3 ? "treasure" : "hook", 0.7);
      if (what.nets > 1 || t.more) word(what.name + "!", at.x, at.y, t.more ? "#ffe95a" : "#fff", what.nets > 3 ? 20 : 15);
    } else if (t.kind === "mine") { env.play("boom", 0.8); splash(at.x, at.y, 40); jolt(0.3); } else if (t.kind === "power") { env.play("pass"); word(SEA_POWERS[t.more].name, canvas.width / 2, canvas.height * 0.34, "#ffe95a", 22); if (SEA_POWERS[t.more].key === "nova") jolt(0.4); } else if (t.kind === "ring") { env.play("dash"); word("Boost!", canvas.width / 2, canvas.height * 0.34, "#8ff5ff", 22); } else { env.play("coin", 0.6); if (t.kind === "chest") { env.play("chest"); word("Treasure! +3 pearls", at.x, at.y, "#ffe95a", 18); } splash(at.x, at.y, 6); }
  }
  function word(text, x, y, colour, size) { words.push({ text, x: cap(x, 70, canvas.width - 70), y: cap(y, 60, canvas.height - 50), colour, size, left: 1.3 }); }
  function noticed(before) {
    const i = SEA_KEYS.findIndex((_, k) => S.seen & (1 << k) && !(before & (1 << k)));
    if (i >= 0) facts(SEA_KEYS[i], 5);
  }
  function facts(key, long) {
    const box = $("dive-card");
    box.querySelector("img").src = "art/sea/" + key + "0.png";
    box.querySelector("b").textContent = SEA[key].name;
    box.querySelector("p").textContent = SEA[key].fact;
    box.hidden = false;
    card = long;
  }

  // ---------- moving on ----------
  function direction() {
    let x = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0);
    let y = (keys.has("d") ? 1 : 0) - (keys.has("u") ? 1 : 0);
    if (stick) { const far = Math.hypot(stick.dx, stick.dy); if (far > 8) { x = stick.dx / Math.max(46, far); y = stick.dy / Math.max(46, far); } }
    const far = Math.hypot(x, y);
    return far > 1 ? [x / far, y / far] : [x, y];
  }
  function step(dt) {
    clock += dt;
    const s = S.sub;
    if (diving()) {
      if (captain()) {
        const [dx, dy] = S.down > 0 ? [0, 0] : direction();
        const ease = 1 - Math.exp(-3.5 * dt);
        s.vx += (dx * 260 - s.vx) * ease;
        s.vy += (dy * 190 - s.vy) * ease;
        s.x = cap(s.x + s.vx * dt, -DIVE.side, DIVE.side);
        s.y = cap(s.y + s.vy * dt, DIVE.up, DIVE.down);
      } else if (S.goal) { const k = 1 - Math.exp(-9 * dt); S.goal[0] += s.vx * dt; S.goal[1] += s.vy * dt; s.x += (S.goal[0] - s.x) * k; s.y += (S.goal[1] - s.y) * k; }
      const rushing = S.turbo > 0 ? DIVE.rush : S.frenzy > 0 ? 60 : 0;
      dist += (DIVE.speed + rushing * 1.4) * dt * (S.down > 0 ? 0.3 : 1);
      const lazy = dt * (has("slow") ? 0.45 : 1);
      const k = Math.exp(-8 * dt);
      S.things.forEach((t) => { t.x += t.vx * lazy; t.y += t.vy * lazy; t.z = Math.max(20, t.z - t.vz * lazy - (t.kind === "whale" ? 0 : rushing * dt)); t.age += dt; t.flash = Math.max(0, t.flash - dt); t.ex *= k; t.ey *= k; });
    }
    const seen = S.seen;
    const stage = S.stage;
    if (captain()) lead(dt); else { S.t += dt; S.down = Math.max(0, S.down - dt); S.turbo = Math.max(0, S.turbo - dt); S.wait = Math.max(0, S.wait - dt); S.frenzy = Math.max(0, S.frenzy - dt); }
    if (!S || !aboard) return;
    if (me.hull !== undefined && S.hull < me.hull) {
      red = 0.8; jolt(0.5); env.play("clang", 0.8);
      const by = acts.find((o) => o.t < 0.15);
      if (!by || ["bump", "poke"].includes(by.how)) cracks.push(crack());
      if (S.down > 0) { env.play("pop"); word("New glass, one moment\u2026", canvas.width / 2, canvas.height * 0.4, "#fff", 20); }
    }
    if (S.hull > (me.hull || 0) && S.hull === 100) cracks = [];
    me.hull = S.hull;
    if (me.pearls === undefined || S.pearls < me.pearls) me.pearls = S.pearls;
    if (S.pearls > me.pearls) { env.pearls(S.pearls - me.pearls); me.loot = (me.loot || 0) + S.pearls - me.pearls; me.pearls = S.pearls; }
    if (S.stage === "done" && me.told !== me.loot) { me.told = me.loot; $("dive-pearls").lastChild.textContent = "+" + (me.loot || 0); }
    me.gun = Math.max(0, (me.gun || 0) - dt);
    me.bomb = Math.max(0, (me.bomb || 0) - dt);
    if (diving()) {
      if (S.stage === "reef" && !me.hint && S.t > 1.8) { me.hint = true; words.push({ text: "Aim and throw your nets!", x: canvas.width / 2, y: canvas.height * 0.66, colour: "#fff", size: 18, left: 3 }); }
      if (S.turbo > (me.turbo || 0) + 0.5) { env.play("dash"); jolt(0.2); }
      if (S.frenzy > 0 && !(me.frenzy > 0)) { big("Frenzy!"); env.play("party", 0.7); jolt(0.4); me.gun = 0; }
      me.turbo = S.turbo; me.frenzy = S.frenzy;
      const on = under(eye().x, eye().y);
      me.mark = on ? on.id : 0;
      if (point || throwing) toss();
      nets(dt);
      if (captain() && S.stage === stage && S.seen !== seen) noticed(seen);
      S.things.forEach((t) => { if (kindOf(t.kind).ink && t.z < 260 && t.hp < SEA[t.kind].nets && !t.inked) { t.inked = true; ink = 2.6; env.play("splat"); } });
    }
    acts = acts.filter((o) => (o.t += dt) < o.long);
    night = Math.max(0, night - dt);
    tilt *= Math.exp(-1.6 * dt);
    hauls = hauls.filter((o) => (o.t += dt) < 0.9);
    drops = drops.filter((o) => { o.x += o.vx * dt; o.y += o.vy * dt; o.vy -= 60 * dt; return (o.life -= dt) > 0; });
    words = words.filter((o) => { o.y -= 26 * dt; return (o.left -= dt) > 0; });
    red = Math.max(0, red - dt * 1.4);
    ink = Math.max(0, ink - dt);
    if (card > 0 && (card -= dt) <= 0) $("dive-card").hidden = true;
    tune(dt);
    if (env.online() && captain() && (sent -= dt) <= 0) { sent = 0.09; say("st", pack()); }
    hud();
  }
  function crack() { // lines from where it hit
    const x = any(0.2, 0.8);
    const y = any(0.2, 0.7);
    return { x, y, lines: Array.from({ length: 7 }, (_, i) => { let a = i * 0.9 + any(-0.3, 0.3); let r = 0; return Array.from({ length: 5 }, () => { r += any(8, 26); a += any(-0.3, 0.3); return [Math.cos(a) * r, Math.sin(a) * r]; }); }) };
  }
  function jaws(x, y) { // a row of teeth above and one below
    const row = (d) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * 2; return [a * 62, d * (38 - a * a * 24) + (i % 2 ? d * -11 : 0)]; });
    const start = (list) => [list[0], ...list];
    return { x, y, bite: true, lines: [start(row(-1)), start(row(1)), ...crack().lines.slice(0, 3)] };
  }
  let beat = 0;
  function tune(dt) {
    beat -= dt;
    if (beat > 0 || document.hidden || !diving()) return;
    const n = me.note = ((me.note || 0) + 1) % 32;
    const songs = { reef: [[262, 330, 392, 494, 440, 392, 330, 392], 0.3], blue: [[220, 262, 330, 392, 330, 262, 294, 330], 0.32], deep: [[147, 0, 175, 0, 220, 208, 0, 175], 0.36], whale: [[196, 247, 294, 392, 370, 294, 247, 294], 0.25] };
    const [notes, wait] = songs[S.stage];
    beat = wait * (S.frenzy > 0 ? 0.55 : 1);
    const note = notes[n % 8] * (n >= 16 ? 0.891 : 1);
    if (note) env.tune(note, wait * 2.6, "sine");
    if (n % 4 === 0) env.tune(notes[0] / 2, wait * 4, "triangle");
  }

  function changed() { // the next part of the sea
    if (!aboard) return;
    throws = []; hauls = []; words = []; acts = []; night = 0;
    card = 0;
    $("dive-card").hidden = true;
    big(diving() ? SEA_ZONES[S.stage].title : "");
    if (S.stage === "reef") { paid = false; me.hull = undefined; me.pearls = undefined; me.loot = 0; me.coins = 0; cracks = []; env.play("plop"); }
    if (diving()) env.play("horn", 0.4);
    if (S.stage === "whale") env.play("hum", 1);
    if (S.stage === "done") results();
    hud(true);
  }
  function big(text) {
    const old = $("dive-big");
    const next = old.cloneNode(); // starts the movement again
    next.textContent = text;
    old.replaceWith(next);
  }
  function results() {
    env.play("win");
    if (!paid) { paid = true; me.coins = DIVE.pay(S.score, S.crew.length) + env.record(S.seen); env.earn(me.coins); }
    const stars = S.crash === 0 ? 3 : S.crash < 3 ? 2 : 1;
    $("dive-stars").replaceChildren(...[0, 1, 2].map((i) => { const pic = document.createElement("img"); pic.src = "art/space/star.png"; pic.alt = ""; pic.className = i < stars ? "" : "off"; return pic; }));
    $("dive-coins").lastChild.textContent = "+" + me.coins;
    $("dive-pearls").lastChild.textContent = "+" + (me.loot || 0);
    $("dive-seen").replaceChildren(...SEA_KEYS.map((key, i) => { const pic = document.createElement("img"); pic.src = `art/sea/${key}0.png`; pic.alt = S.seen & (1 << i) ? SEA[key].name : ""; pic.className = S.seen & (1 << i) ? "" : "off"; return pic; }));
    $("dive-again").hidden = !captain();
  }
  function hud(now = false) {
    const live = diving();
    const whale = live && [...S.things.values()].find((t) => t.kind === "whale");
    if (live) {
      [...$("dive-powers").children].forEach((chip) => { const i = Number(chip.dataset.i); chip.style.setProperty("--wait", (360 - cap(S.pow[i] / SEA_POWERS[i].lasts, 0, 1) * 360).toFixed(0) + "deg"); });
      $("dive-bomb").style.setProperty("--wait", ((me.bomb || 0) / DIVE.bigWait * 360).toFixed(0) + "deg");
      $("dive-boost").style.setProperty("--wait", ((S.wait || 0) / DIVE.turboWait * 360).toFixed(0) + "deg");
      $("dive-way").firstElementChild.style.width = cap(S.t / DIVE.zones[S.stage] * 100, 0, 100) + "%";
    }
    const key = [S.stage, S.hull, S.crew.join(), S.pearls, S.caught, S.score, times(), captain(), whale ? whale.hp : "", S.pow.map((v) => (v > 0 ? 1 : 0)).join("")].join("|");
    if (!now && key === last1) return;
    last1 = key;
    ["dive-top", "dive-fire", "dive-bomb", "dive-boost"].forEach((id) => { $(id).hidden = !live; });
    $("dive-wait").hidden = S.stage !== "wait";
    $("dive-end").hidden = S.stage !== "done";
    if (live) {
      const [coins, pearls, caught, combo] = $("dive-loot").querySelectorAll("b");
      coins.textContent = DIVE.pay(S.score, 1);
      pearls.textContent = S.pearls;
      caught.textContent = S.caught;
      combo.textContent = times() > 1 ? "x" + times() : "";
      $("dive-hull").firstElementChild.style.width = S.hull + "%";
      $("dive-hull").classList.toggle("low", S.hull <= 30);
      const on = S.pow.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0);
      if (on.join() !== [...$("dive-powers").children].map((chip) => chip.dataset.i).join()) $("dive-powers").replaceChildren(...on.map((i) => { const chip = document.createElement("span"); const pic = document.createElement("img"); chip.dataset.i = i; pic.src = `art/space/pow_${SEA_POWERS[i].key}.png`; pic.alt = SEA_POWERS[i].name; chip.append(pic); return chip; }));
    }
    if (S.stage === "wait") {
      $("dive-crew").replaceChildren(...Array.from({ length: DIVE.crew }, (_, i) => {
        const id = S.crew[i];
        const li = document.createElement("li");
        const what = document.createElement("small");
        li.textContent = id ? env.name(id) || "Player" : "Free seat";
        li.className = id ? "" : "free";
        what.textContent = i ? "nets" : "steers + nets";
        li.append(what);
        return li;
      }));
      $("dive-go").hidden = !captain();
      $("dive-note").textContent = captain() ? "Friends got an invitation. Dive when you are ready." : "Waiting for the captain\u2026";
    }
  }

  function load() {
    LIFE.forEach((kind) => { if (SEA[kind]) { picture(kind + "0"); picture(kind + "1"); } else if (kind !== "power" && kind !== "ring") picture(kind); });
    ["coral1", "coral2", "coral3", "kelp", "rock", "pillar", "vent", "net", "sand"].forEach(picture);
    SEA_POWERS.forEach((p) => picture("pow_" + p.key));
  }
  function show() {
    load();
    $("dive").hidden = false;
    paid = false;
    me = {};
    last1 = "";
    keys.clear();
    throwing = false;
    point = stick = cross = null;
    acts = [];
    night = tilt = 0;
    cracks = [];
    ink = red = 0;
    tone = null;
    last = performance.now();
    env.opened();
    changed();
    requestAnimationFrame(tick);
  }
  function begin() {
    if (aboard) return;
    if (S && S.crew.length < DIVE.crew && performance.now() - heard < 5000 && S.stage !== "done") return join();
    S = fresh();
    aboard = true;
    asked = 0;
    if (env.players().length < 2) S.stage = "reef"; // nobody to wait for
    show();
  }
  function join() {
    if (!S || aboard) return;
    aboard = true;
    asked = performance.now();
    say("join");
  }
  function leave() {
    if (!aboard) return;
    say("bye");
    aboard = false;
    asked = 0;
    heard = performance.now();
    if (captain()) S = null;
    $("dive").hidden = true;
    env.closed();
  }

  // ---------- the view through the glass ----------
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const rgb = (v, a = 1) => `rgba(${v.map(round).join(",")},${a})`;
  const hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  let floor = null; // the sand, side by side
  let frame = null; // the inside of the submarine
  const VIEW = 1.07;
  function render() {
    const rect = canvas.getBoundingClientRect();
    const dots = Math.max(1, Math.round(Math.min(rect.width, rect.height) / 460)); // big pixels on a big screen
    const w = Math.max(200, Math.round(rect.width / dots));
    const h = Math.max(200, Math.round(rect.height / dots));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; frame = null; }
    c.imageSmoothingEnabled = false;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const zone = SEA_ZONES[S.stage] || SEA_ZONES.reef;
    const want = [...zone.sky, [zone.sand, zone.dark + SKY.now().dark * 0.2, 0]];
    tone = tone ? tone.map((v, i) => mix(v, want[i], 0.03)) : want;
    const [high, low, [bright, dark]] = tone;
    const s = S.sub;
    const f = lens();
    const hy = horizon();
    const quiet = env.calm();
    c.save();
    c.translate(w / 2, h / 2); // the boat leans and trembles
    if (!quiet) { c.rotate(-s.vx * 0.00022 + Math.sin(clock * 0.7) * 0.006 + tilt); c.translate(0, Math.sin(clock * 0.9) * 2); }
    const zoom = VIEW + Math.abs(quiet ? 0 : tilt) * 0.9;
    c.scale(zoom, zoom);
    c.translate(-w / 2, -h / 2);
    const water = c.createLinearGradient(0, -20, 0, h);
    water.addColorStop(0, rgb(mix(high, [255, 255, 255], 0.18 * bright))); water.addColorStop(0.46, rgb(mix(high, low, 0.55))); water.addColorStop(1, rgb(low));
    c.fillStyle = water;
    c.fillRect(-60, -60, w + 120, h + 120);
    // light from above
    if (dark < 0.4) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i += 1) {
        const x = ((i * 0.171 + 0.05) * w * 1.2 - s.x * 0.12 + Math.sin(clock * 0.3 + i * 2) * 26);
        const a = (0.1 + 0.05 * Math.sin(clock * 0.8 + i * 1.7)) * (1 - dark * 2.4);
        const ray = c.createLinearGradient(0, 0, 0, h * 0.8);
        ray.addColorStop(0, `rgba(220,255,250,${a})`); ray.addColorStop(1, "rgba(220,255,250,0)");
        c.fillStyle = ray;
        c.beginPath(); c.moveTo(x, -20); c.lineTo(x + 20 + i * 5, -20); c.lineTo(x + 110 + i * 14, h * 0.8); c.lineTo(x + 20, h * 0.8); c.fill();
      }
      c.restore();
    }
    drawFloor(w, h, f, hy, mix(high, low, 0.55), bright);
    const list = [...S.things.values()].map((t) => ({ z: t.z, t }));
    scenery(list, zone);
    list.sort((a, b) => b.z - a.z);
    for (const o of list) { if (o.t) drawLife(o.t); else drawPlant(o, w, f, hy, bright); }
    // little specks that fly past
    c.fillStyle = rgb(mix(high, [255, 255, 255], 0.7), 0.6);
    for (let i = 0; i < 70; i += 1) {
      const z = 40 + ((hash(i) * 700 - dist) % 700 + 700) % 700;
      const k = f / z;
      const x = w / 2 + (((hash(i + 200) * 900 - s.x) % 900 + 900) % 900 - 450) * k;
      const y = hy + (((hash(i + 400) * 600 - s.y - clock * 9) % 600 + 600) % 600 - 300) * k;
      const q = cap(k * 1.2, 1, 5);
      if (x > -5 && x < w + 5 && y > -5 && y < h + 5) c.fillRect(round(x), round(y), q, q);
    }
    if (dark > 0.02) { // lamps in the dark
      const lamp = c.createRadialGradient(w / 2, hy, h * 0.12, w / 2, hy, Math.max(w, h) * 0.62);
      lamp.addColorStop(0, `rgba(6,8,36,0)`); lamp.addColorStop(0.55, `rgba(6,8,36,${dark * 0.55})`); lamp.addColorStop(1, `rgba(4,6,28,${Math.min(0.94, dark * 1.6)})`);
      c.fillStyle = lamp;
      c.fillRect(-60, -60, w + 120, h + 120);
    }
    if (!quiet && (S.turbo > 0 || S.frenzy > 0)) rays(w, h, hy);
    drawNets(w, h);
    list.forEach((o) => { if (o.t) drawNeed(o.t); });
    if (diving() && !(S.down > 0)) sight();
    drops.forEach((o) => { c.globalAlpha = Math.min(1, o.life * 1.6); c.strokeStyle = "#e6fbff"; c.lineWidth = 1.5; c.beginPath(); c.arc(o.x, o.y, o.size, 0, 7); c.stroke(); c.fillStyle = "#fff"; c.fillRect(o.x - o.size * 0.5, o.y - o.size * 0.5, 1.5, 1.5); });
    c.globalAlpha = 1;
    c.restore();
    drawGlass(w, h);
    words.forEach((o) => { c.globalAlpha = Math.min(1, o.left * 2); write(o.text, o.x, o.y, o.size, o.colour); });
    c.globalAlpha = 1;
  }
  function rays(w, h, hy) { // everything streams past
    const wild = S.frenzy > 0;
    for (let i = 0; i < 46; i += 1) {
      const a = hash(i + 9) * 6.283;
      const k = (hash(i + 60) + clock * (S.turbo > 0 ? 2.2 : 1.2)) % 1;
      const r = (0.24 + k * k * 0.9) * Math.max(w, h) * 0.7;
      const long = 16 + k * 70;
      c.strokeStyle = wild ? `hsla(${(i * 47 + clock * 160) % 360},100%,72%,${k * 0.75})` : `rgba(210,250,255,${k * 0.6})`;
      c.lineWidth = 1 + k * 2.5;
      c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * r, hy + Math.sin(a) * r); c.lineTo(w / 2 + Math.cos(a) * (r + long), hy + Math.sin(a) * (r + long)); c.stroke();
    }
  }
  function sight() { // the cross hair
    const { x, y } = eye();
    const r = me.mark ? 11 : 14;
    for (const [ink1, wide] of [["#1c1236", 5], [me.mark ? "#ffe95a" : "#fff", 2]]) {
      c.strokeStyle = ink1; c.lineWidth = wide;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      for (let i = 0; i < 4; i += 1) { const a = i * 1.571; c.beginPath(); c.moveTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); c.lineTo(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6)); c.stroke(); }
    }
    c.fillStyle = me.mark ? "#ffe95a" : "#fff"; c.fillRect(round(x) - 1, round(y) - 1, 2, 2);
  }
  function drawRing(t) {
    const at = see(t);
    const r = 75 * at.k;
    c.save();
    c.globalAlpha = fade(t.z) * cap((t.z - 30) / 50, 0.2, 1);
    c.translate(at.x, at.y);
    glow(0, 0, r * 1.5, "110,240,255", 0.35);
    for (const [colour, wide] of [["#1c1236", 13], ["#2fb8dc", 9], ["#b8fbff", 3.5]]) { c.strokeStyle = colour; c.lineWidth = Math.max(1.5, wide * at.k * 1.3); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
    const q = r * 0.34;
    const up = env.calm() ? 0 : (clock * 1.6 % 1) * q * 0.7;
    for (let i = 0; i < 2; i += 1) for (const [colour, wide] of [["#1c1236", 11], ["#ffe95a", 6]]) { c.strokeStyle = colour; c.lineWidth = Math.max(1, wide * at.k); c.beginPath(); c.moveTo(-q, q * 0.9 - i * q - up + q * 0.4); c.lineTo(0, -i * q - up + q * 0.4); c.lineTo(q, q * 0.9 - i * q - up + q * 0.4); c.stroke(); }
    c.restore();
  }
  // Animals right at the window.
  function drawActs(w, h) {
    acts.forEach((o) => {
      const image = picture(o.key + (env.calm() ? 0 : Math.floor(o.t * 7) % 2));
      if (!image.naturalWidth) return;
      const x = o.x * w;
      const y = o.y * h;
      const show = (px, py, high, { sx = 1, sy = 1, turn = 0, a = 1 } = {}) => {
        const k = Math.min(high * h / image.naturalHeight, w * 0.62 / image.naturalWidth);
        c.save(); c.globalAlpha = cap(a, 0, 1); c.translate(px, py); c.rotate(turn); c.scale(o.face * sx * k, sy * k); c.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2); c.restore();
      };
      const pop = 1 - Math.exp(-o.t * 14); // it slaps on
      const bye = cap((o.t - o.long + 0.4) / 0.4, 0, 1); // and slips off
      const wob = env.calm() ? 0 : Math.sin(o.t * 9);
      const hearts = (many, colour) => { for (let i = 0; i < many; i += 1) { const k = (o.t * 0.8 + i / many) % 1; const hx = x + Math.sin(i * 2.4 + o.t * 2) * h * 0.13; const hy = y - h * 0.08 - k * h * 0.24; c.globalAlpha = (1 - k) * (1 - bye); c.fillStyle = colour; [[-3, -2, 3, 3], [1, -2, 3, 3], [-3, 0, 7, 2], [-2, 2, 5, 1], [-1, 3, 3, 1], [0, 4, 1, 1]].forEach(([a, b, e, d]) => c.fillRect(hx + a * 1.6, hy + b * 1.6, e * 1.6, d * 1.6)); } c.globalAlpha = 1; };
      if (["bite", "bump", "poke", "dark"].includes(o.how)) { // rushes in, hits, and is off
        const near = o.t < 0.2 ? (o.t / 0.2) ** 2 : 1 - cap((o.t - 0.42) / 0.5, 0, 1);
        const back = o.t > 0.42 ? (o.t - 0.42) * w * 0.7 * -o.face : 0;
        show(x - o.face * h * 0.12 + back, y, 0.16 + near * 0.34, { a: 0.3 + near * 0.9 - (o.t > 1 ? 1 : 0), turn: o.how === "bite" ? Math.sin(o.t * 30) * 0.06 * near : 0 });
        if (o.how === "bite") { // the jaws close on the glass
          const shut = cap((o.t - 0.12) / 0.14, 0, 1);
          const gap = h * 0.2 * (1 - shut) + 9;
          c.globalAlpha = o.t < 0.62 ? cap(o.t * 9, 0, 1) : cap(1 - (o.t - 0.62) / 0.3, 0, 1);
          for (const d of [-1, 1]) for (let i = -4; i <= 4; i += 1) {
            const tx = x + i * h * 0.056; const base = y + d * (gap + h * 0.095 - i * i * h * 0.0035); const tip = base - d * h * 0.09;
            c.fillStyle = "#1c1236"; c.beginPath(); c.moveTo(tx - h * 0.034, base + d * 3); c.lineTo(tx + h * 0.034, base + d * 3); c.lineTo(tx, tip - d * 5); c.fill();
            c.fillStyle = i % 2 ? "#fff" : "#e6f0ff"; c.beginPath(); c.moveTo(tx - h * 0.025, base); c.lineTo(tx + h * 0.025, base); c.lineTo(tx, tip); c.fill();
          }
          c.globalAlpha = 1;
        }
      }
      if (o.how === "zap") {
        show(x, y, 0.26 * pop, { sx: 1 + wob * 0.06, sy: 1 - wob * 0.06, a: 1 - bye });
        for (let i = 0; i < 5; i += 1) { // lightning over the window
          const a = i * 1.257 + Math.floor(o.t * 12) * 0.7; let r = h * 0.1;
          for (const [colour, wide] of [["rgba(170,120,255,.7)", 5], ["#fff", 1.8]]) { c.strokeStyle = colour; c.lineWidth = wide; c.globalAlpha = 1 - bye; c.beginPath(); r = h * 0.08; c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); for (let n = 1; n < 6; n += 1) { r += h * 0.055; const b = a + (hash(i * 9 + n + Math.floor(o.t * 12)) - 0.5) * 0.9; c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } c.stroke(); }
        }
        c.globalAlpha = 1;
      }
      if (o.how === "hug") show(x, y + bye * h * 0.4 + o.t * 5, 0.42 * pop, { sx: 1 + wob * 0.04, sy: 1 + Math.cos(o.t * 7) * 0.05, a: 1 - bye * 0.6 });
      if (o.how === "ink") show(x + o.face * o.t * w * 0.7, y - o.t * h * 0.2, 0.3 * (1 - o.t * 0.8), { a: 1 - o.t });
      if (o.how === "puff") { const big1 = 0.14 + cap((o.t - 0.25) / 0.25, 0, 1) * 0.24; show(x + Math.sin(bye * 3) * w * 0.2, y - bye * h * 0.5, big1 * (1 - bye * 0.5), { turn: bye * 7, sx: 1 + wob * 0.05, sy: 1 - wob * 0.05 }); }
      if (o.how === "hello") { show(x, y + bye * h * 0.2 + wob * 2, 0.2 * pop, { turn: wob * 0.09, a: 1 - bye }); hearts(4, "#ff7aa8"); }
      if (o.how === "clean") { const q = Math.sin(o.t * 6) * h * 0.13; show(x + q, y, 0.15 * pop, { sx: Math.cos(o.t * 6) < 0 ? -o.face : o.face, a: 1 - bye }); for (let i = 0; i < 7; i += 1) { const k = (o.t * 1.4 + i / 7) % 1; const r = 5 * (1 - k); const sx = x + (hash(i) - 0.5) * h * 0.36; const sy = y + (hash(i + 5) - 0.5) * h * 0.2; c.fillStyle = "#fff"; c.fillRect(sx - r, sy - 0.8, r * 2, 1.6); c.fillRect(sx - 0.8, sy - r, 1.6, r * 2); } }
      if (o.how === "push" || o.how === "glide") { const k = o.t / o.long; const px = w * (o.face > 0 ? k * 1.4 - 0.2 : 1.2 - k * 1.4); show(px, o.how === "push" ? h * (0.62 - Math.sin(k * Math.PI) * 0.3) : h * (0.5 - Math.sin(k * 3) * 0.08), o.how === "push" ? 0.3 : 0.4, { turn: o.how === "push" ? o.face * (k - 0.5) * 1.1 : o.face * Math.sin(o.t * 3) * 0.08 }); }
      if (o.how === "song") for (let i = 0; i < 4; i += 1) { const k = (o.t / o.long * 1.5 - i * 0.16); if (k > 0 && k < 1) { c.strokeStyle = `rgba(180,245,255,${(1 - k) * 0.7})`; c.lineWidth = 7 * (1 - k) + 1; c.beginPath(); c.ellipse(x, y, k * w * 0.62, k * w * 0.4, 0, 0, 7); c.stroke(); } }
    });
  }
  function drawFury(w, h) { // the bar that fills up to a frenzy
    const wild = S.frenzy > 0;
    const long = Math.min(170, w * 0.44);
    const x = round(w / 2 - long / 2);
    const y = h - 41;
    const k = wild ? S.frenzy / DIVE.frenzy : S.fury / 100;
    c.fillStyle = "#1c1236"; c.fillRect(x - 3, y - 2, long + 6, 11); c.fillRect(x - 2, y - 3, long + 4, 13);
    c.fillStyle = "#3a2c5c"; c.fillRect(x, y, long, 7);
    const paint = c.createLinearGradient(x, 0, x + long, 0);
    if (wild) for (let i = 0; i < 7; i += 1) paint.addColorStop(i / 6, `hsl(${(i * 60 + clock * 300) % 360},100%,66%)`); else { paint.addColorStop(0, "#ff7aa8"); paint.addColorStop(1, "#ffe95a"); }
    c.fillStyle = paint; c.fillRect(x, y, round(long * cap(k, 0, 1)), 7);
    c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(x, y, round(long * cap(k, 0, 1)), 2);
    const star = picture("pow_rapid");
    if (star.naturalWidth) c.drawImage(star, x - 15, y - 9, 24, 24);
  }
  function drawFloor(w, h, f, hy, fog, bright) {
    const sand = picture("sand");
    if (!floor && sand.complete && sand.naturalWidth) {
      floor = document.createElement("canvas");
      floor.width = 2304; floor.height = 256;
      const pen = floor.getContext("2d");
      for (let i = 0; i < 9; i += 1) pen.drawImage(sand, i * 256, 0);
    }
    const deep = DIVE.floor - S.sub.y;
    const first = Math.floor(hy + deep * f / 1250);
    if (floor) for (let y = first; y < h + 40; y += 2) {
      const z = deep * f / (y - hy);
      const wide = Math.min(2040, (w + 80) * z / f * 0.6);
      const u = (((S.sub.x * 0.6 - wide / 2) % 256) + 256) % 256;
      c.drawImage(floor, u, Math.floor((((-(dist + z) * 0.6) % 256) + 256) % 256), wide, 1, -40, y, w + 80, 2);
    }
    const mist = c.createLinearGradient(0, first, 0, h + 40); // far sand turns into water
    mist.addColorStop(0, rgb(fog)); mist.addColorStop(0.18, rgb(fog, 0.82)); mist.addColorStop(0.6, rgb(fog, 0.5)); mist.addColorStop(1, rgb(fog, 0.9 - bright * 0.6));
    c.fillStyle = mist;
    c.fillRect(-60, first, w + 120, h - first + 60);
  }
  function scenery(list, zone) { // the same for everyone who is as far along
    const from = Math.floor((dist + 60) / 75);
    for (let n = from; n < from + 15; n += 1) for (const d of [-1, 1]) {
      const r = hash(n * 2 + (d > 0 ? 1 : 0));
      const z = n * 75 - dist;
      if (z < 45) continue;
      list.push({ z, x: d * (130 + r * 720) + (hash(n + 77) - 0.5) * 120, name: zone.plants[Math.floor(hash(n * 3 + d + 9) * zone.plants.length)], size: 1.3 + hash(n + 31) * 1.3 });
    }
  }
  const fade = (z) => cap(1.25 - z / 900, 0, 1);
  function drawPlant(o, w, f, hy, bright) {
    const image = picture(o.name);
    if (!image.naturalWidth) return;
    const k = f / o.z;
    const x = w / 2 + (o.x - S.sub.x) * k;
    const pw = image.naturalWidth * o.size * k;
    const ph = image.naturalHeight * o.size * k;
    if (x + pw < -40 || x - pw > w + 40) return;
    c.globalAlpha = fade(o.z) * cap((o.z - 45) / 60, 0, 1) * (0.55 + 0.45 * bright);
    c.save();
    c.translate(x, hy + (DIVE.floor - S.sub.y) * k);
    if (o.name === "kelp" && !env.calm()) c.transform(1, 0, Math.sin(clock * 1.2 + o.x) * 0.1, 1, 0, 0);
    c.drawImage(image, -pw / 2, -ph * 0.96, pw, ph);
    c.restore();
    if (o.name === "vent") { const up = hy + (DIVE.floor - S.sub.y) * k - ph * 0.9; const light = c.createRadialGradient(x, up, 1, x, up, pw); light.addColorStop(0, "rgba(255,150,70,.55)"); light.addColorStop(1, "rgba(255,150,70,0)"); c.fillStyle = light; c.fillRect(x - pw, up - pw, pw * 2, pw * 2); }
    c.globalAlpha = 1;
  }
  function glow(x, y, r, colour, a) { const light = c.createRadialGradient(x, y, 1, x, y, r); light.addColorStop(0, `rgba(${colour},${a})`); light.addColorStop(1, `rgba(${colour},0)`); c.fillStyle = light; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function drawLife(t) {
    if (t.kind === "ring") { drawRing(t); return; }
    const image = picture(imageOf(t));
    if (!image.naturalWidth) return;
    const at = see(t);
    const [tw, th] = sizeOf(t);
    const fat = t.kind === "puffer" && t.hp < SEA.puffer.nets ? 1.5 : 1; // it blows itself up
    const pw = tw * at.k * fat;
    const ph = th * at.k * fat;
    if (at.x + pw < -40 || at.x - pw > canvas.width + 40) return;
    const clear = t.kind === "whale" ? 1 : fade(t.z) * Math.min(1, t.age * 2) * (SEA[t.kind] && kindOf(t.kind).nets > 4 && !kindOf(t.kind).hunts ? cap((t.z - 190) / 70, 0, 1) : cap((t.z - 40) / 40, 0.25, 1));
    c.save();
    c.globalAlpha = clear;
    c.translate(at.x, at.y);
    if (t.more && SEA[t.kind]) { glow(0, 0, pw * 0.8, "255,220,90", 0.8); }
    if (t.kind === "power") { glow(0, 0, pw * 1.1, "190,240,255", 0.7); }
    if (t.kind === "pearl") glow(0, 0, pw * 1.3, "255,190,250", 0.8);
    if (t.kind === "angler") glow((t.vx < 0 ? -0.39 : 0.39) * pw, -ph * 0.24, pw * 0.5, "255,240,140", 0.75);
    if (t.kind === "jelly") glow(0, 0, pw * 0.8, "230,170,255", 0.4);
    if (SEA[t.kind]) { c.scale(t.vx < 0 ? -1 : 1, 1); c.rotate(cap(t.vy / 200, -0.25, 0.25)); }
    if (t.kind === "coin") c.scale(env.calm() ? 1 : Math.max(0.15, Math.abs(Math.cos(clock * 4 + t.id))), 1);
    if (t.flash > 0) c.translate(any(-3, 3), any(-3, 3));
    c.drawImage(image, -pw / 2, -ph / 2, pw, ph);
    if (t.flash > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = clear * t.flash * 4; c.drawImage(image, -pw / 2, -ph / 2, pw, ph); c.globalCompositeOperation = "source-over"; c.globalAlpha = clear; }
    const on = Math.min(5, (t.kind === "whale" ? S.top : kindOf(t.kind).nets) - t.hp); // nets that already hold on
    const mesh = picture("net");
    if (SEA[t.kind] && SEA[t.kind].nets < 4) for (let i = 0; i < on; i += 1) { const q = Math.min(ph * 0.75, canvas.height * 0.2); c.save(); c.translate((hash(t.id + i * 7) - 0.5) * pw * 0.65, (hash(t.id + i * 5 + 2) - 0.5) * ph * 0.25); c.scale(0.8, 1); c.rotate(i); c.globalAlpha = clear * 0.6; c.drawImage(mesh, -q / 2, -q / 2, q, q); c.restore(); }
    c.restore();
    if (t.more && SEA[t.kind] && !env.calm()) for (let i = 0; i < 4; i += 1) { const a = clock * 2 + i * 1.6; c.fillStyle = "#fff6b0"; const q = 2 + Math.sin(clock * 8 + i * 2) * 1.5; if (q > 0.8) { const x = at.x + Math.cos(a) * pw * 0.55; const y = at.y + Math.sin(a) * ph * 0.6; c.fillRect(x - q, y - 0.7, q * 2, 1.4); c.fillRect(x - 0.7, y - q, 1.4, q * 2); } }
  }
  // A tiny landing net, dot by dot, so it stays clear however small it is.
  const NET = ["..#####....", ".#o.o.o#...", "#o.o.o.o#..", "#.o.o.o.#..", "#o.o.o.o#..", ".#o.o.o#...", "..#####=...", ".......==..", "........==.", ".........=="];
  const INKS = { "#": "#ffe95a", o: "#dff6ff", "=": "#e8a050" };
  function drawNeed(t) { // how many nets it still needs
    if (!SEA[t.kind] || (SEA[t.kind].nets < 2 && t.id !== me.mark) || t.z > 780 || t.age < 0.3) return;
    const at = see(t);
    const [, th] = sizeOf(t);
    const ph = th * at.k;
    const w = canvas.width;
    if (at.y + ph / 2 < 74 || at.x < 0 || at.x > w) return; // behind the signs, or outside the window
    const left = String(Math.max(1, Math.ceil(t.hp)));
    const wide = 11 + 4 + left.length * 8 + 8;
    const x = round(cap(at.x - wide / 2, 26, w - wide - 26));
    const y = round(cap(at.y - ph / 2 - 22, 76, canvas.height));
    c.fillStyle = t.id === me.mark ? "#7a3fa8" : "#1c1236";
    c.fillRect(x + 2, y - 2, wide - 4, 18); c.fillRect(x, y, wide, 14);
    NET.forEach((row, j) => { for (let i = 0; i < row.length; i += 1) if (INKS[row[i]]) { c.fillStyle = INKS[row[i]]; c.fillRect(x + 4 + i, y + 2 + j, 1, 1); } });
    c.font = "14px Havoc, monospace"; c.textAlign = "left"; c.fillStyle = "#fff";
    c.fillText(left, x + 18, y + 12);
  }
  function drawNets(w, h) {
    const mesh = picture("net");
    throws.forEach((o) => {
      const at = spotOf(o);
      const k = 1 - (1 - cap(o.z / 230, 0, 1)) ** 2;
      const sx = w * (o.seat === seat() ? 0.5 : 0.28 + o.seat * 0.16);
      const x = sx + (at.x - sx) * k;
      const y = h + 30 + (at.y - h - 30) * k;
      const q = at.size;
      c.strokeStyle = "#5a3a2a"; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, h + 20); c.quadraticCurveTo((sx + x) / 2, y + 40, x, y); c.stroke();
      c.strokeStyle = "#ffe9b0"; c.lineWidth = 1.5; c.stroke();
      c.save(); c.translate(x, y); c.rotate(o.t * 7); if (o.big || S.frenzy > 0) glow(0, 0, q * 0.7, "255,225,120", 0.6); c.drawImage(mesh, -q / 2, -q / 2, q, q); c.restore();
    });
    hauls.forEach((o) => { // pulled in, then let go
      const image = picture(o.kind + (o.big ? Math.floor(o.t * 8) % 2 : 0));
      if (!image.naturalWidth) return;
      if (o.big) { // too big for one net: it shines and swims away
        const k = o.t / 0.9;
        const pw = o.w * (1 - k * 0.35);
        const ph = pw * image.naturalHeight / image.naturalWidth;
        c.save(); c.translate(o.x + o.face * k * k * w * 0.35, o.y - k * h * 0.12);
        glow(0, 0, pw * 0.7, "255,240,150", 0.7 * (1 - k));
        c.globalAlpha = 1 - k * k; c.scale(o.face, 1); c.drawImage(image, -pw / 2, -ph / 2, pw, ph); c.restore();
        for (let i = 0; i < 8; i += 1) { const a = i * 0.785 + o.t * 2; const r = pw * (0.3 + k * 0.4); const q = 5 * (1 - k); c.fillStyle = i % 2 ? "#ffe95a" : "#fff"; c.fillRect(o.x + Math.cos(a) * r - q, o.y + Math.sin(a) * r * 0.6 - 1, q * 2, 2); c.fillRect(o.x + Math.cos(a) * r - 1, o.y + Math.sin(a) * r * 0.6 - q, 2, q * 2); }
        return;
      }
      const k = cap((o.t - 0.12) / 0.7, 0, 1);
      const e = k * k;
      const pw = o.w * (1 - e * 0.75);
      const ph = pw * image.naturalHeight / image.naturalWidth;
      const x = o.x + (w / 2 - o.x) * e;
      const y = o.y + (h + 20 - o.y) * e;
      c.save(); c.translate(x, y); c.rotate(Math.sin(o.t * 22) * 0.12); c.save(); c.scale(o.face, 1); c.drawImage(image, -pw / 2, -ph / 2, pw, ph); c.restore();
      const q = Math.max(pw, ph) * 0.95;
      c.scale(1, Math.max(0.5, ph / pw)); c.drawImage(mesh, -q / 2, -q / 2, q, q);
      c.restore();
    });
  }
  function write(text, x, y, size, colour) {
    c.font = size + "px Havoc, monospace";
    c.textAlign = "center";
    c.lineJoin = "round";
    c.lineWidth = Math.max(3, size / 4);
    c.strokeStyle = "#1c1236";
    c.strokeText(text, x, y);
    c.fillStyle = colour;
    c.fillText(text, x, y);
  }
  function drawGlass(w, h) {
    if (night > 0) { // the lamps flicker out, only its own light is left
      c.fillStyle = `rgba(4,4,20,${cap(night, 0, 1) * (night > 2.2 && Math.floor(clock * 18) % 2 ? 0.4 : 0.86)})`;
      c.fillRect(0, 0, w, h);
      const x = w / 2 + Math.sin(clock * 1.7) * w * 0.22; const y = h * 0.42 + Math.sin(clock * 2.3) * h * 0.12;
      glow(x, y, h * 0.3, "255,240,140", 0.6 * cap(night, 0, 1)); glow(x, y, h * 0.06, "255,255,230", cap(night, 0, 1));
    }
    drawActs(w, h);
    if (ink > 0) { // squid ink on the window
      c.globalAlpha = Math.min(0.9, ink * 0.7);
      c.fillStyle = "#1a1230";
      for (let i = 0; i < 9; i += 1) { const r = (0.05 + hash(i + 3) * 0.1) * h; const x = w * (0.15 + hash(i) * 0.7); const y = h * (0.15 + hash(i + 40) * 0.6) + (2.6 - ink) * 14; c.beginPath(); c.arc(x, y, r, 0, 7); c.arc(x + r, y + r * 0.6, r * 0.45, 0, 7); c.fill(); c.fillRect(x - 3, y, 6, r * 1.9); }
      c.globalAlpha = 1;
    }
    cracks.slice(-3).forEach((o) => {
      const x = o.x * w;
      const y = o.y * h;
      for (const [colour, wide, d] of [["rgba(20,20,50,.5)", 2, 1], ["rgba(255,255,255,.9)", 1.2, 0]]) { c.strokeStyle = colour; c.lineWidth = wide; o.lines.forEach((line) => { c.beginPath(); c.moveTo(x + d, y + d); line.forEach(([a, b]) => c.lineTo(x + a + d, y + b + d)); c.stroke(); }); }
    });
    if (S.frenzy > 0) { const edge = c.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, w * 0.62); const hue = (clock * 200) % 360; edge.addColorStop(0, `hsla(${hue},100%,65%,0)`); edge.addColorStop(1, `hsla(${hue},100%,65%,.55)`); c.fillStyle = edge; c.fillRect(0, 0, w, h); }
    if (has("shield")) { c.strokeStyle = `rgba(130,230,255,${0.5 + Math.sin(clock * 6) * 0.2})`; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); }
    if (red > 0) { const edge = c.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.6); edge.addColorStop(0, "rgba(255,60,60,0)"); edge.addColorStop(1, `rgba(255,60,60,${red * 0.6})`); c.fillStyle = edge; c.fillRect(0, 0, w, h); }
    if (!frame) frame = cockpit(w, h);
    c.drawImage(frame, 0, 0);
    // the instruments
    const zone = SEA_ZONES[S.stage];
    if (!zone) return;
    drawFury(w, h);
    const deep = round(zone.from + (zone.to - zone.from) * cap(S.t / DIVE.zones[S.stage], 0, 1) + S.sub.y / 10);
    write(deep.toLocaleString("en") + " m", w / 2, h - 7, 14, "#8ff0d8");
    for (const [d, turn] of [[-1, S.sub.vx / 260], [1, cap(S.hull / 50 - 1, -1, 1)]]) { const x = w / 2 + d * 62; const a = -Math.PI / 2 + turn * 1.2 + (env.calm() ? 0 : Math.sin(clock * 5 + d) * 0.03); c.strokeStyle = "#ff6a5e"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, h - 11); c.lineTo(x + Math.cos(a) * 9, h - 11 + Math.sin(a) * 9); c.stroke(); }
  }
  function cockpit(w, h) { // a round window in yellow steel, drawn once
    const board = document.createElement("canvas");
    board.width = w; board.height = h;
    const p = board.getContext("2d");
    const side = Math.max(9, Math.min(24, w * 0.024));
    const window1 = (more) => { const x0 = side + more; const y0 = 9 + more; const x1 = w - side - more; const y1 = h - 24 - more; const r = Math.min(w, h) * 0.17 - more * 0.5; p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r); p.lineTo(x1, y1 - r); p.quadraticCurveTo(x1, y1, x1 - r, y1); p.lineTo(x0 + r, y1); p.quadraticCurveTo(x0, y1, x0, y1 - r); p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0); };
    const ring = (more, colour) => { p.fillStyle = colour; p.beginPath(); p.rect(0, 0, w, h); window1(more); p.fill("evenodd"); };
    ring(9, "rgba(8,14,44,.28)");
    ring(4, "#1c1236");
    const steel = p.createLinearGradient(0, 0, 0, h);
    steel.addColorStop(0, "#ffd85a"); steel.addColorStop(0.5, "#f0a92e"); steel.addColorStop(1, "#a8621e");
    ring(1.5, steel);
    ring(-3, "#1c1236");
    const hull = p.createLinearGradient(0, 0, 0, h);
    hull.addColorStop(0, "#5a6c98"); hull.addColorStop(0.5, "#3c4a78"); hull.addColorStop(1, "#262c56");
    ring(-5, hull);
    const bolt = (x, y) => { p.fillStyle = "#1c1236"; p.fillRect(x - 3, y - 3, 6, 6); p.fillStyle = "#c4d0ea"; p.fillRect(x - 2, y - 2, 4, 4); p.fillStyle = "#fff"; p.fillRect(x - 2, y - 2, 2, 2); };
    const r = Math.min(w, h) * 0.05;
    [[r, r], [w - r, r], [r, h - r], [w - r, h - r], [r * 2.1, r * 0.6 + 2], [w - r * 2.1, r * 0.6 + 2]].forEach(([x, y]) => bolt(round(x), round(y)));
    p.fillStyle = "#1c1236"; p.beginPath(); p.moveTo(w / 2 - 116, h); p.lineTo(w / 2 - 96, h - 28); p.lineTo(w / 2 + 96, h - 28); p.lineTo(w / 2 + 116, h); p.fill();
    p.fillStyle = "#46548a"; p.beginPath(); p.moveTo(w / 2 - 111, h); p.lineTo(w / 2 - 93, h - 25); p.lineTo(w / 2 + 93, h - 25); p.lineTo(w / 2 + 111, h); p.fill();
    p.fillStyle = "#7686b8"; p.fillRect(w / 2 - 93, h - 25, 186, 2);
    p.fillStyle = "#12203a"; p.fillRect(w / 2 - 42, h - 21, 84, 19);
    for (const d of [-1, 1]) { const x = w / 2 + d * 62; p.fillStyle = "#1c1236"; p.beginPath(); p.arc(x, h - 11, 12, 0, 7); p.fill(); p.fillStyle = "#fff4dc"; p.beginPath(); p.arc(x, h - 11, 10, 0, 7); p.fill(); for (let i = -2; i < 3; i += 1) { const a = -Math.PI / 2 + i * 0.55; p.fillStyle = "#1c1236"; p.fillRect(x + Math.cos(a) * 8 - 1, h - 11 + Math.sin(a) * 8 - 1, 2, 2); } p.fillStyle = d < 0 ? "#6fdc6a" : "#ff6a5e"; p.fillRect(w / 2 + d * 84 - 3, h - 14, 6, 6); }
    p.save(); // light on the glass
    p.beginPath(); window1(5); p.clip();
    p.fillStyle = "rgba(255,255,255,.075)";
    p.beginPath(); p.moveTo(w * 0.1, h); p.lineTo(w * 0.27, 0); p.lineTo(w * 0.34, 0); p.lineTo(w * 0.17, h); p.fill();
    p.beginPath(); p.moveTo(w * 0.2, h); p.lineTo(w * 0.37, 0); p.lineTo(w * 0.385, 0); p.lineTo(w * 0.215, h); p.fill();
    p.restore();
    return board;
  }
  function tick(now) {
    if (!aboard || $("dive").hidden) return;
    requestAnimationFrame(tick);
    const dt = cap((now - last) / 1000 || 0, 0, 0.05);
    last = now;
    step(dt);
    if (S && aboard) render();
  }
  setInterval(() => { watch(); if (aboard && S && env.online() && !captain()) say("here"); }, 1000);

  // ---------- keys and fingers ----------
  const MOVES = { KeyW: "u", ArrowUp: "u", KeyS: "d", ArrowDown: "d", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r" };
  addEventListener("keydown", (event) => {
    if ($("dive").hidden) return;
    event.stopImmediatePropagation();
    if (event.code === "Tab" || event.ctrlKey || event.metaKey || event.altKey) return;
    const { code } = event;
    if (MOVES[code]) { keys.add(MOVES[code]); event.preventDefault(); return; }
    if (code === "Space" || code === "KeyJ" || code === "KeyF") { if (code === "Space") { event.preventDefault(); document.activeElement?.blur(); } if (S.stage === "wait") { if (!event.repeat) launch(); } else throwing = true; return; }
    if (event.repeat) return;
    if (code === "KeyE" || code === "KeyK") toss(true);
    if (code.startsWith("Shift") || code === "KeyQ") boost();
    if (event.key === "Escape") leave();
  }, true);
  addEventListener("keyup", (event) => { keys.delete(MOVES[event.code]); if (["KeyJ", "KeyF", "Space"].includes(event.code)) throwing = false; });
  addEventListener("blur", () => { keys.clear(); throwing = false; point = stick = null; });
  const spot = (event) => { // the picture behind the glass is a little larger than the window
    const rect = canvas.getBoundingClientRect();
    const { width: w, height: h } = canvas;
    return { x: w / 2 + ((event.clientX - rect.left) * w / rect.width - w / 2) / VIEW, y: h / 2 + ((event.clientY - rect.top) * h / rect.height - h / 2) / VIEW };
  };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!diving()) return;
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
    const at = spot(event);
    // a finger on the left steers, anywhere else it aims and throws; a quick tap always throws
    if (event.pointerType !== "mouse" && captain() && !stick && at.x < canvas.width * 0.38) { stick = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, at, since: performance.now() }; return; }
    cross = at;
    point = { id: event.pointerId };
    toss();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (stick && stick.id === event.pointerId) { stick.dx = event.clientX - stick.x; stick.dy = event.clientY - stick.y; return; }
    if (event.pointerType === "mouse" || (point && point.id === event.pointerId)) cross = spot(event);
  });
  ["pointerup", "pointercancel"].forEach((name) => canvas.addEventListener(name, (event) => {
    if (stick && stick.id === event.pointerId) { if (name === "pointerup" && performance.now() - stick.since < 230 && Math.hypot(stick.dx, stick.dy) < 10) toss(false, stick.at); stick = null; }
    if (point && point.id === event.pointerId) { point = null; if (event.pointerType !== "mouse") cross = null; }
  }));
  $("dive-boost").addEventListener("pointerdown", (event) => { event.preventDefault(); boost(); });
  $("dive-fire").addEventListener("pointerdown", (event) => { event.preventDefault(); toss(); throwing = true; });
  ["pointerup", "pointercancel", "pointerleave"].forEach((name) => $("dive-fire").addEventListener(name, () => { throwing = false; }));
  $("dive-bomb").addEventListener("pointerdown", (event) => { event.preventDefault(); toss(true); });
  function launch() { if (captain() && S.stage === "wait") go("reef"); }
  $("dive-go").addEventListener("click", launch);
  $("dive-leave").addEventListener("click", leave);
  $("dive-done").addEventListener("click", leave);
  $("dive-wear").addEventListener("click", () => { leave(); env.shop(); });
  $("dive-book").addEventListener("click", () => { leave(); env.book(); });
  $("dive-again").addEventListener("click", () => {
    if (!captain()) return;
    const { crew, id, epoch } = S;
    S = fresh();
    Object.assign(S, { crew, id, epoch: epoch + 1 });
    go("reef");
  });

  return {
    load, begin, join, leave, receive, step,
    get open() { return !$("dive").hidden; },
    get aboard() { return aboard; },
    get state() { return S; },
    go: (stage) => { if (captain()) go(stage); }, // for trying things out
    get call() { return S && !aboard && performance.now() - heard < 3500 && S.crew.length < DIVE.crew && S.stage !== "done" ? S : null; },
    away: (id) => Boolean(S && S.crew.includes(id) && (aboard || performance.now() - heard < 5000)),
    get gone() { return Boolean(S && S.stage !== "wait" && (aboard || performance.now() - heard < 5000)); },
  };
}
