// The forge: make what you wear stronger with coins, from +1 to +10.
// A try can fail, then nothing is lost but the coins, and the next try is luckier. It never counts in the arena.
const REFINE = {
  most: 10,
  price: [300, 600, 1200, 2500, 5000, 9000, 15000, 25000, 40000, 60000],
  luck: [1, 1, 1, 1, 0.85, 0.75, 0.65, 0.55, 0.45, 0.35], luckier: 0.15,
  slots: {
    weapon: { name: "weapon", gives: 0.08, how: (k) => "+" + Math.round(k * 100) + "% damage" },
    outfit: { name: "outfit", gives: 0.03, how: (k) => "you take " + Math.round(k * 100) + "% less damage" },
    guard: { name: "battle pet", gives: 0.1, how: (k) => "+" + Math.round(k * 100) + "% battle pet damage" },
    wings: { name: "wings", gives: 0.03, how: (k) => "you fly " + Math.round(k * 100) + "% faster" },
    jewel: { name: "jewellery", gives: 0.05, how: (k) => "+" + Math.round(k * 100) + "% coins from monsters" },
  },
  glow: [[3, "120,220,255"], [5, "190,130,255"], [7, "255,170,60"], [9, "255,90,130"]], // from this level on it shines
};

// env: worn(slot) -> key or "", nameOf(slot, key), icon(slot, key), figure(c, x, y, scale, t), store, tip, play, party()
function makeRefine(env) {
  let kept = {};
  try { kept = JSON.parse(env.store("refine") || "{}") || {}; } catch (e) {}
  const S = {}; // "slot:key" -> [level, failed tries]
  Object.entries(kept).forEach(([id, v]) => { if (Array.isArray(v) && Object.hasOwn(REFINE.slots, id.split(":")[0]) && v.every((n) => Number.isInteger(n) && n >= 0)) S[id] = [Math.min(REFINE.most, v[0]), Math.min(20, v[1] || 0)]; });
  const id = (slot) => { const key = env.worn(slot); return key ? slot + ":" + key : ""; };
  const levelOf = (slot) => (S[id(slot)] || [0])[0];
  const bonus = (slot) => levelOf(slot) * REFINE.slots[slot].gives;
  const chance = (slot) => { const [lv, bad] = S[id(slot)] || [0, 0]; return Math.min(1, (REFINE.luck[lv] || 0) + bad * REFINE.luckier); };
  const colour = (lv) => REFINE.glow.reduce((is, [from, rgb]) => (lv >= from ? rgb : is), "");
  let flash = null; let clock = 0;
  const shops = { refine: { name: "Forge", get goods() { return Object.fromEntries(Object.keys(REFINE.slots).filter((slot) => env.worn(slot)).map((slot) => [slot, { get name() { return env.nameOf(slot, env.worn(slot)) + (levelOf(slot) ? " +" + levelOf(slot) : ""); }, price: REFINE.price[Math.min(REFINE.most - 1, levelOf(slot))] }])); },
    icon: (slot) => env.icon(slot, env.worn(slot)), short: "coins to refine this.",
    noteOf(slot) { const { how, gives } = REFINE.slots[slot]; const lv = levelOf(slot); return lv >= REFINE.most ? "+10, perfect: " + how(lv * gives) + "!" : (lv ? "Now " + how(lv * gives) + ". " : "") + "Next " + how((lv + 1) * gives) + ". Works " + Math.round(chance(slot) * 100) + "% of the time."; },
    stop: (slot) => (levelOf(slot) >= REFINE.most ? "It can't get any better than this!" : ""),
    buy(slot) {
      const key = id(slot); const [lv, bad] = S[key] || [0, 0]; const good = Math.random() < chance(slot);
      S[key] = good ? [lv + 1, 0] : [lv, bad + 1];
      env.store("refine", JSON.stringify(S)); flash = { good, at: clock };
      env.play("hammer");
      setTimeout(() => { env.play(good ? "win" : "lost", good ? 0.7 : 0.5); if (good) { env.party(); env.tip(env.nameOf(slot, env.worn(slot)) + " is now +" + (lv + 1) + "!"); } else env.tip("So close! Nothing is lost, and the next try is luckier."); }, 420);
    } } };
  // The glow around somebody whose weapon is +3 or more. Friends see it too.
  function draw(c, lv, x, y, t, face = 1) {
    const rgb = colour(lv); if (!rgb) return;
    const wx = x + face * 17; const wy = y - 26; const r = 13 + lv * 1.6 + Math.sin(t * 4) * 2;
    c.save(); c.globalCompositeOperation = "lighter";
    const g = c.createRadialGradient(wx, wy, 2, wx, wy, r); g.addColorStop(0, `rgba(${rgb},.5)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(wx - r, wy - r, r * 2, r * 2);
    const many = lv >= 9 ? 9 : lv >= 7 ? 6 : 3;
    for (let i = 0; i < many; i += 1) { const k = (t * 0.8 + i / many) % 1; c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = lv >= 10 ? `hsl(${(i * 40 + t * 120) % 360},100%,72%)` : i % 2 ? "#fff" : `rgb(${rgb})`; const px = Math.round(wx + Math.sin(i * 2.4 + t) * 11); const py = Math.round(wy + 16 - k * 40); c.fillRect(px - 1, py - 3, 2, 6); c.fillRect(px - 3, py - 1, 6, 2); }
    c.restore();
  }
  function mirror(c, kind, slot, t, w, h) {
    clock = t; const lv = levelOf(slot); const rgb = colour(lv) || "255,190,110";
    c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(w / 2, h * 0.5, 10, w / 2, h * 0.5, w * 0.7); g.addColorStop(0, `rgb(${rgb.split(",").map((v) => Math.round(v * 0.45)).join()})`); g.addColorStop(1, "#1a1030"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 0.46); c.rotate(t * 0.25); c.fillStyle = `rgba(${rgb},${0.08 + lv * 0.012})`; for (let i = 0; i < 10; i += 1) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-26, -w * 0.7); c.lineTo(26, -w * 0.7); c.fill(); } c.restore();
    env.figure(c, slot, w / 2, h * 0.8, t);
    const size = Math.min(20, w / 15); // ten stars
    for (let i = 0; i < REFINE.most; i += 1) { const x = w / 2 + (i - 4.5) * size * 1.25; const y = h - size * 0.95; c.beginPath(); for (let j = 0; j < 10; j += 1) { const r = j % 2 ? size * 0.24 : size * 0.54; c.lineTo(x + Math.sin(j * Math.PI / 5) * r, y - Math.cos(j * Math.PI / 5) * r); } c.closePath(); c.lineWidth = 5; c.lineJoin = "round"; c.strokeStyle = "#2d1b3e"; c.stroke(); c.fillStyle = i < lv ? `hsl(${46 - Math.max(0, i - 4) * 14},100%,62%)` : "#5a4a7a"; c.fill(); }
    if (flash && t - flash.at < 1.2) { const k = (t - flash.at) / 1.2; for (let i = 0; i < 40; i += 1) { const a = i * 2.4; const r = k * (60 + i % 5 * 26); c.globalAlpha = 1 - k; c.fillStyle = flash.good ? ["#ffd64a", "#fff", `rgb(${rgb})`][i % 3] : ["#8a7aa8", "#b8a8d0"][i % 2]; c.fillRect(w / 2 + Math.cos(a) * r, h * 0.5 + Math.sin(a) * r, 6, 6); } c.globalAlpha = 1; }
  }
  return { shops, mirror, draw, bonus, levelOf, get state() { return S; } };
}
