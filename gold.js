// Own Villa: buy gold with coins, and build everything there out of gold.
const GOLD = {
  coin: 1000, // one gold bar in coins
  packs: { buy1: [1, 1000], buy10: [10, 10000], buy100: [100, 100000], buy500: [500, 475000], buy2000: [2000, 1800000] }, // [bars, coins]
  sells: { sell10: [10, 9000], sell100: [100, 90000] },
};
// price: in gold bars, one for each size
const OWN = {
  villa: { name: "Golden villa", price: [10, 50, 200, 600, 1500], how: ["5% more coins", "10% more coins", "15% more coins", "20% more coins", "30% more coins"], does: "From jobs, fishing, games, rides and monsters", more: [0, 0.05, 0.1, 0.15, 0.2, 0.3], every: 0 },
  vault: { name: "Golden piggy bank", price: [15, 80, 300], how: ["100 coins a minute", "500 coins a minute", "2,000 coins a minute"], does: "It fills up while you play, for up to an hour", coins: [100, 500, 2000], holds: 60, every: 0 },
  tree: { name: "Gold bar tree", price: [12, 60, 250], how: ["Grows a gold bar", "Grows 4 gold bars", "Grows 15 gold bars"], does: "Every ten minutes", bars: [1, 4, 15], every: 600 },
  statue: { name: "Statue of you", price: [8, 40, 150], how: ["10% more experience", "20% more experience", "40% more experience"], does: "It always wears what you wear, in gold", wise: [1, 1.1, 1.2, 1.4], every: 0 },
  fountain: { name: "Wishing fountain", price: [10, 50, 180], how: ["Throw in a gold bar and make a wish", "Bigger wishes", "The biggest wishes"], does: "You may get coins, gems, pearls or gold", size: [1, 1.5, 2.2], every: 60 },
  show: { name: "Golden fireworks", price: [6, 30, 120], how: ["A short show", "A long show", "The longest show"], does: "Everybody here can see it", long: [15, 30, 60], every: 0 },
  pool: { name: "Golden pool", price: [8, 40, 160], how: ["One minute of strength", "Two minutes of strength", "Four minutes of strength"], does: "Swim: hit harder, run faster, double coins", every: 300 },
  lion: { name: "Lucky lion", price: [12, 60, 240], how: ["3 gems and 3 pearls", "8 gems and 8 pearls", "20 gems and 20 pearls"], does: "Pat it every ten minutes", many: [3, 8, 20], every: 600 },
};

// env: store, tip, play, picture, me, calm(), theme(), time(), online(), send, here(id), earn, money, gems, pearls, boost, xp, shop(kind, first), figure(pen, x, y), dark()
function makeGold(env) {
  const KEYS = Object.keys(OWN);
  const props = Object.fromEntries(KEYS.map((key) => [key, WORLD.places.ownvilla.props.find((p) => p[5] === "own_" + key)]));
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  const any = (a, b) => a + Math.random() * (b - a);
  const say = (n) => Math.floor(n).toLocaleString("en");
  const top = (key) => OWN[key].price.length;
  let was = {};
  try { was = JSON.parse(env.store("gold") || "{}") || {}; } catch (e) {}
  const S = { bars: Math.floor(num(was.bars, 1e9)), lv: Object.fromEntries(KEYS.map((k) => [k, Math.floor(num(was.lv && was.lv[k], top(k)))])), at: Object.fromEntries(KEYS.map((k) => [k, num(was.at && was.at[k], Date.now())])), cash: num(was.cash, 1e6) };
  const friends = new Map();
  let bits = []; let told = 0; let keep = 0; let party = 0; let bang = 0; let asked = "villa"; let swim = 0; let shells = [];
  const save = () => { keep = 0; env.store("gold", JSON.stringify(S)); };
  const level = (key) => Math.max(S.lv[key], ...[...friends.entries()].filter(([id]) => env.here(id)).map(([, lv]) => lv[KEYS.indexOf(key)] || 0));
  const tell = () => { if (env.online()) env.send({ k: "own", lv: KEYS.map((key) => S.lv[key]) }); };
  function show() { KEYS.forEach((key) => { const n = level(key); props[key][0] = n ? "own_" + key + n : "ownsign"; }); }
  show();
  const waits = (key) => Math.max(0, OWN[key].every - (Date.now() - S.at[key]) / 1000);
  const later = (key) => env.tip("Come back in " + (waits(key) > 60 ? Math.ceil(waits(key) / 60) + " minutes." : Math.ceil(waits(key)) + " seconds."));

  function word(key) {
    const n = S.lv[key]; if (!n) return "Build";
    const more = n < top(key) ? "Upgrade" : "Look";
    if (key === "vault") return S.cash >= 1 ? "Collect" : more;
    if (key === "show") return party > 0 ? more : "Light";
    if (key === "villa" || key === "statue") return more;
    return waits(key) ? more : { tree: "Pick", fountain: "Wish", pool: "Swim", lion: "Pat" }[key];
  }
  function use(key) {
    const n = S.lv[key]; const [, x, y] = props[key]; asked = key;
    const grow = () => n < top(key) && env.shop("own", key);
    if (!n) return env.shop("own", key);
    if (key === "villa") return grow() || (n >= top(key) && env.tip("Your golden villa smiles at you. Everything pays 30% more!"));
    if (key === "statue") return grow() || (n >= top(key) && env.tip("What a good-looking statue!"));
    if (key === "vault") {
      if (S.cash < 1) return grow() || env.tip("The pig is still hungry.");
      const many = Math.floor(S.cash); S.cash -= many; env.money(many); env.play("treasure"); stars(x, y - 60, 50); env.tip("Oink! " + say(many) + " coins."); save(); return;
    }
    if (key === "show") { if (party > 0) return grow() || env.tip("Look up!"); if (env.online()) env.send({ k: "own", show: n }); return light(n); }
    if (waits(key)) return grow() || later(key);
    if (key === "fountain") {
      if (S.bars < 1) { env.tip("A wish costs one gold bar."); return env.shop("goldbars", "buy1"); }
      S.bars -= 1; S.at[key] = Date.now(); const size = OWN.fountain.size[n - 1]; const roll = Math.random(); env.play("plop"); stars(x, y - 60, 50, ["#8fe0f0", "#fff", "#ffd64a"]);
      if (roll < 0.5) { const many = Math.round(any(600, 1600) * size); env.money(many); env.tip("Your wish came true: " + say(many) + " coins!"); } else if (roll < 0.7) { const many = Math.round(any(3, 7) * size); env.gems(many); env.tip("The water sparkles: " + many + " gems!"); } else if (roll < 0.88) { const many = Math.round(any(3, 7) * size); env.pearls(many); env.tip("The water bubbles: " + many + " pearls!"); } else if (roll < 0.98) { const many = Math.round(3 * size); S.bars += many; env.play("treasure"); env.tip("The fountain gives you " + many + " gold bars!"); } else { const many = Math.round(12 * size); S.bars += many; env.play("win"); light(1); env.tip("JACKPOT! " + many + " gold bars!"); }
      save(); return;
    }
    S.at[key] = Date.now(); save();
    if (key === "tree") { const many = OWN.tree.bars[n - 1]; S.bars += many; save(); env.play("chest"); stars(x, y - 120, 60); env.tip("You pick " + many + (many > 1 ? " gold bars!" : " gold bar!")); }
    if (key === "pool") { swim = 2.4; env.boost([60, 120, 240][n - 1]); env.play("splash", 0.8); stars(x, y - 50, 60, ["#8fe0f0", "#fff", "#5ce4f8"]); env.tip("Splash! You feel strong, fast and lucky."); }
    if (key === "lion") { const many = OWN.lion.many[n - 1]; env.gems(many); env.pearls(many); env.play("lion", 0.7); stars(x, y - 120, 60, ["#ff7ab0", "#ffd64a", "#fff"]); env.tip("The lion purrs and gives you " + many + " gems and " + many + " pearls."); }
  }
  function light(n) { party = OWN.show.long[n - 1]; bang = 0.2; env.play("firework", 0.5); }

  function step(dt) {
    if (S.lv.vault) { const each = OWN.vault.coins[S.lv.vault - 1]; S.cash = Math.min(each * OWN.vault.holds, S.cash + each / 60 * dt); keep += dt; if (keep > 20) save(); }
    if (env.me.place !== "ownvilla") { told = 0; party = 0; shells = []; bits = []; return; }
    if (env.online() && (told -= dt) <= 0) { told = 5; tell(); show(); }
    if (party > 0) { party -= dt; if ((bang -= dt) <= 0) { bang = any(0.25, 0.6); shells.push({ x: any(-1, 1), y: any(0.1, 0.42), t: 0, hue: Math.floor(any(0, 4)), size: any(60, 120) }); if (Math.random() < 0.5) env.play("firework", 0.2); } }
    shells.forEach((o) => { o.t += dt; }); shells = shells.filter((o) => o.t < 1.8);
    swim = Math.max(0, swim - dt);
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 150 * dt; }); bits = bits.filter((p) => p.life > 0);
  }
  function stars(x, y, many, colours = ["#ffd64a", "#fff2a0", "#fff"]) { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-30, 30), y: y + any(-20, 20), vx: any(-130, 130), vy: any(-170, -10), life: any(0.5, 1.2), colour: colours[i % colours.length] }); }
  function receive(data, from) {
    if (Array.isArray(data.lv) && data.lv.length === KEYS.length && data.lv.every((v, i) => Number.isInteger(v) && v >= 0 && v <= top(KEYS[i]))) { friends.set(from, data.lv); show(); }
    if ([1, 2, 3].includes(data.show) && env.me.place === "ownvilla") light(data.show);
  }

  // ---------- the gold bank and the builders ----------
  const next = (k) => Math.min(top(k), S.lv[k] + 1);
  const shops = {
    goldbars: { name: "Gold bank", goods: { ...Object.fromEntries(Object.entries(GOLD.packs).map(([k, [n, price]]) => [k, { name: say(n) + (n > 1 ? " gold bars" : " gold bar"), price }])), ...Object.fromEntries(Object.entries(GOLD.sells).map(([k, [n, gives]]) => [k, { name: "Sell " + n, price: 0, gives }])) },
      icon: () => "gold/bar", noteOf: (k) => "You have " + say(S.bars) + " gold bars. " + (GOLD.packs[k] ? { buy500: "5% cheaper!", buy2000: "10% cheaper!" }[k] || "Build your own villa with them." : "You get back 90% of the price."), stop: (k) => (GOLD.sells[k] && S.bars < GOLD.sells[k][0] ? "You don't have that much gold." : ""),
      buy(k) { if (GOLD.packs[k]) { S.bars += GOLD.packs[k][0]; env.play("treasure", 0.7); } else { S.bars -= GOLD.sells[k][0]; env.money(GOLD.sells[k][1]); env.play("coin"); } save(); if (env.me.place === "ownvilla") stars(env.me.x, env.me.y - 40, 30); } },
    own: { name: "Build with gold", pays: "bar", short: "gold bars. Buy them at the gold bank next to the path!", get goods() { return Object.fromEntries(KEYS.map((k) => [k, { name: OWN[k].name + (S.lv[k] ? " " + next(k) : ""), price: OWN[k].price[next(k) - 1] }])); }, icon: (k) => "world/normal/own_" + k + next(k), once: true,
      noteOf: (k) => (S.lv[k] >= top(k) ? "Finished! " : "") + OWN[k].how[next(k) - 1] + ". " + OWN[k].does + ".", stop: (k) => (S.lv[k] >= top(k) ? "This one can't get more golden." : ""), first: () => asked,
      buy(k) { S.lv[k] += 1; S.at[k] = 0; save(); show(); tell(); const [, x, y] = props[k]; for (let i = 0; i < 4; i += 1) stars(x + any(-90, 90), y - any(20, 160), 50); env.play("win"); env.play("chime", 0.6); env.xp(OWN[k].price[S.lv[k] - 1] * 8); env.tip(OWN[k].name + ": " + OWN[k].how[S.lv[k] - 1].toLowerCase() + "!"); } },
  };
  function mirror(c, kind, key, t, w, h) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#fff6c8"); g.addColorStop(0.55, "#ffd84e"); g.addColorStop(1, "#e89a1c"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 0.55); c.fillStyle = "rgba(255,255,255,.28)"; for (let i = 0; i < 12; i += 1) { const a = t * 0.25 + i * Math.PI / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); c.lineTo(Math.cos(a + 0.2) * w, Math.sin(a + 0.2) * w); c.fill(); } c.restore();
    if (kind === "goldbars") {
      const image = env.picture("gold/bar"); if (!image.naturalWidth) return; const n = (GOLD.packs[key] || GOLD.sells[key])[0]; const rows = n < 2 ? 1 : n < 20 ? 3 : n < 200 ? 4 : n < 1000 ? 5 : 6; const k = rows > 4 ? 0.8 : rows > 1 ? 1 : 2.4; const iw = image.naturalWidth * k; const ih = image.naturalHeight * k;
      for (let r = 0; r < rows; r += 1) for (let i = 0; i < rows - r; i += 1) c.drawImage(image, w / 2 + (i - (rows - r) / 2) * iw * 1.02, h - 22 - ih * (0.86 * r + 1) + Math.sin(t * 2) * (rows > 1 ? 0 : 4), iw, ih);
    } else {
      const image = env.picture("world/normal/own_" + key + next(key)); if (!image.complete || !image.naturalWidth) return;
      const k = Math.min(1.8, w * 0.9 / image.naturalWidth, h * (key === "statue" ? 0.4 : 0.92) / image.naturalHeight); c.drawImage(image, (w - image.naturalWidth * k) / 2, h * 0.97 - image.naturalHeight * k, image.naturalWidth * k, image.naturalHeight * k);
      if (key === "statue") { const me = golden(); c.drawImage(me, w / 2 - 72 * 1.05, h * 0.97 - image.naturalHeight * k - 134 * 1.05, 144 * 1.05, 144 * 1.05); }
    }
    twinkle(c, t, (i) => [(i * 137) % w, (i * 71) % h], 12);
  }
  const made = document.createElement("canvas"); made.width = made.height = 144; let madeAt = -9;
  function golden() { // you, made of gold
    if (env.time() - madeAt < 1 && madeAt >= 0) return made; madeAt = env.time();
    const p = made.getContext("2d"); p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = "source-over"; p.clearRect(0, 0, 144, 144); p.imageSmoothingEnabled = false; p.setTransform(2, 0, 0, 2, 72, 0); env.figure(p, 0, 4);
    p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = "source-atop"; p.globalAlpha = 0.8; const g = p.createLinearGradient(20, 0, 110, 144); g.addColorStop(0, "#fff6b8"); g.addColorStop(0.45, "#ffd23c"); g.addColorStop(1, "#d8900c"); p.fillStyle = g; p.fillRect(0, 0, 144, 144); p.globalAlpha = 1; p.globalCompositeOperation = "source-over";
    return made;
  }
  function twinkle(c, t, where, many) {
    c.fillStyle = "#fff";
    for (let i = 0; i < many; i += 1) { const k = (t * 0.55 + i * 0.618) % 1; const s = Math.sin(k * Math.PI) * 6; if (s < 1) continue; const [x, y] = where(i + Math.floor(t * 0.55 + i * 0.618) * 31); c.fillRect(Math.round(x - s), Math.round(y) - 1, Math.round(s * 2), 2); c.fillRect(Math.round(x) - 1, Math.round(y - s), 2, Math.round(s * 2)); }
  }
  function under(c, t) {
    if (!level("pool")) return; const [, x, y] = props.pool; c.globalAlpha = 0.6; c.strokeStyle = "#ffe27a"; c.lineWidth = 2; const k = (t * 0.5) % 1; c.beginPath(); c.ellipse(x, y - 30, 150 + k * 40, 50 + k * 16, 0, 0, 7); c.globalAlpha = 0.6 * (1 - k); c.stroke(); c.globalAlpha = 1;
  }
  function things(list, c, me, t) {
    const n = level("statue"); if (!n) return; const [name, x, y] = props.statue;
    list.push({ y: y + 0.2, draw() { const up = (WORLD.art[env.theme()][name] || [0, 40])[1]; const k = 0.62 + n * 0.12; c.drawImage(golden(), Math.round(x - 72 * k), Math.round(y - up - 132 * k + 4), 144 * k, 144 * k); } });
  }
  function over(c, t, view) {
    if (level("fountain")) { const [name, x, y] = props.fountain; const high = (WORLD.art[env.theme()][name] || [0, 90])[1]; for (let i = 0; i < 26; i += 1) { const k = (t * 0.8 + i / 26) % 1; const d = i % 2 ? 1 : -1; c.globalAlpha = 1 - k * 0.7; c.fillStyle = i % 3 ? "#bff4ff" : "#ffe27a"; c.fillRect(Math.round(x + d * k * (34 + (i % 5) * 9)), Math.round(y - high + 8 + (k * k * 0.95 - Math.sin(k * 3.1) * 0.22) * high * 0.8), 3, 3); } c.globalAlpha = 1; }
    twinkle(c, t, (i) => [(i * 211) % 1600, 60 + (i * 157) % 1040], 60);
    if (swim > 0) { const [, x, y] = props.pool; c.globalAlpha = Math.min(1, swim); c.fillStyle = "#dffcff"; for (let i = 0; i < 16; i += 1) { const k = (t * 1.6 + i / 16) % 1; c.beginPath(); c.arc(x + Math.sin(i * 4.3) * 90, y - 46 - k * 60, 3 + (i % 4), 0, 7); c.fill(); } c.globalAlpha = 1; }
    shells.forEach((o) => fire(c, view.x + view.w * (0.5 + o.x * 0.42), view.y + view.h * o.y, o));
    KEYS.forEach((key) => { if (!S.lv[key] || !["vault", "tree", "lion", "pool"].includes(key)) return; if (key === "vault" ? S.cash < OWN.vault.coins[S.lv.vault - 1] : waits(key)) return; const [name, x, y] = props[key]; const up = y - (WORLD.art[env.theme()][name] || [0, 80])[1] - 18 + Math.sin(t * 3) * 3; c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, up, 13, 0, 7); c.moveTo(x - 6, up + 10); c.lineTo(x + 6, up + 10); c.lineTo(x, up + 19); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, up, 11, 0, 7); c.fill(); c.fillStyle = { vault: "#ffc02c", tree: "#e8a01c", lion: "#ff6eba", pool: "#4ad0f0" }[key]; c.beginPath(); c.arc(x, up, 7, 0, 7); c.fill(); });
    bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 3); c.fillStyle = p.colour; c.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); }); c.globalAlpha = 1;
  }
  function fire(c, x, y, o) { // one golden firework
    const [one, two] = [["#ffd64a", "#fff"], ["#ff7ab0", "#ffe27a"], ["#8af0ff", "#ffe27a"], ["#ffb02c", "#fff2a0"]][o.hue];
    if (o.t < 0.5) { c.fillStyle = "#ffe9a0"; for (let i = 0; i < 5; i += 1) { c.globalAlpha = 0.9 - i * 0.16; c.fillRect(Math.round(x), Math.round(y + (0.5 - o.t) * 300 + i * 7), 2, 5); } c.globalAlpha = 1; return; }
    const k = (o.t - 0.5) / 1.3; const r = o.size * (1 - (1 - k) ** 3); const fade = 1 - k * k;
    for (let ring = 0; ring < 3; ring += 1) for (let i = 0; i < 22; i += 1) { const a = (i + ring * 0.4) / 22 * 6.283; const q = r * (1 - ring * 0.28); c.globalAlpha = fade; c.fillStyle = ring % 2 ? two : one; c.fillRect(Math.round(x + Math.cos(a) * q), Math.round(y + Math.sin(a) * q + k * k * 24), 3, 3); c.globalAlpha = fade * 0.4; c.fillRect(Math.round(x + Math.cos(a) * q * 0.9), Math.round(y + Math.sin(a) * q * 0.9 + k * k * 20), 2, 2); }
    c.globalAlpha = 1;
  }
  return { step, word, use, receive, shops, mirror, under, things, over, twinkle, fire, light, bank: () => env.shop("goldbars", "buy10"), get bars() { return S.bars; }, spend(n) { S.bars -= n; save(); }, get more() { return OWN.villa.more[S.lv.villa]; }, get wise() { return OWN.statue.wise[S.lv.statue]; }, get state() { return S; }, props, left: (id) => { friends.delete(id); show(); } };
}
