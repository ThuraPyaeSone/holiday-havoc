// The friends' table in the casino: four games for two to four players. Without a friend, Biscuit the dealer plays.
// The player who opens the table keeps the game and tells everybody what they see.
const DUELTIME = { turn: 40, robot: 1.1, beat: 2.5, lost: 14, house: 10000 }; // seconds for a turn, thinking, telling again, given up; and the most you can bet against Biscuit
const shuffled = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Every game: begin(players) -> state, move(state, player, m) -> true when allowed, see(state, player) -> what that player may see, robot(state, player) -> m.
// state.turn is the player who may move, state.win is null, a player, or -1 for a draw.
const DUELS = {
  // [colour, value]: 0-9, 10 nap (skip), 11 turn around, 12 take two, 13 any colour, 14 any colour and take four
  clash: {
    name: "Colour Clash", most: 4, how: "Match the colour or the number. Press Last card! before you play your second to last card.",
    deck: () => shuffled([0, 1, 2, 3].flatMap((c) => [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12].map((v) => [c, v])).concat([13, 13, 13, 13, 14, 14, 14, 14].map((v) => [4, v]))),
    begin(n) {
      const pile = this.deck(); const hands = Array.from({ length: n }, () => pile.splice(0, 7)); let at = pile.findIndex(([, v]) => v < 10); const top = pile.splice(at, 1)[0];
      return { pile, hands, top, colour: top[0], way: 1, turn: 0, drew: false, called: hands.map(() => false), win: null, news: "" };
    },
    fits: (s, [c, v]) => c === 4 || c === s.colour || v === s.top[1],
    take(s, p, many) { for (let i = 0; i < many; i += 1) { if (!s.pile.length) s.pile = this.deck().slice(0, 60); s.hands[p].push(s.pile.pop()); } },
    next(s, by = 1) { const n = s.hands.length; s.turn = (s.turn + s.way * by + n * 2) % n; s.drew = false; },
    move(s, p, m) {
      if (m.last) { s.called[p] = true; return true; }
      if (s.turn !== p) return false;
      if (m.draw) { if (s.drew) { this.next(s); s.news = ""; return true; } this.take(s, p, 1); s.drew = true; s.called[p] = false; if (!this.fits(s, s.hands[p][s.hands[p].length - 1])) this.next(s); return true; }
      const card = s.hands[p][m.card]; if (!card || !this.fits(s, card) || (s.drew && m.card !== s.hands[p].length - 1) || (card[0] === 4 && ![0, 1, 2, 3].includes(m.colour))) return false;
      s.hands[p].splice(m.card, 1); s.top = card; s.colour = card[0] === 4 ? m.colour : card[0]; s.news = ""; const left = s.hands[p].length; const n = s.hands.length;
      if (!left) { s.win = p; return true; }
      if (left === 1 && !s.called[p]) { this.take(s, p, 2); s.news = "forgot"; s.who = p; } s.called[p] = false;
      if (card[1] === 11) s.way = -s.way;
      const hit = (s.turn + s.way + n * 2) % n; if (card[1] === 12) this.take(s, hit, 2); if (card[1] === 14) this.take(s, hit, 4);
      this.next(s, card[1] === 10 || card[1] === 12 || card[1] === 14 || (card[1] === 11 && n === 2) ? 2 : 1); return true;
    },
    see: (s, p) => ({ hand: s.hands[p], many: s.hands.map((h) => h.length), top: s.top, colour: s.colour, drew: s.drew, way: s.way, called: s.called, news: s.news, who: s.who }),
    robot(s, p) {
      const hand = s.hands[p]; if (hand.length === 2 && !s.called[p] && Math.random() < 0.85) return { last: 1 };
      const can = hand.map((k, i) => [k, i]).filter(([k, i]) => this.fits(s, k) && (!s.drew || i === hand.length - 1)); if (!can.length) return { draw: 1 };
      const many = [0, 1, 2, 3].map((c) => hand.filter((k) => k[0] === c).length); can.sort(([a], [b]) => (a[0] === 4) - (b[0] === 4) || b[1] - a[1]); return { card: can[0][1], colour: many.indexOf(Math.max(...many)) };
    },
  },
  four: {
    name: "Four in a row", most: 2, how: "Drop your discs. Four in a row wins, also across.",
    begin: () => ({ board: Array(42).fill(-1), turn: 0, win: null, line: [], last: -1 }), // 7 wide, 6 high, row 0 at the top
    row(b, x) { for (let y = 5; y >= 0; y -= 1) if (b[y * 7 + x] < 0) return y; return -1; },
    line(b, p) { for (let y = 0; y < 6; y += 1) for (let x = 0; x < 7; x += 1) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map((k) => [x + dx * k, y + dy * k]); if (l.every(([a, d]) => a >= 0 && a < 7 && d >= 0 && d < 6 && b[d * 7 + a] === p)) return l.map(([a, d]) => d * 7 + a); } return null; },
    move(s, p, m) { if (s.turn !== p || !(m.x >= 0 && m.x < 7)) return false; const y = this.row(s.board, m.x); if (y < 0) return false; s.last = y * 7 + m.x; s.board[s.last] = p; const l = this.line(s.board, p); if (l) { s.win = p; s.line = l; } else if (s.board.every((v) => v >= 0)) s.win = -1; s.turn = 1 - p; return true; },
    see: (s) => ({ board: s.board, line: s.line, last: s.last }),
    robot(s, p) { // looks four moves ahead, and now and then dreams a little
      const wins = (b, i, who) => [[1, 0], [0, 1], [1, 1], [1, -1]].some(([dx, dy]) => { let n = 1; for (const d of [-1, 1]) for (let k = 1, x = i % 7 + dx * d, y = Math.floor(i / 7) + dy * d; k < 4 && x >= 0 && x < 7 && y >= 0 && y < 6 && b[y * 7 + x] === who; k += 1, x += dx * d, y += dy * d) n += 1; return n >= 4; }); // only lines through the newest disc
      const score = (b, i, who, deep, low, high) => { if (wins(b, i, 1 - who)) return -100 - deep; if (!deep) return 0; let best = -999; for (const x of [3, 2, 4, 1, 5, 0, 6]) { const y = this.row(b, x); if (y < 0) continue; b[y * 7 + x] = who; best = Math.max(best, -score(b, y * 7 + x, 1 - who, deep - 1, -high, -low)); b[y * 7 + x] = -1; low = Math.max(low, best); if (low >= high) break; } return best === -999 ? 0 : best; };
      const list = [0, 1, 2, 3, 4, 5, 6].filter((x) => this.row(s.board, x) >= 0).map((x) => { const y = this.row(s.board, x); s.board[y * 7 + x] = p; const v = -score(s.board, y * 7 + x, 1 - p, Math.random() < 0.18 ? 1 : 4, -999, 999) + (3 - Math.abs(3 - x)) * 0.4 + Math.random(); s.board[y * 7 + x] = -1; return [v, x]; });
      return { x: list.sort((a, b) => b[0] - a[0])[0][1] };
    },
  },
  pairs: {
    name: "Pairs", most: 4, how: "Turn two cards. A pair is yours, and you go again.",
    begin: (n) => ({ board: shuffled([...Array(12).keys()].flatMap((k) => [k, k])), got: Array(24).fill(-1), up: [], hide: 0, points: Array(n).fill(0), seen: {}, turn: 0, win: null }),
    move(s, p, m) {
      if (s.turn !== p || s.hide || !(m.i >= 0 && m.i < 24) || s.got[m.i] >= 0 || s.up.includes(m.i)) return false; s.up.push(m.i); s.seen[m.i] = s.board[m.i];
      if (s.up.length === 2) { const [a, b] = s.up; if (s.board[a] === s.board[b]) { s.got[a] = s.got[b] = p; s.points[p] += 1; s.up = []; if (s.got.every((v) => v >= 0)) { const best = Math.max(...s.points); s.win = s.points.filter((v) => v === best).length > 1 ? -1 : s.points.indexOf(best); } } else s.hide = 1.6; }
      return true;
    },
    wait(s, dt) { if (!s.hide || (s.hide -= dt) > 0) return false; s.hide = 0; s.up = []; s.turn = (s.turn + 1) % s.points.length; return true; }, // everybody gets a moment to look
    see: (s) => ({ cards: s.board.map((k, i) => (s.got[i] >= 0 || s.up.includes(i) ? k : -1)), got: s.got, points: s.points, up: s.up }),
    robot(s) {
      const free = s.board.map((_, i) => i).filter((i) => s.got[i] < 0 && !s.up.includes(i)); const know = free.filter((i) => i in s.seen && (i * 7 + s.board[i]) % 10 < 6); // Biscuit forgets some of them
      if (s.up.length) { const hit = know.find((i) => s.board[i] === s.board[s.up[0]]); if (hit !== undefined) return { i: hit }; } else { const hit = know.find((i) => know.some((j) => j !== i && s.board[i] === s.board[j])); if (hit !== undefined) return { i: hit }; }
      const fresh = free.filter((i) => !(i in s.seen)); const from = fresh.length ? fresh : free; return { i: from[Math.floor(Math.random() * from.length)] };
    },
  },
  ducks: {
    name: "Hidden ducks", most: 2, how: "Splash the water to find your friend's four duck families. A hit goes again.",
    hide() { const sea = Array(64).fill(0); [4, 3, 3, 2].forEach((long, k) => { for (;;) { const flat = Math.random() < 0.5; const x = Math.floor(Math.random() * (flat ? 9 - long : 8)); const y = Math.floor(Math.random() * (flat ? 8 : 9 - long)); const l = Array.from({ length: long }, (_, i) => (flat ? y * 8 + x + i : (y + i) * 8 + x)); if (l.every((i) => !sea[i])) { l.forEach((i) => { sea[i] = k + 1; }); break; } } }); return sea; },
    begin() { return { seas: [this.hide(), this.hide()], shots: [Array(64).fill(0), Array(64).fill(0)], turn: 0, win: null, last: -1, moved: [0, 0] }; }, // shots[p]: what p threw at the other sea, 1 water, 2 duck
    move(s, p, m) {
      if (m.mix) { if (s.moved[0] || s.moved[1]) return false; s.seas[p] = this.hide(); return true; }
      if (s.turn !== p || !(m.i >= 0 && m.i < 64) || s.shots[p][m.i]) return false; const sea = s.seas[1 - p]; const hit = sea[m.i] > 0; s.moved[p] += 1; s.shots[p][m.i] = hit ? 2 : 1; s.last = m.i; if (!hit) s.turn = 1 - p; else if (sea.every((v, i) => !v || s.shots[p][i] === 2)) s.win = p; return true;
    },
    done: (s, p) => { const sea = s.seas[1 - p]; return [1, 2, 3, 4].filter((k) => sea.every((v, i) => v !== k || s.shots[p][i] === 2)); }, // whole families found
    see(s, p) { const out = this.done(s, p); return { mine: s.seas[p], hits: s.shots[1 - p], shots: s.shots[p].map((v, i) => (v === 2 && out.includes(s.seas[1 - p][i]) ? 3 : v)), left: 4 - out.length, his: 4 - this.done(s, 1 - p).length, fresh: !s.moved[0] && !s.moved[1], all: s.win !== null ? s.seas[1 - p] : null }; },
    robot(s, p) {
      const out = this.done(s, p); const sea = s.seas[1 - p]; const free = [...Array(64).keys()].filter((i) => !s.shots[p][i]); const open = [...Array(64).keys()].filter((i) => s.shots[p][i] === 2 && !out.includes(sea[i]));
      const by = open.flatMap((i) => [i % 8 ? i - 1 : -1, i % 8 < 7 ? i + 1 : -1, i - 8, i + 8]).filter((i) => free.includes(i)); const from = by.length ? by : free.filter((i) => (i + Math.floor(i / 8)) % 2 === 0 || Math.random() < 0.2); const list = from.length ? from : free; return { i: list[Math.floor(Math.random() * list.length)] };
    },
  },
};

// env: see newMap in game.js. Also panel(id), open(), busy() while something else is on, friends() -> how many are in the room
function makeDuels(env) {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls = "", ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const btn = (cls, act, ...kids) => { const b = el("button", cls, ...kids); b.addEventListener("click", act); return b; };
  const say = (n) => Math.floor(n).toLocaleString("en"); const HUE = ["#ff5a6e", "#ffc83c", "#3cc88a", "#4aa8f4"]; const HUES = ["red", "yellow", "green", "blue"]; const SIDE = ["#ff5a6e", "#ffc83c", "#5ce0c8", "#b08aff"];
  const PAIR = ["pudding", "melon", "crown", "potion", "fruit_heart", "fruit_lemon", "fruit_peach", "saddle", "bubbles", "ring", "gold", "chest_crate"];
  let game = "clash"; let stake = 0; let table = null; let seen = null; let offer = null; let held = 0; let clock = 0; let pick = -1; let drawn = "";
  { const owed = Number(env.store("duelpot")) || 0; if (owed > 0) env.money(owed); env.store("duelpot", 0); } // the page was closed in the middle of a game: the coins come back
  const hold = (n) => { held = n; env.store("duelpot", n); };
  const mineNow = () => table && table.host;
  // table (only where it was opened): { host: true, id, game, stake, seats: [{ id, name, robot }], s, left, told, over }
  // seen (what I look at): { id, game, stake, names, me, turn, win, left, host, v, at }
  const rules = () => DUELS[table.game];

  function openTable(robot) {
    if (robot) stake = Math.min(stake, DUELTIME.house);
    if (stake > env.coins()) { env.tip("You need " + say(stake) + " coins for that."); return env.play("nibble"); }
    quit(); table = { host: true, id: Math.floor(Math.random() * 1e9), game, stake, seats: [{ id: env.id(), name: env.myName() }], s: null, left: 0, told: -9, over: false };
    if (robot) { table.seats.push({ id: "", name: "Biscuit", robot: true }); begin(); } else { call(); env.play("chime", 0.6); }
    show();
  }
  const call = () => { table.told = clock; env.send({ k: "duel", a: "open", id: table.id, game: Object.keys(DUELS).indexOf(table.game), stake: table.stake, seats: table.seats.length }); };
  function begin() { const t = table; t.s = rules().begin(t.seats.length); t.s.turn = Math.floor(Math.random() * t.seats.length); t.over = false; t.left = DUELTIME.turn; t.round = (t.round || 0) + 1; tellAll(); }
  function tellAll() {
    const t = table; t.told = clock;
    t.seats.forEach((seat, p) => {
      if (seat.robot || seat.gone) return;
      const view = { id: t.id, round: t.round, game: Object.keys(DUELS).indexOf(t.game), stake: t.stake, names: t.seats.map((o) => o.name + (o.gone ? " (Biscuit)" : "")), me: p, turn: t.s.turn, win: t.s.win, left: Math.round(t.left), v: rules().see(t.s, p) };
      if (p === 0) look(view, env.id()); else env.send({ k: "duel", a: "see", to: seat.id, ...view });
    });
  }
  function play1(p, m) { // only where the table is
    const t = table; if (!t || !t.s || t.s.win !== null || !m || typeof m !== "object") return; const turn = t.s.turn;
    if (!rules().move(t.s, p, m)) return; if (t.s.turn !== turn || !m.last) t.left = DUELTIME.turn; t.wait = 0; tellAll();
  }
  function look(view, host) { // something changed on the table
    const old = seen; const fresh = !old || old.id !== view.id || old.round !== view.round;
    if (fresh) { if (view.win === null && view.stake) { if (!env.money(-view.stake)) { env.send({ k: "duel", a: "bye", to: host, id: view.id }); return; } hold(view.stake); } pick = -1; env.play("pick", 0.7); }
    seen = { ...view, host, at: clock, paid: fresh ? false : old.paid }; offer = null; card();
    if (!fresh) { if (old.turn !== view.turn && view.turn === view.me && view.win === null) env.play("chime", 0.5); else if (JSON.stringify(old.v) !== JSON.stringify(view.v)) env.play("tick", 0.5); }
    if (view.win !== null && !seen.paid) {
      seen.paid = true; const pot = view.stake * view.names.length; const got = view.win === view.me ? pot : view.win < 0 ? view.stake : 0; if (held) { if (got) env.money(got); hold(0); }
      env.play(view.win === view.me ? "party" : view.win < 0 ? "tick" : "back", 0.7);
    }
    if (!env.open()) { if (fresh) show(); } else paint();
  }
  const move = (m) => { if (!seen || seen.win !== null) return; pick = -1; if (mineNow()) play1(seen.me, m); else env.send({ k: "duel", a: "move", to: seen.host, id: seen.id, m }); };
  function quit() { // you leave: Biscuit plays on for you, and your bet stays on the table
    if (table) { if (table.s && table.s.win === null) { if (table.seats.some((o, p) => p && !o.robot && !o.gone)) env.send({ k: "duel", a: "end", id: table.id }); hold(0); } else env.send({ k: "duel", a: "end", id: table.id }); table = null; seen = null; } else if (seen) { if (seen.win === null) { env.send({ k: "duel", a: "bye", to: seen.host, id: seen.id }); hold(0); } seen = null; }
    pick = -1;
  }
  function receive(data, from) {
    const mineTable = table && data.id === table.id;
    if (data.a === "open" && Object.keys(DUELS)[data.game] && Number.isSafeInteger(data.stake) && data.stake >= 0 && data.stake < 1e13) { if (seen || table) return; const fresh = !offer || offer.id !== data.id; offer = { id: data.id, from, game: data.game, stake: data.stake, at: clock, said: fresh ? "" : offer.said }; if (fresh) env.play("chime", 0.6); card(); if (env.open()) paint(); }
    if (data.a === "end") { if (offer && offer.id === data.id) { offer = null; card(); if (env.open()) paint(); } if (seen && seen.id === data.id && seen.host === from) gone(); }
    if (data.a === "join" && data.to === env.id() && mineTable && !table.s && !table.seats.some((o) => o.id === from) && table.seats.length < rules().most) { table.seats.push({ id: from, name: env.nameOf(from) || "Friend" }); env.play("chime", 0.7); if (rules().most === 2) begin(); else { call(); paint(); } }
    if (data.a === "move" && data.to === env.id() && mineTable && table.s) { const p = table.seats.findIndex((o) => o.id === from); if (p > 0) play1(p, data.m); }
    if (data.a === "bye" && data.to === env.id() && mineTable) left(from);
    if (data.a === "see" && data.to === env.id() && Object.keys(DUELS)[data.game] && data.v && Array.isArray(data.names)) { if (table) return; if (!seen && (!offer || offer.id !== data.id || offer.said !== "yes") ) return; if (seen && seen.id !== data.id) return; look(data, from); }
  }
  function left(id) { if (seen && !table && seen.host === id) return gone(); if (offer && offer.from === id) { offer = null; card(); if (env.open()) paint(); } if (!table) return; const p = table.seats.findIndex((o) => o.id === id); if (p < 1) return; if (!table.s || table.s.win !== null) { table.seats.splice(p, 1); if (table.s) { table.s = null; seen = null; call(); } } else { table.seats[p].gone = true; env.tip("Biscuit plays on for " + table.seats[p].name + "."); tellAll(); } if (env.open()) paint(); }
  function gone() { if (held) { env.money(held); hold(0); env.tip("The table was closed. Your coins are back."); } else env.tip("The table was closed."); seen = null; if (env.open()) paint(); }
  function join() { if (!offer) return; if (offer.stake > env.coins()) { env.tip("You need " + say(offer.stake) + " coins for that."); return env.play("nibble"); } offer.said = "yes"; offer.when = clock; env.send({ k: "duel", a: "join", to: offer.from, id: offer.id }); card(); show(); }

  function step(dt) {
    clock += dt;
    if (offer && clock - offer.at > (offer.said === "yes" ? 40 : 9)) { offer = null; card(); if (env.open()) paint(); }
    if (table && !table.s && clock - table.told > 3) call();
    if (table && table.s && table.s.win === null) {
      const t = table; if (rules().wait && rules().wait(t.s, dt)) { t.left = DUELTIME.turn; tellAll(); }
      t.left -= dt; const seat = t.seats[t.s.turn]; const robot = seat.robot || seat.gone || t.left <= 0;
      if (robot && !t.s.hide) { t.wait = (t.wait || 0) + dt; if (t.wait > DUELTIME.robot || t.left <= 0) { t.wait = 0; play1(t.s.turn, rules().robot(t.s, t.s.turn)); } }
    }
    if (table && table.s && clock - table.told > DUELTIME.beat) tellAll();
    if (seen && !table && clock - seen.at > DUELTIME.lost && seen.win === null) gone();
    if (env.open() && seen && seen.win === null) { const n = Math.max(0, Math.ceil(seen.left - (clock - seen.at))); const bar = $("duel-time"); if (bar) bar.style.width = n / DUELTIME.turn * 100 + "%"; }
  }

  // ---------- the invitation ----------
  function card() {
    const on = Boolean(offer && !offer.said && !env.open() && !env.busy()); $("duel-card").hidden = !on; if (!on) return;
    $("duel-words").textContent = env.nameOf(offer.from) + " wants to play " + DUELS[Object.keys(DUELS)[offer.game]].name + (offer.stake ? " for " + say(offer.stake) + " coins" : "") + "!";
  }
  $("duel-yes").addEventListener("click", join); $("duel-no").addEventListener("click", () => { if (offer) offer.said = "no"; card(); });

  // ---------- the window ----------
  const face = ([c, v], cls = "", act = null) => { const b = el(act ? "button" : "div", "clash " + cls); b.style.setProperty("--hue", c === 4 ? "#3a2456" : HUE[c]); const sign = v < 10 ? String(v) : { 10: "Zz", 11: "\u21c4", 12: "+2", 13: "\u2605", 14: "+4" }[v]; b.append(el("span", "", sign), el("i", c === 4 ? "any" : "", el("b", "", sign))); b.setAttribute("aria-label", (c === 4 ? "Any colour" : HUES[c]) + " " + ({ 10: "nap", 11: "turn around", 12: "take two", 13: "", 14: "take four" }[v] ?? v)); if (act) b.addEventListener("click", act); return b; };
  const icon = (name) => { const i = el("img"); i.src = "art/ui/" + name + ".png"; i.alt = name.replace("_", " "); return i; };
  const VIEWS = {
    clash(v, mine) {
      const table_ = el("div", "clash-table"); const others = el("div", "clash-others", ...seen.names.map((name, p) => (p === seen.me ? null : el("div", p === seen.turn ? "now" : "", el("b", "", name), el("div", "backs", ...Array.from({ length: Math.min(9, v.many[p]) }, () => el("i"))), el("span", "", v.many[p] + (v.many[p] === 1 ? " card!" : " cards"))))).filter(Boolean));
      const pile = btn("clash back", () => move({ draw: 1 }), el("i", "", v.drew && mine ? "Pass" : "Take")); pile.disabled = !mine; const ring = el("div", "clash-ring", face(v.top)); ring.style.setProperty("--hue", HUE[v.colour]); table_.append(pile, ring);
      const fits = ([c, n], i) => mine && (c === 4 || c === v.colour || n === v.top[1]) && (!v.drew || i === v.hand.length - 1);
      const hand = el("div", v.hand.length > 8 ? "clash-hand many" : "clash-hand", ...v.hand.map((k, i) => face(k, (fits(k, i) ? "fits" : "") + (pick === i ? " up" : ""), () => { if (!fits(k, i)) return env.play("nibble", 0.5); if (k[0] === 4) { pick = i; paint(); } else move({ card: i }); }))); hand.style.setProperty("--n", v.hand.length);
      const last = btn(v.called[seen.me] ? "main on" : "main", () => move({ last: 1 }), "Last card!"); last.disabled = v.hand.length > 2 || v.called[seen.me];
      const foot = pick >= 0 ? el("div", "clash-hues", ...HUE.map((hue, c) => { const b = btn("", () => move({ card: pick, colour: c })); b.style.background = hue; b.setAttribute("aria-label", HUES[c]); return b; })) : el("div", "clash-foot", el("span", "", v.news === "forgot" ? (v.who === seen.me ? "You forgot to say Last card! Two more for you." : seen.names[v.who] + " forgot to say Last card!") : ""), last);
      return [others, table_, hand, foot];
    },
    four(v, mine) { const b = el("div", "four"); for (let i = 0; i < 42; i += 1) { const x = i % 7; const p = v.board[i]; const one = btn("spot" + (p >= 0 ? " disc" : "") + (v.last === i ? " new" : "") + (v.line.includes(i) ? " won" : ""), () => move({ x })); if (p >= 0) one.style.setProperty("--hue", SIDE[p]); one.style.setProperty("--fall", Math.floor(i / 7) + 1); one.disabled = !mine; one.tabIndex = i < 7 ? 0 : -1; one.setAttribute("aria-label", "Column " + (x + 1)); b.append(one); } return [b]; },
    pairs(v, mine) { return [el("div", "pairs", ...v.cards.map((k, i) => { const b = btn("tile" + (k >= 0 ? " open" : "") + (v.got[i] >= 0 ? " got" : ""), () => move({ i }), k >= 0 ? icon(PAIR[k]) : ""); if (v.got[i] >= 0) b.style.setProperty("--hue", SIDE[v.got[i]]); b.disabled = !mine || k >= 0; if (k < 0) b.setAttribute("aria-label", "Card " + (i + 1)); return b; }))]; },
    ducks(v, mine) {
      const sea = (cells, cls, act) => el("div", "sea " + cls, ...cells.map((one, i) => { const b = act ? btn("", () => act(i)) : el("i"); if (one) b.className = one; if (act) { b.disabled = !mine || Boolean(one); b.setAttribute("aria-label", "Water " + (i + 1)); } return b; }));
      const big = sea(v.shots.map((s, i) => (s === 3 ? "duck out" : s === 2 ? "duck" : s === 1 ? "splash" : v.all && v.all[i] ? "duck ghost" : "")), "big", (i) => move({ i })); const small = sea(v.mine.map((k, i) => (k ? (v.hits[i] === 2 ? "duck hit" : "duck") : v.hits[i] ? "splash" : "")), "small");
      const side = el("div", "sea-side", el("span", "", "Your ducks"), small, el("span", "", "To find: " + v.left)); if (v.fresh) side.append(btn("", () => move({ mix: 1 }), "Hide again")); return [el("div", "seas", big, side)];
    },
  };
  function paint() {
    const body = $("duel-body"); const at = body.contains(document.activeElement) ? [...body.querySelectorAll("button")].indexOf(document.activeElement) : -1; $("duels").dataset.view = seen ? Object.keys(DUELS)[seen.game] : "";
    if (seen) {
      const key = Object.keys(DUELS)[seen.game]; const mine = seen.turn === seen.me && seen.win === null; const over = seen.win !== null; $("duel-title").textContent = DUELS[key].name;
      const state = over ? (seen.win < 0 ? "A draw! Everybody gets their coins back." : seen.win === seen.me ? "You win" + (seen.stake ? " " + say(seen.stake * seen.names.length) + " coins!" : "!") : seen.names[seen.win] + " wins!") : mine ? "Your turn" : seen.names[seen.turn] + "'s turn";
      const who = el("div", "duel-who", ...seen.names.map((name, p) => { const s = el("span", p === seen.turn && !over ? "now" : "", el("i"), p === seen.me ? "You" : name, seen.v.points ? " " + seen.v.points[p] : ""); s.style.setProperty("--hue", SIDE[p]); return s; }));
      const line = el("p", "duel-state" + (over ? " over" : mine ? " mine" : ""), state); const bar = el("div", "duel-bar", el("i")); bar.firstChild.id = "duel-time"; body.replaceChildren(who, line, bar, ...VIEWS[key](seen.v, mine));
      if (over) { body.append(el("div", "two", table ? btn("main", again, "Play again") : el("span", "duel-wait", "Waiting for " + (seen.names[0] || "your friend")), btn("", () => { quit(); paint(); }, "Other games"))); bar.hidden = true; }
      if (at >= 0) { const all = [...body.querySelectorAll("button")]; (all[at] && !all[at].disabled ? all[at] : all.find((b) => !b.disabled))?.focus({ preventScroll: true }); } return;
    }
    $("duel-title").textContent = "Friends' table";
    if (table) { const more = rules().most > 2; body.replaceChildren(el("p", "duel-state mine", "Waiting for friends..."), el("div", "duel-who", ...table.seats.map((o, p) => { const s = el("span", "now", el("i"), p ? o.name : "You"); s.style.setProperty("--hue", SIDE[p]); return s; })), el("p", "duel-how", env.friends() ? "Your friends see the invitation now." : "Nobody else is in the room yet."), el("div", "two", ...(more ? [Object.assign(btn("main", begin, "Start"), { disabled: table.seats.length < 2 })] : []), btn("", () => { quit(); paint(); }, "Cancel"))); return; }
    if (offer && offer.said === "yes") { body.replaceChildren(el("p", "duel-state mine", "You are in! " + env.nameOf(offer.from) + " starts the game."), el("div", "two", btn("", () => { env.send({ k: "duel", a: "bye", to: offer.from, id: offer.id }); offer = null; paint(); }, "Leave"))); return; }
    const list = el("div", "duel-games", ...Object.entries(DUELS).map(([key, one]) => { const b = btn("", () => { game = key; env.play("tick", 0.5); paint(); }, el("i", "pic " + key, ...(key === "clash" ? [face([0, 7]), face([3, 10])] : key === "four" ? [el("b"), el("b"), el("b"), el("b")] : key === "pairs" ? [icon("melon"), icon("melon")] : [el("b", "duck")])), el("span", "", one.name), el("small", "", one.most > 2 ? "2-" + one.most + " players" : "2 players")); b.setAttribute("aria-pressed", key === game); return b; }));
    const bets = el("div", "amounts duel-bets"); amountRow(bets, [0, 1000, 10000, 100000], stake, () => env.coins(), (n) => { stake = n; env.play("tick", 0.3); });
    const kids = [list, el("p", "duel-how", DUELS[game].how), bets, el("div", "two", btn("main", () => openTable(false), "Invite friends"), btn("", () => openTable(true), "Play Biscuit"))];
    if (offer) kids.unshift(btn("main", join, "Join " + env.nameOf(offer.from) + ": " + DUELS[Object.keys(DUELS)[offer.game]].name + (offer.stake ? ", " + say(offer.stake) + " coins" : ""))); body.replaceChildren(...kids);
  }
  function again() { if (!table) return; table.seats = table.seats.filter((o) => !o.gone); if (table.stake > env.coins()) { env.tip("You need " + say(table.stake) + " coins for that."); return; } if (table.seats.length < 2) { table.s = null; seen = null; call(); return paint(); } begin(); }
  function show() { env.panel("duels"); card(); paint(); }
  function closed() { if (seen || table) { const going = seen && seen.win === null; quit(); if (going) env.tip("You left the table."); } if (offer && offer.said === "yes") { env.send({ k: "duel", a: "bye", to: offer.from, id: offer.id }); offer = null; } }
  return { show, step, receive, left, closed, card, get table() { return table; }, get seen() { return seen; }, get offer() { return offer; }, choose(g, n) { game = g; stake = n; paint(); } };
}
