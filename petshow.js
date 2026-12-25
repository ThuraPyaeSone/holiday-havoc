// The pet show at a mansion party. Every pet does its tricks on the stage, then everybody votes for the cutest one.
// Tricks come along a line: press the same picture when it is inside the ring.
const SHOWTIME = { wait: 7, act: 9.2, vote: 11, first: 1.6, gap: 0.86, notes: 8, coins: [40000, 20000, 12000, 8000], gems: 5 };
const TRICKS = ["jump", "spin", "love"];

// env: store, tip, play, theme(), calm(), online(), send, id(), nameOf(id), pet() -> kind, crowd() -> ids at the party, drawPet(c, kind, x, y, face, k, t), picture, earn, gems, happy(), done()
function makePetShow(env) {
  const $ = (id) => document.getElementById(id); const canvas = $("petshow-view"); const c = canvas.getContext("2d");
  const pick = (l) => l[Math.floor(Math.random() * l.length)]; const JUDGES = Object.keys(FOLK);
  let S = null; let open = false; let last = 0; let W = 0; let H = 0; let bits = []; let heard = null; let pop = { kind: "", at: -9, good: 0 };
  const luck = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let r = Math.imul(a ^ (a >>> 15), 1 | a); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
  const boss = () => S && S.boss === env.id(); const now = () => S.t; const at = () => Math.floor((now() - SHOWTIME.first) / SHOWTIME.act);
  const say = (a, more = {}) => { if (env.online()) env.send({ k: "petshow", a, id: S.id, ...more }); };

  function call() { // the host rings the bell
    if (S || open) return; const kind = env.pet(); if (!kind) { env.tip("Take a pet along first."); env.play("nibble"); return; }
    S = { id: env.id() + Date.now().toString(36), boss: env.id(), stage: "wait", t: 0, list: [{ id: env.id(), pet: kind, name: env.nameOf(env.id()) }], wait: env.crowd().length ? SHOWTIME.wait : 0.8, points: {}, votes: {} }; say("call"); show();
  }
  function begin() {
    const wild = Object.keys(PETS).filter((k) => !AURAS[k] && !PETS[k].cafe && !S.list.some((o) => o.pet === k)); const folk = [...JUDGES].sort(() => Math.random() - 0.5);
    while (S.list.length < 4) { const key = folk[S.list.length]; S.list.push({ id: "folk-" + key, pet: wild.splice(Math.floor(Math.random() * wild.length), 1)[0], name: FOLK[key].name.split(" ").find((word) => !/^(Captain|Chef|Professor|Mr\.)$/.test(word)) }); }
    S.seed = Math.floor(Math.random() * 1e9); S.list.forEach((o) => { if (o.id.startsWith("folk-")) S.points[o.id] = 30 + Math.floor(Math.random() * 36); }); say("go", { seed: S.seed, list: S.list, points: S.points }); go();
  }
  function go() { S.stage = "acts"; S.t = 0; const r = luck(S.seed); S.notes = S.list.map(() => Array.from({ length: SHOWTIME.notes }, () => Math.floor(r() * 3))); S.hits = S.list.map(() => []); S.mark = -1; env.play("fanfare", 0.5); }
  function show() { open = true; last = performance.now(); bits = []; $("petshow").hidden = false; fit(); requestAnimationFrame(frame); }
  function close() { if (!open) return; open = false; if (S) { if (boss() && S.stage !== "end") say("off"); else if (S.stage === "wait") say("out"); } S = null; $("petshow").hidden = true; document.activeElement?.blur(); env.done(); }

  function receive(data, from) {
    if (data.a === "call" && typeof data.id === "string") { heard = { id: data.id, from, at: performance.now() }; return; }
    if (heard && data.id === heard.id && (data.a === "go" || data.a === "off") && !(S && S.id === data.id)) heard = null;
    if (!S || data.id !== S.id) return;
    if (data.a === "join" && boss() && S.stage === "wait" && S.list.length < 4 && Object.hasOwn(PETS, data.pet) && !S.list.some((o) => o.id === from)) { S.list.push({ id: from, pet: data.pet, name: env.nameOf(from) }); env.play("chime"); say("who", { list: S.list }); }
    if (data.a === "out" && boss() && S.stage === "wait") S.list = S.list.filter((o) => o.id !== from);
    const list = () => (Array.isArray(data.list) ? data.list.slice(0, 4).filter((o) => o && typeof o.id === "string" && Object.hasOwn(PETS, o.pet)).map((o) => ({ id: o.id, pet: o.pet, name: String(o.name || "").slice(0, 16) })) : []);
    const count = (o) => Object.fromEntries(S.list.map(({ id }) => [id, Math.max(0, Math.min(99, Math.floor(Number(o?.[id])) || 0))]));
    if (from === S.boss) {
      if (data.a === "who" && S.stage === "wait") S.list = list();
      if (data.a === "go" && S.stage === "wait" && Number.isInteger(data.seed)) { S.list = list(); S.seed = data.seed; S.points = count(data.points); go(); }
      if (data.a === "end" && S.stage !== "end") { S.points = count(data.points); end(count(data.votes)); }
      if (data.a === "off") { env.tip("The show is off."); close(); }
    }
    if (data.a === "pts" && S.list.some((o) => o.id === from)) S.points[from] = Math.max(0, Math.min(80, Math.floor(Number(data.n)) || 0));
    if (data.a === "vote" && S.list.some((o) => o.id === data.to) && data.to !== from) S.votes[from] = data.to;
  }
  function join() { if (!heard) return; const kind = env.pet(); if (!kind) { env.tip("Take a pet along first."); return; } S = { id: heard.id, boss: heard.from, stage: "wait", t: 0, wait: 99, list: [{ id: env.id(), pet: kind, name: env.nameOf(env.id()) }], points: {}, votes: {} }; heard = null; say("join", { pet: kind }); show(); }

  // ---------- the tricks ----------
  const mineNow = () => S && S.stage === "acts" && S.list[at()]?.id === env.id();
  const noteAt = (i) => SHOWTIME.first + at() * SHOWTIME.act + 1.7 + i * SHOWTIME.gap;
  function trick(kind) {
    if (!mineNow()) return; const n = at(); const i = S.notes[n].findIndex((k, j) => S.hits[n][j] === undefined && Math.abs(noteAt(j) - S.t) < 0.4); pop = { kind: TRICKS[kind], at: S.t, good: 0 };
    if (i < 0) return env.play("tick", 0.4); const off = Math.abs(noteAt(i) - S.t); const good = S.notes[n][i] !== kind ? 0 : off < 0.17 ? 10 : 6; S.hits[n][i] = good; pop.good = good; if (good) { S.points[env.id()] = (S.points[env.id()] || 0) + good; env.play(good > 6 ? "chime" : "coin", 0.6); cheer(W / 2, H * 0.5, good); } else env.play("nibble", 0.6);
  }
  function vote(i) { const o = S?.stage === "vote" && S.list[i]; if (!o || o.id === env.id() || S.votes[env.id()] === o.id) return; S.votes[env.id()] = o.id; say("vote", { to: o.id }); env.play("chime"); cheer(spot(i)[0], H * 0.5, 8); }
  function judge() { // the townspeople vote too: tricks count, and so does taste
    const all = {}; S.list.forEach(({ id }) => { all[id] = 0; }); Object.values(S.votes).forEach((id) => { if (id in all) all[id] += 2; });
    for (let i = 0; i < 5; i += 1) { const best = S.list.map((o) => [(S.points[o.id] || 0) + Math.random() * 38, o.id]).sort((a, b) => b[0] - a[0])[0][1]; all[best] += 1; } say("end", { votes: all, points: S.points }); end(all);
  }
  function end(votes) {
    S.stage = "end"; S.t = 0; S.count = votes; S.order = S.list.map((o) => o.id).sort((a, b) => votes[b] - votes[a] || (S.points[b] || 0) - (S.points[a] || 0) || (a < b ? -1 : 1)); const place = S.order.indexOf(env.id()); env.play(place === 0 ? "win" : "fanfare", 0.7);
    if (place >= 0) { env.earn(SHOWTIME.coins[place]); if (place === 0) env.gems(SHOWTIME.gems); env.happy(); S.prize = [SHOWTIME.coins[place], place === 0 ? SHOWTIME.gems : 0]; }
  }
  function cheer(x, y, many) { for (let i = 0; i < many; i += 1) bits.push({ x: x + (Math.random() - 0.5) * 70, y: y + Math.random() * 20, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 40, life: 1 + Math.random(), colour: pick(["#ff5e78", "#ff9ad0", "#ffd64a"]) }); }

  // ---------- drawing ----------
  function fit() { const k = Math.max(1, Math.min(innerWidth / 300, innerHeight / 250)); const a = Math.round(innerWidth / k); const b = Math.round(innerHeight / k); if (a !== W || b !== H) { canvas.width = W = a; canvas.height = H = b; } }
  const oval = (colour, x, y, rx, ry) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const words = (text, x, y, size, colour = "#fff") => { c.font = size + "px Havoc, sans-serif"; c.textAlign = "center"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "#2d1b3e"; c.strokeText(text, x, y); c.fillStyle = colour; c.fillText(text, x, y); };
  const icon = (name, x, y, size) => { const image = env.picture(name); if (!image.naturalWidth) return; const k = size / Math.max(image.naturalWidth, image.naturalHeight); c.drawImage(image, x - image.naturalWidth * k / 2, y - image.naturalHeight * k / 2, image.naturalWidth * k, image.naturalHeight * k); };
  const FACE = { jump: "ui/ic_play", spin: "ui/ic_again", love: "ui/ic_heart" };
  const sign = (kind, x, y, size) => { if (kind === "jump") { c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); icon(FACE[kind], 0, 0, size); c.restore(); } else icon(FACE[kind], x, y, size); };
  const floorY = () => H * 0.66; const spot = (i) => [W / 2 + (i - (S.list.length - 1) / 2) * Math.min(100, W / S.list.length * 0.96), floorY() - (i % 2 ? 6 : 0)];
  function stage(t) {
    const wall = c.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, "#3a1648"); wall.addColorStop(1, "#76286c"); c.fillStyle = wall; c.fillRect(0, 0, W, H); const fy = floorY() - 26;
    for (let x = -10; x < W + 20; x += 18) { const g = c.createLinearGradient(x, 0, x + 18, 0); g.addColorStop(0, "#a02c52"); g.addColorStop(0.5, "#e0587a"); g.addColorStop(1, "#8a2246"); c.fillStyle = g; c.fillRect(x, 0, 18, fy); }
    c.fillStyle = "#b0752c"; c.fillRect(0, fy, W, H - fy); for (let y = fy; y < H; y += 12) { c.fillStyle = "rgba(90,44,30,.35)"; c.fillRect(0, y, W, 1); } const g2 = c.createLinearGradient(0, fy, 0, H); g2.addColorStop(0, "rgba(255,226,150,.5)"); g2.addColorStop(1, "rgba(60,20,60,.55)"); c.fillStyle = g2; c.fillRect(0, fy, W, H - fy);
    for (let i = 0; i < Math.ceil(W / 46); i += 1) { const x = i * 46 + 23; c.fillStyle = "#c23a5a"; c.beginPath(); c.moveTo(x - 24, 0); c.quadraticCurveTo(x, 52, x + 24, 0); c.fill(); c.strokeStyle = "#f8c44c"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 23, 2); c.quadraticCurveTo(x, 54, x + 23, 2); c.stroke(); }
    for (let i = 0; i < Math.floor(W / 16); i += 1) { const on = env.calm() || Math.floor(t * 4 + i) % 3; oval(on ? "#fff0a4" : "#d08e2c", i * 16 + 8, fy + 3, 3, 3); }
  }
  function light(x, colour = "255,244,190") { const fy = floorY(); c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, `rgba(${colour},.42)`); g.addColorStop(1, `rgba(${colour},.12)`); c.fillStyle = g; c.beginPath(); c.moveTo(x - 9, 0); c.lineTo(x + 9, 0); c.lineTo(x + 62, fy + 8); c.lineTo(x - 62, fy + 8); c.fill(); oval(`rgba(${colour},.2)`, x, fy + 6, 62, 15); c.restore(); }
  function crowd(t) { JUDGES.slice(0, Math.min(12, Math.floor(W / 44))).forEach((key, i, all) => { const image = env.picture("folk/" + key + "0"); if (!image.naturalWidth) return; const x = (i + 0.5) * W / all.length; const y = H + 38 - (env.calm() ? 0 : Math.abs(Math.sin(t * 3 + i * 1.3)) * 7); c.save(); c.filter = "brightness(.42)"; c.drawImage(image, Math.round(x - 34), Math.round(y - 87)); c.restore(); }); }
  function draw() {
    const t = S.t; stage(t);
    if (S.stage === "wait") { S.list.forEach((o, i) => { const [x, y] = spot(i); light(x); env.drawPet(c, o.pet, x, y, 1, 1, t); words(o.name, x, y + 20, 12); }); if (S.wait < 20) words(String(Math.max(1, Math.ceil(S.wait - t))), W / 2, H * 0.24, 40, "#ffd64a"); }
    if (S.stage === "acts") {
      const n = Math.max(0, Math.min(S.list.length - 1, at())); const o = S.list[n]; const k = t - SHOWTIME.first - n * SHOWTIME.act; const mine1 = o.id === env.id(); const y = floorY(); let x = W / 2; let face = 1;
      if (k < 1) x = -40 + (W / 2 + 40) * Math.max(0, k); else if (k > SHOWTIME.act - 0.9) x = W / 2 + (W / 2 + 60) * (k - SHOWTIME.act + 0.9) / 0.9;
      let hop = 0; let love = 0; const doing = mine1 ? pop : (() => { const i = Math.floor((k - 1.7 + 0.1) / SHOWTIME.gap); return i >= 0 && i < SHOWTIME.notes ? { kind: TRICKS[S.notes[n][i]], at: noteAt(i) } : { kind: "", at: -9 }; })(); const q = (t - doing.at) / 0.55;
      if (q >= 0 && q < 1) { if (doing.kind === "jump") hop = Math.sin(q * Math.PI) * 46; if (doing.kind === "spin") face = Math.cos(q * Math.PI * 4) || 0.05; if (doing.kind === "love") love = q; }
      light(x); env.drawPet(c, o.pet, x, y - hop, face, 1.7, t); if (love) icon("ui/ic_heart", x + 34, y - 58 - love * 24, 22 + Math.sin(love * Math.PI) * 14); words(o.name, W / 2, H * 0.19, 20, "#ffe9a0");
      if (mine1) { const ry = W > H * 1.4 ? floorY() + 14 : H * 0.35; c.fillStyle = "rgba(45,27,62,.72)"; c.beginPath(); c.roundRect(12, ry - 18, W - 24, 36, 18); c.fill(); const rx = 60; c.strokeStyle = "#ffd64a"; c.lineWidth = 3; c.beginPath(); c.arc(rx, ry, 17, 0, 7); c.stroke(); S.notes[n].forEach((kind, i) => { if (S.hits[n][i] !== undefined) return; const nx = rx + (noteAt(i) - t) * 86; if (nx < 14 || nx > W - 20) return; c.globalAlpha = noteAt(i) - t < -0.25 ? 0.35 : 1; sign(TRICKS[kind], nx, ry, 24); c.globalAlpha = 1; }); if (pop.good && t - pop.at < 0.5) words(pop.good > 6 ? "\u2605\u2605" : "\u2605", rx, ry - 24 - (t - pop.at) * 20, 18, "#ffd64a"); }
      const got = Math.round((S.points[o.id] || 0) * (mine1 ? 1 : Math.min(1, Math.max(0, (k - 1.7) / (SHOWTIME.act - 3))))); icon("ui/ic_heart", W / 2 - 16, H * 0.235, 14); words(String(got), W / 2 + 8, H * 0.235 + 5, 14);
    }
    if (S.stage === "vote") { S.list.forEach((o, i) => { const [x, y] = spot(i); const mine1 = S.votes[env.id()] === o.id; light(x, mine1 ? "255,120,170" : "255,244,190"); env.drawPet(c, o.pet, x, y - (mine1 ? Math.abs(Math.sin(t * 6)) * 8 : 0), 1, 1.15, t); words(o.name, x, y + 20, 12, o.id === env.id() ? "#8ffce0" : "#fff"); if (o.id !== env.id()) icon("ui/ic_heart", x, y - 78 + (env.calm() ? 0 : Math.sin(t * 5 + i) * 3), mine1 ? 30 : 20); }); words(String(Math.max(0, Math.ceil(SHOWTIME.vote - t))), W / 2, H * 0.2, 30, "#ffd64a"); }
    if (S.stage === "end") {
      const back = S.order.map((id, i) => [S.list.find((o) => o.id === id), i]).reverse(); back.forEach(([o, i]) => { const x = W / 2 + [0, -1, 1, 1.9][i] * Math.min(74, W / 4.4); const up = [40, 24, 12, 0][i]; const y = floorY() - up; if (i < 3) { c.fillStyle = "#2d1b3e"; c.fillRect(x - 32, y - 2, 64, up + 16); c.fillStyle = ["#f8c44c", "#d8e0f0", "#e0945a"][i]; c.fillRect(x - 30, y, 60, up + 12); words(String(i + 1), x, y + Math.min(up, 24) + 1, 18); } if (i === 0) light(x); env.drawPet(c, o.pet, x, y - (i === 0 && !env.calm() ? Math.abs(Math.sin(t * 5)) * 12 : 0), 1, i ? 0.95 : 1.3, t); if (i === 0) icon("ui/crown", x, y - 84, 26); icon("ui/ic_heart", x - 9, H * 0.73 + 9, 12); words(String(S.count[o.id]), x + 7, H * 0.73 + 14, 13); });
      if (S.prize) { icon("ui/coin", W * 0.24 - 48, H * 0.2, 18); words("+" + S.prize[0].toLocaleString("en"), W * 0.24 + 2, H * 0.2 + 7, 18, "#ffd64a"); if (S.prize[1]) { icon("space/gem", W * 0.24 - 48, H * 0.2 + 22, 17); words("+" + S.prize[1], W * 0.24 - 22, H * 0.2 + 28, 16, "#8ae0ff"); } }
    }
    crowd(t); bits.forEach((b) => { c.globalAlpha = Math.min(1, b.life); c.fillStyle = b.colour; c.fillRect(b.x - 3, b.y, 3, 3); c.fillRect(b.x + 1, b.y, 3, 3); c.fillRect(b.x - 3, b.y + 2, 7, 2); c.fillRect(b.x - 1, b.y + 4, 3, 2); }); c.globalAlpha = 1;
  }
  function frame(stamp) {
    if (!open || !S) return; requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.25, (stamp - last) / 1000 || 0)); last = stamp; S.t += dt; fit();
    bits = bits.filter((b) => (b.life -= dt) > 0); bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; });
    if (S.stage === "wait") { if (boss() && S.t > S.wait) begin(); else if (!boss() && S.t > 14) { env.tip("The show is off."); return close(); } }
    if (S.stage === "acts") { const n = at(); if (n !== S.mark) { if (S.list[S.mark]?.id === env.id()) say("pts", { n: S.points[env.id()] || 0 }); S.mark = n; if (n >= 0 && n < S.list.length) env.play("party", 0.3); } if (n >= S.list.length) { S.stage = "vote"; S.t = 0; env.play("gong", 0.4); } }
    if (S.stage === "vote") { if (boss() && S.t > SHOWTIME.vote) judge(); else if (!boss() && S.t > SHOWTIME.vote + 6) { env.tip("The host has left."); return close(); } }
    if (S.stage === "end" && !env.calm() && Math.random() < dt * 8) cheer(Math.random() * W, H * 0.3, 2);
    $("petshow-tricks").hidden = !mineNow(); $("petshow-done").hidden = S.stage !== "end"; draw();
  }
  canvas.addEventListener("pointerdown", (event) => { if (S?.stage !== "vote") return; const b = canvas.getBoundingClientRect(); const x = (event.clientX - b.left) / b.width * W; const i = S.list.map((_, n) => [Math.abs(spot(n)[0] - x), n]).sort((p, q) => p[0] - q[0])[0]; if (i[0] < 56) vote(i[1]); });
  [...$("petshow-tricks").children].forEach((b, i) => b.addEventListener("pointerdown", (event) => { event.preventDefault(); trick(i); }));
  $("petshow-leave").addEventListener("click", close); $("petshow-done").addEventListener("click", close);
  addEventListener("keydown", (event) => { if (!open || event.ctrlKey || event.metaKey || event.altKey) return; event.stopImmediatePropagation(); if (event.repeat) return; const key = event.key.toLowerCase(); if (key === "escape") return close(); if (["1", "2", "3"].includes(key)) { event.preventDefault(); if (S.stage === "vote") vote(Number(key) - 1); else trick(Number(key) - 1); } if (key === "4") vote(3); if (S?.stage === "end" && (key === "enter" || key === "f")) close(); });
  return { call, join, close, receive, trick, vote, get open() { return open; }, get state() { return S; }, noteAt, get invite() { return heard && !open && performance.now() - heard.at < SHOWTIME.wait * 1000 - 700 ? { id: "show" + heard.id, from: heard.from, icon: "ui/ic_paw", text: " starts a pet show!" } : null; } };
}
