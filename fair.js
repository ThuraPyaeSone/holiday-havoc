// The fun fair. Every ride is a map of its own that you play through your own eyes:
// a haunted house and Zombie land to walk around in, a shooting gallery, a roller coaster and the big wheel.
const FAIR_JOBS = {
  ferris: { name: "Sky wheel", how: ["Drag to look around. Tap the thing you are asked to find, and pop the balloons."], go: "Get in" },
  coaster: { name: "Comet coaster", how: ["Lean left and right to catch the coins: drag, tap a side, or use A and D.", "Tap or press Space inside a ring to go even faster. One lap, then the finish."], go: "Hold tight" },
  haunted: { name: "Boo Manor", how: ["Light the 6 lanterns and catch every ghost that comes out. Then the boss wakes up.", "Hold the beam on a ghost until it is caught. It pulls, so follow it! A flash makes them dizzy.", "Pink ghosts charge: step aside, or flash them. One vase hides the key to the treasure chest."], go: "Go in" },
  zombies: { name: "Zombie land", how: ["They only want a hug. Throw tomatoes before they get you!", "8 waves. After each one you choose a present. Hit a barrel and it goes boom!"], go: "Start" },
  ducks: { name: "Tin duck gallery", how: ["Tap what you want to hit. Golden ducks pay best, and hits in a row pay more.", "3 rounds of 30 seconds. Leave the hearts alone."], go: "Start" },
};
const FAIR_WALK = "Walk: left thumb or W A S D. Look: right thumb, arrows, or the edge of the screen.";
const FAIR_PAY = { zombie: 6, boss: 60, wave: 30, lantern: 20, ghost: 15, goldghost: 60, grump: 200, vase: 5, chest: 150, duck: 2, gold: 12, coin: 2, star: 10, spy: 20, balloon: 4 };

function makeFair(env) {
  const $ = (id) => document.getElementById(id);
  const canvas = $("fair-view");
  const c = canvas.getContext("2d");
  const PI = Math.PI; const TAU = PI * 2;
  const any = (a, b) => a + Math.random() * (b - a);
  const oneOf = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let on = false;
  let rnd = Math.random; // friends build the same house from the same number
  const seeded = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mixUp = (list) => { const l = list.slice(); for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  let G = null;
  let pal = "";
  let sent = 0;
  const pals = new Map();
  const keys = new Set();
  const mouse = { x: 0, y: 0, in: false, touch: false }; // where you point, 0 to 1
  const pics = {};
  const pic = (name) => { if (!pics[name]) { pics[name] = new Image(); pics[name].src = "art/fair/" + name + ".png"; } return pics[name]; };
  const LOOKS = ["walker0", "walker1", "bride0", "bride1", "miner0", "miner1", "ghost0", "ghost1", "pumpkin0", "pumpkin1", "bat0", "spider0", "duck0", "duck1", "target0", "tomato", "splat", "coin", "balloon", "heart", "bird", "tomb", "lamp0", "lamp1", "armour", "plant", "vase", "candles", "chair", "chandelier", "crown", "zap", "jar", "bat1", "spider1", "barrel", "key", "chest0", "chest1"];
  const ok = (image) => image.complete && image.naturalWidth > 0;

  // ---------- money, words and cards ----------
  function gain(many, x, y, colour) {
    many = Math.round(many * (1 + (G.perks.gold || 0) * 0.5));
    G.coins += many;
    env.earn(many);
    G.pops.push({ text: "+" + many, x: x ?? 0.5, y: y ?? 0.45, life: 1, colour: colour || "#ffd64a" });
  }
  function shout(text, life = 1.6, colour = "#fff") { G.big = { text, life, full: life, colour }; }
  const best = (job) => { const n = Number(env.store("fair-" + job)); return Number.isSafeInteger(n) && n > 0 ? n : 0; };
  function card(title, lines, go, done) {
    $("fair-title").textContent = title;
    $("fair-lines").replaceChildren(...lines.map((line) => { const p = document.createElement("p"); if (typeof line === "string") p.textContent = line; else p.append(...line); return p; }));
    $("fair-go").textContent = go;
    $("fair-done").hidden = !done;
    $("fair-card").hidden = false;
    cardButtons();
    $("fair-go").focus();
  }
  function cardButtons() { // with friends, or alone
    const team = TEAM.has(G.job) && env.online(); const open = team && openCall(G.job);
    $("fair-solo").hidden = !team;
    if (team) $("fair-go").textContent = open ? "Join " + env.name(open.from) : "With friends";
    else if (G.stage === "done") $("fair-go").textContent = "Again";
  }
  function begin(job, join) {
    if (!FAIR_JOBS[job]) return;
    on = true;
    keys.clear(); fingers.clear();
    LOOKS.forEach(pic);
    G = fresh(job);
    G.stage = "card";
    $("fair").hidden = false;
    $("fair").setAttribute("aria-label", FAIR_JOBS[job].name);
    $("fair-top").hidden = true;
    const top = best(job);
    card(FAIR_JOBS[job].name, [...FAIR_JOBS[job].how, ...(job === "haunted" ? ["Walk: left thumb, or W A S D and Shift to run. Look: right thumb, or the mouse. Beam: hold the lamp button, the mouse or Space. Flash: the star, a tap, or F."] : job === "zombies" ? [FAIR_WALK] : []), ...(top ? ["Your best: " + top.toLocaleString("en") + " coins"] : [])], FAIR_JOBS[job].go);
    if (join) start();
  }
  function start(alone) {
    if (!on) return;
    const { job } = G;
    if (TEAM.has(job) && env.online() && alone !== true) {
      const open = openCall(job); const seed = open ? open.seed : Math.floor(Math.random() * 1e9);
      G = fresh(job, seed); G.co = { lead: !open, s: open ? open.s : Math.floor(Math.random() * 1e12), from: open ? open.from : env.id(), seed, next: 0, cry: 0, heard: performance.now() };
      if (open) { G.me.x += any(-0.8, 0.8); G.safe = 2; }
    } else if (G.stage === "done") G = fresh(job);
    G.stage = "play";
    $("fair-card").hidden = true;
    $("fair-top").hidden = false;
    document.activeElement?.blur();
    env.play("win", 0.4);
    G.begin?.();
  }
  function finish(title, line) {
    if (G.stage !== "play") return;
    G.stage = "done";
    if (locked()) document.exitPointerLock();
    const was = best(G.job);
    G.picking = null; $("fair-perks").hidden = true;
    if (G.co && G.co.lead) tell("bye");
    if (G.coins > was) env.store("fair-" + G.job, G.coins);
    env.play("win", 0.7);
    const coin = document.createElement("i"); coin.className = "coin";
    card(title, [[coin, " " + G.coins.toLocaleString("en")], line, ...(G.coins > was && was ? ["A new record!"] : [])], "Again", true);
  }
  function leave() {
    if (!on) return;
    const { coins, stage, job } = G;
    if (stage === "play") tell("bye");
    $("fair-perks").hidden = true;
    if (stage === "play" && coins > best(job)) env.store("fair-" + job, coins);
    on = false;
    G = null;
    if (locked()) document.exitPointerLock();
    keys.clear(); fingers.clear();
    $("fair").hidden = true;
    if (stage === "play" && coins) env.tip("You won " + coins.toLocaleString("en") + " coins.");
  }
  function fresh(job, seed) {
    rnd = seed === undefined ? Math.random : seeded(seed);
    const made = MAKE[job](); rnd = Math.random;
    return { job, stage: "card", t: 0, coins: 0, pops: [], bits: [], big: null, hearts: 0, flash: 0, hurt: 0, line: "", perks: {}, pals: new Map(), gone: new Set(), ids: 0, help: 0, combo: 0, comboFor: 0, ...made };
  }

  // ---------- a walk through a map of blocks ----------
  // Everything is worked out pixel by pixel on a small picture, which is then blown up.
  const T = 64;
  const rgb = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  const hex = (text) => { const n = parseInt(text.slice(1), 16); return rgb(n >> 16, n >> 8 & 255, n & 255); };
  function paintTile(paint) {
    const board = document.createElement("canvas");
    board.width = board.height = T;
    const pen = board.getContext("2d", { willReadFrequently: true });
    paint(pen);
    return new Uint32Array(pen.getImageData(0, 0, T, T).data.buffer);
  }
  const fill = (pen, colour, x, y, w, h) => { pen.fillStyle = colour; pen.fillRect(x, y, w, h); };
  const dice = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  function brick(pen, base, dark, light, h = 16, w = 32) {
    fill(pen, dark, 0, 0, T, T);
    for (let r = 0; r < T / h; r += 1) for (let i = -1; i < T / w + 1; i += 1) {
      const x = i * w + (r % 2) * w / 2; const k = dice(r * 9 + ((i + 2) % 2) * 3);
      fill(pen, base[Math.floor(k * base.length)], x + 1, r * h + 1, w - 2, h - 2);
      fill(pen, light, x + 1, r * h + 1, w - 2, 2);
      if (k > 0.6) fill(pen, dark, x + 6 + k * 8, r * h + 6, 5, 2);
    }
  }
  function paper(pen) { // striped wallpaper over wood
    fill(pen, "#4a2f6e", 0, 0, T, T);
    for (let x = 0; x < T; x += 16) fill(pen, "#553880", x, 0, 8, T);
    for (let y = 4; y < 42; y += 14) for (let x = 4; x < T; x += 16) { fill(pen, "#7a56a8", x - 1, y, 3, 7); fill(pen, "#7a56a8", x - 3, y + 2, 7, 3); }
    fill(pen, "#2a1836", 0, 43, T, 21); fill(pen, "#7a4a4e", 0, 44, T, 3);
    for (let x = 0; x < T; x += 16) { fill(pen, "#5a343e", x + 2, 49, 12, 12); fill(pen, "#70454a", x + 3, 50, 10, 2); }
  }
  let TILES = null;
  function tiles() {
    if (TILES) return TILES;
    const L = {};
    L.paper = paintTile(paper);
    const framed = (under) => (p) => { under(p); fill(p, "#241430", 14, 4, 36, 36); fill(p, "#d8a03a", 16, 6, 32, 32); fill(p, "#2d4a50", 20, 10, 24, 24); fill(p, "#cfe6b0", 26, 14, 12, 12); fill(p, "#6a3a5a", 22, 26, 20, 8); fill(p, "#1a1024", 27, 17, 4, 5); fill(p, "#1a1024", 34, 17, 4, 5); fill(p, "#ffffff", 28, 18, 2, 2); fill(p, "#ffffff", 35, 18, 2, 2); fill(p, "#ff9ab8", 25, 22, 3, 2); fill(p, "#ff9ab8", 37, 22, 3, 2); fill(p, "#7a4a6a", 24, 11, 16, 4); fill(p, "#7a4a6a", 23, 13, 3, 6); fill(p, "#7a4a6a", 39, 13, 3, 6); fill(p, "#a83a5a", 31, 23, 3, 2); fill(p, "#ffd64a", 30, 26, 5, 2); };
    L.portrait = paintTile(framed(paper));
    L.shelf = paintTile((p) => { fill(p, "#2a1836", 0, 0, T, T); fill(p, "#5a343e", 2, 2, 60, 60); for (let r = 0; r < 4; r += 1) { fill(p, "#1c1028", 4, 4 + r * 15, 56, 12); for (let i = 0, x = 5; x < 56; i += 1) { const w = 3 + Math.floor(dice(r * 20 + i) * 5); const h = 8 + Math.floor(dice(r * 31 + i) * 4); fill(p, ["#a83a4a", "#3a7a8a", "#c89a3a", "#6a4aa0", "#4a8a5a"][Math.floor(dice(r * 7 + i * 3) * 5)], x, 16 + r * 15 - h, w, h); x += w + 1; } fill(p, "#7a4a4e", 2, 16 + r * 15, 60, 3); } });
    const moonlit = (under) => (p) => { under(p); fill(p, "#241430", 14, 2, 36, 40); fill(p, "#1e2a5c", 17, 5, 30, 34); fill(p, "#ffe9a0", 31, 9, 10, 10); fill(p, "#1e2a5c", 29, 8, 7, 8); fill(p, "#3a4a8a", 17, 28, 30, 11); fill(p, "#141a3a", 22, 20, 3, 19); fill(p, "#141a3a", 18, 24, 10, 2); fill(p, "#5a343e", 30, 5, 3, 34); fill(p, "#5a343e", 17, 21, 30, 3); };
    L.window = paintTile(moonlit(paper));
    L.door = paintTile((p) => { paper(p); fill(p, "#241430", 6, 0, 52, T); fill(p, "#d8a03a", 8, 2, 48, 62); fill(p, "#a8283a", 11, 5, 42, 59); fill(p, "#d84a50", 11, 5, 42, 3); fill(p, "#7a1a2c", 16, 12, 14, 20); fill(p, "#7a1a2c", 34, 12, 14, 20); fill(p, "#7a1a2c", 16, 38, 14, 22); fill(p, "#7a1a2c", 34, 38, 14, 22); fill(p, "#ffd64a", 45, 34, 5, 5); });
    L.boards = paintTile((p) => { fill(p, "#3a2436", 0, 0, T, T); for (let r = 0; r < 4; r += 1) { fill(p, r % 2 ? "#4c303e" : "#543644", 0, r * 16 + 1, T, 14); fill(p, "#2a1828", (r * 23) % 64, r * 16, 2, 16); fill(p, "#5e3e4a", 0, r * 16 + 1, T, 1); } });
    L.carpet = paintTile((p) => { fill(p, "#6a1f3a", 0, 0, T, T); for (let y = 0; y < T; y += 16) for (let x = 0; x < T; x += 16) { fill(p, "#7e2a46", x + 4, y + 4, 8, 8); fill(p, "#c88a3a", x + 7, y + 7, 2, 2); } });
    L.ceiling = paintTile((p) => { fill(p, "#2c2048", 0, 0, T, T); fill(p, "#4a3260", 0, 0, T, 6); fill(p, "#4a3260", 0, 0, 6, T); fill(p, "#5e4274", 0, 0, T, 2); fill(p, "#5e4274", 0, 0, 2, T); fill(p, "#382a58", 18, 18, 34, 34); });
    L.crypt = paintTile((p) => brick(p, ["#6e7490", "#7c84a0", "#666c88"], "#3a3c56", "#98a0ba"));
    L.hedge = paintTile((p) => { fill(p, "#1c3a34", 0, 0, T, T); for (let i = 0; i < 260; i += 1) fill(p, ["#28523e", "#34684a", "#458258", "#1c3a34"][i % 4], Math.floor(dice(i) * T), Math.floor(dice(i + 500) * T), 4, 3); fill(p, "#5aa068", 0, 0, T, 3); });
    L.fence = paintTile((p) => { fill(p, "#1a2440", 0, 0, T, T); for (let i = 0; i < 40; i += 1) fill(p, "#223052", dice(i) * T, dice(i + 90) * T, 6, 3); fill(p, "#14101e", 0, 14, T, 4); fill(p, "#14101e", 0, 50, T, 4); for (let x = 3; x < T; x += 10) { fill(p, "#14101e", x, 6, 4, 58); fill(p, "#3c3a58", x, 6, 1, 58); fill(p, "#14101e", x + 1, 1, 2, 6); } });
    L.shack = paintTile((p) => { fill(p, "#2c1c2a", 0, 0, T, T); for (let x = 0; x < T; x += 11) { fill(p, x % 2 ? "#6e4a4a" : "#7c5650", x + 1, 0, 9, T); fill(p, "#8e6860", x + 1, 0, 2, T); fill(p, "#4a3038", x + 3, (x * 7) % 50, 5, 3); } fill(p, "#1a1024", 18, 14, 28, 24); fill(p, "#ffd070", 21, 17, 22, 18); fill(p, "#6e4a4a", 16, 22, 34, 4); fill(p, "#6e4a4a", 14, 30, 38, 4); });
    L.grass = paintTile((p) => { fill(p, "#2c4a44", 0, 0, T, T); for (let i = 0; i < 200; i += 1) fill(p, ["#34584c", "#27423e", "#3e6854"][i % 3], Math.floor(dice(i + 40) * T), Math.floor(dice(i + 840) * T), 3, 2); });
    L.path = paintTile((p) => { fill(p, "#4c4460", 0, 0, T, T); for (let i = 0; i < 26; i += 1) { const x = dice(i + 3) * 56; const y = dice(i + 77) * 56; fill(p, "#383248", x, y, 10, 8); fill(p, ["#625a7a", "#6e6688"][i % 2], x + 1, y + 1, 8, 6); } });
    L.water = paintTile((p) => { fill(p, "#2f8fd0", 0, 0, T, T); for (let y = 0; y < T; y += 16) for (let x = 0; x < T; x += 32) { const s = (y % 32) / 2; fill(p, "#5ab8ea", x + s, y + 4, 14, 3); fill(p, "#a8e4fa", x + s + 3, y + 4, 7, 1); fill(p, "#2478b4", x + s + 10, y + 10, 12, 2); } });
    const tent = (one, two) => (p) => { for (let x = 0; x < T; x += 16) { fill(p, one, x, 0, 8, T); fill(p, two, x + 8, 0, 8, T); } fill(p, "#ffd64a", 0, 0, T, 5); fill(p, "#8a4a1c", 0, 5, T, 2); };
    L.tent = paintTile(tent("#d8384e", "#fff0e2"));
    L.stars = paintTile((p) => { fill(p, "#2a2a6e", 0, 0, T, T); [[10, 12], [40, 8], [26, 30], [54, 34], [12, 50], [42, 54]].forEach(([x, y], i) => { const o = ["#ffd64a", "#ff8ad0", "#8ae0ff"][i % 3]; fill(p, o, x - 1, y - 4, 3, 9); fill(p, o, x - 4, y - 1, 9, 3); fill(p, "#fff", x, y, 1, 1); }); });
    L.planks = paintTile((p) => { fill(p, "#8a5a3a", 0, 0, T, T); for (let r = 0; r < 4; r += 1) { fill(p, r % 2 ? "#a87048" : "#b67c50", 0, r * 16 + 1, T, 14); fill(p, "#c89060", 0, r * 16 + 1, T, 1); fill(p, "#7a4c30", (r * 29 + 9) % 64, r * 16, 1, 16); } });
    const wall = (one, two, mark, wood, edge) => (p) => {
      fill(p, one, 0, 0, T, T);
      for (let x = 0; x < T; x += 16) fill(p, two, x, 0, 8, T);
      for (let y = 5; y < 42; y += 14) for (let x = 4; x < T; x += 16) { fill(p, mark, x - 1, y, 3, 7); fill(p, mark, x - 3, y + 2, 7, 3); }
      fill(p, "#2a1836", 0, 43, T, 21); fill(p, edge, 0, 44, T, 3);
      for (let x = 0; x < T; x += 16) { fill(p, wood, x + 2, 49, 12, 12); fill(p, edge, x + 3, 50, 10, 2); }
    };
    const rose = wall("#7a2c50", "#8c365c", "#c86a8a", "#6a3c40", "#a0625a"); const teal = wall("#1f5a66", "#286974", "#58b0a8", "#3c4a5a", "#6a8494");
    Object.entries({ rose, teal }).forEach(([key, under]) => { L[key] = paintTile(under); L[key + "Portrait"] = paintTile(framed(under)); L[key + "Window"] = paintTile(moonlit(under)); });
    L.gold = paintTile(wall("#6a4a86", "#7a589a", "#ffd064", "#5c3a58", "#c89a4a"));
    L.check = paintTile((p) => { for (let y = 0; y < 2; y += 1) for (let x = 0; x < 2; x += 1) { fill(p, (x + y) % 2 ? "#ddd6ee" : "#4a3f74", x * 32, y * 32, 32, 32); fill(p, (x + y) % 2 ? "#f6f2ff" : "#5c5088", x * 32 + 2, y * 32 + 2, 28, 2); } });
    L.moss = paintTile((p) => { brick(p, ["#5a7a74", "#688a80", "#4e6e6c"], "#34504e", "#8ab09a", 32, 32); });
    L.rug = paintTile((p) => { fill(p, "#23566a", 0, 0, T, T); for (let y = 0; y < T; y += 32) for (let x = 0; x < T; x += 32) { fill(p, "#2f7084", x + 6, y + 6, 20, 20); fill(p, "#e8c060", x + 14, y + 10, 4, 12); fill(p, "#e8c060", x + 10, y + 14, 12, 4); } });
    TILES = L;
    return L;
  }
  const looks = {}; // sprites as pixels
  function pixels(name, tint) {
    if (tint) {
      const key = name + tint;
      if (looks[key]) return looks[key];
      const plain = pixels(name);
      if (!plain) return null;
      const n = parseInt(tint.slice(1), 16); const [tr, tg, tb] = [n >> 16, n >> 8 & 255, n & 255];
      const data = plain.data.map((p) => (((p & 255) + (p >> 8 & 255) + (p >> 16 & 255)) < 260 ? p : (p & 0xff000000 | (p >> 16 & 255) * tb / 255 << 16 | (p >> 8 & 255) * tg / 255 << 8 | (p & 255) * tr / 255) >>> 0));
      return (looks[key] = { ...plain, data });
    }
    if (looks[name]) return looks[name];
    const image = pic(name);
    if (!ok(image)) return null;
    const board = document.createElement("canvas");
    board.width = image.naturalWidth; board.height = image.naturalHeight;
    const pen = board.getContext("2d", { willReadFrequently: true });
    pen.drawImage(image, 0, 0);
    looks[name] = { w: board.width, h: board.height, data: new Uint32Array(pen.getImageData(0, 0, board.width, board.height).data.buffer) };
    return looks[name];
  }
  let screen = null; // the small picture
  function lowRes() {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    const fine = G.job === "ferris" || G.job === "coaster"; // the view over the town is sharper
    const z = fine ? Math.max(1, Math.min(w, h) / 560) : Math.max(1.4, Math.min(w, h) / 250);
    const W = Math.max(120, Math.round(w / z)); const H = Math.max(120, Math.round(h / z));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; screen = null; }
    if (!screen) { const image = c.createImageData(W, H); screen = { U: fine ? Math.min(W, H) / 250 : 1, W, H, image, buf: new Uint32Array(image.data.buffer), deep: new Float32Array(W) }; }
    c.imageSmoothingEnabled = false;
    return screen;
  }
  const mix = (colour, k, fr, fg, fb) => { // k 0 to 256: how much of it is left in the fog
    const n = 256 - k;
    return (255 << 24 | (((colour >> 16 & 255) * k + fb * n) >> 8) << 16 | (((colour >> 8 & 255) * k + fg * n) >> 8) << 8 | (((colour & 255) * k + fr * n) >> 8)) >>> 0;
  };
  const cell = (m, x, y) => (m.cells[Math.floor(y) * m.w + Math.floor(x)] ?? 1);
  function rayWorld() {
    const { W, H, buf, deep, image } = lowRes();
    const m = G.map; const L = tiles();
    const { x: px, y: py, a } = G.me;
    const roofAt = m.high || 1;
    const F = G.F = m.wide ? Math.max(W * 0.5, H * 0.4) : Math.max(W * 0.62, H * 0.62);
    const bob = env.calm() ? 0 : Math.sin(G.me.walk * 9) * 0.018;
    const eye = 0.5 + bob;
    const hor = G.hor = Math.round(H * (m.wide && H > W ? 0.41 : 0.5) + G.me.pitch * F); // held upright: less ceiling
    const cos = Math.cos(a); const sin = Math.sin(a);
    const [fr, fg, fb] = m.fog;
    const floor = L[m.floor]; const path = L[m.path]; const roof = m.roof ? L[m.roof] : null;
    // floor, and the ceiling or the sky
    for (let y = 0; y < H; y += 1) {
      const below = y >= hor;
      const row = y * W;
      if (!below && !roof) {
        const k = clamp((y - hor + H * 0.75) / (H * 0.75), 0, 1);
        const [r0, g0, b0] = m.sky[0]; const [r1, g1, b1] = m.sky[1];
        const band = Math.floor(k * 14) / 14;
        buf.fill(rgb(r0 + (r1 - r0) * band, g0 + (g1 - g0) * band, b0 + (b1 - b0) * band), row, row + W);
        continue;
      }
      const d = below ? eye * F / Math.max(0.5, y - hor + 0.5) : (roofAt - eye) * F / Math.max(0.5, hor - y - 0.5);
      const k = Math.round(256 * clamp(1 - d / m.far, 0, 1));
      if (k <= 0) { buf.fill(rgb(fr, fg, fb), row, row + W); continue; }
      let wx = px + d * (cos + sin * (W / 2) / F); let wy = py + d * (sin - cos * (W / 2) / F);
      const dx = -sin * d / F; const dy = cos * d / F;
      const tile = below ? floor : roof;
      for (let x = 0; x < W; x += 1) {
        const tx = (wx * T) & 63; const ty = (wy * T) & 63;
        let t = tile;
        if (below && m.paths && m.paths[(wy | 0) * m.w + (wx | 0)]) t = path; else if (below && m.floors) t = L[m.floors[(wy | 0) * m.w + (wx | 0)]] || floor;
        buf[row + x] = mix(t[ty * T + tx], k, fr, fg, fb);
        wx += dx; wy += dy;
      }
    }
    if (!roof) { // stars and a moon that stay where they are in the sky
      for (let i = 0; i < 70; i += 1) {
        let s = (dice(i) * TAU - a) % TAU; if (s > PI) s -= TAU; if (s < -PI) s += TAU;
        if (Math.abs(s) > 1.2) continue;
        const x = Math.round(W / 2 + Math.tan(s) * F); const y = Math.round(hor - H * (0.12 + dice(i + 300) * 0.8));
        if (x >= 0 && x < W && y >= 0 && y < Math.min(H, hor)) buf[y * W + x] = i % 5 ? 0xffc8d8e8 : 0xffffffff;
      }
      let s = (1.1 - a) % TAU; if (s > PI) s -= TAU; if (s < -PI) s += TAU;
      if (Math.abs(s) < 1.2) { const mx = W / 2 + Math.tan(s) * F; const my = hor - H * 0.36; const r = H * 0.075; for (let y = Math.max(0, Math.floor(my - r)); y < Math.min(H, hor, my + r); y += 1) for (let x = Math.max(0, Math.floor(mx - r)); x < Math.min(W, mx + r); x += 1) { const q = Math.hypot(x - mx, y - my); if (q < r) buf[y * W + x] = Math.hypot(x - mx + r * 0.3, y - my - r * 0.2) < r * 0.22 || Math.hypot(x - mx - r * 0.35, y - my + r * 0.3) < r * 0.16 ? rgb(214, 206, 170) : q < r - 1.5 ? rgb(250, 242, 206) : rgb(226, 214, 170); } }
    }
    // walls
    for (let x = 0; x < W; x += 1) {
      const u = (x + 0.5 - W / 2) / F;
      const rx = cos - sin * u; const ry = sin + cos * u;
      let mx = Math.floor(px); let my = Math.floor(py);
      const ddx = Math.abs(1 / rx); const ddy = Math.abs(1 / ry);
      const sx = rx < 0 ? -1 : 1; const sy = ry < 0 ? -1 : 1;
      let tx = (rx < 0 ? px - mx : mx + 1 - px) * ddx; let ty = (ry < 0 ? py - my : my + 1 - py) * ddy;
      let side = 0; let what = 0; let n = 0;
      while (n < 60) { n += 1; if (tx < ty) { tx += ddx; mx += sx; side = 0; } else { ty += ddy; my += sy; side = 1; } if (mx < 0 || my < 0 || mx >= m.w || my >= m.h) break; what = m.cells[my * m.w + mx]; if (what) break; }
      const d = Math.max(0.05, side ? ty - ddy : tx - ddx);
      deep[x] = what ? d : 99;
      if (!what) continue;
      const tile = L[m.walls[what]] || L.paper;
      const at = side ? px + d * rx : py + d * ry;
      let tu = Math.floor((at - Math.floor(at)) * T); if ((side === 0 && rx < 0) || (side === 1 && ry > 0)) tu = T - 1 - tu;
      const high = m.high || (m.tall ? m.tall[what] || 1 : 1);
      const over = m.high ? L[m.above[what]] : null; // plain wallpaper above a picture or a bookcase
      const top = hor - (high - eye) * F / d; const low = hor + eye * F / d;
      let k = clamp(1 - d / m.far, 0, 1) * (side ? 0.78 : 1); k = Math.round(k * 256);
      const y0 = Math.max(0, Math.ceil(top)); const y1 = Math.min(H, Math.ceil(low));
      const step = T * high / (low - top); let v = (y0 - top) * step;
      const head = m.high ? (high - 1) * T : 0; // so much is above the tile
      for (let y = y0; y < y1; y += 1) {
        const p = v < head ? over[(Math.floor(v - head) % 42 + 42) % 42 * T + tu] : tile[(((v - head) | 0) & 63) * T + tu];
        buf[y * W + x] = mix(p, k, fr, fg, fb); v += step;
      }
    }
    // everybody and everything
    const list = G.things.map((o) => { const dx = o.x - px; const dy = o.y - py; return { o, d: dx * cos + dy * sin, side: -dx * sin + dy * cos }; }).filter((s) => s.d > 0.12 && s.d < m.far).sort((p, q) => q.d - p.d);
    list.forEach((s) => {
      const { o, d } = s;
      const look = pixels(typeof o.look === "function" ? o.look() : o.look, o.tint);
      o.box = null;
      if (!look) return;
      const h = o.h * F / d; const w = h * look.w / look.h;
      const sx = W / 2 + s.side * F / d; const base = hor + (eye - (o.z || 0)) * F / d;
      const x0 = Math.max(0, Math.floor(sx - w / 2)); const x1 = Math.min(W, Math.ceil(sx + w / 2));
      const y0 = Math.max(0, Math.floor(base - h)); const y1 = Math.min(H, Math.ceil(base));
      o.box = [sx - w / 2, base - h, w, h, d];
      if (x0 >= x1 || y0 >= y1) return;
      const k = o.lit ? 256 : Math.round(256 * clamp(1.08 - d / m.far, 0, 1));
      const flash = o.flash > 0;
      for (let x = x0; x < x1; x += 1) {
        if (deep[x] < d) continue;
        let u = Math.floor((x - sx + w / 2) / w * look.w); if (u < 0 || u >= look.w) continue;
        if (o.flip) u = look.w - 1 - u;
        for (let y = y0; y < y1; y += 1) {
          const v = Math.floor((y - base + h) / h * look.h);
          const p = look.data[v * look.w + u];
          if (!(p >>> 24)) continue;
          if (o.ghostly && (x + y) % 2) continue;
          buf[y * W + x] = flash ? 0xffffffff : k >= 256 ? p : mix(p, k, fr, fg, fb);
        }
      }
    });
    c.putImageData(image, 0, 0);
  }
  const free = (x, y, r = 0.22) => !(G.stands || []).some((o) => !o.gone && Math.hypot(o.x - x, o.y - y) < 0.34 && Math.hypot(o.x - G.me.x, o.y - G.me.y) > Math.hypot(o.x - x, o.y - y)) && ![[-r, -r], [r, -r], [-r, r], [r, r]].some(([dx, dy]) => cell(G.map, x + dx, y + dy));
  function walk(dt) { // you
    const me = G.me;
    let f = 0; let s = 0; let turn = 0;
    if (keys.has("w") || keys.has("arrowup")) f += 1;
    if (keys.has("s") || keys.has("arrowdown")) f -= 1;
    if (keys.has("a")) s -= 1;
    if (keys.has("d")) s += 1;
    if (keys.has("arrowleft") || keys.has("q")) turn -= 1;
    if (keys.has("arrowright") || keys.has("e")) turn += 1;
    fingers.forEach((o) => { if (o.kind !== "walk") return; const far = Math.hypot(o.dx, o.dy); if (far < 8) return; const k = Math.min(1, far / 46) / far; s += o.dx * k; f -= o.dy * k; });
    if (mouse.in && !mouse.touch && !(G.job === "haunted" && locked())) { if (mouse.x > 0.84) turn += (mouse.x - 0.84) / 0.16; if (mouse.x < 0.16) turn -= (0.16 - mouse.x) / 0.16; }
    const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
    if (G.job === "haunted") { // softer, and faster when you push the stick all the way or hold Shift
      const ease = Math.min(1, dt * 13);
      me.f = (me.f || 0) + (f - (me.f || 0)) * ease; me.s = (me.s || 0) + (s - (me.s || 0)) * ease; me.turn = (me.turn || 0) + (turn - (me.turn || 0)) * ease;
      ({ f, s, turn } = me);
      let run = keys.has("shift"); fingers.forEach((o) => { if (o.kind === "walk" && Math.hypot(o.dx, o.dy) > 52) run = true; });
      me.run = (me.run || 0) + ((run && len > 0.5 && !G.beaming ? 1 : 0) - (me.run || 0)) * Math.min(1, dt * 6);
      G.speed = ((G.beaming ? 2.3 : 2.9) + me.run * 1.7) * (1 + perk("boots") * 0.15);
    }
    me.a += turn * 2.3 * dt;
    const v = G.down ? 0 : (G.speed || 2.5) * dt;
    if (Math.hypot(f, s) > 0.05) {
      const dx = (Math.cos(me.a) * f - Math.sin(me.a) * s) * v; const dy = (Math.sin(me.a) * f + Math.cos(me.a) * s) * v;
      if (free(me.x + dx, me.y)) me.x += dx;
      if (free(me.x, me.y + dy)) me.y += dy;
      const was = Math.floor(me.walk * 9 / PI);
      me.walk += v * 0.42;
      if (Math.floor(me.walk * 9 / PI) !== was) env.note(G.job === "haunted" ? 92 : 74, 0.05, "triangle");
    }
  }
  const aim = () => { // where a tap goes: an angle, and up or down
    const { W, H } = screen || { W: 300, H: 200 };
    const at = mouse.touch || mouse.in ? mouse : { x: 0.5, y: 0.5 };
    return { x: at.x * W, y: at.y * H, a: G.me.a + Math.atan2(at.x * W - W / 2, G.F || W), up: (G.hor - at.y * H) / (G.F || W) };
  };
  const sees = (x0, y0, x1, y1) => { const far = Math.hypot(x1 - x0, y1 - y0); const n = Math.ceil(far * 5); for (let i = 1; i < n; i += 1) if (cell(G.map, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
  const between = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
  function burst(x, y, colours, many = 16) { for (let i = 0; i < many; i += 1) { const a = any(0, TAU); const v = any(0.1, 0.55); G.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.2, life: any(0.4, 0.9), colour: oneOf(colours) }); } }
  const boxAt = (o) => (o.box ? [(o.box[0] + o.box[2] / 2) / screen.W, (o.box[1] + o.box[3] * 0.4) / screen.H] : [0.5, 0.5]);
  function smallMap(list, seen) { // in the corner
    const { W } = screen; const m = G.map; const s = 3; const x0 = W - m.w * s - 6; const y0 = 26;
    c.globalAlpha = 0.72; c.fillStyle = "#140c24"; c.fillRect(x0 - 2, y0 - 2, m.w * s + 4, m.h * s + 4);
    for (let y = 0; y < m.h; y += 1) for (let x = 0; x < m.w; x += 1) { const i = y * m.w + x; if (seen && !seen[i]) continue; c.fillStyle = m.cells[i] ? "#5a4a80" : "#c8b8e8"; c.fillRect(x0 + x * s, y0 + y * s, s, s); }
    c.globalAlpha = 1;
    list.forEach(([x, y, colour]) => { c.fillStyle = colour; c.fillRect(Math.round(x0 + x * s - 1), Math.round(y0 + y * s - 1), 3, 3); });
    const { x, y, a } = G.me; c.fillStyle = "#fff"; c.fillRect(Math.round(x0 + x * s - 1), Math.round(y0 + y * s - 1), 3, 3); c.fillRect(Math.round(x0 + (x + Math.cos(a) * 1.2) * s), Math.round(y0 + (y + Math.sin(a) * 1.2) * s), 2, 2);
  }

  // ---------- Boo Manor ----------
  // Nine rooms with wide doorways. The ballroom is in the middle, you come in from the south.
  const ROOMS = [
    { name: "Library", wall: ["shelf", "shelf", "paper"], above: "paper", floor: "boards", things: ["chair", "candles"] }, { name: "Gallery", wall: ["rosePortrait", "rose", "rosePortrait"], above: "rose", floor: "carpet", things: ["armour", "vase"] },
    { name: "Winter garden", wall: ["tealWindow", "teal", "tealWindow"], above: "teal", floor: "moss", things: ["plant", "plant"] }, { name: "Blue parlour", wall: ["teal", "teal", "tealPortrait"], above: "teal", floor: "rug", things: ["chair", "vase"] },
    { name: "Dining room", wall: ["rose", "roseWindow", "rose"], above: "rose", floor: "boards", things: ["candles", "chair"] }, { name: "Armoury", wall: ["paper", "crypt", "paper"], above: "paper", floor: "moss", things: ["armour", "armour"] },
    { name: "Music room", wall: ["paper", "window", "paper"], above: "paper", floor: "rug", things: ["candles", "plant"] },
  ];
  const BALLROOM = { name: "Ballroom", wall: ["gold"], above: "gold", floor: "check", things: ["candles"] };
  const HALL = { name: "Entrance hall", wall: ["rose", "rosePortrait"], above: "rose", floor: "carpet", things: ["armour", "plant"] };
  const RW = 7; const RH = 6;
  function manor() {
    const w = 3 * (RW + 1) + 1; const h = 3 * (RH + 1) + 1;
    const cells = new Uint8Array(w * h).fill(1);
    const mixed = mixUp(ROOMS);
    const rooms = Array.from({ length: 9 }, (_, i) => { const cx = i % 3; const cy = Math.floor(i / 3); return { ...(i === 4 ? BALLROOM : i === 7 ? HALL : mixed.pop()), i, x: cx * (RW + 1) + 1, y: cy * (RH + 1) + 1, mx: cx * (RW + 1) + 1 + RW / 2, my: cy * (RH + 1) + 1 + RH / 2 }; });
    const walls = [""]; const above = [""];
    const kind = (tile, over) => { let n = walls.findIndex((v, i) => i && v === tile && above[i] === over); if (n < 0) { n = walls.length; walls.push(tile); above.push(over); } return n; };
    const floors = new Array(w * h).fill("boards");
    rooms.forEach((o) => { for (let y = -1; y <= RH; y += 1) for (let x = -1; x <= RW; x += 1) { const i = (o.y + y) * w + o.x + x; const inside = x >= 0 && y >= 0 && x < RW && y < RH; if (inside) { cells[i] = 0; floors[i] = o.floor; } else if (cells[i]) cells[i] = kind(o.wall[(x + y * 2 + 9) % o.wall.length], o.above); } });
    // doorways, three wide. A few stay shut, but you can always get everywhere.
    const doors = [];
    rooms.forEach((o, i) => { if (i % 3 < 2) doors.push([i, i + 1]); if (i < 6) doors.push([i, i + 3]); });
    const reach = (list) => { const got = new Set([7]); let more = true; while (more) { more = false; list.forEach(([p, q]) => { if (got.has(p) !== got.has(q)) { got.add(p); got.add(q); more = true; } }); } return got.size === 9; };
    let ways = doors.slice();
    mixUp(doors).forEach((d) => { if (ways.length > 9 && !d.includes(4) && reach(ways.filter((o) => o !== d))) ways = ways.filter((o) => o !== d); });
    ways.forEach(([p, q]) => { const o = rooms[p]; const side = q === p + 1; for (let k = 0; k < (side ? 2 : 3); k += 1) { const i = side ? (o.y + 2 + k) * w + o.x + RW : (o.y + RH) * w + o.x + 2 + k; cells[i] = 0; floors[i] = "boards"; } });
    const door = (h - 1) * w + rooms[7].x + 3;
    cells[door] = kind("door", "rose");
    return { w, h, cells, door, rooms, walls, above, floors, high: 1.55, wide: true, floor: "boards", path: "carpet", roof: "ceiling", fog: [22, 14, 44], far: 11 };
  }
  // ---------- Zombie land ----------
  function graveyard() {
    const w = 24; const h = 24;
    const cells = new Uint8Array(w * h);
    for (let i = 0; i < w; i += 1) cells[i] = cells[(h - 1) * w + i] = cells[i * w] = cells[i * w + w - 1] = 1;
    [[4, 4, 3, 2, 2], [16, 4, 4, 3, 4], [4, 16, 3, 3, 4], [17, 17, 3, 2, 2], [10, 5, 1, 3, 3], [13, 5, 1, 3, 3], [5, 11, 4, 1, 3], [15, 12, 4, 1, 3], [10, 17, 1, 3, 3], [13, 17, 1, 3, 3]].forEach(([x, y, a, b, what]) => { for (let j = 0; j < b; j += 1) for (let i = 0; i < a; i += 1) cells[(y + j) * w + x + i] = what; });
    const paths = Uint8Array.from(cells, (_, i) => (Math.abs((i % w) - 11.5) < 1.2 || Math.abs(Math.floor(i / w) - 12.5) < 1 ? 1 : 0));
    return { w, h, cells, paths, walls: ["", "fence", "crypt", "hedge", "shack"], tall: [1, 1, 1.25, 0.8, 1.2], floor: "grass", path: "path", fog: [44, 38, 86], far: 15, sky: [[16, 14, 48], [112, 72, 140]] };
  }
  const MAKE = {
    haunted() {
      const map = manor();
      const things = [];
      const put = (kind, x, y, more) => { const o = { kind, look: kind, x, y, h: 0.8, ...more }; things.push(o); return o; };
      map.rooms.forEach((o) => {
        const corners = mixUp([[0.45, 0.45], [RW - 0.45, 0.45], [0.45, RH - 0.45], [RW - 0.45, RH - 0.45]]);
        const list = o.i === 4 ? ["candles", "candles", "armour", "armour"] : [...o.things, "vase"];
        list.forEach((what, i) => put(what, o.x + corners[i][0], o.y + corners[i][1], { solid: true, h: { armour: 1.05, plant: 0.95, vase: 0.6, chair: 0.75, candles: 0.95 }[what], lit: what === "candles" }));
        o.free = [o.x + corners[3][0], o.y + corners[3][1]];
        put("chandelier", o.mx, o.my, { h: 0.55, z: 0.95, lit: true });
      });
      const dark = mixUp(map.rooms.filter((o) => o.i !== 4 && o.i !== 7));
      dark.slice(0, 6).forEach((o, n) => put("lamp", o.mx, o.my, { h: 0.95, n, room: o.i, solid: true, look() { return this.on ? "lamp1" : "lamp0"; }, lit: true }));
      dark.slice(6).forEach((o) => put("heart", o.mx, o.my, { h: 0.3, z: 0.2, lit: true }));
      put("chest", ...dark[2].free, { h: 0.5, solid: true, lit: true, look() { return this.open ? "chest1" : "chest0"; } });
      const vases = things.filter((o) => o.kind === "vase" && Math.hypot(o.x - dark[2].mx, o.y - dark[2].my) > 5); vases[Math.floor(rnd() * vases.length)].key = true;
      const start = map.rooms[7];
      return { map, things, stands: things.filter((o) => o.solid), me: { x: start.mx, y: start.y + RH - 0.7, a: -PI / 2, pitch: 0, walk: 0 }, speed: 2.9, hearts: 4, found: 0, caught: 0, power: 1, zapAt: 0, beam: null, beaming: false, part: "lamps", room: null, seen: new Uint8Array(map.w * map.h), safe: 0, step: hauntStep, draw: hauntDraw, tap: () => {} };
    },
    zombies() {
      return { map: graveyard(), things: [[8.5, 8.5], [16, 9], [7, 21], [20.5, 14.5], [3, 8], [21, 21], [3, 21], [21, 3], [2.5, 2.5]].map(([x, y]) => ({ kind: "grave", look: "tomb", x, y, h: 0.55 })), me: { x: 11.8, y: 12.5, a: -PI / 2, pitch: 0, walk: 0 }, speed: 2.7, hearts: 3, wave: 0, left: 0, spawn: 0, rest: 1.2, throwAt: 0, flow: null, flowAt: 0, power: "", powerLeft: 0, safe: 0, step: zombieStep, draw: zombieDraw, tap: throwTomato };
    },
    ducks() {
      const w = 15; const h = 13;
      const cells = new Uint8Array(w * h);
      for (let i = 0; i < cells.length; i += 1) { const x = i % w; const y = Math.floor(i / w); if (!x || !y || x === w - 1 || y === h - 1) cells[i] = y === 0 ? 2 : 1; }
      return { map: { w, h, cells, walls: ["", "tent", "stars"], tall: [1, 2, 2], floor: "planks", path: "water", paths: Uint8Array.from(cells, (_, i) => (i < w * 9 ? 1 : 0)), fog: [40, 24, 60], far: 26, sky: [[60, 20, 60], [150, 50, 90]] }, things: [], me: { x: 7.5, y: 11.2, a: -PI / 2, pitch: 0.06, walk: 0 }, round: 0, left: 0, next: 0, combo: 0, hits: 0, shots: 0, gun: 0, step: duckStep, draw: duckDraw, tap: duckTap };
    },
    coaster: () => makeCoaster(),
    ferris: () => makeFerris(),
  };

  // ---------- friends come along ----------
  // The one who started runs the monsters and tells the others ten times a second where they are.
  // Everybody moves, throws and catches for themselves, and everybody gets the coins.
  const TYPES = ["walker", "bride", "miner", "bat", "spider", "pumpkin", "queen", "king", "shy", "bold", "gold", "imp", "grump"];
  const TEAM = new Set(["haunted", "zombies"]);
  let call = null; // somebody plays, and you can come along
  const openCall = (job) => (call && performance.now() - call.at < 5000 && (!job || call.job === job) && env.players().includes(call.from) ? call : null);
  const lead = () => !G.co || G.co.lead;
  const tell = (a, more) => { if (G && G.co) env.send({ k: "fair", a, s: G.co.s, ...more }); };
  const folk = () => [{ id: "", x: G.me.x, y: G.me.y, down: G.down }, ...G.pals.values()];
  const nearest = (o) => { let best = null; let low = 1e9; folk().forEach((p) => { if (p.down) return; const d = Math.hypot(p.x - o.x, p.y - o.y); if (d < low) { low = d; best = p; } }); return best || G.me; };
  const perk = (key) => G.perks[key] || 0;
  const isFoe = (o) => o.kind === "zombie" || o.kind === "ghost" || o.kind === "boss";
  function newFoe(what, x, y, more) {
    const o = TYPES.indexOf(what) < 8 ? zombie(what, x, y) : ghost(what, x, y);
    const many = G.pals.size;
    o.id = ++G.ids; if (many) { const more1 = ["queen", "king", "grump"].includes(what) ? 0.7 : 0.25; o.hp = o.full = o.full * (1 + many * more1); }
    Object.assign(o, more); G.things.push(o); return o;
  }
  const small = (v, k = 100) => Math.round(v * k);
  const snapshot = () => ({ w: G.wave || 0, l: G.left || 0, b: G.part === "boss" ? 1 : 0, r: G.things.reduce((sum, o) => (o.kind === "barrel" ? sum | 1 << o.n : sum), 0), m: G.things.reduce((sum, o) => (o.kind === "lamp" && o.on ? sum | 1 << o.n : sum), 0),
    f: G.things.filter((o) => isFoe(o) && !o.gone).map((o) => [o.id, TYPES.indexOf(o.what), small(o.x), small(o.y), small(o.hp, 10), small(o.full, 10), (o.charge > 1.1 ? 1 : 0) | (o.charge > 0 ? 2 : 0) | (o.dizzy > 0 ? 4 : 0) | (o.held > 0 ? 8 : 0), small(o.rise)]) });
  function follow(d) { // what the leader sees
    if (!Array.isArray(d.f) || d.f.length > 60) return;
    if (!G.co.synced) { G.co.synced = true; if (G.job === "zombies") { barrels(); G.things = G.things.filter((o) => o.kind !== "barrel" || d.r & 1 << o.n); } }
    if (Number.isInteger(d.w)) G.wave = d.w; if (Number.isInteger(d.l)) G.left = d.l;
    if (G.job === "haunted") {
      G.things.forEach((o) => { if (o.kind === "lamp" && !o.on && d.m & 1 << o.n) { o.on = true; G.found += 1; G.map.far = 11 + G.found * 1.6; } });
      if (d.b && G.part !== "boss") G.part = "boss";
    }
    const seen = new Set();
    d.f.forEach((v) => {
      if (!Array.isArray(v) || !v.every(Number.isFinite) || !TYPES[v[1]] || G.gone.has(v[0])) return;
      const [id, type, x, y, hp, full, flags, rise] = v; seen.add(id);
      let o = G.things.find((q) => q.id === id);
      if (!o) { const what = TYPES[type]; o = type < 8 ? zombie(what, x / 100, y / 100) : ghost(what, x / 100, y / 100); o.id = id; G.things.push(o); if (o.kind === "boss") wokeUp(); }
      Object.assign(o, { tx: x / 100, ty: y / 100, hp: hp / 10, full: full / 10, charge: flags & 1 ? 1.5 : flags & 2 ? 0.5 : 0, dizzy: flags & 4 ? 1 : 0, held: flags & 8 ? 0.3 : 0, rise: rise / 100 });
    });
    G.things.forEach((o) => { if (isFoe(o) && !seen.has(o.id)) o.gone = true; });
  }
  function glide(o, dt) { // between two messages
    const k = Math.min(1, dt * 9); if (o.tx !== undefined) { o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; }
    if (o.kind === "zombie") { o.h = o.size; o.z = o.up + (o.rise - 1) * o.h; } else { o.h = o.size * o.rise; o.z = 0.14 + Math.sin(G.t * 2.4 + o.seed) * 0.06; }
  }
  function together(dt) {
    const now = performance.now();
    G.pals.forEach((p, id) => {
      const k = Math.min(1, dt * 9); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k;
      if (now - p.at > 5000) dropPal(id);
    });
    if ((G.co.next -= dt) <= 0) {
      G.co.next = 0.1;
      tell("p", { job: G.job, x: small(G.me.x), y: small(G.me.y), d: small(between(G.me.a, 0)), dn: G.down ? 1 : 0, b: G.beam ? G.beam.id : 0, st: perk("strong"), pk: G.picking ? 1 : 0 });
      if (G.co.lead) tell("s", snapshot());
    }
    if (G.co.lead && (G.co.cry -= dt) <= 0) { G.co.cry = 1.5; tell("open", { job: G.job, seed: G.co.seed }); }
    if (!G.co.lead && now - G.co.heard > 7000) return finish("Your friend has gone home", "Thanks for the help!");
    // a friend is down: stand next to them for a moment
    const hurt1 = G.down ? null : [...G.pals.entries()].find(([, p]) => p.down && Math.hypot(p.x - G.me.x, p.y - G.me.y) < 1.2);
    if (hurt1) { G.help += dt; if (G.help > 2.2) { G.help = 0; tell("up", { to: hurt1[0] }); hurt1[1].down = false; env.play("perfect"); shout("You helped " + env.name(hurt1[0]) + "!", 1.4, "#8af0ff"); gain(10); } } else G.help = 0;
    if (G.down && (G.downFor += dt) > 25 && G.job === "haunted") standUp(1);
    if (G.co.lead && folk().every((p) => p.down)) { tell("end", { win: 0 }); lose(); }
    return undefined;
  }
  function dropPal(id) { if (G.pals.delete(id)) { G.things = G.things.filter((o) => o.pal !== id); shout(env.name(id) + " went home", 1.4); } }
  function meetPal(id, d) {
    if (![d.x, d.y, d.d].every(Number.isFinite)) return;
    let p = G.pals.get(id);
    if (!p) {
      if (G.pals.size >= 3) return;
      p = { id, x: d.x / 100, y: d.y / 100 }; G.pals.set(id, p);
      G.things.push({ kind: "pal", pal: id, x: p.x, y: p.y, h: 0.98, lit: true, look: () => palLook(id, p) });
      shout(env.name(id) + " is here!", 1.6, "#8af0ff"); env.play("win", 0.5);
    }
    p.moving = Math.hypot(d.x / 100 - p.x, d.y / 100 - p.y) > 0.06;
    Object.assign(p, { tx: d.x / 100, ty: d.y / 100, a: d.d / 100, down: d.dn === 1, beam: Number.isInteger(d.b) ? d.b : 0, strong: clamp(Number(d.st) || 0, 0, 3), picking: d.pk === 1, at: performance.now() });
  }
  function palLook(id, p) { // your friend as pixels, made again now and then until every picture is there
    const pose = p.moving ? Math.floor(G.t * 6) % 2 : 0; const key = "pal" + id + pose; const hero = env.hero(id);
    if (!hero) return "tomb";
    if (!looks[key] || (looks[key].tries < 6 && performance.now() - looks[key].at > 700)) {
      const tries = (looks[key]?.tries || 0) + 1; const board = document.createElement("canvas"); board.width = 96; board.height = 92;
      const pen = board.getContext("2d", { willReadFrequently: true }); pen.imageSmoothingEnabled = false;
      env.figure(pen, hero, env.fit(id), pose, 48, 20, 72, 1);
      looks[key] = { w: 96, h: 92, tries, at: performance.now(), data: new Uint32Array(pen.getImageData(0, 0, 96, 92).data.buffer) };
    }
    return key;
  }
  function harm(words) { // something caught you
    if (G.safe > 0 || G.down || G.picking) return false;
    if (perk("shield") && !(G.shieldAt > G.t)) { G.shieldAt = G.t + 25; G.safe = 1.4; env.play("chime", 0.7); shout("Shield!", 0.9, "#8af0ff"); return true; }
    G.hearts -= 1; G.safe = 1.9; G.hurt = 0.6; env.play("hurt", 0.7); shout(words, 0.9, "#ff8a9a");
    if (G.hearts > 0) return true;
    if (!G.pals.size) { if (G.co) tell("end", { win: 0 }); lose(); return true; }
    G.down = true; G.downFor = 0; G.firing = G.hold = false; shout("A friend can help you up!", 2.4, "#ffd64a");
    return true;
  }
  function standUp(hearts) { if (!G.down) return; G.down = false; G.hearts = hearts; G.safe = 3; env.play("win", 0.6); shout("Up again!", 1.4, "#b8ff9a"); }
  const lose = () => (G.job === "zombies" ? finish("Caught in a group hug!", "You reached wave " + G.wave + " of " + WAVES + ".") : finish("The ghosts win!", G.caught + " ghosts caught. They still want to be friends."));
  const winIt = () => (G.job === "zombies" ? finish("Zombie land is safe!", "They are all asleep with a full tummy.") : finish("The manor is quiet!", G.caught + " ghosts in the lamp, Grandpa Grumblesheet too."));
  function receiveTeam(d, from) {
    if (d.a === "open") { if (TEAM.has(d.job) && Number.isSafeInteger(d.s) && Number.isSafeInteger(d.seed)) call = { id: "fair" + d.s, s: d.s, from, job: d.job, seed: d.seed, at: performance.now() }; if (on && G.stage === "card") cardButtons(); return; }
    if (d.a === "bye" && call && call.s === d.s && call.from === from) call = null;
    if (!on || !G.co || d.s !== G.co.s || G.stage !== "play") return;
    const boss = from === G.co.from;
    if (boss) G.co.heard = performance.now();
    const foe = Number.isInteger(d.i) ? G.things.find((o) => o.id === d.i && !o.gone) : null;
    if (d.a === "p") meetPal(from, d);
    else if (d.a === "bye") { if (boss) finish("Your friend has gone home", "Thanks for the help!"); else dropPal(from); }
    else if (d.a === "up" && d.to === env.id()) { standUp(2); }
    else if (d.a === "shot" && [d.x, d.y, d.d, d.u].every(Number.isFinite)) toss(d.x / 100, d.y / 100, d.d / 100, clamp(d.u / 100, -1, 1), false);
    else if (d.a === "boom") blow(d.i);
    else if (G.co.lead) {
      if (d.a === "hit" && foe) wound(foe, clamp(Number(d.n) || 0, 0, 8), d.c === 1);
      if (d.a === "hug" && foe) backOff(foe);
      if (d.a === "lamp") { const lamp = G.things.find((o) => o.kind === "lamp" && o.n === d.n && !o.on); if (lamp) lightUp(lamp); }
      if (d.a === "zap" && [d.x, d.y, d.d].every(Number.isFinite)) dazzle(d.x / 100, d.y / 100, d.d / 100, false);
    } else if (boss) {
      if (d.a === "s") follow(d);
      if (d.a === "die") { G.gone.add(d.i); if (foe) { foe.gone = true; fell(foe); } }
      if (d.a === "lob" && [d.x, d.y, d.d].every(Number.isFinite)) lob(d.x / 100, d.y / 100, d.d / 100);
      if (d.a === "lamp") { const lamp = G.things.find((o) => o.kind === "lamp" && o.n === d.n); if (lamp) lampOn(lamp, d.g); }
      if (d.a === "wave" && Number.isInteger(d.w)) newWave(d.w);
      if (d.a === "clear") cleared();
      if (d.a === "pick") pickOne();
      if (d.a === "end") (d.win === 1 ? winIt : lose)();
    }
  }
  const lob = (x, y, d) => { G.things.push({ kind: "pumpkin", look: "pumpkin1", x, y, z: 0.25, h: 0.34, lit: true, vx: Math.cos(d) * 2.7, vy: Math.sin(d) * 2.7, life: 3.2 }); env.play("dash", 0.4); };
  const throwOne = (o, d) => { lob(o.x, o.y, d); tell("lob", { x: small(o.x), y: small(o.y), d: small(d) }); };
  function rolling(o, far, dt) { o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt; o.z = 0.2 + Math.abs(Math.sin(o.life * 6)) * 0.12; if (far < 0.45 && !G.down) { o.gone = true; harm("Splat!"); } else if (o.life <= 0 || cell(G.map, o.x, o.y)) o.gone = true; }

  // ---------- a present: choose one of three ----------
  const PERKS = {
    zombies: { multi: ["One more tomato", "Throw them side by side", 3], big: ["Bigger tomatoes", "They splash on everybody close by", 3], fast: ["Quick hands", "Throw faster", 3], boom: ["Chilli tomatoes", "Every fourth one goes boom", 1], ice: ["Ice cream", "They get cold and slow", 1], pierce: ["Slippery tomatoes", "They fly on through the next one", 2], heart: ["A big heart", "Two more hearts", 9], boots: ["Zoom shoes", "Run faster", 2], gold: ["Golden pocket", "Half as many coins again", 2] },
    haunted: { wide: ["Wide beam", "Easier to aim, and it reaches further", 2], strong: ["Strong beam", "Catch ghosts faster", 3], battery: ["Big battery", "The beam lasts longer", 2], flash: ["Bright flash", "Ready sooner, and dizzy for longer", 2], heart: ["A big heart", "Two more hearts", 9], boots: ["Soft slippers", "Run faster", 2], gold: ["Golden pocket", "Half as many coins again", 2], shield: ["Blanket", "Keeps one scare away, every 25 seconds", 1] },
  };
  function pickOne() {
    const all = PERKS[G.job]; const list = mixUp(Object.keys(all).filter((key) => perk(key) < all[key][2])).slice(0, 3);
    if (!list.length) return;
    G.picking = { list, left: G.co ? 9 : 0 }; G.firing = G.hold = false; keys.clear();
    if (locked()) document.exitPointerLock();
    $("fair-perks").querySelector("div").replaceChildren(...list.map((key, i) => { const b = document.createElement("button"); const image = document.createElement("img"); image.src = "art/fair/perk_" + key + ".png"; image.alt = ""; const name = document.createElement("b"); name.textContent = all[key][0]; const how = document.createElement("small"); how.textContent = all[key][1]; b.append(image, name, how); b.addEventListener("click", () => take(i)); return b; }));
    $("fair-perks").hidden = false; env.play("chime", 0.6);
  }
  function take(i) {
    if (!G || !G.picking || !G.picking.list[i]) return;
    const key = G.picking.list[i]; G.perks[key] = perk(key) + 1; G.picking = null; $("fair-perks").hidden = true; document.activeElement?.blur();
    if (key === "heart") G.hearts = Math.min(9, G.hearts + 2);
    G.safe = Math.max(G.safe || 0, 1.5); env.play("perfect"); shout(PERKS[G.job][key][0] + "!", 1.2, "#ffd64a");
  }

  // Ghosts: white ones are shy, pink ones charge, gold ones are quick and worth a lot.
  const GHOSTS = { shy: { hp: 1.5, v: 1.3, h: 0.8 }, bold: { hp: 2, v: 1.5, h: 0.85, tint: "#ff9ac8" }, gold: { hp: 1.7, v: 2.3, h: 0.7, tint: "#ffdc5a" }, imp: { hp: 1, v: 1.6, h: 0.6, tint: "#a8f0d0" }, grump: { hp: 11, v: 1.5, h: 1.35, tint: "#c8a0ff" } };
  function ghost(what, x, y) {
    const o = GHOSTS[what]; const boss = what === "grump";
    return { kind: boss ? "boss" : "ghost", what, x, y, z: 0.15, h: o.h, size: o.h, tint: o.tint, hp: o.hp, full: o.hp, rise: 0, dizzy: 0, wait: boss ? 3 : any(1.5, 3), turn: 0, way: any(0, TAU), charge: 0, lit: true, seed: any(0, 9), round: 0, calls: 0, look() { return "ghost" + (this.charge || this.held > 0 || (boss && Math.sin(G.t * 3) > 0.6) ? 1 : 0); } };
  }
  const roomAt = (x, y) => G.map.rooms.find((o) => x > o.x - 0.5 && x < o.x + RW + 0.5 && y > o.y - 0.5 && y < o.y + RH + 0.5);
  function smash(o) {
    o.gone = true;
    const [x, y] = boxAt(o);
    burst(x, y, ["#5ce2f4", "#fff", "#ff8ad0"], 22); env.play("hit", 0.7); env.note(1400, 0.12, "triangle");
    if (o.key) { G.things.push({ kind: "key", look: "key", x: o.x, y: o.y, h: 0.34, z: 0.2, lit: true }); shout("A golden key!", 1.8, "#ffd64a"); env.play("chime"); return; }
    if (Math.random() < 0.3 && G.hearts < 5) G.things.push({ kind: "heart", look: "heart", x: o.x, y: o.y, h: 0.3, z: 0.2, lit: true }); else gain(FAIR_PAY.vase, x, y);
  }
  function lampOn(o, many) { // everybody sees it go on
    if (!o.on) { o.on = true; G.found += 1; G.map.far = 11 + G.found * 1.6; }
    gain(FAIR_PAY.lantern); env.play("perfect"); G.flash = 0.25;
    shout(G.found === 1 ? "A ghost! Hold the beam on it" : many + " ghosts!", 1.8, "#ffb04a");
  }
  function lightUp(o) { // the leader decides who comes out
    if (!lead()) { if (!(o.asked > G.t)) { o.asked = G.t + 1; tell("lamp", { n: o.n }); } return; }
    const n = G.found + 1; const room = G.map.rooms[o.room];
    const list = n === 1 ? ["shy"] : n === 2 ? ["shy", "shy"] : n === 3 ? ["shy", "bold"] : n === 4 ? ["shy", "bold", "gold"] : n === 5 ? ["bold", "bold", "shy"] : ["bold", "bold", "shy", "gold"];
    for (let i = 0; i < G.pals.size; i += 1) list.push(i % 2 ? "bold" : "shy");
    list.forEach((what, i) => { const a = i / list.length * TAU + any(0, 1); newFoe(what, clamp(room.mx + Math.cos(a) * 2.2, room.x + 0.5, room.x + RW - 0.5), clamp(room.my + Math.sin(a) * 2, room.y + 0.5, room.y + RH - 0.5)); });
    lampOn(o, list.length); tell("lamp", { n: o.n, g: list.length });
    if (n % 2 === 0) G.gift = true;
  }
  function wokeUp() {
    G.part = "boss"; G.hearts = G.down ? G.hearts : Math.max(5, Math.min(9, G.hearts + 1));
    shout("Grandpa Grumblesheet is awake!", 2.6, "#d8b0ff"); env.play("horn", 0.6);
  }
  function hauntStep(dt) {
    const me = G.me; const m = G.map;
    // the beam
    G.beaming = Boolean(G.hold && !G.down && G.power > 0 && !(G.empty > 0));
    G.power = clamp(G.power + (G.beaming ? -dt / (6 + perk("battery") * 4) : dt / 2.6), 0, 1);
    G.empty = Math.max(0, (G.empty || 0) - dt);
    if (G.beaming && G.power <= 0) { G.empty = 0.9; env.play("back", 0.5); }
    G.zapAt = Math.max(0, G.zapAt - dt);
    walk(dt);
    const room = roomAt(me.x, me.y);
    if (room && room !== G.room) {
      G.room = room;
      for (let y = -1; y <= RH; y += 1) for (let x = -1; x <= RW; x += 1) G.seen[(room.y + y) * m.w + room.x + x] = 1;
      if (!room.been) { room.been = true; if (G.t > 1 && !G.big) shout(room.name, 1.3, "#e8d8ff"); }
    }
    G.safe = Math.max(0, (G.safe || 0) - dt);
    const { a } = aim(); const wider = perk("wide") * 0.09;
    const inBeam = (o, wide) => { const far = Math.hypot(o.x - me.x, o.y - me.y); return far < 6.5 + perk("wide") * 1.5 && Math.abs(between(Math.atan2(o.y - me.y, o.x - me.x), a)) < wide + wider + 0.22 / Math.max(0.6, far) && sees(me.x, me.y, o.x, o.y); };
    let held = null;
    if (G.beaming) {
      const foes = G.things.filter((o) => (o.kind === "ghost" || o.kind === "boss") && o.rise >= 1 && inBeam(o, G.beam ? 0.24 : 0.15));
      held = foes.includes(G.beam) ? G.beam : foes.sort((p, q) => Math.hypot(p.x - me.x, p.y - me.y) - Math.hypot(q.x - me.x, q.y - me.y))[0] || null;
      const vase = !held && G.things.find((o) => o.kind === "vase" && inBeam(o, 0.05) && Math.hypot(o.x - me.x, o.y - me.y) < 3.5);
      if (vase && (vase.heat = (vase.heat || 0) + dt) > 0.35) smash(vase);
      if (Math.floor(G.t * 8) !== G.hum) { G.hum = Math.floor(G.t * 8); env.note(held ? 420 + (1 - held.hp / held.full) * 500 : 220, 0.09, "triangle"); }
    }
    G.beam = held;
    G.things.slice().forEach((o) => {
      if (G.stage !== "play" || o.gone) return;
      const far = Math.hypot(o.x - me.x, o.y - me.y);
      if (o.kind === "lamp" && !o.on && far < 1.15 && !G.down) lightUp(o);
      if (o.kind === "vase" && far < 0.45) smash(o); // walk into it and it breaks, so it is never in the way
      if (o.kind === "heart" || o.kind === "key") { o.z = 0.2 + Math.sin(G.t * 3) * 0.05; if (far < 0.6 && !G.down) { o.gone = true; if (o.kind === "key") { G.key = true; env.play("perfect"); shout("Now find the chest!", 1.8, "#ffd64a"); } else { G.hearts = Math.min(9, G.hearts + 1); env.play("back"); shout("+1 heart", 1, "#ff8ab0"); } } }
      if (o.kind === "chest" && !o.open && far < 1.15) { if (G.key) { o.open = true; G.key = false; const [x, y] = boxAt(o); burst(x, y, ["#ffd64a", "#fff2a0", "#fff"], 60); env.play("treasure"); gain(FAIR_PAY.chest, x, y); shout("Treasure!", 1.6, "#ffd64a"); } else if (!(o.told > G.t)) { o.told = G.t + 6; shout("Locked. One of the vases hides the key.", 1.8, "#ffd64a"); } }
      if (o.kind === "ghost" || o.kind === "boss") { if (lead()) haunt(o, o === held, dt); else glide(o, dt); if (!o.gone && o.rise >= 1 && !(o.dizzy > 0) && Math.hypot(o.x - me.x, o.y - me.y) < (o.kind === "boss" ? 0.8 : 0.55) && harm("Boo!")) { env.note(620, 0.2, "triangle"); if (lead()) backOff(o); else tell("hug", { i: o.id }); } }
      if (o.kind === "pumpkin") rolling(o, far, dt);
      if (o.kind === "pal") movePal(o);
      if (o === held && Math.random() < dt * 14) { const [x, y] = boxAt(o); burst(x, y, ["#8af0ff", "#fff"], 2); }
    });
    if (G.stage !== "play") return;
    G.things = G.things.filter((o) => !o.gone); G.stands = G.stands.filter((o) => !o.gone);
    if (Math.random() < dt * 0.09) env.note(oneOf([110, 98, 123]), 1.4, "sine");
    const left = G.things.filter((o) => o.kind === "ghost").length;
    if (lead() && !left && G.part === "lamps" && G.gift) { G.gift = false; pickOne(); tell("pick"); }
    else if (lead() && !left && G.part === "lamps" && G.found >= 6 && !G.picking) { const hall = m.rooms[4]; newFoe("grump", hall.mx, hall.my); wokeUp(); }
    G.line = G.down ? "Wait for a friend" : G.part === "boss" ? "" : G.found + "/6 lanterns" + (left ? "  " + left + (left > 1 ? " ghosts" : " ghost") : "");
  }
  const movePal = (o) => { const p = G.pals.get(o.pal); if (!p) { o.gone = true; return; } o.x = p.x; o.y = p.y; o.h = p.down ? 0.5 : 0.98; };
  function backOff(o) { if (o.kind === "zombie") { o.slow = 1.6; o.back = o.boss ? 0.35 : 0.6; return; } o.charge = 0; o.aimed = undefined; o.wait = 3; const p = nearest(o); o.way = Math.atan2(p.y - o.y, p.x - o.x) + PI; o.turn = 1; }
  function haunt(o, mine, dt) { // the leader moves the ghosts, for everybody
    const who = nearest(o); const m = G.map; const boss = o.kind === "boss"; const far = Math.hypot(who.x - o.x, who.y - o.y);
    const v0 = GHOSTS[o.what].v;
    o.z = 0.14 + Math.sin(G.t * 2.4 + o.seed) * 0.06;
    if (o.rise < 1) { o.rise = Math.min(1, o.rise + dt * 1.2); o.h = o.size * o.rise; return; }
    const helpers = [...G.pals.values()].filter((p) => p.beam === o.id && !p.down); const held = mine || helpers.length > 0;
    o.held = held ? 0.2 : Math.max(0, (o.held || 0) - dt);
    o.dizzy = Math.max(0, o.dizzy - dt);
    o.flash = o.dizzy > 0 && Math.sin(G.t * 20) > 0.8 ? 1 : 0;
    const puller = mine || !helpers.length ? (mine ? G.me : who) : helpers[0];
    const to = Math.atan2((held ? puller.y : who.y) - o.y, (held ? puller.x : who.x) - o.x);
    const go = (way, v) => { const x = o.x + Math.cos(way) * v * dt; const y = o.y + Math.sin(way) * v * dt; let ok1 = false; if (!cell(m, x + Math.sign(Math.cos(way)) * 0.3, o.y)) { o.x = x; ok1 = true; } if (!cell(m, o.x, y + Math.sign(Math.sin(way)) * 0.3)) { o.y = y; ok1 = true; } return ok1; };
    if (held) {
      o.hp -= dt * (o.dizzy > 0 ? 1.8 : 1) * ((mine ? 1 + perk("strong") * 0.4 : 0) + helpers.reduce((sum, p) => sum + 1 + p.strong * 0.4, 0));
      if ((o.turn -= dt) <= 0) { o.turn = any(0.5, 1.1); o.side = Math.random() < 0.5 ? -1 : 1; }
      if (!(o.dizzy > 0)) go(to + PI + o.side * 1.15, v0 * (boss ? 0.9 : 1.15)); // it pulls to the side
      if (Math.hypot(puller.x - o.x, puller.y - o.y) > 2.2) go(to, 0.7); // and you pull it closer
      if (o.hp <= 0) { o.gone = true; tell("die", { i: o.id }); fell(o); if (boss) { tell("end", { win: 1 }); winIt(); } return; }
      o.charge = 0;
      if (boss) bossCalls(o);
      if (!(boss && o.dizzy <= 0)) return;
    } else if (!boss) o.hp = Math.min(o.full, o.hp + dt * 0.25);
    if (o.dizzy > 0) return;
    o.wait -= dt;
    if (boss) {
      if (!held && !o.charge) { if (far > 3.6) go(to, v0); else if (far < 2.4) go(to + PI, v0); else go(to + PI / 2 * (Math.floor(G.t / 4) % 2 ? 1 : -1), v0); if (!sees(o.x, o.y, who.x, who.y)) { const d = Math.max(0.01, Math.hypot(who.x - o.x, who.y - o.y)); o.x += (who.x - o.x) / d * v0 * dt; o.y += (who.y - o.y) / d * v0 * dt; } }
      if (o.wait <= 0 && !o.charge) {
        o.round += 1;
        if (o.round % 3 === 0 && !held) { o.charge = 1.9; env.play("roar", 0.3); shout("Look out!", 0.8, "#ff9ac8"); } else {
          o.wait = held ? 2.9 : 2.3;
          const many = o.hp < o.full * 0.5 ? [-0.36, 0, 0.36] : o.round % 2 ? [0] : [-0.2, 0.2];
          const aimed = Math.atan2(who.y - o.y, who.x - o.x); many.forEach((d) => throwOne(o, aimed + d));
        }
      }
    } else if (!o.charge) {
      if (o.what === "bold" && o.wait <= 0 && far < 6 && sees(o.x, o.y, who.x, who.y)) { o.charge = 1.7; env.note(880, 0.2, "triangle"); } else {
        if ((o.turn -= dt) <= 0) { o.turn = any(0.5, 1.4); o.way = o.what === "bold" || o.what === "imp" ? to + any(-0.9, 0.9) : far < 2.6 ? to + PI + any(-0.7, 0.7) : any(0, TAU); }
        if (!go(o.way, v0 * (far < 2.6 || o.what === "gold" ? 1 : 0.6))) o.turn = 0;
      }
    }
    if (o.charge) { // it shivers for a moment, then it comes
      o.charge -= dt;
      if (o.charge < 1.1) { if (o.aimed === undefined) o.aimed = to; if (!go(o.aimed, 5) || o.charge <= 0) { o.charge = 0; o.aimed = undefined; o.wait = any(2.4, 4); } } else { o.x += Math.sin(G.t * 60) * 0.012; }
    } else o.aimed = undefined;
  }
  function bossCalls(o) {
    if (o.calls < 2 && o.hp < o.full * (o.calls ? 0.33 : 0.66)) { o.calls += 1; o.wait = 1.5; const room = G.map.rooms[4]; for (let i = 0; i < 2 + G.pals.size; i += 1) newFoe("imp", i % 2 ? room.x + 1 : room.x + RW - 1, i % 4 < 2 ? room.y + 1 : room.y + RH - 1); shout("Little helpers!", 1.2, "#a8f0d0"); }
  }
  function zap() { // a flash of light: everything in front of you gets dizzy
    if (!on || G.job !== "haunted" || G.stage !== "play" || G.zapAt > 0 || G.down || G.picking) return;
    G.zapFull = G.zapAt = 4 - perk("flash") * 0.9; G.flash = 0.35;
    env.play("tick", 0.8); env.note(900, 0.06, "triangle");
    const { a } = aim(); dazzle(G.me.x, G.me.y, a, true); tell("zap", { x: small(G.me.x), y: small(G.me.y), d: small(between(a, 0)) });
  }
  function dazzle(x0, y0, a, mine) {
    let got = 0;
    G.things.forEach((o) => {
      const far = Math.hypot(o.x - x0, o.y - y0);
      if (far > 7 || Math.abs(between(Math.atan2(o.y - y0, o.x - x0), a)) > 0.8) return;
      if (o.kind === "pumpkin" && mine) { o.gone = true; const [x, y] = boxAt(o); burst(x, y, ["#ff9a2e", "#ffe27a"], 14); }
      if ((o.kind === "ghost" || o.kind === "boss") && sees(x0, y0, o.x, o.y)) { o.dizzy = (o.kind === "boss" ? 2 : 3) + (mine ? perk("flash") : 0); o.charge = 0; got += 1; if (mine) { const [x, y] = boxAt(o); burst(x, y, ["#fff", "#ffe27a"], 18); } }
    });
    if (got && mine) { env.play("ko", 0.4); shout(got > 1 ? got + " dizzy ghosts!" : "Dizzy!", 0.8, "#ffe27a"); }
  }
  function hauntDraw() {
    rayWorld();
    const { W, H } = screen;
    // the light of your lamp. The house gets brighter with every lantern.
    const a = aim(); const x = clamp(a.x, W * 0.3, W * 0.7); const y = clamp(a.y, H * 0.32, H * 0.68);
    const r = Math.max(W, H) * (G.flash > 0 ? 1.4 : 0.8 + G.found * 0.05);
    c.globalCompositeOperation = "multiply";
    const light = c.createRadialGradient(x, y, r * 0.08, x, y, r);
    light.addColorStop(0, "#fffaf0"); light.addColorStop(0.4, "#f4e2cc"); light.addColorStop(0.72, "#b8a0c8"); light.addColorStop(1, "#6a5890");
    c.fillStyle = light; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "source-over";
    G.things.forEach((o) => { // crowns, dizzy stars, and how much a ghost has left
      if (!o.box || !(o.kind === "ghost" || o.kind === "boss") || o.rise < 1) return;
      const [bx, by, bw, bh, d] = o.box; const u = Math.round(clamp((bx + bw / 2) / W * W, 0, W - 1));
      if (screen.deep[u] < d || Math.abs(between(Math.atan2(o.y - G.me.y, o.x - G.me.x), G.me.a)) > 1.2) return;
      if (o.kind === "boss") { const image = pic("crown"); const w = bw * 0.5; if (ok(image)) c.drawImage(image, bx + (bw - w) / 2, by - w * 0.62, w, w * image.naturalHeight / image.naturalWidth); }
      if (o.dizzy > 0) for (let i = 0; i < 3; i += 1) { const t = G.t * 5 + i * TAU / 3; c.fillStyle = "#ffe27a"; c.fillRect(Math.round(bx + bw / 2 + Math.cos(t) * bw * 0.4) - 1, Math.round(by + bh * 0.04 + Math.sin(t) * bw * 0.1) - 1, 3, 3); }
      if (o.charge > 1.1 && o.charge % 0.2 < 0.12) word("!", bx + bw / 2, by - 4, Math.max(12, bw * 0.3), "#ff6a9a");
      if (o.kind === "ghost" && o.hp < o.full) { const w = Math.max(16, bw * 0.7); const q = [Math.round(bx + (bw - w) / 2), Math.round(by - 7)]; c.fillStyle = "#1c1230"; c.fillRect(q[0] - 1, q[1] - 1, w + 2, 5); c.fillStyle = "#8af0ff"; c.fillRect(q[0], q[1], w * clamp(o.hp / o.full, 0, 1), 3); }
    });
    // the beam, from the lamp in your hand
    const bob = Math.sin(G.me.walk * 9) * 3;
    const tall = Math.min(H * 0.34, W * 0.3); const image = pic("jar");
    const [hx, hy] = [W * (H > W ? 0.4 : 0.56), H - tall * 0.6 + Math.abs(bob)];
    if (G.beaming) {
      const o = G.beam && G.beam.box; const [tx, ty, wide] = o ? [o[0] + o[2] / 2, o[1] + o[3] * 0.5, o[2] * 0.5] : [a.x, a.y, W * 0.05];
      c.globalCompositeOperation = "lighter";
      for (const [k, colour] of [[1.5, "rgba(80,200,255,.16)"], [0.9, "rgba(130,235,255,.24)"], [0.35, "rgba(255,255,255,.34)"]]) { const way = Math.atan2(ty - hy, tx - hx) + PI / 2; const [ux, uy] = [Math.cos(way), Math.sin(way)]; c.fillStyle = colour; c.beginPath(); c.moveTo(hx - ux * 5 * k, hy - uy * 5 * k); c.lineTo(tx - ux * wide * k, ty - uy * wide * k); c.lineTo(tx + ux * wide * k, ty + uy * wide * k); c.lineTo(hx + ux * 5 * k, hy + uy * 5 * k); c.fill(); }
      for (let i = 0; i < 9; i += 1) { const t = 1 - (G.t * 1.6 + i / 9) % 1; c.fillStyle = i % 2 ? "#fff" : "#8af0ff"; const s = Math.sin(t * 9 + i) * wide * t * 0.7; c.fillRect(Math.round(hx + (tx - hx) * t + s), Math.round(hy + (ty - hy) * t), 2, 2); }
      c.globalCompositeOperation = "source-over";
    }
    if (ok(image)) { const w = tall * image.naturalWidth / image.naturalHeight; const shiver = G.beam ? any(-1, 1) : 0; c.drawImage(image, Math.round(hx - w / 2 + shiver), Math.round(H - tall * 0.86 + Math.abs(bob) + shiver), w, tall); }
    if (G.flash > 0) { c.fillStyle = `rgba(255,255,240,${G.flash * 1.6})`; c.fillRect(0, 0, W, H); }
    palTags();
    const boss = G.things.find((o) => o.kind === "boss");
    if (boss) bossBar(boss, "Grandpa Grumblesheet", "#d8b0ff");
    const blink = G.t % 0.8 < 0.5;
    smallMap([...G.things.filter((o) => o.kind === "lamp" && !o.on && blink).map((o) => [o.x, o.y, "#ffa03a"]), ...G.things.filter((o) => o.kind === "ghost").map((o) => [o.x, o.y, o.tint || "#e8f0ff"]), ...(boss && blink ? [[boss.x, boss.y, "#c060ff"]] : []), ...G.things.filter((o) => (o.kind === "chest" && !o.open && G.key && blink) || o.kind === "key").map((o) => [o.x, o.y, "#ffd64a"]), ...palDots()], G.seen);
    if (G.key) { const image1 = pic("key"); if (ok(image1)) c.drawImage(image1, W - 34, 26 + G.map.h * 3 + 8, 20, 26); }
    if (mouse.touch && ![...fingers.values()].some((o) => o.kind === "walk")) { const z = W / canvas.clientWidth; c.fillStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.arc(78 * z, H - 88 * z, 46 * z, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(78 * z, H - 88 * z, 18 * z, 0, TAU); c.fill(); }
  }

  // ---------- zombies ----------
  const WAVES = 8;
  const ZOMBIES = {
    walker: { hp: 1, v: 0.95, h: 0.86 }, bride: { hp: 1, v: 1.35, h: 0.86 }, miner: { hp: 3, v: 0.75, h: 0.86 }, bat: { hp: 1, v: 1.75, h: 0.55, up: 0.5 }, spider: { hp: 1, v: 1.95, h: 0.46 }, pumpkin: { hp: 2, v: 0.85, h: 0.72 },
    queen: { hp: 16, v: 1.05, h: 1.35, art: "bride", name: "Lady Yawn" }, king: { hp: 34, v: 1, h: 1.6, art: "walker", name: "Big Sleepyhead" },
  };
  function zombie(what, x, y) {
    const o = ZOMBIES[what];
    return { kind: "zombie", what, x, y, hp: o.hp, full: o.hp, h: o.h, size: o.h, up: o.up || 0, v: o.v, boss: Boolean(o.art), rise: 0, z: -9, beat: any(0, 9), wait: any(1, 3), look() { return (o.art || what) + (Math.floor(G.t * 4 + this.beat) % 2); } };
  }
  function flowTo(list) { // how far every open block is from the nearest of you
    const m = G.map; const far = new Int16Array(m.w * m.h).fill(-1); const next = [];
    list.forEach((p) => { const i = Math.floor(p.y) * m.w + Math.floor(p.x); if (far[i] < 0) { far[i] = 0; next.push(i); } });
    for (let i = 0; i < next.length; i += 1) for (const d of [1, -1, m.w, -m.w]) { const n = next[i] + d; if (n >= 0 && n < far.length && !m.cells[n] && far[n] < 0) { far[n] = far[next[i]] + 1; next.push(n); } }
    return far;
  }
  const BARRELS = [[9.5, 9.5], [14.5, 10.5], [9.5, 15.5], [14.5, 15.5], [3.5, 12.5], [20.5, 12.5]];
  function barrels() { BARRELS.forEach(([x, y], n) => { if (!G.things.some((o) => o.kind === "barrel" && o.n === n)) G.things.push({ kind: "barrel", look: "barrel", n, x, y, h: 0.5 }); }); }
  function blow(n) {
    const o = G.things.find((q) => q.kind === "barrel" && q.n === n && !q.gone); if (!o) return;
    o.gone = true; const [x, y] = boxAt(o); burst(x, y, ["#ffd64a", "#ff8a4a", "#fff", "#ff6eba"], 60); env.play("boom", 0.5);
    G.things.push({ kind: "splat", look: "splat", x: o.x, y: o.y, z: 0, h: 1.8, life: 0.45 });
    if (lead()) G.things.filter((q) => q.kind === "zombie" && Math.hypot(q.x - o.x, q.y - o.y) < 2.6).forEach((q) => wound(q, 5));
  }
  function newWave(n) { G.wave = n; barrels(); G.clear = false; shout(n === WAVES ? "Last wave: Big Sleepyhead!" : n === 4 ? "Wave 4: Lady Yawn!" : "Wave " + n, 1.8, "#b8ff7a"); env.play("horn", 0.35); }
  function cleared() { G.clear = true; gain(FAIR_PAY.wave + G.wave * 5); standUp(2); if (G.wave < WAVES) pickOne(); }
  function waves(dt, zombies) { // the leader sends them out
    if (!G.left && !zombies.length) {
      if (G.wave && !G.clear) { cleared(); tell("clear"); G.rest = G.co ? 11 : 0.7; if (G.wave >= WAVES) { tell("end", { win: 1 }); winIt(); } return; }
      if (G.picking && !G.co) return;
      if (G.co && !G.picking && ![...G.pals.values()].some((p) => p.picking)) G.rest = Math.min(G.rest, 1);
      if ((G.rest -= dt) <= 0) { const n = G.wave + 1; G.left = Math.round((3 + n * 2.4) * (1 + G.pals.size * 0.5)); G.spawn = 0; G.crown = n === 4 || n === WAVES; newWave(n); tell("wave", { w: n }); }
    } else if (G.left && (G.spawn -= dt) <= 0 && zombies.length < 9 + G.pals.size * 3) {
      G.spawn = Math.max(0.35, (1.8 - G.wave * 0.17) / (1 + G.pals.size * 0.3));
      const m = G.map; const all = folk().filter((p) => !p.down); const spots = [];
      m.cells.forEach((v, i) => { if (v || !(G.flow[i] > 0)) return; const x = i % m.w + 0.5; const y = Math.floor(i / m.w) + 0.5; const far = Math.min(...all.map((p) => Math.hypot(x - p.x, y - p.y))); if (far > 6 && far < 14) spots.push([x, y]); });
      if (!spots.length) return;
      const n = G.wave; const what = G.crown && G.left <= 3 ? (n === WAVES ? "king" : "queen") : oneOf(["walker", "walker", "bride", ...(n > 1 ? ["miner", "bat"] : []), ...(n > 2 ? ["spider", "spider"] : []), ...(n > 4 ? ["pumpkin", "bat"] : [])]);
      if (what === "king" || what === "queen") G.crown = false;
      const o = newFoe(what, ...oneOf(spots)); o.v *= 1 + n * 0.045; if (n > 5 && !o.boss) o.hp = o.full = o.full + 1;
      G.left -= 1;
    }
  }
  function lurch(o, dt, zombies) { // and moves them
    const m = G.map; const who = nearest(o); const far = Math.hypot(who.x - o.x, who.y - o.y); const clear = sees(o.x, o.y, who.x, who.y);
    let tx = who.x; let ty = who.y;
    if (!clear) { // around the corner
      const i = Math.floor(o.y) * m.w + Math.floor(o.x); let low = 999;
      for (const d of [1, -1, m.w, -m.w]) { const n = i + d; if (G.flow[n] >= 0 && G.flow[n] < low) { low = G.flow[n]; tx = n % m.w + 0.5; ty = Math.floor(n / m.w) + 0.5; } }
    }
    o.wait -= dt; let k = 1;
    if ((o.what === "pumpkin" || o.what === "king") && clear && far < 7) { if (o.wait <= 0) { const to = Math.atan2(who.y - o.y, who.x - o.x); (o.boss ? [-0.24, 0, 0.24] : [0]).forEach((d) => throwOne(o, to + d)); o.wait = o.boss ? 3.4 : any(2.6, 3.8); } if (!o.boss && far < 4.5) k = -0.4; }
    const d = Math.max(0.01, Math.hypot(tx - o.x, ty - o.y));
    let vx = (tx - o.x) / d * k; let vy = (ty - o.y) / d * k;
    if (o.what === "spider" || o.what === "bat") { const s = Math.sin(G.t * 5 + o.beat) * 0.8; [vx, vy] = [vx - vy * s, vy + vx * s]; }
    zombies.forEach((q) => { if (q === o) return; const s = Math.hypot(o.x - q.x, o.y - q.y); if (s < 0.6 && s > 0) { vx += (o.x - q.x) / s * 0.7; vy += (o.y - q.y) / s * 0.7; } });
    if (o.back > 0) { o.back -= dt; const l = Math.max(0.01, far); vx = far < 0.05 ? 1 : (o.x - who.x) / l; vy = (o.y - who.y) / l; } else if (far < 0.4) return; // a hug, and then it stumbles back
    const v = o.back > 0 ? 3 * dt : o.v * (o.slow > 0 ? 0.3 : o.cold > 0 ? 0.55 : 1) * dt; o.slow = (o.slow || 0) - dt; o.cold = (o.cold || 0) - dt;
    if (!cell(m, o.x + vx * v, o.y)) o.x += vx * v;
    if (!cell(m, o.x, o.y + vy * v)) o.y += vy * v;
  }
  function zombieStep(dt) {
    const me = G.me; const m = G.map;
    walk(dt);
    G.throwAt -= dt; G.safe = Math.max(0, G.safe - dt);
    if ((G.comboFor -= dt) <= 0) G.combo = 0;
    if (G.powerLeft > 0 && (G.powerLeft -= dt) <= 0) { G.power = ""; env.play("back", 0.5); }
    G.speed = (G.power === "fast" ? 3.8 : 2.8) * (1 + perk("boots") * 0.15);
    if (lead() && (G.flowAt -= dt) <= 0) { G.flowAt = 0.3; G.flow = flowTo(folk().filter((p) => !p.down)); }
    const zombies = G.things.filter((o) => o.kind === "zombie" && !o.gone);
    if (lead()) waves(dt, zombies);
    if (G.stage !== "play") return;
    G.things.slice().forEach((o) => {
      if (o.gone) return;
      o.flash = Math.max(0, (o.flash || 0) - dt); const far = Math.hypot(me.x - o.x, me.y - o.y);
      if (o.kind === "zombie") {
        if (!lead()) glide(o, dt); else { if (o.rise < 1) o.rise = Math.min(1, o.rise + dt * 1.3); else lurch(o, dt, zombies); o.z = o.up + (o.rise - 1) * o.h; } // out of the ground
        if (o.up) o.z += Math.sin(G.t * 6 + o.beat) * 0.08;
        if (o.rise >= 1 && far < (o.boss ? 0.85 : 0.6) && harm("Hug!")) { if (lead()) backOff(o); else tell("hug", { i: o.id }); }
      } else if (o.kind === "tomato") {
        o.x += o.vx * dt; o.y += o.vy * dt; o.vz -= 1.5 * dt; o.z += o.vz * dt; o.life -= dt;
        const barrel = o.mine && G.things.find((q) => q.kind === "barrel" && !q.gone && Math.hypot(q.x - o.x, q.y - o.y) < 0.36 && o.z < 0.6);
        if (barrel) { o.gone = true; tell("boom", { i: barrel.n }); blow(barrel.n); return; }
        const hit = zombies.find((q) => q.rise >= 1 && !q.gone && !o.done.includes(q) && Math.hypot(q.x - o.x, q.y - o.y) < Math.max(0.3, 0.36 * q.h / 0.86) && o.z < q.z + q.h && o.z > q.z - 0.15);
        if (hit) splat(o, hit); else if (o.life <= 0 || o.z < -0.05 || cell(m, o.x, o.y)) splat(o, null);
      } else if (o.kind === "splat") { if ((o.life -= dt) <= 0) o.gone = true; } else if (o.kind === "pumpkin") rolling(o, far, dt); else if (o.kind === "pal") movePal(o); else if (o.kind === "drop") {
        o.z = 0.08 + Math.abs(Math.sin(G.t * 3 + o.x)) * 0.1; o.life -= dt; if (o.life <= 0) o.gone = true;
        if (far < 2.2 && !G.down) { const k = Math.min(1, dt * 5); o.x += (me.x - o.x) * k; o.y += (me.y - o.y) * k; } // it comes to you
        if (far < 0.7 && !G.down) {
          o.gone = true;
          if (o.what === "heart") { G.hearts = Math.min(9, G.hearts + 1); env.play("back"); shout("+1 heart", 1, "#ff8ab0"); } else if (o.what === "coin") { gain(FAIR_PAY.zombie); env.play("coin", 0.7); } else { G.power = o.what; G.powerLeft = 10; env.play("perfect"); shout({ triple: "Triple tomatoes!", fast: "Zoom shoes!", big: "Giant tomatoes!" }[o.what], 1.4, "#ffd64a"); }
        }
      }
    });
    if (G.stage !== "play") return;
    G.things = G.things.filter((o) => !o.gone);
    if (Math.random() < dt * 0.2 && zombies.length) env.note(any(150, 210), 0.4, "sine"); // a yawn
    if (G.firing && G.throwAt <= 0) throwTomato();
    G.line = G.down ? "Wait for a friend" : "Wave " + Math.max(1, G.wave) + "/" + WAVES + (G.left + zombies.length ? " \u00b7 " + (G.left + zombies.length) + " left" : "") + (G.combo > 2 ? " \u00b7 combo " + G.combo : "");
  }
  function toss(x, y, a, up, mine, more) { G.things.push({ kind: "tomato", look: "tomato", x: x + Math.cos(a) * 0.3, y: y + Math.sin(a) * 0.3, z: 0.42, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, vz: up * 11 + 0.5, h: 0.2, life: 1.6, mine, done: [], through: 0, ...more }); }
  function throwTomato() {
    if (G.throwAt > 0 || G.down || G.picking) return;
    G.throwAt = 0.34 * 0.8 ** perk("fast"); G.swing = 0.25; G.shots = (G.shots || 0) + 1;
    const { a, up } = aim();
    env.note(330, 0.07, "triangle"); env.play("swing", 0.25);
    const many = 1 + perk("multi") + (G.power === "triple" ? 2 : 0); const huge = G.power === "big" || (perk("boom") && G.shots % 4 === 0);
    for (let i = 0; i < many; i += 1) toss(G.me.x, G.me.y, a + (i - (many - 1) / 2) * 0.11, up, true, { h: huge ? 0.42 : 0.2 + perk("big") * 0.05, blast: huge ? 1.6 : perk("big") * 0.45, big: huge, through: perk("pierce") });
    tell("shot", { x: small(G.me.x), y: small(G.me.y), d: small(between(a, 0)), u: small(up) });
  }
  function splat(o, hit) {
    if (hit && o.through > 0) { o.through -= 1; o.done.push(hit); } else o.gone = true;
    if (hit || o.mine) env.play("hit", hit ? 0.6 : 0.2);
    G.things.push({ kind: "splat", look: "splat", x: o.x - o.vx * 0.01, y: o.y - o.vy * 0.01, z: Math.max(0, o.z - 0.1), h: o.big ? 0.9 : 0.4, life: 0.3 });
    if (!o.mine) return; // a friend threw it, and says what it hit
    const all = o.blast ? G.things.filter((q) => q.kind === "zombie" && !q.gone && (q === hit || Math.hypot(q.x - o.x, q.y - o.y) < o.blast)) : hit ? [hit] : [];
    all.forEach((q) => { const n = o.big ? 2 : 1; q.flash = 0.12; if (lead()) wound(q, n, perk("ice") > 0); else { tell("hit", { i: q.id, n, c: perk("ice") ? 1 : 0 }); q.hp -= n; } });
  }
  function wound(q, n, cold) { // only the leader counts
    if (q.gone) return;
    q.hp -= n; q.flash = 0.12; q.slow = Math.max(q.slow || 0, q.boss ? 0.1 : 0.35); if (cold) q.cold = 2.5;
    if (q.hp > 0) return;
    q.gone = true; tell("die", { i: q.id }); fell(q);
  }
  function fell(q) { // for everybody: stars, coins and presents
    const [x, y] = boxAt(q);
    if (q.kind !== "zombie") { // a ghost went into the lamp
      burst(x, y, ["#fff", "#8af0ff", q.tint || "#cfe0ff"], q.kind === "boss" ? 90 : 34); env.play("ko", 0.6); env.play("perfect", 0.5);
      if (G.beam === q) { G.beam = null; G.power = Math.min(1, G.power + 0.35); }
      G.caught += 1; gain(q.kind === "boss" ? FAIR_PAY.grump : q.what === "gold" ? FAIR_PAY.goldghost : FAIR_PAY.ghost, x, y, q.tint);
      if (q.what === "imp") G.things.push({ kind: "heart", look: "heart", x: q.x, y: q.y, h: 0.3, z: 0.2, lit: true });
      return;
    }
    burst(x, y, ["#d2f45a", "#ff8ad0", "#fff"], 26); env.play("ko", 0.5);
    G.combo += 1; G.comboFor = 2.6; if (G.combo % 5 === 0) { gain(G.combo * 2); shout("Combo " + G.combo + "!", 1, "#ffd64a"); env.play("perfect", 0.5); }
    const drop = (what, dx = 0) => G.things.push({ kind: "drop", what, look: { coin: "coin", heart: "heart", triple: "tomato", big: "splat", fast: "balloon" }[what], x: q.x + dx, y: q.y, h: 0.28, lit: true, life: 14 });
    if (q.boss) { gain(FAIR_PAY.boss * (q.what === "king" ? 3 : 1), x, y); for (let i = -2; i <= 2; i += 1) if (!cell(G.map, q.x + i * 0.3, q.y)) drop(i ? "coin" : "heart", i * 0.3); return; }
    const luck = Math.random();
    drop(luck < 0.07 && G.hearts < 5 ? "heart" : luck < 0.2 ? oneOf(["triple", "fast", "big"]) : "coin");
  }
  function palTags() { // names over your friends, and who needs help
    const { W, H } = screen;
    G.things.forEach((o) => {
      if (o.kind !== "pal" || !o.box) return; const p = G.pals.get(o.pal); if (!p) return;
      const [bx, by, bw, , d] = o.box; const x = bx + bw / 2; if (Math.abs(between(Math.atan2(o.y - G.me.y, o.x - G.me.x), G.me.a)) > 1.2 || x < 0 || x > W || screen.deep[Math.floor(x)] < d - 0.3) return;
      word(p.down ? "Help!" : env.name(o.pal), x, Math.max(14, by - 2), p.down ? 13 : 9, p.down ? "#ffd64a" : "#8af0ff");
    });
    if (G.help > 0) { c.fillStyle = "#1c1230"; c.fillRect(W / 2 - 31, H * 0.62, 62, 8); c.fillStyle = "#8af0ff"; c.fillRect(W / 2 - 30, H * 0.62 + 1, 60 * G.help / 2.2, 6); }
    if (G.down) { c.fillStyle = "rgba(60,40,110,.45)"; c.fillRect(0, 0, W, H); }
  }
  const palDots = () => [...G.pals.values()].map((p) => [p.x, p.y, p.down ? "#ffd64a" : "#5cc8ff"]);
  function bossBar(boss, name, colour) { const { W, H } = screen; const w = Math.min(W * 0.5, 200); const q = Math.round((W - w) / 2); const top = Math.round(H * (H > W ? 0.13 : 0.2)); c.fillStyle = "#1c1230"; c.fillRect(q - 2, top - 2, w + 4, 10); c.fillStyle = "#5a3a86"; c.fillRect(q, top, w, 6); c.fillStyle = colour; c.fillRect(q, top, w * clamp(boss.hp / boss.full, 0, 1), 6); word(name, W / 2, top - 5, 10, "#fff"); }
  function zombieDraw() {
    rayWorld();
    const { W, H } = screen;
    G.swing = Math.max(0, (G.swing || 0) - 1 / 60);
    G.things.forEach((o) => { // crowns for the two big ones
      if (!o.boss || !o.box) return; const [bx, by, bw, , d] = o.box; const u = Math.round(clamp(bx + bw / 2, 0, W - 1)); if (screen.deep[u] < d || Math.abs(between(Math.atan2(o.y - G.me.y, o.x - G.me.x), G.me.a)) > 1.2) return;
      const image = pic("crown"); const w = bw * 0.4; if (ok(image)) c.drawImage(image, bx + (bw - w) / 2, by - w * 0.5, w, w * image.naturalHeight / image.naturalWidth);
    });
    palTags();
    const image = pic("tomato");
    const bob = Math.sin(G.me.walk * 9) * 4; const k = G.swing / 0.25;
    if (ok(image) && G.throwAt <= 0.18 && !G.down) { const s = G.power === "big" ? 76 : 50 + perk("big") * 7; c.drawImage(image, Math.round(W * 0.74 - s / 2), Math.round(H - s * 0.72 + Math.abs(bob) + k * 20), s, s); }
    const boss = G.things.find((o) => o.boss); if (boss) bossBar(boss, ZOMBIES[boss.what].name, "#b8ff7a");
    smallMap([...G.things.filter((o) => o.kind === "zombie" || o.kind === "drop" || o.kind === "barrel").map((o) => [o.x, o.y, o.kind === "zombie" ? (o.boss ? "#ff4a4a" : "#a8e83a") : o.kind === "barrel" ? "#ff8a4a" : "#ffd64a"]), ...palDots()]);
    if (G.powerLeft > 0) { c.fillStyle = "#1c1230"; c.fillRect(W / 2 - 31, H - 12, 62, 6); c.fillStyle = "#ffd64a"; c.fillRect(W / 2 - 30, H - 11, 60 * G.powerLeft / 10, 4); }
  }

  // ---------- the shooting gallery ----------
  const ROUNDS = ["Ducks on the pond", "Up, up and away", "Everything at once"];
  function duckStep(dt) {
    G.gun = Math.max(0, G.gun - dt * 5);
    let s = 0; if (keys.has("a") || keys.has("arrowleft")) s -= 1; if (keys.has("d") || keys.has("arrowright")) s += 1;
    G.me.x = clamp(G.me.x + s * 3 * dt, 3, 12);
    if (G.left <= 0) {
      if (G.round >= 3) return finish("Time's up!", G.hits + " hits with " + G.shots + " corks.");
      G.round += 1; G.left = 30; G.next = 0.8; shout(ROUNDS[G.round - 1], 1.6, "#ffd64a"); env.play("win", 0.4);
    }
    G.left -= dt;
    if ((G.next -= dt) <= 0) {
      G.next = [0.75, 0.62, 0.5][G.round - 1];
      const kind = G.round === 1 ? "duck" : G.round === 2 ? oneOf(["balloon", "balloon", "bird"]) : oneOf(["duck", "balloon", "target", "target", "bird", "duck"]);
      const d = any(0, 1) < 0.5 ? 1 : -1; const row = Math.floor(any(0, 3));
      const fast = 1 + G.round * 0.18;
      if (kind === "duck") { const gold = Math.random() < 0.13; G.things.push({ kind, gold, look: gold ? "duck1" : "duck0", flip: d < 0, x: d > 0 ? 1.2 : 13.8, y: 7.5 - row * 2.2, vx: d * (gold ? 3.6 : 1.5 + row * 0.5) * fast, z: 0.18 + row * 0.42, wave: any(0, 6), h: 0.92, base: 0.18 + row * 0.42 }); }
      if (kind === "balloon") { const heart = Math.random() < 0.18; G.things.push({ kind: heart ? "heart" : kind, look: heart ? "heart" : "balloon", x: any(2.5, 12.5), y: any(2.5, 7.5), z: -0.6, vz: any(0.7, 1.15) * fast, h: 0.8, wave: any(0, 6), vx: 0 }); }
      if (kind === "bird") G.things.push({ kind, look: "bird", flip: d < 0, x: d > 0 ? 1.2 : 13.8, y: any(3, 7), z: any(1, 1.6), base: any(1, 1.6), vx: d * 2.8 * fast, h: 0.6, wave: any(0, 6) });
      if (kind === "target") G.things.push({ kind, look: "target0", x: any(2.5, 12.5), y: any(2, 6.5), z: -1, h: 1.15, up: 0, vx: 0, stay: any(1.3, 2) });
    }
    G.things.forEach((o) => {
      o.flash = Math.max(0, (o.flash || 0) - dt);
      if (o.falling) { o.falling += dt; o.vz = (o.vz || 0) - 6 * dt; o.z += o.vz * dt; if (o.falling > 0.8) o.gone = true; return; }
      o.x += (o.vx || 0) * dt;
      if (o.kind === "duck" || o.kind === "bird") { o.z = o.base + Math.sin(G.t * 4 + o.wave) * (o.kind === "duck" ? 0.05 : 0.14); if (o.x < 1.1 || o.x > 13.9) o.gone = true; }
      if (o.kind === "balloon" || o.kind === "heart") { o.z += o.vz * dt; o.x += Math.sin(G.t * 2 + o.wave) * 0.3 * dt; if (o.z > 3) o.gone = true; }
      if (o.kind === "target") { o.up += dt; o.z = -1.1 + Math.min(1.25, o.up * 5) - (o.up > o.stay ? (o.up - o.stay) * 5 : 0); if (o.up > o.stay + 0.4) o.gone = true; }
    });
    G.things = G.things.filter((o) => !o.gone);
    G.line = Math.ceil(Math.max(0, G.left)) + "s" + (G.combo > 4 ? " \u00b7 x" + Math.min(4, 1 + Math.floor(G.combo / 5)) : "");
  }
  function duckTap() {
    if (G.gun > 0.45) return;
    G.gun = 1; G.shots += 1;
    env.note(190, 0.08, "square"); env.play("tick", 0.6);
    const { x, y } = aim();
    const hit = G.things.filter((o) => !o.falling && o.box && x > o.box[0] + o.box[2] * 0.12 && x < o.box[0] + o.box[2] * 0.88 && y > o.box[1] + o.box[3] * 0.08 && y < o.box[1] + o.box[3] * (o.kind === "duck" || o.kind === "target" ? 0.8 : 1)).sort((p, q) => p.box[4] - q.box[4])[0];
    const at = [x / screen.W, y / screen.H];
    if (!hit) { G.combo = 0; burst(...at, ["#c8906a", "#fff"], 4); return; }
    if (hit.kind === "heart") { G.combo = 0; hit.gone = true; shout("Not the hearts!", 1, "#ff8a9a"); env.play("nibble"); return; }
    G.combo += 1; G.hits += 1; hit.flash = 0.08; hit.falling = 0.01; hit.vz = 1;
    const times = 1 + Math.floor(G.combo / 5);
    gain((hit.gold ? FAIR_PAY.gold : FAIR_PAY.duck) * Math.min(4, times), ...at, hit.gold ? "#fff29a" : undefined);
    env.note(880 + Math.min(12, G.combo) * 60, 0.12, "square"); env.play(hit.gold ? "perfect" : "hit", 0.6);
    burst(...at, hit.gold ? ["#ffd64a", "#fff"] : ["#ff8ad0", "#8ae0ff", "#ffd64a"], hit.gold ? 34 : 16);
    if (hit.kind === "balloon") hit.gone = true;
  }
  function duckDraw() {
    rayWorld();
    const { W, H } = screen;
    // the counter and your cork gun
    const y0 = Math.round(H * 0.86);
    c.fillStyle = "#2d1b3e"; c.fillRect(0, y0 - 2, W, H); c.fillStyle = "#c87a4a"; c.fillRect(0, y0, W, 6); c.fillStyle = "#e8a068"; c.fillRect(0, y0, W, 2); c.fillStyle = "#d8384e"; c.fillRect(0, y0 + 6, W, H);
    for (let x = 0; x < W; x += 28) { c.fillStyle = "#fff0e2"; c.fillRect(x, y0 + 6, 14, H); }
    const a = aim();
    const gx = W / 2 + (a.x - W / 2) * 0.35; const turn = Math.atan2(a.x - gx, y0 + 24 - a.y);
    c.save(); c.translate(gx, y0 + 28 + G.gun * 7); c.rotate(turn * 0.8);
    [["#2d1b3e", -8, -62, 16, 80], ["#8a5a3a", -6, -26, 12, 60], ["#b67c50", -6, -26, 4, 60], ["#7a86ac", -5, -60, 10, 38], ["#c8d4f0", -5, -60, 3, 38], ["#2d1b3e", -6, -64, 12, 5], ["#d8a068", -3, -67, 6, 5]].forEach(([colour, ...where], i) => { if (i === 6 && G.gun > 0.2) return; c.fillStyle = colour; c.fillRect(...where); });
    c.restore();
  }

  // ---------- a world of boxes, for the wheel and the coaster ----------
  // [x, z] on the ground, y is up. Everything is a flat piece, the farthest is painted first.
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  let cam = null;
  const eyeTo = (p) => { const v = sub(p, cam.at); return [dot(v, cam.right), dot(v, cam.up), dot(v, cam.go)]; };
  const flat = ([x, y, z]) => [cam.W / 2 + x / z * cam.F, cam.H / 2 - y / z * cam.F];
  const NEAR = 0.4;
  function face(points, colour) { // clipped in front of your eyes
    const v = points.map(eyeTo);
    const out = [];
    for (let i = 0; i < v.length; i += 1) {
      const a = v[i]; const b = v[(i + 1) % v.length];
      if (a[2] >= NEAR) out.push(a);
      if ((a[2] >= NEAR) !== (b[2] >= NEAR)) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); }
    }
    if (out.length < 3) return;
    c.fillStyle = colour; c.beginPath();
    out.forEach((p, i) => { const [x, y] = flat(p); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    c.closePath(); c.fill();
    if (cam.edge) { c.strokeStyle = cam.edge; c.lineWidth = 0.6; c.stroke(); }
  }
  const shade = (colour, k, far) => { // darker sides, and paler when far away
    const mist = clamp((far - 60) / 420, 0, 0.8); const [mr, mg, mb] = cam.mist;
    const f = (v, m, l) => Math.round((v * k * l) * (1 - mist) + m * mist);
    const [lr, lg, lb] = cam.light;
    return `rgb(${f(colour[0], mr, lr)},${f(colour[1], mg, lg)},${f(colour[2], mb, lb)})`;
  };
  function block(b) {
    const { x, z, w, d, h, y = 0, colour } = b;
    const far = Math.hypot(x - cam.at[0], z - cam.at[2], (y + h / 2) - cam.at[1]);
    const [x0, x1, z0, z1, y0, y1] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y + h];
    const [ex, ey, ez] = cam.at;
    const sides = [];
    if (ex < x0) sides.push([[[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], 0.72, d]);
    if (ex > x1) sides.push([[[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], 0.86, d]);
    if (ez < z0) sides.push([[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], 0.94, w]);
    if (ez > z1) sides.push([[[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], 0.66, w]);
    sides.forEach(([points, k, wide]) => {
      face(points, shade(colour, k, far));
      if (far < 170 && h > 5 && b.windows) { const band = (v0, v1, tone) => { const [p0, p1] = points; const at = (p, v) => [p[0], y + h * v, p[2]]; face([at(p0, v0), at(p1, v0), at(p1, v1), at(p0, v1)], shade(tone, k, far)); }; band(0, Math.min(0.2, 1.6 / h), colour.map((q) => q * 0.72)); band(1 - Math.min(0.12, 1.1 / h), 1, colour.map((q) => Math.min(255, q * 1.12 + 14))); }
      if (!b.windows || far > 340) return;
      const cols = Math.max(1, Math.round(wide / 5)); const rows = Math.max(1, Math.round(h / 5.5));
      const [p0, p1, , p3] = points;
      for (let r = 0; r < rows; r += 1) for (let i = 0; i < cols; i += 1) {
        const u0 = (i + 0.25) / cols; const u1 = (i + 0.75) / cols; const v0 = (r + 0.3) / rows; const v1 = (r + 0.75) / rows;
        const q = (u, v) => eyeTo([p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p3[1] - p0[1]) * v, p0[2] + (p1[2] - p0[2]) * u]);
        const list = [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
        if (far < 120 && !list.some((p) => p[2] < NEAR)) { c.fillStyle = shade([255, 250, 246], k, far); c.beginPath(); [q(u0 - 0.06 / cols, v0 - 0.07 / rows), q(u1 + 0.06 / cols, v0 - 0.07 / rows), q(u1 + 0.06 / cols, v1 + 0.05 / rows), q(u0 - 0.06 / cols, v1 + 0.05 / rows)].map(flat).forEach(([a, e], n) => (n ? c.lineTo(a, e) : c.moveTo(a, e))); c.fill(); }
        if (list.some((p) => p[2] < NEAR)) continue;
        const lit = dice(b.seed + r * 7 + i * 3) < (cam.night ? 0.62 : 0.14);
        c.fillStyle = lit ? (cam.night ? "#ffe08a" : "#fff6cc") : shade([92, 128, 190], k, far);
        c.beginPath(); list.map(flat).forEach(([a, e], n) => (n ? c.lineTo(a, e) : c.moveTo(a, e))); c.fill();
      }
    });
    if (ey > y1) face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], shade(b.top || colour, 1.08, far));
    if (b.roof) { const top = [x, y1 + b.roof, z]; const r = b.roofColour || [214, 84, 84]; [[[x0, y1, z0], [x1, y1, z0], 0.95], [[x1, y1, z0], [x1, y1, z1], 0.84], [[x1, y1, z1], [x0, y1, z1], 0.66], [[x0, y1, z1], [x0, y1, z0], 0.72]].filter(([a, e]) => dot(cross(sub(e, a), sub(top, a)), sub(cam.at, a)) < 0).forEach(([a, e, k]) => face([a, e, top], shade(r, k, far))); }
  }
  function ball(p, r, colour, shine) { // trees, clouds, balloons
    const v = eyeTo(p); if (v[2] < NEAR + r * 0.3) return null;
    const [x, y] = flat(v); const s = r / v[2] * cam.F;
    if (x < -s || x > cam.W + s || y < -s || y > cam.H + s) return null;
    c.fillStyle = colour; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
    if (shine) { c.fillStyle = shine; c.beginPath(); c.arc(x - s * 0.28, y - s * 0.3, s * 0.52, 0, TAU); c.fill(); }
    return [x, y, s];
  }
  function sprite(name, p, size) {
    const image = pic(name); const v = eyeTo(p); if (v[2] < 2.4 || !ok(image)) return null;
    const [x, y] = flat(v); const s = size / v[2] * cam.F; if (s < 0.6 || x < -s || x > cam.W + s || y < -s || y > cam.H + s) return null;
    c.drawImage(image, x - s / 2, y - s / 2, s, s); return [x, y, s / 2];
  }
  function town() { // the same city every time: streets, towers, gardens, and seven things worth finding
    const list = [];
    const WALLS = [[244, 178, 150], [250, 214, 140], [166, 214, 222], [206, 176, 236], [236, 236, 244], [240, 150, 164], [156, 200, 160]];
    for (let gx = -8; gx <= 8; gx += 1) for (let gz = -8; gz <= 9; gz += 1) {
      const n = (gx + 20) * 41 + gz * 7; const x = gx * 34; const z = gz * 34 + 14;
      if (Math.abs(gx) < 2 && gz < 3 && gz > -3) continue; // room for the fair
      if (gx >= 3 && gx <= 6 && gz >= 1 && gz <= 4) continue; // the lake
      const k = dice(n);
      if (k < 0.24) { for (let i = 0; i < 5; i += 1) list.push({ kind: "tree", x: x + (dice(n + i) - 0.5) * 24, z: z + (dice(n + i + 50) - 0.5) * 24, r: 2.4 + dice(n + i + 9) * 1.6 }); continue; }
      if (k < 0.62) { for (const d of [-7.5, 7.5]) list.push({ kind: "block", x: x + d, z: z + (dice(n + d) - 0.5) * 8, w: 11, d: 12, h: 6 + dice(n + d + 4) * 5, colour: WALLS[Math.floor(dice(n + d + 7) * 7)], roof: 5, roofColour: [[214, 84, 84], [86, 110, 190], [196, 120, 70]][Math.floor(dice(n + d + 1) * 3)], windows: true, seed: n + d }); continue; }
      const near = Math.max(0, 1 - Math.hypot(gx, gz - 5) / 9); const h = 14 + dice(n + 3) * 24 + near * 46;
      list.push({ kind: "block", x, z, w: 17 + dice(n + 5) * 5, d: 16 + dice(n + 6) * 5, h, colour: WALLS[Math.floor(dice(n + 8) * 7)], windows: true, seed: n, top: [178, 182, 204] });
      if (h > 40) list.push({ kind: "block", x, z, y: h, w: 7, d: 7, h: 7, colour: [220, 120, 130], seed: n });
    }
    return list;
  }
  const SPOTS = { // things to find from the wheel
    castle: { name: "the castle", x: -96, z: 118, y: 12, r: 17 }, rocket: { name: "the red rocket", x: 96, z: -88, y: 16, r: 15 }, donut: { name: "the giant donut", x: -44, z: 150, y: 62, r: 11 },
    mill: { name: "the windmill", x: -150, z: -30, y: 18, r: 17 }, boat: { name: "the yellow submarine", x: 150, z: 96, y: 3, r: 12 }, dino: { name: "the green dinosaur", x: 52, z: 190, y: 13, r: 15 }, tent: { name: "the striped tent", x: 30, z: 46, y: 6, r: 11 },
  };
  function spotBlocks() {
    const B = (x, z, w, d, h, y, colour, more) => ({ kind: "block", x, z, w, d, h, y, colour, seed: x + z, ...more });
    const list = [];
    { const { x, z } = SPOTS.castle; list.push(B(x, z, 26, 20, 14, 0, [196, 190, 216], { windows: true })); [[-13, -10], [13, -10], [-13, 10], [13, 10]].forEach(([a, b]) => list.push(B(x + a, z + b, 8, 8, 22, 0, [214, 208, 232], { roof: 9, roofColour: [120, 92, 200] }))); }
    { const { x, z } = SPOTS.rocket; list.push(B(x, z, 24, 24, 2, 0, [120, 124, 150]), B(x, z, 9, 9, 24, 2, [226, 62, 72], { roof: 10, roofColour: [246, 246, 252] }), B(x - 7, z, 5, 3, 9, 2, [246, 246, 252]), B(x + 7, z, 5, 3, 9, 2, [246, 246, 252])); }
    { const { x, z } = SPOTS.mill; list.push(B(x, z, 11, 11, 20, 0, [246, 232, 206], { roof: 7, roofColour: [168, 92, 66] }), { kind: "sails", x: x + 6.5, z, y: 20 }); }
    { const { x, z } = SPOTS.dino; list.push(B(x, z, 12, 20, 12, 5, [92, 190, 110]), B(x, z - 11, 8, 8, 14, 13, [104, 206, 122]), B(x, z - 15, 9, 11, 7, 25, [104, 206, 122]), B(x, z + 14, 6, 11, 6, 6, [80, 172, 100]), B(x - 4, z - 5, 4, 5, 6, 0, [80, 172, 100]), B(x + 4, z + 6, 4, 5, 6, 0, [80, 172, 100])); }
    { const { x, z } = SPOTS.tent; for (let i = 0; i < 5; i += 1) list.push(B(x - 8 + i * 4, z, 4, 16, 6, 0, i % 2 ? [250, 250, 252] : [228, 66, 84])); list.push(B(x, z, 20, 16, 0.4, 6, [255, 214, 74], { roof: 8, roofColour: [228, 66, 84] })); }
    { const { x, z } = SPOTS.boat; list.push(B(x, z, 20, 8, 5, 0.4, [255, 206, 62]), B(x + 1, z, 6, 5, 5, 5, [255, 206, 62])); }
    { const { x, z } = SPOTS.donut; list.push({ kind: "block", x, z, w: 18, d: 18, h: 50, colour: [244, 200, 220], windows: true, seed: 5 }, { kind: "donut", x, z, y: 61 }); }
    return list;
  }
  let CITY3D = null;
  const traffic = () => { // cars on the streets and boats on the lake
    const list = [];
    for (let i = 0; i < 30; i += 1) { const along = i % 2 === 0; const lane = Math.floor(dice(i + 5) * 17) - 8; const way = dice(i + 8) < 0.5 ? 1 : -1; const s = ((dice(i + 3) * 560 + G.t * (7 + dice(i) * 5) * way) % 560 + 560) % 560 - 280; const at = lane * 34 - 3; const o = { kind: "car", along, wide: 4, colour: [[240, 84, 96], [255, 206, 74], [92, 184, 240], [250, 250, 255], [160, 214, 90]][i % 5], x: along ? at - 14 + way * 1.5 : s, z: along ? s : at + 3 + way * 1.5 }; if (Math.hypot((o.x - 150) / 70, (o.z - 96) / 62) > 1 && !(Math.abs(o.x) < 54 && o.z > -86 && o.z < 80)) list.push(o); }
    for (let i = 0; i < 4; i += 1) { const a = G.t * 0.05 + i * 1.6; list.push({ kind: "sail", wide: 8, x: 150 + Math.cos(a) * (24 + i * 7), z: 96 + Math.sin(a) * (20 + i * 6), colour: [[255, 122, 160], [255, 214, 84], [120, 210, 255], [176, 140, 240]][i] }); }
    return list;
  };
  function look3d(at, go, up, F) {
    const { W, H } = lowRes();
    const now = env.sky(); const night = now.night;
    const right = unit(cross(up, go)); // left-handed: x to the right
    cam = { at, go, up: unit(cross(go, right)), right, W, H, F: F || Math.max(W * 0.62, H * 0.62), night, light: night ? [0.6, 0.6, 0.86] : [1, 1, 1], mist: night ? [66, 62, 128] : [196, 226, 246], edge: null };
    // the sky, with the line where it meets the ground
    c.fillStyle = night ? "#141440" : "#4a9cec"; c.fillRect(0, 0, W, H);
    // bands of sky, tilted with your head
    const roll = Math.atan2(cam.right[1], cam.up[1]);
    const tilt = Math.asin(clamp(go[1], -1, 1));
    c.save(); c.translate(W / 2, H / 2); c.rotate(roll);
    const mid = Math.tan(clamp(tilt, -1.45, 1.45)) * cam.F; const big = (W + H) * 3;
    const bands = night ? ["#141440", "#1c1c54", "#282668", "#3a327c", "#54428e"] : ["#5aa8ee", "#72b8f2", "#8ecaf6", "#aedcfa", "#d2eefc"];
    const air = c.createLinearGradient(0, mid - H * 0.95, 0, mid); bands.forEach((colour, i) => air.addColorStop(i / 4, colour)); air.addColorStop(1, night ? "#8a5a9c" : "#ffeccc");
    c.fillStyle = air; c.fillRect(-big, mid - big, big * 2, big + 2);
    // hills far away
    const yaw = Math.atan2(go[0], go[2]);
    for (const [k, tall, colour] of [[1.7, 0.09, night ? "#38347c" : "#a6c6ea"], [2.6, 0.055, night ? "#2c3a6a" : "#8cc0b8"]]) {
      c.fillStyle = colour; c.beginPath(); c.moveTo(-W * 1.4, mid + 3);
      for (let x = -W * 1.4; x <= W * 1.4; x += 7) { const a = yaw + Math.atan2(x, cam.F); c.lineTo(x, mid - (Math.sin(a * k * 3) * 0.5 + Math.sin(a * k * 7 + 1) * 0.28 + 0.8) * tall * H); }
      c.lineTo(W * 1.4, mid + 3); c.fill();
    }
    c.fillStyle = night ? "#2a5a5c" : "#8ed48a"; c.fillRect(-big, mid, big * 2, big); // the ground
    const mistOver = c.createLinearGradient(0, mid - H * 0.03, 0, mid + H * 0.12); mistOver.addColorStop(0, night ? "rgba(138,96,170,0)" : "rgba(255,246,226,0)"); mistOver.addColorStop(0.25, night ? "rgba(120,96,170,.7)" : "rgba(255,248,232,.8)"); mistOver.addColorStop(1, night ? "rgba(66,62,128,0)" : "rgba(196,226,246,0)");
    c.fillStyle = night ? "#336668" : "#a6dea0"; c.fillRect(-big, mid, big * 2, 5);
    c.fillStyle = mistOver; c.fillRect(-big, mid - H * 0.03, big * 2, H * 0.15);
    c.restore();
    if (night) for (let i = 0; i < 170; i += 1) { const a = dice(i) * TAU; const e = 0.12 + dice(i + 200) * 1.2; const p = eyeTo(add(at, [Math.sin(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.cos(a) * Math.cos(e) * 900])); if (p[2] > 1) { const [x, y] = flat(p); c.fillStyle = Math.sin(G.t * 3 + i) > 0.6 ? "#fff" : "#b8c4f0"; c.fillRect(Math.round(x), Math.round(y), 1, 1); } }
    const sun = add(at, [-420, 330, 700]); const v0 = eyeTo(sun);
    if (v0[2] > 1) { const [x, y] = flat(v0); const r = 190 / v0[2] * cam.F; const glow = c.createRadialGradient(x, y, r * 0.2, x, y, r); glow.addColorStop(0, night ? "rgba(255,240,200,.5)" : "rgba(255,250,210,.9)"); glow.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = glow; c.fillRect(x - r, y - r, r * 2, r * 2); }
    ball(sun, night ? 44 : 52, night ? "#fff2c8" : "#fffbe0", night ? "#fffae6" : null);
  }
  function floor3d() { // streets, the lake and the square of the fair
    const y = 0; const road = shade([176, 168, 196], 1, 80);
    const long = 330; const [ex, , ez] = cam.at;
    for (let i = 0; i < 90; i += 1) { const x = (dice(i + 400) - 0.5) * 620; const z = (dice(i + 500) - 0.5) * 620; const r = 9 + dice(i + 600) * 16; if (Math.hypot(x - ex, z - ez) > 300) continue; const list = []; for (let k = 0; k < 7; k += 1) list.push([x + Math.cos(k / 7 * TAU) * r, y, z + Math.sin(k / 7 * TAU) * r * 0.8]); face(list, shade(i % 2 ? [122, 200, 124] : [160, 222, 146], 1, 90)); } // lighter and darker grass
    for (let i = -8; i <= 9; i += 1) {
      const at = i * 34 - 3;
      face([[at - 17, y, -long], [at - 11, y, -long], [at - 11, y, long], [at - 17, y, long]], road);
      face([[-long, y, at], [long, y, at], [long, y, at + 6], [-long, y, at + 6]], road);
    }
    const line = shade([250, 246, 255], 1, 80);
    for (let i = -8; i <= 9; i += 1) { // stripes on the road, and cars
      const at = i * 34 - 3;
      for (let k = -20; k < 20; k += 1) { const s = k * 8.5; if (Math.hypot(at - 14 - ex, s - ez) < 130) face([[at - 14.2, y, s], [at - 13.8, y, s], [at - 13.8, y, s + 3.5], [at - 14.2, y, s + 3.5]], line); if (Math.hypot(s - ex, at + 3 - ez) < 130) face([[s, y, at + 2.8], [s + 3.5, y, at + 2.8], [s + 3.5, y, at + 3.2], [s, y, at + 3.2]], line); }
    }
    const lake = []; for (let i = 0; i < 18; i += 1) lake.push([150 + Math.cos(i / 18 * TAU) * 66, y, 96 + Math.sin(i / 18 * TAU) * 58]);
    face(lake.map(([x, , z]) => [150 + (x - 150) * 1.07, y, 96 + (z - 96) * 1.07]), shade([250, 226, 164], 1, 80)); face(lake, shade([82, 178, 226], 1, 80)); face(lake.map(([x, , z]) => [150 + (x - 150) * 0.86, y, 96 + (z - 96) * 0.86]), shade([64, 156, 216], 1, 80));
    for (let i = 0; i < 34; i += 1) { const x = 150 + (dice(i + 70) - 0.5) * 92; const z = 96 + (dice(i + 90) - 0.5) * 78; const w = 1.5 + Math.sin(G.t * 1.6 + i) * 1.4; if (w > 0.6) face([[x - w * 1.6, y, z], [x + w * 1.6, y, z], [x + w, y, z + 0.5], [x - w, y, z + 0.5]], shade([206, 244, 255], 1, 80)); }
    face([[-52, y, -84], [52, y, -84], [52, y, 78], [-52, y, 78]], shade([240, 200, 226], 1, 60)); face([[-46, y, -78], [46, y, -78], [46, y, 72], [-46, y, 72]], shade([252, 232, 242], 1, 60));
    for (let i = 0; i < 9; i += 1) for (let k = 0; k < 15; k += 1) if ((i + k) % 2) { const x = -45 + i * 10; const z = -77 + k * 9.9; if (z < 63) face([[x, y, z], [x + 10, y, z], [x + 10, y, z + 9.9], [x, y, z + 9.9]], shade([248, 214, 232], 1, 60)); }
  }
  function thing3d(o) {
    if (o.kind === "block") return block(o);
    const far = Math.hypot(o.x - cam.at[0], o.z - cam.at[2]);
    if (o.kind === "tree") { const g = shade([74, 158, 96], 1, far); face([[o.x - 0.5, 0, o.z], [o.x + 0.5, 0, o.z], [o.x + 0.5, 3, o.z], [o.x - 0.5, 3, o.z]], shade([130, 84, 74], 1, far)); if (far < 220) { ball([o.x - o.r * 0.55, 1.9 + o.r * 0.7, o.z], o.r * 0.72, shade([56, 134, 88], 1, far)); ball([o.x + o.r * 0.6, 1.9 + o.r * 0.75, o.z], o.r * 0.66, shade([62, 142, 90], 1, far)); } ball([o.x, 2.5 + o.r, o.z], o.r, g, far < 220 ? shade([124, 206, 124], 1, far) : null); }
    if (o.kind === "cloud") { // blue below, white above. It gets thin when you fly through it.
      const near3 = Math.hypot(o.x - cam.at[0], o.y - cam.at[1], o.z - cam.at[2]); c.globalAlpha = clamp((near3 - 14) / 46, 0, 1);
      if (c.globalAlpha > 0.02) [[-1.5, 1, cam.night ? "#5e589c" : "#c2d6f0"], [0, 0.97, cam.night ? "#8780c0" : "#eef5fe"], [1.3, 0.74, cam.night ? "#a8a0d8" : "#ffffff"]].forEach(([down, k, colour]) => o.puffs.forEach(([dx, dy, r]) => ball([o.x + dx, o.y + dy + down * r * 0.16, o.z + dx * 0.3], r * k, colour, null)));
      c.globalAlpha = 1;
    }
    if (o.kind === "car") { const w = o.along ? 1 : 2.1; const d = o.along ? 2.1 : 1; block({ x: o.x, z: o.z, y: 0.3, w: w * 1.7, d: d * 1.7, h: 1.1, colour: o.colour }); block({ x: o.x, z: o.z, y: 1.4, w: w * 1.05, d: d * 1.05, h: 0.9, colour: [206, 236, 255], top: o.colour }); }
    if (o.kind === "sail") { block({ x: o.x, z: o.z, y: 0.1, w: 5, d: 2, h: 1, colour: [206, 128, 84] }); face([[o.x, 1.4, o.z], [o.x + 2.6, 1.4, o.z], [o.x, 7.5, o.z]], shade(o.colour, 1, far)); face([[o.x - 0.3, 1.4, o.z], [o.x - 2, 1.4, o.z], [o.x - 0.3, 6, o.z]], shade([255, 255, 255], 1, far)); }
    if (o.kind === "sails") for (let i = 0; i < 4; i += 1) { const a = G.t * 0.9 + i * PI / 2; const q = (r, s) => [o.x, o.y + Math.cos(a) * r - Math.sin(a) * s, o.z + Math.sin(a) * r + Math.cos(a) * s]; face([q(1, -0.5), q(15, -0.5), q(15, 3), q(1, 3)], shade([252, 252, 255], 1, far)); }
    if (o.kind === "donut") { for (let i = 0; i < 14; i += 1) { const a = i / 14 * TAU; ball([o.x + Math.cos(a) * 7, o.y + 7 + Math.sin(a) * 7, o.z], 3.6, shade([206, 130, 82], 1, far)); } for (let i = 0; i < 14; i += 1) { const a = i / 14 * TAU; ball([o.x + Math.cos(a) * 7, o.y + 7 + Math.sin(a) * 7, o.z - Math.sign(o.z - cam.at[2] || 1) * 1.4], 3, shade([255, 126, 190], 1, far)); ball([o.x + Math.cos(a + 0.2) * 7.4, o.y + 7 + Math.sin(a + 0.2) * 7.4, o.z - Math.sign(o.z - cam.at[2] || 1) * 4], 0.6, i % 2 ? "#fff29a" : "#8af0ff"); } }
    if (o.draw) o.draw(far);
    return null;
  }
  const deepest = (list) => { list.forEach((o) => { o.far = (o.x - cam.at[0]) ** 2 + ((o.y || 0) + (o.h || 0) / 2 - cam.at[1]) ** 2 + (o.z - cam.at[2]) ** 2; }); return list.sort((a, b) => b.far - a.far); };
  const ahead = (o) => { const v = eyeTo([o.x, (o.y || 0) + (o.h || 0) / 2, o.z]); const r = Math.max(o.w || 6, o.d || 6, o.h || 6, o.wide || 0) * 0.8; return v[2] > -r && Math.abs(v[0]) - r < v[2] * (cam.W / 2 / cam.F) * 1.1 + r; };
  const city = () => { if (!CITY3D) CITY3D = [...town(), ...spotBlocks()].filter((o, _, all) => !(o.windows && !o.kept && all.some((s) => Object.values(SPOTS).some((q) => s === o && Math.hypot(q.x - o.x, q.z - o.z) < 24 && o.seed !== 5 && o.seed !== q.x + q.z)))); return CITY3D; };

  // ---------- the big wheel ----------
  const WHEEL = { r: 58, y: 63, turn: 56, rounds: 2 }; // seconds for once around
  function makeFerris() {
    const clouds = Array.from({ length: 26 }, (_, i) => ({ kind: "cloud", x: (dice(i + 1) - 0.5) * 420, z: 40 + dice(i + 30) * 330, y: 74 + dice(i + 60) * 60, v: 1.5 + dice(i + 9) * 2, wide: 40, puffs: [[-9, 0, 6], [-3, 3, 8], [5, 1.5, 7], [11, -1, 5]].map(([a, b, r]) => [a, b, r * (0.7 + dice(i + 5) * 0.6)]) }));
    return { a: 0, me: { yaw: 0, tilt: -0.05 }, clouds, balloons: [], next: 2, asked: "", askAt: 3, foundAll: 0, queue: Object.keys(SPOTS).sort(() => Math.random() - 0.5), step: ferrisStep, draw: ferrisDraw, tap: ferrisTap, look: true };
  }
  const cabinAt = (a) => [Math.sin(a) * WHEEL.r, WHEEL.y - Math.cos(a) * WHEEL.r, 0];
  function ferrisStep(dt) {
    const before = G.a;
    G.a += dt * TAU / WHEEL.turn;
    let turn = 0; if (keys.has("a") || keys.has("arrowleft")) turn -= 1; if (keys.has("d") || keys.has("arrowright")) turn += 1;
    let tilt = 0; if (keys.has("w") || keys.has("arrowup")) tilt += 1; if (keys.has("s") || keys.has("arrowdown")) tilt -= 1;
    G.me.yaw += turn * 1.2 * dt; G.me.tilt = clamp(G.me.tilt + tilt * 0.8 * dt, -1.1, 0.7);
    G.clouds.forEach((o) => { o.x += o.v * dt; if (o.x > 230) o.x = -230; });
    const top = (a) => Math.floor((a + PI) / TAU);
    if (top(G.a) > top(before)) { shout("The very top!", 1.8, "#ffd64a"); env.play("win", 0.5); G.works = 4; }
    if (G.works > 0) { G.works -= dt; if (Math.random() < dt * 5) { burst(any(0.12, 0.88), any(0.1, 0.45), [["#ff8ad0", "#fff"], ["#8ae0ff", "#fff"], ["#ffd64a", "#fff"]][Math.floor(any(0, 3))], 30); env.note(any(200, 500), 0.3, "triangle"); } }
    if ((G.next -= dt) <= 0) { G.next = any(1.6, 3); const [x, y] = cabinAt(G.a); const a = G.me.yaw + any(-0.7, 0.7); const d = any(22, 46); G.balloons.push({ x: x + Math.sin(a) * d, z: Math.cos(a) * d, y: y + any(-16, -4), vy: any(2, 4), life: 11, gold: Math.random() < 0.15 }); }
    G.balloons.forEach((o) => { o.y += o.vy * dt; o.life -= dt; });
    G.balloons = G.balloons.filter((o) => o.life > 0);
    if (!G.asked && G.queue.length && (G.askAt -= dt) <= 0) { G.asked = G.queue.shift(); G.looking = 0; shout("Find " + SPOTS[G.asked].name, 2, "#8af0ff"); env.play("chime", 0.6); }
    if (G.asked && (G.looking += dt) > 26) { G.queue.push(G.asked); G.asked = ""; G.askAt = 0.6; } // something else first
    G.done = Math.min(1, G.a / (TAU * WHEEL.rounds));
    if (G.a >= TAU * WHEEL.rounds) return finish("Back on the ground", G.foundAll + " of 7 things found. What a view!");
    G.line = Math.round(cabinAt(G.a)[1]) + " m" + (G.asked ? " \u00b7 " + SPOTS[G.asked].name : "");
  }
  function ferrisDraw() {
    const at = cabinAt(G.a); const { yaw, tilt } = G.me;
    const sway = env.calm() ? 0 : Math.sin(G.t * 1.1) * 0.012;
    const go = [Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)];
    look3d([at[0], at[1], at[2] + 0.6], go, [Math.sin(sway), Math.cos(sway), 0]);
    floor3d();
    const wheel = [];
    for (let i = 0; i < 12; i += 1) { // the other cabins, and what holds them
      const a = G.a + i * TAU / 12; const p = cabinAt(a); const mid = [0, WHEEL.y, -4];
      wheel.push({ x: p[0] * 0.5, y: (p[1] + WHEEL.y) / 2, z: -4, wide: 60, draw: () => { const s = unit(cross(sub(p, mid), [0, 0, 1])); face([add(mid, s, 0.5), add([p[0], p[1] + 3, -4], s, 0.5), add([p[0], p[1] + 3, -4], s, -0.5), add(mid, s, -0.5)], shade([244, 242, 252], 0.95, 30)); } });
      const b = G.a + (i + 1) * TAU / 12; const q = cabinAt(b);
      wheel.push({ x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: -4, wide: 40, draw() {
        const ring = (r, wide, colour) => { for (let k = 0; k < 3; k += 1) { const [u, v] = [a + k * TAU / 36, a + (k + 1) * TAU / 36]; const at = (s, r1) => [Math.sin(s) * r1, WHEEL.y + 3 - Math.cos(s) * r1, -4]; face([at(u, r + wide), at(v, r + wide), at(v, r - wide), at(u, r - wide)], shade(colour, 1, 30)); } };
        ring(WHEEL.r + 0.4, 0.75, [200, 58, 140]); ring(WHEEL.r + 0.6, 0.45, [255, 122, 194]); ring(WHEEL.r * 0.8, 0.35, [150, 112, 214]);
        for (let k = 0; k < 6; k += 1) { // lamps that run around
          const s = a + k * TAU / 72; const bright = (i * 6 + k + Math.floor(G.t * 7)) % 3 === 0; const at = [Math.sin(s) * (WHEEL.r + 0.5), WHEEL.y + 3 - Math.cos(s) * (WHEEL.r + 0.5), -3.8];
          if (bright) ball(at, 1.1, `hsla(${(i * 30 + k * 5 + G.t * 60) % 360},100%,75%,.4)`); ball(at, 0.4, bright ? "#ffffff" : "#ffd64a");
        }
      } });
      if (i) { const paint = [[226, 66, 80], [92, 226, 244], [255, 220, 84], [150, 214, 60], [255, 110, 186], [202, 168, 242]][i % 6]; wheel.push({ kind: "block", x: p[0], z: -1, y: p[1] - 3, w: 5, d: 5, h: 2.6, colour: paint, seed: i }, { kind: "block", x: p[0], z: -1, y: p[1] - 0.4, w: 4.5, d: 4.5, h: 2.1, colour: cam.night ? [255, 226, 150] : [190, 232, 255], seed: i }, { kind: "block", x: p[0], z: -1, y: p[1] - 1.1, w: 5.2, d: 5.2, h: 0.5, colour: [255, 246, 226], seed: i }, { kind: "block", x: p[0], z: -1, y: p[1] + 1.6, w: 5.6, d: 5.6, h: 0.7, colour: [255, 246, 226], roof: 2, roofColour: paint, seed: i }); }
    }
    const pops1 = G.balloons.map((o) => ({ x: o.x, y: o.y, z: o.z, h: 2, draw() { const colour = o.gold ? ["#ffc83a", "#fff2a0"] : ["#f0509a", "#ff9ac8"]; const v = eyeTo([o.x, o.y - 4, o.z]); if (v[2] > 1) { const [x, y] = flat(v); const e = flat(eyeTo([o.x, o.y, o.z])); c.strokeStyle = "#e8e0f4"; c.lineWidth = 0.7 * screen.U; c.beginPath(); c.moveTo(x, y); c.lineTo(...e); c.stroke(); } o.spot = ball([o.x, o.y, o.z], 1.5, ...colour); } }));
    deepest([...city(), ...traffic(), ...G.clouds, ...wheel, ...pops1].filter(ahead)).forEach(thing3d);
    inCabin();
    if (G.asked && G.looking > 0.8) { // which way to turn, and then a marker right above it
      const o = SPOTS[G.asked]; const v = eyeTo([o.x, o.y, o.z]); const { U } = screen; const [W, H] = [screen.W / U, screen.H / U]; c.save(); c.scale(U, U);
      if (v[2] < 1 || Math.abs(v[0] / v[2] * cam.F) > screen.W * 0.42) { const d = v[0] > 0 ? 1 : -1; const x = W / 2 + d * (W * 0.42 + (env.calm() ? 0 : Math.sin(G.t * 7) * 3)); c.beginPath(); c.moveTo(x + d * 9, H * 0.45); c.lineTo(x - d * 5, H * 0.45 - 11); c.lineTo(x - d * 5, H * 0.45 + 11); c.closePath(); c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = "#2d1b3e"; c.stroke(); c.fillStyle = "#8af0ff"; c.fill(); } else {
        const [x, y1] = flat(v).map((q) => q / U); const y = Math.max(H * 0.2, y1 - Math.min(H * 0.2, o.r / v[2] * cam.F / U) - 6 + (env.calm() ? 0 : Math.sin(G.t * 6) * 3));
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y - 11); c.lineTo(x + 8, y - 11); c.closePath(); c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "#2d1b3e"; c.stroke(); c.fillStyle = "#8af0ff"; c.fill();
      }
      c.restore();
    }
  }
  function inCabin() { // window frames, curtains, the bar, and friends who came along
    const { U } = screen; const [W, H] = [screen.W / U, screen.H / U];
    c.save(); c.scale(U, U);
    const px = (colour, x, y, w, h) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
    const shiny = (a, b, x, y, w, h, side) => { const g = side ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); };
    const e = Math.max(8, W * 0.026); const top = e * 1.1; const y = H * 0.88;
    // light on the glass
    c.fillStyle = "rgba(255,255,255,.07)"; for (const [x, w] of [[0.16, 0.07], [0.26, 0.025], [0.7, 0.05]]) { c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + w), 0); c.lineTo(W * (x + w) - H * 0.4, y); c.lineTo(W * x - H * 0.4, y); c.fill(); }
    // the frame, with round corners
    const r = Math.min(34, W * 0.08);
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.rect(0, 0, W, y + 2); c.roundRect(e + 1.5, top + 1.5, W - e * 2 - 3, y - top - 1.5, r); c.fill("evenodd");
    const paint = c.createLinearGradient(0, 0, 0, y); paint.addColorStop(0, "#ff86c8"); paint.addColorStop(1, "#e8409a"); c.fillStyle = paint; c.beginPath(); c.rect(0, 0, W, y + 1); c.roundRect(e, top, W - e * 2, y - top, r); c.fill("evenodd");
    c.strokeStyle = "#ffd0ea"; c.lineWidth = 1.4; c.beginPath(); c.roundRect(e - 1.6, top - 1.6, W - e * 2 + 3.2, y - top + 3.2, r + 1); c.stroke();
    // curtains
    for (const d of [0, 1]) { c.save(); if (d) { c.translate(W, 0); c.scale(-1, 1); } const wide = Math.min(54, W * 0.13); const wave = env.calm() ? 0 : Math.sin(G.t * 1.3 + d) * 1.6; for (const [k, colour] of [[1, "#2d1b3e"], [0.94, "#7a5ad8"], [0.7, "#9678ec"], [0.42, "#7a5ad8"], [0.24, "#9678ec"]]) { c.fillStyle = colour; c.beginPath(); c.moveTo(e, top); c.lineTo(e + wide * k, top); c.quadraticCurveTo(e + wide * k * 0.8 + wave, H * 0.2, e + 3 * k, H * 0.36); c.lineTo(e, H * 0.36); c.fill(); } px("#ffd64a", e, H * 0.35, 7, 4); c.restore(); }
    // a string of small flags
    for (let i = 0, n = Math.max(7, Math.round(W / 34)); i < n; i += 1) { const u = (i + 0.5) / n; const x = e + (W - e * 2) * u; const y0 = top + Math.sin(u * PI) * 7; c.fillStyle = ["#ffd64a", "#8af0ff", "#ff8ad0", "#b8ff9a"][i % 4]; c.beginPath(); c.moveTo(x - 6, y0); c.lineTo(x + 6, y0); c.lineTo(x, y0 + 10); c.fill(); }
    // friends sit in front of the window
    withMe().slice(0, 3).forEach((id, i) => { const hero = env.hero(id); if (hero) env.figure(c, hero, env.fit(id), Math.floor(G.t * 2) % 2, Math.round(W * (0.2 + i * 0.62 % 0.9)), Math.round(y - 50), 62, i % 2 ? -1 : 1); });
    // the bar and the wall below
    px("#2d1b3e", 0, y - 1.5, W, H); shiny("#ff86c8", "#d02c86", 0, y, W, H - y); px("#ffd0ea", 0, y, W, 1.6);
    for (let i = 0, n = Math.max(3, Math.round(W / 74)); i < n; i += 1) { const w = W / n; c.fillStyle = "rgba(140,20,90,.35)"; c.beginPath(); c.roundRect(w * i + 7, y + 6, w - 14, H - y + 10, 6); c.fill(); }
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(W * 0.08, y - 13, W * 0.84, 8, 4); c.fill(); shiny("#fff2a0", "#e89a2a", W * 0.08 + 2, y - 11.8, W * 0.84 - 4, 5.6);
    for (const x of [0.16, 0.84]) { px("#2d1b3e", W * x - 3.5, y - 6, 7, 8); px("#ffc83a", W * x - 2.2, y - 6, 4.4, 7); }
    c.restore();
  }
  function ferrisTap() {
    const { x, y } = aim2();
    const near = (s, r) => s && Math.hypot(s[0] - x, s[1] - y) < s[2] + r;
    const hit = G.balloons.find((o) => near(o.spot, 7 * screen.U));
    if (hit) { hit.life = 0; const many = hit.gold ? FAIR_PAY.balloon * 5 : FAIR_PAY.balloon; gain(many, x / screen.W, y / screen.H); burst(x / screen.W, y / screen.H, hit.gold ? ["#ffd64a", "#fff"] : ["#ff8ad0", "#fff"], 20); env.play("hit", 0.6); env.note(980, 0.1, "square"); return; }
    if (!G.asked) return;
    const o = SPOTS[G.asked]; const v = eyeTo([o.x, o.y, o.z]);
    if (v[2] > 1) { const [sx, sy] = flat(v); if (Math.hypot(sx - x, sy - y) < Math.max(12, o.r / v[2] * cam.F * 1.15)) { G.foundAll += 1; gain(FAIR_PAY.spy, x / screen.W, y / screen.H); shout("There it is!", 1.2, "#b8ff9a"); burst(x / screen.W, y / screen.H, ["#8af0ff", "#fff", "#ffd64a"], 30); env.play("perfect"); G.asked = ""; G.askAt = 1.5; return; } }
    env.play("nibble", 0.4);
  }
  const aim2 = () => ({ x: (mouse.in || mouse.touch ? mouse.x : 0.5) * screen.W, y: (mouse.in || mouse.touch ? mouse.y : 0.5) * screen.H });
  const withMe = () => [...pals].filter(([, p]) => G && p.job === G.job && performance.now() - p.at < 6000).map(([id]) => id);

  // ---------- the roller coaster ----------
  let TRACK = null;
  function track() {
    if (TRACK) return TRACK;
    const loop = (x, y, z, r, d) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [x + d * Math.sin(a) * r, y + r - Math.cos(a) * r, z + i * 1.1, 1]; }); // rolls over
    const P = [[-40, 3, -60], [-40, 3, -30], [-40, 10, 0], [-40, 40, 40], [-38, 74, 84], [-26, 80, 108], [0, 76, 116], [18, 46, 112], [34, 12, 96], [46, 6, 66], [52, 24, 36], [40, 34, 10], [18, 20, 2], [-4, 7, 14],
      ...loop(-34, 5, 30, 15, -1).map(([x, y, z]) => [x, y, z, 1]), [-62, 10, 44], [-84, 26, 30], [-90, 40, 2], [-76, 30, -26], [-50, 9, -34], [-20, 5, -26], [8, 26, -30], [30, 30, -50], [36, 14, -78], [16, 5, -92], [-16, 6, -90], [-34, 3.4, -80]];
    const n = P.length; const list = [];
    for (let i = 0; i < n; i += 1) for (let k = 0; k < 24; k += 1) {
      const t = k / 24; const q = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]];
      const f = (d) => 0.5 * (2 * q[1][d] + (q[2][d] - q[0][d]) * t + (2 * q[0][d] - 5 * q[1][d] + 4 * q[2][d] - q[3][d]) * t * t + (3 * q[1][d] - q[0][d] - 3 * q[2][d] + q[3][d]) * t ** 3);
      list.push({ p: [f(0), Math.max(1.5, f(1)), f(2)], loop: Boolean(q[1][3] || q[2][3]) });
    }
    // the same distance between all points
    const even = []; let left = 0; const gap = 1.6;
    for (let i = 0; i < list.length; i += 1) { const a = list[i]; const b = list[(i + 1) % list.length]; const d = Math.hypot(...sub(b.p, a.p)); while (left < d) { even.push({ p: add(a.p, sub(b.p, a.p), left / d), loop: a.loop }); left += gap; } left -= d; }
    const m = even.length;
    even.forEach((o, i) => { o.go = unit(sub(even[(i + 1) % m].p, even[(i + m - 1) % m].p)); });
    let up = [0, 1, 0];
    for (let round = 0; round < 2; round += 1) even.forEach((o, i) => { // which way is up, all along the track
      const bend = sub(even[(i + 3) % m].go, even[(i + m - 3) % m].go);
      if (!o.loop) up = add(add(up, [0, 1, 0], 0.16), [bend[0], 0, bend[2]], 0.34);
      up = unit(sub(up, o.go.map((v) => v * dot(up, o.go)))); o.up = up;
    });
    even.forEach((o) => { o.side = unit(cross(o.up, o.go)); });
    TRACK = { list: even, gap, high: Math.max(...even.map((o) => o.p[1])) };
    return TRACK;
  }
  function makeCoaster() {
    const tr = track(); const m = tr.list.length;
    const loot = [];
    for (let i = 40; i < m - 70; i += 11) { const lane = [-1, 0, 1][Math.floor(dice(i * 3.7) * 3)]; const star = dice(i * 1.3) > 0.88; if (dice(i * 5.1) > 0.84) { loot.push({ i, ring: true, lane: 0 }); i += 12; } else for (let k = 0; k < 3; k += 1) loot.push({ i: i + k * 3, lane, star: star && k === 1 }); }
    return { s: 4, v: 4, lean: 0, want: 0, boost: 0, loot, got: 0, step: coasterStep, draw: coasterDraw, tap: coasterTap, top: 0 };
  }
  function coasterStep(dt) {
    const tr = track(); const m = tr.list.length;
    const i = Math.floor(G.s / tr.gap) % m; const o = tr.list[i];
    const free1 = Math.sqrt(Math.max(0, 2 * 9.8 * (tr.high + 3 - o.p[1]))) * 0.82 + 5;
    const lift = o.go[1] > 0.25 && i < 160 && !o.loop; // the chain pulls you up
    const goal = lift ? 13 : free1;
    G.v += (goal - G.v) * Math.min(1, dt * (goal > G.v ? 1.5 : 1.1));
    G.boost = Math.max(0, G.boost - dt);
    if (lift && Math.floor(G.t * 9) !== G.click) { G.click = Math.floor(G.t * 9); env.note(160, 0.03, "square"); }
    const rest = (m - 6) * tr.gap - G.s; // metres to the finish
    G.done = clamp(1 - rest / ((m - 6) * tr.gap), 0, 1);
    if (rest < 110 && !G.near) { G.near = true; shout("Finish line!", 1.8, "#ffd64a"); env.play("horn", 0.5); }
    if (rest < 60) { G.boost = 0; G.v = Math.min(G.v, 3 + Math.sqrt(2 * 9 * Math.max(0, rest))); if (Math.random() < dt * 8) env.note(1900, 0.04, "square"); } // the brakes
    G.s += (G.v + (G.boost > 0 ? 11 : 0)) * dt;
    if (G.v > G.top) G.top = G.v;
    let want = G.tilt || 0; if (keys.has("a") || keys.has("arrowleft")) want = -1; if (keys.has("d") || keys.has("arrowright")) want = 1;
    fingers.forEach((q) => { if (Math.abs(q.dx) > 14) want = clamp(q.dx / 46, -1, 1); });
    G.lean += (want - G.lean) * Math.min(1, dt * 8);
    if ((G.tiltFor = (G.tiltFor || 0) - dt) <= 0) G.tilt = 0;
    const at = G.s / tr.gap;
    G.loot.forEach((q) => {
      if (q.gone || at < q.i - 0.4) return;
      if (q.ring) { if (at > q.i + 3) q.gone = true; return; }
      q.gone = true;
      if (Math.abs(G.lean - q.lane) < 0.55) { G.got += 1; gain(q.star ? FAIR_PAY.star : FAIR_PAY.coin, 0.5 + q.lane * 0.16, 0.6); env.note(760 + (G.got % 8) * 90, 0.09, "square"); if (q.star) env.play("perfect", 0.7); }
    });
    if (tr.list[(i + 10) % m].go[1] < -0.55 && !(G.yelled > G.t)) { G.yelled = G.t + 6; shout("Wheeee!", 1.2, "#ffd64a"); env.play("roar", 0.25); }
    if (Math.random() < dt * G.v * 0.12) env.note(60 + G.v, 0.05, "triangle");
    if (at >= m - 6) return finish("What a ride!", G.got + " coins and stars caught. Top speed " + Math.round(G.top * 3.6) + " km/h.");
    G.line = Math.round((G.v + (G.boost > 0 ? 11 : 0)) * 3.6) + " km/h";
  }
  function coasterTap() {
    const at = G.s / track().gap;
    const ring = G.loot.find((q) => q.ring && !q.gone && Math.abs(q.i - at) < 5);
    if (ring) { ring.gone = true; G.boost = 1.5; gain(FAIR_PAY.star, 0.5, 0.45, "#8af0ff"); shout("Boost!", 0.9, "#8af0ff"); env.play("dash", 0.8); return; }
    if (mouse.byKey) return;
    G.tilt = mouse.x < 0.4 ? -1 : mouse.x > 0.6 ? 1 : 0; G.tiltFor = 0.6;
  }
  function coasterDraw() {
    const tr = track(); const L = tr.list; const m = L.length;
    const f = G.s / tr.gap; const i = Math.floor(f) % m; const k = f - Math.floor(f);
    const a = L[i]; const b = L[(i + 1) % m]; const e = L[(i + 5) % m];
    const mixed = (p, q) => add(p, sub(q, p), k);
    const up = unit(mixed(a.up, b.up)); const side = unit(mixed(a.side, b.side));
    const at = add(add(mixed(a.p, b.p), up, 2.1), side, G.lean * 1.5);
    const go = unit(add(mixed(a.go, b.go), e.go, 0.8));
    const roll = env.calm() ? 0 : -G.lean * 0.16;
    look3d(at, go, add(up, side, -roll), Math.max(lowRes().W * 0.52, lowRes().H * 0.52) * (1 - Math.min(0.16, G.boost * 0.11)));
    floor3d();
    const list = [...city(), ...traffic()].filter((o) => !(o.kind === "tree" && Math.hypot(o.x - at[0], o.z - at[2]) > 190));
    const pieces = [];
    for (let n = 0; n < 130; n += 1) {
      const u = L[(i + n) % m]; const v = L[(i + n + 1) % m];
      const rail = (o, d, w, y = 0) => [add(add(o.p, o.side, d - w), o.up, y), add(add(o.p, o.side, d + w), o.up, y)];
      pieces.push({ x: u.p[0], y: u.p[1], z: u.p[2], wide: 6, draw(far) {
        if (n % 2 === 0) { const [p, q] = rail(u, 0, 1.7, -0.25); const s = add(q, u.go, 0.5); const r = add(p, u.go, 0.5); face([p, q, s, r], shade([246, 244, 252], 0.9, far)); }
        for (const d of [-1.5, 1.5]) { const [p, q] = rail(u, d, 0.2); const [r, s] = rail(v, d, 0.2); face([p, q, s, r], shade([240, 66, 86], 1, far)); }
        if (n % 9 === 0 && u.up[1] > 0.2) { const g = [u.p[0], 0, u.p[2]]; const w = 0.35; face([[g[0] - w, 0, g[2]], [g[0] + w, 0, g[2]], [g[0] + w, u.p[1] - 0.4, g[2]], [g[0] - w, u.p[1] - 0.4, g[2]]], shade([222, 222, 240], 0.85, far)); }
      } });
    }
    { // the finish: a gate in black and white
      const n = m - 16; const o = L[n];
      if (n > f && n < f + 130) {
        const q = (x, y) => add(add(o.p, o.side, x), o.up, y);
        pieces.push({ x: o.p[0], y: o.p[1] + 4, z: o.p[2], wide: 14, draw(far) {
          for (const d of [-1, 1]) face([q(d * 5.2, -2), q(d * 6, -2), q(d * 6, 9), q(d * 5.2, 9)], shade([255, 200, 90], 1, far));
          for (let u = 0; u < 10; u += 1) for (let v = 0; v < 2; v += 1) { const x = -6 + u * 1.2; const y = 6.6 + v * 1.2; face([q(x, y), q(x + 1.2, y), q(x + 1.2, y + 1.2), q(x, y + 1.2)], shade((u + v) % 2 ? [250, 250, 255] : [45, 27, 62], 1, far)); }
        } });
      }
    }
    const now = Math.floor(f);
    G.loot.forEach((q) => {
      if (q.gone || q.i < now || q.i > now + 90) return;
      const o = L[q.i % m]; const p = add(add(o.p, o.side, q.lane * 1.7), o.up, 1.9);
      if (q.ring) { for (let j = 0; j < 16; j += 1) { const s = j / 16 * TAU; const r = add(add(add(o.p, o.up, 2.1), o.side, Math.cos(s) * 3.6), o.up, Math.sin(s) * 3.6); pieces.push({ x: r[0], y: r[1], z: r[2], draw: () => ball(r, 0.42, `hsl(${(j * 22 + G.t * 300) % 360},100%,66%)`, "#fff") }); } return; }
      pieces.push({ x: p[0], y: p[1], z: p[2], draw: () => { if (q.star) ball(p, 1.1 + Math.sin(G.t * 9) * 0.2, "rgba(255,240,150,.5)"); sprite("coin", p, q.star ? 1.9 : 1.2); } });
    });
    deepest([...list, ...pieces].filter(ahead)).forEach(thing3d);
    // wind, the front of the car and your hands
    const { U } = screen; const [W, H] = [screen.W / U, screen.H / U]; c.scale(U, U);
    if (G.v > 22 && !env.calm()) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1; for (let n = 0; n < (G.boost > 0 ? 26 : 12); n += 1) { const s = dice(n + Math.floor(G.t * 14)) * TAU; const r = Math.max(W, H) * (0.32 + dice(n * 3 + Math.floor(G.t * 14)) * 0.3); c.beginPath(); c.moveTo(W / 2 + Math.cos(s) * r, H / 2 + Math.sin(s) * r); c.lineTo(W / 2 + Math.cos(s) * r * 1.25, H / 2 + Math.sin(s) * r * 1.25); c.stroke(); } }
    c.save(); c.translate(W / 2 + G.lean * 5, H); c.rotate(G.lean * 0.04);
    const w = Math.min(W * 0.34, H * 0.42); const h = H * 0.17;
    const quad = (colour, pts) => { c.fillStyle = colour; c.beginPath(); pts.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); };
    quad("#2d1b3e", [[-w - 3, 6], [-w * 0.7 - 2, -h - 3], [w * 0.7 + 2, -h - 3], [w + 3, 6]]); quad("#ff9a2e", [[-w, 6], [-w * 0.7, -h], [w * 0.7, -h], [w, 6]]); quad("#ffc85a", [[-w * 0.73, -h * 0.84], [-w * 0.7, -h], [w * 0.7, -h], [w * 0.73, -h * 0.84]]);
    quad("#2d1b3e", [[-w * 0.62, -h * 0.3], [-w * 0.56, -h * 0.52], [w * 0.56, -h * 0.52], [w * 0.62, -h * 0.3]]); quad("#d8dcf4", [[-w * 0.58, -h * 0.34], [-w * 0.54, -h * 0.47], [w * 0.54, -h * 0.47], [w * 0.58, -h * 0.34]]);
    const paw = { pip: "#f6c8a0", mochi: "#ea6e84", boulder: "#8a9cc8", tock: "#3e58b4", miso: "#fff2e4", comet: "#eae0ff" }[env.hero(env.id())] || "#f6c8a0";
    for (const d of [-1, 1]) { const lift = L[(i + 6) % m].go[1] < -0.4 ? h * 1.1 : 0; c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(d * w * 0.42, -h * 0.42 - lift, 9, 0, TAU); c.fill(); c.fillStyle = paw; c.beginPath(); c.arc(d * w * 0.42, -h * 0.42 - lift, 7.5, 0, TAU); c.fill(); }
    c.restore();
  }

  // ---------- every frame ----------
  function step(dt) {
    if (!on) return;
    dt = Math.min(dt, 0.05);
    if (G.stage === "play") {
      if (G.co) { together(dt); if (!on) return; }
      if (G.picking && G.co && (G.picking.left -= dt) <= 0) take(0);
      if (G.stage === "play" && (!G.picking || G.co)) { G.t += dt; G.step(dt); }
      if (!on) return;
      sent -= dt;
      if (sent <= 0 && env.online()) { sent = 2; env.send({ k: "fair", job: G.job, coins: G.coins }); }
    } else G.t += dt * 0.4;
    G.flash = Math.max(0, G.flash - dt); G.hurt = Math.max(0, G.hurt - dt);
    G.bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 0.9 * dt; b.life -= dt; });
    G.bits = G.bits.filter((b) => b.life > 0);
    G.pops.forEach((p) => { p.life -= dt; }); G.pops = G.pops.filter((p) => p.life > 0);
    if (G.big && (G.big.life -= dt) <= 0) G.big = null;
    if (!canvas.clientWidth) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    G.draw();
    const { U } = screen; const [W, H] = [screen.W / U, screen.H / U];
    c.setTransform(U, 0, 0, U, 0, 0);
    G.bits.forEach((b) => { c.globalAlpha = Math.min(1, b.life * 3); c.fillStyle = b.colour; c.fillRect(Math.round(b.x * W), Math.round(b.y * H), 2, 2); });
    c.globalAlpha = 1;
    if (G.hurt > 0) { c.fillStyle = `rgba(255,40,70,${G.hurt * 0.6})`; c.fillRect(0, 0, W, H); }
    if (G.stage === "play" && G.job !== "coaster" && (G.job === "haunted" || !(mouse.touch && !G.firing))) { const p = aim2(); const x = Math.round(p.x / U); const y = Math.round(p.y / U); for (const [colour, w] of [["#2d1b3e", 3], ["#fff", 1]]) { c.fillStyle = colour; const o = (w - 1) / 2; [[-8, 0, 5, 1], [4, 0, 5, 1], [0, -8, 1, 5], [0, 4, 1, 5]].forEach(([a, b, u, v]) => c.fillRect(x + a - o, y + b - o, u + o * 2, v + o * 2)); } }
    c.textAlign = "center";
    G.pops.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 2); word(p.text, p.x * W, p.y * H - (1 - p.life) * 26, 15, p.colour); });
    c.globalAlpha = 1;
    if (G.big) { const k = G.big.full - G.big.life; const s = Math.min(1, 0.5 + k * 4); c.globalAlpha = Math.min(1, G.big.life * 3); let size = Math.min(30, W / 11); c.font = size + "px Havoc, monospace"; const wide = c.measureText(G.big.text).width; if (wide > W * 0.9) size *= W * 0.9 / wide; word(G.big.text, W / 2, H * 0.3, size * s, G.big.colour); c.globalAlpha = 1; }
    fingers.forEach((o) => { if (o.kind !== "walk") return; const box = canvas.getBoundingClientRect(); const z = W / box.width; const x = (o.x0 - box.left) * z; const y = (o.y0 - box.top) * z; c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(x, y, 46 * z, 0, TAU); c.fill(); const far = Math.max(1, Math.hypot(o.dx, o.dy)); const k = Math.min(46, far) / far * z; c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(x + o.dx * k, y + o.dy * k, 18 * z, 0, TAU); c.fill(); });
    hud();
  }
  function word(text, x, y, size, colour) { c.font = Math.max(8, Math.round(size)) + "px Havoc, monospace"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = Math.max(3, size / 5); c.strokeStyle = "#2d1b3e"; c.strokeText(text, x, y); c.fillStyle = colour; c.fillText(text, x, y); }
  let shown = "";
  function hud() {
    const tools = !(G.job === "haunted" && G.stage === "play");
    if ($("fair-tools").hidden !== tools) $("fair-tools").hidden = tools;
    if (!tools) { $("fair-beam").style.setProperty("--wait", ((1 - G.power) * 360).toFixed(0) + "deg"); $("fair-beam").classList.toggle("on", G.beaming); $("fair-zap").style.setProperty("--wait", (G.zapAt / (G.zapFull || 4) * 360).toFixed(0) + "deg"); }
    const text = G.line + "|" + G.coins + "|" + G.hearts;
    const road = G.done === undefined || G.stage !== "play";
    if ($("fair-road").hidden !== road) $("fair-road").hidden = road;
    if (!road) $("fair-road").style.setProperty("--far", (G.done * 100).toFixed(1) + "%");
    if (text !== shown) { shown = text; $("fair-line").textContent = G.line; $("fair-coins").lastElementChild.textContent = G.coins.toLocaleString("en"); $("fair-hearts").replaceChildren(...Array.from({ length: Math.max(0, G.hearts) }, () => { const image = document.createElement("img"); image.src = "art/fair/heart.png"; image.alt = ""; return image; })); $("fair-hearts").setAttribute("aria-label", G.hearts + " hearts"); }
    const list = withMe().map((id) => env.name(id) + "  " + pals.get(id).coins.toLocaleString("en")).join("\n");
    if (list !== pal) { pal = list; $("fair-pals").replaceChildren(...(list ? list.split("\n") : []).map((line) => { const li = document.createElement("li"); li.textContent = line; return li; })); }
  }

  // ---------- fingers, mouse and keys ----------
  const fingers = new Map();
  const locked = () => document.pointerLockElement === canvas;
  document.addEventListener("pointerlockchange", () => { if (locked()) { mouse.x = 0.5; mouse.y = 0.5; } else if (G) G.hold = false; });
  const beamButton = $("fair-beam");
  beamButton.addEventListener("pointerdown", (event) => { event.preventDefault(); if (!on) return; try { beamButton.setPointerCapture(event.pointerId); } catch (e) {} G.hold = true; beamButton.at = [event.clientX, event.clientY]; });
  beamButton.addEventListener("pointermove", (event) => { // the same thumb can also aim
    if (!on || !G.hold || !beamButton.at || !G.map) return;
    const k = 4 / Math.max(320, canvas.clientWidth);
    G.me.a += (event.clientX - beamButton.at[0]) * k; G.me.pitch = clamp(G.me.pitch + (event.clientY - beamButton.at[1]) * k * 0.4, -0.5, 0.5);
    beamButton.at = [event.clientX, event.clientY];
  });
  ["pointerup", "pointercancel"].forEach((name) => beamButton.addEventListener(name, () => { if (G) G.hold = false; beamButton.at = null; }));
  $("fair-zap").addEventListener("pointerdown", (event) => { event.preventDefault(); if (on) zap(); });
  const point = (event) => { const box = canvas.getBoundingClientRect(); mouse.x = clamp((event.clientX - box.left) / box.width, 0, 1); mouse.y = clamp((event.clientY - box.top) / box.height, 0, 1); mouse.byKey = false; };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!on || G.stage !== "play") return;
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
    const touch = event.pointerType !== "mouse";
    const box = canvas.getBoundingClientRect();
    const walks = G.job === "haunted" || G.job === "zombies";
    const kind = touch && walks && event.clientX - box.left < box.width * 0.42 ? "walk" : event.button === 2 ? "look" : "tap";
    fingers.set(event.pointerId, { kind, x0: event.clientX, y0: event.clientY, x: event.clientX, y: event.clientY, dx: 0, dy: 0, at: performance.now() });
    if (kind === "walk") return;
    mouse.touch = touch; mouse.in = true;
    point(event);
    if (G.job === "haunted") {
      if (touch) return; // this thumb looks around
      if (!locked()) { try { Promise.resolve(canvas.requestPointerLock?.()).catch(() => {}); } catch (e) {} }
      if (event.button === 2) zap(); else G.hold = true;
      return;
    }
    if (!touch && kind === "tap" && G.job !== "ferris") { G.tap(); if (G.job === "zombies") G.firing = true; }
    if (touch && G.job === "ducks") G.tap();
  });
  canvas.addEventListener("pointermove", (event) => {
    const o = fingers.get(event.pointerId);
    if (!on) return;
    if (event.pointerType === "mouse") {
      mouse.touch = false; mouse.in = true;
      if (locked()) { if (G.stage === "play") { G.me.a += event.movementX * 0.0026; G.me.pitch = clamp(G.me.pitch - event.movementY * 0.002, -0.5, 0.5); } return; }
      point(event);
    }
    if (!o) return;
    const mx = event.clientX - o.x; const my = event.clientY - o.y;
    o.x = event.clientX; o.y = event.clientY; o.dx = o.x - o.x0; o.dy = o.y - o.y0;
    if (G.stage !== "play" || o.kind === "walk") return;
    const k = 2.4 / Math.max(320, canvas.clientWidth);
    if (G.job === "haunted" && event.pointerType === "mouse") return;
    const mouseShoots = event.pointerType === "mouse" && o.kind === "tap" && G.job !== "ferris";
    if (G.job === "ferris") { G.me.yaw -= mx * k; G.me.tilt = clamp(G.me.tilt + my * k, -1.1, 0.7); } else if ((G.job === "haunted" || G.job === "zombies") && !mouseShoots) { G.me.a += mx * k * 1.7; G.me.pitch = clamp(G.me.pitch + my * k * 0.7, -0.35, 0.35); }
    if (event.pointerType !== "mouse") { if (Math.hypot(o.dx, o.dy) > 14) { mouse.x = 0.5; mouse.y = 0.5; } }
  });
  const up = (event) => {
    const o = fingers.get(event.pointerId);
    fingers.delete(event.pointerId);
    if (!on || !o) return;
    G.firing = false;
    if (G.job === "haunted") { if (event.pointerType === "mouse") G.hold = false; if (event.pointerType === "mouse" || o.kind === "walk" || Math.hypot(o.dx, o.dy) > 14) return; if (event.type === "pointerup" && performance.now() - o.at < 300) zap(); return; }
    const quick = Math.hypot(o.dx, o.dy) < 14 && performance.now() - o.at < 500;
    if (G.stage !== "play" || !quick || event.type !== "pointerup") return;
    const touch = event.pointerType !== "mouse";
    if (o.kind === "walk" || G.job === "ferris" || (touch && G.job !== "ducks")) { mouse.touch = touch; mouse.in = true; point(event); G.tap(); if (touch && G.job !== "ferris" && G.job !== "coaster") { setTimeout(() => { if (mouse.touch) { mouse.x = 0.5; mouse.y = 0.5; } }, 60); } }
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse" && !fingers.size) mouse.in = false; });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  window.addEventListener("keydown", (event) => {
    if (!on || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === "escape") { leave(); return; }
    if (G.stage !== "play") return;
    if (G.picking) { if (["1", "2", "3"].includes(key)) take(Number(key) - 1); return; }
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
    if (G.job === "haunted") {
      if (key === " " || key === "j") { mouse.byKey = true; G.hold = true; return; }
      if (key === "f" || key === "k") { if (!event.repeat) zap(); return; }
    }
    if ((key === " " || key === "j" || key === "enter") && !event.repeat) { mouse.byKey = true; G.tap(); if (G.job === "zombies") G.firing = true; return; }
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => { const key = event.key.toLowerCase(); keys.delete(key); if (G && (key === " " || key === "j")) { G.firing = false; G.hold = false; } });
  window.addEventListener("blur", () => { keys.clear(); fingers.clear(); if (G) { G.firing = false; G.hold = false; } });
  $("fair-go").addEventListener("click", () => start());
  $("fair-solo").addEventListener("click", () => start(true));
  $("fair-done").addEventListener("click", leave);
  $("fair-leave").addEventListener("click", leave);

  return {
    begin, leave, step,
    get open() { return on; },
    get state() { return G; },
    start, keys, mouse, spots: SPOTS, // for trying things out
    take, get call() { return on ? null : openCall(); }, join() { const open = openCall(); if (open && !on) begin(open.job, true); },
    receive(data, from) { if (data.a !== undefined) return receiveTeam(data, from); if (Object.hasOwn(FAIR_JOBS, data.job) && Number.isSafeInteger(data.coins) && data.coins >= 0 && data.coins < 100000) pals.set(from, { job: data.job, coins: data.coins, at: performance.now() }); return undefined; },
  };
}
