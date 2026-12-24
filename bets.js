// Lucky square: horse races and a stock exchange. Everything here is played with the coins of the game,
// which can't be bought with real money. Races and prices are worked out from the clock, so friends
// anywhere see the same race and the same prices without sending anything.
const DERBY = {
  bet: 28, ready: 4, race: 37, result: 11, // seconds
  field: 6, // horses in a race
  tries: 900, // practice races to find out how good the chances are
  share: 0.92, // of all bets that is paid back on average
  stakes: [100, 1000, 10000, 100000], most: AMOUNT.most, // coins on one race. You can also type your own amount
  long: 30, // the way, in seconds at normal speed
};
// style: when it is fast. skill: its own trick, at [from, to] seconds, how long, and how much faster
const HORSES = [
  { name: "Turbo Turnip", style: "fast start", skill: "Turnip Turbo!", at: [2, 7], long: 2.2, push: 0.29, colour: "#ff6eba" },
  { name: "Moonlit Waffle", style: "strong finish", skill: "Syrup Slide!", at: [19, 24], long: 2.2, push: 0.27, colour: "#ffdc54" },
  { name: "Captain Carrot", style: "steady", skill: "Carrot Charge!", at: [10, 19], long: 2.4, push: 0.24, colour: "#ff9a3c" },
  { name: "Sir Naps-a-lot", style: "steady", skill: "Power Nap!", at: [7, 17], long: 2.6, push: 0.62, nap: 1.3, colour: "#caa8f2" },
  { name: "Disco Dumpling", style: "fast start", skill: "Glitter Gallop!", at: [3, 12], long: 2.4, push: 0.23, colour: "#5ce2f4" },
  { name: "Thunder Muffin", style: "strong finish", skill: "Muffin Thunder!", at: [18, 24], long: 1.9, push: 0.26, wet: 0.012, colour: "#ff6a5a" },
  { name: "Lady Lightfoot", style: "steady", skill: "Feather Step!", at: [12, 21], long: 3, push: 0.21, wet: -0.01, colour: "#9ae6c8" },
  { name: "Pickle Comet", style: "strong finish", skill: "Comet Dash!", at: [21, 25], long: 1.5, push: 0.42, colour: "#b4f04e" },
];
// what can happen to any horse on the way
const TURNS = [
  { text: "stumbles!", bubble: "Oops!", push: -0.42, long: 1.1, often: 0.2 },
  { text: "stops for a carrot!", bubble: "Yum!", push: -0.6, long: 1, often: 0.13 },
  { text: "chases a butterfly!", bubble: "Ooh!", push: -0.28, long: 1.6, often: 0.14 },
  { text: "waves to the crowd!", bubble: "Hello!", push: -0.2, long: 1.4, often: 0.13 },
  { text: "gets a second wind!", bubble: "Yes!", push: 0.24, long: 1.8, often: 0.22 },
  { text: "hears the crowd cheer!", bubble: "For you!", push: 0.17, long: 2, often: 0.18 },
];
const MARKET = {
  lot: 5000, push: 0.03, // coins worth of shares for sale each minute, and how much a big order moves your price
  tick: 2, // seconds
  fee: 0.005, // of every buy and sell
  most: 20000, // coins in one company
  wild: 1.3, // how much the prices jump about from minute to minute
  news: 30, // seconds between two stories
  tells: 0.61, // how often a story is right
  fades: 30, // stories until the news is forgotten
};
// jumpy: how wild the price is. Everything about these companies is made up, also for NVIDIA.
const FIRMS = {
  nvidia: { name: "NVIDIA", base: 180, jumpy: 0.17, colour: "#a4e03c", good: ["New NVIDIA graphics card! Gamers queue around the block", "Everybody wants NVIDIA chips today", "NVIDIA card runs a game about toast in super detail", "Grandma builds a gaming PC. NVIDIA says well done", "NVIDIA opens a shop with a dance floor"], bad: ["NVIDIA cards sold out. Gamers must wait", "A cat sits on the NVIDIA delivery van and won't move", "Gamers go outside today. NVIDIA is surprised", "NVIDIA box is so big that nobody can carry it home", "Robot vacuum eats the last NVIDIA card in the shop"] },
  noodle: { name: "Noodle Rocket", base: 60, jumpy: 0.3, colour: "#ff6a5a", good: ["Noodle Rocket delivers soup to the Moon in 9 minutes", "Astronauts order seconds from Noodle Rocket", "Noodle Rocket invents soup you can eat upside down", "Longest noodle ever: it goes around the town twice"], bad: ["Noodle Rocket lands in a swimming pool. Soup everywhere", "Noodle Rocket forgot the chopsticks again", "Noodle Rocket is stuck in a tree", "Alien leaves one star for Noodle Rocket"] },
  bubble: { name: "BubbleBath", base: 35, jumpy: 0.22, colour: "#5ce2f4", good: ["BubbleBath makes a bubble as big as a bus", "Ducks love BubbleBath, study by ducks finds", "BubbleBath opens a car wash for bicycles", "King Pinch takes a BubbleBath and loves it"], bad: ["BubbleBath bubble pops. The whole street is wet", "BubbleBath bubbles smell of cheese today", "Hedgehog visits BubbleBath. No more bubbles", "BubbleBath runs out of water"] },
  paws: { name: "Paws & Co", base: 90, jumpy: 0.13, colour: "#ffbe98", good: ["Paws & Co opens a hotel for hamsters", "Paws & Co biscuits win a golden bone", "Paws & Co teaches a goldfish to fetch", "New Paws & Co sofa is only for cats. Sold out!"], bad: ["Paws & Co boss ran after a ball. Not back yet", "Cats ignore the new Paws & Co toy, play with the box", "Squirrels take over the Paws & Co office", "Paws & Co dog food tastes of broccoli"] },
  cloud: { name: "Cloud Nine Air", base: 120, jumpy: 0.18, colour: "#caa8f2", good: ["Cloud Nine Air sells window seats on real clouds", "Free marshmallows on all Cloud Nine Air flights", "Cloud Nine Air lands early for the first time ever", "Penguins can fly now, with Cloud Nine Air"], bad: ["Fog! Cloud Nine Air can't find its planes", "Cloud Nine Air suitcase goes on holiday alone", "Cloud Nine Air pilot stops to look at a rainbow", "Seagulls take all the seats at Cloud Nine Air"] },
  cheese: { name: "Moon Cheese", base: 220, jumpy: 0.26, colour: "#ffdc54", good: ["Moon Cheese finds an even bigger cheese on the Moon", "Mice give Moon Cheese ten out of ten", "Moon Cheese pizza wins first prize", "Astronaut proposes with a Moon Cheese ring"], bad: ["Moon Cheese has too many holes, customers say", "Mice break into the Moon Cheese vault", "Moon Cheese rolls down the hill and keeps going", "Somebody put pineapple on the Moon Cheese"] },
  sock: { name: "Sock Drawer", base: 24, jumpy: 0.2, colour: "#9ae6c8", good: ["Sock Drawer finds all the missing left socks", "Winter is coming. Sock Drawer is ready", "Sock Drawer sells socks with pockets", "Octopus buys eight socks at Sock Drawer"], bad: ["Sock Drawer only made left socks this week", "Heatwave! Nobody needs Sock Drawer", "Washing machine eats half of the Sock Drawer shop", "Everyone wears sandals. Sock Drawer is sad"] },
  fudge: { name: "Frost & Fudge", base: 75, jumpy: 0.15, colour: "#ff9ad0", good: ["Frost & Fudge bakes a cake with an elevator", "Queue for Frost & Fudge now has its own queue", "Frost & Fudge builds a slide made of icing", "Free sprinkles! Frost & Fudge is packed"], bad: ["Frost & Fudge oven burns 900 cakes", "Someone ate the Frost & Fudge shop window", "Frost & Fudge mixed up salt and sugar", "Ants open a picnic in the Frost & Fudge shop"] },
};
const FIRM_KEYS = Object.keys(FIRMS);
const BUSINESS = { good: ["Sunny day! Everyone goes shopping", "Double lunch break for the whole town", "Treasure found in the fountain. Everybody has coins", "Music in the street, full bags everywhere"], bad: ["Rainy mood: everyone saves their coins", "The town naps. Nobody buys anything", "All shop doors are stuck today", "Everybody is out looking for a lost duck"] };

// ---------- chance that is the same for everyone ----------
function luckOf(...parts) { // a number from 0 to 1 that belongs to these whole numbers
  let h = 0x9e3779b9;
  for (const part of parts) { h = Math.imul(h ^ (part | 0), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; }
  return (h >>> 0) / 4294967296;
}
function diceOf(...parts) { // many of them, one after the other
  let a = Math.floor(luckOf(...parts) * 4294967296);
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const bellOf = (dice) => (dice() + dice() + dice() + dice() - 2) * 1.73; // around 0, like a bell

// ---------- the races ----------
const Derby = (() => {
  const round = DERBY.bet + DERBY.ready + DERBY.race + DERBY.result;
  const fields = new Map();
  function now(at = Date.now()) {
    const s = at / 1000; const n = Math.floor(s / round); const t = s - n * round;
    if (t < DERBY.bet) return { n, t, stage: "bet", left: DERBY.bet - t };
    if (t < DERBY.bet + DERBY.ready) return { n, t, stage: "ready", left: DERBY.bet + DERBY.ready - t };
    const run = t - DERBY.bet - DERBY.ready;
    return run < DERBY.race ? { n, t, stage: "race", run, left: DERBY.race - run } : { n, t, stage: "result", run, left: round - t };
  }
  // One horse on its way. Gives back when it arrives, and with track also where it was every tenth of a second.
  function runs(one, wet, dice, dt, track, seen) {
    const horse = HORSES[one.id];
    const luck = bellOf(dice) * 0.012;
    const speed = 1 + one.form * 0.0085 + (one.mood - 2) * 0.004 + (wet ? horse.wet || 0 : 0) + luck;
    const list = [];
    if (dice() < 0.5 + one.mood * 0.08) {
      const at = horse.at[0] + dice() * (horse.at[1] - horse.at[0]);
      if (horse.nap) list.push({ at, to: at + horse.nap, push: -0.75, nap: true });
      list.push({ at: at + (horse.nap || 0), to: at + (horse.nap || 0) + horse.long, push: horse.push, skill: true });
      seen?.push({ at, id: one.id, skill: true, text: horse.skill });
    }
    for (const turn of TURNS) if (dice() < turn.often) {
      const at = 1.5 + dice() * 24;
      list.push({ at, to: at + turn.long, push: turn.push });
      seen?.push({ at, id: one.id, text: horse.name + " " + turn.text, bubble: turn.bubble, bad: turn.push < 0 });
    }
    if (one.late) list.push({ at: 0, to: 0.8, push: -0.6 });
    const curve = horse.style === "fast start" ? 0.05 : horse.style === "strong finish" ? -0.05 : 0;
    let way = 0; let t = 0; let done = 0;
    track?.push(0);
    while (!done || track && t < DERBY.race + 1) {
      const part = Math.min(1, way / DERBY.long);
      let v = speed + curve * (1 - 2 * part);
      for (const e of list) if (t >= e.at && t < e.to) v += e.push;
      if (t < 0.9) v *= 0.3 + t * 0.78;
      if (done) v *= Math.max(0.25, 1 - (t - done) * 0.3); // it slows down behind the line
      if (v < 0.12) v = 0.12;
      const before = way;
      way += v * dt; t += dt;
      if (!done && way >= DERBY.long) done = t - (way - DERBY.long) / (way - before) * dt;
      track?.push(way);
    }
    return { done, list };
  }
  const order = (times) => times.map((_, i) => i).sort((a, b) => times[a] - times[b]);
  function field(n) { // everything about race n
    if (fields.has(n)) return fields.get(n);
    const dice = diceOf(n, 7001);
    const wet = dice() < 0.28;
    const all = HORSES.map((_, i) => i);
    for (let i = all.length - 1; i > 0; i -= 1) { const j = Math.floor(dice() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const horses = all.slice(0, DERBY.field).map((id) => ({ id, form: bellOf(dice), mood: Math.floor(dice() * 5), first: 0, two: 0 }));
    const trial = diceOf(n, 7002); // practice races: the chances come from here, not from the real race
    for (let k = 0; k < DERBY.tries; k += 1) {
      const [a, b] = order(horses.map((one) => runs(one, wet, trial, 0.25).done));
      horses[a].first += 1; horses[a].two += 1; horses[b].two += 1;
    }
    const price = (won, places) => { const chance = (won + places) / (DERBY.tries + DERBY.field); return { chance, odds: Math.max(1.1, Math.min(60, Math.floor(DERBY.share / chance * 10) / 10)) }; };
    horses.forEach((one) => { one.win = price(one.first, 1); one.top = price(one.two, 2); });
    const race = { n, wet, horses, real: null };
    fields.set(n, race);
    if (fields.size > 4) fields.delete(fields.keys().next().value);
    return race;
  }
  function real(n) { // how race n goes
    const race = field(n);
    if (race.real) return race.real;
    const dice = diceOf(n, 7003); const events = []; const ways = [];
    const all = race.horses.map((one) => { const way = []; ways.push(way); return runs(one, race.wet, dice, 0.1, way, events); });
    events.sort((a, b) => a.at - b.at);
    const times = all.map((r) => r.done);
    race.real = { ways, times, lists: all.map((r) => r.list), events: events.filter((e) => e.at < times[race.horses.findIndex((h) => h.id === e.id)]), order: order(times) };
    return race.real;
  }
  return { now, field, real, round, runs, order };
})();

// ---------- the prices ----------
const Market = (() => {
  const deep = new Map(); const hours = new Map();
  const bell = (...parts) => (luckOf(...parts, 1) + luckOf(...parts, 2) + luckOf(...parts, 3) + luckOf(...parts, 4) - 2) * 1.73;
  function hour(f, h) { // every hour the price ends up somewhere else, but never too far away
    const key = f + ":" + h;
    if (!hours.has(key)) { let v = 0; for (let i = h - 70; i <= h; i += 1) v = v * 0.92 + bell(f, i, 11); if (hours.size > 200) hours.clear(); hours.set(key, v); }
    return hours.get(key);
  }
  function walk(f, tick) { // from one hour to the next, always filling in the middle
    const size = 2048; const h = Math.floor(tick / size); const at = tick - h * size;
    let lo = 0; let hi = size; let a = hour(f, h); let b = hour(f, h + 1); let wild = MARKET.wild;
    while (hi - lo > 1) {
      if (at === lo) return a;
      const mid = (lo + hi) / 2; const m = (a + b) / 2 + wild * bell(f, h, mid, 12);
      if (at >= mid) { lo = mid; a = m; } else { hi = mid; b = m; }
      wild *= 0.7071;
    }
    return a;
  }
  function story(k) { // the news number k
    const who = luckOf(k, 21) < 0.12 ? -1 : Math.floor(luckOf(k, 22) * FIRM_KEYS.length);
    const good = luckOf(k, 23) < 0.5; const from = who < 0 ? BUSINESS : FIRMS[FIRM_KEYS[who]];
    const lines = from[good ? "good" : "bad"];
    return { k, who, good, text: lines[Math.floor(luckOf(k, 24) * lines.length)], size: (luckOf(k, 25) < MARKET.tells ? 1 : -0.8) * (good ? 1 : -1) * (0.05 + 0.13 * luckOf(k, 26)) };
  }
  const slot = (at) => Math.floor(at / 1000 / MARKET.news);
  function price(f, tick) {
    const key = f + ":" + tick;
    if (deep.has(key)) return deep.get(key);
    const at = tick * MARKET.tick * 1000; const firm = FIRMS[FIRM_KEYS[f]];
    let v = walk(f, tick) * firm.jumpy * 0.55;
    const last = slot(at);
    for (let k = last - MARKET.fades; k <= last; k += 1) {
      const s = story(k);
      if (s.who !== f && s.who >= 0) continue;
      const age = at / 1000 - k * MARKET.news;
      const come = Math.max(0, Math.min(1, (age - 4) / 18)); // it takes a moment until everybody has read it
      v += s.size * (0.5 + firm.jumpy * 2.5) * (s.who < 0 ? 0.6 : 1) * come * Math.min(1, Math.max(0, (MARKET.fades * MARKET.news - age) / (MARKET.fades * MARKET.news * 0.6)));
    }
    const out = Math.max(1, Math.round(firm.base * Math.exp(v) * 10) / 10);
    if (deep.size > 9000) deep.clear();
    deep.set(key, out);
    return out;
  }
  const tickNow = (at = Date.now()) => Math.floor(at / 1000 / MARKET.tick);
  return { price, story, slot, tickNow };
})();

function makeBets(env) {
  const $ = (id) => document.getElementById(id);
  const pics = {};
  const pic = (name) => { if (!pics[name]) { pics[name] = new Image(); pics[name].src = "art/lucky/" + name + ".png"; } return pics[name]; };
  const ok = (image) => image.complete && image.naturalWidth > 0;
  const num = (n) => Math.floor(n).toLocaleString("en");
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const img = (name) => { const i = document.createElement("img"); i.src = "art/lucky/" + name + ".png"; i.alt = ""; return i; };
  const coin = () => el("i", "coin");
  let on = ""; // "races" or "stocks"
  const pals = new Map(); // what friends bet on: id -> { what, who, n, at }

  // ---------- what you own and what you bet ----------
  const whole = (v, most) => Number.isSafeInteger(v) && v > 0 && v <= most;
  const readJson = (key) => { try { return JSON.parse(env.store(key)) || {}; } catch (e) { return {}; } };
  let slip = (() => {
    const s = readJson("bets");
    const list = Array.isArray(s.list) ? s.list.filter((b) => Array.isArray(b) && Number.isInteger(b[0]) && b[0] >= 0 && b[0] < DERBY.field && (b[1] === "win" || b[1] === "top") && whole(b[2], DERBY.most) && b[3] >= 1 && b[3] <= 60) : [];
    return Number.isSafeInteger(s.n) && s.n > 0 && list.length ? { n: s.n, list } : { n: 0, list: [] };
  })();
  const keepSlip = () => env.store("bets", JSON.stringify(slip));
  const mine = {}; // company -> { n: shares, paid: what they cost }
  { const s = readJson("stocks"); FIRM_KEYS.forEach((k) => { const v = Array.isArray(s[k]) ? s[k] : []; mine[k] = whole(v[0], 1e6) && v[1] >= 0 && v[1] < 1e9 ? { n: v[0], paid: v[1] } : { n: 0, paid: 0 }; }); }
  const keepStocks = () => env.store("stocks", JSON.stringify(Object.fromEntries(FIRM_KEYS.filter((k) => mine[k].n).map((k) => [k, [mine[k].n, Math.round(mine[k].paid)]]))));
  const staked = () => slip.list.reduce((sum, b) => sum + b[2], 0);
  let paidOut = null; // the last result: { n, won, staked }

  function settle() { // pays when a race is over, also when you were somewhere else
    if (!slip.n) return;
    const time = Derby.now();
    if (time.n < slip.n || time.n === slip.n && time.stage !== "result") return;
    const { order } = Derby.real(slip.n); const race = Derby.field(slip.n);
    const won = slip.list.reduce((sum, [who, kind, stake, odds]) => sum + (order[0] === who || kind === "top" && order[1] === who ? Math.floor(stake * odds) : 0), 0);
    paidOut = { n: slip.n, won, staked: staked() };
    slip = { n: 0, list: [] };
    keepSlip();
    if (won) env.money(won);
    if (on !== "races") env.tip(HORSES[race.horses[order[0]].id].name + " won the race. " + (won ? "You get " + num(won) + " coins!" : "No luck this time."));
    if (won) env.play(won >= paidOut.staked * 3 ? "party" : "win", 0.7);
  }

  // ---------- the race window ----------
  const R = { canvas: $("races-view"), pick: 0, stake: 100, n: 0, stage: "", cut: null, line: "", lineAt: 0, seen: 0, bits: [], hearts: [], view: { w: 480, h: 270, z: 2 }, cam: 0, hoof: 0, cheer: 0 };
  const rc = R.canvas.getContext("2d");
  function fitCanvas(canvas, tall, wide) {
    const w = canvas.clientWidth || innerWidth; const h = canvas.clientHeight || innerHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const z = w < h ? w * dpr / wide : Math.max(w * dpr / wide, h * dpr / tall);
    const cw = Math.round(w * dpr); const ch = Math.round(h * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    return { w: cw / z, h: ch / z, z };
  }
  function label(c, text, x, y, size, colour = "#fff", align = "center") {
    c.font = size + "px Havoc, monospace"; c.textAlign = align; c.lineJoin = "round";
    c.strokeStyle = "#2d1b3e"; c.lineWidth = Math.max(3, size / 5); c.strokeText(text, x, y);
    c.fillStyle = colour; c.fillText(text, x, y);
  }
  const PX = 250; // picture dots for one second of the way
  const place = (way, t) => { const i = Math.max(0, Math.min(way.length - 2, Math.floor(t * 10))); return way[i] + (way[i + 1] - way[i]) * Math.max(0, Math.min(1, t * 10 - i)); };
  function drawRace(dt, time) {
    const scenery = (w, trackTop) => {
      // sky, clouds and hills
      const sky = wet ? ["#7a90b4", "#a4b6cc", "#c6d2de"] : ["#58b4f0", "#8cd0fa", "#c4ecff"];
      const horizon = trackTop - 62;
      sky.forEach((colour, i) => { c.fillStyle = colour; c.fillRect(0, Math.floor(horizon * i / 3), w, Math.ceil(horizon / 3) + 1); });
      for (let i = 0; i < 6; i += 1) {
        const x = ((i * 173 - cam * 0.04) % (w + 160) + w + 160) % (w + 160) - 80; const y = 26 + (i * 37) % Math.max(20, horizon * 0.5);
        c.fillStyle = wet ? "#dfe6ee" : "#fff"; c.fillRect(Math.round(x), y, 54, 9); c.fillRect(Math.round(x) + 9, y - 7, 32, 7); c.fillRect(Math.round(x) - 8, y + 5, 70, 5);
      }
      for (const [speed, height, colour, step] of [[0.08, 46, "#8fb8dc", 190], [0.16, 26, wet ? "#7aa886" : "#86cc7a", 130]]) {
        c.fillStyle = colour;
        const off = ((cam * speed) % step + step) % step;
        for (let x = -off - step; x < w + step; x += step) for (let k = 0; k < step; k += 6) c.fillRect(Math.round(x + k), Math.round(horizon - height * Math.sin(k / step * Math.PI)), 7, height + 2);
      }
      // the stand, full of people
      const stand = 640; const so = ((cam * 0.55) % stand + stand) % stand;
      c.fillStyle = wet ? "#5a9a62" : "#68bc5c"; c.fillRect(0, horizon, w, 70);
      for (let x = -so; x < w; x += stand) {
        const sx = Math.round(x);
        if (sx + 430 < 0) continue;
        c.fillStyle = "#2d1b3e"; c.fillRect(sx - 2, horizon - 44, 434, 94);
        for (let r = 0; r < 4; r += 1) {
          c.fillStyle = r % 2 ? "#6a5aa8" : "#5a4c98"; c.fillRect(sx, horizon - 30 + r * 19, 430, 19);
          for (let k = 0; k < 26; k += 1) {
            const jump = !still && running && (time.left < 14 || (k * 7 + r) % 5 === 0) ? Math.abs(Math.sin(t * 7 + k * 1.7 + r)) * 4 : 0;
            const px = sx + 6 + k * 16.4 + (r % 2) * 6; const py = horizon - 26 + r * 19 - jump;
            c.fillStyle = ["#ff8ab4", "#ffd64a", "#62d6f0", "#ff9a4a", "#a8e85a", "#fff", "#c49af2"][(k * 5 + r * 3) % 7];
            c.fillRect(Math.round(px), Math.round(py), 9, 13); c.fillStyle = "#2d1b3e"; c.fillRect(Math.round(px) + 2, Math.round(py) + 4, 1, 2); c.fillRect(Math.round(px) + 6, Math.round(py) + 4, 1, 2);
          }
        }
        for (let k = 0; k < 10; k += 1) { c.fillStyle = k % 2 ? "#fff" : "#f2566a"; c.fillRect(sx - 6 + k * 44.2, horizon - 54, 45, 14); c.fillRect(sx - 2 + k * 44.2, horizon - 40, 37, 4); }
        c.fillStyle = "#fff"; c.fillRect(sx, horizon + 46, 430, 7);
        for (let k = 0; k < 4; k += 1) { c.fillStyle = "#ffd64a"; c.fillRect(sx + k * 142, horizon - 40, 5, 92); }
      }
    };
    const { view } = R; const c = rc; const { w, h } = view;
    const race = Derby.field(time.n);
    const running = time.stage === "race" || time.stage === "result";
    const real = running ? Derby.real(time.n) : null;
    const t = running ? time.run : 0;
    const still = env.calm();
    const ways = race.horses.map((_, i) => (real ? place(real.ways[i], t) : 0) * PX);
    const goal = DERBY.long * PX;
    ways.forEach((v, i) => { if (v > goal) ways[i] = goal + Math.min(150, (v - goal) * 0.3); }); // they stop soon after the line
    // Six lanes with room for a whole horse in each, a little slanted, so nobody hides behind a neighbour.
    const upright = h > w; const trackTop = Math.round(upright ? h * 0.3 : Math.max(72, h * 0.29));
    const lane = Math.min(upright ? w * 0.15 : 60, ((upright ? h * 0.76 : h - 26) - trackTop) / 6); const trackEnd = Math.round(trackTop + lane * 6 + 14);
    const size = lane * (upright ? 1.18 : 1.5) / 100; const slant = lane * (upright ? 0.42 : 0.95); const edge = upright ? w : w * 0.86;
    const half = 58 * size + 4;
    // the camera stays with the leaders, and squeezes the gaps when someone is far behind
    const lead = Math.max(...ways);
    let want = lead - w * (running ? 0.8 : 0.5);
    if (time.stage === "result") want = Math.min(want, goal - w * 0.45);
    R.cam = Math.abs(want - R.cam) > w * 2 ? want : R.cam + (want - R.cam) * Math.min(1, dt * 5);
    const cam = Math.round(R.cam);
    const first = Math.max(w * 0.4, Math.min(edge - half - 4, lead - cam)); // where the leader is on the screen
    const near = half + 5 * slant + 4; // the last one stays right of this
    const squeeze = Math.min(1, Math.max(0.05, first - near) / Math.max(1, lead - Math.min(...ways)));
    const X = (way, i = 0) => first - (lead - way) * (way > lead ? 1 : squeeze) - i * slant;
    const dark = env.sky().dark || 0;
    const wet = race.wet;
    c.setTransform(view.z, 0, 0, view.z, 0, 0);
    c.imageSmoothingEnabled = false;
    const small = Math.max(0.5, Math.min(1, trackTop / 150));
    c.save(); c.scale(small, small); scenery(w / small, trackTop / small); c.restore();
    // grass, the rail and the track
    const stripe = 60; const go = ((cam % (stripe * 2)) + stripe * 2) % (stripe * 2);
    for (let x = -go; x < w; x += stripe * 2) { c.fillStyle = wet ? "#4c8c58" : "#5cb052"; c.fillRect(Math.round(x), trackTop - 14, stripe, 14); }
    const mud = wet ? ["#8a6a5c", "#7c5c52"] : ["#e0b07c", "#d4a06c"];
    for (let i = 0; i < 6; i += 1) { c.fillStyle = mud[i % 2]; c.fillRect(0, Math.round(trackTop + 4 + i * lane), w, Math.ceil(lane) + 1); }
    c.fillStyle = mud[0]; c.fillRect(0, trackTop, w, 5); c.fillStyle = mud[1]; c.fillRect(0, Math.round(trackTop + 4 + 6 * lane), w, 12);
    c.fillStyle = wet ? "#a4c0d4" : "#c48c58";
    for (let i = 0; i < 46; i += 1) { const x = ((i * 97 - cam) % (w + 40) + w + 40) % (w + 40) - 20; c.fillRect(Math.round(x), Math.round(trackTop + 8 + (i * 53) % (lane * 6)), wet && i % 5 === 0 ? 22 : 6, 2); }
    const rail = (y, k) => { const ro = ((cam * k) % 48 + 48) % 48; for (let x = -ro; x < w; x += 48) { c.fillStyle = "#2d1b3e"; c.fillRect(Math.round(x) - 1, y - 1, 7, 17); c.fillStyle = "#e8e4f4"; c.fillRect(Math.round(x), y, 5, 15); } c.fillStyle = "#2d1b3e"; c.fillRect(0, y - 5, w, 8); c.fillStyle = "#fff"; c.fillRect(0, y - 4, w, 4); c.fillStyle = "#cfc8e4"; c.fillRect(0, y, w, 2); };
    rail(trackTop - 12, 1);
    const line = (at, a, b) => { const x = Math.round(X(at)); if (x < -30 || x > w + 30) return; for (let i = 0; i < 6 * lane + 12; i += 6) for (let k = 0; k < 3; k += 1) { c.fillStyle = (Math.floor(i / 6) + k) % 2 ? a : b; c.fillRect(Math.round(x + k * 6 - i / lane * slant), trackTop + i, 6, 6); } };
    line(goal, "#2d1b3e", "#fff");
    { const x = Math.round(X(goal)) + 9; const g = Math.min(1, trackTop / 130); if (x > -80 && x < w + 80) { c.save(); c.translate(x, trackTop); c.scale(g, g); for (const [colour, ...box] of [["#2d1b3e", -4, -74, 8, 76], ["#ffd64a", -2, -72, 4, 72], ["#2d1b3e", -44, -88, 88, 26], ["#f2566a", -42, -86, 84, 22]]) { c.fillStyle = colour; c.fillRect(...box); } label(c, "FINISH", 0, -68, 18); c.restore(); } }
    if (!running || cam < 200) { // the gates
      for (let i = 0; i <= 6; i += 1) { const x = Math.round(X(0, i)); const y = Math.round(trackTop + 4 + i * lane); c.fillStyle = "#2d1b3e"; c.fillRect(Math.round(x - half - 4), y - 2, Math.round(half * 2 + 10), 5); c.fillStyle = "#58c4b0"; c.fillRect(Math.round(x - half - 3), y - 1, Math.round(half * 2 + 8), 3); }
    }
    // the horses, the far ones first
    const names = [];
    race.horses.forEach((one, i) => {
      const sx = Math.round(X(ways[i], i)); const sy = Math.round(trackTop + 4 + (i + 0.95) * lane);
      const x = 0; const y = 0; // everything below is drawn around the horse, then made to fit its lane
      c.save(); c.translate(sx, sy); c.scale(size, size); c.imageSmoothingEnabled = (size * view.z) % 1 > 0.02;
      const acts = real ? real.lists[i].filter((e) => t >= e.at && t < e.to && t < real.times[i]) : [];
      const nap = acts.some((e) => e.nap); const hot = acts.some((e) => e.skill); const slow = acts.some((e) => e.push < 0);
      const moving = running && !nap && !(time.stage === "result" && t > real.times[i] + 2.5);
      const frame = moving ? Math.floor(t * (hot ? 15 : slow ? 6 : 11) + i * 1.7) % 4 : 4;
      c.fillStyle = "rgba(45,27,62,.28)"; c.beginPath(); c.ellipse(x, y + 1, 38, 6, 0, 0, 7); c.fill();
      if (hot) { // its trick: light and speed lines
        const g = c.createRadialGradient(x, y - 44, 6, x, y - 44, 70); g.addColorStop(0, HORSES[one.id].colour + "cc"); g.addColorStop(1, HORSES[one.id].colour + "00");
        c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - 72, y - 116, 144, 144); c.globalCompositeOperation = "source-over";
        c.fillStyle = HORSES[one.id].colour; for (let k = 0; k < 7; k += 1) { const lx = x - 40 - ((k * 31 + t * 420) % 110); c.fillRect(Math.round(lx), y - 78 + k * 11, 26 + (k * 13) % 24, 2); }
        if (!still && Math.random() < 0.7) R.bits.push({ x: sx + cam + (Math.random() * 40 - 30) * size, y: sy - (20 + Math.random() * 60) * size, vx: -60, vy: -20, life: 0.6, colour: Math.random() < 0.5 ? "#fff" : HORSES[one.id].colour, size: 3 });
      }
      const p = pic("horse" + one.id + frame);
      if (ok(p)) c.drawImage(p, x - 60, y - 104);
      if (moving && !still && Math.random() < 0.35) R.bits.push({ x: sx + cam - 34 * size, y: sy - 2, vx: -30, vy: -30 * Math.random(), life: 0.45, colour: wet ? "#a8c4d8" : "#f0cfa0", size: 3 });
      if (nap) for (let k = 0; k < 3; k += 1) label(c, "z", x + 40 + k * 9, y - 88 - k * 9 - (t * 12) % 6, 12 + k * 4, "#caa8f2");
      if (real) { const e = real.events.find((v) => v.id === one.id && v.bubble && t >= v.at && t < v.at + 1.4); if (e) names.push([e.bubble, Math.min(w - 50, sx + 22), sy - 80 * size, e.bad ? "#ffd0c4" : "#c8ffb0"]); }
      const bet = slip.n === time.n && slip.list.some((b) => b[0] === i);
      if (bet) { const by = y - 98 - (still ? 0 : Math.abs(Math.sin(performance.now() / 260)) * 4); c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(x - 9, by - 9); c.lineTo(x + 9, by - 9); c.lineTo(x, by + 4); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.moveTo(x - 6, by - 7); c.lineTo(x + 6, by - 7); c.lineTo(x, by + 1); c.fill(); }
      c.restore();
    });
    c.imageSmoothingEnabled = false;
    R.bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; c.globalAlpha = Math.max(0, Math.min(1, b.life * 3)); c.fillStyle = b.colour; c.fillRect(Math.round(b.x - cam), Math.round(b.y), b.size, b.size); });
    c.globalAlpha = 1; R.bits = R.bits.filter((b) => b.life > 0).slice(-160);
    names.forEach(([text, x, y, colour]) => label(c, text, x, y, 15, colour));
    rail(trackEnd + 2, 1.15);
    c.fillStyle = wet ? "#4c8c58" : "#5cb052"; c.fillRect(0, trackEnd + 16, w, h);
    for (let i = 0; i < 24; i += 1) { const x = ((i * 71 - cam * 1.25) % (w + 30) + w + 30) % (w + 30) - 15; const y = trackEnd + 22 + (i * 29) % Math.max(12, h - trackEnd - 26); c.fillStyle = ["#ff8ab4", "#ffd64a", "#fff", "#3c8c48"][i % 4]; c.fillRect(Math.round(x), y, 4, 4); }
    if (wet && !still) { c.fillStyle = "rgba(214,232,250,.55)"; for (let i = 0; i < 60; i += 1) { const a = performance.now() / 1000; c.fillRect(Math.round((i * 67 + a * -140 % w + w * 2) % w), Math.round((i * 41 + a * 460) % h), 1, 9); } }
    if (dark > 0.02) { c.fillStyle = `rgba(22,14,66,${Math.min(0.42, dark * 0.5)})`; c.fillRect(0, 0, w, h); }
    R.hearts.forEach((b) => { b.y -= 46 * dt; b.life -= dt; c.globalAlpha = Math.max(0, Math.min(1, b.life)); label(c, b.text, b.x + Math.sin(b.life * 5) * 6, b.y, 20, b.colour); });
    c.globalAlpha = 1; R.hearts = R.hearts.filter((b) => b.life > 0);
    if (running) { // where everyone is, on one line. Then the big pictures
      const x0 = 16; const x1 = w - 16; const y = 48 + (w < 330 ? 22 : 0);
      c.fillStyle = "#2d1b3e"; c.fillRect(x0 - 3, y - 3, x1 - x0 + 6, 9); c.fillStyle = "#6a5aa8"; c.fillRect(x0, y, x1 - x0, 3); c.fillStyle = "#fff"; c.fillRect(x1 - 3, y - 6, 3, 15);
      race.horses.map((one, i) => [ways[i], one, i]).sort((a, b) => a[0] - b[0]).forEach(([way, one, i]) => {
        const x = Math.round(x0 + Math.min(1, way / goal) * (x1 - x0)); const bet = slip.n === time.n && slip.list.some((b) => b[0] === i);
        c.fillStyle = "#2d1b3e"; c.fillRect(x - 7, y - 6, 15, 15); c.fillStyle = bet ? "#ffd64a" : "#fff"; c.fillRect(x - 6, y - 5, 13, 13); c.fillStyle = HORSES[one.id].colour; c.fillRect(x - 4, y - 3, 9, 9);
      });
      real.events.forEach((e, k) => { if (k < R.seen || t < e.at) return; R.seen = k + 1; if (t - e.at > 1.5) return; if (e.skill && t < real.times[real.order[0]]) { R.cut = { id: e.id, text: e.text, t: 0 }; env.play("chime", 0.5); } else { R.line = e.text; R.lineAt = t; } });
      const last = Math.max(...ways) > goal * 0.74;
      const winner = HORSES[race.horses[real.order[0]].id].name;
      const say = t > real.times[real.order[0]] ? winner + " wins!" : t - R.lineAt < 2.4 && R.line ? R.line : t < 2 ? "And they're off!" : last ? "The last stretch!" : HORSES[race.horses[ways.indexOf(lead)].id].name + " is in front";
      c.font = "16px Havoc, monospace"; const tw = Math.min(w - 12, c.measureText(say).width + 22);
      const ty = upright ? trackEnd + 40 : trackTop - 14;
      c.fillStyle = "#2d1b3e"; c.fillRect(Math.round(w / 2 - tw / 2), ty - 15, tw, 23); label(c, say, w / 2, ty + 2, tw > w - 14 ? 13 : 16, "#fff");
    }
    if (R.cut) {
      R.cut.t += dt; const a = R.cut.t;
      if (a > 1.7) R.cut = null;
      else {
        const slide = a < 0.2 ? 1 - a / 0.2 : a > 1.45 ? -(a - 1.45) / 0.25 : 0; const y = upright ? 88 : 0; const hi = upright ? 84 : trackTop - 10; const ox = slide * w; const colour = HORSES[R.cut.id].colour;
        c.save(); c.translate(ox, 0);
        c.beginPath(); c.moveTo(-10, y + 10); c.lineTo(w + 10, y - 6); c.lineTo(w + 10, y + hi - 8); c.lineTo(-10, y + hi + 8); c.closePath();
        c.fillStyle = "#2d1b3e"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#fff"; c.stroke(); c.clip();
        c.globalAlpha = 0.85; c.fillStyle = colour; for (let k = 0; k < 16; k += 1) { const lx = ((k * 83 - a * 900) % (w + 160) + w + 160) % (w + 160) - 80; c.fillRect(Math.round(lx), y - 4 + (k * 17) % (hi + 6), 70 + (k * 29) % 60, 3 + k % 3); } c.globalAlpha = 1;
        const p = pic("face" + R.cut.id); if (ok(p)) c.drawImage(p, Math.round(w * 0.06 + a * 10), Math.round(y + hi / 2 - 66));
        c.restore();
        c.save(); c.translate(ox * 0.6, 0); label(c, HORSES[R.cut.id].name, w * 0.06 + 160, y + hi * 0.34, 15, colour, "left"); c.font = "30px Havoc, monospace"; label(c, R.cut.text, w * 0.06 + 158, y + hi * 0.72, Math.min(30, Math.floor(30 * (w * 0.94 - 166) / c.measureText(R.cut.text).width)), "#fff", "left"); c.restore();
      }
    }
  }

  // --- the panel with the horses ---
  function horseCards(race) {
    $("races-cards").replaceChildren(...race.horses.map((one, i) => {
      const horse = HORSES[one.id];
      const b = el("button", "racer", img("face" + one.id), el("b", "", "x" + one.win.odds.toFixed(1)), el("span", "mood", ...Array.from({ length: 5 }, (_, k) => el("i", k <= one.mood ? "on" : ""))));
      b.style.setProperty("--own", horse.colour);
      b.setAttribute("aria-label", horse.name + ", pays " + one.win.odds.toFixed(1) + " times, mood " + (one.mood + 1) + " of 5");
      b.addEventListener("click", () => { R.pick = i; env.play("tick", 0.4); panel(); });
      return b;
    }));
  }
  function panel() {
    const time = Derby.now(); const race = Derby.field(time.n); const one = race.horses[R.pick]; const horse = HORSES[one.id];
    [...$("races-cards").children].forEach((b, i) => { b.setAttribute("aria-pressed", i === R.pick); const sum = slip.n === time.n ? slip.list.filter((v) => v[0] === i).reduce((s, v) => s + v[2], 0) : 0; b.dataset.bet = sum ? sum < 1e4 ? num(sum) : sum < 1e6 ? Math.floor(sum / 1e3) + "K" : Math.floor(sum / 1e5) / 10 + "M" : ""; });
    $("races-name").textContent = horse.name;
    $("races-about").textContent = horse.style[0].toUpperCase() + horse.style.slice(1) + (horse.wet > 0 ? ", loves rain" : horse.wet < 0 ? ", hates rain" : "") + " \u00b7 wins " + Math.round(one.win.chance * 100) + " in 100";
    const room = DERBY.most - (slip.n === time.n ? staked() : 0);
    [["races-win", one.win, "1st"], ["races-two", one.top, "Top 2"]].forEach(([id, p, name]) => { $(id).replaceChildren(el("small", "", name), " x" + p.odds.toFixed(1)); $(id).disabled = R.stake < 1 || R.stake > env.coins() || R.stake > room; });
    $("races-clear").disabled = !(slip.n === time.n && slip.list.length);
  }
  function bet(kind) {
    const time = Derby.now();
    if (time.stage !== "bet" || R.stake < 1) return;
    settle();
    const one = Derby.field(time.n).horses[R.pick]; const odds = (kind === "win" ? one.win : one.top).odds;
    if (slip.n !== time.n) slip = { n: time.n, list: [] };
    if (staked() + R.stake > DERBY.most) return;
    if (!env.money(-R.stake)) { env.play("nibble", 0.6); return; }
    const old = slip.list.find((b) => b[0] === R.pick && b[1] === kind);
    if (old) old[2] += R.stake; else slip.list.push([R.pick, kind, R.stake, odds]);
    keepSlip(); env.play("coin", 0.5); panel(); tell();
  }
  function clear() {
    const time = Derby.now();
    if (time.stage !== "bet" || slip.n !== time.n || !slip.list.length) return;
    env.money(staked()); slip = { n: 0, list: [] }; keepSlip(); env.play("tick", 0.5); panel();
  }
  const tell = () => { if (!env.online()) return; const top = slip.list.reduce((a, b) => (!a || b[2] > a[2] ? b : a), null); if (top) env.send({ k: "bet", what: "race", who: Derby.field(slip.n).horses[top[0]].id, n: staked() }); };
  function endCard(time) {
    const race = Derby.field(time.n); const { order } = Derby.real(time.n);
    $("races-podium").replaceChildren(...[1, 0, 2].map((p) => { const one = race.horses[order[p]]; const d = el("div", "p" + (p + 1), img("face" + one.id), el("b", "", String(p + 1)), el("span", "", HORSES[one.id].name)); return d; }));
    const out = paidOut && paidOut.n === time.n ? paidOut : null;
    $("races-paid").replaceChildren(...(!out ? [HORSES[race.horses[order[0]].id].name + " wins!"] : out.won ? [coin(), " +" + num(out.won)] : ["Not this time!"]));
    $("races-paid").classList.toggle("won", Boolean(out && out.won));
  }
  function raceStep(dt) {
    const time = Derby.now();
    const top = [num(env.coins()), Math.ceil(time.left), time.stage].join();
    if (time.n !== R.n || time.stage !== R.stage) {
      if (time.n !== R.n) { R.seen = 0; R.line = ""; R.lineAt = -9; R.cut = null; R.pick = 0; horseCards(Derby.field(time.n)); }
      if (time.stage === "ready") env.play("count", 0.6);
      if (time.stage === "race" && time.run < 1) env.play("party", 0.5);
      R.n = time.n; R.stage = time.stage;
      $("races-panel").hidden = time.stage !== "bet";
      $("races-end").hidden = time.stage !== "result";
      $("races-cheer").hidden = time.stage !== "race";
      if (time.stage === "bet") panel(); if (time.stage === "result") endCard(time);
      $("races-note").textContent = Derby.field(time.n).wet ? "Rain, muddy track" : "Sunny, dry track";
    }
    if (time.stage === "race" && !env.calm() && (R.hoof -= dt) <= 0) { R.hoof = 0.13; env.note(70 + Math.random() * 30, 0.05, "triangle"); }
    if (top !== R.top) {
      R.top = top; $("races-coins").lastChild.textContent = num(env.coins());
      $("races-time").textContent = time.stage === "bet" ? "Bets: " + Math.ceil(time.left) : time.stage === "ready" ? "Ready!" : time.stage === "race" ? "" : "Next: " + Math.ceil(time.left);
      $("races-time").classList.toggle("low", time.stage === "bet" && time.left < 8);
      if (time.stage === "bet") panel();
      const list = slip.n === time.n ? slip.list : [];
      $("races-mine").replaceChildren(...list.slice(0, 4).map(([who, kind, stake, odds]) => el("li", "", HORSES[Derby.field(time.n).horses[who].id].name + (kind === "win" ? " 1st " : " top 2 ") + num(stake) + " x" + odds.toFixed(1))), ...friends("race").map(([id, p]) => el("li", "pal", env.name(id) + ": " + HORSES[p.who].name + " " + num(p.n))));
      $("races-mine").hidden = time.stage === "bet" && innerHeight < 500 || time.stage === "result";
    }
    R.view = fitCanvas(R.canvas, 250, innerWidth < innerHeight ? 300 : 440);
    drawRace(dt, time);
  }
  const friends = (what) => [...pals].filter(([, p]) => p.what === what && performance.now() - p.at < 60000).slice(0, 3);
  function cheer() {
    R.hearts.push({ x: R.view.w * (0.3 + Math.random() * 0.5), y: R.view.h - 60, life: 1.4, text: ["Go!", "Yay!", "Run!", "Hop!"][Math.floor(Math.random() * 4)], colour: ["#ff8ab4", "#ffd64a", "#a8fff0"][Math.floor(Math.random() * 3)] });
    if (R.hearts.length > 20) R.hearts.shift();
    env.note(440 + Math.random() * 300, 0.12, "triangle");
  }

  // ---------- the stock exchange ----------
  const S = { canvas: $("stocks-chart"), pick: "nvidia", many: 10, long: false, tick: 0, story: -1 };
  const sc = S.canvas.getContext("2d");
  const price = (k, tick = Market.tickNow()) => Market.price(FIRM_KEYS.indexOf(k), tick);
  const change = (k, tick) => { const a = price(k, tick - 150); return (price(k, tick) - a) / a * 100; }; // in five minutes
  const signed = (v) => (v >= 0 ? "+" : "\u2212") + Math.abs(v).toFixed(1) + "%";
  // Only so many shares change hands in a minute. A big order moves the price: the more you take at once, the worse your price.
  const minute = () => Math.floor(Date.now() / 60000);
  const lot = (k) => Math.max(5, Math.round(MARKET.lot / price(k, minute() * 60 / MARKET.tick) / 5) * 5);
  const deals = Object.fromEntries(FIRM_KEYS.map((k) => [k, [0, 0, 0]])); // the minute, bought, sold
  const deal = (k) => { if (deals[k][0] !== minute()) deals[k] = [minute(), 0, 0]; return deals[k]; };
  const left = (k, side) => Math.max(0, lot(k) - deal(k)[side]);
  const push = (k, n) => MARKET.push * Math.min(1, n / lot(k));
  const costOf = (k, n) => Math.ceil(price(k) * n * (1 + MARKET.fee + push(k, n))); const gainOf = (k, n) => Math.floor(price(k) * n * (1 - MARKET.fee - push(k, n)));
  const roomFor = (k) => Math.max(0, Math.floor(Math.min(env.coins(), MARKET.most - mine[k].paid) / (price(k) * (1 + MARKET.fee + MARKET.push) + 0.01)));
  const buyMany = () => Math.min(left(S.pick, 1), S.many === "max" ? roomFor(S.pick) : S.many); const sellMany = () => Math.min(left(S.pick, 2), mine[S.pick].n, S.many === "max" ? 1e9 : S.many);
  $("stocks-list").replaceChildren(...FIRM_KEYS.map((k) => {
    const b = el("button", "firm", img(k), el("b", "", FIRMS[k].name), el("span", "cost"), el("span", "way"), el("em"));
    b.dataset.firm = k;
    b.addEventListener("click", () => { S.pick = k; env.play("tick", 0.4); showStocks(); b.scrollIntoView({ block: "nearest", inline: "center" }); });
    return b;
  }));
  $("stocks-many").replaceChildren(...[1, 10, 100, "max"].map((n) => { const b = el("button", "", n === "max" ? "Max" : "x" + n); b.dataset.n = n; b.addEventListener("click", () => { S.many = n; env.play("tick", 0.4); showStocks(); }); return b; }));
  function trade(buying) {
    const k = S.pick; const own = mine[k]; const n = buying ? buyMany() : sellMany();
    if (n < 1) return;
    if (buying) {
      const cost = costOf(k, n);
      if (own.paid + cost > MARKET.most + 1 || !env.money(-cost)) { env.play("nibble", 0.6); return; }
      own.n += n; own.paid += cost; deal(k)[1] += n; env.play("coin", 0.5);
      $("stocks-say").textContent = "Bought " + num(n) + " at " + (cost / n).toFixed(1) + " each, the price at that moment."; S.say = performance.now() + 4000;
      if (env.online()) env.send({ k: "bet", what: "stock", who: FIRM_KEYS.indexOf(k), n: own.n });
    } else {
      const got = gainOf(k, n); const part = own.paid * n / own.n;
      env.money(got); deal(k)[2] += n; own.n -= n; own.paid = own.n ? own.paid - part : 0; env.play(got > part ? "win" : "tick", 0.5);
      $("stocks-say").textContent = got >= part ? "Sold! You made " + num(got - part) + " coins." : "Sold. You lost " + num(Math.ceil(part - got)) + " coins."; S.say = performance.now() + 5000;
    }
    keepStocks(); showStocks();
  }
  function chart() {
    const tick = Market.tickNow(); const k = S.pick;
    const box = S.canvas.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(80, Math.round(box.width)); const h = Math.max(50, Math.round(box.height));
    if (S.canvas.width !== Math.round(w * dpr) || S.canvas.height !== Math.round(h * dpr)) { S.canvas.width = Math.round(w * dpr); S.canvas.height = Math.round(h * dpr); }
    const c = sc; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = S.long ? 12 : 1; const n = 150;
    const list = Array.from({ length: n }, (_, i) => price(k, tick - (n - 1 - i) * step));
    const lo = Math.min(...list); const hi = Math.max(...list); const pad = Math.max(0.5, (hi - lo) * 0.14);
    const X = (i) => 6 + i / (n - 1) * (w - 62); const Y = (v) => h - 8 - (v - lo + pad) / (hi - lo + pad * 2) * (h - 16);
    c.fillStyle = "#1c1236"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#33245c"; for (let i = 1; i < 5; i += 1) c.fillRect(0, Math.round(h * i / 5), w - 50, 2); for (let i = 1; i < 6; i += 1) c.fillRect(Math.round((w - 56) * i / 6), 0, 2, h);
    const up = list[n - 1] >= list[0]; const colour = up ? "#6df08a" : "#ff7a80";
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, colour + "88"); g.addColorStop(1, colour + "00");
    c.beginPath(); c.moveTo(X(0), h); list.forEach((v, i) => c.lineTo(X(i), Y(v))); c.lineTo(X(n - 1), h); c.fillStyle = g; c.fill();
    c.beginPath(); list.forEach((v, i) => (i ? c.lineTo(X(i), Y(v)) : c.moveTo(X(i), Y(v)))); c.strokeStyle = "#0c0620"; c.lineWidth = 6; c.lineJoin = "round"; c.stroke(); c.strokeStyle = colour; c.lineWidth = 3; c.stroke();
    if (!S.long) for (let q = Market.slot(Date.now()); q > Market.slot(Date.now()) - 7; q -= 1) { // where the news came
      const s = Market.story(q); if (s.who >= 0 && FIRM_KEYS[s.who] !== k) continue;
      const i = n - 1 - (tick - q * MARKET.news / MARKET.tick); if (i < 0) continue;
      const x = X(i); const y = Y(list[Math.min(n - 1, Math.max(0, Math.round(i)))]);
      c.fillStyle = "#0c0620"; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
    }
    if (mine[k].n) { const y = Y(mine[k].paid / mine[k].n); if (y > 4 && y < h - 4) { c.fillStyle = "#ffd64a"; for (let x = 4; x < w - 56; x += 12) c.fillRect(x, Math.round(y), 6, 2); } }
    const y = Y(list[n - 1]); c.fillStyle = "#fff"; c.fillRect(Math.round(X(n - 1)) - 3, Math.round(y) - 3, 7, 7);
    [[hi, "#bdb2e0"], [lo, "#bdb2e0"]].forEach(([v, col]) => { if (Math.abs(Y(v) - y) > 16) label(c, v.toFixed(v < 100 ? 1 : 0), w - 4, Y(v) + 5, 14, col, "right"); });
    label(c, list[n - 1].toFixed(list[n - 1] < 100 ? 1 : 0), w - 4, y + 5, 17, colour, "right");
  }
  function showStocks() {
    const tick = Market.tickNow(); const k = S.pick; const own = mine[k];
    [...$("stocks-list").children].forEach((b) => {
      const f = b.dataset.firm; const v = change(f, tick);
      b.setAttribute("aria-pressed", f === k); b.children[2].textContent = price(f).toFixed(1); b.children[3].textContent = signed(v); b.children[3].className = "way " + (v >= 0 ? "up" : "down"); b.children[4].textContent = mine[f].n ? num(mine[f].n) : ""; b.children[4].hidden = !mine[f].n;
    });
    const total = FIRM_KEYS.reduce((s, f) => s + (mine[f].n ? gainOf(f, mine[f].n) : 0), 0);
    $("stocks-coins").lastChild.textContent = num(env.coins()); $("stocks-worth").textContent = total ? "Shares: " + num(total) : "";
    if (!(S.say > performance.now())) {
      const made = own.n ? gainOf(k, own.n) - own.paid : 0; const pal = friends("stock")[0];
      $("stocks-say").textContent = own.n ? "You have " + num(own.n) + ", " + (made >= 0 ? "up " : "down ") + num(Math.abs(made)) + " coins" : pal ? env.name(pal[0]) + " has " + num(pal[1].n) + " " + FIRMS[FIRM_KEYS[pal[1].who]].name : "Buy low, sell high. News can be wrong!";
    }
    [...$("stocks-many").children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.n === String(S.many)));
    const nb = buyMany(); const ns = sellMany();
    $("stocks-buy").replaceChildren(el("small", "", "Buy " + num(nb)), coin(), num(nb ? costOf(k, nb) : 0)); $("stocks-buy").disabled = nb < 1 || costOf(k, nb) > env.coins() || own.paid + costOf(k, nb) > MARKET.most + 1;
    $("stocks-sell").replaceChildren(el("small", "", "Sell " + num(ns)), coin(), num(ns ? gainOf(k, ns) : 0)); $("stocks-sell").disabled = ns < 1;
    const secs = 60 - Math.floor(Date.now() / 1000) % 60;
    $("stocks-lot").replaceChildren(el("i"), el("span", "", left(k, 1) ? num(left(k, 1)) + " of " + num(lot(k)) + " shares for sale" : "Sold out! New shares in " + secs), el("small", "", left(k, 1) ? "new in " + secs : ""));
    $("stocks-lot").style.setProperty("--part", left(k, 1) / lot(k) * 100 + "%");
    $("stocks-long").textContent = S.long ? "1 hour" : "5 min";
    chart();
  }
  // The newspaper: the last stories, how long ago, and what the price has really done since.
  const PAPER = 14;
  function paper() {
    const now = Date.now(); const slot = Market.slot(now); const tick = Market.tickNow();
    $("stocks-stories").replaceChildren(...Array.from({ length: PAPER }, (_, i) => {
      const s = Market.story(slot - i); const from = (slot - i) * MARKET.news; const secs = Math.max(0, Math.floor(now / 1000 - from));
      const firm = s.who >= 0 ? FIRM_KEYS[s.who] : ""; const then = Math.floor(from / MARKET.tick);
      const move = firm ? (price(firm, tick) / price(firm, then) - 1) * 100 : FIRM_KEYS.reduce((sum, f) => sum + (price(f, tick) / price(f, then) - 1) * 100, 0) / FIRM_KEYS.length;
      const row = el(firm ? "button" : "div", "story" + (firm && firm === S.pick ? " mine" : ""));
      const about = el("small", "", (firm ? FIRMS[firm].name : "Whole market") + " \u00B7 " + (secs < 60 ? "now" : Math.floor(secs / 60) + " min ago"));
      if (Math.abs(s.size) > 0.125) about.append(el("em", "", "Big news"));
      row.append(firm ? img(firm) : el("i", "all", "ALL"), el("p", "", s.text), about, el("b", "way " + (move >= 0 ? "up" : "down"), signed(move)));
      if (firm) row.addEventListener("click", () => { S.pick = firm; env.play("tick", 0.4); reading(false); showStocks(); });
      return row;
    }));
  }
  function reading(on) { S.paper = on; $("stocks").classList.toggle("reading", on); $("stocks-more").textContent = on ? "Close" : "All news"; $("stocks-more").setAttribute("aria-expanded", on); if (on) paper(); }
  $("stocks-more").addEventListener("click", () => { env.play("page", 0.5); reading(!S.paper); });
  function stockStep() {
    const tick = Market.tickNow(); const k = Market.slot(Date.now());
    if (k !== S.story) {
      const s = Market.story(k); const first = S.story < 0; S.story = k;
      $("stocks-headline").replaceChildren(...(s.who >= 0 ? [img(FIRM_KEYS[s.who])] : []), el("p", "", s.text)); $("stocks-news").classList.remove("flash"); void $("stocks-news").offsetWidth; $("stocks-news").classList.add("flash");
      if (!first) env.play("chime", 0.5);
    }
    if (tick !== S.tick) { S.tick = tick; showStocks(); if (S.paper || matchMedia("(min-width: 900px) and (min-height: 501px)").matches) { const top = $("stocks-stories").scrollTop; const held = [...$("stocks-stories").children].indexOf(document.activeElement); paper(); $("stocks-stories").scrollTop = top; if (held >= 0) $("stocks-stories").children[held].focus?.({ preventScroll: true }); } }
  }

  // ---------- the billboard on the square ----------
  function board(c, x, y) { // x, y: the foot of the billboard
    const w = 196; const h = 94; const at = Date.now() / 1000; const page = Math.floor(at / 5 + (x > 640 ? 1 : 0)) % 3; // the two boards take turns
    c.save(); c.translate(Math.round(x - 98), Math.round(y - 168)); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = "#1c1236"; c.fillRect(0, 0, w, h);
    const text = (words, tx, ty, size, colour, align = "left") => { c.font = size + "px Havoc, monospace"; c.textAlign = align; c.fillStyle = colour; c.fillText(words, tx, ty); };
    const tick = Market.tickNow();
    if (page === 0) {
      const s = Market.story(Market.slot(Date.now())); const k = FIRM_KEYS[s.who]; const p = k && pic(k);
      c.fillStyle = "#f2566a"; c.fillRect(0, 0, w, 17); text("NEWS", 6, 13, 15, "#fff"); if (Math.floor(at * 2) % 2) { c.fillStyle = "#fff"; c.fillRect(w - 14, 5, 7, 7); }
      if (p && ok(p)) c.drawImage(p, 4, 24, 40, 40);
      const left = k ? 50 : 8; const lines = [""]; c.font = "12px Havoc, monospace";
      s.text.split(" ").forEach((word) => { const next = (lines[lines.length - 1] + " " + word).trim(); if (c.measureText(next).width > w - left - 5) lines.push(word); else lines[lines.length - 1] = next; });
      lines.slice(0, 4).forEach((line, i) => text(line, left, 33 + i * 12, 12, "#fff"));
    } else if (page === 1) {
      const f = Math.floor(at / 15) % FIRM_KEYS.length; const k = FIRM_KEYS[f]; const p = pic(k); const v = change(k, tick);
      if (ok(p)) c.drawImage(p, 4, 4, 26, 26);
      text(FIRMS[k].name, 35, 15, 14, "#fff"); text(price(k).toFixed(1) + "  " + signed(v), 35, 30, 14, v >= 0 ? "#6df08a" : "#ff7a80");
      const list = Array.from({ length: 48 }, (_, i) => Market.price(f, tick - (47 - i) * 3)); const lo = Math.min(...list); const hi = Math.max(...list);
      c.beginPath(); list.forEach((q, i) => c.lineTo(4 + i * 4, 72 - (q - lo) / (hi - lo || 1) * 34)); c.strokeStyle = v >= 0 ? "#6df08a" : "#ff7a80"; c.lineWidth = 3; c.stroke();
    } else {
      const time = Derby.now(); const race = Derby.field(time.n); const best = race.horses.reduce((a, b) => (b.win.chance > a.win.chance ? b : a)); const p = pic("face" + best.id);
      if (ok(p)) c.drawImage(p, 2, 6, 75, 70);
      text("HORSE RACE", 82, 16, 14, "#ffd64a"); text(time.stage === "bet" ? "Starts in " + Math.ceil(time.left + DERBY.ready) : time.stage === "result" ? "Next one soon" : "Running now!", 82, 32, 13, "#fff"); text(HORSES[best.id].name, 82, 50, 12, HORSES[best.id].colour); text("x" + best.win.odds.toFixed(1), 82, 65, 14, "#fff");
    }
    c.fillStyle = "#0c0620"; c.fillRect(0, h - 17, w, 17); c.font = "12px Havoc, monospace"; c.textAlign = "left"; // the ticker
    let tx = -((env.calm() ? 0 : at * 26) % (FIRM_KEYS.length * 118));
    for (let r = 0; r < 2; r += 1) for (const k of FIRM_KEYS) { if (tx > -120 && tx < w) { const v = change(k, tick); c.fillStyle = "#fff"; const n = k.toUpperCase(); c.fillText(n, Math.round(tx), h - 5); c.fillStyle = v >= 0 ? "#6df08a" : "#ff7a80"; c.fillText(signed(v), Math.round(tx + c.measureText(n + " ").width), h - 5); } tx += 118; }
    c.fillStyle = "rgba(12,6,32,.16)"; for (let i = 0; i < h; i += 3) c.fillRect(0, i, w, 1);
    c.restore();
  }

  // ---------- open and close ----------
  amountRow($("races-stakes"), DERBY.stakes, R.stake, () => env.coins(), (n) => { R.stake = n; env.play("tick", 0.3); if (on === "races") panel(); });
  function begin(what) {
    env.opened(); on = what; $(what).hidden = false;
    if (what === "races") { settle(); R.n = 0; R.stage = ""; R.top = ""; HORSES.forEach((_, i) => { pic("face" + i); for (let f = 0; f < 5; f += 1) pic("horse" + i + f); }); raceStep(0.016); const time = Derby.now(); if (time.run) { R.seen = Derby.real(time.n).events.filter((e) => e.at < time.run).length; } }
    else { S.tick = 0; S.story = -1; S.say = 0; stockStep(); }
    $(what + "-leave").focus();
  }
  function leave() {
    if (!on) return;
    $(on).hidden = true; const was = on; on = ""; env.closed();
    if (was === "races" && slip.n && slip.n === Derby.now().n) env.tip("Your bet stays. I'll tell you who wins.");
  }
  function step(dt) { settle(); if (on === "races") raceStep(Math.min(dt, 0.1)); else if (on === "stocks") stockStep(); }
  $("races-win").addEventListener("click", () => bet("win"));
  $("races-two").addEventListener("click", () => bet("top"));
  $("races-clear").addEventListener("click", clear);
  $("races-cheer").addEventListener("click", cheer);
  $("races-leave").addEventListener("click", leave);
  $("stocks-leave").addEventListener("click", leave);
  $("stocks-buy").addEventListener("click", () => trade(true));
  $("stocks-sell").addEventListener("click", () => trade(false));
  $("stocks-long").addEventListener("click", () => { S.long = !S.long; showStocks(); });
  addEventListener("keydown", (event) => {
    if (!on || event.target.matches?.("input") && event.key !== "Escape") return;
    const go = { ArrowLeft: -1, ArrowUp: -1, KeyA: -1, KeyW: -1, ArrowRight: 1, ArrowDown: 1, KeyD: 1, KeyS: 1 }[event.code];
    if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); leave(); } else if (go) {
      event.preventDefault();
      if (on === "stocks") { S.pick = FIRM_KEYS[(FIRM_KEYS.indexOf(S.pick) + go + FIRM_KEYS.length) % FIRM_KEYS.length]; showStocks(); } else if (R.stage === "bet") { R.pick = (R.pick + go + DERBY.field) % DERBY.field; panel(); }
    } else if (event.code === "Space" && on === "races" && R.stage === "race") { event.preventDefault(); cheer(); }
  }, true);

  return {
    begin, leave, step, board, bet, trade, mine, race: R, market: S,
    get open() { return Boolean(on); }, get slip() { return slip; }, get paid() { return paidOut; },
    receive(data, from) { const most = data.what === "race" ? HORSES.length : FIRM_KEYS.length; if ((data.what === "race" || data.what === "stock") && Number.isInteger(data.who) && data.who >= 0 && data.who < most && whole(data.n, 1e6)) pals.set(from, { what: data.what, who: data.who, n: data.n, at: performance.now() }); },
  };
}
