// The factory park. Build factories, hire townspeople, and either sell what they make or turn it into kits for your labs.
// price: to build. One crate is worth a hundredth of that. lab: which lab its kits help.
const WORKS = {
  bottle: { name: "Bottle factory", goods: "bottles", lab: "med", price: 200000, colour: "#5cd8c8" },
  chip: { name: "Chip factory", goods: "chips", lab: "ai", price: 350000, colour: "#68bafc" },
  gear: { name: "Gear factory", goods: "gears", lab: "robot", also: "space", price: 500000, colour: "#ffb43a" },
  jelly: { name: "Jelly factory", goods: "jellies", lab: "mutant", price: 750000, colour: "#ff7ac0" },
  lens: { name: "Lens factory", goods: "lenses", lab: "cancer", price: 1000000, colour: "#b48af0" },
  mirror: { name: "Mirror factory", goods: "mirrors", lab: "sun", also: "sky", price: 1500000, colour: "#ffce4a" },
};
const WORKRULE = {
  up: [0.5, 0.8, 1.2, 1.8], faster: 0.35, // what the levels 2 to 5 cost, times the price, and how much each speeds things up
  crate: 0.01, rate: 1.1, store: 60, build: 20, // worth of a crate, crates a minute for each worker, room for each level, seconds to build
  best: 1.4, quick: 1.3, gold: 0.04, goldPays: 5, friend: 0.03, // the right job, the gifts, and 3% for every heart
  tired: 1500, snack: 0.02, jam: [170, 330], // seconds until everybody is tired, the price of a pizza party, when a machine gets stuck
  kit: 10, kits: 12, safer: 0.06, better: 0.01, golden: 0.08, // crates for a kit, room for kits, how much safer a lab step gets, more for every level, more golden results
  boss: 800000, share: 0.1, away: 4 * 3600, slow: 0.25, order: 2.5,
};
const WORKGIFTS = { quick: ["Quick", "works 30% faster"], calm: ["Cheerful", "keeps the others happy"], gold: ["Golden hands", "sometimes makes a golden crate, worth 5 times as much"], brain: ["Clever", "twice as many kits for the lab"] };

// env: newMap's things, panel(id), open(), folk
function makeFactory(env) {
  const $ = (id) => document.getElementById(id); const place = WORLD.places.factory; const KINDS = place.makes; const R = WORKRULE;
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0); const any = (a, b) => a + Math.random() * (b - a); const say = (n) => Math.round(n).toLocaleString("en");
  const brief = (n) => (n >= 1e6 ? Math.round(n / 1e4) / 100 + "M" : n >= 1e4 ? Math.round(n / 100) / 10 + "K" : say(n));
  let was = {}; try { was = JSON.parse(env.store("works") || "{}") || {}; } catch (e) {}
  const S = { lots: {}, hired: {}, kits: {}, boss: [0, 1, 2].includes(was.boss) ? was.boss : 0, order: num(was.order, 1e12), made: num(was.made, 1e12), earned: num(was.earned, 1e15), at: num(was.at, Date.now()) || Date.now() };
  Object.keys(FOLK).forEach((k) => { S.hired[k] = Boolean(was.hired && was.hired[k] === true); });
  const taken = new Set();
  KINDS.forEach((k) => {
    S.kits[k] = Math.floor(num(was.kits && was.kits[k], R.kits)); const o = was.lots && was.lots[k]; if (!o || typeof o !== "object") { S.lots[k] = null; return; }
    const level = Math.max(1, Math.floor(num(o.level, 5))); const crew = (Array.isArray(o.crew) ? o.crew : []).slice(0, 3).map((w) => (S.hired[w] && !taken.has(w) ? (taken.add(w), w) : "")); while (crew.length < 3) crew.push("");
    S.lots[k] = { left: num(o.left, R.build), level, lab: o.lab === true, crates: num(o.crates, R.store * level), gold: Math.floor(num(o.gold, 1e4)), part: num(o.part, R.kit), mood: num(o.mood, 100), jam: o.jam === true, next: num(o.next, 600) || 200, crew };
  });
  let dirty = 0; const save = () => { dirty = 0; S.at = Date.now(); env.store("works", JSON.stringify(S)); };
  let at = "bottle"; let view = "lot"; let slot = 0; let bits = []; let drawn = 0; let shown = 0; let sellAt = 0;

  // ---------- the sums ----------
  const seats = (o) => (o.level > 1 ? 3 : 2);
  const crew = (o) => o.crew.slice(0, seats(o)).filter(Boolean);
  const eff = (w, k) => FOLK[w].skill * (FOLK[w].best === k ? R.best : 1) * (FOLK[w].gift === "quick" ? R.quick : 1) * (1 + env.folk().hearts(w) * R.friend);
  const speed = (k) => { const o = S.lots[k]; if (!o || o.left > 0 || o.jam) return 0; return crew(o).reduce((n, w) => n + eff(w, k), 0) * R.rate * (1 + (o.level - 1) * R.faster) * (0.5 + o.mood / 200); }; // crates a minute
  const has = (o, gift) => crew(o).filter((w) => FOLK[w].gift === gift).length;
  const day = () => Math.floor((Date.now() + SKY.shift) / SKY.DAY); const luck = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  const market = (k) => 0.75 + luck(day(), KINDS.indexOf(k) + 3) * 0.6; // a new price every day
  const unit = (k) => WORKS[k].price * R.crate;
  const worth = (k) => { const o = S.lots[k]; return Math.floor((Math.floor(o.crates) + o.gold * (R.goldPays - 1)) * unit(k) * market(k)); };
  const room = (o) => R.store * o.level;
  const kindOf = (lab) => KINDS.find((k) => WORKS[k].lab === lab || WORKS[k].also === lab);
  // what the labs get. They ask before every step.
  const kits = { many: (lab) => S.kits[kindOf(lab)] || 0, safer: (lab) => { const o = S.lots[kindOf(lab)]; return R.safer + (o ? o.level : 1) * R.better; }, golden: R.golden, from: (lab) => WORKS[kindOf(lab)].name, take(lab) { const k = kindOf(lab); if (!S.kits[k]) return false; S.kits[k] -= 1; dirty += 5; return true; } };
  function make(k, many, quiet) { // so many crates are ready
    const o = S.lots[k]; S.made += many;
    if (o.lab && S.kits[k] < R.kits) { o.part += many * (has(o, "brain") ? 2 : 1); while (o.part >= R.kit && S.kits[k] < R.kits) { o.part -= R.kit; S.kits[k] += 1; if (!quiet && env.me.place === "factory") { const [x, y] = spot(k); bits.push({ text: "+1 kit", x: x + 100, y: y - 60, life: 1.6 }); } } o.part = Math.min(o.part, R.kit); return; }
    const before = Math.floor(o.crates); o.crates = Math.min(room(o), o.crates + many); const fresh = Math.floor(o.crates) - before; const chance = has(o, "gold") * R.gold;
    if (chance) { let gold = 0; if (quiet) gold = Math.round(fresh * chance); else for (let i = 0; i < fresh; i += 1) if (Math.random() < chance) gold += 1; o.gold = Math.min(Math.floor(o.crates), o.gold + gold); if (gold && !quiet && env.me.place === "factory") { const [x, y] = spot(k); bits.push({ text: "Golden!", x: x + 100, y: y - 66, life: 1.8, gold: true }); } }
  }
  (function catchUp() {
    const gone = Math.min(R.away, Math.max(0, (Date.now() - S.at) / 1000)); if (gone < 5) return; let sum = 0;
    KINDS.forEach((k) => {
      const o = S.lots[k]; if (!o) return; let t = gone; if (o.left > 0) { const b = Math.min(t, o.left); o.left -= b; t -= b; } if (o.left > 0 || t <= 0) return;
      o.mood = Math.max(30, o.mood - t / R.tired * 70 * (has(o, "calm") ? 0.5 : 1)); if (S.boss === 2) { o.mood = Math.max(60, o.mood); o.jam = false; }
      const all = speed(k) / 60 * t; if (S.boss === 2 && !o.lab) { const many = Math.floor(all * R.slow * unit(k) * (1 - R.share)); sum += many; } else make(k, all, true);
    });
    if (sum) { S.earned += sum; setTimeout(() => { env.money(sum); env.tip("While you were away, your factories earned " + say(sum) + " coins."); }, 1800); } save();
  })();
  const spot = (k) => place.lots[KINDS.indexOf(k)];
  function step(dt) {
    KINDS.forEach((k) => {
      const o = S.lots[k]; if (!o) return;
      if (o.left > 0) { o.left -= dt; if (o.left <= 0) { o.left = 0; save(); env.tip("The " + WORKS[k].name.toLowerCase() + " is ready! Now hire somebody."); env.play("win", 0.8); if (env.me.place === "factory") stars(k); if (env.open()) paint(); } return; }
      if (!crew(o).length) return;
      const many = speed(k) / 60 * dt; if (many) { make(k, many, false); dirty += dt; }
      o.mood = Math.max(30, o.mood - dt / R.tired * 70 * (has(o, "calm") ? 0.5 : 1));
      if (!o.jam && (o.next -= dt) <= 0) { o.next = any(...R.jam); if (S.boss !== 2) { o.jam = true; save(); if (env.me.place === "factory") env.tip("A machine is stuck in the " + WORKS[k].name.toLowerCase() + "!"); if (env.open()) paint(); } }
    });
    if (S.boss === 2 && (sellAt -= dt) <= 0) { sellAt = 20; let sum = 0; KINDS.forEach((k) => { const o = S.lots[k]; if (!o || o.left > 0) return; o.jam = false; if (o.mood < 45) snacks(k, true); if (o.crates >= room(o) * 0.8) { const many = Math.floor(worth(k) * (1 - R.share)); o.crates = 0; o.gold = 0; sum += many; } }); if (sum) { env.money(sum); S.earned += sum; if (env.me.place === "factory") env.tip("Penelope sold the crates for " + say(sum) + " coins."); save(); if (env.open()) paint(); } }
    if (dirty > 6) save();
    if (env.open() && (shown -= dt) <= 0) { shown = 0.5; live(); }
    bits.forEach((b) => { b.life -= dt; b.y += (b.vy ?? -26) * dt; if (b.vx) { b.x += b.vx * dt; b.vy += 170 * dt; } }); bits = bits.filter((b) => b.life > 0);
  }
  function stars(k) { const [x, y] = spot(k); if (!env.calm()) for (let i = 0; i < 90; i += 1) bits.push({ x: x + any(-110, 110), y: y - any(20, 200), vx: any(-120, 120), vy: any(-200, -20), life: any(0.6, 1.5), colour: ["#ffd64a", "#fff", WORKS[k].colour, "#ff8ad0"][i % 4] }); }

  // ---------- what you can do ----------
  const poor = (cost) => { env.tip("You need " + say(cost - env.coins()) + " more coins for this."); env.play("nibble"); };
  function build(k) { const cost = WORKS[k].price; if (S.lots[k]) return; if (!env.money(-cost)) return poor(cost); S.lots[k] = { left: R.build, level: 1, lab: false, crates: 0, gold: 0, part: 0, mood: 100, jam: false, next: any(...R.jam), crew: ["", "", ""] }; save(); env.play("hammer", 0.8); env.xp(120); paint(); }
  function upgrade(k) { const o = S.lots[k]; const cost = o && WORKS[k].price * R.up[o.level - 1]; if (!cost) return; if (!env.money(-cost)) return poor(cost); o.level += 1; save(); env.play("win", 0.8); env.xp(100 + o.level * 40); if (env.me.place === "factory") stars(k); paint(); }
  function snacks(k, quiet) { const o = S.lots[k]; const cost = Math.round(WORKS[k].price * R.snack); if (!o || o.mood > 95) return; if (!env.money(-cost)) { if (!quiet) poor(cost); return; } o.mood = 100; if (!quiet) { save(); env.play("chime", 0.7); env.tip("Pizza party! Everybody works at full speed again."); paint(); } }
  function collect(k) { const o = S.lots[k]; const many = o ? worth(k) : 0; if (many < 1) return; o.crates -= Math.floor(o.crates); o.gold = 0; env.money(many); S.earned += many; save(); env.play("treasure", 0.8); env.xp(Math.round(8 + Math.sqrt(many) / 6)); const [x, y] = spot(k); bits.push({ text: "+" + say(many), x, y: y - 90, life: 1.7, gold: true }); paint(); }
  function fix(k) { const o = S.lots[k]; if (!o || !o.jam) return; o.jam = false; o.next = any(...R.jam); save(); env.play("hammer"); env.xp(15); env.tip("Fixed! The machine hums again."); if (env.open()) paint(); }
  const worksAt = (w) => KINDS.find((k) => S.lots[k] && S.lots[k].crew.includes(w));
  function hire(w) { const cost = FOLK[w].fee; if (S.hired[w]) return true; if (!env.money(-cost)) { poor(cost); return false; } S.hired[w] = true; save(); env.play("chime", 0.8); env.tip(FOLK[w].name + " works for you now!"); return true; }
  function put(w) { const o = S.lots[at]; if (!o || !hire(w)) return; const old = worksAt(w); if (old) S.lots[old].crew = S.lots[old].crew.map((q) => (q === w ? "" : q)); o.crew[slot] = w; view = "lot"; save(); env.play("tick", 0.5); paint(); }
  // big orders: the truck wants one thing, for much more than the market pays
  const order = () => { const id = Math.floor(day() / 2); const mine = KINDS.filter((k) => S.lots[k] && !S.lots[k].left); if (!mine.length) return null; const k = mine[Math.floor(luck(id, 7) * mine.length)]; const many = 15 + Math.floor(luck(id, 9) * 6) * 5; return { id: id + 1, k, many, pays: Math.round(many * unit(k) * R.order), done: S.order === id + 1 }; };
  function deliver() { const q = order(); if (!q || q.done) return; const o = S.lots[q.k]; if (Math.floor(o.crates) < q.many) return; o.crates -= q.many; o.gold = Math.min(o.gold, Math.floor(o.crates)); S.order = q.id; env.money(q.pays); S.earned += q.pays; save(); env.play("fanfare", 0.8); env.xp(150); env.tip("Order delivered: " + say(q.pays) + " coins!"); paint(); }

  // ---------- the window ----------
  const span = (text, name = "") => { const el = document.createElement("span"); el.textContent = text; el.className = name; return el; }; const coin = () => { const i = document.createElement("i"); i.className = "coin"; return i; };
  const pic = (src, name = "") => { const i = document.createElement("img"); i.src = "art/" + src + ".png"; i.alt = ""; i.className = name; return i; };
  function button(what, main, go, cost = 0) { const b = document.createElement("button"); if (main) b.className = "main"; b.append(...what); if (cost) b.classList.toggle("poor", env.coins() < cost); b.addEventListener("click", go); return b; }
  function tile(name, value, how) { const p = document.createElement("p"); const b = document.createElement("b"); b.textContent = value; if (how) b.className = how; p.append(b, span(name)); return p; }
  function show(what, k = at) { view = what; at = k; paint(); env.panel("works"); }
  function paint() {
    const o = S.lots[at]; const W = WORKS[at]; const lot = view === "lot"; $("works-view").hidden = view === "jobs" || view === "pick"; $("works-run").hidden = !(lot && o && !o.left); $("works-folk").hidden = view !== "jobs" && view !== "pick"; $("works-say").hidden = lot && o && !o.left; const go = $("works-go"); go.hidden = view === "jobs"; go.dataset.key = ""; $("works").querySelector(".card").classList.toggle("wide", view === "jobs" || view === "pick");
    if (view === "jobs" || view === "pick") { $("works-name").textContent = view === "jobs" ? "Job centre" : "Who works here?"; $("works-say").textContent = view === "jobs" ? "Hire people here, then give them a place in a factory. Everybody has a favourite one, and friends work faster." : "A star means: the perfect job for them."; go.replaceChildren(button(["Back"], false, () => { view = "lot"; paint(); })); return people(); }
    if (view === "boss") { $("works-name").textContent = "Penelope the manager"; $("works-say").textContent = S.boss ? (S.boss === 2 ? "I sell full stores, order the pizza and fix the machines. I keep " + R.share * 100 + "% of what I sell." : "I'm having a coffee. Call me back when you need me!") : "I sell the crates, order the pizza and fix the machines, also when you are away. I only keep " + R.share * 100 + "%."; go.replaceChildren(S.boss ? button([S.boss === 2 ? "Take a break" : "Back to work"], S.boss !== 2, () => { S.boss = S.boss === 2 ? 1 : 2; save(); env.play("tick", 0.5); paint(); }) : button(["Hire ", coin(), say(R.boss)], true, () => { if (!env.money(-R.boss)) return poor(R.boss); S.boss = 2; save(); env.play("win"); paint(); }, R.boss)); return look(); }
    if (view === "order") { const q = order(); $("works-name").textContent = "Big order"; $("works-say").textContent = !q ? "Build a factory first. Then somebody will order something." : q.done ? "Delivered! The next order comes soon." : "Somebody needs " + q.many + " crates of " + WORKS[q.k].goods + ". You have " + Math.floor(S.lots[q.k].crates) + (S.lots[q.k].lab ? ". Switch that factory to Sell." : "."); if (!q || q.done) go.replaceChildren(); else { const b = button(["Deliver ", coin(), say(q.pays)], true, deliver); b.disabled = Math.floor(S.lots[q.k].crates) < q.many; go.replaceChildren(b); } return look(); }
    $("works-name").textContent = W.name + (o && !o.left ? "  Level " + o.level : "");
    if (!o) { $("works-say").textContent = "It makes " + W.goods + ". Sell them, or turn them into kits that make your " + LABS[W.lab].name + " safer and bring more golden results."; go.replaceChildren(button(["Build ", coin(), say(W.price)], true, () => build(at), W.price)); return look(); }
    if (o.left > 0) { $("works-say").textContent = "The builders are at work."; go.replaceChildren(); return look(); }
    $("works-crew").replaceChildren(...[0, 1, 2].map((i) => { const w = o.crew[i]; const open = i < seats(o); const b = button(w && open ? [pic("folk/" + w + "0"), span(FOLK[w].name.replace(/^(Captain|Chef|Professor|Mr\.) | the postie$/g, "")), span("\u00d7" + eff(w, at).toFixed(1) + (FOLK[w].best === at ? " \u2605" : ""), "small")] : [span(open ? "+" : "\u00d7", "plus"), span(open ? "Hire" : "Level 2")], !w && open, () => { slot = i; view = "pick"; paint(); }); b.disabled = !open; return b; }));
    $("works-mode").replaceChildren(...[[false, "Sell", "\u00d7" + market(at).toFixed(2) + (market(at) >= 1.05 ? " \u25b2" : market(at) < 0.95 ? " \u25bc" : "") + " today"], [true, "Lab kits", "for " + LABS[W.lab].name]].map(([lab, name, how]) => { const b = button([span(name), span(how, "small")], false, () => { o.lab = lab; save(); env.play("tick", 0.4); paint(); }); b.setAttribute("aria-pressed", o.lab === lab); return b; }));
    live(); look();
  }
  const money = (n) => { const p = span("", "fee"); p.append(coin(), brief(n)); return p; };
  function live() { // the numbers that move
    const o = S.lots[at]; if (view !== "lot") { if (view === "order" || view === "boss") return; return; } if (!o) return; if (o.left > 0) return;
    const v = speed(at); const full = o.crates >= room(o) - 0.01; const making = o.lab && S.kits[at] < R.kits;
    $("works-facts").replaceChildren(making ? tile("kits an hour", (v * (has(o, "brain") ? 2 : 1) * 60 / R.kit).toFixed(1)) : tile("coins a minute", brief(v * unit(at) * market(at))), tile("mood", Math.round(o.mood) + "%", o.mood < 50 ? "bad" : ""), tile("kits, +" + Math.round(kits.safer(WORKS[at].lab) * 100) + "% each", S.kits[at] + "/" + R.kits));
    $("works-bar").style.width = Math.min(100, making ? o.part / R.kit * 100 : o.crates / room(o) * 100) + "%"; $("works-left").textContent = o.jam ? "A machine is stuck!" : !crew(o).length ? "Nobody works here yet" : making ? "Next kit: " + Math.floor(o.part) + "/" + R.kit + " crates" : Math.floor(o.crates) + "/" + room(o) + " crates" + (o.gold ? ", " + o.gold + " golden" : "") + (full ? ", full!" : "");
    const up = o.level < 5 ? WORKS[at].price * R.up[o.level - 1] : 0; const cost = Math.round(WORKS[at].price * R.snack); const sum = worth(at); const go = $("works-go");
    const key = [o.jam, sum > 0 && brief(sum), up, o.mood > 95, env.coins() < up, env.coins() < cost, at].join(); if (go.dataset.key === key && go.children.length) return; go.dataset.key = key;
    const party = button([span("Pizza party"), money(cost)], false, () => snacks(at), cost); party.disabled = o.mood > 95; party.setAttribute("aria-label", "Pizza party for " + say(cost) + " coins"); const grow = up ? button([span("Level " + (o.level + 1)), money(up)], false, () => upgrade(at), up) : null; const main = o.jam ? button(["Fix it!"], true, () => fix(at)) : button([coin(), "+" + brief(sum)], true, () => collect(at)); main.disabled = !o.jam && sum < 1; go.replaceChildren(...[party, grow, main].filter(Boolean));
  }
  function people() {
    const pick = view === "pick"; const all = Object.keys(FOLK).sort((a, b) => (pick ? (FOLK[b].best === at) - (FOLK[a].best === at) : 0) || S.hired[b] - S.hired[a] || FOLK[a].fee - FOLK[b].fee); const o = S.lots[at];
    const cards = all.map((w) => {
      const F = FOLK[w]; const job = worksAt(w); const mine = S.hired[w]; const b = document.createElement("button"); const top = document.createElement("span"); top.className = "top"; top.append(pic("folk/" + w + "0"), pic("folk/g_" + F.best, "love")); if (pick && F.best === at) b.classList.add("star");
      b.append(top, span(F.name), span("\u00d7" + (pick ? eff(w, at) : F.skill * (F.gift === "quick" ? R.quick : 1) * (1 + env.folk().hearts(w) * R.friend)).toFixed(1) + " speed", "small"), span(WORKGIFTS[F.gift][0], "small gift"), mine ? span(job ? "At work: " + WORKS[job].goods : "Free", "small job") : (() => { const p = span("", "fee"); p.append(coin(), brief(F.fee)); return p; })()); b.title = F.name + " " + WORKGIFTS[F.gift][1]; if (mine) b.classList.add("mine"); if (!mine && env.coins() < F.fee) b.classList.add("poor");
      b.addEventListener("click", () => { if (pick) { if (o.crew[slot] === w) { o.crew[slot] = ""; view = "lot"; save(); return paint(); } return put(w); } if (mine) return env.tip(F.name + " " + WORKGIFTS[F.gift][1] + ", and likes to make " + WORKS[F.best].goods + "."); if (hire(w)) people(); }); return b;
    }); $("works-folk").replaceChildren(...cards); $("works-folk").scrollTop = 0;
  }
  function look() { if (drawn) return; drawn = requestAnimationFrame(function again(now) { if (!env.open()) { drawn = 0; return; } drawn = requestAnimationFrame(again); if (!$("works-view").hidden) scene(env.calm() ? 1 : now / 1000); }); }
  function scene(t) { // inside: a belt, the machine and everybody at work
    const board = $("works-view"); const c = board.getContext("2d"); const w = board.width; const h = board.height; c.imageSmoothingEnabled = false; const put1 = (path, x, y, k) => { const p = env.picture(path); if (p.naturalWidth) c.drawImage(p, Math.round(x - p.naturalWidth * k / 2), Math.round(y - p.naturalHeight * k), p.naturalWidth * k, p.naturalHeight * k); };
    const q = view === "order" ? order() : null; const k = q ? q.k : at; const o = S.lots[k]; const W = WORKS[k]; const dark = !o || o.left > 0;
    if (view !== "lot" || dark) { // outside
      c.fillStyle = "#9adcf4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8f0fa"; for (let i = 0; i < 4; i += 1) { const x = (i * 170 + t * 7) % (w + 120) - 60; c.beginPath(); c.arc(x, 34 + (i % 2) * 20, 18, 0, 7); c.arc(x + 22, 38 + (i % 2) * 20, 14, 0, 7); c.arc(x - 20, 40 + (i % 2) * 20, 12, 0, 7); c.fill(); } c.fillStyle = "#96d06a"; c.fillRect(0, h - 54, w, 54); c.fillStyle = "#e8cfa4"; c.fillRect(0, h - 34, w, 34);
      if (view === "boss") { put1("world/normal/bosshut", w * 0.32, h - 24, 0.95); if (S.boss) [0, 1, 2].forEach((i) => put1("folk/g_" + KINDS[i], w * 0.68 + i * 46, h - 26 - Math.abs(Math.sin(t * 2 + i)) * 10, 0.9)); return hen(c, w * 0.56, h - 14, t, 1.15); }
      if (view === "order") { put1("world/normal/ordertruck", w * 0.36 + Math.sin(t * 9) * (q && q.done ? 0 : 0.6), h - 16, 1); if (q) { for (let i = 0; i < 6; i += 1) put1("folk/i_crate", w * 0.72 + (i % 3) * 36 + (i > 2 ? 18 : 0) - (i > 4 ? 18 : 0), h - 16 - Math.floor(i / 3) * 32, 0.75); put1("folk/g_" + q.k, w * 0.8, h - 92 - Math.abs(Math.sin(t * 2)) * 8, 1.4); } return; }
      if (!o) { c.globalAlpha = 0.92; put1("world/normal/works_" + k, w * 0.36, h - 14, 0.72); c.globalAlpha = 1; put1("folk/g_" + k, w * 0.72, h - 60 - Math.abs(Math.sin(t * 2)) * 10, 2); } else { const done = 1 - o.left / R.build; const p = env.picture("world/normal/works_" + k); if (p.naturalWidth) { const s = 0.74; const pw = p.naturalWidth; const ph = p.naturalHeight; const vis = Math.max(1, Math.round(ph * done)); c.drawImage(p, 0, ph - vis, pw, vis, Math.round(w / 2 - pw * s / 2), Math.round(h - 14 - vis * s), pw * s, vis * s); } c.fillStyle = "#2d1b3e"; c.fillRect(w / 2 - 110, 12, 220, 18); c.fillStyle = "#ffd64a"; c.fillRect(w / 2 - 107, 15, 214 * done, 12); ["tiger", "chip"].forEach((f, i) => env.folk().draw(c, f, Math.floor(t * 5 + i) % 2, w / 2 + (i ? 150 : -150), h - 12, i ? -1 : 1, { helmet: true })); }
      return;
    }
    c.fillStyle = "#3a2f66"; c.fillRect(0, 0, w, h); c.fillStyle = "#463a7a"; for (let i = 0; i < w; i += 40) for (let j = (i / 40) % 2 * 24; j < h - 50; j += 48) c.fillRect(i, j, 40, 24); c.fillStyle = "#d8def4"; c.fillRect(0, h - 50, w, 50); c.fillStyle = "#b4bee2"; for (let i = 0; i < w; i += 48) c.fillRect(i, h - 50, 2, 50); c.fillRect(0, h - 50, w, 3);
    for (let i = 0; i < 3; i += 1) { c.fillStyle = "#1e1638"; c.fillRect(150 + i * 110, 14, 78, 42); c.fillStyle = SKY.now().night ? "#3a4a90" : "#9adcf4"; c.fillRect(154 + i * 110, 18, 70, 34); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(160 + i * 110, 22, 5, 26); }
    const v = speed(k); const run = v > 0 ? 1 : 0; const beat = run ? t * 2 : 0; const by = h - 62; const crewed = o.crew.slice(0, seats(o));
    crewed.forEach((f, i) => { const x = 190 + i * 108; if (!f) { c.globalAlpha = 0.4; c.fillStyle = "#fff"; c.font = "34px Havoc, monospace"; c.textAlign = "center"; c.fillText("+", x, by - 30); c.globalAlpha = 1; return; } const busy = run && Math.floor(t * 3 + i * 0.7) % 2; env.folk().draw(c, f, busy ? 2 : 0, x, by + 6, 1, { helmet: true, bare: true, hop: run ? Math.abs(Math.sin(t * 5 + i)) * 3 : 0 }); if (o.mood < 45 && Math.floor(t + i) % 3 === 0) { c.fillStyle = "#8ae4ff"; c.fillRect(x + 22, by - 66, 4, 7); } if (o.mood > 80 && Math.floor(t * 0.7 + i * 1.3) % 4 === 0) { c.fillStyle = "#fff"; c.font = "17px Havoc, monospace"; c.textAlign = "center"; c.fillText("\u266a", x + 30, by - 66 - (t * 12 % 14)); } });
    // the machine
    const mx = 62; c.fillStyle = "#1e1638"; c.beginPath(); c.roundRect(mx - 53, by - 96, 106, 128, 14); c.fill(); c.fillStyle = W.colour; c.beginPath(); c.roundRect(mx - 49, by - 92, 98, 120, 11); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(mx - 42, by - 86, 6, 76); c.fillStyle = "#1e1638"; c.beginPath(); c.arc(mx, by - 52, 31, 0, 7); c.fill(); c.fillStyle = "#e6f6ff"; c.beginPath(); c.arc(mx, by - 52, 27, 0, 7); c.fill();
    c.save(); c.translate(mx, by - 52); if (k === "gear" || k === "mirror") c.rotate(beat * 0.6); const g = env.picture("folk/g_" + k); if (g.naturalWidth) c.drawImage(g, -20, -20, 40, 40); c.restore(); [0, 1, 2].forEach((i) => { c.fillStyle = "#1e1638"; c.fillRect(mx - 26 + i * 20, by - 12, 14, 12); c.fillStyle = o.jam ? (Math.floor(t * 3) % 2 ? "#ff5a5a" : "#7a2a3a") : run && Math.floor(t * 3) % 3 === i ? "#8af07a" : "#4a6a5a"; c.fillRect(mx - 24 + i * 20, by - 10, 10, 8); });
    if (o.jam) for (let i = 0; i < 7; i += 1) { const a = (t * 0.5 + i / 7) % 1; c.globalAlpha = 1 - a; c.fillStyle = i % 2 ? "#c8c0d4" : "#a49cb8"; c.beginPath(); c.arc(mx + Math.sin(i * 3 + t) * 24, by - 94 - a * 40, 6 + a * 12, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.fillStyle = "#1e1638"; c.beginPath(); c.roundRect(108, by + 4, w - 190, 26, 12); c.fill(); c.fillStyle = "#7a70a4"; c.beginPath(); c.roundRect(111, by + 7, w - 196, 20, 9); c.fill(); c.fillStyle = "#5c5288"; for (let x = 120 + (beat * 22) % 22; x < w - 96; x += 22) c.fillRect(x, by + 8, 4, 18);
    if (run) for (let i = 0; i < 6; i += 1) { const x = 122 + (i * 62 + beat * 22) % 372; if (x < w - 104) put1(x < 350 ? "folk/g_" + k : o.lab && S.kits[k] < R.kits ? "folk/i_kit" : "folk/i_crate", x, by + 17, 0.7); }
    const pile = o.lab && S.kits[k] < R.kits ? S.kits[k] : Math.ceil(o.crates / room(o) * 9); for (let i = 0; i < Math.min(9, pile); i += 1) put1(o.lab && S.kits[k] < R.kits ? "folk/i_kit" : i < o.gold ? "folk/i_crategold" : "folk/i_crate", w - 62 + (i % 3) * 25 - (Math.floor(i / 3) % 2) * 5, h - 8 - Math.floor(i / 3) * 24, 0.58);
  }
  function hen(c, x, y, t, k = 1) { // Penelope, with her glasses and her clipboard
    c.save(); c.translate(x, y - Math.abs(Math.sin(t * 2)) * 3); c.scale(k, k); const oval = (cx, cy, a, b, colour) => { c.fillStyle = "#2d1b3e"; c.beginPath(); c.ellipse(cx, cy, a + 2, b + 2, 0, 0, 7); c.fill(); c.fillStyle = colour; c.beginPath(); c.ellipse(cx, cy, a, b, 0, 0, 7); c.fill(); };
    c.fillStyle = "#ff9a3a"; c.fillRect(-9, -6, 4, 7); c.fillRect(5, -6, 4, 7); oval(-20, -30, 8, 13, "#f4d8c0"); oval(0, -24, 21, 20, "#fff2e2"); oval(-4, -72, 5, 6, "#f04a5a"); oval(4, -74, 5, 7, "#f04a5a"); oval(0, -52, 19, 18, "#fff2e2"); oval(3, -40, 4, 5, "#f04a5a"); oval(5, -47, 6, 4, "#ffb43a"); oval(-15, -20, 7, 11, "#f8dcc4");
    [-6, 11].forEach((ex) => { oval(ex, -55, 6.5, 6.5, "#fff"); c.fillStyle = "#2d1b3e"; c.fillRect(ex - 1, -58, 4, 6); }); c.fillStyle = "#ffb0c4"; c.fillRect(-15, -49, 5, 3); c.fillRect(17, -49, 4, 3); c.fillStyle = "#2d1b3e"; c.fillRect(13, -34, 22, 27); c.fillStyle = "#fffaf0"; c.fillRect(15, -32, 18, 23); c.fillStyle = "#5ac88a"; [0, 1, 2].forEach((i) => c.fillRect(18, -28 + i * 6, 11, 2)); c.restore();
  }

  // ---------- on the map ----------
  const nearLot = (me) => KINDS.find((k) => { const [x, y] = spot(k); return Math.abs(me.x - x) < 136 && me.y > y - 6 && me.y < y + 46; });
  function verb(me) { const k = nearLot(me); if (!k) return ""; const o = S.lots[k]; return !o ? "Build" : o.jam ? "Fix" : "Open"; }
  function use(me) { const k = nearLot(me); const o = S.lots[k]; if (!k) return; if (o && o.jam) return fix(k); show("lot", k); }
  function under(c, t) { // the arrows and the goods on the long belt
    c.fillStyle = "#a89cd0"; for (let x = 216 + (t * 26) % 34; x < 1540; x += 34) { c.beginPath(); c.moveTo(x, 558); c.lineTo(x + 8, 566); c.lineTo(x, 574); c.lineTo(x + 4, 574); c.lineTo(x + 12, 566); c.lineTo(x + 4, 558); c.fill(); }
    const busy = KINDS.filter((k) => speed(k) > 0); if (busy.length) for (let i = 0; i < busy.length * 3; i += 1) { const x = 220 + (i * 1310 / (busy.length * 3) + t * 26) % 1310; const p = env.picture("folk/g_" + busy[i % busy.length]); if (p.naturalWidth) c.drawImage(p, Math.round(x - 14), 550, 28, 28); }
  }
  function things(list, c, me, t) {
    KINDS.forEach((k, n) => {
      const [x, y] = spot(k); const o = S.lots[k];
      list.push({ y: y - 2, draw() {
        if (!o) { env.sprite(c, "worksite", x, y - 6); const g = env.picture("folk/g_" + k); if (g.naturalWidth) c.drawImage(g, x - 60, y - 84, 44, 44); return; }
        if (o.left > 0) { env.sprite(c, "worksite", x, y - 6); env.sprite(c, "works_" + k, x, y, 1 - o.left / R.build); return; }
        env.sprite(c, "works_" + k, x, y); for (let i = 0; i < o.level; i += 1) { c.fillStyle = "#2d1b3e"; c.fillRect(x - 40 + i * 15, y - 117, 12, 12); c.fillStyle = "#ffd64a"; c.fillRect(x - 38 + i * 15, y - 115, 8, 8); }
      } });
      if (!o || o.left > 0) return;
      const pile = o.lab && S.kits[k] < R.kits ? S.kits[k] : Math.ceil(o.crates / room(o) * 9); const kind = o.lab && S.kits[k] < R.kits ? "kit" : "crate";
      if (pile) list.push({ y: y + 12, draw() { for (let i = 0; i < Math.min(9, pile); i += 1) { const p = env.picture("folk/i_" + (kind === "crate" && i < o.gold ? "crategold" : kind)); if (p.naturalWidth) c.drawImage(p, x + 100 + (i % 3) * 22 - 14 + (Math.floor(i / 3) % 2) * 4, y - 16 - Math.floor(i / 3) * 21, 28, 28); } } });
      crew(o).forEach((w, i) => { // out with a full box, back with empty hands
        const v = speed(k) > 0; const round = 7.5; const a = ((t + i * round / 3 + n) % round) / round; const out = a < 0.5; const q = out ? a * 2 : 2 - a * 2; const px = v ? x + 66 + q * 34 : x - 66 + i * 40; const py = v ? y + 6 + q * 14 : y + 18; if (v && a > 0.9) return; const face = v ? (out ? 1 : -1) : 1; const ax = Math.abs(px - me.x) < 34 && Math.abs(py - me.y) < 30 ? 0.45 : 1;
        list.push({ y: py, draw: () => env.folk().draw(c, w, v ? Math.floor(t * 6 + i) % 2 : 0, px, py, face, { helmet: true, item: v && out ? kind : "", big: true, alpha: v ? Math.min(ax, a < 0.06 ? a / 0.06 : 1, a > 0.84 ? (0.9 - a) / 0.06 : 1) : ax }) });
      });
    });
    if (S.boss) list.push({ y: 872, draw: () => hen(c, 1590, 872, t, 0.95) });
  }
  function over(c, me, t) {
    KINDS.forEach((k, n) => {
      const [x, y] = spot(k); const o = S.lots[k]; if (!o) return; const mark = (sign, colour) => { const top = y - 262 + Math.sin(t * 3 + n) * 3; c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, top, 17, 0, 7); c.moveTo(x - 7, top + 13); c.lineTo(x + 7, top + 13); c.lineTo(x, top + 25); c.fill(); c.fillStyle = colour; c.beginPath(); c.arc(x, top, 14, 0, 7); c.fill(); c.fillStyle = "#2d1b3e"; c.font = "20px Havoc, monospace"; c.textAlign = "center"; c.fillText(sign, x, top + 7); };
      if (o.left > 0) { c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - 52, y - 120, 104, 16, 7); c.fill(); c.fillStyle = "#ffd64a"; c.fillRect(x - 48, y - 116, 96 * (1 - o.left / R.build), 8); return; }
      if (speed(k) > 0) for (let i = 0; i < 8; i += 1) { const a = (t * 0.35 + i / 8) % 1; c.globalAlpha = (1 - a) * 0.8; c.fillStyle = i % 3 ? "#ffffff" : WORKS[k].colour; c.beginPath(); c.arc(x + (i % 2 ? -92 : -66) + Math.sin(i * 3 + t) * 6 + a * 14, y - (i % 2 ? 188 : 166) - a * 54, 5 + a * 11, 0, 7); c.fill(); } c.globalAlpha = 1;
      if (o.jam) mark("!", "#ff7a6a"); else if (!crew(o).length) mark("?", "#8ae4ff"); else if (o.crates >= room(o) - 0.5) mark("$", "#ffd64a"); else if (o.mood < 45) mark("z", "#c8c0f4");
    });
    const q = order(); if (q && !q.done) { const y = 296 + Math.sin(t * 3) * 3; c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(1602, y - 4, 78, 42, 9); c.moveTo(1633, y + 36); c.lineTo(1649, y + 36); c.lineTo(1641, y + 47); c.fill(); c.fillStyle = "#fff8ec"; c.beginPath(); c.roundRect(1605, y - 1, 72, 36, 7); c.fill(); const g = env.picture("folk/g_" + q.k); if (g.naturalWidth) c.drawImage(g, 1608, y + 1, 32, 32); c.fillStyle = "#2d1b3e"; c.font = "17px Havoc, monospace"; c.textAlign = "center"; c.fillText("\u00d7" + q.many, 1658, y + 23); }
    c.textAlign = "center"; bits.forEach((b) => { c.globalAlpha = Math.min(1, b.life * 3); if (b.text) { c.font = "19px Havoc, monospace"; c.lineWidth = 5; c.strokeStyle = "#2d1b3e"; c.strokeText(b.text, b.x, b.y); c.fillStyle = b.gold ? "#ffd64a" : "#8af0c8"; c.fillText(b.text, b.x, b.y); } else { c.fillStyle = b.colour; c.fillRect(Math.round(b.x), Math.round(b.y), 4, 4); } }); c.globalAlpha = 1;
  }
  const lights = () => KINDS.filter((k) => S.lots[k] && !S.lots[k].left).flatMap((k) => { const [x, y] = spot(k); return [[x - 70, y - 70, 80, 0.95], [x + 66, y - 40, 90, 0.95], [x + 26, y - 170, 120, 0.95]]; });
  return { step, verb, use, under, things, over, lights, kits, jobs: () => show("jobs"), order: () => show("order"), boss: () => show("boss"), snack() { const tired = KINDS.filter((k) => S.lots[k] && !S.lots[k].left && S.lots[k].mood <= 95); if (!tired.length) return env.tip("Everybody is happy. Have a slice yourself!"); const cost = tired.reduce((n, k) => n + Math.round(WORKS[k].price * R.snack), 0); if (env.coins() < cost) return poor(cost); tired.forEach((k) => snacks(k, true)); save(); env.play("chime", 0.7); env.tip("Pizza for everyone! That was " + say(cost) + " coins."); }, get state() { return S; }, speed, worth, market };
}
