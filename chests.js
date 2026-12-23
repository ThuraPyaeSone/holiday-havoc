// Treasure chests land in town, at the lake and in the zoo. Everyone opens their own,
// so there is no race. Inside: coins, fruits, potions, and sometimes a crazy weapon.
// How the weapons hit is in BATTLE.CRAZY (battle.js).
const CRAZY = {
  duck: { name: "Duck cannon", how: "Exploding ducks", verb: "Quack!", colour: "#ffd64a" },
  trumpet: { name: "Thunder trumpet", how: "Blows everyone away", verb: "Toot!", colour: "#8fd8ff" },
  bees: { name: "Beehive blaster", how: "Three bees that chase", verb: "Buzz!", colour: "#ffb43a" },
  fish: { name: "Mega fish", how: "A huge splashing slap", verb: "Slap!", colour: "#5cced4" },
  rainbow: { name: "Rainbow ray", how: "Hits all in line", verb: "Zap!", colour: "#ff8ad0" },
};
const CRAZY_KEYS = Object.keys(CRAZY);
const CHEST = {
  every: 240000, // a chest stays 4 minutes, then the next one lands somewhere else
  many: 2, // on each map
  gold: 0.22, // how many are golden
  lasts: 45, // seconds a crazy weapon works
  most: 3, // of each weapon in the backpack
  starts: { town: [600, 430], lake: [520, 470], zoo: [600, 545] },
};

// Which chests are on a map now: [{ i, slot, gold, dice }]. It goes by the clock, so friends see the same.
function chestsNow(place, now = Date.now()) {
  return Array.from({ length: CHEST.many }, (_, i) => {
    const shift = ((place.length * 0.31 + i * 0.5) % 1);
    const slot = Math.floor(now / CHEST.every + shift);
    const roll = (n) => { const v = Math.sin((slot % 100000) * n + i * 78.233 + place.charCodeAt(0) * 3.7) * 43758.5453; return v - Math.floor(v); };
    return { i, slot, gold: roll(5.217) < CHEST.gold, dice: roll(12.9898) };
  });
}

// All places on a map a chest can land: somewhere you can really walk to.
function chestSpots(place, blocked) {
  const map = WORLD.places[place];
  const step = 20;
  const [sx, sy] = CHEST.starts[place];
  const seen = new Set([sx + "," + sy]);
  const list = [[sx, sy]];
  for (let k = 0; k < list.length; k += 1) {
    const [x, y] = list[k];
    [[step, 0], [-step, 0], [0, step], [0, -step]].forEach(([dx, dy]) => {
      const [nx, ny] = [x + dx, y + dy];
      const id = nx + "," + ny;
      if (seen.has(id) || nx < 80 || ny < 130 || nx > map.w - 80 || ny > map.h - 120 || blocked(nx, ny, 12)) return;
      seen.add(id);
      list.push([nx, ny]);
    });
  }
  const used = map.props.filter((prop) => prop[5]);
  return list.filter(([x, y]) => !blocked(x, y - 14, 26) && !blocked(x, y + 6, 26) && used.every((prop) => Math.hypot(prop[1] - x, prop[2] - y) > 85) && Math.hypot(x - sx, y - sy) > 60);
}
function chestPlace(chest, spots, others = []) {
  const free = spots.filter(([x, y]) => others.every((o) => Math.hypot(o.x - x, o.y - y) > 220));
  const list = free.length ? free : spots;
  return list[Math.floor(chest.dice * list.length)];
}

// What is inside. Your own luck, so friends find different things.
function chestLoot(gold, luck = Math.random) {
  const one = (list) => list[Math.floor(luck() * list.length)];
  const loot = [{ kind: "coins", many: gold ? 80 + Math.floor(luck() * 71) : 20 + Math.floor(luck() * 31) }];
  const lucky = luck();
  if (gold || lucky < 0.45) loot.push({ kind: "crazy", key: one(CRAZY_KEYS), many: 1 });
  if (gold || lucky > 0.75) loot.push({ kind: "potion", many: 1 });
  if (!gold && lucky >= 0.45) loot.push({ kind: "fruit", key: one(FRUIT_KEYS), many: 2 });
  return loot;
}

// The crazy weapons you own, and the chests you already opened.
function makeStash(load, save) {
  let saved = {};
  try { saved = JSON.parse(load() || "{}") || {}; } catch (e) {}
  const has = Object.fromEntries(CRAZY_KEYS.map((key) => [key, Math.max(0, Math.min(CHEST.most, Math.floor(Number((saved.has || {})[key])) || 0))]));
  const opened = {};
  Object.entries(saved.opened || {}).forEach(([id, slot]) => { if (Number.isInteger(slot)) opened[id] = slot; });
  const keep = () => save(JSON.stringify({ has, opened }));
  return {
    has,
    get any() { return CRAZY_KEYS.some((key) => has[key] > 0); },
    done: (place, chest) => opened[place + chest.i] === chest.slot,
    open(place, chest) { opened[place + chest.i] = chest.slot; keep(); },
    add(key) { if (has[key] >= CHEST.most) return false; has[key] += 1; keep(); return true; },
    take(key) { if (!(has[key] > 0)) return false; has[key] -= 1; keep(); return true; },
  };
}
