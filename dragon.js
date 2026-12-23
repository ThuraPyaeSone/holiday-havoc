// The sky dragon: how it swirls, how it looks when you ride it, and what you can do in the dragon world.
const SKYLAND = {
  hoops: 12, // in one race
  time: 45, // seconds for the race
  coin: 1, // for each hoop
  done: 10, // for all of them
  best: 20, // for a new best time
  egg: [40, 90], // coins from the egg, once a day
};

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
  place(n, pic("tail"), 66, 32);
  for (let i = n - 1; i > 0; i -= 1) {
    if (legs.includes(i)) place(i, pic("leg"), 20, 6, 12);
    place(i, pic("body"), 10, 34);
  }
  place(0, pic(wide ? "head1" : "head0"), 46, 54);
  return points;
}

// The one you ride: (x, y) is the seat.
function drawMountDragon(pen, picture, x, y, face, t, kind = "jade") {
  const wave = (u) => Math.sin(u / 17 - t * 5) * Math.min(7, 2 + Math.abs(u) * 0.09);
  drawWyrm(pen, picture, { kind, small: true, u: 66, step: 2, n: 25, size: 1.35,
    path: (u) => ({ x: x + face * u, y: y + 13 + wave(u) - Math.max(0, u - 20) * 0.6 + Math.max(0, -u - 50) * -0.14 }) });
}

// Two wild dragons play behind the clouds.
function drawWildDragons(pen, picture, w, t) {
  [["ember", 0.33, 0, 300, 96], ["dusk", 0.27, 3, 860, 74]].forEach(([kind, pace, off, cx, cy]) => {
    drawWyrm(pen, picture, { kind, small: true, u: t * pace + off, step: 0.012, n: 26, size: 0.8,
      path: (u) => ({ x: cx + Math.sin(u) * w * 0.2, y: cy + Math.sin(u * 3) * 24, z: Math.cos(u) * 0.5 }) });
  });
}

// The hoop race in the dragon world.
function makeHoops({ blocked, size, me, earn, play, tip, store, spark, done }) {
  let race = null;
  const best = () => { const v = Number(store("hoops")); return v > 0 && v < 1000 ? v : 0; };
  function start() {
    const [w, h] = size;
    const list = [];
    let from = [me.x, me.y];
    while (list.length < SKYLAND.hoops) {
      let spot = null;
      for (let i = 0; i < 60; i += 1) {
        const p = [80 + Math.random() * (w - 160), 230 + Math.random() * (h - 290)];
        const far = Math.hypot(p[0] - from[0], p[1] - from[1]);
        if (blocked(p[0], p[1], 20)) continue;
        spot = p;
        if (far > 170 && far < 420) break;
      }
      from = spot || [w / 2, h * 0.7];
      list.push(from);
    }
    race = { list, i: 0, t: 0 };
    play("gong");
    tip("Fly through " + SKYLAND.hoops + " hoops!" + (best() ? " Your best: " + best().toFixed(1) + "s" : ""));
  }
  function step(dt) {
    if (!race) return;
    race.t += dt;
    if (race.t > SKYLAND.time) { race = null; play("lost"); tip("Time's up! Ring the gong to try again."); return; }
    const [x, y] = race.list[race.i];
    if (Math.hypot(me.x - x, me.y - y) > 36) return;
    race.i += 1;
    spark(x, y - 34);
    if (race.i < race.list.length) { play("chest", 0.7); earn(SKYLAND.coin); return; }
    const time = Math.round(race.t * 10) / 10;
    const record = !best() || time < best();
    race = null;
    if (record) store("hoops", time);
    earn(SKYLAND.coin + SKYLAND.done + (record ? SKYLAND.best : 0));
    play("win", 0.7);
    tip(record ? "New best time: " + time.toFixed(1) + "s!" : "All hoops in " + time.toFixed(1) + "s!");
    done(time);
  }
  function hoop(pen, x, y, now, t, front) { // the far half goes behind you
    const r = now ? 27 + Math.sin(t * 6) * 2 : 21;
    pen.save();
    pen.globalAlpha = now ? 1 : 0.4;
    for (const [width, colour] of [[9, "#2d1b3e"], [5, now ? "#ffd64a" : "#c8a8ff"], [2, "#fff8d0"]]) {
      pen.strokeStyle = colour;
      pen.lineWidth = width;
      pen.beginPath();
      pen.ellipse(x, y - 34, r * 0.55, r * 1.15, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5);
      pen.stroke();
    }
    pen.restore();
  }
  function draw(pen, t, front, words) {
    if (!race) return;
    const { list, i } = race;
    if (list[i + 1]) hoop(pen, ...list[i + 1], false, t, front);
    hoop(pen, ...list[i], true, t, front);
    if (!front) return;
    const a = Math.atan2(list[i][1] - me.y, list[i][0] - me.x);
    pen.save();
    pen.translate(me.x + Math.cos(a) * 74, me.y - 40 + Math.sin(a) * 62);
    pen.rotate(a);
    pen.fillStyle = "#2d1b3e"; pen.beginPath(); pen.moveTo(15, 0); pen.lineTo(-9, -12); pen.lineTo(-4, 0); pen.lineTo(-9, 12); pen.fill();
    pen.fillStyle = "#ffd64a"; pen.beginPath(); pen.moveTo(10, 0); pen.lineTo(-5, -7); pen.lineTo(-1, 0); pen.lineTo(-5, 7); pen.fill();
    pen.restore();
    words(i + "/" + list.length + "   " + race.t.toFixed(1));
  }
  return { start, step, draw, stop() { race = null; }, get on() { return Boolean(race); }, get goal() { return race && race.list[race.i]; } };
}
