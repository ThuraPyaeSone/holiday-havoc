// The cat cafe: cats that live there, treats and toys, a tip jar, and cats who look for a home.
const CAFE = {
  cats: [["calico", "Waffle"], ["tuxedo", "Domino"], ["siamese", "Mocha"], ["ginger", "Nacho"], ["ragdoll", "Mallow"], ["foldy", "Button"], ["midnight", "Luna"]],
  hearts: 5, each: 3, // three pats fill a heart
  gifts: [200, 400, 700, 1200, 3000], // coins for every new heart
  again: 20, // seconds until the same cat counts again
  happy: 240, // seconds a cat stays happy
  tips: 60, holds: 4000, // coins a minute for each happy cat, and how much fits in the jar
  treats: [5, 150], // how many in a bag, and the price
  toy: 20, // seconds the feather keeps them busy
  slot: 24, // seconds until the cats look for a new place
};

// env: see newMap in game.js. price(kind): what a cat costs. adopted(key)
function makeCafe(env) {
  const { w: W, props } = WORLD.places.catcafe;
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  const any = (a, b) => a + Math.random() * (b - a);
  const say = (n) => Math.floor(n).toLocaleString("en");
  let was = {}; try { was = JSON.parse(env.store("cafe") || "{}") || {}; } catch (e) {}
  const full = CAFE.hearts * CAFE.each;
  const S = { love: Object.fromEntries(CAFE.cats.map(([k]) => [k, Math.floor(num(was.love && was.love[k], full))])), jar: num(was.jar, CAFE.holds), treats: Math.floor(num(was.treats, 99)) };
  const save = () => env.store("cafe", JSON.stringify(S));

  // Where a cat can go. up: how high above the floor. Everything high is for sleeping.
  const [, tx, ty] = props.find((p) => p[5] === "cattree"); const [, bx, by] = props.find((p) => p[5] === "cafebar");
  const high = (x, y, fx, fy, sort) => ({ x, y: sort, up: sort - y, fx, fy });
  const SPOTS = [
    high(463, 41, 463, 200, 181), high(606, 31, 606, 200, 181), high(724, 41, 724, 200, 181), high(459, 142, 459, 200, 181.2), high(592, 142, 592, 200, 181.2), high(725, 142, 725, 200, 181.2),
    high(tx, ty - 173, tx - 76, ty + 24, ty + 0.5), high(tx - 51, ty - 118, tx - 82, ty + 20, ty + 0.5), high(tx + 51, ty - 80, tx + 86, ty + 20, ty + 0.5), high(bx + 7, by - 104, bx + 40, by + 30, by + 0.5),
    ...[[466, 470], [752, 470], [250, 700], [966, 700], [452, 330], [924, 420], [1040, 610], [170, 540], [600, 480], [480, 740], [760, 730]].map(([x, y]) => ({ x, y, up: 0, fx: x, fy: y })),
  ];
  const dice = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  function plan(slot) { // the same for everybody, because everybody has the same clock
    const order = SPOTS.map((_, i) => i).sort((a, b) => dice(a * 7.3 + slot * 13.7) - dice(b * 7.3 + slot * 13.7)); return CAFE.cats.map((_, i) => SPOTS[order[i]]);
  }
  const cats = CAFE.cats.map(([kind, name]) => ({ kind, name, x: 0, y: 0, up: 0, face: 1, leg: "rest", spot: null, from: null, t: 0, walk: 0, hold: 0, joy: 0, last: -99, still: 0 }));
  let inside = false; let toy = null; let bits = []; let slot = -1; let goals = []; let told = 0; let keep = 0;

  const hearts = (cat) => Math.floor(S.love[cat.kind] / CAFE.each);
  const best = (kind) => S.love[kind] >= full;
  const happy = () => cats.filter((cat) => cat.joy > 0).length;
  function near(me) {
    let far = 50; let found = null;
    cats.forEach((cat) => { const d = Math.hypot(cat.x - me.x, (cat.up > 20 ? cat.spot.fy : cat.y) - me.y); if (d < far) { far = d; found = cat; } });
    return found;
  }
  const verb = (me) => { const cat = near(me); return cat ? (S.treats && cat.joy < CAFE.happy - CAFE.again ? "Treat" : "Pat") : ""; };
  function puff(x, y, many, shape = "heart") { if (!env.calm()) for (let i = 0; i < many; i += 1) bits.push({ x: x + any(-12, 12), y: y + any(-8, 8), vx: any(-34, 34), vy: any(-70, -30), life: any(0.7, 1.3), shape, colour: ["#ff5e88", "#ff9ac0", "#ffd64a"][i % 3] }); }
  function love(cat, many) {
    const before = hearts(cat); S.love[cat.kind] = Math.min(full, S.love[cat.kind] + many); const now = hearts(cat);
    if (now > before) {
      const gift = CAFE.gifts.slice(before, now).reduce((a, b) => a + b, 0); env.earn(gift); env.play("win", 0.5);
      env.tip(now >= CAFE.hearts ? cat.name + " is your best friend now! +" + say(gift) + " coins, and adopting costs half." : cat.name + " likes you more. +" + say(gift) + " coins!");
    }
    save();
  }
  function use(me) {
    const cat = near(me); if (!cat) return;
    const treat = verb(me) === "Treat"; const again = env.time() - cat.last < CAFE.again;
    if (treat) S.treats -= 1;
    cat.joy = CAFE.happy; cat.hold = 3; me.act = 0.4; if (Math.abs(cat.x - me.x) > 4) me.face = cat.x > me.x ? 1 : -1;
    puff(cat.x, cat.y - cat.up - 34, treat ? 14 : 8); if (treat) puff(cat.x, cat.y - cat.up - 20, 6, "crumb");
    env.play("purr"); if (treat || Math.random() < 0.4) env.play("meow", 0.6);
    if (env.online()) env.send({ k: "cafe", cat: cats.indexOf(cat) });
    if (treat || !again) { cat.last = env.time(); env.xp(treat ? 12 : 4); love(cat, treat ? 3 : 1); } else save();
  }
  function wave(id) { // the feather: every cat on the floor comes running
    toy = { id, left: CAFE.toy };
    env.play("meow", 0.7); env.play("dash", 0.4);
  }
  const words = { cafebar: "Order", cattree: "Call", adoptboard: "Adopt", yarnbasket: "Play" };
  const word = (kind) => (kind === "tipjar" ? (S.jar >= 1 ? "Collect" : "Look") : words[kind] || "");
  const acts = {
    cafebar: () => env.shop("cafe"), adoptboard: () => env.shop("cats"),
    tipjar() {
      if (S.jar < 1) return env.tip("The jar is empty. Make the cats happy, then guests leave tips.");
      const many = Math.floor(S.jar); S.jar -= many; save(); env.earn(many); env.play("treasure", 0.7); const [, x, y] = props.find((p) => p[5] === "tipjar"); puff(x, y - 60, 16, "coin"); env.tip("Tips: " + say(many) + " coins from happy guests!");
    },
    yarnbasket() { wave(env.id()); if (env.online()) env.send({ k: "cafe", toy: 1 }); env.tip("Run around! The cats chase your feather."); cats.forEach((cat) => { cat.joy = Math.max(cat.joy, 60); }); },
    cattree() { const up = cats.filter((cat) => cat.leg === "rest" && cat.up > 20); if (!up.length) return env.tip("No cat up there right now."); const cat = up.sort((a, b) => Math.hypot(a.x - env.me.x, a.spot.fy - env.me.y) - Math.hypot(b.x - env.me.x, b.spot.fy - env.me.y))[0]; cat.come = 9; env.play("meow", 0.7); env.tip(cat.name + " jumps down to say hello."); },
  };
  function receive(data, from) {
    if (Number.isInteger(data.cat) && cats[data.cat]) { const cat = cats[data.cat]; cat.joy = CAFE.happy; if (inside) { cat.hold = 3; puff(cat.x, cat.y - cat.up - 34, 8); env.play("purr", 0.5); } }
    if (data.toy && inside && env.here(from)) wave(from);
  }

  function where(id) { return id === env.id() ? env.me : env.friend(id); }
  function move(cat, i, dt) {
    if (cat.hold > 0) { cat.hold -= dt; cat.walk = 0; return; }
    if (cat.come > 0) cat.come -= dt;
    const who = toy ? where(toy.id) : cat.come > 0 ? env.me : null;
    let goal = goals[i];
    if (who) { const a = i / cats.length * 6.283 + (toy ? env.time() * 1.1 : 0); const r = toy ? 40 : 34; const x = Math.max(24, Math.min(W - 24, who.x + Math.cos(a) * r)); const y = Math.max(200, Math.min(790, who.y + Math.sin(a) * r * 0.6)); goal = { x, y, up: 0, fx: x, fy: y }; }
    if (cat.leg === "rest") {
      if (cat.spot === goal && !who) return; if (!cat.up && Math.hypot(goal.x - cat.x, goal.y - cat.y) < 6) { cat.walk = 0; return; }
      cat.t = 0; cat.leg = cat.up > 1 ? "down" : "walk"; cat.from = cat.spot;
    }
    if (cat.leg === "down" || cat.leg === "up") {
      const spot = cat.from; cat.t = Math.min(1, cat.t + dt / 0.5); const k = cat.leg === "down" ? cat.t : 1 - cat.t; // k: 0 is up there, 1 is on the floor
      cat.x = spot.x + (spot.fx - spot.x) * k; cat.y = spot.y + (spot.fy - spot.y) * k; cat.up = spot.up * (1 - k * k) + Math.sin(k * Math.PI) * 14;
      if (cat.t >= 1) { if (cat.leg === "down") { cat.leg = "walk"; cat.up = 0; } else { cat.leg = "rest"; cat.spot = spot; cat.x = spot.x; cat.y = spot.y; cat.up = spot.up; } }
      return;
    }
    const dx = goal.fx - cat.x; const dy = goal.fy - cat.y; const far = Math.hypot(dx, dy); const v = (toy ? 170 : 62 + i * 4) * dt;
    if (far > v) { cat.x += dx / far * v; cat.y += dy / far * v; cat.walk += dt; if (Math.abs(dx) > 3) cat.face = dx > 0 ? 1 : -1; return; }
    cat.x = goal.fx; cat.y = goal.fy; cat.walk = 0;
    if (goal.up) { cat.from = goal; cat.leg = "up"; cat.t = 0; } else { cat.leg = "rest"; cat.spot = goal; }
  }
  function step(dt) {
    const many = happy(); if (many) { S.jar = Math.min(CAFE.holds, S.jar + many * CAFE.tips / 60 * dt); if ((keep += dt) > 20) { keep = 0; save(); } }
    cats.forEach((cat) => { cat.joy = Math.max(0, cat.joy - dt); });
    const here = env.me.place === "catcafe";
    if (!here) { inside = false; toy = null; bits = []; return; }
    const turn = Math.floor(Date.now() / 1000 / CAFE.slot); if (turn !== slot) { slot = turn; goals = plan(slot); }
    if (!inside) { inside = true; cats.forEach((cat, i) => { const spot = goals[i]; Object.assign(cat, { spot, x: spot.x, y: spot.y, up: spot.up, leg: "rest", hold: 0, walk: 0, come: 0, face: i % 2 ? 1 : -1 }); }); }
    if (toy && ((toy.left -= dt) <= 0 || !where(toy.id) || where(toy.id).place !== "catcafe")) toy = null;
    cats.forEach((cat, i) => { move(cat, i, dt); cat.still = cat.leg === "rest" && !cat.hold && !toy ? cat.still + dt : 0; });
    if ((told -= dt) <= 0) { told = any(7, 15); if (!env.calm()) env.play("meow", 0.18); }
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.shape !== "heart") p.vy += 160 * dt; }); bits = bits.filter((p) => p.life > 0);
  }

  // ---------- drawing ----------
  const asleep = (cat) => cat.leg === "rest" && cat.up > 20 && cat.hold <= 0 && cat.still > 1.2;
  function things(list, c, me, t) {
    cats.forEach((cat, i) => list.push({ y: cat.y, draw() {
      const nap = asleep(cat); const name = nap ? "nap_" + cat.kind : "pet_" + cat.kind + (cat.walk > 0 ? Math.floor(t * (toy ? 14 : 8)) % 2 : 0); const [ax, ay] = WORLD.art[env.theme()][name]; const image = env.picture("world/" + env.theme() + "/" + name); if (!image.complete || !image.naturalWidth) return;
      const glad = cat.hold > 0 ? Math.abs(Math.sin(t * 9)) * 4 : 0; const air = cat.leg === "down" || cat.leg === "up";
      if (!cat.up || air) { c.fillStyle = "rgba(45,27,62,.22)"; c.beginPath(); c.ellipse(Math.round(cat.x), Math.round(cat.y) - 1, 13, 4, 0, 0, 7); c.fill(); }
      c.save(); c.translate(Math.round(cat.x), Math.round(cat.y - cat.up - glad)); c.scale(cat.face, nap ? 1 + Math.sin(t * 2 + i) * 0.035 : 1); c.drawImage(image, -ax, -ay); c.restore();
    } }));
  }
  function heart(c, x, y, r, colour) { c.fillStyle = colour; c.beginPath(); c.arc(x - r * 0.5, y, r * 0.58, 0, 7); c.arc(x + r * 0.5, y, r * 0.58, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - r * 1.05, y + r * 0.2); c.lineTo(x + r * 1.05, y + r * 0.2); c.lineTo(x, y + r * 1.3); c.fill(); }
  function over(c, me, t) {
    c.textAlign = "center"; c.font = "16px havoc, sans-serif";
    cats.forEach((cat, i) => { if (!asleep(cat)) return; for (let n = 0; n < 2; n += 1) { const k = (t * 0.4 + n * 0.5 + i * 0.3) % 1; c.globalAlpha = Math.sin(k * Math.PI) * 0.9; c.fillStyle = "#6a4c9a"; c.fillText("z", cat.x + (18 + k * 12) * cat.face, cat.y - cat.up - 22 - k * 20); } });
    c.globalAlpha = 1;
    if (toy) { const who = where(toy.id); if (who) { const a = Math.sin(t * 6) * 0.7; const x = who.x + who.face * 20; const y = who.y - 34; const ex = x + who.face * 22 + a * 14; const ey = y - 26 + Math.abs(a) * 8; c.strokeStyle = "#2d1b3e"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke(); [["#2d1b3e", 7], ["#d4b8fa", 5]].forEach(([ink, r]) => { c.fillStyle = ink; c.beginPath(); c.ellipse(ex + a * 6, ey + 6, r * 0.7, r * 1.4, a, 0, 7); c.fill(); }); } }
    const cat = near(me);
    if (cat) { // its name, and how much it likes you
      const x = Math.round(cat.x); const y = Math.round(cat.up > 20 ? Math.max(30, cat.y - cat.up - 62) : cat.y + 22); const wide = 76; // under the cat, so it never hides your face
      c.fillStyle = "rgba(45,27,62,.82)"; c.beginPath(); c.roundRect(x - wide / 2, y - 14, wide, 32, 8); c.fill(); c.fillStyle = "#fff"; c.fillText(cat.name, x, y);
      for (let i = 0; i < CAFE.hearts; i += 1) { const part = Math.min(1, Math.max(0, S.love[cat.kind] / CAFE.each - i)); heart(c, x - 26 + i * 13, y + 8, 4.6, "#6a5a80"); if (part > 0) { c.globalAlpha = 0.35 + part * 0.65; heart(c, x - 26 + i * 13, y + 8, 4.6, "#ff5e88"); c.globalAlpha = 1; } }
    }
    if (S.jar >= 100) { const [, x, y] = props.find((p) => p[5] === "tipjar"); const up = y - 104 + Math.sin(t * 3) * 3; c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, up, 12, 0, 7); c.moveTo(x - 6, up + 9); c.lineTo(x + 6, up + 9); c.lineTo(x, up + 18); c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(x, up, 8, 0, 7); c.fill(); c.fillStyle = "#e0a030"; c.fillRect(x - 2, up - 4, 4, 8); }
    bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 2); if (p.shape === "heart") heart(c, p.x, p.y, 5, p.colour); else { c.fillStyle = p.shape === "coin" ? "#ffd64a" : "#d0884a"; c.fillRect(Math.round(p.x), Math.round(p.y), 4, 4); } });
    c.globalAlpha = 1; c.textAlign = "left";
  }

  // ---------- the counter and the board ----------
  const MENU = ["pawlatte", "kittycake", "fishcookies"];
  const shops = {
    cafe: { name: "Cat cafe", get goods() { return { ...Object.fromEntries(MENU.map((k) => [k, MEALS[k]])), cattreats: { name: "Cat treats", price: CAFE.treats[1] } }; }, icon: (k) => (k === "cattreats" ? "world/normal/meal_fishcookies" : "world/normal/meal_" + k),
      noteOf: (k) => (k === "cattreats" ? CAFE.treats[0] + " treats for the cats. A treat fills a whole heart! You have " + S.treats + "." : MEALS[k].how + "."), stop: (k) => (k === "cattreats" && S.treats + CAFE.treats[0] > 99 ? "Your pockets are full of treats." : ""), first: () => "pawlatte",
      buy(k) { if (k === "cattreats") { S.treats += CAFE.treats[0]; save(); env.play("coin", 0.6); env.tip("Now go to a cat and press Treat."); } else env.eat(k); } },
  };
  function mirror(c, kind, key, t, w, h) {
    c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffe9ee"); g.addColorStop(1, "#ffb9cc"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 9; i += 1) { const x = (i * 83 + t * 10) % (w + 40) - 20; const y = (i * 61) % h; [[0, 5, 8], [-9, -5, 3.6], [0, -9, 3.6], [9, -5, 3.6]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); }); }
    const image = env.picture(shops.cafe.icon(key)); if (!image.complete || !image.naturalWidth) return; const k = Math.min(3.4, w * 0.6 / image.naturalWidth, h * 0.6 / image.naturalHeight); c.imageSmoothingEnabled = false;
    c.drawImage(image, w / 2 - image.naturalWidth * k / 2, h * 0.5 - image.naturalHeight * k / 2 + Math.sin(t * 2.4) * 5, image.naturalWidth * k, image.naturalHeight * k);
  }
  return { step, verb, use, word, acts, receive, things, over, shops, mirror, best, happy, near, get cats() { return cats; }, get state() { return S; } };
}
