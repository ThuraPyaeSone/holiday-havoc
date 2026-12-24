// Levels, battle pets, and the big boss of the season with its loot.
// Nothing here counts in the arena: there everybody is equally strong.
const LEVELS = {
  most: 100,
  need: (level) => 40 + level * 25, // experience for the next level
  hits: (level) => 1 + (level - 1) * 0.1, // how much harder you hit
  share: 0.35, // of the coins you earn also counts as experience
  cap: 1500, // at most, in one go
};
const BOOKS = {
  book0: { name: "Thin book", price: 100, xp: 80, icon: "xp0" },
  book1: { name: "Good book", price: 500, xp: 450, icon: "xp1" },
  book2: { name: "Thick book", price: 2000, xp: 2000, icon: "xp2" },
  book3: { name: "Golden book", price: 8000, xp: 9000, icon: "xp3" },
};
// hit: damage of one blow, every: seconds, reach: how far away it can stand
const GUARDS = {
  // pet: these are pets from shop.js who fight as well, next to the battle pet you take along
  arcticfox: { pet: true, name: "Arctic fox", hit: 11, every: 0.8, reach: 130, far: 78, slow: 1.4, zap: "190,235,255", how: "Its snowballs freeze monsters" },
  ninetail: { pet: true, name: "Nine-tailed fox", hit: 28, every: 1.4, reach: 160, blast: 95, far: 88, mouth: 13, zap: "255,120,180", how: "Pink fox fire that burns everything around its target" },
  moontail: { pet: true, name: "Midnight nine-tail", hit: 34, every: 1.4, reach: 165, blast: 100, far: 88, mouth: 13, zap: "110,235,255", how: "Blue fox fire, stronger and wider" },
  goldtail: { pet: true, name: "Shiny golden nine-tail", hit: 44, every: 1.4, reach: 170, blast: 110, far: 88, mouth: 13, zap: "255,200,80", how: "Golden fox fire, the strongest of all foxes" },
  kinglion: { pet: true, name: "Shiny lion king", hit: 58, every: 1.1, reach: 170, blast: 105, far: 88, mouth: 16, zap: "255,190,60", how: "A golden roar that hits everything around its target" },
  gemdrake: { pet: true, name: "Shiny crystal dragon", hit: 80, every: 1.5, reach: 180, blast: 130, far: 92, mouth: 18, zap: "140,255,240", how: "Crystal fire, and nothing burns brighter" },
  thornhog: { art: "thistle", name: "Thornhog", price: 400, hit: 6, every: 0.9, reach: 30, zap: "120,240,160", how: "Rolls right in" },
  icecub: { art: "frost", name: "Ice cub", price: 800, hit: 7, every: 1.1, reach: 32, slow: 1.4, zap: "170,225,255", how: "Its paws freeze monsters" },
  stormowl: { art: "storm", name: "Storm owl", price: 1300, hit: 8, every: 0.9, reach: 150, floats: 16, zap: "255,220,90", how: "Lightning from far away" },
  castlet: { art: "golem", name: "Castlet", price: 1800, hit: 17, every: 1.6, reach: 34, zap: "150,255,190", how: "Slow, but what a punch" },
  flametail: { art: "ember", name: "Flametail", price: 2600, hit: 13, every: 0.9, reach: 135, zap: "255,140,60", how: "Throws fire" },
  moontiger: { art: "moon", name: "Moon tiger", price: 4500, hit: 16, every: 0.65, reach: 34, zap: "205,170,255", how: "The fastest claws there are" },
  skydragon: { name: "Sky dragon", price: 0, wheel: true, hit: 60, every: 1.8, reach: 170, floats: 46, blast: 135, far: 140, zap: "120,255,200", how: "Breathes fire over everything around its target" },
  calico: { pet: true, name: "Calico cat", hit: 8, every: 0.7, reach: 32, zap: "255,190,120", how: "Quick claws" },
  ginger: { pet: true, name: "Ginger tabby", hit: 13, every: 1.2, reach: 32, zap: "255,170,80", how: "A lazy but heavy paw" },
  tuxedo: { pet: true, name: "Tuxedo cat", hit: 8, every: 0.6, reach: 32, zap: "220,220,255", how: "Fights with style" },
  siamese: { pet: true, name: "Siamese cat", hit: 9, every: 0.8, reach: 140, zap: "120,200,255", how: "Its blue eyes shoot light" },
  midnight: { pet: true, name: "Midnight cat", hit: 7, every: 0.42, reach: 34, zap: "190,140,255", how: "Very fast claws out of the dark" },
  foldy: { pet: true, name: "Fold-eared cat", hit: 9, every: 0.8, reach: 32, slow: 1.4, zap: "200,215,235", how: "So cute that monsters slow down" },
  ragdoll: { pet: true, name: "Ragdoll cat", hit: 10, every: 0.9, reach: 32, heals: 2, zap: "255,200,225", how: "Every hit heals you a little" },
  saber: { art: "saber", name: "Shiny saber dog", price: 10000, shiny: "255,130,200", hit: 22, every: 0.42, reach: 40, sword: true, zap: "255,110,190", how: "A sword of light, and very quick paws" },
  gunner: { art: "gunner", name: "Shiny gunner cat", price: 14000, shiny: "255,220,110", hit: 12, every: 0.24, reach: 215, bullets: true, zap: "255,220,90", how: "A toy machine gun that never stops, from far away" },
  skywhale: { name: "Star whale", price: 0, wheel: true, hit: 50, every: 2, reach: 170, floats: 60, blast: 165, wave: true, heals: 3, far: 150, zap: "150,220,255", how: "A wave of starlight that hits everything and heals you" },
};
const BOSSES = {
  spring: { name: "Croakbloom", tint: "255,130,190", hues: ["#ffa4c8", "#ffdcea", "#76bc62", "#fff"], loot: ["blossomguard", "bloomblade"] },
  summer: { name: "Solmane", tint: "255,150,40", hues: ["#ffba34", "#ff6030", "#ffee96", "#fff"], loot: ["sunmane", "sunflare"] },
  autumn: { name: "Gourdjaw", tint: "255,140,50", hues: ["#f69030", "#ffc870", "#8268b8", "#d46030"], loot: ["gourdcloak", "gourdscythe"] },
  winter: { name: "Glacierhorn", tint: "120,205,255", hues: ["#98d6f6", "#fff", "#68b0ff", "#d6e4f8"], loot: ["frostplate", "glacierhammer"] },
  doom: { name: "Rottmaw", tint: "150,246,64", hues: ["#96f640", "#e2ffa0", "#a83a3a", "#94c262"], loot: ["doomplate", "plaguesaw"] },
};
// What they do lasts as long as you wear them, but not in the arena.
const BOSSWEAR = {
  blossomguard: { name: "Blossom guard", drop: "spring", glow: "255,130,190", sparks: ["#ffa4c8", "#fff", "#76e08a"], how: "Heals you all the time" },
  sunmane: { name: "Sun mane armour", drop: "summer", glow: "255,170,50", sparks: ["#ffee96", "#ff8a3a", "#fff"], how: "You hit 25% harder" },
  gourdcloak: { name: "Gourd cloak", drop: "autumn", glow: "255,140,50", sparks: ["#ffc870", "#a88ae0", "#fff"], how: "Monsters drop 50% more coins" },
  frostplate: { name: "Glacier plate", drop: "winter", glow: "120,205,255", sparks: ["#d6f0ff", "#68b0ff", "#fff"], how: "You take 35% less damage" },
  doomplate: { name: "Doom plate", drop: "doom", glow: "150,246,64", sparks: ["#96f640", "#ff6a3a", "#fff"], how: "Every monster you beat heals you, and you hit 15% harder" },
};
const BOSSARMS = {
  bloomblade: { name: "Bloom blade", drop: "spring", glow: "255,130,190", hues: [330, 120], how: "Every hit gives you health" },
  sunflare: { name: "Sunflare", drop: "summer", glow: "255,150,40", hues: [45, 15], how: "Burns: 40% more damage" },
  gourdscythe: { name: "Gourd scythe", drop: "autumn", glow: "255,150,50", hues: [30, 270], how: "Also hits the monsters nearby" },
  glacierhammer: { name: "Glacier hammer", drop: "winter", glow: "120,205,255", hues: [200, 220], how: "Freezes, and hits 15% harder" },
  plaguesaw: { name: "Plague saw", drop: "doom", glow: "150,246,64", hues: [100, 20], how: "Bites deep: 50% more damage" },
};
const TROPHIES = { ...BOSSWEAR, ...BOSSARMS };
// Where a boss walks around: the middle, and how far it goes from there.
const BOSSLAND = { town: { x: 600, y: 772, w: 200, h: 44, name: "in town" }, lake: { x: 560, y: 680, w: 220, h: 34, name: "at the lake" } };
const BOSSTIME = { first: 6, again: 75, stays: 300 };

// One player runs the boss (whoever is first on its map) and sends it to the others. Every
// device works out for itself whether you stood in the way of an attack.
// env: me, myId(), all() ids, on(place) people there with an id, season(), online(), send, play(name, loud),
//      tip, calm(), spray, picture(path), strike(damage, kx, ky), dodges(), standing(), shake(s),
//      levelOf(id), nameOf(id), won(news), changed()
function makeBoss(env) {
  let b = null;
  let on = false;
  let wait = 0;
  let next = "town";
  let stamp = 0;
  let sent = 0;
  let heard = 0;
  let clock = 0;
  let known = 1;
  let casts = [];
  let bits = [];
  let falling = null; // a beaten boss fades away
  const cap = (v, low, high) => Math.max(low, Math.min(high, Number(v) || 0));
  const flat = 0.62; // circles on the ground look like this
  const ids = () => env.all().slice().sort();
  const runner = () => { const here = b ? env.on(b.place).map((p) => p.id).sort() : []; return here[0] || ids()[0]; };
  const mine = () => runner() === env.myId();
  const near = () => (b && b.place === env.me.place ? b : null);

  function body(x, y, more) {
    return { mob: true, boss: true, heavy: true, girth: 58, dead: false, cd: [9, 9, 9], shield: 0, slow: 0, flash: 0, swing: 0, aiming: 0, kx: 0, ky: 0, quiet: 0, dir: [1, 0], busy: 0, dash: null, face: 1, x, y, tx: x, ty: y, moving: false, raise: 0, age: 0, ...more };
  }
  function spawn() {
    const zone = BOSSLAND[next];
    const people = env.all();
    const strong = people.reduce((sum, id) => sum + LEVELS.hits(env.levelOf(id)), 0) / people.length;
    const max = Math.round(800 * (1 + 0.75 * (people.length - 1)) * strong ** 0.8 * DANGER.boss(env.danger()));
    b = body(zone.x, zone.y, { id: Math.floor(Math.random() * 1e9), tier: env.danger(), season: env.season(), place: next, max, hp: max, hurt: {}, left: BOSSTIME.stays, next: 3 });
    next = next === "town" ? "lake" : "town";
    casts = [];
    share(true);
    hello();
  }
  function hello() {
    env.tip(BOSSES[b.season].name + " is " + BOSSLAND[b.place].name + "!");
    env.play("roar", near() ? 0.9 : 0.35);
    if (near()) { env.shake(1); for (let i = 0; i < 3; i += 1) env.spray(b.x + (i - 1) * 60, b.y - 50, 40, BOSSES[b.season].hues, 260, "star"); }
    env.changed();
  }
  function share(now) {
    stamp += 1;
    sent = clock;
    if (!env.online()) return;
    env.send({ k: "boss", n: stamp, on, w: Math.round(wait), at: next, b: b && [b.id, b.season, b.place, b.max, Math.ceil(b.hp), Math.round(b.x), Math.round(b.y), b.face, b.moving ? 1 : 0, Math.round(b.left), Object.entries(b.hurt).map(([id, d]) => [id, Math.round(d)]), b.tier] });
  }
  function toggle() {
    on = !on;
    if (on && !b) { wait = BOSSTIME.first; if (BOSSLAND[env.me.place]) next = env.me.place; }
    stamp += 10;
    share(true);
    env.play(on ? "chest" : "back", 0.7);
    if (on && !b) env.tip("Boo-o-ong! Something big heard that...");
    env.changed();
  }

  // ---------- attacks ----------
  function cast(kind, points, extra = {}) {
    const one = { kind, points, t: 0, wait: 1.2, done: false, ...extra };
    casts.push(one);
    if (near()) env.play("grunt", 0.6);
    return one;
  }
  function order(kind, points, wait1) { // the runner decides, everybody plays it
    cast(kind, points, { wait: wait1 });
    if (env.online()) env.send({ k: "bosscast", id: b.id, a: kind, p: points.map((v) => v.map((n) => Math.round(n * 100) / 100)), w: wait1 });
  }
  function choose(people) {
    const angry = b.hp < b.max * 0.5;
    const quick = angry ? 0.8 : 1;
    const aim = people[Math.floor(Math.random() * people.length)];
    const far = Math.hypot(aim.x - b.x, (aim.y - b.y) / flat);
    const kinds = ["rain", "beams", "ring", far < 170 ? "slam" : "charge", ...(angry ? ["rain", "beams"] : [])].filter((k) => k !== b.last);
    const kind = b.last = kinds[Math.floor(Math.random() * kinds.length)];
    if (kind === "rain") {
      const list = people.slice(0, 4).map((p) => [p.x + (p.moving ? p.face * 40 : 0), p.y]);
      while (list.length < (angry ? 8 : 5)) { const a = Math.random() * 6.28; const r = 60 + Math.random() * 120; list.push([aim.x + Math.cos(a) * r, aim.y + Math.sin(a) * r * 0.8]); }
      order("rain", list, 1.25 * quick);
    } else if (kind === "beams") {
      const many = angry ? 7 : 5;
      const turn = Math.atan2((aim.y - b.y) / flat, aim.x - b.x);
      order("beams", [[b.x, b.y - 20], ...Array.from({ length: many }, (_, i) => [turn + i * 6.283 / many])], 1.35 * quick);
    } else if (kind === "ring") order("ring", [[b.x, b.y]], 1.1 * quick);
    else if (kind === "slam") order("slam", [[b.x, b.y]], 1.3 * quick);
    else {
      const zone = BOSSLAND[b.place];
      const to = [cap(aim.x, zone.x - zone.w, zone.x + zone.w), cap(aim.y, zone.y - zone.h, zone.y + zone.h)];
      order("charge", [[b.x, b.y], to], 1.15 * quick);
    }
    b.raise = 1.3 * quick;
    b.next = (angry ? 2 : 2.7) + Math.random() * 0.7;
  }
  const inside = (x, y, r) => Math.hypot(env.me.x - x, (env.me.y - y) / flat) < r;
  function touch(damage, x, y) {
    if (!env.standing() || env.dodges()) return;
    const far = Math.hypot(env.me.x - x, env.me.y - y) || 1;
    env.strike(damage * DANGER.blow(b ? b.tier : 1), (env.me.x - x) / far * 220, (env.me.y - y) / far * 220);
  }
  function land(s) { // the moment an attack hits
    const hues = BOSSES[b ? b.season : "spring"].hues;
    env.shake(0.45);
    env.play(s.kind === "rain" ? "hit" : "boom", 0.6);
    if (s.kind === "rain") s.points.forEach(([x, y]) => { env.spray(x, y - 6, 16, hues, 210, "star"); if (!s.hit && inside(x, y, 46)) { s.hit = true; touch(34, x, y); } });
    if (s.kind === "slam") { const [x, y] = s.points[0]; for (let i = 0; i < 10; i += 1) env.spray(x + Math.cos(i * 0.63) * 100, y + Math.sin(i * 0.63) * 62, 7, hues, 200, "star"); if (inside(x, y, 140)) touch(48, x, y); }
    if (s.kind === "beams") {
      const [x, y] = s.points[0];
      const mx = env.me.x - x; const my = (env.me.y - 8 - y) / flat;
      if (s.points.slice(1).some(([a]) => { const along = mx * Math.cos(a) + my * Math.sin(a); return along > 0 && along < 320 && Math.abs(my * Math.cos(a) - mx * Math.sin(a)) < 26; })) touch(38, x, y);
    }
    if (s.kind === "charge") {
      const [[x, y], [x2, y2]] = s.points;
      const dx = x2 - x; const dy = (y2 - y) / flat; const long = dx * dx + dy * dy || 1;
      const k = cap(((env.me.x - x) * dx + (env.me.y - y) / flat * dy) / long, 0, 1);
      if (Math.hypot(env.me.x - x - dx * k, (env.me.y - y) / flat - dy * k) < 62) touch(44, x + dx * k, y + dy * k * flat);
      if (b) Object.assign(b, { go: [x, y, x2, y2, 0], face: x2 >= x ? 1 : -1 });
    }
  }
  function stepCasts(dt) {
    casts = casts.filter((s) => {
      const was = s.t;
      s.t += dt;
      if (was < s.wait && s.t >= s.wait) land(s);
      if (s.kind === "ring" && s.t > s.wait && !s.hit) {
        const r = (s.t - s.wait) * 210;
        const mine1 = Math.hypot(env.me.x - s.points[0][0], (env.me.y - s.points[0][1]) / flat);
        if (Math.abs(mine1 - r) < 13 && r < 340) { if (env.standing() && !env.dodges()) { s.hit = true; touch(32, ...s.points[0]); } }
      }
      return s.t < s.wait + (s.kind === "ring" ? 1.65 : 0.45);
    });
  }

  // ---------- what happens ----------
  function step(dt) {
    clock += dt;
    bits = bits.filter((p) => (p.life -= dt) > 0);
    if (falling && (falling.t += dt) > 2) falling = null;
    if (on && !b) wait = Math.max(0, wait - dt);
    const lead = mine();
    const crowd = env.all().length;
    if (crowd > known && (on || b) && stamp) share(); // somebody new has to hear about it
    known = crowd;
    if (!b) {
      casts = [];
      if (on && lead && wait <= 0) spawn();
      else if (on && ((lead && clock - sent > 2.5) || (!lead && clock - heard > 5 && clock - sent > 5))) share();
      return;
    }
    b.age += dt;
    b.left -= dt;
    b.flash = Math.max(0, b.flash - dt);
    b.raise = Math.max(0, b.raise - dt);
    if (b.place === env.me.place) stepCasts(dt); else casts = [];
    if (b.go) { // running over the marked lane
      const g = b.go; g[4] = Math.min(1, g[4] + dt / 0.42);
      b.x = b.tx = g[0] + (g[2] - g[0]) * g[4]; b.y = b.ty = g[1] + (g[3] - g[1]) * g[4]; b.moving = true;
      if (g[4] >= 1) b.go = null;
    } else if (!lead) { b.x += (b.tx - b.x) * Math.min(1, dt * 8); b.y += (b.ty - b.y) * Math.min(1, dt * 8); }
    if (!lead) { if (clock - heard > 4 && clock - sent > 3) share(); return; }
    const people = env.on(b.place).filter((p) => !p.dead);
    if (!b.go) {
      const goal = people.slice().sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0];
      const zone = BOSSLAND[b.place];
      b.moving = false;
      if (goal && !b.raise) {
        const dx = cap(goal.x, zone.x - zone.w, zone.x + zone.w) - b.x; const dy = cap(goal.y - 4, zone.y - zone.h, zone.y + zone.h) - b.y;
        const far = Math.hypot(dx, dy);
        if (far > 74) { b.x += dx / far * 42 * dt; b.y += dy / far * 42 * dt; b.moving = true; }
        if (Math.abs(dx) > 12) b.face = dx > 0 ? 1 : -1;
      }
    }
    if (people.length) { b.next -= dt; if (b.next <= 0 && b.age > 2.4) choose(people); }
    if (b.left <= 0) { if (env.online()) env.send({ k: "bossgone", id: b.id }); gone(); return; }
    if (clock - sent > (env.on(b.place).length > 1 ? 0.12 : 1.5)) share();
  }
  function gone() {
    env.tip(BOSSES[b.season].name + " got bored and walked away.");
    b = null; casts = []; wait = BOSSTIME.again; stamp += 5;
    env.changed();
  }
  // somebody hits it: my own hits come from here, the others' by message
  function hit(damage, from = env.myId(), potion = false) { // with the invincible potion one hit is enough
    if (!b || b.age < 1) return;
    damage = potion ? b.hp : cap(damage, 0, 600);
    if (from === env.myId()) b.flash = 0.16;
    if (!mine()) { if (from === env.myId()) { b.hp = Math.max(1, b.hp - damage); env.send({ k: "bosshit", id: b.id, d: Math.round(damage * 10) / 10, ...(potion ? { p: 1 } : {}) }); } return; }
    const real = Math.min(b.hp, damage);
    b.hurt[from] = (b.hurt[from] || 0) + real;
    b.hp -= real;
    if (b.hp > 0.5) return;
    const news = { k: "bosswon", id: b.id, season: b.season, tier: b.tier, hurt: Object.entries(b.hurt).map(([id, d]) => [id, Math.round(d)]) };
    if (env.online()) env.send(news);
    win(news);
  }
  function win(news) {
    falling = { ...b, t: 0 };
    if (near()) { for (let i = 0; i < 6; i += 1) env.spray(b.x + (Math.random() - 0.5) * 140, b.y - 30 - Math.random() * 90, 40, BOSSES[b.season].hues, 320, "star"); env.shake(1.2); }
    env.play("roar", 0.8); env.play("boom", 0.8);
    b = null; casts = []; wait = BOSSTIME.again; stamp += 5;
    env.changed();
    env.won(news);
  }
  function receive(data, from) {
    if (data.k === "boss" && Number.isFinite(data.n)) {
      if (mine() ? data.n <= stamp : data.n < stamp - 20) return;
      heard = clock;
      stamp = data.n;
      const was = on;
      on = data.on === true; wait = cap(data.w, 0, 600); next = BOSSLAND[data.at] ? data.at : "town";
      if (on && !was && !data.b) env.tip(env.nameOf(from) + " rang the boss gong!");
      if (!Array.isArray(data.b)) { if (b) { b = null; casts = []; } env.changed(); return; }
      const [id, season, place, max, hp, x, y, face, moving, left, hurt, tier] = data.b;
      if (!BOSSES[season] || !BOSSLAND[place] || ![id, x, y].every(Number.isFinite)) return;
      const fresh = !b || b.id !== id;
      if (fresh) b = body(x, y, { id, tier: DANGER.cap(tier), season, place, hurt: {}, next: 3, age: hp < max ? 3 : 0 });
      if (!fresh && hp < b.hp - 1) b.flash = Math.max(b.flash, 0.1);
      Object.assign(b, { max: cap(max, 1, 5e6), hp: cap(hp, 0, 5e6), tx: x, ty: y, face: face === -1 ? -1 : 1, moving: moving === 1, left: cap(left, 1, 999) });
      if (Array.isArray(hurt)) b.hurt = Object.fromEntries(hurt.slice(0, 8).filter((v) => Array.isArray(v) && typeof v[0] === "string").map(([who, d]) => [who, cap(d, 0, 5e6)]));
      if (fresh) hello(); else if (was !== on) env.changed();
      return;
    }
    if (!b || data.id !== b.id) return;
    if (data.k === "bosscast" && ["rain", "beams", "ring", "slam", "charge"].includes(data.a) && Array.isArray(data.p) && data.p.length <= 9 && data.p.length && data.p.every((v) => Array.isArray(v) && v.length <= 2 && v.every(Number.isFinite))) {
      if (near() && data.p[0].length === 2 && (data.a !== "charge" || (data.p[1] || []).length === 2)) { b.raise = 1.2; cast(data.a, data.p, { wait: cap(data.w, 0.6, 2) }); }
    }
    if (data.k === "bosshit" && mine() && env.all().includes(from)) hit(data.d, from, data.p === 1 && env.mighty(from));
    if (data.k === "bossgone") gone();
    if (data.k === "bosswon" && Array.isArray(data.hurt)) win({ ...data, season: b.season, tier: b.tier, hurt: data.hurt.slice(0, 8).filter((v) => Array.isArray(v)).map(([who, d]) => [String(who), cap(d, 0, 5e6)]) });
  }

  // ---------- drawing ----------
  function drawUnder(c) { // marks on the ground: get out of there
    const boss1 = near();
    if (!boss1) return;
    const { tint } = BOSSES[boss1.season];
    const pulse = env.calm() ? 0.5 : 0.5 + 0.5 * Math.sin(clock * 16);
    const zone = (k) => { c.fillStyle = `rgba(226,40,60,${0.16 + 0.2 * k})`; c.strokeStyle = `rgba(255,${120 + 100 * pulse | 0},90,.95)`; c.lineWidth = 2.5; };
    const oval = (x, y, r, k) => { zone(k); c.beginPath(); c.ellipse(x, y, r, r * flat, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = "rgba(255,70,60,.36)"; c.beginPath(); c.ellipse(x, y, r * k, r * k * flat, 0, 0, 7); c.fill(); };
    const lane = (x, y, x2, y2, wide, k, bright) => {
      const dx = x2 - x; const dy = (y2 - y) / flat; const long = Math.hypot(dx, dy) || 1; const nx = -dy / long * wide; const ny = dx / long * wide;
      const path = (m) => { c.beginPath(); [[0, 1], [m, 1], [m, -1], [0, -1]].forEach(([a, s], i) => { c[i ? "lineTo" : "moveTo"](x + dx * a + nx * s, y + (dy * a + ny * s) * flat); }); c.closePath(); };
      if (bright) { path(1); c.fillStyle = `rgba(${tint},${bright})`; c.fill(); return; }
      zone(k); path(1); c.fill(); c.stroke(); path(k); c.fillStyle = "rgba(255,70,60,.36)"; c.fill();
    };
    casts.forEach((s) => {
      const k = Math.min(1, s.t / s.wait);
      const after = Math.max(0, 1 - (s.t - s.wait) / 0.45);
      const live = s.t < s.wait;
      if (s.kind === "rain" && live) s.points.forEach(([x, y]) => oval(x, y, 46, k));
      if (s.kind === "slam") { if (live) oval(...s.points[0], 140, k); else { c.fillStyle = `rgba(${tint},${after * 0.7})`; c.beginPath(); c.ellipse(...s.points[0], 140, 140 * flat, 0, 0, 7); c.fill(); } }
      if (s.kind === "beams") { const [x, y] = s.points[0]; s.points.slice(1).forEach(([a]) => lane(x, y, x + Math.cos(a) * 320, y + Math.sin(a) * 320 * flat, 24, k, live ? 0 : after)); }
      if (s.kind === "charge" && live) lane(...s.points[0], ...s.points[1], 58, k);
      if (s.kind === "ring") {
        const [x, y] = s.points[0];
        if (live) { zone(k); c.beginPath(); c.ellipse(x, y, 70 * k, 70 * k * flat, 0, 0, 7); c.stroke(); return; }
        const r = (s.t - s.wait) * 210;
        [[13, 0.4], [7, 0.75], [2.5, 1]].forEach(([wide, alpha]) => { c.strokeStyle = wide < 3 ? `rgba(255,255,255,${alpha})` : `rgba(${tint},${alpha})`; c.lineWidth = wide * 2; c.beginPath(); c.ellipse(x, y, r, r * flat, 0, 0, 7); c.stroke(); });
      }
    });
  }
  function drawOver(c) { // what comes down from the sky
    const boss1 = near();
    if (!boss1) return;
    const { tint, hues } = BOSSES[boss1.season];
    casts.forEach((s) => {
      if (s.kind === "rain" && s.t < s.wait) s.points.forEach(([x, y], i) => {
        const up = (1 - Math.min(1, s.t / s.wait)) * 330 + 8;
        const light = c.createRadialGradient(x, y - up, 2, x, y - up, 24);
        light.addColorStop(0, `rgba(${tint},.95)`); light.addColorStop(1, `rgba(${tint},0)`);
        c.fillStyle = light; c.fillRect(x - 24, y - up - 24, 48, 48);
        for (let j = 1; j < 5; j += 1) { c.fillStyle = hues[j % hues.length]; c.globalAlpha = 1 - j * 0.2; c.fillRect(x - 5 + j, y - up - 10 - j * 11, 10 - j * 2, 10 - j * 2); }
        c.globalAlpha = 1;
        c.fillStyle = "#2d1b3e"; c.fillRect(x - 11, y - up - 7, 22, 14); c.fillRect(x - 7, y - up - 11, 14, 22);
        c.fillStyle = hues[i % 2]; c.fillRect(x - 9, y - up - 6, 18, 12); c.fillRect(x - 6, y - up - 9, 12, 18);
        c.fillStyle = "#fff"; c.fillRect(x - 5, y - up - 6, 5, 4);
      });
      if (s.kind === "beams" && s.t > s.wait) { // light shoots up along the lines
        const [x, y] = s.points[0]; const k = Math.max(0, 1 - (s.t - s.wait) / 0.45);
        s.points.slice(1).forEach(([a]) => { for (let r = 60; r < 320; r += 26) { const h = 46 * k * (0.6 + 0.4 * Math.sin(r + clock * 30)); c.fillStyle = `rgba(${tint},${0.8 * k})`; c.fillRect(x + Math.cos(a) * r - 6, y + Math.sin(a) * r * flat - h, 12, h); c.fillStyle = `rgba(255,255,255,${0.8 * k})`; c.fillRect(x + Math.cos(a) * r - 2, y + Math.sin(a) * r * flat - h, 4, h); } });
      }
    });
  }
  function drawBody(c, o, fade = 1) {
    const quiet = env.calm();
    const { tint, hues } = BOSSES[o.season];
    const x = Math.round(o.x); const y = Math.round(o.y);
    const pose = o.raise > 0 ? 2 : o.moving && !quiet ? Math.floor(clock * 5) % 2 : 0;
    const image = env.picture("boss/" + o.season + pose);
    const drop = o.age < 0.6 && !quiet && fade === 1 ? (1 - o.age / 0.6) ** 2 * 420 : 0;
    c.save();
    c.globalAlpha = fade;
    c.fillStyle = "rgba(30,16,46,.38)"; c.beginPath(); c.ellipse(x, y - 3, 92, 20, 0, 0, 7); c.fill();
    const angry = o.hp < o.max * 0.5;
    const r = 130 + (quiet ? 0 : Math.sin(clock * 3) * 8);
    const light = c.createRadialGradient(x, y - 80 - drop, 20, x, y - 80 - drop, r);
    light.addColorStop(0, `rgba(${angry ? "255,60,50" : tint},${angry ? 0.6 : 0.42})`); light.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = light; c.fillRect(x - r, y - 80 - drop - r, r * 2, r * 2);
    c.translate(x, y - drop);
    const breath = quiet ? 1 : 1 + Math.sin(clock * 3) * 0.018;
    c.scale(o.face * (2 - breath) * 1.08, breath * 1.08 * (fade < 1 ? 0.5 + fade / 2 : 1));
    if (image.complete && image.naturalWidth) {
      c.drawImage(image, -118, -186);
      if (o.flash > 0 || fade < 1) { c.globalCompositeOperation = "lighter"; c.globalAlpha = fade * (fade < 1 ? 1 - fade : 0.55); c.drawImage(image, -118, -186); }
    }
    c.restore();
    if (quiet || fade < 1) return;
    for (let i = 0; i < 14; i += 1) { // petals, embers, leaves or snow around it
      const a = clock * 0.9 + i * 0.449 * 2; const q = 96 + 16 * Math.sin(i * 2.7 + clock);
      if (Math.sin(a) < 0 && i % 2) continue;
      c.fillStyle = hues[i % hues.length]; const size = 3 + i % 3;
      c.fillRect(Math.round(x + Math.cos(a) * q), Math.round(y - 70 + Math.sin(a) * 40 - Math.sin(clock * 2 + i) * 24), size, size);
    }
  }
  function things(list, c) {
    if (near()) list.push({ y: b.y - 6, draw: () => drawBody(c, b) });
    if (falling && falling.place === env.me.place) list.push({ y: falling.y, draw: () => drawBody(c, falling, Math.max(0, 1 - falling.t / 1.6)) });
  }
  Object.keys(BOSSES).forEach((s) => [0, 1, 2].forEach((p) => { if (s === env.season()) env.picture("boss/" + s + p); }));

  return { step, hit, toggle, receive, drawUnder, drawOver, things, near, get foe() { const o = near(); return o && o.age > 1 ? o : null; }, get now() { return b; }, get on() { return on; }, get wait() { return wait; }, get casts() { return casts; }, get mine() { return mine(); } };
}

// ---------- battle pets ----------
// They follow you, and run at whatever you could fight. Only your own device counts their hits.
// env: foes(owner) near them, hit(foe, damage, slow), play(name, foe), picture, calm(), owns(id)
// Small stars that light up one after the other around something shiny.
function glitter(c, x, y, r, tint, t) {
  c.save();
  const light = c.createRadialGradient(x, y, 2, x, y, r * 1.2); light.addColorStop(0, `rgba(${tint},.38)`); light.addColorStop(1, `rgba(${tint},0)`);
  c.globalCompositeOperation = "lighter"; c.fillStyle = light; c.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); c.globalCompositeOperation = "source-over";
  for (let i = 0; i < 6; i += 1) {
    const on = Math.max(0, Math.sin(t * 4 + i * 2.1)); if (on < 0.25) continue;
    const step = Math.floor((t * 4 + i * 2.1) / 6.283); const a = i * 1.05 + step * 2.4; const px = Math.round(x + Math.cos(a) * r * 0.85); const py = Math.round(y + Math.sin(a) * r * 0.8); const s = Math.round(on * 5);
    c.fillStyle = `rgba(${tint},1)`; c.fillRect(px - s, py, s * 2 + 1, 1); c.fillRect(px, py - s, 1, s * 2 + 1); c.fillStyle = "#fff"; c.fillRect(px - 1, py - 1, 3, 3);
  }
  c.restore();
}

function makeGuards(env) {
  const list = new Map(); // player id -> their battle pet
  let zaps = [];
  let clock = 0;
  const spot = (kind, p) => (kind.far || 84) + (!kind.pet && p.pet ? 34 : 0); // behind the other pet, if there is one
  const row = (kind) => (kind.pet ? 3 : 20);
  function step(dt, owners) {
    clock += dt;
    zaps = zaps.filter((z) => (z.life -= dt) > 0);
    const seen = new Set();
    owners.forEach(([id, p]) => {
      const kind = GUARDS[p.guard];
      if (!kind) return;
      seen.add(id);
      let g = list.get(id);
      if (!g || g.place !== p.place) { g = { place: p.place, x: p.x - p.face * spot(kind, p), y: p.y - row(kind), face: p.face, trail: [], moving: false, cool: 0.5, lunge: 0 }; list.set(id, g); }
      g.kind = p.guard;
      g.hide = Boolean(p.inside);
      g.cool -= dt;
      g.lunge = Math.max(0, g.lunge - dt);
      const foe = g.hide || p.dead ? null : env.foes(p).filter((m) => Math.hypot(m.x - p.x, m.y - p.y) < 270 + (m.girth || 0)).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0];
      if (!foe) { stepPet(g, p, dt, spot(kind, p), row(kind), env.wall); return; }
      g.trail = []; g.side = 0;
      const away = foe.x >= p.x ? 1 : -1; const close = kind.reach <= 60; // paws and claws: on the far side of the monster, so that it doesn't cover you
      const far = Math.hypot(foe.x - g.x, foe.y - g.y) - (foe.girth || 0);
      if (close) petWalk(g, foe.x + away * ((foe.girth || 0) + kind.reach * 0.7), foe.y - 3, dt);
      else if (far > kind.reach || (g.moving && far > kind.reach * 0.85)) petWalk(g, foe.x, foe.y - 3, dt);
      else g.moving = false;
      if (!g.moving || far <= kind.reach) g.face = foe.x >= g.x ? 1 : -1;
      if (far > kind.reach + 6) return;
      if (g.cool > 0) return;
      g.cool = kind.every;
      g.lunge = 0.2;
      if (kind.heals && env.owns(id)) env.heal(kind.heals);
      zaps.push({ wave: kind.wave, bullets: kind.bullets, sword: kind.sword, turn: g.face, blast: kind.blast, full: kind.blast ? 0.6 : 0.22, x: g.x + (kind.blast ? g.face * (kind.mouth || 62) : 0), y: g.y - 20 - (kind.floats || 0), x2: foe.x, y2: foe.y - (foe.girth ? 60 : 16), life: kind.blast ? 0.6 : 0.22, tint: kind.zap, far: kind.reach > 60 });
      env.play(kind.wave ? "splash" : kind.blast ? "boom" : kind.bullets ? "pew" : kind.sword ? "saber" : kind.reach > 60 ? "laser" : "hit", foe);
      if (kind.blast) { // everybody close to the target gets it too
        env.spray(foe.x, foe.y - 20, 26, kind.wave ? ["#8fd0ff", "#ffe27a", "#ff9ad0", "#fff"] : ["#8ffce0", "#ffe27a", "#ff9a4a", "#fff"], 260, "star");
        if (env.owns(id)) env.foes(p).filter((m) => m === foe || Math.hypot(m.x - foe.x, (m.y - foe.y) * 1.3) < kind.blast + (m.girth || 0)).forEach((m) => env.hit(m, kind.hit, 0));
      } else if (env.owns(id)) env.hit(foe, kind.hit, kind.slow || 0);
    });
    [...list.keys()].forEach((id) => { if (!seen.has(id)) list.delete(id); });
  }
  function draw(c, g) {
    const kind = GUARDS[g.kind];
    const quiet = env.calm();
    if (kind.blast) {
      c.fillStyle = "rgba(45,27,62,.24)"; c.beginPath(); c.ellipse(Math.round(g.x), Math.round(g.y) - 1, 46, 7, 0, 0, 7); c.fill();
      if (kind.wave) { const t = quiet ? 0 : clock; return drawStarWhale(c, env.picture, g.x, g.y - kind.floats + Math.sin(t * 2) * 4, g.face, t || 0, { size: 0.72, tilt: g.lunge > 0 ? -0.15 : 0 }); }
      drawDragonPal(c, env.picture, Math.round(g.x), Math.round(g.y) - kind.floats, g.face, quiet ? 0 : clock, g.lunge > 0);
      return;
    }
    const image = env.picture("boss/guard_" + kind.art + (!quiet && (g.moving || kind.floats) ? Math.floor(clock * 9) % 2 : 0));
    const up = (kind.floats ? kind.floats + (quiet ? 0 : Math.sin(clock * 4) * 3) : 0) + (g.lunge > 0 && !quiet ? Math.sin(g.lunge / 0.2 * 3.14) * 14 : 0);
    const x = Math.round(g.x + (g.lunge > 0 ? g.face * Math.sin(g.lunge / 0.2 * 3.14) * 12 : 0)); const y = Math.round(g.y);
    c.fillStyle = "rgba(45,27,62,.28)"; c.beginPath(); c.ellipse(x, y - 1, 17, 4.5, 0, 0, 7); c.fill();
    if (!image.complete || !image.naturalWidth) return;
    c.save(); c.translate(x, y - Math.round(up)); const puff = quiet ? 1 : 1 + Math.sin(clock * (g.moving ? 9 : 2.8) + 1) * (g.moving ? 0.015 : 0.042); c.scale(g.face * (2 - puff), puff); c.drawImage(image, -36, -56); c.restore();
    if (kind.shiny) glitter(c, x, y - 30 - Math.round(up), 30, kind.shiny, quiet ? 0.6 : clock);
  }
  function drawOver(c) {
    zaps.forEach((z) => {
      const k = z.life / z.full;
      if (z.bullets) { // three little bullets on their way, and a flash at the barrel
        const a = Math.atan2(z.y2 - z.y, z.x2 - z.x); const mx = z.x + z.turn * 30; const my = z.y + 6;
        c.fillStyle = `rgba(255,240,150,${k})`; c.beginPath(); c.arc(mx, my, 7 * k + 2, 0, 7); c.fill();
        for (let i = 0; i < 3; i += 1) { const u = 1 - k + i * 0.16; if (u > 1) continue; c.save(); c.translate(mx + (z.x2 - mx) * u, my + (z.y2 - my) * u); c.rotate(a); c.fillStyle = "#2d1b3e"; c.fillRect(-8, -3, 16, 6); c.fillStyle = i % 2 ? "#ffe27a" : "#fff"; c.fillRect(-7, -2, 14, 4); c.restore(); }
        return;
      }
      if (z.sword) { // a bright half moon
        const from = z.turn > 0 ? -1.9 : Math.PI + 1.9; const to = from + z.turn * 2.9 * Math.min(1, (1 - k) * 2.4);
        [["255,110,190", 13], ["255,190,230", 7], ["255,255,255", 3]].forEach(([colour, wide]) => { c.strokeStyle = `rgba(${colour},${k})`; c.lineWidth = wide; c.beginPath(); c.arc(z.x2 - z.turn * 12, z.y2, 25, from, to, z.turn < 0); c.stroke(); });
        return;
      }
      if (z.wave) { // rings of water and stars
        const u = 1 - k;
        for (let i = 0; i < 3; i += 1) { const r = z.blast * Math.min(1, u * 1.5 - i * 0.16); if (r <= 4) continue; c.strokeStyle = `rgba(${i % 2 ? "255,255,255" : z.tint},${Math.min(1, k * 1.6)})`; c.lineWidth = 9 - i * 2; c.beginPath(); c.ellipse(z.x2, z.y2 + 12, r, r * 0.55, 0, 0, 7); c.stroke(); }
        for (let i = 0; i < 14; i += 1) { const a = i * 0.449; const r = z.blast * Math.min(1, u * 1.5); c.fillStyle = ["#fff", "#ffe27a", "#8fd0ff"][i % 3]; c.fillRect(Math.round(z.x2 + Math.cos(a) * r) - 2, Math.round(z.y2 + 12 + Math.sin(a) * r * 0.55 - Math.sin(u * 3.1) * 34) - 2, 5, 5); }
        return;
      }
      if (z.blast) { // a stream of fire, then a burning ring on the ground
        const go = Math.min(1, (1 - k) * 3.4); const burn = 1 - k;
        for (let i = 0; i < 12; i += 1) {
          const u = i / 11; if (u > go || burn > 0.75) continue;
          const r = 4 + u * 13; const wob = env.calm() ? 0 : Math.sin(clock * 30 + i * 2) * 4 * u;
          [[`rgba(${z.tint},.55)`, 1.5], ["rgba(255,190,70,.8)", 1], ["rgba(255,255,225,.95)", 0.5]].forEach(([colour, big]) => { c.fillStyle = colour; c.beginPath(); c.arc(z.x + (z.x2 - z.x) * u, z.y + (z.y2 - z.y) * u + wob, r * big * (1 - burn * 0.6), 0, 7); c.fill(); });
        }
        if (go < 1) return;
        const r = z.blast * Math.min(1, burn * 1.7); const a = Math.min(1, k * 1.8);
        const fire = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r); fire.addColorStop(0, `rgba(255,250,200,${0.7 * a})`); fire.addColorStop(0.55, `rgba(255,150,60,${0.5 * a})`); fire.addColorStop(1, `rgba(${z.tint},0)`);
        c.save(); c.translate(z.x2, z.y2 + 12); c.scale(1, 0.62); c.fillStyle = fire; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = `rgba(${z.tint},${a})`; c.lineWidth = 5 * a + 1; c.beginPath(); c.arc(0, 0, r * 0.94, 0, 7); c.stroke(); c.restore();
        return;
      }
      c.strokeStyle = `rgba(${z.tint},${k})`; c.lineWidth = 5 * k + 1;
      if (z.far) {
        c.beginPath(); c.moveTo(z.x, z.y);
        for (let i = 1; i < 6; i += 1) c.lineTo(z.x + (z.x2 - z.x) * i / 6 + Math.sin(i * 12 + z.x) * 8, z.y + (z.y2 - z.y) * i / 6 + Math.cos(i * 9 + z.y) * 8);
        c.lineTo(z.x2, z.y2); c.stroke(); c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = 2; c.stroke();
      } else for (let i = -1; i < 2; i += 1) { c.beginPath(); c.moveTo(z.x2 - 14 + i * 9, z.y2 - 15); c.lineTo(z.x2 + 4 + i * 9, z.y2 + 14); c.stroke(); } // claws
      const r = 26 * (1.4 - k);
      const light = c.createRadialGradient(z.x2, z.y2, 1, z.x2, z.y2, r); light.addColorStop(0, `rgba(${z.tint},${0.8 * k})`); light.addColorStop(1, `rgba(${z.tint},0)`);
      c.fillStyle = light; c.fillRect(z.x2 - r, z.y2 - r, r * 2, r * 2);
    });
  }
  return { step, draw, drawOver, list };
}
