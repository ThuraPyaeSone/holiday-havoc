// Fort Paw: build an army, train captains, and pick an island for the next trip.
// Nobody is ever hurt: whoever falls takes a nap, and a few of them stay on holiday.
const ARMY = {
  // power: how strong one of them is. pack: how many walk together in a battle. far: how far it can shoot. burst: how wide it hits
  units: {
    puff: { name: "Soldiers", one: "Soldier", at: "barracks", cost: 1000, time: 1.6, power: 10, room: 30, pack: 5, hp: 1.85, hit: 1.2, far: 40, pace: 58, rate: 0.7, say: "Brave hamsters for the front" },
    bubble: { name: "Bubble gunners", one: "Bubble gunner", at: "barracks", cost: 2200, time: 2.6, power: 20, room: 20, pack: 3, hp: 0.9, hit: 1, far: 200, pace: 52, rate: 1, say: "They shoot from behind" },
    rocket: { name: "Rocket launchers", one: "Rocket launcher", at: "rocketworks", cost: 9000, time: 7, power: 75, room: 8, pack: 1, hp: 0.9, hit: 0.62, far: 330, pace: 36, rate: 2.4, burst: 80, say: "Slow, but they hit whole groups" },
    plane: { name: "Warplanes", one: "Warplane", at: "hangar", cost: 22000, time: 12, power: 170, room: 5, pack: 1, hp: 0.95, hit: 1.1, far: 70, pace: 125, rate: 1.3, burst: 64, fly: true, say: "Fast, and they drop paint bombs" },
    ship: { name: "Warships", one: "Warship", at: "shipyard", cost: 45000, time: 20, power: 330, room: 3, pack: 1, hp: 1, hit: 1.5, far: 1500, pace: 0, rate: 3, burst: 96, sea: true, say: "They fire from the sea, and nobody can reach them" },
  },
  houses: { barracks: ["Barracks", 60000], rocketworks: ["Rocket works", 150000], hangar: ["Airfield", 400000], shipyard: ["Shipyard", 900000] },
  top: 8, best: 20, better: 0.12, train: 14, // house levels, unit levels, how much stronger with every level, the price of a level in units
  captains: {
    acorn: { name: "Captain Acorn", spell: "Rally", say: "Everybody is faster and hits harder", price: 0, wait: 24 },
    dew: { name: "Nurse Dew", spell: "Big hug", say: "Heals your whole army", price: 120000, wait: 26 },
    boom: { name: "Major Boom", spell: "Big boom", say: "Hits the biggest group", price: 250000, wait: 22 },
    frosty: { name: "Admiral Frosty", spell: "Freeze", say: "The other side stands still", price: 500000, wait: 28 },
    stella: { name: "Stella Hoot", spell: "Star rain", say: "Stars fall on everybody over there", price: 1000000, wait: 25 },
  },
  capTop: 10, team: 3,
  tiers: [["Easy", 1], ["Normal", 2.6], ["Hard", 6]],
  mine: { top: 8, coins: 0.25, more: 0.4, hours: 3, price: 60, tick: 600, revolt: 0.025, most: 2, party: 2 * 3600, born: 0.35, chance: 0.08 }, // coins a minute for every point of power; every ten minutes an island may rebel; how often a shiny hero is born
  pay: 70, again: 0.32, holiday: 0.25, // coins for each point of power, after the first time, and how many of the fallen stay on holiday
};
// buff: what you get for ever, for every difficulty you win. mine: what your army gets
const ISLES = {
  ants: { name: "Ant hill", who: "Ants", chief: "Queen Crumbella", power: 300, buff: ["coins", 0.02], mine: ["room", 0.1], hp: 0.8, hit: 1, far: 38, pace: 66, pack: 6, spell: "rage", sky: ["#8fd8f0", "#fff0c0"], land: ["#e8c890", "#d8ac70", "#b98a58"] },
  mushrooms: { name: "Mushroom grove", who: "Mushrooms", chief: "Lord Button", power: 520, buff: ["mend", 0.5], mine: ["hp", 0.05], hp: 1.3, hit: 1, far: 44, pace: 40, pack: 4, burst: 46, spell: "heal", sky: ["#a8e0e8", "#ffe8d8"], land: ["#8fcf6a", "#6fb050", "#4f8a44"] },
  goblins: { name: "Goblin camp", who: "Goblins", chief: "Chief Snagglesnack", power: 850, buff: ["coins", 0.03], mine: ["cheap", 0.06], hp: 1, hit: 1.2, far: 40, pace: 60, pack: 5, spell: "boom", sky: ["#9ad4f4", "#fdf2c8"], land: ["#9ccc62", "#78a84a", "#9a6e4a"] },
  crabs: { name: "Crab castle", who: "Crabs", chief: "King Pinch", power: 1350, buff: ["tough", 0.02], mine: ["hp", 0.05], hp: 1.45, hit: 0.8, far: 42, pace: 42, pack: 4, spell: "rage", sky: ["#70ccf2", "#d8f8ff"], land: ["#f8e0a4", "#eac684", "#c99c62"] },
  bees: { name: "Honey hive", who: "Bees", chief: "Queen Buzzabelle", power: 2100, buff: ["pace", 0.015], mine: ["pace", 0.06], hp: 0.75, hit: 1.3, far: 42, pace: 96, pack: 6, fly: true, spell: "rage", sky: ["#8adcf8", "#fff4b0"], land: ["#b8dc58", "#94bc40", "#6e9434"] },
  fairies: { name: "Fairy garden", who: "Fairies", chief: "Fairy Petalina", power: 3200, buff: ["wise", 0.04], mine: ["spell", 0.08], hp: 0.68, hit: 0.9, far: 180, pace: 58, pack: 4, fly: true, spell: "heal", sky: ["#f4c0ec", "#fff0f8"], land: ["#8fe0c0", "#68c4a0", "#4a9c84"] },
  wolves: { name: "Wolf mountain", who: "Wolves", chief: "Alpha Snowfluff", power: 4800, buff: ["hit", 0.04], mine: ["hit", 0.05], hp: 1, hit: 1.2, far: 42, pace: 88, pack: 4, spell: "rage", sky: ["#8a94d8", "#f4c8d0"], land: ["#a8b0cc", "#8890b4", "#646c94"] },
  ghosts: { name: "Ghost manor", who: "Ghosts", chief: "Count Boo", power: 7000, buff: ["gem", 0.05], mine: ["nap", 0.12], hp: 0.9, hit: 1.05, far: 60, pace: 50, pack: 4, dodge: 0.25, spell: "freeze", sky: ["#3a2c74", "#a070c8"], land: ["#6a549c", "#52407e", "#3a2c60"] },
  yetis: { name: "Yeti igloo", who: "Yetis", chief: "Big Brr", power: 10000, buff: ["tough", 0.03], mine: ["hp", 0.06], hp: 1.45, hit: 0.88, far: 50, pace: 38, pack: 2, burst: 60, spell: "freeze", sky: ["#90c8f0", "#eef8ff"], land: ["#f2f8ff", "#d4e4f4", "#a8c4e0"] },
  drakes: { name: "Dragon peak", who: "Dragonlings", chief: "Princess Ember", power: 14500, buff: ["hit", 0.06], mine: ["hit", 0.07], hp: 0.85, hit: 0.85, far: 160, pace: 70, pack: 3, fly: true, burst: 50, spell: "rain", sky: ["#f08a70", "#ffd890"], land: ["#a8685c", "#864c4c", "#5e343e"] },
};
// what the crown crystals from the islands buy, and nothing else does
const CROWNTITLES = {
  hopper: { name: "Island Hopper", price: 30, crown: true, colours: ["#d8fff4", "#4ad8c0"] }, seacap: { name: "Sea Captain", price: 80, crown: true, colours: ["#e0f0ff", "#5a9aff"] }, tamer: { name: "Goblin Tamer", price: 160, crown: true, colours: ["#e8ffc0", "#6ad04a"] },
  calmer: { name: "Rebel Whisperer", price: 300, crown: true, colours: ["#ffe0d8", "#ff6a5a", "#ffb04a"] }, admiral: { name: "Grand Admiral", price: 600, crown: true, colours: ["#ffffff", "#7ab8ff", "#5a5aff"] }, emperor: { name: "Emperor of the Isles", price: 1500, crown: true, colours: ["#ffd64a", "#ff8ad0", "#b48aff", "#6ae8ff"], star: true },
};
const CROWNARMS = {
  novablade: { name: "Nova twin blade", price: 180, hits: 2.2, glow: "150,120,255", hues: [265, 215] }, starstaff: { name: "Staff of the stars", price: 260, hits: 2.4, glow: "120,220,255", hues: [195, 50] },
  phoenixstaff: { name: "Phoenix staff", price: 380, hits: 2.7, glow: "255,130,50", hues: [20, 48] }, kingsword: { name: "Sword of the island king", price: 550, hits: 3.2, glow: "255,240,170", hues: null },
};
Object.assign(TITLES, CROWNTITLES); Object.assign(BOUGHT, CROWNARMS);
const ARMYBUFF = { room: (n) => "room for " + n + "% more", hp: (n) => "your army is " + n + "% tougher", cheap: (n) => "training costs " + n + "% less", pace: (n) => "your army is " + n + "% faster", spell: (n) => "spells are ready " + n + "% sooner", hit: (n) => "your army hits " + n + "% harder", nap: (n) => n + "% fewer stay on holiday" };

// env: newMap's things, panel(id), open(), sail(isle, tier), friends() -> [{ id, name }], sprite
function makeArmy(env) {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls = "", ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const btn = (cls, act, ...kids) => { const b = el("button", cls, ...kids); b.addEventListener("click", act); return b; };
  const pic = (name, cls = "") => { const i = el("img", cls); i.src = "art/" + name + ".png"; i.alt = ""; return i; };
  const say = (n) => Math.round(n).toLocaleString("en"); const brief = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n < 1e7 ? 2 : 1).replace(/\.?0+$/, "") + "M" : n >= 1e4 ? Math.round(n / 1000) + "K" : say(n));
  const price = (n) => { const s = el("span", "price"); s.append(el("i", "coin"), brief(n)); return s; };
  const UNITS = Object.keys(ARMY.units); const HOUSES = Object.keys(ARMY.houses); const CAPS = Object.keys(ARMY.captains); const LANDS = Object.keys(ISLES);
  const whole = (v, low, high) => Math.min(high, Math.max(low, Math.floor(Number(v)) || 0));
  let was = {}; try { was = JSON.parse(env.store("army") || "{}") || {}; } catch (e) {}
  const from = (o, keys, low, high, first = {}) => Object.fromEntries(keys.map((k) => [k, whole(o && o[k] !== undefined ? o[k] : first[k], low, high)]));
  const S = { b: from(was.b, HOUSES, 0, ARMY.top, { barracks: 1 }), n: from(was.n, UNITS, 0, 9999, { puff: 10 }), lv: from(was.lv, UNITS, 1, ARMY.best), cap: from(was.cap, CAPS, 0, ARMY.capTop, { acorn: 1 }), won: from(was.won, LANDS, 0, 3), team: Array.isArray(was.team) ? was.team.filter((k) => CAPS.includes(k)) : ["acorn"], q: {}, wins: whole(was.wins, 0, 1e9), crown: whole(was.crown, 0, 1e9), mine: from(was.mine, LANDS, 1, ARMY.mine.top), reb: from(was.reb, LANDS, 0, 10), rise: {}, party: {}, pile: {}, at: Math.min(Date.now(), Number(was.at) || Date.now()), tick: Math.min(Date.now(), Number(was.tick) || Date.now()) };
  LANDS.forEach((k) => { if (was.rise && was.rise[k] && S.won[k]) S.rise[k] = { shiny: was.rise[k].shiny === true }; S.party[k] = Math.min(Date.now() + ARMY.mine.party * 1000, Number(was.party && was.party[k]) || 0); const p = was.pile && was.pile[k]; S.pile[k] = [Math.max(0, Number(p && p[0]) || 0), Math.max(0, Number(p && p[1]) || 0)]; });
  if (!S.cap.acorn) S.cap.acorn = 1; S.team = [...new Set(S.team)].filter((k) => S.cap[k]).slice(0, ARMY.team); if (!S.team.length) S.team = ["acorn"];
  HOUSES.forEach((h) => { const q = was.q && was.q[h]; S.q[h] = q && Array.isArray(q.list) ? { at: Number(q.at) || Date.now(), list: q.list.filter((o) => Array.isArray(o) && UNITS.includes(o[0]) && ARMY.units[o[0]].at === h).slice(0, 6).map((o) => [o[0], whole(o[1], 1, 999)]) } : { at: 0, list: [] }; });
  const save = () => env.store("army", JSON.stringify(S));
  const allies = new Map(); // id -> the power of a friend's army
  let view = "barracks"; let many = 5; let tab = "units"; let warTab = "map"; let hallTab = "gifts"; let isle = "ants"; let tier = 0; let told = 0; let saved = 0; const bits = [];

  // ---------- sums ----------
  const buff = (kind) => LANDS.reduce((n, k) => n + (ISLES[k].mine[0] === kind ? ISLES[k].mine[1] * S.won[k] : 0), 0);
  const perk = (kind) => LANDS.reduce((n, k) => n + (ISLES[k].buff[0] === kind ? ISLES[k].buff[1] * S.won[k] : 0), 0); // for you, everywhere
  const room = (u) => Math.floor(ARMY.units[u].room * S.b[ARMY.units[u].at] * (1 + buff("room")));
  const strong = (u) => ARMY.units[u].power * (1 + ARMY.better * (S.lv[u] - 1)); // one of them
  const powerOf = (u) => S.n[u] * strong(u);
  const power = () => Math.round(UNITS.reduce((n, u) => n + powerOf(u), 0) * (1 + (buff("hp") + buff("hit")) / 2));
  const M = ARMY.mine;
  const theirs = (k, t) => Math.round(ISLES[k].power * ARMY.tiers[t][1] / 10) * 10;
  const reward = (k, t) => Math.round(theirs(k, t) * ARMY.pay * (S.won[k] > t ? ARMY.again : 1) / 100) * 100;
  const waiting = (u) => S.q[ARMY.units[u].at].list.reduce((n, o) => n + (o[0] === u ? o[1] : 0), 0);
  // ---------- the mines on the islands you won ----------
  const rate = (k) => (S.won[k] ? theirs(k, S.won[k] - 1) * M.coins * (1 + M.more * (S.mine[k] - 1)) * (1 + 0.15 * S.reb[k]) : 0); // coins a minute
  const shine = (k) => (S.won[k] ? (5 + LANDS.indexOf(k) * 1.2) * S.won[k] * (1 + 0.25 * (S.mine[k] - 1)) * (1 + 0.1 * S.reb[k]) : 0); // crystals an hour
  const mineCost = (k) => Math.round(rate(k) / (1 + M.more * (S.mine[k] - 1)) * M.price * S.mine[k] ** 1.3 / 100) * 100;
  const partyCost = (k) => Math.max(500, Math.round(rate(k) * 12 / 100) * 100);
  const risen = (k) => Boolean(S.rise[k]);
  const rebels = (k) => Math.round(theirs(k, Math.max(0, S.won[k] - 1)) * 1.3 * (1 + 0.2 * S.reb[k]) / 10) * 10;
  const crownsFor = (k, t, o = {}) => Math.round((4 + LANDS.indexOf(k) * 1.5) * (t + 1) * (S.won[k] <= t ? 3 : 1) * (o.rebel ? 3 : 1)) + (o.shiny ? 40 * (t + 1) + LANDS.indexOf(k) * 10 : 0);
  function dig() { // it goes on while you are away, until the carts are full
    const now = Date.now(); const past = Math.max(0, now - S.at) / 60000; S.at = now;
    LANDS.forEach((k) => { if (!S.won[k] || risen(k)) return; const full = M.hours * 60; S.pile[k][0] = Math.min(rate(k) * full, S.pile[k][0] + rate(k) * past); S.pile[k][1] = Math.min(shine(k) * M.hours, S.pile[k][1] + shine(k) * past / 60); });
    let n = Math.floor((now - S.tick) / (M.tick * 1000)); if (n < 1) return; S.tick = now; n = Math.min(3, n);
    while (n-- > 0) { const calm = LANDS.filter((k) => S.won[k] && !risen(k) && S.party[k] < now); if (Object.keys(S.rise).length < M.most) { const k = calm.find(() => Math.random() < M.revolt); if (k) revolt(k); } }
    save();
  }
  function revolt(k, shiny = Math.random() < M.born) { S.rise[k] = { shiny }; save(); env.tip(ISLES[k].name + " rebels" + (shiny ? ", and a shiny hero was born there!" : "!") + " Sail there from Fort Paw."); env.play("horn", 0.5); if (env.open()) paint(); }
  function collect() {
    let c = 0; let g = 0; LANDS.forEach((k) => { if (risen(k)) return; const a = Math.floor(S.pile[k][0]); const b = Math.floor(S.pile[k][1]); S.pile[k][0] -= a; S.pile[k][1] -= b; c += a; g += b; });
    if (!c && !g) { env.tip("The carts are still empty."); return env.play("nibble"); } if (c) env.money(c); S.crown += g; save(); env.play("coin"); env.play("chime", 0.6); env.tip("+" + brief(c) + " coins" + (g ? " and +" + g + " crown crystals" : "") + "!"); paint();
  }
  function digger(k) { const cost = mineCost(k); if (S.mine[k] >= M.top) return; if (!env.money(-cost)) return poor(cost); S.mine[k] += 1; env.play("clang", 0.6); save(); paint(); }
  function party(k) { const cost = partyCost(k); if (!env.money(-cost)) return poor(cost); S.party[k] = Date.now() + M.party * 1000; env.play("fanfare", 0.6); env.tip(ISLES[k].who + " had a party. They will not rebel for two hours."); save(); paint(); }
  const costOf = (u) => Math.round(ARMY.units[u].cost * (1 - Math.min(0.5, buff("cheap"))));
  const slow = (u) => ARMY.units[u].time * 1000 / (1 + 0.15 * (S.b[ARMY.units[u].at] - 1));
  const houseCost = (h) => Math.round(ARMY.houses[h][1] * (S.b[h] ? (h === "barracks" ? 1 : 0.6) * S.b[h] * 1.15 ** S.b[h] : 1) / 1000) * 1000;
  const levelCost = (u) => ARMY.units[u].cost * ARMY.train * S.lv[u];
  const capCost = (k) => (S.cap[k] ? Math.max(40000, ARMY.captains[k].price * 0.4) * S.cap[k] : ARMY.captains[k].price);
  const poor = (cost) => { env.tip("You need " + brief(cost) + " coins for that."); env.play("nibble"); };

  // ---------- training goes on while you are away ----------
  function catchUp() {
    const now = Date.now(); let news = false;
    HOUSES.forEach((h) => { const q = S.q[h]; while (q.list.length && q.at <= now) { const o = q.list[0]; S.n[o[0]] += 1; o[1] -= 1; if (o[1] < 1) q.list.shift(); if (q.list.length) q.at += slow(q.list[0][0]); news = true; } if (q.list.length && q.at > now + 60000) q.at = now + 60000; });
    return news;
  }
  function train(u, n) {
    const h = ARMY.units[u].at; n = Math.min(n, room(u) - S.n[u] - waiting(u), Math.floor(env.coins() / costOf(u)));
    if (room(u) - S.n[u] - waiting(u) < 1) { env.tip("No more beds. Make the " + ARMY.houses[h][0].toLowerCase() + " bigger."); return env.play("nibble"); }
    if (n < 1) return poor(costOf(u));
    if (!env.money(-n * costOf(u))) return; const q = S.q[h]; if (!q.list.length) q.at = Date.now() + slow(u);
    const end = q.list[q.list.length - 1]; if (end && end[0] === u) end[1] += n; else q.list.push([u, n]);
    env.play("count", 0.4); save(); paint();
  }
  function grow(h) { const cost = houseCost(h); if (S.b[h] >= ARMY.top) return; if (!env.money(-cost)) return poor(cost); S.b[h] += 1; env.play("clang", 0.5); env.play("fanfare", 0.5); env.tip(ARMY.houses[h][0] + (S.b[h] === 1 ? " is open!" : " level " + S.b[h] + ": more room and faster training.")); save(); paint(); }
  function better(u) { const cost = levelCost(u); if (S.lv[u] >= ARMY.best) return; if (!env.money(-cost)) return poor(cost); S.lv[u] += 1; env.play("chime", 0.8); env.tip(ARMY.units[u].name + " level " + S.lv[u] + "!"); save(); paint(); }
  function teach(k) { const cost = capCost(k); if (S.cap[k] >= ARMY.capTop) return; if (!env.money(-cost)) return poor(cost); S.cap[k] += 1; if (S.cap[k] === 1 && S.team.length < ARMY.team) S.team.push(k); env.play(S.cap[k] === 1 ? "fanfare" : "chime", 0.8); env.tip(S.cap[k] === 1 ? ARMY.captains[k].name + " joins you!" : ARMY.captains[k].name + " is level " + S.cap[k] + "."); save(); paint(); }
  function pickCap(k) { if (!S.cap[k]) return; const i = S.team.indexOf(k); if (i >= 0) { if (S.team.length > 1) S.team.splice(i, 1); } else { S.team.push(k); if (S.team.length > ARMY.team) S.team.shift(); } env.play("tick", 0.5); save(); paint(); }

  // ---------- windows ----------
  function show(what) { view = what; if (what === "war") { const next = LANDS.find((k) => S.won[k] < 1); if (S.won[isle] && next && !S.seen) { isle = next; tier = 0; } S.seen = 1; } env.panel("army"); paint(true); }
  const pips = (n, all) => { const p = el("i", "pips"); for (let i = 0; i < all; i += 1) p.append(el("b", i < n ? "on" : "")); return p; };
  function houseView(h) {
    const out = [];
    if (!S.b[h]) { const u = UNITS.find((k) => ARMY.units[k].at === h); return [el("div", "army-hello", pic("army/u_" + u + "0"), el("p", "", ARMY.units[u].name)), btn("main wide", () => grow(h), "Open ", price(houseCost(h)))]; }
    UNITS.filter((u) => ARMY.units[u].at === h).forEach((u) => {
      const wait = waiting(u); const left = room(u) - S.n[u] - wait; const n = Math.max(1, Math.min(many === "all" ? 999 : many, Math.max(1, left), many === "all" ? Math.max(1, Math.floor(env.coins() / costOf(u))) : 999));
      const bar = el("div", "army-room", el("i"), el("u"), el("b", "", say(S.n[u]) + (wait ? " +" + wait : "") + " / " + room(u))); bar.children[0].style.width = S.n[u] / room(u) * 100 + "%"; bar.children[1].style.width = Math.min(1, (S.n[u] + wait) / room(u)) * 100 + "%";
      const go = btn("main", () => train(u, n), left < 1 ? "Full" : "Train " + n, left < 1 ? "" : price(n * costOf(u))); go.disabled = left < 1;
      out.push(el("div", "army-unit", pic("army/u_" + u + "0"), el("div", "", el("h3", "", ARMY.units[u].name, el("small", "", "Lv " + S.lv[u])), bar), go));
    });
    const steps = el("div", "army-many"); [1, 5, 25, "all"].forEach((n) => { const b = btn("", () => { many = n; env.play("tick", 0.4); paint(); }, n === "all" ? "Max" : "x" + n); b.setAttribute("aria-pressed", many === n); steps.append(b); }); out.push(steps);
    const up = btn("wide", () => grow(h), pips(S.b[h], ARMY.top), S.b[h] >= ARMY.top ? "Biggest size" : "Bigger ", S.b[h] >= ARMY.top ? "" : price(houseCost(h))); up.disabled = S.b[h] >= ARMY.top; out.push(up);
    return out;
  }
  function schoolView() {
    const tabs = el("div", "army-many two"); [["units", "Army"], ["caps", "Captains"]].forEach(([k, name]) => { const b = btn("", () => { tab = k; env.play("tick", 0.4); paint(true); }, name); b.setAttribute("aria-pressed", tab === k); tabs.append(b); });
    const list = el("div", "army-list");
    if (tab === "units") UNITS.forEach((u) => { const top = S.lv[u] >= ARMY.best; const go = btn("main", () => better(u), top ? "Best" : "Level " + (S.lv[u] + 1), top ? "" : price(levelCost(u))); go.disabled = top; list.append(el("div", "army-unit", pic("army/u_" + u + "0"), el("div", "", el("h3", "", ARMY.units[u].name, el("small", "", "Lv " + S.lv[u])), el("p", "", pic("ui/ic_swords"), say(strong(u)) + (top ? "" : " \u2192 " + say(strong(u) + ARMY.units[u].power * ARMY.better)))), go)); });
    else CAPS.forEach((k) => { const C = ARMY.captains[k]; const top = S.cap[k] >= ARMY.capTop; const go = btn("main", () => teach(k), top ? "Best" : S.cap[k] ? "Level " + (S.cap[k] + 1) : "Hire", top ? "" : price(capCost(k))); go.disabled = top; const face = btn("face" + (S.cap[k] ? "" : " off"), () => pickCap(k), pic("army/c_" + k)); face.setAttribute("aria-pressed", S.team.includes(k)); face.setAttribute("aria-label", C.name + (S.team.includes(k) ? ", comes along" : "")); list.append(el("div", "army-unit", face, el("div", "", el("h3", "", C.name, S.cap[k] ? el("small", "", "Lv " + S.cap[k]) : ""), el("p", "", pic("army/p_" + k))), go)); });
    return [tabs, list];
  }
  const buffText = (k) => { const [a, n] = ISLES[k].buff; const [b, m] = ISLES[k].mine; return [PERK_KINDS[a].say(n), ARMYBUFF[b](Math.round(m * 100))]; };
  function odds(mine, other) { const box = el("div", "army-odds"); const a = el("b", "", say(mine)); const z = el("b", "", say(other)); const bar = el("i"); bar.append(el("u")); bar.firstChild.style.width = mine / Math.max(1, mine + other) * 100 + "%"; box.append(el("span", "", "You", a), bar, el("span", "", "They", z)); return box; }
  const crown = (n) => { const s = el("span", "price"); s.append(pic("army/t_crown", "crownpic"), say(n)); return s; };
  const tabsOf = (list, now, set) => { const tabs = el("div", "army-many two"); list.forEach(([k, name]) => { const b = btn("", () => { set(k); env.play("tick", 0.4); paint(true); }, name); b.setAttribute("aria-pressed", now === k); tabs.append(b); }); return tabs; };
  function mineView() {
    const list = el("div", "army-list mines"); const mine = LANDS.filter((k) => S.won[k]).sort((a, b) => risen(b) - risen(a));
    if (!mine.length) return [el("div", "army-hello", pic("army/t_mine"), pic("army/i_ants"))];
    mine.forEach((k) => {
      const up = risen(k); const calm = S.party[k] > Date.now(); const full = S.pile[k][0] >= rate(k) * M.hours * 60 - 1;
      const body = el("div", "", el("h3", "", ISLES[k].name, el("small", "", "Mine " + S.mine[k])), up ? el("p", "angry", pic("ui/ic_mad"), S.rise[k].shiny ? pic("ui/ic_gold") : "") : el("p", "", el("i", "coin"), brief(rate(k)) + "/min  ", pic("army/t_crown", "crownpic"), (Math.round(shine(k) * 10) / 10) + "/h"),
        up ? "" : el("p", "pile" + (full ? " full" : ""), el("i", "coin"), brief(S.pile[k][0]), pic("army/t_crown", "crownpic"), String(Math.floor(S.pile[k][1]))));
      const acts = el("div", "acts"); if (up) acts.append(btn("main", () => { env.panel(""); env.sail(k, S.won[k] - 1); }, "Invade")); else { const top = S.mine[k] >= M.top; const b = btn("main", () => digger(k), top ? "Best" : "Dig deeper", top ? "" : price(mineCost(k))); b.disabled = top; const p = btn("", () => party(k), calm ? "Happy" : "Party", calm ? "" : price(partyCost(k))); p.disabled = calm; acts.append(b, p); }
      list.append(el("div", "army-unit" + (up ? " risen" : ""), pic("army/" + k + "0"), body, acts));
    });
    return [list, btn("main wide", collect, "Collect everything")];
  }
  function warView() {
    const tabs = tabsOf([["map", "Islands"], ["mines", "Mines"]], warTab, (k) => { warTab = k; }); if (warTab === "mines") return [tabs, ...mineView()];
    const up = risen(isle); if (up) tier = S.won[isle] - 1;
    const grid = el("div", "army-isles"); LANDS.forEach((k) => { const b = btn("", () => { isle = k; tier = Math.min(2, S.won[k]); env.play("tick", 0.4); paint(); }, pic("army/i_" + k), el("span", "", ISLES[k].name), risen(k) ? el("em", "", pic("ui/ic_mad"), S.rise[k].shiny ? pic("ui/ic_gold") : "") : medals(S.won[k])); b.setAttribute("aria-pressed", isle === k); b.dataset.isle = k; grid.append(b); });
    const T = el("div", "army-many three"); ARMY.tiers.forEach(([name], t) => { const locked = t > S.won[isle] || (up && t !== tier); const b = btn("t" + t, () => { tier = t; env.play("tick", 0.4); paint(); }, name, S.won[isle] > t ? pic("ui/done", "icon") : ""); b.disabled = locked; b.setAttribute("aria-pressed", tier === t); if (locked) b.title = up ? "Win it back first" : "Win the one before first"; T.append(b); });
    const mine = power(); const I = ISLES[isle];
    const team = el("div", "army-team"); CAPS.filter((k) => S.cap[k]).forEach((k) => { const b = btn("face", () => pickCap(k), pic("army/c_" + k)); b.setAttribute("aria-pressed", S.team.includes(k)); b.setAttribute("aria-label", ARMY.captains[k].name); team.append(b); });
    const go = btn("main", () => { if (!UNITS.some((u) => S.n[u])) { env.tip("Train some soldiers first."); return env.play("nibble"); } env.panel(""); env.sail(isle, tier); }, "Set sail");
    return [grid, el("div", "army-plan", el("div", "who", pic("army/h_" + isle), el("div", "", el("h3", "", I.chief), el("p", "", el("i", "coin"), brief(up ? spoils(isle, tier, { rebel: true }) : reward(isle, tier)) + " ", pic("army/t_crown", "crownpic"), String(crownsFor(isle, tier, up ? { rebel: true, shiny: S.rise[isle].shiny } : {}))))), T, odds(mine, up ? rebels(isle) : theirs(isle, tier)), el("div", "last", team, go))].flatMap((x, i) => (i ? [x] : [tabs, x]));
  }
  const medals = (n) => { const m = el("i", "medals"); for (let i = 0; i < 3; i += 1) m.append(el("b", i < n ? "on" : "")); return m; };
  function hallView() {
    const tabs = tabsOf([["gifts", "Gifts"], ["swap", "Crystal shop"]], hallTab, (k) => { hallTab = k; });
    if (hallTab === "swap") {
      const grid = el("div", "army-swap"); [["crowntitles", "Titles", "lab/title_emperor"], ["crownarms", "Weapons", ""], ["crowncars", "Vehicles", "world/" + env.theme() + "/ride_starthrones"], ["crownpets", "Pets", "world/" + env.theme() + "/pet_kinglion0"]].forEach(([kind, name, art]) => { const c = el("canvas"); c.width = c.height = 96; grid.append(btn("", () => { env.panel(""); env.shop(kind); }, art ? pic(art) : c, name)); if (!art) env.paint(c, "crownarms", "kingsword"); });
      return [tabs, el("p", "purse", pic("army/t_crown", "crownpic"), say(S.crown)), grid];
    }
    const list = el("div", "army-wins"); LANDS.forEach((k) => list.append(el("div", S.won[k] ? "" : "off", pic("army/h_" + k), el("div", "", el("h3", "", ISLES[k].name), el("p", "", ...(S.won[k] ? [PERK_KINDS[ISLES[k].buff[0]].say(ISLES[k].buff[1] * S.won[k]) + ", " + ARMYBUFF[ISLES[k].mine[0]](Math.round(ISLES[k].mine[1] * S.won[k] * 100))] : ["Win here for: " + buffText(k)[0]]))), medals(S.won[k]))));
    return [tabs, list];
  }
  const NAMES = { academy: "Academy", war: "War room", hall: "Trophy hall" };
  function paint(fresh = false) {
    if (!env.open()) return; const old = $("army-body").querySelector(".army-isles, .army-list, .army-wins"); const at = !fresh && old ? [old.scrollLeft, old.scrollTop] : null;
    $("army").dataset.view = ARMY.houses[view] ? "house" : view; $("army-title").textContent = ARMY.houses[view] ? ARMY.houses[view][0] : NAMES[view]; $("army-power").lastChild.textContent = say(power());
    $("army-body").replaceChildren(...(ARMY.houses[view] ? houseView(view) : view === "academy" ? schoolView() : view === "war" ? warView() : hallView()));
    const now = $("army-body").querySelector(".army-isles, .army-list, .army-wins"); if (now && at) now.scrollTo(at[0], at[1]); else if (now && view === "war") { const b = now.querySelector("[aria-pressed=true]"); if (b) now.scrollTo(b.offsetLeft - now.clientWidth / 2 + b.offsetWidth / 2, b.offsetTop - now.clientHeight / 2 + b.offsetHeight / 2); }
  }

  // ---------- after a battle ----------
  // fallen: { unit: how many } take a nap
  const spoils = (k, t, o) => Math.round(reward(k, t) * (o.rebel ? (S.won[k] > t ? 2.4 / ARMY.again * 0.6 : 1.5) : 1) * (o.shiny ? 1.5 : 1) / 100) * 100;
  function settle(k, t, won, fallen, o = {}) {
    const gone = {}; Object.entries(fallen).forEach(([u, n]) => { const left = Math.min(S.n[u], Math.round(n * ARMY.holiday * (1 - Math.min(0.6, buff("nap"))))); if (left > 0) { S.n[u] -= left; gone[u] = left; } });
    let pay = 0; let first = false; let crowns = 0;
    if (won) { pay = spoils(k, t, o); crowns = crownsFor(k, t, o); S.crown += crowns; first = S.won[k] <= t; if (o.rebel && S.rise[k]) { delete S.rise[k]; S.reb[k] = Math.min(10, S.reb[k] + 1); } if (first && !S.won[k]) S.pile[k] = [0, 0]; S.party[k] = Math.max(S.party[k], Date.now() + 15 * 60000); if (first) S.won[k] = t + 1; S.wins += 1; env.earn(pay); env.xp(Math.round(20 + theirs(k, t) ** 0.6)); env.send({ k: "army", a: "won", isle: LANDS.indexOf(k), t }); }
    save(); tell(true); return { pay, crowns, first, gone, gifts: first ? buffText(k) : [] };
  }

  // ---------- friends ----------
  function tell(now = false) { if (!env.online() || (!now && env.time() - told < 12)) return; told = env.time(); env.send({ k: "army", p: power() }); }
  function receive(data, id) {
    if (Number.isFinite(data.p)) allies.set(id, whole(data.p, 0, 1e7));
    const name = env.nameOf(id) || "A friend";
    if (data.a === "won" && LANDS[data.isle] && ARMY.tiers[data.t]) env.tip(name + " won " + ISLES[LANDS[data.isle]].name + " (" + ARMY.tiers[data.t][0].toLowerCase() + ")!");
    if (data.a === "help" && data.to === env.id() && env.time() - (receive.at || -99) > 30) { receive.at = env.time(); env.earn(Math.min(20000, 2000 + power())); env.tip("Your army helped " + name + ". Here is a thank-you!"); env.play("coin"); }
  }

  // ---------- on the map ----------
  const spot = (name) => { const p = WORLD.places.base.props.find((o) => o[0] === name); return [p[1], p[2]]; };
  const troop = (list, me, t, name, x, y, n, k = 1, face = 1) => { const near = Math.abs(x - me.x) < 34 && me.y < y + 4 && me.y > y - 70 * k ? 0.4 : 1; list.push({ y, draw: () => env.draw(name, x, y - Math.max(0, Math.sin(t * 2.4 + n * 0.8)) * 2.5, k, face, near) }); };
  function things(list, c, me, t) {
    const rows = (u, max, x, y, dx, dy, wide, k = 0.8) => { const n = Math.min(max, S.n[u] ? Math.max(1, Math.ceil(S.n[u] / Math.max(1, room(u)) * max)) : 0); for (let i = 0; i < n; i += 1) troop(list, me, t, "u_" + u + (Math.floor(t * 2 + i) % 2), x + (i % wide) * dx, y + Math.floor(i / wide) * dy, i, k); };
    rows("puff", 15, 420, 528, 46, 44, 5); rows("bubble", 10, 1010, 528, 48, 44, 5); rows("rocket", 3, 440, 656, 92, 0, 3, 0.75); rows("plane", 3, 1010, 656, 96, 0, 3, 0.75);
    S.team.forEach((k, i) => troop(list, me, t, "c_" + k, 840 + (i - (S.team.length - 1) / 2) * 64, 500, i + 3, 0.9));
    const ships = Math.min(4, S.n.ship); for (let i = 0; i < ships; i += 1) troop(list, me, t, "u_ship0", 520 + i * 200, 960 + (i % 2) * 44, i, 0.9);
  }
  function over(c, me, t) {
    const tag = (x, y, text, colour) => { c.font = "17px Havoc, monospace"; c.textAlign = "center"; const w = c.measureText(text).width + 16; c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - w / 2, y - 17, w, 24, 7); c.fill(); c.fillStyle = colour; c.fillText(text, x, y); };
    HOUSES.forEach((h) => {
      const [x, y] = spot(h); const top = y - (h === "rocketworks" ? 256 : h === "shipyard" ? 222 : 216) + Math.sin(t * 2.4 + x) * 2; const q = S.q[h];
      if (!S.b[h]) return tag(x, top, "Open", "#ffd64a"); if (!q.list.length) return tag(x, top, "Lv " + S.b[h], "#fff8ec");
      const n = q.list.reduce((a, o) => a + o[1], 0); tag(x, top, "+" + n, "#8af0c8"); const part = 1 - Math.max(0, q.at - Date.now()) / slow(q.list[0][0]); c.fillStyle = "#2d1b3e"; c.fillRect(x - 32, top + 10, 64, 10); c.fillStyle = "#8af0c8"; c.fillRect(x - 30, top + 12, 60 * Math.min(1, Math.max(0, part)), 6);
    });
    const [wx, wy] = spot("warroom"); const mad = Object.keys(S.rise).length; tag(wx, wy - 192 + Math.sin(t * 3) * 3, mad ? "!" : LANDS.some((k) => S.won[k] && S.pile[k][0] >= rate(k) * M.hours * 60 - 1) ? "Mines full" : "Set sail", mad ? "#ff7a6a" : "#ffd64a");
    const [fx, fy] = spot("flagship"); if (Math.floor(t * 0.7) % 2 === 0) { c.fillStyle = "rgba(255,255,255,.7)"; [150, 318].forEach((x, i) => { const a = (t * 0.5 + i * 0.5) % 1; c.globalAlpha = 1 - a; c.beginPath(); c.arc(fx - 235 + x - a * 20, fy - 250 - a * 50, 7 + a * 12, 0, 7); c.fill(); }); c.globalAlpha = 1; }
    bits.forEach((b) => { c.globalAlpha = Math.min(1, b.life * 2); c.font = "19px Havoc, monospace"; c.textAlign = "center"; c.lineWidth = 5; c.strokeStyle = "#2d1b3e"; c.strokeText(b.text, b.x, b.y); c.fillStyle = "#ffd64a"; c.fillText(b.text, b.x, b.y); }); c.globalAlpha = 1;
  }
  const lights = () => [...HOUSES.filter((h) => S.b[h]).map((h) => { const [x, y] = spot(h); return [x, y - 60, 130, 0.9]; }), [860, 740, 100, 0.95], [1600, 860, 200, 0.95], [1720, 330, 110, 0.9]];
  function verb(me) { return me.place === "base" && ((Math.hypot(me.x - 1330, me.y - 900) < 90) ? "Sail" : ""); } // on the pier next to the flagship
  let dug = -9;
  function step(dt) {
    if (env.time() - dug > 2) { dug = env.time(); dig(); if (env.open() && view === "war" && warTab === "mines" && !document.querySelector("#army button:active")) paint(); }
    if (catchUp()) { if (env.time() - saved > 4) { saved = env.time(); save(); } if (env.open()) paint(); }
    if (env.open() && HOUSES.some((h) => S.q[h].list.length) && ARMY.houses[view]) { const q = S.q[view]; $("army-queue").hidden = !q.list.length; if (q.list.length) { $("army-queue").firstChild.style.width = Math.min(100, Math.max(0, 100 - (q.at - Date.now()) / slow(q.list[0][0]) * 100)) + "%"; } } else $("army-queue").hidden = true;
    for (let i = bits.length - 1; i >= 0; i -= 1) { bits[i].life -= dt; bits[i].y -= 26 * dt; if (bits[i].life <= 0) bits.splice(i, 1); }
    tell();
  }
  addEventListener("pagehide", save);
  dig(); catchUp();
  // how the next battle looks: rebels, a shiny hero, and how strong they are
  const plan = (k, t) => { const up = risen(k); return { isle: k, tier: up ? S.won[k] - 1 : t, rebel: up, shiny: up ? S.rise[k].shiny : S.won[k] > 0 && Math.random() < M.chance, power: up ? rebels(k) : theirs(k, t) }; };
  return { plan, spoils, crownsFor, revolt, rate, shine, risen, get crown() { return S.crown; }, spend(n) { S.crown -= n; save(); }, tab(w, h) { if (w) warTab = w; if (h) hallTab = h; }, step, things, over, lights, verb, show, receive, settle, power, theirs, reward, strong, buff, perk, odds, tell, buffText,
    word: (kind) => ({ barracks: S.b.barracks ? "Train" : "Open", rocketworks: S.b.rocketworks ? "Train" : "Open", hangar: S.b.hangar ? "Train" : "Open", shipyard: S.b.shipyard ? "Train" : "Open", academy: "Learn", trophyhall: "Trophies", warroom: "Map", dummy: "Train" }[kind]),
    left: (id) => allies.delete(id), allies, get state() { return S; }, save, paint };
}
