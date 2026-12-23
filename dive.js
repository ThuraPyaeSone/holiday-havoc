// The deep sea: up to four friends in one little submarine, seen from the inside.
// You look through the glass, glide forward and throw nets. Bigger animals need more
// nets. The first one on board, the captain, steers and runs the sea; everybody throws.
// Every animal is let go again, and pearls only come from here.
const DIVE = {
  crew: 4, wait: 0.5, bigWait: 7, floor: 270, far: 1000, side: 420, up: -150, down: 130, speed: 120,
  zones: { reef: 36, blue: 40, deep: 40, whale: 50 },
  pay: (score, crew) => Math.min(220, 20 + Math.floor(score / 320)) + (crew > 1 ? 15 : 0),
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
  whale: { name: "Blue whale", nets: 14, big: 2.5, fast: 45, near: 30, pay: 1500, pearls: 10, fact: "The largest animal that has ever lived, and it eats tiny krill." },
};
const SEA_KEYS = Object.keys(SEA);
const DRIFT = { coin: { nets: 1, big: 1.6, pay: 45 }, pearl: { nets: 1, big: 1.7, pay: 20 }, chest: { nets: 2, big: 1.6, pay: 200 }, mine: { nets: 1, big: 1.5, pay: 40, hurt: 18 }, power: { nets: 1, big: 1.7, pay: 20 } };
const DRIFT_KEYS = Object.keys(DRIFT);
const LIFE = [...SEA_KEYS, ...DRIFT_KEYS];
const kindOf = (kind) => SEA[kind] || DRIFT[kind];
const SEA_POWERS = [
  { key: "triple", name: "Three nets!", lasts: 12 }, { key: "rapid", name: "Fast nets!", lasts: 12 }, { key: "double", name: "Strong nets!", lasts: 12 },
  { key: "shield", name: "Shield!", lasts: 14 }, { key: "slow", name: "Slow sea!", lasts: 10 }, { key: "nova", name: "Net storm!", lasts: 0 },
];
const SEA_ZONES = {
  reef: { title: "The coral reef", sky: [[96, 224, 232], [36, 142, 196]], sand: 1, dark: 0, from: 10, to: 60, life: { shrimp: 3, clownfish: 3, tang: 3, seahorse: 2, turtle: 2, puffer: 1.6, octopus: 1, ray: 0.8 }, plants: ["coral1", "coral2", "coral3", "kelp", "coral1", "rock"] },
  blue: { title: "The open blue", sky: [[44, 140, 206], [22, 72, 146]], sand: 0.8, dark: 0.12, from: 60, to: 400, life: { tang: 1.4, jelly: 2.6, turtle: 1.4, squid: 2, ray: 1.6, swordfish: 1.6, dolphin: 1.6, shark: 1.5 }, plants: ["pillar", "kelp", "rock", "kelp", "pillar", "coral3"] },
  deep: { title: "The deep trench", sky: [[24, 48, 112], [12, 18, 58]], sand: 0.5, dark: 0.5, from: 400, to: 2000, life: { angler: 3, squid: 2, jelly: 2.4, octopus: 1.4, shark: 1.5, orca: 1.3, shrimp: 1.5 }, plants: ["vent", "rock", "rock", "vent", "coral2", "pillar"] },
  whale: { title: "A blue whale!", sky: [[54, 150, 214], [22, 74, 152]], sand: 0.7, dark: 0.08, from: 2000, to: 300, life: { tang: 2, shrimp: 2, jelly: 1, dolphin: 1.2 }, plants: ["rock", "kelp", "pillar", "kelp"] },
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
  let ink = 0;
  let shake = 0;
  let red = 0;
  let card = 0;
  let throwing = false;
  let point = null; // the mouse
  let stick = null;
  let last1 = "";
  let tone = null; // colours, sliding from zone to zone
  const lastNet = {};
  const keys = new Set();

  const captain = () => Boolean(S) && S.cap === env.id();
  const diving = () => Boolean(S) && Boolean(SEA_ZONES[S.stage]);
  const has = (key) => S.pow[SEA_POWERS.findIndex((p) => p.key === key)] > 0;
  const times = () => 1 + Math.min(4, Math.floor(S.combo / 6));
  const jolt = (v) => { if (!env.calm()) shake = Math.max(shake, v); };

  // ---------- the captain's sea ----------
  function fresh() {
    return { id: Math.floor(Math.random() * 1e9), epoch: 0, cap: env.id(), crew: [env.id()], stage: "wait", t: 0, hull: 100, safe: 0, down: 0, next: 1, score: 0, pearls: 0, caught: 0, combo: 0, still: 0, crash: 0, seen: 0,
      pow: SEA_POWERS.map(() => 0), sub: { x: 0, y: 0, vx: 0, vy: 0 }, things: new Map(), spawn: 0.5, extra: 3, top: 0 };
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
      const nets = SEA.whale.nets + 7 * (S.crew.length - 1);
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
    let kind = pick(SEA_ZONES[S.stage].life);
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
    else if (r < 0.7 && S.stage !== "reef") add("mine", x, y, 800);
    else { const a = any(0, 6.28); for (let i = 0; i < 6; i += 1) add(i === 5 ? "pearl" : "coin", x + Math.cos(a + i * 0.5) * 70, y + Math.sin(a + i * 0.5) * 50, 760 + i * 55); }
  }
  function harm(many) {
    if (S.safe > 0 || S.down > 0) return false;
    const i = SEA_POWERS.findIndex((p) => p.key === "shield");
    if (S.pow[i] > 0) { S.pow[i] = Math.max(0, S.pow[i] - 7); S.safe = 0.6; return false; }
    S.combo = 0;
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
    if (SEA[t.kind]) { t.z = Math.min(DIVE.far, t.z + (what1(t).hunts ? 5 : 16)); if (t.kind !== "whale" && Math.random() < 0.4) t.vx *= -1; }
    if (t.hp > 0) return;
    S.things.delete(t.id);
    const what = kindOf(t.kind);
    S.score += what.pay * times() * (t.more && SEA[t.kind] ? 3 : 1);
    if (SEA[t.kind]) {
      S.combo += 1;
      S.still = 5;
      S.caught += 1;
      const want = what.pearls * 0.55 * (t.more ? 4 : 1);
      S.pearls += Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
      S.seen |= 1 << SEA_KEYS.indexOf(t.kind);
    } else take(t);
    gone(t, true);
  }
  function take(t) {
    if (t.kind === "pearl") S.pearls += 1;
    if (t.kind === "chest") S.pearls += 3;
    if (t.kind === "power") boon(t.more);
  }
  function lead(dt) {
    S.t += dt;
    S.safe = Math.max(0, S.safe - dt);
    if (S.down > 0 && (S.down -= dt) <= 0) { S.down = 0; S.hull = 100; S.safe = 3; }
    if (!diving()) return;
    S.pow = S.pow.map((v) => Math.max(0, v - dt));
    if (S.combo && (S.still -= dt) <= 0) S.combo = 0;
    const fish = [...S.things.values()].filter((t) => SEA[t.kind]).length;
    if ((S.spawn -= dt) <= 0) { S.spawn = any(0.8, 1.5) / (1 + (S.crew.length - 1) * 0.25) * (S.stage === "whale" ? 2.2 : 1); if (fish < 15) spawn(); }
    if ((S.extra -= dt) <= 0) { S.extra = any(3.5, 5.5); extra(); }
    const s = S.sub;
    S.things.forEach((t) => {
      const what = kindOf(t.kind);
      if (SEA[t.kind]) {
        const wide = t.kind === "whale" ? 150 : t.z * 0.62 + 40;
        if ((t.x - s.x) * t.vx > 0 && Math.abs(t.x - s.x) > wide) t.vx *= -1; // stay where you can be seen
        const goal = t.kind === "whale" ? -10 : what.hunts && t.z < 420 ? s.y : null;
        t.vy = goal === null ? Math.sin(t.id * 1.7 + S.t * 0.9) * 14 : cap(goal - t.y, -45, 45);
        if (t.y > DIVE.floor - 50) t.vy = -20;
        if (what.hunts && t.z < 330) { t.vx += cap((s.x - t.x) * 2.2 - t.vx, -240 * dt, 240 * dt); t.vz = what.near * 1.8; }
        if (t.kind === "whale") t.vz = cap((t.z - 560) * 0.35, -40, 60);
      }
      if (t.z > (SEA[t.kind] && what.nets > 4 && !what.hunts ? 200 : 75)) return;
      const far = Math.hypot(t.x - s.x, t.y - s.y);
      if (what.hunts && far < 170) { harm(what.hurt); t.z = 460; t.vz = what.near; t.vx = (t.x > s.x ? 1 : -1) * what.fast; return; } // a bite, and off again
      S.things.delete(t.id);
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
    return { epoch: S.epoch, crew: S.crew, stage: S.stage, n: [S.t, S.hull, S.safe, S.down, S.next, S.score, S.pearls, S.caught, S.combo, S.crash, S.seen, S.top].map((v) => round(v * 100) / 100), pow: S.pow.map((v) => round(v * 10) / 10),
      sub: [round(s.x), round(s.y), round(s.vx), round(s.vy)], things: [...S.things.values()].map((t) => [t.id, LIFE.indexOf(t.kind), round(t.x), round(t.y), round(t.z), round(t.vx), round(t.vy), round(t.vz), t.hp, t.more]) };
  }
  const finite = (list, n) => Array.isArray(list) && list.length === n && list.every(Number.isFinite);
  const good = (d) => Number.isInteger(d.epoch) && Array.isArray(d.crew) && d.crew.length > 0 && d.crew.length <= DIVE.crew && d.crew.every((id) => typeof id === "string") && DIVE_STAGES.includes(d.stage)
    && finite(d.n, 12) && d.n[6] >= 0 && d.n[6] < 3000 && finite(d.pow, SEA_POWERS.length) && finite(d.sub, 4) && Array.isArray(d.things) && d.things.length < 160 && d.things.every((t) => finite(t, 10) && LIFE[t[1]]);
  function read(d, from) {
    if (!S || S.id !== d.id) { S = fresh(); S.id = d.id; S.stage = ""; }
    const before = S.things;
    const old = S.stage;
    const seen = S.seen;
    heard = performance.now();
    S.cap = from; S.epoch = d.epoch; S.crew = d.crew; S.pow = d.pow;
    [S.t, S.hull, S.safe, S.down, S.next, S.score, S.pearls, S.caught, S.combo, S.crash, S.seen, S.top] = d.n;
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
    if (d.w === "net" && Number.isInteger(d.at) && S.crew.includes(from) && aboard && diving()) {
      const now = performance.now();
      const key = from + (d.big ? "!" : "");
      if (now - (lastNet[key] || 0) < (d.big ? 5000 : 45)) return;
      lastNet[key] = now;
      cast(d.at, S.crew.indexOf(from), d.big === true);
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
  function sizeOf(t) { const image = picture(imageOf(t)); const big = kindOf(t.kind).big * (SEA[t.kind] ? (t.kind === "whale" ? 0.85 : SEA[t.kind].nets > 3 ? 0.62 : 0.75) : 0.65); return [(image.naturalWidth || 60) * big, (image.naturalHeight || 60) * big]; }
  const imageOf = (t) => (SEA[t.kind] ? t.kind + (env.calm() ? 0 : Math.floor(clock * (t.kind === "whale" ? 1.6 : 4) + t.id * 0.37) % 2) : t.kind === "power" ? "pow_" + SEA_POWERS[t.more].key : t.kind);
  function under(x, y) { // the animal under the finger, with some room around it
    let best = null;
    let near = 1;
    S.things.forEach((t) => {
      if (t.z > 900) return;
      const at = see(t);
      const [w, h] = sizeOf(t);
      const far = Math.max(Math.abs(at.x - x) / (w * at.k / 2 + 26), Math.abs(at.y - y) / (h * at.k / 2 + 26));
      if (far < near) { near = far; best = t; }
    });
    return best;
  }
  function targets() { // the best ones to throw at, best first
    return [...S.things.values()].filter((t) => t.z < 820).map((t) => {
      const at = see(t);
      if (at.x < 10 || at.x > canvas.width - 10 || at.y < 0 || at.y > canvas.height - 10) return null;
      const coming = throws.filter((o) => o.at === t.id).length;
      let want = Math.hypot(at.x - canvas.width / 2, (at.y - horizon()) * 1.2) / canvas.width * 500 + t.z * 0.6 + coming * (t.hp - coming > 0 ? 10 : 900);
      if (kindOf(t.kind).hunts && t.z < 300) want -= 160;
      if (t.kind === "coin") want += 260;
      if (t.kind === "mine" && Math.abs(t.x - S.sub.x) > 150) want += 400;
      if (t.id === me.mark) want -= 60;
      return [want, t];
    }).filter(Boolean).sort((a, b) => a[0] - b[0]).map(([, t]) => t);
  }
  function toss(big = false, at = null) {
    if (!diving() || S.down > 0) return;
    if (big ? me.bomb > 0 : me.gun > 0) return;
    const list = targets();
    const first = at || list[0];
    if (!first) { if (big) return; me.gun = 0.3; throws.push({ at: 0, seat: seat(), t: 0, long: 0.6, big: false }); env.play("cast", 0.4); return; }
    if (big) me.bomb = DIVE.bigWait; else me.gun = DIVE.wait * (has("rapid") ? 0.5 : 1);
    const many = !big && has("triple") ? [first, ...list.filter((t) => t !== first).slice(0, 2)] : [first];
    many.forEach((t, i) => { if (i === 0 || env.online()) say("net", { at: t.id, big }); cast(t.id, seat(), big); });
    env.play("cast", big ? 0.9 : 0.55);
  }
  const seat = () => Math.max(0, S.crew.indexOf(env.id()));
  function cast(id, from, big) {
    const t = S.things.get(id);
    if (t) throws.push({ at: id, seat: from, t: 0, long: 0.26 + Math.min(700, t.z) / 2600, big, x: 0, y: 0 });
  }
  function nets(dt) {
    throws = throws.filter((o) => {
      o.t += dt;
      const t = S.things.get(o.at);
      if (t) { const at = see(t); o.x = at.x; o.y = at.y; o.size = cap(sizeOf(t)[0] * at.k * 0.9, 28, canvas.height * (o.big ? 0.5 : 0.17)); } else if (!o.x) { o.x = canvas.width / 2; o.y = horizon(); o.size = 40; }
      if (o.t < o.long) return true;
      if (!t) return false;
      env.play("plop", 0.5);
      splash(o.x, o.y, o.big ? 22 : 8);
      t.flash = 0.16;
      if (!captain()) return false;
      if (o.big) [...S.things.values()].forEach((other) => { const a = see(other); if (Math.hypot(a.x - o.x, a.y - o.y) < canvas.height * 0.34) netted(other, 3); });
      else netted(t, has("double") ? 2 : 1);
      return false;
    });
  }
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
    } else if (t.kind === "mine") { env.play("boom", 0.8); splash(at.x, at.y, 40); jolt(0.3); } else if (t.kind === "power") { env.play("pass"); word(SEA_POWERS[t.more].name, canvas.width / 2, canvas.height * 0.34, "#ffe95a", 22); if (SEA_POWERS[t.more].key === "nova") jolt(0.4); } else { env.play("coin", 0.6); if (t.kind === "chest") { env.play("chest"); word("Treasure! +3 pearls", at.x, at.y, "#ffe95a", 18); } splash(at.x, at.y, 6); }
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
      dist += DIVE.speed * dt * (S.down > 0 ? 0.3 : 1);
      const lazy = dt * (has("slow") ? 0.45 : 1);
      const k = Math.exp(-8 * dt);
      S.things.forEach((t) => { t.x += t.vx * lazy; t.y += t.vy * lazy; t.z = Math.max(20, t.z - t.vz * lazy); t.age += dt; t.flash = Math.max(0, t.flash - dt); t.ex *= k; t.ey *= k; });
    }
    const seen = S.seen;
    const stage = S.stage;
    if (captain()) lead(dt); else { S.t += dt; S.down = Math.max(0, S.down - dt); }
    if (!S || !aboard) return;
    if (me.hull !== undefined && S.hull < me.hull) {
      red = 0.8; jolt(0.5); env.play("clang", 0.8); if (navigator.vibrate) navigator.vibrate(60);
      cracks.push(crack());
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
      const list = targets();
      me.mark = list[0] ? list[0].id : 0;
      if (point && point.down) toss(false, under(point.x, point.y)); else if (throwing) toss();
      nets(dt);
      if (captain() && S.stage === stage && S.seen !== seen) noticed(seen);
      S.things.forEach((t) => { if (kindOf(t.kind).ink && t.z < 260 && t.hp < SEA[t.kind].nets && !t.inked) { t.inked = true; ink = 2.6; env.play("splat"); } });
    }
    hauls = hauls.filter((o) => (o.t += dt) < 0.9);
    drops = drops.filter((o) => { o.x += o.vx * dt; o.y += o.vy * dt; o.vy -= 60 * dt; return (o.life -= dt) > 0; });
    words = words.filter((o) => { o.y -= 26 * dt; return (o.left -= dt) > 0; });
    shake = Math.max(0, shake - dt * 1.7);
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
  let beat = 0;
  function tune(dt) {
    beat -= dt;
    if (beat > 0 || document.hidden || !diving()) return;
    const n = me.note = ((me.note || 0) + 1) % 32;
    const songs = { reef: [[262, 330, 392, 494, 440, 392, 330, 392], 0.3], blue: [[220, 262, 330, 392, 330, 262, 294, 330], 0.32], deep: [[147, 0, 175, 0, 220, 208, 0, 175], 0.36], whale: [[196, 247, 294, 392, 370, 294, 247, 294], 0.25] };
    const [notes, wait] = songs[S.stage];
    beat = wait;
    const note = notes[n % 8] * (n >= 16 ? 0.891 : 1);
    if (note) env.note(note, wait * 2.6, "sine");
    if (n % 4 === 0) env.note(notes[0] / 2, wait * 4, "triangle");
  }

  function changed() { // the next part of the sea
    if (!aboard) return;
    throws = []; hauls = []; words = [];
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
      $("dive-way").firstElementChild.style.width = cap(S.t / DIVE.zones[S.stage] * 100, 0, 100) + "%";
    }
    const key = [S.stage, S.hull, S.crew.join(), S.pearls, S.caught, S.score, times(), captain(), whale ? whale.hp : "", S.pow.map((v) => (v > 0 ? 1 : 0)).join("")].join("|");
    if (!now && key === last1) return;
    last1 = key;
    ["dive-top", "dive-fire", "dive-bomb"].forEach((id) => { $(id).hidden = !live; });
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
    LIFE.forEach((kind) => { if (SEA[kind]) { picture(kind + "0"); picture(kind + "1"); } else if (kind !== "power") picture(kind); });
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
    point = stick = null;
    cracks = [];
    ink = red = shake = 0;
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
  function render() {
    const rect = canvas.getBoundingClientRect();
    const dots = Math.max(1, Math.round(Math.min(rect.width, rect.height) / 460)); // big pixels on a big screen
    const w = Math.max(200, Math.round(rect.width / dots));
    const h = Math.max(200, Math.round(rect.height / dots));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; frame = null; }
    c.imageSmoothingEnabled = false;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const zone = SEA_ZONES[S.stage] || SEA_ZONES.reef;
    const want = [...zone.sky, [zone.sand, zone.dark, 0]];
    tone = tone ? tone.map((v, i) => mix(v, want[i], 0.03)) : want;
    const [high, low, [bright, dark]] = tone;
    const s = S.sub;
    const f = lens();
    const hy = horizon();
    const quiet = env.calm();
    c.save();
    c.translate(w / 2, h / 2); // the boat leans and trembles
    if (!quiet) { c.rotate(-s.vx * 0.00022 + Math.sin(clock * 0.7) * 0.006); c.translate(any(-1, 1) * shake * 14, any(-1, 1) * shake * 14 + Math.sin(clock * 0.9) * 2); }
    c.scale(1.07, 1.07);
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
    drawNets(w, h);
    list.forEach((o) => { if (o.t) drawNeed(o.t); });
    drops.forEach((o) => { c.globalAlpha = Math.min(1, o.life * 1.6); c.strokeStyle = "#e6fbff"; c.lineWidth = 1.5; c.beginPath(); c.arc(o.x, o.y, o.size, 0, 7); c.stroke(); c.fillStyle = "#fff"; c.fillRect(o.x - o.size * 0.5, o.y - o.size * 0.5, 1.5, 1.5); });
    c.globalAlpha = 1;
    c.restore();
    drawGlass(w, h);
    words.forEach((o) => { c.globalAlpha = Math.min(1, o.left * 2); write(o.text, o.x, o.y, o.size, o.colour); });
    c.globalAlpha = 1;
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
    const image = picture(imageOf(t));
    if (!image.naturalWidth) return;
    const at = see(t);
    const [tw, th] = sizeOf(t);
    const pw = tw * at.k;
    const ph = th * at.k;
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
  function drawNeed(t) { // how many nets it still needs
    if (!SEA[t.kind] && t.id !== me.mark) return;
    if (t.z > 780 || t.age < 0.3) return;
    const at = see(t);
    const [tw, th] = sizeOf(t);
    const pw = tw * at.k;
    const ph = th * at.k;
    const mark = t.id === me.mark;
    const w = canvas.width;
    if (at.y + ph / 2 < 74 || at.x < 0 || at.x > w) return; // behind the signs, or outside the window
    if (SEA[t.kind]) {
      const left = Math.max(1, Math.ceil(t.hp));
      const q = mark ? 16 : 12; // a little net and how many are still needed
      const wide = q + 11 + (left > 9 ? 9 : 0) + 6;
      const x = round(cap(at.x - wide / 2, 24, w - wide - 24));
      const y = round(cap(at.y - ph / 2 - q - 9, 74, canvas.height));
      c.fillStyle = "#1c1236";
      c.fillRect(x + 2, y - 2, wide - 4, q + 4); c.fillRect(x, y, wide, q);
      c.drawImage(picture("net"), x + 3, y, q, q);
      c.font = (mark ? 15 : 12) + "px Havoc, monospace"; c.textAlign = "left"; c.fillStyle = "#fff";
      c.fillText(String(left), x + q + 6, y + q - (mark ? 3 : 1));
    }
    if (!mark) return;
    const r = cap(Math.max(pw, ph) / 2 + 6, 16, 150) + (env.calm() ? 0 : Math.sin(clock * 7) * 2);
    const rx = Math.min(r, pw / 2 + 14);
    const ry = Math.min(r, ph / 2 + 12);
    for (const [ink1, wide] of [["#1c1236", 5], ["#ffe95a", 2.5]]) {
      c.strokeStyle = ink1; c.lineWidth = wide;
      for (const dx of [-1, 1]) for (const dy of [-1, 1]) { c.beginPath(); c.moveTo(at.x + dx * rx, at.y + dy * (ry - 9)); c.lineTo(at.x + dx * rx, at.y + dy * ry); c.lineTo(at.x + dx * (rx - 9), at.y + dy * ry); c.stroke(); }
    }
  }
  function drawNets(w, h) {
    const mesh = picture("net");
    throws.forEach((o) => {
      const k = cap(o.t / o.long, 0, 1);
      const sx = w * (o.seat === seat() ? 0.5 : 0.28 + o.seat * 0.16);
      const x = sx + ((o.x || w / 2) - sx) * k;
      const y = h + 30 + ((o.y || horizon()) - h - 30) * k - Math.sin(k * Math.PI) * h * 0.12;
      const q = (24 + (o.size || 50) * Math.min(1, k * 1.5)) * (o.big ? 1.4 : 1);
      c.strokeStyle = "#5a3a2a"; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, h + 20); c.quadraticCurveTo((sx + x) / 2, y + 40 * (1 - k), x, y); c.stroke();
      c.strokeStyle = "#ffe9b0"; c.lineWidth = 1.5; c.stroke();
      c.save(); c.translate(x, y); c.rotate(o.t * 7); if (o.big) glow(0, 0, q * 0.7, "255,225,120", 0.6); c.drawImage(mesh, -q / 2, -q / 2, q, q); c.restore();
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
    if (ink > 0) { // squid ink on the window
      c.globalAlpha = Math.min(0.9, ink * 0.7);
      c.fillStyle = "#1a1230";
      for (let i = 0; i < 9; i += 1) { const r = (0.05 + hash(i + 3) * 0.1) * h; const x = w * (0.15 + hash(i) * 0.7); const y = h * (0.15 + hash(i + 40) * 0.6) + (2.6 - ink) * 14; c.beginPath(); c.arc(x, y, r, 0, 7); c.arc(x + r, y + r * 0.6, r * 0.45, 0, 7); c.fill(); c.fillRect(x - 3, y, 6, r * 1.9); }
      c.globalAlpha = 1;
    }
    cracks.slice(-6).forEach((o) => {
      const x = o.x * w;
      const y = o.y * h;
      for (const [colour, wide, d] of [["rgba(20,20,50,.5)", 2, 1], ["rgba(255,255,255,.9)", 1.2, 0]]) { c.strokeStyle = colour; c.lineWidth = wide; o.lines.forEach((line) => { c.beginPath(); c.moveTo(x + d, y + d); line.forEach(([a, b]) => c.lineTo(x + a + d, y + b + d)); c.stroke(); }); }
    });
    if (has("shield")) { c.strokeStyle = `rgba(130,230,255,${0.5 + Math.sin(clock * 6) * 0.2})`; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); }
    if (red > 0) { const edge = c.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.6); edge.addColorStop(0, "rgba(255,60,60,0)"); edge.addColorStop(1, `rgba(255,60,60,${red * 0.6})`); c.fillStyle = edge; c.fillRect(0, 0, w, h); }
    if (!frame) frame = cockpit(w, h);
    c.drawImage(frame, 0, 0);
    // the instruments
    const zone = SEA_ZONES[S.stage];
    if (!zone) return;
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
    if (event.key === "Escape") leave();
  }, true);
  addEventListener("keyup", (event) => { keys.delete(MOVES[event.code]); if (["KeyJ", "KeyF", "Space"].includes(event.code)) throwing = false; });
  addEventListener("blur", () => { keys.clear(); throwing = false; point = stick = null; });
  const spot = (event) => { const rect = canvas.getBoundingClientRect(); return [(event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height]; };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!diving()) return;
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
    const [x, y] = spot(event);
    if (event.pointerType === "mouse") { point = { id: event.pointerId, x, y, down: true }; return; }
    const t = under(x, y); // a tap on an animal throws a net, anywhere else you steer
    if (t) { me.gun = Math.min(me.gun || 0, 0.12); point = { id: event.pointerId, x, y, down: true }; } else if (!stick && captain()) stick = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0 };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (stick && stick.id === event.pointerId) { stick.dx = event.clientX - stick.x; stick.dy = event.clientY - stick.y; }
    if (point && point.id === event.pointerId) [point.x, point.y] = spot(event);
  });
  ["pointerup", "pointercancel"].forEach((name) => canvas.addEventListener(name, (event) => {
    if (stick && stick.id === event.pointerId) stick = null;
    if (point && point.id === event.pointerId) { if (point.down && name === "pointerup") toss(false, under(point.x, point.y)); point = null; } // a quick tap still counts
  }));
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
