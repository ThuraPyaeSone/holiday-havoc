// The crop fields: buy a field, plant, water, harvest and sell. Helpers and farming pets do it for you.
const CROPS = { // gap: seconds a watered plant grows. waters: how often until it is ripe. seed and sell: coins for one plant
  wheat: { name: "Wheat", seed: 4, sell: 12, waters: 1, gap: 35 },
  carrot: { name: "Carrots", seed: 8, sell: 24, waters: 2, gap: 28 },
  tomato: { name: "Tomatoes", seed: 14, sell: 40, waters: 2, gap: 40 },
  corn: { name: "Corn", seed: 22, sell: 62, waters: 2, gap: 52 },
  berry: { name: "Berries", seed: 35, sell: 98, waters: 2, gap: 68 },
  pumpkin: { name: "Pumpkins", seed: 60, sell: 165, waters: 2, gap: 90 },
};
const CROPLAND = {
  land: [600, 1500, 3000, 5000, 8000, 12000, 18000, 26000],
  sizes: [[5, 2, 60, 62], [5, 3, 60, 62], [7, 3, 56, 62], [7, 4, 45, 52]], more: [2500, 6000, 12000], // plants in a row, rows, between them, the first one
  soil: [["Normal soil", 1, 0], ["Rich soil", 1.5, 20000], ["Magic soil", 2, 90000], ["Stardust soil", 3, 250000]], // how much every plant gives
  golden: 0.08, worth: 8, // one plant in 12 turns golden and sells for 8 times as much
  share: 0.5, // what you keep when the mole does everything
  away: 4 * 3600, slow: 0.25,
};
const CROPHANDS = {
  splash: { name: "Splash", price: 1500, how: "Helper. Waters every plant the moment it is thirsty, also while you are away" },
  reaper: { name: "Digby", price: 4500, how: "Helper. Waters, harvests, plants again, fills empty places, and always sells at the better price of the day. You keep half of the price" },
  ella: { name: "Ella the elephant", price: 1000, how: "Farming pet. Waters a few plants every few seconds while you play" },
  buzz: { name: "Buzz the bee", price: 2200, how: "Farming pet. Plants grow faster, and twice as many turn golden" },
};

Object.assign(CROPHANDS, CREW.crops);

function makeCrops(env) {
  const KINDS = Object.keys(CROPS);
  const any = (a, b) => a + Math.random() * (b - a);
  const beds = WORLD.places.crops.beds;
  const pics = {};
  const pic = (name) => { if (!pics[name]) { pics[name] = new Image(); pics[name].src = "art/" + name + ".png"; } return pics[name]; };
  const ok = (image) => image.complete && image.naturalWidth > 0;
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  const roomOf = (level) => CROPLAND.sizes[level][0] * CROPLAND.sizes[level][1];
  const top = CROPLAND.sizes.length - 1;
  const most = roomOf(top);
  const roomIn = (i) => roomOf(S.wide[i]);
  const spot = (i, n) => { const [x, y, w] = beds[i]; const [row, , gap, first] = CROPLAND.sizes[S.wide[i]]; return [Math.round(x - w / 2 + 38 + (n % row) * (w - 76) / (row - 1)), y + first + Math.floor(n / row) * gap]; };
  const soil = () => CROPLAND.soil[S.soil][1];

  // A plant: k kind, m times watered, w seconds left to grow, gold.
  function read() {
    let was = {};
    try { was = JSON.parse(env.store("crops") || "{}") || {}; } catch (e) {}
    const list = Array.isArray(was.beds) ? was.beds : [];
    const count = (o) => Object.fromEntries(KINDS.map((k) => [k, Math.floor(num(o && o[k], 99999))]));
    return {
      land: beds.map((_, i) => Boolean(Array.isArray(was.land) && was.land[i])), wide: beds.map((_, i) => Math.floor(num(Array.isArray(was.wide) ? Number(was.wide[i]) : 0, top))), soil: Math.floor(num(was.soil, CROPLAND.soil.length - 1)),
      beds: beds.map((_, i) => Array.from({ length: most }, (_, n) => { const p = Array.isArray(list[i]) && list[i][n]; return Array.isArray(p) && Object.hasOwn(CROPS, p[0]) ? { k: p[0], m: Math.floor(num(p[1], CROPS[p[0]].waters)), w: num(p[2], CROPS[p[0]].gap), gold: p[3] === 1, dry: 0 } : null; })),
      barn: count(was.barn), gold: count(was.gold),
      help: Object.fromEntries(Object.keys(CROPHANDS).map((key) => [key, Math.floor(num(was.help && was.help[key], 2))])),
      last: KINDS.includes(was.last) ? was.last : "wheat", at: num(was.at, Date.now()) || Date.now(),
    };
  }
  const S = read(); S.gap = [];
  const crew = makeCrew("crops", () => S.help, [330, 1500, 336, 372]);
  const gain = () => soil() * (1 + crew.sum("more")); // how much one plant gives, with the pets and workers
  const share = () => CROPLAND.share + crew.sum("share");
  let dirty = 0; let news = 0; let bed = 0; let puffs = []; let sprinkle = 1; let ledger = 0; let purse = 0; let settle = 0;
  const save = () => { dirty = 0; S.at = Date.now(); env.store("crops", JSON.stringify({ land: S.land.map(Number), wide: S.wide, soil: S.soil, beds: S.beds.map((list) => list.map((p) => (p ? [p.k, p.m, Math.round(p.w), p.gold ? 1 : 0] : 0))), barn: S.barn, gold: S.gold, help: S.help, last: S.last, at: S.at })); };
  const ripe = (p) => p.m >= CROPS[p.k].waters && p.w <= 0;
  const thirsty = (p) => p.w <= 0 && p.m < CROPS[p.k].waters;
  const water = (p) => { p.m += 1; p.w = CROPS[p.k].gap; p.dry = 0; };
  const stage = (p) => (ripe(p) ? (p.gold ? 3 : 2) : p.m >= CROPS[p.k].waters && p.w < CROPS[p.k].gap * 0.6 || (p.m === CROPS[p.k].waters && CROPS[p.k].waters > 1) ? 1 : 0);
  const day = () => Math.floor((Date.now() + SKY.shift) / SKY.DAY);
  const today = (k) => { const v = Math.sin((day() * 5 + KINDS.indexOf(k)) * 47.77) * 43758.5453; return Math.round(CROPS[k].sell * (0.85 + (v - Math.floor(v)) * 0.5) * (1 + WEATHER.boost("crops", "coin"))); };

  // ---------- time passes ----------
  function pass(i, dt, money, seen) {
    if (S.help.reaper === 2 && S.land[i]) { // the mole also fills the empty places, with what grows there most
      const list = S.beds[i].slice(0, roomIn(i)); const n = list.findIndex((p) => !p);
      if (n >= 0 && list.some(Boolean)) {
        const k = KINDS.reduce((a, b) => (list.filter((p) => p && p.k === b).length > list.filter((p) => p && p.k === a).length ? b : a));
        if ((S.gap[i] = (S.gap[i] || 0) + dt) > 1 && money(-CROPS[k].seed) !== false) { S.gap[i] = 0; S.beds[i][n] = { k, m: 0, w: 0, gold: false, dry: 0 }; if (seen) { const [x, y] = spot(i, n); puff(x, y, "#c08a5a", 4); mole.tx = x - 30; mole.ty = y + 3; } }
      }
    }
    S.beds[i].forEach((p, n) => {
      if (!p) return;
      const [x, y] = spot(i, n);
      if (p.w > 0) {
        p.w -= dt * ((S.help.buzz === 2 ? 1.3 : 1) + crew.sum("speed") + WEATHER.boost("crops", "fast"));
        if (p.w <= 0) {
          p.w = 0;
          if (ripe(p)) { p.gold = Math.random() < CROPLAND.golden * ((S.help.buzz === 2 ? 2 : 1) + crew.sum("gold") + WEATHER.boost("crops", "gold")); if (seen) { p.hop = 0.5; puff(x, y - 20, p.gold ? "#ffe26e" : "#8af07a", p.gold ? 26 : 8); if (p.gold) { env.play("treasure", 0.5); env.tip("A golden " + { wheat: "wheat", carrot: "carrot", tomato: "tomato", corn: "corn", berry: "berry", pumpkin: "pumpkin" }[p.k] + "! It sells for " + CROPLAND.worth + " times as much."); } } }
        }
        return;
      }
      p.dry += dt;
      if (thirsty(p)) {
        const who = S.help.reaper === 2 ? mole : S.help.splash === 2 ? frog : null;
        if (!who && p.dry > 0.8 + (n % 7) * 0.4 && WEATHER.wets()) { water(p); if (seen) drops(x, y); } else if (who && p.dry > 1.5) { water(p); if (seen) { drops(x, y); who.tx = x - 30; who.ty = y + 3; } }
      } else if (S.help.reaper === 2 && p.dry > 4) { // sold, and a new seed in its place
        const kind = CROPS[p.k];
        const win = Math.round(Math.max(kind.sell, today(p.k)) * (p.gold ? CROPLAND.worth : 1) * gain() * share()) - kind.seed;
        money(win);
        if (seen) { puffs.push({ text: "+" + win, x, y: y - 44, life: 1.4 }); mole.tx = x - 30; mole.ty = y + 3; }
        Object.assign(p, { m: 0, w: 0, gold: false, dry: 0 });
      }
    });
  }
  const walker = (x, y) => ({ x, y, tx: x, ty: y, face: 1 });
  const frog = walker(300, 340); const mole = walker(420, 340); const ella = walker(520, 340); const bee = walker(620, 300);
  function catchUp() {
    const gone = Math.min(CROPLAND.away, Math.max(0, (Date.now() - S.at) / 1000)) * CROPLAND.slow;
    if (gone < 5) return;
    let sum = 0;
    WEATHER.quiet = true; for (let t = 0; t < gone; t += 5) S.beds.forEach((_, i) => pass(i, 5, (n) => { sum += n; }, false)); WEATHER.quiet = false;
    if (sum) env.money(sum);
    if (sum > 0) news = sum;
    save();
  }
  catchUp();
  function step(dt, here, me) {
    if (dt <= 0) return;
    S.beds.forEach((_, i) => pass(i, dt, (n) => { if (n < 0 && env.coins() + purse + n < 0) return false; purse += n; return true; }, here));
    if ((settle -= dt) <= 0) { settle = 0.5; if (purse) { const n = purse; purse = 0; if (env.money(n) !== false) ledger += n; dirty += 0.12; } } // a big harvest is paid in one go
    if (S.help.ella === 2 && (sprinkle -= dt) <= 0) {
      sprinkle = 3;
      const dry = S.beds.flatMap((list, i) => list.map((p, n) => (p && thirsty(p) ? [p, ...spot(i, n)] : null)).filter(Boolean));
      if (dry.length) { const [, x, y] = dry[0]; ella.tx = x - 28; ella.ty = y + 3; dry.filter(([, u, v]) => Math.hypot(u - x, v - y) < 75).slice(0, 4).forEach(([p, u, v]) => { water(p); if (here) drops(u, v); }); }
    }
    dirty += dt / 15;
    if (dirty > 1) save();
    if (!here) return;
    crew.step(dt);
    if (news) { env.tip("While you were away your fields earned " + news.toLocaleString("en") + " coins."); news = 0; }
    if (Math.hypot(bee.tx - bee.x, bee.ty - bee.y) < 5) { const all = S.beds.flatMap((list, i) => list.map((p, n) => (p ? spot(i, n) : null)).filter(Boolean)); const [x, y] = all.length ? all[Math.floor(Math.random() * all.length)] : [any(300, 1100), 340]; bee.tx = x + 8; bee.ty = y - 20; }
    [frog, mole, ella, bee].forEach((o) => { const dx = o.tx - o.x; const dy = o.ty - o.y; const far = Math.hypot(dx, dy); o.moving = far > 3; if (o.moving) { const v = Math.min(1, (o === bee ? 60 : 110) * dt / far); o.x += dx * v; o.y += dy * v; if (Math.abs(dx) > 1) o.face = Math.sign(dx); } });
    S.beds.forEach((list) => list.forEach((p) => { if (p && p.hop > 0) p.hop -= dt; }));
    puffs.forEach((p) => { p.life -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || -22) * dt; if (p.vy !== undefined) p.vy += 130 * dt; });
    puffs = puffs.filter((p) => p.life > 0);
  }
  function puff(x, y, colour, many) { if (!env.calm()) for (let i = 0; i < many; i += 1) puffs.push({ x, y, vx: any(-46, 46), vy: any(-80, -14), colour, life: any(0.4, 0.8) }); }
  function drops(x, y) { if (!env.calm()) for (let i = 0; i < 7; i += 1) puffs.push({ x: x + any(-12, 12), y: y - any(30, 46), vx: any(-8, 8), vy: any(10, 40), colour: i % 2 ? "#7ad8ff" : "#d8f6ff", life: any(0.25, 0.45) }); }

  // ---------- what you can do ----------
  const bedOf = (me) => beds.findIndex(([x, y, w, h], i) => S.land[i] && Math.abs(me.x - x) < w / 2 + 26 && me.y > y - 6 && me.y < y + h + 22);
  const around = (me, i, test) => S.beds[i].map((p, n) => (p && test(p) ? [p, n, ...spot(i, n)] : null)).filter((o) => o && Math.hypot(o[2] - me.x, (o[3] - me.y) * 1.2) < 125);
  function verb(me) {
    const i = bedOf(me);
    if (i < 0) return "";
    if (around(me, i, ripe).length) return "Pick";
    if (around(me, i, thirsty).length) return "Water";
    return S.beds[i].slice(0, roomIn(i)).some((p) => !p) ? "Plant" : "";
  }
  function use(me) {
    const i = bedOf(me); const what = verb(me);
    if (what === "Plant") return sign(i);
    me.act = 0.5;
    if (what === "Water") { around(me, i, thirsty).forEach(([p, , x, y]) => { water(p); drops(x, y); }); env.play("pop", 0.6); } else {
      const all = around(me, i, ripe); let gold = 0;
      all.forEach(([p, n, x, y]) => { (p.gold ? S.gold : S.barn)[p.k] += Math.floor(gain() + Math.random()); gold += p.gold ? 1 : 0; S.beds[i][n] = null; puffs.push({ image: "farm/" + (p.gold ? "gold_" : "food_") + p.k, x, y: y - 24, life: 1.2 }); puff(x, y - 14, p.gold ? "#ffe26e" : "#8af07a", p.gold ? 20 : 6); });
      env.play(gold ? "win" : "pick", 0.7); env.xp(all.length * 2);
    }
    save();
  }
  function sign(i) { bed = i; if (!S.land[i]) env.shop("beds"); else if (S.beds[i].slice(0, roomIn(i)).some((p) => !p)) env.shop("seeds"); else grow(); }
  const grow = () => { if (growing()) env.shop("growth", S.wide[bed] < top && S.land[bed] ? "f" + bed : S.soil < CROPLAND.soil.length - 1 ? "soil" : ""); else env.tip("This field is full, and your fields are as good as they get!"); };
  const growing = () => S.land.some((yes, i) => yes && S.wide[i] < top) || S.soil < CROPLAND.soil.length - 1;
  const upgrades = () => { if (growing()) { bed = Math.max(0, S.land.findIndex((yes, i) => yes && S.wide[i] < top)); grow(); } else env.tip("Your fields are as good as they get!"); };
  const free = () => S.beds[bed].slice(0, roomIn(bed)).filter((p) => !p).length;
  const heap = () => KINDS.reduce((sum, k) => sum + (S.barn[k] + S.gold[k] * CROPLAND.worth) * today(k), 0);
  const splitKey = (key) => (key.startsWith("gold_") ? [key.slice(5), S.gold, CROPLAND.worth] : [key, S.barn, 1]);

  const shops = {
    beds: { name: "Field", get goods() { return { bed: { name: "Field " + (bed + 1), price: CROPLAND.land[bed] } }; }, icon: () => "farm/crop_corn2", noteOf: () => "Room for " + roomOf(0) + " plants, and it can grow to " + most + ". It is yours forever.", once: true,
      buy() { S.land[bed] = true; save(); env.play("win", 0.8); env.tip("The field is yours! Now plant something."); const [x, y, , h] = beds[bed]; puff(x, y + h / 2, "#ffd64a", 40); } },
    growth: { name: "Bigger harvests", get goods() { // the field you stand at comes first
        const next = CROPLAND.soil[S.soil + 1]; const order = beds.map((_, i) => i).sort((a, b) => (b === bed) - (a === bed) || a - b);
        return Object.fromEntries([...order.flatMap((i) => (S.land[i] && S.wide[i] < top ? [["f" + i, { name: "Field " + (i + 1) + ": room for " + roomOf(S.wide[i] + 1), price: CROPLAND.more[S.wide[i]] }]] : [])), ...(next ? [["soil", { name: next[0], price: next[2] }]] : [])]); },
      icon: (key) => (key === "soil" ? "farm/gold_pumpkin" : "farm/crop_" + KINDS[key[1] % KINDS.length] + "2"), once: true,
      noteOf: (key) => { if (key === "soil") return "Every plant on all your fields gives " + CROPLAND.soil[S.soil + 1][1] + " times as much. Now: " + soil() + " times. It does not add room."; const i = Number(key[1]); return "From " + roomIn(i) + " to " + roomOf(S.wide[i] + 1) + " plants on field " + (i + 1) + "."; },
      buy(key) { if (key === "soil") { S.soil += 1; S.beds.forEach((list, i) => S.land[i] && list.forEach((p, n) => { if (p) puff(...spot(i, n), "#ffe26e", 8); })); } else { const i = Number(key[1]); S.wide[i] += 1; if (S.help.reaper !== 2) setTimeout(() => sign(i), 500); const [x, y, , h] = beds[i]; puff(x, y + h / 2, "#ffd64a", 40); } save(); env.play("win", 0.8); env.tip(key === "soil" ? "All your plants give " + soil() + " times as much now!" : "Your field has room for " + roomIn(Number(key[1])) + " plants!"); } },
    seeds: { name: "Seeds", get goods() { const n = Math.max(1, free()); return Object.fromEntries(KINDS.map((k) => [k, { name: CROPS[k].name + " \u00d7 " + n, price: CROPS[k].seed * n }])); }, icon: (k) => "farm/crop_" + k + "2", once: true,
      noteOf: (k) => "Ready in " + Math.round(CROPS[k].waters * CROPS[k].gap / 6) / 10 + " minutes, water " + (CROPS[k].waters > 1 ? "twice" : "once") + ". Sells for " + CROPS[k].sell + " each, golden ones for " + CROPS[k].sell * CROPLAND.worth + "!",
      stop: () => (free() ? "" : "This field is full."),
      buy(k) { S.last = k; for (let n = 0; n < roomIn(bed); n += 1) if (!S.beds[bed][n]) { S.beds[bed][n] = { k, m: 0, w: 0, gold: false, dry: 0 }; const [x, y] = spot(bed, n); puff(x, y, "#c08a5a", 4); } save(); env.play("pick", 0.8); env.tip("Planted! Now water them."); } },
    harvest: { name: "Sell crops", get goods() { return Object.fromEntries([["all", { name: "Everything", gives: heap() }], ...KINDS.flatMap((k) => [[k, { name: CROPS[k].name + " \u00d7 " + S.barn[k], gives: S.barn[k] * today(k) }], ...(S.gold[k] ? [["gold_" + k, { name: "Golden " + CROPS[k].name.toLowerCase() + " \u00d7 " + S.gold[k], gives: S.gold[k] * today(k) * CROPLAND.worth }]] : [])])]); },
      icon: (key) => (key === "all" ? "farm/gold_corn" : key.startsWith("gold_") ? "farm/" + key : "farm/food_" + key),
      noteOf: (key) => { if (key === "all") return "Sells all you have harvested. Prices change every day."; const [k, , v] = splitKey(key); return "Today: " + today(k) * v + " each. The price changes every day."; },
      stop: (key) => { if (key === "all") return heap() ? "" : "You haven't harvested anything yet."; const [k, where] = splitKey(key); return where[k] ? "" : "You have none of these."; },
      buy(key) { if (key === "all") { env.money(heap()); KINDS.forEach((k) => { S.barn[k] = S.gold[k] = 0; }); } else { const [k, where, v] = splitKey(key); env.money(where[k] * today(k) * v); where[k] = 0; } save(); env.play("treasure", 0.6); } },
    croppers: { name: "Helpers and farming pets", goods: CROPHANDS, icon: (key) => "farm/" + key + "0", noteOf: (key) => CROPHANDS[key].how + "." + (CREW.crops[key] ? " One plant gives " + Math.round(gain() * 100) / 100 + " now." : ""), words: ["Start work", "Take a break"],
      has: (key) => S.help[key] > 0, on: (key) => S.help[key] === 2, put(key, yes) { S.help[key] = yes ? 2 : 1; save(); },
      buy(key) { S.help[key] = 2; save(); env.play("win", 0.8); env.tip(CROPHANDS[key].name + " starts right away!"); } },
  };
  function mirror(c, kind, key, t, w, h) {
    const bob = Math.floor(t * 2.4) % 2;
    const show = (name, k, x = w / 2, base = h * 0.9) => { const image = pic(name); if (!ok(image)) return; c.fillStyle = "rgba(10,6,30,.35)"; c.beginPath(); c.ellipse(x, base - 3, image.naturalWidth * k * 0.36, 8, 0, 0, 7); c.fill(); c.drawImage(image, Math.round(x - image.naturalWidth * k / 2), Math.round(base - image.naturalHeight * k), image.naturalWidth * k, image.naturalHeight * k); };
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (kind === "croppers") return show("farm/" + key + bob, 3, w / 2, h * 0.94 - (key === "buzz" ? 14 + Math.sin(t * 4) * 8 : 0));
    if (kind === "harvest") return show(key === "all" ? "farm/gold_corn" : key.startsWith("gold_") ? "farm/" + key : "farm/food_" + key, 6, w / 2, h * 0.84);
    c.fillStyle = "#8a5a40"; c.fillRect(0, h * 0.5, w, h * 0.5); c.fillStyle = "#a87050"; for (let i = 0; i < 4; i += 1) c.fillRect(0, h * 0.55 + i * h * 0.12, w, 6);
    if (kind === "seeds") [0, 1, 2, 3].forEach((n) => show("farm/crop_" + key + n, 1.7, w * [0.13, 0.36, 0.61, 0.86][n], h * 0.8)); else KINDS.slice(0, 5).forEach((k, n) => show("farm/crop_" + k + "2", 1.6, w * (0.12 + n * 0.19), h * (0.72 + n % 2 * 0.14)));
  }

  // ---------- drawing ----------
  const text = (c, words, x, y, size, colour = "#fff") => { c.font = size + "px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "#2d1b3e"; c.strokeText(words, x, y); c.fillStyle = colour; c.fillText(words, x, y); };
  function under(c, t) {
    beds.forEach(([x, y, w, h], i) => {
      if (S.land[i]) {
        for (let n = 0; n < roomIn(i); n += 1) if (!S.beds[i][n]) { const [u, v] = spot(i, n); c.fillStyle = "rgba(50,24,40,.4)"; c.beginPath(); c.ellipse(u, v - 2, 17, 7, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,226,170,.75)"; c.fillRect(u - 5, v - 3, 10, 2); c.fillRect(u - 1, v - 7, 2, 10); } // an empty place
        S.beds[i].forEach((p, n) => { if (p && p.w > 0) { const [u, v] = spot(i, n); c.fillStyle = "rgba(50,24,40,.35)"; c.beginPath(); c.ellipse(u, v - 2, 25, 9, 0, 0, 7); c.fill(); } }); return; } // wet soil
      c.fillStyle = "rgba(38,74,58,.5)"; c.fillRect(x - w / 2, y, w, h);
      for (let n = 0; n < 40; n += 1) {
        const r = Math.abs(Math.sin((i * 50 + n) * 12.9898) * 43758.5453) % 1; const q = Math.abs(Math.sin((i * 50 + n) * 78.233) * 12543.853) % 1;
        const px = Math.round(x - w / 2 + 14 + r * (w - 28)); const py = Math.round(y + 18 + q * (h - 26)); const tall = 9 + (n * 7) % 10; const lean = Math.round(Math.sin(t * 1.4 + n) * 1.4);
        c.fillStyle = "#1f4a40"; c.fillRect(px - 5, py - 1, 11, 3);
        [[-3, 0.7], [0, 1], [3, 0.75]].forEach(([dx, k], j) => { c.fillStyle = ["#2f7050", "#4c9a5c", "#3a8456"][j]; c.fillRect(px + dx, py - Math.round(tall * k), 2, Math.round(tall * k)); c.fillRect(px + dx + lean, py - Math.round(tall * k) - 3, 2, 3); });
      }
    });
  }
  function things(list, c, me, t) {
    WORLD.places.crops.props.forEach(([, x, y, , , action]) => { if (!/^bed\d$/.test(action || "")) return; const i = Number(action[3]); list.push({ y: y + 0.5, draw() {
      c.textAlign = "center"; c.fillStyle = "#4a2a3a"; c.font = "13px Havoc, monospace"; const sy = y - 40;
      if (!S.land[i]) { c.fillText("FOR", x, sy - 1); c.fillText("SALE", x, sy + 10); return; }
      c.fillText(S.beds[i].filter(Boolean).length + "/" + roomIn(i), x, sy + 5);
    } }); });
    S.beds.forEach((row, i) => row.forEach((p, n) => { if (p) { const [x, y] = spot(i, n); list.push({ y, draw: () => paint(c, p, x, y, me, t, n) }); } }));
    [["splash", frog], ["reaper", mole], ["ella", ella], ["buzz", bee]].forEach(([name, o]) => { if (S.help[name]) list.push({ y: o.y + (name === "buzz" ? 30 : 0), draw() {
      const image = pic("farm/" + name + (name === "buzz" ? Math.floor(t * 12) % 2 : o.moving ? Math.floor(t * 7) % 2 : Math.floor(t * 1.6) % 2)); if (!ok(image)) return;
      const up = name === "buzz" ? 26 + Math.round(Math.sin(t * 4) * 5) : 0;
      c.fillStyle = "rgba(43,28,80,.28)"; c.beginPath(); c.ellipse(o.x, o.y - 1, up ? 10 : 17, up ? 3 : 5, 0, 0, 7); c.fill();
      c.save(); c.translate(Math.round(o.x), Math.round(o.y) - up); c.scale(o.face, 1); c.drawImage(image, -Math.round(image.naturalWidth / 2), 1 - image.naturalHeight); c.restore();
      text(c, S.help[name] === 1 ? "z z z" : CROPHANDS[name].name.split(" ")[0], o.x, o.y - up - image.naturalHeight - 5, 13);
    } }); });
    crew.things(list, c, t, text);
    if (puffs.length) list.push({ y: 1e6, draw() { puffs.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 3); if (p.text) text(c, p.text, p.x, p.y, 18, "#ffd64a"); else if (p.image) { if (ok(pic(p.image))) c.drawImage(pic(p.image), Math.round(p.x - 16), Math.round(p.y - 16)); } else { c.fillStyle = p.colour; c.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); } c.globalAlpha = 1; }); } });
  }
  function paint(c, p, x, y, me, t, n) {
    const image = pic("farm/crop_" + p.k + stage(p));
    if (!ok(image)) return;
    const up = p.hop > 0 ? Math.round(Math.sin(p.hop / 0.5 * Math.PI) * 9) : 0; const lean = Math.sin(t * 1.6 + n + x * 0.02) * 0.035;
    if (p.gold && ripe(p)) { c.fillStyle = "rgba(255,226,110,.32)"; c.beginPath(); c.arc(x, y - 22, 25 + Math.sin(t * 5 + n) * 3, 0, 7); c.fill(); }
    c.save(); c.translate(x, y - up); c.transform(1, 0, lean, 1, 0, 0); c.drawImage(image, -24, -51); c.restore();
    if (p.gold && ripe(p)) for (let i = 0; i < 3; i += 1) { const a = (t * 0.8 + i / 3 + n * 0.17) % 1; c.fillStyle = "#fff8c8"; const s = Math.round(Math.sin(a * Math.PI) * 3); c.fillRect(Math.round(x + Math.sin(i * 2.4 + n) * 17), Math.round(y - 8 - a * 40), s, s); }
    if (thirsty(p)) { // a drop over its head
      const by = y - 50 + Math.sin(t * 4 + n) * 2;
      c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, by, 9, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, by, 7.5, 0, 7); c.fill();
      c.fillStyle = "#3a9ae8"; c.beginPath(); c.moveTo(x, by - 6); c.lineTo(x + 3.5, by); c.arc(x, by + 1, 3.8, 0, Math.PI); c.closePath(); c.fill();
    } else if (!ripe(p) && Math.hypot(x - me.x, y - me.y) < 100) {
      const { waters, gap } = CROPS[p.k]; const k = (p.m - p.w / gap) / waters;
      c.fillStyle = "#2d1b3e"; c.fillRect(x - 13, y + 1, 26, 6); c.fillStyle = "#6a5a86"; c.fillRect(x - 11, y + 3, 22, 2); c.fillStyle = "#8af07a"; c.fillRect(x - 11, y + 3, Math.round(22 * Math.max(0, Math.min(1, k))), 2);
    }
  }
  return { gain, step, verb, use, sign, upgrades, shops, mirror, under, things, save, spot, spots: () => beds.flatMap(([x, y, w], i) => (S.beds[i].some(Boolean) ? [[x - w / 4, y + 70, w / 2], [x + w / 4, y + 110, w / 2], [x, y + 150, w]] : [])), get state() { return S; }, get earned() { return ledger; }, hands: () => env.shop("croppers"), market: () => env.shop("harvest") };
}
