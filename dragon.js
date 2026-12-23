// The sky dragon: how it swirls, how it looks when you ride it, and what you can do in the dragon world.
const SKYLAND = {
  egg: [40, 90], // coins from the egg, once a day
};

const still4 = matchMedia("(prefers-reduced-motion: reduce)");
// A dragon is a head, rings, legs and a tail along a path. path(u) gives { x, y, z } and
// u grows towards the front. z is -1 far away to 1 close by. Returns where the rings are.
function drawWyrm(pen, picture, { kind = "jade", small = false, path, u, step = 0.03, n = 30, size = 1, side = 0, wide = false }) {
  const k = small ? 0.5 : 1;
  const pic = (part) => picture("dragon/" + kind + "_" + part + (small ? "_s" : ""));
  const points = [{ ...path(u), at: u }];
  const thick = (i) => { const v = i / n; return v < 0.15 ? 0.72 + v / 0.15 * 0.28 : 1 - (v - 0.15) / 0.85 * 0.58; };
  let at = u;
  let last = points[0];
  for (let i = 1; i <= n; i += 1) { // rings at even distances, however fast the path runs
    let left = 14 * k * size * thick(i) * (1 + (last.z || 0) * 0.3);
    let p = last;
    for (let tries = 0; tries < 40 && left > 0; tries += 1) {
      at -= step;
      const q = path(at);
      left -= Math.hypot(q.x - p.x, q.y - p.y);
      p = q;
    }
    last = { ...p, at };
    points.push(last);
  }
  const place = (i, image, ax, ay, dy = 0) => {
    const p = points[i];
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n, i + 1)];
    if (!image.complete || !image.naturalWidth) return;
    if (side && (p.z || 0) * side < 0) return;
    const angle = Math.atan2(a.y - b.y, a.x - b.x);
    const s = size * (i ? thick(i) : 1) * (1 + (p.z || 0) * 0.3);
    pen.save();
    pen.translate(p.x, p.y);
    pen.rotate(angle);
    pen.scale(s, Math.cos(angle) < 0 ? -s : s);
    pen.drawImage(image, -ax * k, (dy - ay) * k);
    pen.restore();
  };
  const legs = [Math.round(n * 0.2), Math.round(n * 0.6)];
  // The wings beat: they are drawn flatter and higher in turn. The far one goes behind the body.
  const wing = (far) => {
    const i = Math.max(1, Math.round(n * 0.16)); const p = points[i]; const a = points[i - 1]; const b = points[Math.min(n, i + 2)]; const image = pic("wing");
    if (!image.complete || !image.naturalWidth || (side && (p.z || 0) * side < 0)) return;
    const flap = still4.matches ? 0.6 : Math.cos(performance.now() / 1000 * 6 + (far ? 0.3 : 0)); const beat = 0.95 + flap * 0.4;
    const angle = Math.atan2(a.y - b.y, a.x - b.x); const s = size * (1 + (p.z || 0) * 0.3);
    pen.save(); pen.translate(p.x, p.y); pen.rotate(angle); pen.scale(s, Math.cos(angle) < 0 ? -s : s);
    pen.translate(far ? 12 * k : 0, -6 * k); pen.rotate((0.5 - flap) * -0.4); pen.scale(1.3 * (far ? 0.86 : 1), 1.3 * beat);
    if (far) pen.globalAlpha *= 0.85;
    pen.drawImage(image, -104 * k, -92 * k); pen.restore();
  };
  wing(true);
  place(n, pic("tail"), 66, 32);
  for (let i = n - 1; i > 0; i -= 1) {
    if (legs.includes(i)) place(i, pic("leg"), 20, 6, 12);
    place(i, pic("body"), 10, 34);
  }
  wing(false);
  place(0, pic(wide ? "head1" : "head0"), 46, 54);
  return points;
}

// The one you ride: (x, y) is the seat.
function drawMountDragon(pen, picture, x, y, face, t, kind = "jade") {
  const wave = (u) => Math.sin(u / 17 - t * 5) * Math.min(7, 2 + Math.abs(u) * 0.09);
  drawWyrm(pen, picture, { kind, small: true, u: 66, step: 2, n: 25, size: 1.35,
    path: (u) => ({ x: x + face * u, y: y + 13 + wave(u) - Math.max(0, u - 20) * 0.6 + Math.max(0, -u - 50) * -0.14 }) });
}

// Your dragon as a battle companion: smaller, and its mouth opens when it breathes fire.
function drawDragonPal(pen, picture, x, y, face, t, fire = false) {
  const wave = (u) => Math.sin(u / 13 - t * 5) * Math.min(6, 2 + Math.abs(u) * 0.08);
  drawWyrm(pen, picture, { kind: "jade", small: true, u: 44, step: 2, n: 20, size: 0.95, wide: fire,
    path: (u) => ({ x: x + face * u, y: y + 6 + wave(u) + Math.sin(t * 2.4) * 4 - Math.max(0, u - 12) * 0.6 }) });
}

// The star whale. (x, y) is the middle of its back. big: the large pictures, for the scenes.
function drawStarWhale(pen, picture, x, y, face, t, { size = 1, big = false, tilt = 0 } = {}) {
  const image = picture("dragon/whale" + (t ? [0, 1, 2, 1][Math.floor(t * 5) % 4] : 0) + (big ? "" : "_s"));
  if (!image.complete || !image.naturalWidth) return;
  const k = big ? 1 : 0.62;
  pen.save(); pen.translate(Math.round(x), Math.round(y)); pen.scale(face * size, size); pen.rotate(tilt);
  pen.drawImage(image, Math.round(-114 * k), Math.round(-56 * k)); pen.restore();
}

// Two wild dragons play behind the clouds.
function drawWildDragons(pen, picture, w, t) {
  [["ember", 0.33, 0, 300, 96], ["dusk", 0.27, 3, 860, 74]].forEach(([kind, pace, off, cx, cy]) => {
    drawWyrm(pen, picture, { kind, small: true, u: t * pace + off, step: 0.012, n: 26, size: 0.8,
      path: (u) => ({ x: cx + Math.sin(u) * w * 0.2, y: cy + Math.sin(u * 3) * 24, z: Math.cos(u) * 0.5 }) });
  });
}
