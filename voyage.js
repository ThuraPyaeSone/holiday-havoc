// The trip to the islands: you stand on the bridge of the flagship, steer it through the sea, go ashore and win the island.
// Stages: sail (from the bridge), land (what now?), siege (the battle, the rules are in siege.js), end.
const VOYAGE = { speed: 165, turbo: 1.75, long: 8200, next: 3400, wide: 430, top: 480, field: 520 };
const ARMYART = { u_puff: [34, 84], u_bubble: [34, 84], u_rocket: [58, 83], u_plane: [58, 60], u_ship: [85, 118], c_: [48, 108], h_: [46, 104], f_: [110, 198], i_: [150, 142] };
function armyDraw(c, picture, name, x, y, k = 1, face = 1, alpha = 1, light = 0) {
  const image = picture("army/" + name); if (!image.naturalWidth) return; const [ax, ay] = ARMYART[name.replace(/\d$/, "")] || ARMYART[name.slice(0, 2)] || (name[1] === "_" ? [image.naturalWidth / 2, image.naturalHeight / 2] : [36, 84]);
  c.save(); c.imageSmoothingEnabled = false; c.globalAlpha *= alpha; c.translate(Math.round(x), Math.round(y)); c.scale(face * k, k); c.drawImage(image, -ax, -ay);
  if (light > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha *= light; c.drawImage(image, -ax, -ay); } c.restore();
}

// env: newMap's things, army, panel(id), gun() -> owned, potions(), drink(), changed()
function makeVoyage(env) {
  const $ = (id) => document.getElementById(id); const Army = env.army; const root = $("voyage"); const canvas = $("voy-view"); const c = canvas.getContext("2d");
  const el = (tag, cls = "", ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const pic = (name, cls = "") => { const i = el("img", cls); i.src = "art/" + name + ".png"; i.alt = ""; return i; };
  const btn = (cls, act, ...kids) => { const b = el("button", cls, ...kids); b.addEventListener("click", act); return b; };
  const any = (a, b) => a + Math.random() * (b - a); const pick = (l) => l[Math.floor(Math.random() * l.length)]; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const say = (n) => Math.round(n).toLocaleString("en"); const LANDS = Object.keys(ISLES); const play = (n, v) => env.play(n, v);
  const img = (name, x, y, k, face, alpha, light) => armyDraw(c, env.picture, name, x, y, k, face, alpha, light);
  let stage = ""; let plan = null; let V = null; let B = null; let W = 800; let H = 480; let K = 1; let before = 0; let t = 0; let bits = []; let words = []; const keys = new Set(); let aim = null; let wheel = null; let drag = null; let far = null; let fast = false; let big = 0; let bg = null; let wantAuto = false;
  const mix = (a, b, k) => { const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return "rgb(" + [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(",") + ")"; };
  const shout = (text, long = 1.6) => { $("voy-big").textContent = text; big = long; };
  function spray(x, y, n, colours, fastness = 90, kind = "dot") { if (env.calm()) n = Math.ceil(n / 3); for (let i = 0; i < n && bits.length < 260; i += 1) { const a = any(0, 6.3); const v = any(0.3, 1) * fastness; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - fastness * 0.4, life: any(0.4, 0.9), c: pick(colours), kind, s: any(2, 5) }); } }
  const word = (x, y, text, colour = "#ffd64a", size = 22) => { words.push({ x, y, text, colour, size, life: 1.2 }); };

  const Fight = makeFight(env.picture);
  // ---------- coming and going ----------
  function start(isle, tier) { if (root.hidden === false) return; plan = Army.plan(isle, tier); root.hidden = false; before = performance.now(); keys.clear(); aim = wheel = drag = null; sail(VOYAGE.long); play("horn", 0.7); env.changed?.(true); requestAnimationFrame(tick); }
  function close() { if (root.hidden) return; root.hidden = true; stage = ""; B = V = null; bits = []; words = []; env.changed?.(false); document.activeElement?.blur(); }
  function leave() { if (stage === "siege") { result(B.end ? B.end.how : "left"); return; } close(); }
  function go(next) { stage = next; root.dataset.stage = next; $("voy-card").hidden = next !== "land" && next !== "end"; $("voy-siege").hidden = next !== "siege"; $("voy-top").hidden = next !== "sail"; $("voy-boost").hidden = $("voy-fire").hidden = next !== "sail"; $("voy-skip").hidden = next !== "sail" || !(Army.state.won[plan.isle] > 0); }

  // ---------- on the bridge ----------
  // d: how far away it is on the way, x: left or right. shots: how many it takes
  const THINGS = { rock: { w: 60, hurt: 14, k: 1.5 }, berg: { w: 66, hurt: 16, k: 1.6 }, mine: { w: 48, hurt: 20, shots: 1, k: 1.1, pay: 1 }, crate: { w: 70, take: true, k: 1 }, treasure: { w: 70, take: true, k: 1 }, pirate: { w: 74, hurt: 16, shots: 4, k: 1.25, pay: 5 }, serpent: { w: 80, hurt: 14, shots: 5, k: 1.3, pay: 6 } };
  function sail(long) {
    V = { long, at: 0, x: 0, turn: 0, speed: VOYAGE.speed, hull: 100, food: 0, coins: 0, turbo: 0, rest: 0, wait: 0, list: [], balls: [], hit: 0, safe: 0, room: { wait: {}, wet: [], wipe: 0, sonar: 0, light: false } }; bits = []; words = [];
    const cold = ["yetis", "wolves"].includes(plan.isle) || env.theme() === "xmas"; let d = 900; let lane = 0; let n = 0;
    while (d < long - 900) { const roll = Math.random(); const kind = n % 4 === 1 ? "crate" : n % 9 === 5 ? "treasure" : roll < 0.4 ? (cold ? "berg" : "rock") : roll < 0.62 ? "mine" : roll < 0.84 ? "pirate" : roll < 0.93 ? "serpent" : "rock"; lane = clamp(lane + any(-260, 260), -330, 330); V.list.push({ kind, d, x: lane, hp: THINGS[kind].shots || 0, seed: any(0, 9), wait: any(1, 2.4), vx: 0 }); if (THINGS[kind].hurt && Math.random() < 0.55) V.list.push({ kind: cold ? "berg" : "rock", d: d + any(-60, 120), x: clamp(lane + pick([-1, 1]) * any(190, 330), -430, 430), hp: 0, seed: any(0, 9), wait: 9, vx: 0 }); d += any(210, 330); n += 1; }
    go("sail"); $("voy-goal").src = "art/army/i_" + plan.isle + ".png"; aim = null;
  }
  const Z = () => H * (H > W ? 0.4 : 0.365); // the horizon
  const put = (o) => { const z = Math.max(30, o.d - V.at + 130); const k = 230 / z; return [W / 2 + (o.x - V.x) * k, Z() + (H * 0.62) * k * 0.72, k * THINGS[o.kind].k * (H / 480), z]; };
  function fire(at) {
    if (stage !== "sail" || V.wait > 0) return; const p = at || aim || [W / 2, Z() + 30]; V.wait = 0.24; const far = clamp(230 * H * 0.45 / Math.max(14, p[1] - Z()), 130, 1500); V.gun = p; V.kick = 0.12; const L = Bridge.at; V.balls.push({ x0: W / 2, y0: L ? L.y - 60 : H * 0.6, x: p[0], y: p[1], t: 0, long: 0.12 + far / 5200 }); play("shoot", 0.35);
  }
  const box = (o) => { const [x, y, k] = put(o); const im = env.picture("army/s_" + o.kind); return [x, y - im.naturalHeight * k * 0.42, im.naturalWidth * k / 2, im.naturalHeight * k / 2]; };
  function land(b) {
    const hit = V.list.filter((o) => !o.off && THINGS[o.kind].shots && o.d - V.at < 1500).map((o) => [o, box(o)]).filter(([, q]) => Math.abs(b.x - q[0]) < q[2] + 12 && Math.abs(b.y - q[1]) < q[3] + 12).sort((p, q) => p[0].d - q[0].d)[0];
    if (!hit) { spray(b.x, Math.max(b.y, Z() + 4), 7, ["#fff", "#bfeaff"], 60); return play("splash", 0.18); }
    const o = hit[0]; o.hp -= 1; o.flash = 0.15; spray(b.x, b.y, 9, ["#ffd64a", "#ff9a4a", "#fff"], 100); play("bonk", 0.4);
    if (o.hp <= 0) { o.off = true; const gain = Math.round(Army.theirs(plan.isle, plan.tier) * 0.5 * THINGS[o.kind].pay / 10) * 10; V.coins += gain; word(b.x, b.y - 20, "+" + say(gain)); play(o.kind === "mine" ? "boom" : o.kind === "serpent" ? "squeak" : "ko", 0.5); spray(b.x, b.y, 26, ["#fff", "#ffd64a", "#8fe0ff"], 170, "star"); if (o.kind === "pirate") { V.food += 1; word(b.x, b.y - 46, "+1 supplies", "#8af0c8"); } }
  }
  function bump(n) { if (V.safe > 0) return; V.safe = 1; V.hull = Math.max(0, V.hull - n); V.hit = 0.5; play("slam", 0.5); splashGlass(9); }
  function sailing(dt) {
    let side = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0); if (wheel) side = clamp(wheel.dx / 70, -1, 1); V.turn += (side - V.turn) * Math.min(1, dt * 5); V.x = clamp(V.x + V.turn * 330 * dt, -VOYAGE.wide, VOYAGE.wide);
    if (V.turbo > 0) V.turbo -= dt; else V.rest = Math.max(0, V.rest - dt); if (keys.has("boost")) boost(); const goal = VOYAGE.speed * (V.turbo > 0 ? VOYAGE.turbo : 1); V.speed += (goal - V.speed) * Math.min(1, dt * 3); V.at += V.speed * dt; V.wait = Math.max(0, V.wait - dt); V.hit = Math.max(0, V.hit - dt); V.safe = Math.max(0, V.safe - dt);
    if (keys.has("fire")) fire();
    rooming(dt); V.balls.forEach((b) => { b.t += dt / b.long; if (b.t >= 1) land(b); }); V.balls = V.balls.filter((b) => b.t < 1);
    V.list.forEach((o) => {
      if (o.off) return; const z = o.d - V.at; const T = THINGS[o.kind]; o.flash = Math.max(0, (o.flash || 0) - dt);
      if (o.kind === "pirate" && z < 1300 && z > 60) { o.d += V.speed * 0.45 * dt; o.x += Math.sin(t * 0.8 + o.seed) * 40 * dt; o.wait -= dt; o.live = (o.live || 0) + dt; if (o.live > 13) o.d -= V.speed * 0.45 * dt; if (o.wait <= 0 && z > 180) { o.wait = 2.8; V.shots = V.shots || []; V.shots.push({ x: o.x, d: o.d, tx: V.x + V.turn * 60, t: 0, from: o.d - V.at }); play("bonk", 0.25); } }
      if (o.kind === "serpent" && z < 1200) o.x += Math.sin(t * 1.3 + o.seed) * 110 * dt;
      if (z < 26) { o.off = true; const miss = Math.abs(o.x - V.x) > T.w; if (miss) return; if (o.kind === "crate") { V.food += 1; play("chest", 0.5); spray(W / 2, H * 0.68, 14, ["#ffd64a", "#8af0c8"], 120, "star"); } else if (o.kind === "treasure") { const n = Math.round(Army.theirs(plan.isle, plan.tier) * 3 / 10) * 10; V.coins += n; play("treasure", 0.5); word(W / 2, H * 0.6, "+" + say(n)); spray(W / 2, H * 0.68, 22, ["#ffd64a", "#fff"], 150, "star"); } else bump(T.hurt); }
    });
    (V.shots || []).forEach((s) => { s.t += dt / 1.5; if (s.t >= 1) { s.off = true; if (Math.abs(s.tx - V.x) < 62) bump(8); else { spray(W / 2 + (s.tx - V.x) * 1.3, H * 0.72, 12, ["#fff", "#bfeaff"], 110); play("splash", 0.3); } } }); if (V.shots) V.shots = V.shots.filter((s) => !s.off);
    if (V.at >= V.long) arrive();
  }
  function boost() { if (stage !== "sail" || V.turbo > 0 || V.rest > 0) return; V.turbo = 2.6; V.rest = 5; play("dash", 0.7); }
  const DISC = (x, y, r, colour) => { c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function drawSail() {
    const I = ISLES[plan.isle]; const z0 = Z(); const near = clamp(V.at / V.long, 0, 1); const g = c.createLinearGradient(0, 0, 0, z0); g.addColorStop(0, I.sky[0]); g.addColorStop(1, I.sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, z0 + 2);
    DISC(W * 0.76 - V.x * 0.05, z0 * 0.42, 26, "rgba(255,250,214,.95)"); DISC(W * 0.76 - V.x * 0.05, z0 * 0.42, 42, "rgba(255,250,214,.25)");
    for (let i = 0; i < 7; i += 1) { const x = ((i * 173 + t * (4 + i % 3 * 3) - V.x * 0.08) % (W + 260) + W + 260) % (W + 260) - 130; const y = z0 * (0.16 + (i * 37 % 50) / 100); c.fillStyle = "rgba(255,255,255,.8)"; [[-26, 4, 15], [0, -4, 21], [24, 4, 16], [44, 8, 10]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a, y + b, r * (0.7 + i % 3 * 0.2), Math.PI, 0); c.fill(); }); }
    const s = c.createLinearGradient(0, z0, 0, H); s.addColorStop(0, mix(I.sky[1], "#4aa8d8", 0.55)); s.addColorStop(0.25, "#3a94d0"); s.addColorStop(1, "#1a5a9c"); c.fillStyle = s; c.fillRect(0, z0, W, H - z0);
    const k = 0.25 + 1.5 * near ** 2.2; img("i_" + plan.isle, W / 2 - V.x * (0.12 + 0.3 * near), z0 + 6 + 26 * near ** 2, k * H / 480); // it grows and grows
    for (let i = 0; i < 26; i += 1) { const z = 70 + ((i * 97 - V.at) % 1700 + 1700) % 1700; const q = 230 / z; const y = z0 + H * 0.62 * q * 0.72; if (y > H) continue; const wide = 130 * q; c.fillStyle = `rgba(220,246,255,${clamp(0.12 + q * 0.3, 0.1, 0.55)})`; for (let j = -5; j < 6; j += 1) { const x = W / 2 + (j * 210 + (i % 2) * 105 + Math.sin(t + i * 2 + j) * 16 - V.x) * q; if (x > -wide && x < W + wide) c.fillRect(Math.round(x - wide / 2), Math.round(y), Math.round(wide * (0.5 + (i + j & 1) * 0.3)), Math.max(1, Math.round(3.4 * q))); } }
    for (let i = 0; i < 3; i += 1) { const x = ((i * 310 + t * 34) % (W + 120)) - 60; img("s_gull", x, z0 * (0.5 + i * 0.15) + Math.sin(t * 2 + i) * 6 - (V.gulls || 0) * 70, 0.55, 1); }
    [...V.list].filter((o) => !o.off && o.d - V.at > 20 && o.d - V.at < 1900).sort((a, b) => b.d - a.d).forEach((o) => {
      const [x, y, k1, z] = put(o); const im = env.picture("army/s_" + o.kind); if (!im.naturalWidth || x < -200 || x > W + 200) return; const h = im.naturalHeight * k1; const bob = Math.sin(t * 2 + o.seed) * 4 * k1; const fade = clamp((1900 - z) / 300, 0, 1);
      c.fillStyle = `rgba(230,250,255,${0.5 * fade})`; c.beginPath(); c.ellipse(x, y + 2, im.naturalWidth * k1 * 0.52, 7 * k1 + 1, 0, 0, 7); c.fill();
      if (THINGS[o.kind].take) { c.globalAlpha = fade * (0.5 + Math.sin(t * 5) * 0.2); DISC(x, y - h * 0.4, im.naturalWidth * k1 * 0.7, "rgba(255,240,150,.35)"); c.globalAlpha = 1; }
      img("s_" + o.kind, x, y - h * 0.42 + bob, k1, o.kind === "pirate" && o.x > V.x ? -1 : 1, fade, o.flash > 0 ? 0.8 : 0);
      if (o.hp > 1 && z < 1000) { const all = THINGS[o.kind].shots; for (let i = 0; i < all; i += 1) { c.fillStyle = "#2d1b3e"; c.fillRect(x - all * 6 + i * 12, y - h - 14, 11, 8); c.fillStyle = i < o.hp ? "#ff7a8a" : "#6a5a80"; c.fillRect(x - all * 6 + i * 12 + 2, y - h - 12, 7, 4); } }
    });
    (V.shots || []).forEach((s1) => { const z = s1.from * (1 - s1.t) + 60; const q = 230 / Math.max(60, z); const x = W / 2 + (s1.x + (s1.tx - s1.x) * s1.t - V.x) * q; const y = z0 + H * 0.62 * q * 0.5 - Math.sin(s1.t * 3.14) * 90; img("s_ball", x, y, clamp(q * 0.8, 0.2, 1.5)); if (s1.t > 0.25) { const mark = W / 2 + (s1.tx - V.x) * 1.5; c.strokeStyle = "rgba(255,90,90,.8)"; c.lineWidth = 3; c.beginPath(); c.ellipse(mark, H * 0.7, 40 * s1.t, 10 * s1.t, 0, 0, 7); c.stroke(); } });
    V.balls.forEach((b) => { const x = b.x0 + (b.x - b.x0) * b.t; const y = b.y0 + (b.y - b.y0) * b.t - Math.sin(b.t * 3.14) * 40; img("s_ball", x, y, 0.9 - 0.65 * b.t); });
    bitsDraw(); bridge(near);
  }
  // ---------- the control room (the drawing is in bridge.js) ----------
  const Bridge = makeBridge(env.picture); let glassAt = null;
  function room() { // where the glass begins, and the screen behind the bars at the top
    const key = root.clientWidth + "x" + root.clientHeight; if (!glassAt || glassAt.key !== key) { const r = $("voy-top").getBoundingClientRect(); const o = root.getBoundingClientRect(); if (r.width) glassAt = { key, box: [(r.left - o.left - 10) / K, (r.top - o.top - 7) / K, (r.width + 34) / K, (r.height + 12) / K], top: (r.bottom - o.top + 13) / K }; }
    const g = glassAt || { box: null, top: 60 }; return { W, H, K, sharp: Math.min(2, devicePixelRatio || 1), top: g.top, box: g.box, right: 112 / K, skip: Army.state.won[plan.isle] > 0 ? 100 / K : 10 };
  }
  function press(key) {
    const B1 = V.room; const own = BRIDGE.keys.find((k) => k[0] === key); if (stage !== "sail" || !own) return; if (B1.wait[key] > 0) return play("nibble", 0.3); B1.wait[key] = own[3]; play("tick", 0.6);
    const near = V.list.filter((o) => !o.off && o.d - V.at > 0 && o.d - V.at < 1400);
    if (key === "horn") { play("horn", 0.9); V.gulls = 3; near.filter((o) => o.kind === "pirate" || o.kind === "serpent").forEach((o) => { o.wait = 5; o.x += o.x < V.x ? -70 : 70; }); }
    if (key === "sonar") { B1.sonar = 6; play("hum", 1); play("chime", 0.5); }
    if (key === "wiper") { B1.wipe = 2; play("squeak", 0.3); }
    if (key === "light") { B1.light = !B1.light; }
    if (key === "flare") { play("firework", 0.7); V.shots = []; for (let i = 0; i < 4; i += 1) spray(W * (0.25 + i * 0.17), Z() * (0.5 + (i % 2) * 0.25), 22, ["#ffd64a", "#ff8ad0", "#8fe8ff", "#fff"], 190, "star"); }
  }
  function splashGlass(n) { for (let i = 0; i < n && V.room.wet.length < 46; i += 1) V.room.wet.push({ x: any(20, W - 20), y: any(70, H * 0.62), r: any(2.5, 8), v: any(3, 16) }); }
  function rooming(dt) {
    const B1 = V.room; Object.keys(B1.wait).forEach((k) => { B1.wait[k] = Math.max(0, B1.wait[k] - dt); }); B1.sonar = Math.max(0, B1.sonar - dt); B1.wet.forEach((d) => { d.y += d.v * dt; }); if (B1.wipe > 0) { B1.wipe = Math.max(0, B1.wipe - dt); if (B1.wet.length && Math.random() < dt * 60) B1.wet.splice(Math.floor(Math.random() * B1.wet.length), 2); if (!B1.wipe) B1.wet.length = 0; } else if (V.turbo > 0 && Math.random() < dt * 7) splashGlass(1);
    V.gulls = Math.max(0, (V.gulls || 0) - dt); V.kick = Math.max(0, (V.kick || 0) - dt); B1.wet = B1.wet.filter((d) => d.y < H * 0.75);
  }
  function bridge(near) {
    const o = room(); const L = Bridge.layout(o); const mid = W / 2; const B1 = V.room; if (!B1) return;
    if (B1.light) { c.save(); c.globalCompositeOperation = "lighter"; [-1, 1].forEach((d) => { const g = c.createLinearGradient(0, L.y, 0, Z()); g.addColorStop(0, "rgba(255,246,190,.42)"); g.addColorStop(1, "rgba(255,246,190,.05)"); c.fillStyle = g; c.beginPath(); c.moveTo(mid + d * 60, L.y); c.lineTo(mid + d * 60 + 20, L.y); c.lineTo(mid + d * W * 0.2 + W * 0.12 + V.turn * 60, Z()); c.lineTo(mid + d * W * 0.2 - W * 0.12 + V.turn * 60, Z()); c.fill(); }); c.restore(); }
    if (B1.sonar > 0) { const q = (6 - B1.sonar) % 1.5 / 1.5; c.strokeStyle = `rgba(90,255,190,${0.7 * (1 - q)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(mid, L.y - 30, W * 0.7 * (1 - q * 0.8), (L.y - Z()) * (1 - q * 0.8), 0, Math.PI, 0); c.stroke(); V.list.forEach((s) => { const z = s.d - V.at; if (s.off || z < 40 || z > 1900) return; const [x, y, w, h] = box(s); const tone = THINGS[s.kind].take ? "#ffd64a" : THINGS[s.kind].shots ? "#ff7a6a" : "#8fe8ff"; const a = Math.max(12, w + 6); const b1 = Math.max(12, h + 6); c.strokeStyle = tone; c.lineWidth = 2.4; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([p, q1]) => { c.beginPath(); c.moveTo(x + p * a, y + q1 * (b1 - 9)); c.lineTo(x + p * a, y + q1 * b1); c.lineTo(x + p * (a - 9), y + q1 * b1); c.stroke(); }); }); }
    const point = V.gun || aim || [mid, Z() + 40];
    Bridge.bow(c, L, t, V.turn, point, V.kick || 0);
    if (V.turbo > 0 && !env.calm()) { c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2; for (let i = 0; i < 14; i += 1) { const a = i * 0.449 + 0.2; const r = 140 + ((t * 900 + i * 131) % 420); c.beginPath(); c.moveTo(mid + Math.cos(a) * r, Z() + Math.sin(a) * r * 0.6); c.lineTo(mid + Math.cos(a) * (r + 50), Z() + Math.sin(a) * (r + 50) * 0.6); c.stroke(); } }
    if (V.hit > 0) { c.fillStyle = `rgba(255,90,80,${V.hit * 0.35})`; c.fillRect(0, 0, W, H); }
    Bridge.draw(c, { ...o, t, turn: V.turn, speed: V.speed, near, miles: V.long / 400, x: V.x, turbo: V.turbo, state: B1, list: V.list.filter((s) => !s.off && s.d > V.at && s.d - V.at < 1900).map((s) => ({ x: s.x, z: s.d - V.at, take: THINGS[s.kind].take })) });
    if (aim && root.dataset.touch !== "1" && aim[1] < L.y) { c.strokeStyle = "#2d1b3e"; c.lineWidth = 5; c.beginPath(); c.arc(aim[0], aim[1], 13, 0, 7); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 2.4; c.stroke(); DISC(aim[0], aim[1], 2, "#ff7a6a"); }
    $("voy-way").firstElementChild.style.width = near * 100 + "%"; $("voy-goal").style.left = "100%"; const hull = $("voy-hull"); hull.firstElementChild.style.width = V.hull + "%"; hull.classList.toggle("low", V.hull < 35); $("voy-food").textContent = V.food; $("voy-coins").textContent = say(V.coins); $("voy-boost").classList.toggle("wait", V.rest > 0 || V.turbo > 0);
  }

  // ---------- the beach: what now? ----------
  const face = (name) => pic("army/" + name);
  const act = (kind, run, icon, name) => { const b = btn(kind, run, pic("ui/ic_" + icon)); b.setAttribute("aria-label", name); b.title = name; return b; };
  function arrive(again) {
    if (again) { V = null; } if (V && V.coins) env.earn(V.coins); play("fanfare", 0.5); go("land"); const I = ISLES[plan.isle]; const mine = Army.power(); const body = $("voy-card");
    const others = LANDS.filter((k) => k !== plan.isle); const list = el("div", "voy-isles"); others.forEach((k) => { const b = btn("", () => { const st = Army.state.won[k]; plan = Army.plan(k, Math.min(2, st)); play("horn", 0.6); sail(VOYAGE.next); }, face("i_" + k)); b.setAttribute("aria-label", ISLES[k].name); list.append(b); }); list.hidden = true;
    const prize = el("div", "voy-loot", el("p", "", el("i", "coin"), say(Army.spoils(plan.isle, plan.tier, plan))), el("p", "", pic("army/t_crown"), String(Army.crownsFor(plan.isle, plan.tier, plan))), V && V.food ? el("p", "", pic("army/s_crate"), "+" + V.food) : "");
    body.replaceChildren(el("h2", "", I.name, plan.rebel ? pic("ui/ic_mad") : ""), el("div", "voy-face" + (plan.shiny ? " shiny" : ""), face("h_" + plan.isle), prize), Army.odds(mine, plan.power),
      el("div", "voy-go", act("main", () => attack(), "swords", "Invade"), act("", () => { list.hidden = !list.hidden; play("tick", 0.4); }, "ship", "Sail on"), act("", close, "home", "Go home")), list);
    body.querySelector("button").focus({ preventScroll: true });
  }

  // ---------- the battle ----------
  function attack() {
    const S = Army.state; const units = {}; Object.keys(ARMY.units).forEach((u) => { if (S.n[u]) units[u] = { n: S.n[u], power: S.n[u] * Army.strong(u) }; });
    B = makeSiege({ units, hp: Army.buff("hp"), hit: Army.buff("hit"), pace: Army.buff("pace"), spell: Army.buff("spell"), caps: S.team.map((k) => [k, S.cap[k]]), isle: plan.isle, power: plan.power, shiny: plan.shiny, hull: V ? 0.8 + V.hull / 500 : 1, food: V ? Math.min(10, V.food) : 0 });
    B.S.auto = wantAuto; B.cam = 0; B.free = 0; B.shots = []; B.fx = []; bits = []; words = []; bg = null; go("siege"); play("horn", 0.6); buttons();
  }
  function buttons() {
    const S = Army.state; $("voy-units").replaceChildren(...B.kinds.map((u) => { const m = B.S.my[u]; const b = btn("voy-unit", () => { if (B.drop(u)) play("count", 0.4); else play("nibble", 0.4); }, face("u_" + u + "0"), el("b", "", String(m.left)), el("i", "", String(m.cost))); b.dataset.unit = u; b.setAttribute("aria-label", ARMY.units[u].name); return b; }));
    $("voy-spells").replaceChildren(...B.S.spells.map((s, i) => { const b = btn("voy-spell", () => { if (!B.cast(i)) play("nibble", 0.3); }, pic("army/p_" + s.key), el("b", "")); b.setAttribute("aria-label", ARMY.captains[s.key].spell); b.title = ARMY.captains[s.key].spell; return b; }));
    $("voy-auto").setAttribute("aria-pressed", B.S.auto); $("voy-hold").setAttribute("aria-pressed", false); $("voy-fast").setAttribute("aria-pressed", fast); $("voy-pal").hidden = !(env.online() && Army.allies.size); $("voy-gun").hidden = $("voy-potion").hidden = true;
  }
  function paintSiege() {
    const S = B.S; $("voy-points").firstElementChild.style.width = S.points / SIEGE.purse * 100 + "%"; $("voy-points").lastElementChild.textContent = Math.floor(S.points);
    [...$("voy-units").children].forEach((b) => { const m = S.my[b.dataset.unit]; b.children[1].textContent = m.left; b.classList.toggle("off", !m.left || S.points < m.cost); b.classList.toggle("none", !m.left); });
    [...$("voy-spells").children].forEach((b, i) => { const s = S.spells[i]; b.classList.toggle("off", s.cd > 0); b.children[1].textContent = s.cd > 0 ? Math.ceil(s.cd) : ""; });
    const boss = S.hero && S.hero.hp > 0; $("voy-gun").hidden = !boss || !env.gun(); $("voy-potion").hidden = !boss || !env.potions(); $("voy-potion").lastElementChild.textContent = env.potions();
    $("voy-left").textContent = Math.floor(Math.max(0, SIEGE.limit - S.t) / 60) + ":" + String(Math.floor(Math.max(0, SIEGE.limit - S.t) % 60)).padStart(2, "0");
  }
  const LOW = () => fieldTop() + 372; const fieldTop = () => (H - VOYAGE.field) * 0.42; const depth = (q) => LOW() - 34 + (q.boss ? 0.5 : q.y) * 74; const tall = (q) => (q.fly || q.kind === "plane" ? (q.kind === "plane" ? 118 : 34) : 0);
  const spot = (q) => [q.x, depth(q) - tall(q) - 26 * (q.boss ? 1.8 : 1)];
  function news() {
    B.S.ev.splice(0).forEach(([what, a, b]) => {
      if (what === "shot") { const [x, y] = a.sea ? [a.x, LOW() - 50] : spot(a); const end = b.x !== undefined && b.kind ? spot(b) : [b.x, LOW() - 60]; const far = Math.abs(end[0] - x); if (far > 90 || a.burst) B.shots.push({ x, y, x2: end[0], y2: end[1], t: 0, long: clamp(far / 900, 0.12, 0.7), arc: a.burst ? 60 + far * 0.12 : 8, kind: a.kind === "rocket" ? "rocket" : a.kind === "bubble" ? "bubble" : a.sea ? "ball" : a.kind === "plane" ? "bomb" : "dot", colour: a.mine ? "#8fe8ff" : ISLES[plan.isle].land[0], burst: a.burst }); else B.fx.push({ kind: "hit", x: (x + end[0]) / 2 + (a.mine ? 10 : -10), y: end[1] + any(-12, 12), r: a.boss ? 46 : any(17, 25), seed: any(0, 6), t: 0, long: 0.24 }); if (Math.random() < 0.12) play(far > 90 ? "shoot" : "bonk", 0.12); }
      if (what === "tower") { const end = spot(b); B.shots.push({ x: a.x, y: LOW() - 130, x2: end[0], y2: end[1], t: 0, long: 0.45, arc: 30, kind: "ball", burst: 60 }); }
      if (what === "nap") { const [x, y] = spot(a); B.fx.push({ kind: "dust", x, y: y + 24, r: 30, t: 0, long: 0.45 }); if (a.look && !a.sea) for (let i = 0; i < a.look.n; i += 1) { const [px, py] = a.look.place(i); B.fx.push({ kind: "soul", name: a.look.base + "0", x: px, y: py - a.look.lift, k: a.look.k, face: a.look.face, seed: any(0, 6), t: 0, long: 1.15 }); } if (Math.random() < 0.6) play("pop", 0.3); }
      if (what === "drop") B.fx.push({ kind: "dust", x: a.x, y: depth(a), r: 26, t: 0, long: 0.4 });
      if (what === "push" && !a.boss) B.fx.push({ kind: "dust", x: a.x, y: depth(a), r: 18, t: 0, long: 0.35 });
      if (what === "boss") { B.fx.push({ kind: "wave", x: a.x, y: LOW() + 10, r: 900, t: 0, long: 1.1 }, { kind: "ring", x: a.x, y: LOW(), r: 260, t: 0, long: 0.8, colour: "#ffe27a" }); play(B.S.shiny ? "warp" : "roar", 0.5); }
      if (what === "hero") { const [x, y] = spot(a); spray(x, y, 60, ["#ffd64a", "#fff", "#ff8ad0", "#8fe8ff"], 240, "star"); B.fx.push({ kind: "soul", name: "h_" + plan.isle, x: a.x, y: y + 60, k: 1.2, face: -1, seed: 1, t: 0, long: 1.8 }, { kind: "ring", x, y: LOW(), r: 260, t: 0, long: 0.8, colour: "#ffe27a" }); play("treasure", 0.6); }
      if (what === "zap") { const [x, y] = spot(a); B.fx.push({ what: "zap", x, y, t: 0, long: 0.7 }, { kind: "boom", x, y, r: 110, t: 0, long: 0.7 }); play("laser", 0.6); play("boom", 0.6); }
      if (what === "help") { play("fanfare", 0.6); }
      if (what === "magic") { B.fx.push({ what: a.what, mine: a.mine, x: a.x, t: 0, long: { boom: 0.8, rain: 1.3, heal: 1, freeze: 1.2, rage: 1 }[a.what] }); play({ boom: "boom", rain: "warp", heal: "chime", freeze: "freeze", rage: "horn" }[a.what] || "chime", 0.5); }
      if (what === "over") { if (a === "late") result(a); else { B.end = { how: a, t: 0 }; $("voy-big").textContent = ""; big = 0; } }
    });
  }
  function fighting(dt) {
    const n = fast ? 2 : 1; for (let i = 0; i < n && !B.S.over; i += 1) B.step(dt); news(); if (!B || stage !== "siege") return;
    if (B.end) { B.end.t += dt; const x = B.end.how === "won" ? SIEGE.fort + 40 : SIEGE.camp - 10; B.free = 0; if ((B.end.next = (B.end.next || 0) - dt) <= 0) { B.end.next = 0.16; B.fx.push({ kind: "boom", x: x + any(-80, 80), y: LOW() - any(10, 150), r: any(26, 56), t: 0, long: 0.5 }); play("pop", 0.4); } if (B.end.t > 2.1) { result(B.end.how); return; } }
    B.shots.forEach((s) => { s.t += dt * n / s.long; if (s.t >= 1 && !s.burst) B.fx.push({ kind: "hit", x: s.x2, y: s.y2, r: any(11, 16), seed: any(0, 6), t: 0, long: 0.2 }); if (s.t >= 1 && s.burst) { spray(s.x2, s.y2, 10, ["#ffd64a", "#ff9a4a", "#fff"], 120); B.fx.push({ kind: "boom", x: s.x2, y: s.y2, t: 0, long: 0.42, r: s.burst * 0.5 }, { kind: "ring", x: s.x2, y: s.y2 + 24, t: 0, long: 0.5, r: s.burst, colour: "#ffe9b0" }); if (Math.random() < 0.3) play("pop", 0.25); } }); B.shots = B.shots.filter((s) => s.t < 1); B.fx.forEach((f) => { f.t += dt / f.long; }); B.fx = B.fx.filter((f) => f.t < 1);
    const mine = Math.max(SIEGE.camp, ...B.S.list.filter((q) => q.mine && !q.sea).map((q) => q.x)); const them = Math.min(SIEGE.fort, ...B.S.list.filter((q) => !q.mine).map((q) => q.x)); if (B.free > 0 && !drag) B.free -= dt; const goal = B.end ? clamp((B.end.how === "won" ? SIEGE.fort : SIEGE.camp) - W / 2, -40, Math.max(-40, SIEGE.long - W)) : clamp(((mine + Math.min(them, mine + W * 0.7)) / 2) - W / 2, -40, SIEGE.long - W); if (B.free <= 0) B.cam += (goal - B.cam) * Math.min(1, dt * (B.end ? 5 : 1.6)); if (keys.has("l")) { B.cam -= 500 * dt; B.free = 2; } if (keys.has("r")) { B.cam += 500 * dt; B.free = 2; } B.cam = clamp(B.cam, -40, Math.max(-40, SIEGE.long - W)); paintSiege();
  }
  function backdrop() { // painted once: sky, hills, beach and grass
    const I = ISLES[plan.isle]; const pad = 60; const wide = SIEGE.long + pad * 2; bg = document.createElement("canvas"); bg.width = wide; bg.height = Math.ceil(H); bg.at = H; const p = bg.getContext("2d"); let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; const top = LOW() - 96; p.imageSmoothingEnabled = false; far = document.createElement("canvas"); far.width = 1500; far.height = Math.ceil(top + 6); const f = far.getContext("2d"); f.imageSmoothingEnabled = false;
    [[I.land[2], 74, 0.35, 0.012], [I.land[2], 44, 0.65, 0.02]].forEach(([colour, high, alpha, w1], j) => { f.globalAlpha = alpha; f.fillStyle = colour; f.beginPath(); f.moveTo(0, top + 6); for (let x = 0; x <= 1500; x += 6) f.lineTo(x, top - high * (0.55 + 0.45 * Math.sin(x * w1 + j * 2) * Math.cos(x * w1 * 0.37))); f.lineTo(1500, top + 6); f.fill(); }); f.globalAlpha = 1;
    const isle = env.picture("army/i_" + plan.isle); if (isle.naturalWidth) [420, 900].forEach((x, i) => f.drawImage(isle, x, top - 142 * (0.9 + i * 0.2) + 10, 300 * (0.9 + i * 0.2), 150 * (0.9 + i * 0.2)));
    p.fillStyle = I.land[0]; p.fillRect(0, top, wide, H); p.fillStyle = I.land[1]; for (let i = 0; i < 520; i += 1) { const y = top + 6 + rnd() ** 1.3 * (H - top); const s = 1 + (y - top) / 130; p.fillRect(Math.round(rnd() * wide), Math.round(y), Math.round(6 * s), Math.round(2 * s)); } p.fillStyle = I.land[2]; for (let i = 0; i < 150; i += 1) { const y = top + 8 + rnd() * (H - top); const x = Math.round(rnd() * wide); [[0, 5], [3, 8], [6, 5]].forEach(([a, h]) => p.fillRect(x + a, Math.round(y) - h, 2, h)); }
    p.fillStyle = I.land[1]; p.beginPath(); p.moveTo(170, LOW() - 30); for (let x = 170; x < wide; x += 20) p.lineTo(x, LOW() - 26 + Math.sin(x * 0.012) * 8); for (let x = wide; x > 170; x -= 20) p.lineTo(x, LOW() + 48 + Math.sin(x * 0.01) * 8); p.fill();
    const flowers = ["#fff", "#ffd64a", "#ff9ac4", "#8fe8ff"]; for (let i = 0; i < 90; i += 1) { const y = top + 6 + rnd() * (H - top); if (Math.abs(y - LOW() - 10) < 44) continue; const x = Math.round(rnd() * wide); p.fillStyle = flowers[i % 4]; p.fillRect(x - 2, Math.round(y), 5, 2); p.fillRect(x, Math.round(y) - 2, 2, 5); }
    p.fillStyle = "#f3dfa2"; p.beginPath(); p.moveTo(0, top); p.lineTo(pad + 120, top); for (let y = top; y <= H; y += 8) p.lineTo(pad + 128 + Math.sin(y * 0.03) * 16, y); p.lineTo(0, H); p.fill(); p.fillStyle = "#3a94d0"; p.beginPath(); p.moveTo(0, top); p.lineTo(pad + 58, top); for (let y = top; y <= H; y += 8) p.lineTo(pad + 66 + Math.sin(y * 0.04) * 12, y); p.lineTo(0, H); p.fill();
  }
  function glow(x, y, r, colour, a) { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${colour},${a})`); g.addColorStop(1, `rgba(${colour},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const mood = (q) => (!B.S.over || B.S.over === "late" || B.S.over === "left" ? 0 : (B.S.over === "won") === Boolean(q.mine) ? 1 : -1);
  const ICY = "rgba(150,230,255,.6)";
  function drawSiege() {
    if (!bg || bg.at !== H || (!bg.done && env.picture("army/i_" + plan.isle).naturalWidth)) { backdrop(); bg.done = Boolean(env.picture("army/i_" + plan.isle).naturalWidth); } const S = B.S; const low = LOW(); const I = ISLES[plan.isle]; const top = low - 96; c.imageSmoothingEnabled = true;
    const sky = c.createLinearGradient(0, 0, 0, top); sky.addColorStop(0, I.sky[0]); sky.addColorStop(1, I.sky[1]); c.fillStyle = sky; c.fillRect(0, 0, W, top + 4); // sky, clouds and hills move slower than the ground
    for (let i = 0; i < 7; i += 1) { const wide = W + 320; const x = (((i * 211 + t * (5 + i % 3 * 3) - B.cam * 0.12) % wide) + wide) % wide - 160; const y = top * (0.18 + (i * 43 % 50) / 100); const k = 0.7 + i % 3 * 0.25; c.fillStyle = "rgba(255,255,255,.72)"; c.beginPath(); [[-28, 0, 15], [0, -8, 22], [26, -2, 17], [48, 3, 10]].forEach(([p, q, r]) => { c.moveTo(x + p * k + r * k, y + q * k); c.arc(x + p * k, y + q * k, r * k, 0, 7); }); c.rect(x - 38 * k, y, 92 * k, 13 * k); c.fill(); }
    c.drawImage(far, -((B.cam + 40) * 0.32) % 1500, 0); if (1500 - (B.cam + 40) * 0.32 < W) c.drawImage(far, 1500 - (B.cam + 40) * 0.32, 0); c.save(); c.translate(-B.cam, 0); c.drawImage(bg, -60, 0);
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 3; c.beginPath(); for (let y = low - 96; y <= H; y += 8) c.lineTo(10 + 60 + Math.sin(y * 0.04) * 12 + Math.sin(t * 1.6) * 5, y); c.stroke();
    const bar = (x, y, w, part, colour, slow) => { c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - w / 2 - 2.5, y - 2.5, w + 5, 10, 5); c.fill(); c.fillStyle = "#6a5a80"; c.beginPath(); c.roundRect(x - w / 2, y, w, 5, 2.5); c.fill(); if (slow > part) { c.fillStyle = "#fff2c0"; c.beginPath(); c.roundRect(x - w / 2, y, w * clamp(slow, 0, 1), 5, 2.5); c.fill(); } c.fillStyle = colour; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(1, w * clamp(part, 0, 1)), 5, 2.5); c.fill(); };
    const wall = (o) => { const now = o.hp / o.top; o.seen = o.seen === undefined ? now : Math.max(now, o.seen - 0.004); o.was = o.was === undefined ? o.hp : o.was; if (o.hp < o.was) o.wob = 1; o.was = o.hp; o.wob = Math.max(0, (o.wob || 0) - 0.07); return now; };
    const fort = wall(S.fort); const camp = wall(S.camp); const fall = (how) => (B.end && B.end.how === how ? Math.min(1, B.end.t / 1.9) : 0); const f1 = fall("won"); const f2 = fall("lost");
    img("u_ship0", 0, low - 26 + Math.sin(t * 1.5) * 3, 0.9); Fight.body(c, "f_" + plan.isle, SIEGE.fort + 40, low + 14 + f1 * 34, { k: 1.12, sx: 1 + S.fort.wob * 0.035 + f1 * 0.16, sy: 1 - S.fort.wob * 0.05 - f1 * 0.62, rot: f1 * 0.16, flash: S.fort.wob * 0.35, alpha: 1 - f1 ** 4 });
    c.save(); c.translate(SIEGE.camp - 34, low + 6); c.rotate(-f2 * 1.3 + S.camp.wob * 0.06); c.fillStyle = "#2d1b3e"; c.fillRect(-2, -110, 5, 110); c.fillStyle = "#4a8cf0"; c.beginPath(); c.moveTo(3, -110); for (let i = 0; i <= 8; i += 1) c.lineTo(3 + i * 5.6, -110 + i * 1.6 + Math.sin(t * 5 + i * 0.7) * i * 0.5); for (let i = 8; i >= 0; i -= 1) c.lineTo(3 + i * 5.6, -80 - i * 1.6 + Math.sin(t * 5 + i * 0.7) * i * 0.5); c.fill(); c.restore();
    if (!f2) bar(SIEGE.camp - 16, low - 124, 90, camp, "#5ac8ff", S.camp.seen); if (!f1) bar(SIEGE.fort + 40, low - 232, 130, fort, "#ff7a8a", S.fort.seen);
    S.spells.slice(0, 1).forEach((s) => { const cheer = B.end && B.end.how === "won"; Fight.body(c, "c_" + s.key, SIEGE.camp + 24, low + 6 - (cheer ? Math.abs(Math.sin(t * 7)) * 22 : 0), { k: 0.72, sy: 1 + Math.sin(t * 3) * 0.02 }); });
    [...S.list].sort((a, b) => depth(a) - depth(b)).forEach((q) => {
      const side = q.mine ? 0 : 1; const cold = S.cold[side] > 0; const y = depth(q); const face1 = q.mine ? 1 : -1; const lift = tall(q) + (q.fly || q.kind === "plane" ? Math.sin(t * 3 + q.id) * 5 : 0); const age = S.t - q.born; const pop = age < 0.35 ? Math.max(0.05, Fight.back(age / 0.35)) : 1; const jump = age < 0.35 && q.mine ? Math.sin(age / 0.35 * Math.PI) * 26 : 0; const flash = q.hurt > 0 ? q.hurt / 0.16 * 0.75 : 0;
      if (q.sea) { const kick = q.act > 0 ? q.act / 0.3 : 0; Fight.body(c, "u_ship" + (kick ? 1 : 0), q.x - kick * 8, low - 10 + (q.id % 3) * 24 + Math.sin(t * 1.7 + q.id) * 3, { k: 0.8 * pop, rot: -kick * 0.05 + Math.sin(t * 1.3 + q.id) * 0.02 }); if (q.act > 0.27) B.fx.push({ kind: "smoke", x: q.x + 60, y: low - 74, r: 16, t: 0, long: 0.5 }); return; }
      const shade = (x, r) => { const a = 1 - Math.min(0.55, lift / 220); c.fillStyle = `rgba(30,16,50,${0.24 * a})`; c.beginPath(); c.ellipse(x, y + 1, r * a, r * 0.24 * a, 0, 0, 7); c.fill(); };
      if (q.boss) {
        const p = Fight.pose(q, t, 0, cold, mood(q)); const x = q.x + p.go * face1 * 1.5; const k = (S.shiny ? 1.4 : 1.2) * pop; shade(q.x, 46);
        if (S.shiny) { c.save(); c.globalCompositeOperation = "lighter"; glow(x, y - 60, 125, "255,210,90", 0.75 + Math.sin(t * 5) * 0.15); c.globalAlpha = 0.5; c.fillStyle = "#ffe9a0"; for (let i = 0; i < 8; i += 1) { const a = t * 0.5 + i * 0.785; c.beginPath(); c.moveTo(x, y - 60); c.lineTo(x + Math.cos(a) * 150, y - 60 + Math.sin(a) * 150); c.lineTo(x + Math.cos(a + 0.16) * 150, y - 60 + Math.sin(a + 0.16) * 150); c.globalAlpha = 0.13; c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 9; i += 1) { const a = t * 1.3 + i * 0.7; Fight.star(c, x + Math.cos(a) * 72, y - 60 + Math.sin(a * 1.4) * 58, 6 + Math.sin(t * 6 + i) * 3, t + i, ["#fff", "#ffd64a", "#ff9ad8"][i % 3]); } c.restore(); }
        Fight.body(c, "h_" + plan.isle, x, y - lift - p.up, { k, face: face1, rot: p.rot, sx: p.sx, sy: p.sy, flash: flash || (S.shiny ? 0.12 + Math.sin(t * 7) * 0.1 : 0) }); if (cold) { c.fillStyle = ICY; c.beginPath(); c.roundRect(x - 44, y - lift - 124, 88, 128, 12); c.fill(); } bar(q.x, y - lift - (S.shiny ? 166 : 144), 84, q.hp / q.top, S.shiny ? "#ffd64a" : "#ff7a8a", q.slow = Math.max(q.hp / q.top, (q.slow || 1) - 0.006)); q.last = [q.x, y - lift]; return;
      }
      const n = Math.max(1, Math.ceil(q.pack * q.hp / q.top)); const base = q.mine ? "u_" + q.kind : q.kind; const k = q.kind === "rocket" || q.kind === "plane" ? 0.8 : q.pack < 3 ? 0.95 : 0.66; const place = (i) => [q.x + (((i * 17) % 38) - 16) * (q.pack > 1 ? 1.15 : 0), y + (i % 3) * 9 - 9];
      if (q.show !== null) for (let i = n; i < q.show; i += 1) { const [px, py] = place(i); B.fx.push({ kind: "soul", name: base + "0", x: px, y: py - lift, k, face: face1, seed: any(0, 6), t: 0, long: 1.15 }); } q.show = n; q.look = { base, k, face: face1, lift, place, n };
      for (const i of [0, 3, 1, 4, 2, 5]) { if (i >= n) continue; const [px, py] = place(i); const p = Fight.pose(q, t, i, cold, mood(q)); shade(px, 17 * k + 5); Fight.body(c, base + p.frame, px + p.go * face1, py - lift - p.up - jump, { k: k * pop, face: face1, rot: p.rot, sx: p.sx, sy: p.sy, flash }); if (cold) { c.fillStyle = ICY; c.beginPath(); c.roundRect(px - 18 * k - 4, py - lift - 54 * k, 44 * k, 58 * k, 6); c.fill(); } }
      if (S.rage[side] > 0) { c.globalAlpha = 0.55 + Math.sin(t * 14 + q.id) * 0.3; c.fillStyle = q.mine ? "#8fe8ff" : "#ff8a8a"; for (let i = 0; i < 3; i += 1) { const u = (t * 2 + i * 0.33 + q.id * 0.1) % 1; c.fillRect(q.x - 24 + i * 22, y - lift - 20 - u * 60, 3, 13); } c.globalAlpha = 1; } if (q.hp < q.top) bar(q.x, y - lift - 72, 36, q.hp / q.top, q.pal ? "#c88aff" : q.mine ? "#5ac8ff" : "#ff9a6a");
    });
    B.shots.forEach((s) => Fight.shot(c, s));
    B.fx.forEach((f) => {
      if (f.kind) { Fight.effect(c, f, t); return; } const a = 1 - f.t; c.save();
      if (f.what === "boom") { Fight.effect(c, { kind: "boom", x: f.x, y: low - 20, r: 120, t: f.t }, t); Fight.effect(c, { kind: "ring", x: f.x, y: low + 10, r: 200, t: f.t, colour: "#ffe27a" }, t); }
      if (f.what === "rain") for (let i = 0; i < 24; i += 1) { const x = B.cam + ((i * 137) % 100) / 100 * W; const u = f.t * 1.5 - (i % 7) * 0.09; const y = u * low; if (y > 0 && y < low + 20) { c.strokeStyle = "rgba(255,240,170,.5)"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(x + 14, y - 46); c.lineTo(x, y); c.stroke(); Fight.star(c, x, y, 12, t * 5 + i, i % 2 ? "#ffd64a" : "#fff", "#2d1b3e"); } }
      if (f.what === "heal") S.list.filter((q) => q.mine === f.mine && !q.sea).forEach((q) => { c.globalAlpha = a; const y = depth(q) - tall(q) - 40 - Fight.ease(f.t) * 46; const s = Fight.back(Math.min(1, f.t * 3)); c.fillStyle = "#2d1b3e"; c.fillRect(q.x - 5 * s, y - 11 * s, 10 * s, 22 * s); c.fillRect(q.x - 11 * s, y - 5 * s, 22 * s, 10 * s); c.fillStyle = "#8af0a8"; c.fillRect(q.x - 3 * s, y - 9 * s, 6 * s, 18 * s); c.fillRect(q.x - 9 * s, y - 3 * s, 18 * s, 6 * s); });
      if (f.what === "freeze") { c.globalAlpha = a * 0.35; c.fillStyle = "#a8ecff"; c.fillRect(B.cam, 0, W, H); } if (f.what === "rage") { c.globalAlpha = a * 0.22; c.fillStyle = f.mine ? "#5ac8ff" : "#ff6a6a"; c.fillRect(B.cam, 0, W, H); }
      if (f.what === "zap") { c.globalAlpha = a; c.globalCompositeOperation = "lighter"; c.strokeStyle = "#ff8a4a"; c.lineWidth = 26 * a; c.beginPath(); c.moveTo(B.cam, low - 90); c.lineTo(f.x, f.y); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 9 * a; c.stroke(); glow(f.x, f.y, 150, "255,220,120", a); } c.restore();
    });
    bitsDraw(); c.restore(); c.imageSmoothingEnabled = false;
    const mw = Math.min(260, W * 0.44); const mx = W / 2 - mw / 2; const my1 = Math.max(12, 14 / K); c.fillStyle = "#2d1b3e"; c.fillRect(mx - 4, my1, mw + 8, 16); c.fillStyle = "#6fb050"; c.fillRect(mx, my1 + 4, mw, 8); const at = (x) => mx + x / SIEGE.long * mw; S.list.forEach((q) => { c.fillStyle = q.boss ? "#ffd64a" : q.mine ? "#3f7af0" : "#ff5a6a"; const s = q.boss ? 8 : 5; c.fillRect(at(Math.max(0, q.x)) - s / 2, my1 + 8 - s / 2, s, s); }); c.strokeStyle = "#fff"; c.lineWidth = 2; c.strokeRect(at(Math.max(0, B.cam)), my1 + 1, Math.min(mw, W / SIEGE.long * mw), 14);
  }
  function bitsDraw() { bits.forEach((b) => { c.globalAlpha = clamp(b.life * 2, 0, 1); c.fillStyle = b.c; if (b.kind === "star") { c.save(); c.translate(b.x, b.y); AURA_BITS.star(c, b.s); c.restore(); } else c.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s); }); words.forEach((w) => { c.globalAlpha = clamp(w.life * 2, 0, 1); c.font = w.size + "px Havoc, monospace"; c.textAlign = "center"; c.lineWidth = 6; c.lineJoin = "round"; c.strokeStyle = "#2d1b3e"; c.strokeText(w.text, w.x, w.y); c.fillStyle = w.colour; c.fillText(w.text, w.x, w.y); }); c.globalAlpha = 1; }

  // ---------- afterwards ----------
  function result(how) {
    const won = how === "won"; const got = Army.settle(plan.isle, plan.tier, won, B.S.fallen, { rebel: plan.rebel, shiny: plan.shiny }); const I = ISLES[plan.isle]; B.S.over = B.S.over || how; go("end"); $("voy-big").textContent = ""; big = 0; play(won ? "win" : "lost", 0.8); if (won) { play("party", 0.5); for (let i = 0; i < 5; i += 1) spray(B.cam + W * (0.15 + i * 0.17), LOW() - 170, 24, ["#ffd64a", "#ff8ad0", "#8fe8ff", "#8af0a8"], 220, "star"); }
    const rows = el("div", "voy-loot"); if (won) rows.append(el("p", "", el("i", "coin"), "+" + say(got.pay)), el("p", "", pic("army/t_crown"), "+" + got.crowns)); if (won && (got.first || plan.rebel)) rows.append(el("p", "", pic("army/t_mine"), pic("army/" + plan.isle + "0")));
    const naps = el("div", "voy-naps"); Object.entries(got.gone).forEach(([u, n]) => naps.append(el("span", "", pic("army/u_" + u + "0"), "-" + n)));
    const more = won && got.first && plan.tier < 2; $("voy-card").replaceChildren(el("h2", "", won ? "You won!" : how === "left" ? I.name : "So close!"), el("div", "voy-face" + (plan.shiny && won ? " shiny" : ""), pic("army/" + (won ? "c_" + Army.state.team[0] : "h_" + plan.isle)), el("div", "", rows, naps)), el("div", "voy-go", act("main", close, "home", "Sail home"), act("", () => { plan = Army.plan(plan.isle, more ? plan.tier + 1 : Math.min(plan.tier, Army.state.won[plan.isle])); if (!Object.values(Army.state.n).some(Boolean)) { env.tip("Train some soldiers first."); return close(); } arrive(true); }, more ? "swords" : "again", more ? "A harder battle" : "Again")));
  }

  // ---------- every picture ----------
  function tick(now) {
    if (root.hidden) return; requestAnimationFrame(tick); const dt = Math.min(0.05, Math.max(0, (now - before) / 1000)); before = now; t += dt; const cw = root.clientWidth; const ch = root.clientHeight; if (!cw || !ch) return;
    K = stage === "sail" || (stage === "land" && V) ? Math.min(ch / VOYAGE.top, Math.max(cw / 640, 0.62 * ch / VOYAGE.top)) : Math.min(ch / VOYAGE.field, cw / 520); const sharp = Math.min(2, devicePixelRatio || 1); const pw = Math.round(cw * sharp); const ph = Math.round(ch * sharp); if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; } W = cw / K; H = ch / K; c.setTransform(K * sharp, 0, 0, K * sharp, 0, 0); c.imageSmoothingEnabled = false;
    bits.forEach((b) => { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 220 * dt; }); bits = bits.filter((b) => b.life > 0); words.forEach((w) => { w.life -= dt; w.y -= 26 * dt; }); words = words.filter((w) => w.life > 0); if (big > 0 && (big -= dt) <= 0) $("voy-big").textContent = "";
    if (stage === "sail") sailing(dt); else if (stage === "siege") fighting(dt); else if (stage === "end" && B) { B.fx.forEach((f) => { f.t += dt / f.long; }); B.fx = B.fx.filter((f) => f.t < 1); B.shots = []; } if (V && (stage === "sail" || stage === "land")) drawSail(); else if (B) drawSiege();
  }

  // ---------- hands ----------
  const at = (event) => { const r = canvas.getBoundingClientRect(); return [(event.clientX - r.left) / K, (event.clientY - r.top) / K]; };
  canvas.addEventListener("pointerdown", (event) => {
    root.dataset.touch = event.pointerType === "mouse" ? "0" : "1"; const p = at(event); canvas.setPointerCapture?.(event.pointerId);
    if (stage === "sail") { const L = Bridge.at; const key = Bridge.hit(p[0], p[1]); if (key) { press(key); return; } if (p[1] > (L ? L.y - 6 : H * 0.7)) wheel = { id: event.pointerId, x: event.clientX, dx: 0 }; else { aim = p; fire(p); drag = { id: event.pointerId }; } } else if (stage === "siege") drag = { id: event.pointerId, x: event.clientX, cam: B.cam };
  });
  canvas.addEventListener("pointermove", (event) => { if (wheel && wheel.id === event.pointerId) { wheel.dx = event.clientX - wheel.x; return; } if (stage === "sail" && (event.pointerType === "mouse" || (drag && drag.id === event.pointerId))) aim = at(event); if (stage === "siege" && drag && drag.id === event.pointerId) { B.cam = clamp(drag.cam - (event.clientX - drag.x) / K, -40, Math.max(-40, SIEGE.long - W)); B.free = 3; } });
  ["pointerup", "pointercancel"].forEach((name) => canvas.addEventListener(name, (event) => { if (wheel && wheel.id === event.pointerId) wheel = null; if (drag && drag.id === event.pointerId) drag = null; }));
  const MOVES = { KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r", KeyW: "boost", ArrowUp: "boost", ShiftLeft: "boost", ShiftRight: "boost", KeyJ: "fire", Space: "fire" };
  addEventListener("keydown", (event) => { if (root.hidden || event.ctrlKey || event.metaKey || event.altKey) return; if (event.key === "Escape") { event.preventDefault(); return leave(); } if (stage === "sail" && /^Digit[1-5]$/.test(event.code)) return press(BRIDGE.keys[Number(event.code[5]) - 1][0]); if (stage === "siege" && /^Digit[1-9]$/.test(event.code)) { const b = [...$("voy-units").children, ...$("voy-spells").children][Number(event.code[5]) - 1]; b?.click(); return; } if (MOVES[event.code] && (stage === "sail" || stage === "siege")) { event.preventDefault(); keys.add(MOVES[event.code]); } });
  addEventListener("keyup", (event) => keys.delete(MOVES[event.code])); addEventListener("blur", () => { keys.clear(); wheel = drag = null; });
  $("voy-leave").addEventListener("click", leave); $("voy-skip").addEventListener("click", () => { if (stage === "sail") V.at = V.long; }); $("voy-boost").addEventListener("pointerdown", (event) => { event.preventDefault(); boost(); });
  $("voy-fire").addEventListener("pointerdown", (event) => { event.preventDefault(); keys.add("fire"); }); ["pointerup", "pointercancel", "pointerleave"].forEach((name) => $("voy-fire").addEventListener(name, () => keys.delete("fire")));
  const flip = (id, act) => $(id).addEventListener("click", () => { if (stage !== "siege") return; $(id).setAttribute("aria-pressed", act()); play("tick", 0.4); });
  flip("voy-auto", () => (wantAuto = B.S.auto = !B.S.auto)); flip("voy-hold", () => (B.S.hold = !B.S.hold)); flip("voy-fast", () => (fast = !fast));
  $("voy-gun").addEventListener("click", () => { if (stage === "siege") B.zap(); }); $("voy-potion").addEventListener("click", () => { if (stage === "siege" && env.potions() && B.S.hero && B.S.hero.hp > 0) { env.drink(); B.zap(); } });
  $("voy-pal").addEventListener("click", () => { if (stage !== "siege") return; const best = [...Army.allies].sort((a, b) => b[1] - a[1])[0]; if (best && B.help(best[1])) { env.send({ k: "army", a: "help", to: best[0] }); $("voy-pal").hidden = true; } });
  return { start, close, get open() { return !root.hidden; }, get stage() { return stage; }, get V() { return V; }, get B() { return B; }, press, get plan() { return plan; }, set plan(p) { plan = p; }, attack, arrive, fire };
}
