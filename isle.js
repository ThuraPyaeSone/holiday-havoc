// Building in the dragon world. Everything has three sizes and does something for you.
const ISLE = {
  nursery: { name: "Dragon nursery", price: [8000, 30000, 90000], how: ["A baby dragon hatches", "A second baby dragon", "A third baby dragon"], does: "They fly along with you here and bring you coins", every: 240 },
  garden: { name: "Star garden", price: [6000, 25000, 80000], how: ["Grows a gem and a pearl", "Grows 2 gems and 2 pearls", "Grows 4 gems and 4 pearls"], does: "Every five minutes", every: 300 },
  falls: { name: "Rainbow falls", price: [10000, 35000, 100000], how: ["One minute of strength", "Two minutes of strength", "Four minutes of strength"], does: "Drink: hit harder, run faster, double coins", every: 300 },
  hoard: { name: "Dragon hoard", price: [15000, 60000, 180000], how: ["120 coins a minute", "500 coins a minute", "1,500 coins a minute"], does: "The dragons collect while you play", every: 0, coins: [120, 500, 1500], holds: 60 },
  bounce: { name: "Cloud bouncer", price: [4000, 15000, 50000], how: ["Jump on the clouds", "Jump higher", "Jump to the stars"], does: "Every jump rains coins", every: 0 },
  storm: { name: "Storm tower", price: [20000, 70000, 200000], how: ["Your battle dragon hits 25% harder", "50% harder", "Twice as hard"], does: "It works everywhere, always", every: 0, stronger: [1, 1.25, 1.5, 2] },
};
const RAIN = { long: 30, many: 46, rest: 180, coin: 12, chest: 90 };

function makeIsle(env) {
  const KEYS = Object.keys(ISLE);
  const props = Object.fromEntries(KEYS.map((key) => [key, WORLD.places.sky.props.find((p) => p[5] === "isle_" + key)]));
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  const any = (a, b) => a + Math.random() * (b - a);
  let was = {};
  try { was = JSON.parse(env.store("isle") || "{}") || {}; } catch (e) {}
  const S = { lv: Object.fromEntries(KEYS.map((k) => [k, Math.floor(num(was.lv && was.lv[k], 3))])), at: Object.fromEntries(KEYS.map((k) => [k, num(was.at && was.at[k], Date.now())])), gold: num(was.gold, 1e6) };
  const friends = new Map(); // what they have built: everybody sees the biggest one
  let rain = null; let rest = 0; let bits = []; let hop = null; let babies = []; let told = 0; let keep = 0;
  const save = () => { keep = 0; env.store("isle", JSON.stringify(S)); };
  const level = (key) => Math.max(S.lv[key], ...[...friends.entries()].filter(([id]) => env.here(id)).map(([, lv]) => lv[KEYS.indexOf(key)] || 0));
  const tell = () => { if (env.online()) env.send({ k: "isle", lv: KEYS.map((key) => S.lv[key]) }); };
  function show() { KEYS.forEach((key) => { const n = level(key); props[key][0] = n ? "isle_" + key + n : "buildsign"; }); }
  show();
  const cap = () => (S.lv.hoard ? ISLE.hoard.coins[S.lv.hoard - 1] * ISLE.hoard.holds : 0);
  const waits = (key) => Math.max(0, ISLE[key].every - (Date.now() - S.at[key]) / 1000);

  function word(key) {
    if (!S.lv[key]) return "Build";
    if (key === "hoard") return S.gold >= 1 ? "Collect" : "Upgrade";
    if (key === "bounce") return "Jump";
    if (key === "storm") return "Upgrade";
    return waits(key) ? (S.lv[key] < 3 ? "Upgrade" : "Look") : { nursery: "Collect", garden: "Pick", falls: "Drink" }[key];
  }
  let asked = "nursery";
  function use(key) {
    const n = S.lv[key]; const [, x, y] = props[key]; asked = key;
    if (!n) return env.shop("isle", key);
    if (key === "hoard" && S.gold >= 1) { const many = Math.floor(S.gold); S.gold -= many; env.earn(many); env.play("treasure"); stars(x, y - 40, 40, ["#ffd64a", "#fff2a0"]); save(); return; }
    if (key === "bounce") return jump(n);
    if (key === "storm" || key === "hoard") return S.lv[key] < 3 ? env.shop("isle", key) : env.tip(key === "storm" ? "The tower hums. Your battle dragon hits twice as hard!" : "The dragons are still counting.");
    if (waits(key)) return S.lv[key] < 3 ? env.shop("isle", key) : env.tip("Come back in " + Math.ceil(waits(key) / 60) + (waits(key) > 60 ? " minutes." : " minute."));
    S.at[key] = Date.now(); save();
    if (key === "nursery") { const many = [250, 700, 1500][n - 1] + Math.floor(any(0, 100)); env.earn(many); env.play("treasure"); stars(x, y - 60, 40, ["#ffd64a", "#ff9ad0", "#8ffce0"]); env.tip(n > 1 ? "Your little dragons found " + many + " coins in the clouds!" : "Your little dragon found " + many + " coins in a cloud!"); }
    if (key === "garden") { const many = [1, 2, 4][n - 1]; env.gems(many); env.pearls(many); env.play("chest", 0.8); stars(x, y - 60, 40, ["#8af0ff", "#ff9ad0", "#fff"]); env.tip("You pick " + many + (many > 1 ? " gems and " + many + " pearls!" : " gem and a pearl!")); }
    if (key === "falls") { env.boost([60, 120, 240][n - 1]); env.play("back"); stars(x, y - 60, 50, ["#ff8ad0", "#ffd64a", "#8af0ff", "#8af07a"]); env.tip("It tastes like every colour! You feel strong."); }
  }
  function jump(n) {
    if (hop) return;
    const { me } = env; const [, x, y] = props.bounce; me.x = x; me.y = y + 6;
    hop = { t: 0, long: 1 + n * 0.35, up: 90 + n * 90, n }; env.play("dash", 0.7);
  }
  // ---------- treasure rain ----------
  function gong() {
    if (rain) return env.tip("Look up!");
    if (rest > 0) return env.tip("The clouds are filling up again: " + Math.ceil(rest) + " seconds.");
    const seed = Math.floor(Math.random() * 1e6);
    if (env.online()) env.send({ k: "isle", rain: seed });
    start(seed);
  }
  function start(seed) {
    let s = seed % 2147483646 + 1; const dice = () => { s = s * 16807 % 2147483647; return s / 2147483647; };
    env.play("gong"); env.tip("Treasure rain! Catch what falls from the sky."); rest = RAIN.rest + RAIN.long;
    rain = { t: 0, won: 0, list: Array.from({ length: RAIN.many }, (_, i) => { let x; let y; let n = 0; do { x = 80 + dice() * 1040; y = 260 + dice() * 580; n += 1; } while (env.blocked(x, y) && n < 40); const k = dice(); return { x, y, at: 1.5 + i / RAIN.many * (RAIN.long - 6) + dice(), kind: k < 0.09 ? "chest" : k < 0.2 ? "gem" : k < 0.3 ? "pearl" : k < 0.38 ? "storm" : "coin", spin: dice() * 6 }; }) };
  }
  const FALL = 1.9; const STAY = 4.5;
  function step(dt) {
    const here = env.me.place === "sky";
    if (S.lv.hoard) { S.gold = Math.min(cap(), S.gold + ISLE.hoard.coins[S.lv.hoard - 1] / 60 * dt); keep += dt; if (keep > 20) save(); }
    rest = Math.max(0, rest - dt);
    if (!here) { rain = null; hop = null; env.me.hop = 0; babies = []; told = 0; return; }
    if (env.online() && (told -= dt) <= 0) { told = 5; tell(); show(); }
    const { me } = env;
    if (hop) {
      hop.t += dt; const k = hop.t / hop.long; me.hop = Math.max(0, Math.sin(Math.min(1, k) * Math.PI)) * hop.up;
      if (Math.random() < dt * 24) bits.push({ x: me.x + any(-20, 20), y: me.y - me.hop - any(0, 50), vx: any(-30, 30), vy: any(-20, 60), life: 0.7, colour: ["#ffd64a", "#ff8ad0", "#8af0ff", "#fff"][Math.floor(any(0, 4))] });
      if (k >= 1) { me.hop = 0; const many = hop.n * 5; hop = null; env.earn(many); env.play("coin", 0.6); stars(me.x, me.y - 10, 20, ["#ffd64a", "#fff"]); }
    }
    const n = level("nursery");
    while (babies.length < n) babies.push({ x: props.nursery[1], y: props.nursery[2] - 60, vx: 0, vy: 0, kind: ["jade", "ember", "dusk"][babies.length], face: 1 }); babies.length = Math.min(babies.length, n);
    babies.forEach((o, i) => { const a = env.time() * 0.7 + i * 2.1; const tx = me.x + Math.cos(a) * (90 + i * 18); const ty = me.y - 70 + Math.sin(a * 1.4) * 40; o.x += (tx - o.x) * Math.min(1, dt * 1.7); o.y += (ty - o.y) * Math.min(1, dt * 1.7); const d = tx - o.x; if (Math.abs(d) > 6) o.face = Math.sign(d); });
    if (rain) {
      rain.t += dt;
      rain.list.forEach((o) => {
        const age = rain.t - o.at; if (o.gone || age < FALL - 0.25) return;
        if (age > FALL + STAY) { o.gone = true; return; }
        if (!o.fell && age >= FALL) { o.fell = true; stars(o.x, o.y, 6, ["#fff"]); }
        if (Math.hypot(me.x - o.x, (me.y - o.y) * 1.2) > 44) return;
        o.gone = true;
        if (o.kind === "storm") { env.play("hurt", 0.5); stars(o.x, o.y - 20, 20, ["#8a7ad0", "#ffe27a"]); me.slowed = 1.6; return; }
        stars(o.x, o.y - 20, 22, o.kind === "gem" ? ["#8af0ff", "#fff"] : o.kind === "pearl" ? ["#ffb0dc", "#fff"] : ["#ffd64a", "#fff2a0"]);
        if (o.kind === "gem") { env.gems(1); env.play("perfect", 0.6); } else if (o.kind === "pearl") { env.pearls(1); env.play("perfect", 0.6); } else { const many = o.kind === "chest" ? RAIN.chest : RAIN.coin; rain.won += many; env.earn(many); env.play(o.kind === "chest" ? "treasure" : "coin", 0.7); }
      });
      if (rain.t > RAIN.long + 2) { if (rain.won) env.tip("The rain stops. You caught " + rain.won + " coins!"); rain = null; }
    }
    me.slowed = Math.max(0, (me.slowed || 0) - dt);
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; }); bits = bits.filter((p) => p.life > 0);
  }
  function stars(x, y, many, colours) { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-20, 20), y, vx: any(-110, 110), vy: any(-150, -10), life: any(0.4, 1), colour: colours[i % colours.length] }); }
  function receive(data, from) {
    if (Array.isArray(data.lv) && data.lv.length === KEYS.length && data.lv.every((v) => Number.isInteger(v) && v >= 0 && v <= 3)) { friends.set(from, data.lv); show(); }
    if (Number.isInteger(data.rain) && data.rain >= 0 && env.me.place === "sky" && !rain) start(data.rain);
  }

  // ---------- the builders ----------
  const shops = { isle: { name: "Build in the sky", get goods() { return Object.fromEntries(KEYS.map((k) => [k, { name: ISLE[k].name + (S.lv[k] ? " " + Math.min(3, S.lv[k] + 1) : ""), price: ISLE[k].price[Math.min(2, S.lv[k])] }])); }, icon: (k) => "world/normal/isle_" + k + Math.min(3, S.lv[k] + 1), once: true,
    noteOf: (k) => (S.lv[k] >= 3 ? "Finished! " : "") + ISLE[k].how[Math.min(2, S.lv[k])] + ". " + ISLE[k].does + ".", stop: (k) => (S.lv[k] >= 3 ? "This one is as big as it gets." : ""), first: () => asked,
    buy(k) { S.lv[k] += 1; S.at[k] = 0; save(); show(); tell(); const [, x, y] = props[k]; stars(x, y - 40, 90, ["#ffd64a", "#fff", "#ff8ad0", "#8af0ff"]); env.play("win"); env.play("roar", 0.4); env.xp(ISLE[k].price[S.lv[k] - 1] / 100); env.tip(ISLE[k].name + ": " + ISLE[k].how[S.lv[k] - 1].toLowerCase() + "!"); } } };
  function mirror(c, kind, key, t, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h); c.setTransform(1, 0, 0, 1, 0, 0); g.addColorStop(0, "#4a3a9a"); g.addColorStop(0.7, "#e08ac8"); g.addColorStop(1, "#ffd0b8"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff"; for (let i = 0; i < 24; i += 1) c.fillRect((i * 97) % w, (i * 41) % (h * 0.6), 2, 2);
    const image = env.picture("world/normal/isle_" + key + Math.min(3, S.lv[key] + 1)); if (!image.complete || !image.naturalWidth) return;
    const k = Math.min(1.7, w * 0.9 / image.naturalWidth, h * 0.9 / image.naturalHeight); c.drawImage(image, (w - image.naturalWidth * k) / 2, h * 0.96 - image.naturalHeight * k + Math.sin(t * 2) * 3, image.naturalWidth * k, image.naturalHeight * k);
  }
  function under(c, t) { // shadows show where something will land
    if (rain) rain.list.forEach((o) => { const age = rain.t - o.at; if (o.gone || age < 0) return; const k = Math.min(1, age / FALL); c.fillStyle = `rgba(60,40,110,${0.12 + k * 0.25})`; c.beginPath(); c.ellipse(o.x, o.y, 8 + k * 16, 3 + k * 6, 0, 0, 7); c.fill(); if (k < 1) { c.strokeStyle = o.kind === "storm" ? "rgba(120,60,190,.8)" : "rgba(255,214,74,.9)"; c.lineWidth = 2; c.beginPath(); c.ellipse(o.x, o.y, 44 - k * 20, 17 - k * 8, 0, 0, 7); c.stroke(); } });
    if (S.lv.falls) { const [, x, y] = props.falls; c.fillStyle = "#fff"; for (let i = 0; i < 8; i += 1) { const k = (t * 1.4 + i / 8) % 1; c.globalAlpha = 1 - k; c.fillRect(Math.round(x + Math.sin(i * 7) * 40), Math.round(y - 16 - k * 22), 3, 3); } c.globalAlpha = 1; }
  }
  function over(c, t) {
    if (rain) rain.list.forEach((o) => {
      const age = rain.t - o.at; if (o.gone || age < 0) return;
      const y = age < FALL ? o.y - (FALL - age) * (FALL - age) * 190 - 14 : o.y - 14 - Math.abs(Math.sin((age - FALL) * 4)) * 5; if (age > FALL + STAY - 1.2 && Math.floor(t * 10) % 2) return;
      c.save(); c.translate(Math.round(o.x), Math.round(y));
      if (o.kind === "chest") { const image = env.picture("fair/chest0"); if (image.naturalWidth) c.drawImage(image, -24, -26, 48, 42); if (age < FALL) { c.fillStyle = "#ff6eba"; c.beginPath(); c.arc(0, -50, 26, Math.PI, 0); c.fill(); c.strokeStyle = "#2d1b3e"; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.moveTo(-26, -50); c.lineTo(-14, -20); c.moveTo(26, -50); c.lineTo(14, -20); c.stroke(); } }
      if (o.kind === "coin") { const s = Math.abs(Math.cos(t * 5 + o.spin)); for (const [r, colour] of [[14, "#2d1b3e"], [12, "#f0a02c"], [10, "#ffd64a"]]) { c.fillStyle = colour; c.beginPath(); c.ellipse(0, 0, Math.max(2.5, r * s), r, 0, 0, 7); c.fill(); } c.fillStyle = "#fff6c0"; c.fillRect(-1, -6, 2, 8); }
      if (o.kind === "gem" || o.kind === "pearl") { for (const [k, colour] of o.kind === "gem" ? [[1.25, "#2d1b3e"], [1, "#4ad0f0"], [0.5, "#d8fbff"]] : [[1.25, "#2d1b3e"], [1, "#ff9ad0"], [0.5, "#fff0fa"]]) { c.fillStyle = colour; c.beginPath(); if (o.kind === "gem") { c.moveTo(0, -13 * k); c.lineTo(11 * k, -3 * k); c.lineTo(0, 13 * k); c.lineTo(-11 * k, -3 * k); } else c.arc(k < 1 ? -3 : 0, k < 1 ? -3 : 0, 10 * k, 0, 7); c.fill(); } }
      if (o.kind === "storm") { c.fillStyle = "#2d1b3e"; for (const [a, b, r] of [[-11, 0, 12], [2, -6, 15], [13, 1, 11]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.fillStyle = "#7a68c0"; for (const [a, b, r] of [[-11, 0, 10], [2, -6, 13], [13, 1, 9]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.fillStyle = "#ffe27a"; if (Math.floor(t * 8) % 3) { c.beginPath(); c.moveTo(3, 2); c.lineTo(-5, 14); c.lineTo(1, 13); c.lineTo(-2, 24); c.lineTo(9, 10); c.lineTo(3, 11); c.fill(); } }
      c.restore();
    });
    babies.forEach((o, i) => { const s = t + i * 0.6; drawWyrm(c, env.picture, { kind: o.kind, small: true, u: 22, step: 2, n: 13, size: 0.62, path: (u) => ({ x: o.x + o.face * u, y: o.y + Math.sin(u / 9 - s * 6) * 4 + Math.sin(s * 2) * 4 }) }); });
    KEYS.forEach((key) => { if (!S.lv[key] || !["hoard", "nursery", "garden", "falls"].includes(key)) return; if (key === "hoard" ? S.gold < ISLE.hoard.coins[S.lv.hoard - 1] / 2 : waits(key)) return; const [name, x, y] = props[key]; const top = y - (WORLD.art[env.theme()][name] || [0, 80])[1] - 18 + Math.sin(t * 3) * 3; c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, top, 13, 0, 7); c.moveTo(x - 6, top + 10); c.lineTo(x + 6, top + 10); c.lineTo(x, top + 19); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, top, 11, 0, 7); c.fill(); c.fillStyle = { hoard: "#ffc02c", nursery: "#5ac88a", garden: "#4ad0f0", falls: "#ff6eba" }[key]; c.beginPath(); c.arc(x, top, 7, 0, 7); c.fill(); });
    bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 3); c.fillStyle = p.colour; c.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); }); c.globalAlpha = 1;
  }
  return { step, word, use, gong, receive, shops, mirror, under, over, start, builder: () => env.shop("isle", KEYS.find((k) => S.lv[k] < 3) || "nursery"), get stronger() { return ISLE.storm.stronger[S.lv.storm]; }, get state() { return S; }, get rain() { return rain; }, props, left: (id) => { friends.delete(id); show(); } };
}
