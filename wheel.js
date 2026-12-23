// The lucky wheel in town. Every spin costs the same, the chances are written on the
// wheel's own window, and the dragon is sure to come by the 100th spin. After that the
// star whale is the one that is sure.
const WHEEL = {
  price: 100,
  sure: 100, // the dragon (and then the whale) comes at the latest on this spin
  again: 1000, // coins for a dragon when you already have one
};
// chance: out of 100, all together 100. Each one has its own slice, the two animals sit across from each other.
const PRIZES = {
  dragon: { name: "Sky dragon", chance: 1, icon: "dragon/icon", colour: "#2d1b6e" },
  whale: { name: "Star whale", chance: 1, icon: "dragon/whale_icon", colour: "#1b3a8e" },
  jackpot: { name: "Jackpot", chance: 1, icon: "ui/chest_gold", colour: "#ff5e78", coins: 500, text: "500" },
  coins250: { name: "250 coins", chance: 3, icon: "ui/coin", colour: "#b276d4", coins: 250, text: "250" },
  gems: { name: "5 gems", chance: 5, icon: "space/gem", colour: "#5cced4", text: "5" },
  pearls: { name: "5 pearls", chance: 5, icon: "sea/pearl", colour: "#6a8cf0", text: "5" },
  crazy: { name: "Crazy weapon", chance: 8, icon: "ui/crazy_duck", colour: "#ff9a4a" },
  coins100: { name: "100 coins", chance: 10, icon: "ui/coin", colour: "#6fdc6a", coins: 100, text: "100" },
  potion: { name: "Potion", chance: 12, icon: "ui/potion", colour: "#ff8fb0" },
  fruit: { name: "Fruit", chance: 12, icon: "ui/fruit_peach", colour: "#ffd64a" },
  coins50: { name: "50 coins", chance: 18, icon: "ui/coin", colour: "#4cbcaa", coins: 50, text: "50" },
  coins20: { name: "20 coins", chance: 24, icon: "ui/coin", colour: "#f2e6d2", coins: 20, text: "20" },
};
const SLICES = ["dragon", "coins20", "fruit", "coins50", "crazy", "coins100", "whale", "potion", "gems", "pearls", "jackpot", "coins250"];

// since: spins since the last sure prize (goal). Gives back a prize.
function spinPrize(since, random = Math.random, goal = "dragon") {
  if (since + 1 >= WHEEL.sure) return goal;
  let left = random() * 100;
  for (const [key, { chance }] of Object.entries(PRIZES)) if ((left -= chance) < 0) return key;
  return "coins20";
}

function makeWheel(env) {
  const $ = (id) => document.getElementById(id);
  const { picture, play, calm } = env;
  const TAU = Math.PI * 2;
  let turn = 0; // of the wheel
  let spin = null;
  let looping = false;
  let results = [];
  let stage = null; // the big scene: { kind, t, done }
  const since = () => { const v = Number(env.store("spins")); return Number.isInteger(v) && v >= 0 && v < WHEEL.sure ? v : 0; };

  const goal = () => (env.has("dragon") && !env.has("whale") ? "whale" : "dragon"); // who is sure to come next
  // ---------- the window with the wheel ----------
  function paint() {
    const left = WHEEL.sure - since();
    $("wheel-purse").lastElementChild.textContent = env.coins().toLocaleString("en");
    const who = PRIZES[goal()].name;
    $("wheel-sure").textContent = env.has("dragon") && env.has("whale") ? "Both are yours! Another one pays " + WHEEL.again.toLocaleString("en") + " coins." : left === 1 ? who + " comes on the next spin!" : who + " for sure within " + left + " spins";
    $("wheel-luck").firstElementChild.style.width = since() / WHEEL.sure * 100 + "%";
    [["wheel-one", 1], ["wheel-ten", 10]].forEach(([id, many]) => {
      $(id).disabled = Boolean(spin);
      $(id).classList.toggle("poor", env.coins() < WHEEL.price * many);
    });
  }
  function show() {
    results = [];
    $("wheel-got").replaceChildren();
    $("wheel-odds").replaceChildren(...Object.values(PRIZES).map(({ name, chance }) => { const row = document.createElement("li"); const pct = document.createElement("b"); pct.textContent = chance + "%"; row.append(name, pct); return row; }));
    env.panel("wheel");
    paint();
    load();
    if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(frame); }
  }
  const load = () => { Object.values(PRIZES).forEach(({ icon }) => picture(icon)); ["jade_head0", "jade_head1", "jade_body", "jade_leg", "jade_tail", "jade_wing", "whale0", "whale1", "whale2", "whale0_s", "whale1_s", "whale2_s", "orb", "puff0", "puff1", "puff2"].forEach((name) => picture("dragon/" + name)); };

  function pull(many) {
    if (spin) return;
    if (!env.pay(WHEEL.price * many)) return;
    const had = { dragon: env.has("dragon"), whale: env.has("whale") };
    results = [];
    for (let i = 0; i < many; i += 1) { // yours at once, even if you close the window now
      const next = goal();
      const key = spinPrize(since(), Math.random, next);
      env.store("spins", key === next ? 0 : since() + 1);
      results.push({ key, ...env.give(key) });
    }
    const fresh = results.filter(({ key }) => had[key] === false).map(({ key }) => key);
    const rarest = (fresh.length && results.find(({ key }) => key === fresh[0])) || results.reduce((a, b) => (PRIZES[b.key].chance < PRIZES[a.key].chance ? b : a));
    const spots = SLICES.map((key, i) => (key === rarest.key ? i : -1)).filter((i) => i >= 0);
    const i = spots[Math.floor(Math.random() * spots.length)];
    const goal = -i / SLICES.length * TAU + (Math.random() - 0.5) * TAU / SLICES.length * 0.7;
    const from = ((turn % TAU) + TAU) % TAU;
    spin = { from, to: goal + TAU * 6, t: 0, length: calm() ? 0.4 : fresh.length ? 5 : 3.6, slice: 0, reveal: [...new Set(fresh)] };
    $("wheel-got").replaceChildren();
    play("reel");
    paint();
  }
  function stop() {
    const { reveal } = spin;
    turn = spin.to;
    spin = null;
    paint();
    if (reveal.length) { env.panel(""); scene("reveal", null, reveal); return; }
    showResults();
  }
  function showResults() {
    const rare = results.some(({ key }) => PRIZES[key].chance <= 5);
    play(rare ? "win" : "treasure", 0.7);
    $("wheel-got").replaceChildren(...results.map(({ key, icon, text }, i) => {
      const chip = document.createElement("li");
      const pic = document.createElement("img");
      const words = document.createElement("span");
      pic.src = "art/" + icon + ".png";
      pic.alt = PRIZES[key].name;
      words.textContent = text;
      chip.className = PRIZES[key].chance <= 1 ? "top" : PRIZES[key].chance <= 5 ? "rare" : "";
      chip.style.animationDelay = i * 0.06 + "s";
      chip.append(pic, words);
      return chip;
    }));
  }
  $("wheel-one").addEventListener("click", () => pull(1));
  $("wheel-ten").addEventListener("click", () => pull(10));
  $("wheel-view").addEventListener("click", () => { if (spin) spin.t = Math.max(spin.t, spin.length - 0.5); else pull(1); });

  let last = 0;
  function frame(now) {
    if ($("wheel").hidden) {
      looping = false;
      if (spin) { turn = spin.to; const { reveal } = spin; spin = null; if (reveal.length) scene("reveal", null, reveal); } // closed while it was turning
      return;
    }
    requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0));
    last = now;
    if (spin) {
      spin.t += dt;
      const k = Math.min(1, spin.t / spin.length);
      turn = spin.from + (spin.to - spin.from) * (1 - (1 - k) ** 3.4);
      const slice = Math.floor(turn / TAU * SLICES.length);
      if (slice !== spin.slice) { spin.slice = slice; spin.kick = 1; play("tick", 0.6); }
      spin.kick = Math.max(0, (spin.kick || 0) - dt * 9);
      if (k >= 1) stop();
    }
    drawWheel(now / 1000);
  }
  function drawWheel(t) {
    const board = $("wheel-view");
    const pen = board.getContext("2d");
    const size = board.width;
    const m = size / 2;
    const r = m - 26;
    if (calm()) t = 0;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, size, size);
    pen.imageSmoothingEnabled = false;
    const disc = (radius, colour) => { pen.fillStyle = colour; pen.beginPath(); pen.arc(m, m, radius, 0, TAU); pen.fill(); };
    disc(m - 3, "#2d1b3e"); disc(m - 7, "#d88a2c"); disc(m - 10, "#ffc83e"); disc(r + 5, "#2d1b3e");
    pen.save();
    pen.translate(m, m);
    pen.rotate(turn);
    SLICES.forEach((key, i) => {
      const { colour, icon, text } = PRIZES[key];
      const half = Math.PI / SLICES.length;
      pen.save();
      pen.rotate(i / SLICES.length * TAU);
      pen.beginPath(); pen.moveTo(0, 0); pen.arc(0, 0, r, -Math.PI / 2 - half, -Math.PI / 2 + half); pen.closePath();
      pen.fillStyle = colour; pen.fill();
      if (key === "dragon" || key === "whale") {
        const glow = pen.createRadialGradient(0, -r * 0.66, 4, 0, -r * 0.66, r * 0.5);
        glow.addColorStop(0, `rgba(255,226,120,${0.75 + Math.sin(t * 5) * 0.25})`); glow.addColorStop(1, "rgba(255,226,120,0)");
        pen.fillStyle = glow; pen.fill();
      }
      pen.fillStyle = "rgba(255,255,255,.22)"; pen.beginPath(); pen.arc(0, 0, r, -Math.PI / 2 - half, -Math.PI / 2 + half); pen.arc(0, 0, r - 9, -Math.PI / 2 + half, -Math.PI / 2 - half, true); pen.fill();
      pen.strokeStyle = "#2d1b3e"; pen.lineWidth = 3;
      pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(Math.sin(-half) * r, -Math.cos(half) * r); pen.stroke();
      const image = picture(icon);
      if (image.complete && image.naturalWidth) {
        const big = key === "dragon" || key === "whale" ? 76 : 46;
        const k = big / Math.max(image.naturalWidth, image.naturalHeight);
        pen.drawImage(image, -image.naturalWidth * k / 2, -r * (text ? 0.93 : 0.72) - (text ? 0 : image.naturalHeight * k / 2), image.naturalWidth * k, image.naturalHeight * k);
      }
      if (text) {
        pen.font = "19px Havoc, sans-serif"; pen.textAlign = "center";
        pen.lineWidth = 5; pen.lineJoin = "round"; pen.strokeStyle = "#2d1b3e"; pen.strokeText(text, 0, -r * 0.44);
        pen.fillStyle = "#fff"; pen.fillText(text, 0, -r * 0.44);
      }
      pen.restore();
    });
    pen.restore();
    disc(34, "#2d1b3e"); disc(30, "#d88a2c"); disc(27, "#ffc83e");
    const orb = picture("dragon/orb");
    if (orb.complete && orb.naturalWidth) pen.drawImage(orb, m - 22, m - 22, 44, 44);
    for (let i = 0; i < 24; i += 1) { // the lamps on the rim
      const a = i / 24 * TAU;
      const on = spin ? (i + Math.floor(t * 16)) % 3 === 0 : (i + Math.floor(t * 2.5)) % 2 === 0;
      const x = m + Math.cos(a) * (m - 14); const y = m + Math.sin(a) * (m - 14);
      if (on) { pen.fillStyle = "rgba(255,246,190,.45)"; pen.beginPath(); pen.arc(x, y, 9, 0, TAU); pen.fill(); }
      pen.fillStyle = on ? "#fffbe0" : "#c8642c"; pen.beginPath(); pen.arc(x, y, 4.5, 0, TAU); pen.fill();
    }
    pen.save(); // the pointer bends as it ticks
    pen.translate(m, 10); pen.rotate(-(spin?.kick || 0) * 0.35);
    pen.fillStyle = "#2d1b3e"; pen.beginPath(); pen.moveTo(-20, -8); pen.lineTo(20, -8); pen.lineTo(0, 40); pen.fill();
    pen.fillStyle = "#ff5e78"; pen.beginPath(); pen.moveTo(-14, -4); pen.lineTo(14, -4); pen.lineTo(0, 31); pen.fill();
    pen.fillStyle = "#ffb0c0"; pen.fillRect(-9, -3, 9, 4);
    pen.restore();
  }

  // ---------- the big scenes: a dragon appears, and the ride up to its world ----------
  const canvas = $("dragon-view");
  const c = canvas.getContext("2d");
  const rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const END = 7.4; // when the dragon has settled
  function scene(kind, middle, who = ["dragon"]) {
    env.opened();
    load();
    stage = { kind, t: 0, middle, said: new Set(), who: who[0], more: who.slice(1) };
    if (kind === "reveal") { $("dragon-name").textContent = PRIZES[stage.who].name; $("dragon-say").textContent = stage.who === "whale" ? "It swam down from the stars to be with you. Ride it, and it fights and heals beside you!" : "It chose you. It's yours to ride!"; }
    $("dragon").hidden = false;
    $("dragon-end").hidden = true;
    $("dragon-skip").hidden = kind !== "reveal";
    if (kind === "reveal" && calm()) stage.t = END;
    lastScene = performance.now();
    requestAnimationFrame(play1);
    if (kind === "reveal") $("dragon-skip").focus();
  }
  function close() {
    stage = null;
    $("dragon").hidden = true;
    env.closed();
  }
  $("dragon-skip").addEventListener("click", () => { if (stage && stage.t < END) { stage.t = END; ["warp", "boom", "roar1", "roar2"].forEach((name) => stage.said.add(name)); } });
  const another = () => { const more = stage?.more || []; if (more.length) scene("reveal", null, more); return more.length; }; // both in one go!
  $("dragon-ride").addEventListener("click", () => { if (another()) return; stage = null; $("dragon-end").hidden = true; env.ride(); });
  $("dragon-later").addEventListener("click", () => { if (another()) return; close(); if (results.length > 1) { show2(); } });
  function show2() { const keep = results; show(); results = keep; showResults(); }
  const once = (name, at, action) => { if (stage.t >= at && !stage.said.has(name)) { stage.said.add(name); action(); } };

  let lastScene = 0;
  function play1(now) {
    if (!stage) return;
    requestAnimationFrame(play1);
    const dt = Math.max(0, Math.min(0.05, (now - lastScene) / 1000 || 0));
    lastScene = now;
    stage.t += dt;
    const box = canvas.getBoundingClientRect();
    const k = Math.max(1, Math.min(box.width / 300, box.height / 280));
    const w = Math.round(box.width / k);
    const h = Math.round(box.height / k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.imageSmoothingEnabled = false;
    if (stage.kind === "soar") soarScene(w, h, stage.t); else if (stage.who === "whale") whaleScene(w, h, stage.t); else revealScene(w, h, stage.t);
  }
  function heaven(w, h, k) { // k: 0 night to 1 the golden end
    const air = c.createLinearGradient(0, 0, 0, h);
    air.addColorStop(0, k > 0.5 ? "#1a1250" : "#0c0a2a"); air.addColorStop(0.55, k > 0.5 ? "#5a2c94" : "#241a58"); air.addColorStop(1, k > 0.5 ? "#d8609c" : "#3e2a78");
    c.fillStyle = air; c.fillRect(0, 0, w, h);
  }
  function stars(w, h, t, fall) {
    for (let i = 0; i < 70; i += 1) {
      const deep = 0.3 + rnd(i + 500) * 0.7;
      const y = (rnd(i + 90) * h + fall * deep) % h;
      c.fillStyle = `rgba(255,250,220,${0.35 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`;
      c.fillRect(Math.round(rnd(i) * w), Math.round(y), 1 + (i % 9 === 0), fall && deep > 0.7 ? 4 : 1 + (i % 9 === 0));
    }
  }
  function puffs(w, h, fall, near, alpha) {
    for (let i = 0; i < (near ? 5 : 9); i += 1) {
      const image = picture("dragon/puff" + i % 3);
      if (!image.complete || !image.naturalWidth) continue;
      const deep = near ? 1.5 : 0.7 + rnd(i + 30) * 0.4;
      const tall = h + 200;
      const y = ((rnd(i + 11 + near * 40) * tall + fall * deep) % tall) - 100;
      const left = i % 2 ? rnd(i + near * 9) * w * (near ? 0.1 : 0.32) - (near ? 190 : 60) : w - rnd(i + 3 + near * 9) * w * (near ? 0.1 : 0.32) - (near ? 40 : 90);
      c.globalAlpha = alpha;
      c.drawImage(image, Math.round(left), Math.round(y), image.naturalWidth * deep, image.naturalHeight * deep);
    }
    c.globalAlpha = 1;
  }
  function rays(cx, cy, size, t, alpha) {
    c.save();
    c.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      const a = i / 16 * TAU + t * 0.18;
      c.fillStyle = `rgba(${i % 2 ? "255,226,130" : "150,255,226"},${alpha * (0.13 + 0.06 * Math.sin(t * 2 + i))})`;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.1) * size, Math.sin(a - 0.1) * size); c.lineTo(Math.cos(a + 0.1) * size, Math.sin(a + 0.1) * size); c.fill();
    }
    c.restore();
  }
  function glow(x, y, r, colour, alpha) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${colour},${alpha})`); g.addColorStop(1, `rgba(${colour},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function twinkle(x, y, r, colour) { c.fillStyle = colour; c.fillRect(Math.round(x - r), Math.round(y), r * 2 + 1, 1); c.fillRect(Math.round(x), Math.round(y - r), 1, r * 2 + 1); c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
  function white(w, h, alpha) { if (alpha > 0) { c.fillStyle = `rgba(255,252,236,${Math.min(1, alpha)})`; c.fillRect(0, 0, w, h); } }
  function bolt(w, h, seed) {
    c.strokeStyle = "#e8fbff"; c.lineWidth = 2; c.beginPath();
    let x = w * (0.15 + rnd(seed) * 0.7);
    c.moveTo(x, 0);
    for (let i = 1; i < 9; i += 1) { x += (rnd(seed + i) - 0.5) * 46; c.lineTo(x, i / 8 * h * 0.75); }
    c.stroke();
  }

  function revealScene(w, h, t) {
    const cx = w / 2;
    const wide = Math.min(w * 0.34, 170);
    heaven(w, h, t > 6.2 ? 1 : 0);
    if (t < 2.2) { // 1. starlight gathers into a golden pearl
      once("warp", 0.05, () => play("warp", 0.8));
      stars(w, h, t, 0);
      const cy = h * 0.52;
      const k = ease(t / 1.7);
      for (let i = 0; i < 70; i += 1) {
        const at = (t * (0.45 + rnd(i) * 0.5) + rnd(i + 40)) % 1;
        const a = rnd(i + 80) * TAU + at * 3.4;
        const r = (1 - at) ** 1.4 * Math.max(w, h) * 0.6;
        c.fillStyle = ["#ffe27a", "#8ffce0", "#ff9ad0", "#fff"][i % 4];
        c.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2);
      }
      glow(cx, cy, 30 + k * 90, "255,220,120", 0.3 + k * 0.5);
      const orb = picture("dragon/orb");
      const size = Math.round((14 + k * 46) * (1 + Math.sin(t * 14) * 0.05 * k));
      const shake = t > 1.4 ? Math.sin(t * 60) * 2 : 0;
      if (orb.complete && orb.naturalWidth) c.drawImage(orb, Math.round(cx - size / 2 + shake), Math.round(cy - size / 2), size, size);
      for (let i = 0; i < 6; i += 1) twinkle(cx + Math.cos(t * 2 + i) * size, cy + Math.sin(t * 2.6 + i * 2) * size, 3, "#fff");
      white(w, h, (t - 1.95) * 4);
      return;
    }
    if (t < 6.2) { // 2. a pillar of light, and the dragon swirls up around it
      once("boom", 2.2, () => { play("boom"); play("gong", 0.8); });
      once("roar1", 3.2, () => play("roar", 0.9));
      const u = t - 2.2;
      const fall = u * 260;
      stars(w, h, t, fall);
      puffs(w, h, fall, 0, 0.55);
      const flash = [2.9, 3.9, 4.9].findIndex((at) => t > at && t < at + 0.16);
      if (flash >= 0) { bolt(w, h, 7 + flash * 13); white(w, h, 0.12); }
      const beam = Math.min(1, u * 2.4) * (20 + Math.sin(t * 9) * 3);
      const path = (v) => ({ x: cx + Math.sin(v * 5.4) * wide * Math.min(1, 0.45 + Math.max(0, v) * 0.2), y: h * 1.25 - v * h * 0.42, z: Math.cos(v * 5.4) });
      const look = { path, u: u * 1.05, step: 0.008, n: 72, size: Math.min(0.95, h / 330) };
      drawWyrm(c, picture, { ...look, side: -1 });
      for (const [r, colour] of [[2.4, "rgba(150,255,226,.16)"], [1.5, "rgba(255,226,130,.3)"], [0.7, "rgba(255,252,230,.85)"]]) { c.fillStyle = colour; c.fillRect(Math.round(cx - beam * r), 0, Math.round(beam * r * 2), h); }
      for (let i = 0; i < 5; i += 1) { // rings of light climb the pillar
        const y = h - ((t * 190 + i * h / 5) % (h * 1.1));
        c.strokeStyle = i % 2 ? "rgba(255,226,130,.8)" : "rgba(143,252,224,.8)"; c.lineWidth = 2;
        c.beginPath(); c.ellipse(cx, y, 40 + i * 7, 9 + i, 0, 0, TAU); c.stroke();
      }
      const rings = drawWyrm(c, picture, { ...look, side: 1, wide: t > 3.2 && t < 4.3 });
      rings.forEach((p, i) => { if (i % 3 === 0) twinkle(p.x + (rnd(i + Math.floor(t * 9)) - 0.5) * 60, p.y + (rnd(i + 7 + Math.floor(t * 9)) - 0.5) * 50, 2, ["#ffe27a", "#8ffce0", "#fff"][i % 3]); });
      puffs(w, h, fall, 1, 0.8);
      white(w, h, 1 - u * 2.5);
      return;
    }
    const u = t - 6.2;
    if (u < 1.2) { // 3. it dives at you and roars
      once("roar2", 6.35, () => play("roar"));
      stars(w, h, t, u * 500);
      const k = ease(u / 0.95);
      const image = picture("dragon/jade_head1");
      const size = (0.15 + k * k * 4.2) * Math.min(1, h / 280);
      rays(cx, h * 0.5, w, t * 4, 1.5);
      const shake = k > 0.6 ? Math.sin(t * 80) * 4 : 0;
      if (image.complete && image.naturalWidth) c.drawImage(image, Math.round(cx - image.naturalWidth * size * 0.6 + shake), Math.round(h * 0.52 - image.naturalHeight * size * 0.55), image.naturalWidth * size, image.naturalHeight * size);
      white(w, h, (u - 0.85) * 4);
      return;
    }
    // 4. there it is, coiled around you
    once("win", END, () => { play("win"); play("treasure", 0.7); });
    const cy = h * (w > h ? 0.33 : 0.36);
    const v = calm() ? 1.1 : t * 0.85;
    stars(w, h, t, 0);
    rays(cx, cy, Math.max(w, h), t, 1.4);
    glow(cx, cy, Math.min(w, h) * 0.6, "255,226,140", 0.5);
    const path = (q) => ({ x: cx + Math.sin(q) * Math.min(w * 0.36, 190), y: cy + Math.sin(q * 2) * h * 0.17, z: Math.cos(q) * 0.7 });
    const look = { path, u: v, step: 0.02, n: 66, size: Math.min(0.8, h / 380, w / 340) };
    drawWyrm(c, picture, look);
    const bob = calm() ? 0 : Math.sin(t * 2.4) * 3;
    glow(cx, cy, 60, "255,250,220", 0.75);
    env.hero(c, cx, Math.round(cy + 36 + bob), t);
    puffs(w, h, t * 4, 1, 0.65);
    for (let i = 0; i < 26; i += 1) {
      const at = (t * (0.1 + rnd(i) * 0.12) + rnd(i + 60)) % 1;
      const x = rnd(i + 20) * w + Math.sin(t + i) * 12;
      if (i % 3) { c.fillStyle = ["#ffe27a", "#8ffce0", "#ff9ad0"][i % 3]; c.fillRect(Math.round(x), Math.round(at * h), 3, 3); } else twinkle(x, h - at * h, 3, "#fff");
    }
    white(w, h, 1 - (t - END) * 2.2);
    if (t > END + 0.3 && $("dragon-end").hidden) {
      $("dragon-end").hidden = false;
      $("dragon-skip").hidden = true;
      $("dragon-ride").focus();
    }
  }

  // The star whale: stars rain into a sea of clouds, it leaps through a ring of light,
  // swims past the window, and settles with you on its back.
  function whaleScene(w, h, t) {
    const cx = w / 2; const sea = h * 0.78;
    const air = c.createLinearGradient(0, 0, 0, h);
    air.addColorStop(0, "#080a2c"); air.addColorStop(0.5, "#1c2c78"); air.addColorStop(1, "#5a6ad8"); c.fillStyle = air; c.fillRect(0, 0, w, h);
    stars(w, h, t, t < 6.2 ? t * 14 : 0);
    for (let k = 0; k < 3; k += 1) { // northern lights
      c.fillStyle = ["rgba(110,255,220,.13)", "rgba(255,130,220,.12)", "rgba(255,226,130,.1)"][k];
      c.beginPath(); c.moveTo(0, 0);
      for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, h * (0.18 + k * 0.1) + Math.sin(x / 60 + t * (0.7 + k * 0.3) + k * 2) * h * 0.09);
      c.lineTo(w, 0); c.fill();
    }
    const waves = (front) => { for (let row = front ? 2 : 0; row < (front ? 5 : 2); row += 1) { c.fillStyle = ["#6f86ec", "#8aa2f6", "#a8bcff", "#c8d6ff", "#eef2ff"][row]; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 10; x += 10) c.lineTo(x, sea + row * h * 0.045 + Math.sin(x / (26 + row * 5) + t * (1.4 - row * 0.2) + row) * (5 + row)); c.lineTo(w, h); c.fill(); } };
    const size = Math.min(w / 330, h / 260, 1.5);
    if (t < 2.4) { // 1. falling stars wake the sea
      once("warp", 0.05, () => play("warp", 0.7)); once("chime", 1.2, () => play("chime"));
      waves(false);
      for (let i = 0; i < 26; i += 1) {
        const at = (t * 0.6 + rnd(i)) % 1; const x = cx + (rnd(i + 9) - 0.5) * w * (1.1 - at * 0.9); const y = at * sea;
        c.fillStyle = "rgba(255,240,170,.35)"; for (let q = 1; q < 6; q += 1) c.fillRect(Math.round(x + (x - cx) * 0.02 * q), Math.round(y - q * 6), 2, 5);
        twinkle(x, y, 3, ["#ffe27a", "#8ffce0", "#fff"][i % 3]);
      }
      glow(cx, sea, 40 + t * 70, "170,255,240", 0.25 + t * 0.25); waves(true); white(w, h, (t - 2.2) * 4); return;
    }
    if (t < 4.6) { // 2. the great leap
      once("boom", 2.42, () => { play("boom", 0.7); play("gong", 0.5); }); once("roar1", 2.7, () => play("whalesong")); once("splash", 4.1, () => play("splash"));
      const u = (t - 2.4) / 2.2; waves(false);
      rays(cx, h * 0.4, w, t * 2, 1.1);
      c.strokeStyle = "rgba(255,226,130,.85)"; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, h * 0.36, 66 * size, 74 * size, 0, Math.PI, TAU * 0.999); c.stroke();
      const x = cx + (u - 0.5) * w * 0.95; const y = sea + 40 - Math.sin(u * Math.PI) * h * 0.56;
      for (let i = 0; i < 26; i += 1) { const v = u - i * 0.013; if (v < 0) break; const px = cx + (v - 0.5) * w * 0.95; const py = sea + 60 - Math.sin(v * Math.PI) * h * 0.56; c.fillStyle = `hsla(${(i * 22 + t * 90) % 360},100%,76%,${0.7 - i * 0.025})`; c.beginPath(); c.arc(px, py, 15 * size * (1 - i / 34), 0, TAU); c.fill(); }
      drawStarWhale(c, picture, x, y, 1, t, { size: size * 0.85, big: true, tilt: (u - 0.5) * 1.5 });
      for (let i = 0; i < 40; i += 1) { const side = i % 2 ? -0.42 : 0.42; const from = i % 2 ? 0 : 0.8; const v = u - from; if (v < 0 || v > 0.6) continue; const a = -Math.PI * (0.2 + rnd(i) * 0.6); const f = (0.4 + rnd(i + 3)) * 330 * v; c.fillStyle = i % 3 ? "#eef2ff" : "#ffe27a"; c.fillRect(Math.round(cx + side * w * 0.95 + Math.cos(a) * f), Math.round(sea + Math.sin(a) * f + v * v * 460), 4, 4); }
      waves(true); c.strokeStyle = "rgba(255,246,200,.9)"; c.lineWidth = 3; white(w, h, 1 - (t - 2.4) * 3); return;
    }
    if (t < 6.4) { // 3. it swims right past you, singing
      once("roar2", 4.7, () => play("whalesong")); const u = (t - 4.6) / 1.8;
      const near = size * 2.7; drawStarWhale(c, picture, -w * 0.4 + u * w * 1.5, h * 0.36 + Math.sin(u * 5) * 10, 1, t, { size: near, big: true, tilt: -0.05 });
      for (let i = 0; i < 24; i += 1) { const at = (u * 1.4 + rnd(i)) % 1; twinkle(rnd(i + 5) * w, h - at * h, 3, ["#ffe27a", "#8ffce0", "#ff9ad0"][i % 3]); }
      white(w, h, 1 - (t - 4.6) * 3); white(w, h, (t - 6.1) * 4); return;
    }
    // 4. and there you are, on its back
    once("win", END, () => { play("win"); play("treasure", 0.7); });
    const cy = h * (w > h ? 0.36 : 0.4); const bob = calm() ? 0 : Math.sin(t * 2) * 5;
    rays(cx, cy, Math.max(w, h), t, 1.2); glow(cx, cy, Math.min(w, h) * 0.6, "170,240,255", 0.45); waves(false);
    drawStarWhale(c, picture, cx, cy + bob, 1, calm() ? 0 : t, { size: Math.max(0.8, size * 0.9), big: true });
    env.rider(c, cx, cy + bob + 2, 1);
    for (let i = 0; i < 16; i += 1) { const at = (t * 0.7 + i / 16) % 1; const a = (i % 2 ? 1 : -1) * (0.2 + rnd(i) * 0.5); const x = cx + 52 * size + Math.sin(a) * at * 70; const y = cy - 26 * size + bob - Math.sin(at * 2.4) * 74; c.fillStyle = `hsl(${(i * 40 + t * 80) % 360},100%,80%)`; c.fillRect(Math.round(x), Math.round(y), 4, 4); } // a fountain of light
    waves(true);
    white(w, h, 1 - (t - 6.4) * 2.2);
    if (t > END + 0.3 && $("dragon-end").hidden) { $("dragon-end").hidden = false; $("dragon-skip").hidden = true; $("dragon-ride").focus(); }
  }

  const SOAR = 3;
  function soarScene(w, h, t) { // up through the clouds
    once("rise", 0.02, () => { play("dash"); play("warp", 0.4); });
    once("roar", 0.5, () => play("roar", 0.6));
    const cx = w / 2;
    const k = Math.min(1, t / SOAR);
    const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * ease(k * 1.2))).join();
    const air = c.createLinearGradient(0, 0, 0, h);
    air.addColorStop(0, `rgb(${mix([110, 196, 236], [58, 40, 130])})`); air.addColorStop(1, `rgb(${mix([206, 244, 240], [250, 150, 176])})`);
    c.fillStyle = air; c.fillRect(0, 0, w, h);
    const fall = t * 520;
    if (k > 0.5) { c.globalAlpha = k * 2 - 1; stars(w, h, t, fall * 0.4); c.globalAlpha = 1; }
    puffs(w, h, fall, 0, 0.75);
    for (let i = 0; i < 16; i += 1) { c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(Math.round(rnd(i) * w), Math.round((rnd(i + 5) * h + fall * 2) % h), 1, 26); }
    const lift = (1 - ease(t / 0.7)) * h * 0.9 - ease((t - SOAR + 0.7) / 0.7) * h * 1.2;
    if (env.riding() === "skywhale") { const x = cx + Math.sin(t * 2) * 20; const y = h * 0.42 + lift; drawStarWhale(c, picture, x, y, 1, t, { size: Math.min(1, h / 340), big: true, tilt: -0.35 }); env.rider(c, x - 6, y + 4, 1); } else {
    const points = drawWyrm(c, picture, { u: t, step: 0.02, n: 28, size: Math.min(0.9, h / 320),
      path: (q) => ({ x: cx + Math.sin(q * 3.4) * Math.min(80, w * 0.2), y: h * 0.4 + (t - q) * 170 + lift, z: 0 }) });
    const seat = points[5];
    env.rider(c, seat.x, seat.y, points[4].x < points[6].x ? -1 : 1);
    }
    puffs(w, h, fall, 1, 0.9);
    if (t > SOAR - 0.25 && stage.middle) { const go = stage.middle; stage.middle = null; go(); }
    white(w, h, (t - SOAR + 0.6) * 1.8);
    if (t > SOAR) close();
  }

  return {
    show, scene, load,
    soar: (middle) => (calm() ? (env.opened(), middle(), env.closed()) : scene("soar", middle)),
    get open() { return Boolean(stage) || !$("dragon").hidden; },
    get state() { return { spin, stage, results, since: since() }; }, set time(v) { if (stage) stage.t = v; },
  };
}
