// Fruits grow on the bushes in town, at the lake and in the zoo. They go into your
// backpack, and each one gives a different power for a little while.
const FRUITS = {
  zoom: { name: "Zoom berry", how: "Run faster", lasts: 20, faster: 1.4, colour: "#5c84e0", often: 5 },
  heart: { name: "Heart apple", how: "Heal 60 health", heals: 60, colour: "#ff5e78", often: 5 },
  pepper: { name: "Hot pepper", how: "Hit 50% harder", lasts: 15, harder: 1.5, colour: "#ff7a3a", often: 4 },
  nut: { name: "Tough nut", how: "Take half the damage", lasts: 15, softer: 0.5, colour: "#c4d6e8", often: 4 },
  lemon: { name: "Lucky lemon", how: "Double coins", lasts: 40, coins: 2, colour: "#ffd64a", often: 2 },
  peach: { name: "Giant peach", how: "Get huge, can't be pushed", lasts: 20, size: 1.5, colour: "#ffb06a", often: 3 },
};
const FRUIT_KEYS = Object.keys(FRUITS);
const BUSH = { every: 210000, ripe: 0.7, most: 5 }; // a new chance every 3.5 minutes, and 5 of each fit in the backpack
const FAIR = ["ranked", "last", "duel"]; // battle modes without fruits

// What grows on a bush now, or null. It goes by the clock, so friends see the same fruit,
// and everyone picks their own.
function bushFruit(place, index, now = Date.now()) {
  const seed = index * 7.3 + place.length * 31.7;
  const slot = Math.floor(now / BUSH.every + (index * 0.37) % 1); // they don't all change at once
  const dice = (n) => { const v = Math.sin((slot % 100000) * n + seed * 12.9898) * 43758.5453; return v - Math.floor(v); };
  if (dice(4.1414) > BUSH.ripe) return null;
  let left = dice(9.233) * FRUIT_KEYS.reduce((sum, key) => sum + FRUITS[key].often, 0);
  return { slot, kind: FRUIT_KEYS.find((key) => (left -= FRUITS[key].often) < 0) || FRUIT_KEYS[0] };
}

// The backpack: how many of each fruit, and which bushes you already picked.
function makeBag(load, save) {
  let saved = {};
  try { saved = JSON.parse(load() || "{}") || {}; } catch (e) {}
  const has = Object.fromEntries(FRUIT_KEYS.map((key) => [key, Math.max(0, Math.min(BUSH.most, Math.floor(Number((saved.has || {})[key])) || 0))]));
  const picked = {};
  Object.entries(saved.picked || {}).forEach(([bush, slot]) => { if (Number.isInteger(slot)) picked[bush] = slot; });
  const keep = () => save(JSON.stringify({ has, picked }));
  return {
    has,
    get any() { return FRUIT_KEYS.some((key) => has[key] > 0); },
    ripe(place, index) { const fruit = bushFruit(place, index); return fruit && picked[place + index] !== fruit.slot ? fruit : null; },
    pick(place, index) { // gives back the kind, "full", or "" when there is nothing
      const fruit = this.ripe(place, index);
      if (!fruit) return "";
      if (has[fruit.kind] >= BUSH.most) return "full";
      has[fruit.kind] += 1;
      picked[place + index] = fruit.slot;
      keep();
      return fruit.kind;
    },
    add(kind, many) { // from a chest; gives back how many fitted
      const room = Math.min(many, BUSH.most - has[kind]);
      if (room > 0) { has[kind] += room; keep(); }
      return Math.max(0, room);
    },
    take(kind) { if (!(has[kind] > 0)) return false; has[kind] -= 1; keep(); return true; },
  };
}
