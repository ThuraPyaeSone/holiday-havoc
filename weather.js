// Weather that brings something good. Every season has its own kinds, and each of them helps
// the crops, the animals and the homes in its own way. Nothing here ever takes anything away.
// The weather follows the real time, so that friends stand in the same rain.
const WEATHER = {
  long: 160000, fade: 6000, quiet: false, // how long one lasts. quiet: while the game counts what happened when you were away
  // rain: how hard it falls. wets: the plants get their water for free. fast, coin, gold: half as fast again is 0.5
  kinds: {
    rain: { rain: 0.8, wets: true, crops: ["fast", 1], herd: ["fast", 0.2], home: ["coin", 0.1] },
    storm: { rain: 1, wets: true, crops: ["fast", 0.6], herd: ["coin", 0.2], home: ["coin", 0.8] },
    hail: { crops: ["gold", 2], herd: ["coin", 0.3], home: ["fast", 1] },
    snow: { rain: 0.8, crops: ["gold", 1], herd: ["fast", 0.5], home: ["coin", 0.4] },
    blizzard: { rain: 1, crops: ["coin", 0.5], herd: ["coin", 0.5], home: ["coin", 0.6] },
    drought: { crops: ["coin", 1], herd: ["coin", 0.4], home: ["fast", 1] },
    wind: { crops: ["fast", 0.4], herd: ["fast", 0.6], home: ["fast", 1] },
    fog: { crops: ["gold", 2], herd: ["fast", 0.4], home: ["coin", 0.2] },
    rainbow: { crops: ["gold", 4], herd: ["coin", 0.4], home: ["coin", 0.3] },
    aurora: { crops: ["gold", 3], herd: ["fast", 1], home: ["coin", 0.5] },
    stars: { crops: ["gold", 5], herd: ["coin", 0.5], home: ["coin", 0.8] },
    ash: { crops: ["fast", 1.2], herd: ["coin", 0.3], home: ["coin", 0.3] },
  },
  names: { rain: "Rain", storm: "Thunderstorm", hail: "Hail", snow: "Snow", blizzard: "Snowstorm", drought: "Drought", wind: "Big wind", fog: "Fog", rainbow: "Rainbow", aurora: "Northern lights", stars: "Falling stars", ash: "Warm ash", "": "Calm" },
  seasons: { // how often: one letter more is one chance more. "" is a calm sky
    spring: ["rain", "rain", "rain", "wind", "wind", "rainbow", "rainbow", "fog", "storm", "hail", "", ""],
    summer: ["drought", "drought", "drought", "drought", "storm", "storm", "storm", "rainbow", "hail", "wind", "", ""],
    autumn: ["rain", "rain", "wind", "wind", "wind", "fog", "fog", "fog", "storm", "storm", "hail", "", ""],
    winter: ["snow", "snow", "snow", "snow", "blizzard", "blizzard", "blizzard", "hail", "hail", "aurora", "aurora", ""],
    doom: ["ash", "ash", "ash", "stars", "stars", "stars", "storm", ""],
  },
  at(slot) {
    const time = slot * WEATHER.long - SKY.shift + 1; const season = CALENDAR.now(time).season; const list = WEATHER.seasons[SKY.xmas && season !== "doom" ? "winter" : season];
    const roll = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return Math.floor((v - Math.floor(v)) * list.length); }; const kind = list[roll(slot)]; return kind && kind === list[roll(slot - 1)] ? list[(roll(slot) + 5) % list.length] : kind;
  },
  now(at = Date.now()) { // k: 0 to 1 while it comes and goes
    const time = at + SKY.shift; const slot = Math.floor(time / WEATHER.long); const part = time - slot * WEATHER.long; const kind = WEATHER.at(slot);
    return { kind, slot, k: Math.min(1, part / WEATHER.fade, (WEATHER.long - part) / WEATHER.fade), left: (WEATHER.long - part) / 1000, next: WEATHER.at(slot + 1) };
  },
  // how much better "crops", "herd" or "home" are doing right now
  boost(what, how) { if (WEATHER.quiet) return 0; const w = WEATHER.kinds[WEATHER.now().kind]; return w && w[what][0] === how ? w[what][1] : 0; },
  wets() { const w = WEATHER.kinds[WEATHER.now().kind]; return !WEATHER.quiet && Boolean(w && w.wets); },
};

// Everything that is not plain rain or snow (those are in sky.js).
function makeWeather(env) {
  let flash = 0; let bolt = null; let next = 3; let before = 0; const roll = (i, n = 1) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = (v, from, size) => from + (((v - from) % size) + size) % size;
  const PAINT = {
    storm(c, v, k, t, dt) {
      next -= dt; if (next <= 0 && dt > 0) { next = 5 + Math.random() * 6; flash = 1; const x = v.x + v.w * (0.15 + Math.random() * 0.7); bolt = [[x, v.y - 10]]; for (let i = 1; i < 8; i += 1) bolt.push([bolt[i - 1][0] + (Math.random() - 0.5) * 60, v.y + i * v.h * 0.07]); env.play("thunder", 0.5); }
      c.fillStyle = `rgba(30,34,70,${0.08 * k})`; c.fillRect(v.x, v.y, v.w, v.h); if (flash > 0) { flash = Math.max(0, flash - dt * 1.6); c.fillStyle = `rgba(226,236,255,${flash * 0.16})`; c.fillRect(v.x, v.y, v.w, v.h); if (bolt) { c.lineJoin = "round"; [["#ffe27a", 9, 0.35], ["#fff", 3.4, 1]].forEach(([tone, wide, a]) => { c.globalAlpha = a * flash; c.strokeStyle = tone; c.lineWidth = wide; c.beginPath(); bolt.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); }); c.globalAlpha = 1; } }
    },
    hail(c, v, k, t) { for (let i = 0; i < 46 * k; i += 1) { const beat = t * (0.75 + roll(i) * 0.3) + roll(i, 2); const u = beat % 1; const n = Math.floor(beat) * 13 + i; const x = v.x + roll(n, 3) * v.w; const y = v.y + v.h * (0.08 + roll(n, 4) * 0.94); const fall = u < 0.55; const q = fall ? 1 - u / 0.55 : 0; const hop = fall ? 0 : Math.sin((u - 0.55) / 0.45 * Math.PI) * 15; const yy = y - q * v.h * 0.8 - hop; const r = 2.4 + roll(i, 5) * 2.4; c.globalAlpha = fall ? 1 : 1 - (u - 0.55) / 0.45 * 0.7; c.fillStyle = "#6f8fc4"; c.beginPath(); c.arc(x, yy, r + 1, 0, 7); c.fill(); c.fillStyle = "#eaf6ff"; c.beginPath(); c.arc(x, yy, r, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(x - r * 0.5, yy - r * 0.6, 1.6, 1.6); } c.globalAlpha = 1; },
    blizzard(c, v, k, t) { c.fillStyle = `rgba(232,242,255,${0.2 * k})`; c.fillRect(v.x, v.y, v.w, v.h); c.lineCap = "round"; for (let i = 0; i < 40; i += 1) { const x = wrap(roll(i) * v.w - t * (330 + roll(i, 2) * 260), v.x, v.w + 80) - 40; const y = v.y + roll(i, 3) * v.h + Math.sin(t * 2 + i) * 14; c.strokeStyle = `rgba(255,255,255,${(0.25 + roll(i, 4) * 0.5) * k})`; c.lineWidth = 1.5 + roll(i, 5) * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + roll(i, 6) * 40, y - 7); c.stroke(); } c.lineCap = "butt"; },
    drought(c, v, k, t) { c.fillStyle = `rgba(255,190,70,${0.13 * k})`; c.fillRect(v.x, v.y, v.w, v.h); c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i += 1) { const a = 0.5 + i * 0.2 + Math.sin(t * 0.2 + i) * 0.03; const far = v.w + v.h; const g = c.createLinearGradient(v.x, v.y, v.x + Math.cos(a) * far * 0.8, v.y + Math.sin(a) * far * 0.8); g.addColorStop(0, `rgba(255,220,130,${0.26 * k})`); g.addColorStop(1, "rgba(255,220,130,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(v.x - 20, v.y - 20); c.lineTo(v.x + Math.cos(a) * far, v.y + Math.sin(a) * far); c.lineTo(v.x + Math.cos(a + 0.09) * far, v.y + Math.sin(a + 0.09) * far); c.fill(); } c.restore(); c.strokeStyle = `rgba(255,240,200,${0.3 * k})`; c.lineWidth = 2; for (let i = 0; i < 9; i += 1) { const u = (t * 0.25 + roll(i)) % 1; const x = v.x + roll(i, 2) * v.w; const y = v.y + v.h * (1 - u * 0.5) - roll(i, 3) * v.h * 0.5; c.globalAlpha = Math.sin(u * Math.PI); c.beginPath(); for (let q = 0; q <= 10; q += 1) c.lineTo(x + Math.sin(q * 0.9 + t * 3) * 4, y - q * 4); c.stroke(); } c.globalAlpha = 1; },
    wind(c, v, k, t) { c.lineCap = "round"; for (let i = 0; i < 9; i += 1) { const u = (t * (0.32 + roll(i) * 0.16) + roll(i, 2)) % 1; const x = v.x - 120 + u * (v.w + 240); const y = v.y + v.h * (0.08 + roll(i + Math.floor(t * 0.3 + roll(i, 2)), 3) * 0.84); c.strokeStyle = `rgba(255,255,255,${Math.sin(u * Math.PI) * 0.65 * k})`; c.lineWidth = 3; c.beginPath(); for (let q = 0; q <= 14; q += 1) c.lineTo(x - 90 + q * 8, y + Math.sin(q * 0.5 + i) * 5); if (i % 2) c.arc(x + 22, y - 9, 9, 1.4, -2.6, true); c.stroke(); } c.lineCap = "butt"; const tones = env.season() === "winter" ? ["#fff"] : env.season() === "autumn" ? ["#e8743a", "#f0b03c", "#c84a3a"] : ["#8ad46a", "#ffc2d4", "#d8f07a"]; for (let i = 0; i < 26; i += 1) { const x = wrap(roll(i, 7) * v.w + t * (150 + roll(i, 8) * 170), v.x, v.w + 30) - 15; const y = wrap(roll(i, 9) * v.h + Math.sin(t * 2.4 + i) * 34 + t * 18, v.y, v.h); c.save(); c.translate(x, y); c.rotate(t * 4 + i); c.globalAlpha = k; c.fillStyle = tones[i % tones.length]; c.beginPath(); c.ellipse(0, 0, 5, 2.6, 0, 0, 7); c.fill(); c.restore(); } },
    fog(c, v, k, t) { c.fillStyle = `rgba(236,240,250,${0.14 * k})`; c.fillRect(v.x, v.y, v.w, v.h); for (let i = 0; i < 11; i += 1) { const r = 120 + roll(i) * 130; const x = wrap(roll(i, 2) * v.w * 1.4 + t * (9 + roll(i, 3) * 14), v.x - r, v.w + r * 2); const y = v.y + roll(i, 4) * v.h; c.save(); c.translate(x, y); c.scale(1, 0.42); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(246,248,255,${0.32 * k})`); g.addColorStop(1, "rgba(246,248,255,0)"); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); } },
    rainbow(c, v, k, t) { const x = v.x + v.w / 2; const y = v.y + v.h * 0.86; const r = Math.min(v.w * 0.56, v.h * 1.05); ["#ff6a6a", "#ffa84a", "#ffe45a", "#74e07a", "#5ac8ff", "#a884f0"].forEach((tone, i) => { c.globalAlpha = 0.25 * k; c.strokeStyle = tone; c.lineWidth = 13; c.beginPath(); c.arc(x, y, r - i * 12.5, Math.PI, 0); c.stroke(); }); for (let i = 0; i < 16; i += 1) { const u = (t * 0.4 + roll(i)) % 1; const a = Math.PI * (1 + roll(i + Math.floor(t * 0.4 + roll(i)) * 17, 2)); c.globalAlpha = Math.sin(u * Math.PI) * k; c.fillStyle = "#fff"; c.save(); c.translate(x + Math.cos(a) * (r - 30), y + Math.sin(a) * (r - 30)); AURA_BITS.star(c, 5 * Math.sin(u * Math.PI)); c.restore(); } c.globalAlpha = 1; },
    aurora(c, v, k, t) { c.fillStyle = `rgba(20,20,70,${0.36 * k})`; c.fillRect(v.x, v.y, v.w, v.h); c.save(); c.globalCompositeOperation = "lighter"; [["90,255,190", 0.02, 0], ["110,170,255", 0.07, 2], ["200,120,255", 0.13, 4]].forEach(([tone, high, off]) => { const wide = 22; for (let x = v.x - wide; x < v.x + v.w + wide; x += wide) { const q = x * 0.006 + off; const y = v.y + v.h * high + Math.sin(q * 1.7 + t * 0.35) * 30 + 20; const long = v.h * (0.3 + 0.14 * Math.sin(q * 3.1 - t * 0.6)); const g = c.createLinearGradient(0, y, 0, y + long); const a = k * (0.2 + 0.12 * Math.sin(q * 5 + t)); g.addColorStop(0, `rgba(${tone},0)`); g.addColorStop(0.25, `rgba(${tone},${a})`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(x, y, wide, long); } }); c.restore(); },
    stars(c, v, k, t) { for (let i = 0; i < 13; i += 1) { const beat = t * (0.36 + roll(i) * 0.2) + roll(i, 2); const u = beat % 1; const n = Math.floor(beat) * 17 + i; const x = v.x + roll(n, 3) * v.w * 1.2 - u * 190; const y = v.y - 30 + u * v.h * (0.5 + roll(n, 4) * 0.6); const a = Math.sin(u * Math.PI) * k; const g = c.createLinearGradient(x, y, x + 62, y - 92); g.addColorStop(0, `rgba(255,230,140,${a})`); g.addColorStop(1, "rgba(255,160,90,0)"); c.strokeStyle = g; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 62, y - 92); c.stroke(); c.globalAlpha = a; c.fillStyle = "#fff6c8"; c.save(); c.translate(x, y); c.rotate(t * 3 + i); AURA_BITS.star(c, 9); c.restore(); c.globalAlpha = 1; } },
    ash(c, v, k, t) { for (let i = 0; i < 46; i += 1) { const x = wrap(roll(i) * v.w + Math.sin(t * 0.7 + i) * 30, v.x, v.w); const y = wrap(roll(i, 2) * v.h - t * (14 + roll(i, 3) * 26), v.y, v.h); const on = 0.5 + 0.5 * Math.sin(t * 3 + i * 2); c.globalAlpha = k * (0.4 + on * 0.6); c.fillStyle = i % 3 ? "#ffb04a" : "#ffe27a"; c.beginPath(); c.arc(x, y, 1.6 + roll(i, 4) * 2, 0, 7); c.fill(); if (on > 0.8) { c.globalAlpha = 0.16 * k; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } } c.globalAlpha = 1; },
  };
  // small signs float up from whatever is doing better now
  function signs(c, spots, what, t) {
    const now = WEATHER.now(); const w = WEATHER.kinds[now.kind]; if (!w) return; const icon = env.picture(w[what][0] === "coin" ? "ui/coin" : "ui/ic_" + w[what][0]); if (!icon.complete || !icon.naturalWidth) return;
    spots.forEach(([x, y, wide], i) => { const beat = t * 0.45 + i * 0.37; const u = beat % 1; const px = x + (roll(i * 7 + Math.floor(beat)) - 0.5) * (wide || 60); c.globalAlpha = Math.sin(u * Math.PI) * now.k * 0.95; c.drawImage(icon, Math.round(px - 9), Math.round(y - u * 42 - 9), 18, 18); }); c.globalAlpha = 1;
  }
  return { signs, draw(c, view, clock) { const now = WEATHER.now(); const dt = Math.min(0.1, Math.max(0, clock - before)); before = clock; if (PAINT[now.kind]) { c.save(); PAINT[now.kind](c, view, now.k, clock, dt); c.restore(); } } };
}
