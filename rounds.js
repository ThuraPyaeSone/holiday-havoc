// Havoc Rounds: three quick party games in a row around the fountain, picked from five.
// Nobody has to play. One player starts a call, the others join if they like, and training
// partners fill the empty places, unless whoever started switched them off.
const PARTY = {
  call: 20, solo: 10, seats: 4, area: [380, 372, 820, 900],
  spawns: [[430, 430], [770, 430], [430, 860], [770, 860]],
  prizes: [6000, 4000, 2500, 1500], friends: 2000, each: 60, // each: for every point when you play on your own
  lands: 1.15, circle: 60, // seconds until a pudding lands, size of the star circle
  dash: { time: 0.22, wait: 2, speed: 3 },
  colours: ["#ff5e8a", "#3ec8f0", "#ffc93a", "#8fdc5a"],
  cols: 11, rows: 12, // the squares on the ground
  games: {
    paint: { name: "Paint Party", icon: "paint", time: 45, how: "Run to paint the ground in your colour. A dash makes a big splash!" },
    floor: { name: "Wobbly Floor", icon: "tiles", time: 75, lives: true, how: "The floor breaks under your feet! Keep moving, and dash over the holes." },
    storm: { name: "Pudding Storm", icon: "pudding", time: 60, lives: true, how: "Puddings fall from the sky! Watch the shadows. Three hits and you are out." },
    chicks: { name: "Chick Chase", icon: "chick0", time: 45, how: "Catch the runaway chicks! A golden one counts five." },
    ring: { name: "Star Circle", icon: "ring", time: 50, how: "Stand in the glowing circle to score. Dash into the others to push them out!", alone: "Stay in the glowing circle. It never stands still!" },
  },
};

// The keeper (whoever started, or the next member if they leave) runs the game and
// shares it. Everybody else shows what the keeper sends.
// env: id(), hero(id), order(id), here(id) -> that player or null, everyone() -> ids,
//      blocked(x, y), send(message), clock(), fit(hero), heroes() that are free
function makeRounds(env) {
  let st = null; // the running party
  let aux = {}; // only on the keeper: safe, stun and dash seconds of each fighter
  let sent = 0;
  let heard = 0;
  let coinAt = 0;
  let coinId = 0;
  let tiles = new Map(); // floor squares that will break or come back, and when
  let goalAt = null; // where the circle is going
  let mine = { dash: 0, wait: 0, stun: 0, dir: [1, 0] }; // my own moves
  const away = {};
  const [X0, Y0, X1, Y1] = PARTY.area;
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffled = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const keeps = () => Boolean(st && st.keeper === env.id());
  const member = (id = env.id()) => Boolean(st && st.members.includes(id));
  const on = () => Boolean(st && ["ready", "play", "score"].includes(st.phase));
  const playing = () => on() && member();
  const game = () => PARTY.games[st.order[st.round]];
  const kind = () => st.order[st.round];
  const extra = (id) => (aux[id] = aux[id] || { safe: 0, stun: 0, dash: 0 });
  const out = (id) => st.out.includes(id);
  const ids = () => [...st.members, ...st.bots.map((b) => b.id)];
  const find = (id) => st.bots.find((b) => b.id === id) || env.here(id);
  const fighters = () => ids().map((id) => [id, find(id)]).filter(([, p]) => p);
  const free = (x, y, edge = 0) => x > X0 + edge && x < X1 - edge && y > Y0 + edge && y < Y1 - edge && !env.blocked(x, y);
  const spot = () => { for (let i = 0; i < 60; i += 1) { const at = [Math.round(rand(X0 + 20, X1 - 20)), Math.round(rand(Y0 + 24, Y1 - 12))]; if (free(at[0], at[1], 14) && free(at[0] - 12, at[1]) && free(at[0] + 12, at[1])) return at; } return PARTY.spawns[0]; };
  // The ground is a grid of squares, one letter each: who painted it, or how broken it is.
  const [CW, CH] = [(X1 - X0) / PARTY.cols, (Y1 - Y0) / PARTY.rows];
  const cell = (x, y) => (x <= X0 || x >= X1 || y <= Y0 || y >= Y1 ? -1 : Math.floor((y - Y0) / CH) * PARTY.cols + Math.floor((x - X0) / CW));
  const middle = (i) => [X0 + (i % PARTY.cols + 0.5) * CW, Y0 + (Math.floor(i / PARTY.cols) + 0.5) * CH];
  const setCell = (i, v) => { st.grid = st.grid.slice(0, i) + v + st.grid.slice(i + 1); };
  const EMPTY = "0".repeat(PARTY.cols * PARTY.rows);
  const last = () => st.round === st.order.length - 1;
  // Whoever is behind runs a little faster.
  const behind = (id) => { const all = Object.values(st.pts); const low = Math.min(...all); return st.round > 0 && st.pts[id] === low && low < Math.max(...all); };
  const pace = (id) => (behind(id) ? 1.07 : 1);

  // ---------- joining ----------
  const solo = () => ids().length < 2; // nobody else, not even a training partner
  function open(members, left, npc) {
    aux = {};
    st = { id: Math.floor(Math.random() * 1e9), term: 1, keeper: env.id(), phase: "call", npc, left, round: 0, order: shuffled(Object.keys(PARTY.games)).slice(0, 3), members, wait: [], again: [], pts: {}, gain: {}, score: {}, seat: [], grid: "", out: [], coins: [], bots: [] };
    share();
  }
  function start() { if (!st) open([env.id()], env.everyone().length > 1 ? PARTY.call : PARTY.solo, env.partners()); }
  function partners(npc) {
    if (!keeps() || st.phase !== "call" || st.npc === npc) return;
    st.npc = npc;
    st.left = Math.max(st.left, 5);
    share();
  }
  function admit(id) {
    if (!st || member(id) || st.wait.includes(id)) return;
    if (st.phase === "call") st.members.push(id); else st.wait.push(id);
    share();
  }
  function join() {
    if (!st || member()) return "";
    const late = st.phase !== "call";
    if (keeps()) admit(env.id()); else env.send({ k: "rjoin" });
    return late ? (st.phase === "podium" || last() ? "late" : "next") : "in";
  }
  function drop(id) {
    if (!st) return;
    st.members = st.members.filter((m) => m !== id);
    ["wait", "again"].forEach((key) => { st[key] = st[key].filter((m) => m !== id); });
    [st.pts, st.gain, st.score].forEach((o) => { delete o[id]; });
  }
  function leave() {
    if (!member() && !(st && st.wait.includes(env.id()))) return;
    const was = keeps();
    drop(env.id());
    mine = { dash: 0, wait: 0, stun: 0, dir: [1, 0] };
    if (was && !st.members.length) return end();
    env.send({ k: "rleave" });
    if (was) { st.keeper = ""; heard = env.clock(); }
  }
  function end() { env.send({ k: "round", id: st.id, term: st.term, keeper: env.id(), phase: "none" }); st = null; }
  function hurry() { if (keeps() && st.phase === "call") { st.left = Math.min(st.left, 0.1); share(); } }
  function again() {
    if (!member() || st.phase !== "podium" || st.again.includes(env.id())) return;
    st.again.push(env.id());
    if (keeps()) share(); else env.send({ k: "ragain" });
  }

  // ---------- the keeper's work ----------
  function ready(round) {
    st.wait.forEach((id) => { if (st.members.length < PARTY.seats && env.everyone().includes(id)) st.members.push(id); });
    st.wait = [];
    const spare = st.npc ? env.heroes().slice(0, Math.max(0, PARTY.seats - st.members.length)) : [];
    const stay = st.bots.filter((b) => spare.includes(b.hero));
    st.bots = [...stay, ...spare.filter((h) => !stay.some((b) => b.hero === h)).map((hero) => makeBot("bot-" + hero, hero))];
    const low = Math.min(...Object.values(st.pts), 999);
    const points = {};
    ids().forEach((id) => { points[id] = st.pts[id] ?? (round ? low : 0); });
    st.bots.forEach((b, i) => { [b.x, b.y] = PARTY.spawns[(st.members.length + i) % 4]; b.tx = b.x; b.ty = b.y; b.moving = false; });
    Object.assign(st, { phase: "ready", left: 6.5, round, pts: points, gain: {}, score: {}, seat: ids(), grid: ["paint", "floor"].includes(st.order[round]) ? EMPTY : "", out: [], coins: [] });
    aux = {};
    share();
  }
  function podium() { Object.assign(st, { phase: "podium", left: 16, round: Math.min(st.round, st.order.length - 1), grid: "", coins: [] }); share(); }
  function begin() {
    st.phase = "play";
    st.left = game().time;
    ids().forEach((id) => { st.score[id] = kind() === "storm" ? 3 : 0; });
    coinAt = 0;
    tiles = new Map();
    goalAt = null;
    if (kind() === "ring") { const [x, y] = spot(); st.coins = [{ i: ++coinId, x, y, v: 8, t: 1 }]; }
    share();
  }
  const left = () => ids().filter((id) => !out(id));
  function finish() {
    const { score } = st;
    if (game().lives) { // whoever lasted longest wins
      const time = (game().time - st.left) / 2;
      ids().forEach((id) => { score[id] = solo() ? time : out(id) ? st.out.indexOf(id) : 10 + (score[id] || 0); });
    }
    if (kind() === "paint" && solo()) ids().forEach((id) => { score[id] /= 3; });
    const all = ids();
    all.forEach((id) => { st.gain[id] = solo() ? Math.floor(score[id] || 0) : all.filter((o) => (score[o] || 0) < (score[id] || 0)).length * (last() ? 2 : 1); st.pts[id] = (st.pts[id] || 0) + st.gain[id]; });
    Object.assign(st, { phase: "score", left: 5.5, coins: [] });
    share();
  }
  function bump(id, p, from, force) {
    const far = Math.hypot(p.x - from.x, p.y - from.y) || 1;
    const kx = (p.x - from.x) / far * force;
    const ky = (p.y - from.y) / far * force;
    extra(id).stun = 0.45;
    if (id.startsWith("bot-")) { p.kx = kx; p.ky = ky; } else if (id === env.id()) push(kx, ky);
    env.send({ k: "rbump", to: id, kx: Math.round(kx), ky: Math.round(ky) });
    env.bumped(p);
    if (id === env.id()) env.hit();
  }
  function lose(id) { if (!out(id)) { st.out.push(id); share(); } }
  function touch() { // a dash knocks people over
    const all = fighters();
    all.forEach(([a, p]) => all.forEach(([b, q]) => {
      if (a === b || !st || out(a) || out(b) || Math.hypot(p.x - q.x, (p.y - q.y) * 1.25) > 31) return;
      if (extra(a).dash > 0 && extra(b).stun <= 0) { bump(b, q, p, 330); extra(a).dash = 0; }
    }));
  }
  // What happens in each game. since: seconds played
  const RULES = {
    paint() {
      fighters().forEach(([id, p]) => {
        const seat = st.seat.indexOf(id) + 1; const at = cell(p.x, p.y);
        if (!seat || at < 0 || extra(id).stun > 0) return;
        const wide = extra(id).dash > 0 ? 1 : 0;
        for (let dx = -wide; dx <= wide; dx += 1) for (let dy = -wide; dy <= wide; dy += 1) { const i = cell(p.x + dx * CW, p.y + dy * CH); if (i >= 0 && st.grid[i] !== String(seat)) setCell(i, String(seat)); }
      });
      ids().forEach((id) => { const mark = String(st.seat.indexOf(id) + 1); st.score[id] = [...st.grid].filter((v) => v === mark).length; });
    },
    floor(dt, since) {
      const crack = (i) => { if (st.grid[i] === "0") { setCell(i, "1"); tiles.set(i, since < 20 ? 0.75 : 0.5); } };
      if (since > 1.5) {
        fighters().forEach(([id, p]) => {
          if (out(id)) return;
          const e = extra(id); const i = cell(p.x, p.y);
          if (i >= 0) crack(i);
          e.fall = i >= 0 && st.grid[i] === "2" && e.dash <= 0 ? (e.fall || 0) + dt : 0;
          if (e.fall > 0.13) lose(id);
        });
        if (since > 22 && (coinAt -= dt) <= 0) { coinAt = since > 45 ? 0.12 : 0.3; crack(Math.floor(Math.random() * st.grid.length)); }
      }
      [...st.grid].forEach((v, i) => {
        if (v === "0") return;
        const wait = (tiles.get(i) ?? (v === "1" ? 0.6 : 6)) - dt;
        tiles.set(i, wait);
        if (wait > 0) return;
        if (v === "1") { setCell(i, "2"); tiles.set(i, since < 20 ? 5 : 13); } else { setCell(i, "0"); tiles.delete(i); }
      });
    },
    storm(dt, since) {
      if ((coinAt -= dt) <= 0) {
        coinAt = Math.max(0.13, 0.55 - since * 0.009);
        const alive = fighters().filter(([id]) => !out(id));
        const [, p] = alive[Math.floor(Math.random() * alive.length)] || [];
        const at = p && Math.random() < 0.5 ? [p.x + rand(-34, 34), p.y + rand(-30, 30)] : [rand(X0 + 14, X1 - 14), rand(Y0 + 14, Y1 - 8)];
        st.coins.push({ i: ++coinId, x: Math.round(at[0]), y: Math.round(at[1]), v: 2, t: 0 });
      }
      st.coins.filter((o) => o.t >= PARTY.lands && !o.done).forEach((o) => {
        o.done = true;
        fighters().forEach(([id, p]) => {
          if (out(id) || extra(id).safe > 0 || Math.hypot(p.x - o.x, (p.y - o.y) * 1.2) > 33) return;
          extra(id).safe = 1.3;
          st.score[id] -= 1;
          bump(id, p, o, 170);
          if (st.score[id] <= 0) lose(id);
        });
      });
      st.coins = st.coins.filter((o) => o.t < PARTY.lands + 0.25);
    },
    chicks(dt) {
      if (st.coins.length < (solo() ? 7 : 10) && (coinAt -= dt) <= 0) { coinAt = 0.35; const [x, y] = spot(); st.coins.push({ i: ++coinId, x, y, v: Math.random() < 0.13 ? 5 : 1, t: 0, way: rand(0, 6.3), turn: 0 }); }
      const all = fighters();
      st.coins.forEach((o) => {
        const near = all.map(([, p]) => p).sort((p, q) => Math.hypot(p.x - o.x, p.y - o.y) - Math.hypot(q.x - o.x, q.y - o.y))[0];
        const scared = near && Math.hypot(near.x - o.x, near.y - o.y) < 92;
        if ((o.turn -= dt) <= 0) { o.turn = scared ? 0.16 : rand(0.6, 1.8); o.way = scared ? Math.atan2(o.y - near.y, o.x - near.x) + rand(-0.6, 0.6) : rand(0, 6.3); }
        const fast = (scared ? (o.v > 1 ? 118 : 92) : 24) * dt;
        for (let k = 0; k < 8; k += 1) {
          const a = (o.way || 0) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.8;
          if (free(o.x + Math.cos(a) * (fast + 9), o.y + Math.sin(a) * (fast + 9), 8)) { o.x += Math.cos(a) * fast; o.y += Math.sin(a) * fast; if (k) o.way = a; break; }
        }
      });
      all.forEach(([id, p]) => {
        const got = extra(id).stun > 0 ? [] : st.coins.filter((o) => o.t > 0.5 && Math.hypot(o.x - p.x, (o.y - p.y) * 1.2) < 27);
        got.forEach((o) => { st.score[id] += o.v; });
        if (got.length) st.coins = st.coins.filter((o) => !got.includes(o));
      });
    },
    ring(dt, since) {
      const o = st.coins[0]; if (!o) return;
      if (!goalAt || Math.hypot(goalAt[0] - o.x, goalAt[1] - o.y) < 6) goalAt = spot();
      const far = Math.hypot(goalAt[0] - o.x, goalAt[1] - o.y) || 1; const go = Math.min(far, (26 + since * 0.9) * dt);
      o.x += (goalAt[0] - o.x) / far * go; o.y += (goalAt[1] - o.y) / far * go;
      const inside = fighters().filter(([id, p]) => extra(id).stun <= 0 && Math.hypot(p.x - o.x, (p.y - o.y) * 1.25) < PARTY.circle);
      inside.forEach(([id]) => { st.score[id] += dt * (inside.length === 1 ? 2 : 1); });
    },
  };
  function run(dt) {
    ids().forEach((id) => { const e = extra(id); e.safe -= dt; e.stun -= dt; e.dash -= dt; });
    st.bots.forEach((b) => think(b, dt));
    touch();
    RULES[kind()](dt, game().time - st.left);
    if (game().lives && (left().length < (solo() ? 1 : 2) || st.members.every(out))) return finish();
    if (st.left <= 0) finish();
  }

  // ---------- training partners ----------
  const makeBot = (id, hero) => ({ id, hero, place: "town", x: 600, y: 590, tx: 600, ty: 590, face: 1, moving: false, act: 0, sit: -1, slot: 0, hold: "", play: -1, fit: env.fit(hero), pet: "", ride: "", kx: 0, ky: 0, way: 0, turn: 0, wait: rand(1, 3), rush: 0, goal: null });
  function think(b, dt) {
    const e = extra(b.id);
    if (Math.abs(b.kx) + Math.abs(b.ky) > 12) {
      const [x, y] = [b.x + b.kx * dt, b.y + b.ky * dt];
      if (free(x, b.y)) b.x = x;
      if (free(b.x, y)) b.y = y;
      b.kx *= Math.exp(-7 * dt); b.ky *= Math.exp(-7 * dt);
    }
    b.wait -= dt;
    b.rush -= dt;
    b.moving = false;
    if (e.stun > 0) return;
    const what = kind();
    if (out(b.id)) return;
    const nearest = (list) => list.reduce((best, [id, p]) => { const far = Math.hypot(p.x - b.x, p.y - b.y); return id !== b.id && (!best || far < best.far) ? { id, p, far } : best; }, null);
    const all = fighters().filter(([id]) => !out(id));
    let goal = null;
    let flee = false;
    let prey = null;
    if (what === "paint") {
      const own = String(st.seat.indexOf(b.id) + 1);
      if (!b.goal || st.grid[cell(...b.goal)] === own) { let best = null; for (let k = 0; k < 9; k += 1) { const at = spot(); const far = Math.hypot(at[0] - b.x, at[1] - b.y); if (st.grid[cell(...at)] !== own && (!best || far < best.far)) best = { at, far }; } b.goal = best ? best.at : spot(); }
      if (b.wait <= 0 && Math.random() < dt * 0.6) { b.rush = PARTY.dash.time; b.wait = rand(3, 5); e.dash = 0.32; env.dashed(b); }
    } else if (what === "storm") {
      const over = nearest(st.coins.filter((o) => o.t > 0.5 && o.t < PARTY.lands).map((o) => ["", o]));
      if (over && over.far < 46) { goal = over.p; flee = true; }
    } else if (what === "chicks") {
      const chick = nearest(st.coins.filter((o) => o.t > 0.4).map((o) => ["", { x: o.x, y: o.y, v: o.v }]));
      goal = chick && chick.p;
    } else if (what === "ring") {
      goal = st.coins[0];
      const rival = goal && nearest(all.filter(([, p]) => Math.hypot(p.x - goal.x, p.y - goal.y) < PARTY.circle));
      if (rival && rival.far < 80) prey = rival;
      if (goal && Math.hypot(goal.x - b.x, goal.y - b.y) < 20 && !prey) return;
    }
    if (!goal) { // a stroll
      if (!b.goal || Math.hypot(b.goal[0] - b.x, b.goal[1] - b.y) < 20 || Math.random() < dt * 0.3) b.goal = spot();
      goal = { x: b.goal[0], y: b.goal[1] };
    }
    if (prey && prey.p && b.wait <= 0 && Math.hypot(prey.p.x - b.x, prey.p.y - b.y) < 80 && Math.random() < dt * 5) { b.rush = PARTY.dash.time; b.wait = rand(2.6, 4.5); e.dash = 0.32; env.dashed(b); }
    b.turn -= dt;
    if (b.turn <= 0) {
      b.turn = 0.11;
      const dx = goal.x - b.x;
      const dy = goal.y - b.y;
      const size = Math.hypot(dx, dy) || 1;
      const edge = flee ? Math.max(0, 1 - Math.min(b.x - X0, X1 - b.x, b.y - Y0, Y1 - b.y) / 110) : 0;
      const mx = (X0 + X1) / 2 - b.x;
      const my = (Y0 + Y1) / 2 - b.y;
      const mid = Math.hypot(mx, my) || 1;
      let best = -9;
      let way = b.way;
      for (let i = 0; i < 16; i += 1) {
        const a = i * Math.PI / 8;
        const [cx, cy] = [Math.cos(a), Math.sin(a)];
        if (![10, 24, 38].every((far) => free(b.x + cx * far, b.y + cy * far, 6))) continue;
        const holes = what === "floor" ? [18, 36, 54].reduce((sum, far) => sum + ({ 1: 0.5, 2: far < 40 ? 3 : 1.5 }[st.grid[cell(b.x + cx * far, b.y + cy * far)]] || 0), 0) : 0;
        const good = (cx * dx + cy * dy) / size * (flee ? -1 : 1) + 0.45 * Math.cos(a - b.way) + edge * 1.3 * (cx * mx + cy * my) / mid + Math.random() * 0.15 - holes;
        if (good > best) { best = good; way = a; }
      }
      b.way = way;
      if (what === "floor" && best < -2 && b.wait <= 0) { b.rush = PARTY.dash.time; b.wait = rand(2, 3.5); e.dash = 0.32; env.dashed(b); } // jump!
      if (best === -9) { b.x += mx / mid * 3; b.y += my / mid * 3; } // squeezed in: step out
    }
    const speed = (what === "ring" ? 112 : 104) * pace(b.id) * (b.rush > 0 ? 2.6 : 1) * dt;
    const nx = b.x + Math.cos(b.way) * speed;
    const ny = b.y + Math.sin(b.way) * speed;
    if (free(nx, b.y)) b.x = nx;
    if (free(b.x, ny)) b.y = ny;
    b.moving = true;
    if (Math.abs(Math.cos(b.way)) > 0.25) b.face = Math.cos(b.way) > 0 ? 1 : -1;
  }

  // ---------- every frame, on every device ----------
  function step(dt) {
    mine.dash = Math.max(0, mine.dash - dt);
    mine.wait = Math.max(0, mine.wait - dt);
    mine.stun = Math.max(0, mine.stun - dt);
    if (!st) return;
    st.left = Math.max(0, st.left - dt);
    st.coins.forEach((o) => { o.t += dt; });
    const now = env.clock();
    if (!keeps()) {
      st.bots.forEach((b) => { const k = Math.min(1, dt * 12); b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; });
      st.coins.forEach((o) => { if (o.tx === undefined) return; const k = Math.min(1, dt * 12); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; });
      const gone = !st.members.includes(st.keeper) || !env.everyone().includes(st.keeper) || now - heard > 4;
      if (!gone) return;
      const heirs = st.members.filter((id) => env.everyone().includes(id) && (id !== st.keeper || now - heard <= 4)).sort((a, b) => env.order(a) - env.order(b));
      if (heirs[0] !== env.id()) { if (!heirs.length || now - heard > 9) st = null; return; }
      st.keeper = env.id();
      st.term += 1;
      aux = {};
      coinId = Math.max(coinId, 1e6 + Math.floor(Math.random() * 1e6)); // never the same number as the last keeper's
      share();
    }
    st.members.filter((id) => id !== env.id()).forEach((id) => {
      if (!env.everyone().includes(id)) return drop(id);
      away[id] = on() && !env.here(id) ? (away[id] || 0) + dt : 0;
      if (away[id] > 5) drop(id);
    });
    if (st.phase === "call") {
      if (st.left > 3 && st.members.length > 1 && env.everyone().every((id) => member(id))) { st.left = 3; share(); }
      if (st.left <= 0) { ready(0); }
    } else if (st.phase === "ready") { if (st.left <= 0) begin(); } else if (st.phase === "play") run(dt); else if (st.phase === "score") {
      if (st.left <= 0) { if (last()) podium(); else ready(st.round + 1); }
    } else if (st.phase === "podium") {
      const all = st.members.every((id) => st.again.includes(id));
      if (st.left <= 0 || (all && st.left < 14)) {
        if (!st.again.length) return end();
        const crew = [...new Set([...st.again, ...st.wait])].slice(0, PARTY.seats);
        const next = crew.includes(env.id()) ? env.id() : crew[0];
        const everyone = env.everyone().every((id) => crew.includes(id));
        open(crew, everyone ? 1.5 : 10, st.npc);
        if (next !== env.id()) { st.keeper = next; share(); st.keeper = ""; heard = now; }
        return;
      }
    }
    if (st && now - sent > (st.phase === "play" ? 0.09 : 0.5)) share();
  }

  // My own dash, and being knocked over.
  function dash(dir) {
    if (!playing() || st.phase !== "play" || mine.wait > 0 || mine.stun > 0) return false;
    mine = { ...mine, dash: PARTY.dash.time, wait: PARTY.dash.wait, dir };
    if (keeps()) extra(env.id()).dash = 0.32; else env.send({ k: "rdash" });
    return true;
  }
  function push(kx, ky) { mine.stun = 0.45; mine.dash = 0; env.push(kx, ky); }

  // ---------- messages ----------
  function share() {
    sent = env.clock();
    if (!st) return;
    const { coins, bots, score, left: time, ...rest } = st;
    env.send({ k: "round", ...rest, left: +time.toFixed(2), score: Object.fromEntries(Object.entries(score).map(([id, v]) => [id, +v.toFixed(1)])), coins: coins.map((o) => [o.i, Math.round(o.x), Math.round(o.y), o.v]), bots: bots.map((b) => [b.hero, Math.round(b.x), Math.round(b.y), b.face, b.moving ? 1 : 0]) });
  }
  const names = (list, all) => (Array.isArray(list) ? [...new Set(list.filter((id) => typeof id === "string" && all(id)))].slice(0, 4) : []);
  function read(data, from) {
    if (data.keeper !== from && !(st && from === st.keeper)) return;
    if (!Number.isSafeInteger(data.id) || !Number.isSafeInteger(data.term)) return;
    const same = st && data.id === st.id;
    if (data.phase === "none") { if (same) st = null; return; }
    if (!["call", "ready", "play", "score", "podium"].includes(data.phase)) return;
    if (same && data.term < st.term) return;
    if (st && !same && st.keeper && from !== st.keeper && env.everyone().includes(st.keeper) && env.clock() - (keeps() ? env.clock() : heard) < 4 && env.order(from) > env.order(st.keeper)) return;
    const known = (id) => env.everyone().includes(id);
    const bots = (Array.isArray(data.bots) ? data.bots : []).slice(0, 3).flatMap((row) => {
      if (!Array.isArray(row) || !env.fit(row[0]) || ![row[1], row[2]].every(Number.isFinite)) return [];
      const b = (st && st.bots.find((o) => o.hero === row[0])) || Object.assign(makeBot("bot-" + row[0], row[0]), { x: row[1], y: row[2] });
      Object.assign(b, { tx: row[1], ty: row[2], face: row[3] === -1 ? -1 : 1, moving: row[4] === 1 });
      if (Math.hypot(b.tx - b.x, b.ty - b.y) > 140) { b.x = b.tx; b.y = b.ty; }
      return [b];
    });
    const anyone = (id) => known(id) || bots.some((b) => b.id === id);
    const numbers = (o, top) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([id, v]) => anyone(id) && Number.isFinite(v)).slice(0, 5).map(([id, v]) => [id, Math.max(0, Math.min(top, v))]));
    const order = Array.isArray(data.order) && [2, 3].includes(data.order.length) && data.order.every((g) => Object.hasOwn(PARTY.games, g)) ? data.order : Object.keys(PARTY.games);
    const wanted = Boolean(st && !same && keeps() && st.phase === "call" && data.phase === "call"); // two people called at once
    const old = same ? st.coins : [];
    st = {
      id: data.id, term: data.term, keeper: known(data.keeper) ? data.keeper : from, phase: data.phase, npc: data.npc !== false, left: Math.max(0, Math.min(90, Number(data.left) || 0)), round: [0, 1, 2].includes(data.round) ? Math.min(data.round, order.length - 1) : 0, order,
      members: names(data.members, known), wait: names(data.wait, known), again: names(data.again, known), pts: numbers(data.pts, 999), gain: numbers(data.gain, 999), score: numbers(data.score, 999),
      seat: (Array.isArray(data.seat) ? data.seat : []).slice(0, 4).map((id) => (anyone(id) ? id : "")), grid: typeof data.grid === "string" && data.grid.length === EMPTY.length && /^[0-4]+$/.test(data.grid) ? data.grid : ["paint", "floor"].includes(order[Math.min(Number(data.round) || 0, order.length - 1)]) ? EMPTY : "", out: names(data.out, anyone), bots,
      coins: (Array.isArray(data.coins) ? data.coins : []).slice(0, 60).filter((o) => Array.isArray(o) && o.slice(0, 4).every(Number.isFinite)).map(([i, x, y, v]) => { const was = old.find((o) => o.i === i); return was ? { ...was, tx: x, ty: y, v } : { i, x, y, tx: x, ty: y, v, t: 0 }; }),
    };
    heard = env.clock();
    if (wanted && !member()) env.send({ k: "rjoin" });
  }
  function receive(data, from) {
    if (data.k === "round") read(data, from);
    if (!st) return;
    if (data.k === "rbump" && from === st.keeper && playing()) {
      if (data.to === env.id()) { push(Math.max(-400, Math.min(400, Number(data.kx) || 0)), Math.max(-400, Math.min(400, Number(data.ky) || 0))); env.hit(); }
      const p = typeof data.to === "string" && find(data.to);
      if (p) env.bumped(p);
    }
    if (data.k === "rleave") { drop(from); if (st.keeper === from) st.keeper = ""; }
    if (!keeps()) return;
    if (data.k === "rjoin" && env.hero(from)) admit(from);
    if (data.k === "ragain" && st.phase === "podium" && member(from) && !st.again.includes(from)) { st.again.push(from); share(); }
    if (data.k === "rdash" && member(from) && st.phase === "play" && extra(from).stun <= 0) extra(from).dash = 0.32;
  }

  return {
    seat: (id) => (st ? st.seat.indexOf(id) : -1),
    start, partners, join, leave, hurry, again, dash, step, receive, member, find, middle, size: [CW, CH], fighters, behind, out,
    reset() { st = null; mine = { dash: 0, wait: 0, stun: 0, dir: [1, 0] }; },
    get state() { return st; }, get on() { return on(); }, get solo() { return Boolean(st && solo()); }, get playing() { return playing(); }, get mine() { return mine; }, get keeps() { return keeps(); },
    get game() { return st && game(); }, get kind() { return st && kind(); }, get last() { return Boolean(st && last()); },
    pace: () => (mine.dash > 0 ? PARTY.dash.speed : 1) * pace(env.id()),
    ranking: () => ids().sort((a, b) => (st.pts[b] || 0) - (st.pts[a] || 0)),
    winners() { const top = Math.max(...ids().map((id) => st.pts[id] || 0)); return ids().filter((id) => (st.pts[id] || 0) === top); },
  };
}

// The tune during a round. It speeds up when time is running out.
function makePartyMusic(speaker, output) {
  const BASS = [0, 0, 7, 0, 5, 5, 0, 5, 3, 3, 10, 3, 7, 7, 5, 2];
  const LEAD = [12, -1, 15, 12, 17, -1, 15, 12, 10, -1, 15, 19, 17, 14, 10, -1, 12, 15, -1, 19, 22, -1, 19, 17, 15, -1, 12, 15, 14, 10, 7, -1];
  let at = 0;
  let beat = 0;
  const note = (out, type, pitch, when, length, loud) => {
    const osc = out.createOscillator();
    const gain = out.createGain();
    osc.type = type;
    osc.frequency.value = pitch;
    gain.gain.setValueAtTime(loud, when);
    gain.gain.exponentialRampToValueAtTime(0.0005, when + length);
    osc.connect(gain).connect(output());
    osc.start(when);
    osc.stop(when + length);
  };
  return function tick(active, fast) {
    if (!active) { at = 0; beat = 0; return; }
    try {
      const out = speaker();
      if (at < out.currentTime) at = out.currentTime + 0.05;
      while (at < out.currentTime + 0.25) {
        const step = 60 / (fast ? 172 : 138) / 2;
        if (beat % 2 === 0) note(out, "triangle", 98 * 2 ** (BASS[beat / 2 % 16] / 12), at, step * 1.7, 0.13);
        const lead = LEAD[beat % 32];
        if (lead >= 0) note(out, "square", 196 * 2 ** (lead / 12), at, step * 0.9, 0.022);
        if (beat % 4 === 2) note(out, "square", 5200, at, 0.03, 0.012);
        if (beat % 4 === 0) note(out, "sine", 72, at, 0.12, 0.2);
        at += step;
        beat += 1;
      }
    } catch (e) {}
  };
}
