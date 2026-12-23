// The rocket flight from the Moon base. Up to four friends share one rocket: the first
// flies, the others shoot. Collect time crystals, beat the alien queen, go back to the
// dinosaurs and come home.
//
// One device, the captain's, moves everything and sends it to the others about 12 times
// a second. The pilot's own device moves the rocket, so steering never waits for the
// internet. If the captain is gone, the next one on board carries on from the last picture.
const DINOS = [
  { key: "rex", name: "T. rex", when: "68 million years ago", fact: "Its bite was strong enough to crush bone. Its arms were only about a metre long.", up: 92, wide: 80 },
  { key: "tri", name: "Triceratops", when: "68 million years ago", fact: "The name means three-horned face.", up: 60, wide: 80 },
  { key: "steg", name: "Stegosaurus", when: "150 million years ago", fact: "It lived so long ago that it was already a fossil when T. rex was around.", up: 66, wide: 90 },
  { key: "brac", name: "Brachiosaurus", when: "154 million years ago", fact: "Its front legs were longer than its back legs, a bit like a giraffe.", up: 130, wide: 110 },
  { key: "anky", name: "Ankylosaurus", when: "68 million years ago", fact: "The heavy club on its tail could break bones.", up: 48, wide: 85 },
  { key: "velo", name: "Velociraptor", when: "75 million years ago", fact: "The real one was about as big as a turkey, and it had feathers.", up: 50, wide: 70 },
  { key: "para", name: "Parasaurolophus", when: "76 million years ago", fact: "The hollow crest on its head may have worked like a trumpet.", up: 90, wide: 90 },
  { key: "maia", name: "Maiasaura", when: "76 million years ago", fact: "The name means good mother lizard. It looked after its babies in a nest.", up: 60, wide: 95 },
];
const FLIGHT = {
  w: 3000, h: 1900, // space
  long: 5700, tall: 850, ground: 748, // the time of the dinosaurs
  speed: 235, boost: 520, boostWait: 1.8,
  need: 3, dinos: 6, // crystals for the time machine, and dinosaurs to see before the way home opens
  every: 0.16, bombWait: 6, far: 460, fast: 660, // shooting
  auto: 0.48, near: 320, // the blasters also shoot by themselves, slower, at what is close
  warp: 17, home: 9, // seconds of flying through time
  scan: 0.2, // what one hit does to a dinosaur's scan, 2 is all of it
  gems: { crystal: 3, dino: 1, boss: 8, home: 10 },
  hull: 100, crew: 4,
  pay: (score, crew) => Math.min(220, 20 + Math.floor(score / 60)) + (crew > 1 ? 15 : 0),
  planets: [["candy", 640, 420], ["frost", 2360, 400], ["ember", 2420, 1480], ["green", 600, 1500]],
  guards: ["jelly", "ghost", "spike", "swarm"], // who lives at each planet
};
// What floats about in bubbles. Everyone on board has it.
const POWERS = [
  { key: "triple", name: "Triple shot!", lasts: 13 }, { key: "rapid", name: "Rapid fire!", lasts: 12 }, { key: "pierce", name: "Laser beam!", lasts: 12 }, { key: "shield", name: "Shield!", lasts: 22 },
  { key: "magnet", name: "Magnet!", lasts: 20 }, { key: "slow", name: "Slow time!", lasts: 10 }, { key: "double", name: "Double points!", lasts: 18 }, { key: "nova", name: "Nova!", lasts: 0 },
];
// Wings cost gems, and gems only come from flights. One flight brings about 30 to 60.
const WINGS = {
  comet: { name: "Comet wings", price: 25, glow: "255,190,70", sparks: ["#ffd64a", "#ff8a4a", "#fff"] },
  butterfly: { name: "Butterfly wings", price: 35, glow: "255,130,190", sparks: ["#ff8ad0", "#ffd64a", "#fff"] },
  crystal: { name: "Crystal wings", price: 45, glow: "150,220,255", sparks: ["#a8dcf8", "#fff", "#c8a8ff"] },
  dragon: { name: "Dragon wings", price: 55, glow: "255,110,60", sparks: ["#ff5e3a", "#ffb43a", "#ffe97a"] },
  galaxy: { name: "Galaxy wings", price: 65, glow: "160,110,255", sparks: ["#b880ec", "#8fb8ff", "#fff"] },
  aurora: { name: "Aurora light wings", price: 70, glow: "110,255,200", rays: ["120,255,200", "140,200,255", "200,150,255"], sparks: ["#5cf0c0", "#8fd0ff", "#fff"] },
  thunder: { name: "Thunder light wings", price: 85, glow: "255,240,120", rays: ["255,236,120", "150,220,255", "255,255,255"], sparks: ["#ffe95a", "#a8dcf8", "#fff"] },
  rainbow: { name: "Rainbow wings", price: 80, glow: "255,240,190", sparks: ["#ff5e78", "#ffd64a", "#6fdc6a", "#5cd6c8", "#8fb8ff", "#ff8ad0"] },
};
// r: how big, hp: hits it takes, hurt: what it does to the hull, pay: points
const THINGS = {
  rock: { r: 27, hp: 4, hurt: 14, pay: 5 }, pebble: { r: 14, hp: 1, hurt: 8, pay: 2 },
  zip: { r: 21, hp: 2, hurt: 10, pay: 15, alien: true }, tank: { r: 33, hp: 9, hurt: 14, pay: 40, alien: true }, boss: { r: 80, hp: 125, hurt: 18, pay: 200, alien: true },
  blob: { r: 7, hurt: 8 }, star: { r: 16, pay: 5, take: true }, spare: { r: 18, take: true }, crystal: { r: 26, pay: 50 },
  bomb: { r: 13, hp: 1, hurt: 11, pay: 4 }, ptera: { r: 20, hurt: 6 }, portal: { r: 40 },
  swarm: { r: 14, hp: 1, hurt: 5, pay: 6, alien: true }, spike: { r: 25, hp: 4, hurt: 14, pay: 25, alien: true }, jelly: { r: 27, hp: 4, hurt: 8, pay: 20, alien: true }, jellet: { r: 15, hp: 1, hurt: 5, pay: 8, alien: true },
  ghost: { r: 23, hp: 3, hurt: 8, pay: 25, alien: true }, gold: { r: 28, hp: 6, pay: 60, alien: true },
  power: { r: 20, take: true }, gem: { r: 16, pay: 10, take: true },
};
const THING_KEYS = Object.keys(THINGS);
const STAGES = ["wait", "launch", "space", "boss", "warp", "dino", "home", "done"];

// The same shuffled row of dinosaurs for everyone on this flight.
function dinoRow(id) {
  let seed = id % 2147483647 || 1;
  const list = DINOS.map((_, i) => i);
  for (let i = list.length - 1; i > 0; i -= 1) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.map((kind, i) => ({ kind, x: 640 + i * 640 }));
}

// env: id(), hero(id), fit(id), name(id), players(), online(), figure(...), play(sound, loud), send(data), tip(text),
//      earn(coins), record(bits) gives the coins for new dinosaurs, opened(), closed(), calm()
function makeSpace(env) {
  const $ = (id) => document.getElementById(id);
  const canvas = $("flight-view");
  const c = canvas.getContext("2d");
  const COLOURS = ["#ffd64a", "#5cd6c8", "#ff8ad0", "#8fb8ff"]; // of the seats
  const pictures = {};
  const picture = (name) => { if (!pictures[name]) { pictures[name] = new Image(); pictures[name].src = (name.includes("/") ? "art/" : "art/space/") + name + ".png"; } return pictures[name]; };
  const any = (a, b) => a + Math.random() * (b - a);
  const cap = (v, a, b) => Math.max(a, Math.min(b, v));

  let S = null; // the flight: mine, or one of a friend I could join
  let aboard = false;
  let asked = 0; // when I asked to come along
  let heard = 0; // when the captain was last heard
  let clock = 0;
  let last = 0;
  let scale = 2;
  let shots = [];
  let zaps = []; // shots in the time tunnel
  let parts = [];
  let words = []; // small numbers and names that float up
  let shake = 0;
  let flash = 0;
  let red = 0;
  let card = 0;
  let cam = { x: 0, y: 0 };
  let me = {}; // my own guns and boost
  let seat = -1;
  let sent = 0;
  let here = 0;
  let paid = false;
  let row = [];
  const keys = new Set();
  let stick = null;
  let aim = null; // { x, y } of the mouse on the picture, or an angle from a finger
  let firing = false; // the button or the key
  const crewed = {}; // when each one on board was last heard
  const lastShot = {};
  const turned = {}; // where each blaster points

  const iAmCaptain = () => Boolean(S && S.cap === env.id());
  const mySeat = () => (S ? S.crew.indexOf(env.id()) : -1);
  const pilots = () => mySeat() === 0;
  const shoots = () => mySeat() > 0 || (S && S.crew.length === 1);
  const tunnel = () => Boolean(S) && (S.stage === "warp" || S.stage === "home");
  const flying = () => S && ["space", "boss", "dino", "warp", "home"].includes(S.stage);
  const has = (key) => S.pow[POWERS.findIndex((one) => one.key === key)] > 0;
  const times = () => Math.min(5, 1 + Math.floor(S.combo / 5)) * (has("double") ? 2 : 1); // one hit after another pays more
  const until = (t) => t.home / 100 - S.t; // in the time tunnel: seconds until it reaches you

  // ---------- the captain's part ----------
  function fresh() {
    return { id: 1 + Math.floor(Math.random() * 1e9), epoch: 1, cap: env.id(), crew: [env.id()], stage: "wait", t: 0, hull: FLIGHT.hull, safe: 0, jump: 0,
      ship: { x: FLIGHT.w / 2, y: FLIGHT.h / 2, vx: 0, vy: 0, f: 1, b: 0 }, crystals: 0, woke: 0, dinos: 0, scan: [-1, 0], score: 0, gems: 0, caught: 0, combo: 0, still: 0, pow: POWERS.map(() => 0), crash: 0, down: 0, next: 1, things: new Map() };
  }
  function add(kind, x, y, vx = 0, vy = 0, more = {}) {
    if (S.things.size > (kind === "star" ? 130 : 210)) return null;
    const t = { id: S.next, kind, x, y, vx, vy, hp: THINGS[kind].hp || 0, home: -1, ex: 0, ey: 0, wait: any(0.6, 2), age: 0, ...more };
    S.next += 1;
    S.things.set(t.id, t);
    return t;
  }
  const count = (kind) => { let n = 0; S.things.forEach((t) => { if (t.kind === kind) n += 1; }); return n; };
  const guarded = (home) => !(S.woke & (1 << home)) || [...S.things.values()].some((t) => THINGS[t.kind].alien && t.home === home);

  function go(stage) {
    S.stage = stage;
    S.t = 0;
    if (stage === "space") {
      S.things.clear();
      place(FLIGHT.w / 2, FLIGHT.h / 2);
      FLIGHT.planets.forEach(([, x, y], home) => {
        add("crystal", x, y - 112, 0, 0, { home });
        for (let i = 0; i < 5; i += 1) add("star", FLIGHT.w / 2 + (x - FLIGHT.w / 2) * (0.3 + i * 0.1), FLIGHT.h / 2 + (y - FLIGHT.h / 2) * (0.3 + i * 0.1)); // the way there
      });
    }
    if (stage === "boss") {
      S.things.forEach((t) => { if (t.kind !== "star" && t.kind !== "spare") S.things.delete(t.id); });
      const hp = Math.round(THINGS.boss.hp * (0.65 + 0.35 * S.crew.length));
      S.top = hp;
      add("boss", cap(S.ship.x + 60, 400, FLIGHT.w - 400), S.ship.y - 520, 0, 90, { hp, calls: 0, wait: 3 });
    }
    if (stage === "warp" || stage === "home") {
      S.things.clear();
      S.safe = 2;
      S.caught = 0;
      place(1000, 1000); // the middle of the tunnel
      if (stage === "home") S.gems += FLIGHT.gems.home;
      const end = FLIGHT[stage] - 1.5;
      let turn = any(0, 6.28);
      const at = (kind, when, x, y, more) => add(kind, 1000 + cap(x, -150, 150), 1000 + cap(y, -115, 115), 0, 0, { home: Math.round(when * 100), ...more });
      for (let when = 2.4, i = 0; when < end; i += 1) { // ribbons of coins to follow
        const shape = i % 3;
        const a = turn;
        turn += any(1.2, 2.6);
        for (let n = 0; n < 6; n += 1, when += 0.21) {
          if (shape === 0) at("star", when, Math.cos(a + n * 0.5) * 120, Math.sin(a + n * 0.5) * 90);
          if (shape === 1) at("star", when, Math.cos(a) * (n - 2.5) * 48, Math.sin(a) * (n - 2.5) * 38);
          if (shape === 2) at("star", when, (n - 2.5) * 46 * Math.sign(Math.cos(a) || 1), Math.sin(n * 1.3 + a) * 80);
        }
        at("gem", when + 0.1, Math.cos(turn) * 100, Math.sin(turn) * 75);
        if (stage === "warp") for (let n = 0; n < 2; n += 1) at("rock", when - any(0, 1.1), any(-140, 140), any(-105, 105), { hp: 2 });
        when += 0.55;
      }
    }
    if (stage === "dino") {
      S.things.clear();
      S.safe = 3;
      place(170, 400);
      dinoRow(S.id).forEach((d, n) => { for (let i = 0; i < 4; i += 1) add("star", d.x - 320 + i * 46, 330 + Math.sin(i + n * 2) * 90); });
    }
    if (stage === "done") S.things.clear();
    sent = 0;
    changed();
  }
  function place(x, y) { // the captain puts the rocket somewhere
    S.jump += 1;
    Object.assign(S.ship, { x, y, vx: 0, vy: 0, f: 1, b: 0 });
    me.jump = S.jump;
    cam.snap = true;
  }
  function harm(many, x, y) {
    if (S.safe > 0 || S.down > 0 || S.ship.b > 0) return false;
    if (has("shield")) { S.pow[3] = Math.max(0, S.pow[3] - 7); S.safe = 0.5; return true; } // the bubble takes it
    if (tunnel()) many = Math.min(many, S.hull - 10);
    S.combo = 0;
    S.hull = Math.max(0, S.hull - many);
    S.safe = 1.1;
    if (S.hull <= 0) { // never the end: a moment of spinning, then you go on
      S.down = 3;
      S.crash += 1;
    }
    return true;
  }
  function struck(t, many) { // a shot, a bomb or a ram
    t.hp -= many;
    t.flash = 0.12;
    if (t.hp > 0) return;
    S.things.delete(t.id);
    S.combo += 1;
    S.still = 3.5;
    S.score += (THINGS[t.kind].pay || 0) * times();
    gone(t);
    if (tunnel()) { add("star", t.x, t.y, 0, 0, { home: t.home }); return; } // a coin was inside
    if (t.kind === "jelly") for (const d of [-1, 1]) add("jellet", t.x + d * 18, t.y, d * 90, -40, { home: t.home });
    if (t.kind === "gold") for (let i = 0; i < 12; i += 1) add("star", t.x + any(-40, 40), t.y + any(-40, 40), any(-60, 60), any(-60, 60));
    const gems = { tank: 3, gold: 4, spike: 1, ghost: 1, jelly: 1, boss: FLIGHT.gems.boss }[t.kind] || (Math.random() < ({ zip: 0.35, swarm: 0.08 }[t.kind] || 0) ? 1 : 0);
    for (let i = 0; i < gems; i += 1) add("gem", cap(t.x + any(-45, 45), 80, FLIGHT.w - 80), cap(t.y + any(-45, 45), 80, FLIGHT.h - 80), any(-30, 30), any(-30, 30));
    if (Math.random() < ({ tank: 1, gold: 1, zip: 0.2, spike: 0.3, ghost: 0.3, jelly: 0.25, rock: 0.05 }[t.kind] || 0)) bubble(t.x, t.y);
    if (t.kind === "rock") for (let i = 0; i < 2; i += 1) { const a = any(0, 6.28); add("pebble", t.x + Math.cos(a) * 14, t.y + Math.sin(a) * 14, t.vx + Math.cos(a) * 60, t.vy + Math.sin(a) * 60); }
    const drops = t.kind === "tank" ? 3 : t.kind === "zip" ? 1 : t.kind === "rock" && Math.random() < 0.5 ? 1 : 0;
    for (let i = 0; i < drops; i += 1) add("star", t.x + any(-20, 20), t.y + any(-20, 20), any(-20, 20), any(-20, 20));
    if ((t.kind === "tank" || (t.kind === "zip" && Math.random() < 0.22) || (t.kind === "rock" && Math.random() < 0.1)) && count("spare") < 3) add("spare", t.x, t.y);
    if (t.kind === "boss") {
      S.things.forEach((o) => { if (THINGS[o.kind].hurt) { S.things.delete(o.id); gone(o); } });
      for (let i = 0; i < 14; i += 1) add("star", cap(t.x + any(-90, 90), 90, FLIGHT.w - 90), cap(t.y + any(-70, 70), 90, FLIGHT.h - 90), any(-50, 50), any(-50, 50));
      add("portal", cap(t.x, 260, FLIGHT.w - 260), cap(t.y, 260, FLIGHT.h - 260));
      S.safe = 3;
    }
  }
  function bubble(x, y) { if (count("power") < 4) add("power", x, y, 0, 0, { home: Math.floor(Math.random() * POWERS.length) }); }
  function boon(kind) { // a power for the whole rocket
    const what = POWERS[kind];
    if (!what) return;
    if (what.lasts) { S.pow[kind] = Math.min(what.lasts * 1.6, S.pow[kind] + what.lasts); return; }
    [...S.things.values()].forEach((t) => { // the nova
      if (tunnel()) { if (t.kind === "rock" && until(t) < 3) struck(t, 9); return; }
      if (Math.hypot(t.x - S.ship.x, t.y - S.ship.y) > 480) return;
      if (t.kind === "blob") { S.things.delete(t.id); gone(t); } else if (THINGS[t.kind].hp) struck(t, 8);
    });
  }
  function fall() { // through time: what reaches you is caught or missed
    const s = S.ship;
    [...S.things.values()].forEach((t) => {
      if (until(t) > 0) return;
      const far = Math.hypot(t.x - s.x, t.y - s.y);
      S.things.delete(t.id);
      if (t.kind === "rock") { if (far < 52 && harm(8)) gone(t); return; }
      if (far > (has("magnet") ? 400 : 74)) return;
      S.caught += 1;
      S.score += (THINGS[t.kind].pay || 0) * (has("double") ? 2 : 1);
      if (t.kind === "gem") S.gems += 1;
      gone(t);
    });
  }
  function scanned(kind, many) { // a scanner beam touched a dinosaur
    if (S.stage !== "dino" || S.dinos & (1 << kind)) return;
    S.scan = [kind, (S.scan[0] === kind ? S.scan[1] : 0) + many];
    if (S.scan[1] < 2) return;
    const d = dinoRow(S.id).find((one) => one.kind === kind);
    const before = S.dinos;
    S.dinos |= 1 << kind;
    noticed(before);
    S.score += 30 * times();
    S.gems += FLIGHT.gems.dino;
    S.scan = [-1, 0];
    for (let i = 0; i < 6; i += 1) add("star", d.x + any(-70, 70), FLIGHT.ground - DINOS[kind].up - any(20, 70), any(-60, 60), any(-90, -30));
    if (Math.random() < 0.4) bubble(d.x, FLIGHT.ground - DINOS[kind].up - 110);
    const s = S.ship;
    if (DINOS.filter((_, i) => S.dinos & (1 << i)).length === FLIGHT.dinos) add("portal", cap(s.x + (s.x > FLIGHT.long - 900 ? -520 : 520), 300, FLIGHT.long - 200), 330);
    sent = 0;
  }
  function blob(t, a, fast = 120) { if (count("blob") < 34) add("blob", t.x + Math.cos(a) * 16, t.y + Math.sin(a) * 12, Math.cos(a) * fast, Math.sin(a) * fast); }

  // What the other aliens do.
  function mind(t, dt, dx, dy, far, alive) {
    const s = S.ship;
    const [, hx, hy] = FLIGHT.planets[t.home] || [0, s.x, s.y];
    const awake = far < 560 && (t.home < 0 || Math.hypot(s.x - hx, s.y - hy) < 760);
    let gx = hx + Math.cos(t.age * 0.5 + t.id * 2) * 140 - t.x;
    let gy = hy - 60 + Math.sin(t.age * 0.5 + t.id * 2) * 110 - t.y;
    let v = 90;
    let quick = 2.4;
    if (awake) {
      const side = Math.sin(t.age * 2.6 + t.id * 1.7);
      if (t.kind === "swarm") { gx = dx - dy / far * side * 110; gy = dy + dx / far * side * 110; v = 150; quick = 3; }
      if (t.kind === "jelly" || t.kind === "jellet") { gx = dx; gy = dy + Math.sin(t.age * 1.5 + t.id) * 90; v = t.kind === "jelly" ? 58 : 105; }
      if (t.kind === "ghost") { gx = dx - dx / far * 190 + Math.cos(t.age + t.id) * 60; gy = dy - dy / far * 170 + Math.sin(t.age + t.id) * 60; v = 85; }
      if (t.kind === "gold") { gx = -dx + Math.cos(t.age * 1.6) * 260; gy = -dy + Math.sin(t.age * 1.3) * 260; v = far < 330 ? 165 : 60; } // it runs, but you are faster
      if (t.kind === "spike") {
        v = 110;
        if (t.rush > 0) { t.rush -= dt; return; } // on its way, straight ahead
        if (t.aim > 0) { // it stops and stares first
          t.vx = t.vy = 0;
          if ((t.aim -= dt) <= 0) { t.rush = 0.75; t.wait = 2.4; t.vx = dx / far * 430; t.vy = dy / far * 430; }
          return;
        }
        gx = dx - dx / far * 230; gy = dy - dy / far * 200;
        if (alive && far < 330 && t.wait <= 0) { t.aim = 0.75; return; }
      }
      if (alive && far < 400 && t.wait <= 0) {
        if (t.kind === "jelly") { t.wait = 3.8; for (let i = 0; i < 6; i += 1) blob(t, i / 6 * 6.283 + t.age, 85); }
        if (t.kind === "ghost") { // gone, and back somewhere else
          t.wait = 3.4;
          gone({ ...t, puff: true });
          const a = any(0, 6.28);
          t.x = cap(s.x + Math.cos(a) * 200, 70, FLIGHT.w - 70); t.y = cap(s.y + Math.sin(a) * 180, 70, FLIGHT.h - 70);
          blob(t, Math.atan2(s.y - t.y, s.x - t.x), 125);
          return;
        }
      }
    }
    if (t.kind === "gold" && t.age > 22) { t.vy -= 300 * dt; return; } // that's enough for today
    const g = Math.max(40, Math.hypot(gx, gy));
    const k = 1 - Math.exp(-quick * dt);
    t.vx += (gx / g * v - t.vx) * k;
    t.vy += (gy / g * v - t.vy) * k;
    if (t.kind !== "gold" && t.home < 0) return;
    t.x = cap(t.x, 50, FLIGHT.w - 50); t.y = cap(t.y, 50, FLIGHT.h - 50);
  }

  function lead(dt) {
    const s = S.ship;
    S.t += dt;
    S.safe = Math.max(0, S.safe - dt);
    if (S.down > 0) {
      S.down -= dt;
      if (S.down <= 0) { S.down = 0; S.hull = 70; S.safe = 3; }
    }
    if (S.stage === "launch" && S.t > 6) return go("space");
    if (S.stage === "warp" && S.t > FLIGHT.warp) return go("dino");
    if (S.stage === "home" && S.t > FLIGHT.home) return go("done");
    if (!flying()) return;
    S.pow = S.pow.map((left) => Math.max(0, left - dt));
    if (S.combo && (S.still -= dt) <= 0) S.combo = 0;
    if (tunnel()) return fall();
    const alive = S.down <= 0;
    const list = [...S.things.values()];

    if (S.stage !== "dino") {
      const rocks = list.filter((t) => t.kind === "rock" || t.kind === "pebble").length;
      if (rocks < (S.stage === "boss" ? 5 : 17) && S.t > 1.5) { // they drift in from outside the picture
        const a = Math.hypot(s.vx, s.vy) > 60 && Math.random() < 0.6 ? Math.atan2(s.vy, s.vx) + any(-0.9, 0.9) : any(0, 6.28);
        const far = any(580, 760);
        const x = s.x + Math.cos(a) * far;
        const y = s.y + Math.sin(a) * far;
        const to = Math.atan2(s.y + any(-260, 260) - y, s.x + any(-260, 260) - x);
        const v = any(50, 130);
        add(Math.random() < 0.6 ? "rock" : "pebble", x, y, Math.cos(to) * v, Math.sin(to) * v);
      }
      FLIGHT.planets.forEach(([, x, y], home) => {
        if (S.woke & (1 << home) || S.crystals & (1 << home) || S.stage !== "space" || Math.hypot(x - s.x, y - s.y) > 620) return;
        S.woke |= 1 << home; // the guards notice you
        const who = FLIGHT.guards[home];
        const many = who === "swarm" ? 5 + S.crew.length * 2 : 1 + S.crew.length;
        for (let i = 0; i < many; i += 1) add(who, x + Math.cos(i * 2.1) * 130, y - 60 + Math.sin(i * 2.1) * 110, 0, 0, { home, wait: 1 + i * 0.7 });
        for (const d of [-1, 1]) add("zip", x + d * 150, y - 40, 0, 0, { home, wait: 2 + d });
        if (S.crystals || S.crew.length > 1) add("tank", x, y - 130, 0, 0, { home });
      });
      S.pack = (S.pack === undefined ? 7 : S.pack) - dt;
      if (S.stage === "space" && S.pack <= 0) { // someone always comes by
        S.pack = any(9, 14);
        const a = any(0, 6.28);
        const x = cap(s.x + Math.cos(a) * 600, 60, FLIGHT.w - 60);
        const y = cap(s.y + Math.sin(a) * 600, 60, FLIGHT.h - 60);
        const [who, many] = [["swarm", 6], ["gold", 1], ["spike", 2], ["zip", 3], ["ghost", 2], ["gold", 1], ["jelly", 2]][Math.floor(Math.random() * 7)];
        if (list.filter((t) => THINGS[t.kind].alien).length < 9) for (let i = 0; i < many; i += 1) add(who, x + any(-60, 60), y + any(-60, 60));
      }
      S.gift = (S.gift === undefined ? 4 : S.gift) - dt;
      if (S.gift <= 0 && S.stage !== "dino") { // a bubble drifts in, where you are going
        S.gift = any(11, 15);
        const a = Math.hypot(s.vx, s.vy) > 40 ? Math.atan2(s.vy, s.vx) : any(0, 6.28);
        bubble(cap(s.x + Math.cos(a) * 330, 90, FLIGHT.w - 90), cap(s.y + Math.sin(a) * 260, 90, FLIGHT.h - 90));
      }
      if (S.stage === "space" && FLIGHT.planets.filter((_, i) => S.crystals & (1 << i)).length >= FLIGHT.need) return go("boss");
    } else {
      S.next2 = (S.next2 || 2) - dt;
      if (S.next2 <= 0) {
        S.next2 = any(0.5, 1.1);
        if (Math.random() < 0.7) add("bomb", s.x + any(-300, 380), -20, any(-30, 30), any(60, 110));
        else if (count("ptera") < 3) { const d = Math.random() < 0.7 ? -1 : 1; add("ptera", s.x - d * 620, cap(s.y + any(-150, 150), 110, 520), d * any(90, 140), 0); }
      }
      S.gift = (S.gift === undefined ? 6 : S.gift) - dt;
      if (S.gift <= 0) { S.gift = any(12, 17); bubble(cap(s.x + s.f * 340, 100, FLIGHT.long - 100), any(200, 460)); }
      const rex = dinoRow(S.id).find((d) => DINOS[d.kind].key === "rex");
      if (alive && Math.abs(rex.x - 60 - s.x) < 62 && s.y > FLIGHT.ground - 160) harm(10); // too close to those teeth
    }

    const stage = S.stage;
    list.forEach((t) => {
      if (S.stage !== stage || !S.things.has(t.id)) return;
      const kind = THINGS[t.kind];
      const dx = s.x - t.x;
      const dy = s.y - t.y;
      const far = Math.hypot(dx, dy) || 1;
      const lazy = kind.alien && has("slow") ? 0.4 : 1;
      t.age += dt * lazy;
      t.wait -= dt * lazy;
      if (["swarm", "spike", "jelly", "jellet", "ghost", "gold"].includes(t.kind)) mind(t, dt, dx, dy, far, alive);
      if (t.kind === "zip" || t.kind === "tank") {
        const slow = t.kind === "tank";
        const [, hx, hy] = FLIGHT.planets[t.home] || [0, s.x, s.y];
        const awake = far < 520 && (t.home < 0 || Math.hypot(s.x - hx, s.y - hy) < 760);
        const goal = awake ? [s.x - dx / far * (slow ? 150 : 185) + Math.cos(t.age * 1.1 + t.id) * 80, s.y - dy / far * (slow ? 130 : 165) + Math.sin(t.age * 1.4 + t.id * 2) * 70]
          : [hx + Math.cos(t.age * 0.5 + t.id * 2) * 140, hy - 60 + Math.sin(t.age * 0.5 + t.id * 2) * 110];
        const v = slow ? 62 : 118;
        const gx = goal[0] - t.x;
        const gy = goal[1] - t.y;
        const g = Math.max(40, Math.hypot(gx, gy));
        const k = 1 - Math.exp(-2.4 * dt);
        t.vx += (gx / g * v - t.vx) * k;
        t.vy += (gy / g * v - t.vy) * k;
        if (awake && alive && far < 380 && t.wait <= 0) {
          const a = Math.atan2(dy, dx);
          t.wait = slow ? 3 : any(2, 3.2);
          (slow ? [-0.3, 0, 0.3] : [0]).forEach((off) => blob(t, a + off, slow ? 105 : 130));
        }
      }
      if (t.kind === "boss") {
        const gx = s.x + Math.sin(t.age * 0.5) * 190 - t.x;
        if (s.y < 330) t.under = true; else if (s.y > 520) t.under = false; // no room above you
        const gy = s.y + (t.under ? 175 : -175) + Math.sin(t.age * 0.9) * 40 - t.y;
        const g = Math.max(70, Math.hypot(gx, gy));
        const k = 1 - Math.exp(-1.6 * dt);
        t.vx += (gx / g * 105 - t.vx) * k;
        t.vy += (gy / g * 105 - t.vy) * k;
        if (t.wait <= 0 && alive && far < 600) {
          t.turn = (t.turn || 0) + 1;
          t.wait = 2.3;
          const a = Math.atan2(dy - 30, dx);
          if (t.turn % 3) [-0.4, -0.2, 0, 0.2, 0.4].forEach((off) => blob({ x: t.x, y: t.y + 40 }, a + off, 150));
          else for (let i = 0; i < 14; i += 1) blob({ x: t.x, y: t.y + 20 }, i / 14 * 6.283, 105);
        }
        const part = t.hp / S.top;
        if ((t.calls || 0) < (part < 0.35 ? 2 : part < 0.7 ? 1 : 0)) { t.calls = (t.calls || 0) + 1; for (const d of [-1, 1]) { add("zip", t.x + d * 130, t.y); for (let i = 0; i < 3; i += 1) add("swarm", t.x + d * (90 + i * 25), t.y + 50); } bubble(s.x + any(-160, 160), s.y + 120); }
      }
      if (t.kind === "bomb") t.vy = Math.min(230, t.vy + 60 * dt);
      if (t.kind === "ptera") t.vy = Math.sin(t.age * 1.8 + t.id) * 34;
      if (kind.take && alive && far < (has("magnet") ? 360 : 105)) { t.vx = dx / far * 330; t.vy = dy / far * 330; if (far > 105) { t.vx *= 1.5; t.vy *= 1.5; } } else if (kind.take) { t.vx *= Math.exp(-1.5 * dt); t.vy *= Math.exp(-1.5 * dt); }

      const touch = t.kind === "boss" ? Math.hypot(dx / 1.35, dy / 0.8) < 82 : far < kind.r + 21;
      if (touch && alive) {
        if (kind.take) {
          S.things.delete(t.id);
          gone(t);
          S.score += (kind.pay || 0) * (has("double") ? 2 : 1);
          if (t.kind === "gem") S.gems += 1;
          if (t.kind === "power") boon(t.home);
          if (t.kind === "spare") S.hull = Math.min(FLIGHT.hull, S.hull + 30);
        } else if (t.kind === "crystal") {
          if (!guarded(t.home)) { S.things.delete(t.id); S.crystals |= 1 << t.home; S.score += kind.pay; S.gems += FLIGHT.gems.crystal; gone(t); }
        } else if (t.kind === "portal") {
          if (S.stage === "boss") return go("warp");
          if (S.stage === "dino") return go("home");
        } else if (kind.hurt) {
          const rammed = s.b > 0 && t.kind !== "ptera"; // a boost goes straight through
          if (rammed && t.kind !== "boss" && !(t.ram > S.t)) { t.ram = S.t + 0.5; if (t.hp) struck(t, 4); else { S.things.delete(t.id); gone(t); } } else if (harm(kind.hurt) && t.kind !== "boss" && t.kind !== "ptera") {
            if (t.hp) struck(t, 3); else { S.things.delete(t.id); gone(t); }
          }
        }
      }
      const away = ["star", "spare", "gem", "power"].includes(t.kind) ? 99999 : t.kind === "blob" ? 650 : 1050;
      if (t.kind === "power" && t.age > 28) S.things.delete(t.id);
      if (!["crystal", "portal", "boss"].includes(t.kind) && !(kind.alien && t.home >= 0) && far > away) S.things.delete(t.id);
      if (t.kind === "blob" && t.age > 6) S.things.delete(t.id);
      if (t.kind === "bomb" && t.y > FLIGHT.ground - 8 && S.things.delete(t.id)) gone(t);
    });
  }

  // ---------- what goes over the internet ----------
  const say = (w, more = {}) => { if (env.online() && S) env.send({ k: "space", w, id: S.id, ...more }); };
  const round = Math.round;
  function pack() {
    const s = S.ship;
    return { epoch: S.epoch, crew: S.crew, stage: S.stage, t: round(S.t * 100) / 100, hull: round(S.hull), safe: round(S.safe * 100) / 100, down: round(S.down * 100) / 100, jump: S.jump, next: S.next,
      crystals: S.crystals, woke: S.woke, dinos: S.dinos, scan: [S.scan[0], round(S.scan[1] * 100) / 100], score: S.score, gems: S.gems, caught: S.caught, combo: S.combo, pow: S.pow.map((v) => round(v * 10) / 10), crash: S.crash, top: S.top || 0,
      ship: [round(s.x), round(s.y), round(s.vx), round(s.vy), s.f, round(s.b * 100) / 100],
      things: [...S.things.values()].map((t) => [t.id, THING_KEYS.indexOf(t.kind), round(t.x), round(t.y), round(t.vx), round(t.vy), t.hp, t.home]) };
  }
  const finite = (list, n) => Array.isArray(list) && list.length === n && list.every(Number.isFinite);
  function good(d) {
    return Number.isInteger(d.epoch) && Array.isArray(d.crew) && d.crew.length > 0 && d.crew.length <= FLIGHT.crew && d.crew.every((id) => typeof id === "string") && STAGES.includes(d.stage)
      && ["t", "hull", "safe", "down", "score", "top"].every((key) => Number.isFinite(d[key])) && ["jump", "next", "crystals", "woke", "dinos", "crash"].every((key) => Number.isInteger(d[key]))
      && ["gems", "caught", "combo"].every((key) => Number.isInteger(d[key]) && d[key] >= 0 && d[key] < 5000) && finite(d.pow, POWERS.length)
      && finite(d.scan, 2) && finite(d.ship, 6) && Array.isArray(d.things) && d.things.length < 260 && d.things.every((t) => finite(t, 8) && THING_KEYS[t[1]]);
  }
  function setShip(list) {
    const s = S.ship;
    const [x, y, vx, vy, f, b] = list;
    if (Math.hypot(x - s.x, y - s.y) > 300) Object.assign(s, { ex: 0, ey: 0 }); else { s.ex = s.x + (s.ex || 0) - x; s.ey = s.y + (s.ey || 0) - y; }
    Object.assign(s, { x: cap(x, 0, 6000), y: cap(y, 0, 3000), vx: cap(vx, -900, 900), vy: cap(vy, -900, 900), f: f < 0 ? -1 : 1, b: cap(b, 0, 1) });
  }
  function read(d, from) {
    const mine = S && S.id === d.id;
    if (!mine) { S = fresh(); S.id = d.id; S.crew = []; S.stage = ""; }
    const before = S.things;
    const old = S.stage;
    S.cap = from;
    heard = performance.now();
    ["epoch", "crew", "t", "hull", "safe", "down", "next", "crystals", "woke", "scan", "score", "gems", "caught", "combo", "pow", "crash", "top"].forEach((key) => { S[key] = d[key]; });
    const seen = S.dinos;
    S.dinos = d.dinos;
    if ((!pilots() && !(performance.now() - me.flew < 500)) || d.jump !== me.jump) { setShip(d.ship); if (d.jump !== me.jump) cam.snap = true; me.jump = S.jump = d.jump; }
    S.things = new Map();
    d.things.forEach(([id, kind, x, y, vx, vy, hp, home]) => {
      const was = before.get(id);
      const t = { id, kind: THING_KEYS[kind], x, y, vx, vy, hp, home, ex: 0, ey: 0, age: was ? was.age : 0, wait: 1 };
      if (was && Math.hypot(was.x - x, was.y - y) < 160) { t.ex = was.x + was.ex - x; t.ey = was.y + was.ey - y; if (hp < was.hp) t.flash = 0.12; }
      S.things.set(id, t);
    });
    S.stage = d.stage;
    if (!aboard) return;
    if (old === d.stage) before.forEach((t, id) => { if (!S.things.has(id)) gone(t, true); });
    if (S.dinos !== seen && old === d.stage) noticed(seen);
    if (old !== d.stage) changed();
  }
  function receive(d, from) {
    if (d.k !== "space" || !Number.isInteger(d.id)) return;
    const mine = S && S.id === d.id;
    if (d.w === "st") {
      if (!good(d) || (S && !mine && (aboard || performance.now() - heard < 3500))) return; // one flight at a time
      if (mine && (d.epoch < S.epoch || (d.epoch === S.epoch && from !== S.cap && from > S.cap))) return;
      read(d, from);
      if (aboard && S.crew.includes(env.id())) { asked = 0; if ($("flight").hidden) show(); }
      return;
    }
    if (!mine) return;
    crewed[from] = performance.now();
    if (d.w === "bye") {
      if (from === S.cap && !iAmCaptain()) heard = performance.now() - 4500; // someone else goes on
      if (iAmCaptain()) drop(from);
    }
    if (d.w === "join" && iAmCaptain() && !S.crew.includes(from) && S.crew.length < FLIGHT.crew && !["home", "done"].includes(S.stage)) { S.crew.push(from); sent = 0; env.play("pass"); env.tip(env.name(from) + " is on board!"); }
    if (d.w === "swap" && iAmCaptain() && S.crew.includes(from)) swap();
    const at = S.crew.indexOf(from);
    if (d.w === "fly" && at === 0 && !pilots() && finite(d.ship, 6) && d.jump === S.jump) { setShip(d.ship); me.flew = performance.now(); }
    if (d.w === "fire" && Number.isFinite(d.a) && (at > 0 || S.crew.length === 1) && aboard && flying()) {
      const now = performance.now();
      const key = from + (d.big ? "!" : "");
      if (now - (lastShot[key] || 0) < (d.big ? 4000 : 60)) return;
      lastShot[key] = now;
      shot(d.a, at, d.big === true);
    }
  }
  function drop(id) {
    if (!S.crew.includes(id) || id === env.id()) return;
    S.crew = S.crew.filter((one) => one !== id);
    sent = 0;
    if (aboard) env.tip(env.name(id) + " left the rocket.");
  }
  function swap() { // everyone moves one seat
    if (S.crew.length < 2 || clock < (S.swapped || 0)) return;
    S.swapped = clock + 1;
    S.crew.push(S.crew.shift());
    sent = 0;
  }
  // Someone has to lead: the next one on board takes over when the captain is silent.
  function watch() {
    const now = performance.now();
    if (!S) return;
    if (!aboard) { if (now - heard > 5000) S = null; return; }
    if (iAmCaptain()) {
      S.crew.forEach((id) => { if (id !== env.id() && (!env.players().includes(id) || now - (crewed[id] || (crewed[id] = now)) > 7000)) drop(id); });
      return;
    }
    if (asked) { if (now - asked > 9000) { env.tip("The rocket is already gone."); leave(); } else say("join"); return; }
    if (!S.crew.includes(env.id())) { say("join"); if (now - heard > 9000) leave(); return; }
    const next = S.crew.filter((id) => id !== S.cap && env.players().includes(id));
    if (now - heard > 4500 + Math.max(0, next.indexOf(env.id())) * 2500) {
      S.crew = next;
      S.cap = env.id();
      S.epoch += 1;
      S.crew.forEach((id) => { crewed[id] = now; });
      sent = 0;
    }
  }

  // ---------- flying and shooting ----------
  function direction() {
    let x = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0);
    let y = (keys.has("d") ? 1 : 0) - (keys.has("u") ? 1 : 0);
    if (stick && Math.hypot(stick.dx, stick.dy) > 9) { x = stick.dx; y = stick.dy; }
    const size = Math.hypot(x, y);
    return size ? [x / size, y / size] : [0, 0];
  }
  function steer(dt) {
    const s = S.ship;
    const [dx, dy] = S.down > 0 ? [0, 0] : direction();
    s.b = Math.max(0, s.b - dt);
    me.boost = Math.max(0, (me.boost || 0) - dt);
    if (s.b > 0) { s.vx = me.dir[0] * FLIGHT.boost; s.vy = me.dir[1] * FLIGHT.boost; } else {
      const k = 1 - Math.exp(-(dx || dy ? 5 : 2.4) * dt);
      s.vx += (dx * FLIGHT.speed - s.vx) * k;
      s.vy += (dy * FLIGHT.speed - s.vy) * k;
    }
    if (Math.abs(dx) > 0.25) s.f = dx > 0 ? 1 : -1;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const [x0, y0, x1, y1] = S.stage === "dino" ? [60, 70, FLIGHT.long - 60, FLIGHT.ground - 42] : tunnel() ? [845, 885, 1155, 1115] : [60, 60, FLIGHT.w - 60, FLIGHT.h - 60];
    if (s.x < x0 || s.x > x1) { s.x = cap(s.x, x0, x1); s.vx = 0; }
    if (s.y < y0 || s.y > y1) { s.y = cap(s.y, y0, y1); s.vy = 0; }
  }
  function boost() {
    if (!pilots() || !flying() || S.down > 0 || me.boost > 0) return;
    const [dx, dy] = direction();
    me.dir = dx || dy ? [dx, dy] : [S.ship.f, 0];
    me.boost = FLIGHT.boostWait;
    S.ship.b = 0.36;
    env.play("dash");
    sent = 0;
  }
  // The best thing to shoot. Aliens come before rocks; a dinosaur only when you press the button.
  function target(pressed = true) {
    if (tunnel()) return null;
    const s = S.ship;
    let best = null;
    let near = FLIGHT.far;
    const look = (t, less) => { const far = Math.hypot(t.x - s.x, t.y - s.y) - less; if (far < near) { near = far; best = t; } };
    S.things.forEach((t) => {
      if (!THINGS[t.kind].hp) return;
      const close = Math.hypot(t.x - s.x, t.y - s.y) < 130;
      look(t, t.kind === "boss" ? 90 : THINGS[t.kind].alien ? 130 : close ? 100 : S.stage === "dino" && pressed ? -200 : 0);
    });
    if (S.stage === "dino" && pressed) row.forEach((d) => { if (!(S.dinos & (1 << d.kind))) look({ x: d.x, y: FLIGHT.ground - DINOS[d.kind].up * 0.55, vx: 0, vy: 0, dino: true, kind: "dino" }, 60); });
    return best;
  }
  const toward = (t) => { // where it will be when the shot arrives
    const s = S.ship;
    const time = Math.hypot(t.x - s.x, t.y - s.y) / FLIGHT.fast;
    return Math.atan2(t.y + (t.vy - s.vy * 0.4) * time - s.y, t.x + (t.vx - s.vx * 0.4) * time - s.x);
  };
  const turnBy = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  function angle(pressed = true) {
    const s = S.ship;
    let a = null;
    if (aim && aim.finger) a = aim.a;
    else if (aim && aim.down) a = Math.atan2(aim.y / scale + cam.y - s.y, aim.x / scale + cam.x - s.x);
    if (a !== null) { // near enough is good enough
      let near = 0.42;
      let best = a;
      S.things.forEach((t) => {
        if (!THINGS[t.kind].hp || Math.hypot(t.x - s.x, t.y - s.y) > 560) return;
        const to = toward(t);
        const off = Math.abs(turnBy(a, to));
        if (off < near) { near = off; best = to; }
      });
      return best;
    }
    const t = target(pressed);
    return t ? toward(t) : s.f > 0 ? 0 : Math.PI;
  }
  function fire(big = false, alone = false) {
    if (!shoots() || !flying() || S.down > 0) return;
    if (big ? me.bomb > 0 : me.gun > 0) return;
    if (big) me.bomb = FLIGHT.bombWait; else me.gun = (alone ? FLIGHT.auto : FLIGHT.every) * (has("rapid") ? 0.55 : 1);
    const a = Math.round(angle(!alone) * 100) / 100;
    shot(a, mySeat(), big);
    say("fire", { a, big });
  }
  function shot(a, from, big) {
    const s = S.ship;
    if (tunnel()) { // the rocks come at you, so every shot finds one
      const rocks = [...S.things.values()].filter((t) => t.kind === "rock" && until(t) > 0.05 && until(t) < 2.8).sort((p, q) => p.home - q.home).slice(0, big ? 9 : has("triple") ? 3 : 1);
      rocks.forEach((t) => {
        zaps.push({ home: t.home, x: t.x, y: t.y, left: 0.14, from });
        t.flash = 0.1;
        if (iAmCaptain()) struck(t, big ? 9 : 1);
      });
      env.play(big ? "boom" : "laser", rocks.length ? 0.4 : 0.12);
      return;
    }
    turned[from] = a;
    const fast = big ? 380 : FLIGHT.fast;
    (has("triple") && !big ? [-0.17, 0, 0.17] : [0]).forEach((off) => {
      const b = a + off;
      shots.push({ x: s.x + Math.cos(b) * 44, y: s.y + Math.sin(b) * 40, vx: Math.cos(b) * fast + s.vx * 0.4, vy: Math.sin(b) * fast + s.vy * 0.4, a: b, left: big ? 1.3 : 0.85, from, big, beam: !big && has("pierce") ? new Set() : null });
    });
    env.play(big ? "shootduck" : "laser", from === mySeat() ? 0.45 : 0.22);
  }
  function burst(o) { // the big shot
    spray(o.x, o.y, 46, ["#ffd64a", "#fff", "#ff8a4a"], 330);
    parts.push({ ring: 10, to: 105, x: o.x, y: o.y, life: 0.45, long: 0.45, colour: "#ffd64a" });
    jolt(0.25);
    env.play("boom", 0.7);
    if (iAmCaptain()) [...S.things.values()].forEach((t) => { if (THINGS[t.kind].hp && Math.hypot(t.x - o.x, t.y - o.y) < 95 + THINGS[t.kind].r) struck(t, 10); else if (t.kind === "blob" && Math.hypot(t.x - o.x, t.y - o.y) < 110) S.things.delete(t.id); });
  }
  function flyShots(dt) {
    zaps = zaps.filter((o) => (o.left -= dt) > 0);
    shots = shots.filter((o) => {
      if (!o.big) { // it bends a little towards what it nearly hits
        const a = Math.atan2(o.vy, o.vx);
        let near = 230;
        let to = null;
        S.things.forEach((t) => {
          if (!THINGS[t.kind].hp || (o.beam && o.beam.has(t.id))) return;
          const far = Math.hypot(t.x - o.x, t.y - o.y);
          const b = Math.atan2(t.y - o.y, t.x - o.x);
          if (far < near && Math.abs(turnBy(a, b)) < 0.75) { near = far; to = b; }
        });
        if (to !== null) {
          const v = Math.hypot(o.vx, o.vy);
          o.a = a + cap(turnBy(a, to), -5.5 * dt, 5.5 * dt);
          o.vx = Math.cos(o.a) * v;
          o.vy = Math.sin(o.a) * v;
        }
      }
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.left -= dt;
      let hit = null;
      S.things.forEach((t) => {
        if (hit || !THINGS[t.kind].hp || (o.beam && o.beam.has(t.id))) return;
        const r = THINGS[t.kind].r + (o.big ? 16 : 12);
        if (t.kind === "boss" ? Math.hypot((t.x + t.ex - o.x) / 1.35, (t.y + t.ey - o.y) / 0.8) < r : Math.hypot(t.x + t.ex - o.x, t.y + t.ey - o.y) < r) hit = t;
      });
      const beast = S.stage === "dino" && !hit ? row.find((d) => !(S.dinos & (1 << d.kind)) && Math.hypot((d.x - o.x) / (DINOS[d.kind].wide * 0.85), (FLIGHT.ground - DINOS[d.kind].up * 0.55 - o.y) / (DINOS[d.kind].up * 0.75)) < 1) : null;
      if (beast) { // a scanner beam, it only tickles
        spray(o.x, o.y, 6, ["#5cd6c8", "#fff", "#a8f0e0"], 110);
        env.play("tick", 0.3);
        if (iAmCaptain()) scanned(beast.kind, o.big ? 1.2 : FLIGHT.scan);
        return false;
      }
      if (o.big && (hit || o.left <= 0)) { burst(o); return false; }
      if (hit) {
        spray(o.x, o.y, 5, [COLOURS[Math.max(0, o.from)], "#fff"], 130);
        hit.flash = 0.1;
        env.play("hit", 0.25);
        if (iAmCaptain()) struck(hit, 1);
        if (!o.beam) return false;
        o.beam.add(hit.id);
      }
      return o.left > 0 && !(S.stage === "dino" && o.y > FLIGHT.ground);
    });
  }

  // ---------- sparks, sounds and signs ----------
  function spray(x, y, many, colours, fast) {
    if (env.calm()) many = Math.min(many, 5);
    for (let i = 0; i < many && parts.length < 420; i += 1) {
      const a = any(0, 6.283);
      const v = any(0.2, 1) * fast;
      const long = any(0.3, 0.8);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: long, long, size: any(2, 5), colour: colours[Math.floor(Math.random() * colours.length)] });
    }
  }
  const jolt = (v) => { if (!env.calm()) shake = Math.max(shake, v); };
  function gone(t, far = false) { // something blew up or was picked up
    if (!aboard || !S) return;
    const x = t.x + t.ex;
    const y = t.y + t.ey;
    const near = Math.hypot(x - S.ship.x, y - S.ship.y);
    if (far && near > 480) return;
    if (far && tunnel() && until(t) < 0.15 && near > (t.kind === "rock" ? 52 : has("magnet") ? 400 : 74)) return; // it only flew past
    const kind = THINGS[t.kind];
    if (t.puff) { spray(x, y, 16, ["#a8dcf8", "#fff", "#c8a8ff"], 120); return; }
    if (kind.take && (near < 130 || (tunnel() && has("magnet")))) {
      const what = t.kind === "power" ? POWERS[t.home] : null;
      spray(x, y, what ? 34 : t.kind === "gem" ? 18 : 8, t.kind === "gem" ? ["#ff8ad0", "#c8a8ff", "#fff"] : ["#ffd64a", "#fff"], what ? 220 : 120);
      env.play(t.kind === "star" ? "pick" : t.kind === "gem" ? "coin" : what ? "treasure" : "back", 0.6);
      if (t.kind === "gem") words.push({ x, y: y - 20, text: "Gem!", left: 0.8, colour: "#ff9ad8" });
      if (what) {
        big(what.name);
        parts.push({ ring: 10, to: what.lasts ? 90 : 480, x, y, life: 0.6, long: 0.6, colour: what.lasts ? "#fff" : "#ffd64a" });
        if (!what.lasts) { flash = 0.5; jolt(0.5); env.play("boom"); }
      }
      if (t.kind === "spare") words.push({ x, y: y - 20, text: "Repaired!", left: 1 });
    } else if (t.kind === "crystal") {
      spray(x, y, 60, ["#a8dcf8", "#fff", "#b880ec"], 300);
      parts.push({ ring: 10, to: 150, x, y, life: 0.7, long: 0.7, colour: "#a8dcf8" });
      env.play("win", 0.8);
      big("Time crystal!");
    } else if (kind.hp) {
      const wide = t.kind === "boss" ? 6 : kind.r / 22;
      const colours = kind.alien ? ["#86e076", "#b880ec", "#fff", "#ffd64a"] : t.kind === "bomb" ? ["#fa9654", "#ffd64a", "#fff"] : ["#967ea8", "#c6b4d2", "#fff"];
      spray(x, y, Math.round(20 * wide), colours, 170 + 60 * wide);
      parts.push({ ring: 6, to: 40 * wide, x, y, life: 0.4, long: 0.4, colour: colours[3] || "#fff" });
      if (kind.alien) words.push({ x, y: y - 16, text: "+" + kind.pay * times() + (S.combo >= 5 ? "  x" + Math.min(5, 1 + Math.floor(S.combo / 5)) : ""), left: 0.9 });
      env.play(t.kind === "boss" || t.kind === "tank" ? "boom" : "pop", cap(1.1 - near / 500, 0.2, 0.9));
      jolt(t.kind === "boss" ? 1 : t.kind === "tank" ? 0.25 : 0.08);
      if (t.kind === "boss") { flash = 0.8; big("The queen is beaten!"); env.play("win"); }
    }
  }
  function big(text) {
    const sign = $("flight-big").cloneNode();
    sign.textContent = text; // a new element starts its animation again
    $("flight-big").replaceWith(sign);
  }
  function noticed(before) { // a dinosaur we had not seen on this flight
    DINOS.forEach((dino, i) => {
      if (!(S.dinos & (1 << i)) || before & (1 << i)) return;
      flash = 0.7;
      env.play("tick"); env.play(dino.key === "rex" ? "roar" : "grunt", 0.9);
      $("flight-card").querySelector("img").src = `art/space/${dino.key}0.png`;
      $("flight-card").querySelector("b").textContent = dino.name;
      $("flight-card").querySelector("small").textContent = dino.when;
      $("flight-card").querySelector("p").textContent = dino.fact;
      $("flight-card").hidden = false;
      card = 6;
    });
  }
  function changed() { // a new part of the flight
    if (!aboard) return;
    shots = [];
    zaps = [];
    parts = [];
    words = [];
    me.count = "";
    card = 0;
    $("flight-card").hidden = true;
    cam.snap = true;
    row = dinoRow(S.id);
    if (["launch", "done"].includes(S.stage)) big("");
    if (S.stage === "launch") env.play("ready");
    if (S.stage === "space") { big("Find 3 time crystals"); env.play("horn", 0.6); }
    if (S.stage === "boss") { big("The alien queen!"); env.play("roar"); jolt(0.6); }
    if (S.stage === "warp" || S.stage === "home") { flash = 1; env.play("warp"); big(S.stage === "warp" ? "Time travel! Catch the coins!" : "Going home! Catch them all!"); }
    if (S.stage === "dino") { flash = 1; big("Shoot the dinosaurs to scan them!"); env.play("grunt"); }
    if (S.stage === "done") results();
    hud(true);
  }
  function results() {
    env.play("win");
    const stars = S.crash === 0 ? 3 : S.crash < 3 ? 2 : 1;
    let coins = 0;
    if (!paid) {
      paid = true;
      coins = FLIGHT.pay(S.score, S.crew.length) + env.record(S.dinos);
      env.earn(coins);
      me.coins = coins;
    }
    $("flight-stars").replaceChildren(...[0, 1, 2].map((i) => { const pic = document.createElement("img"); pic.src = "art/space/star.png"; pic.alt = ""; pic.className = i < stars ? "" : "off"; return pic; }));
    $("flight-coins").lastChild.textContent = "+" + (me.coins || 0);
    $("flight-seen").replaceChildren(...DINOS.map((dino, i) => { const pic = document.createElement("img"); pic.src = `art/space/${dino.key}0.png`; pic.alt = S.dinos & (1 << i) ? dino.name : ""; pic.className = S.dinos & (1 << i) ? "" : "off"; return pic; }));
    $("flight-gems").lastChild.textContent = "+" + (me.loot || 0);
    $("flight-again").hidden = !iAmCaptain();
  }

  // ---------- the buttons and signs on the screen ----------
  let shown = "";
  function hud(now = false) {
    const mine = mySeat();
    if (mine !== seat && mine >= 0 && flying() && S.crew.length > 1) big(mine ? "You shoot!" : "You fly!");
    if (mine !== seat) { firing = false; aim = null; stick = null; seat = mine; }
    const crystals = FLIGHT.planets.filter((_, i) => S.crystals & (1 << i)).length;
    const seen = DINOS.filter((_, i) => S.dinos & (1 << i)).length;
    const portal = [...S.things.values()].some((t) => t.kind === "portal");
    const boss = [...S.things.values()].find((t) => t.kind === "boss");
    const goal = S.stage === "space" ? `Time crystals ${crystals}/${FLIGHT.need}` : S.stage === "boss" ? (portal ? "Fly into the time portal!" : "Beat the alien queen") : S.stage === "dino" ? portal ? "The way home is open!" : `Shoot to scan! Dinosaurs ${seen}/${FLIGHT.dinos}` : tunnel() ? `Caught ${S.caught}` : "";
    const live = Boolean(flying());
    const key = [S.stage, goal, S.hull, boss ? boss.hp : "", S.crew.join(), mine, shoots(), iAmCaptain(), S.score, S.gems, times(), S.pow.map((v) => (v > 0 ? 1 : 0)).join("")].join("|");
    if (live) [...$("flight-powers").children].forEach((chip) => { const i = Number(chip.dataset.i); chip.style.setProperty("--wait", (360 - cap(S.pow[i] / POWERS[i].lasts, 0, 1) * 360).toFixed(0) + "deg"); });
    $("flight-boost").style.setProperty("--wait", ((me.boost || 0) / FLIGHT.boostWait * 360).toFixed(0) + "deg");
    $("flight-bomb").style.setProperty("--wait", ((me.bomb || 0) / FLIGHT.bombWait * 360).toFixed(0) + "deg");
    if (!now && key === shown) return;
    shown = key;
    $("flight-goal").hidden = $("flight-hull").hidden = !live;
    $("flight-goal").textContent = goal;
    $("flight-loot").hidden = $("flight-powers").hidden = !live;
    if (live) {
      const [coins, gems, combo] = $("flight-loot").querySelectorAll("b");
      coins.textContent = FLIGHT.pay(S.score, 1);
      gems.textContent = S.gems;
      combo.textContent = times() > 1 ? "x" + times() : "";
      const on = S.pow.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0);
      if (on.join() !== [...$("flight-powers").children].map((chip) => chip.dataset.i).join()) $("flight-powers").replaceChildren(...on.map((i) => { const chip = document.createElement("span"); const pic = document.createElement("img"); chip.dataset.i = i; pic.src = `art/space/pow_${POWERS[i].key}.png`; pic.alt = POWERS[i].name; chip.append(pic); return chip; }));
    }
    $("flight-hull").firstElementChild.style.width = S.hull + "%";
    $("flight-hull").classList.toggle("low", S.hull <= 30);
    $("flight-boss").hidden = !boss;
    if (boss) $("flight-boss").firstElementChild.style.width = boss.hp / (S.top || 1) * 100 + "%";
    $("flight-fire").hidden = $("flight-bomb").hidden = !live || !shoots();
    $("flight-boost").hidden = !live || mine !== 0;
    $("flight-swap").hidden = S.crew.length < 2 || S.stage === "done";
    $("flight-wait").hidden = S.stage !== "wait";
    $("flight-end").hidden = S.stage !== "done";
    if (S.stage === "wait") {
      $("flight-crew").replaceChildren(...Array.from({ length: FLIGHT.crew }, (_, i) => {
        const id = S.crew[i];
        const li = document.createElement("li");
        const what = document.createElement("small");
        li.textContent = id ? env.name(id) || "Player" : "Free seat";
        li.className = id ? "" : "free";
        li.style.setProperty("--seat", COLOURS[i]);
        what.textContent = i ? "shoots" : "flies";
        li.append(what);
        return li;
      }));
      $("flight-go").hidden = !iAmCaptain();
      $("flight-note").textContent = iAmCaptain() ? "Friends got an invitation. Launch when you are ready." : "Waiting for the launch\u2026";
    }
  }

  function show() {
    load();
    $("flight").hidden = false;
    paid = false;
    me = { jump: S.jump, dir: [1, 0] };
    seat = mySeat();
    shown = "";
    keys.clear();
    firing = false;
    aim = stick = null;
    last = performance.now();
    env.opened();
    changed();
    requestAnimationFrame(tick);
  }
  function load() { // the pictures, before they are needed
    ["pad", "rocket", "ship", "flame0", "flame1", "pod", "blob", "star", "spare", "crystal", "bomb", "rock0", "rock1", "rock2", "pebble0", "pebble1", "sky", "stars", "stars2", "dawn", "hills", "trees", "ground", "gem", ...POWERS.map((one) => "pow_" + one.key)].forEach(picture);
    ["zip", "tank", "boss", "ptera", "swarm", "spike", "jelly", "ghost", "gold", ...DINOS.map((dino) => dino.key)].forEach((key) => { picture(key + "0"); picture(key + "1"); });
    FLIGHT.planets.forEach(([kind]) => picture("planet_" + kind));
  }
  function begin() { // from the rocket on the Moon
    if (aboard) return;
    if (S && S.crew.length < FLIGHT.crew && performance.now() - heard < 5000 && !["home", "done"].includes(S.stage)) return join();
    S = fresh();
    aboard = true;
    asked = 0;
    if (env.players().length < 2) S.stage = "launch"; // nobody to wait for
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
    if (iAmCaptain()) S = null;
    $("flight").hidden = true;
    env.closed();
  }

  // ---------- drawing ----------
  const put = (name, x, y, ...size) => { const image = picture(name); if (image.complete && image.naturalWidth) c.drawImage(image, Math.round(x), Math.round(y), ...size); return image; };
  const middle = (name, x, y) => { const image = picture(name); put(name, x - image.naturalWidth / 2, y - image.naturalHeight / 2); };
  function tiles(name, x, y, w, h, size = 512) {
    const image = picture(name);
    if (!image.complete || !image.naturalWidth) return;
    for (let u = -(((x % size) + size) % size); u < w; u += size) for (let v = -(((y % size) + size) % size); v < h; v += size) c.drawImage(image, Math.round(u), Math.round(v));
  }
  function write(text, x, y, size = 12, colour = "#fff") {
    c.font = size + "px Havoc, sans-serif"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = size / 3; c.strokeStyle = "#2d1b3e";
    c.strokeText(text, x, y); c.fillStyle = colour; c.fillText(text, x, y);
  }
  function glow(x, y, r, colour, power) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${colour},${power})`); g.addColorStop(1, `rgba(${colour},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function drawPortal(x, y, r, w = 1) {
    glow(x, y, r * 2.2, "150,120,255", 0.5 * w);
    for (let i = 5; i >= 0; i -= 1) {
      c.save(); c.translate(x, y); c.rotate(clock * (i % 2 ? 1.4 : -1.1) + i);
      c.fillStyle = ["#fff", "#c8f4ff", "#78c8f0", "#6a86e8", "#8a5ce0", "#4c2c98"][i];
      const q = r * (0.25 + i * 0.16) * (1 + Math.sin(clock * 4 + i) * 0.04);
      c.beginPath(); for (let k = 0; k < 9; k += 1) { const a = k / 9 * 6.283; const u = k % 2 ? q : q * 0.88; c.lineTo(Math.cos(a) * u, Math.sin(a) * u); } c.closePath(); c.fill();
      c.restore();
    }
  }
  function drawShip(x, y) {
    const s = S.ship;
    const quick = Math.hypot(s.vx, s.vy);
    const f = env.calm() ? 0 : Math.floor(clock * 14) % 2;
    const crew = S.crew.slice(0, FLIGHT.crew);
    if (s.b > 0 && !env.calm()) for (let i = 1; i < 4; i += 1) { c.globalAlpha = 0.22 - i * 0.05; c.save(); c.translate(x - s.vx * 0.035 * i, y - s.vy * 0.035 * i); c.scale(s.f, 1); put("ship", -75, -50); c.restore(); }
    c.globalAlpha = S.safe > 0 && S.down <= 0 && !env.calm() && Math.floor(clock * 12) % 2 ? 0.55 : 1;
    c.save();
    c.translate(x, y + (env.calm() ? 0 : Math.sin(clock * 2.4) * 2));
    c.scale(s.f, 1);
    c.rotate(S.down > 0 && !env.calm() ? S.down * 7 : cap(s.vy / FLIGHT.speed, -1, 1) * 0.24);
    if (env.wingsOf(crew[0])) env.drawWings(c, env.wingsOf(crew[0]), -8, -14, 1.25, clock);
    if (S.down <= 0) { const k = s.b > 0 ? 1.7 : quick > 60 ? 1 : 0.65; const image = picture("flame" + f); if (image.naturalWidth) c.drawImage(image, -66 - 44 * k, -17 - 17 * Math.min(1.2, k) + 17 - 1, 44 * k, 34 * Math.min(1.2, k)); }
    const left = 26 - (crew.length - 1) * 23;
    const size = Math.max(1, Math.round(0.6 * scale)) / scale; // the pictures stay sharp
    c.fillStyle = "rgba(70,110,170,.75)"; c.beginPath(); c.ellipse((left + 26) / 2, -18, (26 - left) / 2 + 24, 33, 0, Math.PI, 0); c.fill();
    crew.forEach((id, i) => {
      const hero = env.hero(id);
      if (!hero) return;
      c.save(); c.translate(26 - i * 23, -25 - 47 * size); c.scale(size, size);
      env.figure(c, hero, [...env.fit(id).slice(0, 4), ""], env.calm() ? 0 : (clock + i) % 4 < 0.16 ? 2 : 0, 0, 0, 47, 1);
      c.restore();
    });
    put("ship", -75, -50);
    c.fillStyle = "rgba(200,240,255,.2)"; c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse((left + 26) / 2, -18, (26 - left) / 2 + 24, 33, 0, Math.PI, 0); c.fill(); c.stroke();
    c.restore();
    c.globalAlpha = 1;
    crew.forEach((id, i) => { // the blasters circle the rocket
      if (i === 0 && crew.length > 1) return;
      const a = id === env.id() && (firing || aim) ? angle() : turned[i] === undefined ? (s.f > 0 ? 0 : Math.PI) : turned[i];
      c.save(); c.translate(x + Math.cos(a) * 60, y + 2 + Math.sin(a) * (Math.sin(a) < 0 ? 66 : 48)); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1);
      c.strokeStyle = COLOURS[i]; c.lineWidth = 2; c.beginPath(); c.arc(-4, 0, 13, 0, 7); c.stroke();
      put("pod", -17, -12); c.restore();
    });
    if (has("shield") && S.down <= 0) { const q = S.pow[3] < 3 && Math.floor(clock * 6) % 2 ? 0.35 : 1; c.globalAlpha = q; c.fillStyle = "rgba(120,200,255,.16)"; c.strokeStyle = "#a8dcf8"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - 8, 92, 66, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - 8, 84, 58, 0, 3.6, 4.4); c.stroke(); c.globalAlpha = 1; }
    if (has("magnet") && !env.calm()) { const q = 1 - (clock * 1.2) % 1; c.globalAlpha = 0.3 * (1 - q); c.strokeStyle = "#ff8ad0"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 40 + q * 170, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (S.safe > 1.2 && S.down <= 0) { c.strokeStyle = "rgba(168,220,248,.8)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 8, 84, 52, 0, 0, 7); c.stroke(); }
  }
  function drawThing(t) {
    const x = t.x + t.ex;
    const y = t.y + t.ey;
    const f = env.calm() ? 0 : Math.floor(clock * 3 + t.id) % 2;
    if (t.kind === "portal") return drawPortal(x, y, 52);
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (t.kind === "rock" || t.kind === "pebble" || t.kind === "bomb") {
      if (t.kind === "bomb") glow(0, 0, 34, "255,150,60", 0.5);
      c.rotate(env.calm() ? 0 : clock * (t.id % 2 ? 0.7 : -0.6) * (t.kind === "rock" ? 1 : 2) + t.id);
      middle(t.kind === "bomb" ? "bomb" : t.kind + t.id % (t.kind === "rock" ? 3 : 2), 0, 0);
    } else if (t.kind === "gem") {
      glow(0, 0, 32, "255,138,208", 0.5); middle("gem", 0, env.calm() ? 0 : Math.sin(clock * 3 + t.id) * 3);
      if (!env.calm() && (clock * 1.3 + t.id * 0.37) % 1 < 0.2) { c.fillStyle = "#fff"; c.fillRect(5, -12, 2, 8); c.fillRect(2, -9, 8, 2); }
    } else if (t.kind === "power") {
      const q = env.calm() ? 1 : 1 + Math.sin(clock * 5 + t.id) * 0.07;
      glow(0, 0, 46, "255,240,170", 0.6); c.scale(q, q); middle("pow_" + (POWERS[t.home] || POWERS[0]).key, 0, 0);
      c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 25, clock * 2, clock * 2 + 4.4); c.stroke();
    } else if (t.kind === "blob") { glow(0, 0, 20, "255,110,130", 0.55); middle("blob", 0, 0); } else if (t.kind === "star" || t.kind === "spare") {
      if (t.kind === "star" && !env.calm()) c.scale(Math.abs(Math.cos(clock * 2.4 + t.id)) * 0.7 + 0.3, 1);
      middle(t.kind, 0, env.calm() ? 0 : Math.sin(clock * 3 + t.id) * 3);
    } else if (t.kind === "crystal") {
      const shut = guarded(t.home);
      glow(0, 0, 60, "168,220,248", 0.55);
      middle("crystal", 0, env.calm() ? 0 : Math.sin(clock * 2 + t.id) * 4);
      if (shut) { c.fillStyle = "rgba(184,128,236,.25)"; c.strokeStyle = "#b880ec"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 36 + Math.sin(clock * 4) * 1.5, 0, 7); c.fill(); c.stroke(); }
    } else if (t.kind === "ptera") { c.scale(t.vx < 0 ? 1 : -1, 1); middle("ptera" + (Math.floor(clock * 4 + t.id) % 2), 0, 0); } else {
      if (t.kind === "zip" || t.kind === "tank") c.rotate(cap(t.vx / 500, -0.25, 0.25));
      const name = (t.kind === "jellet" ? "jelly" : t.kind) + (t.kind === "swarm" && !env.calm() ? Math.floor(clock * 12 + t.id) % 2 : f);
      const speed = Math.hypot(t.vx, t.vy);
      if (t.kind === "jellet") c.scale(0.58, 0.58);
      if (t.kind === "gold") { glow(0, 0, 60, "255,214,74", 0.45); c.scale(t.vx < 0 ? 1 : -1, 1); }
      if (t.kind === "ghost" && !env.calm()) c.globalAlpha = 0.62 + Math.sin(clock * 3 + t.id) * 0.3;
      if (t.kind === "spike" && speed < 8) { glow(0, 0, 62, "255,80,60", 0.8); if (!env.calm()) c.translate(Math.sin(clock * 70) * 2.5, 0); } // look out
      if (t.kind === "spike" && speed > 300 && !env.calm()) for (let i = 1; i < 4; i += 1) { c.globalAlpha = 0.3 - i * 0.07; middle(name, -t.vx * 0.05 * i, -t.vy * 0.05 * i); c.globalAlpha = 1; }
      middle(name, 0, 0);
      c.globalAlpha = 1;
      if (t.flash > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.7; middle(name, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
      if (t.kind === "gold" && t.hp < THINGS.gold.hp) { c.fillStyle = "#2d1b3e"; c.fillRect(-19, -42, 38, 6); c.fillStyle = "#ffd64a"; c.fillRect(-18, -41, 36 * t.hp / THINGS.gold.hp, 4); }
      if (t.kind === "tank" && t.hp < THINGS.tank.hp) { c.fillStyle = "#2d1b3e"; c.fillRect(-19, -48, 38, 6); c.fillStyle = "#ff5e78"; c.fillRect(-18, -47, 36 * t.hp / THINGS.tank.hp, 4); }
    }
    c.restore();
  }
  function arrow(x, y, w, h, name, wide) { // points to what is outside the picture
    const edge = wide === 25 ? -45 : 15; // the big things show before their middle does
    if (x > cam.x + edge && x < cam.x + w - edge && y > cam.y + edge && y < cam.y + h - edge) return;
    const mx = cam.x + w / 2;
    const my = cam.y + h / 2;
    const a = Math.atan2(y - my, x - mx);
    const px = canvas.width / canvas.clientWidth / scale; // one screen pixel
    let k = Math.min((w / 2 - 26) / Math.abs(Math.cos(a) || 0.001), (h / 2 - 74 * px) / Math.abs(Math.sin(a) || 0.001));
    const tall = canvas.clientHeight > 480 ? 236 : 205; // the buttons are in this corner
    if (Math.cos(a) * k > w / 2 - 250 * px && Math.sin(a) * k > h / 2 - tall * px) k = Math.max(70 / scale, Math.min(k, Math.max((h / 2 - tall * px) / Math.sin(a), (w / 2 - 250 * px) / Math.cos(a))));
    c.save(); c.translate(mx + Math.cos(a) * k, my + Math.sin(a) * k);
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
    c.rotate(a); c.beginPath(); c.moveTo(13, -11); c.lineTo(27, 0); c.lineTo(13, 11); c.fill();
    c.fillStyle = "#ffd64a"; c.beginPath(); c.moveTo(14, -7); c.lineTo(23, 0); c.lineTo(14, 7); c.fill(); c.beginPath(); c.arc(0, 0, 14.5, 0, 7); c.fill();
    c.rotate(-a);
    if (name === "portal") drawPortal(0, 0, 8, 0); else { const image = picture(name); const tall = wide * image.naturalHeight / (image.naturalWidth || 1); if (image.naturalWidth) c.drawImage(image, -wide / 2, -tall / 2, wide, tall); }
    c.restore();
    const far = Math.round(Math.hypot(x - S.ship.x, y - S.ship.y) / 10);
    write(far + " m", mx + Math.cos(a) * k, my + Math.sin(a) * k + 28, 11);
  }

  function drawPad(w, h) { // the launch
    const t = S.stage === "wait" ? 0 : S.t;
    const up = Math.max(0, t - 3.2) ** 3 * 34;
    const high = Math.min(1, up / 700);
    tiles("sky", clock * 3, -up * 0.25, w, h);
    tiles("stars", clock * 6, -up * 0.5, w, h);
    const land = picture("world/normal/moon");
    const y = h - Math.min(150, h * 0.34) + up;
    if (land.naturalWidth) for (let x = (w / 2 - 550) % 1100 - 1100; x < w; x += 1100) c.drawImage(land, 0, 176, 1100, 240, Math.round(x), Math.round(y - 40), 1100, 240);
    if (up < 500) { c.fillStyle = "rgba(45,27,62,.35)"; c.beginPath(); c.ellipse(w / 2, y + 42, 70, 14, 0, 0, 7); c.fill(); }
    const x = w / 2 + (t > 1.5 && t < 5 && !env.calm() ? Math.sin(clock * 60) * 1.5 : 0);
    const base = y + 48 - Math.min(up, h * 0.22 + 40);
    const image = picture("rocket");
    put("pad", w / 2 - 75, y + 48 - 190);
    if (t > 1.6) {
      const f = picture("flame" + Math.floor(clock * 14) % 2);
      const k = t > 3 ? 2.4 : 1.1;
      c.save(); c.translate(x, base - 18); c.rotate(-Math.PI / 2); if (f.naturalWidth) c.drawImage(f, -44 * k, -17 * k * 0.8, 44 * k, 34 * k * 0.8); c.restore();
      if (!env.calm() && parts.length < 300) for (let i = 0; i < 3; i += 1) parts.push({ x: x + any(-14, 14), y: Math.min(base, y + 44), vx: any(-150, 150), vy: any(-20, 14), life: 1, long: 1, size: any(8, 18), colour: "rgba(238,230,246,.55)", soft: true });
    }
    if (image.naturalWidth) c.drawImage(image, Math.round(x - image.naturalWidth / 2), Math.round(base - image.naturalHeight));
    c.save(); c.beginPath(); c.arc(Math.round(x), Math.round(base - image.naturalHeight + 72), 15, 0, 7); c.clip();
    const pilot = S.crew[0];
    if (env.hero(pilot)) { c.translate(Math.round(x), Math.round(base - image.naturalHeight + 72 - 17)); c.scale(0.7, 0.7); env.figure(c, env.hero(pilot), [...env.fit(pilot).slice(0, 4), ""], 0, 0, 0, 47, 1); }
    c.restore();
    c.globalAlpha = high * 0.6; c.fillStyle = "#fff"; if (t > 5.6) c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    const now = t > 0.2 && t < 3.2 ? String(3 - Math.floor(t)) : t >= 3.2 ? "Lift-off!" : "";
    if (S.stage === "launch" && now && now !== "0" && now !== me.count) { me.count = now; big(now); env.play(now === "Lift-off!" ? "rocket" : "count"); if (now === "Lift-off!") jolt(1); }
  }
  function drawWarp(w, h) {
    const home = S.stage === "home";
    c.fillStyle = "#1a1040"; c.fillRect(0, 0, w, h);
    const far = Math.hypot(w, h) / 2;
    const speed = env.calm() ? 0.15 : 1;
    for (let i = 13; i >= 0; i -= 1) { // rings that rush past
      const k = ((i + (home ? -1 : 1) * clock * 1.6 * speed) % 14 + 14) % 14 / 14;
      c.strokeStyle = ["#8a5ce0", "#6a86e8", "#78c8f0", "#ff8ad0"][i % 4]; c.globalAlpha = 0.15 + k * 0.6; c.lineWidth = 3 + k * 18;
      c.beginPath(); c.ellipse(w / 2 + Math.sin(clock + k * 4) * 22 * k, h / 2 - 130 * Math.min(1.15, w / 470, h / 350) * (1 - k) + Math.cos(clock * 1.2 + k * 4) * 16 * k, far * k ** 1.7, far * k ** 1.7 * 0.9, 0, 0, 7); c.stroke();
    }
    c.globalAlpha = 1;
    const p = cap(S.t / (FLIGHT[S.stage] - 0.5), 0, 1);
    const year = Math.round((home ? 1 - p : p) ** 3 * 150e6 / 1000) * 1000;
    const z = Math.min(1.15, w / 470, h / 350);
    c.save();
    c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-1000, -1000);
    const s = S.ship;
    const near = (t) => 1 / (1 + Math.max(0, until(t)) * 1.7); // how close it looks
    const deep = 870; // the far end is above the rocket, so it hides nothing
    const list = [...S.things.values()].filter((t) => until(t) < 5).sort((a, b) => b.home - a.home);
    list.forEach((t) => { // small far away in the middle, big when it reaches you
      const k = near(t);
      if (t.kind === "rock" && until(t) < 1.4) { c.globalAlpha = 0.75 - until(t) * 0.5; c.strokeStyle = "#ff5e78"; c.lineWidth = 3; c.beginPath(); c.arc(t.x, t.y, 30, 0, 7); c.stroke(); }
      c.globalAlpha = cap((5 - until(t)) * 1.5, 0, 1);
      c.save(); c.translate(1000 + (t.x - 1000) * k, deep + (t.y - deep) * k);
      const size = k * (t.kind === "rock" ? 1.35 : 1.5);
      c.scale(size, size);
      if (t.kind === "rock") c.rotate(env.calm() ? 0 : clock * (t.id % 2 ? 1 : -1) + t.id); else glow(0, 0, 26, t.kind === "gem" ? "255,138,208" : "255,214,74", 0.45);
      if (t.kind === "star" && !env.calm()) c.scale(Math.abs(Math.cos(clock * 4 + t.id)) * 0.65 + 0.35, 1);
      const name = t.kind === "star" ? "ui/coin" : t.kind === "rock" ? "rock" + t.id % 3 : t.kind;
      middle(name, 0, 0);
      if (t.flash > 0) { c.globalCompositeOperation = "lighter"; middle(name, 0, 0); c.globalCompositeOperation = "source-over"; }
      c.restore();
      c.globalAlpha = 1;
    });
    zaps.forEach((o) => {
      const k = near(o);
      c.strokeStyle = COLOURS[Math.max(0, o.from)]; c.lineWidth = 7; c.globalAlpha = 0.5; c.lineCap = "round";
      for (let i = 0; i < 2; i += 1) { c.beginPath(); c.moveTo(s.x + s.ex, s.y + s.ey); c.lineTo(1000 + (o.x - 1000) * k, deep + (o.y - deep) * k); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.globalAlpha = 1; }
    });
    c.save(); c.translate(s.x + (s.ex || 0), s.y + (s.ey || 0)); c.scale(0.78, 0.78); drawShip(0, 0); c.restore();
    drawSparks();
    words.forEach((o) => { c.globalAlpha = Math.min(1, o.left * 3); write(o.text, o.x, o.y, 14, o.colour || "#ffd64a"); c.globalAlpha = 1; });
    c.restore();
    const low = Math.min(h - 26, h / 2 + 205 * z);
    write(year ? year.toLocaleString("en") : "Today", w / 2, low, 20, "#ffd64a");
    write(year ? "years ago" : "Almost home", w / 2, low + 16, 12);
  }
  function drawDinos(w, h) {
    const x = cam.x;
    const y = cam.y;
    c.fillStyle = "#4a5ca8"; c.fillRect(0, 0, w, h);
    const strip = (name, by, top) => { const image = picture(name); if (!image.naturalWidth) return; const n = image.naturalWidth; for (let u = -(((x * by) % n) + n) % n; u < w; u += n) c.drawImage(image, Math.round(u), Math.round(top)); };
    strip("dawn", 0.05, -y);
    c.fillStyle = "rgba(255,246,200,.9)"; c.beginPath(); c.arc(w * 0.7 - x * 0.02, 300 - y * 0.9, 34, 0, 7); c.fill();
    glow(w * 0.7 - x * 0.02, 300 - y * 0.9, 130, "255,236,170", 0.5);
    strip("hills", 0.2, FLIGHT.ground - 300 - y * 1 + 10);
    if (!env.calm()) for (let i = 0; i < 6; i += 1) { const k = (clock * 0.12 + i / 6) % 1; const u = 268 - ((x * 0.2) % 1024); [u, u + 1024].forEach((v) => { c.globalAlpha = (1 - k) * 0.5; c.fillStyle = "#6a5078"; c.beginPath(); c.arc(v + k * 50 + Math.sin(i * 3 + k * 5) * 8, FLIGHT.ground - 205 - y - k * 170, 9 + k * 26, 0, 7); c.fill(); }); c.globalAlpha = 1; }
    strip("trees", 0.5, FLIGHT.ground - 262 - y);
    strip("ground", 1, FLIGHT.ground - 14 - y);
    const deep = FLIGHT.ground + 100 - y;
    if (deep < h) { c.fillStyle = "#603842"; c.fillRect(0, deep, w, h - deep); }
  }
  function render() {
    const ratio = Math.min(devicePixelRatio || 1, 3);
    const cw = Math.round(canvas.clientWidth * ratio);
    const ch = Math.round(canvas.clientHeight * ratio);
    if (!cw || !ch) return;
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; cam.snap = true; }
    scale = cw > ch && canvas.clientHeight <= 500 ? Math.max(1, Math.round(ch / 390 * 2) / 2) : Math.max(1, Math.round(Math.min(cw / 420, ch / 330)));
    const w = cw / scale;
    const h = ch / scale;
    const s = S.ship;
    const sx = s.x + (s.ex || 0);
    const sy = s.y + (s.ey || 0);
    let gx = sx + s.vx * 0.22 - w / 2;
    let gy = sy + s.vy * 0.14 - h / 2;
    if (S.stage === "dino") { gx = cap(gx, 0, FLIGHT.long - w); gy += h * 0.16; gy = h > FLIGHT.tall ? FLIGHT.tall - h : cap(gy, 0, FLIGHT.tall - h); }
    const k = cam.snap ? 1 : 1 - Math.exp(-5 * me.dt);
    cam.x += (gx - cam.x) * k;
    cam.y += (gy - cam.y) * k;
    cam.snap = false;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.imageSmoothingEnabled = false;
    const kick = shake > 0 ? [Math.sin(clock * 61) * shake * 13, Math.cos(clock * 47) * shake * 10] : [0, 0];
    c.translate(Math.round(kick[0]), Math.round(kick[1]));
    if (S.stage === "wait" || S.stage === "launch") drawPad(w, h);
    else if (S.stage === "warp" || S.stage === "home") drawWarp(w, h);
    else if (S.stage === "done") { tiles("sky", clock * 4, 0, w, h); tiles("stars", clock * 9, 0, w, h); tiles("stars2", clock * 16, 0, w, h); } else {
      if (S.stage === "dino") drawDinos(w, h);
      else { tiles("sky", cam.x * 0.12, cam.y * 0.12, w, h); tiles("stars", cam.x * 0.3, cam.y * 0.3, w, h); tiles("stars2", cam.x * 0.55, cam.y * 0.55, w, h); }
      c.save();
      c.translate(-Math.round(cam.x * scale) / scale, -Math.round(cam.y * scale) / scale);
      const inside = (x, y, r) => x > cam.x - r && x < cam.x + w + r && y > cam.y - r && y < cam.y + h + r;
      if (S.stage === "dino") {
        row.forEach((d) => {
          if (!inside(d.x, FLIGHT.ground - 80, 220)) return;
          const dino = DINOS[d.kind];
          const image = picture(dino.key + (env.calm() ? 0 : Math.floor(clock * 1.6 + d.kind) % 2));
          c.fillStyle = "rgba(45,27,62,.25)"; c.beginPath(); c.ellipse(d.x, FLIGHT.ground + 3, dino.wide * 0.8, 7, 0, 0, 7); c.fill();
          if (image.naturalWidth) c.drawImage(image, Math.round(d.x - image.naturalWidth / 2), FLIGHT.ground + 5 - image.naturalHeight);
          const found = S.dinos & (1 << d.kind);
          write(found ? dino.name : "?", d.x, FLIGHT.ground - (picture(dino.key + "0").naturalHeight || 100) - 6, found ? 13 : 20, found ? "#fff" : "#ffd64a");
          if (S.scan[0] === d.kind && S.scan[1] > 0) { // the camera is on it
            const u = d.x; const v = FLIGHT.ground - dino.up * 0.8; const q = 96 - cap(S.scan[1] / 2, 0, 1) * 24;
            c.strokeStyle = "#fff"; c.lineWidth = 3;
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(u + a * q, v + b * (q * 0.75 - 18)); c.lineTo(u + a * q, v + b * q * 0.75); c.lineTo(u + a * (q - 18), v + b * q * 0.75); c.stroke(); }
            const sweep = v + Math.sin(clock * 5) * q * 0.7;
            c.fillStyle = "rgba(92,214,200,.25)"; c.fillRect(u - q, sweep - 10, q * 2, 20); c.fillStyle = "#a8f0e0"; c.fillRect(u - q, sweep - 1.5, q * 2, 3);
            c.strokeStyle = "rgba(45,27,62,.5)"; c.lineWidth = 8; c.beginPath(); c.arc(u, v, 15, 0, 7); c.stroke();
            c.strokeStyle = "#ffd64a"; c.lineWidth = 5; c.beginPath(); c.arc(u, v, 15, -1.57, -1.57 + cap(S.scan[1] / 2, 0, 1) * 6.283); c.stroke();
          }
        });
      } else {
        FLIGHT.planets.forEach(([kind, x, y]) => { if (inside(x, y, 120)) { glow(x, y, 130, kind === "ember" ? "255,130,80" : kind === "candy" ? "255,170,160" : "140,200,255", 0.28); middle("planet_" + kind, x, y); } });
        c.strokeStyle = "rgba(143,184,255,.35)"; c.lineWidth = 3; c.setLineDash([10, 14]); c.strokeRect(20, 20, FLIGHT.w - 40, FLIGHT.h - 40); c.setLineDash([]);
      }
      const list = [...S.things.values()];
      list.filter((t) => inside(t.x, t.y, 150)).sort((a, b) => (a.kind === "blob") - (b.kind === "blob")).forEach(drawThing);
      shots.forEach((o) => {
        c.save(); c.translate(o.x, o.y); c.rotate(o.a);
        const colour = COLOURS[Math.max(0, o.from)];
        if (o.beam) { glow(0, 0, 26, "92,214,200", 0.6); c.fillStyle = "#5cd6c8"; c.fillRect(-46, -3.5, 62, 7); c.fillStyle = "#fff"; c.fillRect(-40, -1.5, 56, 3); c.restore(); return; }
        if (o.big) { glow(0, 0, 42, "255,214,74", 0.7); c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-2, -2, 4, 0, 7); c.fill(); } else { c.globalAlpha = 0.35; c.fillStyle = colour; c.fillRect(-20, -4, 28, 8); c.globalAlpha = 1; c.fillRect(-12, -2.5, 20, 5); c.fillStyle = "#fff"; c.fillRect(-6, -1, 13, 2); }
        c.restore();
      });
      if (me.mark) { // what the blaster has in its sights
        const t = me.mark;
        const q = t.kind === "dino" ? 34 : THINGS[t.kind].r + 11 + (env.calm() ? 0 : Math.sin(clock * 8) * 2);
        c.save(); c.translate(t.x + (t.ex || 0), t.y + (t.ey || 0)); c.rotate(env.calm() ? 0 : clock * 1.2);
        c.strokeStyle = t.kind === "dino" ? "#5cd6c8" : "#ff5e78"; c.lineWidth = 3;
        for (let i = 0; i < 4; i += 1) { c.beginPath(); c.arc(0, 0, q, i * 1.571 + 0.35, i * 1.571 + 1.2); c.stroke(); }
        c.restore();
      }
      drawShip(sx, sy);
      drawSparks();
      words.forEach((o) => { c.globalAlpha = Math.min(1, o.left * 3); write(o.text, o.x, o.y, 14, o.colour || "#ffd64a"); c.globalAlpha = 1; });
      if (S.stage === "space") list.filter((t) => t.kind === "crystal").sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)).filter((t, i, all) => !i || (i === 1 && Math.cos(Math.atan2(t.y - s.y, t.x - s.x) - Math.atan2(all[0].y - s.y, all[0].x - s.x)) < 0.8)).forEach((t) => arrow(t.x, t.y, w, h, "crystal", 15));
      list.filter((t) => t.kind === "portal" || t.kind === "boss").forEach((t) => arrow(t.x, t.y, w, h, t.kind === "boss" ? "boss0" : "portal", 25));
      if (S.stage === "dino") { const next = row.filter((d) => !(S.dinos & (1 << d.kind))).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]; if (next) arrow(next.x, FLIGHT.ground - 90, w, h, DINOS[next.kind].key + "0", 24); }
      c.restore();
      if (S.down > 0) write("Fixing the rocket\u2026", w / 2, h / 2 + 76, 16, "#ffd64a");
    }
    if (!flying()) drawSparks();
    if (stick && Math.hypot(stick.dx, stick.dy) > 4) { // where your thumb is
      const px = ratio / scale;
      const far = Math.min(1, 44 / (Math.hypot(stick.dx, stick.dy) || 1));
      c.globalAlpha = 0.4; c.fillStyle = "#fff"; c.beginPath(); c.arc(stick.x * px, stick.y * px, 52 * px, 0, 7); c.fill();
      c.globalAlpha = 0.85; c.beginPath(); c.arc((stick.x + stick.dx * far) * px, (stick.y + stick.dy * far) * px, 23 * px, 0, 7); c.fill(); c.globalAlpha = 1;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (S.pow[5] > 0 && flying()) { c.fillStyle = "rgba(120,90,220,.14)"; c.fillRect(0, 0, cw, ch); } // slow time
    if (red > 0) { const g = c.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.3, cw / 2, ch / 2, Math.max(cw, ch) * 0.62); g.addColorStop(0, "rgba(232,64,92,0)"); g.addColorStop(1, `rgba(232,64,92,${Math.min(0.6, red)})`); c.fillStyle = g; c.fillRect(0, 0, cw, ch); }
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(1, flash) * (env.calm() ? 0.3 : 0.9)})`; c.fillRect(0, 0, cw, ch); }
  }
  function drawSparks() {
    parts.forEach((o) => {
      const k = cap(o.life / o.long, 0, 1);
      if (o.ring) { c.globalAlpha = k; c.strokeStyle = o.colour; c.lineWidth = 2 + k * 5; c.beginPath(); c.arc(o.x, o.y, o.ring + (o.to - o.ring) * (1 - k), 0, 7); c.stroke(); } else if (o.soft) { c.globalAlpha = k; c.fillStyle = o.colour; c.beginPath(); c.arc(o.x, o.y, o.size * (1.6 - k), 0, 7); c.fill(); } else { c.globalAlpha = Math.min(1, k * 2); c.fillStyle = o.colour; const q = o.size * (0.4 + k * 0.6); c.fillRect(o.x - q / 2, o.y - q / 2, q, q); }
    });
    c.globalAlpha = 1;
  }

  // ---------- the loop ----------
  function step(dt) {
    clock += dt;
    me.dt = dt;
    const s = S.ship;
    const hull = S.hull;
    const down = S.down;
    if (flying()) {
      if (pilots()) steer(dt); else { s.x += s.vx * dt; s.y += s.vy * dt; s.b = Math.max(0, s.b - dt); }
      S.things.forEach((t) => { const lazy = dt * (has("slow") && (THINGS[t.kind].alien || t.kind === "blob" || t.kind === "bomb") ? 0.4 : 1); t.x += t.vx * lazy; t.y += t.vy * lazy; t.flash = Math.max(0, (t.flash || 0) - dt); });
    }
    const k = Math.exp(-9 * dt);
    s.ex = (s.ex || 0) * k; s.ey = (s.ey || 0) * k;
    S.things.forEach((t) => { t.ex *= k; t.ey *= k; });
    if (iAmCaptain()) lead(dt); else { S.t += dt; S.safe = Math.max(0, S.safe - dt); S.down = Math.max(0, S.down - dt); }
    if (!S || !aboard) return;
    if (me.hull !== undefined && S.hull < me.hull) { red = 0.7; jolt(0.4); env.play("hurt", 0.8); if (navigator.vibrate) navigator.vibrate(60); }
    if (S.down > 0 && !(me.down > 0)) { spray(s.x, s.y, 50, ["#ff8a4a", "#ffd64a", "#fff"], 260); env.play("boom"); }
    if (S.down > 0 && !env.calm() && Math.random() < dt * 30) parts.push({ x: s.x + any(-20, 20), y: s.y, vx: any(-20, 20), vy: -40, life: 1, long: 1, size: any(6, 14), colour: "rgba(80,64,110,.6)", soft: true });
    me.hull = S.hull;
    me.down = S.down;
    if (me.gems === undefined || S.gems < me.gems) me.gems = S.gems;
    if (S.gems > me.gems) { env.gems(S.gems - me.gems); me.loot = (me.loot || 0) + S.gems - me.gems; me.gems = S.gems; } // yours at once
    if (S.stage === "done" && me.told !== me.loot) { me.told = me.loot; $("flight-gems").lastChild.textContent = "+" + (me.loot || 0); }
    me.gun = Math.max(0, (me.gun || 0) - dt);
    me.bomb = Math.max(0, (me.bomb || 0) - dt);
    if (firing || (aim && aim.down)) fire();
    else if (flying() && shoots() && me.gun <= 0 && S.down <= 0) { const t = target(false); if (t && Math.hypot(t.x - s.x, t.y - s.y) < FLIGHT.near + (t.kind === "boss" ? 60 : 0)) fire(false, true); }
    me.mark = flying() && shoots() && S.down <= 0 ? target(true) : null;
    flyShots(dt);
    parts = parts.filter((o) => { o.life -= dt; if (!o.ring) { o.x += o.vx * dt; o.y += o.vy * dt; const q = Math.exp(-2.2 * dt); o.vx *= q; o.vy *= q; } return o.life > 0; });
    words = words.filter((o) => { o.y -= 30 * dt; return (o.left -= dt) > 0; });
    if (flying() && S.down <= 0 && !env.calm() && Math.hypot(s.vx, s.vy) > 60 && Math.random() < dt * 34) parts.push({ x: s.x - s.f * 74, y: s.y + any(-4, 6), vx: -s.vx * 0.3, vy: -s.vy * 0.3, life: 0.5, long: 0.5, size: any(3, 7), colour: ["#ffd64a", "#ff8a4a", "#fff"][Math.floor(any(0, 3))] });
    shake = Math.max(0, shake - dt * 1.8);
    flash = Math.max(0, flash - dt * 1.6);
    red = Math.max(0, red - dt * 1.4);
    if (card > 0 && (card -= dt) <= 0) $("flight-card").hidden = true;
    tune(dt);
    if (env.online()) { // tell the others
      sent -= dt;
      if (sent <= 0) {
        sent = 0.08;
        if (iAmCaptain()) say("st", pack());
        else if (pilots()) say("fly", { jump: S.jump, ship: [round(s.x), round(s.y), round(s.vx), round(s.vy), s.f, round(s.b * 100) / 100] });
      }
    }
    hud();
  }
  // Quiet music: a few notes that go round.
  let beat = 0;
  function tune(dt) {
    beat -= dt;
    if (beat > 0 || document.hidden) return;
    const n = me.note = ((me.note || 0) + 1) % 32;
    const songs = { space: [[220, 330, 440, 330, 262, 392, 523, 392], 0.24], boss: [[165, 165, 196, 165, 247, 233, 196, 156], 0.17], dino: [[196, 0, 262, 294, 0, 262, 330, 0], 0.26], warp: [[262, 330, 392, 523, 440, 523, 392, 330], 0.13], home: [[262, 330, 392, 523, 440, 523, 392, 330], 0.13] };
    const [notes, wait] = songs[S.stage] || songs.space;
    beat = wait;
    if (!flying()) return;
    const note = notes[n % 8] * (S.stage === "space" && n >= 16 ? 0.891 : 1);
    if (note) env.note(note, wait * 1.6, S.stage === "boss" ? "square" : "triangle");
    if (n % 4 === 0) env.note(notes[0] / 2, wait * 3, "sine");
  }
  function tick(now) {
    if (!aboard || $("flight").hidden) return;
    requestAnimationFrame(tick);
    const dt = cap((now - last) / 1000 || 0, 0, 0.05);
    last = now;
    step(dt);
    if (S && aboard) render();
  }
  setInterval(() => {
    watch();
    if (aboard && S && env.online()) { here += 1; if (!iAmCaptain()) say("here"); }
  }, 1000);

  // ---------- keys and fingers ----------
  const MOVES = { KeyW: "u", ArrowUp: "u", KeyS: "d", ArrowDown: "d", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r" };
  addEventListener("keydown", (event) => {
    if ($("flight").hidden) return;
    event.stopImmediatePropagation(); // nothing reaches the game behind it
    if (event.code === "Tab") return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { code } = event;
    if (MOVES[code]) { keys.add(MOVES[code]); event.preventDefault(); return; }
    if (code === "Space" || code.startsWith("Shift")) { if (code === "Space") event.preventDefault(); if (document.activeElement) document.activeElement.blur(); if (!event.repeat) { if (S.stage === "wait" && iAmCaptain()) launch(); else boost(); } return; }
    if (event.repeat) return;
    if (code === "KeyJ" || code === "KeyF") firing = true;
    if (code === "KeyE" || code === "KeyK") fire(true);
    if (code === "KeyQ") trade();
    if (event.key === "Escape") leave();
  }, true);
  addEventListener("keyup", (event) => {
    keys.delete(MOVES[event.code]);
    if (event.code === "KeyJ" || event.code === "KeyF") firing = false;
  });
  addEventListener("blur", () => { keys.clear(); firing = false; aim = null; stick = null; });
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
    const ratio = canvas.width / canvas.clientWidth;
    const mouse = event.pointerType === "mouse";
    if (shoots() && mouse) { aim = { id: event.pointerId, x: event.clientX * ratio, y: event.clientY * ratio, down: true }; return; }
    if (pilots()) { if (!stick) stick = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0 }; return; }
    if (shoots()) { const s = S.ship; aim = { id: event.pointerId, finger: true, down: true, sx: event.clientX, sy: event.clientY, a: Math.atan2(event.clientY * ratio / scale + cam.y - s.y, event.clientX * ratio / scale + cam.x - s.x) }; } // tap a target, or drag to aim
  });
  canvas.addEventListener("pointermove", (event) => {
    if (stick && stick.id === event.pointerId) { stick.dx = event.clientX - stick.x; stick.dy = event.clientY - stick.y; }
    if (!aim || aim.id !== event.pointerId) return;
    const ratio = canvas.width / canvas.clientWidth;
    if (aim.finger) { const dx = event.clientX - aim.sx; const dy = event.clientY - aim.sy; if (Math.hypot(dx, dy) > 14) aim.a = Math.atan2(dy, dx); } else { aim.x = event.clientX * ratio; aim.y = event.clientY * ratio; }
  });
  ["pointerup", "pointercancel"].forEach((name) => canvas.addEventListener(name, (event) => {
    if (stick && stick.id === event.pointerId) stick = null;
    if (aim && aim.id === event.pointerId) aim = null;
  }));
  $("flight-fire").addEventListener("pointerdown", (event) => { event.preventDefault(); firing = true; });
  ["pointerup", "pointercancel", "pointerleave"].forEach((name) => $("flight-fire").addEventListener(name, () => { firing = false; }));
  $("flight-bomb").addEventListener("pointerdown", (event) => { event.preventDefault(); fire(true); });
  $("flight-boost").addEventListener("pointerdown", (event) => { event.preventDefault(); boost(); });
  function trade() { if (!S || S.crew.length < 2) return; if (iAmCaptain()) swap(); else say("swap"); }
  function launch() { if (iAmCaptain() && S.stage === "wait") go("launch"); }
  $("flight-swap").addEventListener("click", (event) => { event.currentTarget.blur(); trade(); });
  $("flight-go").addEventListener("click", launch);
  $("flight-leave").addEventListener("click", leave);
  $("flight-done").addEventListener("click", leave);
  $("flight-wings").addEventListener("click", () => { leave(); env.shop(); });
  $("flight-again").addEventListener("click", () => { // the same crew, a new flight
    if (!iAmCaptain()) return;
    const { crew, id, epoch, jump } = S;
    S = fresh();
    Object.assign(S, { crew, id, epoch: epoch + 1, jump: jump + 1 });
    go("launch");
  });

  // A new flight pays again.
  const again = changed;
  changed = () => { if (S && S.stage === "launch") { paid = false; me.hull = undefined; me.coins = 0; me.loot = 0; me.gems = undefined; } again(); };

  return {
    load, begin, join, leave, receive, launch, step,
    get open() { return !$("flight").hidden; },
    get aboard() { return aboard; },
    get state() { return S; },
    go: (stage) => { if (iAmCaptain()) go(stage); }, // for trying things out
    // a friend's flight you could still join
    get call() { return S && !aboard && performance.now() - heard < 3500 && S.crew.length < FLIGHT.crew && !["home", "done"].includes(S.stage) ? S : null; },
    away: (id) => Boolean(S && S.crew.includes(id) && (aboard || performance.now() - heard < 5000)),
    get gone() { return Boolean(S && S.stage !== "wait" && (aboard || performance.now() - heard < 5000)); },
  };
}
