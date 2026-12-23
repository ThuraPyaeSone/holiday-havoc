// Two places to earn money: cooking at the Happy Ladle, and matching colours in the chip workshop.
// A shift is 5 minutes. Money is paid the moment you earn it, so you can stop whenever you like and keep it all.
const WORK = {
  shift: 300, // seconds
  // --- the diner ---
  cook: 4.5, burn: 8, fry: 4.5, pour: 2.6, scoop: 3.2, // seconds
  price: { burger: 110, extra: 30, fries: 85, soda: 65, ice: 85 },
  tip: 0.4, // of the price, for a guest who never had to wait
  gap: [7, 4.4], // seconds between guests, at the start and at the end
  patience: [34, 24],
  fresh: { cheese: 20, fries: 40, salad: 65, double: 90, ice: 115, tomato: 145 }, // when something new comes on the menu
  rush: [[105, 125], [205, 225], [270, 290]], // rush hours: double tips and many guests
  star: 3, starGap: 38, // a star guest pays this many times more and brings a gift
  // --- the chip workshop ---
  chip: 9, group: 0.2, // coins for a chip, and how much more for every chip next to it in the same colour
  order: 120, // coins for a finished order
  gold: 70, // extra for a golden chip
  pack: 1.7, // seconds until finished chips are packed
  colours: [4, 5, 6], more: [0, 100, 200], // more colours come later
  fever: 34, feverTime: 8,
  hot: 160, hotTime: 14, // a hot chip pays extra when it is packed in time
  // --- both ---
  charge: { diner: 4, chips: 45 }, slots: 3, // guests or chips until the next power-up, and how many you can hold
  rank: { diner: 15, chips: 250 }, ranks: 10, raise: 0.1, // the more you work here, the better you are paid
};
// Power-ups. "for" is how many seconds they last. The ones with "aim" wait for a tap on a chip.
const POWERUPS = {
  turbo: { name: "Turbo kitchen", for: 14, job: "diner" }, heart: { name: "Happy guests", for: 12, job: "diner" }, plate: { name: "Instant order", job: "diner" },
  paint: { name: "Rainbow paint", aim: true, job: "chips" }, laser: { name: "Laser cross", aim: true, job: "chips" }, magnet: { name: "Order magnet", job: "chips" },
  star: { name: "Double pay", for: 15 }, robot: { name: "Robot helper", for: 14 },
};
const JOBS = { diner: { name: "The Happy Ladle", done: "Shift over!" }, chips: { name: "Chip workshop", done: "Shift over!" } };
const CHIP_NAMES = ["red", "yellow", "green", "blue", "purple", "teal"];

function makeWork(env) {
  const $ = (id) => document.getElementById(id);
  const canvas = $("work-view");
  const c = canvas.getContext("2d");
  const pics = {};
  const pic = (name) => { if (!pics[name]) { pics[name] = new Image(); pics[name].src = "art/work/" + name + ".png"; } return pics[name]; };
  const any = (a, b) => a + Math.random() * (b - a);
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  const GUESTS = ["frog", "bear", "cat", "rabbit", "pig", "duck", "koala", "penguin"];
  const TOPPINGS = ["cheese", "salad", "tomato"];
  const COLS = 6; const ROWS = 5;
  let G = null; // the shift you are working
  let on = false;
  let view = { w: 480, h: 270, z: 2, tall: false };
  let spots = []; // what can be tapped: { x, y, w, h, tap }
  let pay = ""; let sent = 0;
  const pals = new Map(); // friends who are working: id -> { job, coins, at }

  const have = (thing) => !WORK.fresh[thing] || WORK.shift - G.left >= WORK.fresh[thing];
  const rushing = () => { const t = WORK.shift - G.left; return WORK.rush.some(([a, b]) => t >= a && t < b); };
  const grow = ([a, b]) => a + (b - a) * (1 - G.left / WORK.shift);

  const lasting = (what) => G.active[what] > 0;
  const raised = (many) => Math.round(many * (1 + rankOf(G.job) * WORK.raise) * (lasting("star") ? 2 : 1)); // what you really get
  function money(many, x, y) {
    many = Math.max(1, raised(many));
    G.coins += many;
    env.earn(many);
    G.pops.push({ x, y, text: "+" + many, life: 1.1 });
  }
  const say = (x, y, text) => G.pops.push({ x, y, text, life: 1.3, say: true });
  function sparks(x, y, colours, n = 10) {
    if (env.calm()) return;
    for (let i = 0; i < n; i += 1) { const a = any(0, 6.28); const v = any(30, 110); G.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: any(0.3, 0.7), colour: pickOne(colours) }); }
  }
  function big(text) { G.big = { text, life: 2 }; }

  // ---------- power-ups and ranks ----------
  const skill = (job) => { const n = Number(env.store("work-skill-" + job)); return Number.isSafeInteger(n) && n > 0 ? n : 0; };
  const rankOf = (job) => { let r = 0; while (r < WORK.ranks && skill(job) >= WORK.rank[job] * (r + 1) * (r + 2) / 2) r += 1; return r; };
  function learn(n) { const was = rankOf(G.job); env.store("work-skill-" + G.job, skill(G.job) + n); if (rankOf(G.job) > was) { big("Rank " + (was + 1) + "! More pay"); env.play("party", 0.6); } }
  function gift() {
    if (G.held.length >= WORK.slots) return false;
    const list = Object.keys(POWERUPS).filter((k) => (!POWERUPS[k].job || POWERUPS[k].job === G.job) && !G.held.includes(k));
    const k = pickOne(list); G.held.push(k); G.charge = 0; say(view.w / 2, view.tall ? 100 : 66, POWERUPS[k].name + "!"); env.play("chime", 0.6);
    return true;
  }
  function charge(n) { G.charge = Math.min(WORK.charge[G.job], G.charge + n); if (G.charge >= WORK.charge[G.job]) gift(); }
  function power(i) {
    const k = G?.stage === "work" && G.held[i]; if (!k) return;
    if (POWERUPS[k].aim) { G.aim = G.aim === k ? "" : k; if (G.aim) { big("Tap a chip!"); env.play("tick", 0.6); } return; }
    if (k === "plate") {
      const g = waiting().filter((one) => one.come > 0.7)[0]; if (!g) return env.play("nibble", 0.5);
      g.wants.forEach((item) => { item.done = true; }); happy(g, g.x, g.y);
    } else if (k === "magnet") { if (!finishAll((o) => o.out === G.order.out)) return env.play("nibble", 0.5); } else {
      G.active[k] = POWERUPS[k].for;
      if (k === "heart") waiting().forEach((g) => { g.left = g.long; if (g.x) sparks(g.x, g.y - 30, ["#ff7a9a", "#ffc0d0"], 8); });
    }
    spent(k);
  }
  function spent(k) { G.held.splice(G.held.indexOf(k), 1); G.aim = ""; big(POWERUPS[k].name + "!"); env.play("party", 0.6); if (G.charge >= WORK.charge[G.job]) gift(); }
  function robotStep(dt) { // does the same taps as you would, only quicker
    if (!lasting("robot")) { G.bot = null; return; }
    if ((G.botWait -= dt) > 0) return;
    let spot = null;
    if (G.job === "diner") {
      const tip = advice(); G.botWait = 0.38;
      if (tip) spot = spots.find((s) => s.what === tip[0] && s.i === tip[1]);
      else { const burgers = waiting().flatMap((g) => g.wants.filter((item) => !item.done && item.kind === "burger")); if (burgers.length && G.plates.every((p) => p.bun)) { const i = G.plates.findIndex((p) => !burgers.some((b) => fitting(p, b))); if (i >= 0) G.plates[i] = plate(); } }
    } else {
      G.botWait = 0.13;
      const n = colours(); const free = (o) => o && !o.lit && o.out >= 0 && o.y >= -0.6;
      if (!free(G.board[G.botAt])) {
        let most = -99; G.botAt = -1;
        G.board.forEach((o, i) => { if (!free(o)) return; const x = i % COLS; const y = Math.floor(i / COLS); const pals2 = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const q = at(x + dx, y + dy); return q && q.lit && q.out === o.out; }).length; const worthIt = pals2 * 5 + (o.gift || o.hot > 0 || o.gold ? 4 : 0) + (o.out === G.order.out ? 3 : 0) - (o.any ? 0 : (o.out - o.in + n) % n); if (worthIt > most) { most = worthIt; G.botAt = i; } });
      }
      if (G.botAt >= 0) spot = { tap: (i => () => tapChip(i % COLS, Math.floor(i / COLS), true))(G.botAt), x: G.cell.x + (G.botAt % COLS) * G.cell.s, y: G.cell.y + Math.floor(G.botAt / COLS) * G.cell.s, w: G.cell.s, h: G.cell.s };
    }
    if (spot) { G.bot = { x: spot.x + spot.w / 2, y: spot.y + spot.h / 2, hop: 0.2 }; spot.tap(); }
  }

  // ---------- the diner ----------
  const KEYS = [...TOPPINGS, "double"]; // everything that makes one burger different from another
  const fitting = (p, b) => KEYS.every((k) => !p[k] || b[k]); // the plate can still become this burger
  const same = (a, b) => KEYS.every((t) => Boolean(a[t]) === Boolean(b[t]));
  function wish() {
    const list = [];
    const menu = ["burger", "burger", "soda", ...(have("fries") ? ["fries"] : []), ...(have("ice") ? ["ice"] : [])];
    const many = Math.min(3, 1 + (Math.random() < 0.6 ? 1 : 0) + (WORK.shift - G.left > 100 && Math.random() < 0.35 ? 1 : 0));
    let burgers = 0;
    for (let i = 0; i < many; i += 1) {
      let kind = pickOne(menu);
      if (kind === "burger" && burgers) kind = "soda";
      if (kind === "burger") burgers += 1;
      const item = { kind };
      if (kind === "burger") TOPPINGS.forEach((t) => { if (have(t) && Math.random() < (t === "cheese" ? 0.6 : 0.42)) item[t] = true; });
      if (kind === "burger" && have("double") && Math.random() < 0.3) item.double = true;
      list.push(item);
    }
    return list;
  }
  const worth = (item) => (item.kind === "burger" ? WORK.price.burger + KEYS.filter((t) => item[t]).length * WORK.price.extra : WORK.price[item.kind]);
  function guestStep(dt) {
    const slots = view.tall ? 3 : 4;
    G.next -= dt * (rushing() ? 2 : 1); if (!G.guests.length) G.next = Math.min(G.next, 1); // no empty diner
    if (G.next <= 0 && G.left > 6) {
      const free = [...Array(slots).keys()].filter((i) => !G.guests.some((g) => g.slot === i));
      if (free.length) {
        const wants = wish();
        const long = grow(WORK.patience) + wants.length * 3;
        const looks = GUESTS.filter((k) => !G.guests.some((g) => g.look === k));
        const vip = G.t >= G.star; if (vip) { G.star = G.t + WORK.starGap; big("A star guest!"); }
        G.guests.push({ vip, slot: pickOne(free), look: pickOne(looks), wants, sum: wants.reduce((n, item) => n + worth(item), 0) * (vip ? WORK.star : 1), long, left: long, come: 0, gone: 0 });
        G.next = grow(WORK.gap) * any(0.8, 1.2);
        env.play("ready", 0.35);
      }
    }
    G.guests.forEach((g) => {
      g.come = Math.min(1, g.come + dt * 3);
      if (g.gone) { g.gone += dt * 2.2; return; }
      if (!lasting("heart")) g.left -= dt;
      if (g.left <= 0) { g.gone = 0.01; g.cross = true; G.lost += 1; G.combo = 0; env.play("lost", 0.7); }
    });
    G.guests = G.guests.filter((g) => g.gone < 1 && g.slot < slots);
    const cooking = (list, long) => list.forEach((o) => { if (o.t < 0) return; const before = o.t; o.t += dt * (lasting("turbo") ? 3 : 1); if (lasting("turbo") && before < long + WORK.burn) o.t = Math.min(o.t, long + 0.1); if (before < long && o.t >= long) env.play("ready", 0.5); });
    cooking(G.pans, WORK.cook);
    G.pans.forEach((o) => { if (o.t >= 0 && Math.random() < dt * 2) env.play("sizzle", 0.12); });
    cooking(G.fryers, WORK.fry);
    [["soda", WORK.pour], ["ice", WORK.scoop]].forEach(([k, long]) => { if (!have(k)) return; const o = G[k]; const before = o.t; o.t += dt * (lasting("turbo") ? 3 : 1); if (before < long && o.t >= long) env.play("plop", 0.4); });
    G.plates.forEach((p) => { p.shake = Math.max(0, p.shake - dt); p.sure = Math.max(0, p.sure - dt); });
    Object.entries(WORK.fresh).forEach(([k, at]) => { const t = WORK.shift - G.left; if (t >= at && t - dt < at) { big("New: " + { cheese: "cheese", fries: "fries", salad: "salad", double: "double burger", ice: "ice cream", tomato: "tomato" }[k] + "!"); env.play("chime", 0.6); } });
  }
  const waiting = () => G.guests.filter((g) => !g.gone).sort((a, b) => a.left - b.left);
  function give(match, x, y) { // hands something to the guest who has waited the longest
    for (const g of waiting()) {
      const i = g.wants.findIndex((item) => !item.done && match(item));
      if (i < 0) continue;
      g.wants[i].done = true;
      env.play("pass", 0.5);
      if (g.wants.every((item) => item.done)) happy(g, x, y);
      return true;
    }
    return false;
  }
  function happy(g, x, y) {
        const quick = G.t - G.last < 9;
        G.combo = quick ? Math.min(12, G.combo + 1) : 1;
        G.last = G.t;
        G.best = Math.max(G.best, G.combo);
        const tip = g.sum * WORK.tip * (g.left / g.long) * (rushing() ? 2 : 1);
        g.gone = 0.01; g.happy = true; G.served += 1;
        const [gx, gy] = [g.x || x, g.y || y];
        money((g.sum + tip) * (1 + (G.combo - 1) * 0.03), gx, gy - 20);
        sparks(gx, gy - 30, ["#ff7a9a", "#ffd64a", "#fff"], g.vip ? 30 : 14);
        learn(1); if (!g.vip || !gift()) charge(G.combo >= 4 ? 2 : 1);
  }
  // A second patty goes on a plate only when somebody wants a double and that plate is not a finished order already.
  const forDouble = () => { const burgers = waiting().flatMap((g) => g.wants.filter((item) => !item.done && item.kind === "burger")); return G.plates.find((p) => p.meat && !p.double && !burgers.some((b) => same(b, p)) && burgers.some((b) => b.double && fitting(p, b))); };
  function tapDiner(what, i, x, y) {
    const bad = (text) => { say(x, y - 14, text); env.play("nibble", 0.6); };
    if (what === "patty") { const pan = G.pans.find((o) => o.t < 0); if (!pan) return bad("Pans are full"); pan.t = 0; env.play("sizzle", 0.8); return; }
    if (what === "bun") { const p = G.plates.find((o) => !o.bun); if (!p) return bad("Plates are full"); p.bun = true; env.play("plop", 0.5); return; }
    if (what === "pan") {
      const pan = G.pans[i];
      if (pan.t < 0) return tapDiner("patty", 0, x, y);
      if (pan.t >= WORK.cook + WORK.burn) { pan.t = -1; env.play("yuck", 0.4); say(x, y - 14, "Burnt!"); return; }
      if (pan.t < WORK.cook) return bad("Not yet");
      const second = forDouble();
      const p = second || G.plates.find((o) => o.bun && !o.meat);
      if (!p) return bad("Needs a bun");
      if (second) p.double = true; else p.meat = true; pan.t = -1; env.play("plop", 0.7); return;
    }
    if (TOPPINGS.includes(what)) {
      const open = G.plates.filter((p) => p.bun && !p[what]);
      const burgers = waiting().flatMap((g) => g.wants.filter((item) => !item.done && item.kind === "burger"));
      const fits = (p) => burgers.some((b) => b[what] && fitting(p, b));
      const p = open.find(fits) || open[0];
      if (!p) return bad("Needs a bun");
      p[what] = true; env.play("plop", 0.6); return;
    }
    if (what === "fryer") {
      const o = G.fryers[i];
      if (o.t < 0) { o.t = 0; env.play("sizzle", 0.8); return; }
      if (o.t < WORK.fry) return bad("Not yet");
      if (give((item) => item.kind === "fries", x, y)) o.t = -1; else bad("Nobody wants fries");
      return;
    }
    if (what === "soda" || what === "ice") {
      const o = G[what];
      if (o.t < (what === "soda" ? WORK.pour : WORK.scoop)) return bad("Not yet");
      if (give((item) => item.kind === what, x, y)) o.t = 0; else bad("Nobody wants that");
      return;
    }
    if (what === "plate") {
      const p = G.plates[i];
      if (!p.bun) return tapDiner("bun", 0, x, y);
      if (p.meat && give((item) => item.kind === "burger" && same(item, p), x, y)) { G.plates[i] = plate(); return; }
      if (p.sure > 0) { G.plates[i] = plate(); env.play("yuck", 0.4); return; }
      p.shake = 0.4; p.sure = 1.6;
      bad(p.meat ? "Not ordered. Tap again to bin it" : "Needs meat");
    }
  }
  const plate = () => ({ bun: false, meat: false, shake: 0, sure: 0 });
  // What would help most right now. Shows a new cook where to tap.
  function advice() {
    const wants = waiting().flatMap((g) => g.wants.filter((item) => !item.done));
    const burnt = G.pans.findIndex((o) => o.t >= WORK.cook + WORK.burn);
    if (burnt >= 0) return ["pan", burnt];
    for (const [k, long] of [["soda", WORK.pour], ["ice", WORK.scoop]]) if (have(k) && G[k].t >= long && wants.some((o) => o.kind === k)) return [k, 0];
    const fried = G.fryers.findIndex((o) => o.t >= WORK.fry);
    const fries = wants.filter((o) => o.kind === "fries").length;
    if (fried >= 0 && fries) return ["fryer", fried];
    const burgers = wants.filter((o) => o.kind === "burger");
    const ready = G.plates.findIndex((p) => p.bun && p.meat && burgers.some((b) => same(b, p)));
    if (ready >= 0) return ["plate", ready];
    const pan = G.pans.findIndex((o) => o.t >= WORK.cook);
    if (pan >= 0 && (G.plates.some((p) => p.bun && !p.meat) || forDouble())) return ["pan", pan];
    for (const t of TOPPINGS) { // only when a tap lands on the right plate
      const p = G.plates.find((o) => o.bun && !o[t] && burgers.some((b) => b[t] && fitting(o, b)));
      if (p && !G.plates.some((o) => o.bun && burgers.some((b) => same(b, o)))) return [t, 0];
    }
    if (G.plates.some((p) => !p.bun) && G.plates.filter((p) => p.bun).length < Math.max(1, burgers.length)) return ["bun", 0];
    const idle = G.fryers.findIndex((o) => o.t < 0);
    if (idle >= 0 && have("fries") && G.fryers.filter((o) => o.t >= 0).length < fries) return ["fryer", idle];
    if (G.pans.some((o) => o.t < 0) && G.pans.filter((o) => o.t >= 0).length < Math.max(1, burgers.reduce((n, b) => n + (b.double ? 2 : 1), 0) - G.plates.reduce((n, p) => n + (p.meat ? 1 : 0) + (p.double ? 1 : 0), 0))) return ["patty", 0];
    return null;
  }

  const put = (name, x, y, w, h) => { const image = pic(name); if (image.complete && image.naturalWidth) c.drawImage(image, x, y, w || image.naturalWidth, h || image.naturalHeight); };
  function burger(b, x, y, k = 1) { // x is the middle, y the bottom
    const layer = (name, w, h, up) => { y -= up * k; put(name, x - w * k / 2, y - h * k + up * k, w * k, h * k); };
    layer("bunlow", 50, 14, 9);
    if (b.meat) layer("meat", 50, 14, 7);
    if (b.double) layer("meat", 50, 14, 7);
    if (b.cheese) layer("cheese", 50, 14, 4);
    if (b.salad) layer("salad", 54, 14, 5);
    if (b.tomato) layer("tomato", 50, 12, 5);
    if (b.meat) layer("buntop", 50, 24, 17);
  }
  function bar(x, y, w, k, colour) { c.fillStyle = "#2d1b3e"; c.fillRect(x - 1, y - 1, w + 2, 6); c.fillStyle = "#6b5a86"; c.fillRect(x, y, w, 4); c.fillStyle = colour; c.fillRect(x, y, w * Math.max(0, Math.min(1, k)), 4); }
  function clockAt(x, y, k, colour) { c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = "#fff3da"; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillStyle = colour; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 7, -1.57, -1.57 + 6.283 * Math.min(1, k)); c.fill(); }
  function label(text, x, y, size = 12, colour = "#fff") {
    c.font = size + "px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = Math.max(3, size / 4);
    const half = c.measureText(text).width / 2 + 4;
    x = Math.max(half, Math.min(view.w - half, x));
    c.strokeStyle = "#2d1b3e"; c.strokeText(text, x, y); c.fillStyle = colour; c.fillText(text, x, y);
  }
  function tapSpot(x, y, w, h, tap, what, i) { spots.push({ x, y, w, h, tap, what, i }); }

  function drawDiner() {
    const { w, h, tall } = view;
    const top = tall ? 226 : 126; // the counter
    c.fillStyle = "#ffe2b2"; c.fillRect(0, 0, w, top);
    c.fillStyle = "#fad6a0"; for (let x = 0; x < w; x += 24) c.fillRect(x, 0, 12, top);
    c.fillStyle = "#c84248"; c.fillRect(0, top - 34, w, 34);
    if (rushing()) { c.fillStyle = `rgba(255,90,80,${env.calm() ? 0.2 : 0.14 + Math.sin(G.t * 7) * 0.08})`; c.fillRect(0, 0, w, top); }
    const slots = tall ? 3 : 4;
    const wide = w / slots;
    G.guests.forEach((g) => {
      const mid = wide * (g.slot + 0.5);
      const x = Math.round(mid - (tall ? 49 : 50));
      const y = Math.round(top - 72 + (1 - g.come) * 80 + (g.cross ? g.gone * 90 : 0) - (g.happy && !env.calm() ? Math.abs(Math.sin(g.gone * 9)) * 10 : 0));
      g.x = mid; g.y = top - 40;
      c.globalAlpha = g.happy ? Math.max(0, 1 - g.gone) : 1;
      const cross = g.cross || g.left / g.long < 0.3;
      put("guest_" + g.look + (cross && !g.happy ? 1 : 0), x + (cross && !g.gone && !env.calm() ? Math.round(Math.sin(G.t * 30)) : 0), y);
      if (g.vip) { put("pow_crown", x + 18, y - 24 - (env.calm() ? 0 : Math.round(Math.abs(Math.sin(G.t * 4)) * 3)), 28, 28); if (!env.calm() && Math.random() < 0.12) G.bits.push({ x: mid + any(-34, 10), y: y + any(0, 40), vx: 0, vy: -60, life: 0.5, colour: "#ffe07a" }); }
      if (g.come > 0.7 && !g.gone) { // what they want
        const n = g.wants.length;
        const bx = x + (tall ? 58 : 64); const step = 25; const bh = n * step + 5; const by = top - 6 - bh;
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(bx - 1.5, by - 1.5, 41, bh + 3, 6); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.roundRect(bx, by, 38, bh, 5); c.fill();
        g.wants.forEach((item, i) => {
          const iy = by + 3 + i * step;
          c.globalAlpha = item.done ? 0.28 : 1;
          if (item.kind === "burger") burger({ ...item, meat: true }, bx + 19, iy + 24, item.double ? 0.54 : 0.62);
          else { const image = pic(item.kind); const ih = 23; put(item.kind, bx + 19 - ih * image.naturalWidth / image.naturalHeight / 2, iy, ih * image.naturalWidth / image.naturalHeight, ih); }
          c.globalAlpha = 1;
          if (item.done) { c.strokeStyle = "#34a85c"; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + 12, iy + 12); c.lineTo(bx + 17, iy + 18); c.lineTo(bx + 27, iy + 6); c.stroke(); }
        });
        const k = g.left / g.long;
        bar(x + 8, y - (g.vip ? 0 : 8), 48, k, lasting("heart") ? "#ff9ac0" : k > 0.6 ? "#6fdc6a" : k > 0.3 ? "#ffd64a" : "#ff6a5e");
      }
      c.globalAlpha = 1;
    });
    c.fillStyle = "#2d1b3e"; c.fillRect(0, top - 1, w, 12); c.fillStyle = "#f2e6ee"; c.fillRect(0, top, w, 8); c.fillStyle = "#d8c4dc"; c.fillRect(0, top + 6, w, 3);
    c.fillStyle = "#7f8db0"; c.fillRect(0, top + 11, w, h); // the kitchen
    c.fillStyle = "#8b9abb"; for (let y = top + 11; y < h; y += 16) for (let x = (y / 16 | 0) % 2 ? 0 : 16; x < w; x += 32) c.fillRect(x, y, 16, 16);

    const tip = G.served < 3 || G.t < 25 ? advice() : null;
    const seat = (what, i, x, y, bw, bh, draw, off) => { // one thing to tap
      const mark = tip && tip[0] === what && tip[1] === i;
      c.fillStyle = "rgba(45,27,62,.28)"; c.beginPath(); c.roundRect(x + 2, y + 2, bw - 4, bh - 4, 7); c.fill();
      if (mark) { c.strokeStyle = "#ffe07a"; c.lineWidth = 2.5 + (env.calm() ? 0 : Math.sin(G.t * 8)); c.beginPath(); c.roundRect(x + 2, y + 2, bw - 4, bh - 4, 7); c.stroke(); }
      c.globalAlpha = off ? 0.25 : 1;
      draw(x + bw / 2, y + bh - 5 - Math.max(0, (bh - 68) / 2));
      c.globalAlpha = 1;
      if (mark) { const up = env.calm() ? 0 : Math.sin(G.t * 8) * 2; c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(x + bw / 2 - 9, y - 4 + up); c.lineTo(x + bw / 2 + 9, y - 4 + up); c.lineTo(x + bw / 2, y + 8 + up); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.moveTo(x + bw / 2 - 6, y - 3 + up); c.lineTo(x + bw / 2 + 6, y - 3 + up); c.lineTo(x + bw / 2, y + 5 + up); c.fill(); }
      if (!off) tapSpot(x, y, bw, bh, () => tapDiner(what, i, x + bw / 2, y + 10), what, i);
    };
    const pan = (i) => (x, y) => {
      put("pan", x - 32, y - 30);
      const t = G.pans[i].t;
      if (t < 0) return;
      const burnt = t >= WORK.cook + WORK.burn;
      put(burnt ? "burnt" : t >= WORK.cook ? "meat" : "rawmeat", x - 26, y - 27, 48, 13);
      if (!env.calm() && !burnt) { c.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 3; k += 1) c.fillRect(Math.round(x - 16 + k * 13 + Math.sin(G.t * 4 + k) * 2), Math.round(y - 32 - ((G.t * 18 + k * 7) % 16)), 3, 3); }
      if (t < WORK.cook) clockAt(x + 21, y - 38, t / WORK.cook, "#58b85c"); else if (!burnt) clockAt(x + 21, y - 38, (t - WORK.cook) / WORK.burn, "#f05050"); else label("!", x + 20, y - 34, 18, "#ff6a5e");
    };
    const fryer = (i) => (x, y) => {
      const t = G.fryers[i].t;
      if (t >= 0) put("fries", x - 16, y - 50 + (t < WORK.fry ? 8 : 0), 32, 38);
      put("fryer", x - 30, y - 38);
      if (t >= 0 && t < WORK.fry) clockAt(x + 20, y - 40, t / WORK.fry, "#58b85c");
    };
    const box1 = (kind, long, size) => (x, y) => {
      put(kind + "box", x - 26, y - 61, 48, 62);
      const k = Math.min(1, G[kind].t / long);
      const [iw, ih] = size;
      if (have(kind)) { c.save(); c.beginPath(); c.rect(x - 20, y - 7 - ih * k, 50, ih * k + 2); c.clip(); put(kind, x - iw / 2 + 5, y - 6 - ih, iw, ih); c.restore(); }
      if (k < 1 && have(kind)) clockAt(x + 20, y - 46, k, "#58b85c");
    };
    const tray = (name) => (x, y) => put("box_" + name, x - 29, y - 41, 58, 42);
    const dish = (i) => (x, y) => { const p = G.plates[i]; const s = p.shake && !env.calm() ? Math.sin(p.shake * 50) * 3 : 0; put("plate", x - 34 + s, y - 17); if (p.bun) burger(p, x + s, y - 7, 1); };
    const trays = [["patty", "rawmeat"], ["bun", "bun"], ["cheese", "cheese"], ["salad", "salad"], ["tomato", "tomato"]];
    if (tall) {
      const rowH = Math.min(88, (h - top - 20) / 4); let y = top + 13;
      G.plates.forEach((_, i) => seat("plate", i, i * w / 3, y, w / 3, rowH, dish(i))); y += rowH;
      G.pans.forEach((_, i) => seat("pan", i, i * w / 3, y, w / 3, rowH, pan(i))); y += rowH;
      G.fryers.forEach((_, i) => seat("fryer", i, i * w / 4, y, w / 4, rowH, fryer(i), !have("fries")));
      seat("soda", 0, w / 2, y, w / 4, rowH, box1("soda", WORK.pour, [28, 40])); seat("ice", 0, w * 0.75, y, w / 4, rowH, box1("ice", WORK.scoop, [28, 40]), !have("ice")); y += rowH;
      trays.forEach(([what, name], i) => seat(what, 0, i * w / 5, y, w / 5, rowH, tray(name), !have(what)));
    } else {
      const rowH = (h - top - 14) / 2; let y = top + 12; const u = w / 7;
      G.pans.forEach((_, i) => seat("pan", i, i * u, y, u, rowH, pan(i)));
      G.fryers.forEach((_, i) => seat("fryer", i, (3 + i) * u, y, u, rowH, fryer(i), !have("fries")));
      seat("soda", 0, 5 * u, y, u, rowH, box1("soda", WORK.pour, [28, 40])); seat("ice", 0, 6 * u, y, u, rowH, box1("ice", WORK.scoop, [28, 40]), !have("ice")); y += rowH;
      const v = w / 8;
      trays.forEach(([what, name], i) => seat(what, 0, i * v, y, v, rowH, tray(name), !have(what)));
      G.plates.forEach((_, i) => seat("plate", i, (5 + i) * v, y, v, rowH, dish(i)));
    }
  }

  // ---------- the chip workshop ----------
  const colours = () => WORK.colours[WORK.more.filter((at) => WORK.shift - G.left >= at).length - 1];
  function chip(row) {
    const n = colours();
    const out = Math.floor(Math.random() * n);
    const rare = Math.random();
    return { out, in: (out + 1 + Math.floor(Math.random() * (n - 1))) % n, lit: 0, y: -1 - row * 0.4, bump: 0, gold: rare < 0.035, any: rare > 0.97, gift: rare > 0.5 && rare < 0.512, hot: rare > 0.6 && rare < 0.622 ? WORK.hotTime : 0 };
  }
  function newOrder() { const out = Math.floor(Math.random() * colours()); G.order = { out, need: 4 + Math.floor(Math.random() * 3), got: 0 }; }
  const at = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS ? null : G.board[y * COLS + x]);
  function groupOf(x, y) { // finished chips of one colour that touch
    const first = at(x, y); const seen = new Set([y * COLS + x]); const list = [[x, y]];
    for (let i = 0; i < list.length; i += 1) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const [nx, ny] = [list[i][0] + dx, list[i][1] + dy]; const o = at(nx, ny);
      if (o && o.lit > 0 && o.out === first.out && !seen.has(ny * COLS + nx)) { seen.add(ny * COLS + nx); list.push([nx, ny]); }
    });
    return list;
  }
  function finishAll(which, colour = -1) { // power-ups finish many chips at once
    let n = 0;
    G.board.forEach((o, i) => { if (o.out < 0 || o.y < -0.6 || !which(o, i % COLS, Math.floor(i / COLS))) return; if (colour >= 0) o.out = colour; o.in = o.out; o.lit = WORK.pack * 0.7; o.bump = 0.16; n += 1; if (G.cell) sparks(G.cell.x + (i % COLS + 0.5) * G.cell.s, G.cell.y + (Math.floor(i / COLS) + 0.5) * G.cell.s, [RGB[o.out], "#fff"], 4); });
    return n;
  }
  function tapChip(x, y, bot = false) {
    const o = at(x, y);
    if (G.aim && !bot) {
      if (!o || o.out < 0) return;
      const k = G.aim; const colour = o.out;
      if (k === "paint") finishAll((_, cx, cy) => Math.abs(cx - x) < 2 && Math.abs(cy - y) < 2, colour); else finishAll((_, cx, cy) => cx === x || cy === y);
      G.flash = { k, x, y, colour, life: 0.5 }; spent(k); return;
    }
    if (!o || o.lit || o.y < -0.6) return;
    const n = colours();
    o.bump = 0.16;
    o.in = o.any || G.fever > 0 ? o.out : (o.in + 1) % Math.max(n, o.out + 1);
    if (o.in !== o.out) { env.play("tick", 0.6); return; }
    o.lit = WORK.pack;
    const group = groupOf(x, y);
    group.forEach(([gx, gy]) => { at(gx, gy).lit = WORK.pack; }); // a growing group stays a little longer
    env.note(520 * 1.0595 ** Math.min(14, (group.length - 1) * 2), 0.12, "triangle");
    if (G.fever <= 0) { G.heat += 1; if (G.heat >= WORK.fever) { G.heat = 0; G.fever = WORK.feverTime; big("One-tap fever!"); env.play("party", 0.6); } }
  }
  function chipStep(dt) {
    G.board.forEach((o) => { o.y = Math.min(0, o.y + dt * 9); o.bump = Math.max(0, o.bump - dt); if (o.hot > 0 && !o.lit) o.hot = Math.max(0, o.hot - dt); });
    if (G.flash && (G.flash.life -= dt) <= 0) G.flash = null;
    G.fever = Math.max(0, G.fever - dt);
    const done = new Set();
    for (let y = 0; y < ROWS; y += 1) for (let x = 0; x < COLS; x += 1) {
      const o = at(x, y);
      if (!o.lit || done.has(y * COLS + x)) continue;
      const group = groupOf(x, y);
      group.forEach(([gx, gy]) => done.add(gy * COLS + gx));
      o.lit = Math.max(0.001, o.lit - dt);
      group.forEach(([gx, gy]) => { at(gx, gy).lit = o.lit; });
      if (o.lit > 0.001) continue;
      const n = group.length;
      const gold = group.filter(([gx, gy]) => at(gx, gy).gold).length;
      const [mx, my] = G.cell ? [G.cell.x + (x + 0.5) * G.cell.s, G.cell.y + (y + 0.5) * G.cell.s] : [0, 0];
      money((n * WORK.chip * (1 + (n - 1) * WORK.group) + gold * WORK.gold + group.filter(([gx, gy]) => at(gx, gy).hot > 0).length * WORK.hot) * (G.fever > 0 ? 1.5 : 1), mx, my);
      learn(n); if (group.some(([gx, gy]) => at(gx, gy).gift)) gift(); charge(n);
      G.served += n; G.best = Math.max(G.best, n);
      if (G.order.out === o.out) {
        G.order.got += n;
        if (G.order.got >= G.order.need) { money(WORK.order, G.orderAt[0], G.orderAt[1]); sparks(...G.orderAt, ["#ffd64a", "#fff"], 16); G.orders += 1; env.play("chime", 0.5); newOrder(); }
      }
      if (n >= 4) big(n >= 7 ? "Wow! " + n + " together!" : n + " together!");
      group.forEach(([gx, gy]) => { const g = at(gx, gy); if (G.cell) sparks(G.cell.x + (gx + 0.5) * G.cell.s, G.cell.y + (gy + 0.5) * G.cell.s, ["#fff", RGB[g.out]], 5); g.out = -1; g.lit = 0; });
      env.play("pop", 0.25);
    }
    if (done.size) for (let x = 0; x < COLS; x += 1) { // the rest falls down, new chips come from above
      const stack = []; for (let y = ROWS - 1; y >= 0; y -= 1) if (at(x, y).out >= 0) stack.push([at(x, y), y]);
      if (stack.length === ROWS) continue;
      for (let i = 0; i < ROWS; i += 1) {
        const y = ROWS - 1 - i;
        if (i < stack.length) { const [o, from] = stack[i]; if (from !== y) o.y = Math.min(o.y, from - y); G.board[y * COLS + x] = o; } else { const o = chip(0); o.y = -(ROWS - stack.length) - 0.3 * (i - stack.length); G.board[y * COLS + x] = o; }
      }
    }
    WORK.more.forEach((when, i) => { const t = WORK.shift - G.left; if (i && t >= when && t - dt < when) { big("New colour: " + CHIP_NAMES[WORK.colours[i] - 1] + "!"); env.play("chime", 0.6); } });
  }
  const RGB = ["#fa6c6a", "#ffd44a", "#62d074", "#60a4fa", "#bc7af0", "#58d8d4"];
  function drawChips() {
    const { w, h, tall } = view;
    c.fillStyle = "#c4d6ee"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#b8cae6"; for (let x = 0; x < w; x += 48) c.fillRect(x, 0, 24, h);
    c.fillStyle = "#365ca8"; c.fillRect(0, h - 14, w, 14);
    const s = tall ? Math.min(48, (w - 14) / COLS) : Math.min(43, (h - 46) / ROWS);
    const x0 = Math.round((w - s * COLS) / 2); const y0 = tall ? Math.round(Math.max(176, (h - s * ROWS) / 2)) : 40;
    G.cell = { x: x0, y: y0, s };
    c.fillStyle = "#2d1b3e"; c.fillRect(x0 - 7, y0 - 7, s * COLS + 14, s * ROWS + 14);
    c.fillStyle = G.fever > 0 ? (env.calm() ? "#c89a30" : `hsl(${(G.t * 200) % 360},70%,55%)`) : "#5a6ea8"; c.fillRect(x0 - 5, y0 - 5, s * COLS + 10, s * ROWS + 10);
    c.fillStyle = "#3a2c5c"; c.fillRect(x0, y0, s * COLS, s * ROWS);
    c.save(); c.beginPath(); c.rect(x0, y0, s * COLS, s * ROWS); c.clip();
    G.board.forEach((o, i) => {
      if (o.out < 0) return;
      const x = x0 + (i % COLS) * s; const y = y0 + (Math.floor(i / COLS) + o.y) * s;
      const k = 1 - o.bump * 0.6; const m = (s * (1 - k)) / 2 + 1; const d = s * k - 2;
      put("frame" + o.out, x + m, y + m, d, d);
      const inner = d * 0.56;
      if (o.any && !o.lit) put("core" + (env.calm() ? o.out : Math.floor(G.t * 9) % 6), x + s / 2 - inner / 2, y + s / 2 - inner / 2, inner, inner);
      else put("core" + o.in, x + s / 2 - (o.lit ? d * 0.4 : inner / 2), y + s / 2 - (o.lit ? d * 0.4 : inner / 2), o.lit ? d * 0.8 : inner, o.lit ? d * 0.8 : inner);
      if (o.gold) { c.strokeStyle = "#fff6c0"; c.lineWidth = 2; c.strokeRect(x + 4, y + 4, s - 8, s - 8); label("+" + raised(WORK.gold), x + s / 2, y + 12, 9, "#ffe07a"); }
      if (o.gift) put("pow_gift", x + s * 0.28, y + s * 0.26 - (env.calm() ? 0 : Math.abs(Math.sin(G.t * 4)) * 2), s * 0.44, s * 0.44);
      if (o.hot > 0) { c.strokeStyle = env.calm() || G.t % 0.6 < 0.3 ? "#ff7a2a" : "#ffe07a"; c.lineWidth = 3; c.strokeRect(x + 3, y + 3, s - 6, s - 6); put("pow_turbo", x + 1, y, s * 0.42, s * 0.42); label(String(Math.ceil(o.hot)), x + s * 0.76, y + 13, 11, "#ffd64a"); }
      if (o.lit) { c.fillStyle = `rgba(255,255,255,${0.12 + 0.4 * (1 - o.lit / WORK.pack)})`; c.fillRect(x + 1, y + 1, s - 2, s - 2); }
    });
    if (G.flash) { const f = G.flash; c.globalAlpha = f.life; c.fillStyle = f.k === "paint" ? RGB[f.colour] : "#a8fff0"; if (f.k === "paint") c.fillRect(x0 + (f.x - 1) * s, y0 + (f.y - 1) * s, s * 3, s * 3); else { c.fillRect(x0, y0 + (f.y + 0.2) * s, s * COLS, s * 0.6); c.fillRect(x0 + (f.x + 0.2) * s, y0, s * 0.6, s * ROWS); } c.globalAlpha = 1; }
    c.restore();
    if (G.aim) { c.strokeStyle = "#a8fff0"; c.lineWidth = 3 + (env.calm() ? 0 : Math.sin(G.t * 8)); c.strokeRect(x0 - 3, y0 - 3, s * COLS + 6, s * ROWS + 6); }
    for (let y = 0; y < ROWS; y += 1) for (let x = 0; x < COLS; x += 1) tapSpot(x0 + x * s, y0 + y * s, s, s, () => tapChip(x, y));
    // the order, the way colours change, and the fever
    const card = (x, y, cw, ch) => { c.fillStyle = "#2d1b3e"; c.fillRect(x - 2, y - 2, cw + 4, ch + 4); c.fillStyle = "#fff3da"; c.fillRect(x, y, cw, ch); };
    const side = tall ? 0 : x0 - 16;
    const [ox, oy, ow, oh] = tall ? [10, y0 - 70, w - 20, 46] : [8, 62, side - 8, 96];
    card(ox, oy, ow, oh);
    const o = G.order;
    G.orderAt = [ox + ow / 2, oy + oh / 2];
    if (tall) { put("frame" + o.out, ox + 8, oy + 5, 36, 36); put("core" + o.out, ox + 15, oy + 12, 22, 22); } else { put("frame" + o.out, ox + ow / 2 - 18, oy + 24, 36, 36); put("core" + o.out, ox + ow / 2 - 11, oy + 31, 22, 22); }
    label("Order +" + raised(WORK.order), tall ? ox + ow * 0.6 : ox + ow / 2, oy + (tall ? 17 : 16), 12, "#ffd64a");
    const pip = tall ? 15 : Math.min(12, (ow - 8) / o.need); const px = tall ? ox + ow * 0.6 - o.need * pip / 2 : ox + ow / 2 - o.need * pip / 2;
    for (let i = 0; i < o.need; i += 1) { c.fillStyle = "#2d1b3e"; c.fillRect(px + i * pip, oy + (tall ? 25 : 70), pip - 2, 13); c.fillStyle = i < o.got ? RGB[o.out] : "#d8c4dc"; c.fillRect(px + i * pip + 1.5, oy + (tall ? 26.5 : 71.5), pip - 5, 10); }
    const n = colours();
    const [sx, sy] = tall ? [w / 2 - n * 15, y0 + s * ROWS + 20] : [x0 + s * COLS + 14, 62];
    const cw = tall ? n * 30 : w - sx - 6;
    if (tall) for (let i = 0; i < n; i += 1) { put("core" + i, sx + i * 30, sy, 22, 22); if (i < n - 1) { c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(sx + i * 30 + 23, sy + 7); c.lineTo(sx + i * 30 + 29, sy + 11); c.lineTo(sx + i * 30 + 23, sy + 15); c.fill(); } }
    else for (let i = 0; i < n; i += 1) { put("core" + i, sx + cw / 2 - 10, sy + i * 26, 20, 20); if (i < n - 1) { c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(sx + cw / 2 - 4, sy + i * 26 + 20.500); c.lineTo(sx + cw / 2 + 4, sy + i * 26 + 20.500); c.lineTo(sx + cw / 2, sy + i * 26 + 25); c.fill(); } }
    const heat = G.fever > 0 ? G.fever / WORK.feverTime : G.heat / WORK.fever;
    const [fx, fy, fw] = tall ? [40, sy + 36, w - 80] : [8, 184, side - 8];
    label(G.fever > 0 ? "Fever!" : "Fever", fx + fw / 2, fy - 5 + (tall ? 0 : 0), 11, G.fever > 0 ? "#ffd64a" : "#fff");
    bar(fx, fy, fw, heat, G.fever > 0 ? "#ffd64a" : "#ff7a9a");
    if (G.served < 4 && !G.fever) { // show a beginner a chip that is one tap away
      const i = G.board.findIndex((q) => !q.lit && q.out >= 0 && q.y >= 0 && ((q.in + 1) % n === q.out));
      if (i >= 0) { const x = x0 + (i % COLS) * s; const y = y0 + Math.floor(i / COLS) * s; c.strokeStyle = "#ffe07a"; c.lineWidth = 3 + (env.calm() ? 0 : Math.sin(G.t * 8)); c.strokeRect(x + 1, y + 1, s - 2, s - 2); }
    }
  }

  // ---------- the shift ----------
  function size() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * ratio); const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const tall = h > w * 1.05;
    const z = tall ? Math.min(w / 300, h / 560) : Math.min(h / 270, w / 480);
    view = { w: w / z, h: h / z, z, tall };
  }
  function draw() {
    size();
    spots = [];
    c.setTransform(view.z, 0, 0, view.z, 0, 0);
    c.imageSmoothingEnabled = false;
    if (G.job === "diner") drawDiner(); else drawChips();
    if (G.bot) { const hop = env.calm() ? 0 : Math.max(0, Math.sin(G.bot.hop / 0.2 * Math.PI)) * 7; put("pow_robot", Math.round(G.bot.x - 17), Math.round(G.bot.y - 26 - hop), 34, 34); }
    G.bits.forEach((b) => { c.fillStyle = b.colour; c.globalAlpha = Math.min(1, b.life * 3); c.fillRect(Math.round(b.x), Math.round(b.y), 3, 3); });
    c.globalAlpha = 1;
    G.pops.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 2); label(p.text, p.x, p.y - (1.1 - p.life) * 22, p.say ? 12 : 18, p.say ? "#fff" : "#ffd64a"); });
    c.globalAlpha = 1;
    if (G.big) { c.globalAlpha = Math.min(1, G.big.life * 2); label(G.big.text, view.w / 2, view.tall ? (G.job === "chips" ? view.h - 60 : 128) : 74, view.tall ? 23 : 26, "#a8fff0"); c.globalAlpha = 1; }
  }
  function hud() {
    const left = Math.max(0, Math.ceil(G.left));
    const rush = G.job === "diner" && rushing();
    const list = [...pals].filter(([, p]) => p.at > performance.now() - 6000);
    powers();
    const text = [left, G.coins, G.combo, rush, list.map(([id, p]) => id + p.coins)].join();
    if (text === pay) return;
    pay = text;
    $("work-time").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    $("work-time").classList.toggle("low", left <= 15);
    $("work-coins").lastChild.textContent = G.coins.toLocaleString("en");
    $("work-combo").textContent = rush ? "Rush hour!" : G.combo > 1 ? "x" + G.combo : "";
    $("work-pals").replaceChildren(...list.slice(0, 3).map(([id, p]) => { const li = document.createElement("li"); li.textContent = env.name(id) + " " + p.coins; return li; }));
  }
  let shown = ""; const slots = [];
  function powers() { // the three pockets, and what is working right now
    const box = $("work-powers"); box.hidden = G.stage !== "work"; if (box.hidden) return;
    if (!slots.length) for (let i = 0; i < WORK.slots; i += 1) { const b = document.createElement("button"); b.append(image("pow_gift")); const key = document.createElement("kbd"); key.textContent = i + 1; b.append(key); b.addEventListener("click", () => { power(i); b.blur(); }); slots.push(b); }
    const active = Object.entries(G.active).filter(([, left]) => left > 0);
    const text = G.held.join() + "|" + active.map(([k]) => k) + "|" + G.aim;
    if (text !== shown) {
      shown = text;
      slots.forEach((b, i) => { const k = G.held[i]; b.firstChild.src = "art/work/pow_" + (k || "gift") + ".png"; b.className = k ? (G.aim === k ? "aim" : "full") : ""; b.disabled = !k; b.setAttribute("aria-label", k ? POWERUPS[k].name : "Empty"); b.title = k ? POWERUPS[k].name : ""; });
      box.replaceChildren(...slots, ...active.map(([k]) => { const s = document.createElement("span"); s.dataset.k = k; s.append(image("pow_" + k)); return s; }));
    }
    slots.forEach((b, i) => b.style.setProperty("--part", i === G.held.length ? Math.round(G.charge / WORK.charge[G.job] * 100) + "%" : "0%"));
    box.querySelectorAll("span").forEach((s) => s.style.setProperty("--part", Math.round(G.active[s.dataset.k] / POWERUPS[s.dataset.k].for * 100) + "%"));
  }
  function step(dt) {
    if (!on) return;
    if (G.stage === "work") {
      dt = Math.min(dt, 0.1);
      G.t += dt;
      G.left -= dt;
      if (G.job === "diner") { if (G.t - G.last > 9) G.combo = 0; guestStep(dt); } else chipStep(dt);
      Object.keys(G.active).forEach((k) => { G.active[k] = Math.max(0, G.active[k] - dt); });
      if (G.bot) G.bot.hop = Math.max(0, G.bot.hop - dt);
      robotStep(dt);
      if (G.left <= 0) finish();
      sent -= dt;
      if (sent <= 0 && env.online()) { sent = 2; env.send({ k: "work", job: G.job, coins: G.coins }); }
    }
    G.bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; b.life -= dt; });
    G.bits = G.bits.filter((b) => b.life > 0);
    G.pops.forEach((p) => { p.life -= dt; });
    G.pops = G.pops.filter((p) => p.life > 0);
    if (G.big && (G.big.life -= dt) <= 0) G.big = null;
    draw();
    hud();
  }
  function fresh(job) {
    G = { job, stage: "card", t: 0, left: WORK.shift, coins: 0, served: 0, lost: 0, orders: 0, combo: 0, best: 0, last: -99, held: [], active: {}, charge: 0, aim: "", botWait: 0, botAt: -1, bot: null, star: 25, rank: rankOf(job), pops: [], bits: [], big: null };
    if (job === "diner") Object.assign(G, { guests: [], next: 0.6, pans: [{ t: -1 }, { t: -1 }, { t: -1 }], fryers: [{ t: -1 }, { t: -1 }], soda: { t: 0 }, ice: { t: 0 }, plates: [plate(), plate(), plate()] });
    else { Object.assign(G, { heat: 0, fever: 0, orderAt: [0, 0] }); G.board = Array.from({ length: COLS * ROWS }, (_, i) => chip(ROWS - Math.floor(i / COLS))); newOrder(); }
    G.held.push(job === "diner" ? "robot" : "paint"); // one to try out
    pay = ""; shown = "";
  }
  function card(title, lines, go) {
    $("work-title").textContent = title;
    $("work-lines").replaceChildren(...lines.map((line) => { const p = document.createElement("p"); if (typeof line === "string") p.textContent = line; else p.append(...line); return p; }));
    $("work-go").textContent = go;
    $("work-done").hidden = go !== "Again";
    $("work-card").hidden = false;
    $("work-go").focus();
  }
  const image = (name) => { const one = document.createElement("img"); one.src = "art/work/" + name + ".png"; one.alt = ""; return one; };
  const best = (job) => { const n = Number(env.store("work-" + job)); return Number.isSafeInteger(n) && n > 0 ? n : 0; };
  function begin(job) {
    fresh(job);
    on = true;
    $("work").hidden = false;
    $("work").setAttribute("aria-label", JOBS[job].name);
    $("work-top").hidden = true; $("work-powers").hidden = true;
    const top = best(job);
    card(JOBS[job].name, [
      job === "diner" ? [image("bunlow"), image("meat"), image("cheese"), image("buntop")] : [image("frame0"), image("core3"), "\u2192", image("core0")],
      job === "diner" ? "Cook what the guests want and tap it to serve. A guest with a crown pays three times as much!" : "Tap a chip until the square inside matches its edge. Finish chips next to each other in one colour for more money, and hot chips before they cool down.",
      [image("pow_robot"), image("pow_star"), image(job === "diner" ? "pow_turbo" : "pow_laser"), "Good work earns power-ups. Tap them at the top."],
      ...(rankOf(job) ? ["Rank " + rankOf(job) + ": you are paid " + rankOf(job) * WORK.raise * 100 + "% more."] : []),
      "5 minutes. Leave whenever you like, you keep the money.",
      ...(top ? ["Your best shift: " + top.toLocaleString("en") + " coins"] : []),
    ], "Start");
  }
  function start() { if (!on) return; if (G.stage === "done") fresh(G.job); G.stage = "work"; $("work-card").hidden = true; $("work-top").hidden = false; document.activeElement?.blur(); env.play("count", 0.6); }
  function finish() {
    if (G.stage === "done") return;
    G.stage = "done";
    const was = best(G.job);
    if (G.coins > was) env.store("work-" + G.job, G.coins);
    env.play("win", 0.7);
    const coin = document.createElement("i"); coin.className = "coin";
    card(JOBS[G.job].done, [[coin, " " + G.coins.toLocaleString("en")], G.job === "diner" ? G.served + " happy guests, " + G.lost + " left hungry" : G.served + " chips packed, " + G.orders + " orders done", rankOf(G.job) > G.rank ? "Rank " + rankOf(G.job) + "! You are now paid " + rankOf(G.job) * WORK.raise * 100 + "% more." : G.coins > was && was ? "A new best!" : "The money is yours."], "Again");
  }
  function leave() {
    if (!on) return;
    const { coins, stage, job } = G;
    if (stage === "work" && coins > best(job)) env.store("work-" + job, coins);
    on = false;
    G = null;
    $("work").hidden = true;
    if (stage === "work" && coins) env.tip("You earned " + coins.toLocaleString("en") + " coins.");
  }

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!on || G.stage !== "work") return;
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) * canvas.width / box.width / view.z;
    const y = (event.clientY - box.top) * canvas.height / box.height / view.z;
    const spot = spots.find((s) => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h);
    if (spot) spot.tap();
  });
  $("work-go").addEventListener("click", start);
  $("work-leave").addEventListener("click", leave);
  $("work-done").addEventListener("click", leave);
  addEventListener("keydown", (event) => { if (on && event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); leave(); } else if (on && G.stage === "work" && /^[1-3]$/.test(event.key)) { event.preventDefault(); power(Number(event.key) - 1); } }, true);

  return {
    begin, leave, step, advice: () => advice(),
    get open() { return on; },
    get state() { return G; },
    get spots() { return spots; }, power, gift, rankOf,
    tap: (what, i = 0) => (what === "chip" ? tapChip(...i) : tapDiner(what, i, 0, 0)), // for trying things out
    receive(data, from) { if (Object.hasOwn(JOBS, data.job) && Number.isSafeInteger(data.coins) && data.coins >= 0 && data.coins < 10000000) pals.set(from, { job: data.job, coins: data.coins, at: performance.now() }); },
  };
}
