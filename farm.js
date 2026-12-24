// Sunny farm: buy land, raise animals, sell them, or hire helpers and let the farm earn by itself.
const LIVESTOCK = { // gap: seconds between two meals. meals: until it is grown up. feed: what a meal costs
  chicken: { name: "Chicken", baby: "Chicken egg", price: 30, sell: 95, meals: 2, gap: 30, feed: 2, wide: 20, egg: true },
  duck: { name: "Duck", baby: "Duck egg", price: 50, sell: 160, meals: 2, gap: 40, feed: 3, wide: 22, egg: true },
  pig: { name: "Pig", baby: "Piglet", price: 120, sell: 330, meals: 3, gap: 50, feed: 6, wide: 32 },
  cow: { name: "Cow", baby: "Calf", price: 300, sell: 750, meals: 3, gap: 70, feed: 10, wide: 42 },
};
const FARM = {
  land: [1500, 3000, 5000, 8000, 12000, 18000], room: 10, // animals on one field at the start
  more: [2500, 6000, 12000], extra: 5, // what the next bigger fences cost, and the room they add
  breed: 60, // seconds until two grown animals of a kind have a baby
  share: 0.6, // what you keep of the profit when Bramble runs the farm
  away: 4 * 3600, slow: 0.25, // while you are away the farm runs on for up to 4 hours, at a quarter of the speed
};
const FARMHANDS = { feeder: { name: "Biscuit", price: 1500, how: "Feeds every animal the moment it is hungry" }, boss: { name: "Bramble", price: 5000, how: "Does everything: feeds, buys new babies, and sells alive or as meat, whichever pays more that day. You keep 60% of the profit" },
  clover: { name: "Clover the goat", price: 1200, how: "Farming pet. Brings food to a hungry animal every few seconds, for free, while you play" } };
const MEATS = { chicken: "Drumsticks", duck: "Duck legs", pig: "Ham", cow: "Steak" };

Object.assign(FARMHANDS, CREW.farm);

function makeFarm(env) {
  const KINDS = Object.keys(LIVESTOCK);
  const any = (a, b) => a + Math.random() * (b - a);
  const plots = WORLD.places.farm.plots;
  const pics = {};
  const pic = (name) => { if (!pics[name]) { pics[name] = new Image(); pics[name].src = "art/" + name + ".png"; } return pics[name]; };
  const ok = (image) => image.complete && image.naturalWidth > 0;
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);

  // ---------- what you own ----------
  function read() {
    let was = {};
    try { was = JSON.parse(env.store("farm") || "{}") || {}; } catch (e) {}
    const list = Array.isArray(was.pens) ? was.pens : [];
    return {
      room: FARM.land.map((_, i) => Math.floor(num(was.room && was.room[i], FARM.more.length))), // how often the fences grew
      land: FARM.land.map((_, i) => Boolean(Array.isArray(was.land) && was.land[i])),
      pens: FARM.land.map((_, i) => (Array.isArray(list[i]) ? list[i] : []).filter((a) => Array.isArray(a) && Object.hasOwn(LIVESTOCK, a[0])).slice(0, FARM.room + FARM.extra * FARM.more.length).map(([k, m, w]) => born(i, k, Math.floor(num(m, LIVESTOCK[k].meals)), num(w, LIVESTOCK[k].gap)))),
      meat: Object.fromEntries(KINDS.map((k) => [k, Math.floor(num(was.meat && was.meat[k], 9999))])),
      help: Object.fromEntries(Object.keys(FARMHANDS).map((key) => [key, Math.floor(num(was.help && was.help[key], 2))])), // 0 not hired, 1 resting, 2 working
      at: num(was.at, Date.now()) || Date.now(),
    };
  }
  function born(i, k, m = 0, w = 0) {
    const [x, y, wide, high] = plots[i];
    const at = [x + any(-wide / 2 + 50, wide / 2 - 50), y + any(50, high - 24)];
    return { k, m, w, wait: 0, x: at[0], y: at[1], tx: at[0], ty: at[1], rest: any(0, 3), face: Math.random() < 0.5 ? 1 : -1, eat: 0, hop: 0 };
  }
  const S = read();
  const crew = makeCrew("farm", () => S.help, [330, 1180, 350, 384]);
  const fair = (k) => Math.round(LIVESTOCK[k].sell * (1 + crew.sum("more") + WEATHER.boost("herd", "coin"))); // what a grown animal brings
  const lucky = () => (Math.random() < crew.sum("gold") ? 4 : 1);
  let dirty = 0; let news = 0; let pen = 0; let selling = null; // the field and the animal you are dealing with
  let puffs = [];
  const save = () => { dirty = 0; S.at = Date.now(); env.store("farm", JSON.stringify({ land: S.land.map(Number), room: S.room, pens: S.pens.map((list) => list.map((a) => [a.k, a.m, Math.round(a.w)])), meat: S.meat, help: S.help, at: S.at })); };
  const roomIn = (i) => FARM.room + S.room[i] * FARM.extra;
  const grown = (a) => a.m >= LIVESTOCK[a.k].meals;
  const age = (a) => (grown(a) ? 2 : a.m >= LIVESTOCK[a.k].meals / 2 ? 1 : 0);
  const hungry = (a) => !grown(a) && a.w <= 0;
  const helped = () => S.help.feeder === 2 || S.help.boss === 2;
  const isEgg = (a) => LIVESTOCK[a.k].egg && age(a) === 0;

  const farmDay = () => Math.floor((Date.now() + SKY.shift) / SKY.DAY);
  const today = (k) => { const v = Math.sin((farmDay() * 7 + KINDS.indexOf(k)) * 78.233) * 43758.5453; return Math.round(fair(k) * (0.9 + (v - Math.floor(v)) * 0.6)); };
  const best = (k) => Math.max(fair(k), today(k)); // alive or as meat: Bramble takes what pays more today

  // ---------- time passes ----------
  // money(n) gives or takes coins and says if that was possible.
  function pass(list, i, dt, money, seen) {
    const quick = 1 + crew.sum("speed") + WEATHER.boost("herd", "fast"); const lazy = helped(); let sold = 0; let last = null; // one number for all that were sold together
    for (const a of [...list]) {
      const kind = LIVESTOCK[a.k];
      if (a.w > 0) {
        a.w -= dt * quick;
        if (a.w <= 0) { a.w = 0; const was = age(a); a.m += 1; a.wait = 0; if (seen && age(a) !== was) { a.hop = 0.5; puff(a.x, a.y - 14, "#ffd64a", 10); env.play(age(a) === 2 ? "perfect" : "chime", 0.5); } }
      } else if (!grown(a)) {
        a.wait += dt;
        if (lazy && a.wait > 2 && money(-kind.feed)) { a.w = kind.gap * any(0.94, 1.06); a.wait = 0; if (seen) { a.eat = 1.4; walkTo(a); } }
      } else {
        a.wait += dt;
        if (S.help.boss === 2 && a.wait > 5) { // sold, and a new baby in its place
          const luck = lucky(); const win = Math.round((best(a.k) * luck - kind.price) * (FARM.share + crew.sum("share")));
          if (seen && luck > 1) puff(a.x, a.y - 20, "#ffd64a", 30);
          money(win);
          Object.assign(a, { m: 0, w: 0, wait: 0 });
          sold += win; last = a;
          if (seen && inView(a)) { if (today(a.k) > fair(a.k)) puffs.push({ image: "farm/food_" + a.k, x: a.x + 34, y: a.y - 44, life: 1.4 }); puff(a.x, a.y - 14, "#fff", 12); boss.tx = a.x + 30; boss.ty = a.y; }
        }
      }
    }
    if (seen && last) puffs.push({ text: "+" + sold.toLocaleString("en"), x: last.x, y: last.y - 40, life: 1.4 });
    // two grown ones have a baby
    if (S.help.boss !== 2 && list.length < roomIn(i)) KINDS.forEach((k) => {
      const two = list.filter((a) => a.k === k && grown(a) && a.wait > FARM.breed);
      if (two.length < 2 || list.length >= roomIn(i)) return;
      two.forEach((a) => { a.wait = 0; a.hop = 0.5; if (seen) puff(a.x, a.y - 26, "#ff7aa8", 6); });
      const baby = born(i, k);
      baby.x = baby.tx = (two[0].x + two[1].x) / 2; baby.y = baby.ty = Math.min(plots[i][1] + plots[i][3] - 22, (two[0].y + two[1].y) / 2 + 10);
      list.push(baby);
      if (seen) { env.tip("A new " + LIVESTOCK[k].baby.toLowerCase() + "!"); env.play("win", 0.5); }
    });
  }
  function catchUp() { // what happened while the game was closed
    const gone = Math.min(FARM.away, Math.max(0, (Date.now() - S.at) / 1000)) * FARM.slow;
    if (gone < 10) return;
    let sum = 0;
    const purse = env.coins();
    const money = (n) => { if (purse + sum + n < 0) return false; sum += n; return true; };
    WEATHER.quiet = true; for (let t = 0; t < gone; t += 5) S.pens.forEach((list, i) => pass(list, i, 5, money, false)); WEATHER.quiet = false;
    if (sum) env.money(sum);
    if (sum > 0) news = sum;
    save();
  }
  catchUp();
  let ledger = 0; let snack = 2; let purse = 0; let settle = 0; // a big herd is paid in one go, twice a second
  function step(dt, here, me) {
    if (dt <= 0) return;
    const money = (n) => { if (n < 0 && env.coins() + purse + n < 0) return false; purse += n; return true; };
    S.pens.forEach((list, i) => pass(list, i, dt, money, here));
    if ((settle -= dt) <= 0) { settle = 0.5; if (purse) { const n = purse; purse = 0; if (env.money(n)) ledger += n; dirty += 0.12; } }
    if (S.help.clover === 2 && (snack -= dt) <= 0) { // the goat brings a snack
      snack = 3.5;
      const a = S.pens.flat().filter(hungry).sort((p, q) => q.wait - p.wait)[0];
      if (a) { a.w = LIVESTOCK[a.k].gap; a.wait = 0; a.eat = 1.4; a.hop = 0.35; clover.tx = a.x + 30; clover.ty = a.y + 3; if (here) puff(a.x, a.y - 20, "#8af07a", 7); }
    }
    dirty += dt / 15;
    if (dirty > 1) save();
    if (news && here) { env.tip("While you were away your farm earned " + news.toLocaleString("en") + " coins."); news = 0; }
    if (!here) return;
    S.pens.forEach((list, i) => {
      const [x, y, wide, high] = plots[i];
      list.forEach((a) => {
        a.eat = Math.max(0, a.eat - dt); a.hop = Math.max(0, a.hop - dt);
        if (a.eat > 0 || isEgg(a)) { a.moving = false; return; }
        if (me && (hungry(a) || grown(a)) && Math.hypot(a.x - me.x, a.y - me.y) < 90) { a.moving = false; a.face = me.x < a.x ? -1 : 1; return; } // it waits for you
        const dx = a.tx - a.x; const dy = a.ty - a.y; const far = Math.hypot(dx, dy);
        a.moving = far > 2;
        if (a.moving) { const v = (hungry(a) ? 30 : 17) * dt / far; a.x += dx * Math.min(1, v); a.y += dy * Math.min(1, v); if (Math.abs(dx) > 1) a.face = Math.sign(dx); } else if ((a.rest -= dt) <= 0) { a.rest = any(1, 5); const m = LIVESTOCK[a.k].wide; a.tx = x + any(-wide / 2 + m + 8, wide / 2 - m - 8); a.ty = y + any(40, high - 22); }
      });
    });
    S.pens.forEach((list, i) => { // nobody stands on top of somebody else
      const [x, y, wide, high] = plots[i];
      for (let p = 0; p < list.length; p += 1) for (let q = p + 1; q < list.length; q += 1) {
        const a = list[p]; const b = list[q]; const dx = a.x - b.x; const dy = (a.y - b.y) * 1.7; const far = Math.hypot(dx, dy) || 1; const need = LIVESTOCK[a.k].wide + LIVESTOCK[b.k].wide;
        if (far >= need) continue;
        const v = Math.min(1, dt * 3) * (need - far) / far * 0.5; const ux = (dx || 0.5) * v; const uy = (dy || 0.5) * v * 0.6;
        a.x += ux; a.tx += ux; a.y += uy; a.ty += uy; b.x -= ux; b.tx -= ux; b.y -= uy; b.ty -= uy;
      }
      list.forEach((a) => { const m = LIVESTOCK[a.k].wide + 6; const cx = (v) => Math.max(x - wide / 2 + m, Math.min(x + wide / 2 - m, v)); const cy = (v) => Math.max(y + 34, Math.min(y + high - 18, v)); a.x = cx(a.x); a.tx = cx(a.tx); a.y = cy(a.y); a.ty = cy(a.ty); });
    });
    crew.step(dt);
    [feeder, boss, clover].forEach((o) => { const dx = o.tx - o.x; const dy = o.ty - o.y; const far = Math.hypot(dx, dy); o.moving = far > 3; if (o.moving) { const v = Math.min(1, 95 * dt / far); o.x += dx * v; o.y += dy * v; if (Math.abs(dx) > 1) o.face = Math.sign(dx); } });
    puffs.forEach((p) => { p.life -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || -22) * dt; if (p.vy !== undefined) p.vy += 90 * dt; });
    puffs = puffs.filter((p) => p.life > 0);
  }
  const feeder = { x: 540, y: 366, tx: 540, ty: 366, face: 1 }; const boss = { x: 620, y: 366, tx: 620, ty: 366, face: -1 }; const clover = { x: 700, y: 366, tx: 700, ty: 366, face: 1 };
  function walkTo(a) { const o = S.help.feeder === 2 ? feeder : boss; o.tx = a.x - 34; o.ty = a.y + 2; }
  let sight = null; const inView = (a) => !sight || (a.x > sight.x - 70 && a.x < sight.x + sight.w + 70 && a.y > sight.y - 20 && a.y < sight.y + sight.h + 110); // what is on the screen
  function puff(x, y, colour, many) { if (env.calm() || puffs.length > 220 || !inView({ x, y })) return; for (let i = 0; i < many; i += 1) puffs.push({ x, y, vx: any(-40, 40), vy: any(-60, -10), colour, life: any(0.4, 0.8) }); }

  // ---------- what you can do ----------
  function near(me) { // the closest animal that wants something
    let best = null; let low = 52;
    S.pens.forEach((list) => list.forEach((a) => { if (!hungry(a) && !grown(a)) return; const far = Math.hypot(Math.max(0, Math.abs(a.x - me.x) - LIVESTOCK[a.k].wide * 0.5), (a.y - me.y) * 1.2); if (far < low) { low = far; best = a; } }));
    return best;
  }
  function verb(me) { const a = near(me); return !a ? "" : grown(a) ? "Sell" : isEgg(a) ? "Warm" : "Feed"; }
  function use(me) {
    const a = near(me);
    if (!a) return;
    if (grown(a)) { selling = a; env.shop("herd"); return; }
    if (!isEgg(a) && !env.money(-LIVESTOCK[a.k].feed)) { env.tip("You need " + LIVESTOCK[a.k].feed + " coins for the food."); return; }
    a.w = LIVESTOCK[a.k].gap; a.eat = 1.4; a.wait = 0; a.hop = 0.35;
    me.act = 0.5;
    puff(a.x, a.y - 24, isEgg(a) ? "#ff7aa8" : "#ffd64a", 9);
    env.play(isEgg(a) ? "chime" : "crunch", 0.7);
    dirty = 1.1;
  }
  function gone(a) { S.pens.forEach((list) => { const i = list.indexOf(a); if (i >= 0) list.splice(i, 1); }); selling = null; save(); }
  function plot(i) {
    pen = i;
    if (!S.land[i]) return env.shop("land");
    env.shop("babies", S.pens[i].length >= roomIn(i) && S.room[i] < FARM.more.length ? "room" : "");
  }

  // The farm's shops use the same window as all the others.
  const shops = {
    land: { name: "Land", get goods() { return { field: { name: "Field " + (pen + 1), price: FARM.land[pen] } }; }, noteOf: () => "Room for " + FARM.room + " animals, and you can make it bigger later. It is yours forever.", once: true,
      buy() { S.land[pen] = true; save(); env.play("win", 0.8); env.tip("The field is yours! Now buy some animals at the sign."); const [x, y, , h] = plots[pen]; puff(x, y + h / 2, "#ffd64a", 40); } },
    babies: { name: "Animals", get goods() { return Object.fromEntries([...KINDS.map((k) => [k, { name: LIVESTOCK[k].baby, price: LIVESTOCK[k].price }]), ["room", { name: "Bigger field", price: FARM.more[Math.min(S.room[pen], FARM.more.length - 1)] }]]); }, icon: (k) => (k === "room" ? "world/" + env.theme() + "/fence_back" : "farm/" + k + "00"),
      noteOf: (k) => (k === "room" ? "Room for " + FARM.extra + " more animals on this field. Now: " + S.pens[pen].length + " of " + roomIn(pen) + "." : LIVESTOCK[k].meals + " meals, about " + Math.round(LIVESTOCK[k].meals * LIVESTOCK[k].gap / 60) + " minutes. Sells for " + fair(k) + ". Here: " + S.pens[pen].length + " of " + roomIn(pen) + "."),
      stop: (k) => (k === "room" ? (S.room[pen] >= FARM.more.length ? "This field is as big as it gets." : "") : S.pens[pen].length >= roomIn(pen) ? "This field is full: " + roomIn(pen) + " animals." + (S.room[pen] < FARM.more.length ? " Make it bigger!" : "") : ""),
      buy(k) {
        if (k === "room") { S.room[pen] += 1; save(); env.play("win", 0.8); env.tip("Room for " + roomIn(pen) + " animals now!"); return; }
        S.pens[pen].push(born(pen, k)); save(); env.play("pick", 0.8); } },
    herd: { name: "Grown up!", get goods() { const k = selling ? selling.k : "chicken"; return { alive: { name: LIVESTOCK[k].name, gives: fair(k) }, meat: { name: MEATS[k], gives: 1, what: "farm/food_" + k } }; }, once: true,
      icon: (key) => (key === "alive" ? "farm/" + (selling ? selling.k : "chicken") + "20" : "farm/food_" + (selling ? selling.k : "chicken")),
      noteOf: (key) => (key === "alive" ? "Goes to a good home." : "The market pays " + today(selling ? selling.k : "chicken") + " today. The price changes every day."),
      buy(key) {
        const a = selling; if (!a) return;
        if (key === "alive") { const luck = lucky(); const many = fair(a.k) * luck; env.money(many); env.play(luck > 1 ? "win" : "coin", 1); if (luck > 1) { env.tip("Lucky! It sold for 4 times as much."); puff(a.x, a.y - 20, "#ffd64a", 30); } puffs.push({ text: "+" + many, x: a.x, y: a.y - 40, life: 1.4 }); } else { S.meat[a.k] += lucky(); env.play("pop", 0.6); puffs.push({ image: "farm/food_" + a.k, x: a.x, y: a.y - 30, life: 1.4 }); }
        puff(a.x, a.y - 16, "#fff", 18);
        gone(a);
      } },
    market: { name: "Market", get goods() { return Object.fromEntries(KINDS.map((k) => [k, { name: MEATS[k] + " \u00d7 " + S.meat[k], gives: S.meat[k] * today(k) }])); }, icon: (k) => "farm/food_" + k,
      noteOf: (k) => "Today: " + today(k) + " each. The price changes every day.",
      stop: (k) => (S.meat[k] ? "" : "You have none of these."),
      buy(k) { env.money(S.meat[k] * today(k)); S.meat[k] = 0; save(); env.play("treasure", 0.6); } },
    hands: { name: "Helpers", goods: FARMHANDS, icon: (key) => "farm/" + key + "0", noteOf: (key) => FARMHANDS[key].how + ".", words: ["Start work", "Take a break"],
      has: (key) => S.help[key] > 0, on: (key) => S.help[key] === 2, put(key, yes) { S.help[key] = yes ? 2 : 1; save(); },
      buy(key) { S.help[key] = 2; save(); env.play("win", 0.8); env.tip(FARMHANDS[key].name + " starts right away!"); } },
  };
  function mirror(c, kind, key, t, w, h) { // the big picture in the shop
    const bob = Math.floor(t * 2.4) % 2;
    const show = (name, k, x = w / 2, base = h * 0.86) => { const image = pic(name); if (!ok(image)) return; c.fillStyle = "rgba(10,6,30,.35)"; c.beginPath(); c.ellipse(x, base, image.naturalWidth * k * 0.42, 9, 0, 0, 7); c.fill(); c.drawImage(image, x - image.naturalWidth * k / 2, base - image.naturalHeight * k, image.naturalWidth * k, image.naturalHeight * k); };
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (kind === "land") {
      c.fillStyle = "#8ed46c"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i += 1) { c.fillStyle = i % 2 ? "#9ade74" : "#88cc66"; c.fillRect(i * w / 9, 0, w / 9, h); }
      const image = pic("world/" + env.theme() + "/fence_back"); if (ok(image)) { c.drawImage(image, 8, 14, w - 16, 66); c.drawImage(image, 8, h - 70, w - 16, 66); }
      show("farm/cow2" + bob, 1.5, w * 0.3, h * 0.72); show("farm/pig1" + bob, 1.6, w * 0.6, h * 0.8); show("farm/chicken2" + bob, 1.8, w * 0.82, h * 0.7);
    } else if (kind === "babies" && key === "room") { c.fillStyle = "#8ed46c"; c.fillRect(0, 0, w, h); const image = pic("world/" + env.theme() + "/fence_back"); if (ok(image)) c.drawImage(image, 8, h * 0.3, w - 16, 90); text(c, "+" + FARM.extra, w / 2, h * 0.32, 60, "#ffd64a"); } else if (kind === "babies") { [0, 1, 2].forEach((n) => show("farm/" + key + n + bob, key === "cow" ? 1.5 : key === "pig" ? 1.9 : 2.6, w * [0.15, 0.42, 0.76][n])); } else if (kind === "herd") { const k = selling ? selling.k : "chicken"; if (key === "alive") show("farm/" + k + "2" + bob, 2.6); else show("farm/food_" + k, 6, w / 2, h * 0.84); } else if (kind === "market") show("farm/food_" + key, 6, w / 2, h * 0.84); else show("farm/" + key + bob, 3, w / 2, h * 0.94);
  }

  // ---------- drawing ----------
  const text = (c, words, x, y, size, colour = "#fff") => { c.font = size + "px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "#2d1b3e"; c.strokeText(words, x, y); c.fillStyle = colour; c.fillText(words, x, y); };
  function under(c, t) { // land that isn't yours yet is overgrown
    plots.forEach(([x, y, w, h], i) => {
      if (S.land[i]) return;
      c.fillStyle = "rgba(38,74,58,.42)"; c.fillRect(x - w / 2, y, w, h);
      for (let n = 0; n < 46; n += 1) {
        const r = Math.abs(Math.sin((i * 50 + n) * 12.9898) * 43758.5453) % 1; const q = Math.abs(Math.sin((i * 50 + n) * 78.233) * 12543.853) % 1;
        const px = Math.round(x - w / 2 + 14 + r * (w - 28)); const py = Math.round(y + 18 + q * (h - 28)); const tall = 9 + (n * 7) % 10; const lean = Math.round(Math.sin(t * 1.4 + n) * 1.4);
        c.fillStyle = "#1f4a40"; c.fillRect(px - 5, py - 1, 11, 3);
        [[-3, 0.7], [0, 1], [3, 0.75]].forEach(([dx, k], j) => { c.fillStyle = ["#2f7050", "#4c9a5c", "#3a8456"][j]; c.fillRect(px + dx, py - Math.round(tall * k), 2, Math.round(tall * k)); c.fillRect(px + dx + lean, py - Math.round(tall * k) - 3, 2, 3); });
        if (n % 9 === 0) { c.fillStyle = ["#ffd64a", "#ff9ad0", "#fff"][n % 3]; c.fillRect(px + lean - 1, py - tall - 6, 4, 4); }
      }
    });
  }
  function things(list, c, me, t) {
    plots.forEach(([x, y, , h], i) => list.push({ y: y + h + 14.5, draw() { // what the sign says
      const sx = x - 58; const sy = y + h + 14 - 42;
      c.textAlign = "center"; c.fillStyle = "#4a2a3a"; c.font = "13px Havoc, monospace";
      if (!S.land[i]) { c.fillText("FOR", sx, sy - 1); c.fillText("SALE", sx, sy + 11); return; }
      c.fillText(S.pens[i].length + "/" + roomIn(i), sx, sy + 5);
    } }));
    S.pens.forEach((herd) => herd.forEach((a) => inView(a) && list.push({ y: a.y, draw: () => paint(c, a, me, t) })));
    [["feeder", feeder], ["boss", boss], ["clover", clover]].forEach(([name, o]) => { if (S.help[name]) list.push({ y: o.y, draw() {
      const image = pic("farm/" + name + (o.moving ? Math.floor(t * 7) % 2 : Math.floor(t * 1.6) % 2)); if (!ok(image)) return;
      shadow(c, o.x, o.y, 17); c.save(); c.translate(Math.round(o.x), Math.round(o.y)); c.scale(o.face, 1); c.drawImage(image, -Math.round(image.naturalWidth / 2), 1 - image.naturalHeight); c.restore();
      text(c, S.help[name] === 1 ? "z z z" : FARMHANDS[name].name.split(" ")[0], o.x, o.y - image.naturalHeight - 6, 13);
    } }); });
    crew.things(list, c, t, text);
    if (puffs.length) list.push({ y: 1e6, draw() { puffs.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 2); if (p.text) text(c, p.text, p.x, p.y, 18, "#ffd64a"); else if (p.image) { if (ok(pic(p.image))) c.drawImage(pic(p.image), p.x - 16, p.y - 16); } else { c.fillStyle = p.colour; c.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); } c.globalAlpha = 1; }); } });
  }
  const shadow = (c, x, y, r) => { c.fillStyle = "rgba(43,28,80,.28)"; c.beginPath(); c.ellipse(x, y - 1, r, r * 0.28, 0, 0, 7); c.fill(); };
  function paint(c, a, me, t) {
    const stage = age(a);
    const image = pic("farm/" + a.k + stage + (a.moving ? Math.floor(t * 6 + a.rest) % 2 : a.eat > 0 ? Math.floor(t * 8) % 2 : Math.floor(t * 1.3 + a.x) % 2));
    if (!ok(image)) return;
    const [w, h] = [image.naturalWidth, image.naturalHeight];
    const x = Math.round(a.x); const y = Math.round(a.y); const up = a.hop > 0 ? Math.round(Math.sin(a.hop / 0.5 * Math.PI) * 12) : 0;
    shadow(c, x, y, w * 0.36);
    c.save(); c.translate(x, y - up); c.scale(a.face, 1); c.drawImage(image, -Math.round(w / 2), -h + 2); c.restore();
    const top = y - h - 6;
    if (a.eat > 0) { const food = pic(isEgg(a) ? "fair/heart" : "farm/food_corn"); if (ok(food)) c.drawImage(food, x + a.face * w * 0.42 - 9, y - 20 + Math.sin(t * 14) * 2, 18, 18); return; }
    if (!hungry(a) && !grown(a) && Math.hypot(a.x - me.x, a.y - me.y) < 90) { // how far it has grown
      const { meals, gap } = LIVESTOCK[a.k]; const k = (a.m + 1 - a.w / gap) / meals;
      c.fillStyle = "#2d1b3e"; c.fillRect(x - 17, top - 4, 34, 7); c.fillStyle = "#6a5a86"; c.fillRect(x - 15, top - 2, 30, 3); c.fillStyle = "#8af07a"; c.fillRect(x - 15, top - 2, Math.round(30 * Math.min(1, k)), 3);
    }
  }
  // Bubbles over the heads, drawn after the night so that they stay bright. An arrow points to a hungry animal out of sight.
  function bubble(c, x, y, r, a) {
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 6, y + r - 2); c.lineTo(x + 6, y + r - 2); c.lineTo(x, y + r + 8); c.fill();
    c.fillStyle = grown(a) ? "#fff2b0" : "#fff"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 4, y + r - 3); c.lineTo(x + 4, y + r - 3); c.lineTo(x, y + r + 4); c.fill();
    const icon = pic(hungry(a) ? (isEgg(a) ? "fair/heart" : "farm/food_corn") : "ui/coin"); const s = Math.round(r * 1.5); if (ok(icon)) c.drawImage(icon, Math.round(x - s / 2), Math.round(y - s / 2), s, s);
  }
  function over(c, view, me, t) {
    let seen = false; sight = { x: view.x, y: view.y, w: view.w, h: view.h };
    S.pens.forEach((list) => list.forEach((a) => {
      if (a.eat > 0 || (!hungry(a) && !grown(a))) return;
      const image = pic("farm/" + a.k + age(a) + "0"); const h = ok(image) ? image.naturalHeight : 40; const close = Math.hypot(a.x - me.x, a.y - me.y) < 60 ? 1 : 0;
      if (!inView(a)) return;
      const x = Math.round(a.x); const y = Math.round(a.y) - h - 25 + Math.sin(t * 4 + a.x) * 2;
      if (hungry(a) && x > view.x && x < view.x + view.w && y > view.y && a.y < view.y + view.h) seen = true;
      bubble(c, x, y, (hungry(a) ? 15 : 12) + close, a);
    }));
    const a = seen ? null : starving()[0];
    if (!a) return;
    const turn = Math.atan2(a.y - me.y, a.x - me.x); const x = me.x + Math.cos(turn) * 92; const y = me.y - 34 + Math.sin(turn) * 84; // beside you, clear of all buttons
    const beat = Math.sin(t * 6) * 2;
    c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(29 + beat, 0); c.lineTo(11, -13); c.lineTo(11, 13); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.moveTo(25 + beat, 0); c.lineTo(12, -9); c.lineTo(12, 9); c.fill(); c.restore();
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
    const icon = pic(isEgg(a) ? "fair/heart" : "farm/food_corn"); if (ok(icon)) c.drawImage(icon, Math.round(x - 10), Math.round(y - 10), 20, 20);
  }
  // Who is still waiting for you, the longest first. Helpers get a moment to do it themselves.
  const starving = () => S.pens.flat().filter((a) => hungry(a) && a.wait > (S.help.clover === 2 ? 12 : 3)).sort((p, q) => q.wait - p.wait);
  return { over, starving, step, verb, use, plot, shops, mirror, under, things, spots: () => S.pens.flat().filter((_, i) => i % 5 === 0).slice(0, 14).map((a) => [a.x, a.y - 30, 24]), get state() { return S; }, get earned() { return ledger; }, save, hands: () => env.shop("hands"), market: () => env.shop("market") };
}
