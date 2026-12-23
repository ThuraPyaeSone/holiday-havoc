// The zoo: six animals to feed, pet, ride and take photos with. Their babies follow
// them, a golden visitor drops by now and then, and sometimes one gets out.
// seats: how far behind the middle a rider sits, and how high.
const ZOO = {
  kinds: {
    giraffe: { name: "Giraffe", the: "The giraffe", food: "leaves", seats: [[-14, 84]], speed: 1.65, wide: 40, tall: 172, pet: ["Slurp! Giraffe kisses are very wet."] },
    elephant: { name: "Elephant", the: "The elephant", food: "peanuts", seats: [[2, 86], [-26, 84]], speed: 1.35, wide: 60, tall: 104, pet: ["Pffft! A nice cool shower."] },
    lion: { name: "Lion", the: "The lion", food: "steak", seats: [[-14, 52]], speed: 2.1, wide: 44, tall: 88, pet: ["ROAR! That means 'more, please'."] },
    capybara: { name: "Capybara", the: "The capybara", food: "melon", seats: [[-14, 50]], speed: 1.4, wide: 42, tall: 84, pet: ["So relaxed. It fell asleep on you."] },
    penguin: { name: "Penguin", the: "The penguin", food: "herring", seats: [[-10, 29]], speed: 2.2, wide: 30, tall: 90, slides: true, pet: ["Wheee! Belly slide!"] },
    redpanda: { name: "Red panda", the: "The red panda", food: "bamboo", seats: [[-10, 44]], speed: 1.8, wide: 40, tall: 78, pet: ["It stands up tall. So scary! So cute!"] },
  },
  foods: { melon: "Watermelon", peanuts: "Peanuts", leaves: "Leaves", herring: "Fish", bamboo: "Bamboo", steak: "Steak" },
  basket: 5, // portions you can carry
  ride: 10, baby: 20, // half hearts you need
  feed: 3, friend: 25, born: 80, golden: 50, caught: 40, photo: 5, // coins
  tags: 3, // how often to catch one that got out
  road: [80, 442, 1200, 650], // where it runs around
  visit: { every: 300000, stays: 120000, chance: 0.45 }, // the golden animal, by the clock so everyone sees it
};
const BEASTS = Object.keys(ZOO.kinds);
const GOLDEN = BEASTS.length; // the visitor comes after the six

function goldenVisit(now = Date.now()) {
  const slot = Math.floor(now / ZOO.visit.every);
  const dice = (n) => { const v = Math.sin(slot * n) * 43758.5453; return v - Math.floor(v); };
  return now % ZOO.visit.every < ZOO.visit.stays && dice(12.9) < ZOO.visit.chance ? { slot, kind: BEASTS[Math.floor(dice(78.2) * BEASTS.length)] } : null;
}

// One player in the zoo, the keeper, moves the animals. The others show what it sends.
// env: blocked(x, y), pens(), keeps(), people() -> [{ id, x, y, hold, mount }], id(), send(message), alone(),
//      out(i), caught(i, ids), tagged(i), home(i)
function makeZoo(env) {
  let list = [];
  let loose = null; // the one that got out: { i, left, tags, by }
  let outAt = 0;
  let sent = 0;
  let visit = null;
  const babies = {}; // where each baby is, worked out on every device
  const rand = (a, b) => a + Math.random() * (b - a);

  function clear() {
    list = [];
    loose = null;
    outAt = rand(60, 110);
    Object.keys(babies).forEach((kind) => delete babies[kind]);
  }
  function fill() {
    list = [...BEASTS, BEASTS[0]].map((kind, i) => {
      const [x0, y0, x1, y1] = env.pens()[kind];
      const x = i === GOLDEN ? 960 : (x0 + x1) / 2;
      const y = i === GOLDEN ? 545 : (y0 + y1) / 2 + 40;
      return { i, kind, x, y, tx: x, ty: y, face: 1, moving: false, goal: null, rest: rand(0.5, 3), still: 0, show: "", left: 0, munch: 0, wind: 1, dash: 0 };
    });
  }
  const hidden = (a) => a.i === GOLDEN && !visit;
  const driver = (i) => env.people().find((p) => p.mount && p.mount[0] === i && p.mount[1] === 0);
  const penAt = (x, y) => BEASTS.find((kind) => { const [x0, y0, x1, y1] = env.pens()[kind]; return x > x0 && x < x1 && y > y0 && y < y1; }) || "";
  // The gate of a pen: the spot inside and the spot on the road.
  const gate = (kind) => { const [, y0, , y1, x] = env.pens()[kind]; return y0 < 500 ? { x, inside: y1 - 45, road: y1 + 42 } : { x, inside: y0 + 45, road: y0 - 40 }; };

  function walk(a, x, y, speed, dt, through = false) {
    const dx = x - a.x;
    const dy = y - a.y;
    const far = Math.hypot(dx, dy);
    if (far < 3) return true;
    const step = Math.min(far, speed * dt);
    const nx = a.x + dx / far * step;
    const ny = a.y + dy / far * step;
    if (!through && env.blocked(nx, ny)) return true;
    a.x = nx; a.y = ny;
    a.moving = true;
    if (Math.abs(dx) > 4) a.face = dx > 0 ? 1 : -1;
    return false;
  }
  function goHome(a, speed, dt) { // out of someone else's pen, along the road, and in through the own gate
    const here = penAt(a.x, a.y);
    const own = gate(a.kind);
    if (here && here !== a.kind) { const g = gate(here); walk(a, g.x, Math.abs(a.x - g.x) > 8 ? g.inside : g.road, speed, dt, true); } else walk(a, own.x, Math.abs(a.x - own.x) > 8 ? own.road : own.inside, speed, dt, true);
  }
  const inside = (kind, x, y) => { const [x0, y0, x1, y1] = env.pens()[kind]; return x > x0 + 34 && x < x1 - 34 && y > y0 + 40 && y < y1 - 14; };
  const onRoad = (x, y) => x > ZOO.road[0] && x < ZOO.road[2] && y > ZOO.road[1] && y < ZOO.road[3];

  function live(a, dt) {
    const people = env.people().filter((p) => !p.mount);
    const near = people.map((p) => ({ p, far: Math.hypot(p.x - a.x, (p.y - a.y) * 1.3) })).sort((m, n) => m.far - n.far)[0];
    const snack = near && near.p.hold === ZOO.kinds[a.kind].food;
    a.moving = false;
    if (loose && loose.i === a.i) return flee(a, near, snack, dt);
    if (a.left > 0 && ZOO.kinds[a.kind].slides && a.show === "2") { // the belly slide
      const x = a.x + a.face * 150 * dt;
      if (a.i === GOLDEN ? onRoad(x, a.y) && !env.blocked(x, a.y) : inside(a.kind, x, a.y) && !env.blocked(x, a.y)) a.x = x; else a.face = -a.face;
      return;
    }
    if (a.left > 0 || a.still > 0 || a.munch > 0) return;
    if (a.i !== GOLDEN && penAt(a.x, a.y) !== a.kind) return goHome(a, 95, dt);
    if (near && near.far < (snack ? 230 : ZOO.kinds[a.kind].wide + 56)) { // comes for its favourite food, and waits for you
      a.goal = null;
      a.rest = rand(1, 2.5);
      if (snack && near.far > ZOO.kinds[a.kind].wide + 24) { const side = (near.p.x < a.x ? 1 : -1) * (ZOO.kinds[a.kind].wide + 10); const y = near.p.y - 2; if (a.i === GOLDEN || inside(a.kind, near.p.x + side, y)) walk(a, near.p.x + side, y, 80, dt); }
      if (Math.abs(near.p.x - a.x) > 6) a.face = near.p.x > a.x ? 1 : -1;
      return;
    }
    if (a.goal) { if (walk(a, ...a.goal, 38, dt)) { a.goal = null; a.rest = rand(1.5, 5); } } else if ((a.rest -= dt) <= 0) {
      const x = a.x + rand(-150, 150);
      const y = a.y + rand(-90, 90);
      if ((a.i === GOLDEN ? onRoad(x, y) : inside(a.kind, x, y)) && !env.blocked(x, y)) a.goal = [x, y];
    }
  }
  function flee(a, near, snack, dt) {
    if (a.still > 0) return;
    const out = gate(a.kind);
    if (!onRoad(a.x, a.y)) { walk(a, out.x, Math.abs(a.x - out.x) > 8 ? out.inside : out.road + (out.road < 545 ? 8 : -8), 140, dt, true); return; }
    if (snack && near.far < 200 && a.dash <= 0) { if (near.far > 40) walk(a, near.p.x, near.p.y, 90, dt); return; } // food always works
    a.dash -= dt;
    a.wind -= dt; // it needs a breath now and then
    if (a.wind < -0.9) a.wind = rand(1.2, 2);
    const scared = near && near.far < 150;
    if (a.wind < 0 && a.dash <= 0) return;
    let way = null;
    let best = -9;
    for (let i = 0; i < 16; i += 1) {
      const angle = i * Math.PI / 8;
      const [cx, cy] = [Math.cos(angle), Math.sin(angle)];
      if (![14, 40].every((d) => onRoad(a.x + cx * d, a.y + cy * d) && !env.blocked(a.x + cx * d, a.y + cy * d))) continue;
      const away = scared ? ((a.x - near.p.x) * cx + (a.y - near.p.y) * cy) / (Math.hypot(a.x - near.p.x, a.y - near.p.y) || 1) : 0;
      const room = Math.min(a.x + cx * 120 - ZOO.road[0], ZOO.road[2] - a.x - cx * 120, 200) / 200;
      const good = away + room * 0.5 + (a.way === undefined ? 0 : 0.6 * Math.cos(angle - a.way)) + Math.random() * 0.12;
      if (good > best) { best = good; way = angle; }
    }
    if (way === null) { a.x += (640 - a.x) * dt; a.y += (470 - a.y) * dt; return; }
    a.way = way;
    walk(a, a.x + Math.cos(way) * 60, a.y + Math.sin(way) * 60, a.dash > 0 ? 230 : scared ? 128 : 60, dt);
  }
  function tag(i, id) { // someone got hold of it
    const a = list[i];
    if (!loose || loose.i !== i || a.dash > 0) return;
    loose.tags += 1;
    if (!loose.by.includes(id)) loose.by.push(id);
    if (loose.tags >= ZOO.tags) {
      const { by } = loose;
      loose = null;
      outAt = rand(150, 240);
      env.send({ k: "zcaught", a: i, by });
      env.caught(i, by);
    } else {
      a.dash = 0.8;
      a.wind = 1.5;
      env.send({ k: "ztagged", a: i });
      env.tagged(i);
    }
    share();
  }

  function step(dt, born) {
    if (!list.length) fill();
    const now = goldenVisit();
    if (now && (!visit || visit.slot !== now.slot)) { list[GOLDEN].kind = now.kind; env.golden(now); }
    visit = now;
    const keeps = env.keeps();
    list.forEach((a) => {
      ["still", "munch", "left"].forEach((key) => { a[key] = Math.max(0, a[key] - dt); });
      if (!a.left) a.show = "";
      if (hidden(a)) return;
      const rider = driver(a.i);
      if (rider) { Object.assign(a, { x: rider.x, y: rider.y, tx: rider.x, ty: rider.y, face: rider.face, moving: rider.moving, goal: null }); if (loose && loose.i === a.i) loose = null; return; }
      if (keeps) { live(a, dt); a.tx = a.x; a.ty = a.y; return; }
      const k = Math.min(1, dt * 10);
      a.x += (a.tx - a.x) * k;
      a.y += (a.ty - a.y) * k;
    });
    BEASTS.forEach((kind, i) => { // the babies trot after their parent
      if (!born.includes(kind)) { delete babies[kind]; return; }
      const a = list[i];
      const b = babies[kind] = babies[kind] || { kind, x: a.x - 50, y: a.y + 12, face: 1, moving: false, joy: 0 };
      const goal = [a.x - a.face * (ZOO.kinds[kind].wide + 26), a.y - 9];
      const far = Math.hypot(goal[0] - b.x, goal[1] - b.y);
      b.joy = Math.max(0, b.joy - dt);
      if (far > 420) [b.x, b.y] = goal;
      b.moving = far > (b.moving ? 5 : 26);
      if (!b.moving) return;
      const speed = Math.max(46, far * 1.6) * dt;
      b.x += (goal[0] - b.x) / far * Math.min(far, speed);
      b.y += (goal[1] - b.y) / far * Math.min(far, speed);
      b.face = goal[0] > b.x ? 1 : -1;
    });
    if (loose) {
      loose.left -= dt;
      if (keeps && loose.left <= 0) { const { i } = loose; loose = null; outAt = rand(150, 240); env.send({ k: "zhome", a: i }); env.home(i); }
    } else if (keeps && (outAt -= dt) <= 0) {
      const quiet = list.filter((a) => a.i !== GOLDEN && !driver(a.i) && !a.left && !a.still && penAt(a.x, a.y) === a.kind && env.people().every((p) => Math.hypot(p.x - a.x, p.y - a.y) > 110));
      if (quiet.length) letOut(quiet[Math.floor(Math.random() * quiet.length)].i); else outAt = 5;
    }
    sent += dt;
    if (keeps && sent > 0.11) share();
  }
  function letOut(i) {
    loose = { i, left: 55, tags: 0, by: [] };
    Object.assign(list[i], { dash: 0, wind: 1.5, goal: null });
    env.send({ k: "zout", a: i });
    env.out(i);
  }
  function share() {
    sent = 0;
    if (env.alone()) return;
    env.send({ k: "zoo", list: list.map((a) => [Math.round(a.x), Math.round(a.y), a.face, a.moving ? 1 : 0]), loose: loose ? [loose.i, Math.ceil(loose.left), loose.tags, loose.by] : 0 });
  }
  function read(data) {
    if (!list.length) fill();
    if (!Array.isArray(data.list) || data.list.length !== list.length) return;
    data.list.forEach((row, i) => {
      if (!Array.isArray(row) || !Number.isFinite(row[0]) || !Number.isFinite(row[1])) return;
      const a = list[i];
      Object.assign(a, { tx: Math.max(0, Math.min(1280, row[0])), ty: Math.max(0, Math.min(1040, row[1])), face: row[2] === -1 ? -1 : 1, moving: row[3] === 1 });
      if (Math.hypot(a.tx - a.x, a.ty - a.y) > 200) { a.x = a.tx; a.y = a.ty; }
    });
    const l = data.loose;
    loose = Array.isArray(l) && Number.isInteger(l[0]) && l[0] >= 0 && l[0] < GOLDEN && Number.isFinite(l[1]) ? { i: l[0], left: Math.max(0, Math.min(60, l[1])), tags: Number.isInteger(l[2]) ? Math.max(0, Math.min(ZOO.tags, l[2])) : 0, by: Array.isArray(l[3]) ? l[3].filter((id) => typeof id === "string").slice(0, 4) : [] } : null;
  }
  return {
    step, clear, read, tag, driver, letOut, hidden,
    get list() { return list; }, get loose() { return loose; }, get visit() { return visit; },
    babies: () => Object.values(babies),
  };
}

// How well you know each animal. Hearts are yours, and they are kept on your device.
function makeBonds(load, save) {
  let saved = {};
  try { saved = JSON.parse(load() || "{}") || {}; } catch (e) {}
  const bonds = Object.fromEntries(BEASTS.map((kind) => {
    const old = saved[kind] || {};
    return [kind, { hearts: Math.max(0, Math.min(ZOO.baby, Math.floor(Number(old.hearts)) || 0)), known: old.known === true }];
  }));
  const keep = () => save(JSON.stringify(bonds));
  return {
    of: (kind) => bonds[kind],
    learn(kind) { const fresh = !bonds[kind].known; bonds[kind].known = true; keep(); return fresh; },
    // gives back "friend" or "born" when that happens just now
    add(kind, many) {
      const b = bonds[kind];
      const was = b.hearts;
      b.hearts = Math.min(ZOO.baby, was + many);
      keep();
      return was < ZOO.baby && b.hearts >= ZOO.baby ? "born" : was < ZOO.ride && b.hearts >= ZOO.ride ? "friend" : "";
    },
    born: () => BEASTS.filter((kind) => bonds[kind].hearts >= ZOO.baby),
    mask: () => BEASTS.reduce((sum, kind, i) => sum + (bonds[kind].hearts >= ZOO.baby ? 2 ** i : 0), 0),
  };
}
