// The skyline: buy a lot, build apartments floor by floor, collect the rent, and sell when prices are high.
const ESTATE = {
  start: 100000, // you need this much to begin: the first lot and four floors
  lots: [60000, 110000, 170000, 250000, 350000, 500000],
  kinds: {
    cosy: { name: "Cosy flats", floor: 10000, most: 4, time: 14, how: "Four floors with flower boxes" },
    tower: { name: "Garden tower", floor: 18000, most: 8, time: 17, how: "Eight floors, with a pool on the roof" },
    sky: { name: "Sky palace", floor: 35000, most: 12, time: 20, how: "Twelve floors of glass and gold" },
  },
  rent: 0.03, // of what a floor cost, every minute
  full: 60, // the letter box holds this many minutes of rent
  away: 4 * 3600, slow: 0.25,
  helper: 25000,
};

function makeEstate(env) {
  const place = WORLD.places.skyline; const DOWN = place.down; // the park lies above the street
  const KINDS = Object.keys(ESTATE.kinds);
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  const any = (a, b) => a + Math.random() * (b - a);
  const say = (n) => Math.round(n).toLocaleString("en");
  function read() {
    let was = {};
    try { was = JSON.parse(env.store("estate") || "{}") || {}; } catch (e) {}
    return {
      lots: ESTATE.lots.map((_, i) => {
        const o = Array.isArray(was.lots) && was.lots[i];
        if (!o || typeof o !== "object") return null;
        const kind = Object.hasOwn(ESTATE.kinds, o.kind) ? o.kind : ""; const most = kind ? ESTATE.kinds[kind].most : 0;
        const floors = Math.floor(num(o.floors, most));
        return { kind, floors, queue: Math.floor(num(o.queue, most - floors)), left: num(o.left, 60), rent: num(o.rent, 1e7), broke: o.broke === 1, next: num(o.next, 600) || 120, sold: Math.floor(num(o.sold, 1e9)) };
      }),
      help: was.help === 1, hired: was.help === 1 || was.help === 2, crew: Object.fromEntries(Object.keys(CREW.skyline).map((key) => [key, Math.floor(num(was.crew && was.crew[key], 2))])), at: num(was.at, Date.now()) || Date.now(),
    };
  }
  const S = read();
  const crew = makeCrew("skyline", () => S.crew, [520, 1700, 690 + DOWN, 706 + DOWN]);
  let lot = 0; let dirty = 0; let bits = []; let news = 0;
  const save = () => { dirty = 0; S.at = Date.now(); env.store("estate", JSON.stringify({ lots: S.lots.map((o) => o && { ...o, left: Math.round(o.left), rent: Math.round(o.rent), broke: o.broke ? 1 : 0, next: Math.round(o.next) }), help: S.help ? 1 : S.hired ? 2 : 0, crew: S.crew, at: S.at })); };
  const day = () => Math.floor((Date.now() + SKY.shift) / SKY.DAY);
  const market = (i) => { const v = Math.sin(day() * 12.9898 + i * 78.233) * 43758.5453; return 0.8 + (v - Math.floor(v)) * 0.55; }; // a new price every day
  const cost = (o) => o.floors * ESTATE.kinds[o.kind].floor;
  const perMinute = (o) => cost(o) * ESTATE.rent * (1 + crew.sum("rent"));
  const worth = (i) => Math.round(cost(S.lots[i]) * market(i) / 100) * 100;

  // ---------- time passes ----------
  function live(o, dt, i, seen) {
    if (!o || !o.kind) return;
    if (o.queue > 0 && (o.left -= dt * (1 + WEATHER.boost("home", "fast"))) <= 0) {
      o.queue -= 1; o.floors += 1; o.left = ESTATE.kinds[o.kind].time;
      if (seen) { const [x, y] = place.lots[i]; stars(x, y - SIZES[o.kind].foot - o.floors * SIZES[o.kind].h, 30); env.play(o.queue ? "tick" : "win", 0.7); if (!o.queue) { env.tip(ESTATE.kinds[o.kind].name + ": " + o.floors + " floors, " + say(perMinute(o)) + " coins of rent every minute!"); env.xp(o.floors * 25); } }
      save();
    }
    if (!o.floors) return;
    if (!o.broke) o.rent = Math.min(perMinute(o) * ESTATE.full, o.rent + perMinute(o) / 60 * dt * (1 + WEATHER.boost("home", "coin")));
    if (!o.broke && (o.next -= dt) <= 0) { o.next = any(150, 300); if (!S.help) o.broke = true; }
  }
  function pay(o, i, quiet) {
    const many = Math.floor(o.rent);
    if (many < 1) return 0;
    o.rent -= many; env.money(many);
    if (!quiet) { const [x, y] = place.lots[i]; bits.push({ text: "+" + say(many), x, y: y - 60, life: 1.6 }); }
    return many;
  }
  (function catchUp() {
    const gone = Math.min(ESTATE.away, Math.max(0, (Date.now() - S.at) / 1000));
    if (gone < 5) return; WEATHER.quiet = true;
    S.lots.forEach((o, i) => {
      if (!o || !o.kind) return;
      let left = gone;
      while (o.queue > 0 && left > 0) { const t = Math.min(left, o.left + 0.01); left -= t; live(o, t, i, false); }
      if (!o.broke) { const add = perMinute(o) / 60 * gone * ESTATE.slow; if (S.help) { env.money(Math.floor(add)); news += Math.floor(add); } else o.rent = Math.min(perMinute(o) * ESTATE.full, o.rent + add); }
    });
    WEATHER.quiet = false; save();
  })();
  let round = 0; let turn = -1; let rest = 0; let chores = 0; const DOOR = 188;
  const pal = { x: DOOR, tx: DOOR, face: 1, moving: false };
  // The Beaver Brothers walk from building to building: they fix what is broken and bring the rent.
  function walkBeavers(dt) {
    const far = pal.tx - pal.x; pal.moving = Math.abs(far) > 4;
    if (pal.moving) { pal.face = Math.sign(far); pal.x += pal.face * Math.min(Math.abs(far), 210 * dt); return; }
    if (!S.help) { pal.tx = DOOR; return; }
    if ((rest -= dt) > 0) return;
    const o = S.lots[turn];
    if (o && o.kind && Math.abs(pal.x - place.lots[turn][0]) < 8) {
      if (o.broke) { o.broke = false; env.play("hammer", 0.4); stars(place.lots[turn][0], place.lots[turn][1] - 40, 12); }
      if (pay(o, turn)) env.play("tick", 0.4);
    }
    const next = S.lots.map((_, n) => (turn + 1 + n + S.lots.length) % S.lots.length).find((i) => S.lots[i] && S.lots[i].kind && S.lots[i].floors);
    if (next === undefined) { pal.tx = DOOR; return; }
    rest = next === turn ? 4 : 0.8; turn = next; pal.tx = place.lots[next][0];
  }
  function step(dt, here) {
    if (dt <= 0) return;
    S.lots.forEach((o, i) => live(o, dt, i, here));
    if (here) { walkBeavers(dt); crew.step(dt); }
    else if (S.help && (round -= dt) <= 0) { round = 12; S.lots.forEach((o, i) => { if (o && o.kind) { o.broke = false; pay(o, i, !here); } }); }
    dirty += dt / 15; if (dirty > 1 && S.lots.some(Boolean)) save();
    if (here && news) { env.tip("While you were away your tenants paid " + say(news) + " coins."); news = 0; }
    bits.forEach((p) => { p.life -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy ?? -24) * dt; if (p.vy !== undefined) p.vy += 150 * dt; });
    bits = bits.filter((p) => p.life > 0);
  }
  function stars(x, y, many) { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-80, 80), y, vx: any(-70, 70), vy: any(-130, -20), life: any(0.5, 1.1), colour: ["#ffd64a", "#fff", "#8ae0ff"][i % 3] }); }

  // ---------- what you can do ----------
  const byDoor = (me) => !S.hired && Math.abs(me.x - DOOR) < 42 && Math.abs(me.y - 700 - DOWN) < 40;
  const hint = () => { chores += 1; if (!S.hired && chores % 3 === 1) setTimeout(() => env.tip("The Beaver Brothers can collect and fix for you. They wait at the building office!"), 2600); };
  const lotOf = (me) => (me.y > 625 + DOWN && me.y < 712 + DOWN ? place.lots.findIndex(([x]) => Math.abs(me.x - x) < 118) : -1);
  const ready = (o) => o && o.kind && o.rent >= perMinute(o) * 0.5 && o.rent >= 1;
  function verb(me) {
    if (byDoor(me)) return "Hire";
    const i = lotOf(me);
    if (i < 0) return "";
    const o = S.lots[i];
    return !o ? "Buy" : !o.kind ? "Build" : o.broke ? "Fix" : ready(o) ? "Rent" : "Manage";
  }
  function use(me) { if (byDoor(me)) return env.shop("beavers"); const i = lotOf(me); if (i >= 0) sign(i); }
  function sign(i) {
    lot = i;
    const o = S.lots[i];
    if (!o) return env.shop("lots");
    if (!o.kind) return env.shop("houses");
    if (o.broke) { o.broke = false; env.play("hammer", 0.7); env.play("tick", 0.7); env.tip(["The tap is fixed. The tenant sends a cake!", "The lift works again.", "New light bulb, happy tenant."][Math.floor(Math.random() * 3)]); env.xp(15); stars(place.lots[i][0], place.lots[i][1] - 40, 12); save(); hint(); return; }
    if (ready(o)) { pay(o, i); env.play("treasure", 0.6); save(); hint(); return; }
    env.shop("manage");
  }
  const kindOf = () => ESTATE.kinds[S.lots[lot].kind];
  const hire = () => { S.help = S.hired = true; rest = 0; env.tip("The Beaver Brothers take care of everything from now on!"); env.play("win", 0.8); stars(pal.x, 670 + DOWN, 30); save(); };
  const shops = {
    beavers: { name: "Building office", goods: { bros: { name: "The Beaver Brothers", price: ESTATE.helper }, ...CREW.skyline }, icon: (key) => (key === "bros" ? "world/normal/buildoffice" : "farm/" + key + "0"), words: ["Start work", "Take a break"],
      noteOf: (key) => (key !== "bros" ? CREW.skyline[key].how + ". " : "They collect the rent, fix everything and empty the windmills and the well in the park, also while you are away. ") + (S.lots.some((o) => o && o.floors) ? "Your buildings bring " + say(S.lots.reduce((n, o) => n + (o && o.kind ? perMinute(o) : 0), 0)) + " coins a minute." : "First buy a lot and build on it."),
      has: (key) => (key === "bros" ? S.hired : S.crew[key] > 0), on: (key) => (key === "bros" ? S.help : S.crew[key] === 2), put(key, yes) { if (key === "bros") S.help = yes; else S.crew[key] = yes ? 2 : 1; save(); },
      buy(key) { if (key === "bros") return hire(); S.crew[key] = 2; save(); env.play("win", 0.8); env.tip(CREW.skyline[key].name + " starts right away!"); } },
    lots: { name: "Building land", get goods() { return { land: { name: "Lot " + (lot + 1), price: ESTATE.lots[lot] } }; }, icon: () => "world/normal/buildoffice", once: true,
      noteOf: () => "Apartments pay rent every minute, and you can sell them when prices are high. The land stays yours." + (S.lots.some(Boolean) ? "" : " You need " + say(ESTATE.start) + " coins to start."),
      stop: () => (!S.lots.some(Boolean) && env.coins() < ESTATE.start ? "The bank wants to see " + say(ESTATE.start) + " coins first. You have " + say(env.coins()) + "." : ""),
      buy() { S.lots[lot] = { kind: "", floors: 0, queue: 0, left: 0, rent: 0, broke: false, next: 200, sold: 0 }; save(); env.play("win", 0.8); env.tip("The land is yours! Now choose what to build."); stars(...place.lots[lot], 40); setTimeout(() => env.shop("houses"), 500); } },
    houses: { name: "What to build", get goods() { return Object.fromEntries(KINDS.map((k) => [k, { name: ESTATE.kinds[k].name, price: ESTATE.kinds[k].floor }])); }, icon: (k) => "world/normal/flat_" + k + "_roof", once: true,
      noteOf: (k) => ESTATE.kinds[k].how + ". This is the price of one floor. Each floor pays " + say(ESTATE.kinds[k].floor * ESTATE.rent * (1 + crew.sum("rent"))) + " coins a minute.",
      buy(k) { Object.assign(S.lots[lot], { kind: k, floors: 0, queue: 1, left: ESTATE.kinds[k].time, rent: 0 }); save(); env.play("engine", 0.6); env.tip("The crane starts right away!"); } },
    manage: { name: "Your building", get goods() {
      const o = S.lots[lot]; if (!o || !o.kind) return { sell: { name: "Sell", gives: 0 } };
      const { floor, most, name } = kindOf(); const more = most - o.floors - o.queue;
      return { ...(more ? { one: { name: "One more floor", price: floor } } : {}), ...(more > 1 ? { all: { name: "All " + more + " floors", price: floor * more } } : {}), sell: { name: "Sell the " + name.toLowerCase(), gives: o.floors ? worth(lot) : 0 }, ...(S.hired ? {} : { help: { name: "The Beaver Brothers", price: ESTATE.helper } }) };
    }, icon: (key) => (key === "help" ? "world/normal/buildoffice" : "world/normal/flat_" + (S.lots[lot].kind || "cosy") + "_" + (key === "sell" ? "roof" : "floor")), once: true,
      noteOf(key) {
        const o = S.lots[lot];
        if (key === "help") return "They fix everything and bring you the rent of all your buildings, also while you are away.";
        if (key === "sell") { const k = market(lot); return "Buyers pay " + Math.round(k * 100) + "% of what it cost today. " + (k > 1.15 ? "That is a great price!" : k < 0.95 ? "Better wait for another day." : "A fair price."); }
        return o.floors + " of " + kindOf().most + " floors. Rent: " + say(perMinute(o)) + " coins a minute.";
      },
      stop(key) { const o = S.lots[lot]; return key !== "sell" ? "" : o.queue ? "Wait until the crane is done." : o.sold === day() ? "You sold one here today. The buyers come back tomorrow." : ""; },
      buy(key) {
        const o = S.lots[lot];
        if (key === "help") hire(); else if (key === "sell") {
          pay(o, lot); const many = worth(lot); env.money(many); env.xp(Math.round(many / 400)); env.play("treasure"); env.tip("Sold for " + say(many) + " coins!"); stars(place.lots[lot][0], place.lots[lot][1] - 120, 60);
          Object.assign(o, { kind: "", floors: 0, queue: 0, rent: 0, broke: false, sold: day() });
        } else { if (!o.queue) o.left = kindOf().time; o.queue += key === "all" ? kindOf().most - o.floors - o.queue : 1; env.play("engine", 0.6); }
        save();
      } },
  };
  const SIZES = { cosy: { w: 186, h: 38, foot: 36 }, tower: { w: 170, h: 34, foot: 34 }, sky: { w: 178, h: 27, foot: 40 } };
  function piece(c, name, x, y, art = env.theme()) { const image = env.picture("world/" + art + "/" + name); const at = WORLD.art[art][name]; if (image.complete && image.naturalWidth && at) c.drawImage(image, Math.round(x - at[0]), Math.round(y - at[1])); }
  function house(c, kind, x, y, floors, part = 0, art) { // part: how much of the next floor stands
    const { h, foot, w } = SIZES[kind];
    piece(c, "flat_" + kind + "_foot", x, y, art);
    for (let i = 0; i < floors; i += 1) piece(c, "flat_" + kind + "_floor", x, y - foot - i * h, art);
    let top = y - foot - floors * h;
    if (part > 0) {
      c.save(); c.beginPath(); c.rect(x - w, top - h * part, w * 2, h * part + 1); c.clip(); piece(c, "flat_" + kind + "_floor", x, top, art); c.restore();
      top -= h * part;
      c.fillStyle = "#c88a4a"; for (let i = -3; i <= 3; i += 1) c.fillRect(Math.round(x + i * w / 7), Math.round(top - 12), 3, 12);
      c.fillRect(Math.round(x - w / 2), Math.round(top - 8), w, 3);
    } else piece(c, "flat_" + kind + "_roof", x, top, art);
    return top;
  }
  function mirror(c, shop, key, t, w, h) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    const o = S.lots[lot];
    const kind = shop === "houses" ? key : (o && o.kind) || "tower";
    if (shop === "beavers" && key !== "bros") { const image = env.picture("farm/" + key + Math.floor(t * 2.4) % 2); if (image.complete && image.naturalWidth) { c.imageSmoothingEnabled = false; const k = Math.floor((h - 10) / 66); c.drawImage(image, Math.round(w / 2 - 29 * k), Math.round(h - 6 - 66 * k), 58 * k, 66 * k); } return; }
    if (shop === "beavers" || key === "help") { for (const [dx, late] of [[0.63, 0], [0.33, 0.2]]) { c.setTransform(3.4, 0, 0, 3.4, w * dx, h * 0.88); beaver(c, 0, 0, 1, shop === "beavers" && S.help ? t + late : 0); } return; }
    if (shop === "lots") { const k = 1; c.setTransform(k, 0, 0, k, w / 2, h * 0.95); piece(c, "buildoffice", 0, 0, "normal"); return; }
    const floors = shop === "houses" ? ESTATE.kinds[kind].most : key === "sell" ? o.floors : key === "all" ? ESTATE.kinds[kind].most : Math.min(ESTATE.kinds[kind].most, o.floors + o.queue + 1);
    const { h: tall, foot } = SIZES[kind];
    const k = Math.min(1.15, h * 0.92 / (foot + floors * tall + 74), w * 0.94 / 210);
    c.setTransform(k, 0, 0, k, w / 2, h * 0.97);
    house(c, kind, 0, 0, floors, 0, "normal");
  }

  // ---------- drawing ----------
  const text = (c, words, x, y, size, colour = "#fff") => { c.font = size + "px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "#2d1b3e"; c.strokeText(words, x, y); c.fillStyle = colour; c.fillText(words, x, y); };
  function bubble(c, x, y, icon) {
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y, 17, 0, 7); c.moveTo(x - 7, y + 13); c.lineTo(x + 7, y + 13); c.lineTo(x, y + 24); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
    if (icon === "coin") { c.fillStyle = "#b8761a"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(x, y - 1, 8, 0, 7); c.fill(); c.fillStyle = "#fff2a0"; c.fillRect(x - 1, y - 5, 3, 8); return; }
    c.save(); c.translate(x, y); c.rotate(-0.7); c.fillStyle = "#6c7aa0"; c.fillRect(-2, -5, 5, 15); c.beginPath(); c.arc(0.5, -6, 6, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(-2, -13, 5, 7); c.restore(); // a spanner
  }
  function things(list, c, me, t) {
    place.lots.forEach(([x, y], i) => {
      const o = S.lots[i];
      list.push({ y: 654.5 + DOWN, draw() { c.textAlign = "center"; c.fillStyle = "#4a2a3a"; c.font = "13px Havoc, monospace"; if (!o) { c.fillText("FOR", x - 84, 615 + DOWN); c.fillText("SALE", x - 84, 627 + DOWN); } else c.fillText(o.kind ? (o.floors + o.queue) + "/" + ESTATE.kinds[o.kind].most : "BUILD", x - 84, 621 + DOWN); } });
      if (!o || !o.kind) return;
      list.push({ y, draw() {
        const full = ESTATE.kinds[o.kind].time; const part = o.queue > 0 ? Math.max(0.04, 1 - o.left / full) : 0;
        const top = house(c, o.kind, x, y, o.floors, part);
        if (part) { // the crane, and what hangs from it
          const cx = x + 112; const cy = Math.min(y - 200, top - 60);
          c.fillStyle = "#b8761a"; for (let q = cy + 180; q < y; q += 40) piece2(c, cx, q); piece(c, "crane", cx, cy + 198);
          const swing = Math.sin(t * 0.9) * 40; const hx = cx + 60 - 90 + swing; const hy = Math.min(top - 26, cy + 60 + part * 60);
          c.strokeStyle = "#2d1b3e"; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, cy + 34); c.lineTo(hx, hy); c.stroke(); c.fillStyle = "#2d1b3e"; c.fillRect(hx - 18, hy, 36, 10); c.fillStyle = "#e0825c"; c.fillRect(hx - 16, hy + 2, 32, 6);
          c.fillStyle = "#2d1b3e"; c.fillRect(x - 42, y - 58, 84, 10); c.fillStyle = "#6a5a86"; c.fillRect(x - 40, y - 56, 80, 6); c.fillStyle = "#ffd64a"; c.fillRect(x - 40, y - 56, Math.round(80 * part), 6);
        }
      } });
      if (o.floors && (o.broke || ready(o))) list.push({ y: 1e5, draw() { bubble(c, x + 40, y - 52 + Math.round(Math.sin(t * 3 + i) * 3), o.broke ? "fix" : "coin"); if (!o.broke) text(c, say(o.rent), x + 40, y - 14, 14, "#ffd64a"); } });
    });
    list.push({ y: 700 + DOWN, draw() {
      const go = pal.moving ? t : 0; beaver(c, pal.x, 700 + DOWN, pal.face, go); beaver(c, pal.x - pal.face * 34, 704 + DOWN, pal.face, go && go + 0.2);
      if (!S.hired) bubble(c, pal.x - 16, 646 + DOWN + Math.round(Math.sin(t * 3) * 3), Math.floor(t / 2) % 2 ? "fix" : "coin"); else if (!S.help && !pal.moving) text(c, "z z z", pal.x - 16, 648 + DOWN, 13);
    } });
    crew.things(list, c, t, text);
    if (bits.length) list.push({ y: 1e6, draw() { bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 3); if (p.text) text(c, p.text, p.x, p.y, 20, "#ffd64a"); else { c.fillStyle = p.colour; c.fillRect(Math.round(p.x), Math.round(p.y), 4, 4); } c.globalAlpha = 1; }); } });
  }
  function piece2(c, x, y) { c.fillStyle = "#2d1b3e"; c.fillRect(x - 6, y, 12, 41); c.fillStyle = "#f0ba2c"; c.fillRect(x - 4, y, 8, 41); c.fillStyle = "#c48618"; for (let i = 0; i < 4; i += 1) c.fillRect(x - 4, y + i * 10, 8, 3); }
  function beaver(c, x, y, face, t) { // drawn by hand: round, brown, with a helmet
    const hop = Math.abs(Math.sin(t * 9)) * 3; c.save(); c.translate(Math.round(x), Math.round(y - hop)); c.scale(face, 1);
    c.fillStyle = "rgba(43,28,80,.28)"; c.fillRect(-14, hop - 2, 28, 4);
    for (const [colour, more] of [["#2d1b3e", 2], ["", 0]]) { const f = (own, a, b, w, h) => { c.fillStyle = colour || own; c.fillRect(a - more, b - more, w + more * 2, h + more * 2); }; f("#5a3428", -20, -12, 8, 7); f("#8a5438", -12, -24, 22, 22); f("#c48a5c", -4, -16, 13, 12); f("#8a5438", -8, -36, 20, 14); f("#c48a5c", 4, -29, 10, 7); f("#ffd64a", -9, -41, 21, 7); f("#5a3428", -9, -3, 7, 4); f("#5a3428", 3, -3, 7, 4); }
    c.fillStyle = "#2d1b3e"; c.fillRect(4, -33, 3, 4); c.fillRect(12, -30, 3, 3); c.fillStyle = "#fff"; c.fillRect(8, -23, 4, 4); c.fillStyle = "#f0a02c"; c.fillRect(-9, -36, 24, 2); c.restore();
  }
  function lights(dark) { return dark < 0.1 ? [] : S.lots.flatMap((o, i) => (o && o.floors ? Array.from({ length: Math.ceil(o.floors / 3) + 1 }, (_, n) => [place.lots[i][0], place.lots[i][1] - 24 - n * 3 * SIZES[o.kind].h, 125, 0.85]) : [])); }
  return { boost: crew.sum, step, verb, use, sign, office: () => env.shop("beavers"), shops, mirror, things, lights, save, market, spots: () => S.lots.flatMap((o, i) => (o && o.floors ? [[place.lots[i][0], place.lots[i][1] - SIZES[o.kind].foot - o.floors * SIZES[o.kind].h, 70]] : [])), get state() { return S; } };
}
