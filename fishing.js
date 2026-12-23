// Fishing: cast, wait for the bite, then keep the bar on the fish until it is yours.
// size is in cm, wild is how fast the fish darts around, often is how common it is,
// and points is what it is worth in a contest.
const FISH = {
  pebble: { points: 1, name: "Pebble Minnow", often: 24, size: [6, 14], wild: 0.5 },
  sunny: { points: 1, name: "Sunny Carp", often: 22, size: [22, 48], wild: 0.55 },
  stripe: { points: 2, name: "Stripe Perch", often: 18, size: [16, 36], wild: 0.7 },
  bubble: { points: 3, name: "Bubble Puffer", often: 10, size: [12, 30], wild: 0.8 },
  koi: { points: 3, name: "Heart Koi", often: 9, size: [30, 62], wild: 0.85, season: ["spring", "summer"] },
  catfish: { points: 4, name: "Top-hat Catfish", often: 8, size: [45, 96], wild: 0.95, season: ["summer", "autumn"] },
  eel: { points: 4, name: "Ribbon Eel", often: 7, size: [50, 110], wild: 1.1, season: ["autumn", "winter", "doom"] },
  ray: { points: 7, name: "Star Ray", often: 4, size: [60, 130], wild: 1.2, season: ["winter", "spring", "doom"] },
  duck: { points: 12, name: "Golden Duckfish", often: 2, size: [20, 44], wild: 1.35 },
  glow: { points: 7, name: "Firefly Fish", often: 4, size: [10, 24], wild: 1.2, only: "normal" },
  snow: { points: 7, name: "Snowflake Fish", often: 4, size: [14, 32], wild: 1.2, only: "xmas" },
  boot: { points: 0, name: "Lonely Boot", often: 5, size: [24, 30], wild: 0.3 },
  moon: { points: 8, name: "Moonfish", often: 9, size: [40, 90], wild: 1.1, when: "night" },
  umbrella: { points: 6, name: "Umbrella Fish", often: 10, size: [18, 44], wild: 0.9, when: "rain" },
  fortune: { points: 8, name: "Fortune Fish", often: 5, size: [28, 88], wild: 1.2, only: "lunar" }, // new kinds go last, albums are saved in this order
  blossom: { points: 6, name: "Blossom Fish", often: 11, size: [16, 38], wild: 0.95, season: ["spring"] },
  melon: { points: 6, name: "Melon Fish", often: 11, size: [24, 58], wild: 0.95, season: ["summer"] },
  maple: { points: 6, name: "Maple Fish", often: 11, size: [20, 46], wild: 0.95, season: ["autumn"] },
  icicle: { points: 6, name: "Icicle Fish", often: 11, size: [18, 52], wild: 0.95, season: ["winter"] },
  berry: { points: 3, name: "Strawberry Fish", often: 10, size: [10, 26], wild: 0.75 },
  panda: { points: 4, name: "Panda Fish", often: 8, size: [20, 46], wild: 0.8 },
  kitty: { points: 4, name: "Kitty Fish", often: 8, size: [18, 42], wild: 0.95 },
  donut: { points: 5, name: "Donut Fish", often: 7, size: [14, 34], wild: 0.85 },
  lolly: { points: 5, name: "Lollipop Fish", often: 7, size: [16, 38], wild: 0.95 },
  cloud: { points: 6, name: "Cloud Fish", often: 9, size: [24, 60], wild: 0.85, when: "rain" },
  boo: { points: 8, name: "Little Boo Fish", often: 9, size: [20, 48], wild: 1.1, when: "night" },
  rainbow: { points: 10, name: "Rainbow Fish", often: 3, size: [26, 64], wild: 1.25 },
  unicorn: { points: 12, name: "Unicorn Fish", often: 2, size: [30, 72], wild: 1.3 },
  crown: { points: 16, name: "King Fish", often: 1.2, size: [40, 99], wild: 1.4 },
};

// Two patches of bubbles move around the lake. A float that lands in one gets a quick
// bite and better fish. They come from the time of day, so friends see the same ones.
function bubbleSpots(water, now = Date.now()) {
  return [0, 1].map((n) => {
    const turn = Math.floor(now / 45000 + n / 2);
    const roll = (i) => { const v = Math.sin(turn * 127.1 + n * 311.7 + i * 74.7) * 43758.5453; return v - Math.floor(v); };
    const { water: [cx, cy, rx, ry], pier } = WORLD.places.lake;
    for (let i = 0; i < 40; i += 2) {
      const a = roll(i) * Math.PI * 2;
      const [x, y] = n ? [cx + Math.cos(a) * rx * 0.63, cy + Math.sin(a) * ry * 0.63] // in reach of the shore
        : roll(i + 1) < 0.4 ? [pier[1][0] + 10 + roll(i) * 130, 125 + roll(i + 5) * 70] // north of the pier
        : [(pier[1][0] + pier[1][2]) / 2 + (roll(i + 1) < 0.7 ? -1 : 1) * (145 + roll(i) * 75), 290 + roll(i + 5) * 45]; // beside it
      if (water(x, y)) return [x, y];
    }
    return [cx - 150, cy];
  });
}

// env: water(x, y), theme(), sound(name), say(text), splash(x, y), caught(kind, cm, extra), count(), when("night" or "rain")
function makeFishing(env) {
  const BITE = 1.1; // seconds to react
  const EASY = 6; // the first few fish are gentle
  let line = null; // { state: aim, cast, wait, bite or reel, t, x, y }
  let held = false;

  // Where the float lands: ahead of you if there is water, or else to the nearest side.
  function spot(p, power = 0.5) {
    const ahead = p.dir || [p.face, 0];
    const wish = 60 + power * 100;
    for (const [dx, dy] of [ahead, [p.face, 0], [0, -1], [-p.face, 0], [0, 1]]) {
      const size = Math.hypot(dx, dy) || 1;
      for (const far of [wish, wish - 20, wish + 20, wish + 40, wish - 40, 100, 130, 160]) {
        const x = p.x + dx / size * far;
        const y = p.y + dy / size * far * 0.8 - (dy / size < -0.6 ? 56 : 0); // clear of your own head
        if (far >= 60 && env.water(x, y)) return [x, y];
      }
    }
    return null;
  }

  // Lucky casts make rare fish more likely.
  function choose(lucky) {
    const weight = (f) => (lucky ? Math.sqrt(f.often) : f.often);
    const list = Object.entries(FISH).filter(([kind, f]) => (!f.only || f.only === env.theme()) && (!f.when || env.when(f.when)) && (!f.season || f.season.includes(env.season())) && !(lucky && kind === "boot"));
    let n = Math.random() * list.reduce((sum, [, f]) => sum + weight(f), 0);
    return (list.find(([, f]) => (n -= weight(f)) < 0) || list[0])[0];
  }
  const measure = (kind, perfect) => { // a perfect catch is always one of the bigger ones
    const [a, b] = FISH[kind].size;
    const k = Math.random() ** 1.4;
    return Math.round(a + (b - a) * (perfect ? 0.5 + k / 2 : k));
  };

  // press starts an aim, answers a bite or pulls the line in. auto is for a quick tap.
  function press(p, auto = false) {
    if (!line) {
      if (!spot(p)) return false;
      line = { state: "aim", t: 0, x: p.x, y: p.y, p, power: 0, auto };
    } else if (line.state === "wait") {
      env.say(line.nibble > 0 ? "Too early! Wait until the float goes under." : "You pull the line in.");
      stop();
    } else if (line.state === "bite") {
      const wild = FISH[line.kind].wild * Math.min(1, 0.55 + env.count() * 0.45 / EASY);
      const quick = line.t < 0.4;
      Object.assign(line, {
        state: "reel", t: 0, wild, fish: 0.4, goal: 0.6, turn: 0, bar: 0.25, speed: 0, got: quick ? 0.5 : 0.35, size: Math.max(0.27, 0.42 - wild * 0.1),
        perfect: true, chest: Math.random() < (line.lucky ? 0.4 : 0.2) ? { at: 0.1 + Math.random() * 0.8, from: 1.2 + Math.random() * 1.5, got: 0 } : null,
      });
      if (quick) env.say("Great hook!");
      env.sound("hook");
      env.splash(line.x, line.y);
    }
    return true;
  }
  function throwLine() {
    const { p, power } = line;
    const at = spot(p, power);
    if (!at) return stop();
    if (Math.abs(at[0] - p.x) > 8) p.face = at[0] > p.x ? 1 : -1;
    line = { state: "cast", t: 0, x: at[0], y: at[1], far: power > 0.92 };
    if (line.far) env.say("Perfect cast!");
    env.sound("cast");
  }
  function hold(on) {
    held = on;
    if (!on && line && line.state === "aim" && !line.auto) throwLine();
  }
  function stop() { line = null; held = false; }

  function reel(dt) {
    const l = line;
    l.turn -= dt;
    if (l.turn <= 0) { l.turn = 0.5 + Math.random() * 1.1 / l.wild; l.goal = 0.06 + Math.random() * 0.88; }
    const most = l.wild * dt * 0.6;
    l.fish += Math.max(-most, Math.min(most, l.goal - l.fish));
    l.speed += (held ? 2.6 : -2.2) * dt;
    l.speed *= Math.exp(-1.6 * dt);
    l.bar += l.speed * dt;
    const top = 1 - l.size;
    if (l.bar < 0 || l.bar > top) { l.bar = Math.max(0, Math.min(top, l.bar)); l.speed *= -0.25; }
    const inside = (v) => v > l.bar - 0.02 && v < l.bar + l.size + 0.02;
    l.on = inside(l.fish);
    let looting = false;
    if (l.chest && l.t > l.chest.from && l.chest.got < 1) {
      looting = inside(l.chest.at);
      l.chest.got = Math.max(0, l.chest.got + (looting ? 0.9 : -0.3) * dt);
      if (l.chest.got >= 1) { env.sound("chest"); env.say("Treasure! Now land the fish."); }
    }
    if (l.t > 1 && !l.on && !looting) l.perfect = false; // going for the treasure does not spoil it
    if (l.t > 0.6) l.got += (l.on ? 0.34 : looting ? -0.08 : -0.22) * dt; // a moment to get ready
    l.click = (l.click || 0) - dt;
    if (l.on && l.click <= 0) { l.click = 0.12; env.sound("reel"); }
    if (l.got >= 1) {
      const { kind, x, y, perfect, golden, chest, lucky } = l;
      stop();
      env.splash(x, y);
      env.caught(kind, measure(kind, perfect), { perfect, golden, lucky, chest: Boolean(chest && chest.got >= 1) });
    } else if (l.got <= 0) {
      stop();
      env.sound("lost");
      env.say("It got away!");
    }
  }

  function step(dt) {
    if (!line) return;
    line.t += dt;
    if (line.state === "aim") {
      line.power = 1 - Math.abs(1 - (line.t / 0.9) % 2); // fills, then empties again
      if (line.auto && line.power >= 0.6) throwLine();
    } else if (line.state === "cast" && line.t >= 0.5) {
      const lucky = bubbleSpots(env.water).some(([x, y]) => Math.hypot(line.x - x, (line.y - y) * 1.4) < 42);
      const kind = choose(lucky);
      const bite = (2 + Math.random() * 4.5) * (lucky ? 0.5 : 1) * (line.far ? 0.65 : 1) * (env.when("rain") ? 0.8 : 1);
      const golden = kind !== "boot" && Math.random() < (lucky ? 0.12 : 0.05);
      Object.assign(line, { state: "wait", t: 0, lucky, kind, golden, bite, nibble: 0, next: Math.max(0.5, bite - 2.4), way: Math.random() * 6.3 });
      if (lucky) env.say("Right in the bubbles!");
      env.sound("plop");
      env.splash(line.x, line.y);
    } else if (line.state === "wait") {
      line.nibble = Math.max(0, line.nibble - dt);
      line.next -= dt;
      if (line.next <= 0 && line.bite - line.t > 0.6) { line.next = 0.7 + Math.random() * 0.6; line.nibble = 0.3; env.sound("nibble"); }
      if (line.t >= line.bite) { line.state = "bite"; line.t = 0; env.sound("bite"); env.splash(line.x, line.y); env.buzz(); }
    } else if (line.state === "bite" && line.t > BITE) {
      stop();
      env.sound("lost");
      env.say("Too slow! It swam off with the bait.");
    } else if (line.state === "reel") reel(dt);
  }

  // What friends need to see: [state, x, y, nibbling]
  const share = () => (line ? [line.state, Math.round(line.x), Math.round(line.y), line.nibble > 0] : null);

  return {
    press, stop, step, share, choose, measure, hold,
    canCast: (p) => Boolean(spot(p)),
    get line() { return line; },
    get busy() { return Boolean(line && line.state === "reel"); },
  };
}

// ---------- drawing ----------
// One angler's rod, line and float. shared is [state, x, y, nibbling], t is seconds since the cast.
function drawRod(c, p, shared, clock, t) {
  const [state, fx, fy, nibble] = shared;
  const hand = [p.x + p.face * 12, p.y - 24];
  const bend = state === "reel" ? Math.sin(clock * 22) * 2 + 9 : state === "bite" ? 7 : 0;
  const swing = state === "aim" ? 0 : state === "cast" ? Math.min(1, t / 0.25) : 1;
  const tip = [p.x + p.face * (-20 + 58 * swing), p.y - 72 + bend + (1 - swing) * 8];
  let x = fx;
  let y = fy;
  if (state === "cast") {
    const k = Math.max(0, Math.min(1, (t - 0.12) / 0.38));
    x = tip[0] + (fx - tip[0]) * k;
    y = tip[1] + (fy - tip[1]) * k - Math.sin(k * Math.PI) * 30;
  } else if (state === "reel") { x += Math.sin(clock * 9) * 7; y += Math.cos(clock * 7) * 3; }
  c.lineCap = "round";
  for (const [colour, wide] of [["#2d1b3e", 4], ["#c28250", 2]]) {
    c.strokeStyle = colour; c.lineWidth = wide;
    c.beginPath(); c.moveTo(...hand); c.quadraticCurveTo((hand[0] + tip[0]) / 2, (hand[1] + tip[1]) / 2 - 5, ...tip); c.stroke();
  }
  if (state === "aim") return;
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(...tip); c.quadraticCurveTo((tip[0] + x) / 2, (tip[1] + y) / 2 + (state === "reel" ? 0 : 14), x, y - 5); c.stroke();
  if (state !== "cast") {
    const ring = (clock * 0.7) % 1;
    c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ring)})`; c.lineWidth = 1;
    c.beginPath(); c.ellipse(x, y, 4 + ring * 12, (4 + ring * 12) * 0.5, 0, 0, 7); c.stroke();
  }
  const dip = state === "bite" || state === "reel" ? 5 : nibble ? 2 + Math.sin(clock * 30) : Math.sin(clock * 2.4);
  c.save();
  c.beginPath(); c.rect(x - 8, y - 14, 16, 15); c.clip(); // the part under water is hidden
  c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y - 4 + dip, 5, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y - 4 + dip, 3.8, 0, 7); c.fill();
  c.fillStyle = "#e85650"; c.beginPath(); c.arc(x, y - 4 + dip, 3.8, Math.PI, 0); c.fill();
  c.restore();
}

// The bar beside you while a fish is on the line.
function drawReel(c, line, x, y, icon) {
  const tall = 96;
  const at = (v) => y + tall - v * tall;
  c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - 4, y - 5, 34, tall + 10, 7); c.fill();
  c.fillStyle = "#3a86b4"; c.fillRect(x, y, 16, tall);
  c.fillStyle = line.on ? "#8fe36a" : "#d6c04e"; c.beginPath(); c.roundRect(x, at(line.bar + line.size), 16, line.size * tall, 4); c.fill();
  c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(x + 2, at(line.bar + line.size) + 2, 3, line.size * tall - 4);
  c.fillStyle = "#1c1430"; c.fillRect(x + 19, y, 7, tall);
  c.fillStyle = line.got > 0.6 ? "#6fdc6a" : line.got > 0.3 ? "#ffd166" : "#f0564e"; c.fillRect(x + 20, at(line.got), 5, line.got * tall);
  const chest = line.chest;
  if (chest && line.t > chest.from && chest.got < 1) {
    const cy = at(chest.at);
    drawChest(c, x + 8, cy);
    c.fillStyle = "#2d1b3e"; c.fillRect(x - 1, cy + 7, 18, 4);
    c.fillStyle = "#fff"; c.fillRect(x, cy + 8, 16 * chest.got, 2);
  }
  icon(x + 8, at(line.fish));
  if (chest && chest.got >= 1) drawChest(c, x + 13, y - 14);
}
function drawChest(c, x, y) {
  c.fillStyle = "#2d1b3e"; c.fillRect(x - 8, y - 6, 16, 12);
  c.fillStyle = "#c28250"; c.fillRect(x - 7, y - 5, 14, 10);
  c.fillStyle = "#e8b472"; c.fillRect(x - 7, y - 5, 14, 3);
  c.fillStyle = "#ffd166"; c.fillRect(x - 2, y - 2, 4, 4);
}

// How hard you will throw. The top of the bar is a perfect cast.
function drawPower(c, power, x, y) {
  c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - 30, y - 6, 60, 12, 5); c.fill();
  c.fillStyle = "#8fe36a"; c.fillRect(x + 23, y - 3, 4, 6);
  c.fillStyle = power > 0.92 ? "#fff" : "#ffd166"; c.fillRect(x - 27, y - 3, 54 * power, 6);
}

// Bubbles rising where the fishing is best.
function drawBubbles(c, spots, clock) {
  spots.forEach(([x, y], n) => {
    for (let i = 0; i < 11; i += 1) {
      const k = (clock * 0.55 + i * 0.37 + n * 0.2) % 1;
      const a = i * 2.4;
      const r = 5 + (i * 7) % 24;
      c.strokeStyle = `rgba(255,255,255,${0.95 * (1 - k)})`;
      c.lineWidth = 1.2;
      c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6 - k * 12, 1.5 + k * 3.5, 0, 7); c.stroke();
    }
  });
}

// The shadow of the fish that is coming for your bait: a big shadow is a big fish.
function drawVisitor(c, line, clock) {
  if (line.state !== "wait") return;
  const near = Math.min(1, line.t / Math.max(0.5, line.bite - 0.5));
  const far = 12 + (1 - near) * 90;
  const a = line.way + (1 - near) * 1.5;
  const size = 7 + Math.sqrt(FISH[line.kind].size[1]) * 1.2;
  c.save();
  c.globalAlpha = Math.min(0.5, near);
  c.translate(line.x + Math.cos(a) * far, line.y + Math.sin(a) * far * 0.6 + 6);
  c.rotate(Math.atan2(-Math.sin(a) * 0.6, -Math.cos(a)));
  c.fillStyle = line.golden ? "#ffe27a" : "#10264f";
  c.beginPath(); c.ellipse(-size, 0, size, size * 0.42, 0, 0, 7); c.fill();
  const flick = Math.sin(clock * 9) * size * 0.3;
  c.beginPath(); c.moveTo(-size * 1.8, 0); c.lineTo(-size * 2.5, flick - size * 0.4); c.lineTo(-size * 2.5, flick + size * 0.4); c.fill();
  c.restore();
}

// Fish shadows drifting under the surface.
function drawShadows(c, { water: [cx, cy, rx, ry], pier }, clock) {
  c.save();
  c.beginPath(); c.rect(cx - rx, cy - ry, rx * 2, ry * 2); // everywhere but the pier, which they swim under
  c.rect(pier[1][0], pier[1][1], pier[1][2] - pier[1][0], pier[1][3] - pier[1][1]);
  c.rect(pier[0][0], pier[1][3], pier[0][2] - pier[0][0], pier[0][3] - pier[1][3]);
  c.clip("evenodd");
  for (let i = 0; i < 7; i += 1) {
    const a = clock * (0.1 + (i % 3) * 0.035) * (i % 2 ? 1 : -1) + i * 1.9;
    const k = 0.42 + (i % 4) * 0.1;
    const x = cx + Math.cos(a) * rx * k;
    const y = cy - ry * 0.12 + Math.sin(a) * ry * k;
    const way = Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx) + (i % 2 ? 0 : Math.PI);
    c.save();
    c.translate(x, y);
    c.rotate(way);
    c.fillStyle = "rgba(16,40,80,.28)";
    const size = 8 + (i % 3) * 4;
    c.beginPath(); c.ellipse(0, 0, size, size * 0.4, 0, 0, 7); c.fill();
    const flick = Math.sin(clock * 6 + i) * size * 0.25;
    c.beginPath(); c.moveTo(-size * 0.8, 0); c.lineTo(-size * 1.5, flick - size * 0.35); c.lineTo(-size * 1.5, flick + size * 0.35); c.fill();
    c.restore();
  }
  c.restore();
}

// ---------- contests ----------
const DERBIES = {
  big: { icon: "fish", time: 120, how: "Biggest fish: 2 minutes, the longest fish wins.", score: (s) => s[1], show: (s) => (s[1] ? s[1] + " cm" : "-") },
  points: { icon: "perfect", time: 120, how: "Most points: 2 minutes, rare fish are worth more.", score: (s) => s[2], show: (s) => s[2] + " pt" },
  race: { icon: "flag", time: 300, goal: 5, how: "Race: the first to catch 5 fish wins. Boots don't count.", score: (s) => s[0], show: (s) => s[0] + " / 5" },
};
