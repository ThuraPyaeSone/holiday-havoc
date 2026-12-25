// A party in your mansion. Townspeople and friends come, everybody dances, guests wish for things,
// and happy guests leave a present. The host's game moves the guests, friends see the same party.
const FETE = { long: 170, rest: 240, wait: 24, max: 8, gift: [5000, 8000, 14000, 26000], friend: 15000 }; // seconds, then coins in one present for each kind of mansion
const WISHES = { juice: "world/normal/food_juice", tea: "world/normal/food_tea", dance: "ui/ic_dance", song: "ui/ic_note", photo: "ui/camera" };

// env: store, tip, play, picture, me, theme(), time(), calm(), online(), send, id(), nameOf(id), blocked(x, y, half), props(), house() -> { k, host, mine }, song(), beat(), earn(n), gems(n), pearls(n), happy(), friends() -> ids in this house, invite text, spray(x, y, n, colours)
function makeParty(env) {
  const $ = (id) => document.getElementById(id); const any = (a, b) => a + Math.random() * (b - a); const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const KEYS = Object.keys(FOLK); const MOVES = Object.keys(DANCES);
  let P = null; // the party you are at (or know about): { id, host, k, left, fun, guests, gifts, heard }
  let sent = 0; let bits = []; const taken = new Set(); const greeted = new Set(); let flash = 0;
  const mine = () => P && P.host === env.id(); const inside = () => { const h = env.house(); return Boolean(P) && h.k === P.k && h.host === P.host; };
  const restLeft = () => Math.ceil(FETE.rest - (Date.now() - (Number(env.store("fete")) || 0)) / 1000);

  // ---------- finding a way between the furniture ----------
  const CELL = 20; let grid = null;
  function chart() { const w = 50; const h = 32; const free = new Uint8Array(w * h); for (let j = 13; j < h - 1; j += 1) for (let i = 1; i < w - 1; i += 1) free[j * w + i] = env.blocked(i * CELL + 10, j * CELL + 10, 14) ? 0 : 1; grid = { w, h, free }; }
  const cell = (x, y) => Math.min(31, Math.max(0, Math.floor(y / CELL))) * 50 + Math.min(49, Math.max(0, Math.floor(x / CELL)));
  function flood(from) { const { w, h, free } = grid; const prev = new Int32Array(w * h).fill(-1); const todo = [from]; prev[from] = from; for (let i = 0; i < todo.length; i += 1) { const at = todo[i]; for (const to of [at - 1, at + 1, at - w, at + w]) if (to >= 0 && to < w * h && free[to] && prev[to] < 0) { prev[to] = at; todo.push(to); } } return [prev, todo]; }
  function route(g, to) { // to: a cell, or nothing for any free spot
    const from = cell(g.x, g.y); const [prev, all] = flood(from); let end = to;
    if (end === undefined) { const taken1 = P.guests.filter((o) => o !== g).map((o) => o.goal || [o.x, o.y]); const spots = all.filter((c) => { const x = c % 50 * CELL + 10; const y = Math.floor(c / 50) * CELL + 10; return y > 290 && y < 590 && !(Math.abs(x - 500) < 60 && y > 550) && taken1.every(([a, b]) => Math.hypot(a - x, b - y) > 62); }); end = spots.length ? pick(spots) : pick(all); }
    if (prev[end] < 0) { g.path = []; return; }
    const path = []; for (let at = end; at !== from; at = prev[at]) path.push([at % 50 * CELL + 10, Math.floor(at / 50) * CELL + 10]);
    g.path = path.reverse(); g.goal = path.length ? path[path.length - 1] : [g.x, g.y];
  }

  function moved() { // the furniture stands somewhere else: look for a new way
    if (!P || !mine() || !inside()) return; chart();
    P.guests.forEach((g) => { if (g.path.length) route(g, g.out ? cell(500, 612) : undefined); });
  }

  // ---------- the host's side ----------
  function start() {
    const h = env.house(); if (!h.mine || P) return;
    const rest = restLeft(); if (rest > 0) { env.tip("Everybody is still asleep. Again in " + Math.floor(rest / 60) + ":" + String(rest % 60).padStart(2, "0") + "."); env.play("snore", 0.5); return; }
    env.store("fete", Date.now()); chart(); taken.clear(); greeted.clear();
    P = { id: env.id() + Date.now().toString(36), host: env.id(), k: h.k, left: FETE.long, fun: 0, guests: [], gifts: [], more: 0.5, n: 0, heard: env.time() }; env.play("fanfare", 0.6); env.play("firework", 0.4); confetti(500, 300, 60); share(true); env.music();
  }
  const can = () => { const uses = env.props().map((p) => p[5]); return ["dance", "dance", "photo", "song", ...(uses.includes("minibar") ? ["juice", "juice"] : []), ...(uses.includes("coffee") ? ["tea"] : [])]; };
  function hostStep(dt) {
    P.left -= dt; if (!inside() && P.left > 3) P.left = Math.min(P.left, 3); // the host went home
    P.more -= dt; const most = Math.min(FETE.max, 5 + P.k);
    if (P.left > 25 && P.more <= 0 && P.guests.length < most) { P.more = any(3, 6); const key = pick(KEYS.filter((k) => !P.guests.some((g) => g.key === k))); const g = { i: P.n, key, x: 500, y: 612, face: 1, wish: "", wait: any(3, 7), glad: 0, dance: pick(MOVES), path: [], out: false }; P.n += 1; P.guests.push(g); route(g); env.play("chime", 0.3); }
    const song = env.song(); const fresh = song !== P.song; P.song = song;
    P.guests.forEach((g) => {
      if (g.path.length) { const [tx, ty] = g.path[0]; const d = Math.hypot(tx - g.x, ty - g.y); const v = 78 * dt; if (d <= v) { [g.x, g.y] = g.path.shift(); if (!g.path.length && g.out) g.gone = true; } else { g.x += (tx - g.x) / d * v; g.y += (ty - g.y) / d * v; if (Math.abs(tx - g.x) > 2) g.face = Math.sign(tx - g.x); } return; }
      if (g.out) { g.gone = true; return; }
      if (P.left < 16) { g.out = true; g.wish = ""; route(g, cell(500, 612)); if (!g.path.length) g.gone = true; return; }
      if (fresh && g.wish === "song") return grant(g);
      g.wait -= dt; if (g.wait > 0) return;
      if (g.wish) { g.wish = ""; g.wait = any(5, 9); return; } // nobody came: maybe later
      g.wish = pick(can()); g.wait = FETE.wait;
    });
    P.guests = P.guests.filter((g) => !g.gone);
    if (P.left <= 0) { if (inside()) finish(); if (env.online()) env.send({ k: "fete", a: "end", id: P.id }); P = null; return; }
    if (env.time() - sent > 0.2) share();
  }
  function grant(g, friend) { // a wish came true. It counts for the one who did it
    g.wish = ""; g.glad += 1; g.wait = any(6, 11); g.dance = pick(MOVES); P.fun += 1; const gift = { i: P.fun, x: Math.round(g.x + g.face * any(26, 50)), y: Math.round(g.y + any(-6, 26)) }; if (env.blocked(gift.x, gift.y, 6)) { gift.x = Math.round(g.x); gift.y = Math.round(g.y + 14); }
    P.gifts.push(gift); hearts(g.x, g.y - 60); env.play("chime", 0.6); if (!friend) env.happy(); share(true);
  }
  function share(now) { if (!P || !env.online() || (!now && env.time() - sent < 0.2)) return; sent = env.time(); env.send({ k: "fete", a: "s", id: P.id, n: P.k, left: Math.round(P.left), fun: P.fun, g: P.guests.map((g) => [g.i, KEYS.indexOf(g.key), Math.round(g.x), Math.round(g.y), g.face, g.wish, g.path.length ? 1 : 0, MOVES.indexOf(g.dance)]), p: P.gifts.slice(-12).map((o) => [o.i, o.x, o.y]) }); }
  function finish() { env.play("fanfare", 0.6); confetti(500, 280, 90); if (P.fun) env.tip("What a party! " + P.fun + (P.fun === 1 ? " wish" : " wishes") + " came true."); }

  // ---------- what you can do ----------
  const close = (who) => { let best = null; let far = 58; if (!inside()) return null; P.guests.forEach((g) => { const d = Math.hypot(g.x - who.x, (g.y - who.y) * 1.3); if (g.wish && d < far && (g.wish === "dance" || g.wish === "photo" || g.wish === who.hold)) { far = d; best = g; } }); return best; };
  const verb = (who) => { const g = close(who); return g ? { dance: "Dance", photo: "Photo", juice: "Give", tea: "Give" }[g.wish] : ""; };
  function use(who) {
    const g = close(who); if (!g) return false; const { wish } = g;
    if (wish === "dance") { who.act = 1.2; env.play("party", 0.4); } if (wish === "photo") { flash = 0.5; env.play("shutter"); } if (wish === who.hold) who.hold = "";
    if (mine()) grant(g); else { g.wish = ""; hearts(g.x, g.y - 60); env.happy(); env.send({ k: "fete", a: "do", id: P.id, i: g.i, w: wish }); } return true;
  }
  function open(o) { // a present: everybody at the party gets one of their own
    taken.add(o.i); const many = Math.round(FETE.gift[P.k] * any(0.7, 1.4) / 100) * 100; env.earn(many); if (o.i % 5 === 0) env.gems(1 + P.k); if (o.i % 7 === 0) env.pearls(1 + P.k); env.play("treasure", 0.4); env.spray(o.x, o.y - 20, 26, ["#ffd64a", "#ff9ad0", "#8ffce0", "#fff"]);
  }

  function receive(data, from) {
    if (data.a === "s" && typeof data.id === "string" && VILLAS[data.n]) {
      if (mine()) return; if (!P || P.id !== data.id) { if (P && inside()) return; taken.clear(); P = { id: data.id, host: from, k: data.n, guests: [], gifts: [] }; }
      if (P.host !== from) return; Object.assign(P, { left: Number(data.left) || 0, fun: Number(data.fun) || 0, heard: env.time() });
      const was = new Map(P.guests.map((g) => [g.i, g]));
      P.guests = (Array.isArray(data.g) ? data.g : []).slice(0, FETE.max).filter((g) => Array.isArray(g) && KEYS[g[1]] && Number.isFinite(g[2]) && Number.isFinite(g[3])).map(([i, key, x, y, face, wish, walks, dance]) => ({ ...(was.get(i) || { x, y }), i, key: KEYS[key], tx: x, ty: y, face: face < 0 ? -1 : 1, wish: Object.hasOwn(WISHES, wish) ? wish : "", walks: walks === 1, dance: MOVES[dance] || "bounce" }));
      P.gifts = (Array.isArray(data.p) ? data.p : []).slice(0, 12).filter((o) => Array.isArray(o) && o.every(Number.isFinite)).map(([i, x, y]) => ({ i, x, y }));
      if (inside() && !greeted.has(P.id)) { greeted.add(P.id); env.send({ k: "fete", a: "hi", id: P.id }); env.earn(FETE.friend); env.play("fanfare", 0.5); confetti(500, 420, 40); }
    }
    if (data.a === "do" && mine() && data.id === P.id) { const g = P.guests.find((o) => o.i === data.i); if (g && g.wish && g.wish === data.w) grant(g, true); }
    if (data.a === "hi" && mine() && data.id === P.id && !greeted.has(from)) { greeted.add(from); P.fun += 1; env.happy(); env.earn(FETE.friend); env.play("treasure", 0.6); confetti(500, 480, 50); env.tip(env.nameOf(from) + " is here, with a present!"); }
    if (data.a === "end" && P && P.id === data.id && P.host === from) { if (inside()) finish(); P = null; }
  }

  // ---------- every moment ----------
  function step(dt) {
    bits = bits.filter((b) => (b.life -= dt) > 0); bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.heart ? -20 : 90) * dt; }); flash = Math.max(0, flash - dt);
    const show = inside(); if ($("fete").hidden === show) $("fete").hidden = !show; if (!P) return;
    if (mine()) hostStep(dt); else { P.left -= dt; if (env.time() - P.heard > 6) { P = null; return; } P.guests.forEach((g) => { const k = Math.min(1, dt * 7); g.x += (g.tx - g.x) * k; g.y += (g.ty - g.y) * k; }); }
    if (!P || !inside()) return;
    const time = Math.floor(Math.max(0, P.left) / 60) + ":" + String(Math.floor(Math.max(0, P.left) % 60)).padStart(2, "0"); if ($("fete-time").textContent !== time) $("fete-time").textContent = time; if ($("fete-fun").textContent !== String(P.fun)) $("fete-fun").textContent = P.fun;
    P.gifts.forEach((o) => { if (!taken.has(o.i) && Math.hypot(o.x - env.me.x, o.y - env.me.y) < 30) open(o); });
    if (!env.calm() && Math.random() < dt * 2) confetti(any(80, 920), 250, 2);
  }
  function confetti(x, y, many) { if (!env.calm()) for (let i = 0; i < many && bits.length < 240; i += 1) bits.push({ x: x + any(-220, 220), y: y + any(-60, 60), vx: any(-30, 30), vy: any(-70, 30), life: any(1.4, 3), colour: pick(["#ff5ec8", "#5cf0ff", "#ffd64a", "#b0ff4a", "#fff"]) }); }
  function hearts(x, y) { for (let i = 0; i < 7; i += 1) bits.push({ x: x + any(-16, 16), y, vx: any(-20, 20), vy: any(-60, -25), life: any(0.8, 1.5), colour: pick(["#ff5e78", "#ff9ad0"]), heart: true }); }

  // ---------- drawing ----------
  function things(list, c) {
    if (!inside()) return; const t = env.calm() ? 0 : env.time(); const beat = env.beat() || t * 1.6;
    P.guests.forEach((g) => list.push({ y: g.y, draw() {
      const image = env.picture("folk/" + g.key + (g.path?.length || g.walks ? Math.floor(t * 6) % 2 : g.wish ? (Math.floor(t * 2) % 3 ? 0 : 2) : 0)); if (!image.naturalWidth) return; const moves = g.path?.length || g.walks || g.wish || !t;
      c.fillStyle = "rgba(40,24,70,.25)"; c.beginPath(); c.ellipse(g.x, g.y, 17, 5, 0, 0, 7); c.fill(); c.save();
      if (moves) { c.translate(Math.round(g.x), Math.round(g.y - (g.wish ? Math.abs(Math.sin(t * 5 + g.i)) * 4 : 0))); c.scale(g.face, 1); } else holdDance(c, g.x, g.y, g.face, DANCES[g.dance](beat + g.i * 0.5)); c.drawImage(image, -34, -87); c.restore();
    } }));
    P.gifts.forEach((o) => { if (taken.has(o.i)) return; list.push({ y: o.y, draw() { const image = env.picture("world/normal/giftbox"); if (!image.naturalWidth) return; const hop = t ? Math.abs(Math.sin(t * 4 + o.i)) * 6 : 0; const g = c.createRadialGradient(o.x, o.y - 16, 2, o.x, o.y - 16, 40); g.addColorStop(0, "rgba(255,224,120,.65)"); g.addColorStop(1, "rgba(255,224,120,0)"); c.fillStyle = g; c.fillRect(o.x - 40, o.y - 56, 80, 80); c.drawImage(image, Math.round(o.x - 18), Math.round(o.y - 34 - hop), 36, 37); } }); });
  }
  function over(c) {
    if (!inside()) { if (!bits.length) return; } else {
      const t = env.calm() ? 1 : env.time(); c.save(); c.globalCompositeOperation = "lighter"; // coloured lights wander over the floor
      for (let i = 0; i < 7; i += 1) { const x = 500 + Math.sin(t * (0.5 + i * 0.07) + i * 2.1) * 430; const y = 430 + Math.cos(t * (0.4 + i * 0.05) + i * 1.3) * 150; const g = c.createRadialGradient(0, 0, 4, 0, 0, 92); const col = ["255,70,190", "70,200,255", "255,200,60", "130,255,120", "170,90,255"][i % 5]; g.addColorStop(0, `rgba(${col},.3)`); g.addColorStop(1, `rgba(${col},0)`); c.save(); c.translate(x, y); c.scale(1, 0.5); c.fillStyle = g; c.fillRect(-92, -92, 184, 184); c.restore(); }
      env.props().forEach(([name, x, y]) => { if (name !== "mirrorball") return; for (let i = 0; i < 9; i += 1) { const a = t * 0.7 + i * 0.698; c.fillStyle = ["rgba(255,150,230,.16)", "rgba(150,230,255,.16)", "rgba(255,240,160,.16)"][i % 3]; c.beginPath(); c.moveTo(x, y - 77); c.lineTo(x + Math.cos(a) * 250, y - 60 + Math.sin(a) * 170); c.lineTo(x + Math.cos(a + 0.12) * 250, y - 60 + Math.sin(a + 0.12) * 170); c.fill(); } });
      c.restore();
      P.guests.forEach((g) => { if (!g.wish) return; const x = Math.round(g.x); const y = Math.round(g.y - 100 + (env.calm() ? 0 : Math.sin(t * 4 + g.i) * 2)); c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - 21, y - 36, 42, 38, 11); c.fill(); c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x, y + 9); c.fill(); c.fillStyle = "#fff8ec"; c.beginPath(); c.roundRect(x - 18, y - 33, 36, 32, 8); c.fill(); const image = env.picture(WISHES[g.wish]); if (image.naturalWidth) { const k = Math.min(28 / image.naturalWidth, 26 / image.naturalHeight); const w = image.naturalWidth * k; const h = image.naturalHeight * k; c.drawImage(image, x - w / 2, y - 17 - h / 2, w, h); } });
    }
    bits.forEach((b) => { c.globalAlpha = Math.min(1, b.life * 2); c.fillStyle = b.colour; if (b.heart) { c.fillRect(Math.round(b.x) - 4, Math.round(b.y), 3, 3); c.fillRect(Math.round(b.x) + 1, Math.round(b.y), 3, 3); c.fillRect(Math.round(b.x) - 4, Math.round(b.y) + 2, 8, 2); c.fillRect(Math.round(b.x) - 2, Math.round(b.y) + 4, 4, 2); } else c.fillRect(Math.round(b.x), Math.round(b.y), 4, 4); }); c.globalAlpha = 1;
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash})`; c.fillRect(0, 0, 1000, 640); }
  }
  return { start, moved, use, verb, step, things, over, receive, get on() { return Boolean(P) && inside(); }, get state() { return P; }, restLeft, stop() { if (mine()) P.left = 0; },
    get call() { return P && !mine() && !inside() && P.left > 20 ? { id: "fete" + P.id, from: P.host, k: P.k, icon: "ui/ic_balloon", text: " has a party!" } : null; }, left(id) { if (P && P.host === id) P = null; } };
}
