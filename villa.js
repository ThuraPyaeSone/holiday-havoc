// Coral Bay: four mansions on the beach. Buy one, go in, and look at the sea.
const VILLAS = [
  { name: "Beach house", price: 250000, how: "A warm wooden floor, a record player and the whole sea in front of your window" },
  { name: "Lagoon villa", price: 500000, how: "With a roof terrace, and a hot tub in the living room" },
  { name: "Marble mansion", price: 1000000, how: "Three floors, a piano, and a telescope for ships and stars" },
  { name: "Golden palace", price: 2500000, how: "A golden dome, an aquarium and sofas for all your friends" },
];

function makeVilla(env) {
  const mine = new Set((env.store("villas") || "").split(",").filter((v) => v !== "").map(Number).filter((i) => VILLAS[i]));
  const bay = WORLD.places.bay;
  let pick = 0; let tub = 0;
  const roomOf = (place) => (/^villa\d$/.test(place) ? Number(place[5]) : -1);
  function door(i) {
    pick = i;
    const open = env.doors(i); if (open.length > 1) return env.choose(open, (id) => env.enter(i, id)); if (open.length) return env.enter(i, open[0]);
    env.shop("villas");
  }
  const shops = { villas: { name: "Seaside mansions", goods: Object.fromEntries(VILLAS.map((v, i) => ["m" + i, v])), icon: (k) => "world/normal/mansion" + k[1], noteOf: (k) => VILLAS[k[1]].how + ".", once: true, has: (k) => mine.has(Number(k[1])), on: () => false, words: ["Go in", "Go in"], first: () => "m" + pick,
    put(k) { env.close(); env.enter(Number(k[1]), ""); },
    buy(k) { mine.add(Number(k[1])); env.store("villas", [...mine].join(",")); env.play("treasure"); env.party(); env.tip("Welcome home! The " + VILLAS[k[1]].name.toLowerCase() + " is yours."); env.xp(1000); } } };
  function mirror(c, kind, key, t, w, h) {
    const view = c.createLinearGradient(0, 0, 0, h); c.setTransform(1, 0, 0, 1, 0, 0);
    view.addColorStop(0, "#7cc8f4"); view.addColorStop(0.6, "#d6f2fa"); c.fillStyle = view; c.fillRect(0, 0, w, h); c.fillStyle = "#fae2b0"; c.fillRect(0, h * 0.84, w, h);
    const image = env.picture("world/normal/mansion" + key[1]); if (!image.complete || !image.naturalWidth) return;
    const k = Math.min(w * 0.96 / image.naturalWidth, h * 0.86 / image.naturalHeight); c.drawImage(image, (w - image.naturalWidth * k) / 2, h * 0.92 - image.naturalHeight * k, image.naturalWidth * k, image.naturalHeight * k);
  }

  // ---------- the sea ----------
  const blend = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const css = (a) => `rgb(${a.join(",")})`;
  function view(c, panes, t) { // one long picture behind all the windows
    const sky = env.sky(); const [x0, , , y1] = [panes[0][0], 0, 0, panes[0][3]]; const y0 = panes[0][1]; const wide = panes[panes.length - 1][2] - x0; const tall = y1 - y0; const sea = y0 + tall * 0.56;
    c.save(); c.beginPath(); panes.forEach(([a, b, d, e]) => c.rect(a, b, d - a, e - b)); c.clip();
    const top = blend(blend([84, 176, 240], [18, 18, 70], sky.dark), [120, 70, 150], sky.warm * 0.8); const low = blend(blend([214, 240, 252], [66, 58, 132], sky.dark), [255, 160, 110], sky.warm);
    const g = c.createLinearGradient(0, y0, 0, sea); g.addColorStop(0, css(top)); g.addColorStop(1, css(low)); c.fillStyle = g; c.fillRect(x0, y0, wide, tall);
    if (sky.dark > 0.3) for (let i = 0; i < 70; i += 1) { c.globalAlpha = sky.dark * (Math.sin(t * 2 + i) > 0.7 ? 1 : 0.6); c.fillStyle = "#fff"; c.fillRect(Math.round(x0 + (i * 137.5) % wide), Math.round(y0 + (i * 53.3) % (tall * 0.5)), i % 7 ? 1 : 2, i % 7 ? 1 : 2); } c.globalAlpha = 1;
    const low1 = sky.warm > 0.05 && sky.dark < 0.6; const sx = x0 + wide * 0.66; const sy = low1 ? sea - 14 : y0 + 28; const night = sky.dark > 0.6;
    const glow = c.createRadialGradient(sx, sy, 6, sx, sy, 90); glow.addColorStop(0, night ? "rgba(255,248,214,.6)" : low1 ? "rgba(255,226,140,.9)" : "rgba(255,250,210,.85)"); glow.addColorStop(1, "rgba(255,230,160,0)"); c.fillStyle = glow; c.fillRect(sx - 90, sy - 90, 180, 180);
    c.fillStyle = night ? "#fff6d8" : low1 ? "#ffd27a" : "#fff6b8"; c.beginPath(); c.arc(sx, sy, night ? 13 : 17, 0, 7); c.fill(); if (night) { c.fillStyle = css(top); c.beginPath(); c.arc(sx + 6, sy - 4, 11, 0, 7); c.fill(); }
    c.fillStyle = night ? "rgba(140,130,200,.6)" : "rgba(255,255,255,.92)"; for (let i = 0; i < 7; i += 1) { const cx = x0 + ((i * 171 + t * (4 + i % 3)) % (wide + 160)) - 80; const cy = y0 + 20 + (i * 31) % 40; [[0, 0, 13], [14, -5, 16], [30, 1, 12], [16, 4, 15]].forEach(([a, b, r]) => { c.beginPath(); c.ellipse(cx + a, cy + b, r, r * 0.55, 0, 0, 7); c.fill(); }); }
    const far = css(blend(blend([112, 160, 196], [44, 44, 100], sky.dark), [180, 100, 130], sky.warm * 0.6)); c.fillStyle = far; c.beginPath(); c.moveTo(x0, sea + 1); for (let q = 0; q <= 40; q += 1) c.lineTo(x0 + wide * 0.02 + q * 6, sea - Math.max(0, Math.sin(q / 40 * Math.PI) * 26 + Math.sin(q * 0.9) * 4)); c.fill(); // an island
    const s0 = blend(blend([92, 206, 220], [40, 60, 130], sky.dark), [240, 150, 130], sky.warm * 0.55); const s1 = blend(blend([30, 124, 184], [16, 26, 80], sky.dark), [90, 60, 130], sky.warm * 0.5);
    const w = c.createLinearGradient(0, sea, 0, y1); w.addColorStop(0, css(s1)); w.addColorStop(0.75, css(s0)); w.addColorStop(1, css(blend(s0, [255, 255, 255], 0.3))); c.fillStyle = w; c.fillRect(x0, sea, wide, y1 - sea);
    for (let i = 0; i < 46; i += 1) { const k = (i * 0.618) % 1; const y = sea + 3 + k * (y1 - sea - 8); const long = 6 + k * 22; const x = x0 + ((i * 97.3 + t * (6 + k * 16)) % (wide + 40)) - 20; c.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t * 1.3 + i)); c.fillStyle = "#fff"; c.fillRect(Math.round(x), Math.round(y), Math.round(long), k > 0.5 ? 2 : 1); }
    for (let i = 0; i < 9; i += 1) { c.globalAlpha = 0.35 + 0.3 * Math.sin(t * 3 + i * 1.7); c.fillStyle = night ? "#fff6d8" : "#ffe9a0"; const half = 6 + i * 3 + Math.sin(t * 2 + i) * 4; c.fillRect(Math.round(sx - half), Math.round(sea + 4 + i * 6), Math.round(half * 2), 2); } c.globalAlpha = 1; // light on the water
    for (const [pace, off, colour, big] of [[9, 60, "#ff7a6a", 1], [5, 500, "#ffd64a", 0.7]]) { const bx = x0 + (t * pace + off) % (wide + 80) - 40; const by = sea + 10 + big * 12 + Math.sin(t * 1.5 + off) * 1.5; c.save(); c.translate(bx, by); c.scale(big, big); c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(-20, -1); c.lineTo(22, -1); c.lineTo(15, 9); c.lineTo(-14, 9); c.fill(); c.fillRect(-1, -36, 2, 36); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(2, -35); c.lineTo(20, -5); c.lineTo(2, -5); c.fill(); c.fillStyle = colour; c.beginPath(); c.moveTo(-3, -30); c.lineTo(-16, -5); c.lineTo(-3, -5); c.fill(); c.fillRect(-15, 1, 32, 3); c.restore(); }
    c.strokeStyle = night ? "#c8c0ea" : "#fff"; c.lineWidth = 2; for (let i = 0; i < 4; i += 1) { const gx = x0 + ((i * 230 + t * 22) % (wide + 60)) - 30; const gy = y0 + 46 + i * 9 + Math.sin(t + i) * 5; const f = Math.sin(t * 6 + i) * 4; c.beginPath(); c.moveTo(gx - 9, gy - f); c.quadraticCurveTo(gx - 4, gy - 4, gx, gy); c.quadraticCurveTo(gx + 4, gy - 4, gx + 9, gy - f); c.stroke(); }
    if (env.sky().rain > 0.3) { c.strokeStyle = "rgba(220,236,255,.6)"; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 90; i += 1) { const rx = x0 + (i * 61.8) % wide; const ry = y0 + (i * 37 + t * 420) % tall; c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 9); } c.stroke(); }
    c.globalAlpha = 0.13; c.fillStyle = "#fff"; panes.forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a + 24, b); c.lineTo(a + 60, b); c.lineTo(a - 10, e); c.lineTo(a - 46, e); c.fill(); }); c.globalAlpha = 1;
    c.restore();
  }
  function under(c, place, t, seen) { // seen: the part of the map you can see
    if (place !== "bay") { const k = roomOf(place); view(c, WORLD.places[place].panes, t); const wall = env.tint("villawall", k); if (wall.naturalWidth || wall.width) c.drawImage(wall, 0, 0); return shine(c, place, t); }
    const shore = (x) => bay.shore + 9 * Math.sin(x / 120) + 5 * Math.sin(x / 47); // the same line as in the picture
    const x0 = Math.max(0, seen.x - 20); const x1 = Math.min(bay.w, seen.x + seen.w + 20);
    for (const [off, colour, tall] of [[Math.sin(t * 0.7) * 9 - 4, "rgba(160,232,230,.75)", 16], [Math.sin(t * 0.7) * 9 - 7, "rgba(255,255,255,.95)", 5], [30 + Math.sin(t * 0.9 + 1) * 7, "rgba(255,255,255,.5)", 3], [72 + Math.sin(t * 0.8 + 2) * 9, "rgba(255,255,255,.4)", 3], [128 + Math.sin(t * 0.6 + 3) * 10, "rgba(255,255,255,.3)", 3]]) { c.fillStyle = colour; c.beginPath(); for (let x = x0; x <= x1; x += 10) c.lineTo(x, shore(x) + off + Math.sin(x / 34 + t + off) * 2.5); for (let x = x1; x >= x0; x -= 10) c.lineTo(x, shore(x) + off + tall + Math.sin(x / 34 + t + off) * 2.5 + Math.sin(x / 21 - t) * tall * 0.3); c.fill(); }
    for (let i = 0; i < 60; i += 1) { const x = (i * 157.3 + t * 9) % bay.w; if (x < x0 || x > x1) continue; const y = bay.shore + 34 + (i * 41.7) % 170; c.globalAlpha = Math.max(0, Math.sin(t * 2 + i * 1.3)) * 0.8; c.fillStyle = "#fff"; c.fillRect(Math.round(x), Math.round(y), 9, 2); c.fillRect(Math.round(x + 3), Math.round(y) - 2, 3, 6); } c.globalAlpha = 1;
    const dx = (t * 60) % (bay.w + 900); const hop = Math.sin(t * 2.2); if (dx < bay.w && hop > 0) { c.save(); c.translate(dx, bay.shore + 150 - hop * 34); c.rotate(-Math.cos(t * 2.2) * 0.7); c.fillStyle = "#2d1b3e"; c.beginPath(); c.ellipse(0, 0, 25, 9, 0, 0, 7); c.fill(); c.fillStyle = "#6a9ad0"; c.beginPath(); c.ellipse(0, 0, 23, 7, 0, 0, 7); c.fill(); c.fillStyle = "#d8ecff"; c.beginPath(); c.ellipse(2, 3, 18, 3, 0, 0, 7); c.fill(); c.fillStyle = "#4a7ab0"; c.beginPath(); c.moveTo(-4, -6); c.lineTo(-9, -15); c.lineTo(5, -6); c.fill(); c.beginPath(); c.moveTo(-20, 0); c.lineTo(-33, -7); c.lineTo(-30, 6); c.fill(); c.fillStyle = "#1a1030"; c.fillRect(14, -3, 3, 3); c.restore(); } // a dolphin
  }
  function shine(c, place, t) { // the light of the sky falls through the windows
    const sky = env.sky(); const [r, g, b] = sky.dark > 0.5 ? [150, 170, 255] : sky.warm > 0.2 ? [255, 176, 104] : [255, 248, 206]; const much = 0.1 * (1 - sky.rain * 0.7) * (sky.dark > 0.5 ? 0.6 : 1); c.save(); c.globalCompositeOperation = "lighter";
    WORLD.places[place].panes.forEach(([a, , d], i) => { const f = c.createLinearGradient(0, 232, 0, 410); const k = much * (0.85 + 0.15 * Math.sin(t * 0.7 + i)); f.addColorStop(0, `rgba(${r},${g},${b},${k})`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = f; c.beginPath(); c.moveTo(a + 12, 232); c.lineTo(d - 12, 232); c.lineTo(d - 72, 410); c.lineTo(a - 72, 410); c.fill(); }); c.restore();
  }
  const glow = (c, x, y, r, power, colour = "255,196,110") => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${colour},${power})`); g.addColorStop(1, `rgba(${colour},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  function cosy(c, place, t) { // evening in the room: lamps, candles, fish and glitter
    const k = roomOf(place); const props = WORLD.places[place].props; const { dark } = env.sky(); const still = !t; const now = t || 2;
    if (dark > 0.02) { c.fillStyle = `rgba(22,14,70,${0.3 * dark})`; c.fillRect(0, 0, WORLD.places[place].w, WORLD.places[place].h); }
    const tank = props.find((p) => p[0] === "tank"); if (tank) { const [, x, y] = tank; c.save(); c.beginPath(); c.rect(x - 68, y - 96, 136, 56); c.clip(); for (let i = 0; i < 7; i += 1) { const way = i % 2 ? -1 : 1; const go = (now * (9 + i * 2.3) + i * 47) % 170; const fx = x + way * (go - 85); const fy = y - 88 + (i * 17) % 38 + Math.sin(now * 1.6 + i) * 3; c.save(); c.translate(fx, fy); c.scale(way, 1); const colour = ["#ff8a4a", "#ffd64a", "#ff7ab0", "#8af0d0"][i % 4]; for (const [q, tone] of [[1, "#2d1b3e"], [0, colour]]) { c.fillStyle = tone; c.beginPath(); c.ellipse(0, 0, 6 + q, 3.6 + q, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-4, 0); c.lineTo(-10 - q, -4 - q); c.lineTo(-10 - q, 4 + q); c.fill(); } c.fillStyle = "#fff"; c.fillRect(2, -2, 2, 2); c.restore(); } c.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 9; i += 1) { const up = (now * 0.35 + i * 0.29) % 1; c.fillRect(Math.round(x + 50 + Math.sin(i * 9 + up * 5) * 7), Math.round(y - 42 - up * 52), 2, 2); } c.restore(); }
    const hang = k >= 2 ? [500] : []; const lamp = WORLD.art[env.theme()].chandelier; const pic = env.picture("world/" + env.theme() + "/chandelier"); hang.forEach((x) => { if (lamp && pic.complete && pic.naturalWidth) c.drawImage(pic, x - lamp[0], -lamp[1]); });
    c.save(); c.globalCompositeOperation = "lighter"; const on = 0.16 + dark * 0.34; const flick = (i) => (still ? 1 : 0.9 + 0.1 * Math.sin(now * 9 + i * 4) * Math.sin(now * 5.3 + i));
    props.forEach(([name, x, y], i) => { if (name === "floorlamp") { glow(c, x, y - 90, 80, on); glow(c, x, y - 2, 110, on * 0.6); } if (name === "candelabra") glow(c, x, y - 92, 66 * flick(i), on * 1.2); if (name === "glasstable") for (const d of [-33, 33]) glow(c, x + d, y - 52, 34 * flick(i + d), on * 1.2); if (name === "tank") glow(c, x, y - 66, 110, on * 0.7, "90,210,240"); if (name === "royaltub") glow(c, x, y - 50, 120, on * 0.6, "90,220,240"); if (name === "minibar") glow(c, x, y - 60, 80, on * 0.7, "255,140,210"); });
    hang.forEach((x) => { [-83, -55, -29, 29, 55, 83].forEach((d, i) => glow(c, x + d, 46 + (Math.abs(d) < 60 ? 8 : 0), 32 * flick(i), on * 1.5)); glow(c, x, 70, 210, on * 0.7); }); c.restore();
    if (!still && k >= 1) for (let i = 0; i < 16; i += 1) { const a = Math.sin(now * 1.7 + i * 2.4); if (a < 0.8) continue; const [x, y] = i < 9 && k >= 2 ? [500 - 84 + i * 21, 76 + Math.sin(i / 8 * Math.PI) * 24] : [60 + (i * 263) % 880, 250 + (i * 97) % 350]; c.globalAlpha = (a - 0.8) * 5; c.fillStyle = "#fff"; c.fillRect(Math.round(x) - 3, Math.round(y), 7, 1); c.fillRect(Math.round(x), Math.round(y) - 3, 1, 7); } c.globalAlpha = 1;
  }
  const seaSeat = (prop) => Boolean(prop) && (prop[0].startsWith("manorsofa") || prop[0] === "lounger");
  function things(list, c, me, t) { // signs on the doors
    bay.props.forEach(([name, x, y]) => { const i = name.startsWith("mansion") ? Number(name[7]) : -1; if (i < 0) return; list.push({ y: y + 0.6, draw() {
      const has = mine.has(i); const words = has ? "Yours" : (VILLAS[i].price / 1000).toLocaleString("en") + "K"; c.font = "15px Havoc, monospace"; const w = c.measureText(words).width + 18; const sx = x + 44 + w / 2; const sy = y - 8;
      c.fillStyle = "#2d1b3e"; c.fillRect(sx - 2, sy - 8, 4, 18); c.beginPath(); c.roundRect(sx - w / 2 - 2, sy - 27, w + 4, 23, 6); c.fill(); c.fillStyle = has ? "#8af07a" : "#fff4d8"; c.beginPath(); c.roundRect(sx - w / 2, sy - 25, w, 19, 4); c.fill(); c.fillStyle = "#2d1b3e"; c.textAlign = "center"; c.fillText(words, sx, sy - 10);
    } }); });
  }
  function over(c, place, t, beat, solo) { // notes over the music, bubbles in the tub
    if (place !== "bay") cosy(c, place, t); if (!t) return; const grand = WORLD.places[place].props.find((p) => p[5] === "piano");
    const spots = solo && grand ? [[grand[1], grand[2] - 120]] : place === "bay" ? [[590, 575]] : WORLD.places[place].props.filter((p) => p[5] === "hifi").map((p) => [p[1] + 15, p[2] - 87]);
    if (beat) spots.forEach(([x, y]) => { for (let i = 0; i < 3; i += 1) { const k = (t * 0.45 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = ["#ffd64a", "#ff8ad0", "#8ae0ff"][i]; c.font = "18px Havoc, sans-serif"; c.textAlign = "center"; c.fillText(i % 2 ? "\u266a" : "\u266b", x + Math.sin(k * 7 + i * 2) * 14 + i * 12 - 12, y - k * 50); } }); c.globalAlpha = 1;
    const o = WORLD.places[place].props.find((p) => p[5] === "hottub"); if (!o) return;
    for (let i = 0; i < 12; i += 1) { const k = (t * 0.9 + i * 0.37) % 1; const x = o[1] + Math.sin(i * 5.1) * 60; c.globalAlpha = 1 - k; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, o[2] - 44 + Math.cos(i * 3.3) * 13 - k * 8, 2 + (i % 3), 0, 7); c.fill(); if (i < 6) { c.globalAlpha = (1 - k) * 0.35; c.beginPath(); c.arc(x, o[2] - 62 - k * 40, 7 + k * 9, 0, 7); c.fill(); } } c.globalAlpha = 1;
    if (tub > t) return;
  }
  return { seaSeat, door, shops, mirror, under, things, over, roomOf, mine, soak(t) { tub = t + 3; } };
}
