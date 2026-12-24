// The Giving garden: donate coins, get prestige points, and swap the points for a title under your name.
const GIVING = {
  sizes: { g1: 1000, g10: 10000, g100: 100000, g1000: 1000000, g10000: 10000000 },
  points: { g1: 1, g10: 11, g100: 120, g1000: 1300, g10000: 14000 }, // big gifts bring a little more
  half: 2000, // for the fun things: one point for this many coins
  notes: 40, // how many fall out of the sky after the cannon
  back: 0.015, // each note, of what was shot
  minute: 2000, // the gift that never stops
  thanks: { g1: ["Warm socks for a whole penguin family.", "Fresh carrots for the bunny shelter.", "New crayons for the kindergarten."], g10: ["Forty soft beds for the cat home.", "A school trip to the zoo for everybody.", "A hundred new library books."], g100: ["A new roof for the animal shelter.", "The children's hospital gets a playroom.", "Every school in town gets a garden."], g1000: ["A whole new children's hospital!", "Clean water for a thousand villages.", "A forest with a million trees."], g10000: ["Nobody in town goes to bed hungry this year.", "Free doctors for everybody!", "The whole ocean gets cleaned. The whales sing for you."] },
};
const FUNSHOPS = {
  give: { own: { name: "Your own amount", price: 5000 }, ...Object.fromEntries(Object.entries(GIVING.sizes).map(([k, price]) => [k, { name: { g1: "Small gift", g10: "Kind gift", g100: "Big gift", g1000: "Huge gift", g10000: "Legendary gift" }[k], price }])) },
  shoot: { s10: { name: "Small shot", price: 20000 }, s100: { name: "Big shot", price: 200000 }, s1000: { name: "Mega shot", price: 1000000 } },
  sky: { f1: { name: "Ten seconds", price: 10000, long: 10 }, f2: { name: "Half a minute", price: 50000, long: 30 }, f3: { name: "A whole minute", price: 150000, long: 60 } },
  words: { w0: { name: "NAME says hello!", price: 20000 }, w1: { name: "NAME loves you all!", price: 30000 }, w2: { name: "Be kind! From NAME", price: 30000 }, w3: { name: "NAME is number one!", price: 100000 } },
  meal: { m1: { name: "Party food", price: 100000, long: 180 }, m2: { name: "Royal feast", price: 400000, long: 600 } },
};
// price: in prestige points. colours: from top to bottom, more than two of them move
const TITLES = {
  kind: { name: "Kind Soul", price: 5, colours: ["#d8ffe0", "#6ee08a"] }, pal: { name: "Good Neighbour", price: 20, colours: ["#dff4ff", "#6ac8ff"] }, duck: { name: "Friend of Ducks", price: 50, colours: ["#fff8c0", "#ffc83a"] }, cat: { name: "Cat Whisperer", price: 100, colours: ["#ffe4f2", "#ff8ac4"] },
  heart: { name: "Big Heart", price: 200, colours: ["#ffd0d8", "#ff5a7a"] }, star: { name: "Star Giver", price: 400, colours: ["#ffffff", "#b8a0ff"] }, cake: { name: "Cake Baron", price: 700, colours: ["#fff0dc", "#ff9a5a"] }, hand: { name: "Golden Hand", price: 1200, colours: ["#fffbd0", "#ffd23c", "#f09a1a"] },
  storm: { name: "Storm Tamer", price: 2000, colours: ["#e0fbff", "#4ad8ff", "#5a78ff"] }, dragon: { name: "Dragon Patron", price: 3500, colours: ["#ffe27a", "#ff7a3c", "#ff3c5a"] }, moon: { name: "Moon Sponsor", price: 6000, colours: ["#f4f0ff", "#a8b8ff", "#c88aff"] }, legend: { name: "Living Legend", price: 12000, colours: ["#fff2a0", "#ff8ad0", "#8af0ff"] },
  crown: { name: "Ruler of Kindness", price: 25000, colours: ["#ff6a8a", "#ffd64a", "#7af08a", "#5ac8ff", "#c88aff"], star: true },
};

// env: store, tip, play, picture, me, calm(), online(), send, here(id), nameOf(id), id(), coins(), money, earn, boost, xp, shop, fire(c, x, y, shell), figure(pen, x, y), changed()
function makeCharity(env) {
  const place = WORLD.places.charity; const at = (kind) => place.props.find((p) => p[5] === kind);
  const any = (a, b) => a + Math.random() * (b - a); const say = (n) => Math.floor(n).toLocaleString("en"); const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  let was = {}; try { was = JSON.parse(env.store("charity") || "{}") || {}; } catch (e) {}
  const S = { given: num(was.given, 1e15), points: num(was.points, 1e12), drip: was.drip === true, mine: Array.isArray(was.mine) ? was.mine.filter((k) => Object.hasOwn(TITLES, k)) : [], title: "" };
  S.title = S.mine.includes(was.title) ? was.title : "";
  const save = () => env.store("charity", JSON.stringify(S));
  const friends = new Map(); // what they have given
  let glow = 0; let bits = []; let notes = []; let money = []; let sky = 0; let bang = 0; let shells = []; let plane = null; let due = 0; let told = 0; let ran = 0;
  const all = (data) => { if (env.online()) env.send({ k: "gift", ...data }); };
  const points = (n) => { S.points += n; save(); env.changed(); };
  const HEART = ["#ff5a7a", "#ff8ac4", "#ffd0e0", "#fff"];
  const pop = (x, y, many, colours = HEART) => { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-30, 30), y: y + any(-20, 20), vx: any(-150, 150), vy: any(-210, -20), life: any(0.7, 1.7), colour: colours[i % colours.length], heart: i % 3 === 0 }); };

  function feed(n, from) { // notes fly to the slot of the big heart
    glow = Math.min(12, glow + 2 + Math.log10(n)); const [, hx, hy] = at("giveheart"); const many = env.calm() ? 0 : Math.min(60, Math.round(6 + Math.log10(n) ** 2 * 1.1));
    for (let i = 0; i < many; i += 1) notes.push({ x: from[0], y: from[1] - 40, t: -i * 0.03, to: [hx + any(-20, 20), hy - 228], up: any(60, 150), spin: any(0, 6) }); pop(hx, hy - 180, Math.round(20 + Math.log10(n) * 12)); env.play("chime", 0.8); if (n >= 1e5) env.play("treasure", 0.6);
  }
  function shoot(price, seed, own) {
    let s = seed % 2147483646 + 1; const dice = () => { s = s * 16807 % 2147483647; return s / 2147483647; }; const [, x, y] = at("cashcannon"); env.play("shootduck"); if (!env.calm()) for (let i = 0; i < 40; i += 1) bits.push({ x: x + 70, y: y - 110, vx: any(0, 240), vy: any(-240, -20), life: any(0.4, 1), colour: ["#92da8a", "#fff", "#ffd64a"][i % 3] });
    money = Array.from({ length: GIVING.notes }, (_, i) => ({ i, x: 120 + dice() * 1040, y: 450 + dice() * 400, at: 0.8 + dice() * 7, t: 0, worth: Math.round(price * GIVING.back), sway: dice() * 6 })); if (!own) env.tip("Money falls from the sky! Catch it!");
  }
  function news(data, from) {
    const mine = from === env.id(); const name = mine ? "You" : env.nameOf(from) || "A friend"; const here = env.me.place === "charity";
    if (!mine && Number.isFinite(data.sum) && data.sum >= 0) friends.set(from, Math.min(1e15, data.sum));
    if (Number.isSafeInteger(data.give) && data.give >= GIVING.sizes.g1 && data.give <= AMOUNT.most && here) { feed(data.give, mine ? [env.me.x, env.me.y] : [num(data.x, 1280) || 640, num(data.y, 900) || 520]); if (!mine) env.tip(name + " gives " + say(data.give) + " coins!"); }
    if (Object.values(FUNSHOPS.shoot).some((o) => o.price === data.shoot) && Number.isInteger(data.seed) && data.seed >= 0 && here) shoot(data.shoot, data.seed, mine);
    if (Number.isInteger(data.took)) money = money.filter((o) => o.i !== data.took);
    if ([10, 30, 60].includes(data.sky) && here) { sky = data.sky; bang = 0; }
    if (Number.isInteger(data.words) && FUNSHOPS.words["w" + data.words]) { plane = { t: 0, text: FUNSHOPS.words["w" + data.words].name.replace("NAME", env.nameOf(from) || "Somebody") }; env.play("engine", 0.5); }
    if ([180, 600].includes(data.meal) && here) { env.boost(data.meal); env.play("munch"); env.tip((mine ? "You invite everybody" : name + " invites everybody") + " to eat! Strong, fast and lucky for " + data.meal / 60 + " minutes."); const [, x, y] = at("feast"); pop(x, y - 70, 60, ["#ff8ad0", "#ffd64a", "#fff"]); }
  }
  const both = (data) => { news(data, env.id()); all(data); };

  // ---------- what you can do here ----------
  const fun = (kind, k) => { const { price } = FUNSHOPS[kind][k]; S.given += price; const n = Math.round(price / GIVING.half); points(n); return n; };
  const sizeOf = (n) => Object.keys(GIVING.sizes).filter((k) => GIVING.sizes[k] <= n).pop() || "g1";
  const worth = (n) => { const k = sizeOf(n); return Math.floor(n / GIVING.sizes[k] * GIVING.points[k]); }; // any amount, by the size it reaches
  const paid = {
    give(k) { const n = FUNSHOPS.give[k].price; const got = worth(n); S.given += n; points(got); both({ give: n, sum: S.given, x: Math.round(env.me.x), y: Math.round(env.me.y) }); env.xp(Math.min(3000, Math.sqrt(n) * 2)); env.tip("+" + say(got) + " prestige! " + pick(GIVING.thanks[sizeOf(n)])); },
    shoot(k) { fun("shoot", k); both({ shoot: FUNSHOPS.shoot[k].price, seed: Math.floor(Math.random() * 1e6), sum: S.given }); }, sky(k) { fun("sky", k); both({ sky: FUNSHOPS.sky[k].long, sum: S.given }); }, words(k) { fun("words", k); both({ words: Number(k[1]), sum: S.given }); }, meal(k) { fun("meal", k); both({ meal: FUNSHOPS.meal[k].long, sum: S.given }); },
  };
  const plus = (kind, k) => "+" + say(kind === "give" ? worth(FUNSHOPS.give[k].price) : FUNSHOPS[kind][k].price / GIVING.half) + " prestige. ";
  const note = { give: () => "You have given " + say(S.given) + " coins so far.", shoot: (k) => "Everybody can catch some: " + GIVING.notes + " notes of " + say(FUNSHOPS.shoot[k].price * GIVING.back) + " coins.", sky: () => "Fireworks for everybody here.", words: () => "A little plane pulls it over every outdoor map.", meal: (k) => "Everybody here gets strength, speed and double coins for " + FUNSHOPS.meal[k].long / 60 + " minutes." };
  const pics = { give: "world/normal/giveheart", shoot: "world/normal/cashcannon", sky: "world/normal/rocketcrate", words: "world/normal/skywriter", meal: "world/normal/feast" };
  const shops = Object.fromEntries(Object.keys(FUNSHOPS).map((kind) => ["gift_" + kind, { name: { give: "Donate", shoot: "Money cannon", sky: "Fireworks", words: "Sky writer", meal: "Feast" }[kind], get goods() { return kind !== "words" ? FUNSHOPS[kind] : Object.fromEntries(Object.entries(FUNSHOPS.words).map(([k, o]) => [k, { ...o, name: o.name.replace("NAME", env.nameOf(env.id()) || "Somebody") }])); }, icon: () => pics[kind], once: kind !== "give", noteOf: (k) => plus(kind, k) + note[kind](k), ask: kind === "give" ? { key: "own", set(n) { FUNSHOPS.give.own.price = n; } } : null, stop: (k) => (kind === "shoot" && money.length ? "Catch what is falling first!" : kind === "give" && FUNSHOPS.give[k].price < GIVING.sizes.g1 ? "The smallest gift is " + say(GIVING.sizes.g1) + " coins." : ""), buy: paid[kind] }]));
  const owns = (k) => S.mine.includes(k);
  const some = (crown) => Object.fromEntries(Object.entries(TITLES).filter(([, o]) => Boolean(o.crown) === crown));
  shops.titles = { name: "Titles", goods: some(false), pays: "prestige", short: "prestige points. Donate at the big heart!", has: owns, on: (k) => S.title === k, words: ["Wear it", "Take off"], put(k, on) { S.title = on ? k : ""; save(); }, icon: (k) => "lab/title_" + k, noteOf: (k) => (owns(k) ? "Yours. " : "") + "It shines under your name, and everybody can see it.", first: () => (TITLES[S.title] && !TITLES[S.title].crown ? S.title : Object.keys(TITLES).find((k) => !owns(k)) || "crown"),
    buy(k) { S.mine.push(k); S.title = k; save(); env.play("win"); env.tip("From now on you are: " + TITLES[k].name + "!"); pop(env.me.x, env.me.y - 60, 60, TITLES[k].colours); } };
  shops.crowntitles = { ...shops.titles, name: "Titles of the sea", goods: some(true), pays: "crown", short: "crown crystals. Win islands from Fort Paw!", first: () => (TITLES[S.title] && TITLES[S.title].crown ? S.title : Object.keys(TITLES).find((k) => TITLES[k].crown && !owns(k)) || "emperor") };
  function mirror(c, kind, key, t, w, h) {
    if (kind === "crowntitles") kind = "titles";
    c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, h); if (kind === "titles") { g.addColorStop(0, "#3a2a78"); g.addColorStop(1, "#8a5ac8"); } else { g.addColorStop(0, "#ffe6ee"); g.addColorStop(1, "#ff9ab8"); } c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 0.6); c.fillStyle = "rgba(255,255,255,.14)"; for (let i = 0; i < 10; i += 1) { const a = t * 0.2 + i * Math.PI / 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); c.lineTo(Math.cos(a + 0.24) * w, Math.sin(a + 0.24) * w); c.fill(); } c.restore();
    if (kind === "titles") { c.save(); c.translate(w / 2, 82); c.scale(2.6, 2.6); env.figure(c, 0, 0); c.restore(); c.font = "24px Havoc, sans-serif"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = "#2d1b3e"; const name = env.nameOf(env.id()) || "You"; c.strokeText(name, w / 2, 38); c.fillStyle = "#fff"; c.fillText(name, w / 2, 38); title(c, key, w / 2, 70, t, 26); return; }
    const what = kind.slice(5); const image = env.picture(pics[what]); if (!image.naturalWidth) return; const beat = what === "give" ? 1 + Math.max(0, Math.sin(t * 5)) * 0.03 : 1; const k = Math.min(1.5, w * 0.7 / image.naturalWidth, h * (what === "give" ? 0.92 : 0.72) / image.naturalHeight) * beat; c.drawImage(image, (w - image.naturalWidth * k) / 2, h - 8 - image.naturalHeight * k, image.naturalWidth * k, image.naturalHeight * k);
    if (what === "give") { const n = Math.log10(Math.max(1000, FUNSHOPS.give[key].price)) - 2; for (let i = 0; i < n * 7; i += 1) { const q = (t * 0.4 + i * 0.29) % 1; bill(c, (i % 2 ? 1 : 0) * w + (w / 2 - (i % 2 ? w : 0)) * q, h * (0.9 - Math.sin(q * 2.2) * 0.62) + (i % 5) * 8, i + t * 3, 1.1 - q * 0.5); } }
    if (what === "shoot") for (let i = 0; i < 16; i += 1) { const q = (t * 0.35 + i * 0.19) % 1; bill(c, (i * 83) % w, q * h, i + t * 2, 1); } if (what === "sky") for (let i = 0; i < 3; i += 1) env.fire(c, w * (0.2 + i * 0.3), h * 0.25, { t: (t * 0.8 + i * 0.6) % 1.8, hue: i, size: 60 }); if (what === "words") { c.font = "26px Havoc, monospace"; c.textAlign = "center"; c.fillStyle = "#8a2a58"; c.fillText(shops[kind].goods[key].name, w / 2, 34); }
  }
  function dripSwitch() { if (!S.drip && env.coins() < GIVING.minute) return env.tip("This gives " + say(GIVING.minute) + " coins a minute. You need a bit more."); S.drip = !S.drip; due = 0; save(); const [, x, y] = at("heartwell"); if (S.drip) pop(x, y - 80, 50); env.play(S.drip ? "chime" : "splash", 0.6); env.tip(S.drip ? "Hearts follow you now! You give " + say(GIVING.minute) + " coins a minute, for 2 prestige points. Come back to stop it." : "The gift that never stops has stopped. Thank you!"); }

  function step(dt) {
    if (S.drip && (due += dt) >= 6) { due -= 6; const n = GIVING.minute / 10; if (env.money(-n)) { S.given += n; ran += 1; if (ran % 5 === 0) points(1); } else { S.drip = false; save(); env.tip("No coins left: your steady gift has stopped."); } }
    if (plane && (plane.t += dt) > 14) plane = null;
    if (env.me.place !== "charity") { notes = []; money = []; sky = 0; shells = []; bits = []; told = 0; glow = 0; return; }
    if (env.online() && (told -= dt) <= 0) { told = 6; all({ sum: S.given }); }
    glow = Math.max(0, glow - dt * 1.2);
    notes.forEach((o) => { o.t += dt * 1.4; }); notes = notes.filter((o) => o.t < 1);
    if (sky > 0) { sky -= dt; if ((bang -= dt) <= 0) { bang = any(0.2, 0.5); shells.push({ x: any(-1, 1), y: any(0.08, 0.4), t: 0, hue: Math.floor(any(0, 4)), size: any(60, 130) }); if (Math.random() < 0.5) env.play("firework", 0.2); } }
    shells.forEach((o) => { o.t += dt; }); shells = shells.filter((o) => o.t < 1.8);
    if (!env.calm() && Math.random() < dt * (1.5 + glow * 1.5)) { const [, x, y] = at("giveheart"); bits.push({ x: x + any(-110, 110), y: y - any(120, 260), vx: any(-14, 14), vy: any(-60, -30), life: any(1, 2), colour: HEART[Math.floor(any(0, 4))], heart: true, light: true }); }
    money.forEach((o) => { o.t += dt; if (o.t < o.at + 1.6 || o.gone) return; if (Math.hypot(env.me.x - o.x, (env.me.y - o.y) * 1.2) < 40) { o.gone = true; env.money(o.worth); env.play("coin", 0.7); pop(o.x, o.y - 10, 8, ["#92da8a", "#ffd64a"]); all({ took: o.i }); } else if (o.t > o.at + 14) o.gone = true; }); money = money.filter((o) => !o.gone);
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.light) p.vy += 170 * dt; }); bits = bits.filter((p) => p.life > 0);
  }

  // ---------- drawing ----------
  function heart(c, x, y, r) { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); c.fill(); }
  function bill(c, x, y, spin, size = 1) { c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(Math.sin(spin) * 0.6); c.scale(size, size * (0.55 + 0.45 * Math.abs(Math.cos(spin * 0.8)))); c.fillStyle = "#2d1b3e"; c.fillRect(-12, -8, 24, 16); c.fillStyle = "#92da8a"; c.fillRect(-10, -6, 20, 12); c.fillStyle = "#dcfac4"; c.fillRect(-8, -4, 16, 8); c.fillStyle = "#54ac64"; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); c.restore(); }
  function under(c, t) { const [, x, y] = at("giveheart"); const g = c.createRadialGradient(x, y - 150, 20, x, y - 150, 210 + glow * 8); g.addColorStop(0, "rgba(255,240,180," + (0.5 + Math.min(0.4, glow / 20) + Math.sin(t * 3) * 0.05) + ")"); g.addColorStop(1, "rgba(255,170,200,0)"); c.fillStyle = g; c.fillRect(x - 320, y - 460, 640, 620); money.forEach((o) => { if (o.t > o.at - 1) { c.fillStyle = "rgba(60,20,50,.28)"; c.beginPath(); c.ellipse(o.x, o.y + 3, 12, 4, 0, 0, 7); c.fill(); } }); }
  function things(list, c, me, t) {
    const [, wx, wy] = at("heartwell"); list.push({ y: wy + 0.2, draw() { const many = S.drip ? 9 : 3; for (let i = 0; i < many; i += 1) { const k = (t * 0.4 + i / many) % 1; c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = HEART[i % 3]; heart(c, wx + Math.sin(i * 2.6 + t) * 24, wy - 78 - k * 60, 5 + (i % 3) * 2); } c.globalAlpha = 1; } });
    const [, nx, ny] = at("donorboard"); list.push({ y: ny + 0.2, draw() { const rows = [[env.nameOf(env.id()) || "You", S.given], ...[...friends.entries()].filter(([id]) => env.nameOf(id)).map(([id, n]) => [env.nameOf(id), n])].sort((a, b) => b[1] - a[1]).slice(0, 4); const tall = 14 + rows.length * 14; const top = ny - 122 - tall; c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(nx - 80, top, 160, tall, 8); c.fill(); c.font = "12px Havoc, monospace"; rows.forEach(([name, n], i) => { c.fillStyle = i ? "#ffe0ec" : "#ffd64a"; c.textAlign = "left"; c.fillText((i + 1) + " " + name.slice(0, 11), nx - 72, top + 18 + i * 14); c.textAlign = "right"; c.fillText(n >= 1e6 ? Math.round(n / 1e5) / 10 + "M" : n >= 1000 ? Math.round(n / 1000) + "K" : say(n), nx + 72, top + 18 + i * 14); }); } });
  }
  function over(c, t, view) {
    notes.forEach((o) => { if (o.t < 0) return; const k = o.t; bill(c, o.x + (o.to[0] - o.x) * k, o.y + (o.to[1] - o.y) * k - Math.sin(k * Math.PI) * o.up, o.spin + k * 9, 1 - k * 0.4); });
    money.forEach((o) => { if (o.t < o.at) return; const k = Math.min(1, (o.t - o.at) / 1.6); if (o.t > o.at + 12 && Math.floor(t * 8) % 2) return; bill(c, o.x + Math.sin(o.sway + k * 7) * 26 * (1 - k), o.y - 10 - (1 - k) * 420 - (k >= 1 ? Math.abs(Math.sin(t * 3 + o.sway)) * 4 : 0), o.sway + (k < 1 ? t * 5 : 0), 1.15); });
    bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 2); c.fillStyle = p.colour; if (p.heart) heart(c, p.x, p.y, 6); else c.fillRect(Math.round(p.x), Math.round(p.y), 4, 4); }); c.globalAlpha = 1;
    shells.forEach((o) => env.fire(c, view.x + view.w * (0.5 + o.x * 0.42), view.y + view.h * o.y, o));
  }
  function banner(c, view, t) { // the plane, over every outdoor map
    if (!plane) return; c.font = "20px Havoc, monospace"; const long = c.measureText(plane.text).width + 30; const image = env.picture("world/normal/skywriter"); const x = view.x - 90 + (view.w + long + 260) * plane.t / 14; const y = view.y + Math.max(74, view.h * 0.2) + Math.sin(t * 2) * 5;
    c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 60, y); c.lineTo(x - 90, y); c.stroke(); c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - 92 - long, y - 17, long + 4, 34, 6); c.fill(); c.fillStyle = "#ffd0e0"; c.beginPath(); c.roundRect(x - 90 - long, y - 15, long, 30, 5); c.fill(); c.fillStyle = "#2d1b3e"; c.textAlign = "center"; c.fillText(plane.text, x - 90 - long / 2, y + 7); if (image.naturalWidth) c.drawImage(image, 0, 0, image.naturalWidth, 78, x - 68, y - 44, image.naturalWidth, 78);
  }
  function aura(c, x, y, t) { for (let i = 0; i < 6; i += 1) { const k = (t * 0.45 + i / 6) % 1; const a = i * 2.4 + t * 0.6; c.globalAlpha = Math.sin(k * Math.PI) * 0.95; c.fillStyle = "#2d1b3e"; heart(c, x + Math.cos(a) * 27, y - 6 - k * 58, 7); c.fillStyle = HEART[i % 3]; heart(c, x + Math.cos(a) * 27, y - 6 - k * 58, 5); } c.globalAlpha = 1; }
  function title(c, key, x, y, t, size) { // shiny words; y is the line the letters stand on
    const o = TITLES[key]; if (!o) return; c.font = size + "px Havoc, sans-serif"; c.textAlign = "center"; c.lineJoin = "round"; const words = o.star ? "\u2605 " + o.name + " \u2605" : o.name; c.lineWidth = Math.max(3, size * 0.26); c.strokeStyle = "#2d1b3e"; c.strokeText(words, x, y);
    if (o.colours.length < 3) { const g = c.createLinearGradient(0, y - size * 0.75, 0, y); o.colours.forEach((colour, i) => g.addColorStop(i, colour)); c.fillStyle = g; } else { const half = c.measureText(words).width / 2 + 2; const move = env.calm() ? 0 : (t * 0.35) % 1; const g = c.createLinearGradient(x - half, 0, x + half, 0); const n = o.colours.length; for (let i = 0; i <= 12; i += 1) { const q = ((i / 12 - move + 1) % 1) * n; const a = o.colours[Math.floor(q) % n]; g.addColorStop(i / 12, a); } c.fillStyle = g; } c.fillText(words, x, y);
  }
  return { step, receive: news, shops, mirror, under, things, over, banner, aura, title, dripSwitch, open: (what) => env.shop("gift_" + what), titles: () => env.shop("titles"), spend(n) { S.points -= n; save(); env.changed(); }, get points() { return S.points; }, get worn() { return S.title; }, get drip() { return S.drip; }, get state() { return S; }, get falling() { return money; }, left: (id) => friends.delete(id) };
}
