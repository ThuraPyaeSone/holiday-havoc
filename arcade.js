// Four small original games for the game room. Each game is made by make(api)
// and has step(dt), draw(c) and any of down, move, up, key. The board is 240 x 300.
const Arcade = (() => {
  const W = 240;
  const H = 300;
  const INK = "#2d1b3e";
  const $ = (id) => document.getElementById(id);
  const rand = (n) => Math.floor(Math.random() * n);

  // ---------- drawing helpers ----------
  function blob(c, x, y, r, colour, light) {
    c.fillStyle = colour;
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, r - 1, 0, Math.PI * 2); c.fill();
    c.fillStyle = light;
    c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.42, r * 0.34, r * 0.2, -0.6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x, y, r - 1, 0, Math.PI * 2); c.stroke();
  }
  function face(c, x, y, k) {
    c.fillStyle = INK;
    c.beginPath(); c.arc(x - 4 * k, y, 1.5 * k, 0, 7); c.arc(x + 4 * k, y, 1.5 * k, 0, 7); c.fill();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1, k);
    c.beginPath(); c.arc(x, y + 1.5 * k, 2 * k, 0.2, Math.PI - 0.2); c.stroke();
  }
  function tile(c, x, y, s, [mid, light, dark]) {
    c.fillStyle = INK; c.fillRect(x, y, s, s);
    c.fillStyle = mid; c.fillRect(x + 1, y + 1, s - 2, s - 2);
    c.fillStyle = light; c.fillRect(x + 1, y + 1, s - 2, 3); c.fillRect(x + 1, y + 1, 3, s - 2);
    c.fillStyle = dark; c.fillRect(x + 1, y + s - 4, s - 2, 3); c.fillRect(x + s - 4, y + 1, 3, s - 2);
  }
  const COLOURS = [["#f2808a", "#ffb0a8", "#ce546f"], ["#ffcb3e", "#ffe97a", "#ee9d2c"], ["#4cbcaa", "#96e2c4", "#288a8a"], ["#b276d4", "#d8aaee", "#864eac"],
    ["#4c64b0", "#7a9ada", "#364284"], ["#fa8a42", "#ffb76e", "#e25f34"], ["#60b462", "#a6da74", "#348a5c"], ["#98acce", "#c4d6e8", "#707eac"]];

  // ---------- 1. Snack Drop: two of the same snack merge into a bigger one ----------
  const SNACKS = [[9, 0], [13, 1], [17, 6], [22, 5], [27, 3], [33, 2], [40, 0], [48, 1], [57, 4]];
  function snack(c, x, y, tier, grow = 1) {
    const [r, colour] = SNACKS[tier];
    blob(c, x, y, r * grow, COLOURS[colour][0], COLOURS[colour][1]);
    if (tier % 3 === 1) { // sprinkles
      c.fillStyle = COLOURS[(colour + 3) % 8][0];
      for (let i = 0; i < 5; i += 1) c.fillRect(x + Math.cos(i * 1.25 - 2.7) * r * 0.66 - 1, y - Math.abs(Math.sin(i * 1.25 - 2.7)) * r * 0.66 - 1, 2.5, 2.5);
    }
    if (tier % 3 === 2) { c.fillStyle = "#fff6ea"; c.beginPath(); c.arc(x, y + r * 0.12, r * 0.55, 0, 7); c.fill(); } // cream middle
    face(c, x, y + r * 0.08, Math.max(0.7, r / 16));
  }
  function snackDrop(api) {
    const TOP = 58;
    let balls = [];
    let aim = W / 2;
    let now = rand(3);
    let next = rand(3);
    let wait = 0;
    let danger = 0;
    function drop() {
      if (wait > 0) return;
      const r = SNACKS[now][0];
      const x = Math.max(r, Math.min(W - r, aim)) + Math.random() * 0.2;
      balls.push({ x, y: 30, px: x, py: 30, t: now, age: 0, pop: 0 });
      now = next;
      next = rand(4);
      wait = 0.5;
      api.beep(300, 0.06);
    }
    function sub(h) {
      balls.forEach((b) => {
        const vx = (b.x - b.px) * 0.995;
        const vy = (b.y - b.py) * 0.995;
        b.px = b.x; b.py = b.y;
        b.x += Math.max(-3, Math.min(3, vx));
        b.y += Math.max(-3, Math.min(3, vy)) + 800 * h * h;
      });
      for (let round = 0; round < 3; round += 1) {
        for (let i = 0; i < balls.length; i += 1) {
          for (let j = i + 1; j < balls.length; j += 1) {
            const a = balls[i];
            const b = balls[j];
            const reach = SNACKS[a.t][0] + SNACKS[b.t][0];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const far = Math.hypot(dx, dy) || 0.01;
            if (far >= reach) continue;
            if (a.t === b.t && !a.gone && !b.gone) {
              a.gone = b.gone = true;
              api.add((a.t + 1) * (a.t + 2) / 2);
              api.beep(330 * 2 ** (a.t / 6), 0.12);
              if (a.t < SNACKS.length - 1) {
                const x = (a.x + b.x) / 2;
                const y = (a.y + b.y) / 2;
                balls.push({ x, y, px: x, py: y, t: a.t + 1, age: 0, pop: 1 });
              } else api.add(100);
              continue;
            }
            if (a.gone || b.gone) continue;
            const wa = SNACKS[b.t][0] ** 2 / (SNACKS[a.t][0] ** 2 + SNACKS[b.t][0] ** 2);
            const push = (reach - far) * 0.5 / far;
            a.x -= dx * push * wa; a.y -= dy * push * wa;
            b.x += dx * push * (1 - wa); b.y += dy * push * (1 - wa);
          }
        }
        balls = balls.filter((b) => !b.gone);
        balls.forEach((b) => {
          const r = SNACKS[b.t][0];
          if (b.x < r) b.x = r;
          if (b.x > W - r) b.x = W - r;
          if (b.y > H - 6 - r) { b.y = H - 6 - r; b.px += (b.x - b.px) * 0.1; }
        });
      }
    }
    return {
      get balls() { return balls; },
      step(dt) {
        wait -= dt;
        if (api.held.left) aim -= 150 * dt;
        if (api.held.right) aim += 150 * dt;
        aim = Math.max(8, Math.min(W - 8, aim));
        for (let i = 0; i < 4; i += 1) sub(dt / 4);
        balls.forEach((b) => { b.age += dt; b.pop = Math.max(0, b.pop - dt * 5); });
        danger = balls.some((b) => b.age > 1.2 && b.y - SNACKS[b.t][0] < TOP) ? danger + dt : 0;
        if (danger > 1.5) api.end();
      },
      draw(c) {
        c.fillStyle = "#fbe3c4"; c.fillRect(0, 0, W, H);
        c.fillStyle = "#f3cfa6"; for (let x = 0; x < W; x += 24) c.fillRect(x, TOP, 12, H);
        c.fillStyle = "#c28250"; c.fillRect(0, H - 6, W, 6);
        c.strokeStyle = danger > 0 ? "#e85650" : "#c28250"; c.lineWidth = 2; c.setLineDash([6, 5]);
        c.beginPath(); c.moveTo(0, TOP); c.lineTo(W, TOP); c.stroke(); c.setLineDash([]);
        if (wait <= 0) {
          const r = SNACKS[now][0];
          const x = Math.max(r, Math.min(W - r, aim));
          c.fillStyle = "rgba(45,27,62,.14)"; c.fillRect(x - 1, 30, 2, H - 36);
          snack(c, x, 30, now);
        }
        snack(c, W - 16, 14, next, 0.7);
        balls.forEach((b) => snack(c, b.x, b.y, b.t, 1 - b.pop * 0.25));
      },
      move(x) { aim = x; },
      down(x) { aim = x; },
      up(x) { aim = x; drop(); },
      key(k) { if (k === "go") drop(); },
    };
  }

  // ---------- 2. Block Party: fill rows and columns ----------
  const SHAPES = ["1", "11", "111", "1111", "1/1", "1/1/1", "1/1/1/1", "11/11", "111/111", "111/111/111", "10/11", "01/11", "11/10", "11/01", "100/100/111", "111/001/001", "010/111", "111/010", "110/011", "011/110"]
    .map((s) => s.split("/").flatMap((row, y) => [...row].flatMap((v, x) => (v === "1" ? [[x, y]] : []))));
  function blockParty(api) {
    const S = 26;
    const OX = 16;
    const OY = 6;
    const board = Array.from({ length: 8 }, () => Array(8).fill(-1));
    let hand = [];
    let held = null;
    let flash = [];
    let streak = 0;
    const size = (cells) => [Math.max(...cells.map(([x]) => x)) + 1, Math.max(...cells.map(([, y]) => y)) + 1];
    const fits = (cells, x, y) => cells.every(([cx, cy]) => board[y + cy] && board[y + cy][x + cx] === -1);
    const anywhere = (cells) => board.some((row, y) => row.some((v, x) => fits(cells, x, y)));
    function deal() {
      do hand = [0, 1, 2].map(() => ({ cells: SHAPES[rand(SHAPES.length)], colour: rand(8) }));
      while (!hand.some((p) => anywhere(p.cells)) && anywhere(SHAPES[0]));
    }
    deal();
    const spot = () => {
      const [w, h] = size(held.piece.cells);
      return [Math.round((held.x - w * S / 2 - OX) / S), Math.round((held.y - h * S - OY) / S)];
    };
    return {
      board,
      get hand() { return hand; },
      step(dt) { flash = flash.filter((f) => (f.t -= dt * 3) > 0); },
      draw(c) {
        c.fillStyle = "#2f4a6b"; c.fillRect(0, 0, W, H);
        board.forEach((row, y) => row.forEach((v, x) => {
          if (v >= 0) return tile(c, OX + x * S, OY + y * S, S, COLOURS[v]);
          c.fillStyle = (x + y) % 2 ? "#23395a" : "#1f3352"; c.fillRect(OX + x * S + 1, OY + y * S + 1, S - 2, S - 2);
        }));
        if (held) {
          const [gx, gy] = spot();
          if (fits(held.piece.cells, gx, gy)) {
            c.fillStyle = "rgba(255,255,255,.35)";
            held.piece.cells.forEach(([x, y]) => c.fillRect(OX + (gx + x) * S + 2, OY + (gy + y) * S + 2, S - 4, S - 4));
          }
        }
        flash.forEach((f) => { c.fillStyle = `rgba(255,255,255,${f.t})`; c.fillRect(OX + f.x * S, OY + f.y * S, S, S); });
        hand.forEach((piece, i) => {
          if (!piece || (held && held.i === i)) return;
          const [w, h] = size(piece.cells);
          piece.cells.forEach(([x, y]) => tile(c, 40 + i * 80 - w * 7.5 + x * 15, 258 - h * 7.5 + y * 15, 15, COLOURS[piece.colour]));
        });
        if (held) {
          const [w, h] = size(held.piece.cells);
          held.piece.cells.forEach(([x, y]) => tile(c, held.x - w * S / 2 + x * S, held.y - h * S + y * S, S, COLOURS[held.piece.colour]));
        }
      },
      down(x, y) {
        const i = Math.max(0, Math.min(2, Math.floor(x / 80)));
        if (y > 216 && hand[i]) { held = { i, piece: hand[i], x, y: y - 26 }; api.beep(420, 0.04); }
      },
      move(x, y) { if (held) { held.x = x; held.y = y - 26; } },
      up() {
        if (!held) return;
        const [gx, gy] = spot();
        const { piece, i } = held;
        held = null;
        if (!fits(piece.cells, gx, gy)) return;
        piece.cells.forEach(([x, y]) => { board[gy + y][gx + x] = piece.colour; });
        hand[i] = null;
        api.add(piece.cells.length);
        api.beep(260, 0.06);
        const rows = [0, 1, 2, 3, 4, 5, 6, 7].filter((y) => board[y].every((v) => v >= 0));
        const cols = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => board.every((row) => row[x] >= 0));
        board.forEach((row, y) => row.forEach((v, x) => {
          if (rows.includes(y) || cols.includes(x)) { row[x] = -1; flash.push({ x, y, t: 1 }); }
        }));
        const lines = rows.length + cols.length;
        streak = lines ? streak + 1 : 0;
        if (lines) { api.add(lines * lines * 10 * streak); api.beep(520 + lines * 80, 0.2); }
        if (hand.every((p) => !p)) deal();
        if (!hand.some((p) => p && anywhere(p.cells))) api.end();
      },
    };
  }

  // ---------- 3. Sock Sort: one colour in every drawer ----------
  function sock(c, x, y, kind) {
    const [mid, light, dark] = COLOURS[kind];
    c.beginPath();
    c.moveTo(x - 9, y - 9); c.lineTo(x + 3, y - 9); c.lineTo(x + 3, y); c.quadraticCurveTo(x + 13, y + 1, x + 12, y + 6);
    c.quadraticCurveTo(x + 11, y + 10, x + 4, y + 9); c.lineTo(x - 5, y + 9); c.quadraticCurveTo(x - 10, y + 8, x - 9, y + 1); c.closePath();
    c.fillStyle = mid; c.fill();
    c.save(); c.clip();
    c.fillStyle = kind % 2 ? light : dark; // every colour has its own pattern too
    if (kind % 4 === 0) { c.fillRect(x - 9, y - 4, 22, 2.5); c.fillRect(x - 9, y + 1, 22, 2.5); }
    if (kind % 4 === 1) [[-5, -3], [0, 1], [-5, 5], [6, 5]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, 1.8, 0, 7); c.fill(); });
    if (kind % 4 === 2) { c.fillRect(x - 5, y - 9, 2.5, 20); c.fillRect(x + 1, y - 9, 2.5, 20); }
    if (kind % 4 === 3) { c.fillRect(x + 5, y - 2, 9, 14); c.fillRect(x - 9, y + 4, 6, 8); }
    c.fillStyle = "#fff"; c.fillRect(x - 9, y - 9, 13, 3.5);
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
  }
  function sockSort(api) {
    let level = Math.max(1, api.best + 1);
    let tubes = [];
    let first = [];
    let from = -1;
    let won = 0;
    let stuck = false;
    api.set(level - 1);
    const done = (list) => list.every((t) => !t.length || (t.length === 4 && t.every((v) => v === t[0])));
    const run = (t) => { let n = 0; while (n < t.length && t[t.length - 1 - n] === t[t.length - 1]) n += 1; return n; };
    const can = (list, a, b) => a !== b && list[a].length > 0 && list[b].length < 4 && (!list[b].length || list[b][list[b].length - 1] === list[a][list[a].length - 1]);
    function pour(list, a, b) {
      const n = Math.min(run(list[a]), 4 - list[b].length);
      return list.map((t, i) => (i === a ? t.slice(0, t.length - n) : i === b ? [...t, ...Array(n).fill(list[a][list[a].length - 1])] : t));
    }
    const moves = (list) => list.flatMap((t, a) => list.flatMap((u, b) => (can(list, a, b) && !(u.length === 0 && run(t) === t.length) && !(t.length === 4 && run(t) === 4) ? [[a, b]] : [])));
    function solvable(list) {
      const seen = new Set();
      const todo = [list];
      for (let n = 0; todo.length && n < 6000; n += 1) {
        const now = todo.pop();
        if (done(now)) return true;
        const id = now.map((t) => t.join("")).sort().join("|");
        if (seen.has(id)) continue;
        seen.add(id);
        moves(now).forEach(([a, b]) => todo.push(pour(now, a, b)));
      }
      return false;
    }
    function deal() {
      const colours = Math.min(8, 2 + Math.ceil(level / 2));
      do {
        const all = Array.from({ length: colours * 4 }, (_, i) => i % colours);
        for (let i = all.length - 1; i > 0; i -= 1) { const j = rand(i + 1); [all[i], all[j]] = [all[j], all[i]]; }
        tubes = [...Array.from({ length: colours }, (_, i) => all.slice(i * 4, i * 4 + 4)), [], []];
      } while (done(tubes) || !solvable(tubes));
      first = tubes;
      from = -1;
      stuck = false;
    }
    deal();
    const where = (i) => {
      const across = Math.min(5, Math.ceil(tubes.length / 2));
      const inRow = i < across ? across : tubes.length - across;
      return [W / 2 + ((i % across) - (inRow - 1) / 2) * 46, i < across ? 76 : 216];
    };
    return {
      get tubes() { return tubes; },
      get level() { return level; },
      moves, can,
      step(dt) {
        if (won > 0 && (won -= dt) <= 0) { level += 1; deal(); }
      },
      draw(c) {
        c.fillStyle = "#e7c9a4"; c.fillRect(0, 0, W, H);
        c.fillStyle = "#dcb98f"; for (let y = 0; y < H; y += 20) c.fillRect(0, y, W, 2);
        tubes.forEach((t, i) => {
          const [x, y] = where(i);
          c.fillStyle = INK; c.beginPath(); c.roundRect(x - 21, y - 52, 42, 108, 6); c.fill();
          c.fillStyle = i === from ? "#ffd166" : "#94583f"; c.beginPath(); c.roundRect(x - 19, y - 50, 38, 104, 5); c.fill();
          c.fillStyle = t.length === 4 && run(t) === 4 ? "#7fcf9a" : "#5c3841"; c.fillRect(x - 16, y - 47, 32, 96);
          const lift = i === from ? run(t) : 0;
          t.forEach((v, k) => sock(c, x - 1, y + 37 - k * 24 - (k >= t.length - lift ? 7 : 0), v));
        });
        if (stuck) {
          c.fillStyle = INK; c.beginPath(); c.roundRect(W / 2 - 24, 126, 48, 38, 8); c.fill();
          c.strokeStyle = "#ffd166"; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, 145, 9, 0.6, 5.6); c.stroke();
          c.fillStyle = "#ffd166"; c.beginPath(); c.moveTo(W / 2 + 13, 132); c.lineTo(W / 2 + 13, 143); c.lineTo(W / 2 + 3, 140); c.fill();
        }
      },
      down(x, y) {
        if (won > 0) return;
        if (stuck) { tubes = first; stuck = false; from = -1; return; } // try the same drawers again
        const i = tubes.findIndex((t, n) => { const [tx, ty] = where(n); return Math.abs(x - tx) < 23 && Math.abs(y - ty) < 62; });
        if (i < 0) { from = -1; return; }
        if (from < 0) { if (tubes[i].length) { from = i; api.beep(420, 0.04); } return; }
        if (can(tubes, from, i)) {
          tubes = pour(tubes, from, i);
          from = -1;
          api.beep(300, 0.06);
          if (done(tubes)) {
            won = 0.9;
            api.add(1);
            api.save();
            [0, 4, 7].forEach((n, k) => api.beep(440 * 2 ** (n / 12), 0.15, k * 0.1));
          } else if (!moves(tubes).length) stuck = true;
        } else from = i === from || !tubes[i].length ? -1 : i;
      },
    };
  }

  // ---------- 4. Garden Dash: jump, twice if you need to ----------
  function prop(c, kind, x) {
    c.strokeStyle = INK; c.lineWidth = 2;
    if (kind === 0) { // flower pot
      c.fillStyle = "#fa8a42"; c.beginPath(); c.moveTo(x - 11, 224); c.lineTo(x + 11, 224); c.lineTo(x + 8, 244); c.lineTo(x - 8, 244); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#60b462"; c.beginPath(); c.ellipse(x - 5, 217, 4, 9, -0.5, 0, 7); c.ellipse(x + 5, 217, 4, 9, 0.5, 0, 7); c.fill();
    }
    if (kind === 1) { // log
      c.fillStyle = "#94583f"; c.beginPath(); c.roundRect(x - 18, 226, 36, 18, 8); c.fill(); c.stroke();
      c.fillStyle = "#e8b472"; c.beginPath(); c.ellipse(x + 12, 235, 5, 7, 0, 0, 7); c.fill(); c.stroke();
    }
    if (kind === 2) { // tall mailbox
      c.fillStyle = "#94583f"; c.fillRect(x - 3, 214, 6, 30);
      c.fillStyle = "#e85650"; c.beginPath(); c.roundRect(x - 12, 196, 24, 20, [10, 10, 2, 2]); c.fill(); c.stroke();
      c.fillStyle = "#ffcb3e"; c.fillRect(x + 6, 192, 4, 10);
    }
  }
  function star(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5 - Math.PI / 2; const q = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fillStyle = "#ffcb3e"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
  }
  const HALF = [10, 17, 11];
  const TALL = [30, 18, 50];
  function gardenDash(api) {
    let t = 0;
    let y = 0;
    let vy = 0;
    let jumps = 0;
    let gap = 1.4;
    let far = 0;
    let things = [];
    const jump = () => { if (jumps < 2) { vy = jumps ? 300 : 335; jumps += 1; api.beep(jumps > 1 ? 560 : 420, 0.08); } };
    return {
      get things() { return things; },
      get y() { return y; },
      jump,
      step(dt) {
        t += dt;
        const speed = Math.min(300, 135 + t * 3);
        far += speed * dt;
        vy -= 900 * dt;
        y += vy * dt;
        if (y <= 0) { y = 0; vy = 0; jumps = 0; }
        gap -= dt;
        if (gap <= 0) {
          const kind = rand(t > 12 ? 3 : 2);
          things.push({ kind, x: W + 30 });
          if (rand(2)) things.push({ kind: 9, x: W + 30, y: 178 - rand(30) - (kind === 2 ? 25 : 0) });
          gap = (0.95 + Math.random() * 0.9) * Math.max(0.72, 1 - t / 160);
        }
        things.forEach((o) => { o.x -= speed * dt; });
        things = things.filter((o) => {
          if (o.kind === 9 && Math.abs(o.x - 58) < 20 && Math.abs(o.y - (222 - y)) < 28) { api.add(10); api.beep(780, 0.08); return false; }
          return o.x > -30;
        });
        if (things.some((o) => o.kind < 9 && Math.abs(o.x - 58) < HALF[o.kind] + 7 && y < TALL[o.kind] - 5)) return api.end();
        while (far > 40) { far -= 40; api.add(1); }
      },
      draw(c) {
        const snow = api.snow;
        c.fillStyle = snow ? "#a9c8ea" : "#aee3f0"; c.fillRect(0, 0, W, H);
        c.fillStyle = snow ? "#dcebfa" : "#7fcf9a";
        for (let i = 0; i < 5; i += 1) { c.beginPath(); c.arc(((i * 80 - t * 22) % 400 + 400) % 400 - 60, 256, 58, 0, 7); c.fill(); }
        c.fillStyle = snow ? "#f3f8fe" : "#78c870"; c.fillRect(0, 244, W, 56);
        c.fillStyle = snow ? "#c5d8ee" : "#4f9f5c"; c.fillRect(0, 244, W, 4);
        for (let i = 0; i < 9; i += 1) c.fillRect((((i * 34 - t * 150) % 306) + 306) % 306 - 30, 262 + (i * 13) % 26, 10, 3);
        things.forEach((o) => (o.kind === 9 ? star(c, o.x, o.y, 8) : prop(c, o.kind, o.x)));
        c.fillStyle = "rgba(45,27,62,.25)"; c.beginPath(); c.ellipse(58, 246, 15, 4, 0, 0, 7); c.fill();
        api.hero(c, 58, 246 - y, y > 0 ? 0 : 3 + (Math.floor(t * 9) % 2));
      },
      down: jump,
      key(k) { if (k === "go" || k === "up") jump(); },
    };
  }

  const GAMES = [
    { name: "Snack Drop", how: "Drop snacks. Two of the same turn into a bigger one.", make: snackDrop, icon(c) { snack(c, 30, 52, 3); snack(c, 60, 46, 5, 0.85); snack(c, 38, 24, 1); } },
    { name: "Block Party", how: "Drag blocks up. Fill a row or column to clear it.", make: blockParty, icon(c) { [[1, 0, 0], [0, 1, 1], [1, 1, 1], [2, 1, 1], [0, 2, 2], [1, 2, 2], [2, 2, 5], [2, 0, 3]].forEach(([x, y, k]) => tile(c, 9 + x * 22, 9 + y * 22, 22, COLOURS[k])); } },
    { name: "Sock Sort", how: "Tap a drawer, then another. Sort one colour into each.", make: sockSort, icon(c) { c.save(); c.scale(1.5, 1.5); sock(c, 17, 18, 0); sock(c, 35, 26, 2); sock(c, 18, 39, 5); c.restore(); } },
    { name: "Garden Dash", how: "Tap to jump, tap again in the air to jump higher.", make: gardenDash, icon(c) { c.save(); c.translate(-10, -176); prop(c, 2, 64); prop(c, 0, 30); c.restore(); star(c, 28, 20, 11); } },
  ];

  // ---------- running a game ----------
  let game = null;
  let index = -1;
  let hooks = null; // from game.js: best(i), save(i, score), board(i), hero(c,x,y,pose), beep, snow, closed()
  let score = 0;
  let over = false;
  let last = 0;
  const held = {};
  const canvas = $("board");
  const c = canvas.getContext("2d");

  const showScore = () => { $("score").textContent = score.toLocaleString("en"); };
  function save() { hooks.save(index, score); }
  function begin() {
    score = 0;
    over = false;
    $("over").hidden = true;
    const api = {
      held,
      best: hooks.best(index),
      snow: hooks.snow,
      hero: hooks.hero,
      beep: hooks.beep,
      save,
      add(n) { score += n; showScore(); },
      set(n) { score = n; showScore(); },
      end() {
        if (over) return;
        over = true;
        const record = score > hooks.best(index);
        save();
        if (hooks.done) hooks.done(score, record);
        hooks.beep(220, 0.25);
        $("result").textContent = (record ? "New best: " : "Score: ") + score.toLocaleString("en");
        $("scores").replaceChildren(...hooks.board(index).map(([name, best]) => {
          const row = document.createElement("li");
          const who = document.createElement("span");
          const how = document.createElement("span");
          who.textContent = name;
          how.textContent = best.toLocaleString("en");
          row.append(who, how);
          return row;
        }));
        $("over").hidden = false;
        $("again").focus();
      },
    };
    showScore();
    game = GAMES[index].make(api);
  }
  function tick(now) {
    if (index < 0) return;
    requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.034, (now - last) / 1000 || 0));
    last = now;
    if (!over) game.step(dt);
    const zoom = Math.max(1, Math.round(canvas.clientWidth * (devicePixelRatio || 1) / W * 4) / 4);
    if (canvas.width !== W * zoom) { canvas.width = W * zoom; canvas.height = H * zoom; }
    c.setTransform(zoom, 0, 0, zoom, 0, 0);
    game.draw(c);
  }
  function play(i, from) {
    hooks = from;
    index = i;
    Object.keys(held).forEach((k) => delete held[k]);
    $("arcade").hidden = false;
    $("how").textContent = GAMES[i].how;
    canvas.setAttribute("aria-label", GAMES[i].name + ". " + GAMES[i].how);
    document.activeElement?.blur();
    begin();
    last = performance.now();
    requestAnimationFrame(tick);
  }
  function close() {
    if (index < 0) return;
    save();
    index = -1;
    game = null;
    $("arcade").hidden = true;
    hooks.closed();
  }

  const spot = (event) => {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.left) * W / box.width, (event.clientY - box.top) * H / box.height];
  };
  let finger = null;
  const touch = (name) => (event) => {
    if (!game || over || (finger !== null && finger !== event.pointerId)) return;
    if (name === "down") { finger = event.pointerId; try { canvas.setPointerCapture(finger); } catch (e) {} }
    if (name === "up") { if (finger === null) return; finger = null; }
    if (game[name]) game[name](...spot(event));
  };
  canvas.addEventListener("pointerdown", touch("down"));
  canvas.addEventListener("pointermove", touch("move"));
  canvas.addEventListener("pointerup", touch("up"));
  canvas.addEventListener("pointercancel", () => { finger = null; if (game && game.up && !over) game.up(-999, -999); });
  $("again").addEventListener("click", begin);
  $("restart").addEventListener("click", () => { save(); begin(); });
  $("quit").addEventListener("click", close);
  const KEYS = { arrowleft: "left", a: "left", arrowright: "right", d: "right", arrowup: "up", w: "up", " ": "go", enter: "go", f: "go", s: "go", arrowdown: "go" };
  addEventListener("keydown", (event) => {
    if (index < 0) return;
    if (event.key === "Escape") { event.stopImmediatePropagation(); return close(); } // back to the room, not the menu
    const k = KEYS[event.key.toLowerCase()];
    if (!k || event.target.closest?.("button")) return;
    event.preventDefault();
    held[k] = true;
    if (!event.repeat && !over && game.key) game.key(k);
  });
  addEventListener("keyup", (event) => { delete held[KEYS[event.key.toLowerCase()]]; });
  addEventListener("blur", () => Object.keys(held).forEach((k) => delete held[k]));

  return { GAMES, play, close, get open() { return index >= 0; }, get playing() { return index; }, get game() { return game; }, get score() { return score; }, get over() { return over; } };
})();
