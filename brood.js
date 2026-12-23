// Dragon valley: breed small dragons, hatch and feed them, and build houses for them. They find coins for you all day.
// tier: 0 easy, 1 mixed, 2 rare, 3 rainbow, 4 gold. home: the house this kind loves
const DRAGONS = {
  leaf: { name: "Leaf dragon", tier: 0, home: "garden" }, ember: { name: "Ember dragon", tier: 0, home: "volcano" }, wave: { name: "Wave dragon", tier: 0, home: "lagoon" }, cloud: { name: "Cloud dragon", tier: 0, home: "castle" },
  bloom: { name: "Blossom dragon", tier: 1, home: "garden", from: ["leaf", "ember"] }, melon: { name: "Melon dragon", tier: 1, home: "garden", from: ["leaf", "wave"] }, candy: { name: "Cotton candy dragon", tier: 1, home: "castle", from: ["leaf", "cloud"] },
  tea: { name: "Bubble tea dragon", tier: 1, home: "lagoon", from: ["ember", "wave"] }, volt: { name: "Thunder dragon", tier: 1, home: "volcano", from: ["ember", "cloud"] }, frost: { name: "Snow dragon", tier: 1, home: "castle", from: ["wave", "cloud"] },
  moon: { name: "Moon dragon", tier: 2, home: "cave" }, crystal: { name: "Crystal dragon", tier: 2, home: "cave" }, rainbow: { name: "Rainbow dragon", tier: 3, home: "palace" }, gold: { name: "Golden emperor", tier: 4, home: "palace" },
};
const DENS = {
  garden: { name: "Mushroom tree", price: [20000, 90000, 350000] }, volcano: { name: "Cosy volcano", price: [20000, 90000, 350000] }, lagoon: { name: "Shell lagoon", price: [20000, 90000, 350000] }, castle: { name: "Cloud castle", price: [20000, 90000, 350000] },
  cave: { name: "Crystal cave", price: [80000, 300000, 1000000] }, palace: { name: "Golden palace", price: [250000, 900000, 3000000] },
};
const BROOD = {
  room: [2, 4, 6], meadow: 2, nests: 3, // how many live in a house, outside, and how many eggs at once
  earn: [120, 400, 1500, 5000, 12000], // coins a minute, when grown
  young: 0.25, outside: 0.6, loves: 1.5, better: [1, 1.1, 1.25], holds: 60, // a pile holds this many minutes
  pair: [10000, 40000, 150000, 400000, 800000], hatch: [40, 80, 150, 240, 300], rest: 60, warm: 0.08, warms: 5,
  food: [300, 1000, 4000, 10000, 20000], hungry: [20, 35, 50, 70, 90], meals: 3,
  sell: [5000, 20000, 90000, 350000, 1000000], egg: 20000, shiny: 0.08,
};

// What may come out of an egg: [kind, chance]
function dragonOdds(a, b) {
  const A = DRAGONS[a].tier; const B = DRAGONS[b].tier; const list = {}; const add = (kind, part) => { list[kind] = (list[kind] || 0) + part; };
  const mix = Object.keys(DRAGONS).find((k) => DRAGONS[k].from && a !== b && DRAGONS[k].from.includes(a) && DRAGONS[k].from.includes(b));
  let left = 1; const chance = (kind, part) => { add(kind, part); left -= part; };
  if (mix) chance(mix, 0.75);
  else if (a !== b && A === 1 && B === 1) { chance("moon", 0.25); chance("crystal", 0.15); }
  else if (a !== b && A === 2 && B === 2) { chance("rainbow", 0.4); chance("gold", 0.02); }
  else if (A + B >= 5 && A < 4 && B < 4) chance("gold", 0.15);
  add(a, left / 2); add(b, left / 2); return Object.entries(list).sort((x, y) => y[1] - x[1]);
}

// env: what every new map gets, and panel, open(), flies(place)
function makeBrood(env) {
  const $ = (id) => document.getElementById(id); const KINDS = Object.keys(DRAGONS); const HOUSES = Object.keys(DENS); const place = WORLD.places.dragons; const at = (kind) => place.props.find((p) => p[5] === kind);
  const dens = Object.fromEntries(HOUSES.map((k) => [k, at("den_" + k)])); const NAMES1 = ["Mochi", "Pip", "Biscuit", "Noodle", "Pickle", "Sunny", "Peanut", "Bubbles", "Waffle", "Momo", "Pudding", "Ziggy", "Tofu", "Coco", "Bean", "Lulu", "Dumpling", "Kiwi", "Nugget", "Poppy"];
  const any = (a, b) => a + Math.random() * (b - a); const pick = (list) => list[Math.floor(Math.random() * list.length)]; const say = (n) => Math.round(n).toLocaleString("en"); const brief = (n) => (n >= 1e6 ? Math.round(n / 1e5) / 10 + "M" : n >= 1e4 ? Math.round(n / 1000) + "K" : say(n));
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0); const known = (k) => Object.hasOwn(DRAGONS, k);
  const clean = (v) => (typeof v === "string" ? v.replace(/[^\p{L}\p{N} '!.-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12) : ""); // a name you give
  let was = {}; try { was = JSON.parse(env.store("brood") || "{}") || {}; } catch (e) {}
  const now0 = Date.now(); const list0 = (v) => (Array.isArray(v) ? v.filter((o) => o && known(o.kind)) : []);
  const S = { d: list0(was.d).slice(0, 38).map((o, i) => ({ id: i + 1, kind: o.kind, shiny: o.shiny === true, name: clean(o.name) || pick(NAMES1), age: Math.floor(num(o.age, BROOD.meals)), next: num(o.next, now0 + 1e5), rest: num(o.rest, now0 + 1e5) })),
    eggs: list0(was.eggs).slice(0, BROOD.nests).map((o) => ({ kind: o.kind, shiny: o.shiny === true, ends: num(o.ends, now0 + 3e5), warm: Math.floor(num(o.warm, 9)), told: false })), lv: Object.fromEntries(HOUSES.map((k) => [k, Math.floor(num(was.lv && was.lv[k], 3))])), gold: num(was.gold, 1e9), at: num(was.at, now0) || now0, found: Object.fromEntries(KINDS.map((k) => [k, Math.floor(num(was.found && was.found[k], 1e6))])), pal: Math.floor(num(was.pal, 38)), started: was.started === true };
  let ids = S.d.length; let keep = 0; const save = () => { keep = 0; env.store("brood", JSON.stringify({ ...S, pal: S.d.findIndex((o) => o.id === S.pal) + 1 })); };
  const friends = new Map(); const spots = new Map(); const pals = new Map();
  let bits = []; let reveal = null; let love = null; let told = 0; let view = "pair"; let house = "garden"; let chosen = []; let drawn = 0; let sure = 0;
  const tier = (o) => DRAGONS[o.kind].tier; const grown = (o) => o.age >= BROOD.meals; const hungry = (o) => !grown(o) && Date.now() >= o.next;
  const room = () => BROOD.meadow + HOUSES.reduce((n, k) => n + (S.lv[k] ? BROOD.room[S.lv[k] - 1] : 0), 0);
  function homes() { // who lives where: first everybody who loves a house, then the others
    const free = Object.fromEntries(HOUSES.map((k) => [k, S.lv[k] ? BROOD.room[S.lv[k] - 1] : 0])); const out = new Map(); const best = [...S.d].sort((a, b) => tier(b) - tier(a) || a.id - b.id);
    best.forEach((o) => { const k = DRAGONS[o.kind].home; if (free[k]) { free[k] -= 1; out.set(o.id, k); } }); best.forEach((o) => { if (out.has(o.id)) return; const k = HOUSES.find((q) => free[q]); if (k) free[k] -= 1; out.set(o.id, k || ""); }); return out;
  }
  const income = (o, home) => BROOD.earn[tier(o)] * (grown(o) ? 1 : BROOD.young) * (o.shiny ? 2 : 1) * (home ? BROOD.better[S.lv[home] - 1] * (DRAGONS[o.kind].home === home ? BROOD.loves : 1) : BROOD.outside);
  const rate = () => { const where = homes(); return S.d.reduce((n, o) => n + income(o, where.get(o.id)), 0); };
  const worth = (o) => Math.round(BROOD.sell[tier(o)] * (grown(o) ? 1 : 0.4) * (o.shiny ? 3 : 1));
  const pic = (kind, age, t) => "brood/" + kind + (age >= BROOD.meals ? "" : "_s") + (Math.floor(t * 4) % 2);
  function stars(x, y, many, colours, heart = false) { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-30, 30), y: y + any(-20, 20), vx: any(-120, 120), vy: any(-170, -20), life: any(0.6, 1.5), colour: colours[i % colours.length], heart }); }
  const level = (k) => Math.max(S.lv[k], ...[...friends.entries()].filter(([id]) => env.here(id)).map(([, o]) => o.lv[HOUSES.indexOf(k)]));
  function show() { HOUSES.forEach((k) => { const n = level(k); dens[k][0] = n ? "den_" + k + n : "buildsign"; }); } show();
  const tell = () => { if (!env.online()) return; const where = homes(); env.send({ k: "brood", lv: HOUSES.map((k) => S.lv[k]), d: S.d.filter((o) => o.id !== S.pal).slice(0, 38).map((o) => [KINDS.indexOf(o.kind), o.shiny ? 1 : 0, grown(o) ? 1 : 0, HOUSES.indexOf(where.get(o.id))]) }); };
  const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  function receive(data, from) { if (Array.isArray(data.lv) && data.lv.length === 6 && data.lv.every((v) => whole(v, 0, 3)) && Array.isArray(data.d) && data.d.length <= 38 && data.d.every((o) => Array.isArray(o) && whole(o[0], 0, 13) && whole(o[1], 0, 1) && whole(o[2], 0, 1) && whole(o[3], -1, 5))) { friends.set(from, { lv: data.lv, d: data.d.map(([k, s, g, h]) => ({ kind: KINDS[k], shiny: s === 1, age: g ? BROOD.meals : 0, home: HOUSES[h] || "" })) }); show(); } }

  // ---------- eggs ----------
  const layEgg = (kind, shiny) => { S.eggs.push({ kind, shiny, ends: Date.now() + BROOD.hatch[DRAGONS[kind].tier] * 1000, warm: 0, told: false }); save(); };
  const ready = () => S.eggs.findIndex((e) => Date.now() >= e.ends);
  function hatch() {
    const i = ready(); const [, x, y] = at("hatchery");
    if (i < 0) {
      if (!S.eggs.length) return env.tip("The nests are empty. Buy an egg at the stand, or let two dragons meet at the heart.");
      const e = [...S.eggs].filter((o) => o.warm < BROOD.warms).sort((a, b) => a.ends - b.ends)[0]; if (!e) return env.tip("The eggs are cosy and warm. Only a little longer!");
      e.warm += 1; e.ends -= BROOD.hatch[DRAGONS[e.kind].tier] * 1000 * BROOD.warm; stars(x + (S.eggs.indexOf(e) - 1) * 68, y - 50, 8, ["#ff8ad0", "#ffd0e0"], true); env.play("chime", 0.4); return save();
    }
    if (S.d.length >= room()) { env.play("nibble"); return env.tip("This egg is ready, but there is no bed left! Build a house, make one bigger, or sell a dragon."); }
    const [e] = S.eggs.splice(i, 1); const first = !S.found[e.kind]; ids += 1; const o = { id: ids, kind: e.kind, shiny: e.shiny, name: pick(NAMES1), age: 0, next: Date.now() + 3000, rest: 0 }; S.d.push(o); S.found[e.kind] += 1; save(); tell();
    reveal = { t: 0, o, first }; env.play(tier(o) > 1 ? "win" : "chest"); env.play("roar", 0.25); stars(x, y - 60, 90, ["#ffd64a", "#fff", "#ff8ad0", "#8af0ff"]); env.xp(30 * (1 + tier(o)) ** 2);
    env.tip((e.shiny ? "WOW, a shiny one! " : "") + DRAGONS[e.kind].name + " " + o.name + " says hello!" + (first ? " A new one for your book!" : ""));
  }
  function feed() {
    const list = S.d.filter(hungry); const [, x, y] = at("feastbowl"); if (!list.length) return env.tip(S.d.some((o) => !grown(o)) ? "Your little ones are still full. Come back in a moment." : "Star fruit for baby dragons. You have none right now.");
    let fed = 0; let big = 0; for (const o of list.sort((a, b) => tier(a) - tier(b))) { if (!env.money(-BROOD.food[tier(o)])) break; o.age += 1; o.next = Date.now() + BROOD.hungry[tier(o)] * 1000; fed += 1; if (grown(o)) { big += 1; const p = spots.get("me" + o.id); if (p) stars(p.x, p.y - 40, 40, ["#ffd64a", "#fff", "#8af0ff"]); } }
    if (!fed) { env.play("nibble"); return env.tip("You need " + say(BROOD.food[tier(list[0])]) + " coins for star fruit."); }
    env.play("munch"); stars(x, y - 40, 20, ["#ff8ad0", "#ffd64a"], true); env.xp(10 * fed); env.tip(big ? (big > 1 ? big + " dragons are" : list.find(grown).name + " is") + " all grown up now!" : "Munch munch! " + fed + (fed > 1 ? " babies are" : " baby is") + " happy."); save(); tell();
  }
  function collect() { const many = Math.floor(S.gold); if (many < 1) return env.tip(S.d.length ? "Your dragons bring " + say(rate()) + " coins a minute. Come back soon." : "Your dragons will put coins here. First you need a dragon!"); S.gold -= many; env.earn(many); env.play("treasure"); const [, x, y] = at("dragonpile"); stars(x, y - 40, 50, ["#ffd64a", "#fff2a0"]); save(); }
  const cost = () => (chosen.length === 2 ? BROOD.pair[Math.max(...chosen.map(tier))] : 0);
  function pair() {
    if (chosen.length < 2) return; if (S.eggs.length >= BROOD.nests) { env.play("nibble"); return env.tip("All three nests are full. Hatch an egg first."); } if (chosen.some((o) => Date.now() < o.rest)) return env.play("nibble");
    if (!env.money(-cost())) { env.play("nibble"); return env.tip("You need " + say(cost() - env.coins()) + " more coins for the date."); }
    let r = Math.random(); const list = dragonOdds(chosen[0].kind, chosen[1].kind); const [kind] = list.find(([, part]) => (r -= part) < 0) || list[0]; const shiny = Math.random() < BROOD.shiny * (1 + chosen.filter((o) => o.shiny).length);
    chosen.forEach((o) => { o.rest = Date.now() + BROOD.rest * 1000; }); love = { t: 0, two: chosen.map((o) => o.kind), kind }; layEgg(kind, shiny); chosen = []; env.panel(""); env.play("chime"); env.xp(60); env.tip("Love is in the air! An egg is on its way to the nests.");
  }

  // ---------- every moment ----------
  function step(dt) {
    const now = Date.now(); const per = rate(); S.gold = Math.max(S.gold, Math.min(per * BROOD.holds, S.gold + per / 60000 * Math.max(0, now - S.at))); S.at = now; if ((keep += dt) > 20) save();
    S.eggs.forEach((e) => { if (!e.told && now >= e.ends) { e.told = true; env.tip("An egg is ready to hatch in Dragon valley!"); env.play("chime", 0.5); } });
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.heart ? 20 : 170) * dt; }); bits = bits.filter((p) => p.life > 0);
    if (env.me.place !== "dragons") { told = 0; reveal = null; love = null; if (spots.size) spots.clear(); return; }
    if (!S.started) { S.started = true; layEgg("leaf", false); env.tip("Welcome to Dragon valley! Somebody left an egg for you in the nests. Keep it warm!"); }
    if (env.online() && (told -= dt) <= 0) { told = 5; tell(); show(); }
    if (reveal && (reveal.t += dt) > 3.6) reveal = null;
    if (love && (love.t += dt) > 3.2) love = null; else if (love && !env.calm() && Math.random() < dt * 14) { const [, x, y] = at("lovenest"); bits.push({ x: x + any(-60, 60), y: y - any(30, 90), vx: any(-10, 10), vy: any(-70, -30), life: 1.4, colour: pick(["#ff5a7a", "#ff8ac4"]), heart: true }); }
    const where = homes(); const all = S.d.filter((o) => o.id !== S.pal).map((o) => ["me" + o.id, o, where.get(o.id)]); friends.forEach((f, id) => { if (env.here(id)) f.d.forEach((o, i) => all.push([id + ":" + i, o, o.home])); });
    const live = new Set(all.map(([key]) => key)); [...spots.keys()].forEach((key) => { if (!live.has(key)) spots.delete(key); });
    all.forEach(([key, o, home]) => {
      const base = !grown(o) ? [750, 640, 200, 55] : home ? [dens[home][1], dens[home][2] + 62, 118, 42] : [750, 470, 150, 34]; const goal = () => [base[0] + any(-1, 1) * base[2], base[1] + any(-1, 1) * base[3]];
      let p = spots.get(key); if (!p || p.home !== base[0] + base[1]) { const [x, y] = p ? [p.x, p.y] : goal(); p = { x, y, to: goal(), wait: any(0, 3), face: 1, home: base[0] + base[1], beat: any(0, 6) }; spots.set(key, p); }
      p.o = o; p.up = (p.up || 0) + ((p.go && grown(o) ? 16 : 0) - (p.up || 0)) * Math.min(1, dt * 4); if ((p.wait -= dt) > 0) return; const dx = p.to[0] - p.x; const dy = p.to[1] - p.y; const d = Math.hypot(dx, dy); if (d < 5) { p.go = false; p.wait = any(1, 5); p.to = goal(); return; } p.go = true; const v = d > 300 ? 160 : 44; p.x += dx / d * v * dt; p.y += dy / d * v * dt; if (Math.abs(dx) > 3) p.face = Math.sign(dx);
    });
  }

  // ---------- using things ----------
  const signs = { lovenest: () => "Breed", hatchery: () => (ready() >= 0 ? "Hatch" : S.eggs.some((e) => e.warm < BROOD.warms) ? "Warm" : "Look"), eggstand: () => "Eggs", dragonbook: () => "Read", feastbowl: () => "Feed", dragonpile: () => "Collect" };
  const word = (key) => (signs[key] ? signs[key]() : S.lv[key.slice(4)] ? "Visit" : "Build");
  function use(key) {
    if (key === "hatchery") return hatch(); if (key === "feastbowl") return feed(); if (key === "dragonpile") return collect(); if (key === "eggstand") return env.shop("eggs");
    if (key.startsWith("den_")) { house = key.slice(4); if (!S.lv[house]) return env.shop("dens", house); view = "home"; chosen = []; } else { view = key === "dragonbook" ? "book" : "pair"; chosen = []; } sure = 0; paint(); env.panel("brood");
  }
  const EGGS = Object.fromEntries(KINDS.filter((k) => !DRAGONS[k].tier).map((k) => [k, { name: DRAGONS[k].name.replace("dragon", "egg"), price: BROOD.egg }]));
  const shops = {
    eggs: { name: "Dragon eggs", goods: EGGS, icon: (k) => "brood/" + k + "_egg", once: true, stop: () => (S.eggs.length >= BROOD.nests ? "All three nests are full. Hatch an egg first." : ""), noteOf: (k) => "Loves the " + DENS[DRAGONS[k].home].name.toLowerCase() + ". Two different dragons make new kinds!", buy(k) { layEgg(k, Math.random() < BROOD.shiny / 2); env.play("win", 0.6); env.tip("The egg is in the nest. Keep it warm!"); const [, x, y] = at("hatchery"); stars(x, y - 40, 40, ["#fff", "#ffd64a"]); } },
    dens: { name: "Dragon houses", get goods() { return Object.fromEntries(HOUSES.map((k) => [k, { name: DENS[k].name + (S.lv[k] ? " " + Math.min(3, S.lv[k] + 1) : ""), price: DENS[k].price[Math.min(2, S.lv[k])] }])); }, icon: (k) => "world/normal/den_" + k + Math.min(3, S.lv[k] + 1), once: true, first: () => house, stop: (k) => (S.lv[k] >= 3 ? "This house is as big as it gets." : ""),
      noteOf: (k) => (S.lv[k] >= 3 ? "Finished! " : "") + "Beds for " + BROOD.room[Math.min(2, S.lv[k])] + " dragons. Half as many coins again from: " + KINDS.filter((q) => DRAGONS[q].home === k).map((q) => DRAGONS[q].name.replace(" dragon", "")).join(", ") + ".",
      buy(k) { S.lv[k] += 1; save(); show(); tell(); const [, x, y] = dens[k]; stars(x, y - 60, 120, ["#ffd64a", "#fff", "#ff8ad0", "#8af0ff"]); env.play("win"); env.play("roar", 0.4); env.xp(Math.sqrt(DENS[k].price[S.lv[k] - 1])); env.tip(DENS[k].name + ": beds for " + BROOD.room[S.lv[k] - 1] + " dragons!"); } },
  };
  function back(c, w, h, t) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5a4ab0"); g.addColorStop(0.6, "#e896cc"); g.addColorStop(1, "#ffd8b8"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; for (let i = 0; i < 24; i += 1) c.fillRect((i * 97) % w, (i * 41) % (h * 0.6), 2, 2); c.fillStyle = "#fff4fc"; for (let i = 0; i < 9; i += 1) { c.beginPath(); c.ellipse(i * w / 8, h + 6 + Math.sin(t + i) * 2, w / 11, 26, 0, 0, 7); c.fill(); } }
  function put(c, name, x, y, k, face = 1) { const image = env.picture(name); if (!image.naturalWidth) return; c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(face * k, k); c.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight); c.restore(); }
  function mirror(c, kind, key, t, w, h) { c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; back(c, w, h, t); if (kind === "eggs") { put(c, "brood/" + key + "_egg", w * 0.3, h - 14 + Math.sin(t * 9) * (Math.sin(t * 1.3) > 0.4 ? 2 : 0), 2); put(c, pic(key, 3, t), w * 0.68, h - 14 - Math.abs(Math.sin(t * 2)) * 8, 1.5); } else { const image = env.picture("world/normal/den_" + key + Math.min(3, S.lv[key] + 1)); if (image.naturalHeight) put(c, "world/normal/den_" + key + Math.min(3, S.lv[key] + 1), w / 2, h - 6, Math.min(1.3, h * 0.94 / image.naturalHeight)); } }

  // ---------- the window ----------
  const el = (tag, text = "", name = "") => { const o = document.createElement(tag); if (text) o.textContent = text; if (name) o.className = name; return o; }; const coin = () => el("i", "", "coin");
  const img = (src) => { const o = document.createElement("img"); o.src = "art/" + src + ".png"; o.alt = ""; return o; };
  function button(parts, main, go) { const b = el("button", "", main ? "main" : ""); b.append(...parts); b.addEventListener("click", go); return b; }
  function tile(o, on, note) { const b = el("button", "", (on ? "on " : "") + (o.shiny ? "shiny" : "")); b.setAttribute("aria-label", DRAGONS[o.kind].name + " " + o.name); b.setAttribute("aria-pressed", on); b.append(img("brood/" + o.kind + (grown(o) ? "0" : "_s0")), el("span", note || o.name)); return b; }
  function paint() {
    const book = view === "book"; $("brood-view").hidden = $("brood-side").hidden = book; $("brood-all").hidden = !book; $("brood-book").hidden = !book; $("brood-grid").hidden = book; const where = homes();
    if (book) {
      $("brood-name").textContent = "Dragon book " + KINDS.filter((k) => S.found[k]).length + "/" + KINDS.length; const how = { moon: "Two different mixed dragons, 25%", crystal: "Two different mixed dragons, 15%", rainbow: "Moon and Crystal, 40%", gold: "Rainbow and a rare one, 15%" };
      $("brood-book").replaceChildren(...KINDS.map((k) => { const li = el("li", "", S.found[k] ? "" : "off"); const D = DRAGONS[k]; li.append(img("brood/" + k + "0"), el("b", S.found[k] ? D.name : "?"), el("span", D.from ? D.from.map((q) => DRAGONS[q].name.replace(" dragon", "")).join(" and ") : how[k] || "Egg stand")); return li; })); return;
    }
    chosen = chosen.filter((o) => S.d.includes(o)); const pairing = view === "pair"; const list = pairing ? S.d.filter(grown) : S.d.filter((o) => !house || where.get(o.id) === house); $("brood-name").textContent = pairing ? "Heart nest" : house ? DENS[house].name : "My dragons";
    if (!pairing && !chosen.length && list.length) chosen = [list[0]];
    $("brood-grid").replaceChildren(...list.map((o) => { const rest = pairing ? Math.ceil((o.rest - Date.now()) / 1000) : 0; const b = tile(o, chosen.includes(o), rest > 0 ? "Zzz " + rest : ""); if (rest > 0) b.classList.add("tired"); b.addEventListener("click", () => { sure = 0; if (rest > 0 && Date.now() < o.rest) return env.play("nibble"); env.play("tick", 0.4); if (!pairing) chosen = [o]; else chosen = chosen.includes(o) ? chosen.filter((q) => q !== o) : [...chosen.slice(-1), o]; paint(); }); return b; }));
    $("brood-call").hidden = pairing || !chosen.length; if (!pairing && chosen.length && document.activeElement !== $("brood-rename")) $("brood-rename").value = chosen[0].name;
    const go = $("brood-go"); const odds = $("brood-odds"); odds.replaceChildren(); go.replaceChildren(); let words = "";
    if (pairing) {
      words = list.length < 2 ? "You need two grown dragons. Hatch eggs, and feed the babies three times." : chosen.length < 2 ? "Choose two dragons." : "";
      if (chosen.length === 2) { odds.append(...dragonOdds(chosen[0].kind, chosen[1].kind).map(([k, part]) => { const s = el("span", "", S.found[k] ? "" : "new"); s.append(img("brood/" + k + "0"), el("b", Math.round(part * 100) + "%")); s.title = S.found[k] ? DRAGONS[k].name : "?"; return s; })); const b = button([coin(), say(cost())], true, pair); b.classList.toggle("poor", env.coins() < cost()); b.setAttribute("aria-label", "Breed for " + cost() + " coins"); go.append(b); }
    } else {
      const [o] = chosen; if (o) {
        const live = where.get(o.id); const mine = S.pal === o.id; words = (o.shiny ? "Shiny " : "") + DRAGONS[o.kind].name + ". " + (grown(o) ? "" : "Still a baby. ") + "Brings " + say(income(o, live)) + " coins a minute" + (DRAGONS[o.kind].home === live ? ", and loves this house." : ". It would love the " + DENS[DRAGONS[o.kind].home].name.toLowerCase() + ".");
        go.append(button([mine ? "Stay home" : "Come along"], !mine, () => { S.pal = mine ? 0 : o.id; save(); tell(); env.play("chime", 0.6); if (!mine) env.tip(o.name + " flies along with you now!"); paint(); }), button([sure === o.id ? "Sure? " : "Sell ", coin(), brief(worth(o))], false, () => { if (sure !== o.id) { sure = o.id; return paint(); } const many = worth(o); S.d.splice(S.d.indexOf(o), 1); if (mine) S.pal = 0; sure = 0; chosen = []; env.money(many); env.play("treasure", 0.6); env.tip(o.name + " moves to a lovely family."); save(); tell(); paint(); }));
      } else words = house ? "Nobody lives here yet. Hatch an egg!" : "You have no dragons yet. Hatch an egg!";
      if (house && S.lv[house] < 3) go.append(button(["Bigger"], false, () => env.shop("dens", house)));
    }
    $("brood-say").textContent = words; $("brood-say").hidden = !words; look();
  }
  function rename() { const [o] = chosen; const box = $("brood-rename"); const name = clean(box.value); if (view !== "home" || !o) return; if (!name) { box.value = o.name; return; } if (name !== o.name) { o.name = name; save(); env.play("chime", 0.5); env.tip("From now on the name is " + name + "!"); } box.value = name; paint(); }
  $("brood-rename").addEventListener("change", rename); $("brood-rename").addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") $("brood-rename").blur(); }); $("brood-rename").addEventListener("keyup", (e) => e.stopPropagation());
  $("brood-all").addEventListener("click", () => { view = "home"; house = ""; chosen = []; sure = 0; env.play("tick", 0.4); paint(); });
  function look() { if (!drawn) drawn = requestAnimationFrame(function again(now) { if (!env.open()) { drawn = 0; return; } drawn = requestAnimationFrame(again); if (view !== "book") scene(now / 1000); }); }
  function scene(now) {
    const t = env.calm() ? 0 : now; const board = $("brood-view"); const c = board.getContext("2d"); const w = board.width; const h = board.height; c.imageSmoothingEnabled = false; back(c, w, h, t);
    if (view === "pair") { put(c, "world/normal/lovenest", w / 2, h - 2, 1); const near = chosen.length === 2 ? 58 : 110; [0, 1].forEach((i) => { const x = w / 2 + (i ? near : -near); if (chosen[i]) put(c, pic(chosen[i].kind, 3, t + i * 0.1), x, h - 22 - Math.abs(Math.sin(t * 3 + i)) * 7, 1.05, i ? -1 : 1); else { c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(x, h - 60, 32, 36, 0, 0, 7); c.fill(); c.fillStyle = "#6a4aa8"; c.font = "36px Havoc, monospace"; c.textAlign = "center"; c.fillText("?", x, h - 48); } }); if (chosen.length === 2) for (let i = 0; i < 8; i += 1) { const k = (t * 0.5 + i / 8) % 1; c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? "#ff5a7a" : "#ffd0e0"; heart(c, w / 2 + Math.sin(i * 3 + t) * 34, h - 70 - k * 90, 7 + i % 3 * 2); } c.globalAlpha = 1; return; }
    const mark = house || (chosen[0] && homes().get(chosen[0].id)); const image = mark ? env.picture("world/normal/den_" + mark + S.lv[mark]) : {}; if (image.naturalHeight) put(c, "world/normal/den_" + mark + S.lv[mark], w * 0.3, h - 6, Math.min(0.9, (h - 8) / image.naturalHeight)); const [o] = chosen; if (!o) return; put(c, pic(o.kind, o.age, t), w * 0.74, h - 12 - Math.abs(Math.sin(t * 2.4)) * 10, grown(o) ? 1.5 : 2); if (o.shiny) glitter(c, w * 0.74, h - 80, t, 80);
  }

  // ---------- on the map ----------
  function heart(c, x, y, r) { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); c.fill(); }
  function glitter(c, x, y, t, r) { for (let i = 0; i < 6; i += 1) { const k = (t * 0.8 + i / 6) % 1; const s = Math.sin(k * Math.PI) * 5; const a = i * 2.4; c.fillStyle = i % 2 ? "#fff" : "#ffe27a"; const px = Math.round(x + Math.cos(a) * r * 0.6); const py = Math.round(y + Math.sin(a) * r * 0.55); c.fillRect(px - s, py - 1, s * 2 + 1, 2); c.fillRect(px - 1, py - s, 2, s * 2 + 1); } }
  function body(c, o, x, y, up, face, t) { c.fillStyle = "rgba(60,40,110,.25)"; c.beginPath(); c.ellipse(x, y, grown(o) ? 30 : 18, grown(o) ? 8 : 5, 0, 0, 7); c.fill(); put(c, "brood/" + o.kind + (grown(o) ? "" : "_s") + (Math.floor(t * (up > 3 ? 7 : 1.6)) % 2), x, y + 4 - up, 1, face); if (o.shiny) glitter(c, x, y - 44 - up, t, grown(o) ? 58 : 36); }
  function things(list, c, me, t) {
    spots.forEach((p) => list.push({ y: p.y, draw() { const { o } = p; const hop = p.go && !grown(o) ? Math.abs(Math.sin(t * 9 + p.beat)) * 6 : 0; body(c, o, p.x, p.y, p.up + hop + (p.up > 3 ? Math.sin(t * 4 + p.beat) * 3 : 0), p.face, t + p.beat); if (o.name && Math.hypot(me.x - p.x, me.y - p.y) < 130) label(c, o.name, p.x, p.y + 17); if (o.next !== undefined && hungry(o)) bubble(c, p.x, p.y - 76, t, "#ff8a3c"); } }));
    const [, x, y] = at("hatchery"); list.push({ y: y + 0.2, draw() { S.eggs.forEach((e, i) => { if (love && i === S.eggs.length - 1 && love.t < 2.6) return; const ex = x + (i - 1) * 68; const left = e.ends - Date.now(); const wob = left < 8000 ? Math.sin(t * 24) * (left < 0 ? 0.12 : 0.06) : 0; const image = env.picture("brood/" + e.kind + "_egg"); if (image.naturalWidth) { c.save(); c.translate(ex, y - 24); c.rotate(wob); c.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight); c.restore(); } if (e.shiny) glitter(c, ex, y - 52, t, 34); if (left < 0) return bubble(c, ex, y - 100, t, "#8af07a"); const part = 1 - left / 1000 / BROOD.hatch[DRAGONS[e.kind].tier]; c.fillStyle = "#2d1b3e"; c.fillRect(ex - 24, y - 94, 48, 10); c.fillStyle = "#fff4d8"; c.fillRect(ex - 22, y - 92, 44, 6); c.fillStyle = "#ff8ac4"; c.fillRect(ex - 22, y - 92, 44 * Math.max(0, Math.min(1, part)), 6); }); } });
    if (love) { const [, lx, ly] = at("lovenest"); list.push({ y: ly + 0.2, draw() { const k = Math.min(1, love.t / 1.2); [0, 1].forEach((i) => put(c, pic(love.two[i], 3, t), lx + (i ? 1 : -1) * (100 - k * 60), ly - 20 - Math.abs(Math.sin(t * 5)) * 8, 0.8, i ? -1 : 1)); } }); }
  }
  function label(c, name, x, y) { c.font = "12px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "#2d1b3e"; c.strokeText(name, x, y); c.fillStyle = "#fff4d8"; c.fillText(name, x, y); }
  function bubble(c, x, y, t, colour) { const top = y + Math.sin(t * 3) * 3; c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, top, 13, 0, 7); c.moveTo(x - 6, top + 10); c.lineTo(x + 6, top + 10); c.lineTo(x, top + 19); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, top, 11, 0, 7); c.fill(); c.fillStyle = colour; c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * (i % 2 ? 4 : 8), top + Math.sin(a) * (i % 2 ? 4 : 8)); } c.fill(); }
  function over(c, t) {
    const [, x, y] = at("hatchery"); if (S.gold > rate() * 2 && S.d.length) bubble(c, at("dragonpile")[1], at("dragonpile")[2] - 118, t, "#ffc02c");
    if (love && love.t > 1.4) { const [, lx, ly] = at("lovenest"); const k = Math.min(1, (love.t - 1.4) / 1.2); const i = S.eggs.length - 2; if (k < 1) put(c, "brood/" + love.kind + "_egg", lx + (x + i * 68 - lx) * k, ly - 40 + (y - 24 - ly + 40) * k - Math.sin(k * Math.PI) * 120, 1); }
    bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 2); c.fillStyle = p.colour; if (p.heart) heart(c, p.x, p.y, 6); else c.fillRect(Math.round(p.x), Math.round(p.y), 4, 4); }); c.globalAlpha = 1;
    if (reveal) { const k = Math.min(1, reveal.t / 0.5); const cy = y - 156; c.save(); c.globalAlpha = Math.min(1, (3.6 - reveal.t) * 2); c.translate(x, cy); c.fillStyle = reveal.o.shiny || tier(reveal.o) > 1 ? "rgba(255,214,74,.5)" : "rgba(255,255,255,.45)"; for (let i = 0; i < 12; i += 1) { const a = i * Math.PI / 6 + t * 0.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 150 * k, Math.sin(a) * 150 * k); c.lineTo(Math.cos(a + 0.26) * 150 * k, Math.sin(a + 0.26) * 150 * k); c.fill(); } c.translate(0, 60); put(c, pic(reveal.o.kind, 0, t), 0, 0, 2 * k); if (reveal.o.shiny) glitter(c, 0, -60, t, 110); c.font = "20px Havoc, sans-serif"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = "#2d1b3e"; const words = (reveal.o.shiny ? "Shiny " : "") + DRAGONS[reveal.o.kind].name + (reveal.first ? " NEW!" : ""); c.strokeText(words, 0, 26); c.fillStyle = "#ffe27a"; c.fillText(words, 0, 26); c.restore(); }
  }
  // Your dragon friend flies behind you on every map outside. p.dragon: "leaf", or "leaf*" when shiny
  const palOf = () => { const o = S.d.find((q) => q.id === S.pal); return o ? o.kind + (grown(o) ? "" : "-") + (o.shiny ? "*" : "") : ""; };
  const nameOfPal = () => { const o = S.d.find((q) => q.id === S.pal); return o ? o.name : ""; };
  const goodPal = (v) => (typeof v === "string" && known(v.replace(/-?\*?$/, "")) ? v : "");
  function friend(list, c, id, p, v, t, dt, name) { if (!v || !env.flies(p.place) || p.place !== env.me.place) { pals.delete(id); return; } const o = { kind: v.replace(/-?\*?$/, ""), shiny: v.endsWith("*"), age: v.includes("-") ? 0 : BROOD.meals }; const tx = p.x - (p.face || 1) * 62; const ty = p.y - 3; let q = pals.get(id); if (!q || q.place !== p.place) { q = { x: tx, y: ty, place: p.place, face: 1 }; pals.set(id, q); } const k = Math.min(1, dt * 3.4); q.x += (tx - q.x) * k; q.y += (ty - q.y) * k; const d = p.x - q.x; if (Math.abs(d) > 8) q.face = Math.sign(d); list.push({ y: q.y, draw() { body(c, o, q.x, q.y, 20 + (p.hop || 0) + Math.sin(t * 3) * 5, q.face, t); if (name) label(c, name, q.x, q.y + 17); } }); }
  return { step, use, word, shops, mirror, things, over, receive, friend, goodPal, palOf, nameOfPal, clean, rate, room, hatch, get state() { return S; }, left: (id) => { friends.delete(id); pals.delete(id); show(); } };
}
