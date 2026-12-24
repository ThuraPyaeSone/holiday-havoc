// The world map: a big island that you slide around. Tap a place, then Go.
const ATLAS = {
  size: [10.55, 6.2], // how many squares the island is wide and high
  // at: x and y, counted in squares
  places: {
    sky: { at: [0.9, 0.8], land: "cloud", name: "Dragon world", how: "Build with coins, and ring for treasure rain" },
    dragons: { at: [2.05, 0.75], land: "cloud", name: "Dragon valley", how: "Breed dragons, feed them and build their houses" },
    moon: { at: [7.75, 0.85], land: "cloud", name: "Moon base", how: "Fly the rocket for gems" },
    zoo: { at: [3.35, 0.8], land: "park", name: "Zoo", how: "Feed, ride and photograph the animals" },
    home: { at: [0.95, 1.95], land: "park", name: "Your home", how: "Sofa, games and funny shorts" },
    lake: { at: [4.65, 0.8], land: "water", name: "Fishing lake", how: "Fishing and contests" },
    sea: { at: [5.9, 0.75], land: "deep", name: "Deep sea", how: "Take the submarine for pearls" },
    diner: { at: [4.65, 3.05], land: "stone", name: "Happy Ladle", how: "Cook for coins" },
    town: { at: [3.4, 1.95], land: "stone", name: "Neighbourhood", how: "The town, the shop and the lucky wheel" },
    chips: { at: [4.65, 1.95], land: "stone", name: "Chip workshop", how: "Match colours for coins" },
    arena: { at: [6.0, 1.9], land: "sand", name: "Battle arena", how: "Fight for coins, gems and prizes" },
    farm: { at: [2.15, 3.0], land: "field", name: "Sunny farm", how: "Your animals" },
    crops: { at: [0.95, 3.1], land: "field", name: "Crop fields", how: "Plant, water and harvest" },
    hunt: { at: [0.95, 4.25], land: "wood", name: "Hunting woods", how: "Wild animals for coins" },
    street: { at: [3.4, 3.1], land: "stone", name: "Shopping street", how: "Clothes, pets, cars and sunglasses" },
    foodstreet: { at: [3.4, 4.25], land: "stone", name: "Food street", how: "Meals that make you stronger" },
    fair: { at: [3.45, 5.35], land: "pink", name: "Fun fair", how: "Five rides" },
    lucky: { at: [4.7, 5.35], land: "gold", name: "Lucky square", how: "Horse races and stocks" },
    mine: { at: [2.2, 4.2], land: "rock", name: "Crystal mine", how: "Dig for crystals" },
    club: { at: [5.95, 4.2], land: "night", name: "Nightclub", how: "Dance and remix the music" },
    avenue: { at: [5.95, 5.35], land: "gold", name: "Golden avenue", how: "Banks and pawn shop" },
    skyline: { at: [7.2, 5.35], land: "stone", name: "Skyline", how: "Build apartments, and invest in the park behind them" },
    bay: { at: [8.4, 4.25], land: "sand", name: "Coral Bay", how: "Mansions by the sea, aircraft and chill music" },
    research: { at: [7.15, 4.15], land: "park", name: "Research park", how: "Invest in new ideas. They can win big, or fail" },
    factory: { at: [8.4, 5.4], land: "stone", name: "Factory park", how: "Build factories, hire people and make kits for the labs" },
    base: { at: [9.6, 5.4], land: "sand", name: "Fort Paw", how: "Train an army, sail out and win islands" },
    charity: { at: [7.15, 3.0], land: "pink", name: "Giving garden", how: "Donate coins for prestige points and titles" },
    catcafe: { at: [2.15, 1.9], land: "pink", name: "Cat cafe", how: "Pat the cats, order cat lattes and adopt a kitty" },
    casino: { at: [4.75, 4.2], land: "gold", name: "Casino", how: "Slots, roulette, blackjack and a ball drop" },
    ownvilla: { at: [8.4, 3.05], land: "gold", name: "Own Villa", how: "Buy gold and build everything with it" },
  },
  roads: [["sky", "dragons"], ["town", "catcafe"], ["catcafe", "home"], ["town", "zoo"], ["town", "lake"], ["town", "diner"], ["town", "chips"], ["town", "farm"], ["town", "street"], ["lake", "arena"], ["farm", "crops"], ["crops", "hunt"],
    ["street", "foodstreet"], ["foodstreet", "fair"], ["fair", "lucky"], ["lucky", "casino"], ["lucky", "avenue"], ["avenue", "club"], ["avenue", "skyline"], ["skyline", "bay"], ["skyline", "research"], ["research", "charity"], ["research", "factory"], ["factory", "base"], ["bay", "ownvilla"], ["street", "mine"]],
  land: { park: ["#8ccf5e", "#78bb50"], water: ["#4fb4e0", "#7fd2f0"], deep: ["#2b6fae", "#3f8cc8"], stone: ["#dcc9a4", "#c9b48c"], sand: ["#efd58c", "#dcbc6c"], field: ["#c08a4e", "#a8743c"], wood: ["#3f8a4c", "#2f7340"],
    pink: ["#f3a9c8", "#e38cb2"], gold: ["#f0cd62", "#d9b144"], rock: ["#9a92a8", "#827a92"], night: ["#6b46a8", "#8a5fd0"], cloud: ["#ffffff", "#dfeaff"] },
  // sea, foam, beach, grass, darker grass, leaves
  looks: {
    spring: ["#4aa9d8", "#a5e0f2", "#f3dfa2", "#a5d86a", "#92c95a", "#f29cc0"], summer: ["#3d9fd6", "#9adcf2", "#f3dc98", "#86c654", "#74b446", "#3f9548"],
    autumn: ["#4793bd", "#a4d2e2", "#e9cf94", "#d3b256", "#c09c46", "#d9702e"], winter: ["#5b97c4", "#cfe9f7", "#dfe6ee", "#f3f8fc", "#dce8f2", "#6fa39a"],
    doom: ["#5c1f34", "#a13a48", "#9a5a48", "#8f3f3a", "#7c3331", "#4a2230"],
  },
};

// env: panel(id), open(), theme(), season(), here(), places() -> { key: { icon, go } }, marks(key) -> [elements], play, calm()
function makeAtlas(env) {
  const $ = (id) => document.getElementById(id);
  let picked = "";
  let spots = {};
  const board = $("atlas-board"); const mini = $("atlas-mini"); let cell = 150; let pull = null; let slid = false;

  function show() {
    const all = env.places();
    picked = all[picked] && picked !== env.here() ? picked : "";
    env.panel("atlas");
    spots = {};
    $("atlas-spots").replaceChildren(...Object.keys(ATLAS.places).filter((key) => all[key]).map((key) => {
      const spot = document.createElement("button");
      const icon = document.createElement("img"); icon.src = all[key].icon; icon.alt = "";
      const name = document.createElement("span"); name.textContent = ATLAS.places[key].name;
      const marks = document.createElement("i");
      spot.append(icon, name, marks);
      spot.addEventListener("click", () => { if (picked === key) go(); else { picked = key; env.play("tick", 0.5); tell(); look(key, true); } });
      spots[key] = spot;
      return spot;
    }));
    lay();
    tell();
    look(env.here());
  }
  // ---------- sliding ----------
  function look(key, smooth = false) { // brings a place to the middle
    const place = ATLAS.places[key] || ATLAS.places.town;
    board.scrollTo({ left: place.at[0] * cell - board.clientWidth / 2, top: place.at[1] * cell - board.clientHeight / 2, behavior: smooth && !env.calm() ? "smooth" : "instant" });
    frame();
  }
  function frame() { // the little map in the corner: where you look, where you are
    const land = $("atlas-land"); if (!land.width) return;
    const w = mini.width; const h = mini.height; const pen = mini.getContext("2d"); const [cols, rows] = ATLAS.size;
    pen.imageSmoothingEnabled = true; pen.drawImage(land, 0, 0, w, h);
    Object.keys(spots).forEach((key) => { const [x, y] = ATLAS.places[key].at; const here = key === env.here(); pen.fillStyle = "#2d1b3e"; pen.fillRect(x / cols * w - (here ? 6 : 4), y / rows * h - (here ? 6 : 4), here ? 12 : 8, here ? 12 : 8); pen.fillStyle = here ? "#ff5a7a" : key === picked ? "#ffd64a" : "#fff"; pen.fillRect(x / cols * w - (here ? 4 : 2), y / rows * h - (here ? 4 : 2), here ? 8 : 4, here ? 8 : 4); });
    const k = w / (cols * cell); const x = board.scrollLeft * k; const y = board.scrollTop * k; const bw = Math.min(w - x, board.clientWidth * k); const bh = Math.min(h - y, board.clientHeight * k);
    [["#2d1b3e", 7], ["#ffd64a", 3]].forEach(([colour, line]) => { pen.strokeStyle = colour; pen.lineWidth = line; pen.strokeRect(x + 3, y + 3, bw - 6, bh - 6); });
  }
  board.addEventListener("scroll", frame, { passive: true });
  board.addEventListener("pointerdown", (event) => { slid = false; if (event.pointerType === "mouse" && event.button === 0) pull = { x: event.clientX, y: event.clientY, left: board.scrollLeft, top: board.scrollTop }; }); // fingers slide by themselves
  addEventListener("pointermove", (event) => { if (!pull) return; const dx = event.clientX - pull.x; const dy = event.clientY - pull.y; if (!slid && Math.hypot(dx, dy) < 6) return; slid = true; board.classList.add("pulled"); board.scrollTo({ left: pull.left - dx, top: pull.top - dy, behavior: "instant" }); });
  const drop = () => { pull = null; board.classList.remove("pulled"); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  board.addEventListener("click", (event) => { if (slid) { slid = false; event.stopPropagation(); event.preventDefault(); } }, true); // a slide is not a tap
  board.addEventListener("dragstart", (event) => event.preventDefault());
  const jump = (event) => { const box = mini.getBoundingClientRect(); board.scrollTo({ left: (event.clientX - box.left) / box.width * ATLAS.size[0] * cell - board.clientWidth / 2, top: (event.clientY - box.top) / box.height * ATLAS.size[1] * cell - board.clientHeight / 2, behavior: "instant" }); };
  mini.addEventListener("pointerdown", (event) => { mini.setPointerCapture(event.pointerId); jump(event); });
  mini.addEventListener("pointermove", (event) => { if (mini.hasPointerCapture(event.pointerId)) jump(event); });
  function go() {
    const all = env.places();
    if (!picked || picked === env.here() || !all[picked]) return;
    env.panel("");
    all[picked].go();
  }
  function tell() {
    const here = env.here();
    Object.entries(spots).forEach(([key, spot]) => {
      spot.classList.toggle("on", key === picked);
      spot.classList.toggle("here", key === here);
      spot.setAttribute("aria-pressed", key === picked);
      spot.lastChild.replaceChildren(...env.marks(key));
    });
    const place = ATLAS.places[picked || here];
    $("atlas-name").textContent = place ? place.name : "World map";
    $("atlas-how").textContent = !picked ? "You are here. Slide the map and tap a place." : picked === here ? "You are here." : place.how;
    $("atlas-go").disabled = !picked || picked === here;
  }

  // ---------- the picture: small, and shown bigger, so it looks like pixel art ----------
  function lay() {
    const land = $("atlas-land"); const seeW = board.clientWidth; const seeH = board.clientHeight; const [cols, rows] = ATLAS.size;
    if (!seeW || !seeH) return;
    const mid = [(board.scrollLeft + seeW / 2) / cell, (board.scrollTop + seeH / 2) / cell];
    cell = Math.round(Math.max(142, Math.min(300, seeW / 2.6, seeH / 3.1), seeW / 7.4, seeH / (rows - 0.6))); // never the whole island at once
    const w = cols * cell; const h = rows * cell;
    $("atlas-map").style.width = w + "px"; $("atlas-map").style.height = h + "px";
    const at = (key) => ATLAS.places[key].at;
    const size = Math.round(cell * 0.6);
    $("atlas-spots").style.setProperty("--size", size + "px");
    Object.entries(spots).forEach(([key, spot]) => { spot.style.left = at(key)[0] * cell + "px"; spot.style.top = at(key)[1] * cell + "px"; });
    const zoom = seeW > 900 ? 4 : 3;
    const W = land.width = Math.ceil(w / zoom); const H = land.height = Math.ceil(h / zoom);
    mini.width = 280; mini.height = Math.round(280 * rows / cols); board.scrollTo({ left: mid[0] * cell - seeW / 2, top: mid[1] * cell - seeH / 2, behavior: "instant" });
    const c = land.getContext("2d");
    const s = size / zoom;
    const [sea, foam, beach, grass, dark, leaf] = ATLAS.looks[env.theme() === "xmas" && env.season() !== "doom" ? "winter" : env.season()] || ATLAS.looks.summer;
    const xy = (key) => [at(key)[0] / cols * W, at(key)[1] / rows * H];
    let seed = 7;
    const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const blob = (x, y, rx, ry, colour) => { c.fillStyle = colour; for (let j = -Math.ceil(ry); j <= ry; j += 1) { const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))); c.fillRect(Math.round(x) - half, Math.round(y) + j, half * 2, 1); } };
    c.fillStyle = sea; c.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 260; i += 1) { c.fillStyle = foam; c.globalAlpha = 0.35; c.fillRect(Math.round(dice() * W), Math.round(dice() * H), 3 + Math.round(dice() * 4), 1); }
    c.globalAlpha = 1;
    const ground = Object.keys(ATLAS.places).filter((key) => !["cloud", "deep"].includes(ATLAS.places[key].land));
    const bits = ground.flatMap((key) => { const [x, y] = xy(key); return [[x, y, s * 0.72, s * 0.66], [x + (dice() - 0.5) * s * 0.7, y + (dice() - 0.5) * s * 0.5, s * 0.66, s * 0.6]]; });
    ATLAS.roads.forEach(([a, b]) => { const [x, y] = xy(a); const [u, v] = xy(b); for (let k = 0.2; k < 1; k += 0.2) bits.push([x + (u - x) * k, y + (v - y) * k, s * 0.5, s * 0.46]); });
    [[6, foam], [3, beach], [0, grass]].forEach(([more, colour]) => bits.forEach(([x, y, rx, ry]) => blob(x, y, rx + more, ry + more, colour)));
    const inside = (x, y) => bits.some(([bx, by, rx, ry]) => ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 < 0.8);
    for (let i = 0; i < W * H / 90; i += 1) { const x = Math.round(dice() * W); const y = Math.round(dice() * H); if (inside(x, y)) { c.fillStyle = dark; c.fillRect(x, y, 2, 1); } }
    ATLAS.roads.forEach(([a, b]) => { // dashed paths
      const [x, y] = xy(a); const [u, v] = xy(b); const long = Math.hypot(u - x, v - y);
      [["#7a5a48", 5], ["#f2dfb4", 3]].forEach(([colour, thick]) => { c.fillStyle = colour; for (let d = 0; d <= long; d += 1) c.fillRect(Math.round(x + (u - x) * d / long - thick / 2), Math.round(y + (v - y) * d / long - thick / 2), thick, thick); });
    });
    const [lx, ly] = xy("lake"); const [dx, dy] = xy("sea"); // the way of the submarine
    for (let d = 0.2; d < 1; d += 0.09) { c.fillStyle = "#fff"; c.fillRect(Math.round(lx + (dx - lx) * d), Math.round(ly + (dy - ly) * d + s * 0.5 * Math.sin(d * Math.PI)), 3, 2); }
    Object.keys(ATLAS.places).forEach((key) => {
      const [x, y] = xy(key); const kind = ATLAS.places[key].land; const [one, two] = ATLAS.land[kind];
      if (kind === "cloud") { [[-0.34, 0.1, 0.3], [0.34, 0.12, 0.28], [0, 0.02, 0.42], [0, 0.2, 0.46]].forEach(([ox, oy, r]) => blob(x + ox * s, y + oy * s + 2, r * s, r * s * 0.62, two)); [[-0.34, 0.1, 0.3], [0.34, 0.12, 0.28], [0, 0.02, 0.42]].forEach(([ox, oy, r]) => blob(x + ox * s, y + oy * s, r * s, r * s * 0.6, one)); return; }
      blob(x, y + s * 0.12, s * 0.5, s * 0.34, two); blob(x, y + s * 0.12, s * 0.5 - 2, s * 0.34 - 2, one);
      if (kind === "field") { c.fillStyle = two; for (let i = -2; i <= 2; i += 1) c.fillRect(Math.round(x - s * 0.34), Math.round(y + s * 0.12 + i * s * 0.11), Math.round(s * 0.68), 1); }
      if (kind === "water" || kind === "deep") { c.fillStyle = "#fff"; c.globalAlpha = 0.6; for (let i = 0; i < 5; i += 1) c.fillRect(Math.round(x + (dice() - 0.5) * s * 0.7), Math.round(y + s * 0.12 + (dice() - 0.5) * s * 0.4), 4, 1); c.globalAlpha = 1; }
    });
    const tree = (x, y) => { c.fillStyle = "#5a3a34"; c.fillRect(x, y, 1, 2); c.fillStyle = "#2d1b3e"; c.fillRect(x - 2, y - 7, 5, 1); c.fillRect(x - 3, y - 6, 7, 5); c.fillRect(x - 2, y - 1, 5, 1); c.fillStyle = leaf; c.fillRect(x - 1, y - 6, 3, 1); c.fillRect(x - 2, y - 5, 5, 3); c.fillRect(x - 1, y - 2, 3, 1); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(x - 1, y - 5, 2, 1); };
    const clear = (x, y) => Object.keys(ATLAS.places).every((key) => { const [px, py] = xy(key); return Math.abs(x - px) > s * 0.62 || y < py - s * 0.55 || y > py + s * 0.85; })
      && ATLAS.roads.every(([a, b]) => { const [x1, y1] = xy(a); const [x2, y2] = xy(b); const l = (x2 - x1) ** 2 + (y2 - y1) ** 2; const k = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / l)); return Math.hypot(x - x1 - k * (x2 - x1), y - y1 - k * (y2 - y1)) > 7; });
    const trees = []; for (let i = 0; i < 1400 && trees.length < 170; i += 1) { const x = Math.round(dice() * W); const y = Math.round(dice() * H); if (inside(x, y) && clear(x, y)) trees.push([x, y]); }
    trees.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => tree(x, y));
    frame();
  }
  $("atlas-go").addEventListener("click", go);
  addEventListener("resize", () => { if (env.open()) lay(); });
  setInterval(() => { if (env.open()) { tell(); frame(); } }, 1000);
  return { show, get picked() { return picked; } };
}
