// The view from the sofa of a seaside mansion, through your own eyes: the open window, the balcony
// and the living sea. Drag to look around, tap the water, tap the drink.
function makeSeaView(env) {
  const $ = (id) => document.getElementById(id);
  const canvas = $("seaview-board"); const c = canvas.getContext("2d");
  const CLOTH = [["#ba4a52", "#e87068", "#ffa08a", "#ffd6c2"], ["#1c707e", "#38a0a6", "#70cec8", "#c4f4e8"], ["#1e285c", "#30428c", "#5470be", "#9cbaea"], ["#0c4246", "#146660", "#2c947e", "#80d4b0"]];
  const GOLD = ["#925a1e", "#d08e2c", "#f8c44c", "#fff0a4"]; const INK = "#2d1b3e";
  const TIMES = ["", "day", "dusk", "night"]; const ICONS = { "": "ic_auto", day: "season_summer", dusk: "ic_calm", night: "ic_stars" };
  let open = false; let house = 0; let drapes = null; let t = 0; let last = 0; let W = 0; let H = 0; let look = [0, 0]; let aim = [0, 0]; let drag = null; let when = 0; let sip = 0; let left = 1; let jumps = []; let rings = []; let nextPod = 3; let whale = -20; let star = null; let waves = null; let sun = [0, 0];
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k); const css = (a, o = 1) => `rgba(${a.map(Math.round).join(",")},${o})`; const any = (a, b) => a + Math.random() * (b - a);
  const shape = (colour, pts) => { c.fillStyle = colour; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); };
  const oval = (colour, x, y, rx, ry, turn = 0) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), turn, 0, 7); c.fill(); };
  const rect = (colour, x, y, w, h) => { c.fillStyle = colour; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const wrap = (x, size) => ((x % size) + size) % size;
  function air() { const now = env.sky(); const w = TIMES[when]; return w === "day" ? { dark: 0, warm: 0, rain: 0 } : w === "dusk" ? { dark: 0.12, warm: 1, rain: 0 } : w === "night" ? { dark: 1, warm: 0, rain: 0 } : now; }
  function fit() { const w = innerWidth; const h = innerHeight; const k = Math.max(1, Math.round(Math.min(w, h) / 360)); const a = Math.ceil(w / k); const b = Math.ceil(h / k); if (a !== W || b !== H) { canvas.width = W = a; canvas.height = H = b; } }
  const side = (depth) => -look[0] * depth * Math.min(W, 520) * 0.34; // near things move more than far ones
  const horizon = () => H * 0.43 - look[1] * H * 0.05;
  const shoreAt = () => H * 0.735 - look[1] * H * 0.07;
  const waterY = (d) => horizon() + 2 + d ** 1.7 * (shoreAt() - horizon()); // d: 0 far away, 1 at the beach

  // ---------- far away ----------
  function sky(s) {
    const hy = horizon(); const night = s.dark > 0.6;
    const top = mix(mix([58, 150, 232], [14, 14, 62], s.dark), [104, 62, 150], s.warm * 0.85); const mid = mix(mix([140, 208, 246], [40, 38, 108], s.dark), [246, 128, 128], s.warm * 0.85); const low = mix(mix([224, 244, 252], [86, 76, 150], s.dark), [255, 206, 130], s.warm);
    const g = c.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, css(top)); g.addColorStop(0.55, css(mid)); g.addColorStop(1, css(low)); c.fillStyle = g; c.fillRect(0, 0, W, hy + 3);
    if (s.dark > 0.25) {
      for (let i = 0; i < 170; i += 1) { const x = wrap(i * 137.5 + side(0.1), W + 20) - 10; const y = (i * 0.618 % 1) * hy * 0.94; c.globalAlpha = s.dark * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + i % 5 * 0.3) + i))); rect(i % 9 ? "#fff" : "#ffe9a0", x, y, i % 13 ? 1 : 2, i % 13 ? 1 : 2); }
      for (let i = 0; i < 90; i += 1) { const q = i / 90; c.globalAlpha = s.dark * 0.05; oval("#b8a8ff", W * q + side(0.1), hy * (0.62 - q * 0.5) + Math.sin(i * 3) * 9, 20, 12); } // the milky way
      c.globalAlpha = 1;
      if (star) { const k = (t - star.at) / 0.8; if (k > 1) star = null; else { const x = star.x + k * 90; const y = star.y + k * 34; const g2 = c.createLinearGradient(x, y, x - 44, y - 17); g2.addColorStop(0, "#fff"); g2.addColorStop(1, "rgba(255,255,255,0)"); c.strokeStyle = g2; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 44, y - 17); c.stroke(); } } else if (Math.random() < 0.004) star = { at: t, x: any(0, W * 0.7), y: any(5, hy * 0.4) };
    }
    const warm = s.warm > 0.1 && !night; sun = [W * 0.6 + side(0.12), warm ? hy - 13 - (1 - s.warm) * 26 : hy * (night ? 0.4 : 0.34)];
    const [sx, sy] = sun; const big = warm ? 120 : 84; const glow = c.createRadialGradient(sx, sy, 4, sx, sy, big); glow.addColorStop(0, night ? "rgba(255,250,224,.6)" : warm ? "rgba(255,232,150,.95)" : "rgba(255,252,220,.95)"); glow.addColorStop(0.4, night ? "rgba(200,190,255,.16)" : "rgba(255,220,140,.35)"); glow.addColorStop(1, "rgba(255,220,150,0)"); c.fillStyle = glow; c.fillRect(sx - big, sy - big, big * 2, big * 2);
    oval(night ? "#fff8dc" : warm ? "#ffd070" : "#fffbe0", sx, sy, night ? 12 : 16, night ? 12 : 16); if (night) { oval("#e6dcc0", sx - 4, sy + 2, 3, 3); oval("#e6dcc0", sx + 4, sy - 4, 2, 2); oval("#e6dcc0", sx + 3, sy + 5, 1.6, 1.6); }
    // clouds, with a shadow below and light on top
    const lit = mix(mix([255, 255, 255], [74, 68, 138], s.dark), [255, 214, 190], s.warm * 0.8); const dim = mix(mix([196, 220, 240], [50, 46, 108], s.dark), [226, 130, 150], s.warm * 0.8); const room = W + 260;
    for (let i = 0; i < 9; i += 1) { const far = 0.35 + (i * 0.37 % 1) * 0.75; const x = wrap(i * 173 + t * (1.2 + far * 2) + side(0.15 + far * 0.1), room) - 130; const y = hy * (0.9 - far * 0.72) + (i * 29 % 17); c.globalAlpha = night ? 1 : 0.94; for (const [dy, colour] of [[4 * far, css(dim)], [0, css(lit)]]) [[-34, 3, 18], [-14, -5, 22], [10, -9, 25], [34, -1, 20], [54, 4, 13], [8, 5, 40]].forEach(([a, b, r], n) => oval(colour, x + a * far, y + b * far + dy, r * far, r * far * (n === 5 ? 0.2 : 0.56))); } c.globalAlpha = 1;
    if (!night) { c.strokeStyle = s.warm > 0.4 ? "#7a4a7e" : "#fff"; c.lineWidth = 1.6; for (let i = 0; i < 6; i += 1) { const x = wrap(i * 97 + t * (13 + i % 3 * 3) + side(0.3), W + 80) - 40; const y = hy * (0.36 + (i * 0.23 % 0.4)) + Math.sin(t * 0.8 + i) * 5; const f = Math.sin(t * 5 + i * 1.7) * 3.5; const k = 0.7 + i % 3 * 0.3; c.beginPath(); c.moveTo(x - 8 * k, y - f); c.quadraticCurveTo(x - 4 * k, y - 4 * k, x, y); c.quadraticCurveTo(x + 4 * k, y - 4 * k, x + 8 * k, y - f); c.stroke(); } }
    return { night, warm };
  }
  function islands(s, night) {
    const hy = horizon(); const o = side(0.2); const haze = (a, k) => css(mix(mix(mix(a, [190, 220, 240], k), [40, 40, 96], s.dark * 0.9), [190, 96, 130], s.warm * 0.55));
    const hill = (x, wide, tall, colour, seed) => { c.fillStyle = colour; c.beginPath(); c.moveTo(x, hy + 2); for (let q = 0; q <= 30; q += 1) c.lineTo(x + wide * q / 30, hy + 2 - Math.max(0, Math.sin(q / 30 * Math.PI) ** 0.8 * tall + Math.sin(q * 0.8 + seed) * tall * 0.13)); c.fill(); };
    hill(W * 0.66 + o * 0.7, W * 0.46, 25, haze([120, 168, 190], 0.6), 3); hill(-W * 0.1 + o, W * 0.36, 36, haze([92, 160, 150], 0.3), 1); hill(-W * 0.12 + o * 1.1, W * 0.25, 21, haze([70, 150, 110], 0.05), 5);
    const x = W * 0.235 + o * 1.1; hill(x - 22, 46, 9, haze([150, 126, 130], 0.1), 2); // the lighthouse
    for (let i = 0; i < 5; i += 1) { const y = hy - 8 - i * 6; const a = 5.4 - i * 0.55; shape(css(mix(i % 2 ? [255, 250, 240] : [236, 92, 84], [54, 46, 100], s.dark * 0.66)), [[x - a, y], [x + a, y], [x + a - 0.55, y - 6], [x - a + 0.55, y - 6]]); }
    rect(INK, x - 4, hy - 39, 8, 1); rect(s.dark > 0.3 ? "#fff3a0" : "#bfe4f2", x - 2.500, hy - 44, 5, 5); shape(css(mix([236, 92, 84], [70, 40, 90], s.dark * 0.6)), [[x - 5, hy - 44], [x + 5, hy - 44], [x, hy - 50]]);
    if (s.dark > 0.3) { const a = t * 0.55; const wide = Math.cos(a); const far = 170 * wide; c.globalAlpha = s.dark * 0.28 * Math.abs(wide) ** 0.5; const beam = c.createLinearGradient(x, 0, x + far, 0); beam.addColorStop(0, "#fff3a0"); beam.addColorStop(1, "rgba(255,243,160,0)"); shape(beam, [[x, hy - 42], [x + far, hy - 58 + Math.sin(a) * 10], [x + far, hy - 26 + Math.sin(a) * 10]]); c.globalAlpha = s.dark * 0.5; oval("#fff3a0", x, hy - 42, 9, 9); c.globalAlpha = 1; for (let i = 0; i < 12; i += 1) rect("#ffd98a", o - W * 0.04 + i * W * 0.018 + (i % 3) * 2, hy - 4 - (i * 7) % 11, 1, 1); }
    void night;
  }

  // ---------- the water ----------
  function sea(s, night, warm) {
    const hy = horizon(); const end = shoreAt(); const far = mix(mix([24, 108, 176], [14, 22, 76], s.dark), [104, 66, 136], s.warm * 0.7); const mid = mix(mix([32, 150, 196], [22, 40, 104], s.dark), [186, 92, 146], s.warm * 0.8); const near = mix(mix([112, 224, 214], [44, 84, 142], s.dark), [255, 158, 160], s.warm * 0.85);
    for (let y = Math.floor(hy); y < end + 10; y += 1) { const d = Math.min(1, Math.max(0, (y - hy) / (end - hy))); const base = d < 0.55 ? mix(far, mid, d / 0.55) : mix(mid, near, (d - 0.55) / 0.45); const swell = Math.sin(5.4 / (d + 0.09) + t * 1.1) * 0.5 + Math.sin(3.1 / (d + 0.12) + t * 0.7 + 2) * 0.5; rect(css(mix(base, swell > 0 ? [255, 255, 255] : [0, 10, 60], Math.abs(swell) * (0.05 + d * 0.06))), 0, y, W, 1); }
    const light = css(mix(near, [255, 255, 255], 0.55)); const shade = css(mix(far, [0, 0, 40], 0.12));
    for (let i = 0; i < 190; i += 1) { // little waves that come closer
      const d = (i * 0.618 + t * 0.012) % 1; const y = waterY(d); const long = 3 + d * d * 46; const x = wrap(i * 97.3 + Math.sin(t * 0.5 + i) * 6 * d + side(0.2 + d * 0.65) * 1, W + 100) - 50; const up = Math.sin(t * 1.4 + i * 1.9); c.globalAlpha = Math.min(1, d * 9) * Math.min(1, (1 - d) * 9) * (0.2 + 0.45 * Math.max(0, up));
      c.fillStyle = i % 3 ? light : shade; c.beginPath(); c.moveTo(x - long, y); c.quadraticCurveTo(x, y - 1 - d * 5 * (0.6 + up * 0.4), x + long, y); c.quadraticCurveTo(x, y - d * 2, x - long, y); c.fill();
    }
    for (let i = 0; i < 120; i += 1) { const d = i / 120; const y = waterY(d); const half = 5 + d * 46; const x = sun[0] + (side(0.2 + d * 0.5) - side(0.12)) * 0.3 + Math.sin(i * 12.9 + t * 0.9) * half; const on = Math.sin(t * 3.4 + i * 2.3); if (on < -0.2) continue; c.globalAlpha = (0.3 + on * 0.6) * (night ? 0.75 : warm ? 0.95 : 0.7); rect(night ? "#fff6d0" : warm ? "#ffe08a" : "#fffbe6", x - 2 - d * 7, y, 3 + d * 15 * Math.abs(on), 1 + d * 1.5); } c.globalAlpha = 1; // the sun on the water
  }
  function boat(d, x, colour, dark) {
    const y = waterY(d) + Math.sin(t * 1.2 + x) * d * 2; const k = 0.35 + d * 1.9; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.9 + x) * 0.03); c.scale(k, k); c.globalAlpha = 0.25; oval("#0a2050", 0, 5, 24, 3); c.globalAlpha = 1;
    shape(INK, [[-23, -7], [25, -7], [17, 5], [-17, 5]]); shape("#fff4e0", [[-21, -5.500], [22, -5.500], [16, 3.500], [-16, 3.500]]); rect(colour, -19, -3, 38, 2.500); rect("#8a5a44", -1, -46, 2, 40); shape(INK, [[2, -46], [25, -9], [2, -9]]); shape("#ffffff", [[3.500, -42], [22, -10.500], [3.500, -10.500]]); shape("#dfe6f6", [[3.500, -22], [12, -10.500], [3.500, -10.500]]); shape(INK, [[-3, -42], [-20, -9], [-3, -9]]); shape(colour, [[-4.500, -37], [-17, -10.500], [-4.500, -10.500]]); shape("#ffd64a", [[0, -46], [9, -49], [0, -52]]);
    if (dark > 0.3) { const g = c.createRadialGradient(0, -10, 1, 0, -10, 22); g.addColorStop(0, "rgba(255,214,120,.9)"); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.fillRect(-22, -32, 44, 44); } c.restore();
  }
  function dolphin(o, dark) { // one long jump
    const k = (t - o.at) / o.long; if (k < 0 || k > 1) return; const y0 = waterY(o.d); const s = (0.45 + o.d * 1.7) * o.size; const x = o.x + side(0.2 + o.d * 0.65) + (k - 0.5) * 95 * s * o.way; const y = y0 - Math.sin(k * Math.PI) * 42 * s + 5 * s;
    c.save(); c.beginPath(); c.rect(0, 0, W, y0 + 1); c.clip(); c.translate(x, y); c.scale(s * o.way, s); c.rotate((k - 0.5) * 1.9);
    const a = css(mix([92, 142, 196], [44, 60, 124], dark * 0.7)); const b = css(mix([226, 240, 252], [130, 140, 200], dark * 0.7));
    if (o.fish) { shape(INK, [[-9, 0], [-17, -6], [-17, 6]]); oval(INK, 0, 0, 11, 6); oval(o.fish, 0, 0, 9.500, 4.600); shape(o.fish, [[-8, 0], [-15, -4], [-15, 4]]); oval("#fff", 5, -1, 1.700, 1.700); rect(INK, 5, -1.500, 1, 1); c.restore(); }
    else { c.fillStyle = INK; const body = (g) => { c.beginPath(); c.moveTo(-27 - g, -1); c.quadraticCurveTo(-8, -15 - g, 14, -8 - g); c.quadraticCurveTo(21, -6 - g, 23, -2 - g * 0.5); c.lineTo(31 + g, 1); c.lineTo(23, 4 + g); c.quadraticCurveTo(6, 11 + g, -27 - g, 2 + g); c.fill(); }; body(1.400); shape(INK, [[-24, 0], [-39, -9], [-34, 0], [-40, 7]]); shape(INK, [[-6, -10], [-13, -22], [6, -10]]); c.fillStyle = a; body(0); shape(a, [[-25, 0], [-36, -7], [-32, 0], [-37, 5]]); shape(a, [[-4, -10], [-10, -19], [4, -10]]); c.fillStyle = b; c.beginPath(); c.moveTo(29, 1.500); c.lineTo(20, 3); c.quadraticCurveTo(4, 8, -20, 1.500); c.quadraticCurveTo(6, 2, 20, 0); c.fill(); shape(a, [[6, 4], [-1, 13], [12, 5]]); rect(INK, 17, -4, 2, 2); rect("#fff", 17, -4, 1, 1); c.restore(); }
    for (const [at, px] of [[0, -0.5], [0.94, 0.5]]) { const q = (k - at) * 4; if (q < 0 || q > 1) continue; const sx = o.x + side(0.2 + o.d * 0.65) + px * 95 * s * o.way; c.globalAlpha = 1 - q; for (let i = 0; i < 12; i += 1) { const w = (i / 11 - 0.5) * 2; oval("#fff", sx + w * 22 * s * q, y0 - Math.sin(q * Math.PI) * (18 - Math.abs(w) * 11) * s, 2.200 * s, 2.200 * s); } c.globalAlpha = 1; }
    if (k > 0.93 && !o.splash) { o.splash = true; rings.push({ at: t, x: o.x + 0.5 * 95 * s * o.way, d: o.d }); if (o.loud) env.play("splash", 0.25); }
  }
  function whales(dark) {
    const k = (t - whale) / 11; if (k > 1) { if (Math.random() < 0.0012) whale = t; return; } if (k < 0) return; const d = 0.17; const y = waterY(d); const x = W * 0.42 + side(0.33) + k * 34; const up = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 13; c.save(); c.beginPath(); c.rect(0, 0, W, y); c.clip(); oval(INK, x, y + 15 - up, 38, 15); oval(css(mix([72, 108, 172], [34, 44, 104], dark * 0.7)), x, y + 16 - up, 36.500, 14); rect(INK, x + 23, y + 9 - up, 2, 2);
    if (k > 0.2 && k < 0.6) { const j = (k - 0.2) / 0.4; for (let i = 0; i < 26; i += 1) { const q = (i / 26 + t * 0.9) % 1; const w = (i % 5 - 2) / 2; c.globalAlpha = (1 - q) * Math.min(1, (1 - j) * 4); oval("#fff", x + 12 + w * q * 15, y - 4 - up + 10 - Math.sin(q * 2.2) * 30, 1.800, 1.800); } }
    if (k > 0.72) { const j = Math.sin((k - 0.72) / 0.28 * Math.PI) * 25; shape(INK, [[x - 40, y + 2], [x - 38, y - j], [x - 53, y - j - 9], [x - 36, y - j - 5], [x - 20, y - j - 9], [x - 33, y - j], [x - 32, y + 2]]); }
    c.restore(); c.globalAlpha = 1;
  }
  function beach(s) {
    const y0 = shoreAt(); const o = side(0.95); const sand = css(mix(mix([250, 226, 176], [74, 68, 118], s.dark * 0.85), [246, 180, 140], s.warm * 0.6)); const wet = css(mix(mix([222, 188, 142], [56, 54, 104], s.dark * 0.85), [214, 136, 126], s.warm * 0.6)); const tide = Math.sin(t * 0.65); const line = (x, off) => y0 + Math.sin((x - o) / 46) * 3 + Math.sin((x - o) / 19) * 1.500 + off;
    const strip = (off, colour) => { c.fillStyle = colour; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, line(x, off)); c.lineTo(W + 6, H); c.fill(); };
    strip(4, wet); strip(17, sand); c.globalAlpha = 0.5; const film = (off, high, colour) => { c.fillStyle = colour; c.beginPath(); for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, line(x, off) + Math.sin(x / 15 + t) * 1.200); for (let x = W + 6; x >= 0; x -= 6) c.lineTo(x, line(x, off + high) + Math.sin(x / 9 - t * 0.8) * 1.200); c.fill(); }; const wash = 8 + tide * 7;
    film(-3, wash + 2, css(mix([160, 236, 226], [60, 100, 160], s.dark))); c.globalAlpha = 0.95; film(wash - 2, 3, "#fff"); c.globalAlpha = 0.55; film(-9 - tide * 3, 2.500, "#fff"); film(-20 + tide * 4, 1.500, "#fff"); c.globalAlpha = 1;
    for (let i = 0; i < 26; i += 1) { const x = wrap(i * 61 + o, W + 40) - 20; rect(i % 4 ? wet : "#fff4e4", x, y0 + 21 + (i * 17) % 34, 2, 1); }
    const u = Math.min(1.3, H / 380); const px = W * 0.2 + o; const py = y0 + 21; oval("rgba(60,30,60,.25)", px + 6, py + 3, 30 * u, 4 * u); rect("#fff4e0", px - 1, py - 44 * u, 3, 45 * u); for (let i = 0; i < 6; i += 1) shape(i % 2 ? "#fff8ea" : "#ff7a6a", [[px, py - 56 * u], [px + (i - 3) * 11 * u, py - 37 * u], [px + (i - 2) * 11 * u, py - 37 * u]]); oval("#e8b24a", px + 25 * u, py - 1, 7 * u, 5 * u); oval("#ff8fb0", px + 25 * u, py - 1, 3 * u, 5 * u); // a parasol and a beach ball
    palm(W * 0.055 + o * 1.05, y0 + 38, 1.1 * u, 1, s); palm(W * 0.95 + o * 1.05, y0 + 34, 1.25 * u, -1, s);
  }
  function palm(x, y, k, way, s) {
    const bark = css(mix([150, 96, 70], [52, 40, 84], s.dark * 0.8)); const leaf = [[52, 138, 92], [96, 180, 98]].map((a) => css(mix(mix(a, [26, 40, 90], s.dark * 0.75), [150, 90, 100], s.warm * 0.4))); const wind = Math.sin(t * 0.8 + x) * 0.05; const tx = x + 26 * k * way + wind * 60; const ty = y - 118 * k;
    c.lineCap = "round"; for (const [w, colour] of [[10 * k, INK], [7 * k, bark]]) { c.strokeStyle = colour; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2 * k * way, y - 66 * k, tx, ty); c.stroke(); }
    for (let i = 0; i < 9; i += 1) { const a = -Math.PI / 2 + (i - 4) * 0.52 + wind * (1 + i % 2); const long = 56 * k; const ex = tx + Math.cos(a) * long; const ey = ty + Math.sin(a) * long * 0.7 + 24 * k; const mx = tx + Math.cos(a) * long * 0.6; const my = ty + Math.sin(a) * long * 0.8 - 6 * k; for (const [g, colour] of [[6.500, INK], [5, leaf[i % 2]]]) { c.fillStyle = colour; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my - g * k, ex, ey); c.quadraticCurveTo(mx, my + g * k * 1.3, tx, ty); c.fill(); } }
    oval(INK, tx - 3 * k, ty + 5 * k, 5 * k, 5 * k); oval("#8a5a44", tx - 3 * k, ty + 5 * k, 3.800 * k, 3.800 * k); oval(INK, tx + 5 * k, ty + 6 * k, 5 * k, 5 * k); oval("#a06a4c", tx + 5 * k, ty + 6 * k, 3.800 * k, 3.800 * k);
  }

  // ---------- close by: the balcony, the curtains and your feet ----------
  function inside(s) {
    const u = Math.min(W, H * 1.25) / 440; const dim = s.dark * 0.42; const tint = (hex) => { const n = parseInt(hex.slice(1), 16); return css(mix([n >> 16, n >> 8 & 255, n & 255], [40, 30, 90], dim)); }; const cloth = drapes || CLOTH[house]; const o = side(1.15); const rail = H * 0.79 - look[1] * H * 0.09; const foot = rail + 52 * u;
    const step = 17 * u; const from = wrap(o, step) - step; for (let x = from; x < W + step; x += step) { shape(tint(INK), [[x - 2 * u, rail], [x + 2 * u, rail], [x + 2 * u, foot], [x - 2 * u, foot]]); oval(tint(INK), x, rail + 20 * u, 6 * u, 13 * u); oval(tint("#e2cebe"), x, rail + 20 * u, 4.800 * u, 11.800 * u); oval(tint("#fffcf4"), x - 1.200 * u, rail + 17 * u, 2 * u, 7 * u); rect(tint(GOLD[2]), x - 5 * u, rail + 32 * u, 10 * u, 2 * u); rect(tint(GOLD[2]), x - 5 * u, rail + 7 * u, 10 * u, 2 * u); }
    rect(tint(INK), 0, rail - 8 * u, W, 12 * u); rect(tint("#fffcf4"), 0, rail - 7 * u, W, 4 * u); rect(tint("#e2cebe"), 0, rail - 3 * u, W, 4 * u); rect(tint(GOLD[2]), 0, rail + 1 * u, W, 2 * u); // the marble rail
    for (let i = -2; i < 4; i += 1) { const x = W * 0.5 + (i - 1) * 250 * u + 125 * u + o; if (x < -60 || x > W + 60) continue; oval(tint("#24584a"), x, rail - 14 * u, 25 * u, 11 * u); for (let q = 0; q < 13; q += 1) { const fx = x + Math.sin(q * 2.4) * 22 * u; const fy = rail - 16 * u + Math.cos(q * 3.1) * 8 * u; oval(tint(["#ff8fb0", "#ffd64a", "#fff4f0", "#c86ad0"][q % 4]), fx, fy, 3.400 * u, 3.200 * u); rect(tint("#fff6c0"), fx, fy, 1, 1); } }
    rect(tint(INK), 0, foot - 1, W, H); for (let y = foot; y < H; y += 1) { const k = (y - foot) / Math.max(1, H - foot); rect(tint(Math.floor(5 / (k + 0.35)) % 2 ? "#f0dcc8" : "#fbeedd"), 0, y, W, 1); } c.strokeStyle = tint("#d6a878"); c.lineWidth = 1; for (let i = -12; i <= 12; i += 1) { c.beginPath(); c.moveTo(W / 2 + i * 34 * u + o, foot); c.lineTo(W / 2 + i * 92 * u + o * 1.4, H); c.stroke(); }
    // your pet looks at the sea too
    const pet = env.pet(); const ox = W / 2 + side(1.35); if (pet && pet.complete && pet.naturalWidth) { const k = Math.min(1.5 * u, 92 * u / pet.naturalHeight); const w = pet.naturalWidth * k; const h = pet.naturalHeight * k; const breath = 1 + Math.sin(t * 2.2) * 0.02; const px = Math.max(w / 2 + 4, ox - 136 * u); oval("rgba(50,24,60,.28)", px, H - 13 * u, w * 0.36, 5 * u); c.imageSmoothingEnabled = false; c.drawImage(pet, Math.round(px - w / 2), Math.round(H - 12 * u - h * breath), Math.round(w), Math.round(h * breath)); }
    // a velvet stool with your bunny slippers on it
    const top = H - 47 * u; oval("rgba(50,24,60,.3)", ox, H - 1, 86 * u, 8 * u); c.fillStyle = tint(INK); c.beginPath(); c.roundRect(ox - 80 * u, top, 160 * u, 70 * u, 16 * u); c.fill(); c.fillStyle = tint(cloth[1]); c.beginPath(); c.roundRect(ox - 78 * u, top + 2 * u, 156 * u, 68 * u, 14 * u); c.fill(); c.fillStyle = tint(cloth[2]); c.beginPath(); c.roundRect(ox - 74 * u, top + 3 * u, 148 * u, 16 * u, 9 * u); c.fill();
    for (let i = -3; i <= 3; i += 1) { oval(tint(cloth[0]), ox + i * 21 * u, top + 30 * u, 3 * u, 3 * u); oval(tint(GOLD[2]), ox + i * 21 * u, top + 29.500 * u, 2 * u, 2 * u); } rect(tint(GOLD[2]), ox - 78 * u, H - 7 * u, 156 * u, 3 * u);
    for (const d of [-1, 1]) { const wiggle = Math.sin(t * 1.1 + d) > 0.86 ? Math.sin(t * 9) * 0.09 : 0; c.save(); c.translate(ox + d * 27 * u, top + 9 * u); c.rotate(d * 0.13 + wiggle * d); c.scale(u, u); for (const e of [-1, 1]) { c.save(); c.translate(e * 9, -32); c.rotate(e * 0.22 + Math.sin(t * 1.6 + e + d) * 0.05); oval(tint(INK), 0, -13, 6.700, 17.500); oval(tint("#fffaf4"), 0, -13, 5.300, 16); oval(tint("#ffb4c8"), 0, -12, 2.600, 11.500); c.restore(); } oval(tint(INK), 0, -14, 21.500, 24.500); oval(tint("#f0e2e4"), 0, -14, 20, 23); oval(tint("#fffaf4"), -1, -16, 18, 20); rect(tint(INK), -9, -18, 3, 4); rect(tint(INK), 6, -18, 3, 4); rect("#fff", -9, -18, 1, 1); rect("#fff", 6, -18, 1, 1); oval(tint("#ff8fb0"), 0, -11, 2.600, 2); oval(tint("#ffc8d6"), -11, -10, 3.500, 2.200); oval(tint("#ffc8d6"), 11, -10, 3.500, 2.200); c.restore(); }
    drink(u, tint);
    // curtains in the wind
    for (const d of [-1, 1]) { const edge = d < 0 ? 0 : W; const base = Math.min(W * 0.15, 80 * u) + side(1.6) * -d * 0.22; const w = Math.max(10, base); const blow = (y) => Math.sin(t * 0.9 + y / 60 + d) * 5 * u * (y / H); const at = (q, y) => edge - d * (w * q * (1 + 0.55 * Math.cos(y / H * 3.6)) + blow(y) * q); const line = (q) => { for (let y = 0; y <= H; y += 12) c.lineTo(at(q, y), y); }; c.fillStyle = tint(INK); c.beginPath(); c.moveTo(edge, 0); line(1.05); c.lineTo(edge, H); c.fill(); for (let n = 6; n > 0; n -= 1) { c.fillStyle = tint(cloth[n % 2 ? 1 : 2]); c.beginPath(); c.moveTo(edge, 0); line(n / 6); c.lineTo(edge, H); c.fill(); } c.strokeStyle = tint(GOLD[2]); c.lineWidth = 2.500 * u; c.beginPath(); line(0.98); c.stroke(); }
    const swag = 5; for (let n = 0; n < swag; n += 1) { const a = W * n / swag; const b = W * (n + 1) / swag; for (const [deep, colour] of [[31, INK], [29, GOLD[2]], [26, cloth[1]], [15, cloth[2]], [6, cloth[1]]]) { c.fillStyle = tint(colour); c.beginPath(); c.moveTo(a, 0); c.quadraticCurveTo((a + b) / 2, deep * 2 * u, b, 0); c.fill(); } } rect(tint(INK), 0, 0, W, 6 * u); rect(tint(GOLD[2]), 0, 0, W, 4 * u);
  }
  const glass = (u) => { const k = sip > 0 ? Math.sin(Math.min(1, (1.6 - sip) / 1.6) * Math.PI) : 0; return [Math.min(W - 44 * u, W / 2 + side(1.35) + 142 * u) * (1 - k) + W * 0.56 * k, H - 22 * u - 34 * u * k, u * (1 + k * 0.9), k]; };
  function drink(u, tint) {
    const tx = Math.min(W - 44 * u, W / 2 + side(1.35) + 142 * u); oval(tint(INK), tx, H - 13 * u, 37 * u, 11.500 * u); oval(tint(GOLD[2]), tx, H - 14 * u, 35 * u, 9.500 * u); oval(tint("#c8f0ee"), tx, H - 15 * u, 30 * u, 7 * u);
    const [x, y, k] = glass(u); c.save(); c.translate(x, y + 6 * u); c.scale(k, k); shape(INK, [[-14, -45], [14, -45], [10, 2], [-10, 2]]); shape("#dff6fa", [[-12.500, -43.500], [12.500, -43.500], [9, 0.500], [-9, 0.500]]); const h = 36 * left; if (h > 1) { const w = 9 + 3 * left; shape("#ff9a4a", [[-w + 0.500, -1 - h], [w - 0.500, -1 - h], [8, -1], [-8, -1]]); shape("#ff5e78", [[-8.900, -1 - h * 0.4], [8.900, -1 - h * 0.4], [8, -1], [-8, -1]]); rect("#fff0c0", -w + 1, -1 - h, w * 2 - 2, 2); for (let i = 0; i < 4; i += 1) rect("#fff", -5 + i * 3.500, -4 - ((t * 9 + i * 11) % Math.max(4, h - 4)), 1.500, 1.500); }
    c.globalAlpha = 0.7; rect("#fff", -9, -38, 2, 26); c.globalAlpha = 1; c.strokeStyle = "#ff8fb0"; c.lineWidth = 3; c.beginPath(); c.moveTo(-2, -8); c.lineTo(8, -56); c.lineTo(17, -59); c.stroke(); rect("#8a5a44", -8, -64, 1.500, 26); shape(INK, [[-26, -55], [-7, -71], [12, -55]]); shape("#5cced4", [[-23, -56], [-7, -69.500], [9, -56]]); shape("#fff4d8", [[-13, -56], [-7, -69.500], [-2, -56]]); oval(INK, 14, -44, 7.500, 7.500); oval("#ffd64a", 14, -44, 6, 6); oval("#fff0a4", 14, -44, 3.600, 3.600); c.restore();
  }

  // ---------- running ----------
  function draw() {
    fit(); const s = air(); c.setTransform(1, 0, 0, 1, 0, 0); const { night, warm } = sky(s); islands(s, night); sea(s, night, warm);
    rings = rings.filter((r) => t - r.at < 2.2); rings.forEach((r) => { const k = (t - r.at) / 2.2; c.globalAlpha = (1 - k) * 0.8; c.strokeStyle = "#fff"; c.lineWidth = 1.3; for (const m of [1, 0.55]) { c.beginPath(); c.ellipse(r.x + side(0.2 + r.d * 0.65), waterY(r.d), (4 + k * 34) * (0.4 + r.d) * m, (1.500 + k * 9) * (0.3 + r.d) * m, 0, 0, 7); c.stroke(); } }); c.globalAlpha = 1;
    whales(s.dark); const fleet = [[0.06, 5, 40, "#ff7a6a"], [0.13, -3.500, 300, "#ffd64a"], [0.36, 6.500, 560, "#5cced4"]]; const swim = jumps.filter((o) => t < o.at + o.long); jumps = swim; [...fleet.map(([d, pace, off, colour]) => ({ d, go: () => boat(d, wrap(t * pace + off + side(0.2 + d * 0.65), W + 160) - 80, colour, s.dark) })), ...swim.map((o) => ({ d: o.d, go: () => dolphin(o, s.dark) }))].sort((a, b) => a.d - b.d).forEach((o) => o.go());
    beach(s); if (s.rain > 0.2) { c.strokeStyle = "rgba(226,240,255,.5)"; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 150 * s.rain; i += 1) { const x = wrap(i * 61.8 - t * 40, W); const y = wrap(i * 37.7 + t * 430, H * 0.8); c.moveTo(x, y); c.lineTo(x - 1.500, y + 9); } c.stroke(); }
    inside(s);
    if (s.dark > 0.2) { const g = c.createRadialGradient(W / 2, H, 10, W / 2, H, H * 0.55); g.addColorStop(0, `rgba(255,190,100,${0.2 * s.dark})`); g.addColorStop(1, "rgba(255,190,100,0)"); c.fillStyle = g; c.fillRect(0, H * 0.4, W, H * 0.6); } // the lamps behind you
    if (warm) { c.fillStyle = `rgba(255,140,80,${0.07 * s.warm})`; c.fillRect(0, 0, W, H); }
  }
  function pod() { const d = any(0.28, 0.62); const x = any(W * 0.25, W * 0.72); const way = Math.random() < 0.5 ? -1 : 1; const many = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < many; i += 1) jumps.push({ at: t + i * 0.32, long: 1.5, x: x - i * 27 * way, d: d + i * 0.03, way, size: i === 2 ? 0.7 : 1, loud: !i }); }
  function frame(now) {
    if (!open) return; const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (!env.calm()) t += dt; if (sip > 0) { sip = Math.max(0, sip - dt); if (!sip && left <= 0.05) { left = 1; env.play("page", 0.4); } }
    look = look.map((v, i) => v + (aim[i] - v) * (1 - Math.exp(-6 * dt))); if ((nextPod -= dt) < 0 && !env.calm()) { nextPod = any(6, 12); pod(); }
    draw(); requestAnimationFrame(frame);
  }
  function rush(on) { // soft waves, very quiet so that the music stays in front
    try { const ac = env.speaker(); if (on) { const len = ac.sampleRate * 6; const b = ac.createBuffer(1, len, ac.sampleRate); const d = b.getChannelData(0); let v = 0; for (let i = 0; i < len; i += 1) { v = v * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = v * 4 * Math.sin(i / len * Math.PI) ** 2; } const s = ac.createBufferSource(); const g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(0.07, ac.currentTime, 0.8); s.connect(g).connect(env.output()); s.start(); waves = { s, g }; } else if (waves) { waves.g.gain.setTargetAtTime(0, ac.currentTime, 0.15); waves.s.stop(ac.currentTime + 0.8); waves = null; } } catch (e) { waves = null; }
  }
  function start(n, colours) { if (open) return; house = n; drapes = colours || null; open = true; look = [0, -0.6]; aim = [0, 0]; jumps = []; rings = []; nextPod = 2.5; whale = t + any(9, 20); when = 0; time(); $("seaview").hidden = false; rush(true); last = performance.now(); fit(); draw(); requestAnimationFrame(frame); }
  function close() { if (!open) return; open = false; drag = null; $("seaview").hidden = true; rush(false); document.activeElement?.blur(); env.done(); }
  const time = () => { $("seaview-time").firstElementChild.src = "art/ui/" + ICONS[TIMES[when]] + ".png"; };
  function tap(x, y) {
    const u = Math.min(W, H * 1.25) / 440; const [gx, gy] = glass(u); if (!sip && Math.abs(x - gx) < 34 * u && y > gy - 72 * u) { sip = 1.6; left = Math.max(0, left - 0.25); env.play("slurp", 0.6); return; }
    if (y < horizon() || y > shoreAt()) return; const d = Math.max(0.03, ((y - horizon()) / (shoreAt() - horizon())) ** (1 / 1.7)); const at = x - side(0.2 + d * 0.65); rings.push({ at: t, x: at, d }); env.play("splash", 0.2); jumps.push({ at: t + 0.15, long: 0.9, x: at, d, way: Math.random() < 0.5 ? -1 : 1, size: 0.75, fish: ["#ff9a4a", "#ffd64a", "#ff7ab0", "#7ae0c8"][Math.floor(Math.random() * 4)] });
  }
  const spot = (event) => { const b = canvas.getBoundingClientRect(); return [(event.clientX - b.left) / b.width * W, (event.clientY - b.top) / b.height * H]; }; const limit = (v) => Math.max(-1, Math.min(1, v));
  canvas.addEventListener("pointerdown", (event) => { drag = { x: event.clientX, y: event.clientY, from: [...aim], far: 0 }; try { canvas.setPointerCapture(event.pointerId); } catch (e) {} });
  canvas.addEventListener("pointermove", (event) => { if (!drag) return; const dx = event.clientX - drag.x; const dy = event.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); if (drag.far > 6) aim = [limit(drag.from[0] - dx / innerWidth * 2.4), limit(drag.from[1] - dy / innerHeight * 2.4)]; });
  canvas.addEventListener("pointerup", (event) => { if (drag && drag.far <= 6) tap(...spot(event)); drag = null; }); canvas.addEventListener("pointercancel", () => { drag = null; });
  $("seaview-leave").addEventListener("click", close); $("seaview-music").addEventListener("click", () => env.music()); $("seaview-time").addEventListener("click", () => { when = (when + 1) % TIMES.length; time(); });
  addEventListener("keydown", (event) => {
    if (!open || env.panel()) return; event.stopImmediatePropagation(); if (event.ctrlKey || event.metaKey || event.altKey) return; const key = event.key.toLowerCase(); if (key === "escape" || (key === "f" && !event.repeat)) close();
    const by = { arrowleft: [-0.3, 0], a: [-0.3, 0], arrowright: [0.3, 0], d: [0.3, 0], arrowup: [0, -0.3], w: [0, -0.3], arrowdown: [0, 0.3], s: [0, 0.3] }[key]; if (by) { event.preventDefault(); aim = [limit(aim[0] + by[0]), limit(aim[1] + by[1])]; }
  });
  return { start, close, tap, get open() { return open; }, get state() { return { t, W, H, look, jumps: jumps.length, rings: rings.length, sip, left, when: TIMES[when], u: glass(Math.min(W, H * 1.25) / 440) }; } };
}
