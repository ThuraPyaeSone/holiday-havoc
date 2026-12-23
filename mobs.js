// Monsters that appear on the open maps, and the potion that helps you catch them.
// They never start a fight. Hit one and it hits back, beat it and it pays.
const MOBS = {
  goo: { name: "Goo", hp: 20, coins: [6, 10], bite: 7, speed: 46, often: 10 },
  cap: { name: "Grumpcap", hp: 32, coins: [10, 15], bite: 10, speed: 54, often: 7, only: "normal" },
  frost: { name: "Frostling", hp: 32, coins: [10, 15], bite: 10, speed: 54, often: 7, only: "xmas" },
  nian: { name: "Little Nian", hp: 34, coins: [12, 18], bite: 10, speed: 58, often: 8, only: "lunar" },
  boo: { name: "Boo Lantern", hp: 42, coins: [16, 24], bite: 13, speed: 64, often: 12, night: true, floats: 8 },
  gold: { name: "Golden Goo", hp: 30, coins: [45, 60], bite: 0, speed: 118, often: 1.2, shy: true },
  // only in the apocalypse. They come after you, and they pay a lot better.
  zom: { name: "Zombie", hp: 34, coins: [30, 42], bite: 9, speed: 48, often: 10, doom: true, hunts: 150 },
  zrun: { name: "Zombie runner", hp: 26, coins: [36, 50], bite: 7, speed: 92, often: 6, doom: true, hunts: 190 },
  brute: { name: "Zombie brute", hp: 110, coins: [95, 140], bite: 17, speed: 38, often: 2, doom: true, hunts: 130, tall: 24 },
  // wild animals in the hunting woods. flees: how close you can get. They are sold at the lodge.
  rabbit: { name: "Rabbit", hp: 9, bite: 0, speed: 112, often: 10, wild: 25, flees: 95 },
  pheasant: { name: "Pheasant", hp: 12, bite: 0, speed: 100, often: 8, wild: 38, flees: 105 },
  fox: { name: "Fox", hp: 22, bite: 0, speed: 118, often: 6, wild: 65, flees: 115 },
  deer: { name: "Deer", hp: 32, bite: 0, speed: 124, often: 6, wild: 95, flees: 135, tall: 46 },
  boar: { name: "Boar", hp: 52, bite: 12, speed: 84, often: 4, wild: 140, tall: 6 },
  bear: { name: "Bear", hp: 120, bite: 20, speed: 70, often: 2, wild: 300, tall: 34 },
  stag: { name: "Golden stag", hp: 60, bite: 0, speed: 140, often: 0.7, wild: 900, flees: 150, tall: 46 },
};
// The danger level: everybody in a room shares it. Each level makes monsters and the boss stronger, and worth a lot more.
const DANGER = {
  most: 10, per: 5, // your own level opens the next one: danger 2 at level 5, danger 10 at level 45
  health: (t) => 1.6 ** (t - 1), coins: (t) => 1.55 ** (t - 1), bite: (t) => 1 + (t - 1) * 0.2, speed: (t) => 1 + (t - 1) * 0.03,
  boss: (t) => 1.4 ** (t - 1), blow: (t) => 1 + (t - 1) * 0.1, gems: (t) => 1 + (t - 1) * 0.5, prize: (t) => (t - 1) * 0.04,
  hunts: 5, // from this level on they come after you
  chief: (t) => (t > 1 ? 0.06 + t * 0.012 : 0), chiefHealth: 3, chiefCoins: 4, // now and then a big one with a crown, that also drops a gem
  open: (level) => Math.min(10, 1 + Math.floor(level / 5)),
  cap: (v) => (Number.isInteger(v) ? Math.max(1, Math.min(10, v)) : 1),
};
const mobPay = (m) => DANGER.coins(m.tier) * (m.chief ? DANGER.chiefCoins : 1);
// While it works nothing hurts you and one hit is enough. The boss takes ten.
const POTION = { price: 25, lasts: 20, drop: 0.14, most: 9 };

// One player on each map (the keeper) moves the monsters there. The others only show them.
// env: blocked(x, y), place(), theme(), night(), keeps(), people() that can be bitten,
//      rush() when a potion is working, bite(person, mob), won(mob, ids), changed()
function makeMobs(env) {
  let list = [];
  let next = 1.5;
  let floor = null; // where people can walk to, so no monster is out of reach

  function clear() { list = []; next = 1 + Math.random() * 2; floor = null; }

  function walkable(x0, y0) {
    const { w, h } = env.place();
    const size = 20;
    const seen = new Set();
    const queue = [[Math.round(x0 / size), Math.round(y0 / size)]];
    floor = [];
    while (queue.length) {
      const [i, j] = queue.pop();
      const key = i * 1000 + j;
      if (seen.has(key)) continue;
      seen.add(key);
      const x = i * size;
      const y = j * size;
      if (x < 40 || y < 60 || x > w - 40 || y > h - 40) continue;
      if (env.blocked(x, y) && seen.size > 1) continue;
      floor.push([x, y]);
      queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
    }
  }

  function spawn(people) {
    if (!floor || floor.length < 20) walkable(people[0].x, people[0].y);
    const { exits } = env.place();
    for (let tries = 0; tries < 30; tries += 1) {
      const [x, y] = floor[Math.floor(Math.random() * floor.length)] || [0, 0];
      const far = Math.min(...people.map((p) => Math.hypot(p.x - x, p.y - y)));
      if (far < 110 || far > (env.rush() ? 330 : env.woods() ? 900 : 620) || env.blocked(x - 12, y) || env.blocked(x + 12, y)) continue;
      if (exits.some(({ area: [ax, ay, aw, ah] }) => Math.hypot(ax + aw / 2 - x, ay + ah / 2 - y) < 60)) continue;
      const kinds = Object.keys(MOBS).filter((k) => Boolean(MOBS[k].wild) === env.woods() && (env.woods() || Boolean(MOBS[k].doom) === env.doom() || k === "gold") && (!MOBS[k].only || MOBS[k].only === env.theme()) && (!MOBS[k].night || env.night()));
      let roll = Math.random() * kinds.reduce((sum, k) => sum + MOBS[k].often, 0);
      const kind = kinds.find((k) => (roll -= MOBS[k].often) < 0) || kinds[0];
      list.push(make(Math.floor(Math.random() * 1e9), kind, x, y, env.danger(), !MOBS[kind].wild && Math.random() < DANGER.chief(env.danger())));
      return;
    }
  }
  const strong = (kind, tier, chief) => Math.round(MOBS[kind].hp * DANGER.health(tier) * (chief ? DANGER.chiefHealth : 1));
  const make = (id, kind, x, y, tier = 1, chief = false) => ({ id, kind, tier, chief, mob: true, x, y, tx: x, ty: y, face: 1, moving: false, hp: strong(kind, tier, chief), max: strong(kind, tier, chief), dead: false, girth: 6, age: 0, flash: 0, swing: 0, slow: 0, shield: 0, kx: 0, ky: 0, quiet: 99, busy: 0, cd: [0, 0, 0], dir: [1, 0], hitters: new Set(), angry: null, calmIn: 0, rest: Math.random() * 2, goal: null, wind: 0, pause: 0 });

  // Monsters also stay away from the edge of the map.
  const shut = (x, y) => { const { w, h } = env.place(); return x < 34 || y < 54 || x > w - 34 || y > h - 30 || env.blocked(x, y); };

  // Take a step, and go round things instead of through them.
  function walk(m, dx, dy, dt) {
    const far = Math.hypot(dx, dy) || 1;
    const by = MOBS[m.kind].speed * DANGER.speed(m.tier) * (m.slow > 0 ? 0.5 : 1) * dt;
    const turn = [0, 0.8, -0.8, 1.6, -1.6].find((a) => {
      const x = (dx * Math.cos(a) - dy * Math.sin(a)) / far * by;
      const y = (dx * Math.sin(a) + dy * Math.cos(a)) / far * by;
      if (shut(m.x + x * 3, m.y + y * 3)) return false;
      m.x += x; m.y += y;
      return true;
    });
    m.moving = turn !== undefined;
    if (Math.abs(dx) > 3) m.face = dx > 0 ? 1 : -1;
    return m.moving;
  }

  function step(dt) {
    list.forEach((m) => { m.age += dt; m.flash = Math.max(0, m.flash - dt); });
    if (!env.keeps()) {
      list.forEach((m) => { const k = Math.min(1, dt * 10); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; });
      return;
    }
    const people = env.people();
    if (!people.length) return;
    next -= dt;
    const rush = env.rush();
    if (next <= 0) {
      if (list.length < (rush || env.woods() || env.doom() ? 9 : env.danger() > 3 ? 8 : 6)) spawn(people);
      next = rush ? 0.5 + Math.random() * 0.6 : 1.5 + Math.random() * 3;
    }
    list.forEach((m) => {
      const what = MOBS[m.kind];
      m.moving = false;
      m.slow = Math.max(0, m.slow - dt);
      m.calmIn -= dt;
      m.pause -= dt;
      if (Math.abs(m.kx) + Math.abs(m.ky) > 8) { // knocked back
        if (!shut(m.x + m.kx * dt, m.y)) m.x += m.kx * dt;
        if (!shut(m.x, m.y + m.ky * dt)) m.y += m.ky * dt;
        m.kx *= Math.exp(-7 * dt); m.ky *= Math.exp(-7 * dt);
        return;
      }
      const sees = what.hunts || (what.bite && !what.wild && m.tier >= DANGER.hunts ? 130 : 0);
      if (sees && m.calmIn <= 0) { const p = people.find((o) => !o.away && Math.hypot(o.x - m.x, o.y - m.y) < sees); if (p) { m.angry = p.id; m.calmIn = 3; } }
      const foe = m.calmIn > 0 ? people.find((p) => p.id === m.angry) : null;
      const fear = (what.shy || what.flees) && people.find((p) => Math.hypot(p.x - m.x, p.y - m.y) < (what.shy ? 80 : m.calmIn > 0 ? 260 : what.flees * (p.quick ? 1.5 : 1)));
      if (m.wind > 0) { // about to bite: time to step away
        m.wind -= dt;
        if (m.wind <= 0) { m.pause = 1; if (foe && Math.hypot(foe.x - m.x, foe.y - m.y) < 44) env.bite(foe, m); }
      } else if (fear && m.age % 3 < (what.flees ? 2.4 : 2.1)) walk(m, m.x - fear.x, m.y - fear.y, dt); // it stops for breath
      else if (foe && !what.shy && !what.flees) {
        if (Math.hypot(foe.x - m.x, foe.y - m.y) > 30) walk(m, foe.x - m.x, foe.y - m.y, dt);
        else if (m.pause <= 0) { m.wind = 0.5; m.face = foe.x > m.x ? 1 : -1; }
      } else if (m.goal) {
        const dx = m.goal[0] - m.x;
        const dy = m.goal[1] - m.y;
        m.rest -= dt;
        if (Math.hypot(dx, dy) < 6 || m.rest < -4 || !walk(m, dx, dy, dt)) { m.goal = null; m.rest = 0.8 + Math.random() * 2.5; }
      } else if ((m.rest -= dt) <= 0) m.goal = [m.x + (Math.random() - 0.5) * 180, m.y + (Math.random() - 0.5) * 130];
    });
  }

  // Only on the keeper's device: a hit by someone.
  function hurt(m, by, damage, kx, ky, slow) {
    if (m.dead) return;
    m.hitters.add(by);
    m.angry = by; m.calmIn = 9;
    m.hp = Math.max(0, m.hp - damage);
    m.kx = kx; m.ky = ky; m.wind = 0;
    m.slow = Math.max(m.slow, slow || 0);
    if (m.hp > 0) return;
    m.dead = true;
    list = list.filter((o) => o !== m);
    env.won(m, [...m.hitters]);
  }

  // What the keeper sends, and what the others make of it.
  const share = () => list.map((m) => [m.id, m.kind, Math.round(m.x), Math.round(m.y), m.face, m.moving ? 1 : 0, Math.ceil(m.hp), m.wind > 0 ? 1 : 0, m.tier, m.chief ? 1 : 0]);
  function read(rows, hit) {
    if (!Array.isArray(rows)) return;
    const { w, h } = env.place();
    list = rows.slice(0, 12).flatMap((row) => {
      if (!Array.isArray(row)) return [];
      const [id, kind, x, y, face, moving, hp, wind, tier, chief] = row;
      if (!Number.isSafeInteger(id) || !Object.hasOwn(MOBS, kind) || ![x, y, hp].every(Number.isFinite)) return [];
      const m = list.find((o) => o.id === id && o.kind === kind) || make(id, kind, x, y, DANGER.cap(tier), chief === 1);
      const life = Math.max(1, Math.min(m.max, hp));
      if (life < m.hp) hit(m, m.hp - life);
      return [Object.assign(m, { tx: Math.max(0, Math.min(w, x)), ty: Math.max(0, Math.min(h, y)), face: face === -1 ? -1 : 1, moving: moving === 1, hp: life, wind: wind === 1 ? 0.3 : 0 })];
    });
  }
  const drop = (id) => { const m = list.find((o) => o.id === id); list = list.filter((o) => o !== m); return m; };

  return { step, hurt, share, read, drop, clear, get list() { return list; } };
}
