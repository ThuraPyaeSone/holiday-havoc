// The investment park above the skyline: four ways to put a lot of money to work.
const PARK = {
  mills: { land: 0, price: [250000, 400000, 600000, 900000, 1300000], pays: 0.03 }, // of the price, every minute, when the wind is normal
  well: { price: [1000000, 2000000, 4000000], pays: 0.022, gusher: [240, 420], burst: 3 }, // seconds between two gushers. burst: minutes of money it brings
  studio: { price: 500000, time: 240, films: { short: { name: "Short film", price: 100000 }, movie: { name: "Big movie", price: 500000 }, epic: { name: "Giant epic", price: 2500000 } },
    ends: [[0.25, 0.4, "a flop"], [0.4, 1, "all right"], [0.27, 1.5, "a hit"], [0.08, 3, "a blockbuster"]] }, // chance, what comes back, how it went
  pad: { price: 1500000, time: 480, films: { small: { name: "Small cargo", price: 1000000 }, large: { name: "Large cargo", price: 3000000 }, giant: { name: "Giant cargo", price: 10000000 } },
    ends: [[0.05, 0.8, "It got lost, and the insurance paid most of it"], [0.5, 1.25, "It sold moon cheese"], [0.33, 1.6, "It found star dust"], [0.12, 3, "It caught a golden comet"]] },
  full: 60, away: 4 * 3600, slow: 0.25, // like the apartments
};

function makePark(env) {
  const place = WORLD.places.skyline;
  const names = ["mills", "well", "studio", "pad"];
  const TITLES = SHORTS.list.map((one) => one.name); // the films in shorts.js
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  const any = (a, b) => a + Math.random() * (b - a);
  const say = (n) => Math.round(n).toLocaleString("en");
  const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace(".0", "") + "M" : n >= 1e4 ? Math.round(n / 1e3) + "K" : say(n));
  const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  const job = (o, kind) => (o && Object.hasOwn(PARK[kind].films, o.what) ? { what: o.what, left: num(o.left, PARK[kind].time), back: num(o.back, 1e8), end: Math.floor(num(o.end, 3)), title: Math.floor(num(o.title, TITLES.length - 1)) } : null);
  function read() {
    let was = {};
    try { was = JSON.parse(env.store("park") || "{}") || {}; } catch (e) {}
    return { mills: Math.floor(num(was.mills, 5)), well: Math.floor(num(was.well, 3)), studio: was.studio === 1, pad: was.pad === 1, cash: [num(was.cash && was.cash[0], 1e8), num(was.cash && was.cash[1], 1e8)],
      next: num(was.next, 420) || 300, gush: 0, film: job(was.film, "studio"), trip: job(was.trip, "pad"), pilot: was.pilot !== 0, sends: Object.hasOwn(PARK.pad.films, was.sends) ? was.sends : was.trip && Object.hasOwn(PARK.pad.films, was.trip.what) ? was.trip.what : "", at: num(was.at, Date.now()) || Date.now() };
  }
  const S = read();
  let bits = []; let dirty = 0; let round = 0; let news = 0; let lift = 0; let landing = 0; let gone = null; let sails = 0; let wait = 4;
  const save = () => { dirty = 0; S.at = Date.now(); const { gush, ...rest } = S; env.store("park", JSON.stringify({ ...rest, studio: S.studio ? 1 : 0, pad: S.pad ? 1 : 0, pilot: S.pilot ? 1 : 0, cash: S.cash.map(Math.round), next: Math.round(S.next) })); };
  const sum = (list, n) => list.slice(0, n).reduce((a, b) => a + b, 0);
  const wind = () => { const m = Date.now() / 60000; return 1 + 0.35 * Math.sin(m * 0.9) + 0.3 * Math.sin(m * 0.37 + 2); }; // 0.35 to 1.65, on average 1
  const base = [() => sum(PARK.mills.price, S.mills) * PARK.mills.pays * (1 + env.boost("park")), () => sum(PARK.well.price, S.well) * PARK.well.pays * (1 + env.boost("park"))]; // coins a minute
  const now = (i) => base[i]() * (i ? 1 : wind());

  function step(dt, here) {
    if (dt <= 0) return;
    for (const i of [0, 1]) S.cash[i] = Math.min(base[i]() * PARK.full, S.cash[i] + now(i) / 60 * dt);
    if (S.well) {
      if (S.gush > 0) { if ((S.gush -= dt) <= 0) S.gush = 0; } else if ((S.next -= dt) <= 0) {
        S.next = any(...PARK.well.gusher); S.cash[1] += base[1]() * PARK.well.burst; S.gush = 12;
        if (here) { env.play("win", 0.6); env.tip("A rainbow gusher! " + say(base[1]() * PARK.well.burst) + " extra coins!"); } save();
      }
    }
    for (const [key, word] of [["film", "Your film is finished. Go to the premiere!"], ["trip", "Your rocket is back at the investment park!"]]) if (S[key] && S[key].left > 0 && (S[key].left -= dt) <= 0) { S[key].left = 0; if (key === "film" || !S.pilot) { env.tip(word); env.play("treasure", 0.6); } else wait = 3; if (key === "trip" && here) landing = 1.6; save(); }
    if (env.helped() && (round -= dt) <= 0) { round = 12; collect(0, !here); collect(1, !here); }
    if (S.pad && S.pilot && (wait -= dt) <= 0) { wait = 3; pilot(here); }
    if (lift > 0) lift = lift > 6 ? 0 : lift + dt;
    if (landing > 0) landing = Math.max(0, landing - dt);
    sails += dt * wind() * 1.6;
    dirty += dt / 15; if (dirty > 1 && (S.mills || S.well || S.studio || S.pad)) save();
    if (here && flown) { env.tip("Your pilot flew " + flown[0] + (flown[0] > 1 ? " cargoes: " : " cargo: ") + (flown[1] < 0 ? "-" : "+") + say(Math.abs(flown[1])) + " coins."); flown = null; }
    if (here && news) { env.tip("While you were away the park earned " + say(news) + " coins."); news = 0; }
    if (here && S.gush > 0 && !env.calm()) for (let i = 0; i < 2; i += 1) bits.push({ x: place.sites[1][0] + any(-6, 6), y: place.sites[1][1] - 176, vx: any(-70, 70), vy: any(-190, -110), life: 1.3, colour: ["#ff78aa", "#ffbe5a", "#fff082", "#82f0aa", "#6ed2ff", "#be96ff"][Math.floor(any(0, 6))] });
    bits.forEach((p) => { p.life -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy ?? -24) * dt; if (p.vy !== undefined) p.vy += 210 * dt; });
    bits = bits.filter((p) => p.life > 0);
  }
  function cargo(coins) { // the size you sent last, or a smaller one when the coins run low
    const all = Object.keys(PARK.pad.films); let i = all.indexOf(S.sends); while (i >= 0 && PARK.pad.films[all[i]].price > coins) i -= 1; return all[i] || "";
  }
  function load(i, what) { // how it will go is settled when it leaves
    const spot = PARK[names[i]]; let r = Math.random(); let end = 0;
    while (end < spot.ends.length - 1 && (r -= spot.ends[end][0]) > 0) end += 1;
    return { what, left: spot.time, back: Math.round(spot.films[what].price * spot.ends[end][1] * (1 + env.boost("show"))), end, title: Math.floor(any(0, TITLES.length)) };
  }
  function pilot(here) { // unloads, and sends the next one
    if (S.trip && S.trip.left > 0) return;
    if (S.trip) { const o = S.trip; S.trip = null; env.money(o.back); env.xp(Math.round(PARK.pad.films[o.what].price / 2500)); save(); if (here) { const paid = PARK.pad.films[o.what].price; stars(3, o.back > paid * 2 ? 90 : 30); bits.push({ text: "+" + say(o.back), x: place.sites[3][0], y: place.sites[3][1] - 70, life: 2.4 }); env.play(o.back > paid ? "win" : "treasure", 0.6); } return; }
    const what = cargo(env.coins()); if (!what || !env.money(-PARK.pad.films[what].price)) return;
    S.trip = load(3, what); lift = 0.01; save(); if (here) env.play("engine", 0.6);
  }
  let flown = null;
  (function catchUp() {
    const t = Math.max(0, (Date.now() - S.at) / 1000);
    if (t < 5) return;
    for (const i of [0, 1]) { const add = base[i]() / 60 * Math.min(PARK.away, t) * PARK.slow; if (env.helped()) { env.money(Math.floor(add)); news += Math.floor(add); } else S.cash[i] = Math.min(base[i]() * PARK.full, S.cash[i] + add); }
    if (S.pad && S.pilot && S.trip && S.trip.left < t) { // the pilot went on, a bit slower
      let left = Math.min(PARK.away, t - S.trip.left) * PARK.slow; let purse = env.coins(); const had = purse; let trips = 1; purse += S.trip.back; S.trip = null;
      while (left >= 0) { const what = cargo(purse); if (!what) break; purse -= PARK.pad.films[what].price; S.trip = load(3, what); if (S.trip.left > left) { S.trip.left -= left; break; } left -= S.trip.left; purse += S.trip.back; trips += 1; S.trip = null; }
      env.money(Math.round(purse - had)); flown = [trips, Math.round(purse - had) + (S.trip ? PARK.pad.films[S.trip.what].price : 0)];
    } else if (S.trip) S.trip.left = Math.max(0, S.trip.left - t);
    if (S.film) S.film.left = Math.max(0, S.film.left - t);
    save();
  })();
  function collect(i, quiet) {
    const many = Math.floor(S.cash[i]);
    if (many < 1) return 0;
    S.cash[i] -= many; env.money(many);
    if (!quiet) bits.push({ text: "+" + say(many), x: place.sites[i][0], y: place.sites[i][1] - 60, life: 1.6 });
    return many;
  }
  function stars(i, many = 40) { if (!env.calm()) for (let n = 0; n < many; n += 1) bits.push({ x: place.sites[i][0] + any(-80, 80), y: place.sites[i][1] - any(20, 140), vx: any(-70, 70), vy: any(-130, -20), life: any(0.5, 1.1), colour: ["#ffd64a", "#fff", "#8ae0ff"][n % 3] }); }

  // ---------- what you can do ----------
  const have = (i) => [S.mills > 0, S.well > 0, S.studio, S.pad][i];
  const siteOf = (me) => (me.y > 270 && me.y < 372 ? place.sites.findIndex(([x]) => Math.abs(me.x - x) < 150) : -1);
  const ready = (i) => (i < 2 ? S.cash[i] >= 1 && S.cash[i] >= base[i]() * 0.5 : Boolean([S.film, S.trip][i - 2]) && [S.film, S.trip][i - 2].left <= 0);
  function verb(me) {
    const i = siteOf(me);
    if (i < 0) return "";
    return !have(i) ? "Invest" : ready(i) ? ["Collect", "Collect", "Show", "Unload"][i] : i < 2 ? "Manage" : [S.film, S.trip][i - 2] ? ["Watch", "Manage"][i - 2] : ["Film", "Launch"][i - 2];
  }
  function use(me) { const i = siteOf(me); if (i >= 0) sign(i); }
  function sign(i) {
    if (have(i) && ready(i)) return i < 2 ? (collect(i), env.play("treasure", 0.6), save()) : finish(i);
    const o = i > 1 && [S.film, S.trip][i - 2];
    if (o && i === 2) return env.film(Math.floor(Math.random() * SHORTS.list.length), () => { if (S.film && S.film.left > 0) env.tip("Your own film is ready in " + clock(S.film.left) + "."); }); // something to watch while they work
    env.shop("park_" + names[i]);
  }
  function finish(i) {
    const key = i === 2 ? "film" : "trip"; const o = S[key]; const spot = PARK[names[i]]; const paid = spot.films[o.what].price; const how = spot.ends[o.end][2];
    S[key] = null; env.money(o.back); env.xp(Math.round(paid / 2500)); save();
    const party = () => {
    env.play(o.back > paid ? "win" : "treasure", 0.9); stars(i, o.back > paid ? 90 : 20);
    bits.push({ text: "+" + say(o.back), x: place.sites[i][0], y: place.sites[i][1] - 70, life: 2.4 });
    env.tip((i === 2 ? "\u201c" + TITLES[o.title] + "\u201d was " + how : how) + ". You put in " + say(paid) + " and get " + say(o.back) + "!");
    };
    if (i === 2) env.film(o.title, party); else party(); // the premiere
  }
  function begin(i, what) {
    const spot = PARK[names[i]]; if (i === 3) S.sends = what;
    S[i === 2 ? "film" : "trip"] = load(i, what);
    if (i === 3) lift = 0.01; else stars(2);
    save(); env.play(i === 3 ? "engine" : "win", 0.8);
    env.tip(i === 2 ? "And action! \u201c" + TITLES[S.film.title] + "\u201d is ready in " + spot.time / 60 + " minutes." : "Lift off! It comes back in " + spot.time / 60 + " minutes.");
  }
  const odds = (spot, price) => spot.ends.map(([k, back]) => Math.round(k * 100) + "%: " + short(price * back * (1 + env.boost("show")))).join(", ") + ".";
  const venture = (i, title, build) => { const spot = PARK[names[i]]; return { name: title, once: true, icon: (k) => "world/normal/" + (i === 2 ? "park_studio" : k === "bot" ? "pet_robopup0" : "park_rocket"),
    get goods() { return have(i) ? (i === 3 ? { ...spot.films, bot: { name: "Robo pup pilot", price: 0 } } : spot.films) : { build: { name: title, price: spot.price } }; },
    words: ["Switch on", "Switch off"], has: (k) => k === "bot", on: () => S.pilot, put(k, on) { S.pilot = on; wait = 1; save(); }, first: i === 3 ? () => (have(3) ? (S.trip ? "bot" : S.sends || "small") : "") : undefined,
    noteOf: (k) => (k === "build" ? build : k === "bot" ? "Unloads the rocket and sends the same cargo again, all by itself." + (S.trip ? " Back in " + clock(S.trip.left) + "." : "") : "Ready in " + spot.time / 60 + " minutes. What comes back: " + odds(spot, spot.films[k].price)),
    stop: (k) => (k !== "bot" && [S.film, S.trip][i - 2] ? "One at a time!" : ""),
    buy(k) { if (k !== "build") return begin(i, k); S[names[i]] = true; save(); stars(i, 70); env.play("win", 0.8); env.tip(title + " is yours!"); setTimeout(() => env.shop("park_" + names[i]), 700); } }; };
  const steady = (i, title, one, note) => { const spot = PARK[names[i]]; return { name: title, once: true, icon: () => "world/normal/" + (i ? "park_well" : "park_mill"),
    get goods() { const n = S[names[i]]; return n < spot.price.length ? { more: { name: one(n), price: spot.price[n] } } : { full: { name: title, gives: Math.floor(S.cash[i]) } }; },
    noteOf: (k) => (S[names[i]] ? "Now: " + say(now(i)) + " coins a minute. " : "") + (k === "more" ? "This adds " + say(spot.price[S[names[i]]] * spot.pays * (1 + env.boost("park"))) + " a minute. " : "It is as big as it gets. ") + note,
    buy(k) { if (k === "full") { collect(i); save(); return; } S[names[i]] += 1; save(); stars(i, 70); env.play("win", 0.8); env.tip(title + ": " + say(base[i]()) + " coins a minute!"); } }; };
  const shops = {
    park_mills: steady(0, "Smiley windmills", (n) => "Windmill " + (n + 1) + " of 5", "More wind, more coins."),
    park_well: steady(1, "Rainbow well", (n) => (n ? "Dig deeper, " + (n + 1) + " of 3" : "Open the well"), "Every few minutes a gusher brings extra."),
    park_studio: venture(2, "Popcorn Pictures", "Pay for a film, wait 4 minutes, and see if people love it. Most films make money, some flop."),
    park_pad: venture(3, "Comet Cargo", "Send a rocket with goods to the stars. It comes back after 8 minutes, often with more."),
  };

  // ---------- drawing ----------
  const text = (c, words, x, y, size, colour = "#fff") => { c.font = size + "px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "#2d1b3e"; c.strokeText(words, x, y); c.fillStyle = colour; c.fillText(words, x, y); };
  function piece(c, name, x, y, art = env.theme()) { const image = env.picture("world/" + art + "/" + name); const at = WORLD.art[art][name]; if (image.complete && image.naturalWidth && at) c.drawImage(image, Math.round(x - at[0]), Math.round(y - at[1])); }
  function mill(c, x, y, turn, art) {
    piece(c, "park_mill", x, y, art);
    c.save(); c.translate(x, y - 130); c.rotate(turn);
    for (let i = 0; i < 4; i += 1) { c.rotate(Math.PI / 2); c.fillStyle = "#2d1b3e"; c.fillRect(-3, -48, 16, 44); c.fillRect(-3, -8, 6, 10); c.fillStyle = i % 2 ? "#ffd0e4" : "#fff"; c.fillRect(0, -46, 11, 40); c.fillStyle = i % 2 ? "#ff8ac0" : "#ffd0e4"; c.fillRect(0, -36, 11, 4); c.fillRect(0, -22, 11, 4); }
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.restore();
  }
  function flame(c, x, y, t, k) { for (const [w, h, colour] of [[15, 46, "#ff7a3a"], [10, 32, "#ffc23a"], [5, 18, "#fff6c8"]]) { const tall = h * k * (0.85 + Math.sin(t * 40 + w) * 0.15); c.fillStyle = colour; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w, y + tall * 0.5, x, y + tall); c.quadraticCurveTo(x + w, y + tall * 0.5, x + w, y); c.fill(); } }
  const HILL = [[0, 0], [-72, -12], [72, -12], [-124, 6], [124, 6]];
  function show(c, i, x, y, t, art, sample) {
    if (i === 0) { const n = sample ? Math.min(5, S.mills + 1) : S.mills; HILL.slice(0, n).map((h, k) => [...h, k]).sort((a, b) => a[1] - b[1]).forEach(([dx, dy, k]) => mill(c, x + dx, y + dy, (sample ? t * 1.6 : sails) + k, art)); return; }
    if (i === 1) { const k = S.gush > 0 && !sample ? Math.sin(t * 26) * 2 : 0; piece(c, "park_well", x, y + k * 0.4, art); return; }
    if (i === 2) {
      piece(c, "park_studio", x, y, art);
      const words = S.film && !sample ? (S.film.left > 0 ? "FILMING " + clock(S.film.left) : "PREMIERE!") : "POPCORN PICTURES";
      c.font = "13px Havoc, monospace"; c.textAlign = "center"; c.fillStyle = "#4a2a6a"; c.fillText(words, x, y - 104);
      if (S.film && !sample && S.film.left > 0) for (let n = 0; n < 2; n += 1) { const a = -Math.PI / 2 + (n ? 0.5 : -0.5) + Math.sin(t * 0.8 + n * 2) * 0.3; c.fillStyle = "rgba(255,240,170,.22)"; c.beginPath(); c.moveTo(x - 28 + n * 56, y - 196); c.lineTo(x - 28 + n * 56 + Math.cos(a - 0.12) * 190, y - 196 + Math.sin(a - 0.12) * 190); c.lineTo(x - 28 + n * 56 + Math.cos(a + 0.12) * 190, y - 196 + Math.sin(a + 0.12) * 190); c.fill(); }
      return;
    }
    piece(c, "park_pad", x, y, art);
    if (S.pilot && !sample) { const now1 = art || env.theme(); const p = env.picture("world/" + now1 + "/pet_robopup" + (S.trip ? 0 : Math.floor(t * 6) % 4)); const at = WORLD.art[now1].pet_robopup0; if (p.naturalWidth) { const b = 1 + Math.sin(t * 2.8) * 0.03; c.save(); c.translate(x + 92, y + 6); c.fillStyle = "rgba(45,27,62,.25)"; c.beginPath(); c.ellipse(0, 0, 21, 5, 0, 0, 7); c.fill(); c.scale(-0.5 * (2 - b), 0.5 * b); c.imageSmoothingQuality = "high"; c.imageSmoothingEnabled = true; c.drawImage(p, -at[0], -at[1]); c.restore(); } }
    const away = S.trip && !sample; const up = lift > 0 && !sample ? 14 * lift * lift * 2 : landing > 0 && !sample ? 130 * landing * landing : 0;
    if (!away || S.trip.left <= 0 || (lift > 0 && up < 420)) { if (up) flame(c, x, y - 18 - up, t, 1); piece(c, "park_rocket", x, y - 10 - up, art); } else if (away) text(c, clock(S.trip.left), x, y - 60, 18, "#8ae0ff");
  }
  function things(list, c, me, t) {
    place.sites.forEach(([x, y], i) => {
      list.push({ y: y + 14.5, draw() { c.textAlign = "center"; c.fillStyle = "#4a2a3a"; c.font = "13px Havoc, monospace"; const sx = x - 128; const sy = y - 22; if (!have(i)) { c.fillText("BIG", sx, sy - 5); c.fillText("MONEY", sx, sy + 6); } else c.fillText(i === 0 ? S.mills + "/5" : i === 1 ? S.well + "/3" : i === 2 ? "FILM" : "CARGO", sx, sy + 1); } });
      if (have(i)) list.push({ y: y - 1, draw: () => show(c, i, x, y, t) });
      else list.push({ y: y - 1, draw() { c.save(); c.globalAlpha = 0.38 + Math.sin(t * 2 + i) * 0.08; if (i === 0) mill(c, x, y, t * 0.6); else { piece(c, ["", "park_well", "park_studio", "park_pad"][i], x, y); if (i === 3) piece(c, "park_rocket", x, y - 10); } c.restore(); text(c, short(PARK[names[i]].price[0] || PARK[names[i]].price), x, y - 8, 20, "#ffd64a"); } });
      if (have(i) && ready(i)) list.push({ y: 1e5, draw() {
        const bx = x + 62; const by = y - 62 + Math.round(Math.sin(t * 3 + i) * 3);
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(bx, by, 17, 0, 7); c.moveTo(bx - 7, by + 13); c.lineTo(bx + 7, by + 13); c.lineTo(bx, by + 24); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(bx, by, 14, 0, 7); c.fill();
        c.fillStyle = "#b8761a"; c.beginPath(); c.arc(bx, by, 9, 0, 7); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(bx, by - 1, 8, 0, 7); c.fill(); c.fillStyle = "#fff2a0"; c.fillRect(bx - 1, by - 5, 3, 8);
        if (i < 2) text(c, say(S.cash[i]), bx, by + 40, 14, "#ffd64a");
      } });
    });
    if (bits.length) list.push({ y: 1e6, draw() { bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 3); if (p.text) text(c, p.text, p.x, p.y, 20, "#ffd64a"); else { c.fillStyle = p.colour; c.fillRect(Math.round(p.x), Math.round(p.y), 4, 4); } c.globalAlpha = 1; }); } });
  }
  function mirror(c, shop, key, t, w, h) {
    const i = names.indexOf(shop.slice(5)); const k = Math.min((h - 14) / 214, i === 0 ? w / 340 : 9);
    c.setTransform(k, 0, 0, k, w / 2, h - 8); show(c, i, 0, 0, t, "normal", true);
  }
  const lights = (dark) => (dark < 0.1 ? [] : place.sites.map(([x, y], i) => [x, y - 70, have(i) ? 170 : 90, 0.85]));
  return { step, verb, use, sign, shops, mirror, things, lights, save, wind, get state() { return S; } };
}
