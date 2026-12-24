// Treasure chests land in town, at the lake, in the zoo and on the Moon. Everyone opens
// their own, so there is no race. There are four kinds: wooden and golden ones, crates of
// fruit, and mystery boxes that run away when you touch them.
// How the weapons hit is in BATTLE.CRAZY (battle.js).
const CRAZY = {
  duck: { name: "Duck cannon", how: "Exploding ducks", verb: "Quack!", colour: "#ffd64a" },
  trumpet: { name: "Thunder trumpet", how: "Blows everyone away", verb: "Toot!", colour: "#8fd8ff" },
  bees: { name: "Beehive blaster", how: "Three bees that chase", verb: "Buzz!", colour: "#ffb43a" },
  fish: { name: "Mega fish", how: "A huge splashing slap", verb: "Slap!", colour: "#5cced4" },
  pizza: { name: "Pizza boomerang", how: "Hits going out and coming back", verb: "Throw!", colour: "#ffb43a" },
  bubbles: { name: "Bubble blower", how: "Five big bubbles at once", verb: "Blow!", colour: "#a8e2f8" },
  cactus: { name: "Cactus popper", how: "Spikes in every direction", verb: "Pop!", colour: "#8fd05c" },
  magnet: { name: "Mega magnet", how: "Pulls everyone to you", verb: "Pull!", colour: "#ff5e78" },
  popcorn: { name: "Popcorn blaster", how: "Very fast, very messy", verb: "Pop pop!", colour: "#fff0a0" },
  rainbow: { name: "Rainbow ray", how: "Hits all in line", verb: "Zap!", colour: "#ff8ad0" },
  boom: { name: "Red Thunder", how: "One shot is enough for everything", verb: "Boom!", colour: "#ff7a3c", price: 1000000 }, // never in a chest: you buy it in the neighbourhood and keep it
};
// How Red Thunder can look. The pictures are in art/ui/crazy_boom_<key>.png, what it shoots in ball_<key>.png.
const GUNSKINS = {
  thunder: { name: "Red Thunder", price: 0, how: "The real one: big, red and loud.", ink: ["#ff7a3c", "#ffd64a", "#fff"] },
  candy: { name: "Candy cane", price: 0, how: "Shoots peppermints. Merry Christmas!", ink: ["#ee4256", "#fff", "#48b66a"] },
  lantern: { name: "New Year lantern", price: 0, how: "Shoots little lanterns with a bang. Happy New Year!", ink: ["#ee4256", "#fcd050", "#fff"] },
  baguette: { name: "Baguette", price: 0, how: "Fresh from the oven. Shoots croissants.", ink: ["#e09e4e", "#fee9bb", "#fff"] },
  cola: { name: "Fizzy cola", price: 0, how: "Shake it first! Shoots bottle caps and foam.", ink: ["#ee4256", "#fff", "#b06042"] },
  banana: { name: "Cool banana", price: 0, how: "Too cool to miss. Shoots smaller bananas.", ink: ["#ffdc46", "#fff6a0", "#98603a"] },
  chicken: { name: "Rubber chicken", price: 0, how: "Bawk! Shoots eggs.", ink: ["#fedc70", "#fff", "#fa9c38"] },
  plunger: { name: "Mighty plunger", price: 0, how: "Nobody wants to be hit by this one.", ink: ["#ee4256", "#c28650", "#fff"] },
};
const CRAZY_KEYS = Object.keys(CRAZY).filter((key) => !CRAZY[key].price);
const CHEST = {
  every: 240000, // a chest stays 4 minutes, then the next one lands somewhere else
  many: 2, // on each map
  kinds: { gold: 0.2, mystery: 0.22, crate: 0.16 }, // how many are special, the others are wooden
  runs: 2, // times a mystery box runs away
  fizz: 15, // seconds of every power at once
  lasts: 45, // seconds a crazy weapon works
  most: 3, // of each weapon in the backpack
  starts: { town: [600, 430], lake: [520, 470], zoo: [600, 545], moon: [550, 560] },
};

// Which chests are on a map now: [{ i, slot, kind, gold, dice }]. It goes by the clock, so friends see the same.
function chestsNow(place, now = Date.now()) {
  return Array.from({ length: CHEST.many }, (_, i) => {
    const shift = ((place.length * 0.31 + i * 0.5) % 1);
    const slot = Math.floor(now / CHEST.every + shift);
    const roll = (n) => { const v = Math.sin((slot % 100000) * n + i * 78.233 + place.charCodeAt(0) * 3.7) * 43758.5453; return v - Math.floor(v); };
    let left = roll(5.217);
    const kind = Object.keys(CHEST.kinds).find((key) => (left -= CHEST.kinds[key]) < 0) || "wood";
    return { i, slot, kind, gold: kind === "gold", dice: roll(12.9898) };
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

// What is inside. Your own luck, so friends find different things. pets: the ones you don't have yet.
function chestLoot(kind, pets = [], luck = Math.random) {
  const some = (list, many) => { const left = [...list]; return Array.from({ length: Math.min(many, left.length) }, () => left.splice(Math.floor(luck() * left.length), 1)[0]); };
  const coins = (from, to) => ({ kind: "coins", many: from + Math.floor(luck() * (to - from + 1)) });
  const crazy = (many = 1) => some(CRAZY_KEYS, many).map((key) => ({ kind: "crazy", key, many: 1 }));
  const fruit = (many) => some(FRUIT_KEYS, many).map((key) => ({ kind: "fruit", key, many: 2 }));
  const pet = () => some(pets.slice(0, 3), 1).map((key) => ({ kind: "pet", key })); // the smaller ones first
  const dice = luck();
  if (kind === "crate") return [coins(10, 25), ...fruit(3)];
  if (kind === "gold") return [coins(80, 150), ...crazy(dice < 0.35 ? 2 : 1), { kind: "potion" }, ...(dice > 0.75 ? pet() : [])];
  if (kind === "mystery") {
    if (dice < 0.25) return [{ ...coins(150, 250), jackpot: true }];
    if (dice < 0.45) return [coins(30, 60), ...crazy(2)];
    if (dice < 0.6) return [{ kind: "prank" }, coins(60, 90)];
    if (dice < 0.8) return [coins(30, 60), { kind: "fizz" }, ...crazy()];
    const found = pet();
    return found.length ? [coins(20, 40), ...found] : [{ ...coins(150, 250), jackpot: true }];
  }
  if (dice < 0.42) return [coins(20, 50), ...crazy()];
  if (dice < 0.62) return [coins(20, 50), ...fruit(1)];
  if (dice < 0.77) return [coins(20, 50), { kind: "potion" }];
  if (dice < 0.9) return [coins(20, 50), { kind: "fizz" }];
  return [{ ...coins(90, 130), jackpot: true }];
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
