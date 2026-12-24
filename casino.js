// The Lucky Paw casino: slot machines, a wheel, cards and a ball drop. Everything is played with the coins of the game,
// which can't be bought with real money. Every game pays back a bit less than it takes, and says so.
const CASINO = {
  steps: [100, 1000, 10000, 100000],
  // out of 20 stops on every reel, and what three alike pay. Two alike: your coins back
  reels: { cherry: [5, 6], lemon: [5, 6], bell: [4, 10], star: [3, 20], gem: [2, 50], paw: [1, 500] },
  red: [1, 3, 5, 7, 9, 11, 13], colour: 2, number: 14, // the wheel has 0 to 14, and 0 is green
  drops: [14, 3, 1.3, 0.7, 0.2, 0.7, 1.3, 3, 14], balls: 8,
  gift: 1000, // from the golden cat, once a day
  loud: 100000, // friends hear about wins from here on
};
const CASINO_GAMES = {
  slots: { name: "Slots", how: "Three alike win big. Two alike give your coins back.", pic: "art/casino/cherry.png" },
  roulette: { name: "Roulette", how: "Tap where you bet, then spin. A colour pays 2 times, a number 14 times.", pic: "art/world/normal/wheeltable.png" },
  cards: { name: "Blackjack", how: "Get closer to 21 than Biscuit, but not over it. Blackjack pays 2.5 times.", pic: "art/casino/dealer.png" },
  plinko: { name: "Ball drop", how: "The edges pay the most. Drop up to 8 balls at once.", pic: "art/world/normal/plinkoboard.png" },
};
const cardSum = (hand) => { let sum = hand.reduce((s, [r]) => s + (r === 1 ? 11 : Math.min(10, r)), 0); let aces = hand.filter(([r]) => r === 1).length; while (sum > 21 && aces) { sum -= 10; aces -= 1; } return sum; };
const reelRoll = (dice = Math.random) => { let n = Math.floor(dice() * 20); return Object.keys(CASINO.reels).find((k) => (n -= CASINO.reels[k][0]) < 0); };
const reelPays = ([a, b, c]) => (a === b && b === c ? CASINO.reels[a][1] : a === b || b === c || a === c ? 1 : 0);

// env: see newMap in game.js. Also panel(id), open()
function makeCasino(env) {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const say = (n) => Math.floor(n).toLocaleString("en");
  const any = (a, b) => a + Math.random() * (b - a);
  const pics = {}; const pic = (path) => { if (!pics[path]) { pics[path] = new Image(); pics[path].src = path; } return pics[path]; };
  const ok = (image) => image.complete && image.naturalWidth > 0;
  const view = $("casino-view"); const c = view.getContext("2d");
  let game = "slots"; let stake = 100; let bits = []; let note = null; let open = false; let topText = ""; let W = 300; let H = 260; let t = 0; let last = 0;

  // ---------- the money: taken when you start, paid when it ends, and at once when you walk away ----------
  function take(n) {
    if (n < 1) { env.tip("Type how many coins you want to bet."); env.play("nibble"); return false; }
    if (n > env.coins() || !env.money(-n)) { env.tip("You need " + say(n) + " coins for that."); env.play("nibble"); return false; }
    env.play("coin", 0.5); return true;
  }
  function pay(won, bet, quiet = false) {
    if (won > 0) env.money(won);
    const up = won - bet;
    if (quiet) return;
    note = { text: up > 0 ? "+" + say(up) : won === bet ? "Coins back" : won > 0 ? "Got " + say(won) + " back" : "Not this time", good: up > 0, t: 0 };
    if (up > 0) { const big = won >= bet * 10; env.play(big ? "party" : "win", big ? 0.8 : 0.5); burst(big ? 90 : 34); } else env.play(won ? "tick" : "back", 0.5);
    if (up >= CASINO.loud && env.online()) env.send({ k: "casino", g: Object.keys(CASINO_GAMES).indexOf(game), won: up });
  }
  function burst(many) { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: W / 2 + any(-50, 50), y: H * 0.45, vx: any(-150, 150), vy: any(-240, -60), life: any(0.7, 1.6), colour: ["#ffd64a", "#ff6ab4", "#fff", "#6ae0f4"][i % 4] }); }
  const text = (words, x, y, size, colour = "#fff", align = "center") => { c.font = size + "px Havoc, monospace"; c.textAlign = align; c.lineJoin = "round"; c.strokeStyle = "#2d1b3e"; c.lineWidth = Math.max(3, size / 5); c.strokeText(words, x, y); c.fillStyle = colour; c.fillText(words, x, y); };
  const slab = (x, y, w, h, r, fill, line = 3) => { c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - line, y - line, w + line * 2, h + line * 2, r + line); c.fill(); c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const art = (path, x, y, k) => { const p = pic(path); if (ok(p)) c.drawImage(p, Math.round(x - p.naturalWidth * k / 2), Math.round(y - p.naturalHeight * k / 2), p.naturalWidth * k, p.naturalHeight * k); };
  const button = (words, act, main = false, off = false) => { const b = el("button", main ? "main" : "", words); b.disabled = off; b.addEventListener("click", act); return b; };

  // ---------- slots ----------
  const Slots = (() => {
    const names = Object.keys(CASINO.reels); let shown = ["paw", "paw", "paw"]; let run = null; let glow = 0;
    const strip = (r, i) => names[(((i * 5 + r * 2 + Math.floor(i / 6)) % 6) + 6) % 6];
    const end = (quiet) => { shown = run.goal; const bet = run.bet; run = null; glow = reelPays(shown) ? 2.4 : 0; pay(Math.floor(bet * reelPays(shown)), bet, quiet); controls(); };
    return {
      settle() { if (run) end(true); },
      tools: () => [button(run ? "Good luck!" : "Spin", () => { if (run || !take(stake)) return; run = { bet: stake, goal: [reelRoll(), reelRoll(), reelRoll()], t: 0, stopped: 0 }; env.play("reel", 0.6); controls(); }, true, Boolean(run))],
      step(dt) {
        glow = Math.max(0, glow - dt); if (!run) return; run.t += env.calm() ? dt * 3 : dt;
        const n = [0.8, 1.35, 1.9].filter((at) => run.t >= at).length; if (n > run.stopped) { run.stopped = n; env.play("tick", 0.7); } if (run.t > 2.15) end();
      },
      draw() {
        const x = W / 2; const y = H / 2 - 14;
        slab(x - 128, y - 92, 256, 186, 22, "#e83e5c"); c.fillStyle = "#ff848a"; c.beginPath(); c.roundRect(x - 122, y - 88, 244, 8, 4); c.fill(); c.fillStyle = "#b8224a"; c.fillRect(x - 128, y + 72, 256, 10);
        slab(x - 66, y - 112, 132, 34, 14, "#58308e"); text("LUCKY PAW", x, y - 89, 19, "#ffd64a");
        for (let i = 0; i < 14; i += 1) { c.fillStyle = (Math.floor(t * (run || glow ? 8 : 2)) + i) % 2 ? "#ffd64a" : "#fff"; c.beginPath(); c.arc(x - 117 + i * 18, y - 68, 3.4, 0, 7); c.fill(); }
        slab(x - 114, y - 56, 228, 104, 8, "#ffd652");
        for (let r = 0; r < 3; r += 1) {
          const rx = x - 104 + r * 72; c.save(); slab(rx, y - 48, 64, 88, 4, "#fffaf0", 2); c.beginPath(); c.rect(rx, y - 48, 64, 88); c.clip();
          const spins = run && run.stopped <= r; const mid = y - 4;
          if (spins) { const go = run.t * 15; const f = go % 1; for (let k = -1; k < 3; k += 1) art("art/casino/" + strip(r, Math.floor(go) - k) + ".png", rx + 32, mid + (k + f - 0.5) * 50, 1); } else {
            const who = (run ? run.goal : shown)[r]; const at = names.indexOf(who); art("art/casino/" + names[(at + 1) % 6] + ".png", rx + 32, mid - 58, 1); art("art/casino/" + names[(at + 4) % 6] + ".png", rx + 32, mid + 58, 1);
            art("art/casino/" + who + ".png", rx + 32, mid + (glow ? Math.sin(t * 12) * 3 : 0), 1.25);
          }
          c.fillStyle = "rgba(45,27,62,.2)"; c.fillRect(rx, y - 48, 64, 12); c.fillRect(rx, y + 28, 64, 12); c.restore();
        }
        if (glow) { c.strokeStyle = Math.floor(t * 8) % 2 ? "#fff" : "#ff6ab4"; c.lineWidth = 4; c.strokeRect(x - 110, y - 34, 220, 60); }
        const pull = run ? Math.max(0, 1 - run.t * 2.5) : 0; c.fillStyle = "#2d1b3e"; c.fillRect(x + 130, y - 30 + pull * 44, 8, 60 - pull * 44); c.fillStyle = "#e2def6"; c.fillRect(x + 132, y - 28 + pull * 44, 4, 56 - pull * 44); slab(x + 127, y - 44 + pull * 44, 14, 14, 7, "#ff4a62", 2);
        names.slice().reverse().forEach((k, i) => { const px = x - 113 + i * 45; art("art/casino/" + k + ".png", px, y + 106, 0.5); text("x" + CASINO.reels[k][1], px, y + 134, 14, "#ffe9a0"); });
      },
    };
  })();

  // ---------- roulette ----------
  const Wheel = (() => {
    const ring = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; const isRed = (n) => CASINO.red.includes(n); const paint = (n) => (n === 0 ? "#3cb48a" : isRed(n) ? "#e83e5c" : "#3a2456");
    let bets = {}; let run = null; let angle = 0; let old = []; const sum = () => Object.values(bets).reduce((a, b) => a + b, 0);
    const wins = (key, n) => (key === "red" ? n && isRed(n) : key === "black" ? n && !isRed(n) : Number(key) === n);
    const end = (quiet) => { const { goal, bets: put, all } = run; run = null; old = [goal, ...old].slice(0, 6); const won = Object.entries(put).reduce((s, [k, n]) => s + (wins(k, goal) ? n * (k === "red" || k === "black" ? CASINO.colour : CASINO.number) : 0), 0); pay(won, all, quiet); controls(); };
    const chip = (key, name) => { const b = button(name, () => { if (run) return; if (stake < 1) return void env.tip("Type how many coins you want to bet."); if (sum() + stake > env.coins()) { env.tip("You don't have that many coins."); env.play("nibble"); return; } bets[key] = (bets[key] || 0) + stake; env.play("coin", 0.4); controls(); }); b.className = "bet-" + (key === "red" || key === "black" ? key : key === "0" ? "zero" : isRed(Number(key)) ? "red" : "black"); b.dataset.bet = bets[key] ? brief(bets[key]) : ""; b.setAttribute("aria-label", "Bet on " + name + (bets[key] ? ", " + say(bets[key]) + " coins" : "")); return b; };
    return {
      settle() { if (run) end(true); bets = {}; },
      tools() {
        const board = el("div", "board", ...ring.map((n) => chip(String(n), String(n)))); board.append(chip("red", "Red x2"), chip("black", "Black x2"));
        const go = button(run ? "Round it goes..." : sum() ? "Spin for " + brief(sum()) : "Spin", () => { if (run) return; if (!sum()) { env.tip("Tap a colour or a number first."); return; } if (!take(sum())) return; const goal = Math.floor(Math.random() * 15); run = { goal, bets: { ...bets }, all: sum(), t: 0, from: angle, clicks: 0 }; env.play("reel", 0.5); controls(); }, true, Boolean(run));
        return [board, el("div", "pair", go, button("Clear", () => { if (!run) { bets = {}; env.play("tick", 0.5); controls(); } }, false, Boolean(run) || !sum()))];
      },
      step(dt) {
        if (!run) { if (!env.calm()) angle += dt * 0.15; return; } run.t += env.calm() ? dt * 3 : dt; const long = 4.2; const k = Math.min(1, run.t / long); const ease = 1 - (1 - k) ** 3;
        const target = -run.goal / 15 * Math.PI * 2; const turn = Math.PI * 2; const far = (((target - run.from) % turn) + turn) % turn + turn * 4; angle = run.from + far * ease;
        const clicks = Math.floor(angle / turn * 15); if (clicks !== run.clicks) { run.clicks = clicks; env.play("tick", 0.25); } if (run.t > long + 0.5) end();
      },
      draw() {
        const x = W / 2; const y = H / 2 + 6; const r = Math.min(112, H / 2 - 22, W / 2 - 20);
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y, r + 11, 0, 7); c.fill(); c.fillStyle = "#c88a4a"; c.beginPath(); c.arc(x, y, r + 8, 0, 7); c.fill(); c.fillStyle = "#ffd652"; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill();
        ring.forEach((n, i) => { const a = angle + i / 15 * Math.PI * 2 - Math.PI / 2; const half = Math.PI / 15; c.fillStyle = paint(n); c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a - half, a + half); c.fill(); c.strokeStyle = "#ffd652"; c.lineWidth = 1.5; c.stroke(); c.save(); c.translate(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); c.rotate(a + Math.PI / 2); text(String(n), 0, 6, 17); c.restore(); });
        c.fillStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.arc(x, y, r * 0.62, 0, 7); c.fill(); slab(x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8, r * 0.4, "#ffd652"); slab(x - r * 0.33, y - r * 0.33, r * 0.66, r * 0.66, r * 0.33, "#e83e5c", 1); art("art/casino/paw.png", x, y, r / 80);
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(x - 13, y - r - 18); c.lineTo(x + 13, y - r - 18); c.lineTo(x, y - r + 10); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - 8, y - r - 15); c.lineTo(x + 8, y - r - 15); c.lineTo(x, y - r + 3); c.fill();
        old.forEach((n, i) => { slab(8, 14 + i * 26, 24, 20, 5, paint(n), i ? 2 : 3); text(String(n), 20, 30 + i * 26, 15); });
      },
    };
  })();

  // ---------- blackjack ----------
  const Cards = (() => {
    let mine = []; let his = []; let phase = "idle"; let bet = 0; let wait = 0; const draw1 = () => [1 + Math.floor(Math.random() * 13), Math.floor(Math.random() * 4), 0]; // number, suit, how long it has been on the table
    const deal = (hand) => { hand.push(draw1()); env.play("pick", 0.5); };
    function end(quiet) { const a = cardSum(mine); const b = cardSum(his); const natural = a === 21 && mine.length === 2; const his21 = b === 21 && his.length === 2; phase = "done"; const won = a > 21 ? 0 : natural && !his21 ? Math.floor(bet * 2.5) : his21 && !natural ? 0 : b > 21 || a > b ? bet * 2 : a === b ? bet : 0; pay(won, bet, quiet); controls(); }
    const stand = () => { phase = "dealer"; wait = 0.5; controls(); };
    return {
      settle() { if (phase === "play" || phase === "dealer") { if (cardSum(mine) <= 21) while (cardSum(his) < 17) his.push(draw1()); end(true); } mine = []; his = []; phase = "idle"; },
      tools() {
        if (phase === "play") return [el("div", "trio", button("Hit", () => { if (phase !== "play") return; deal(mine); if (cardSum(mine) > 21) end(); else if (cardSum(mine) === 21) stand(); }, true), button("Stand", () => { if (phase === "play") stand(); }, true), button("Double", () => { if (phase !== "play" || !take(bet)) return; bet *= 2; deal(mine); if (cardSum(mine) > 21) end(); else stand(); }, false, mine.length > 2 || bet > env.coins()))];
        return [button(phase === "dealer" ? "Biscuit plays..." : "Deal", () => { if (phase === "dealer" || phase === "play" || !take(stake)) return; bet = stake; mine = [draw1(), draw1()]; his = [draw1()]; note = null; env.play("pick", 0.6); phase = "play"; if (cardSum(mine) === 21) stand(); else controls(); }, true, phase === "dealer")];
      },
      step(dt) { [...mine, ...his].forEach((one) => { one[2] += dt; }); if (phase !== "dealer" || (wait -= dt) > 0) return; if (cardSum(his) < 17 || his.length < 2) { deal(his); wait = env.calm() ? 0.25 : 0.65; } else end(); },
      draw() {
        const x = W / 2; const top = Math.max(0, H / 2 - 134);
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.ellipse(x, top + 176, 153, 112, 0, 0, 7); c.fill(); art("art/casino/dealer.png", x, top + 48 + (phase === "dealer" ? Math.sin(t * 6) * 1.5 : 0), 1); c.fillStyle = "#2d1b3e"; c.beginPath(); c.ellipse(x, top + 178, 153, 98, 0, 0, 7); c.fill(); c.fillStyle = "#c88a4a"; c.beginPath(); c.ellipse(x, top + 178, 150, 95, 0, 0, 7); c.fill(); c.fillStyle = "#30946e"; c.beginPath(); c.ellipse(x, top + 176, 141, 86, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(200,255,220,.3)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, top + 176, 130, 77, 0, 0, 7); c.stroke();
        const row = (hand, y) => { const gap = Math.min(42, 190 / Math.max(1, hand.length)); hand.forEach((one, i) => { const k = env.calm() ? 1 : Math.min(1, one[2] * 5); card(x + (i - (hand.length - 1) / 2) * gap, y - (1 - k) * 60, one, k); }); };
        if (phase === "idle") { text("Closest to 21 wins", x, top + 172, 18, "#eafff0"); text("Biscuit stops at 17", x, top + 196, 15, "#bff0d0"); return; }
        row(his, top + 124); if (his.length === 1) back(x + 40, top + 124); row(mine, top + 208);
        slab(x - 146, top + 114, 32, 22, 6, "#58308e", 2); text(String(cardSum(his)), x - 130, top + 131, 17); slab(x - 146, top + 198, 32, 22, 6, "#d8344a", 2); text(String(cardSum(mine)), x - 130, top + 215, 17);
      },
    };
    function back(x, y) { slab(x - 19, y - 27, 38, 54, 5, "#d8344a", 2); art("art/casino/paw.png", x, y, 0.6); }
    function card(x, y, [rank, suit], k) {
      c.globalAlpha = k; slab(x - 19, y - 27, 38, 54, 5, "#fffdf6", 2); const ink = suit % 2 ? "#d8344a" : "#2d1b3e"; c.fillStyle = ink; c.font = "20px Havoc, monospace"; c.textAlign = "left"; c.fillText({ 1: "A", 11: "J", 12: "Q", 13: "K" }[rank] || String(rank), x - 15, y - 9);
      const sy = y + 10; c.beginPath();
      if (suit === 1) { c.arc(x - 5, sy - 3, 5.6, 0, 7); c.arc(x + 5, sy - 3, 5.6, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 10, sy - 1); c.lineTo(x + 10, sy - 1); c.lineTo(x, sy + 11); c.fill(); } else if (suit === 3) { c.moveTo(x, sy - 11); c.lineTo(x + 9, sy); c.lineTo(x, sy + 11); c.lineTo(x - 9, sy); c.fill(); } else {
        if (suit === 0) { c.arc(x - 5, sy + 2, 5.4, 0, 7); c.arc(x + 5, sy + 2, 5.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 10, sy); c.lineTo(x + 10, sy); c.lineTo(x, sy - 12); c.fill(); } else { c.arc(x - 6, sy + 2, 5, 0, 7); c.arc(x + 6, sy + 2, 5, 0, 7); c.fill(); c.beginPath(); c.arc(x, sy - 6, 5, 0, 7); c.fill(); }
        c.beginPath(); c.moveTo(x, sy); c.lineTo(x + 5, sy + 12); c.lineTo(x - 5, sy + 12); c.fill();
      }
      c.globalAlpha = 1;
    }
  })();

  // ---------- the ball drop ----------
  const Drop = (() => {
    let balls = []; let hit = []; const rows = 8; const tone = ["#ffd652", "#ff6ab4", "#6ae0f4", "#9adf5c", "#c8b8ec"]; const size = () => { const gap = Math.min(29, (W - 24) / 9.6, (H - 46) / 8.6); return { gap, x: W / 2, y: H / 2 - gap * 4 - 4 }; };
    return {
      settle() { balls.forEach((b) => pay(Math.floor(b.bet * CASINO.drops[b.slot]), b.bet, true)); balls = []; },
      tools: () => [button(balls.length >= CASINO.balls ? "Wait..." : "Drop", () => { if (balls.length >= CASINO.balls || !take(stake)) return; const way = Array.from({ length: rows }, () => (Math.random() < 0.5 ? 0 : 1)); balls.push({ bet: stake, way, slot: way.reduce((a, b) => a + b, 0), t: 0, row: -1, colour: ["#ff6ab4", "#ffd64a", "#6ae0f4", "#a8e85a"][balls.length % 4] }); controls(); }, true, balls.length >= CASINO.balls)],
      step(dt) {
        hit = hit.filter((h) => (h.t -= dt) > 0);
        for (const b of [...balls]) { b.t += dt * (env.calm() ? 12 : 4.6); const row = Math.floor(b.t); if (row !== b.row && row <= rows) { b.row = row; env.play("tick", 0.2); } if (b.t >= rows + 1) { balls.splice(balls.indexOf(b), 1); hit.push({ slot: b.slot, t: 0.5 }); pay(Math.floor(b.bet * CASINO.drops[b.slot]), b.bet); controls(); } }
      },
      draw() {
        const { gap, x, y } = size(); slab(x - gap * 4.9, y - gap * 0.9, gap * 9.8, gap * 10, 14, "#58308e"); slab(x - gap * 4.65, y - gap * 0.65, gap * 9.3, gap * 9.5, 10, "#2f1d4c", 0);
        for (let r = 0; r < rows; r += 1) for (let i = 0; i <= r; i += 1) { c.fillStyle = "#1c1034"; c.beginPath(); c.arc(x + (i - r / 2) * gap, y + r * gap + 2, 4, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + (i - r / 2) * gap, y + r * gap, 3.6, 0, 7); c.fill(); }
        CASINO.drops.forEach((many, i) => { const bump = hit.some((h) => h.slot === i) ? 4 : 0; slab(x + (i - 4) * gap - gap * 0.44, y + gap * 7.7 + bump, gap * 0.88, gap * 0.85, 4, tone[Math.min(i, 8 - i)], 2); text(String(many), x + (i - 4) * gap, y + gap * 8.27 + bump, Math.min(15, gap * 0.52)); });
        balls.forEach((b) => { const row = Math.floor(b.t); const f = b.t - row; const past = b.way.slice(0, Math.min(rows, row)).reduce((s, v) => s + v - 0.5, 0); const next = row < rows ? b.way[row] - 0.5 : 0; const px = row === 0 && f < 0 ? x : x + (past + next * f) * gap; const py = y + (row + f * f - 0.35) * gap - Math.sin(Math.min(1, f * 1.4) * Math.PI) * gap * 0.22; c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(px, py, gap * 0.3 + 2, 0, 7); c.fill(); c.fillStyle = b.colour; c.beginPath(); c.arc(px, py, gap * 0.3, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px - 2.5, py - 2.5, 2, 0, 7); c.fill(); });
      },
    };
  })();
  const GAMES = { slots: Slots, roulette: Wheel, cards: Cards, plinko: Drop };

  // ---------- the window ----------
  function brief(n) { return n < 10000 ? say(n) : n < 1e6 ? Math.floor(n / 100) / 10 + "K" : n < 1e9 ? Math.floor(n / 1e4) / 100 + "M" : Math.floor(n / 1e7) / 100 + "B"; }
  function controls() {
    const at = [...$("casino-tools").querySelectorAll("button")].indexOf(document.activeElement);
    $("casino-tools").replaceChildren(...GAMES[game].tools()); if (at >= 0) { const all = $("casino-tools").querySelectorAll("button"); (all[at] && !all[at].disabled ? all[at] : $("casino-tools").querySelector("button:not(:disabled)"))?.focus({ preventScroll: true }); }
  }
  function choose(next) {
    GAMES[game].settle(); game = next; bits = []; note = null; [...$("casino-games").children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.game === game)); $("casino").dataset.game = game;
    $("casino-how").textContent = CASINO_GAMES[game].how; controls();
  }
  $("casino-games").replaceChildren(...Object.entries(CASINO_GAMES).map(([key, one]) => { const image = el("img"); image.src = one.pic; image.alt = ""; const b = el("button", "", image, el("span", "", one.name)); b.dataset.game = key; b.addEventListener("click", () => { env.play("tick", 0.5); choose(key); }); return b; }));
  amountRow($("casino-stakes"), CASINO.steps, stake, () => env.coins(), (n) => { stake = n; env.play("tick", 0.3); });
  function show(which) { env.panel("casino"); open = true; last = 0; topText = ""; choose(which); requestAnimationFrame(frame); }
  function close() { open = false; GAMES[game].settle(); }
  addEventListener("pagehide", () => { if (open) GAMES[game].settle(); });
  function frame(now) {
    if (!open) return; if (!env.open()) return close();
    requestAnimationFrame(frame); const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; t = env.calm() ? 0 : now / 1000;
    const dpr = Math.min(2, devicePixelRatio || 1); const cw = Math.round(view.clientWidth * dpr); const ch = Math.round(view.clientHeight * dpr); if (!cw || !ch) return; if (view.width !== cw || view.height !== ch) { view.width = cw; view.height = ch; }
    const z = Math.min(cw / 306, ch / 276); W = cw / z; H = ch / z; GAMES[game].step(dt);
    c.setTransform(z, 0, 0, z, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha = 1;
    const g = c.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H * 0.5, Math.max(W, H) * 0.7); g.addColorStop(0, "#c23a6e"); g.addColorStop(1, "#5a1c56"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,214,130,.09)"; for (let y = -20; y < H + 30; y += 44) for (let x = (Math.round(y / 44) % 2) * 30 - 20; x < W + 30; x += 60) { c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 18, y); c.lineTo(x, y + 14); c.lineTo(x - 18, y); c.fill(); }
    GAMES[game].draw();
    bits.forEach((b) => { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; c.globalAlpha = Math.max(0, Math.min(1, b.life * 2)); c.fillStyle = b.colour; c.fillRect(Math.round(b.x), Math.round(b.y), 5, 5); }); bits = bits.filter((b) => b.life > 0); c.globalAlpha = 1;
    if (note) { note.t += dt; if (note.t > 2.4) note = null; else { const k = env.calm() ? 1 : Math.min(1, note.t * 6); c.globalAlpha = Math.min(1, (2.4 - note.t) * 3); const size = (note.good ? 34 : 22) * k; c.font = size + "px Havoc, monospace"; const wide = c.measureText(note.text).width + 30; slab(W / 2 - wide / 2, H * 0.5 - size, wide, size * 1.5, 10, note.good ? "#ffd652" : "#58308e"); c.textAlign = "center"; c.fillStyle = note.good ? "#2d1b3e" : "#fff"; c.fillText(note.text, W / 2, H * 0.5 + size * 0.13); c.globalAlpha = 1; } }
    const top = say(env.coins()); if (top !== topText) { topText = top; $("casino-coins").lastChild.textContent = top; }
  }

  // ---------- in the hall ----------
  const words = { slots: "Play", roulette: "Play", cards: "Play", plinko: "Play", friendtable: "Play", goldencat: "Pat" };
  const acts = {
    slots: () => show("slots"), roulette: () => show("roulette"), cards: () => show("cards"), plinko: () => show("plinko"), friendtable: () => env.friendTable(),
    goldencat() { const day = new Date().toDateString(); if (env.store("casinocat") === day) { env.play("chime", 0.4); return env.tip("The golden cat winks. Come back tomorrow for more coins."); } env.store("casinocat", day); env.earn(CASINO.gift); env.play("treasure", 0.7); env.tip("The golden cat gives you " + say(CASINO.gift) + " coins for luck!"); },
  };
  function receive(data, from) { const one = Object.values(CASINO_GAMES)[data.g]; if (one && Number.isFinite(data.won) && data.won > 0 && data.won < 1e15 && env.me.place === "casino") { env.tip(env.nameOf(from) + " won " + say(data.won) + " coins! (" + one.name + ")"); env.play("chime", 0.5); } }
  return { show, acts, receive, word: (kind) => words[kind] || "", get game() { return game; }, get stake() { return stake; } };
}
