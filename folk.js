// The townspeople. They live on the maps and do their own things: they shop, fish, read, paint, water flowers and chat.
// What everybody does follows from the clock alone, so friends in one room see the same people in the same spot.
// skill, best and gift are for the factories, where the same people work for you.
const FOLK = {
  waddle: { name: "Captain Waddle", fee: 60000, skill: 1.1, best: "mirror", gift: "calm", loves: ["fish", "feed"], lines: ["I sailed around the lake once. It took nine minutes.", "Bread for the birds, and a bit for me.", "The wind smells like fish today. Wonderful!"] },
  woolly: { name: "Woolly", fee: 20000, skill: 0.8, best: "jelly", gift: "calm", loves: ["shop", "read"], lines: ["I knitted this myself. From myself.", "Is it hot, or is it just my hair?", "I count people when I can't sleep."] },
  crumb: { name: "Chef Crumb", fee: 90000, skill: 1.0, best: "jelly", gift: "gold", loves: ["shop", "ice"], lines: ["The secret is butter. The other secret is more butter.", "I only came out for eggs. That was three hours ago.", "Never trust a soup that is quiet."] },
  biscuit: { name: "Biscuit the postie", fee: 70000, skill: 1.0, best: "bottle", gift: "quick", loves: ["letter", "letter", "phone"], lines: ["A letter for you! No, wait. That's a leaf.", "I know every mailbox by name.", "Yours is the house with the nice door."] },
  pebble: { name: "Pebble", fee: 15000, skill: 0.75, best: "bottle", gift: "quick", loves: ["balloon", "ice"], lines: ["My balloon is called Steve.", "Can you jump over that bench? I can. Almost.", "I found a coin and lost it again."] },
  ripple: { name: "Ripple", fee: 45000, skill: 0.95, best: "lens", gift: "calm", loves: ["fish", "sit"], lines: ["The big one got away. It waved.", "Fishing is sitting with a good excuse.", "Shhh. The fish are thinking."] },
  eucla: { name: "Eucla", fee: 25000, skill: 0.7, best: "lens", gift: "gold", loves: ["sit", "read"], lines: ["I slept twenty hours. Not bad for a Tuesday.", "Walking is just slow falling.", "Is it still yesterday?"] },
  hoot: { name: "Professor Hoot", fee: 250000, skill: 1.3, best: "lens", gift: "brain", loves: ["read", "photo"], lines: ["Did you know? The labs work better with kits from the factories.", "Every good idea begins with: oops.", "I read the book backwards. Now I know how it began."] },
  ember: { name: "Ember", fee: 50000, skill: 1.0, best: "jelly", gift: "calm", loves: ["water", "water", "sweep"], lines: ["Flowers like it when you say their name.", "This one is Gerald. He's shy.", "I water them, they water me. With dew."] },
  tux: { name: "Mr. Tux", fee: 300000, skill: 1.4, best: "chip", gift: "gold", loves: ["phone", "shop"], lines: ["Buy low, waddle high.", "I have a meeting. With a sandwich.", "My tie is real. My suit is me."] },
  clover: { name: "Clover", fee: 35000, skill: 0.9, best: "bottle", gift: "calm", loves: ["feed", "sit", "water"], lines: ["Moo-rning! I say that all day.", "The grass here is excellent. To look at, I mean.", "Have you hugged a tree today?"] },
  ziggy: { name: "Ziggy", fee: 80000, skill: 1.05, best: "chip", gift: "quick", loves: ["guitar", "stretch"], lines: ["This beat? I made it from raindrops.", "Meet me at the club. I'll be the green one.", "Hop hop. That's the whole song."] },
  mimi: { name: "Mimi", fee: 40000, skill: 0.9, best: "gear", gift: "quick", loves: ["photo", "shop", "shop"], lines: ["Does this bag go with my ears?", "Say carrot! Perfect.", "I only bought one thing. Eleven times."] },
  bao: { name: "Bao", fee: 120000, skill: 1.1, best: "mirror", gift: "gold", loves: ["paint", "ice"], lines: ["I paint what I see. I see snacks.", "Art is never done. Lunch is.", "Hold still! No, not you. The cloud."] },
  tiger: { name: "Tora", fee: 180000, skill: 1.3, best: "gear", gift: "quick", loves: ["stretch", "stretch", "phone"], lines: ["One hundred squats before breakfast. Then a nap.", "Stretch with me! And hold. And snack.", "I'm fast. The bus is just faster."] },
  honey: { name: "Honey", fee: 30000, skill: 0.85, best: "gear", gift: "calm", loves: ["balloon", "feed", "guitar"], lines: ["Everything is better with honey. Even me.", "I know a bee. We're friends now.", "You look like you need a hug."] },
  inky: { name: "Inky", fee: 220000, skill: 1.2, best: "mirror", gift: "brain", loves: ["paint", "read"], lines: ["Purple is not a colour. It's a feeling.", "I only paint at the right moment. It was just now.", "The moon owes me five coins."] },
  chip: { name: "Acorn", fee: 150000, skill: 1.2, best: "chip", gift: "brain", loves: ["sweep", "phone"], lines: ["I can fix that. What is it?", "My tools have names too.", "It isn't broken. It's resting."] },
};
// how many people are out on which map
const FOLKMAPS = { town: 8, street: 8, foodstreet: 8, fair: 8, lucky: 6, avenue: 6, skyline: 6, bay: 6, lake: 6, zoo: 8, research: 6, charity: 6, factory: 4, base: 3, catcafe: 4, casino: 4 };
const FOLKDAY = { slot: 24, pace: 50, hearts: 10, gift: 5000 }; // seconds for one thing, walking speed, most hearts, coins for the first chat of a day times the hearts

// env: store, tip, play, picture, me, calm(), theme(), time(), hidden(), earn(n), name()
function makeFolk(env) {
  const KEYS = Object.keys(FOLK); const INDOORS = new Set(["catcafe", "casino"]);
  const luck = (...n) => { const v = Math.sin(n.reduce((a, b, i) => a + (b + 1) * [12.9898, 78.233, 37.719, 4.581][i], 0)) * 43758.5453; return v - Math.floor(v); };
  const HOLDS = { fish: "rod", feed: "bread", shop: "", read: "book", letter: "letter", phone: "phone", balloon: "balloon", ice: "ice", water: "can", sweep: "broom", guitar: "guitar", photo: "camera", paint: "brush" };
  const SHOPS = /^(home_|shop$|dinerhouse|chiphouse|cathouse|shadeshop|boutique|petshop|carshop|publicbank|privatebank|pawnshop|clubhouse|casinohouse|derbyhouse|exchange|buildoffice|jobcentre|lab_|titlehall|zoocart)/;
  let was = {}; try { was = JSON.parse(env.store("folk") || "{}") || {}; } catch (e) {}
  const friends = Object.fromEntries(KEYS.map((k) => { const o = was[k] || {}; return [k, { hearts: Math.max(0, Math.min(FOLKDAY.hearts, Math.floor(Number(o.hearts)) || 0)), day: typeof o.day === "string" ? o.day.slice(0, 12) : "" }]; }));
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const maps = {}; let here = ""; let list = []; let bits = [];

  // ---------- where they can go ----------
  const CELL = 20;
  function chart(name) { // a grid of the free ground, and all the nice spots on it
    if (maps[name]) return maps[name];
    const place = WORLD.places[name]; const w = Math.ceil(place.w / CELL); const h = Math.ceil(place.h / CELL);
    const solid = [...(place.solid || []), ...place.props.filter((p) => p[3]).map(([, x, y, pw, ph]) => [x - pw / 2, y - ph, pw, ph])];
    const free = new Uint8Array(w * h);
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { const x = i * CELL + 10; const y = j * CELL + 10; free[j * w + i] = x > 40 && x < place.w - 40 && y > 130 && y < place.h - 30 && !solid.some(([sx, sy, sw, sh]) => x + 13 > sx && x - 13 < sx + sw && y + 5 > sy && y - 9 < sy + sh) ? 1 : 0; }
    const part = new Int32Array(w * h); let best = 0; let most = 0; let n = 0; // the biggest piece of ground that hangs together
    for (let s = 0; s < w * h; s += 1) if (free[s] && !part[s]) { n += 1; const todo = [s]; part[s] = n; for (let k = 0; k < todo.length; k += 1) { const at = todo[k]; const x = at % w; [at - w, at + w, x ? at - 1 : -1, x < w - 1 ? at + 1 : -1].forEach((q) => { if (q >= 0 && q < w * h && free[q] && !part[q]) { part[q] = n; todo.push(q); } }); } if (todo.length > most) { most = todo.length; best = n; } }
    for (let s = 0; s < w * h; s += 1) if (part[s] !== best) free[s] = 0;
    const map = maps[name] = { place, w, h, free, spots: {}, ground: [] };
    const near = (x, y) => { let to = -1; let far = 1e9; for (let j = Math.max(0, Math.floor(y / CELL) - 3); j < Math.min(h, Math.floor(y / CELL) + 4); j += 1) for (let i = Math.max(0, Math.floor(x / CELL) - 3); i < Math.min(w, Math.floor(x / CELL) + 4); i += 1) if (free[j * w + i]) { const d = Math.hypot(i * CELL + 10 - x, j * CELL + 10 - y); if (d < far) { far = d; to = j * w + i; } } return to; };
    map.near = near;
    const add = (does, x, y, more = {}) => { const cell = near(x, y); if (cell >= 0) (map.spots[does] = map.spots[does] || []).push({ does, x, y, cell, ...more }); };
    place.props.forEach(([prop, x, y, pw]) => {
      if (prop === "bench") add("sit", x, y + 1);
      else if (SHOPS.test(prop)) add("shop", x, y + 6);
      else if (prop === "bush" || prop === "flowerbox" || prop === "topiary") add("water", x - pw / 2 - 16, y + 6, { face: 1 });
      else if (prop.startsWith("mailbox")) add("letter", x + 22, y + 8, { face: -1 });
      else if (prop.startsWith("stall_") || prop === "duckstall") add("ice", x + 34, y + 30);
    });
    if (name === "lake" && place.water) { const [cx, cy, rx, ry] = place.water; [0.6, 1.15, 2.0, 2.55, 3.4, 5.95].forEach((a) => add("fish", cx + (rx + 26) * Math.cos(a), cy + (ry + 24) * Math.sin(a), { face: Math.cos(a) > 0 ? -1 : 1 })); }
    if (name === "town") add("feed", 660, 730);
    const cells = []; free.forEach((ok, i) => { if (ok) cells.push(i); });
    for (let i = 0; i < 26 && cells.length; i += 1) { const cell = cells[Math.floor(luck(i, name.length, place.w) * cells.length)]; map.ground.push({ x: (cell % w) * CELL + 10, y: Math.floor(cell / w) * CELL + 10, cell }); }
    return map;
  }
  function route(map, from, to) { // the short way around everything
    const { w, h, free } = map; if (from === to) return [];
    const back = new Int32Array(w * h).fill(-1); back[to] = to; let todo = [to];
    while (todo.length && back[from] < 0) { const next = []; todo.forEach((at) => { const x = at % w; for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]]) { const q = at + dx + dy * w; if (x + dx < 0 || x + dx >= w || q < 0 || q >= w * h || !free[q] || back[q] >= 0 || (dx && dy && (!free[at + dx] || !free[at + dy * w]))) continue; back[q] = at; next.push(q); } }); todo = next; }
    if (back[from] < 0) return null;
    const cells = [from]; while (cells[cells.length - 1] !== to) cells.push(back[cells[cells.length - 1]]);
    const open = (a, b) => { const ax = a % w; const ay = Math.floor(a / w); const bx = b % w; const by = Math.floor(b / w); const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 3; for (let i = 0; i <= n; i += 1) if (!free[Math.round(ay + (by - ay) * i / n) * w + Math.round(ax + (bx - ax) * i / n)]) return false; return true; };
    const out = []; let at = 0; while (at < cells.length - 1) { let far = Math.min(cells.length - 1, at + 24); while (far > at + 1 && !open(cells[at], cells[far])) far -= 1; out.push(cells[far]); at = far; }
    return out.map((q) => [(q % w) * CELL + 10, Math.floor(q / w) * CELL + 10]);
  }

  // ---------- what they do ----------
  function wish(map, name, i, slot) { // the thing person i does in this slot
    const place = name.length * 7 + map.w; const duo = i >> 1; const inside = INDOORS.has(name);
    const free = (n) => map.ground[Math.floor(luck(n, slot, place) * map.ground.length)] || { x: map.place.w / 2, y: map.place.h / 2, cell: map.near(map.place.w / 2, map.place.h / 2) };
    if (luck(duo, slot, place, 5) < 0.24) { const spot = free(duo + 40); const side = i % 2 ? 1 : -1; return { does: "chat", cell: spot.cell, x: spot.x + side * 21, y: spot.y, face: -side }; }
    const loves = FOLK[who(name, i)].loves; let does = luck(i, slot, place, 2) < 0.5 ? loves[Math.floor(luck(i, slot, place, 3) * loves.length)] : ["sit", "shop", "phone", "photo", "ice", "feed", "read", "letter", "water", "stretch"][Math.floor(luck(i, slot, place, 4) * 10)];
    if (inside && ["shop", "water", "feed", "fish", "sweep", "letter"].includes(does)) does = "phone";
    if (env.theme() === "xmas" && !inside && does === "water") does = "snowman";
    const spots = map.spots[does];
    if (spots) { const s = spots[Math.floor(luck(i, slot, place, 6) * spots.length)]; const side = i % 2 ? 1 : -1; return { does, cell: s.cell, x: s.x + (does === "sit" ? side * 17 : does === "shop" ? 0 : side * 7), y: s.y, face: s.face || side }; }
    if (["sit", "shop", "water", "letter", "fish"].includes(does)) does = does === "sit" ? "read" : does === "fish" ? "photo" : "phone";
    const s = free(i); return { does, cell: s.cell, x: s.x, y: s.y, face: luck(i, slot, place, 8) < 0.5 ? 1 : -1 };
  }
  const who = (name, i) => KEYS[(i * 7 + name.length * 5 + name.charCodeAt(0)) % KEYS.length];
  const now = () => (Date.now() + SKY.shift) / 1000;
  function plan(o) { // where he is on his way, or what he is doing
    const late = now() + (o.i >> 1) * 5.3; const slot = Math.floor(late / FOLKDAY.slot); const t = late - slot * FOLKDAY.slot;
    if (o.slot !== slot) {
      const map = chart(o.place); const from = wish(map, o.place, o.i, slot - 1); const to = wish(map, o.place, o.i, slot); const way = route(map, from.cell, to.cell);
      const points = [[from.x, from.y], ...(way || []).slice(0, -1), [to.x, to.y]]; let long = 0; const legs = points.slice(1).map((p, n) => { const d = Math.hypot(p[0] - points[n][0], p[1] - points[n][1]); long += d; return d; });
      Object.assign(o, { slot, from, to, points: way || from.cell === to.cell ? points : [[to.x, to.y]], legs, long, walk: Math.min(FOLKDAY.slot * 0.72, long / FOLKDAY.pace) });
    }
    if (t < o.walk && o.points.length > 1) {
      let d = o.long * t / o.walk; let n = 0; while (n < o.legs.length - 1 && d > o.legs[n]) { d -= o.legs[n]; n += 1; }
      const [ax, ay] = o.points[n]; const [bx, by] = o.points[n + 1]; const k = o.legs[n] ? Math.min(1, d / o.legs[n]) : 1;
      return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, going: true, face: Math.abs(bx - ax) > 4 ? Math.sign(bx - ax) : 0, does: "", left: o.walk - t };
    }
    return { x: o.to.x, y: o.to.y, going: false, face: o.to.face, does: o.to.does, since: t - o.walk, left: FOLKDAY.slot - t };
  }
  function enter(name) {
    here = name; bits = []; const many = FOLKMAPS[name] || 0; const seen = new Set(); list = [];
    for (let i = 0; list.length < many && i < KEYS.length * 2; i += 1) { const key = who(name, i); if (seen.has(key)) continue; seen.add(key); list.push({ i, key, place: name, slot: -1, x: 0, y: 0, dx: 0, dy: 0, face: 1, says: "", sayLeft: 0, talk: 0, fresh: true, show: 1, off: luck(i, 3) * 9 }); }
  }
  const any = (a, b) => a + Math.random() * (b - a);
  const puff = (x, y, colour, life = 1, vx = 0, vy = -16, size = 3) => { if (bits.length < 90 && !env.calm()) bits.push({ x, y, colour, life, vx, vy, size }); };
  function step(dt) {
    const me = env.me; if (me.place !== here) enter(me.place);
    if (!list.length) return;
    list.forEach((o) => {
      const p = plan(o); o.now = p; if (o.sayLeft > 0) o.sayLeft -= dt;
      if (o.talk > 0) { o.talk -= dt; o.going = false; o.face = me.x < o.x ? -1 : 1; } else {
        const dx = p.x - o.x; const dy = p.y - o.y; const far = Math.hypot(dx, dy);
        if (o.fresh || far > 260) { o.x = p.x; o.y = p.y; o.fresh = false; } else if (far > 0.5) { const v = Math.min(1, 120 * dt / far); o.x += dx * v; o.y += dy * v; }
        o.going = p.going || far > 6; if (p.going ? p.face : true) o.face = far > 12 && !p.going ? Math.sign(dx) || 1 : p.face || o.face;
      }
      // they step aside for you, and never stand in front of you
      const ax = o.x - me.x; const ay = (o.y - me.y) * 1.25; const close = Math.hypot(ax, ay); const room = me.moving || o.y > me.y ? 50 : 34; const push = close < room && !me.fly && p.does !== "shop" ? (room - close) : 0; const side = Math.abs(ax) < 3 ? (o.i % 2 ? 1 : -1) : Math.sign(ax);
      o.dx += (side * push - o.dx) * Math.min(1, dt * 7); o.dy += ((o.y > me.y ? -push * 0.35 : -push * 0.1) - o.dy) * Math.min(1, dt * 7);
      const inside = !p.going && p.does === "shop" && p.since > 0.6 && p.left > 0.7 && o.talk <= 0; o.show += ((inside ? 0 : 1) - o.show) * Math.min(1, dt * 6);
      if (o.talk <= 0 && !p.going && !env.calm()) tinker(o, p, dt);
      if (o.talk <= 0 && me.act > 0 && close < 100 && !o.waved) { o.waved = true; o.emote = "\u2665"; o.emoteLeft = 1.6; } if (!(me.act > 0)) o.waved = false;
      if (o.emoteLeft > 0) o.emoteLeft -= dt;
    });
    bits.forEach((b) => { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.fall) b.vy += 130 * dt; }); bits = bits.filter((b) => b.life > 0);
  }
  function tinker(o, p, dt) { // little things that belong to what they do
    const x = o.x + o.dx + o.face * 24; const y = o.y + o.dy; const now1 = (chance) => Math.random() < dt * chance;
    if (p.does === "water" && now1(14)) { puff(x + o.face * 9, y - 26, "#8ae4ff", 0.5, o.face * any(8, 26), 10, 2); bits[bits.length - 1] && (bits[bits.length - 1].fall = true); }
    if (p.does === "guitar" && now1(1.6)) { o.emote = Math.random() < 0.5 ? "\u266a" : "\u266b"; o.emoteLeft = 0.9; }
    if (p.does === "photo" && now1(0.35)) { for (let i = 0; i < 6; i += 1) puff(x, y - 32, "#ffffff", 0.25, any(-60, 60), any(-60, 60), 4); }
    if (p.does === "sweep" && now1(5)) puff(x, y - 3, "#e6d2b0", 0.6, o.face * any(5, 25), any(-14, -4), 3);
    if (p.does === "feed" && now1(2.4)) { puff(x, y - 24, "#ffe0a0", 0.6, o.face * any(10, 40), -20, 2); bits[bits.length - 1] && (bits[bits.length - 1].fall = true); }
    if (p.does === "ice" && now1(0.25)) { o.emote = "\u2665"; o.emoteLeft = 1; }
    if (p.does === "chat" && now1(0.5)) { o.emote = ["!", "?", "\u2665", "\u2026", "\u266a"][Math.floor(Math.random() * 5)]; o.emoteLeft = 1.2; }
    if (p.does === "sit" && SKY.now().night && now1(0.6)) { o.emote = "z"; o.emoteLeft = 1.2; }
  }

  // ---------- talking to them ----------
  const near = (me) => (env.hidden() ? null : list.filter((o) => o.show > 0.6).map((o) => [Math.hypot(o.x + o.dx - me.x, (o.y + o.dy - me.y) * 1.2), o]).filter(([far]) => far < 58).sort((a, b) => a[0] - b[0])[0]?.[1]);
  const verb = (me) => (near(me) ? "Chat" : "");
  function use(me) {
    const o = near(me); if (!o) return; const F = FOLK[o.key]; const friend = friends[o.key]; const sky = SKY.now(); const does = o.now ? o.now.does : ""; const inside = INDOORS.has(here);
    const extra = []; if (sky.rain > 0.4 && !inside) extra.push("I like rain. It washes the clouds.", "Got an umbrella? I have two. Both are mine."); if (sky.night) extra.push("The stars are out. I counted seven.", "Late, isn't it? Good. So am I."); if (does === "fish") extra.push("Something nibbled! No, that was my snack."); if (does === "paint") extra.push("Don't look yet. All right, look."); if (does === "guitar") extra.push("This one is for you. It has two notes."); if (me.pet) extra.push("What a lovely pet! May I pat it?"); if (friend.hearts >= 5) extra.push("My favourite person! I mean it.", "If you have a factory, I'd love to work there.");
    const all = [...F.lines, ...extra]; o.line = ((o.line ?? Math.floor(Math.random() * all.length)) + 1) % all.length; let words = all[o.line]; o.talk = 4.6; o.sayLeft = 4.6;
    if (friend.day !== today()) { friend.day = today(); friend.hearts = Math.min(FOLKDAY.hearts, friend.hearts + 1); env.store("folk", JSON.stringify(friends)); const many = FOLKDAY.gift * friend.hearts; env.earn(many); env.play("treasure", 0.5); words = "For you, a little present! " + words; for (let i = 0; i < 12; i += 1) puff(o.x + any(-18, 18), o.y - any(30, 70), ["#ff6a9a", "#ffd64a", "#fff"][i % 3], 1, any(-30, 30), any(-50, -15), 4); } else env.play("nibble", 0.5);
    o.says = words;
  }

  // ---------- drawing ----------
  // how: { item, helmet, alpha, hop, size }
  function draw(c, key, frame, x, y, face, how = {}) {
    const image = env.picture("folk/" + key + frame); if (!image.naturalWidth) return;
    c.save(); if (how.alpha !== undefined) c.globalAlpha = Math.max(0, Math.min(1, how.alpha));
    if (!how.bare) { c.fillStyle = "rgba(40,24,70,.25)"; c.beginPath(); c.ellipse(x, y, 17, 5, 0, 0, 7); c.fill(); }
    c.translate(Math.round(x), Math.round(y - (how.hop || 0))); c.scale(face < 0 ? -1 : 1, 1); c.drawImage(image, -34, -87);
    if (how.helmet) { const hat = env.picture("folk/i_helmet"); if (hat.naturalWidth) c.drawImage(hat, -21, -92 + (frame === 1 ? -2 : 0), 42, 42); }
    if (how.item) { const thing = env.picture("folk/i_" + how.item); const [hx, hy, k] = how.big ? [2, -38, 32] : frame === 2 ? [22, -30, 30] : [18, -20, 26]; if (thing.naturalWidth) { c.translate(hx, hy); if (how.turn) c.rotate(how.turn); c.drawImage(thing, -k / 2, how.item === "balloon" ? -k - 14 : -k / 2, k, how.item === "balloon" ? k * 1.5 : k); } }
    c.restore();
  }
  function person(o, c, t) {
    const x = o.x + o.dx; const y = o.y + o.dy; const p = o.now || {}; const tt = t + o.off; const chat = o.talk > 0; const does = o.going || chat ? "" : p.does; const item = o.going ? (o.from && o.from.does === "shop" ? "bag" : HOLDS[o.to && o.to.does] || "") : HOLDS[does] || (chat ? "" : "");
    let frame = o.going ? Math.floor(tt * 6) % 2 : 2; let hop = 0; let turn = 0; let lift = 0;
    if (does === "stretch" || does === "chat" || does === "sit" || chat) frame = does === "stretch" ? Math.floor(tt * 2) % 3 : Math.floor(tt * 1.2) % 4 === 0 ? 2 : 0;
    if (does === "stretch") hop = Math.abs(Math.sin(tt * 4)) * 9; if (does === "guitar") { turn = Math.sin(tt * 7) * 0.08; hop = Math.abs(Math.sin(tt * 3.5)) * 3; } if (does === "water") turn = 0.35 + Math.sin(tt * 2) * 0.08; if (does === "sweep") turn = Math.sin(tt * 5) * 0.4; if (does === "fish") turn = Math.sin(tt * 1.4) * 0.07; if (does === "paint") turn = Math.sin(tt * 6) * 0.3; if (does === "sit") lift = 12;
    if (does === "paint") { const ex = x + o.face * 44; c.fillStyle = "#8a5a44"; c.fillRect(ex - 12, y - 44, 3, 46); c.fillRect(ex + 9, y - 44, 3, 46); c.fillStyle = "#2d1b3e"; c.fillRect(ex - 18, y - 56, 36, 30); c.fillStyle = "#fff8ec"; c.fillRect(ex - 16, y - 54, 32, 26); const done = Math.min(1, (p.since || 0) / 9); ["#8ad4ff", "#ffd64a", "#78c85a", "#ff7aa8"].forEach((colour, i) => { if (done * 4 < i) return; c.fillStyle = colour; if (i === 0) c.fillRect(ex - 16, y - 54, 32 * Math.min(1, done * 4), 13); else if (i === 1) c.fillRect(ex + 5, y - 51, 6, 6); else if (i === 2) c.fillRect(ex - 16, y - 41, 32 * Math.min(1, done * 4 - 2), 13); else for (let q = 0; q < 4; q += 1) c.fillRect(ex - 13 + q * 8, y - 37 + (q % 2) * 4, 3, 3); }); }
    if (does === "snowman") { const ex = x + o.face * 36; const done = Math.min(1, (p.since || 0) / 8); [[0, 14], [18, 11], [34, 8]].forEach(([up, r], i) => { if (done * 3 < i) return; const k = Math.min(1, done * 3 - i); c.fillStyle = "#8a9cc8"; c.beginPath(); c.arc(ex, y - 10 - up, r * k + 2, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, y - 10 - up, r * k, 0, 7); c.fill(); }); if (done > 0.95) { c.fillStyle = "#2d1b3e"; c.fillRect(ex - 4, y - 47, 2, 3); c.fillRect(ex + 2, y - 47, 2, 3); c.fillStyle = "#ff8a3a"; c.fillRect(ex, y - 43, 6, 2); } }
    if (does === "feed") for (let i = 0; i < 3; i += 1) { const bird = env.picture("folk/i_bird"); const bx = x + o.face * (38 + i * 17); const by = y + 6 + (i % 2) * 8 - Math.max(0, Math.sin(tt * 5 + i * 2)) * 4; if (bird.naturalWidth) { c.save(); c.translate(Math.round(bx), Math.round(by)); c.scale(i % 2 ? 1 : -1, 1); c.drawImage(bird, -11, -20, 22, 22); c.restore(); } }
    if (does === "fish") { const ex = x + o.face * 66; const ey = y + (o.to.y > 300 ? -44 : 14); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x + o.face * 32, y - 44); c.quadraticCurveTo(x + o.face * 56, y - 40, ex, ey); c.stroke(); c.fillStyle = "#e84a5a"; c.fillRect(ex - 2, ey - 3 + Math.round(Math.sin(tt * 2) * 1.5), 5, 5); }
    draw(c, o.key, frame, x, y - lift, does === "chat" || does === "sit" ? o.to.face : o.face, { item, turn, hop, alpha: o.show, bare: does === "sit" });
    if (SKY.now().rain > 0.4 && !INDOORS.has(here) && o.show > 0.5) { const colour = ["#ff7aa8", "#5cd0e8", "#ffd64a", "#b48af0"][o.i % 4]; const uy = Math.round(y - lift - hop - 84); c.fillStyle = "#2d1b3e"; c.fillRect(x - 1, uy, 3, 30); c.beginPath(); c.arc(x, uy + 5, 31, Math.PI, 0); c.fill(); c.fillStyle = colour; c.beginPath(); c.arc(x, uy + 4, 28, Math.PI, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(x, uy + 4, 10, 27, 0, Math.PI, 0); c.fill(); }
  }
  function things(all, c, t) { if (env.hidden()) return; list.forEach((o) => { if (o.show < 0.04) return; const sits = !o.going && o.now && o.now.does === "sit"; all.push({ y: o.y + o.dy + (sits ? 0.4 : 0), draw: () => person(o, c, t) }); }); }
  function over(c, view) { // what they say, on top of everything
    if (env.hidden()) return;
    bits.forEach((b) => { c.globalAlpha = Math.min(1, b.life * 3); c.fillStyle = b.colour; c.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size); }); c.globalAlpha = 1; c.textAlign = "center";
    list.forEach((o) => {
      const x = Math.round(o.x + o.dx); const top = Math.round(o.y + o.dy - 92);
      if (o.sayLeft > 0 && o.says) return words(c, x, top, o.says, FOLK[o.key].name, friends[o.key].hearts, Math.min(1, o.sayLeft * 4), view);
      if (o.emoteLeft > 0 && o.show > 0.5) { c.globalAlpha = Math.min(1, o.emoteLeft * 4); c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x + 20, top - 2, 12, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 20, top - 2, 10, 0, 7); c.fill(); c.fillStyle = o.emote === "\u2665" ? "#f04a78" : "#2d1b3e"; c.font = "15px Havoc, system-ui, sans-serif"; c.fillText(o.emote, x + 20, top + 3); c.globalAlpha = 1; }
    });
  }
  function words(c, x, bottom, text, name, hearts, alpha, view) {
    c.font = "15px Havoc, monospace"; const lines = []; let line = ""; text.split(" ").forEach((word) => { const next = line ? line + " " + word : word; if (c.measureText(next).width > 190 && line) { lines.push(line); line = word; } else line = next; }); lines.push(line);
    const w = Math.max(96, c.measureText(name).width + 30, ...lines.map((l) => c.measureText(l).width)) + 22; const h = lines.length * 17 + 34; const below = bottom - h - 8 < view.y + view.hud; const top = Math.round(below ? bottom + 106 : bottom - h - 8); const rim = 6; // under the feet, if the buttons at the top are in the way
    const left = Math.round(Math.max(view.x + rim, Math.min(view.x + view.w - w - rim, x - w / 2))); x = Math.max(left + 18, Math.min(left + w - 18, x));
    c.globalAlpha = alpha; c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(left - 3, top - 3, w + 6, h + 6, 11); if (below) { c.moveTo(x - 9, top); c.lineTo(x + 9, top); c.lineTo(x, top - 12); } else { c.moveTo(x - 9, top + h); c.lineTo(x + 9, top + h); c.lineTo(x, top + h + 12); } c.fill(); c.fillStyle = "#fff8ec"; c.beginPath(); c.roundRect(left, top, w, h, 9); if (below) { c.moveTo(x - 6, top + 1); c.lineTo(x + 6, top + 1); c.lineTo(x, top - 7); } else { c.moveTo(x - 6, top + h - 1); c.lineTo(x + 6, top + h - 1); c.lineTo(x, top + h + 7); } c.fill();
    c.fillStyle = "#c0467a"; c.fillText(name, left + w / 2, top + 16); for (let i = 0; i < FOLKDAY.hearts; i += 1) { c.fillStyle = i < hearts ? "#f04a78" : "#e2d4d0"; c.fillRect(left + w / 2 - 45 + i * 9, top + 21, 7, 4); }
    c.fillStyle = "#2d1b3e"; lines.forEach((l, i) => c.fillText(l, left + w / 2, top + 41 + i * 17)); c.globalAlpha = 1;
  }
  return { step, things, over, verb, use, draw, hearts: (key) => friends[key].hearts, lights: () => (env.hidden() ? [] : list.filter((o) => o.show > 0.5).map((o) => [o.x + o.dx, o.y + o.dy - 34, 58, 0.7])), get list() { return list; }, chart };
}
