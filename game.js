// Holiday Havoc: a small neighbourhood where every hero has their own home.
// Every home has five rooms, and every room is its own full-screen map.
// Use the furniture, change outfits and visit each other.
// The map and art come from world.js, which art/draw_world.py makes.
const Game = (() => {
  const HEROES = {
    pip: { name: "Pip", act: [6, 7] },
    mochi: { name: "Mochi", act: [4, 5] },
    boulder: { name: "Boulder", act: [4, 5] },
    tock: { name: "Tock", act: [4, 5] },
    miso: { name: "Miso", act: [4, 5] },
    comet: { name: "Comet", act: [4, 5] },
  };
  const NAMES = Object.keys(HEROES);
  const THEMES = ["normal", "xmas", "lunar"]; // lunar is Chinese New Year
  const CLOTHES = [["", "Original"], ["ancient", "Ancient"], ["medieval", "Medieval"], ["victorian", "Old-time"], ["retro", "Retro"], ["modern", "Modern"], ["future", "Future"], ["festive", "Festive"], ["sundress", "Summer dress"], ["gown", "Ball gown"], ["party", "Party dress"], ["gladiator", "Gladiator"], ...Object.entries(SEAWEAR).filter(([, w]) => !w.hat).map(([key, w]) => [key, w.name]), ...Object.entries(CITYWEAR).map(([key, w]) => [key, w.name]), ...Object.entries(BOSSWEAR).map(([key, w]) => [key, w.name])];
  const HATS = [["", "None"], ["laurel", "Laurel"], ["crown", "Crown"], ["bowler", "Bowler"], ["shades", "Shades"], ["cap", "Cap"], ["headphones", "Headphones"], ["antenna", "Antenna"], ["santa", "Santa hat"], ["bow", "Bow"], ["helmet", "Gladiator helmet"], ...Object.entries(SEAWEAR).filter(([, w]) => w.hat).map(([key, w]) => [key, w.name])];
  const HAIR = [["", "None"], ["bob", "Bob"], ["spiky", "Spiky"], ["long", "Long"], ["buns", "Two buns"], ["curls", "Curls"], ["ponytail", "Ponytail"], ["mohawk", "Mohawk"], ["braids", "Braids"]];
  const DYES = [["brown", "Brown"], ["black", "Black"], ["blonde", "Blonde"], ["pink", "Pink"], ["blue", "Blue"], ["mint", "Mint"]];
  const WEAPONS = [["", "None"], ["brolly", "Brolly lance"], ["steamer", "Steamer staff"], ["chopsticks", "Chopstick blades"],
    ["spear", "Clock spear"], ["ladle", "Ladle mace"], ["pin", "Rolling pin hammer"],
    ["blaster", "Confetti blaster"], ["gear", "Gear thrower"], ["bow", "Candy bow"], ["sling", "Berry slingshot"], ["wand", "Star wand"], // these five shoot, see BATTLE.RANGED
    ...Object.entries(GEMARMS).map(([key, w]) => [key, w.name]), ...Object.entries({ ...BOSSARMS, ...CROWNARMS }).map(([key, w]) => [key, w.name])];
  const some = (all, none) => [["", none], ...Object.entries(all).map(([key, w]) => [key, w.name])];
  // an outfit is one key from each part, in this order
  const PARTS = [{ id: "clothes", name: "Clothes", list: CLOTHES }, { id: "hat", name: "Hat", list: HATS }, { id: "hair", name: "Hair", list: HAIR },
    { id: "colour", name: "Hair colour", list: DYES }, { id: "weapon", name: "Weapon", list: WEAPONS },
    { id: "glasses", name: "Sunglasses", list: some(GLASSES, "None") }, { id: "jewel", name: "Jewellery", list: some(JEWELS, "None") }, { id: "halo", name: "Angel band", list: some(HALOWEAR, "None") }];
  const PLAIN = ["", "", "", "brown", "", "", "", ""];
  const DISHES = [["cookies", "Cookies"], ["pizza", "Pizza"], ["cake", "Cake"], ["dumplings", "Dumplings"], ["noodles", "Noodles"]];
  const FOODS = [...DISHES.map(([key]) => key), "burnt", "juice", "tea", ...Object.keys(ZOO.foods), ...Object.keys(MEALS)];
  const COOK = 7; // seconds until a dish is ready
  const BURN = 30; // and until it burns
  // seats: places to sit, how the picture lines up, how much of the hero shows, and whether the seat hides the rest
  const SEATS = {
    sofa: { slots: [-30, 30, 0], up: 95, rows: 66, behind: true }, beanbag: { slots: [0], up: 72, rows: 60 }, chair: { slots: [0], up: 71, rows: 58 },
    throne: { slots: [0], up: 98, rows: 60 }, bed: { slots: [0], up: 87, rows: 43, asleep: true }, bathtub: { slots: [-9], up: 80, rows: 47, foam: true }, bench: { slots: [-17, 17], up: 72, rows: 60 },
  };
  const WALLS = 4;
  const PACE = 135; // walking speed
  const SPEED = PACE;
  const FRAME = 72;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const store = (key, value) => {
    try {
      if (value === undefined) return localStorage.getItem("havoc-" + key);
      localStorage.setItem("havoc-" + key, value);
    } catch (e) {}
    return null;
  };

  // ---------- state ----------
  let myId = "";
  let online = false;
  let open = false;
  let heroes = {}; // player id -> hero
  let names = {}; // player id -> the name they gave their character
  let theme = THEMES.includes(store("theme")) ? store("theme") : "normal";
  let homes = {};
  let others = new Map();
  let me = { place: "town", x: 600, y: 760, face: 1, moving: false, act: 0, fit: [...PLAIN], sit: -1, slot: 0, hold: "", pet: "", ride: "", wings: "", drive: false, look: 0 };
  let solids = [];
  let target = null;
  let sayOpen = false;
  let closetOpen = false;
  let trip = null; // the running change of map
  let vx = 0;
  let vy = 0;
  const cam = { x: 0, y: 0, snap: true };
  const best = Arcade.GAMES.map((_, i) => Math.max(0, Math.floor(Number((store("best") || "").split(",")[i])) || 0));
  let lastSent = "";
  let lastSentAt = 0;
  let onChange = () => {};

  const freshHomes = () => Object.fromEntries(NAMES.map((h) => [h, { lamp: true, tv: false, channel: 0, music: false, oven: "", stove: "", wall: NAMES.indexOf(h) % 4, decor: null }]));
  const homeOf = (place) => (place.includes("_") ? place.split("_")[0] : ""); // "" in town and in the arena
  const isBoss = () => !online || Net.isHost;
  const ownerName = (hero) => {
    const id = Object.keys(heroes).find((key) => heroes[key] === hero);
    if (!id) return HEROES[hero].name;
    return id === myId ? "you" : nameOf(id);
  };
  // the character's own name, or else the player's name
  const nameOf = (id) => names[id] || (Net.players.find((p) => p.id === id) || {}).name || (HEROES[heroes[id]] || {}).name || "";
  const cleanName = (name) => (typeof name === "string" ? Array.from(name.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, "").replace(/\s+/g, " ").trim()).slice(0, 16).join("") : "");

  // ---------- pictures ----------
  const pictures = {};
  function picture(path) {
    if (!pictures[path]) {
      pictures[path] = new Image();
      pictures[path].src = "art/" + path + ".png";
    }
    return pictures[path];
  }
  const painter = makeSeasons();
  let season = CALENDAR.now().season;
  const worldPicture = (name, variant) => painter.picture(picture("world/" + theme + "/" + name), name, theme, season, variant);
  const frosty = () => theme === "xmas" || season === "winter"; // snow instead of rain
  function draw(c, image, ...where) {
    if (image.complete && image.naturalWidth) c.drawImage(image, ...where);
  }

  // ---------- moving between maps ----------
  function goTo(place, x, y) {
    Manor.arrive(place);
    me.place = place;
    me.x = x;
    me.y = y;
    build();
    target = null;
    me.sit = -1;
    parts = [];
    if (place !== "town" && rounds.playing) quitRounds();
    me.mount = null;
    if (place !== "zoo" && zooFood()) me.hold = "";
    zoo.clear();
    me.hop = 0;
    shooting = null;
    if (place === "arena") joinFight(); else leaveFight();
    mobs.clear();
    arrived = clock;
    fishing.stop();
    me.prize = null;
    if (place !== "lake") leaveDerby();
    cam.snap = true;
    label();
  }

  const shades = new Map(); // the shadows that never move, one picture for each map
  // What you bump into on this map.
  function build() {
    shades.clear();
    const p = WORLD.places[me.place];
    solids = [...p.solid, ...p.props.filter((prop) => prop[3]).map(([, px, py, w, h]) => [px - w / 2, py - h, w, h])];
  }

  function goHome() { // everyone starts in town, in front of their own door
    trip = null;
    goTo("town", ...{ pip: [300, 384], mochi: [900, 384], boulder: [300, 824], tock: [900, 824], miso: [1012, 642], comet: [1068, 642] }[heroes[myId]]);
  }

  function label() {
    const hero = homeOf(me.place);
    let text = WORLD.places[me.place].title || "Neighbourhood";
    if (hero) {
      const owner = ownerName(hero);
      text = (owner === "you" ? "Your " : owner + "'s ") + WORLD.places[me.place].title.toLowerCase();
    }
    if ($("place").textContent !== text) {
      const sign = $("place").cloneNode();
      sign.textContent = text; // a fresh element starts its fade again
      $("place").replaceWith(sign);
    }
  }

  // Rooms slide past each other. Going in or out of a home closes and opens a
  // circle around you. You keep walking the whole time.
  const still = document.createElement("canvas");
  function travel(exit) {
    const [dx, dy] = exit.dir;
    const from = me.place;
    if (exit.to === "arena" && !exit.ready) return modes(); // pick the mode first
    if (exit.to === "home") exit = { ...exit, to: heroes[myId] + "_living" };
    const y = exit.at[1] === null ? me.y : exit.at[1];
    const slide = Boolean(homeOf(from) && homeOf(exit.to));
    trip = { kind: slide ? "slide" : "circle", dx, dy, t: 0, length: calm.matches ? 0.01 : slide ? 0.55 : 0.8, go: () => goTo(exit.to, exit.at[0], y) };
    if (slide) {
      still.width = canvas.width;
      still.height = canvas.height;
      still.getContext("2d").drawImage(canvas, 0, 0);
      trip.go();
      trip.go = null;
    }
  }

  function stepChange(dt) {
    const ch = trip;
    ch.t += dt / ch.length;
    if (ch.go && ch.t >= 0.5) { ch.go(); ch.go = null; }
    const walking = (ch.dx || ch.dy) && !calm.matches;
    if (walking) {
      const nx = me.x + ch.dx * 55 * dt;
      const ny = me.y + ch.dy * 55 * dt;
      if (ch.go || !blocked(nx, ny)) { me.x = nx; me.y = ny; }
    }
    me.moving = Boolean(walking);
    if (ch.t >= 1) trip = null;
  }

  const blocked = (x, y, half = 9) => solids.some(([sx, sy, w, h]) => x + half > sx && x - half < sx + w && y > sy && y - 8 < sy + h);

  function move(dx, dy, dt) {
    const place = WORLD.places[me.place];
    const [x0, y0, x1, y1] = me.place === "town" ? [62, 104, place.w - 62, place.h - 96] : [14, 80, place.w - 14, place.h - 6];
    const [ax, ay, bx, by] = rounds.playing ? PARTY.area : [x0, y0, x1, y1]; // the ropes around the fountain
    const nx = Math.max(ax, Math.min(bx, me.x + vx * dt));
    const ny = Math.max(ay, Math.min(by, me.y + vy * dt));
    const half = (driving(me) || me.mount) && !blocked(me.x, me.y, 16) ? 16 : 9; // vehicles are wider, if there is room
    const free = me.fly || flying(me) || blocked(me.x, me.y); // up in the air, or furniture was put down on you: walk out of it
    const shut = (x, y) => !free && blocked(x, y, half);
    const x9 = me.x;
    const y9 = me.y;
    const stuckX = shut(nx, me.y);
    if (!stuckX) me.x = nx;
    const stuckY = shut(me.x, ny);
    if (!stuckY) me.y = ny;
    // slip around corners instead of getting stuck on them
    const slip = SPEED * 0.6 * dt;
    if (stuckY && Math.abs(dy) > 0.8) {
      const side = [1, -1].find((d) => !shut(me.x + d * 12, ny) && !shut(me.x + d * slip, me.y));
      if (side) me.x += side * slip;
    }
    if (stuckX && Math.abs(dx) > 0.8) {
      const side = [1, -1].find((d) => !shut(nx, me.y + d * 12) && !shut(me.x, me.y + d * slip));
      if (side) me.y += side * slip;
    }
    if (driving(me)) {
      if (dx || dy) me.look = Math.abs(dx) > 0.35 ? 0 : dy > 0 ? 1 : 2;
    }
    if (dx || dy) me.dir = [dx, dy];
    if (Math.abs(dx) > 0.2) me.face = dx > 0 ? 1 : -1;
    const exit = place.exits.find(({ area: [x, y, w, h], dir }) =>
      me.x >= x && me.x <= x + w && me.y >= y && me.y <= y + h && dx * dir[0] + dy * dir[1] > 0.5);
    if (exit && !rounds.playing) travel(exit);
  }

  // ---------- things to use ----------
  // Things to read open a bubble. Everything else shows a short tip and never stops you.
  const TEXT = {
    computer: ["47 open tabs. One of them is playing music.", "New message: 'Come over, I have snacks!'", "The update is 99% done. It has been 99% done since Tuesday."],
    shelf: ["'How to Train Your Dumpling', volume 3.", "'Knots, Bolts and Other Friends'. A classic.", "This one is only pictures of ponds."],
  };
  const TIPS = {
    moondome: ["The greenhouse. Moon tomatoes taste a bit like cheese.", "It's warm inside. The plants say hello."],
    dish: ["Beep\u2026 beep\u2026 someone out there is playing the trumpet.", "Only static. And a very faint quack."],
    moonrover: ["The Moon rover. Its battery is having a nap.", "Six wheels, no brakes. Better not."],
    moonflag: ["One small step for you, one giant leap for your pet."],
    alarm: ["Ring ring! It was set for 'later'."],
    toilet: ["Flush! Very refreshing."],
    basin: ["Squeaky clean.", "You look great today."],
    washer: ["Wobble, wobble. Fresh socks soon."],
    counter: ["Chop chop chop.", "You wash an apple."],
    workbench: ["Confetti test: passed."],
    dummy: ["Bonk!", "Bonk! It wobbles, unimpressed.", "Pow! Good one."],
  };

  function tip(text) {
    const old = $("tip");
    const fresh = old.cloneNode();
    fresh.textContent = text;
    fresh.className = "show"; // a fresh element starts its fade again
    old.replaceWith(fresh);
  }

  function take(food, text) {
    me.hold = food;
    beep(620, 0.08);
    tip(text);
  }
  function eat() {
    if (MEALS[me.hold]) { me.hold = ""; return; }
    if (zooFood()) return tip("Walk up to an animal to feed it.");
    tip(me.hold === "burnt" ? "Crunchy. Very, very crunchy." : pick(["Yum!", "Delicious!", "So good!"]));
    me.hold = "";
    burst("heart", me.x, me.y - 50);
    beep(200, 0.05); beep(240, 0.05, 0.12);
  }

  // The oven and stove: pick a dish, wait until it is ready, and don't forget it.
  const pots = {}; // when each dish went in, seen from here
  function watchPots() {
    NAMES.forEach((hero) => ["oven", "stove"].forEach((kind) => {
      const key = hero + kind;
      const dish = homes[hero]?.[kind];
      if (!pots[key] || pots[key].dish !== dish) pots[key] = { dish, at: clock, rang: false };
      if (dish && !pots[key].rang && clock - pots[key].at >= COOK) {
        pots[key].rang = true;
        if (homeOf(me.place) === hero) { beep(880, 0.15); beep(1180, 0.25, 0.15); }
      }
    }));
  }
  const stage = (hero, kind) => {
    const pot = pots[hero + kind];
    if (!pot || !pot.dish) return "";
    const age = clock - pot.at;
    return age < COOK ? "cooking" : age < BURN ? "ready" : "burnt";
  };
  function cook(hero, kind) {
    const now = stage(hero, kind);
    if (now === "cooking") return tip("Nearly there. It smells great.");
    if (now) {
      take(now === "burnt" ? "burnt" : homes[hero][kind], now === "burnt" ? "Oh no, it's charcoal!" : "Careful, it's hot!");
      return change(hero, { [kind]: "" });
    }
    chooser("What to cook", DISHES.map(([key, label]) => ({
      key, label, draw(thumb) { thumb.style.background = `url(art/world/${theme}/food_${key}.png) center / 62px no-repeat`; },
    })), store("dish"), (dish) => {
      store("dish", dish);
      if (homes[hero][kind]) return;
      change(hero, { [kind]: dish });
      beep(300, 0.1);
      tip("Into the pan it goes!");
    });
  }

  function games() {
    chooser("Mini games", Arcade.GAMES.map((game, i) => ({
      key: String(i),
      label: game.name,
      draw(thumb) {
        const icon = document.createElement("canvas");
        icon.width = icon.height = 168;
        const pen = icon.getContext("2d");
        pen.scale(2, 2);
        game.icon(pen);
        thumb.append(icon);
      },
    })), store("game"), (key) => {
      store("game", key);
      keys.clear();
      dropStick();
      Arcade.play(Number(key), {
        snow: theme === "xmas",
        beep,
        best: (i) => best[i],
        save(i, score) {
          if (score <= best[i]) return;
          best[i] = score;
          store("best", best.join(","));
        },
        done(score, record) {
          if (score > 0) { earn(record ? PAY.record : PAY.game); }
        },
        board: (i) => [[names[myId] || HEROES[heroes[myId]].name, best[i]], ...[...others].filter(([id]) => heroes[id]).map(([id, p]) => [nameOf(id), (p.best || [])[i] || 0])]
          .sort((a, b) => b[1] - a[1]),
        hero(pen, x, y, pose) { figure(pen, heroes[myId], me.fit, pose, x, y - 65, FRAME, 1); },
        closed() { cam.snap = true; },
      });
    });
  }

  // ---------- picking from pictures ----------
  let chooserOpen = false;
  let chosen = null;
  let after = null; // runs however the picker closes
  function chooser(name, items, start, then, closed = null) {
    chooserOpen = true;
    after = closed;
    keys.clear();
    dropStick();
    const slider = makeSlider(name, items, () => describe());
    const caption = document.createElement("p");
    const describe = () => { caption.textContent = (items.find((item) => item.key === slider.key) || {}).how || ""; };
    slider.set(start);
    describe();
    chosen = () => then(slider.key);
    $("choices").replaceChildren(slider.root, caption);
    $("chooser").setAttribute("aria-label", name);
    $("chooser").hidden = false;
    slider.focus();
  }
  function closeChooser(yes) {
    if (!chooserOpen) return;
    chooserOpen = false;
    $("chooser").hidden = true;
    document.activeElement?.blur();
    const last = after;
    after = null;
    if (last) last();
    if (yes === true) chosen();
  }
  $("choose-yes").addEventListener("click", () => closeChooser(true));
  $("choose-no").addEventListener("click", () => closeChooser(false));

  // ---------- sitting ----------
  function sit(index) {
    const seat = SEATS[WORLD.places[me.place].props[index][5]];
    const taken = [...others.values()].filter((p) => p.place === me.place && p.sit === index).map((p) => p.slot);
    const slot = seat.slots.findIndex((_, i) => !taken.includes(i));
    if (slot < 0) return tip("That seat is taken.");
    me.sit = index;
    me.slot = slot;
    me.drive = false;
    vx = vy = 0;
    beep(180, 0.08);
  }
  const seatOf = (p) => {
    const prop = p.sit >= 0 && WORLD.places[p.place].props[p.sit];
    return prop && SEATS[prop[5]] ? { prop, ...SEATS[prop[5]] } : null;
  };

  // ---------- small effects ----------
  // colour(s), how many, how they fly, and whether the thing shakes
  const EFFECTS = {
    plant: { colours: ["#8fe0f0", "#5cc0dc"], many: 12, from: [0, -60], fly: [30, -10], pull: 160 },
    basin: { colours: ["#8fe0f0", "#fff"], many: 14, from: [0, -40], fly: [40, -50], pull: 180 },
    toilet: { colours: ["#8fe0f0", "#fff"], many: 12, from: [0, -30], fly: [30, -60], pull: 200, shake: true },
    washer: { colours: ["#fff", "#c8f0ff"], many: 16, from: [0, -45], fly: [30, -40], pull: -10, shake: true },
    counter: { colours: ["#60b462", "#e85650", "#fff"], many: 10, from: [0, -45], fly: [40, -70], pull: 240 },
    alarm: { colours: ["#ffd166"], many: 8, from: [0, -55], fly: [50, -40], pull: 40, shake: true },
    workbench: { colours: ["#ff5e78", "#ffd64a", "#5cced4", "#fff", "#b276d4"], many: 34, from: [0, -50], fly: [90, -120], pull: 150 },
    dummy: { colours: ["#ffd64a", "#fff"], many: 10, from: [0, -45], fly: [90, -50], pull: 60, shake: true },
    fridge: { colours: ["#fff", "#d8f0ff"], many: 10, from: [0, -50], fly: [25, 10], pull: 20 },
    centre: { colours: ["#8fe0f0", "#fff", "#ffd64a"], many: 18, from: [0, -50], fly: [60, -80], pull: 180 },
    confetti: { colours: ["#ff5e78", "#ffd64a", "#5cced4", "#fff", "#b276d4"], many: 24, from: [0, 0], fly: [80, -90], pull: 140 },
    heart: { colours: ["#ff5e78"], many: 4, from: [0, 0], fly: [22, -34], pull: 0, shape: "heart" },
  };
  let parts = [];
  const shakes = new Map();
  function burst(kind, x, y) {
    const e = EFFECTS[kind];
    for (let i = 0; i < e.many && parts.length < 220; i += 1) {
      parts.push({ x: x + e.from[0] + (Math.random() - 0.5) * 16, y: y + e.from[1], vx: (Math.random() - 0.5) * 2 * e.fly[0], vy: e.fly[1] * (0.5 + Math.random()), pull: e.pull,
        life: 0.6 + Math.random() * 0.6, colour: pick(e.colours), shape: e.shape || "dot" });
    }
  }
  // Show what happens to a thing, here or for friends who are in the same room.
  function react(place, index) {
    const prop = WORLD.places[place].props[index];
    if (!prop || !EFFECTS[prop[5]] || place !== me.place) return;
    if (prop[5] === "centre" && theme === "lunar") burst("confetti", prop[1], prop[2] - 90); else burst(prop[5], prop[1], prop[2]);
    if (prop[5] === "centre" && theme === "lunar") { party1 = clock + 9; play("gong", near(prop[1], prop[2])); }
    if (EFFECTS[prop[5]].shake) shakes.set(index, clock + 0.9);
  }
  const mist = (x, y, colour, shape, vy = -18) => parts.push({ x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 10, vy, pull: 0, life: 1.4, colour, shape });

  // Steam, music and sleep keep going for as long as they last.
  function ambience(dt) {
    parts = parts.filter((p) => (p.life -= dt) > 0);
    parts.forEach((p) => { p.vy += p.pull * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
    if (calm.matches || parts.length > 160) return;
    const hero = homeOf(me.place);
    const often = (rate) => Math.random() < rate * dt;
    if (hero) {
      WORLD.places[me.place].props.forEach(([, x, y, , , kind]) => {
        const now = (kind === "oven" || kind === "stove") && stage(hero, kind);
        if (now === "cooking" && often(6)) mist(x, y - 62, "rgba(255,255,255,.7)", "puff");
        if (now === "burnt" && often(10)) mist(x, y - 62, "rgba(60,45,75,.75)", "puff");
        if (kind === "speaker" && homes[hero].music && often(3)) mist(x, y - 74, pick(["#ffd64a", "#ff8fb0", "#8fe0f0"]), "note");
      });
    }
    [me, ...others.values()].forEach((p) => {
      const seat = p.place === me.place && seatOf(p);
      if (!seat) return;
      const x = seat.prop[1] + seat.slots[p.slot];
      if (seat.asleep && often(1.4)) mist(x + 20, seat.prop[2] - 76, "#fff", "z", -14);
      if (seat.foam && often(4)) mist(x + 10, seat.prop[2] - 40, "rgba(255,255,255,.85)", "ring", -16);
    });
  }

  const ACTIONS = {
    lamp: (hero) => { change(hero, { lamp: !homes[hero].lamp }); beep(700, 0.03); },
    tv: () => panel("tvask"), // a story, or another channel
    channel(hero) { // off, then three channels
      const { tv, channel } = homes[hero];
      change(hero, !tv ? { tv: true, channel: 0 } : channel < 2 ? { tv: true, channel: channel + 1 } : { tv: false, channel: 0 });
      beep(500, 0.04);
    },
    paint(hero) {
      if (heroes[myId] !== hero) return tip("These paints are for the owner of this home.");
      const wall = (homes[hero].wall + 1) % WALLS;
      store("wall-" + hero, wall);
      change(hero, { wall });
    },
    wardrobe: () => closet(true),
    oven: (hero) => cook(hero, "oven"),
    stove: (hero) => cook(hero, "stove"),
    fridge: () => take("juice", "Fresh orange juice."),
    coffee: () => take("tea", "A warm cup of tea."),
    table: () => take("tea", "You pour some tea."),
    speaker: (hero) => { change(hero, { music: !homes[hero].music }); if (homes[hero].music) tip("Dance time!"); },
    clock: () => { beep(392, 0.4); beep(330, 0.5, 0.35); tip("Ding dong. It's " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "."); },
    plant: () => tip(theme === "xmas" ? "It smells like the forest." : theme === "lunar" ? "Oranges bring good luck!" : "It looks pleased."),
    centre: () => theme === "lunar" ? envelope() : tip(theme === "xmas" ? pick(["The presents rattle. No peeking!", "The star on top is lovely tonight."]) : pick(["You make a wish.", "Splish!"])),
    arcade: games,
    battle: modes,
    album: () => album(true),
    derby: derbies,
    campfire: () => tip(theme === "xmas" ? "So warm! Perfect in the snow." : "Crackle, crackle. So cosy."),
    shop: () => shop(true),
    zoosign: () => travel({ dir: [0, 0], to: "zoo", at: [1200, 545] }),
    launchsign: () => travel({ dir: [0, 0], to: "moon", at: [550, 760] }),
    spaceship: () => Space.begin(),
    submarine: () => Dive.begin(),
    diner: () => Work.begin("diner"),
    chips: () => Work.begin("chips"),
    dinerhouse: () => travel({ dir: [0, 0], to: "diner", at: [510, 190] }),
    chiphouse: () => travel({ dir: [0, 0], to: "chips", at: [510, 204] }),
    citybus: () => travel({ dir: [0, 0], to: "street", at: [640, 480] }),
    minehouse: () => travel({ dir: [0, 0], to: "mine", at: [640, 860] }),
    farmtruck: () => travel({ dir: [0, 0], to: "farm", at: [800, 1130] }),
    farmhouse: () => Farm.hands(),
    ...Object.fromEntries(CROPLAND.land.map((_, i) => ["bed" + i, () => Crops.sign(i)])),
    cropbarn: () => Crops.hands(), cropmarket: () => Crops.market(), scarecrow: () => Crops.upgrades(),
    ...Object.fromEntries(ESTATE.lots.map((_, i) => ["lot" + i, () => Estate.sign(i)])), ...Object.fromEntries([0, 1, 2, 3].map((i) => ["park" + i, () => Park.sign(i)])), buildoffice: () => Estate.office(),
    ...Object.fromEntries(VILLAS.map((_, i) => ["mansion" + i, () => Villa.door(i)])), hangar: () => (me.place === "base" ? Army.show("hangar") : wingShop("cars", Object.keys(RIDES).find((key) => RIDES[key].luxury && !owned.has(key)) || "heli")),
    yacht: () => (Yacht.kind < 2 ? wingShop("yachts") : Yacht.board()), goalboard: () => Goals.open(), beachradio: () => Chill.open(), hifi: () => Chill.open(), minibar: () => take("juice", "A cold drink with a tiny umbrella."),
    hottub() { play("splat", 0.4); Villa.soak(clock); if (me.hp) me.hp = BATTLE.HP; battle.spray(me.x, me.y - 20, 30, ["#8fe0f0", "#fff"], 160, "dot"); tip(pick(["Aaah. All your worries float away.", "Warm bubbles! You feel as good as new."])); },
    telescope: () => { const now = SKY.now(); beep(980, 0.08); tip(now.dark > 0.5 ? pick(["You can see the Moon base! Somebody waves.", "Three wild dragons are playing behind the clouds."]) : pick(["A whale! It blows a little fountain.", "A ship full of bananas. Nobody is steering it.", "You can see your own house from here."])); },
    surfboards: () => tip(pick(["The waves are napping. Come back when they wake up.", "The pink board belongs to a crab."])),
    ...Object.fromEntries(Object.keys(ISLE).map((key) => ["isle_" + key, () => Isle.use(key)])),
    huntlodge: () => Hunt.lodge(),
    publicbank: () => Bank.show("pub"), privatebank: () => Bank.show("priv"), pawnshop: () => Pawn.show(),
    clubhouse: () => travel({ dir: [0, 0], to: "club", at: [640, 740] }),
    clubbar: () => Club.bar(), djbooth: () => Club.decks(), clubsofa: () => tip(pick(["So soft. You could sit here until closing time.", "Somebody left a glow stick between the cushions."])),
    coinstatue: () => tip(pick(["You throw in a coin. The big coin looks proud.", "Heads! Or was it tails?"])),
    farmmarket: () => Farm.market(),
    ...Object.fromEntries(FARM.land.map((_, i) => ["plot" + i, () => Farm.plot(i)])),
    shadeshop: () => wingShop("shades"),
    boutique: () => wingShop("clothes"),
    petshop: () => wingShop("pets"),
    carshop: () => wingShop("cars"),
    gemshop: () => wingShop("arms"),
    cityfountain: () => tip(pick(["You throw in a coin. The star blinks back!", "Splash! Everybody meets here."])),
    ferris: () => Fair.begin("ferris"),
    coaster: () => Fair.begin("coaster"),
    haunted: () => Fair.begin("haunted"),
    zombies: () => Fair.begin("zombies"),
    ducks: () => Fair.begin("ducks"),
    bossgong: () => { play("gong"); powerPanel(); },
    horses: () => Bets.begin("races"),
    stocks: () => Bets.begin("stocks"),
    luckystatue: () => tip(pick(["You pat the golden horse. For luck!", "The golden horse winks. Or was that the sun?"])),
    ...Object.fromEntries(Object.keys(MEALS).map((key) => ["meal_" + key, () => wingShop("food", key)])),
    dinobook: () => dinoBook(),
    cathouse: () => travel({ dir: [0, -1], to: "catcafe", at: [600, 770] }),
    casinohouse: () => travel({ dir: [0, -1], to: "casino", at: [620, 770] }),
    ...Object.fromEntries(["slots", "roulette", "cards", "plinko", "friendtable", "goldencat"].map((key) => [key, () => Casino.acts[key]()])), ...Object.fromEntries(["barracks", "rocketworks", "shipyard", "academy"].map((key) => [key, () => Army.show(key)])), trophyhall: () => Army.show("hall"), warroom: () => Army.show("war"), flagship: () => Army.show("war"),
    ...Object.fromEntries(["cafebar", "tipjar", "cattree", "adoptboard", "yarnbasket"].map((key) => [key, () => Cafe.acts[key]()])),
    wheel: () => Wheel.show(),
    ...Object.fromEntries(Object.keys(OWN).map((key) => ["own_" + key, () => Gold.use(key)])), goldbank: () => Gold.bank(),
    ...Object.fromEntries(Object.keys(LABS).map((key) => ["lab_" + key, () => Labs.use(key)])), labboard: () => Labs.board(), jobcentre: () => Factory.jobs(), ordertruck: () => Factory.order(), breakbar: () => Factory.snack(), bosshut: () => Factory.boss(), labteam: () => Labs.team(), ideatree: () => Labs.tree(), gunstand: () => wingShop("gun"), flask: () => { play("splat", 0.3); tip(pick(["The flask giggles.", "It smells of strawberry. Better not taste it.", "It bubbles: thank you for believing in science!"])); },
    giveheart: () => Charity.open("give"), cashcannon: () => Charity.open("shoot"), rocketcrate: () => Charity.open("sky"), skywriter: () => Charity.open("words"), feast: () => Charity.open("meal"), heartwell: () => Charity.dripSwitch(), titlehall: () => Charity.titles(), donorboard: () => Charity.titles(),
    ...Object.fromEntries([...Object.keys(DENS).map((key) => "den_" + key), "lovenest", "hatchery", "eggstand", "dragonbook", "feastbowl", "dragonpile"].map((key) => [key, () => Brood.use(key)])),
    skygong: () => Isle.gong(),
    skynest: () => dragonEgg(),
    skyshrine: () => Isle.builder(),
    zoocart: () => animalFood(),
    zoobook: () => zooBook(),
    aquarium: () => { beep(880, 0.06); tip("Blub blub. They look happy."); },
    fireplace: () => tip("Crackle, crackle. So cosy."),
    piano() { Chill.recital(!Chill.solo); }, // the other music waits until you are done
    petbed: () => tip(me.pet ? PETS[me.pet].name + " loves this bed." : "Just right for a pet."),
    computer: () => (me.place.endsWith("_game") ? games() : say(pick(TEXT.computer))),
  };

  const busy = () => trip || closetOpen || chooserOpen || albumOpen || panelOpen || fixing || Arcade.open || Stories.open || Space.open || Dive.open || Work.open || Fair.open || Bets.open || Wheel.open || Voyage.open || Sea.open || PetShow.open || Yacht.open;
  const chatty = () => !target && !driving(me) && !me.dead && me.sit < 0 && !fishing.line && !me.hold && !me.fly && Folk.verb(me); // somebody to talk to
  const partyNear = () => Party.on && me.sit < 0 && !me.dead && Party.verb(me); // a guest who wishes for something you can do now
  function use() {
    if (busy()) return;
    if (rounds.playing) return dash();
    if (sayOpen) return hush();
    if (me.fly) return land();
    if (me.place === "zoo" && zooVerb()) return zooUse();
    if (me.place === "farm" && !driving(me) && Farm.verb(me)) return Farm.use(me);
    if (me.place === "crops" && !driving(me) && Crops.verb(me)) return Crops.use(me);
    if (me.place === "skyline" && !driving(me) && Estate.verb(me)) return Estate.use(me);
    if (me.place === "skyline" && !driving(me) && Park.verb(me)) return Park.use(me);
    if (me.place === "factory" && !driving(me) && !target && Factory.verb(me)) return Factory.use(me);
    if (me.place === "base" && !target && Army.verb(me)) { me.moving = false; return Army.show("war"); }
    if (chatty()) return Folk.use(me);
    if (partyNear()) return void Party.use(me);
    if (me.place === "club" && !target && Club.verb(me)) return Club.use(me);
    if (me.place === "catcafe" && !target && me.sit < 0 && Cafe.verb(me)) return Cafe.use(me);
    if (me.place === "arena") return act(0);
    if (me.dead) return;
    if (wantsAttack()) return act(0);
    if (fishing.line || (canFish() && !target)) return cast(!holding);
    if (me.sit >= 0) {
      if (me.hold) return eat();
      if (Villa.seaSeat(seatOf(me).prop)) { keys.clear(); dropStick(); return Sea.start(Math.max(0, Villa.roomOf(me.place)), Manor.cloth()); }
      if (seatOf(me).prop[5] === "sofa") return ACTIONS.tv(homeOf(me.place));
      me.sit = -1;
      return;
    }
    if (!target) return me.hold ? eat() : petNear() ? pat() : wave();
    const kind = target[5];
    const index = WORLD.places[me.place].props.indexOf(target);
    if (kind.startsWith("mail_")) {
      const owner = ownerName(kind.slice(5));
      return say(owner === "you" ? "Your mailbox. One flyer: 'Neighbourhood party, everyone invited!'" : "The mailbox says: " + owner + ".");
    }
    if (kind === "bed" && heroes[myId] !== homeOf(me.place)) return tip("It isn't your bed, but it does look comfy.");
    if (SEATS[kind]) return sit(index);
    if (EFFECTS[kind]) {
      react(me.place, index);
      beep(kind === "dummy" ? 120 : 520, 0.08);
      if (online) Net.send({ k: "fx", place: me.place, i: index });
    }
    if (kind === "chest") return openChest(target[6]);
    if (kind === "bush") return pickBush(index);
    if (kind === "crystal") return dig(index);
    if (ACTIONS[kind]) return ACTIONS[kind](homeOf(me.place));
    if (TIPS[kind]) return tip(pick(TIPS[kind]));
    say(pick(TEXT[kind]));
  }

  // ---------- the fishing lake ----------
  const GOLD = "sepia(1) saturate(4) hue-rotate(-8deg) brightness(1.15)"; // paints any fish golden
  const lakeWater = (x, y) => {
    const { water: [cx, cy, rx, ry], pier } = WORLD.places.lake;
    const deep = theme === "xmas" ? 0.66 : 0.95; // the edge is frozen in winter
    return Math.hypot((x - cx) / rx, (y - cy) / ry) < deep && !pier.some(([x0, y0, x1, y1]) => x > x0 - 8 && x < x1 + 8 && y > y0 - 8 && y < y1 + 14);
  };
  const FISHES = Object.keys(FISH);
  const caught = (store("fish") || "").split(",").map((v) => Math.min(999, Math.max(0, Math.floor(Number(v)) || 0))); // the biggest of each kind, in cm
  FISHES.forEach((_, i) => { caught[i] = caught[i] || 0; });
  caught.length = FISHES.length;
  const [total, found1, golden] = (store("finds") || "").split(",");
  const whole = (v) => Math.max(0, Math.floor(Number(v)) || 0);
  const finds = { total: whole(total), pearls: whole(found1), golden: FISHES.map((_, i) => ((golden || "")[i] === "1" ? 1 : 0)) };
  let cups = Math.max(0, Math.floor(Number(store("cups"))) || 0); // contests won against friends
  const album0 = () => [caught.filter(Boolean).length, Math.max(...caught), cups]; // kinds found, biggest, cups
  const fishing = makeFishing({
    water: lakeWater,
    theme: () => theme,
    season: () => season,
    sound: (name) => play(name),
    say: tip,
    splash(x, y) { if (me.place === "lake") for (let i = 0; i < 12; i += 1) parts.push({ x: x + (Math.random() - 0.5) * 10, y: y - 2, vx: (Math.random() - 0.5) * 70, vy: -40 - Math.random() * 50, pull: 200, life: 0.55, colour: pick(["#fff", "#8fe0f0"]), shape: "dot" }); },
    buzz() { if (navigator.vibrate) navigator.vibrate(90); }, // phones shake on a bite
    count: () => finds.total,
    when: (what) => (what === "night" ? SKY.now().night : SKY.now().rain > 0.5),
    caught(kind, cm, { perfect, golden, chest, lucky }) {
      const i = FISHES.indexOf(kind);
      const fresh = !caught[i];
      const record = cm > caught[i];
      if (record) { caught[i] = cm; store("fish", caught.join(",")); }
      Goals.add("fish"); finds.total += 1;
      const pearls = chest ? 1 + Math.floor(Math.random() * 3) : 0;
      finds.pearls += pearls;
      earn(PAY.fish(FISH[kind].points, golden, perfect) + (fresh ? PAY.newFish : 0) + pearls * PAY.pearl);
      if (golden) finds.golden[i] = 1;
      store("finds", [finds.total, finds.pearls, finds.golden.join("")].join(","));
      me.prize = { kind, golden, left: 3.2 };
      if (online) Net.send({ k: "catch", kind, cm, golden, chest });
      weigh(myId, kind, cm, { golden, chest });
      me.act = 1;
      play(fresh || golden ? "win" : "back", fresh || golden ? 0.6 : 1);
      burst("confetti", me.x, me.y - 80);
      tip((perfect ? "Perfect catch! " : "") + (golden ? "Golden " : "") + FISH[kind].name + ", " + cm + " cm" + (fresh ? ". New!" : record ? ". Your biggest one!" : ".") + (chest ? " The chest had pearls!" : ""));
    },
  });
  const canFish = () => me.place === "lake" && me.sit < 0 && fishing.canCast(me);
  function cast(auto = false) {
    if (!fishing.line && me.prize && me.prize.left > 2.4) return; // do not throw again by accident
    me.prize = null;
    me.drive = false;
    const first = !fishing.line && !store("fished");
    fishing.press(me, auto);
    if (first) { store("fished", "1"); tip("Hold to throw further. When the float goes under, press!"); }
    if (fishing.busy && !store("reeled")) { store("reeled", "1"); tip("Hold and let go to keep the bar on the fish."); }
  }

  // The fish book: what you have found, and how your friends are doing.
  let albumOpen = false;
  function album(show) {
    albumOpen = show;
    $("album").hidden = !show;
    keys.clear();
    if (!show) { document.activeElement?.blur(); return; }
    dropStick();
    $("fishes").replaceChildren(...FISHES.map((kind, i) => {
      const cell = document.createElement("li");
      const art = document.createElement("img");
      art.src = "art/world/" + theme + "/fish_" + kind + ".png";
      art.alt = "";
      const note = document.createElement("span");
      note.textContent = caught[i] ? FISH[kind].name : "???";
      const size = document.createElement("small");
      size.textContent = caught[i] ? caught[i] + " cm" : { normal: "Only on the normal map", xmas: "Only at Christmas", lunar: "Only at New Year" }[FISH[kind].only] || { night: "Only at night", rain: theme === "xmas" ? "Only when it snows hard" : "Only in the rain" }[FISH[kind].when] || (FISH[kind].season && "In " + FISH[kind].season.map((s) => (s === "doom" ? "the apocalypse" : s)).join(", ").replace(/, ([^,]*)$/, " and $1")) || "\u00A0";
      if (!caught[i]) cell.className = "unknown";
      if (finds.golden[i]) { cell.className = "golden"; art.style.filter = GOLD; }
      cell.append(art, note, size);
      return cell;
    }));
    const rows = [[names[myId] || HEROES[heroes[myId]].name, ...album0()], ...[...others].filter(([id]) => heroes[id]).map(([id, p]) => [nameOf(id), ...(p.fishes || [0, 0, 0])])].sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    $("anglers").replaceChildren(...rows.map(([name, kinds, cm, won]) => {
      const row = document.createElement("li");
      [name, kinds + " / " + FISHES.length, cm ? cm + " cm" : "-", won + (won === 1 ? " cup" : " cups")].forEach((value) => { const cell = document.createElement("span"); cell.textContent = value; row.append(cell); });
      return row;
    }));
    $("finds").textContent = "" + finds.pearls + (finds.pearls === 1 ? " pearl" : " pearls") + "     " + finds.golden.filter(Boolean).length + " golden";
    $("album-done").focus();
  }
  $("album-done").addEventListener("click", () => album(false));

  // ---------- fishing contests ----------
  // Everyone at the lake takes part. One player, the keeper, runs the clock, adds up
  // the catches and shares the result, just like in the arena.
  let derby = null; // { mode, phase, left, scores: { id: [fish, biggest, points, kind of the biggest] }, keeper, winner }
  let derbySeen = "";
  let derbySent = 0;
  let pals = []; // training rivals, when no friend is at the lake
  const lastCatch = {};
  const anglers = () => [...others].filter(([id, p]) => p.place === "lake" && heroes[id]).map(([id]) => id);
  const palName = (id) => (id.startsWith("pal-") ? HEROES[id.slice(4)].name : fighterName(id));

  function derbies() {
    if (derby) return tip("A contest is already running. Good luck!");
    chooser("Fishing contest", Object.entries(DERBIES).map(([key, { icon, how }]) => ({ key, label: how.split(":")[0], how, draw(thumb) { thumb.classList.add("pic"); thumb.append(uiIcon(icon)); } })), store("derby") || "big", (mode) => {
      if (derby || me.place !== "lake") return;
      store("derby", mode);
      derby = { mode, phase: "ready", left: 4, scores: {}, keeper: myId, winner: "" };
      shareDerby();
    });
  }
  function shareDerby() {
    derbySent = clock;
    if (online && derby && derby.keeper === myId) Net.send({ k: "derby", ...derby });
  }
  function leaveDerby() {
    derby = null;
    derbySeen = "";
    pals = [];
    $("derby").hidden = true;
  }
  function readDerby(data, from) {
    if (me.place !== "lake" || !Object.hasOwn(DERBIES, data.mode) || !["ready", "play", "end"].includes(data.phase) || data.keeper !== from) return;
    const order = (id) => Net.players.findIndex((p) => p.id === id);
    if (derby && derby.keeper !== from && (derby.keeper === myId || anglers().includes(derby.keeper)) && order(from) > order(derby.keeper)) return;
    const scores = {};
    Object.entries(data.scores || {}).slice(0, 8).forEach(([id, s]) => {
      if (Array.isArray(s) && heroes[id]) scores[id] = [...[0, 1, 2].map((i) => (Number.isSafeInteger(s[i]) && s[i] >= 0 ? Math.min(9999, s[i]) : 0)), Object.hasOwn(FISH, s[3]) ? s[3] : ""];
    });
    derby = { mode: data.mode, phase: data.phase, left: Math.max(0, Math.min(300, Number(data.left) || 0)), scores, keeper: from, winner: typeof data.winner === "string" ? data.winner : "" };
  }
  // The keeper adds a catch to the scores.
  function weigh(id, kind, cm, { golden, chest } = {}) {
    if (!derby || derby.keeper !== myId || derby.phase !== "play" || !derby.scores[id]) return;
    if (clock - (lastCatch[id] ?? -9) < 3) return; // nobody can fish that fast
    lastCatch[id] = clock;
    if (kind === "boot") return;
    const s = derby.scores[id];
    s[0] += 1;
    s[2] += FISH[kind].points * (golden ? 2 : 1) + (chest ? 3 : 0); // golden fish count double
    if (cm > s[1]) { s[1] = cm; s[3] = kind; }
    if (derby.mode === "race" && s[0] >= DERBIES.race.goal) finishDerby();
    else shareDerby();
  }
  const derbyOrder = () => {
    const { score } = DERBIES[derby.mode];
    return Object.keys(derby.scores).sort((a, b) => score(derby.scores[b]) - score(derby.scores[a]) || derby.scores[b][1] - derby.scores[a][1]);
  };
  function finishDerby() {
    const [first, second] = derbyOrder();
    const { score } = DERBIES[derby.mode];
    const s = derby.scores;
    const tie = second && score(s[first]) === score(s[second]) && s[first][1] === s[second][1];
    Object.assign(derby, { phase: "end", left: 9, winner: first && score(s[first]) > 0 && !tie ? first : "" });
    shareDerby();
  }

  // Training rivals fish at their own pace.
  function stepPals(dt) {
    if (!derby || derby.keeper !== myId || anglers().length) { pals = []; return; }
    if (!pals.length) {
      pals = NAMES.filter((h) => h !== heroes[myId]).slice(0, 2).map((hero, i) => ({ id: "pal-" + hero, hero, place: "lake", x: i ? 606 : 474, y: 324, face: i ? 1 : -1, moving: false, act: 0, sit: -1, slot: 0, hold: "", play: -1, fit: ["", "", "", "brown", ""], line: null, prize: "", wait: 1 + i }));
    }
    pals.forEach((p) => {
      p.act = Math.max(0, p.act - dt);
      if (derby.phase !== "play") { p.line = null; if (derby.phase === "ready") p.prize = ""; return; }
      p.wait -= dt;
      if (p.wait > 0) return;
      const now = p.line ? p.line[0] : "";
      const at = [p.x + p.face * 84, p.y - 4];
      const next = (state, wait) => { p.line = state ? [state, ...at, false] : null; p.wait = wait; };
      p.prize = "";
      if (!now) { p.lineAge = 0; next("cast", 0.5); } else if (now === "cast") next("wait", 3 + Math.random() * 5);
      else if (now === "wait") next("bite", 0.6);
      else if (now === "bite") next("reel", 7 + Math.random() * 5);
      else {
        next("", 1);
        if (Math.random() < 0.75) {
          const kind = fishing.choose();
          p.prize = kind; p.act = 1; p.wait = 2.6;
          weigh(p.id, kind, fishing.measure(kind));
        }
      }
    });
  }

  function derbyStep(dt) {
    stepPals(dt);
    if (!derby) return;
    const ids = [myId, ...anglers(), ...pals.map((p) => p.id)];
    if (!ids.includes(derby.keeper)) { // the keeper left, so the first player here takes over
      if ((Net.players.find((p) => ids.includes(p.id)) || {}).id !== myId) return;
      derby.keeper = myId;
      shareDerby();
    }
    derby.left = Math.max(0, derby.left - dt);
    if (derby.keeper === myId) {
      if (derby.phase !== "end") {
        ids.forEach((id) => { if (!derby.scores[id]) derby.scores[id] = [0, 0, 0, ""]; });
        Object.keys(derby.scores).forEach((id) => { if (!ids.includes(id)) delete derby.scores[id]; });
      }
      if (derby.phase === "ready" && derby.left <= 0) { Object.assign(derby, { phase: "play", left: DERBIES[derby.mode].time }); shareDerby(); } else if (derby.phase === "play" && derby.left <= 0) finishDerby();
      if (clock - derbySent > 1) shareDerby();
    }
    if (derby.phase !== derbySeen) {
      const before = derbySeen;
      derbySeen = derby.phase;
      if (derby.phase === "play" && before === "ready") { fishing.stop(); big("Go fish!"); play("horn", 0.8); }
      if (derby.phase === "end") {
        fishing.stop();
        big(derby.winner ? (derby.winner === myId ? "You win!" : palName(derby.winner) + " wins!") : "Draw!");
        play("win", derby.winner === myId ? 1 : 0.5);
        if (derby.winner === myId && Object.keys(derby.scores).some((id) => id !== myId && !id.startsWith("pal-"))) { cups += 1; store("cups", cups); }
        if (derby.winner === myId) { earn(PAY.contest + (Object.keys(derby.scores).some((id) => id !== myId && !id.startsWith("pal-")) ? PAY.friends : 0)); }
      }
      $("big").dataset.count = "";
    }
    if (derby.phase === "ready" && derby.left <= 3 && derby.left > 0) {
      const count = String(Math.ceil(derby.left));
      if ($("big").dataset.count !== count) { big(count); play("count"); $("big").dataset.count = count; }
    }
    if (derby.phase === "end" && derby.left <= 0) return leaveDerby();
    derbyBoard();
  }
  let derbyText = "";
  function derbyBoard() {
    const { mode, phase, left, scores } = derby;
    const seconds = Math.ceil(left);
    const time = phase === "play" ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") : "";
    const order = derbyOrder();
    const text = JSON.stringify([mode, phase, time, order.map((id) => [id, palName(id), scores[id]])]);
    $("derby").hidden = false;
    if (text === derbyText) return;
    derbyText = text;
    $("derby-clock").textContent = [DERBIES[mode].icon, time].join(" ").trim();
    const row = (id, cells) => {
      const line = document.createElement("li");
      if (id === myId) line.className = "mine";
      cells.forEach((value) => { const cell = document.createElement("span"); if (value instanceof Node) cell.append(value); else cell.textContent = value; line.append(cell); });
      return line;
    };
    $("derby-live").replaceChildren(...order.map((id) => row(id, [palName(id), DERBIES[mode].show(scores[id])])));
    $("derby-results").hidden = phase !== "end";
    if (phase === "end") $("derby-results").replaceChildren(...order.map((id, place) => {
      let fish = "";
      if (scores[id][3]) { fish = document.createElement("img"); fish.src = "art/world/" + theme + "/fish_" + scores[id][3] + ".png"; fish.alt = FISH[scores[id][3]].name; }
      return row(id, [["1", "2", "3", "4", "5", "6"][place], palName(id), fish, DERBIES[mode].show(scores[id])]);
    }));
  }

  // ---------- coins, pets and vehicles ----------
  const list = (key) => (store(key) || "").split(",").filter(Boolean);
  let coins = store("coins") === null ? PAY.start : whole(store("coins"));
  const owned = new Set([...list("owned")].filter((key) => PETS[key] || RIDES[key] || WINGS[key] || BOUGHT[key] || GUARDS[key] || CRAZY[key]?.price));
  let gains = []; // "+12" floating up
  me.pet = owned.has(store("pet")) && PETS[store("pet")] ? store("pet") : "";
  let gems = whole(store("gems")); // from rocket flights
  let pearls = whole(store("pearls")); // from dives
  me.fly = false;
  me.wings = owned.has(store("wings")) && WINGS[store("wings")] ? store("wings") : "";
  me.ride = owned.has(store("ride")) && RIDES[store("ride")] ? store("ride") : "";
  let why = ""; // what the coins are for right now, for the money book
  const because = (what, go) => { const old = why; why = what; try { return go(); } finally { why = old; } };
  const guess = () => why || (busy() && (Yacht.open ? "yacht" : PetShow.open ? "party" : Voyage.open ? "army" : Work.open ? "jobs" : Space.open ? "space" : Dive.open ? "sea" : Fair.open ? "fair" : Bets.open ? "bets" : Wheel.open ? "wheel" : Arcade.open ? "games" : "")) || (rounds.playing ? "games" : { lake: "fish", zoo: "zoo", arena: "arena", sky: "dragon", hunt: "mobs" }[me.place] || "mobs");
  const Ledger = makeLedger({ store, coins: () => coins, play: (name, loud) => play(name, loud) });
  let counted = false;
  // Prestige points sit next to the coins, for people with a million or more.
  let placed = 0;
  const placePrestige = () => { const box = $("coins"); if ($("prestige").hidden === coins >= 1e6) $("prestige").hidden = coins < 1e6; if (box.offsetWidth) { $("prestige").style.left = box.offsetLeft + box.offsetWidth + 5 + "px"; $("prestige").style.top = box.offsetTop + "px"; } };
  const showCoins = () => { if (counted) Ledger.see(coins, guess()); else { counted = true; Ledger.see(coins, ""); } if (!coinsDue) { coinsDue = true; requestAnimationFrame(paintCoins); } };
  let coinsDue = false; let coinsText = ""; // many payments in one moment, but only one new number on the screen
  const paintCoins = () => { coinsDue = false; const text = coins < 100000 ? coins.toLocaleString("en") : coins >= 1e7 ? (Math.floor(coins / 1e5) / 10).toLocaleString("en") + "M" : Math.floor(coins / 1000).toLocaleString("en") + "K"; if (text !== coinsText || $("prestige").hidden === coins >= 1e6) { coinsText = $("coins").lastChild.textContent = text; placePrestige(); } };
  function earn(many, shown = true, learn = true) {
    many = Math.round(many * (1 + Gold.more + Labs.more + Perks.sum("coins"))); // the golden villa and your discoveries
    if (learn) gainXp(Math.min(LEVELS.cap, many * LEVELS.share));
    if (powered("lemon")) many *= FRUITS.lemon.coins;
    coins += many;
    store("coins", coins);
    showCoins();
    if (shown) gains.push({ text: "+" + many, life: 1.6 });
    play("coin", 0.8);
  }
  function pay(price) {
    if (coins < price) { tip("You need " + (price - coins) + " more coins."); play("nibble"); return false; }
    coins -= price;
    store("coins", coins);
    because(why || "shop", showCoins);
    play("coin");
    return true;
  }
  showCoins();

  // Small windows: the shop and emotes.
  let panelOpen = "";
  function panel(id) {
    if (panelOpen) $(panelOpen).hidden = true;
    const was = panelOpen;
    panelOpen = id;
    keys.clear();
    dropStick();
    if (id) { hush(); $(id).hidden = false; $(id).querySelector("[data-first], button").focus(); } else if (was) document.activeElement?.blur();
    if (was === "duels" && id !== "duels") Duels.closed();
  }
  document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => panel("")));

  // ---------- date and time ----------
  let dated = "";
  function showDate() {
    const now = CALENDAR.now();
    const text = now.season + now.day + now.time;
    showSky(); cosyHome(); if (panelOpen === "calendar") calendarSky(); if (text === dated) return;
    dated = text;
    $("date").querySelector("img").src = "art/ui/season_" + now.season + ".png";
    $("date").querySelector("b").textContent = SEASONS[now.season].name + " " + now.day;
    $("date").querySelector("small").textContent = now.time;
    if (now.season !== season) { // a new season: everything changes its colours
      season = now.season;
      painter.forget();
      mobs.clear();
      if (open && (theme !== "xmas" || season === "doom")) { tip(SEASONS[season].hello); play("chime", 0.6); }
    }
    if (panelOpen === "calendar") calendar();
  }
  // Weather events: a small picture beside the date, and what it does on the calendar. Pictures only.
  let skyKind = null; let cosyAt = -1;
  const skyFace = (kind) => { const one = document.createElement("img"); one.src = "art/ui/ic_" + (kind || "calm") + ".png"; one.alt = one.title = WEATHER.names[kind]; return one; };
  const skyGifts = (kind) => { const w = WEATHER.kinds[kind]; return !w ? [] : [["crop", w.crops, "Crops"], ["herd", w.herd, "Animals"], ["home", w.home, "Homes"]].map(([icon, [how, n], name]) => { const one = document.createElement("span"); const face = document.createElement("img"); face.src = "art/ui/ic_" + icon + ".png"; face.alt = name; const sign = document.createElement("img"); sign.src = how === "coin" ? "art/ui/coin.png" : "art/ui/ic_" + how + ".png"; sign.alt = { coin: "more money", fast: "faster", gold: "more golden ones" }[how]; const b = document.createElement("b"); b.textContent = how === "gold" ? "x" + (1 + n) : "+" + Math.round(n * 100) + "%"; one.append(face, b, sign); return one; }); };
  function showSky() {
    SKY.xmas = theme === "xmas"; const now = WEATHER.now(); if (now.kind === skyKind) return; const fresh = skyKind !== null; skyKind = now.kind;
    const face = $("date").querySelector(".sky"); face.src = "art/ui/ic_" + (now.kind || "calm") + ".png"; face.alt = WEATHER.names[now.kind]; $("skygift").replaceChildren(...skyGifts(now.kind)); $("skygift").hidden = true;
    if (open && now.kind && outdoors(me.place) && fresh) { $("skygift").hidden = false; play("chime", 0.4); setTimeout(() => { $("skygift").hidden = true; }, 5200); }
  }
  function calendarSky() { const now = WEATHER.now(); const row = (kind) => { const r = document.createElement("div"); r.append(skyFace(kind), ...skyGifts(kind)); return r; }; const wait = document.createElement("small"); wait.textContent = Math.floor(now.left / 60) + ":" + String(Math.floor(now.left % 60)).padStart(2, "0"); const later = row(now.next); later.className = "next"; later.prepend(wait); $("cal-sky").replaceChildren(row(now.kind), later); }
  function cosyHome() { // your own home keeps a small gift for you, once in every weather
    const now = WEATHER.now(); if (!now.kind || !open || cosyAt === now.slot || !myRoom()) return; const last = Number(store("cosy")) || 0; cosyAt = now.slot; if (last === now.slot) return; store("cosy", now.slot);
    earn(Math.round((500 + levelNow() * 60) * (1 + WEATHER.kinds[now.kind].home[1])), false); battleStars();
  }
  function calendar() {
    const now = CALENDAR.now();
    const li = (on, ...inside) => { const one = document.createElement("li"); one.className = on ? "on" : ""; one.append(...inside); return one; };
    const pic = (src, alt) => { const one = document.createElement("img"); one.src = src; one.alt = alt; return one; };
    $("cal-seasons").replaceChildren(...CALENDAR.names.map((key) => li(key === now.season, pic("art/ui/season_" + key + ".png", SEASONS[key].name))));
    $("cal-day").textContent = SEASONS[now.season].name + ", day " + now.day + " \u00b7 " + now.time;
    $("cal-days").replaceChildren(...Array.from({ length: CALENDAR.week }, (_, i) => li(i + 1 === now.day, String(i + 1))));
    const next = CALENDAR.names[(CALENDAR.names.indexOf(now.season) + 1) % CALENDAR.names.length];
    calendarSky(); $("cal-next").textContent = SEASONS[next].name + " starts in " + now.left + (now.left === 1 ? " minute." : " minutes.");
    $("cal-fish").replaceChildren(...FISHES.filter((kind) => FISH[kind].season && FISH[kind].season.includes(now.season)).map((kind) => {
      const known = caught[FISHES.indexOf(kind)];
      const one = pic("art/world/" + theme + "/fish_" + kind + ".png", known ? FISH[kind].name : "Not caught yet");
      if (!known) one.className = "off";
      return li(false, one);
    }));
    $("cal-real").textContent = "Your clock: " + new Date().toLocaleString([], { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  $("date").addEventListener("click", () => { if (busy()) return; calendar(); panel("calendar"); });
  setInterval(showDate, 1000);

  const shopPicks = {};
  function shop() {
    if (busy() || me.place === "arena") return;
    fishing.stop();
    const deal = (kind, all, picture, saved) => {
      const root = document.createElement("div");
      const line = document.createElement("div");
      const name = document.createElement("span");
      const button = document.createElement("button");
      line.className = "deal";
      const items = Object.keys(all).filter((key) => (!all[key].prize && !all[key].city && !all[key].luxury && !all[key].cafe && !all[key].crown && !all[key].old) || owned.has(key) || (GUARDS[key]?.pet && !all[key].crown)).sort((a, b) => Boolean(GUARDS[b]?.pet) - Boolean(GUARDS[a]?.pet)).map((key) => ({ key, label: all[key].name, draw(thumb) { thumb.style.background = `url(art/world/${theme}/${picture(key)}.png) center / contain no-repeat`; thumb.classList.toggle("yours", owned.has(key)); } }));
      const slider = makeSlider(kind === "pet" ? "Pets" : "Vehicles", items, () => show());
      const show = () => {
        const key = slider.key;
        shopPicks[kind] = key;
        name.textContent = all[key].name;
        const mine = owned.has(key);
        const now = me[kind] === key;
        button.className = mine ? "" : "main";
        button.replaceChildren(mine ? (now ? "Put away" : kind === "pet" ? "Take along" : "Drive this") : coin(), mine ? "" : String(all[key].price));
        button.setAttribute("aria-label", mine ? button.textContent : "Buy for " + all[key].price + " coins");
        button.classList.toggle("poor", !mine && coins < all[key].price);
      };
      button.addEventListener("click", () => {
        const key = slider.key;
        if (!owned.has(key)) {
          if (!pay(all[key].price)) return;
          owned.add(key);
          store("owned", [...owned].join(","));
          slider.root.querySelectorAll(".thumb")[items.findIndex((item) => item.key === key)].classList.add("yours");
          me[kind] = key;
          tip(kind === "pet" ? all[key].name + " is yours!" : all[key].name + " is yours! Drive it outdoors.");
          play("win", 0.6);
        } else me[kind] = me[kind] === key ? "" : key;
        store(kind, me[kind]);
        if (kind === "ride") me.drive = Boolean(me.ride) && rideable(me.place);
        if (kind === "pet") pets.delete(myId);
        $("purse").lastChild.textContent = coins.toLocaleString("en");
        show();
        shopPicks.other?.();
      });
      slider.set(shopPicks[kind] || saved || items[0].key);
      line.append(name, button);
      root.append(slider.root, line);
      return { root, show };
    };
    const one = deal("pet", PETS, (key) => "pet_" + key + "0", me.pet);
    const two = deal("ride", RIDES, (key) => (RIDES[key].prize ? "../../dragon/icon" : "ride_" + key + "s"), me.ride);
    shopPicks.other = () => { one.show(); two.show(); };
    one.show(); two.show();
    const row = document.createElement("div");
    const flask = document.createElement("span");
    const more = document.createElement("button");
    row.className = "deal potion";
    more.className = "main";
    const count = () => { flask.replaceChildren(uiIcon("potion"), "\u00D7 " + potions); more.classList.toggle("poor", coins < POTION.price || potions >= POTION.most); };
    more.append(coin(), String(POTION.price));
    more.setAttribute("aria-label", "Buy an invincible potion for " + POTION.price + " coins");
    more.addEventListener("click", () => {
      if (potions >= POTION.most) return tip("Your pockets are full of potions.");
      if (!pay(POTION.price)) return;
      potions += 1;
      store("potions", potions);
      $("purse").lastChild.textContent = coins.toLocaleString("en");
      tip("Invincible potion: " + POTION.lasts + " seconds, one hit is enough.");
      shopPicks.other();
    });
    row.append(flask, more);
    shopPicks.other = () => { one.show(); two.show(); count(); };
    count();
    $("deals").replaceChildren(row, one.root, two.root);
    $("purse").lastChild.textContent = coins.toLocaleString("en");
    $("to-wings").lastElementChild.textContent = gems.toLocaleString("en");
    $("to-sea").lastElementChild.textContent = pearls.toLocaleString("en");
    Ledger.tab("shop");
    panel("shop");
  }
  // ---------- shops with a mirror ----------
  // Wings cost gems from the rocket, sea outfits pearls from the deep, city things coins,
  // and the crystal shop takes the crystals you dig up.
  const wingsOwned = () => Object.keys(WINGS).filter((key) => owned.has(key)).length;
  const rocks = Object.fromEntries(Object.keys(CRYSTALS).map((key, i) => [key, whole((store("rocks") || "").split(",")[i])]));
  const keepRocks = () => store("rocks", Object.values(rocks).join(","));
  const only = (all) => Object.fromEntries(Object.entries(all).filter(([, v]) => v.city));
  const suit = (slot) => ({ on: (key) => me.fit[slot(key)] === key, put(key, on) { const fit = [...me.fit]; fit[slot(key)] = on ? key : ""; dress(fit); }, words: ["Wear it", "Take off"], try: (fit, key) => { fit[slot(key)] = key; } });
  let islandGift = () => 0; // the gifts of the islands
  const Perks = makePerks((key) => owned.has(key), (kind) => islandGift(kind)); // buffs of what you got for pearls, gems and crystals
  const extra = (many, kind) => { const more = many * Perks.sum(kind); return many + Math.floor(more) + (Math.random() < more % 1 ? 1 : 0); };
  const SHOPS = {
    wings: { name: "Wings", goods: WINGS, pays: "gem", noteOf: Perks.note, short: "gems. Fly the rocket at the Moon base!", on: (key) => me.wings === key, put(key, on) { me.wings = on ? key : ""; store("wings", me.wings); }, words: ["Wear it", "Take off"] },
    sea: { name: "Sea outfits", goods: SEAWEAR, pays: "pearl", noteOf: Perks.note, short: "pearls. Take the submarine at the lake!", ...suit((key) => (SEAWEAR[key].hat ? 1 : 0)) },
    shades: { name: "Sunglasses", goods: GLASSES, note: "They go with every hat.", ...suit(() => 5) },
    clothes: { name: "Clothes", goods: CITYWEAR, note: "You can only get these here.", ...suit(() => 0) },
    pets: { name: "Pets", goods: only(PETS), noteOf: (key) => (GUARDS[key] ? "Fights for you! " + GUARDS[key].how + ". Damage " + GUARDS[key].hit + "." : PETS[key].note || "They follow you everywhere."), on: (key) => me.pet === key, put(key, on) { me.pet = on ? key : ""; store("pet", me.pet); pets.delete(myId); }, words: ["Take along", "Leave at home"] },
    cars: { name: "Cars", goods: { ...only(RIDES), ...Object.fromEntries(Object.entries(RIDES).filter(([, v]) => v.luxury)) }, noteOf: (key) => (key === "unisteed" ? "A rainbow follows it wherever it runs. " : RIDES[key].flies ? "It really flies, over trees and houses! " : "Drive it outdoors. ") + "Speed " + RIDES[key].speed + ".", on: (key) => me.ride === key, put(key, on) { me.ride = on ? key : ""; store("ride", me.ride); me.drive = on && rideable(me.place); }, words: ["Drive this", "Put away"] },
    food: { name: "Meals", goods: Object.fromEntries(Object.entries(MEALS).filter(([, v]) => !v.cafe)), note: "", eats: true },
    arms: { name: "Crystal weapons", goods: GEMARMS, noteOf: (key) => "Hits " + Math.round((GEMARMS[key].hits - 1) * 100) + "% harder. Not in the arena.", tabs: true, ...suit(() => 4) },
    jewels: { name: "Jewellery", goods: JEWELS, noteOf: Perks.note, tabs: true, ...suit(() => 6) },
    guards: { name: "Battle pets", get goods() { return Object.fromEntries(Object.entries(GUARDS).filter(([key]) => !PETS[key]?.crown || owned.has(key)).map(([key, v]) => [key, v.pet ? { ...v, price: (SHOPS.cats.goods[key] || PETS[key]).price } : v])); }, stop: (key) => (GUARDS[key].wheel && !owned.has(key) ? "Win it at the lucky wheel in town!" : ""), noteOf: (key) => GUARDS[key].how + ". Damage " + GUARDS[key].hit + ", grows with your level." + (GUARDS[key].pet ? " Fights next to your other battle pet." : ""), on: (key) => (GUARDS[key].pet ? me.pet : me.guard) === key, put(key, on) { if (GUARDS[key].pet) { SHOPS.pets.put(key, on); return; } me.guard = on ? key : ""; store("guard", me.guard); }, words: ["Take along", "Leave at home"] },
    gun: { name: "Red Thunder", goods: { boom: CRAZY.boom }, noteOf: () => "One shot knocks out everything around it, even a boss. You keep it forever. Change its look in your backpack. Not in ranked fights.", on: () => me.boom, put(key, on) { me.boom = on; store("boom", on ? "1" : ""); }, words: ["Carry it", "Put away"] },
    skins: { name: "Gun skins", goods: GUNSKINS, has: () => true, noteOf: (key) => GUNSKINS[key].how, on: (key) => (me.gun || "thunder") === key, put(key, on) { me.gun = on && key !== "thunder" ? key : ""; store("gunskin", me.gun); }, words: ["Use this look", "Back to red"] },
    books: { name: "Books", goods: BOOKS, noteOf: (key) => "+" + BOOKS[key].xp.toLocaleString("en") + " experience", stop: () => (levelNow() >= LEVELS.most ? "You know everything already!" : ""), buy(key) { gainXp(BOOKS[key].xp); play("page"); battleStars(); } },
    trophies: { name: "Boss gear", goods: TROPHIES, noteOf: (key) => TROPHIES[key].how + ". Not in the arena.", stop: (key) => (owned.has(key) ? "" : "Beat " + BOSSES[TROPHIES[key].drop].name + " in " + (TROPHIES[key].drop === "doom" ? "the apocalypse" : TROPHIES[key].drop) + " to win this."), ...suit((key) => (BOSSWEAR[key] ? 0 : 4)) },
    halos: { name: "Angel bands", goods: HALOWEAR, noteOf: Perks.note, tabs: true, ...suit(() => 7) },
  };
  const CROWN = { pays: "crown", short: "crown crystals. Win islands from Fort Paw!" }; const royal = (all) => Object.fromEntries(Object.entries(all).filter(([, v]) => v.crown));
  SHOPS.crownpets = { ...SHOPS.pets, ...CROWN, name: "Shiny pets", goods: royal(PETS) };
  SHOPS.crowncars = { ...SHOPS.cars, ...CROWN, name: "Shiny vehicles", goods: royal(RIDES) };
  SHOPS.crownarms = { ...SHOPS.arms, ...CROWN, tabs: false, name: "Shiny swords and staffs", goods: CROWNARMS, noteOf: (key) => "Hits " + Math.round((CROWNARMS[key].hits - 1) * 100) + "% harder. Not in the arena." };
  const PLAINSHOP = { crownpets: "pets", crowncars: "cars", crownarms: "arms" };
  let dealing = "wings";
  const shopOf = (key) => ["wings", "sea", "shades", "clothes", "pets", "cats", "crownpets", "crowncars", "crownarms", "cars", "arms", "jewels", "guards", "trophies", "halos", "gun"].find((kind) => SHOPS[kind].goods[key]) || "";
  const dealt = () => { const kind = dealing === "pawn" ? shopOf(picks.pawn) : dealing; return [PLAINSHOP[kind] || kind, picks[dealing]]; }; // the pawn shop shows things of all the others
  function undress(key) { // it is not yours any more
    const kind = shopOf(key);
    if (kind && SHOPS[kind].on?.(key)) SHOPS[kind].put(key, false);
    if (key === me.wings) me.wings = "";
  }
  const picks = {};
  const purse = (what) => (what === "gem" ? gems : what === "pearl" ? pearls : what === "coin" ? coins : what === "bar" ? Gold.bars : what === "prestige" ? Charity.points : what === "crown" ? Army.crown : rocks[what]);
  const shopWhy = (kind) => ({ food: "food", isle: "dragon", own: "gold", goldbars: "gold", titles: "give" }[kind] || (kind.startsWith("gift_") ? "give" : [[Farm, "farm"], [Crops, "crops"], [Hunt, "hunt"], [Estate, "estate"], [Park, "park"], [Villa, "homes"], [Yacht, "yacht"], [Refine, "refine"], [Cafe, "cafe"]].find(([one]) => one.shops[kind])?.[1]) || "shop");
  function spend(what, many) {
    if (what === "bar") Gold.spend(many); else if (what === "prestige") Charity.spend(many); else if (what === "crown") Army.spend(many); else if (what === "gem") { gems -= many; store("gems", gems); } else if (what === "pearl") { pearls -= many; store("pearls", pearls); } else if (what === "coin") { coins -= many; store("coins", coins); because(shopWhy(dealing), showCoins); } else { rocks[what] -= many; keepRocks(); }
  }
  const costs = (kind, key) => { const { price } = SHOPS[kind].goods[key]; return typeof price === "object" ? Object.entries(price) : [[SHOPS[kind].pays || "coin", price]]; };
  function token(what) {
    if (CRYSTALS[what]) { const image = document.createElement("img"); image.src = "art/mine/gem_" + what + ".png"; image.alt = CRYSTALS[what].name; image.className = "rock"; return image; }
    const dot = document.createElement("i"); dot.className = "coin " + (what === "coin" ? "" : what); return dot;
  }
  function wingShop(kind = "wings", first = "") {
    if (busy() && !["shop", "wingshop", "power", "bosswin"].includes(panelOpen)) return;
    fishing.stop();
    dealing = kind;
    if (!first && SHOPS[kind].first) first = SHOPS[kind].first();
    if (first) picks[kind] = first;
    const { name: title, goods, words, eats, tabs, short, note, buy, once, noteOf } = SHOPS[kind];
    const has = (key) => (SHOPS[kind].has ? SHOPS[kind].has(key) : !buy && owned.has(key));
    const names1 = Object.keys(goods);
    const items = names1.map((key) => ({ key, label: goods[key].name, draw(thumb) { goodPicture(thumb, kind, key); thumb.classList.toggle("yours", has(key)); } }));
    const slider = makeSlider(title, items, () => show());
    const button = document.createElement("button");
    const show = () => {
      const key = picks[kind] = slider.key;
      const mine = !eats && has(key);
      const gives = SHOPS[kind].goods[key].gives;
      $("wing-name").textContent = SHOPS[kind].goods[key].name;
      const uses = tabs ? Object.keys(CRYSTALS) : [SHOPS[kind].pays || "coin"];
      $("gems").classList.toggle("many", Boolean(tabs));
      $("gems").replaceChildren(...uses.flatMap((what) => { const bit = document.createElement("span"); bit.append(token(what), purse(what).toLocaleString("en")); return [bit]; }));
      const list1 = gives === undefined && !goods[key].drop && !(goods[key].wheel && !mine) ? costs(kind, key) : [];
      const poor = gives !== undefined ? Boolean(SHOPS[kind].stop?.(key)) : !mine && list1.some(([what, many]) => purse(what) < many);
      button.className = mine ? "" : "main";
      if (gives !== undefined) { const what = SHOPS[kind].goods[key].what; let icon = token("coin"); if (what) { icon = document.createElement("img"); icon.src = "art/" + what + ".png"; icon.alt = ""; icon.className = "rock"; } button.replaceChildren(icon, "+" + gives.toLocaleString("en")); } else if (mine) button.replaceChildren(words[SHOPS[kind].on(key) ? 1 : 0]);
      else if (goods[key].drop) { const face = document.createElement("img"); face.src = "art/ui/season_" + goods[key].drop + ".png"; face.alt = ""; face.className = "rock"; button.replaceChildren(face, "Boss loot"); }
      else if (goods[key].wheel && !mine) button.replaceChildren("Lucky wheel prize");
      else button.replaceChildren(...list1.map(([what, many]) => { const bit = document.createElement("span"); bit.append(token(what), many.toLocaleString("en")); if (list1.length > 1 && purse(what) < many) bit.className = "short"; return bit; }));
      button.setAttribute("aria-label", gives !== undefined ? "Sell: " + button.textContent : mine ? button.textContent : "Buy for " + list1.map(([what, many]) => many + " " + (CRYSTALS[what] ? CRYSTALS[what].name : what + "s")).join(" and "));
      button.classList.toggle("poor", poor || Boolean((goods[key].drop || goods[key].wheel) && !mine));
      $("wing-note").textContent = noteOf ? noteOf(key) : eats ? goods[key].how + "." : note;
      $("wing-note").classList.toggle("keep", Boolean(eats || noteOf));
    };
    button.addEventListener("click", () => {
      const key = slider.key;
      const { name } = goods[key];
      const stopped = SHOPS[kind].stop?.(key);
      if (stopped) { tip(stopped); play("nibble"); return; }
      if (SHOPS[kind].goods[key].gives !== undefined) { buy(key); if (once) panel(""); else show(); return; }
      if (eats || !has(key)) {
        const lacks = costs(kind, key).find(([what, many]) => purse(what) < many);
        if (lacks) {
          const [what, many] = lacks; const n = many - purse(what);
          tip("You need " + n.toLocaleString("en") + " more " + (CRYSTALS[what] ? CRYSTALS[what].name.toLowerCase() + ". Dig for it in the mine!" : short || "coins. Work at the diner or the chip workshop!")); play("nibble"); return;
        }
        if (eats && me.meal && me.meal.key === key && me.meal.left > goods[key].lasts - 5) return tip("You are still chewing!");
        costs(kind, key).forEach(([what, many]) => spend(what, many));
        if (eats) { eatMeal(key); show(); return; }
        if (buy) { buy(key); if (once) panel(""); else show(); return; }
        owned.add(key);
        store("owned", [...owned].join(","));
        slider.root.querySelectorAll(".thumb")[names1.indexOf(key)].classList.add("yours");
        SHOPS[kind].put(key, true);
        tip("Yours: " + name + "!" + (PERKS[key] ? " " + Perks.say(key) + ", for ever." : ""));
        play("win", 0.7);
      } else { SHOPS[kind].put(key, !SHOPS[kind].on(key)); play("tick", 0.5); }
      show();
    });
    const now = eats ? "" : names1.find((key) => has(key) && SHOPS[kind].on?.(key));
    slider.set((names1.includes(picks[kind]) && picks[kind]) || now || names1[0]);
    $("wing-tabs").hidden = !tabs;
    if (tabs) $("wing-tabs").replaceChildren(...["arms", "jewels", "halos"].map((other) => {
      const tab = document.createElement("button");
      tab.className = other === kind ? "main" : "";
      tab.setAttribute("aria-label", SHOPS[other].name);
      tab.setAttribute("aria-pressed", other === kind);
      const image = document.createElement("canvas"); image.width = image.height = 72; tab.append(image);
      goodPaint(image, other, Object.keys(SHOPS[other].goods)[other === "arms" ? 0 : 4]);
      tab.addEventListener("click", () => wingShop(other));
      return tab;
    }));
    const ask = SHOPS[kind].ask; // type your own amount
    const own = ask && amountBox(goods[ask.key].price, (n) => { ask.set(n); if (slider.key !== ask.key) slider.set(ask.key); show(); });
    $("wing-deal").replaceChildren(slider.root, ...(own ? [own.box] : []), button);
    $("wingshop").setAttribute("aria-label", title);
    show();
    panel("wingshop");
    requestAnimationFrame(wingMirror);
  }
  // A small picture of anything you can buy.
  function goodPicture(thumb, kind, key) {
    const pic = document.createElement("canvas");
    pic.width = pic.height = 84;
    thumb.append(pic);
    goodPaint(pic, kind, key);
  }
  function goodPaint(pic, kind, key) {
    if (kind === "pawn") kind = shopOf(key);
    kind = PLAINSHOP[kind] || kind;
    if (kind === "cats" || (kind === "guards" && GUARDS[key]?.pet)) kind = "pets";
    const more = MORE.find((one) => one.shops[kind]);
    const hero = heroes[myId];
    const hat = kind === "shades" || (kind === "sea" && SEAWEAR[key].hat);
    const path = { wings: "space/wing_" + key, sea: `outfits/${hat ? "hat" : "clothes"}-${hero}-${key}`, clothes: `outfits/clothes-${hero}-${key}`, shades: `outfits/hat-${hero}-${key}`, arms: `outfits/weapon-${hero}-${key}`,
      pets: `world/${theme}/pet_${key}0`, cars: `world/${theme}/ride_${key}s`, food: `world/${theme}/meal_${key}`, gun: "ui/crazy_boom", skins: "ui/crazy_boom" + skinOf({ gun: key }), guards: key === "skydragon" ? "dragon/icon" : key === "skywhale" ? "dragon/whale_icon" : "boss/guard_" + (GUARDS[key] || {}).art + "0", books: "boss/" + (BOOKS[key] || {}).icon, trophies: `outfits/${BOSSWEAR[key] ? "clothes" : "weapon"}-${hero}-${key}` }[kind] || (more ? SHOPS[kind].icon?.(key) || "farm/cow20" : "");
    const pen = pic.getContext("2d");
    const size = pic.width;
    pen.imageSmoothingEnabled = false;
    if (!path) { // jewellery and angel bands are drawn, not pictures
      pen.scale(size / 84, size / 84);
      const [bx, , , top] = FACE[hero];
      const fit = [...PLAIN]; fit[kind === "jewels" ? 6 : 7] = key;
      const k = kind === "jewels" ? 1.6 : 1.7;
      pen.translate(42 - (bx - 36) * k, kind === "jewels" ? 42 - 28 * k : 46 - (top - 9) * k); pen.scale(k, k);
      if (kind === "jewels" && JEWELS[key].kind !== "chain") { pen.globalAlpha = 0.35; figure(pen, hero, PLAIN, 0, 0, 0, 40, 1); pen.globalAlpha = 1; }
      drawGems(pen, hero, fit, 0, 0.6, false); drawGems(pen, hero, fit, 0, 0.6, true);
      return;
    }
    const image = picture(path);
    const paint = () => {
      pen.save(); pen.scale(size / 84, size / 84);
      if (hat) pen.drawImage(image, 0, 0, 72, 40, -21, 0, 126, 70);
      else if (kind === "arms" || BOSSARMS[key]) pen.drawImage(image, 28, 0, 44, 66, 14, 0, 56, 84);
      else if (kind === "sea" || kind === "clothes" || kind === "trophies") pen.drawImage(image, 0, 0, 72, 72, 6, 6, 72, 72);
      else if (kind === "wings") for (const d of [-1, 1]) { pen.save(); pen.translate(42, 0); pen.scale(d * 0.62, 0.62); pen.drawImage(image, -1, 26); pen.restore(); }
      else { const k = Math.min(76 / image.naturalWidth, 76 / image.naturalHeight, 1.6); pen.drawImage(image, 42 - image.naturalWidth * k / 2, 42 - image.naturalHeight * k / 2, image.naturalWidth * k, image.naturalHeight * k); }
      pen.restore();
    };
    if (image.complete && image.naturalWidth) paint(); else image.addEventListener("load", paint, { once: true });
  }
  function wingMirror(now) { // your hero tries them on
    if (panelOpen !== "wingshop") return;
    if (now === mirrored) return; // two loops: one is enough
    mirrored = now;
    requestAnimationFrame(wingMirror);
    const board = $("wing-view");
    const pen = board.getContext("2d");
    const t = calm.matches ? 0 : now / 1000;
    const hero = heroes[myId];
    const [dealing, key] = dealt();
    if (!dealing) return;
    const pose = calm.matches ? 0 : Math.floor(t * 2.2) % 2;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, board.width, board.height);
    pen.imageSmoothingEnabled = false;
    const more = MORE.find((one) => one.shops[dealing]);
    if (more) { more.mirror(pen, dealing, key, t, board.width, board.height); return; }
    const wingy = dealing === "wings";
    pen.setTransform(3, 0, 0, 3, board.width / 2, 236 + (wingy ? Math.sin(t * 2.4) * 6 : 0));
    if (dealing === "cars" && RIDES[key].craft) {
      const ride = RIDES[key]; const [, tall] = WORLD.art[theme]["ride_" + key + "s"]; const k = Math.min(1.75, 250 / (tall + (key.endsWith("heli") ? 10 : 30)), board.width * 0.46 / (ride.wide + 14)); const lift = ride.flies ? 8 + Math.sin(t * 2.4) * 5 : 0;
      pen.setTransform(k, 0, 0, k, board.width / 2, board.height - 16);
      pen.fillStyle = "rgba(10,6,30,.4)"; pen.beginPath(); pen.ellipse(0, 0, ride.wide, 7, 0, 0, 7); pen.fill();
      craftArt(pen, key, 0, -lift, 1, t, ride.flies || key === "unisteed", () => (ride.aside ? astride(pen, hero, me.fit, -ride.back, -lift - ride.up[0], 1, false) : figure(pen, hero, [...me.fit.slice(0, 4), "", ...me.fit.slice(5)], pose, -ride.back, -lift - ride.up[0] - 47, key === "balloon" ? 60 : 47, 1)));
      return;
    }
    if (dealing === "cars") {
      const ride = RIDES[key];
      const [ax, ay] = WORLD.art[theme]["ride_" + key + "s"];
      const float = ride.floats ? ride.floats + Math.sin(t * 3) * 2 : 0;
      pen.setTransform(2.7, 0, 0, 2.7, board.width / 2, 236 - float * 2.7);
      pen.fillStyle = "rgba(10,6,30,.4)"; pen.beginPath(); pen.ellipse(0, float - 1, ride.wide, 6, 0, 0, 7); pen.fill();
      draw(pen, worldPicture("ride_" + key + "s"), -ax, -ay);
      figure(pen, hero, [...me.fit.slice(0, 4), "", ...me.fit.slice(5)], pose, -ride.back, -ride.up[0] - 47, 47, 1);
      return;
    }
    const rings = wingy ? Math.max(1, wingsOwned()) : me.wings ? wingsOwned() : 0;
    const fit = [...me.fit];
    SHOPS[dealing].try?.(fit, key);
    const wings = wingy ? key : me.wings;
    const x = AURAS[key] && ["pets", "guards"].includes(dealing) ? -56 : dealing === "pets" || dealing === "cats" || dealing === "guards" ? -22 : dealing === "books" ? -20 : dealing === "food" ? -26 : 0;
    if (rings) drawRings(pen, rings, x, 0, t, false);
    drawShine(pen, fit, x, 0, t, false);
    if (wings) drawWings(pen, wings, x, -30, 1, t, true);
    figure(pen, hero, fit, pose, x, -65, FRAME, 1);
    if (rings) drawRings(pen, rings, x, 0, t, true);
    drawShine(pen, fit, x, 0, t, true);
    const friend = dealing === "pets" || dealing === "cats" || (dealing === "guards" && GUARDS[key].pet);
    if (friend) {
      const pet = PETS[key];
      const big = AURAS[petLook(key)]; const name = "pet_" + petLook(key) + (Math.floor(t * 5) % (big ? 4 : 2));
      const [ax, ay] = WORLD.art[theme][name];
      const up = pet.floats ? pet.floats + Math.sin(t * 3) * 3 : pet.hops ? Math.abs(Math.sin(t * 5)) * 5 : 0;
      if (big) {
        const image = worldPicture(name); const w = image.naturalWidth || 140; const h = image.naturalHeight || 110; const k = Math.min(0.8, 74 / h, 92 / w); const tt = calm.matches ? 0.6 : t;
        pen.save(); pen.translate(28, -6 - (pet.floats ? 4 : 0)); pen.scale(k, k); drawAura(pen, petLook(key), 0, 0, Math.min(150, w), h, tt, false); pen.save(); pen.scale(-1, 1); draw(pen, image, -ax, -ay - up); pen.restore(); drawAura(pen, petLook(key), 0, 0, Math.min(150, w), h, tt, true); pen.restore();
        return;
      }
      pen.save(); pen.translate(pet.fire ? 10 : 34, 0); pen.scale(pet.fire ? -1.05 : -1.3, pet.fire ? 1.05 : 1.3);
      pen.fillStyle = "rgba(10,6,30,.4)"; pen.beginPath(); pen.ellipse(0, 0, 13, 3.5, 0, 0, 7); pen.fill();
      draw(pen, worldPicture(name), -ax, -ay - up); pen.restore();
      if (pet.fire) foxfire(pen, 20, -32, pet.fire, t);
      if (pet.shiny) glitter(pen, 32, -28 - up, 30, pet.shiny, t);
    }
    if (friend) return;
    if (dealing === "guards" && key === "skydragon") drawDragonPal(pen, picture, 66, -34, -1, t);
    else if (dealing === "guards" && key === "skywhale") drawStarWhale(pen, picture, 40, -44, -1, t, { size: 0.62 });
    else if (dealing === "guards" || dealing === "books") {
      const book = dealing === "books";
      const up = book ? 12 + Math.sin(t * 3) * 4 : (GUARDS[key].floats || 0) + Math.abs(Math.sin(t * 5)) * 3;
      const image = picture(book ? "boss/" + BOOKS[key].icon : "boss/guard_" + GUARDS[key].art + (Math.floor(t * 5) % 2));
      pen.fillStyle = "rgba(10,6,30,.4)"; pen.beginPath(); pen.ellipse(32, 0, 18, 4, 0, 0, 7); pen.fill();
      if (image.complete && image.naturalWidth) { pen.save(); pen.translate(32, -up); pen.scale(book ? 1 : -1.15, book ? 1 : 1.15); pen.drawImage(image, book ? -32 : -36, book ? -54 : -56); pen.restore(); if (!book && GUARDS[key].shiny) glitter(pen, 32, -32, 32, GUARDS[key].shiny, t); }
    }
    if (dealing === "gun" || dealing === "skins") { drawCrazy("boom", x + 6, 0, 1, pose ? 0.03 : 0, pen, dealing === "skins" ? skinOf({ gun: key }) : skinOf(me)); return; }
    if (dealing === "food") {
      const image = worldPicture("meal_" + key);
      if (image.naturalWidth) { pen.save(); pen.translate(34, -30 + Math.sin(t * 2.4) * 3); pen.scale(1.5, 1.5); draw(pen, image, -image.naturalWidth / 2, -image.naturalHeight / 2); pen.restore(); }
    }
  }
  let mirrored = 0;

  // A meal: its powers work at once, for minutes instead of seconds.
  function eatMeal(key) {
    const meal = MEALS[key];
    me.meal = { key, left: meal.lasts };
    meal.powers.forEach((kind) => { powers[kind] = Math.max(powers[kind], meal.lasts); full[kind] = Math.max(powers[kind], FRUITS[kind].lasts || 0); });
    if (meal.treat) treats[meal.treat] = meal.lasts;
    if (meal.heals && me.hp) me.hp = BATTLE.HP;
    me.act = 0.9;
    me.hold = key; // everybody sees you eat
    clearTimeout(eatMeal.done);
    eatMeal.done = setTimeout(() => { if (me.hold === key) me.hold = ""; }, 3500);
    play("win", 0.5); play("back", 0.6);
    battle.spray(me.x, me.y - 40, 40, [meal.colour, "#fff", "#ffd64a"], 220, "star");
    tip(meal.name + ": " + meal.how + "!");
  }

  $("to-wings").addEventListener("click", () => wingShop());
  $("to-sea").addEventListener("click", () => wingShop("sea"));
  function coin() {
    const dot = document.createElement("i");
    dot.className = "coin";
    return dot;
  }
  // Emotes and quick chat
  let emoteAt = -9;
  function emote(i) {
    if (clock - emoteAt < 0.7) return;
    emoteAt = clock;
    me.says = { i, left: 3.2 };
    play("nibble");
    if (online) Net.send({ k: "emote", i });
  }
  $("emote-list").replaceChildren(...EMOTES.map((what, i) => {
    const button = document.createElement("button");
    if (what.length > 3) { button.textContent = what; button.className = "words"; } else button.append(uiIcon(what));
    button.addEventListener("click", () => { panel(""); emote(i); });
    return button;
  }));

  const outdoors = (place) => place === "town" || place === "lake" || place === "zoo" || CITY.has(place) || FIELDS.has(place) || place === "hunt";
  const FIELDS = new Set(["farm", "crops"]);
  const peaceful = (place) => place === "zoo" || CITY.has(place) || FIELDS.has(place); // no fighting here
  const inClouds = (place) => place === "sky" || place === "dragons"; // the dragon world has two maps
  const rideable = (place) => outdoors(place) || inClouds(place);
  const driving = (p) => Boolean(p.ride && (p !== me || p.drive) && rideable(p.place));
  const flying = (p) => driving(p) && Boolean(RIDES[p.ride].flies); // over trees and houses
  const skyRide = (p) => p.ride === "skydragon" || p.ride === "skywhale";
  const onDragon = (p) => skyRide(p) && driving(p); // or on the whale
  function drive() {
    if (rounds.playing) return;
    if (me.fly) land();
    if (me.place === "zoo" && !busy() && (me.mount || canRide())) return hopOn();
    if (me.place === "zoo" && !me.ride && !busy()) return tip(beastNear() ? "Five hearts first, then you can ride." : "Get close to an animal first.");
    if (busy() || !rideable(me.place) || me.dead) return;
    if (!me.ride) return shop();
    me.drive = !me.drive;
    me.sit = -1;
    fishing.stop();
    vx = vy = 0;
    if (me.drive && RIDES[me.ride].flies) { field = [me.place, me.x, me.y]; play(me.ride === "skydragon" ? "roar" : me.ride === "skywhale" ? "whalesong" : RIDES[me.ride].aside ? "comet2" : "engine", 0.4); play("dash"); return; }
    play(me.drive ? (RIDES[me.ride].funky ? "horn_" + me.ride : me.ride === "unisteed" ? "whinny" : "engine") : "back", 0.8);
  }
  function honk() {
    me.act = 0.5;
    if (RIDES[me.ride].funky) play("horn_" + me.ride, 0.9); else if (skyRide(me)) play(me.ride === "skywhale" ? "whalesong" : "roar", 0.6); else if (RIDES[me.ride].aside) play(me.ride === "carpet" ? "comet2" : "whinny"); else play("honk" + (me.ride === "duck" ? "2" : me.ride === "scooter" ? "3" : ""));
    if (online) Net.send({ k: "honk" });
  }

  const pets = new Map(); // player id -> where their pet is
  const petRoom = (kind) => (PETS[kind].fire ? 88 : AURAS[kind] ? 78 : 56); // how far behind you it walks, so that it never covers you
  const playsRounds = (id) => rounds.on && me.place === "town" && rounds.member(id); // pets wait outside the ropes
  const petWall = (x, y) => { const { w, h } = WORLD.places[me.place]; return x < 20 || x > w - 20 || y < 78 || y > h - 6 || blocked(x, y, 7); };
  function stepPets(dt) {
    const all = [[myId, me], ...others];
    [...pets.keys()].forEach((id) => { if (!all.some(([other]) => other === id)) pets.delete(id); });
    all.forEach(([id, p]) => {
      if (!p.pet || p.place !== me.place || p.place === "arena" || playsRounds(id)) { pets.delete(id); return; }
      let pet = pets.get(id);
      if (!pet || pet.place !== p.place) { pet = { place: p.place, x: p.x - p.face * petRoom(p.pet), y: p.y + 1, face: p.face, trail: [], moving: false, joy: 0 }; pets.set(id, pet); }
      pet.kind = p.pet;
      pet.ride = driving(p);
      const g = !pet.ride && petFight.list.get(id); pet.lunge = 0;
      if (g && g.place === p.place && g.kind === p.pet) { Object.assign(pet, { x: g.x, y: g.y, face: g.face, moving: g.moving, lunge: g.lunge, trail: [] }); pet.joy = Math.max(0, pet.joy - dt); } else
      if (pet.ride) { pet.x = p.x; pet.y = p.y; pet.trail = []; pet.joy = Math.max(0, pet.joy - dt); } else { stepPet(pet, p, dt, petRoom(p.pet), 3, petWall); }
      const prize = p === me ? me.prize : p.prize;
      if (prize && !pet.glad) { pet.joy = 1.6; if (p === me) burst("heart", pet.x, pet.y - 26); }
      pet.glad = Boolean(prize);
    });
  }
  const petNear = () => { const pet = pets.get(myId); return pet && !pet.ride && Math.hypot(pet.x - me.x, pet.y - me.y) < petRoom(pet.kind) + 22; };
  function pat(id = myId) {
    const pet = pets.get(id);
    if (!pet) return;
    pet.joy = 1.2;
    burst("heart", pet.x, pet.y - 26);
    const [from, to] = PETS[pet.kind].call;
    beep(from, 0.09); beep(to, 0.12, 0.1);
    if (id !== myId) return;
    me.act = 0.4;
    if (online) Net.send({ k: "pat" });
  }
  const petLook = (kind) => (kind === "arcticfox" && !frosty() && season !== "spring" ? "arcticsummer" : kind); // its coat follows the seasons
  function foxfire(pen, x, y, colour, t) { // little flames circle a nine-tailed fox
    for (let i = 0; i < 3; i += 1) {
      const a = t * 1.5 + i * 2.094; const fx = x + Math.cos(a) * 34; const fy = y + Math.sin(a) * 11 + Math.sin(t * 3 + i) * 3; const k = 1 + Math.sin(t * 11 + i * 2) * 0.16;
      const light = pen.createRadialGradient(fx, fy, 1, fx, fy, 13); light.addColorStop(0, `rgba(${colour},.6)`); light.addColorStop(1, `rgba(${colour},0)`); pen.fillStyle = light; pen.fillRect(fx - 13, fy - 13, 26, 26);
      [[`rgb(${colour})`, 4.6], ["#fff", 2.3]].forEach(([ink, r]) => { pen.fillStyle = ink; pen.beginPath(); pen.arc(fx, fy, r, 0, 3.15); pen.lineTo(fx, fy - r * 2.4 * k); pen.fill(); });
    }
  }
  function breathOf(pet, much) { // slow and deep at rest, quick and small while it runs. It glides from one to the other
    if (pet.lungs === undefined) { pet.lungs = Math.random() * 6.3; pet.calm = 1; }
    pet.calm += ((pet.moving || pet.joy > 0 ? 0 : 1) - pet.calm) * Math.min(1, frameTime * 5); pet.lungs = (pet.lungs + frameTime * (9 - pet.calm * 6.2)) % 6.2832;
    return 1 + Math.sin(pet.lungs) * much * (0.35 + pet.calm * 0.65);
  }
  function drawPet(pet, owner, x = pet.x, y = pet.y) {
    const { floats, hops } = PETS[pet.kind];
    const still1 = calm.matches;
    const big = AURAS[petLook(pet.kind)]; const step = big ? (floats || pet.moving ? Math.floor(clock * (floats ? 6 : 8)) % 4 : 0) : floats ? Math.floor(clock * 5) % 2 : pet.moving ? Math.floor(clock * 9) % 2 : 0;
    const name = "pet_" + petLook(pet.kind) + (still1 ? 0 : step);
    const image = worldPicture(name);
    const [ax, ay] = WORLD.art[theme][name];
    const up = still1 ? floats || 0 : (floats ? floats + Math.sin(clock * 3) * 3 : 0) + (pet.joy > 0 ? Math.abs(Math.sin(clock * 11)) * 9 : hops && pet.moving ? Math.abs(Math.sin(clock * 14)) * 5 : 0);
    if (!pet.ride) { c.fillStyle = "rgba(45,27,62,.25)"; c.beginPath(); c.ellipse(Math.round(pet.x), Math.round(pet.y) - 1, big ? 21 : 12, big ? 5 : 3.5, 0, 0, 7); c.fill(); }
    if (pet.lunge > 0 && !still1) { const k = Math.sin(pet.lunge / 0.2 * Math.PI); x += pet.face * k * 12; y -= k * 12; } // jumps at a monster
    const puff = still1 ? 1 : breathOf(pet, big ? 0.028 : 0.042); // the chest goes up and down, the feet stay on the ground
    c.save();
    c.translate(Math.round(x), Math.round(y - up));
    if (big) { // on a vehicle it sits smaller, so that both of you fit
      const k = pet.ride ? 0.36 : 0.5; const w = Math.min(150, image.naturalWidth || 120); const h = image.naturalHeight || 110; const glow = (front) => { if (!pet.ride || front) drawAura(c, petLook(pet.kind), 0, Math.round(up), w, h, still1 ? 0.6 : clock, front); };
      c.scale(k, k); glow(false); c.save(); c.scale((pet.ride ? owner.face : pet.face) * (2 - puff), puff); const soft = c.imageSmoothingEnabled; c.imageSmoothingEnabled = puff !== 1 || (scale * k) % 1 > 0; c.imageSmoothingQuality = "high"; draw(c, image, -ax, -ay); c.imageSmoothingEnabled = soft; c.restore(); glow(true); c.restore(); return;
    }
    c.scale((pet.ride ? owner.face : pet.face) * (2 - puff), puff);
    draw(c, image, -ax, -ay);
    c.restore();
    if (PETS[pet.kind].shiny) glitter(c, Math.round(x), Math.round(y - up) - 22, 24, PETS[pet.kind].shiny, still1 ? 0.6 : clock);
  }

  function drawWhaleRider(p, hero, name, id) {
    const x = Math.round(p.x); const t = calm.matches ? 0 : clock + (p === me ? 0 : 0.7); const seat = Math.round(p.y - RIDES.skywhale.floats - RIDES.skywhale.up[0] - Math.sin(t * 2.2) * 5);
    c.fillStyle = "rgba(45,27,62,.22)"; c.beginPath(); c.ellipse(x, Math.round(p.y) - 2, 62, 10, 0, 0, 7); c.fill();
    if (p.wings) drawWings(c, p.wings, x, seat - 16, 1, clock);
    drawStarWhale(c, picture, x, seat, p.face, t, { tilt: calm.matches ? 0 : Math.sin(t * 2.2 + 1) * 0.04 - (p.moving ? 0.05 : 0) });
    const pet = pets.get(id); if (pet) drawPet(pet, p, x - p.face * 30, seat + 8);
    astride(c, hero, p.fit, x, seat + 3, p.face, !calm.matches && (clock + NAMES.indexOf(hero)) % 4 < 0.16);
    if (!calm.matches && Math.random() < frameTime * (p.moving ? 24 : 7)) mist(x - p.face * (30 + Math.random() * 50), seat + 20 + Math.random() * 34, pick(["#ffe27a", "#8fd0ff", "#ff9ad0", "#fff"]), "dot", 14);
    if (name) tag(p, name, x, seat - 52);
    speech(p, x, seat - 62);
  }
  function drawDragonRider(p, hero, name, id) {
    const x = Math.round(p.x);
    const t = calm.matches ? 0 : clock + (p === me ? 0 : 0.7);
    const seat = Math.round(p.y - RIDES.skydragon.floats - 14 - Math.sin(t * 2.6) * 4);
    c.fillStyle = "rgba(45,27,62,.22)";
    c.beginPath(); c.ellipse(x, Math.round(p.y) - 2, 74, 10, 0, 0, 7); c.fill();
    if (p.wings) drawWings(c, p.wings, x, seat - 16, 1, clock);
    const pet = pets.get(id);
    if (pet) drawPet(pet, p, x - p.face * 38, seat + 4);
    drawMountDragon(c, picture, x, seat, p.face, t);
    astride(c, hero, p.fit, x, seat + (calm.matches ? 0 : Math.round(Math.sin(-t * 5) * 2)), p.face, !calm.matches && (clock + NAMES.indexOf(hero)) % 4 < 0.16);
    if (!calm.matches && Math.random() < frameTime * (p.moving ? 22 : 5)) mist(x - p.face * (20 + Math.random() * 60), seat + 6 + Math.random() * 20, pick(["#ffe27a", "#8ffce0", "#ff9ad0", "#fff"]), "dot", 16);
    if (name) tag(p, name, x, seat - 52);
    speech(p, x, seat - 62);
  }

  // Limousines and everything with wings, a rotor or a balloon. They have one picture, from the side.
  function craftArt(pen, key, x, y, face, t, busy1, driver) { // y: where the wheels are
    const [ax, ay] = WORLD.art[theme]["ride_" + key + "s"];
    if (key === "carpet") { // it waves in the wind, one strip at a time
      const image = worldPicture("ride_carpets"); if (!image.naturalWidth) return driver();
      pen.save(); pen.translate(x, y); pen.scale(face, 1);
      for (let i = 0; i < image.naturalWidth; i += 4) draw(pen, image, i, 0, 4, image.naturalHeight, i - ax, Math.round(-ay + Math.sin(t * (busy1 ? 6 : 3) + i * 0.075) * (1 + Math.abs(i - ax) / 22)), 4, image.naturalHeight);
      pen.restore(); driver(); return;
    }
    const step1 = key === "unisteed" && busy1 && t ? 1 + (Math.floor(t * 7) % 2) : "s";
    const body = () => { pen.save(); pen.translate(x, y); pen.scale(face, 1); draw(pen, worldPicture("ride_" + key + step1), -ax, -ay); pen.restore(); };
    if (key === "balloon") {
      const hot = busy1 || Math.sin(t * 1.3) > 0.4; if (hot) { pen.fillStyle = "#ff8a2a"; pen.fillRect(x - 5, y - 74 - Math.abs(Math.sin(t * 22)) * 8, 10, 14); pen.fillStyle = "#fff2a0"; pen.fillRect(x - 2, y - 70 - Math.abs(Math.sin(t * 25)) * 4, 5, 10); }
      driver(); body(); return;
    }
    body(); driver();
    pen.save(); pen.translate(x, y); pen.scale(face, 1);
    if (key.endsWith("heli")) {
      pen.fillStyle = "#2d1b3e"; pen.fillRect(-29, -70, 5, 12);
      const half = busy1 ? 30 + Math.abs(Math.sin(t * 34)) * 44 : 72;
      pen.fillStyle = "rgba(255,255,255,.28)"; if (busy1) { pen.beginPath(); pen.ellipse(-26, -71, 76, 5, 0, 0, 7); pen.fill(); }
      pen.fillStyle = "#2d1b3e"; pen.fillRect(-26 - half, -73, half * 2, 5); pen.fillStyle = key === "goldheli" ? "#ffe27a" : "#dfe8f4"; pen.fillRect(-25 - half, -72, half * 2 - 2, 2);
      pen.translate(-85, -48); pen.rotate(busy1 ? t * 31 : 0.6); pen.fillStyle = "#2d1b3e"; pen.fillRect(-13, -2, 26, 4); pen.fillRect(-2, -13, 4, 26);
    }
    if (key === "plane") { const tall = busy1 ? 24 : 21; if (busy1) { pen.fillStyle = "rgba(255,255,255,.3)"; pen.beginPath(); pen.ellipse(66, -39, 5, 25, 0, 0, 7); pen.fill(); } const k = busy1 ? Math.abs(Math.cos(t * 37)) : 1; pen.fillStyle = "#2d1b3e"; pen.fillRect(64, -39 - tall * k, 4, tall * 2 * k); pen.fillStyle = "#ffd64a"; pen.fillRect(62, -43, 9, 8); }
    pen.restore();
  }
  const BOW = ["#ff5e78", "#ff9a3c", "#ffe45c", "#6fdc6a", "#5ab4ff", "#b07aff"];
  function rainbowTrail(p, x, y, face) { // a rainbow runs behind the unicorn
    const bow = p.bow ||= [];
    if (p.moving && !calm.matches) bow.push([x - face * 34, y - 34, clock]);
    while (bow.length && (clock - bow[0][2] > 0.75 || bow.length > 90 || Math.hypot(bow[0][0] - x, bow[0][1] - y) > 420)) bow.shift();
    for (let i = 1; i < bow.length; i += 1) {
      const [x0, y0, at] = bow[i - 1]; const [x1, y1] = bow[i]; c.globalAlpha = Math.max(0, 0.8 * (1 - (clock - at) / 0.75)); c.lineWidth = 4;
      BOW.forEach((ink, n) => { const up = n * 4 - 10; c.strokeStyle = ink; c.beginPath(); c.moveTo(x0, y0 + up); c.lineTo(x1, y1 + up); c.stroke(); });
    }
    c.globalAlpha = 1;
  }
  function drawCraft(p, hero, name, id) {
    const ride = RIDES[p.ride]; const t = calm.matches ? 0 : clock; const lift = (p.lift || 0) * (ride.high || 0);
    const x = Math.round(p.x); const y = Math.round(p.y - lift - (ride.flies ? Math.sin(t * 2.4 + x * 0.001) * 3 * (p.lift || 0) : p.moving && !calm.matches ? Math.abs(Math.sin(t * 17)) : 0)); const face = p.face;
    c.fillStyle = `rgba(45,27,62,${0.3 - (p.lift || 0) * 0.1})`; c.beginPath(); c.ellipse(x, Math.round(p.y) - 1, ride.wide * (1 - (p.lift || 0) * 0.25), 8, 0, 0, 7); c.fill();
    const top = y - ride.up[0]; const pet = pets.get(id);
    if (p.ride === "unisteed") rainbowTrail(p, x, y, face);
    if (p.ride === "carpet" && !calm.matches && Math.random() < frameTime * (p.moving ? 26 : 6)) mist(x - face * Math.random() * 60, y - 6 + Math.random() * 10, pick(["#ffd64a", "#fff2a0", "#ff9ad0", "#8fe0f0"]), "dot", 12);
    else if (ride.flies && p.moving && !calm.matches && Math.random() < frameTime * 16) mist(x - face * (ride.wide + 10), y - 34 + Math.random() * 10, "rgba(255,255,255,.75)", "puff", 6);
    c.save();
    if (ride.flies && p.moving && !calm.matches) { c.translate(x, y - 30); c.rotate(face * (p.ride === "balloon" ? -0.05 : 0.06) * (p.lift || 0)); c.translate(-x, -y + 30); }
    craftArt(c, p.ride, x, y, face, t, ride.flies || p.moving, () => { if (pet) drawPet(pet, p, x - face * (p.ride === "balloon" ? 15 : ride.back + (ride.aside && PETS[pet.kind].fire ? 36 : 24)), top + 4); if (ride.aside) return astride(c, hero, p.fit, x - ride.back * face, top, face, !calm.matches && (clock + NAMES.indexOf(hero)) % 4 < 0.16); figure(c, hero, [...p.fit.slice(0, 4), "", ...p.fit.slice(5)], calm.matches ? 0 : p.act > 0 ? 5 : (clock + NAMES.indexOf(hero)) % 4 < 0.16 ? 2 : 0, x - ride.back * face, top - 47, p.ride === "balloon" ? 60 : 47, face); });
    c.restore();
    if (name) tag(p, name, x, top - 54);
    speech(p, x, top - 64);
  }

  // Funky vehicles: every step of the road plays the next beat of their own tune.
  let beat = 0;
  function funkySound(kind) { beat = (beat + 1) % 64; play("drive", 0.8, kind, beat); }
  function drawFunky(p, hero, name, id) {
    const ride = RIDES[p.ride]; const t = calm.matches ? 0 : clock; const spin = p.ride === "teacup" && p.moving && t ? Math.floor(t * 9) % 4 : -1;
    const view = p.look || 0; const shown = spin < 0 ? view : [0, 1, 0, 2][spin]; const face = view ? 1 : p.face; const turn = spin < 0 ? face : spin === 2 ? -1 : 1;
    const hop = !p.moving || !t ? 0 : ["pumpkin", "cupcake"].includes(p.ride) ? Math.abs(Math.sin(t * 9)) * 7 : ride.floats ? 0 : Math.abs(Math.sin(t * 17)) * 1.5;
    const x = Math.round(p.x); const y = Math.round(p.y - hop - (ride.floats ? ride.floats + Math.sin(t * 3) * 3 : 0));
    c.fillStyle = "rgba(45,27,62,.28)"; c.beginPath(); c.ellipse(x, Math.round(p.y) - 2, view ? Math.min(38, ride.wide) : ride.wide, 7, 0, 0, 7); c.fill();
    if (ride.glow) {
      const colour = p.ride === "disco" ? `hsla(${(t * 90) % 360},100%,70%,` : p.ride === "xmastree" ? "rgba(255,226,130," : p.ride === "warboat" ? "rgba(110,190,255," : p.ride === "starthrone" ? `hsla(${40 + Math.sin(t * 1.4) * 40},100%,70%,` : "rgba(255,170,60,"; const far = ride.glow * 0.62;
      const light = c.createRadialGradient(x, y - 26, 8, x, y - 26, far); light.addColorStop(0, colour + (0.4 + Math.sin(t * 4) * 0.08) + ")"); light.addColorStop(1, colour + "0)"); c.fillStyle = light; c.fillRect(x - far, y - 26 - far, far * 2, far * 2);
    }
    const art = "ride_" + p.ride + "sfb"[shown]; const [ax, ay] = WORLD.art[theme][art]; const edge = y - ride.rim[view]; const seat = x - (view ? 0 : ride.back * face);
    if (p.wings) drawWings(c, p.wings, seat, edge - 6, 1, clock);
    c.save(); c.translate(x, y); if (hop > 2) c.scale(1 - hop * 0.006, 1 + hop * 0.008); c.rotate(p.moving && t ? Math.sin(t * 8) * 0.035 : 0); c.scale(turn, 1); draw(c, worldPicture(art), -ax, -ay); c.restore();
    c.save(); c.beginPath(); c.rect(x - 90, edge - 160, 180, 160); c.ellipse(seat, edge, ride.hole, view === 2 && p.ride === "loo" ? 0.1 : 4, 0, 0, Math.PI); c.clip(); // you sit inside
    const pose = calm.matches ? 0 : p.act > 0 ? 5 : (clock + NAMES.indexOf(hero)) % 4 < 0.16 ? 2 : 0; const pet = pets.get(id); const wide = ride.hole > 28;
    if (pet && wide) drawPet(pet, p, seat - face * 23, edge + 5);
    figure(c, hero, [...p.fit.slice(0, 4), "", ...p.fit.slice(5)], pose, seat + (pet && wide ? face * 7 : 0), edge - 36, 47, p.face); c.restore();
    if (pet && !wide) drawPet(pet, p, seat - face * (ride.hole + 7), edge + 5);
    if (p.ride === "xmastree" && t) for (let i = 0; i < 9; i += 1) { const on = Math.sin(t * 5 + i * 2.1); if (on < 0.1) continue; c.fillStyle = `rgba(255,250,200,${on})`; const lx = x + Math.sin(i * 2.4) * (14 + i * 2.4); const ly = y - 40 + i * 3.4; c.fillRect(lx - 3, ly - 0.7, 6, 1.4); c.fillRect(lx - 0.7, ly - 3, 1.4, 6); }
    if (p.ride === "disco" && t) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i += 1) { const a = t * 1.3 + i * 1.047; const lx = x + Math.cos(a) * 74; const ly = p.y + Math.sin(a) * 22; c.fillStyle = `hsla(${(i * 60 + t * 80) % 360},100%,65%,.55)`; c.beginPath(); c.ellipse(lx, ly, 10, 4, 0, 0, 7); c.fill(); } c.restore(); }
    if (t && Math.random() < frameTime * (p.moving ? 16 : 3)) { const steam = ride.trail[0] === "puff"; mist(steam ? x + (Math.random() - 0.5) * 40 : x - face * (view ? 0 : ride.wide * 0.8) + (Math.random() - 0.5) * 20, steam ? edge : y - 6 - Math.random() * 22, pick(ride.trail.slice(1)), ride.trail[0], steam ? 14 : 8); }
    if (name) tag(p, name, x, edge - 44);
    speech(p, x, edge - 54);
  }

  // Someone in a vehicle: the pet on the back, then the driver in the seat.
  function drawDriver(p, hero, name, id) {
    if (p.ride === "skydragon") return drawDragonRider(p, hero, name, id);
    if (p.ride === "skywhale") return drawWhaleRider(p, hero, name, id);
    if (RIDES[p.ride].craft) return drawCraft(p, hero, name, id);
    if (RIDES[p.ride].funky) return drawFunky(p, hero, name, id);
    const ride = RIDES[p.ride];
    const view = p.look || 0;
    const x = Math.round(p.x);
    const float = ride.floats ? ride.floats + (calm.matches ? 0 : Math.sin(clock * 3) * 2) : 0;
    const y = Math.round(p.y - float - (p.moving && !calm.matches && !ride.floats ? Math.abs(Math.sin(clock * 17)) * 1.3 : 0));
    const art = "ride_" + p.ride + "sfb"[view];
    const [ax, ay] = WORLD.art[theme][art];
    const face = view ? 1 : p.face;
    c.fillStyle = "rgba(45,27,62,.28)";
    c.beginPath(); c.ellipse(x, Math.round(p.y) - 2, view && !ride.floats ? 32 : ride.wide, 7, 0, 0, 7); c.fill();
    const body = () => { c.save(); c.translate(x, y); c.scale(face, 1); draw(c, worldPicture(art), -ax, -ay); c.restore(); };
    const top = y - ride.up[view];
    const pose = calm.matches ? 0 : p.act > 0 ? 5 : (clock + NAMES.indexOf(hero)) % 4 < 0.16 ? 2 : 0;
    const fit = [...p.fit.slice(0, 4), "", ...p.fit.slice(5)];
    const pet = pets.get(id);
    if (p.wings) drawWings(c, p.wings, x - (ride.over ? ride.back : view ? 0 : ride.back) * face, top - (ride.over ? 30 : 16), 1, clock);
    if (ride.over) { // standing on it
      const rider = () => figure(c, hero, fit, pose, x - ride.back * face, top - 65, FRAME, p.face);
      if (view === 2) { body(); rider(); } else { rider(); body(); }
      if (pet) drawPet(pet, p, x - face * 30, y - 2);
    } else {
      body();
      if (pet) drawPet(pet, p, view ? x + 20 : x - face * (ride.back + 27), top + 3);
      figure(c, hero, fit, pose, x - (view ? 0 : ride.back) * face, top - 47, 47, p.face);
      if (ride.floats) {
        c.fillStyle = "rgba(190,240,255,.24)"; c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(x, top, 29, 52, 0, Math.PI, 0); c.fill(); c.stroke();
      }
    }
    if (p.moving && !calm.matches && Math.random() < frameTime * 14) {
      if (ride.floats) mist(x + (Math.random() - 0.5) * 40, p.y - 4, pick(["#8fe0f0", "#ffd64a"]), "ring", 8);
      else mist(x - face * (view ? 0 : ride.wide), p.y - 4, frosty() ? "rgba(255,255,255,.7)" : "rgba(236,214,176,.6)", "puff", -8);
    }
    if (name) tag(p, name, x, top - (ride.over ? 70 : 54));
    speech(p, x, top - (ride.over ? 80 : 64));
  }

  // The bubble over someone who sent an emote.
  let bright = []; // refined weapons shine
  let bubbles = []; // drawn last, so the night never dims them
  function speech(p, x, y) { if (p.says) bubbles.push([p, x, y]); }
  function drawSpeech(p, x, y) {
    const what = EMOTES[p.says.i];
    const words = what.length > 3;
    const pop = calm.matches ? 1 : Math.min(1, (3.2 - p.says.left) * 7);
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(pop, pop);
    c.font = "10px Havoc, sans-serif";
    c.textAlign = "center";
    const half = words ? c.measureText(what).width / 2 + 9 : 18;
    const tall = words ? 20 : 30;
    c.fillStyle = "#2d1b3e";
    c.beginPath(); c.roundRect(-half - 2, -tall - 6, half * 2 + 4, tall + 4, 9); c.moveTo(-6, -3); c.lineTo(6, -3); c.lineTo(0, 5); c.fill();
    c.fillStyle = "#fff";
    c.beginPath(); c.roundRect(-half, -tall - 4, half * 2, tall, 7); c.fill();
    c.fillStyle = "#2d1b3e";
    if (words) c.fillText(what, 0, -11); else draw(c, picture("ui/" + what), -13, -32);
    c.restore();
  }
  function drawGains(dt) {
    gains = gains.filter((g) => (g.life -= dt) > 0);
    gains.forEach((g, i) => {
      c.globalAlpha = Math.min(1, g.life * 2);
      c.font = "15px Havoc, sans-serif";
      c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "#2d1b3e"; c.lineJoin = "round";
      const x = Math.round(me.x) + 34;
      const y = Math.round(me.y) - 44 - (1.6 - g.life) * 22 - (gains.length - 1 - i) * 14;
      c.strokeText(g.text, x, y); c.fillStyle = "#ffd64a"; c.fillText(g.text, x, y);
    });
    c.globalAlpha = 1;
  }

  // ---------- decorating ----------
  let fixing = false;
  let held = -1; // the piece you picked
  let drag = null;
  const stock = (() => { try { return JSON.parse(store("stock") || "{}") || {}; } catch (e) { return {}; } })(); // furniture you own but have not put out
  Object.keys(stock).forEach((name) => { if (!Object.hasOwn(DECOR.items, name) || !(stock[name] > 0)) delete stock[name]; });
  const myRoom = () => (homeOf(me.place) !== "" && homeOf(me.place) === heroes[myId]) || Manor.isMine();
  const inManor = () => Manor.here() >= 0;
  const room = () => WORLD.places[me.place];
  function fix(on) {
    if (on && (busy() || !myRoom())) return;
    fixing = on;
    held = -1;
    drag = null;
    me.sit = -1;
    me.moving = false;
    keys.clear();
    dropStick();
    hush();
    $("build-bar").hidden = !on; $("build-paint").hidden = !inManor(); $("hues").hidden = true;
    document.body.classList.toggle("fixing", on);
    if (on) tip("Drag furniture to move it.");
  }
  function saveRoom() {
    if (inManor()) { store("stock", JSON.stringify(stock)); return Manor.save(); }
    const hero = heroes[myId];
    const decor = {};
    Object.keys(WORLD.places).filter((place) => place.startsWith(hero + "_")).forEach((place) => { decor[place.split("_")[1]] = DECOR.layout(place); });
    store("decor-" + hero, JSON.stringify(decor));
    store("stock", JSON.stringify(stock));
    change(hero, { decor });
  }
  // Used here and when a friend changes a home. Everyone in that home stands up.
  function furnish(hero) {
    DECOR.apply(hero, homes[hero].decor);
    if (homeOf(me.place) === hero) { me.sit = -1; target = null; build(); }
    others.forEach((p) => { if (homeOf(p.place) === hero) p.sit = -1; });
  }
  const settled = (item) => DECOR.fits(me.place, item, room().props);
  // The piece under a point: what is in front wins, and rugs come last.
  function pieceAt(x, y) {
    let found = -1;
    room().props.forEach(([name, px, py], i) => {
      const [ax, ay] = WORLD.art[theme][name];
      const image = worldPicture(name);
      if (x < px - ax || x > px - ax + image.naturalWidth || y < py - ay || y > py - ay + image.naturalHeight) return;
      const rank = (item) => (DECOR.flat(item[0]) ? -1 : item[2]);
      if (found < 0 || rank(room().props[i]) > rank(room().props[found])) found = i;
    });
    return found;
  }
  function shift(dx, dy) { // with the arrow keys
    const item = room().props[held];
    if (!item) return;
    const old = [item[1], item[2]];
    item[1] += dx; item[2] += dy;
    if (!settled(item)) { [item[1], item[2]] = old; return play("nibble"); }
    saveRoom();
  }
  function addPiece() {
    $("hues").hidden = true; const grand = inManor(); const priceOf = (name) => (MANORWARE[name] ? MANORWARE[name][3] : DECOR.price(name));
    const names1 = [...Object.keys(stock), ...(grand ? Object.keys(MANORWARE) : []), ...DECOR.sold].filter((name, i, all) => all.indexOf(name) === i && (grand || !MANORWARE[name]));
    const NICE = { hifi: "record player", goldpalm: "golden palm", flowerstand: "flower vase", floorlamp: "golden lamp", candelabra: "candles", goldcat: "golden cat", glasstable: "glass table", tank: "big aquarium", royaltub: "hot tub", grandpiano: "grand piano", royalbed: "royal pet bed", partycake: "party cake", balloonbunch: "balloons", mirrorball: "disco ball", catwalk: "show stage", giftbox: "present" };
    const title = (name) => { if (NICE[name]) return NICE[name][0].toUpperCase() + NICE[name].slice(1); if (name.startsWith("manorsofa")) return "Royal sofa"; const plain = name.replace(/_(pip|mochi|boulder|tock|miso|comet|berry|teal|coat)$/, "").replace("_", " ").replace("petbed", "pet bed"); return plain[0].toUpperCase() + plain.slice(1); };
    fixing = false; // the picker needs the keys for a moment
    chooser("Furniture", names1.map((name) => ({
      key: name, label: title(name), how: title(name) + (stock[name] ? ": yours, in storage (" + stock[name] + ")" : ": " + priceOf(name).toLocaleString("en") + " coins"),
      draw(thumb) { thumb.style.background = `url(art/world/${theme}/${name}.png) center / contain no-repeat`; thumb.classList.toggle("yours", Boolean(stock[name])); },
    })), names1[0], (name) => {
      if (room().props.length >= (grand ? 60 : 40)) return tip("This room is full.");
      const { w, h } = room();
      const spots = [];
      for (let y = 120; y < h - 10; y += 14) for (let x = 40; x < w - 30; x += 16) spots.push([x, y]);
      spots.sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.y) - Math.hypot(b[0] - me.x, b[1] - me.y));
      if (grand) { const crowd = (x, y) => Math.abs(Math.hypot(x - me.x, y - me.y) - 80) + room().props.reduce((sum, p) => sum + 2 * Math.max(0, (DECOR.items[name][0] + p[3]) / 2 + 12 - Math.abs(p[1] - x)) * Math.max(0, 1 - Math.abs(p[2] - y) / 90), 0); const far = new Map(spots.map((s) => [s, crowd(...s)])); spots.sort((a, b) => far.get(a) - far.get(b)); } // beside you, not in a pile
      const spot = spots.find(([x, y]) => DECOR.fits(me.place, [name, x, y], room().props));
      if (!spot) return tip("There is no space for that here.");
      if (stock[name]) { stock[name] -= 1; if (!stock[name]) delete stock[name]; } else if (!because("homes", () => pay(priceOf(name)))) return;
      room().props.push([name, ...spot, ...DECOR.items[name]]);
      held = room().props.length - 1;
      saveRoom();
      held = room().props.length - 1;
    }, () => { fixing = true; });
  }
  function storePiece() {
    const item = room().props[held];
    if (!item) return tip("Tap a piece of furniture first.");
    stock[item[0]] = (stock[item[0]] || 0) + 1;
    room().props.splice(held, 1);
    held = -1;
    play("back");
    saveRoom();
    tip("Put in storage.");
  }
  const onFloor = (event) => { const box = canvas.getBoundingClientRect(); return [(event.clientX - box.left) * canvas.width / box.width / scale + cam.x, (event.clientY - box.top) * canvas.height / box.height / scale + cam.y]; };
  function fixDown(event) {
    const [x, y] = onFloor(event);
    held = pieceAt(x, y);
    const item = room().props[held];
    drag = item ? { id: event.pointerId, dx: item[1] - x, dy: item[2] - y, from: [item[1], item[2]] } : null;
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
  }
  function fixMove(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const [x, y] = onFloor(event);
    const item = room().props[held];
    item[1] = Math.round(Math.max(6, Math.min(room().w - 6, x + drag.dx)));
    item[2] = Math.round(Math.max(80, Math.min(room().h - 6, y + drag.dy)));
  }
  function fixUp(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const item = room().props[held];
    const { from } = drag;
    drag = null;
    if (item[1] === from[0] && item[2] === from[1]) return;
    if (!settled(item)) { [item[1], item[2]] = from; play("nibble"); return tip("It doesn't fit there."); }
    play("tock1", 0.4);
    const keep = held;
    saveRoom();
    held = keep;
  }
  function drawFixing() {
    const item = room().props[held];
    if (!item) return;
    const [ax, ay] = WORLD.art[theme][item[0]];
    const image = worldPicture(item[0]);
    c.strokeStyle = settled(item) ? "#8fe36a" : "#ff5e78";
    c.lineWidth = 2;
    c.setLineDash([5, 3]);
    c.strokeRect(item[1] - ax - 3, item[2] - ay - 3, image.naturalWidth + 6, image.naturalHeight + 6);
    c.setLineDash([]);
  }

  // ---------- monsters and the potion ----------
  let potions = Math.min(POTION.most, whole(store("potions")));
  let arrived = 0;
  let mobsSent = 0;
  me.might = 0; // seconds of the potion left
  const sure = (p) => p.might > 0 || p.crazy === "boom"; // the potion or Red Thunder: one hit is enough
  const mighty = (id) => sure(id === myId ? me : others.get(id) || {});
  const onFoot = () => !me.fly && !rounds.playing && !peaceful(me.place) && outdoors(me.place) && !me.dead && !driving(me) && !fishing.line && me.sit < 0;
  const neighbours = () => [...others].filter(([id, p]) => p.place === me.place && heroes[id]).map(([id, p]) => { p.id = id; if (!p.cd) battle.fighter(p); return p; });
  // The first player by id looks after the monsters. Someone who just came in watches for a moment first.
  function mobKeeper() {
    const all = [[myId, arrived], ...neighbours().map((p) => [p.id, p.since || 0])];
    const old = all.filter(([, since]) => clock - since > 1.5);
    return (old.length ? old : all).map(([id]) => id).sort()[0];
  }
  let danger = DANGER.cap(Number(store("danger")));
  const ONEHIT = 1e9; // the potion
  const mobs = makeMobs({
    danger: () => danger,
    blocked: (x, y) => blocked(x, y),
    place: () => WORLD.places[me.place],
    theme: () => theme,
    night: () => SKY.now().night,
    doom: () => season === "doom", woods: () => me.place === "hunt",
    keeps: () => mobKeeper() === myId,
    people: () => [...(me.dead || rounds.playing ? [] : [Object.assign(Object.create(me), { id: myId, away: !onFoot() || busy(), quick: me.moving && (running || driving(me)) })]), ...neighbours().filter((p) => !p.dead && !(rounds.on && rounds.member(p.id)))],
    rush: () => me.might > 0 || neighbours().some((p) => p.might),
    bite(p, m) { if (p.id === myId) bitten(m); else Net.send({ k: "bite", to: p.id, id: m.id }); },
    won(m, ids) {
      const potion = Math.random() < POTION.drop * (m.chief ? 3 : 1);
      const coins1 = MOBS[m.kind].coins || [1, 1];
      const many = Math.round((coins1[0] + Math.random() * (coins1[1] - coins1[0])) * mobPay(m));
      if (online) Net.send({ k: "mobko", id: m.id, by: ids, many, potion });
      beaten(m, ids, many, potion);
    },
  });
  // Everyone who helped gets the full reward.
  function beaten(m, ids, many, potion) {
    battle.spray(m.x, m.y - 14, 34, ["#ffd64a", "#fff0a0", "#fff", "#e0a030"], 240, "star");
    battle.impact(m);
    play("pop", near(m.x, m.y));
    if (!ids.includes(myId)) return;
    Goals.add("mobs");
    if (MOBS[m.kind].wild) Hunt.add(m); else earn(Math.round(many * (me.fit[0] === "gourdcloak" ? 1.5 : 1) * (1 + Refine.bonus("jewel"))), true, false);
    if (me.fit[0] === "doomplate") me.hp = Math.min(BATTLE.HP, me.hp + 12);
    gainXp(Math.min(3000, 10 + m.max * 0.45));
    if (m.chief) { const some = Math.ceil(m.tier / 3); gems += some; store("gems", gems); gains.push({ text: "+" + some + (some > 1 ? " gems" : " gem"), life: 1.6 }); play("treasure", 0.5); }
    if (potion && potions < POTION.most) { potions += 1; store("potions", potions); tip("It dropped an invincible potion!"); play("win", 0.4); }
    const pet = pets.get(myId);
    if (pet) pet.joy = 1;
  }
  function wildHit(to, damage, kx, ky, slow) { // something I did
    if (!outdoors(me.place)) return;
    if (to.boss) return hitBoss(to, damage, true);
    if (to.mob) return hitMob(to, damage, kx, ky, slow, true);
    if (!to.mob) { if (me.might > 0 && online) Net.send({ k: "hurt", to: idOf(to), d: damage, kx, ky, slow }); return; }
  }
  // Your level, and what you won from a boss, make you hit harder. Only here, never in the arena.
  function power(damage) {
    return damage * LEVELS.hits(levelNow()) * (1 + Refine.bonus("weapon")) * (1 + Perks.sum("hit")) * (me.fit[0] === "sunmane" ? 1.25 : 1) * (me.fit[0] === "doomplate" ? 1.15 : 1) * ({ sunflare: 1.4, glacierhammer: 1.15, plaguesaw: 1.5 }[me.fit[4]] || (GEMARMS[me.fit[4]] || CROWNARMS[me.fit[4]] || { hits: 1 }).hits);
  }
  function hitMob(to, damage, kx, ky, slow, byMe) {
    if (!damage && !slow) return;
    const strong = Math.min(400, power(damage));
    const arm = byMe && damage ? me.fit[4] : "";
    if (arm === "bloomblade") me.hp = Math.min(BATTLE.HP, me.hp + 2);
    if (byMe && damage && treated("bat")) me.hp = Math.min(BATTLE.HP, me.hp + TREAT.bat);
    if (arm === "glacierhammer") slow = Math.max(slow || 0, 1.6);
    if (byMe && damage && treated("frost")) slow = Math.max(slow || 0, TREAT.frost);
    sendHit(to, byMe && sure(me) && damage ? ONEHIT : strong, kx, ky, slow);
    if (arm === "gourdscythe") mobs.list.filter((o) => o !== to && Math.hypot(o.x - to.x, o.y - to.y) < 95).slice(0, 3).forEach((o) => sendHit(o, strong * 0.5, 0, 0, 0));
  }
  function sendHit(to, strong, kx, ky, slow) {
    const seen = Math.min(999, strong);
    if (mobKeeper() === myId) { showHit(to, seen); play("hit", near(to.x, to.y)); mobs.hurt(to, myId, strong, kx, ky, slow); } else {
      if (strong) { showHit(to, seen); play("hit", near(to.x, to.y)); to.own = (to.own || 0) + strong; } // you see your own number at once
      Net.send({ k: "mob", id: to.id, d: Math.min(400, strong), kx, ky, slow });
    }
  }
  function hitBoss(to, damage, byMe) {
    if (!damage) return;
    const strong = Math.round(power(damage) * 10) / 10;
    const potion = byMe && sure(me); // one hit is enough, also for a boss
    if (byMe && me.fit[4] === "bloomblade") me.hp = Math.min(BATTLE.HP, me.hp + 2);
    if (byMe && treated("bat")) me.hp = Math.min(BATTLE.HP, me.hp + TREAT.bat);
    showHit({ x: to.x + (Math.random() - 0.5) * 80, y: to.y - 40 - Math.random() * 40 }, potion ? 999 : strong);
    play("hit", near(to.x, to.y));
    Boss.hit(strong, myId, potion);
  }
  function bitten(m) {
    if (!onFoot() || busy() || Math.hypot(m.x - me.x, m.y - me.y) > 80) return;
    const far = Math.hypot(me.x - m.x, me.y - m.y) || 1;
    strike(MOBS[m.kind].bite * DANGER.bite(m.tier) * (m.chief ? 1.3 : 1), (me.x - m.x) / far * 150, (me.y - m.y) / far * 150, 0, "");
  }
  function strike(damage, kx, ky, slow, by) { // something hits me on an open map
    if (powered("nut") && damage < 500) damage *= FRUITS.nut.softer;
    if (powered("peach")) kx = ky = 0;
    if (me.fit[0] === "frostplate" && damage < 500) damage *= 0.65;
    if (damage < 500) damage *= (1 - Refine.bonus("outfit")) * (1 - Perks.sum("tough"));
    const got = battle.hurt(me, damage, kx, ky, slow);
    if (!got) return;
    showHit(me, damage);
    jolt = Math.max(jolt, 0.2);
    play("hurt");
    if (got !== "ko") return;
    me.drive = false;
    me.sit = -1;
    fishing.stop();
    me.back = 3;
    play("ko");
    tip(by ? nameOf(by) + " knocked you out!" : "Ouch! Take a little rest.");
    if (by) Net.send({ k: "down", by });
  }
  const wildFoes = () => [...mobs.list, ...(Boss.foe ? [Boss.foe] : []), ...(me.might > 0 ? neighbours().filter((p) => !(rounds.on && rounds.member(p.id))) : [])];
  const foeWithin = (far) => onFoot() && battle.nearest(me, wildFoes(), far);
  const shotRange = () => Math.max(115, (battle.armOf(me) || { range: 0 }).range); // shooters may start from further away
  const wantsAttack = () => onFoot() && Boolean(foeWithin(64) || (!target && foeWithin(shotRange())) || (!target && me.might > 0 && !canFish()));
  function wildAct(slot) {
    if (!me.cd || !onFoot() || busy() || sayOpen) return;
    if (battle.use(me, heroes[myId], slot, [me, ...wildFoes()])) { me.shield = me.might > 0 ? 0.3 : 0; me.prize = null; }
  }
  function drink() {
    if (rounds.playing) return tip("No potions during the rounds. Play fair!");
    if (me.place === "zoo" || FIELDS.has(me.place)) return tip("Not here, please. The animals like it quiet.");
    if (peaceful(me.place)) return tip("No fighting here. Everybody is shopping!");
    if (busy() || me.dead || !(outdoors(me.place) || me.place === "arena") || watching(myId)) return;
    if (me.might > 0) return tip("It is still working!");
    if (!potions) return me.place === "arena" ? tip("No potions left. The shop has more.") : shop();
    potions -= 1;
    store("potions", potions);
    me.might = POTION.lasts;
    play("back"); play("win", 0.6);
    battle.spray(me.x, me.y - 30, 40, ["#ffd64a", "#fff", "#ff8ad0"], 240, "star");
    if (me.place !== "arena") tip("Invincible! One hit is enough. Go, go, go!");
  }
  function wildStep(dt) {
    if (!me.cd) battle.fighter(me);
    if (me.dead && (me.back -= dt) <= 0) { battle.fighter(me); me.shield = 3; play("back"); }
    if (me.fit[0] === "blossomguard" && !me.dead) me.hp = Math.min(BATTLE.HP, me.hp + 4 * dt);
    if (!me.dead && me.hp > 0 && me.hp < BATTLE.HP) me.hp = Math.min(BATTLE.HP, me.hp + Perks.sum("mend") * dt);
    battle.care(me, dt, 8);
    neighbours().forEach((p) => { p.shield = Math.max(0, p.shield - dt); });
    if (!peaceful(me.place)) mobs.step(dt);
    const all = [me, ...neighbours(), ...mobs.list, ...(Boss.foe ? [Boss.foe] : [])];
    const ready = Boolean(foeWithin(Math.max(190, shotRange()))) || (me.might > 0 && onFoot());
    me.wild = me.dead || (onFoot() && !me.prize && (ready || me.swing > 0 || me.hp < BATTLE.HP));
    if (attacking && (freeFire ? onFoot() : wantsAttack())) wildAct(0);
    battle.step(dt, all);
    showSkills(ready);
    if (ready) skillHud(false);
    popups = popups.filter((p) => (p.life -= dt) > 0);
    popups.forEach((p) => { p.y -= 34 * dt; });
    jolt = Math.max(0, jolt - dt);
    if (online && clock - mobsSent > 0.11 && !peaceful(me.place) && neighbours().length && mobKeeper() === myId) { mobsSent = clock; Net.send({ k: "mobs", place: me.place, list: mobs.share() }); }
  }
  function mightStep(dt) {
    if (me.might > 0) {
      me.might = Math.max(0, me.might - dt);
      if (me.cd && !me.dead) me.shield = Math.max(me.shield, 0.3);
      if (!me.might) { play("back", 0.6); tip("The potion has worn off."); }
    }
    const button = $("potion");
    const show = !rounds.playing && !peaceful(me.place) && !fishing.line && (outdoors(me.place) || me.place === "arena") && (potions > 0 || me.might > 0);
    if (button.hidden === show) button.hidden = !show;
    const words = me.might > 0 ? String(Math.ceil(me.might)) : String(potions);
    if (button.lastChild.textContent !== words) button.lastChild.textContent = words;
    button.classList.toggle("on", me.might > 0);
    button.style.setProperty("--wait", (me.might > 0 ? (1 - me.might / POTION.lasts) * 360 : 0).toFixed(0) + "deg");
  }
  function wildMessage(data, from) {
    if (typeof data.k === "string" && data.k.startsWith("boss") && heroes[from]) Boss.receive(data, from);
    const foe = others.get(from);
    if (!outdoors(me.place) || !foe || foe.place !== me.place || !heroes[from]) return;
    const cap = (v, top) => Math.max(-top, Math.min(top, Number(v) || 0));
    if (!foe.cd) battle.fighter(foe);
    if (data.k === "cast" && [0, 1, 2].includes(data.s) && [data.dx, data.dy, data.tx, data.ty].every(Number.isFinite)) battle.launch(foe, heroes[from], data.s, foe.x, foe.y, data.dx, data.dy, data.tx, data.ty, false);
    if (data.k === "mobs" && data.place === me.place && mobKeeper() !== myId) mobs.read(data.list, (m, damage) => { const others1 = damage - (m.own || 0); m.own = Math.max(0, (m.own || 0) - damage); if (others1 >= 1) { showHit(m, others1); play("hit", near(m.x, m.y)); } });
    if (data.k === "mob" && mobKeeper() === myId) {
      const m = mobs.list.find((o) => o.id === data.id);
      const damage = Math.max(0, cap(data.d, 400));
      if (m) { const strong = sure(foe) && damage ? ONEHIT : damage; showHit(m, Math.min(999, strong)); mobs.hurt(m, from, strong, cap(data.kx, 400), cap(data.ky, 400), Math.max(0, cap(data.slow, 2))); }
    }
    if (data.k === "mobko" && Array.isArray(data.by)) {
      const m = mobs.drop(data.id);
      if (m) beaten(m, data.by, Math.max(1, Math.min(Math.ceil((MOBS[m.kind].coins || [1, 1])[1] * mobPay(m)), Math.round(Number(data.many)) || 1)), data.potion === true);
    }
    if (data.k === "bite" && data.to === myId) { const m = mobs.list.find((o) => o.id === data.id); if (m) bitten(m); }
    if (data.k === "hurt" && data.to === myId && foe.might && !rounds.playing && !busy() && data.d > 0) strike(999, cap(data.kx, 400), cap(data.ky, 400), 0, from);
    if (data.k === "down") {
      battle.fall(foe);
      if (data.by === myId) cheer();
      else if (heroes[data.by]) tip(nameOf(data.by) + " beat " + nameOf(from));
    }
  }
  function drawMob(m) {
    const { floats } = MOBS[m.kind];
    const still1 = calm.matches;
    const beat = m.moving && !still1 ? Math.abs(Math.sin((clock + m.id % 7) * 7)) : 0;
    const { wild, tall = 0 } = MOBS[m.kind];
    const name = (wild ? "hunt/" : "mob_") + m.kind + (!still1 && Math.floor((clock + m.id % 5) * (m.moving ? 7 : 2.5)) % 2);
    const image = wild ? picture(name) : worldPicture(name);
    const [ax, ay] = wild ? [Math.round(image.naturalWidth / 2), image.naturalHeight - 2] : WORLD.art[theme][name];
    const x = Math.round(m.x);
    const y = Math.round(m.y);
    const size = Math.min(1, m.age * 4) * (m.chief ? 1.4 : 1) * (1 + (m.tier - 1) * 0.012);
    if (m.tier > 3 || m.chief) { // the stronger, the hotter it glows
      const shine = c.createRadialGradient(x, y - 14, 0, x, y - 14, 1 + 34 * size); const tint = m.chief ? "255,214,80" : m.tier > 8 ? "214,90,255" : m.tier > 6 ? "255,70,90" : "255,150,60";
      shine.addColorStop(0, "rgba(" + tint + "," + (0.55 + (still1 ? 0 : Math.sin(clock * 4 + m.id) * 0.12)) + ")"); shine.addColorStop(1, "rgba(" + tint + ",0)");
      c.fillStyle = shine; c.fillRect(x - 50, y - 64, 100, 100);
    }
    if (m.kind === "stag" && image.naturalWidth) { c.fillStyle = "rgba(255,226,110,.28)"; c.beginPath(); c.arc(x, y - 44, 52 + (still1 ? 0 : Math.sin(clock * 4) * 5), 0, 7); c.fill(); }
    c.fillStyle = "rgba(45,27,62,.28)"; c.beginPath(); c.ellipse(x, y - 1, (wild ? ax * 0.62 : tall ? 21 : 15) * size, (tall ? 6 : 4.5) * size, 0, 0, 7); c.fill();
    c.save();
    c.translate(x, y - Math.round((floats ? floats + (still1 ? 0 : Math.sin(clock * 3 + m.id) * 3) : 0) + beat * 7));
    const crouch = m.wind > 0 ? 0.78 : 1;
    c.scale(m.face * size * (2 - crouch), size * crouch);
    draw(c, image, -ax, -ay);
    if (m.flash > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = Math.min(1, m.flash / 0.18); draw(c, image, -ax, -ay); }
    c.restore();
    if (m.chief) { const crown = picture("ui/crown"); const top = y - (tall ? 44 + tall : 40) * size - (floats || 0) - beat * 7; if (crown.naturalWidth) c.drawImage(crown, x - 13, Math.round(top - 14), 26, 26); }
    if (m.wind > 0) { c.fillStyle = "#e85650"; c.fillRect(x - 2, y - 58 - tall, 4, 9); c.fillRect(x - 2, y - 47 - tall, 4, 4); }
    if (m.hp < m.max) {
      c.fillStyle = "#2d1b3e"; c.fillRect(x - 17, y - 44 - tall, 34, 6);
      c.fillStyle = "#f0564e"; c.fillRect(x - 16, y - 43 - tall, 32 * m.hp / m.max, 4);
    }
  }
  // Golden light and stars around someone who drank the potion.
  function aura(p) {
    if (!p.dead && (p === me ? Charity.drip : p.kind)) Charity.aura(c, Math.round(p.x), Math.round(p.y), calm.matches ? 0.4 : clock);
    if (!(p === me ? p.might > 0 : p.might) || p.dead) return;
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const fading = p === me && p.might < 4 && !calm.matches ? 0.5 + 0.5 * Math.sin(clock * 14) : 1;
    const shine = c.createRadialGradient(x, y - 30, 6, x, y - 30, 58);
    shine.addColorStop(0, "rgba(255,220,90," + 0.75 * fading + ")"); shine.addColorStop(1, "rgba(255,190,60,0)");
    c.fillStyle = shine; c.fillRect(x - 60, y - 90, 120, 120);
    c.fillStyle = "#fff0a0";
    for (let i = 0; i < 6; i += 1) {
      const a = (calm.matches ? 0 : clock * 3) + i * Math.PI / 3;
      const sx = Math.round(x + Math.cos(a) * 30);
      const sy = Math.round(y - 30 + Math.sin(a) * 34);
      c.fillRect(sx - 1, sy - 4, 2, 8); c.fillRect(sx - 4, sy - 1, 8, 2);
    }
  }

  // ---------- Havoc Rounds ----------
  const partyTune = makePartyMusic(speaker, tunes);
  const rounds = makeRounds({
    partners: () => store("npc") !== "off",
    id: () => myId,
    hero: (id) => heroes[id],
    order: (id) => Math.max(0, Net.players.findIndex((p) => p.id === id)),
    here: (id) => (id === myId ? (me.place === "town" ? me : null) : (others.get(id) || {}).place === "town" ? others.get(id) : null),
    everyone: () => (online ? Net.players.map((p) => p.id).filter((id) => heroes[id]) : [myId]),
    heroes: () => NAMES.filter((h) => !Object.values(heroes).includes(h)),
    fit: (hero) => (Object.hasOwn(HEROES, hero) ? ["", "", "", "brown", ""] : null),
    blocked: (x, y) => townBlocked(x, y),
    send: (message) => { if (online) Net.send(message); },
    clock: () => clock,
    push(kx, ky) { vx = kx; vy = ky; },
    hit() { jolt = Math.max(jolt, 0.22); },
    bumped(p) { if (me.place === "town") { battle.spray(p.x, p.y - 26, 14, ["#fff", "#ffe97a", "#ffd64a"], 190, "star"); play("bonk", near(p.x, p.y)); } },
    dashed(p) { play("dash", 0.5 * near(p.x, p.y)); },
  });
  // The keeper needs the town's walls even while still somewhere else.
  const townSolids = [...WORLD.places.town.solid, ...WORLD.places.town.props.filter((prop) => prop[3]).map(([, px, py, w, h]) => [px - w / 2, py - h, w, h])];
  const townBlocked = (x, y, half = 9) => townSolids.some(([sx, sy, w, h]) => x + half > sx && x - half < sx + w && y > sy && y - 8 < sy + h);
  const partyName = (id) => (id === myId ? "You" : id.startsWith("bot-") ? HEROES[id.slice(4)].name : nameOf(id));
  const partyHero = (id) => (id.startsWith("bot-") ? id.slice(4) : heroes[id]);
  let partySeen = { key: "", out: 0, mine: 0, refused: 0, count: "" };

  // Shift or the shoe button runs, Space or a tap on the shoe dashes. On foot only, and no running in the arena.
  const RUN = { speed: 1.5, time: 0.18, wait: 2.2, burst: 3.2 };
  let running = false;
  let leap = { left: 0, wait: 0, dir: [1, 0] };
  const walks = () => !trip && !sayOpen && !me.dead && !me.mount && !driving(me) && !fishing.line && me.sit < 0;
  // With wings on you can take off outdoors and cross water, trees and roofs.
  const FLY = { up: 54, speed: 1.75 };
  const canFly = () => Boolean(me.wings) && !rounds.playing && (rideable(me.place) || me.place === "moon") && walks();
  let field = null; // where the ground was good: you land somewhere you can walk to from there
  function fly() {
    if (busy()) return;
    if (me.fly) return land();
    if (!me.wings) { tip("You need wings to fly."); return; }
    if (!canFly()) { if (!rounds.playing && !trip) tip(driving(me) ? "Get out first." : me.mount ? "Hop off first." : "Go outside to fly."); return; }
    field = [me.place, me.x, me.y];
    me.fly = true;
    me.sit = -1;
    play("dash"); play("pop", 0.6);
    for (let i = 0; i < 10; i += 1) mist(me.x + (Math.random() - 0.5) * 40, me.y - 2, "rgba(255,255,255,.8)", "puff", -8);
  }
  function land() {
    if (!me.fly) return;
    me.fly = false;
    settle();
    play("nibble", 0.8);
    for (let i = 0; i < 8; i += 1) mist(me.x + (Math.random() - 0.5) * 36, me.y - 1, "rgba(238,222,190,.7)", "puff", -4);
  }
  function settle() { // down on ground you can walk on
    if (blocked(me.x, me.y) || (field && field[0] === me.place)) {
      const place = WORLD.places[me.place];
      const [x0, y0, x1, y1] = me.place === "town" ? [62, 104, place.w - 62, place.h - 96] : [14, 80, place.w - 14, place.h - 6];
      const start = field && field[0] === me.place ? [field[1], field[2]] : place.start || [me.x, me.y];
      const STEP = 12;
      const seen = new Set(["0,0"]);
      const list = [[0, 0]];
      let best = null;
      for (let i = 0; i < list.length; i += 1) {
        const [u, v] = list[i];
        const x = start[0] + u * STEP;
        const y = start[1] + v * STEP;
        const far = Math.hypot(x - me.x, y - me.y);
        if (!best || far < best[0]) best = [far, x, y];
        for (const [a, b] of [[u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]]) {
          const px = start[0] + a * STEP;
          const py = start[1] + b * STEP;
          if (seen.has(a + "," + b) || px < x0 || px > x1 || py < y0 || py > y1 || blocked(px, py)) continue;
          seen.add(a + "," + b);
          list.push([a, b]);
        }
      }
      if (best[0] > STEP || blocked(me.x, me.y)) { me.x = best[1]; me.y = best[2]; vx = vy = 0; }
    }
  }
  let aloft = false; // on the dragon a moment ago
  function flyStep(dt) {
    if (me.fly && !trip) {
      if (!canFly()) land();
      else if (field && field[0] !== me.place) field = [me.place, me.x, me.y]; // flew into another map
    }
    if (!trip) {
      const up = flying(me);
      if (up && (!field || field[0] !== me.place)) field = [me.place, me.x, me.y];
      if (aloft && !up && rideable(me.place)) settle();
      aloft = up;
    }
    if (me.fly || (flying(me) && !skyRide(me))) me.shield = Math.max(me.shield || 0, 0.2); // out of reach up there
    [me, ...others.values()].forEach((p) => { const to = flying(p) ? 1 : 0; p.lift = calm.matches ? to : (p.lift || 0) + (to - (p.lift || 0)) * Math.min(1, dt * 2.6); if (!to) p.lift = 0; });
    [me, ...others.values()].forEach((p) => { const to = p.fly ? 1 : 0; p.air = (p.air || 0) + (to - (p.air || 0)) * Math.min(1, dt * 6); if (!to && p.air < 0.01) p.air = 0; });
    if (me.air > 0.5 && me.moving && !calm.matches && clock > sparkAt) {
      sparkAt = clock + 0.06;
      const { sparks } = WINGS[me.wings] || WINGS.comet;
      mist(me.x - me.face * 10 + (Math.random() - 0.5) * 40, me.y - FLY.up * me.air - 30 + Math.random() * 24, sparks[Math.floor(Math.random() * sparks.length)], "puff", 14);
    }
  }
  let sparkAt = 0;
  $("fly").addEventListener("click", fly);
  $("soar").addEventListener("click", () => soar());
  const sprints = () => running && !rounds.playing && me.place !== "arena" && walks();
  function dash() {
    const moving = direction();
    const dir = moving[0] || moving[1] ? moving : [me.face, 0];
    if (!rounds.playing) {
      if (busy() || !walks() || leap.wait > 0 || (me.cd && (me.busy > 0 || me.dash || me.slow > 0)) || (me.place === "arena" && (!match || match.phase !== "play" || watching(myId)))) return;
      leap = { left: RUN.time, wait: RUN.wait * (treated("feather") ? TREAT.feather : 1), dir };
    } else if (!rounds.dash(dir)) return;
    play("dash");
    for (let i = 0; i < 5; i += 1) mist(me.x - dir[0] * 10, me.y - 2 - i * 5, "rgba(255,255,255,.8)", "puff", -6);
  }
  function partyButton() {
    if (busy()) return;
    const st = rounds.state;
    partySeen.refused = 0;
    if (!st) { rounds.start(); play("ready"); return; }
    if (rounds.member()) return;
    joinRounds();
  }
  function joinRounds() {
    const how = rounds.join();
    if (!how) return;
    play("pass");
    if (how === "in") tip("You're in!");
    if (how === "next") tip("You're in from the next round.");
    if (how === "late") tip("This one is almost over. You're in if they play again.");
  }
  function quitRounds(quiet) {
    if (!rounds.state) return;
    const was = rounds.member();
    partySeen.refused = rounds.state.id;
    rounds.leave();
    if (was && !quiet) tip("You left the rounds. The crown button brings you back.");
    partyShow();
  }
  // Members meet at the fountain. Joining was their choice, so whatever is open closes.
  function gather() {
    const st = rounds.state;
    closeChooser(false);
    if (closetOpen) closet(false);
    if (albumOpen) album(false);
    if (panelOpen) panel("");
    if (fixing) fix(false);
    Arcade.close(); Sea.close(); PetShow.close(); Yacht.leave();
    Stories.close();
    Space.leave();
    Dive.leave();
    Work.leave();
    Fair.leave();
    Bets.leave();
    hush();
    fishing.stop();
    trip = null;
    if (me.might > 5 && potions < POTION.most) { potions += 1; store("potions", potions); } // it isn't lost
    me.might = 0;
    me.drive = false;
    me.sit = -1;
    me.hold = "";
    vx = vy = 0;
    const [x, y] = PARTY.spawns[Math.max(0, st.members.indexOf(myId)) % 4];
    if (me.place === "town") { me.x = x; me.y = y; cam.snap = true; } else goTo("town", x, y);
    if (me.cd) battle.fighter(me);
  }

  function partyStep(dt) {
    rounds.step(dt);
    const st = rounds.state;
    const mine = rounds.member();
    const key = st ? st.id + st.phase + st.round : "";
    if (key !== partySeen.key) {
      const refused = partySeen.refused;
      partySeen = { key, out: 0, mine: 0, refused, count: "" };
      if (st && st.phase === "call" && !mine && refused !== st.id) play("ready");
      if (st && mine) {
        $("tip").textContent = "";
        if (st.phase === "ready") { gather(); play("horn", 0.6); if (rounds.behind(myId)) tip("You're behind, so you run faster now!"); }
        if (st.phase === "play") { big("Go!"); play("horn"); }
        if (st.phase === "score") play("chime");
      }
      if (st && st.phase === "podium") prizes(mine);
    }
    if (st && mine && st.phase === "ready" && st.left <= 3) {
      const count = String(Math.max(1, Math.ceil(st.left)));
      if (partySeen.count !== count) { partySeen.count = count; big(count); play("count"); }
    }
    if (st && st.phase === "play" && me.place === "town") partyNews(st, mine);
    partyTune(Boolean(mine && rounds.on && st.phase !== "score"), Boolean(st && st.phase === "play" && st.left < 12));
    partyShow();
  }
  // Noise and sparks for what just happened.
  function partyNews(st, mine) {
    if (st.out.length > partySeen.out) {
      const id = st.out[st.out.length - 1];
      const p = rounds.find(id);
      partySeen.out = st.out.length;
      if (p) {
        battle.spray(p.x, p.y - 34, 70, ["#ffd64a", "#ffb03a", "#a8642a", "#fff0a0", "#e85650"], 320);
        play("boom", Math.max(0.5, near(p.x, p.y)));
        if (id === myId) { p.act = 0.8; tip(rounds.kind === "floor" ? "Whoops, you fell! Watch the others now." : "Splat! You are out. Watch the others now."); } else tip(partyName(id) + " is out.");
      }
    }
    const score = st.score[myId] || 0;
    if (mine && rounds.kind === "chicks" && score !== partySeen.mine) {
      if (score > partySeen.mine) play("pick");
      popups.push({ x: me.x + (Math.random() - 0.5) * 16, y: me.y - 60, text: (score > partySeen.mine ? "+" : "") + (score - partySeen.mine), life: 0.8, colour: score > partySeen.mine ? "#ffd64a" : "#ff8a7a" });
      partySeen.mine = score;
    }
    if (rounds.kind === "storm") st.coins.forEach((o) => { // splat!
      if (o.t < PARTY.lands || o.splat) return;
      o.splat = true;
      battle.spray(o.x, o.y - 6, 16, ["#ffd64a", "#ffb03a", "#a8642a", "#fff0a0"], 190);
      play("splat", 0.35 * near(o.x, o.y));
    });
    if (rounds.kind === "ring" && mine && Math.floor(score / 3) !== partySeen.mine) { partySeen.mine = Math.floor(score / 3); if (score) { play("pick", 0.7); popups.push({ x: me.x, y: me.y - 60, text: "+3", life: 0.8, colour: "#ffd64a" }); } }
  }
  function prizes(mine) {
    const order = rounds.ranking();
    const winners = rounds.winners();
    me.champ = winners.includes(myId) && mine;
    others.forEach((p, id) => { p.champ = winners.includes(id); });
    if (!mine) return;
    const st = rounds.state;
    const place = order.findIndex((id) => st.pts[id] === st.pts[myId]);
    play("win", me.champ ? 1 : 0.6);
    if (rounds.solo) { because("games", () => earn(Math.min(PARTY.prizes[0], Math.floor(st.pts[myId] || 0) * PARTY.each))); return; } // on your own: what you scored
    because("games", () => earn(PARTY.prizes[Math.min(3, place)] + (st.members.length > 1 ? PARTY.friends : 0)));
  }

  // The invitation, the clock and scores, and the board between rounds.
  let partyText = "";
  function partyShow() {
    const st = rounds.state;
    const mine = rounds.member();
    const set = (id, on) => { if ($(id).hidden === on) $(id).hidden = !on; };
    const call = Boolean(st && (st.phase === "call" ? mine || partySeen.refused !== st.id : false));
    set("party-call", call);
    set("party-hud", rounds.playing && st.phase !== "ready");
    set("party-board", Boolean(st && mine && ((st.phase === "ready" && st.left > 3) || st.phase === "score" || st.phase === "podium")));
    $("party").classList.toggle("on", Boolean(st) && !mine);
    if (st && mine && st.phase === "podium") drawPodium();
    const secs = st ? Math.ceil(st.left) : 0;
    const text = st ? JSON.stringify([call, st.phase, st.npc, secs, st.round, mine, st.members, st.again, st.out, Object.entries(st.pts), Object.entries(st.score).map(([id, v]) => [id, Math.floor(v)])]) : "";
    if (text === partyText) return;
    partyText = text;
    if (!st) return;
    if (call) {
      const alone = st.members.length < 2;
      $("party-call").querySelector("p").textContent = mine ? (alone ? (st.npc ? "Starting in" : "Just you") : st.members.length + " are in") + " " + secs : partyName(st.keeper || st.members[0] || myId) + " started Havoc Rounds! " + secs;
      $("party-yes").textContent = mine ? "Start now" : "Join";
      $("party-yes").hidden = mine && !rounds.keeps;
      $("party-npc").classList.toggle("on", st.npc);
      $("party-npc").setAttribute("aria-checked", st.npc);
      $("party-npc").disabled = !rounds.keeps;
    }
    const list = (root, order, cells) => root.replaceChildren(...order.map((id, i) => {
      const row = document.createElement("li");
      if (id === myId) row.className = "mine";
      cells(id, i).forEach((value) => { const cell = document.createElement("span"); cell.textContent = value; row.append(cell); });
      return row;
    }));
    if (rounds.playing) {
      $("party-clock").textContent = rounds.game.name + (st.phase === "play" ? " " + secs : "");
      const now = (id) => (st.phase !== "play" ? st.pts[id] || 0 : rounds.game.lives ? (rounds.out(id) ? "Out" : rounds.kind === "storm" ? "\u2665".repeat(Math.max(0, Math.min(3, Math.round(st.score[id] || 0)))) : "In") : Math.floor(st.score[id] || 0));
      const worth = (id) => (st.phase !== "play" ? st.pts[id] || 0 : rounds.game.lives ? (rounds.out(id) ? st.out.indexOf(id) : 10 + (st.score[id] || 0)) : st.score[id] || 0);
      list($("party-live"), rounds.ranking().sort((a, b) => worth(b) - worth(a)), (id) => [partyName(id), now(id)]);
    }
    if (!mine || st.phase === "play" || st.phase === "call") return;
    const board = $("party-board");
    const [title, how, order] = [board.querySelector("h2"), board.querySelector("p"), board.querySelector("ol")];
    board.className = st.phase;
    set("podium", st.phase === "podium");
    board.querySelector(".two").hidden = st.phase !== "podium";
    order.hidden = st.phase === "ready";
    if (st.phase === "ready") {
      title.replaceChildren(uiIcon(rounds.game.icon), rounds.game.name);
      how.textContent = (rounds.solo && rounds.game.alone ? rounds.game.alone : rounds.game.how) + (rounds.last && !rounds.solo ? " Last round: double points!" : "");
    } else {
      title.textContent = st.phase === "podium" ? (rounds.solo ? "Well done!" : rounds.winners().length > 1 ? "It's a tie!" : rounds.winners()[0] === myId ? "You win!" : partyName(rounds.winners()[0]) + " wins!") : "Round " + (st.round + 1) + " of " + st.order.length;
      how.textContent = st.phase === "podium" ? (st.again.length ? st.again.map(partyName).join(", ") + " want" + (st.again.length === 1 && st.again[0] !== myId ? "s" : "") + " a rematch " + secs : "Another one? " + secs) : "";
      list(order, rounds.ranking(), (id) => [String(1 + rounds.ranking().findIndex((o) => (st.pts[o] || 0) === (st.pts[id] || 0))), partyName(id), st.phase === "podium" ? "" : "+" + (st.gain[id] || 0), (st.pts[id] || 0) + " pt"]);
      $("party-again").disabled = st.again.includes(myId);
    }
  }
  function drawPodium() {
    const pen = $("podium").getContext("2d");
    const st = rounds.state;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, 300, 166);
    pen.translate(0, 16);
    pen.imageSmoothingEnabled = false;
    const order = rounds.ranking().slice(0, 3);
    const colours = [["#ffd15c", "#e2923a"], ["#c9d3e6", "#8b98b8"], ["#d99a62", "#a8642a"]];
    [[150, 62], [62, 40], [238, 26]].forEach(([x, tall], i) => {
      const id = order[i];
      if (!id) return;
      pen.fillStyle = "#2d1b3e"; pen.fillRect(x - 41, 147 - tall, 82, tall + 3);
      pen.fillStyle = colours[i][0]; pen.fillRect(x - 38, 150 - tall, 76, tall);
      pen.fillStyle = colours[i][1]; pen.fillRect(x - 38, 160 - tall, 76, tall);
      pen.fillStyle = "#fff"; pen.font = "20px Havoc, sans-serif"; pen.textAlign = "center"; pen.fillText(String(i + 1), x, 144);
      const p = rounds.find(id);
      const hop = calm.matches ? 0 : Math.abs(Math.sin(clock * (i ? 4 : 7) + i)) * (i ? 3 : 9);
      figure(pen, partyHero(id), p ? p.fit : [...PLAIN], i === 0 ? 5 + Math.floor(clock * 6) % 2 : Math.floor(clock * 2) % 2, x, Math.round(147 - tall - 65 - hop), FRAME, i === 2 ? -1 : 1);
      if (i === 0) draw(pen, picture("ui/crown"), x - 13, Math.round(147 - tall - 86 - hop));
    });
    if (st.left > 10 && !calm.matches && Math.random() < 0.12) burst("confetti", me.x + (Math.random() - 0.5) * 160, me.y - 90);
  }

  // The ropes around the playground.
  function drawRopes() {
    const [x0, y0, x1, y1] = PARTY.area;
    const edge = [x0 - 14, y0 - 18, x1 - x0 + 28, y1 - y0 + 30];
    c.lineWidth = 5; c.strokeStyle = "rgba(45,27,62,.55)"; c.strokeRect(...edge);
    c.lineWidth = 3; c.strokeStyle = "#fff"; c.strokeRect(...edge);
    c.strokeStyle = "#e85650"; c.setLineDash([12, 12]); c.lineDashOffset = calm.matches ? 0 : -clock * 18; c.strokeRect(...edge); c.setLineDash([]);
    [[edge[0], edge[1]], [edge[0] + edge[2], edge[1]], [edge[0], edge[1] + edge[3]], [edge[0] + edge[2], edge[1] + edge[3]]].forEach(([x, y]) => {
      c.fillStyle = "#2d1b3e"; c.fillRect(x - 5, y - 18, 10, 22);
      c.fillStyle = "#ffd15c"; c.fillRect(x - 3, y - 16, 6, 18);
      c.fillStyle = "#fff4b0"; c.fillRect(x - 3, y - 16, 2, 18);
    });
  }
  function partyThings(things) {
    const st = rounds.state;
    st.bots.forEach((b) => { b.act = Math.max(0, b.act - frameTime); things.push({ y: b.y, p: b, hero: b.hero, name: HEROES[b.hero].name }); });
    if (rounds.kind === "chicks") st.coins.forEach((o) => things.push({ y: o.y, draw: () => drawChick(o) }));
  }
  // The games on the ground: paint, breaking tiles, shadows and the star circle.
  function drawGames() {
    const st = rounds.state;
    const [w, h] = rounds.size; const [x0, y0] = PARTY.area; const { cols } = PARTY;
    const t = calm.matches ? 0 : clock;
    if (st.grid) [...st.grid].forEach((v, i) => {
      const x = x0 + (i % cols) * w; const y = y0 + Math.floor(i / cols) * h; const seed = (i * 7919) % 97;
      if (rounds.kind === "paint") {
        if (v === "0") return;
        const same = (j, ok) => ok && st.grid[j] === v;
        const [up, down, left1, right1] = [same(i - cols, i >= cols), same(i + cols, true), same(i - 1, i % cols > 0), same(i + 1, i % cols < cols - 1)];
        const round = (a, b1) => (a || b1 ? 0 : 15);
        c.globalAlpha = 0.86; c.fillStyle = PARTY.colours[v - 1];
        c.beginPath(); c.roundRect(x, y, w + 0.5, h + 0.5, [round(up, left1), round(up, right1), round(down, right1), round(down, left1)]); c.fill();
        c.fillStyle = "rgba(45,27,62,.22)"; if (!down) c.fillRect(x + 8, y + h - 4, w - 16, 4);
        c.fillStyle = "rgba(255,255,255,.5)"; if (!up) c.fillRect(x + 9, y + 4, w - 22, 3);
        c.fillRect(x + 8 + seed % 20, y + 12 + seed % 17, 5, 3); c.fillRect(x + 6 + seed % 13, y + 30 - seed % 9, 3, 3);
        c.globalAlpha = 1;
        return;
      }
      if (v === "2") { // a hole with stars far below
        c.fillStyle = "#1c1236"; c.fillRect(x, y, w + 0.5, h + 0.5); c.fillStyle = "#3a2560"; if (i < cols || st.grid[i - cols] !== "2") c.fillRect(x, y, w + 0.5, 11);
        c.fillStyle = "rgba(255,240,170,.75)"; c.fillRect(x + 6 + seed % 26, y + 17 + seed % 20, 2, 2); c.fillRect(x + 30 - seed % 22, y + 36 - seed % 15, 2, 2);
        return;
      }
      const shake = v === "1" && t ? Math.sin(t * 60 + i) * 1.6 : 0; const light = (i + Math.floor(i / cols)) % 2;
      c.fillStyle = "#2d1b3e"; c.fillRect(x + shake, y, w + 0.5, h + 0.5);
      c.fillStyle = v === "1" ? "#e8703a" : light ? "#c98a3c" : "#b87630"; c.fillRect(x + 1.5 + shake, y + 1.5, w - 3, h - 3);
      c.fillStyle = v === "1" ? "#ff9a5a" : light ? "#ffdf86" : "#f8c65e"; c.fillRect(x + 1.5 + shake, y + 1.5, w - 3, h - 9);
      c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x + 4 + shake, y + 4, w - 12, 2.5);
      if (v === "1") { c.strokeStyle = "#2d1b3e"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6 + shake, y + 9); c.lineTo(x + 17 + shake, y + 20); c.lineTo(x + 12 + shake, y + 29); c.moveTo(x + 17 + shake, y + 20); c.lineTo(x + 32 + shake, y + 15); c.stroke(); }
    });
    if (rounds.kind === "storm") st.coins.forEach((o) => {
      const k = Math.min(1, o.t / PARTY.lands);
      c.fillStyle = `rgba(45,27,62,${0.16 + k * 0.34})`; c.beginPath(); c.ellipse(o.x, o.y, 8 + k * 24, 6 + k * 19, 0, 0, 7); c.fill();
      c.strokeStyle = `rgba(255,94,70,${0.35 + k * 0.6})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(o.x, o.y, 33, 26, 0, 0, 7); c.stroke();
    });
    const o = rounds.kind === "ring" && st.phase === "play" && st.coins[0];
    if (o) {
      const R = PARTY.circle; c.save(); c.translate(o.x, o.y); c.scale(1, 0.8);
      const glow1 = c.createRadialGradient(0, 0, 8, 0, 0, R * 1.35); glow1.addColorStop(0, "rgba(255,246,190,.95)"); glow1.addColorStop(0.72, "rgba(255,214,90,.8)"); glow1.addColorStop(1, "rgba(255,200,80,0)");
      c.fillStyle = glow1; c.beginPath(); c.arc(0, 0, R * 1.35, 0, 7); c.fill();
      c.lineWidth = 5; c.strokeStyle = "#2d1b3e"; c.beginPath(); c.arc(0, 0, R + 1, 0, 7); c.stroke(); c.lineWidth = 3; c.strokeStyle = "#fff3b0"; c.stroke();
      c.rotate(t * 0.7); c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5; const far = i % 2 ? R * 0.4 : R * 0.82; c.lineTo(Math.cos(a) * far, Math.sin(a) * far); } c.closePath(); c.lineJoin = "round"; c.fillStyle = "#ffd64a"; c.strokeStyle = "#e08a2c"; c.lineWidth = 5; c.stroke(); c.fill();
      c.restore();
      if (t && Math.random() < frameTime * 14) { const a = Math.random() * 6.3; battle.spray(o.x + Math.cos(a) * R, o.y + Math.sin(a) * R * 0.8, 1, ["#fff3b0", "#ffd64a", "#fff"], 40, "star"); }
    }
    if (rounds.kind === "paint") rounds.fighters().forEach(([id, p]) => { const seat = rounds.seat(id); if (seat < 0 || p.place !== "town") return; c.lineWidth = 6; c.strokeStyle = "#2d1b3e"; c.beginPath(); c.ellipse(p.x, p.y - 1, 21, 8, 0, 0, 7); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = PARTY.colours[seat]; c.stroke(); });
  }
  function drawChick(o) {
    const drop = Math.max(0, 1 - o.t / 0.5); const run1 = Math.hypot((o.tx ?? o.x) - o.x, (o.ty ?? o.y) - o.y) > 0.4 || o.way !== undefined; const wide = o.v > 1 ? 40 : 34;
    const last = o.seen ?? o.x; if (Math.abs(o.x - last) > 0.15) o.face = o.x > last ? 1 : -1; o.seen = o.x;
    c.fillStyle = "rgba(45,27,62,.28)"; c.beginPath(); c.ellipse(o.x, o.y, 11, 4, 0, 0, 7); c.fill();
    if (o.v > 1) { const light = c.createRadialGradient(o.x, o.y - 14, 3, o.x, o.y - 14, 34); light.addColorStop(0, "rgba(255,225,110,.6)"); light.addColorStop(1, "rgba(255,225,110,0)"); c.fillStyle = light; c.fillRect(o.x - 34, o.y - 48, 68, 68); }
    c.save(); c.translate(o.x, o.y - drop * drop * 160 - (run1 && !calm.matches ? Math.abs(Math.sin(clock * 13 + o.i)) * 4 : 0)); c.scale(o.face || 1, 1);
    draw(c, picture("ui/chick" + (o.v > 1 ? "g" : "") + (calm.matches ? 0 : Math.floor(clock * 9 + o.i) % 2)), -wide / 2, -wide + 3, wide, wide); c.restore();
  }
  // What people carry, on top of the night and the weather.
  function drawParty(view) {
    if (me.place !== "town") return;
    const st = rounds.state;
    if (!rounds.on) {
      [[me, me.champ], ...[...others.values()].map((p) => [p, p.champ && p.place === me.place])].forEach(([p, champ]) => { if (champ && !p.dead && !driving(p) && p.sit < 0) draw(c, picture("ui/crown"), Math.round(p.x) - 13, Math.round(p.y) - (p.wild ? 126 : 108)); });
      return;
    }
    if (rounds.kind === "storm") {
      st.coins.forEach((o) => {
        const k = o.t / PARTY.lands; if (k > 1) return;
        const high = (1 - k * k) * 330; const size = 46; const image = picture("ui/pudding");
        c.save(); c.translate(o.x, o.y - 16 - high); c.rotate(calm.matches ? 0 : Math.sin(clock * 7 + o.i) * 0.25); draw(c, image, -size / 2, -size / 2, size, size); c.restore();
      });
      if (st.phase === "play") rounds.fighters().forEach(([id, p]) => { if (p.place !== "town") return; for (let i = 0; i < Math.min(3, Math.round(st.score[id] || 0)); i += 1) draw(c, picture("ui/e8"), Math.round(p.x) - 23 + i * 16, Math.round(p.y) - 108, 15, 15); });
    }
    const o = rounds.kind === "ring" && st.phase === "play" && st.coins[0];
    if (!o) return;
    const pad = 26; // points to the circle when it is out of sight
    const ex = Math.max(view.x + pad, Math.min(view.x + view.w - pad, o.x));
    const ey = Math.max(view.y + 90, Math.min(view.y + view.h - 90, o.y));
    if (Math.abs(ex - o.x) < 20 && Math.abs(ey - o.y) < 40) return;
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(ex, ey, 19, 0, 7); c.fill();
    c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(ex, ey, 16, 0, 7); c.fill();
    draw(c, picture("ui/ring"), ex - 13, ey - 13);
  }
  $("party").addEventListener("click", partyButton);
  $("party-yes").addEventListener("click", () => { if (rounds.member()) rounds.hurry(); else joinRounds(); });
  $("party-npc").addEventListener("click", () => {
    if (!rounds.state) return;
    rounds.partners(!rounds.state.npc);
    store("npc", rounds.state.npc ? "on" : "off");
    play("pass");
    partyShow();
  });
  $("party-no").addEventListener("click", () => quitRounds(!rounds.member()));
  $("party-quit").addEventListener("click", () => quitRounds());
  $("party-done").addEventListener("click", () => quitRounds(true));
  $("party-again").addEventListener("click", () => { rounds.again(); play("pass"); });

  // ---------- the zoo ----------
  const bonds = makeBonds(() => store("zoo"), (text) => store("zoo", text));
  const zooFood = () => Object.hasOwn(ZOO.foods, me.hold);
  const visitors = () => [...others].filter(([id, p]) => p.place === "zoo" && heroes[id]).map(([id, p]) => { p.id = id; return p; });
  const zoo = makeZoo({
    blocked: (x, y) => blocked(x, y, 14),
    pens: () => WORLD.places.zoo.pens,
    keeps: () => mobKeeper() === myId,
    people: () => [Object.assign(Object.create(me), { id: myId }), ...visitors()],
    send: (message) => { if (online) Net.send(message); },
    alone: () => !online || !visitors().length,
    out: (i) => looseNews(i),
    tagged: (i) => zooTagged(i),
    caught: (i, by) => zooCaught(i, by),
    home: (i) => tip(ZOO.kinds[BEASTS[i]].the + " went home by itself. Hungry, probably."),
    golden: ({ kind }) => { tip("A golden " + ZOO.kinds[kind].name.toLowerCase() + " is visiting the zoo!"); play("chest"); },
  });
  const memory = {}; // kind -> when it was last fed, petted and photographed, and how full it is
  const lately = (key) => (memory[key] = memory[key] || { ate: 0, full: -99, pet: -99, photo: -99 });
  const keyOf = (a) => (a.i === GOLDEN ? "golden" + (zoo.visit ? zoo.visit.slot : "") : a.kind);
  let basket = 0;
  let shooting = null; // the photo that is about to be taken
  let shot = null; // where the camera looks while it is taken
  let prizeSlot = Number(store("golden")) || 0; // the last golden animal that paid you

  const reach = (a, far = 0) => Math.hypot(Math.max(0, Math.abs(a.x - me.x) - ZOO.kinds[a.kind].wide * 0.6), (a.y - me.y) * 1.2) - far;
  function beastNear(far = 54) {
    if (me.place !== "zoo") return null;
    if (me.mount) return zoo.list[me.mount[0]] || null;
    return zoo.list.filter((a) => !zoo.hidden(a) && reach(a) < far).sort((a, b) => reach(a) - reach(b))[0] || null;
  }
  const isLoose = (a) => Boolean(zoo.loose && zoo.loose.i === a.i);
  function freeSeat(a) {
    if (a.i === GOLDEN || isLoose(a)) return -1;
    const taken = visitors().filter((p) => p.mount && p.mount[0] === a.i).map((p) => p.mount[1]);
    if (!taken.includes(0)) return bonds.of(a.kind).hearts >= ZOO.ride ? 0 : -1;
    return ZOO.kinds[a.kind].seats.findIndex((_, i) => !taken.includes(i)); // anyone may sit behind a friend
  }
  function canRide() { const a = beastNear(); return a && !me.mount && freeSeat(a) >= 0 ? a : null; }
  function hopOn() {
    if (me.mount) {
      const a = zoo.list[me.mount[0]];
      me.mount = null;
      const y = a.y + 10;
      me.x = a.x; me.y = blocked(a.x, y) ? a.y : y;
      return play("back", 0.7);
    }
    const a = canRide();
    me.mount = [a.i, freeSeat(a)];
    me.drive = false;
    me.sit = -1;
    if (zooFood()) me.hold = "";
    vx = vy = 0;
    if (me.mount[1] === 0) { me.x = a.x; me.y = a.y; me.face = a.face; }
    play(a.kind, 0.8);
    burst("heart", a.x, a.y - 60);
    tip(me.mount[1] ? "Hold on tight!" : "Off you go! The same button hops off.");
  }
  // What the round button does with the animal next to you, or "" if nothing.
  function zooVerb() {
    if (me.mount) return "Say hi";
    if (me.sit >= 0 || driving(me)) return "";
    const a = beastNear();
    if (!a) return "";
    if (isLoose(a)) return "Catch!";
    if (target && me.hold !== ZOO.kinds[a.kind].food) return "";
    return zooFood() ? "Feed" : me.hold ? "" : "Pet";
  }
  function zooUse() {
    const a = beastNear();
    if (!a) return;
    if (me.mount) return stroke(a, false);
    if (isLoose(a)) { me.act = 0.5; if (zoo.list[a.i].dash > 0) return; if (mobKeeper() === myId) zoo.tag(a.i, myId); else Net.send({ k: "ztag", a: a.i }); return; }
    if (zooFood()) return giveFood(a);
    stroke(a, true);
  }
  const tell = (a, what) => { zooShow(a, what); if (online) Net.send({ k: "zact", a: a.i, what }); };
  function giveFood(a) {
    const kind = ZOO.kinds[a.kind];
    const mind = lately(keyOf(a));
    if (a.munch > 0 || a.left > 0) return;
    if (clock < mind.full) return tip(kind.the + " is full. Give it a little time.");
    me.act = 0.5;
    if (me.hold !== kind.food) { tell(a, "yuck"); return tip("Bleh! " + kind.the + " doesn't like that."); }
    basket -= 1;
    if (basket <= 0) me.hold = "";
    mind.ate += 1;
    if (mind.ate >= 3) { mind.ate = 0; mind.full = clock + 40; }
    tell(a, "yum");
    earn(ZOO.feed);
    if (a.i === GOLDEN && zoo.visit && prizeSlot !== zoo.visit.slot) {
      prizeSlot = zoo.visit.slot;
      store("golden", prizeSlot);
      earn(ZOO.golden);
      play("win", 0.7);
      burst("confetti", a.x, a.y - 60);
      return tip("The golden " + kind.name.toLowerCase() + " gives you " + ZOO.golden + " coins!");
    }
    if (bonds.learn(a.kind)) tip(kind.the + " loves this!");
    closer(a.kind, 2);
  }
  function stroke(a, close) {
    const mind = lately(keyOf(a));
    if (a.left > 0 || a.munch > 0) return;
    tell(a, "pet");
    if (!close) return;
    me.act = 0.6;
    tip(pick(ZOO.kinds[a.kind].pet));
    if (clock - mind.pet < 12) return;
    mind.pet = clock;
    closer(a.kind, 1);
  }
  function closer(kind, many) { // half hearts, and what comes of them
    const news = bonds.add(kind, many);
    const name = ZOO.kinds[kind].the.replace("The", "the");
    if (news === "friend") { earn(ZOO.friend); play("win", 0.7); burst("confetti", me.x, me.y - 70); tip("You and " + name + " are friends now. You can ride it!"); }
    if (news === "born") {
      earn(ZOO.born);
      play("win");
      big("It's a baby!");
      const a = zoo.list[BEASTS.indexOf(kind)];
      for (let i = 0; i < 3; i += 1) burst("confetti", a.x + (i - 1) * 40, a.y - 50);
      tip("A baby " + ZOO.kinds[kind].name.toLowerCase() + " was born!");
      if (online) Net.send({ k: "zborn", a: a.i });
    }
  }
  // Something an animal does, on every device.
  function zooShow(a, what) {
    const loud = near(a.x, a.y);
    const top = a.y - ZOO.kinds[a.kind].tall * 0.7;
    if (what === "yum") { a.munch = 1.1; play("munch", loud); burst("heart", a.x + a.face * 20, top); }
    if (what === "yuck") { a.show = "3"; a.left = 1.6; play("yuck", loud); }
    if (what !== "pet") return;
    a.show = "2";
    a.left = a.kind === "capybara" ? 3.4 : 2;
    play(a.kind, loud);
    burst("heart", a.x + a.face * 20, top);
    if (a.kind === "lion" && loud > 0.6) jolt = Math.max(jolt, 0.25);
    const cub = zoo.babies().find((b) => b.kind === a.kind);
    if (cub) cub.joy = 1.4;
  }
  function animalFood() {
    const items = Object.keys(ZOO.foods).map((key) => ({ key, label: ZOO.foods[key], how: "A basket of " + ZOO.foods[key].toLowerCase(), draw(thumb) { thumb.style.background = `url(art/world/${theme}/food_${key}.png) center / 52px no-repeat`; } }));
    chooser("Animal food", items, zooFood() ? me.hold : items[0].key, (key) => {
      me.hold = key;
      basket = ZOO.basket;
      beep(620, 0.08);
      tip("Now find out who likes it.");
    });
  }

  // The one that got out. Helping is up to you.
  function looseNews(i) {
    if (me.place !== "zoo") return;
    play("horn", 0.5);
    tip(ZOO.kinds[BEASTS[i]].the + " got out! Catch it if you like.");
  }
  function zooTagged(i) {
    const a = zoo.list[i];
    if (!a) return;
    battle.spray(a.x, a.y - 30, 18, ["#fff", "#ffd64a", "#ffe97a"], 190, "star");
    play("bonk", near(a.x, a.y));
  }
  function zooCaught(i, by) {
    const a = zoo.list[i];
    if (!a) return;
    zooTagged(i);
    burst("confetti", a.x, a.y - 50);
    play("win", 0.7);
    if (!by.includes(myId)) return tip(ZOO.kinds[a.kind].the + " was caught!");
    earn(ZOO.caught);
    tip("Got it! " + ZOO.kinds[a.kind].the + " goes home happy.");
    closer(a.kind, 2);
  }
  function zooMessage(data, from) {
    const p = others.get(from);
    if (me.place !== "zoo" || !p || p.place !== "zoo") return;
    if (data.k === "zoo" && mobKeeper() !== myId) return zoo.read(data);
    const a = Number.isInteger(data.a) && zoo.list[data.a];
    if (!a) return;
    if (data.k === "zact" && ["yum", "yuck", "pet"].includes(data.what)) zooShow(a, data.what);
    if (data.k === "zborn") { burst("confetti", a.x, a.y - 50); play("win", 0.5); tip("A baby " + ZOO.kinds[a.kind].name.toLowerCase() + " was born!"); }
    if (data.k === "zphoto" && !shooting) countDown(a, false);
    if (data.k === "ztag" && mobKeeper() === myId && Math.hypot(p.x - a.x, p.y - a.y) < 120) zoo.tag(a.i, from);
    if (mobKeeper() === myId) return;
    if (data.k === "zout" && a.i !== GOLDEN) looseNews(a.i);
    if (data.k === "ztagged") zooTagged(a.i);
    if (data.k === "zcaught" && Array.isArray(data.by) && a.i !== GOLDEN) zooCaught(a.i, data.by);
    if (data.k === "zhome" && a.i !== GOLDEN) tip(ZOO.kinds[a.kind].the + " went home by itself. Hungry, probably.");
  }

  function zooStep(dt) {
    let mask = bonds.mask();
    visitors().forEach((p) => { mask |= p.babies || 0; });
    zoo.step(dt, BEASTS.filter((_, i) => mask & (2 ** i)));
    if (me.mount) {
      const [i, seat] = me.mount;
      const rival = visitors().find((p) => p.mount && p.mount[0] === i && p.mount[1] === seat && p.id < myId);
      const front = visitors().find((p) => p.mount && p.mount[0] === i && p.mount[1] === 0);
      if (rival) { me.mount = null; me.y += 12; tip("Someone was a little faster."); } else if (seat > 0) {
        if (front) Object.assign(me, { x: front.x, y: front.y, face: front.face, moving: front.moving }); else me.mount = null;
      }
    }
    if (!calm.matches) {
      zoo.list.forEach((a) => {
        if (zoo.hidden(a)) return;
        if (a.kind === "elephant" && a.show === "2") for (let n = 0; n < 2; n += 1) parts.push({ x: a.x + a.face * 64, y: a.y - 104, vx: (Math.random() - 0.3) * 110 * a.face, vy: -60 - Math.random() * 70, pull: 260, life: 0.9, colour: pick(["#8fe0f0", "#fff", "#5cc0dc"]), shape: "dot" });
        if (a.kind === "capybara" && a.show === "2" && Math.random() < dt * 2.5) mist(a.x + a.face * 40, a.y - 60, "#fff", "z", -14);
        if (a.kind === "penguin" && a.show === "2" && Math.random() < dt * 20) mist(a.x - a.face * 30, a.y - 4, "rgba(255,255,255,.8)", "puff", -6);
        if (a.i === GOLDEN && Math.random() < dt * 7) battle.spray(a.x + (Math.random() - 0.5) * 60, a.y - Math.random() * 70, 1, ["#ffd64a", "#fff"], 30, "star");
        if (a.moving && inPool(a.x, a.y) && Math.random() < dt * 12) splash(a.x, a.y);
      });
      const [sx, sy, rx] = WORLD.places.zoo.pools.capybara;
      if (Math.random() < dt * 5) mist(sx + (Math.random() - 0.5) * rx * 1.6, sy - 6, "rgba(255,255,255,.55)", "puff", -16);
      if (me.moving && inPool(me.x, me.y) && Math.random() < dt * 14) { splash(me.x, me.y); if (clock > splashAt) { splashAt = clock + 0.45; play("plop", 0.25); } }
    }
    if (shooting) photoStep(dt);
    const l = zoo.loose;
    $("loose").hidden = !l || rounds.member();
    if (l) { const words = ZOO.kinds[BEASTS[l.i]].name + " is out  " + l.tags + " / " + ZOO.tags + "  " + Math.max(0, Math.ceil(l.left)); if ($("loose").textContent !== words) $("loose").textContent = words; }
  }
  let splashAt = 0;
  const inPool = (x, y) => Object.values(WORLD.places.zoo.pools).some(([px, py, rx, ry]) => Math.hypot((x - px) / rx, (y - py) / ry) < 0.95);
  const splash = (x, y) => { for (let i = 0; i < 3; i += 1) parts.push({ x: x + (Math.random() - 0.5) * 20, y: y - 2, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 30, pull: 200, life: 0.4, colour: pick(["#fff", "#8fe0f0"]), shape: "dot" }); };

  // ---------- drawing the animals ----------
  function zooThings(things) {
    zoo.list.forEach((a) => { if (!zoo.hidden(a)) things.push({ y: a.y, beast: a }); });
    zoo.babies().forEach((cub) => things.push({ y: cub.y, cub }));
  }
  const gilded = new Map(); // golden copies of the pictures
  function golden1(image, name) {
    if (!image.complete || !image.naturalWidth) return image;
    const key = theme + name;
    if (!gilded.has(key)) {
      const copy = document.createElement("canvas");
      copy.width = image.naturalWidth; copy.height = image.naturalHeight;
      const pen = copy.getContext("2d");
      pen.drawImage(image, 0, 0);
      pen.globalCompositeOperation = "color"; pen.fillStyle = "#ffc628"; pen.fillRect(0, 0, copy.width, copy.height);
      pen.globalCompositeOperation = "soft-light"; pen.fillStyle = "#ffe27a"; pen.fillRect(0, 0, copy.width, copy.height);
      pen.globalCompositeOperation = "destination-in"; pen.drawImage(image, 0, 0);
      copy.complete = true; copy.naturalWidth = copy.width; copy.naturalHeight = copy.height;
      gilded.set(key, copy);
    }
    return gilded.get(key);
  }
  function drawBeast(a) {
    const kind = ZOO.kinds[a.kind];
    const riders = a.i === GOLDEN ? [] : [[myId, me], ...visitors().map((p) => [p.id, p])].filter(([, p]) => p.mount && p.mount[0] === a.i).sort((m, n) => n[1].mount[1] - m[1].mount[1]);
    const step = a.moving && !calm.matches ? Math.floor(clock * (riders.length ? 9 : 6)) % 2 : 0;
    const pose = kind.slides && riders.length ? "2" : a.left > 0 && !(riders.length && a.kind === "redpanda") ? a.show : String(step);
    const name = "zoo_" + a.kind + pose;
    let image = worldPicture(name);
    const [ax, ay] = WORLD.art[theme][name];
    if (a.i === GOLDEN) image = golden1(image, name);
    const x = Math.round(a.x);
    const bob = calm.matches ? 0 : a.munch > 0 ? Math.abs(Math.sin(clock * 9)) * 3 : a.moving && !kind.slides ? step * 2 : 0;
    const y = Math.round(a.y - bob);
    c.fillStyle = "rgba(45,27,62,.26)";
    c.beginPath(); c.ellipse(x, Math.round(a.y) - 2, kind.wide * 0.95, 8, 0, 0, 7); c.fill();
    c.save();
    c.translate(x, y);
    c.scale(a.face, 1);
    draw(c, image, -ax, -ay);
    c.restore();
    riders.forEach(([id, p]) => {
      const [back, up] = kind.seats[p.mount[1]];
      const px = x + back * a.face;
      const top = y - up;
      const pose1 = calm.matches ? 0 : p.act > 0 ? 5 + Math.floor(clock * 7) % 2 : Math.floor(clock * 2.2) % 2;
      figure(c, heroes[id], [...p.fit.slice(0, 4), "", ...p.fit.slice(5)], pose1, px, top - 47, 48, a.face);
      c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(px - 18, top - 4, 36, 12, 5); c.fill(); // the saddle hides where the picture ends
      c.fillStyle = "#e85650"; c.beginPath(); c.roundRect(px - 16, top - 2, 32, 8, 4); c.fill();
      c.fillStyle = "#ffd15c"; c.fillRect(px - 15, top + 3, 30, 2);
      if (!shot) text(id === myId ? names[myId] || "" : nameOf(id), px, top - 54);
      speech(p, px, top - 64);
    });
  }
  function drawCub(b) {
    const step = b.moving && !calm.matches ? Math.floor(clock * 9) % 2 : 0;
    const name = "zoo_baby_" + b.kind + step;
    const [ax, ay] = WORLD.art[theme][name];
    const up = calm.matches ? 0 : b.joy > 0 ? Math.abs(Math.sin(clock * 11)) * 10 : step * 2;
    c.fillStyle = "rgba(45,27,62,.24)";
    c.beginPath(); c.ellipse(Math.round(b.x), Math.round(b.y) - 1, ZOO.kinds[b.kind].wide * 0.5, 4.5, 0, 0, 7); c.fill();
    c.save();
    c.translate(Math.round(b.x), Math.round(b.y - up));
    c.scale(b.face, 1);
    draw(c, worldPicture(name), -ax, -ay);
    c.restore();
  }
  function heartAt(x, y, full) { // full: 0, 1 or 2 halves
    const shape = [[1, 0, 2], [5, 0, 2], [0, 1, 8], [0, 2, 8], [1, 3, 6], [2, 4, 4], [3, 5, 2]];
    c.fillStyle = "#2d1b3e";
    shape.forEach(([dx, dy, w]) => c.fillRect(x + dx - 1, y + dy - 1, w + 2, 3));
    shape.forEach(([dx, dy, w]) => {
      c.fillStyle = "#7d6a92"; c.fillRect(x + dx, y + dy, w, 1);
      const right = full === 2 ? dx + w : Math.min(dx + w, 4);
      if (full && right > dx) { c.fillStyle = "#ff5e78"; c.fillRect(x + dx, y + dy, right - dx, 1); }
    });
    if (full) { c.fillStyle = "#ffc2cf"; c.fillRect(x + 1, y + 1, 2, 1); }
  }
  // Names, hearts and wishes, and the way to the one that got out.
  function drawZooSigns(view) {
    const close = beastNear(120);
    zoo.list.forEach((a) => {
      if (zoo.hidden(a) || (me.mount && a.i === me.mount[0]) || zoo.driver(a.i)) return;
      const far = Math.hypot(a.x - me.x, a.y - me.y);
      if (far > 260) return;
      const y = Math.max(view.y + 78, Math.round(a.y - ZOO.kinds[a.kind].tall - 12));
      const x = Math.round(a.x);
      const { hearts, known } = bonds.of(a.kind);
      if (a === close) {
        text((a.i === GOLDEN ? "Golden " + ZOO.kinds[a.kind].name.toLowerCase() : ZOO.kinds[a.kind].name), x, y - 10);
        if (a.i !== GOLDEN) for (let i = 0; i < 10; i += 1) heartAt(x - 59 + i * 12, y - 6, Math.max(0, Math.min(2, hearts - i * 2)));
      }
      if (a !== close || isLoose(a) || a.left > 0 || a.munch > 0 || clock < lately(keyOf(a)).full) return;
      const by = y - 22;
      bubble(x, by, () => {
        if (known) draw(c, worldPicture("food_" + ZOO.kinds[a.kind].food), x - 12, by - 25, 24, 21);
        else { c.fillStyle = "#2d1b3e"; c.font = "17px Havoc, sans-serif"; c.textAlign = "center"; c.fillText("?", x, by - 8); }
      });
    });
    if (basket > 0 && zooFood()) text("\u00D7" + basket, Math.round(me.x - me.face * 13), Math.round(me.y) + 10);
    const a = zoo.loose && zoo.list[zoo.loose.i];
    if (!a) return;
    const ring = calm.matches ? 0 : Math.sin(clock * 9) * 2;
    c.strokeStyle = "#ffd64a"; c.lineWidth = 2;
    c.beginPath(); c.ellipse(a.x, a.y - 1, ZOO.kinds[a.kind].wide + 6 + ring, 11, 0, 0, 7); c.stroke();
    const ex = Math.max(view.x + 28, Math.min(view.x + view.w - 28, a.x));
    const ey = Math.max(view.y + 130, Math.min(view.y + view.h - 110, a.y - 40));
    if (Math.abs(ex - a.x) < 30 && Math.abs(ey - a.y + 40) < 70) return;
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(ex, ey, 21, 0, 7); c.fill();
    c.fillStyle = "#ffd64a"; c.beginPath(); c.arc(ex, ey, 18, 0, 7); c.fill();
    const image = worldPicture("zoo_" + a.kind + "0");
    const k = 30 / Math.max(image.naturalWidth || 1, image.naturalHeight || 1);
    draw(c, image, ex - image.naturalWidth * k / 2, ey - image.naturalHeight * k / 2, image.naturalWidth * k, image.naturalHeight * k);
  }

  // ---------- photos ----------
  // Everyone who stays close is in the picture, and gets a copy in their own zoo book.
  const PHOTO = [240, 200];
  let photos = [];
  try { photos = (JSON.parse(store("photos") || "[]") || []).filter((p) => p && typeof p.src === "string" && p.src.startsWith("data:image/png") && typeof p.text === "string"); } catch (e) {}
  let photoShown = null;
  function takePhoto() {
    if (busy() || shooting || me.place !== "zoo") return;
    const a = beastNear(110);
    if (!a) return tip("Get close to an animal first.");
    if (online) Net.send({ k: "zphoto", a: a.i });
    countDown(a, true);
  }
  function countDown(a, mine) {
    if (!mine && (busy() || Math.hypot(a.x - me.x, a.y - me.y) > 170)) return;
    shooting = { a, mine, left: 3, count: 0 };
    a.still = 3.4;
    a.goal = null;
    if (!mine) tip("Photo time! Stay close to be in it.");
  }
  function photoStep(dt) {
    const s = shooting;
    s.left -= dt;
    const count = Math.ceil(s.left);
    if (count > 0 && count !== s.count) { s.count = count; big(String(count)); play("count", 0.7); }
    if (s.left < 0.35 && !s.posed) {
      s.posed = true;
      $("big").textContent = "";
      if (!s.a.left && !s.a.moving) { s.a.show = "2"; s.a.left = 1; }
      [me, ...visitors()].forEach((p) => { p.act = Math.max(p.act, 0.8); });
    }
    if (s.left > 0) return;
    shooting = null;
    const { a } = s;
    if (Math.hypot(a.x - me.x, a.y - me.y) > 170 || (busy() && !s.mine)) return;
    develop(a);
    play("shutter");
    $("world").classList.remove("flash"); void $("world").offsetWidth; $("world").classList.add("flash");
    const mind = lately(keyOf(a));
    if (clock - mind.photo > 45) { mind.photo = clock; earn(ZOO.photo); if (a.i !== GOLDEN) closer(a.kind, 2); }
    if (s.mine && !busy()) showPhoto(photos[0]); else tip("You're in the photo! It's in your zoo book.");
  }
  function develop(a) {
    const [w, h] = PHOTO;
    shot = { x: Math.round((a.x + (Math.abs(me.x - a.x) < 90 ? me.x : a.x)) / 2), y: Math.round(a.y - h / 2 + 24) + 26 };
    const keep = [cam.x, cam.y];
    const print = document.createElement("canvas");
    print.width = w; print.height = h;
    try {
      render();
      const pen = print.getContext("2d");
      pen.imageSmoothingEnabled = false;
      const place = WORLD.places.zoo;
      const left = Math.max(0, Math.min(place.w - w, shot.x - w / 2));
      const top = Math.max(0, Math.min(place.h - h, a.y + 24 - h));
      pen.drawImage(canvas, Math.round((left - cam.x) * scale), Math.round((top - cam.y) * scale), w * scale, h * scale, 0, 0, w, h);
    } finally { shot = null; [cam.x, cam.y] = keep; cam.snap = true; render(); }
    const who = [nameOf(myId), ...visitors().filter((p) => Math.hypot(p.x - a.x, p.y - a.y) < 170).map((p) => nameOf(p.id))];
    const words = (who.length > 1 ? who.slice(0, -1).join(", ") + " and " : "") + who[who.length - 1] + " with " + (a.i === GOLDEN ? "the golden " + ZOO.kinds[a.kind].name.toLowerCase() : ZOO.kinds[a.kind].the.toLowerCase());
    photos.unshift({ src: print.toDataURL("image/png"), text: words, day: new Date().toLocaleDateString() });
    photos.length = Math.min(photos.length, 12);
    while (photos.length) { // drop old ones if the device has no room
      try { localStorage.setItem("havoc-photos", JSON.stringify(photos)); break; } catch (e) { if (photos.length === 1) break; photos.pop(); }
    }
  }
  // The finished picture: a white frame with who is in it.
  async function framed(photo) {
    const image = new Image();
    image.src = photo.src;
    await image.decode();
    const [w, h] = PHOTO;
    const card = document.createElement("canvas");
    card.width = (w + 24) * 3; card.height = (h + 56) * 3;
    const pen = card.getContext("2d");
    pen.imageSmoothingEnabled = false;
    pen.scale(3, 3);
    pen.fillStyle = "#fff8ea"; pen.fillRect(0, 0, w + 24, h + 56);
    pen.fillStyle = "#2d1b3e"; pen.fillRect(10, 10, w + 4, h + 4);
    pen.drawImage(image, 12, 12);
    pen.textAlign = "center";
    let size = 15;
    do { size -= 1; pen.font = size + "px Havoc, sans-serif"; } while (size > 7 && pen.measureText(photo.text).width > w);
    pen.fillText(photo.text, w / 2 + 12, h + 32);
    pen.font = "9px Havoc, sans-serif"; pen.fillStyle = "#a8642a";
    pen.fillText("Holiday Havoc Zoo   " + (photo.day || ""), w / 2 + 12, h + 47);
    return card;
  }
  async function showPhoto(photo) {
    if (!photo) return;
    const card = await framed(photo).catch(() => null);
    if (!card || !open) return;
    photoShown = await new Promise((done) => card.toBlob(done, "image/png"));
    $("photo-pic").src = card.toDataURL("image/png");
    $("photo-pic").alt = photo.text;
    const file = new File([photoShown], "holiday-havoc-zoo.png", { type: "image/png" });
    $("photo-share").hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    if (open && !trip) panel("photo");
  }
  $("photo-save").addEventListener("click", () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(photoShown);
    link.download = "holiday-havoc-zoo.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  });
  $("photo-share").addEventListener("click", () => navigator.share({ files: [new File([photoShown], "holiday-havoc-zoo.png", { type: "image/png" })] }).catch(() => {}));

  function zooBook() {
    if (busy()) return;
    $("beasts").replaceChildren(...BEASTS.map((kind) => {
      const { hearts, known } = bonds.of(kind);
      const row = document.createElement("li");
      const pic = document.createElement("img");
      const name = document.createElement("span");
      const likes = document.createElement(known ? "img" : "b");
      const bar = document.createElement("progress");
      pic.src = `art/world/${theme}/zoo_${hearts >= ZOO.baby ? "baby_" : ""}${kind}0.png`;
      pic.alt = "";
      name.textContent = ZOO.kinds[kind].name;
      if (known) { likes.src = `art/world/${theme}/food_${ZOO.kinds[kind].food}.png`; likes.alt = "Likes " + ZOO.foods[ZOO.kinds[kind].food].toLowerCase(); } else likes.textContent = "?";
      bar.max = ZOO.baby; bar.value = hearts;
      bar.setAttribute("aria-label", hearts / 2 + " of 10 hearts");
      const goal = document.createElement("small");
      goal.textContent = hearts >= ZOO.baby ? "Has a baby" : hearts >= ZOO.ride ? "Ride it!" : (ZOO.ride - hearts) / 2 + " to ride";
      row.append(pic, name, likes, bar, goal);
      return row;
    }));
    $("photos").replaceChildren(...photos.map((photo) => {
      const cell = document.createElement("li");
      const button = document.createElement("button");
      const image = document.createElement("img");
      image.src = photo.src; image.alt = photo.text;
      button.append(image);
      button.addEventListener("click", () => showPhoto(photo));
      cell.append(button);
      return cell;
    }));
    panel("zoobook");
  }
  $("snap").addEventListener("click", takePhoto);
  $("book").addEventListener("click", zooBook);

  // ---------- fruits and the backpack ----------
  const stash = makeStash(() => store("chests"), (text) => store("chests", text));
  let wield = { key: "", left: 0 }; // the crazy weapon in use, and the seconds left
  let loots = []; // what flies out of a chest
  const spots = {}; // where chests can land, worked out once for each map
  let chestList = { key: "", list: [] };
  let chestTold = "";
  function chests() { // on this map, not opened by me yet
    if (!CHEST.starts[me.place]) return [];
    const now = chestsNow(me.place);
    const key = me.place + now.map((o) => o.slot);
    if (chestList.key !== key) {
      chestArt();
      if (!spots[me.place]) spots[me.place] = chestSpots(me.place, (x, y, half) => blocked(x, y, half));
      const list = [];
      now.forEach((o) => { const [x, y] = chestPlace(o, spots[me.place], list) || CHEST.starts[me.place]; list.push({ ...o, x, y, place: me.place }); });
      chestList = { key, list };
    }
    return chestList.list.filter((o) => !stash.done(me.place, o) || o.shut > clock);
  }
  const chestPicture = (o, open1 = "") => picture("ui/chest" + (o.kind === "wood" ? "" : "_" + o.kind) + open1);
  const chestArt = () => ["wood", "gold", "crate", "mystery"].forEach((kind) => { chestPicture({ kind }); chestPicture({ kind }, "_open"); });
  // A mystery box hops away a few times before it gives up.
  function runAway(chest) {
    if (chest.kind !== "mystery" || (chest.ran || 0) >= CHEST.runs) return false;
    const spot = spots[me.place].filter(([x, y]) => { const far = Math.hypot(x - chest.x, y - chest.y); return far > 110 && far < 240 && Math.hypot(x - me.x, y - me.y) > 110; });
    if (!spot.length) return false;
    chest.ran = (chest.ran || 0) + 1;
    chest.from = [chest.x, chest.y];
    chest.hop = clock + 0.55;
    [chest.x, chest.y] = pick(spot);
    play("boing");
    battle.spray(chest.from[0], chest.from[1] - 10, 16, ["#d28ae8", "#fff", "#8fe0f0"], 160);
    tip(chest.ran === 1 ? "Hey! It ran away. Catch it!" : "Again! It looks tired now.");
    return true;
  }
  const chestProps = () => chests().filter((o) => !o.shut).map((o) => ["chest", o.x, o.y, 52, 20, "chest", o]);
  function openChest(chest) {
    if (!chest || chest.shut || chest.hop > clock || stash.done(me.place, chest) || runAway(chest)) return;
    chest.shut = clock + 2.6; // stays open for a moment, then it is gone
    stash.open(me.place, chest); Goals.add("chest");
    me.act = 1;
    play("treasure");
    jolt = Math.max(jolt, 0.12);
    battle.spray(chest.x, chest.y - 20, chest.gold ? 70 : 40, ["#ffd64a", "#fff0a0", "#fff", chest.gold ? "#ff8ad0" : "#e0a030"], 280, "star");
    const got = [];
    let news = "";
    const strays = Object.keys(PETS).filter((key) => !owned.has(key) && !PETS[key].city && !PETS[key].cafe && !PETS[key].crown).sort((a, b) => PETS[a].price - PETS[b].price);
    chestLoot(chest.kind, strays).forEach((item) => {
      if (item.kind === "coins") { if (item.jackpot) { news = "Jackpot!"; play("win", 0.7); party1 = clock + 4; for (let i = 0; i < 3; i += 1) battle.spray(chest.x, chest.y - 30, 30, ["#ffd64a", "#ffe97a", "#e0a030"], 200 + i * 90); } earn(item.many, false); got.push(["perfect", "+" + item.many * (powered("lemon") ? FRUITS.lemon.coins : 1), true]); return; }
      if (item.kind === "pet") {
        owned.add(item.key); store("owned", [...owned].join(","));
        me.pet = item.key; store("pet", item.key);
        news = "A " + PETS[item.key].name.toLowerCase() + " was inside! It wants to come with you.";
        got.push([`world/${theme}/pet_${item.key}0`, PETS[item.key].name]); return;
      }
      if (item.kind === "fizz" && !fairFight()) {
        FRUIT_KEYS.forEach((key) => { if (FRUITS[key].lasts) powers[key] = Math.max(powers[key], CHEST.fizz); full[key] = Math.max(powers[key], FRUITS[key].lasts || 0); });
        news = "Super fizz! Every fruit power at once."; play("popping");
        got.push(["fizz", "Super fizz"]); return;
      }
      if (item.kind === "prank") {
        news = "Boo! Somebody packed a clown."; play("boing"); burst("confetti", chest.x, chest.y - 40);
        got.push(["prank", "Boo!"]); return;
      }
      if (item.kind === "crazy" && stash.add(item.key)) { got.push(["crazy_" + item.key, CRAZY[item.key].name]); return; }
      if (item.kind === "potion" && potions < POTION.most) { potions += 1; store("potions", potions); got.push(["potion", "Potion"]); return; }
      if (item.kind === "fruit") { const many = bag.add(item.key, item.many); if (many) { got.push(["fruit_" + item.key, "\u00D7" + many]); return; } }
      earn(30, false); got.push(["perfect", "+30", true]); // no room for it: coins instead
    });
    got.forEach(([icon, words, coin], i) => loots.push({ icon, words, coin, x: chest.x, y: chest.y - 26, to: (i - (got.length - 1) / 2) * 62, t: -i * 0.18 }));
    const weapon = got.find(([icon]) => icon.startsWith("crazy_"));
    tip(news || (weapon ? weapon[1] + "! Get it out of your backpack." : chest.gold ? "A golden chest! Lucky you." : chest.kind === "crate" ? "A crate full of fruit!" : "Treasure!"));
  }
  function wieldCrazy(key) {
    if (fairFight()) return tip(rounds.playing ? "Not during the rounds. Play fair!" : "No crazy weapons in this battle mode. Play fair!");
    if (me.place === "zoo" || FIELDS.has(me.place)) return tip("Not here, please. The animals like it quiet.");
    if (peaceful(me.place)) return tip("No fighting here. Everybody is shopping!");
    if (me.dead || trip) return;
    if (homeOf(me.place)) return tip("Not indoors! Mind the furniture.");
    if (inClouds(me.place)) return tip("Dragons don't like fighting. Take it back to town!");
    if (me.place === "mine") return tip("Careful, the ceiling! Not in the mine.");
    if (me.place === "moon") return tip("There is nobody to fight here. Take it back to Earth!");
    if (!stash.take(key)) return;
    wield = { key, left: CHEST.lasts };
    me.act = 0.6;
    play("back"); play("win", 0.4);
    battle.spray(me.x, me.y - 30, 46, [CRAZY[key].colour, "#fff"], 260, "star");
    tip(CRAZY[key].name + "! " + CRAZY[key].how + ".");
  }
  function chestStep(dt) {
    if (wield.left > 0) {
      wield.left = Math.max(0, wield.left - dt);
      if (!wield.left) { play("back", 0.5); tip("Your " + CRAZY[wield.key].name.toLowerCase() + " is used up."); }
    }
    me.crazy = wield.left > 0 && !fairFight() && (me.place === "arena" || (outdoors(me.place) && !peaceful(me.place))) ? wield.key : "";
    if (!me.crazy && me.boom && !fairFight() && (me.place === "arena" || (outdoors(me.place) && !peaceful(me.place) && me.place !== "zoo" && !FIELDS.has(me.place)))) me.crazy = "boom";
    const chip = $("power-crazy");
    const hide = !me.crazy || me.crazy === "boom"; // this one stays
    if (chip.hidden !== hide) chip.hidden = hide;
    if (!hide) {
      const src = "art/ui/crazy_" + me.crazy + ".png";
      if (chip.firstChild.getAttribute("src") !== src) chip.firstChild.setAttribute("src", src);
      chip.style.setProperty("--wait", ((1 - wield.left / CHEST.lasts) * 360).toFixed(0) + "deg");
    }
    loots = loots.filter((o) => (o.t += dt) < 2.2);
    const list = chests().filter((o) => !o.shut);
    const news = list.map((o) => o.place + o.i + "-" + o.slot).join();
    if (news !== chestTold && !trip && !busy() && !rounds.playing && list.length) {
      const fresh = list.some((o) => !chestTold.includes(o.place + o.i + "-" + o.slot));
      chestTold = news;
      if (fresh && !$("tip").classList.contains("show")) tip(list.some((o) => o.gold) ? "A golden chest is here somewhere!" : list.some((o) => o.kind === "mystery") ? "A mystery box is hiding here. It looks nervous." : list.some((o) => o.kind === "crate") ? "Someone lost a crate of fruit here." : "There is treasure here. Follow the arrow!");
    }
    if (!calm.matches) list.forEach((o) => { if (Math.random() < dt * 5) battle.spray(o.x + (Math.random() - 0.5) * 40, o.y - 10 - Math.random() * 30, 1, ["#fff0a0", "#ffd64a", "#fff"], 24, "star"); });
  }
  function drawChest(o) {
    const still1 = calm.matches;
    const fly = o.hop > clock && !still1 ? (o.hop - clock) / 0.55 : 0; // on its way to the next place
    const x = o.x + (fly ? (o.from[0] - o.x) * fly : 0);
    const y = o.y + (fly ? (o.from[1] - o.y) * fly : 0);
    const pulse = still1 ? 0.8 : 0.75 + Math.sin(clock * 2.6 + o.i) * 0.25;
    const colour = { gold: "255,150,210", mystery: "200,140,255", crate: "170,236,130" }[o.kind] || "255,226,120";
    if (!o.shut) { // a beam of light to find it by
      const beam = c.createLinearGradient(0, y - 170, 0, y);
      beam.addColorStop(0, `rgba(${colour},0)`); beam.addColorStop(1, `rgba(${colour},${0.5 * pulse})`);
      c.fillStyle = beam;
      c.beginPath(); c.moveTo(x - 30, y - 170); c.lineTo(x + 30, y - 170); c.lineTo(x + 17, y); c.lineTo(x - 17, y); c.fill();
    }
    c.fillStyle = "rgba(45,27,62,.28)"; c.beginPath(); c.ellipse(x, y - 1, 24, 6, 0, 0, 7); c.fill();
    if (o.shut) c.globalAlpha = Math.max(0, Math.min(1, (o.shut - clock) * 2));
    const image = chestPicture(o, o.shut ? "_open" : "");
    const hop = fly ? Math.abs(Math.sin(fly * 6.283)) * 34 : o.shut || still1 ? 0 : Math.max(0, Math.sin(clock * 2.2 + o.i * 2) - 0.86) * 40;
    draw(c, image, x - 23, Math.round(y - 38 - hop));
    c.globalAlpha = 1;
  }
  function drawLoot({ x: cx, y: cy, w, h }) {
    loots.forEach((o) => {
      if (o.t < 0) return;
      const k = 1 - (1 - Math.min(1, o.t / 0.5)) ** 3;
      const x = Math.round(Math.max(cx + 40, Math.min(cx + w - 40, o.x + o.to * k)));
      const y = Math.round(o.y - 58 * k);
      c.globalAlpha = Math.min(1, (2.2 - o.t) * 3);
      c.fillStyle = "rgba(255,246,200,.6)"; c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill();
      if (o.coin) { [["#2d1b3e", 13], ["#ffd64a", 11], ["#e0a030", 7], ["#ffe97a", 5]].forEach(([ink, r]) => { c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); } else {
        const image = picture(o.icon.includes("/") ? o.icon : "ui/" + o.icon);
        draw(c, image, x - Math.round(image.naturalWidth / 2), y - Math.round(image.naturalHeight / 2));
      }
      c.font = "12px Havoc, sans-serif"; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "#2d1b3e";
      const lines = o.icon.startsWith("crazy_") ? o.words.split(" ") : [o.words];
      lines.forEach((line, i) => { c.strokeText(line, x, y + 32 + i * 12); c.fillStyle = "#fff"; c.fillText(line, x, y + 32 + i * 12); });
      c.globalAlpha = 1;
    });
    if (rounds.playing || shot || trip) return;
    chests().forEach((o) => { // an arrow at the edge of the picture
      if (o.shut || (o.x > cx + 10 && o.x < cx + w - 10 && o.y > cy + 20 && o.y < cy + h + 14)) return;
      const mx = cx + w / 2;
      const my = cy + h / 2;
      const a = Math.atan2(o.y - 20 - my, o.x - mx);
      const k = Math.min((w / 2 - 30) / Math.abs(Math.cos(a) || 0.001), (h / 2 - 62) / Math.abs(Math.sin(a) || 0.001));
      const x = mx + Math.cos(a) * k;
      const px = canvas.width / canvas.clientWidth / scale; // one screen pixel
      const tall = canvas.clientHeight > 500;
      const low = Math.abs(x - mx) > w / 5 ? (tall ? 290 : 220) : 30;
      const y = Math.max(cy + (tall ? 150 : 88) * px, Math.min(cy + h - low * px, my + Math.sin(a) * k)); // clear of the buttons
      c.save(); c.translate(x, y);
      c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
      c.rotate(a); c.beginPath(); c.moveTo(13, -11); c.lineTo(27, 0); c.lineTo(13, 11); c.fill();
      c.fillStyle = { gold: "#ff9ed2", mystery: "#c89aff", crate: "#a6e07a" }[o.kind] || "#ffd64a"; c.beginPath(); c.moveTo(14, -7); c.lineTo(23, 0); c.lineTo(14, 7); c.fill();
      c.beginPath(); c.arc(0, 0, 14.500, 0, 7); c.fill();
      c.rotate(-a);
      const image = chestPicture(o);
      if (image.naturalWidth) c.drawImage(image, -11.500, -10, 23, 20);
      c.restore();
    });
  }
  // ---------- levels ----------
  let xp = Math.min(1e7, whole(store("xp")));
  let level = 0;
  let left1 = 0; // experience since the last level
  me.gun = Object.hasOwn(GUNSKINS, store("gunskin") || "") ? store("gunskin") : "";
  me.boom = owned.has("boom") && store("boom") === "1";
  me.guard = owned.has(store("guard")) && GUARDS[store("guard")] && !GUARDS[store("guard")].pet ? store("guard") : store("guard") === null && owned.has("skydragon") ? "skydragon" : "";
  function countLevel() {
    let rest = xp; let lv = 1;
    while (lv < LEVELS.most && rest >= LEVELS.need(lv)) { rest -= LEVELS.need(lv); lv += 1; }
    left1 = rest;
    const more = level && lv > level;
    level = lv;
    return more;
  }
  function levelNow() { if (!level) countLevel(); return level; }
  function gainXp(many) {
    const add = Math.round(many * (treated("brain") ? TREAT.brain : 1) * Gold.wise * (1 + Perks.sum("wise")));
    if (!(add > 0) || levelNow() >= LEVELS.most) return;
    xp += add;
    store("xp", xp);
    if (countLevel()) { tip("Level " + level + "! You hit " + Math.round((LEVELS.hits(level) - 1) * 100) + "% harder."); play("win", 0.7); battleStars(); }
    showLevel();
  }
  function battleStars() { if (WORLD.places[me.place]) battle.spray(me.x, me.y - 30, 50, ["#ffd64a", "#fff", "#8ffce0", "#ff9ad0"], 260, "star"); }
  function showLevel() {
    const full = levelNow() >= LEVELS.most;
    const part = full ? 1 : left1 / LEVELS.need(level);
    $("level").querySelector("b").textContent = level;
    $("level").style.setProperty("--part", (part * 100).toFixed(1) + "%");
    $("level").setAttribute("aria-label", "Level " + level);
    $("power-level").textContent = "Level " + level;
    $("power-bar").style.setProperty("--part", (part * 100).toFixed(1) + "%");
    $("power-bar").textContent = full ? "Highest level!" : Math.floor(left1).toLocaleString("en") + " / " + LEVELS.need(level).toLocaleString("en");
    $("power-hits").textContent = "+" + Math.round((LEVELS.hits(level) - 1) * 100) + "% damage, but not in the arena";
  }
  function powerPanel() {
    if (busy()) return;
    fishing.stop();
    showLevel(); showTrigger();
    panel("power");
  }
  $("level").addEventListener("click", powerPanel);
  setTimeout(showLevel, 0);
  ["books", "guards", "refine", "trophies"].forEach((kind) => $("to-" + kind).addEventListener("click", () => wingShop(kind, kind === "trophies" ? BOSSES[season].loot[0] : kind === "guards" ? me.guard : "")));
  $("boss-switch").addEventListener("click", () => Boss.toggle());
  $("bosscall").addEventListener("click", () => {
    if (busy() || rounds.playing) return;
    if (Boss.on) return powerPanel(); // here you can switch it off again
    play("gong");
    Boss.toggle();
    tip(BOSSES[bossSeason()].name + " is coming! Look for the red bar.");
  });

  // ---------- the danger level ----------
  function setDanger(v, who = "") {
    v = DANGER.cap(v); if (v === danger) return;
    danger = v;
    if (mobKeeper() === myId) mobs.clear(); // the new ones are as strong as you asked for
    if (who) tip(who + " set the danger to " + v + ".");
    showDanger();
  }
  function showDanger() {
    $("danger").querySelector("b").textContent = danger;
    if (panelOpen !== "dangers") return;
    const open = DANGER.open(levelNow()); const times = (k) => "\u00d7" + (k < 10 ? Math.round(k * 10) / 10 : Math.round(k));
    $("danger-level").value = danger; $("danger-now").textContent = danger;
    $("danger-pips").replaceChildren(...Array.from({ length: DANGER.most }, (_, i) => { const s = document.createElement("i"); s.className = i < danger ? "on" : i < open ? "" : "shut"; return s; }));
    $("danger-mob").style.scale = 0.7 + danger * 0.06; $("danger-mob").style.filter = danger > 3 ? "drop-shadow(0 0 " + (danger + 4) + "px " + (danger > 8 ? "#d65aff" : danger > 6 ? "#ff465a" : "#ff963c") + ")" : "";
    $("danger-health").textContent = times(DANGER.health(danger)); $("danger-bite").textContent = times(DANGER.bite(danger)); $("danger-coins").textContent = times(DANGER.coins(danger)); $("danger-gems").textContent = times(DANGER.gems(danger));
    $("danger-say").textContent = open < DANGER.most ? "Level " + open * DANGER.per + " opens danger " + (open + 1) + "." : danger > 1 ? "Watch out for the big ones with a crown!" : "Slide to make the monsters stronger.";
  }
  function dangerPanel() {
    if (busy() && panelOpen !== "power") return;
    fishing.stop();
    const doom = season === "doom";
    $("danger-mob").src = "art/world/" + theme + "/mob_" + (doom ? "brute" : "goo") + "0.png";
    panel("dangers"); showDanger();
  }
  $("danger").addEventListener("click", dangerPanel);
  $("to-danger").addEventListener("click", dangerPanel);
  $("danger-level").addEventListener("input", () => {
    const wish = Number($("danger-level").value); const open = DANGER.open(levelNow());
    if (wish > open) { play("nibble", 0.4); if (danger >= open) return showDanger(); }
    setDanger(Math.min(wish, Math.max(open, danger))); store("danger", danger); play("tick", 0.6); showDanger();
  });
  $("danger-level").addEventListener("change", () => { if (online) Net.send({ k: "danger", v: danger }); });
  setTimeout(showDanger, 0);

  $("hungry").addEventListener("click", () => { // straight to the one that waits longest
    const a = Farm.starving()[0];
    if (!a || busy() || rounds.playing) return;
    if (me.fly) land();
    fishing.stop();
    travel({ dir: [0, 0], to: "farm", at: [a.x - 34, a.y + 6] });
  });
  function showHungry() {
    const many = !rounds.playing && !fixing && me.place !== "arena" ? Farm.starving().length : 0;
    const box = $("hungry");
    if (box.hidden === many > 0) box.hidden = !many;
    const badge = box.querySelector("b");
    if (many && badge.textContent !== String(many)) { badge.textContent = many; box.setAttribute("aria-label", many + " hungry on your farm. Go there"); }
  }

  // ---------- the season boss and the battle pets ----------
  const onMap = () => [Object.assign(Object.create(me), { id: myId, inside: driving(me) || me.fly || Boolean(me.mount) || Space.open || Dive.open || Voyage.open }), ...neighbours().map((p) => Object.assign(Object.create(p), { inside: driving(p) || p.fly || Boolean(p.mount) }))];
  const bossSeason = () => (theme === "xmas" && season !== "doom" ? "winter" : season);
  const Boss = makeBoss({
    me, myId: () => myId, tip, calm: () => calm.matches, picture,
    danger: () => danger, all: () => [myId, ...[...others.keys()].filter((id) => heroes[id])],
    on: (place) => [...(me.place === place ? [Object.assign(Object.create(me), { id: myId })] : []), ...[...others].filter(([id, p]) => p.place === place && heroes[id]).map(([id, p]) => { p.id = id; return p; })],
    mighty: (id) => mighty(id), season: bossSeason, online: () => online, send: (data) => Net.send(data), play: (name, loud) => play(name, loud),
    spray: (...args) => battle.spray(...args), shake(s) { jolt = Math.max(jolt, s); },
    strike(damage, kx, ky) { strike(damage, kx, ky, 0, ""); if (me.dead) { me.back = 4; tip("Knocked out! You are back in the fight in 4 seconds."); } },
    dodges: () => leap.left > 0, standing: () => onFoot() && !busy(),
    levelOf: (id) => (id === myId ? levelNow() : (others.get(id) || {}).lv || 1), nameOf: (id) => (id === myId ? names[myId] || "You" : nameOf(id)),
    won: bossLoot, changed: showTrigger,
  });
  const pack = { wall: (x, y) => petWall(x, y),
    foes: () => (rounds.playing || peaceful(me.place) || !outdoors(me.place) ? [] : [...mobs.list, ...(Boss.foe ? [Boss.foe] : [])]),
    owns: (id) => id === myId, heal(many) { if (me.hp && !me.dead) me.hp = Math.min(BATTLE.HP, me.hp + many); }, calm: () => calm.matches, picture, spray: (...args) => battle.spray(...args), play: (name, foe) => play(name, 0.35 * near(foe.x, foe.y)),
    hit(foe, damage, slow) { damage *= (1 + Refine.bonus("guard")) * (me.guard === "skydragon" || me.guard === "skywhale" ? Isle.stronger : 1); if (foe.boss) hitBoss(foe, damage, false); else if (mobs.list.includes(foe)) hitMob(foe, damage, 0, 0, slow, false); },
  };
  const guards = makeGuards(pack);
  const petFight = makeGuards({ ...pack, hit(foe, damage, slow) { damage *= 1 + Refine.bonus("guard"); if (foe.boss) hitBoss(foe, damage, false); else if (mobs.list.includes(foe)) hitMob(foe, damage, 0, 0, slow, false); } }); // pets who fight
  function showTrigger() {
    const now = Boss.now;
    const which = BOSSES[now ? now.season : bossSeason()];
    const face = "art/boss/" + (now ? now.season : bossSeason()) + "0.png";
    if ($("boss-face").getAttribute("src") !== face) $("boss-face").src = face;
    $("boss-name").textContent = which.name;
    $("boss-switch").classList.toggle("on", Boss.on);
    $("boss-switch").setAttribute("aria-checked", Boss.on);
    $("boss-say").textContent = now ? "It is " + BOSSLAND[now.place].name + " right now!" : Boss.on ? "On its way: " + Math.ceil(Boss.wait) + "s" : "Switch it on, and the boss of the season comes to the maps.";
    $("boss-loot").replaceChildren(...which.loot.map((key) => { const pic = document.createElement("canvas"); pic.width = pic.height = 84; goodPaint(pic, "trophies", key); pic.className = owned.has(key) ? "yours" : ""; pic.title = TROPHIES[key].name + ": " + TROPHIES[key].how; return pic; }));
  }
  let bossShown = "";
  let tuneBeat = 0;
  let tuneNext = 0;
  function showBoss() { // the bar on top, or the way to the boss
    showHungry();
    const now = Boss.now;
    const call1 = Boolean(outdoors(me.place) && !rounds.playing && !fixing && $("fight").hidden);
    if ($("bosscall").hidden === call1) $("bosscall").hidden = !call1;
    const call2 = call1 && !peaceful(me.place); if ($("danger").hidden === call2) $("danger").hidden = !call2;
    const face1 = "art/boss/" + (now ? now.season : bossSeason()) + "0.png";
    if ($("bosscall").firstChild.getAttribute("src") !== face1) $("bosscall").firstChild.src = face1;
    $("bosscall").classList.toggle("on", Boss.on);
    if (panelOpen === "power" && Boss.on && !now) $("boss-say").textContent = "On its way: " + Math.ceil(Boss.wait) + "s";
    const here = now && now.place === me.place;
    const show = now && !rounds.playing && me.place !== "arena" && !busy();
    const total = now ? Object.values(now.hurt).reduce((a, b) => a + b, 0) : 0;
    const mine1 = total ? Math.round((now.hurt[myId] || 0) / total * 100) : 0;
    const text1 = !show ? "" : [here, now.season, Math.ceil(now.hp / now.max * 200), here ? mine1 : 0, now.place].join();
    if (text1 !== bossShown) {
      bossShown = text1;
      $("bossbar").hidden = !show;
      if (show) {
        $("bossbar").classList.toggle("away", !here);
        $("bossbar").querySelector("img").src = "art/ui/season_" + now.season + ".png";
        $("bossbar").querySelector("b").textContent = here ? BOSSES[now.season].name + (now.tier > 1 ? " (danger " + now.tier + ")" : "") : "Boss " + BOSSLAND[now.place].name + "! Go?";
        $("bossbar").querySelector("small").textContent = here && total && Object.keys(now.hurt).length > 1 ? "You: " + mine1 + "%" : "";
        $("bossbar").querySelector("i").style.setProperty("--part", (now.hp / now.max * 100).toFixed(1) + "%");
      }
    }
    if (here && !calm.matches && clock > tuneNext && !me.dead && !busy()) { // drums while it lasts
      tuneNext = Math.max(clock, tuneNext + 0.2) + (now.hp < now.max / 2 ? -0.03 : 0);
      if (tuneNext < clock + 0.1) tuneNext = clock + 0.18;
      const bass = [98, 98, 0, 98, 117, 0, 98, 131, 98, 98, 0, 98, 147, 131, 117, 0][tuneBeat % 16];
      if (bass) TRIPS.tune(bass, 0.22, "triangle");
      if (tuneBeat % 4 === 2) TRIPS.tune([392, 466, 440, 587][(tuneBeat >> 2) % 4], 0.16, "square");
      tuneBeat += 1;
    }
  }
  $("bossbar").addEventListener("click", () => {
    const now = Boss.now;
    if (!now || now.place === me.place || busy() || rounds.playing) return;
    if (me.fly) land();
    me.drive = false;
    travel({ dir: [0, 1], to: now.place, at: [BOSSLAND[now.place].x - 170, BOSSLAND[now.place].y + 24], ready: true });
  });
  // Everybody who hurt it gets something: the more damage, the more loot.
  function bossLoot({ season: when, hurt, tier = 1 }) {
    const total = hurt.reduce((sum, [, d]) => sum + d, 0) || 1;
    const part = (hurt.find(([id]) => id === myId) || [0, 0])[1] / total;
    if (!part) return;
    const fair = Math.min(2, part * hurt.length); // 1 is an equal share
    const { name, loot } = BOSSES[when];
    const sum = Math.round((400 + 900 * fair) * DANGER.coins(tier));
    const some1 = Math.round((2 + 3 * fair) * DANGER.gems(tier));
    const learned = Math.round((80 + 180 * fair) * DANGER.gems(tier));
    because("boss", () => earn(sum, false, false));
    gems += some1; store("gems", gems);
    gainXp(learned);
    let dry = whole(store("bossdry"));
    const lacks = loot.filter((key) => !owned.has(key));
    let prize = "";
    if (lacks.length && Math.random() < 0.25 + 0.25 * fair + 0.25 * dry + DANGER.prize(tier)) { prize = pick(lacks); owned.add(prize); store("owned", [...owned].join(",")); dry = 0; } else dry += 1;
    store("bossdry", dry);
    const tile = (src, words, big) => { const box = document.createElement("div"); box.className = big ? "big" : ""; if (typeof src === "string") { const image = document.createElement("img"); image.src = src; image.alt = ""; box.append(image); } else box.append(src); const label1 = document.createElement("span"); label1.textContent = words; box.append(label1); return box; };
    const coinIcon = document.createElement("i"); coinIcon.className = "coin";
    const gemIcon = document.createElement("i"); gemIcon.className = "coin gem";
    const tiles = [tile(coinIcon, "+" + sum.toLocaleString("en")), tile(gemIcon, "+" + some1), tile("art/boss/xp1.png", "+" + learned)];
    if (prize) { const pic = document.createElement("canvas"); pic.width = pic.height = 168; goodPaint(pic, "trophies", prize); tiles.unshift(tile(pic, TROPHIES[prize].name, true)); }
    $("win-title").textContent = name + (tier > 1 ? " (danger " + tier + ")" : "") + " is beaten!";
    $("win-loot").replaceChildren(...tiles);
    $("win-hurt").replaceChildren(...hurt.slice().sort((a, b) => b[1] - a[1]).map(([id, d]) => { const row = document.createElement("li"); const who = document.createElement("span"); const many = document.createElement("b"); who.textContent = id === myId ? names[myId] || "You" : heroes[id] ? nameOf(id) : "Somebody"; many.textContent = d.toLocaleString("en"); row.className = id === myId ? "me" : ""; row.style.setProperty("--part", d / total * 100 + "%"); row.append(who, many); return row; }));
    $("win-note").textContent = prize ? TROPHIES[prize].how + ", as long as you wear it." : lacks.length ? "No boss gear this time. Your luck grows with every try." : "You have all the gear of this boss.";
    $("win-wear").hidden = !prize;
    $("win-wear").onclick = () => { SHOPS.trophies.put(prize, true); panel(""); play("win", 0.6); battleStars(); };
    setTimeout(() => { if (!busy()) { panel("bosswin"); play("treasure"); } else tip(name + " is beaten: +" + sum + " coins" + (prize ? " and " + TROPHIES[prize].name : "") + "!"); }, 1700);
  }

  // ---------- the rocket on the Moon ----------
  const seenDinos = () => { const v = Number(store("dinos")); return Number.isInteger(v) && v > 0 && v < 256 ? v : 0; };
  const TRIPS = {
    id: () => myId,
    hero: (id) => heroes[id],
    fit: (id) => (id === myId ? me.fit : (others.get(id) || {}).fit) || PLAIN,
    name: (id) => (id === myId ? names[id] || "You" : nameOf(id)),
    players: () => [myId, ...[...others.keys()].filter((id) => heroes[id])],
    online: () => online,
    send: (data) => Net.send(data),
    figure, tip,
    play: (name, loud) => play(name, loud),
    calm: () => calm.matches,
    tune(pitch, length, type) { this.note(pitch, length, type, tunes); }, // a note of the music
    note(pitch, length, type, way = output) {
      try {
        const out = speaker();
        const osc = out.createOscillator();
        const gain = out.createGain();
        osc.type = type;
        osc.frequency.value = pitch;
        gain.gain.setValueAtTime(type === "square" ? 0.018 : 0.045, out.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0005, out.currentTime + length);
        osc.connect(gain).connect(way());
        osc.start(); osc.stop(out.currentTime + length);
      } catch (e) {}
    },
    earn: (many) => earn(many, false),
    gems(many) { many = extra(many, "gem"); gems += many; store("gems", gems); },
    wingsOf: (id) => (id === myId ? me.wings : (others.get(id) || {}).wings) || "",
    drawWings,
    shop: () => wingShop(),
    record(bits) {
      const before = seenDinos();
      store("dinos", before | bits);
      return DINOS.filter((_, i) => bits & ~before & (1 << i)).length * 10;
    },
    opened() {
      hush(); keys.clear(); dropStick(); fishing.stop();
      if (closetOpen) closet(false);
      closeChooser(false);
      if (albumOpen) album(false);
      if (panelOpen) panel("");
      if (fixing) fix(false);
      Arcade.close(); Stories.close(); Sea.close(); PetShow.close(); Yacht.leave();
      attacking = freeFire = running = false;
      $("space-call").hidden = true;
    },
    closed() { keys.clear(); dropStick(); cam.snap = true; document.activeElement?.blur(); },
  };
  const Space = makeSpace({ ...TRIPS, earn: (many) => because("space", () => earn(many, false)) });
  // ---------- the submarine at the lake ----------
  const seenSea = () => { const v = Number(store("sea")); return Number.isInteger(v) && v > 0 && v < 2 ** SEA_KEYS.length ? v : 0; };
  const Dive = makeDive({
    ...TRIPS,
    earn: (many) => because("sea", () => earn(many, false)),
    pearls(many) { many = extra(many, "pearl"); pearls += many; store("pearls", pearls); },
    shop: () => wingShop("sea"),
    book: () => seaBook(),
    record(bits) {
      const before = seenSea();
      store("sea", before | bits);
      return SEA_KEYS.filter((_, i) => bits & ~before & (1 << i)).length * 10;
    },
  });
  const Work = makeWork({ ...TRIPS, earn: (many) => because("jobs", () => earn(many, false)), store }); // the diner and the chip workshop
  const Fair = makeFair({ ...TRIPS, earn: (many) => because("fair", () => earn(many, false)), store, sky: () => SKY.now() }); // everything at the fun fair
  const wallet = { coins: () => coins, money(n) { if (coins + n < 0) return false; coins += n; store("coins", coins); showCoins(); return true; } };
  const purseFor = (what) => ({ coins: () => coins, money: (n) => because(what, () => wallet.money(n)) }); // the money book wants to know
  const Bets = makeBets({ ...TRIPS, store, ...purseFor("bets"), sky: () => SKY.now() }); // the horses and the stock exchange
  // your farm goes on wherever you are
  const Weather = makeWeather({ picture, season: () => season, play: (name, loud) => play(name, loud) }); // weather events
  const Farm = makeFarm({ store, tip: (text) => tip(text), play: (name, loud) => play(name, loud), calm: () => calm.matches, theme: () => theme, ...purseFor("farm"), shop: (kind, first) => wingShop(kind, first) });
  const Crops = makeCrops({ store, tip: (text) => tip(text), play: (name, loud) => play(name, loud), calm: () => calm.matches, theme: () => theme, ...purseFor("crops"), xp: (many) => gainXp(many), shop: (kind, first) => wingShop(kind, first) });
  const Hunt = makeHunt({ store, tip: (text) => tip(text), play: (name, loud) => play(name, loud), ...purseFor("hunt"), xp: (many) => gainXp(many), wield: () => { const fit = [...me.fit]; fit[4] = "bow"; dress(fit); }, armed: () => Boolean(battle.armOf(me)), shop: (kind) => wingShop(kind) });
  const Pawn = makePawn({ store, tip: (text) => tip(text), play: (name, loud) => play(name, loud), owned, keep: () => store("owned", [...owned].join(",")), costs, shopOf, SHOPS, off: undress, ...purseFor("pawn"), shop: (kind, first) => wingShop(kind, first) });
  const Bank = makeBank({ store, tip: (text) => tip(text), play: (name, loud) => play(name, loud), level: () => levelNow(), panel, open: () => panelOpen === "bank", ...purseFor("bank") });
  const Club = makeClub({ friend: (id) => others.get(id), wear: () => wingShop("clothes"), store, tip: (text) => tip(text), play: (name, loud) => play(name, loud), calm: () => calm.matches, picture, panel, open: () => panelOpen, speaker, output, music: tunes, place: () => me.place, me, ...purseFor("food"), online: () => online, send: (data) => Net.send(data), nameOf: (id) => nameOf(id), theme: () => theme });
  const Trade = makeTrade({
    store, tip: (text) => tip(text), play: (name, loud) => play(name, loud), panel, open: () => panelOpen === "trade", online: () => online, me: () => myId, send: (data) => Net.send(data), name: (id) => nameOf(id) || "Your friend",
    friends: () => Net.players.filter((p) => online && p.id !== myId && heroes[p.id]).map((p) => ({ id: p.id, name: nameOf(p.id), get face() {
      const face = document.createElement("canvas"); face.width = face.height = 48;
      const pen = face.getContext("2d"); pen.translate(24, 0); figure(pen, heroes[p.id], (others.get(p.id) || {}).fit || PLAIN, 0, 0, 0, FRAME, 1);
      return face;
    } })),
    have: () => [coins, gems, pearls],
    add([c1, g1, p1]) { coins += c1; gems += g1; pearls += p1; store("coins", coins); store("gems", gems); store("pearls", pearls); because("friends", showCoins); },
  });
  $("gift").addEventListener("click", () => { if (busy() || rounds.playing) return; hush(); fishing.stop(); Trade.show(); });
  const Daily = makeDaily({ store, play: (name, loud) => play(name, loud), panel, gems(many) { gems += many; store("gems", gems); }, earn: (many) => because("quests", () => earn(many, false, false)) });
  const near2 = (name, loud) => play(name, loud);
  const Estate = makeEstate({ store, tip: (text) => tip(text), play: near2, calm: () => calm.matches, theme: () => theme, picture, ...purseFor("estate"), xp: (many) => gainXp(many), shop: (kind, first) => wingShop(kind, first) });
  const Park = makePark({ store, tip: (text) => tip(text), play: near2, calm: () => calm.matches, theme: () => theme, picture, ...purseFor("park"), xp: (many) => gainXp(many), shop: (kind, first) => wingShop(kind, first), helped: () => Estate.state.help, boost: (what) => Estate.boost(what), film: (n, done) => { hush(); fishing.stop(); Stories.start({ film: n, play: (...what) => play(...what), sound: () => [speaker(), output()], done() { keys.clear(); dropStick(); done?.(); } }); } });
  const Manor = makeManor({ store, picture, theme: () => theme, me, owns: (k) => Villa.mine.has(k), online: () => online, send: (data) => { if (online) Net.send(data); }, id: () => myId, friends: () => [...others].filter(([id]) => heroes[id]),
    changed() { me.sit = -1; target = null; build(); others.forEach((p) => { if (p.place === me.place) p.sit = -1; }); Party.moved(); } });
  const Villa = makeVilla({ store, tint: (name, k) => Manor.tint(name, k), doors: (k) => Manor.doors(k), enter(k, id) { Manor.to(id || myId); travel({ dir: [0, 0], to: "villa" + k, at: [id && id !== myId ? 532 : 500, 590] }); },
    choose(ids, then) { chooser("Whose house?", ids.map((id) => ({ key: id, label: id === myId ? "Your house" : nameOf(id), how: id === myId ? "Your house" : nameOf(id) + "\u2019s house", draw(thumb) { const face = document.createElement("canvas"); face.width = face.height = 84; const pen = face.getContext("2d"); pen.imageSmoothingEnabled = false; pen.translate(42, 6); figure(pen, heroes[id], id === myId ? me.fit : (others.get(id) || {}).fit || PLAIN, 0, 0, 0, FRAME, 1); thumb.append(face); } })), ids[0], then); }, tip: (text) => tip(text), play: near2, picture, xp: (many) => gainXp(many), shop: (kind, first) => wingShop(kind, first), close: () => panel(""), party: () => battleStars(), sky: () => SKY.now(), theme: () => theme });
  const Chill = makeChill({ store, speaker, music: tunes, panel, tip: (text) => tip(text), online: () => online, send: (data) => Net.send(data), nameOf: (id) => nameOf(id), here: () => atSea() });
  const Sea = makeSeaView({ sky: () => SKY.now(), play: near2, speaker, output, calm: () => calm.matches, music: () => Chill.open(), panel: () => panelOpen, pet: () => me.pet && worldPicture("pet_" + petLook(me.pet) + "0"), done() { keys.clear(); dropStick(); } });
  const atSea = () => me.place === "bay" || Villa.roomOf(me.place) >= 0;
  const slotKey = (slot) => (slot === "weapon" ? me.fit[4] : slot === "outfit" ? me.fit[0] : slot === "jewel" ? me.fit[6] : slot === "wings" ? me.wings : me.guard) || "";
  const slotPart = { weapon: 4, outfit: 0, jewel: 6 };
  const Refine = makeRefine({
    store, tip: (text) => tip(text), play: near2, party: () => battleStars(), worn: slotKey,
    nameOf: (slot, key) => (slot === "guard" ? GUARDS[key].name : slot === "wings" ? WINGS[key].name : (PARTS[slotPart[slot]].list.find(([k]) => k === key) || ["", "Gear"])[1]),
    icon: (slot, key) => (slot === "weapon" ? `outfits/weapon-${heroes[myId]}-${key}` : slot === "outfit" ? `outfits/clothes-${heroes[myId]}-${key}` : slot === "wings" ? "space/wing_" + key : slot === "guard" ? (key === "skydragon" ? "dragon/icon" : key === "skywhale" ? "dragon/whale_icon" : "boss/guard_" + GUARDS[key].art + "0") : "ui/crown"),
    figure(pen, slot, x, y, t) {
      pen.save(); pen.translate(x, y); pen.scale(2.7, 2.7); pen.imageSmoothingEnabled = false;
      if (slot === "guard" && me.guard === "skydragon") drawDragonPal(pen, picture, 0, -30, 1, t);
      else if (slot === "guard" && me.guard === "skywhale") drawStarWhale(pen, picture, 0, -36, 1, t, { size: 0.62 });
      else if (slot === "guard") { const image = picture("boss/guard_" + GUARDS[me.guard].art + (Math.floor(t * 4) % 2)); if (image.naturalWidth) pen.drawImage(image, -36, -56); } else {
        if (me.wings) drawWings(pen, me.wings, 0, -30, 1, t, true);
        figure(pen, heroes[myId], me.fit, Math.floor(t * 2.2) % 2, 0, -65, FRAME, 1);
      }
      pen.restore();
    },
  });
  const Isle = makeIsle({ store, tip: (text) => tip(text), play: near2, picture, me, calm: () => calm.matches, theme: () => theme, time: () => clock, online: () => online, send: (data) => Net.send(data), xp: (many) => gainXp(many), shop: (kind, first) => wingShop(kind, first),
    blocked: (x, y) => blocked(x, y), here: (id) => (others.get(id) || {}).place === "sky", earn: (many) => because("dragon", () => earn(many, true, false)),
    gems(many) { gems += many; store("gems", gems); gains.push({ text: "+" + many + (many > 1 ? " gems" : " gem"), life: 1.6 }); }, pearls(many) { pearls += many; store("pearls", pearls); gains.push({ text: "+" + many + (many > 1 ? " pearls" : " pearl"), life: 1.6 }); },
    boost(seconds) { ["pepper", "zoom", "lemon"].forEach((kind) => { powers[kind] = Math.max(powers[kind], seconds); full[kind] = powers[kind]; }); if (me.hp) me.hp = BATTLE.HP; } });
  const plus = { gems(many) { gems += many; store("gems", gems); gains.push({ text: "+" + many + (many > 1 ? " gems" : " gem"), life: 1.6 }); }, pearls(many) { pearls += many; store("pearls", pearls); gains.push({ text: "+" + many + (many > 1 ? " pearls" : " pearl"), life: 1.6 }); },
    boost(seconds) { ["pepper", "zoom", "lemon"].forEach((kind) => { powers[kind] = Math.max(powers[kind], seconds); full[kind] = powers[kind]; }); if (me.hp) me.hp = BATTLE.HP; } };
  const newMap = (place, what) => ({ store, tip: (text) => tip(text), play: near2, picture, me, calm: () => calm.matches, theme: () => theme, time: () => clock, online: () => online, send: (data) => Net.send(data), id: () => myId, nameOf: (id) => (id === myId ? names[myId] || "" : nameOf(id)), here: (id) => (others.get(id) || {}).place === place, ...purseFor(what), ...plus,
    earn: (many) => because(what, () => earn(many, true, false)), xp: (many) => gainXp(many), shop: (kind, first) => wingShop(kind, first), figure: (pen, x, y) => figure(pen, heroes[myId], me.fit, calm.matches ? 0 : Math.floor(clock * 2.2) % 2, x, y, FRAME, 1) });
  const atHost = () => [...others].filter(([id, p]) => heroes[id] && p.place === me.place).map(([id]) => id);
  const Party = makeParty({ ...newMap("bay", "party"), music: () => { if (Chill.on) return; Chill.wake(); }, house: () => ({ k: Manor.here(), host: Manor.host, mine: Manor.isMine() }), song: () => Chill.song, beat: () => Chill.beat, blocked: (x, y, half) => blocked(x, y, half), props: () => (Manor.here() >= 0 ? WORLD.places[me.place].props : []), happy: () => Goals.add("guest"), spray: (x, y, many, colours) => battle.spray(x, y, many, colours, 200, "star"), send: (data) => { if (online) Net.send(data); } });
  const PetShow = makePetShow({ ...newMap("bay", "party"), nameOf, send: (data) => { if (online) Net.send(data); }, pet: () => me.pet, crowd: atHost, happy: () => Goals.add("show"), done() { keys.clear(); dropStick(); cam.snap = true; },
    drawPet(pen, kind, x, y, face, k, t) { const look = petLook(kind); const big = AURAS[look]; const { floats } = PETS[kind]; const name = "pet_" + look + (calm.matches ? 0 : Math.floor(t * (big ? 6 : 3)) % (big ? 4 : 2)); const image = worldPicture(name); if (!image.naturalWidth && !image.width) return; const [ax, ay] = WORLD.art[theme][name]; const s = big ? k * 0.62 : k; const up = floats ? floats * k + Math.sin(t * 3) * 3 : 0;
      pen.save(); pen.fillStyle = "rgba(30,10,40,.35)"; pen.beginPath(); pen.ellipse(x, y, 17 * k, 5 * k, 0, 0, 7); pen.fill(); pen.translate(x, y - up); pen.scale(s, s); pen.imageSmoothingEnabled = big ? true : s % 1 !== 0; const w = Math.min(150, image.naturalWidth || 120); if (big) drawAura(pen, look, 0, 0, w, image.naturalHeight || 110, t, false); pen.scale(face * (1 + Math.sin(t * 2.6) * 0.02), 1 - Math.sin(t * 2.6) * 0.02); pen.drawImage(image, -ax, -ay); pen.restore(); } });
  const Yacht = makeYacht({ ...newMap("bay", "yacht"), send: (data) => { if (online) Net.send(data); }, hero: (id) => heroes[id], fit: (id) => (id === myId ? me.fit : (others.get(id) || {}).fit) || PLAIN, figure, sky: () => SKY.now(), caught: (n) => Goals.add("fish", n), dug: () => Goals.add("dig"), close: () => panel(""), done() { keys.clear(); dropStick(); cam.snap = true; } });
  const Goals = makeGoals({ store, heroes: HEROES, tip: (text) => tip(text), play: near2, panel, open: () => panelOpen === "goals", online: () => online, send: (data) => { if (online) Net.send(data); }, me: () => ({ name: nameOf(myId), hero: heroes[myId] || store("hero") || "pip" }), prize(many, g, p) { because("friends", () => earn(many, true, false)); gems += g; store("gems", gems); pearls += p; store("pearls", pearls); battleStars(); } });
  const Gold = makeGold(newMap("ownvilla", "gold"));
  const Folk = makeFolk({ ...newMap("town", "friends"), hidden: () => shot || (me.place === "town" && rounds.on) });
  const Factory = makeFactory({ ...newMap("factory", "works"), panel, open: () => panelOpen === "works", folk: () => Folk, sprite(c, name, x, y, part = 1) { const image = worldPicture(name); const [ax, ay] = WORLD.art[theme][name]; const h = Math.round(image.naturalHeight * part); if (h > 0 && image.naturalWidth) c.drawImage(image, 0, image.naturalHeight - h, image.naturalWidth, h, Math.round(x - ax), Math.round(y - ay) + image.naturalHeight - h, image.naturalWidth, h); } });
  const Army = makeArmy({ ...newMap("base", "army"), panel, open: () => panelOpen === "army", paint: (...a) => goodPaint(...a), sail(isle, tier) { hush(); fishing.stop(); keys.clear(); dropStick(); Voyage.start(isle, tier); }, draw: (name, x, y, k, face, alpha) => armyDraw(c, picture, name, x, y, k, face, alpha) });
  islandGift = Army.perk;
  const Voyage = makeVoyage({ ...newMap("base", "army"), army: Army, gun: () => owned.has("boom"), potions: () => potions, drink() { potions -= 1; store("potions", potions); }, changed() { keys.clear(); dropStick(); } });
  const Labs = makeLabs({ ...newMap("research", "research"), panel, open: () => panelOpen === "labs", kits: Factory.kits, toFactory: () => { panel(""); travel({ dir: [0, 0], to: "factory", at: [300, 560] }); } });
  const Charity = makeCharity({ ...newMap("charity", "give"), fire: (...o) => Gold.fire(...o), changed: () => showPrestige() });
  const showPrestige = () => { const n = Charity.points; $("prestige").lastChild.textContent = n < 10000 ? n.toLocaleString("en") : Math.floor(n / 1000).toLocaleString("en") + "K"; placePrestige(); };
  showPrestige(); addEventListener("resize", () => setTimeout(placePrestige, 60)); document.fonts?.ready.then(placePrestige);
  $("prestige").addEventListener("click", () => { if (busy() || rounds.playing) return; hush(); fishing.stop(); Charity.titles(); });
  $("gold-bars").addEventListener("click", () => { if (busy()) return; hush(); Gold.bank(); });
  const Brood = makeBrood({ ...newMap("dragons", "dragon"), panel, open: () => panelOpen === "brood", flies: rideable });
  const Casino = makeCasino({ ...newMap("casino", "casino"), panel, open: () => panelOpen === "casino", friendTable: () => Duels.show() });
  const Duels = makeDuels({ ...newMap("casino", "casino"), send: (data) => { if (online) Net.send(data); }, panel, open: () => panelOpen === "duels", busy: () => busy() || rounds.playing, myName: () => nameOf(myId) || "Player", friends: () => (online ? Net.players.filter((p) => p.id !== myId && heroes[p.id]).length : 0) });
  const Cafe = makeCafe({ ...newMap("catcafe", "cafe"), friend: (id) => others.get(id), eat: (key) => eatMeal(key) });
  SHOPS.cats = { name: "Adopt a cat", get goods() { return Object.fromEntries(Object.entries(PETS).filter(([, v]) => v.cafe).map(([key, v]) => [key, { ...v, price: Cafe.best(key) ? v.price / 2 : v.price }])); }, noteOf: (key) => (Cafe.best(key) ? "You are best friends: half price! " : "Best friends cost half. ") + "Fights for you: " + GUARDS[key].how.toLowerCase() + ". Damage " + GUARDS[key].hit + ".", on: SHOPS.pets.on, put: SHOPS.pets.put, words: SHOPS.pets.words };
  const MORE = [Farm, Crops, Hunt, Estate, Park, Villa, Isle, Refine, Gold, Charity, Brood, Cafe, Yacht]; // they bring their own shops
  MORE.forEach((one) => Object.assign(SHOPS, Object.fromEntries(Object.keys(one.shops).map((key) => [key, one.shops[key]]))));
  Object.assign(SHOPS, Pawn.shops);
  let callRefused = 0;
  // The wheel once took coins without turning. Everybody who lost some gets them back, one time.
  let paidBack = store("wheelback") !== null; let payAt = 4;
  function payBack() {
    if (paidBack) return;
    if (busy()) { payAt = clock + 2; return; } // not behind a window
    if (clock < payAt) return;
    paidBack = true; const lost = Ledger.spent("wheel"); store("wheelback", lost);
    if (lost > 0) { purseFor("wheel").money(lost); play("treasure", 0.7); tip("The lucky wheel was stuck and is fixed now. Here are your " + lost.toLocaleString("en") + " coins back!"); }
  }
  // ---------- the dragon wheel and the dragon world ----------
  let lift = null; // a friend is riding up: you can come along
  const liftOn = () => (lift && clock - lift.at < 20 && heroes[lift.from] && !busy() && !inClouds(me.place) && (inClouds((others.get(lift.from) || {}).place) || clock - lift.at < 6) ? lift : null);
  const Wheel = makeWheel({
    ...TRIPS, picture, store, panel,
    coins: () => coins,
    pay: (price) => because("wheel", () => pay(price)),
    has: (who) => owned.has("sky" + who),
    riding: () => (me.ride === "skywhale" ? "skywhale" : "skydragon"),
    hero: (pen, x, y, t) => figure(pen, heroes[myId], [...me.fit.slice(0, 4), "", ...me.fit.slice(5)], calm.matches ? 0 : Math.floor(t * 2.2) % 2, x, y - 54, 56, 1),
    rider: (pen, x, y, face) => astride(pen, heroes[myId], me.fit, x, y, face, false),
    give(key) { // puts a prize in your pockets and says what it was
      const { icon, coins: many, text } = PRIZES[key];
      const instead = (sum) => { earn(sum, false, false); return { icon: "ui/coin", text: "+" + sum }; };
      if (key === "dragon" || key === "whale") {
        const animal = "sky" + key;
        if (owned.has(animal)) return instead(WHEEL.again);
        owned.add(animal); store("owned", [...owned].join(","));
        me.ride = animal; store("ride", me.ride);
        me.guard = animal; store("guard", me.guard); // it fights beside you from now on
        if (online) Net.send({ k: "lucky", w: key === "whale" });
        return { icon, text: "Yours!" };
      }
      if (many) { earn(many, false, false); return { icon, text: "+" + many }; }
      if (key === "gems") { gems += 5; store("gems", gems); }
      if (key === "pearls") { pearls += 5; store("pearls", pearls); }
      if (key === "potion") { if (potions >= POTION.most) return instead(25); potions += 1; store("potions", potions); return { icon, text: "\u00D71" }; }
      if (key === "fruit") { const kind = pick(FRUIT_KEYS); return bag.add(kind, 1) ? { icon: "ui/fruit_" + kind, text: "\u00D71" } : instead(20); }
      if (key === "crazy") { const kind = pick(CRAZY_KEYS); return stash.add(kind) ? { icon: "ui/crazy_" + kind, text: "\u00D71" } : instead(30); }
      return { icon, text: "+" + text };
    },
    ride: () => { const keep = me.place; if (!inClouds(keep)) soar(true); },
  });
  // Up to the dragon world, or back down to town.
  function soar(sure, valley) {
    if ((busy() && !sure) || trip || rounds.playing || me.place === "arena") return;
    const down = inClouds(me.place);
    if (!down && online) Net.send({ k: "soar" });
    lift = null;
    Wheel.soar(() => {
      goTo(down ? "town" : valley ? "dragons" : "sky", ...(down ? [430, 650] : valley ? [750, 480] : [600, 760]));
      const up1 = skyRide(me) ? me.ride : ["skydragon", "skywhale"].find((key) => owned.has(key)); if (up1) { me.ride = up1; store("ride", me.ride); me.drive = true; }
      field = [me.place, me.x, me.y];
      if (!down && !valley && !store("soared")) { store("soared", "1"); setTimeout(() => tip("Welcome to the dragon world! Build with coins, and ring the gong for treasure rain."), 900); }
    });
  }
  function dragonEgg() {
    const today = new Date().toLocaleDateString("en-CA");
    if (store("egg") === today) return tip("Warm and sleepy. It wants to see you again tomorrow.");
    store("egg", today);
    const [low, high] = SKYLAND.egg;
    const many = low + Math.floor(Math.random() * (high - low + 1));
    burst("heart", me.x, me.y - 60);
    play("treasure");
    earn(many);
    tip("You keep the egg warm. It wiggles, and gives you " + many + " coins!");
  }
  let parade = -99; // when a dragon crossed the town
  function skyNews(data, from) {
    if (!heroes[from]) return;
    if (data.k === "lucky") { parade = clock; play(data.w === true ? "whalesong" : "roar", 0.6); tip(nameOf(from) + (data.w === true ? " won the star whale!" : " won the sky dragon!")); }
    if (data.k === "soar") lift = { from, at: clock, id: "soar" + from + Math.floor(clock) };
  }
  function spaceStep(dt) {
    Work.step(dt);
    Fair.step(dt);
    Bets.step(dt);
    Boss.step(dt);
    guards.step(dt, onMap().filter((p) => p.place !== "arena" && !playsRounds(p.id)).map((p) => [p.id, p]));
    petFight.step(dt, onMap().filter((p) => p.place !== "arena" && GUARDS[p.pet]?.pet && !driving(p) && !playsRounds(p.id)).map((p) => [p.id, Object.create(p, { guard: { value: p.pet } })]));
    showBoss();
    if (me.place === "moon") { Space.load(); battle.step(dt, []); popups = []; }
    if (me.place === "lake") Dive.load();
    if (inClouds(me.place)) battle.step(dt, []);
    const fun = Space.call || Dive.call ? null : Fair.call;
    const visit = seaCall(); const call = visit || Space.call || Dive.call || fun || liftOn();
    const sea = !Space.call && Boolean(call);
    const show = Boolean(call) && call.id !== callRefused && !busy() && !rounds.playing && me.place !== "arena" && $("party-call").hidden;
    if ($("space-call").hidden === show) {
      $("space-call").hidden = !show;
      if (show && visit) { $("space-call").querySelector("p").textContent = nameOf(visit.from) + visit.text; $("space-call").querySelector("img").src = "art/" + visit.icon + ".png"; play("chime"); } else if (show) { $("space-call").querySelector("p").textContent = fun ? nameOf(fun.from) + (fun.job === "zombies" ? " needs help in Zombie land!" : " needs help in Boo Manor!") : call.from ? nameOf(call.from) + " is riding to the dragon world!" : nameOf(call.crew[0]) + (sea ? (call.stage === "wait" ? " is boarding the submarine!" : " is in the deep sea!") : call.stage === "wait" ? " is boarding the rocket!" : " is flying the rocket!"); $("space-call").querySelector("img").src = fun ? (fun.job === "zombies" ? "art/fair/walker0.png" : "art/fair/ghost0.png") : call.from ? "art/dragon/icon.png" : sea ? "art/sea/submarine.png" : "art/space/pod.png"; play("pass"); }
    }
  }
  // a party, a pet show or a yacht: friends may come along if they like
  function seaCall() { const show = PetShow.invite; if (show && atHost().includes(show.from)) return show; const list1 = [Party.call, Yacht.call].filter((one) => one && one.id !== callRefused && heroes[one.from]); return list1[0] || null; }
  function goAlong(call) { if (call.id.startsWith("show")) return PetShow.join(); if (call.id.startsWith("yacht")) return Yacht.join(); Manor.to(call.from); travel({ dir: [0, 0], to: "villa" + call.k, at: [532, 590] }); }
  $("space-yes").addEventListener("click", () => { $("space-call").hidden = true; const visit = seaCall(); if (visit) goAlong(visit); else if (Space.call) Space.join(); else if (Dive.call) Dive.join(); else if (Fair.call) Fair.join(); else if (lift) soar(); });
  $("space-no").addEventListener("click", () => { const call = seaCall() || Space.call || Dive.call || Fair.call || liftOn(); if (call) callRefused = call.id; });
  const dinoBook = () => book(DINOS.map((dino) => ({ ...dino, pic: `art/space/${dino.key}0.png` })), seenDinos(), "Not seen yet. Take the rocket!");
  const seaBook = () => book(SEA_KEYS.map((key) => ({ ...SEA[key], pic: `art/sea/${key}0.png` })), seenSea(), "Not caught yet. Take the submarine at the lake!");
  function book(list, seen1, missing) {
    if (busy()) return;
    $("dinos").replaceChildren(...list.map((dino, i) => {
      const found = seen1 & (1 << i);
      const row = document.createElement("li");
      const pic = document.createElement("img");
      const words = document.createElement("div");
      const name = document.createElement("b");
      const fact = document.createElement("p");
      pic.src = dino.pic; pic.alt = "";
      name.textContent = found ? dino.name : "?";
      fact.textContent = found ? dino.fact : missing;
      row.className = found ? "" : "off";
      words.append(name, fact);
      row.append(pic, words);
      return row;
    }));
    panel("dinobook");
  }
  // The big thing in your hands. The turn is for swinging it.
  const skinOf = (p) => (Object.hasOwn(GUNSKINS, p.gun) && p.gun !== "thunder" ? "_" + p.gun : "");
  function drawCrazy(key, x, y, face, turn = 0, ink = null, skin = "") {
    const image = picture("ui/crazy_" + key + (key === "boom" ? skin : ""));
    if (key === "boom") { // both hands on it, the muzzle a bit up
      const c1 = ink || c;
      c1.save(); c1.translate(x, y); c1.scale(face, 1); c1.translate(6, -13); c1.rotate(turn - 0.2); const beat = calm.matches ? 0.5 : 0.5 + Math.sin(performance.now() / 260) * 0.5;
      const light = c1.createRadialGradient(30, -14, 6, 30, -14, 74); light.addColorStop(0, `rgba(255,140,50,${0.34 + beat * 0.2})`); light.addColorStop(1, "rgba(255,140,50,0)"); c1.fillStyle = light; c1.fillRect(-46, -90, 152, 152);
      draw(c1, image, -60, -47); c1.restore(); return;
    }
    c.save(); c.translate(x, y); c.scale(face, 1); c.translate(15, -25); c.rotate(turn);
    draw(c, image, key === "fish" ? -4 : -18, key === "fish" ? -24 : -18);
    c.restore();
  }
  const bag = makeBag(() => store("bag"), (text) => store("bag", text));
  const powers = Object.fromEntries(FRUIT_KEYS.map((key) => [key, 0])); // seconds left
  ["town", "lake", "zoo"].forEach((place) => WORLD.places[place].props.forEach((prop) => { if (prop[0] === "bush") prop[5] = "bush"; }));
  const fairFight = () => rounds.playing || (me.place === "arena" && Boolean(match) && FAIR.includes(match.mode));
  const treats = Object.fromEntries(Object.keys(DISH_OF).map((key) => [key, 0])); // what only the special dishes do, seconds left
  const treated = (kind) => treats[kind] > 0 && me.place !== "arena" && !rounds.playing;
  const full = {}; // how long each one lasted when it began
  const powered = (kind) => powers[kind] > 0 && !fairFight();
  function pickBush(index) {
    const kind = bag.pick(me.place, index);
    if (!kind) return;
    if (kind === "full") return tip("You can't carry more of these. Eat one first!");
    const [, x, y] = WORLD.places[me.place].props[index];
    me.act = 0.6;
    shakes.set(index, clock + 0.6);
    play("munch", 0.4); beep(720, 0.08);
    battle.spray(x, y - 20, 14, ["#60b462", "#a6da74", FRUITS[kind].colour], 130);
    tip(FRUITS[kind].name + "! " + FRUITS[kind].how + ".");
  }
  function eatFruit(kind) {
    const fruit = FRUITS[kind];
    if (fairFight()) return tip(rounds.playing ? "No fruits during the rounds. Play fair!" : "No fruits in this battle mode. Play fair!");
    if (me.dead || trip) return;
    if (fruit.heals && (!me.cd || me.hp >= BATTLE.HP)) return tip("You feel fine already. Save it for a fight.");
    if (!bag.take(kind)) return;
    if (fruit.heals) { me.hp = Math.min(BATTLE.HP, me.hp + fruit.heals); burst("heart", me.x, me.y - 50); } else if (powers[kind] < fruit.lasts) powers[kind] = full[kind] = fruit.lasts;
    me.act = 0.6;
    play("munch"); play("back", 0.6);
    battle.spray(me.x, me.y - 30, 34, [fruit.colour, "#fff"], 220, "star");
    tip(fruit.how + "!");
  }
  function openBag() {
    if (busy()) return;
    const slot = (icon, name, how, many, act) => {
      const button = document.createElement("button");
      const label = document.createElement("b");
      const words = document.createElement("small");
      const count = document.createElement("i");
      label.textContent = name; words.textContent = how; count.textContent = many;
      button.append(uiIcon(icon), label, words, count);
      button.disabled = !many;
      button.addEventListener("click", () => { panel(""); act(); });
      return button;
    };
    const thunder = owned.has("boom") ? [slot("crazy_boom" + skinOf(me), me.gun ? GUNSKINS[me.gun].name : CRAZY.boom.name, me.boom ? "Tap to put away" : "Tap to carry it", me.boom ? "\u2713" : 1, () => { SHOPS.gun.put("boom", !me.boom); play("tick", 0.6); tip(me.boom ? "Red Thunder is in your hands. It works outdoors where monsters are." : "Red Thunder is in the backpack."); }), slot("crazy_boom" + (skinOf(me) || "_candy"), "Gun skins", "Change how it looks", 7, () => wingShop("skins", me.gun || "thunder"))] : [];
    const mine = CRAZY_KEYS.filter((key) => stash.has[key]).map((key) => { const button = slot("crazy_" + key, CRAZY[key].name, CRAZY[key].how, stash.has[key], () => wieldCrazy(key)); button.classList.add("crazy"); return button; });
    $("bag-slots").replaceChildren(
      slot("forge", "Refine", "Make your gear stronger", "\u2191", () => wingShop("refine", slotKey("weapon") ? "weapon" : "")),
      ...thunder, ...mine,
      ...FRUIT_KEYS.map((key) => slot("fruit_" + key, FRUITS[key].name, FRUITS[key].how, bag.has[key], () => eatFruit(key))),
      slot("potion", "Potion", "Invincible", potions, drink),
      ...Object.keys(WINGS).filter((key) => owned.has(key)).map((key) => {
        const on = me.wings === key;
        const button = slot("bag", WINGS[key].name, on ? "Tap to take off" : "Tap to wear", on ? "\u2713" : 1, () => { SHOPS.wings.put(key, !on); if (on && me.fly) land(); play("tick", 0.6); tip(on ? "Your wings are in the backpack." : WINGS[key].name + ": on!"); });
        const pic = document.createElement("canvas"); pic.width = pic.height = 84; pic.className = "icon"; goodPaint(pic, "wings", key);
        button.querySelector(".icon").replaceWith(pic); button.classList.toggle("worn", on);
        return button;
      }));
    panel("backpack");
  }
  $("bag").addEventListener("click", openBag);
  function fruitStep(dt) {
    if (me.meal && (me.meal.left -= dt) <= 0) { tip(MEALS[me.meal.key].name + " has worn off. Hungry again?"); me.meal = null; }
    showRocks();
    const fair = fairFight();
    FRUIT_KEYS.forEach((key) => {
      const chip = $("power-" + key);
      if (powers[key] > 0) {
        powers[key] = Math.max(0, powers[key] - dt);
        if (!powers[key]) play("back", 0.4);
        chip.style.setProperty("--wait", ((1 - powers[key] / Math.max(powers[key], full[key] || FRUITS[key].lasts)) * 360).toFixed(0) + "deg");
      }
      const hide = !(powers[key] > 0) || fair;
      if (chip.hidden !== hide) chip.hidden = hide;
    });
    Object.keys(treats).forEach((key) => {
      const chip = $("treat-" + key);
      if (treats[key] > 0) {
        treats[key] = Math.max(0, treats[key] - dt);
        chip.style.setProperty("--wait", ((1 - treats[key] / MEALS[DISH_OF[key]].lasts) * 360).toFixed(0) + "deg");
      }
      const hide = !treated(key);
      if (chip.hidden !== hide) chip.hidden = hide;
    });
    if (treated("mend") && me.cd && !me.dead && me.hp < BATTLE.HP) {
      me.hp = Math.min(BATTLE.HP, me.hp + TREAT.mend * dt);
      if (!calm.matches && Math.random() < dt * 1.5) burst("heart", me.x, me.y - 50);
    }
    if (calm.matches) return;
    [me, ...others.values()].forEach((p) => { // a trail of sparkles shows who ate what
      if (p.place !== me.place || p.dead || Math.random() > dt * 9) return;
      const on = FRUIT_KEYS.filter((key, i) => (p === me ? powered(key) : p.powers & 2 ** i));
      if (on.length) battle.spray(p.x + (Math.random() - 0.5) * 30, p.y - 10 - Math.random() * 40, 1, [FRUITS[pick(on)].colour, "#fff"], 30, "star");
    });
  }
  {
    const chip = document.createElement("span");
    chip.id = "power-crazy";
    chip.hidden = true;
    chip.append(uiIcon("crazy_duck"));
    $("powers").append(chip);
  }
  FRUIT_KEYS.forEach((key) => {
    const chip = document.createElement("span");
    chip.id = "power-" + key;
    chip.hidden = true;
    chip.title = FRUITS[key].how;
    chip.append(uiIcon("fruit_" + key));
    $("powers").append(chip);
  });
  Object.entries(DISH_OF).forEach(([key, dish]) => {
    const chip = document.createElement("span");
    chip.id = "treat-" + key;
    chip.hidden = true;
    chip.title = MEALS[dish].how;
    const image = document.createElement("img"); image.src = `art/world/normal/food_${dish}.png`; image.alt = ""; image.className = "icon dish";
    chip.append(image);
    $("powers").append(chip);
  });
  function drawFruit(index, x, y) {
    const fruit = bag.ripe(me.place, index);
    if (!fruit) return;
    const up = calm.matches ? 0 : Math.round(Math.sin(clock * 3 + index) * 2);
    c.fillStyle = "rgba(255,250,214,.55)"; c.beginPath(); c.arc(x, y - 25 + up, 17, 0, 7); c.fill();
    draw(c, picture("ui/fruit_" + fruit.kind), x - 13, y - 38 + up);
  }

  // ---------- the map button ----------
  function ways() { // everywhere the map can take you: [name, picture, how to get there]
    const mine = heroes[myId];
    return {
      home: ["Your home", WORLD.art[theme]["home_" + mine] ? "home_" + mine : "cathouse", () => travel({ dir: [0, 0], to: "home", at: [344, 262] })],
      town: ["Neighbourhood", "centre", () => travel({ dir: [0, 0], to: "town", at: [600, 740] })],
      lake: ["Fishing lake", "fish_sunny", () => travel({ dir: [0, 0], to: "lake", at: [540, 560] })],
      zoo: ["Zoo", "zoo_capybara0", () => travel({ dir: [0, 0], to: "zoo", at: [640, 610] })],
      sea: ["The deep sea", "submarine", () => travel({ dir: [0, 0], to: "lake", at: [596, 316] })],
      moon: ["Moon base", "spaceship", () => travel({ dir: [0, 0], to: "moon", at: [550, 760] })],
      diner: ["The Happy Ladle: cook for coins", "dinerhouse", () => travel({ dir: [0, 0], to: "diner", at: [510, 190] })],
      chips: ["Chip workshop: match colours for coins", "chiphouse", () => travel({ dir: [0, 0], to: "chips", at: [510, 204] })],
      street: ["Shopping street", "shadeshop", () => travel({ dir: [0, 0], to: "street", at: [640, 480] })],
      foodstreet: ["Food street", "stall_ramen", () => travel({ dir: [0, 0], to: "foodstreet", at: [640, 420] })],
      fair: ["Fun fair", "carousel", () => travel({ dir: [0, 0], to: "fair", at: [640, 480] })],
      lucky: ["Lucky square: horse races and stocks", "derbyhouse", () => travel({ dir: [0, 0], to: "lucky", at: [640, 470] })],
      mine: ["Crystal mine", "minehouse", () => travel({ dir: [0, 0], to: "mine", at: [640, 860] })],
      farm: ["Sunny farm", "farmhouse", () => travel({ dir: [0, 0], to: "farm", at: [800, 366] })],
      crops: ["Crop fields: plant, water, harvest", "cropbarn", () => travel({ dir: [0, 0], to: "crops", at: [560, 340] })],
      hunt: ["Hunting woods: wild animals for coins", "huntlodge", () => travel({ dir: [0, 0], to: "hunt", at: [340, 350] })],
      avenue: ["Golden avenue: banks and pawn shop", "publicbank", () => travel({ dir: [0, 0], to: "avenue", at: [640, 470] })],
      catcafe: ["Cat cafe", "cathouse", () => travel({ dir: [0, 0], to: "catcafe", at: [600, 770] })],
      casino: ["Casino", "casinohouse", () => travel({ dir: [0, 0], to: "casino", at: [620, 770] })],
      club: ["Nightclub", "clubhouse", () => travel({ dir: [0, 0], to: "club", at: [640, 740] })],
      skyline: ["Skyline: build apartments", "buildoffice", () => travel({ dir: [0, 0], to: "skyline", at: [230, 720 + WORLD.places.skyline.down] })],
      bay: ["Coral Bay: mansions by the sea", "mansion0", () => travel({ dir: [0, 0], to: "bay", at: [500, 480] })],
      ownvilla: ["Own Villa: build with gold", "own_villa5", () => travel({ dir: [0, 0], to: "ownvilla", at: [800, 830] })],
      factory: ["Factory park: build factories and hire people", "works_gear", () => travel({ dir: [0, 0], to: "factory", at: [300, 560] })],
      base: ["Fort Paw: train an army and win islands", "barracks", () => travel({ dir: [0, 0], to: "base", at: [840, 560] })],
      research: ["Research park: invest in new ideas", "lab_ai", () => travel({ dir: [0, 0], to: "research", at: [880, 520] })],
      charity: ["Giving garden: donate for prestige", "giveheart", () => travel({ dir: [0, 0], to: "charity", at: [640, 520] })],
      arena: ["Battle arena", "gate", modes],
      ...(owned.has("skydragon") || owned.has("skywhale") || [...others.values()].some((p) => inClouds(p.place)) ? { sky: ["Dragon world", "../../dragon/icon", () => (inClouds(me.place) ? travel({ dir: [0, 0], to: "sky", at: [600, 760] }) : soar())], dragons: ["Dragon valley", "../../brood/bloom0", () => (inClouds(me.place) ? travel({ dir: [0, 0], to: "dragons", at: [750, 480] }) : soar(false, true))] } : {}),
    };
  }
  function map() {
    if (busy() || trip) return;
    hush();
    fishing.stop();
    Atlas.show();
  }
  const mapKey = (place) => (homeOf(place) ? "home" : Villa.roomOf(place) >= 0 || place === "villax" ? "bay" : place);
  const Atlas = makeAtlas({
    calm: () => calm.matches, panel, open: () => panelOpen === "atlas", theme: () => theme, season: () => season, play: (name, loud) => play(name, loud),
    here: () => mapKey(me.place),
    places: () => Object.fromEntries(Object.entries({ [mapKey(me.place)]: ["", "", () => {}], ...ways() }).filter(([key]) => ATLAS.places[key]).map(([key, [, art, go]]) => [key, { icon: art ? new URL(`art/world/${theme}/${art}.png`, location.href).href : "", go }])),
    marks(key) { // who is there, the boss, and hungry animals
      const list1 = [[myId, me], ...others].filter(([id, p]) => heroes[id] && p.place && mapKey(p.place) === key).slice(0, 4).map(([id, p]) => {
        const face = document.createElement("canvas"); face.width = face.height = 44; face.className = p === me ? "me" : ""; face.title = p === me ? "You" : nameOf(id);
        const pen = face.getContext("2d"); pen.translate(22, -2); figure(pen, heroes[id], p.fit || PLAIN, 0, 0, 0, FRAME, 1);
        return face;
      });
      const badge = (src, text) => { const box = document.createElement("b"); const pic = document.createElement("img"); pic.src = src; pic.alt = ""; box.append(pic, text); return box; };
      if (Boss.now && Boss.now.place === key) list1.push(badge("art/boss/" + Boss.now.season + "0.png", "Boss"));
      const many = key === "farm" ? Farm.starving().length : 0;
      if (many) list1.push(badge("art/farm/food_corn.png", String(many)));
      return list1;
    },
  });

  const Guide = makeGuide({
    store, me, calm: () => calm.matches, play: (name, loud) => play(name, loud), tip, fresh: store("xp") === null && store("coins") === null, place: () => me.place, outdoors: () => outdoors(me.place),
    show: () => open && !busy() && !rounds.playing && !fixing && $("derby").hidden && $("fight").hidden && !shot && !sayOpen && $("party-call").hidden && $("space-call").hidden && $("trade-card").hidden,
    touch: () => matchMedia("(pointer: coarse)").matches, panel: (id) => Boolean($(id)) && !$(id).hidden,
  });
  const Mini = makeMinimap({
    store, me, calm: () => calm.matches, open: () => map(), place: () => WORLD.places[me.place], picture: () => worldPicture(me.place),
    show: () => open && !busy() && !rounds.playing && !fixing && me.place !== "arena" && $("derby").hidden && $("fight").hidden && !shot,
    foes: () => (outdoors(me.place) ? mobs.list.map((m) => [m.x, m.y]) : []),
    boss: () => (Boss.now && Boss.now.place === me.place && Boss.foe ? [Boss.foe.x, Boss.foe.y] : null),
    friends: () => [...others].filter(([id, p]) => heroes[id] && p.place).map(([id, p]) => { const hero = homeOf(p.place); return { id, name: nameOf(id), here: p.place === me.place, x: p.x, y: p.y, colour: { pip: "#ffb84a", mochi: "#ff9ac8", boulder: "#8ac86a", tock: "#7ab8ff", miso: "#ff8a8a", comet: "#b8a0ff" }[heroes[id]] || "#fff", face: faceOf(id, p),
      where: hero ? (ownerName(hero) === "you" ? "Your home" : ownerName(hero) + "'s home") : (ATLAS.places[mapKey(p.place)] || {}).name || WORLD.places[p.place].title }; }),
    go(id) { // to a friend
      const p = others.get(id); if (!p || busy() || trip || rounds.playing || p.place === me.place) return;
      if (inClouds(p.place)) return soar(false, p.place === "dragons");
      if (p.place === "arena") return modes();
      if (me.fly) land(); me.drive = false; fishing.stop();
      travel({ dir: [0, 0], to: p.place, at: [p.x, p.y], ready: true });
    },
  });
  const faces = new Map();
  function faceOf(id, p) { // a small head, made again when the outfit changes
    const key = heroes[id] + p.fit.join(); const was = faces.get(id); if (was && was.key === key && clock - was.at < 5) return was.face;
    const face = document.createElement("canvas"); face.width = face.height = 40; const pen = face.getContext("2d"); pen.translate(20, -2); figure(pen, heroes[id], p.fit || PLAIN, 0, 0, 0, 44, 1);
    faces.set(id, { key, face, at: clock }); return face;
  }

  // ---------- the battle arena ----------
  // Every player's own device keeps their health. An attacker says who was hit, and
  // the one who was hit takes the damage. One player in the arena, the keeper,
  // runs the clock and the scores, and shares them.
  const MODES = {
    casual: { icon: "casual", back: 3, heal: 8, how: "Casual: fight as long as you like. You come back after 3 seconds." },
    ranked: { icon: "score", back: 4, heal: 3, time: 150, goal: 10, how: "Competitive: most knockouts in 2:30 wins, or the first to 10." },
    last: { icon: "last", back: 0, heal: 0, time: 120, how: "Last one standing: no coming back until the next round." },
    duel: { icon: "duel", back: 0, heal: 0, time: 60, goal: 2, how: "1v1: win 2 rounds to win the duel. Other friends watch, and the winner stays on." },
    team: { icon: "team", back: 4, heal: 3, time: 150, goal: 10, how: "2v2 teams: the first team to 10 knockouts wins. Training partners fill empty places." },
    boss: { icon: "boss", back: 6, heal: 3, time: 180, how: "Boss: beat King Pinch together before the 3 minutes are up!" },
  };
  const TEAM = ["Blue", "Red"]; // blue and red
  const ROUND_BREAK = 7;
  let match = null; // { mode, phase, left, round, scores: { id: [knockouts, times out, rounds won] }, keeper, winner }
  let wanted = "casual";
  let foe1 = ""; // the training rival for 1v1
  let bots = [];
  let joined = 0;
  let seen = "";
  let shared = 0;
  let popups = [];
  let feed = "";
  let attacking = false;
  let jolt = 0;
  const stat = (store("stat") || "").split(",").map(Number); // all knockouts, times out, trophies
  for (let i = 0; i < 3; i += 1) stat[i] = Number.isSafeInteger(stat[i]) && stat[i] > 0 ? stat[i] : 0;
  stat.length = 3;

  const near = (x, y) => 1 / (1 + (Math.hypot(x - me.x, y - me.y) / 260) ** 2); // far away is quieter
  const battle = makeBattle({
    blocked: (x, y) => blocked(x, y),
    sound: (name, x, y) => play(name, near(x, y)),
    shake(size, x, y) { jolt = Math.max(jolt, size * near(x, y)); },
    calm: () => calm.matches,
    picture: (path) => picture(path),
    cast(f, s, dx, dy, tx, ty) { if (online) Net.send({ k: "cast", as: f === me ? "" : f.id, s, dx, dy, tx, ty }); },
    ally: (f, o) => (me.place === "arena" ? sameTeam(idOf(f), idOf(o)) : Boolean(f.mob) === Boolean(o.mob) && !(f.might > 0)),
    hit(from, to, damage, kx, ky, slow) {
      if (from === me && powered("pepper")) damage *= FRUITS.pepper.harder;
      if (me.place !== "arena") return wildHit(to, damage, kx, ky, slow);
      if (!match || match.phase !== "play") return;
      if (to === me || (bots.includes(to) && keeping())) return suffer(to, idOf(from), damage, kx, ky, slow);
      Net.send({ k: "hurt", to: idOf(to), by: idOf(from), d: damage, kx, ky, slow });
    },
  });
  const idOf = (f) => (f === me ? myId : f.id);
  const keeping = () => !match || match.keeper === myId; // this device moves the training bots and the boss
  const isBot = (id) => typeof id === "string" && /^bot-(pip|mochi|boulder|tock|miso|comet|boss)$/.test(id);
  const teamed = () => Boolean(match && (match.mode === "team" || match.mode === "boss"));
  const teamOf = (id) => (id === "bot-boss" ? 1 : match.mode === "boss" ? 0 : (match.teams || {})[id] || 0);
  const sameTeam = (a, b) => teamed() && teamOf(a) === teamOf(b);
  const heroOf = (f) => f.hero || heroes[idOf(f)];
  const rivals = () => [...others].filter(([id, p]) => p.place === "arena" && heroes[id]).map(([id, p]) => { p.id = id; if (!p.cd) battle.fighter(p); return p; });
  const crowd = () => [me, ...rivals(), ...bots]; // everyone in the arena
  // in 1v1 only the first two in the queue fight, and the rest watch
  const watching = (id) => Boolean(match && match.mode === "duel" && !match.queue.slice(0, 2).includes(id));
  const fighters = () => crowd().filter((f) => !watching(idOf(f)));
  const fighterName = (id) => (id === myId ? names[myId] || "You" : id === "bot-boss" ? "King Pinch" : id.startsWith("bot-") ? HEROES[id.slice(4)].name : nameOf(id));

  function modes() {
    if (rivals().length) return enterArena(); // join the match that is going on
    chooser("Battle mode", Object.entries(MODES).map(([key, { icon, how }]) => ({ key, label: how.split(":")[0], how: how + (ARENA.win[key] ? " Win: " + ARENA.win[key] + " coins and " + (key === "boss" ? ARENA.gems.boss : ARENA.gems.win) + " gems." : " Every knockout pays " + ARENA.ko.bot + " coins."), draw(thumb) { thumb.classList.add("pic"); thumb.append(uiIcon(icon)); } })), wanted, (key) => {
      wanted = key;
      if (key !== "duel") return enterArena();
      const foes = NAMES.filter((h) => h !== heroes[myId]);
      chooser("Your rival", foes.map((h) => ({ key: h, label: HEROES[h].name, how: "Train against " + HEROES[h].name + ". If a friend walks in, you fight them instead.", draw(thumb) {
        const art = document.createElement("canvas");
        art.width = art.height = FRAME;
        figure(art.getContext("2d"), h, ["gladiator", "helmet", "", "brown", ""], 0, FRAME / 2, 0, FRAME, 1);
        thumb.append(art);
      } })), foes.includes(foe1) ? foe1 : foes[0], (h) => { foe1 = h; enterArena(); });
    });
  }
  function enterArena() {
    const [x, y] = WORLD.places.arena.spawns[NAMES.indexOf(heroes[myId]) % 4];
    travel({ dir: [0, 1], to: "arena", at: [x, y], ready: true });
  }
  function joinFight() {
    battle.fighter(me);
    battle.clear();
    me.hold = "";
    joined = clock;
    bots = [];
    popups = [];
    seen = "";
    match = rivals().length ? null : newMatch(wanted);
    $("fight").hidden = false;
    $("pad").classList.toggle("fighting", true);
    showSkills(true);
  }
  function showSkills(on) {
    if ($("skill1").hidden === !on) return;
    ["skill1", "skill2"].forEach((id) => { $(id).hidden = !on; });
    if (on) BATTLE.SKILLS[heroes[myId]].forEach((skill, i) => {
      const button = $("skill" + (i + 1));
      button.querySelector("i").replaceChildren(uiIcon(skill.icon));
      button.setAttribute("aria-label", skill.name);
    });
  }
  function leaveFight() {
    if (!me.cd) return;
    delete me.cd;
    me.dead = false;
    match = null;
    bots = [];
    attacking = false;
    battle.clear();
    ["fight", "results"].forEach((id) => { $(id).hidden = true; });
    showSkills(false);
    $("big").textContent = "";
  }
  const newMatch = (mode) => ({ mode, phase: mode === "casual" ? "play" : "ready", left: 3.5, round: 1, scores: {}, queue: [], teams: {}, keeper: myId, winner: "" });

  function act(slot) {
    if (me.place !== "arena") return wildAct(slot);
    if (!me.cd || me.dead || watching(myId) || busy() || !match || match.phase !== "play") return;
    if (battle.use(me, heroes[myId], slot, fighters())) me.shield = me.might > 0 ? 0.3 : 0; // attacking ends the safe time after coming back
  }

  function suffer(f, by, damage, kx, ky, slow) {
    damage = mighty(by) && damage ? (f.heavy ? f.max + 999 : 999) : f === me && powered("nut") ? damage * FRUITS.nut.softer : damage;
    if (f === me && powered("peach")) kx = ky = 0;
    const got = battle.hurt(f, damage, kx, ky, slow);
    if (!got) return;
    showHit(f, damage);
    if (f === me) { jolt = Math.max(jolt, 0.2); play("hurt"); } else play("hit", near(f.x, f.y));
    if (got !== "ko") return;
    f.back = MODES[match.mode].back;
    if (f === me) {
      stat[1] += 1;
      saveStat();
      if (online) Net.send({ k: "ko", by });
    } else if (online) Net.send({ k: "ko", by, id: f.id });
    if (by === myId) cheer();
    knockout(idOf(f), by);
  }
  function showHit(f, damage) {
    f.flash = 0.18;
    popups.push({ x: f.x + (Math.random() - 0.5) * 16, y: f.y - 58, text: damage > 500 ? "POW!" : String(Math.round(damage)), life: 0.8, colour: f === me ? "#ff8a7a" : "#ffe97a" });
    battle.spray(f.x, f.y - 26, 9, ["#fff", "#ffe97a"], 150, "star");
    battle.impact(f);
  }
  function cheer() {
    stat[0] += 1;
    saveStat();
    earn(rivals().length ? ARENA.ko.friend : ARENA.ko.bot);
    walkRoad(ARENA.points.ko);
    showSpoils();
    beep(660, 0.12); beep(880, 0.2, 0.1);
  }
  // ---------- arena prizes ----------
  // Every win makes the next one pay more. Knockouts and wins also fill the prize road, and each stop on it is a gift.
  let road = whole(store("road"));
  let streak = Math.min(ARENA.streak, whole(store("streak")));
  let fought = false; // took part in this round
  let eased = false; // somebody drank a potion against King Pinch
  let spoils = [];
  const stopAt = (i) => (i < ARENA.road.length ? ARENA.road[i] : { at: ARENA.road[ARENA.road.length - 1].at + (i - ARENA.road.length + 1) * ARENA.more.every, ...ARENA.more });
  const stopsDone = (points) => { let i = 0; while (stopAt(i).at <= points) i += 1; return i; };
  function walkRoad(many) {
    const before = stopsDone(road);
    road += many;
    store("road", road);
    for (let i = before; i < stopsDone(road); i += 1) {
      const gift = stopAt(i);
      prize(gift.coins, gift.gems, gift.potions, "Prize road");
      tip("Prize road: +" + gift.coins + " coins" + (gift.gems ? ", +" + gift.gems + " gems" : "") + (gift.potions ? ", +" + gift.potions + " potion" + (gift.potions > 1 ? "s" : "") : "") + "!");
      play("treasure");
    }
  }
  function prize(many, gem = 0, flasks = 0, why = "") {
    if (many) earn(many);
    if (gem) { gems += gem; store("gems", gems); }
    if (flasks) { potions = Math.min(POTION.most, potions + flasks); store("potions", potions); }
    spoils.push([why, many, gem, flasks]);
  }
  function payMatch() { // the round is over
    spoils = [];
    if (won() && match.scores[myId] && (fought || !match.round)) {
      const pay = ARENA.win[match.mode] || 0;
      const base = match.mode === "boss" && eased ? ARENA.easy : pay;
      prize(base, match.mode === "boss" ? (eased ? 0 : ARENA.gems.boss) : ARENA.gems.win, 0, match.mode === "boss" && eased ? "With a potion" : "Victory");
      if (streak) prize(Math.round(base * streak * ARENA.each), 0, 0, "Win streak " + (streak + 1));
      if (rivals().length) prize(ARENA.friends, 0, 0, "Real friends");
      streak = Math.min(ARENA.streak, streak + 1);
      walkRoad(match.mode === "boss" && eased ? 1 : ARENA.points.win);
    } else if (fought) {
      prize(match.winner ? ARENA.lost : ARENA.draw, 0, 0, match.winner ? "Good try" : "Draw");
      if (match.winner) streak = 0;
    }
    store("streak", streak);
    fought = eased = false;
    showSpoils();
  }
  function showSpoils() {
    const bits = ([why, many, gem, flasks]) => {
      const row = document.createElement("li"); const name = document.createElement("span"); name.textContent = why; const got = document.createElement("b");
      if (many) got.append(coin(), "+" + many);
      if (gem) got.append(token("gem"), "+" + gem);
      if (flasks) got.append(uiIcon("potion"), "+" + flasks);
      row.append(name, got); return row;
    };
    $("spoils").replaceChildren(...spoils.map(bits));
    const i = stopsDone(road); const next = stopAt(i); const from = i ? stopAt(i - 1).at : 0;
    $("road").style.setProperty("--part", Math.round((road - from) / (next.at - from) * 100) + "%");
    const gift = $("road").lastElementChild; gift.replaceChildren(coin(), String(next.coins));
    if (next.gems) gift.append(token("gem"), String(next.gems));
    if (next.potions) gift.append(uiIcon("potion"), String(next.potions));
    $("road").firstElementChild.textContent = "Prize road " + road + " / " + next.at;
  }
  const saveStat = () => store("stat", stat.join(","));
  function knockout(id, by) {
    const f = crowd().find((one) => idOf(one) === id);
    if (f) { battle.spray(f.x, f.y - 24, 46, ["#ff5e78", "#ffd64a", "#5cced4", "#fff"], 260); battle.fall(f); play("ko", Math.max(0.5, near(f.x, f.y))); }
    feed = fighterName(by) + " beat " + fighterName(id);
    tip(feed);
    if (!match || match.keeper !== myId || match.phase !== "play" || match.mode === "duel") return;
    if (match.scores[by]) match.scores[by][0] += 1;
    if (match.scores[id]) match.scores[id][1] += 1;
    shareMatch();
  }

  function shareMatch() {
    shared = clock;
    if (online && match && match.keeper === myId) Net.send({ k: "match", ...match });
  }
  function readMatch(data, from) {
    if (me.place !== "arena" || !MODES[data.mode] || !["ready", "play", "end"].includes(data.phase) || data.keeper !== from) return;
    const order = (id) => Net.players.findIndex((p) => p.id === id);
    const here = match && (match.keeper === myId || rivals().some((p) => p.id === match.keeper));
    // two keepers can only happen when people arrive together: the first in the list stays
    if (here && match.keeper !== from && order(from) > order(match.keeper)) return;
    const scores = {};
    Object.entries(data.scores || {}).slice(0, 8).forEach(([id, s]) => { if (Array.isArray(s) && (heroes[id] || isBot(id))) scores[id] = [0, 1, 2].map((i) => (Number.isSafeInteger(s[i]) && s[i] >= 0 ? s[i] : 0)); });
    const late = !match && ["play", "end"].includes(data.phase) && data.mode === "last";
    match = { mode: data.mode, phase: data.phase, left: Number(data.left) || 0, round: Number(data.round) || 1, scores, queue: Array.isArray(data.queue) ? data.queue.filter((id) => heroes[id]).slice(0, 4) : [], keeper: from, winner: String(data.winner || ""), teams: {} };
    Object.keys(scores).forEach((id) => { match.teams[id] = (data.teams || {})[id] === 1 ? 1 : 0; });
    if (late) { me.dead = true; me.hp = 0; me.back = 0; seen = match.round + match.phase; tip("You join in the next round."); }
  }

  function revive(f) {
    const foes = fighters().filter((o) => o !== f && battle.alive(o));
    const room = ([x, y]) => Math.min(999, ...foes.map((o) => Math.hypot(o.x - x, o.y - y)));
    const [x, y] = [...WORLD.places.arena.spawns].sort((a, b) => room(b) - room(a))[0];
    battle.fighter(f);
    f.x = x; f.y = y;
    f.shield = 2;
    play("back", near(x, y));
    if (f === me) cam.snap = true;
  }

  function finish(winner) {
    match.phase = "end";
    match.left = ROUND_BREAK;
    match.winner = winner || "";
    if (match.scores[winner]) match.scores[winner][2] += 1;
    shareMatch();
  }
  // 2v2: two friends play together against bots. With 3 or 4 the pairs change every round.
  function pickTeams(ids) {
    const people = Net.players.map((p) => p.id).filter((id) => ids.includes(id));
    const order = [...(people.length ? people : [myId]), ...ids.filter(isBot)];
    const friend = order.length > 1 ? (people.length > 2 ? 1 + (match.round - 1) % 3 : 1) : 0;
    match.teams = {};
    order.forEach((id, i) => { match.teams[id] = i === 0 || i === friend ? 0 : 1; });
  }
  const teamScore = (team) => Object.keys(match.scores).reduce((sum, id) => sum + (teamOf(id) === team ? match.scores[id][0] : 0), 0);
  function teamwork(ids) {
    const { mode } = match;
    if (mode === "team") {
      if (match.phase === "ready") pickTeams(ids);
      ids.forEach((id) => { if (match.teams[id] === undefined) match.teams[id] = ids.filter((o) => match.teams[o] === 0).length < 2 ? 0 : 1; });
      Object.keys(match.teams).forEach((id) => { if (!ids.includes(id)) delete match.teams[id]; });
      if (match.phase !== "play") return;
      const [a, b] = [teamScore(0), teamScore(1)];
      if (match.left <= 0 || Math.max(a, b) >= MODES.team.goal) finish(a === b ? "" : a > b ? "team-0" : "team-1");
    } else if (match.phase === "play") {
      const boss = bots.find((b) => b.hero === "boss");
      if (boss && boss.dead) finish("team-0"); else if (match.left <= 0) finish("team-1");
    }
  }
  const won = () => Boolean(match.winner) && (match.winner === myId || match.winner === "team-" + (teamed() ? teamOf(myId) : "x"));

  // 1v1: who fights, and who has won enough rounds
  function duel(ids) {
    const { scores } = match;
    const pair = match.queue.slice(0, 2).join();
    match.queue = [...match.queue.filter((id) => ids.includes(id)), ...ids.filter((id) => !match.queue.includes(id))];
    const again = (fresh) => {
      match.phase = "ready"; match.left = 3.5; match.round += 1; match.fell = 0;
      if (fresh) ids.forEach((id) => { scores[id][0] = scores[id][1] = 0; });
    };
    if (match.phase !== "end" && pair && match.queue.slice(0, 2).join() !== pair) return again(true); // somebody left
    if (match.phase !== "play" || clock - (match.since || 0) < 1.5) return;
    const up = fighters().filter(battle.alive).sort((a, b) => b.hp - a.hp);
    if (up.length > 1 && match.left > 0) return;
    match.fell = match.fell || clock;
    if (clock - match.fell < 1.2) return; // a moment to see the last blow
    const best = up.length > 1 && up[0].hp === up[1].hp ? "" : up.length ? idOf(up[0]) : "";
    if (best) {
      scores[best][0] += 1;
      scores[match.queue.find((id) => id !== best)][1] += 1;
      if (scores[best][0] >= MODES.duel.goal) return finish(best);
    }
    again(false);
  }
  function referee(dt) {
    const all = crowd();
    const ids = all.map(idOf);
    if (!match || !ids.includes(match.keeper)) { // the keeper left, so the first player here takes over
      if (!match && clock - joined < 2.5) return;
      const first = online ? (Net.players.find((p) => ids.includes(p.id)) || {}).id : myId;
      if (first === myId) { match = match || newMatch("casual"); match.keeper = myId; shareMatch(); }
      if (!match) return;
    }
    if (match.mode !== "casual") match.left = Math.max(0, match.left - dt);
    if (match.keeper !== myId) return;
    const before = match.phase;
    ids.forEach((id) => { if (!match.scores[id]) match.scores[id] = [0, 0, 0]; });
    Object.keys(match.scores).forEach((id) => { if (!ids.includes(id)) delete match.scores[id]; });
    const { mode, scores } = match;
    if (mode === "duel") duel(ids);
    if (teamed()) teamwork(ids);
    if (match.phase === "ready") {
      if (ids.length < 2) match.left = 3.5;
      else if (match.left <= 0) { match.phase = "play"; match.left = MODES[mode].time; match.since = clock; match.fell = 0; }
    } else if (match.phase === "play" && (mode === "ranked" || mode === "last")) {
      const best = [...ids].sort((a, b) => scores[b][0] - scores[a][0] || scores[a][1] - scores[b][1]);
      const up = all.filter(battle.alive);
      if (ids.length < 2) { match.phase = "ready"; match.left = 3.5; } else if (mode === "ranked" && (match.left <= 0 || scores[best[0]][0] >= MODES.ranked.goal)) finish(best[0]);
      else if (mode === "last" && clock - (match.since || 0) > 1.5 && (up.length < 2 || match.left <= 0)) finish(up.length ? idOf(up.sort((a, b) => b.hp - a.hp)[0]) : "");
    } else if (match.phase === "end" && match.left <= 0) {
      match.phase = "ready";
      match.left = 3.5;
      match.round += 1;
      if (mode === "duel" && match.winner) { // the winner stays, the loser goes to the back
        const lost = match.queue.slice(0, 2).find((id) => id !== match.winner);
        match.queue = [match.winner, ...match.queue.filter((id) => id !== match.winner && id !== lost), lost];
      }
      match.winner = "";
      ids.forEach((id) => { scores[id][0] = scores[id][1] = 0; });
    }
    if (match.phase !== before || clock - shared > 1) shareMatch();
  }

  // What every player does when the round moves on.
  function followMatch() {
    if (!match) return;
    const now = match.round + match.phase + (match.mode === "duel" ? match.queue.slice(0, 2).join() : "");
    if (now !== seen) {
      seen = now;
      $("results").hidden = match.phase !== "end";
      if (match.phase === "ready") {
        battle.clear();
        const taken = new Set();
        [me, ...(keeping() ? bots : [])].forEach((f) => {
          battle.fighter(f);
          const { spawns, w } = WORLD.places.arena;
          const turn = match.queue.indexOf(idOf(f));
          if (f.hero === "boss") { crown(f); [f.x, f.y] = [w / 2, 380]; }
          else if (teamed()) {
            const mates = Object.keys(match.scores).filter((id) => id !== "bot-boss" && sameTeam(id, idOf(f))).sort();
            const row = mates.indexOf(idOf(f));
            [f.x, f.y] = match.mode === "boss" ? [w / 2 - 150 + row * 100, 590] : [w / 2 + (teamOf(idOf(f)) ? 230 : -230), row ? 480 : 360];
            f.face = teamOf(idOf(f)) ? -1 : 1;
          } else if (match.mode !== "duel") { let n = NAMES.indexOf(heroOf(f)) % 4; while (taken.has(n) && taken.size < 4) n = (n + 1) % 4; taken.add(n); [f.x, f.y] = spawns[n]; }
          else if (!watching(idOf(f))) { [f.x, f.y] = [w / 2 + (turn ? 180 : -180), 420]; f.face = turn ? -1 : 1; f.watched = false; }
          else if (!f.watched) { f.watched = true; [f.x, f.y] = [w / 2, 700]; } // by the gate
        });
        cam.snap = true;
      }
      if (match.phase === "play" && match.mode !== "casual") { big(match.mode === "team" ? TEAM[teamOf(myId)] + " team, fight!" : "Fight!"); play("horn"); }
      if (match.phase === "end") {
        const team = match.winner.startsWith("team-");
        big(!match.winner ? "Draw!" : won() ? "You win!" : match.mode === "boss" ? "King Pinch wins!" : team ? TEAM[match.winner.slice(5)] + " wins!" : fighterName(match.winner) + " wins!");
        if (won() && rivals().length) { stat[2] += 1; saveStat(); }
        if (won() && match.scores[myId]) {
        }
        payMatch();
        play("win", won() ? 1 : 0.5);
      }
    }
    if (match.phase === "ready") {
      const count = match.left > 3 || Object.keys(match.scores).length < 2 ? "" : String(Math.ceil(match.left));
      if (count && $("big").dataset.count !== count) { big(count); play("count"); }
      $("big").dataset.count = count;
    }
  }
  function big(text) {
    const old = $("big");
    const fresh = old.cloneNode();
    fresh.textContent = text;
    old.replaceWith(fresh);
  }

  // The boss gets more health for every fighter.
  function crown(f) {
    battle.fighter(f);
    Object.assign(f, { max: 250 + 600 * Math.max(1, crowd().length - 1), girth: 34, heavy: true, shield: 0 });
    f.hp = f.max;
  }
  // Who fights along with the people here. With friends around, only teams and the boss need bots.
  function callBots() {
    if (!match) return;
    const alone = !rivals().length;
    if (!alone && !teamed()) { bots = []; return; }
    if (!keeping()) return; // they come from the keeper
    const people = [me, ...rivals()];
    const spare = NAMES.filter((h) => !people.some((p) => heroOf(p) === h));
    const want = match.mode === "duel" ? [foe1 || spare[0]] : match.mode === "team" ? spare.slice(0, Math.max(0, 4 - people.length)) : match.mode === "boss" ? ["boss", ...spare.slice(0, Math.max(0, 3 - people.length))] : spare.slice(0, 2);
    if (bots.length === want.length && want.every((h) => bots.some((b) => b.hero === h))) return;
    bots = bots.filter((b) => want.includes(b.hero));
    want.filter((h) => !bots.some((b) => b.hero === h)).forEach((hero) => {
      const n = NAMES.indexOf(hero);
      const bot = battle.fighter({ id: "bot-" + hero, hero, place: "arena", x: 0, y: 0, face: 1, moving: false, act: 0, sit: -1, slot: 0, hold: "", play: -1, fit: ["gladiator", "helmet", "", "brown", n < 0 ? "" : WEAPONS[1 + Math.floor(Math.random() * (WEAPONS.length - 1))][0]] });
      bots.push(bot);
      if (hero === "boss") { crown(bot); [bot.x, bot.y] = [WORLD.places.arena.w / 2, 380]; } else { const room = ([x, y]) => Math.min(...[...people, ...bots].filter((f) => f !== bot).map((f) => Math.hypot(f.x - x, f.y - y))); [bot.x, bot.y] = [...WORLD.places.arena.spawns].sort((a, b) => room(b) - room(a))[0]; }
    });
  }
  // Friends see the bots through these messages, about 11 times a second.
  let botsSent = 0;
  function shareBots() {
    if (!online || !bots.length || !rivals().length || clock - botsSent < 0.09) return;
    botsSent = clock;
    Net.send({ k: "bots", list: bots.map((b) => [b.id, Math.round(b.x), Math.round(b.y), b.face, b.moving ? 1 : 0, Math.ceil(b.hp), b.max || 0, b.fit[4]]) });
  }
  function readBots(data, from) {
    if (!match || match.keeper !== from || !teamed() || !Array.isArray(data.list)) return;
    const seenBots = [];
    data.list.slice(0, 5).forEach((row) => {
      if (!Array.isArray(row) || !isBot(row[0]) || ![row[1], row[2], row[5]].every(Number.isFinite)) return;
      const [id, x, y, face, moving, hp, max, weapon] = row;
      const hero = id.slice(4);
      const b = bots.find((o) => o.id === id) || battle.fighter({ id, hero, place: "arena", x, y, face: 1, moving: false, act: 0, sit: -1, slot: 0, hold: "", play: -1, fit: ["gladiator", "helmet", "", "brown", WEAPONS.some(([key]) => key === weapon) ? weapon : ""] });
      if (hero === "boss") Object.assign(b, { max: Math.max(1, Math.min(5000, Number(max) || 1)), girth: 34, heavy: true });
      const life = Math.max(0, Math.min(b.max || BATTLE.HP, hp));
      if (seenBots.length < 5 && bots.includes(b) && life < b.hp - 0.5) showHit(b, b.hp - life);
      Object.assign(b, { tx: Math.max(0, Math.min(1040, x)), ty: Math.max(0, Math.min(800, y)), face: face === -1 ? -1 : 1, moving: moving === 1, hp: life, dead: life <= 0 });
      if (Math.hypot(b.tx - b.x, b.ty - b.y) > 160) { b.x = b.tx; b.y = b.ty; }
      seenBots.push(b);
    });
    bots = seenBots;
  }

  function fightStep(dt) {
    callBots();
    referee(dt);
    followMatch();
    if (!match) return;
    const all = fighters();
    const { heal, back } = MODES[match.mode];
    const live = match.phase === "play";
    if (live && !watching(myId)) fought = true;
    if (live && match.mode === "boss" && (sure(me) || rivals().some(sure))) eased = true;
    if (attacking && live) act(0);
    const mine = keeping();
    if (!mine) bots.forEach((b) => { const k = Math.min(1, dt * 12); if (b.tx !== undefined) { b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; } });
    [me, ...(mine ? bots : [])].forEach((f) => {
      if (f.hero === "boss" && live) battle.rule(f, all, dt, SPEED);
      else if (f !== me && live) battle.think(f, f.hero, all, dt, SPEED, match.mode === "casual" ? 0.25 : 0.55);
      else if (f !== me) f.moving = false;
      battle.care(f, dt, f.heavy ? 0 : heal);
      battle.apart(f, all);
      if (f.dead && live && back && !f.heavy) { if (!(f.back <= back)) f.back = back; f.back -= dt; if (f.back <= 0) revive(f); }
    });
    battle.step(dt, all);
    if (mine) shareBots();
    popups = popups.filter((p) => (p.life -= dt) > 0);
    popups.forEach((p) => { p.y -= 34 * dt; });
    jolt = Math.max(0, jolt - dt);
    hud();
  }

  let hudText = "";
  function skillHud(live) {
    [1, 2].forEach((i) => {
      const left = me.cd ? me.cd[i] : 0;
      const full = BATTLE.SKILLS[heroes[myId]][i - 1].cd;
      const button = $("skill" + i);
      button.style.setProperty("--wait", (left / full * 360).toFixed(0) + "deg");
      const words = left > 0 ? String(Math.ceil(left)) : "";
      if (button.querySelector("b").textContent !== words) button.querySelector("b").textContent = words;
      const set = left <= 0 && !me.dead;
      if (set && !button.classList.contains("ready") && live) play("ready", 0.7);
      button.classList.toggle("ready", set);
    });
  }
  function hud() {
    skillHud(match.phase === "play");
    const { mode, phase, left, scores } = match;
    const rows = Object.keys(scores).filter((id) => mode !== "boss" || id !== "bot-boss").sort((a, b) => (mode === "team" ? teamScore(teamOf(b)) - teamScore(teamOf(a)) || teamOf(a) - teamOf(b) : 0) || scores[b][0] - scores[a][0] || scores[a][1] - scores[b][1]);
    const time = mode === "casual" || phase !== "play" ? "" : Math.floor(Math.ceil(left) / 60) + ":" + String(Math.ceil(left) % 60).padStart(2, "0");
    const waiting = me.dead && phase === "play" ? (MODES[mode].back ? "Back in " + Math.max(1, Math.ceil(me.back)) : "Out until the next round") : watching(myId) ? (match.queue[2] === myId ? "Watching. You fight next!" : "Watching") : "";
    const trophies = (id) => (id === myId ? stat[2] : id.startsWith("bot-") ? "" : ((others.get(id) || {}).stat || [])[2] || 0);
    const versus = mode === "team" ? TEAM[0] + " " + teamScore(0) + " : " + teamScore(1) + " " + TEAM[1] : mode === "casual" ? "Casual" : "";
    const text = JSON.stringify([mode, phase, time, waiting, versus, rows.map((id) => [id, fighterName(id), ...scores[id], trophies(id)])]);
    if (text === hudText) return;
    hudText = text;
    $("clock").textContent = [versus, time].join("  ").trim();
    $("waiting").textContent = waiting;
    const fill = (list, cells) => list.replaceChildren(...rows.map((id, place) => {
      const row = document.createElement("li");
      row.className = (id === myId ? "mine " : "") + (mode === "team" ? TEAM[teamOf(id)].toLowerCase() : "");
      cells(id, place).forEach((value) => { const cell = document.createElement("span"); cell.textContent = value; row.append(cell); });
      return row;
    }));
    fill($("live"), (id) => [fighterName(id), mode === "last" ? scores[id][2] : scores[id][0]]);
    fill($("ranks"), (id, place) => [["1", "2", "3", "4", "5"][place], fighterName(id), scores[id][0], scores[id][1], trophies(id)]);
  }

  function healthBar(p, x, y) {
    const k = Math.max(0, p.hp / BATTLE.HP);
    c.fillStyle = "#2d1b3e"; c.fillRect(x - 23, y, 46, 7);
    c.fillStyle = "#5c3841"; c.fillRect(x - 22, y + 1, 44, 5);
    c.fillStyle = p === me ? "#6fdc6a" : (p.place === "arena" ? sameTeam(myId, idOf(p)) : !p.might) ? "#5aa9ff" : "#f0564e"; c.fillRect(x - 22, y + 1, 44 * k, 5);
    c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(x - 22, y + 1, 44 * k, 1.500);
    c.fillStyle = "#2d1b3e"; for (let i = 1; i < 6; i += 1) c.fillRect(x - 22 + i * 44 / 6, y + 1, 0.700, 5);
  }
  function drawBoss(b) {
    const x = Math.round(b.x);
    const y = Math.round(b.y);
    const raise = battle.shots.some((s) => s.f === b && s.t < s.skill.wait);
    const pose = raise ? "2" : b.moving && !calm.matches ? String(Math.floor(clock * 6) % 2) : "0";
    const image = worldPicture("boss" + pose);
    const [ax, ay] = WORLD.art[theme]["boss" + pose];
    c.fillStyle = "rgba(45,27,62,.3)"; c.beginPath(); c.ellipse(x, y - 4, 74, 18, 0, 0, 7); c.fill();
    c.save();
    c.translate(x, y);
    if (b.dead) { c.globalAlpha = 0.6; c.scale(1, -1); c.translate(0, 62); } // on its back
    const breath = calm.matches || b.dead ? 1 : 1 + Math.sin(clock * 3) * 0.015;
    c.scale(2 - breath, breath);
    draw(c, image, -ax, -ay);
    if (b.flash > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = b.flash / 0.3; draw(c, image, -ax, -ay); }
    c.restore();
    if (b.dead) return;
    const k = Math.max(0, b.hp / b.max);
    c.fillStyle = "#2d1b3e"; c.fillRect(x - 72, y - 146, 144, 12);
    c.fillStyle = "#5c3841"; c.fillRect(x - 70, y - 144, 140, 8);
    c.fillStyle = k < 0.5 ? "#ff8a3a" : "#f0564e"; c.fillRect(x - 70, y - 144, 140 * k, 8);
    c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(x - 70, y - 144, 140 * k, 2);
    text("King Pinch", x, y - 150);
  }
  function drawPopups() {
    popups.forEach((p) => {
      c.globalAlpha = Math.min(1, p.life * 3);
      c.font = "15px Havoc, sans-serif";
      c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "#2d1b3e";
      c.strokeText(p.text, p.x, p.y); c.fillStyle = p.colour; c.fillText(p.text, p.x, p.y);
    });
    c.globalAlpha = 1;
  }
  function flame(x, y) {
    [["#e25f34", 11, 26], ["#ffcb3e", 7, 17], ["#fff0a0", 3.500, 8]].forEach(([colour, wide, tall], i) => {
      const h = tall * (calm.matches ? 1 : 0.85 + 0.15 * Math.sin(clock * 11 + x + i));
      const lean = calm.matches ? 0 : Math.sin(clock * 6 + x) * 3;
      c.fillStyle = colour;
      c.beginPath(); c.moveTo(x - wide, y); c.quadraticCurveTo(x - wide * 0.9, y - h * 0.5, x + lean, y - h); c.quadraticCurveTo(x + wide * 0.9, y - h * 0.5, x + wide, y); c.closePath(); c.fill();
    });
  }

  ["skill1", "skill2"].forEach((id, i) => $(id).addEventListener("pointerdown", (event) => { event.preventDefault(); act(i + 1); }));
  ["skill1", "skill2"].forEach((id, i) => $(id).addEventListener("click", (event) => { if (event.detail === 0) act(i + 1); }));
  let holding = false; // F or the round button is down
  let pressed = false; // a bite needs an answer when the finger goes down, not when it lifts
  $("use").addEventListener("pointerdown", () => {
    if (rounds.playing && !busy()) { pressed = true; return dash(); }
    if (me.place === "arena" || wantsAttack()) attacking = true;
    if (busy() || trip || sayOpen) return;
    pressed = !attacking && (Boolean(fishing.line) || (canFish() && !target));
    fishing.hold(true);
    if (pressed) cast();
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((name) => $("use").addEventListener(name, () => { attacking = false; fishing.hold(false); }));

  // What the round button does right now.
  const VERBS = { yacht: "Sail", goalboard: "Goals", gunstand: "Look", cathouse: "Go in", casinohouse: "Go in", goldbank: "Gold", throne: "Sit", labboard: "Read", ideatree: "Ideas", flask: "Look", giveheart: "Donate", cashcannon: "Shoot", rocketcrate: "Light", skywriter: "Write", feast: "Invite", titlehall: "Titles", donorboard: "Titles", publicbank: "Bank", privatebank: "Bank", pawnshop: "Pawn", clubhouse: "Go in", clubbar: "Order", djbooth: "Music", huntlodge: "Lodge", cropbarn: "Helpers", cropmarket: "Sell", ...Object.fromEntries(CROPLAND.land.map((_, i) => ["bed" + i, "Field"])), bossgong: "Boss", bush: "Pick", chest: "Open", shop: "Shop", zoosign: "Zoo", launchsign: "To the Moon", wheel: "Spin", skygong: "Ring", skynest: "Egg", skyshrine: "Build", scarecrow: "Upgrade", buildoffice: "Ask", ...Object.fromEntries(VILLAS.map((_, i) => ["mansion" + i, "Go in"])), hangar: "Aircraft", hifi: "Music", beachradio: "Music", hottub: "Soak", telescope: "Look", minibar: "Drink", surfboards: "Look", spaceship: "Board", submarine: "Dive", diner: "Cook", chips: "Work", dinerhouse: "Enter", chiphouse: "Enter", citybus: "Shops", minehouse: "Mine", farmtruck: "Farm", farmhouse: "Helpers", farmmarket: "Market", ...Object.fromEntries(FARM.land.map((_, i) => ["plot" + i, "Field"])), shadeshop: "Try on", boutique: "Try on", petshop: "Pets", carshop: "Cars", gemshop: "Swap", cityfountain: "Wish", crystal: "Dig", ferris: "Ride", coaster: "Ride", haunted: "Go in", zombies: "Fight", ducks: "Shoot", horses: "Races", stocks: "Stocks", luckystatue: "Pat", ...Object.fromEntries(Object.keys(MEALS).map((key) => ["meal_" + key, "Eat"])), dinobook: "Dino book", moondome: "Look", dish: "Listen", moonrover: "Look", moonflag: "Salute", zoocart: "Food", zoobook: "Zoo book", piano: "Play", battle: "Battle", album: "Fish book", derby: "Compete", campfire: "Warm up", bed: "Sleep", bathtub: "Bathe", arcade: "Play", tv: "Watch", fridge: "Open", shelf: "Read", dummy: "Bonk", plant: "Water", wardrobe: "Dress", paint: "Paint" };
  function verb() {
    if (rounds.playing) return "Dash!";
    if (me.fly) return "Land";
    if (me.place === "zoo" && zooVerb()) return zooVerb();
    if (me.place === "farm" && !driving(me) && Farm.verb(me)) return Farm.verb(me);
    if (me.place === "crops" && !driving(me) && Crops.verb(me)) return Crops.verb(me);
    if (me.place === "skyline" && !driving(me) && Estate.verb(me)) return Estate.verb(me);
    if (me.place === "skyline" && !driving(me) && Park.verb(me)) return Park.verb(me);
    if (me.place === "factory" && !driving(me) && !target && Factory.verb(me)) return Factory.verb(me);
    if (me.place === "base" && !target && Army.verb(me)) return Army.verb(me);
    if (chatty()) return "Chat";
    if (partyNear()) return partyNear();
    if (me.place === "club" && !target && Club.verb(me)) return Club.verb(me);
    if (me.place === "catcafe" && !target && me.sit < 0 && Cafe.verb(me)) return Cafe.verb(me);
    if (me.place === "arena" || wantsAttack()) return me.crazy ? CRAZY[me.crazy].verb : battle.armOf(me) ? "Shoot" : "Attack";
    if (fishing.line) return { aim: "Let go", cast: "\u2026", wait: "Reel in", bite: "Pull!", reel: "Hold" }[fishing.line.state];
    if (!target && canFish()) return "Fish";
    if (me.sit >= 0) return me.hold ? "Eat" : seatOf(me).prop[5] === "sofa" ? "TV" : Villa.seaSeat(seatOf(me).prop) ? "Sea view" : "Get up";
    if (!target) return zooFood() ? "Feed" : me.hold ? "Eat" : driving(me) ? (onDragon(me) ? "Roar" : "Honk") : petNear() ? "Pat" : "Wave";
    const kind = target[5];
    const now = (kind === "oven" || kind === "stove") && stage(homeOf(me.place), kind);
    if (now === "ready" || now === "burnt") return "Take";
    if (now !== false) return now ? "Wait" : "Cook";
    if (kind === "computer" && me.place.endsWith("_game")) return "Play";
    if (me.place === "catcafe" && Cafe.word(kind)) return Cafe.word(kind);
    if (me.place === "casino" && Casino.word(kind)) return Casino.word(kind);
    if (kind.startsWith("isle_")) return Isle.word(kind.slice(5));
    if (kind.startsWith("own_")) return Gold.word(kind.slice(4));
    if (me.place === "dragons") return Brood.word(kind);
    if (me.place === "factory") return { jobcentre: "Jobs", ordertruck: "Order", breakbar: "Pizza", bosshut: Factory.state.boss ? "Talk" : "Hire" }[kind] || VERBS[kind] || "Sit";
    if (me.place === "base") return Army.word(kind) || VERBS[kind] || (SEATS[kind] ? "Sit" : "Look");
    if (kind === "labteam") return Labs.state.doc.mine ? "Talk" : "Hire";
    if (kind.startsWith("lab_")) return Labs.word(kind.slice(4));
    if (kind === "heartwell") return Charity.drip ? "Stop" : "Give";
    if (kind === "piano" && Chill.solo) return "Stop";
    if (kind.startsWith("mansion") && !Villa.mine.has(Number(kind[7]))) return "Look";
    return VERBS[kind] || (SEATS[kind] ? "Sit" : "Use");
  }

  function say(text) {
    sayOpen = true;
    $("say").textContent = text;
    $("say").hidden = false;
  }
  function hush() {
    sayOpen = false;
    $("say").hidden = true;
  }

  // ---------- outfits ----------
  const locked = (key) => Object.hasOwn(BOUGHT, key) && !owned.has(key); // it has to be bought first
  const goodFit = (fit) => Array.isArray(fit) && fit.length === PARTS.length && PARTS.every(({ list }, i) => list.some(([key]) => key === fit[i]));
  function dress(fit) {
    if (!goodFit(fit)) return;
    me.fit = fit.map((key, i) => (locked(key) ? "" : key));
    store("fit", me.fit.join(","));
    onChange();
  }
  // The pictures to stack, from back to front. Hair and weapons need free hands and
  // no hood, so then the hero's own clothes come from the outfit pictures too.
  function layers(hero, [clothes, hat, hair, colour, weapon, glasses]) {
    const look = clothes || (hair || weapon ? "classic" : "");
    const list = [look ? "outfits/clothes-" + hero + "-" + look + (hero === "pip" && hair ? "-bald" : "") : hero + "-sheet"];
    if (hair) list.push("outfits/hair-" + hero + "-" + hair + "-" + colour);
    if (hat) list.push("outfits/hat-" + hero + "-" + hat);
    if (glasses) list.push("outfits/hat-" + hero + "-" + glasses);
    if (weapon) list.push("outfits/weapon-" + hero + "-" + weapon);
    return list;
  }
  function closet(show) {
    closetOpen = show;
    $("closet").hidden = !show;
    keys.clear();
    if (show) dropStick();
    if (show) $("closet-done").focus();
    else if (open) document.activeElement?.blur();
    onChange();
  }

  function wave() {
    if (busy()) return;
    if (driving(me)) return honk();
    me.act = 1.2;
    if (me.fit[4]) flourish(me);
    if (online) Net.send({ k: "act" });
  }

  // a wave with a weapon in hand
  const flourish = (p) => burst(p.fit[4] === "blaster" ? "confetti" : "heart", p.x + p.face * 28, p.y - 34);

  let sound = null;
  let askedAt = 0;
  function speaker(tap = false) {
    if (!sound) {
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} // iPhones: also with the silent switch on
      sound = new AudioContext();
    }
    if (sound.state !== "running" && sound.state !== "closed" && (tap || performance.now() - askedAt > 300)) { askedAt = performance.now(); sound.resume().catch(() => {}); } // "suspended", or "interrupted" after a call or a locked screen
    return sound;
  }
  // Phones only let the sound start, or start again, while you touch the screen. So every tap checks it.
  let heardAt = -1; let wokeAt = 0;
  function wakeSound() {
    try {
      const out = speaker(true); const now = performance.now(); if (now - wokeAt < 700) return;
      if (out.state === "running" && out.currentTime === heardAt) out.suspend().then(() => out.resume()).catch(() => {}); // it says it plays, but its clock stands still
      wokeAt = now; heardAt = out.currentTime;
      const quiet = out.createBufferSource(); quiet.buffer = out.createBuffer(1, 1, out.sampleRate); quiet.connect(out.destination); quiet.start();
    } catch (e) {}
  }
  ["pointerup", "touchend", "click", "keydown"].forEach((name) => addEventListener(name, wakeSound, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && sound) speaker(true); });
  let mix = null; // everything goes through here, so loud moments don't crackle
  function output() {
    if (!mix) {
      mix = speaker().createDynamicsCompressor();
      mix.connect(sound.destination);
    }
    return mix;
  }
  // All music goes through here first, so it has a volume of its own.
  let volume = store("music") === null ? 100 : Math.max(0, Math.min(100, Number(store("music")) || 0));
  let tunesGain = null;
  function tunes() {
    if (!tunesGain) { tunesGain = speaker().createGain(); tunesGain.gain.value = (volume / 100) ** 1.6; tunesGain.connect(output()); }
    return tunesGain;
  }
  let loudBefore = volume || 100;
  let sampleAt = 0;
  function setVolume(to) {
    volume = to;
    if (to) loudBefore = to;
    store("music", to);
    if (tunesGain) tunesGain.gain.setTargetAtTime((to / 100) ** 1.6, speaker().currentTime, 0.03);
    showVolume();
    if (clock > sampleAt && me.place !== "club" && !Chill.on) { sampleAt = clock + 0.3; [0, 4, 7].forEach((n, i) => setTimeout(() => TRIPS.tune(330 * 2 ** (n / 12), 0.35, "triangle"), i * 90)); } // so you hear how loud it is
  }
  function showVolume() {
    const icon = "art/ui/voice" + (volume ? "" : "_off") + ".png";
    $("sound").firstChild.src = icon;
    $("volume-off").firstChild.src = icon;
    $("volume-off").setAttribute("aria-label", volume ? "Music off" : "Music on");
    $("volume-bar").value = volume;
    $("volume-bar").style.setProperty("--part", volume + "%");
    $("volume-now").textContent = volume ? volume + "%" : "Off";
  }
  $("volume-bar").addEventListener("input", () => setVolume(Number($("volume-bar").value)));
  $("volume-off").addEventListener("click", () => setVolume(volume ? 0 : loudBefore));
  $("sound").addEventListener("click", () => { if (busy()) return; fishing.stop(); showVolume(); panel("volume"); });
  $("volume-test").addEventListener("click", () => { speaker(true); setTimeout(() => { play("treasure", 1); }, 120); });
  setTimeout(showVolume, 0);
  const play = makeSounds(speaker, output, tunes);
  function beep(pitch, length, wait = 0) {
    try {
      const out = speaker();
      const osc = out.createOscillator();
      const gain = out.createGain();
      const at = out.currentTime + wait;
      osc.type = "triangle";
      osc.frequency.value = pitch;
      gain.gain.setValueAtTime(0.07, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + length);
      osc.connect(gain).connect(output());
      osc.start(at);
      osc.stop(at + length);
    } catch (e) {}
  }

  // The speaker plays for everyone in its room.
  let tuneAt = 0;
  function music() {
    const hero = homeOf(me.place);
    if (!hero || !homes[hero].music || !me.place.endsWith("_game") || Chill.solo || Arcade.open || Stories.open || Space.open || Dive.open || Work.open || Fair.open || Bets.open || Voyage.open || clock < tuneAt) return;
    tuneAt = clock + 12 * 0.17;
    tune();
  }
  function tune() {
    try {
      speaker();
      [0, 4, 7, 11, 9, 7, 4, 7, 2, 5, 9, 12].forEach((note, i) => {
        const osc = sound.createOscillator();
        const gain = sound.createGain();
        const at = sound.currentTime + i * 0.17;
        osc.type = "triangle";
        osc.frequency.value = 330 * 2 ** (note / 12);
        gain.gain.setValueAtTime(0.09, at);
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
        osc.connect(gain).connect(tunes());
        osc.start(at);
        osc.stop(at + 0.32);
      });
    } catch (e) {}
  }

  function findTarget() {
    let best = 20;
    target = null;
    if (!rounds.playing && !me.fly) for (const prop of [...WORLD.places[me.place].props, ...chestProps()]) {
      if (!prop[5] || (prop[5] === "bush" && !bag.ripe(me.place, WORLD.places[me.place].props.indexOf(prop))) || (prop[5] === "crystal" && digs.get(WORLD.places[me.place].props.indexOf(prop))?.until > clock)) continue;
      const [, x, y, w, h] = prop;
      const dx = Math.max(0, Math.abs(me.x - x) - w / 2);
      const dy = Math.max(0, me.y - 4 - y, y - h - me.y + 4);
      const far = Math.hypot(dx, dy) + Math.abs(me.x - x) * 0.05;
      if (far < best) { best = far; target = prop; }
    }
    const word = verb();
    if ($("use").textContent !== word) $("use").textContent = word;
    $("use").dataset.key = me.place === "arena" || wantsAttack() ? "J" : "F";
    $("run").dataset.key = me.place === "arena" || rounds.playing ? "Space" : "Shift";
  }

  // ---------- online ----------
  // The host decides who has which hero, and shares the theme and home settings.
  function share() {
    if (online && Net.isHost) Net.send({ k: "world", heroes, names, theme, homes, danger });
  }

  const changed = {}; // a reply that was already on its way must not undo a change made here
  function change(hero, set) {
    Object.assign(homes[hero], set);
    if (set.decor !== undefined) furnish(hero);
    changed[hero] = Date.now();
    if (online) Net.send({ k: "home", hero, set });
  }

  function cleanHome(set, allowWall) {
    const out = {};
    if (set && typeof set === "object") {
      if (typeof set.lamp === "boolean") out.lamp = set.lamp;
      if (typeof set.tv === "boolean") out.tv = set.tv;
      if ([0, 1, 2].includes(set.channel)) out.channel = set.channel;
      if (typeof set.music === "boolean") out.music = set.music;
      ["oven", "stove"].forEach((kind) => { if (set[kind] === "" || DISHES.some(([key]) => key === set[kind])) out[kind] = set[kind]; });
      if (allowWall && Number.isInteger(set.wall) && set.wall >= 0 && set.wall < WALLS) out.wall = set.wall;
      if (allowWall && set.decor) out.decor = DECOR.clean(set.decor);
    }
    return out;
  }

  // A change that came from someone else.
  function update(hero, set) {
    const before = JSON.stringify(homes[hero].decor);
    Object.assign(homes[hero], set);
    if (set.decor !== undefined && JSON.stringify(set.decor) !== before) furnish(hero);
  }

  function rename(text) {
    const hero = heroes[myId];
    if (!hero) return;
    names[myId] = cleanName(text);
    store("name-" + hero, names[myId]);
    if (online) Net.send({ k: "name", name: names[myId] });
    onChange();
  }

  // Fetch every room and prop while the player picks a hero, so no room starts blank.
  function preload() {
    Object.keys(WORLD.places).forEach((name) => worldPicture(name));
    Object.keys(WORLD.art[theme]).forEach((name) => worldPicture(name));
    ["living", "kitchen", "game", "bedroom", "bathroom"].forEach((room) => {
      for (let i = 0; i < WALLS; i += 1) worldPicture("wall_" + room + "_" + i);
    });
    NAMES.forEach((hero) => { picture(hero + "-sheet"); picture("outfits/clothes-" + hero + "-classic"); }); // the second has no weapon, for fishing
  }

  function setHeroes(next) {
    const before = heroes[myId];
    Object.keys(names).forEach((id) => { if (next[id] !== heroes[id]) delete names[id]; });
    heroes = next;
    const mine = heroes[myId];
    if (mine && mine !== before) {
      preload();
      const saved = store("wall-" + mine);
      if (saved !== null && Number(saved) >= 0 && Number(saved) < WALLS) change(mine, { wall: Number(saved) });
      let decor = null;
      try { decor = DECOR.clean(JSON.parse(store("decor-" + mine) || "null")); } catch (e) {}
      if (decor) change(mine, { decor });
      rename(store("name-" + mine) || ""); // each character remembers its name
      goHome();
    }
    label();
    onChange();
  }

  function choose(hero) {
    if (!HEROES[hero] || heroes[myId] === hero) return;
    store("hero", hero);
    if (!isBoss()) return Net.send({ k: "pick", hero });
    assign(myId, hero);
  }

  function assign(id, hero) {
    if (Object.entries(heroes).some(([other, h]) => h === hero && other !== id)) return;
    setHeroes({ ...heroes, [id]: hero });
    share();
  }

  function setTheme(next) {
    if (!THEMES.includes(next) || myId) return; // chosen before the game starts, then fixed
    theme = next;
    store("theme", theme);
    onChange();
  }

  function players(list) {
    if (!online) return;
    const ids = list.map((p) => p.id);
    [...others.keys()].forEach((id) => { if (!ids.includes(id)) { others.delete(id); Gold.left(id); Labs.left(id); Charity.left(id); Brood.left(id); Duels.left(id); Army.left(id); Party.left(id); Yacht.left(id); Manor.left(id); } });
    if (Net.isHost) {
      const next = {};
      ids.forEach((id) => { if (heroes[id]) next[id] = heroes[id]; });
      ids.forEach((id) => {
        if (!next[id]) next[id] = NAMES.find((h) => !Object.values(next).includes(h));
      });
      if (JSON.stringify(next) !== JSON.stringify(heroes)) setHeroes(next);
      share();
    }
    label();
    onChange();
  }

  function receive(data, from) {
    if (!online || !data || typeof data !== "object") return;
    if (data.k === "world" && !Net.isHost && Net.players[0] && from === Net.players[0].id) {
      if (THEMES.includes(data.theme)) theme = data.theme;
      if (data.danger) setDanger(data.danger);
      NAMES.forEach((h) => { if (!(Date.now() - changed[h] < 1000)) update(h, cleanHome((data.homes || {})[h], true)); });
      const next = {};
      Object.entries(data.heroes || {}).forEach(([id, h]) => { if (HEROES[h]) next[id] = h; });
      const first = !heroes[myId];
      setHeroes(next);
      Object.keys(next).forEach((id) => { if (id !== myId) names[id] = cleanName((data.names || {})[id]); });
      label();
      onChange();
      const wish = store("hero");
      if (first && HEROES[wish] && next[myId] !== wish) Net.send({ k: "pick", hero: wish });
    }
    if (data.k === "danger" && heroes[from]) setDanger(data.v, nameOf(from));
    if (data.k === "pick" && Net.isHost && HEROES[data.hero]) assign(from, data.hero);
    if (data.k === "name" && heroes[from] && from !== myId) {
      names[from] = cleanName(data.name);
      label();
      onChange();
    }
    if (data.k === "home" && HEROES[data.hero]) {
      update(data.hero, cleanHome(data.set, heroes[from] === data.hero));
      share();
    }
    if (data.k === "act" && others.has(from)) {
      const p = others.get(from);
      p.act = 1.2;
      if (p.fit[4] && p.place === me.place) flourish(p);
    }
    if (data.k === "emote" && others.has(from) && Number.isInteger(data.i) && EMOTES[data.i]) {
      const p = others.get(from);
      if (!p.says || p.says.left < 2.8) p.says = { i: data.i, left: 3.2 };
      if (p.place === me.place) play("nibble", near(p.x, p.y));
    }
    if (data.k === "honk" && others.has(from) && driving(others.get(from)) && others.get(from).place === me.place) {
      const p = others.get(from);
      p.act = 0.5;
      if (RIDES[p.ride].funky) play("horn_" + p.ride, near(p.x, p.y)); else if (skyRide(p)) play(p.ride === "skywhale" ? "whalesong" : "roar", 0.6 * near(p.x, p.y)); else if (RIDES[p.ride].aside) play(p.ride === "carpet" ? "comet2" : "whinny", near(p.x, p.y)); else play("honk" + (p.ride === "duck" ? "2" : p.ride === "scooter" ? "3" : ""), near(p.x, p.y));
    }
    if (data.k === "pat") pat(from);
    if (data.k === "space" && heroes[from]) Space.receive(data, from);
    if (data.k === "dive" && heroes[from]) Dive.receive(data, from);
    if (data.k === "work" && heroes[from]) Work.receive(data, from);
    if (data.k === "fair" && heroes[from]) Fair.receive(data, from);
    if (data.k === "bet" && heroes[from]) Bets.receive(data, from);
    if (data.k === "club" && heroes[from]) Club.receive(data, from);
    if (data.k === "duel" && heroes[from]) Duels.receive(data, from);
    if (data.k === "trade" && heroes[from]) Trade.receive(data, from);
    if (["lucky", "soar"].includes(data.k)) skyNews(data, from);
    if (data.k === "isle" && heroes[from]) Isle.receive(data, from);
    if (data.k === "cafe" && heroes[from]) Cafe.receive(data, from);
    if (data.k === "casino" && heroes[from]) Casino.receive(data, from);
    if (data.k === "own" && heroes[from]) Gold.receive(data, from);
    if (data.k === "lab" && heroes[from]) Labs.receive(data, from);
    if (data.k === "army" && heroes[from]) Army.receive(data, from);
    if (data.k === "brood" && heroes[from]) Brood.receive(data, from);
    if (data.k === "gift" && heroes[from]) Charity.receive(data, from);
    if (data.k === "chill" && heroes[from]) Chill.receive(data, from);
    if (data.k === "manor" && heroes[from]) Manor.receive(data, from);
    if (data.k === "fete" && heroes[from]) Party.receive(data, from);
    if (data.k === "petshow" && heroes[from]) PetShow.receive(data, from);
    if (data.k === "yacht" && heroes[from]) Yacht.receive(data, from);
    if (data.k === "goal" && heroes[from]) Goals.receive(data);
    if (data.k === "match") readMatch(data, from);
    if (data.k === "derby") readDerby(data, from);
    if (typeof data.k === "string" && data.k[0] === "r") rounds.receive(data, from);
    if (typeof data.k === "string" && data.k[0] === "z") zooMessage(data, from);
    if (data.k === "catch" && Object.hasOwn(FISH, data.kind) && anglers().includes(from) && Number.isInteger(data.cm) && data.cm >= FISH[data.kind].size[0] && data.cm <= FISH[data.kind].size[1]) weigh(from, data.kind, data.cm, { golden: data.golden === true, chest: data.chest === true });
    const foe = others.get(from);
    if (me.place === "arena" && foe && foe.place === "arena" && heroes[from]) {
      if (data.k === "bots") readBots(data, from);
      if (data.k === "cast" && isBot(data.as)) {
        const b = bots.find((o) => o.id === data.as);
        if (b && match && match.keeper === from && [0, 1, 2, 3].slice(0, data.as === "bot-boss" ? 4 : 3).includes(data.s) && [data.dx, data.dy, data.tx, data.ty].every(Number.isFinite)) battle.launch(b, b.hero, data.s, b.x, b.y, data.dx, data.dy, data.tx, data.ty, false);
      } else if (data.k === "cast" && [0, 1, 2].includes(data.s) && [data.dx, data.dy, data.tx, data.ty].every(Number.isFinite)) {
        if (!foe.cd) battle.fighter(foe);
        battle.launch(foe, heroes[from], data.s, foe.x, foe.y, data.dx, data.dy, data.tx, data.ty, false);
      }
      const cap = (v, top) => Math.max(-top, Math.min(top, Number(v) || 0));
      const hitter = isBot(data.by) && match && match.keeper === from ? data.by : from;
      const struck = data.to === myId ? me : keeping() && isBot(data.to) ? bots.find((b) => b.id === data.to) : null;
      if (data.k === "hurt" && struck && !watching(myId) && !watching(from) && match && match.phase === "play" && !sameTeam(hitter, data.to)) suffer(struck, hitter, Math.max(0, cap(data.d, 40)), cap(data.kx, 400), cap(data.ky, 400), Math.max(0, cap(data.slow, 2)));
      if (data.k === "ko") {
        if (data.by === myId) cheer();
        const who = isBot(data.id) && match && match.keeper === from ? data.id : from;
        if (typeof data.by === "string" && (heroes[data.by] || isBot(data.by))) knockout(who, data.by);
      }
    }
    wildMessage(data, from);
    if (data.k === "fx" && WORLD.places[data.place] && Number.isInteger(data.i)) react(data.place, data.i);
    if (data.k === "pos" && WORLD.places[data.place] && Number.isFinite(data.x) && Number.isFinite(data.y)) {
      const raw = data.place; data.place = Manor.where(raw, data.home, from);
      const p = others.get(from) || { act: 0, x: data.x, y: data.y, fit: [...PLAIN], sit: -1, slot: 0, hold: "", best: [], play: -1 };
      if (p.place !== data.place) { p.x = data.x; p.y = data.y; p.since = clock; }
      Object.assign(p, { place: data.place, tx: data.x, ty: data.y, face: data.face === -1 ? -1 : 1, moving: data.moving === true });
      p.raw = raw; p.home = typeof data.home === "string" ? data.home.slice(0, 80) : "";
      if (goodFit(data.fit)) p.fit = [...data.fit];
      const seat = Number.isInteger(data.sit) && SEATS[(WORLD.places[data.place].props[data.sit] || [])[5]];
      p.sit = seat && seat.slots[data.slot] !== undefined ? data.sit : -1;
      p.slot = p.sit < 0 ? 0 : data.slot;
      if (p.hold && !data.hold && p.place === me.place) burst("heart", p.x, p.y - 50);
      p.hold = FOODS.includes(data.hold) ? data.hold : "";
      p.pet = Object.hasOwn(PETS, data.pet) ? data.pet : "";
      p.ride = Object.hasOwn(RIDES, data.ride) ? data.ride : "";
      p.gun = typeof data.gun === "string" && Object.hasOwn(GUNSKINS, data.gun) ? data.gun : "";
      p.guard = Object.hasOwn(GUARDS, data.guard) && !GUARDS[data.guard].pet ? data.guard : "";
      p.lv = Number.isInteger(data.lv) ? Math.max(1, Math.min(LEVELS.most, data.lv)) : 1;
      p.wings = Object.hasOwn(WINGS, data.wings) ? data.wings : "";
      p.fly = data.fly === true && Boolean(p.wings);
      p.rings = Number.isInteger(data.rings) ? Math.max(1, Math.min(8, data.rings)) : 1;
      p.look = [0, 1, 2].includes(data.look) ? data.look : 0;
      p.hop = Number.isFinite(data.hop) ? Math.max(0, Math.min(400, data.hop)) : 0;
      p.title = Object.hasOwn(TITLES, data.title) ? data.title : "";
      p.kind = data.kind === true;
      p.dragon = Brood.goodPal(data.dragon); p.called = Brood.clean(data.called);
      p.rf = Number.isInteger(data.rf) ? Math.max(0, Math.min(REFINE.most, data.rf)) : 0;
      if (data.place === "arena") {
        if (!p.cd) battle.fighter(p);
        const hp = Math.max(0, Math.min(BATTLE.HP, Number(data.hp) || 0));
        if (hp < p.hp - 0.5 && me.place === "arena") { showHit(p, p.hp - hp); play("hit", near(p.x, p.y)); }
        p.hp = hp;
        p.dead = data.dead === true;
        p.shield = data.safe === true ? 0.3 : 0;
      } else if (outdoors(data.place)) {
        if (!p.cd) battle.fighter(p);
        const hp = Math.max(0, Math.min(BATTLE.HP, Number(data.hp) || 0));
        if (hp < p.hp - 0.5 && me.place === data.place && p.wild) { showHit(p, p.hp - hp); play("hit", near(p.x, p.y)); }
        Object.assign(p, { hp, dead: data.dead === true, shield: data.safe === true ? 0.3 : 0, wild: data.wild === true });
      } else delete p.cd;
      p.might = data.might === true;
      p.champ = data.champ === true;
      p.mount = data.place === "zoo" && Array.isArray(data.mount) && BEASTS[data.mount[0]] && ZOO.kinds[BEASTS[data.mount[0]]].seats[data.mount[1]] ? data.mount.slice(0, 2) : null;
      p.crazy = typeof data.crazy === "string" && Object.hasOwn(CRAZY, data.crazy) && !peaceful(data.place) ? data.crazy : "";
      p.bag = data.bag === true;
      p.powers = Number.isInteger(data.powers) ? data.powers & 63 : 0;
      p.babies = Number.isInteger(data.babies) ? data.babies & 63 : 0;
      if (Array.isArray(data.stat)) p.stat = [0, 1, 2].map((i) => (Number.isSafeInteger(data.stat[i]) && data.stat[i] >= 0 ? data.stat[i] : 0));
      const was = p.line && p.line[0];
      p.line = data.place === "lake" && Array.isArray(data.line) && ["aim", "cast", "wait", "bite", "reel"].includes(data.line[0]) && Number.isFinite(data.line[1]) && Number.isFinite(data.line[2]) ? data.line.slice(0, 4) : null;
      if (p.line && p.line[0] === "cast" && was !== "cast") p.lineAge = 0;
      if (data.prize && !p.prize && FISH[data.prize] && me.place === data.place) burst("confetti", p.x, p.y - 80);
      p.prize = Object.hasOwn(FISH, data.prize) ? data.prize : "";
      p.shiny = data.shiny === true;
      if (Array.isArray(data.fishes)) p.fishes = [0, 1, 2].map((i) => (Number.isSafeInteger(data.fishes[i]) && data.fishes[i] >= 0 ? Math.min(999, data.fishes[i]) : 0));
      p.play = Number.isInteger(data.play) ? data.play : -1;
      if (Array.isArray(data.best)) p.best = Arcade.GAMES.map((_, i) => (Number.isSafeInteger(data.best[i]) && data.best[i] > 0 ? data.best[i] : 0));
      others.set(from, p);
    }
  }

  setInterval(() => {
    if (!online || !heroes[myId]) return;
    const message = { k: "pos", title: Charity.worn, kind: Charity.drip, dragon: Brood.palOf(), called: Brood.nameOfPal(), lv: levelNow(), guard: me.guard, gun: me.gun, home: Manor.host, place: me.place, x: Math.round(me.x), y: Math.round(me.y), face: me.face, moving: me.moving, fit: me.fit, sit: me.sit, slot: me.slot, hold: me.hold, play: Arcade.playing, best, stat, line: fishing.share(), prize: me.prize ? me.prize.kind : "", shiny: Boolean(me.prize && me.prize.golden), fishes: album0(), pet: me.pet, wings: me.wings, fly: me.fly === true, rings: wingsOwned(), ride: driving(me) ? me.ride : "", hop: Math.round(me.hop || 0), rf: Refine.levelOf("weapon"), look: me.look, mount: me.mount || 0, babies: bonds.mask(), bag: bag.any || stash.any, crazy: me.crazy || "", powers: FRUIT_KEYS.reduce((sum, key, i) => sum + (powered(key) ? 2 ** i : 0), 0), champ: me.champ === true };
    if (me.cd) Object.assign(message, { hp: Math.ceil(me.hp), dead: me.dead, safe: me.shield > 0, wild: me.wild === true, might: me.might > 0 });
    const text = JSON.stringify(message);
    if (text === lastSent && Date.now() - lastSentAt < 1000) return;
    lastSent = text;
    lastSentAt = Date.now();
    Net.send(message);
  }, 80);

  // ---------- drawing ----------
  const canvas = $("view");
  const c = canvas.getContext("2d");
  const still2 = document.createElement("canvas");
  let scale = 2;
  let frameTime = 0;
  let clock = 0;
  const flakes = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.5 + Math.random()]);

  function fit() {
    const ratio = Math.min(devicePixelRatio || 1, 3);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; cam.snap = true; }
    const place = WORLD.places[me.place];
    const low = w > h && canvas.clientHeight <= 500; // a phone held sideways shows more of the map
    if (!homeOf(me.place)) scale = low ? Math.max(1, Math.round(h / 410 * 2) / 2) : Math.max(1, Math.round(Math.min(w / 380, h / 330)));
    else scale = Math.min(Math.max(w / place.w, h / place.h), w / 270); // a room fills the screen, but an upright phone still sees enough of it
  }

  const ready = (path) => picture(path).complete && picture(path).naturalWidth > 0;
  // One hero with everything they wear. pose: 0 and 1 breathe, 2 blinks, 3 and 4 step, 5 and 6 wave
  function figure(pen, hero, fit, pose, x, y, rows, face) {
    let list = layers(hero, fit);
    if (list.map(ready).includes(false)) list = layers(hero, ["", fit[1], "", "brown", ""]); // the original shows until everything new has loaded
    const original = [0, 1, 2, 0, 0, ...HEROES[hero].act][pose];
    pen.save();
    pen.imageSmoothingEnabled = false;
    pen.translate(x, y);
    pen.scale(face, 1);
    const beat = calm.matches ? 0.4 : performance.now() / 1000;
    drawGems(pen, hero, fit, pose, beat, false);
    const arm = GEMARMS[fit[4]] || BOSSARMS[fit[4]] || CROWNARMS[fit[4]];
    if (arm) { // light behind a crystal weapon
      const [bx, wide] = FACE[hero]; const gx = bx - 36 + wide + 13;
      const light = pen.createRadialGradient(gx, 30, 2, gx, 30, 32);
      light.addColorStop(0, `rgba(${arm.glow},${0.5 + 0.35 * Math.sin(beat * 8)})`); light.addColorStop(1, `rgba(${arm.glow},0)`);
      pen.fillStyle = light; pen.fillRect(gx - 34, -4, 68, 68);
    }
    list.forEach((path, i) => {
      const frame = i === 0 && path.endsWith("-sheet") ? original : pose;
      draw(pen, picture(path), frame * FRAME, 0, FRAME, rows, -36, 0, FRAME, rows);
      if (arm && path.includes("/weapon-")) { // it blinks, and sparks jump off it
        const mix = pen.globalCompositeOperation; const thin = pen.globalAlpha;
        pen.globalCompositeOperation = "lighter"; pen.globalAlpha = thin * Math.max(0, Math.sin(beat * 8)) * 0.75;
        draw(pen, picture(path), frame * FRAME, 0, FRAME, rows, -36, 0, FRAME, rows);
        pen.globalCompositeOperation = mix; pen.globalAlpha = thin;
        const [bx, wide] = FACE[hero];
        for (let k = 0; k < 5; k += 1) {
          const on = Math.max(0, Math.sin(beat * 9 + k * 2.4)) ** 2; const q = on * 5.5;
          if (q < 0.8) continue;
          const sx = bx - 36 + wide + 6 + ((k * 7 + Math.floor(beat * 1.4 + k * 0.3) * 5) % 17); const sy = 14 + ((k * 11 + Math.floor(beat * 1.4 + k * 0.3) * 7) % 32);
          pen.fillStyle = `hsl(${arm.hues ? arm.hues[k % 2] : (beat * 200 + k * 70) % 360},100%,78%)`;
          pen.fillRect(sx - q, sy - 0.7, q * 2, 1.4); pen.fillRect(sx - 0.7, sy - q, 1.4, q * 2);
          pen.fillStyle = "#fff"; pen.fillRect(sx - 1, sy - 1, 2, 2);
        }
      }
    });
    if (rows > 40) drawGems(pen, hero, fit, pose, beat, true);
    pen.restore();
  }

  // Someone from the side, sitting on a dragon. (x, y) is the middle of its back.
  function astride(pen, hero, [clothes, hat, hair, colour, , glasses], x, y, face, shut) {
    const list = ["outfits/side-" + hero + "-" + (clothes || "classic") + (hero === "pip" && hair ? "-bald" : "")];
    if (hair) list.push("outfits/sidehair-" + hero + "-" + hair + "-" + colour);
    if (hat) list.push("outfits/sidehat-" + hero + "-" + hat);
    if (glasses) list.push("outfits/sidehat-" + hero + "-" + glasses);
    pen.save();
    pen.imageSmoothingEnabled = false;
    pen.translate(x, y);
    pen.scale(face, 1);
    list.forEach((path, i) => { if (ready(path)) draw(pen, picture(path), i ? 0 : shut ? FRAME : 0, 0, FRAME, FRAME, -36, -57, FRAME, FRAME); });
    pen.restore();
  }

  // The lucky wheel in town blinks to be noticed.
  function lampGlow(x, y) {
    const light = c.createRadialGradient(x, y, 3, x, y, 74);
    light.addColorStop(0, `rgba(255,214,110,${0.5 + (calm.matches ? 0 : Math.sin(clock * 6 + x) * 0.06)})`); light.addColorStop(1, "rgba(255,190,80,0)");
    c.fillStyle = light; c.fillRect(x - 74, y - 74, 148, 148);
  }
  // The big wheel at the fun fair, always turning.
  function ferrisWheel(px, py) {
    const y = py - 196; const r = 140; const x = px;
    const t = calm.matches ? 0 : clock * 0.16;
    c.save();
    for (let i = 0; i < 12; i += 1) {
      const a = t + i * Math.PI / 6;
      c.strokeStyle = "#2d1b3e"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke();
      c.strokeStyle = "#f4f2fc"; c.lineWidth = 2; c.stroke();
    }
    for (let i = 0; i < 24; i += 1) { // the crossed bars between the rings
      const a = t + i * Math.PI / 12; const b = a + Math.PI / 12; const [p, q] = i % 2 ? [r, r * 0.8] : [r * 0.8, r];
      c.strokeStyle = "#2d1b3e"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x + Math.cos(a) * p, y + Math.sin(a) * p); c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); c.stroke(); c.strokeStyle = "#ffc4e4"; c.lineWidth = 1.4; c.stroke();
    }
    for (const k of [1, 0.8, 0.42]) {
      c.strokeStyle = "#2d1b3e"; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.stroke();
      c.strokeStyle = k === 1 ? "#ff6eba" : "#a27ad6"; c.lineWidth = 4; c.stroke();
    }
    for (let i = 0; i < 36; i += 1) { // lights that run around the rim
      const a = t + i * Math.PI / 18;
      const on = (i + Math.floor(clock * 6)) % 3 === 0;
      const lx = Math.round(x + Math.cos(a) * r); const ly = Math.round(y + Math.sin(a) * r);
      if (on) { c.fillStyle = `hsla(${(i * 10 + clock * 60) % 360},100%,70%,.45)`; c.fillRect(lx - 5, ly - 5, 10, 10); }
      c.fillStyle = on ? "#fff" : "#ffd64a"; c.fillRect(lx - 2, ly - 2, 4, 4);
    }
    c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill();
    c.fillStyle = "#ffdc54"; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
    c.fillStyle = "#fff2a0"; c.beginPath(); c.arc(x - 3, y - 4, 7, 0, 7); c.fill();
    c.fillStyle = "#ff6eba"; c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = t + i * Math.PI / 5; const k = i % 2 ? 4.5 : 10; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill();
    const paints = ["red", "s_cyan", "s_banana", "s_lime", "s_pink", "s_lilac"];
    for (let i = 0; i < 12; i += 1) {
      const a = t + i * Math.PI / 6;
      const name = "cabin_" + paints[i % 6];
      const [ax, ay] = WORLD.art[theme][name];
      draw(c, worldPicture(name), Math.round(x + Math.cos(a) * r - ax), Math.round(y + Math.sin(a) * r - ay));
    }
    c.restore();
  }

  // ---------- the mine ----------
  // Every player digs their own crystals. Hit while it glints and the hit counts double.
  const digs = new Map(); // place in the list of props: { hits, until, glint, at }
  const rockOf = (name) => name.slice(8);
  let digAt = 0;
  const glinting = (index) => Math.sin(clock * 3.1 + index * 1.9) > 0.72;
  function dig(index) {
    if (clock < digAt) return;
    digAt = clock + 0.24;
    const [name, x, y] = WORLD.places[me.place].props[index];
    const kind = rockOf(name);
    const { colour } = CRYSTALS[kind];
    const state = digs.get(index) || { hits: 0, until: 0 };
    if (state.until > clock) return;
    if (state.until) { state.hits = 0; state.until = 0; }
    digs.set(index, state);
    const bright = glinting(index);
    const need = kind === "prism" ? MINE.rare : MINE.hits;
    state.hits = Math.min(need, state.hits + (bright ? 2 : 1) + (treated("digger") ? 1 : 0));
    state.at = clock;
    me.act = 0.28;
    me.face = x >= me.x ? 1 : -1;
    play("hit", 0.55);
    TRIPS.note(700 + state.hits * 130, 0.12, "triangle");
    battle.spray(x, y - 26, bright ? 22 : 9, [colour, "#fff"], bright ? 230 : 150, "star");
    if (bright) gains.push({ text: "Perfect!", life: 0.9 });
    if (state.hits < need) return;
    state.until = clock + (kind === "prism" ? MINE.rareBack : MINE.back);
    const many = (kind === "prism" ? 1 + Math.floor(Math.random() * 2) : MINE.gives[0] + Math.floor(Math.random() * (MINE.gives[1] - MINE.gives[0] + 1))) * (treated("digger") ? TREAT.digger : 1);
    rocks[kind] = Math.min(999, rocks[kind] + many);
    keepRocks();
    shards.push(...Array.from({ length: many }, (_, i) => ({ kind, x, y: y - 30, a: Math.random() * 6.28, life: 1, wait: i * 0.09 })));
    battle.spray(x, y - 26, 46, [colour, "#fff", "#ffe27a"], 280, "star");
    play("perfect"); if (kind === "prism") play("win", 0.7);
    gains.push({ text: "+" + many + " " + CRYSTALS[kind].name.toLowerCase(), life: 1.6 });
    showRocks();
    findTarget();
  }
  let shards = []; // crystals on their way to you
  let rocksShown = "";
  function showRocks() {
    const show = me.place === "mine" && open;
    if ($("rocks").hidden === show) $("rocks").hidden = !show;
    const text = Object.values(rocks).join();
    if (!show || text === rocksShown) return;
    rocksShown = text;
    $("rocks").replaceChildren(...Object.keys(CRYSTALS).map((key) => { const bit = document.createElement("span"); bit.append(token(key), String(rocks[key])); return bit; }));
  }
  function drawCrystal(index, name, image, x, y, ax, ay, wobble) {
    const kind = rockOf(name);
    const state = digs.get(index) || { hits: 0, until: 0 };
    const t = calm.matches ? 0 : clock;
    if (state.until > clock) {
      const left = state.until - clock;
      const [ex, ey] = WORLD.art[theme].crystal_empty;
      draw(c, worldPicture("crystal_empty"), x - ex, y - ey);
      if (left < 6) { // it grows back
        const k = 1 - left / 6; c.save(); c.translate(x, y); c.scale(k, k); draw(c, image, -ax, -ay); c.restore();
      }
      return;
    }
    const { colour } = CRYSTALS[kind];
    const hue = kind === "prism" ? `hsl(${(t * 120 + index * 40) % 360},100%,72%)` : colour;
    const bright = glinting(index);
    c.save();
    c.globalCompositeOperation = "lighter";
    const r = 62 + Math.sin(t * 3 + index) * 7;
    const light = c.createRadialGradient(x, y - 26, 3, x, y - 26, r);
    light.addColorStop(0, hue); light.addColorStop(1, "rgba(0,0,0,0)");
    c.globalAlpha = bright ? 0.62 : 0.34; c.fillStyle = light; c.fillRect(x - r, y - 26 - r, r * 2, r * 2);
    c.restore();
    draw(c, image, x - ax + wobble, y - ay);
    if (bright) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.6; draw(c, image, x - ax + wobble, y - ay); c.restore(); }
    for (let i = 0; i < 4; i += 1) {
      const on = Math.max(0, Math.sin(t * 4 + i * 1.7 + index)) ** 3; const q = on * 8;
      if (q < 1) continue;
      const sx = x - 20 + ((i * 17 + index * 7) % 40); const sy = y - 16 - ((i * 13 + index * 5) % 38);
      c.fillStyle = "#fff"; c.fillRect(sx - q, sy - 0.8, q * 2, 1.6); c.fillRect(sx - 0.8, sy - q, 1.6, q * 2);
    }
    if (state.hits) { // how far you are
      const need = kind === "prism" ? MINE.rare : MINE.hits;
      c.fillStyle = "#2d1b3e"; c.fillRect(x - 22, y + 5, 44, 8);
      c.fillStyle = "#6a5a8a"; c.fillRect(x - 20, y + 7, 40, 4);
      c.fillStyle = hue; c.fillRect(x - 20, y + 7, Math.round(40 * state.hits / need), 4);
    }
  }
  function drawShards(dt) {
    shards.forEach((s) => {
      if ((s.wait -= dt) > 0) return;
      s.life -= dt * 1.3;
      const k = 1 - Math.max(0, s.life);
      const tx = me.x; const ty = me.y - 34;
      const px = s.x + Math.cos(s.a) * 34 * Math.sin(k * Math.PI) + (tx - s.x) * k * k; const py = s.y - Math.sin(k * Math.PI) * 40 + (ty - s.y) * k * k;
      const image = picture("mine/gem_" + s.kind);
      draw(c, image, Math.round(px - 10), Math.round(py - 10));
      if (s.life <= 0) play("tick", 0.5);
    });
    shards = shards.filter((s) => s.life > 0);
  }
  function wheelLights(x, y) {
    const t = calm.matches ? 0 : clock;
    for (let i = 0; i < 16; i += 1) {
      const a = i / 16 * Math.PI * 2;
      const on = (i + Math.floor(t * 3)) % 2 === 0;
      const px = Math.round(x + Math.cos(a) * 57); const py = Math.round(y - 92 + Math.sin(a) * 57);
      if (on) { c.fillStyle = "rgba(255,244,170,.4)"; c.fillRect(px - 4, py - 4, 8, 8); }
      c.fillStyle = on ? "#fffbe0" : "#a8542c"; c.fillRect(px - 2, py - 2, 4, 4);
    }
    const icon = picture("dragon/icon");
    if (icon.complete && icon.naturalWidth) c.drawImage(icon, Math.round(x - icon.naturalWidth / 3), Math.round(y - 92 - icon.naturalHeight / 3 + Math.sin(t * 2) * 2), Math.round(icon.naturalWidth / 1.5), Math.round(icon.naturalHeight / 1.5));
  }

  // Light rings around someone with wings: a turning star circle on the ground, and
  // one floating ring for each pair they own.
  const RINGS = ["255,209,92", "92,214,200", "255,138,208", "143,184,255", "184,128,236", "111,220,106", "255,138,74", "255,255,255"];
  function drawRings(pen, many, x, y, t, front) {
    const quiet = calm.matches;
    if (quiet) t = 0.4;
    pen.save();
    pen.translate(x, y);
    pen.lineCap = "round";
    if (!front) {
      const beat = 0.65 + 0.35 * Math.sin(t * 5);
      const main = RINGS[(many - 1) % RINGS.length];
      pen.save();
      pen.scale(1, 0.4);
      const light = pen.createRadialGradient(0, 0, 6, 0, 0, 52);
      light.addColorStop(0, `rgba(${main},${0.55 * beat})`); light.addColorStop(1, `rgba(${main},0)`);
      pen.fillStyle = light; pen.beginPath(); pen.arc(0, 0, 52, 0, 7); pen.fill();
      pen.strokeStyle = `rgba(${main},${0.55 + 0.45 * beat})`; pen.lineWidth = 3;
      pen.beginPath(); pen.arc(0, 0, 40, 0, 7); pen.stroke();
      pen.lineWidth = 1.5; pen.beginPath(); pen.arc(0, 0, 33, 0, 7); pen.stroke();
      for (const d of [1, -1]) { // two triangles make the star
        pen.beginPath();
        for (let i = 0; i < 4; i += 1) { const a = i / 3 * 6.283 + t * 0.9 * d + (d < 0 ? 1.05 : 0); pen.lineTo(Math.cos(a) * 33, Math.sin(a) * 33); }
        pen.stroke();
      }
      for (let i = 0; i < 10; i += 1) { const a = i / 10 * 6.283 - t * 0.6; pen.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * Math.max(0, Math.sin(t * 8 - i * 1.3))})`; pen.beginPath(); pen.arc(Math.cos(a) * 40, Math.sin(a) * 40, 2.6, 0, 7); pen.fill(); }
      pen.restore();
    }
    for (let i = 0; i < Math.min(8, many); i += 1) {
      const up = 7 + i * (many > 5 ? 7 : 10) + Math.sin(t * 2.2 + i * 0.9) * 2.5;
      const r = 27 + (i % 3) * 5;
      const flash = 0.45 + 0.55 * Math.max(0, Math.sin(t * 5 - i * 0.9));
      const [a, b] = front ? [0, Math.PI] : [Math.PI, Math.PI * 2];
      const colour = RINGS[i % RINGS.length];
      const line = (wide, ink) => { pen.lineWidth = wide; pen.strokeStyle = ink; pen.beginPath(); pen.ellipse(0, -up, r, r * 0.32, 0, a, b); pen.stroke(); };
      line(6, `rgba(${colour},${0.25 * flash})`);
      line(2.6, `rgba(${colour},${0.5 + 0.5 * flash})`);
      if (flash > 0.6) line(1, `rgba(255,255,255,${flash})`);
      const s1 = t * 2.4 * (i % 2 ? -1 : 1) + i; // a spark runs round
      if ((Math.sin(s1) > 0) === front) { pen.fillStyle = "#fff"; pen.fillRect(Math.cos(s1) * r - 2, -up + Math.sin(s1) * r * 0.32 - 2, 4, 4); }
    }
    pen.restore();
  }
  // Sea outfits shine: light from the deep, lamps that blink on the cloth, and
  // bubbles and pearls that circle around.
  function drawShine(pen, fit, x, y, t, front) {
    const parts1 = [SEAWEAR[fit[0]] || BOSSWEAR[fit[0]], SEAWEAR[fit[1]]].filter(Boolean);
    if (!parts1.length) return;
    const quiet = calm.matches;
    if (quiet) t = 0.6;
    pen.save();
    pen.translate(x, y);
    parts1.forEach((w) => {
      const mid = w.hat ? -56 : -18;
      if (!front) {
        const r = (w.hat ? 34 : 50) + Math.sin(t * 3) * 4;
        const light = pen.createRadialGradient(0, mid, 4, 0, mid, r);
        light.addColorStop(0, `rgba(${w.glow},${0.62 + Math.sin(t * 4) * 0.16})`); light.addColorStop(1, `rgba(${w.glow},0)`);
        pen.fillStyle = light; pen.fillRect(-r, mid - r, r * 2, r * 2);
        if (!w.hat) { // disco beams that change colour
          pen.save();
          pen.globalCompositeOperation = "lighter";
          for (let i = 0; i < 12; i += 1) {
            const a = i / 12 * 6.283 - t * 0.5;
            const far = (i % 2 ? 74 : 56) + Math.sin(t * 5 + i) * 6;
            const on = quiet ? 0.2 : 0.1 + 0.4 * Math.max(0, Math.sin(t * 8 + i * 2.1));
            const hue = (i * 30 + t * 90) % 360;
            const beam = pen.createRadialGradient(0, mid, 5, 0, mid, far);
            beam.addColorStop(0, i % 3 ? `rgba(${w.glow},${on})` : `hsla(${hue},100%,70%,${on})`); beam.addColorStop(1, "rgba(0,0,0,0)");
            pen.fillStyle = beam;
            pen.beginPath(); pen.moveTo(0, mid); pen.lineTo(Math.cos(a - 0.12) * far, mid + Math.sin(a - 0.12) * far); pen.lineTo(Math.cos(a + 0.12) * far, mid + Math.sin(a + 0.12) * far); pen.fill();
          }
          pen.restore();
        }
        if (!w.hat && !quiet) for (let i = 0; i < 2; i += 1) { // light spreading over the ground, like a wave
          const k = (t * 0.6 + i / 2) % 1;
          pen.strokeStyle = `rgba(${w.glow},${(1 - k) * 0.8})`; pen.lineWidth = 2.5;
          pen.beginPath(); pen.ellipse(0, -1, 14 + k * 40, 5 + k * 13, 0, 0, 7); pen.stroke();
        }
      } else { // lamps
        const spots = w.hat ? [[-11, -60], [0, -64], [11, -60], [-6, -56], [6, -56]] : [[-22, -4], [-15, -7], [-7, -3], [1, -8], [9, -3], [16, -7], [23, -4], [-11, -14], [0, -17], [11, -14]];
        spots.forEach(([u, v], i) => {
          const on = quiet ? 0.5 : Math.max(0, Math.sin(t * 9 - i * 1.7)) ** 2;
          if (on < 0.08) return;
          const q = 8 * on;
          pen.fillStyle = `hsla(${(i * 47 + t * 120) % 360},100%,68%,${0.45 * on})`;
          pen.beginPath(); pen.arc(u, v, q * 0.8, 0, 7); pen.fill();
          pen.fillStyle = w.sparks[i % w.sparks.length];
          pen.fillRect(u - q, v - 0.7, q * 2, 1.4); pen.fillRect(u - 0.7, v - q, 1.4, q * 2);
          pen.fillStyle = "#fff"; pen.fillRect(u - 1.3, v - 1.3, 2.6, 2.6);
        });
      }
      if (!w.hat) for (let i = 0; i < 6; i += 1) { // circling
        const a = t * 1.7 + i / 6 * 6.283;
        if ((Math.sin(a) > 0) !== front) continue;
        const px = Math.cos(a) * 32;
        const py = -20 + Math.sin(a) * 9 + Math.sin(t * 2 + i * 2) * 5;
        const r = i % 2 ? 3.4 : 2.3;
        pen.fillStyle = w.sparks[i % w.sparks.length];
        pen.beginPath(); pen.arc(px, py, r, 0, 7); pen.fill();
        pen.strokeStyle = "rgba(255,255,255,.95)"; pen.lineWidth = 1; pen.stroke();
        pen.fillStyle = "#fff"; pen.fillRect(px - r * 0.5, py - r * 0.6, 1.3, 1.3);
      }
    });
    pen.restore();
  }
  // Big wings on someone's back: they beat, glow and leave sparks.
  function drawWings(pen, key, x, y, size, t, still = false) {
    const image = picture("space/wing_" + key);
    if (!WINGS[key] || !image.complete || !image.naturalWidth) return;
    const quiet = calm.matches;
    const beat = quiet ? 0.92 : 0.8 + Math.sin(t * 5) * 0.2;
    pen.save();
    pen.imageSmoothingEnabled = false;
    pen.translate(x, y);
    pen.scale(size, size);
    const shine = pen.createRadialGradient(0, -8, 4, 0, -8, 62);
    shine.addColorStop(0, `rgba(${WINGS[key].glow},${quiet ? 0.4 : 0.42 + Math.sin(t * 3) * 0.12})`);
    shine.addColorStop(1, `rgba(${WINGS[key].glow},0)`);
    pen.fillStyle = shine;
    pen.fillRect(-62, -70, 124, 124);
    const { rays } = WINGS[key];
    if (rays) { // beams of light behind the wings, turning on and off
      pen.save();
      pen.globalCompositeOperation = "lighter";
      pen.translate(0, -8);
      for (let i = 0; i < 14; i += 1) {
        const a = i / 14 * 6.283 + (quiet ? 0 : t * 0.35);
        const far = (i % 2 ? 92 : 70) * (quiet ? 0.9 : 0.85 + Math.sin(t * 6 + i * 2.4) * 0.15);
        const light = quiet ? 0.16 : 0.08 + 0.3 * Math.max(0, Math.sin(t * 7 + i * 1.9));
        const beam = pen.createRadialGradient(0, 0, 6, 0, 0, far);
        beam.addColorStop(0, `rgba(${rays[i % rays.length]},${light})`);
        beam.addColorStop(1, `rgba(${rays[i % rays.length]},0)`);
        pen.fillStyle = beam;
        pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(Math.cos(a - 0.1) * far, Math.sin(a - 0.1) * far); pen.lineTo(Math.cos(a + 0.1) * far, Math.sin(a + 0.1) * far); pen.fill();
      }
      pen.restore();
    }
    for (const d of [-1, 1]) {
      pen.save();
      pen.scale(d * beat * 1.16, 1.12);
      pen.translate(6, 2);
      pen.rotate(0.34 - (quiet ? 0 : Math.sin(t * 5) * 0.1)); // spread wide, so the head hides less
      pen.drawImage(image, -1, -50);
      if (!quiet) { // a light runs over them
        const flash = Math.max(0, Math.sin(t * 2.2)) ** 6;
        if (flash > 0.05) { pen.globalCompositeOperation = "lighter"; pen.globalAlpha = flash * 0.55; pen.drawImage(image, -1, -50); pen.globalAlpha = 1; pen.globalCompositeOperation = "source-over"; }
      }
      [[14, -44], [34, -36], [48, -18], [44, 2], [28, 14]].forEach(([u, v], i) => { // little lamps along the edge, one after another
        const on = quiet ? 0.5 : Math.max(0, Math.sin(t * 8 - i * 1.25)) ** 3;
        if (on < 0.06) return;
        const q = (rays ? 11 : 8) * on;
        pen.globalAlpha = 1;
        pen.fillStyle = `rgba(${WINGS[key].glow},.5)`;
        pen.beginPath(); pen.arc(u, v, q * 0.75, 0, 7); pen.fill();
        pen.fillStyle = "#fff";
        pen.fillRect(u - q, v - 0.8, q * 2, 1.6); pen.fillRect(u - 0.8, v - q, 1.6, q * 2); pen.fillRect(u - 1.8, v - 1.8, 3.6, 3.6);
      });
      pen.restore();
    }
    if (!quiet) for (let i = 0; i < 9; i += 1) { // sparks fall off the feathers
      const k = (t * (still ? 0.5 : 0.75) + i * 0.37) % 1;
      const side = i % 2 ? 1 : -1;
      const px = side * (24 + (i * 17) % 40) * beat + Math.sin(t * 2 + i) * 3;
      const py = -34 + (i * 11) % 26 + k * 46;
      const q = (1 - k) * 3.2;
      pen.globalAlpha = Math.min(1, (1 - k) * 1.6);
      pen.fillStyle = WINGS[key].sparks[i % WINGS[key].sparks.length];
      pen.fillRect(px - q / 2, py - q * 1.2, q, q * 2.4);
      pen.fillRect(px - q * 1.2, py - q / 2, q * 2.4, q);
    }
    pen.restore();
  }

  // The backpack sits on the back, half behind the body, and goes along with every move.
  function backpack(p, x, y) {
    if (!(p === me ? bag.any || stash.any : p.bag)) return;
    c.save(); c.translate(x, y); c.scale(p.face, 1);
    draw(c, picture("ui/bag"), -30, -30);
    c.restore();
  }
  function drawHero(p, hero, name) {
    if (p.hop > 1 && !p.hopping) { // up in the air from the cloud bouncer
      c.fillStyle = "rgba(45,27,62,.22)"; c.beginPath(); c.ellipse(Math.round(p.x), Math.round(p.y) - 1, 13, 4, 0, 0, 7); c.fill();
      p.hopping = true; const y = p.y; p.y -= p.hop; drawHero(p, hero, name); p.y = y; p.hopping = false; return;
    }
    const lit = p === me ? Refine.levelOf("weapon") : p.rf || 0;
    if (lit > 2 && p.fit[4] && !seatOf(p) && !driving(p) && !p.dead && !(p.air > 0) && !calm.matches) bright.push([lit, p]);
    const big1 = p.place === me.place && !seatOf(p) && !driving(p) && (p === me ? powered("peach") : p.powers & 2 ** FRUIT_KEYS.indexOf("peach"));
    const rings = p.wings && !seatOf(p) && !driving(p) && !p.dead ? (p === me ? wingsOwned() : p.rings || 1) : 0;
    const shine = !seatOf(p) && !driving(p) && !p.dead && (SEAWEAR[p.fit[0]] || BOSSWEAR[p.fit[0]] || SEAWEAR[p.fit[1]]);
    const up = p.air > 0 && p.wings ? (FLY.up + (calm.matches ? 0 : Math.sin(clock * 2.6) * 5)) * p.air : 0;
    if (up) { // only the shadow stays on the ground
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      c.fillStyle = `rgba(45,27,62,${0.3 * p.air})`;
      c.beginPath(); c.ellipse(px, py - 1, 15, 5, 0, 0, 7); c.fill();
      c.save();
      c.translate(px, py - up - 30);
      if (p.moving && !calm.matches) c.rotate(p.face * 0.13 * p.air); // leaning into the wind
      c.translate(-px, -py + 30);
      if (rings) drawRings(c, rings, px, py, clock, false);
      if (shine) drawShine(c, p.fit, px, py, clock, false);
      const walking = p.moving;
      p.moving = false;
      drawHero1(p, hero, name);
      p.moving = walking;
      if (rings) drawRings(c, rings, px, py, clock, true);
      if (shine) drawShine(c, p.fit, px, py, clock, true);
      c.restore();
      return;
    }
    if (!big1) {
      if (rings) drawRings(c, rings, Math.round(p.x), Math.round(p.y), clock, false);
      if (shine) drawShine(c, p.fit, Math.round(p.x), Math.round(p.y), clock, false);
      drawHero1(p, hero, name);
      if (rings) drawRings(c, rings, Math.round(p.x), Math.round(p.y), clock, true);
      if (shine) drawShine(c, p.fit, Math.round(p.x), Math.round(p.y), clock, true);
      return;
    }
    c.save();
    c.translate(Math.round(p.x), Math.round(p.y)); c.scale(FRUITS.peach.size, FRUITS.peach.size); c.translate(-Math.round(p.x), -Math.round(p.y));
    drawHero1(p, hero, name);
    c.restore();
  }
  function drawDancer(p, hero, name, x, y) { // the whole hero turns, jumps and flips; the shadow and the name stay
    const d = Club.moveOf(p.dance); const up = Math.max(0, -(d.y || 0));
    c.fillStyle = "rgba(10,4,30,.4)"; c.beginPath(); c.ellipse(x + (d.x || 0), y - 1, Math.max(8, 17 - up * 0.12), Math.max(2.5, 5 - up * 0.03), 0, 0, 7); c.fill();
    c.save(); holdDance(c, x, y, 1, d); if (p.wings) drawWings(c, p.wings, 0, -30, 1, clock); figure(c, hero, [...p.fit.slice(0, 4), "", ...p.fit.slice(5)], [0, 5, 0, 6, 5][d.pose] ?? 0, 0, -65, FRAME, p.face); c.restore();
    if (name) tag(p, name, x, y - 72); speech(p, x, y - 82 - (name && titleOf(p) ? 11 : 0));
  }
  function drawHero1(p, hero, name) {
    const quiet = calm.matches;
    const seat = seatOf(p);
    const dancing = !p.moving && !seat && !quiet && p.place.endsWith("_game") && homes[homeOf(p.place)].music;
    let pose = quiet ? 0 : Math.floor(clock * 2.2) % 2;
    let hop = 0;
    if (p.act > 0 && !seat) pose = 5 + (Math.floor(clock * 7) % 2);
    else if (seat && seat.asleep) pose = 2;
    else if (p.moving && !seat) {
      const beat = Math.sin(clock * 11);
      hop = quiet ? 0 : Math.abs(beat) * 3;
      pose = beat > 0 ? 3 : 4;
    } else if (dancing) {
      const beat = Math.sin(clock * 9.24); // in time with the tune
      hop = Math.abs(beat) * 5;
      pose = beat > 0 ? 3 : 6;
    } else if ((clock + NAMES.indexOf(hero)) % 4 < 0.16) pose = 2;
    if (seat) {
      const x = seat.prop[1] + seat.slots[p.slot];
      const y = seat.prop[2] - seat.up;
      figure(c, hero, [...p.fit.slice(0, 4), "", ...p.fit.slice(5)], pose, x, y, seat.rows, 1);
      if (seat.foam) {
        c.fillStyle = "#fff";
        [[-16, 0, 5], [-8, 2, 6], [1, 1, 5], [9, 2, 6], [17, 0, 5]].forEach(([dx, dy, size]) => { c.beginPath(); c.arc(x + dx, y + 47 + dy + Math.sin(clock * 2 + dx) * 0.8, size, 0, 7); c.fill(); });
      }
      if (p.hold) food(p.hold, x + (seat.behind ? 20 : seat.foam ? -24 : 14), y + (seat.behind ? 26 : 52));
      if (name) tag(p, name, x, y - 6);
      speech(p, x, y - 16);
      return;
    }
    if (driving(p)) return drawDriver(p, hero, name, idOf(p));
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    if (p.dance && !quiet && p.place === "club" && !p.moving && !(p.air > 0)) return drawDancer(p, hero, name, x, y);
    const line = p === me ? fishing.share() : p.line;
    const prize = p === me ? me.prize && me.prize.kind : p.prize;
    const shiny = p === me ? me.prize && me.prize.golden : p.shiny;
    aura(p);
    const fighting = p.cd && (p.place === "arena" ? !watching(idOf(p)) : p.wild && !line);
    const friend = p.place === "arena" ? sameTeam(myId, idOf(p)) : !p.might;
    if (fighting && p.dead) { // out for now: lying down, seeing stars
      c.save();
      c.globalAlpha = 0.65;
      c.translate(x, y - 12);
      c.rotate(-p.face * Math.PI / 2);
      figure(c, hero, p.fit, 2, 0, -36, FRAME, p.face);
      c.restore();
      for (let i = 0; i < 3; i += 1) { const a = clock * 4 + i * 2.1; c.fillStyle = "#ffd64a"; c.fillRect(x + Math.cos(a) * 18 - 2, y - 34 + Math.sin(a) * 5 - 2, 4, 4); }
      return;
    }
    c.fillStyle = "rgba(45,27,62,.28)";
    c.beginPath();
    c.ellipse(x, y - 1, 17, 5, 0, 0, Math.PI * 2);
    c.fill();
    const crazy = p.crazy && !line && !prize ? p.crazy : "";
    const fit1 = crazy ? [p.fit[0] || "classic", ...p.fit.slice(1, 4), "", ...p.fit.slice(5)] : p.fit; // both hands are full
    if (p.wings && !fighting) drawWings(c, p.wings, x, y - 30 - Math.round(hop), 1, clock);
    if (!fighting) backpack(p, x, y - Math.round(hop));
    if (fighting) {
      c.strokeStyle = p === me ? "#6fdc6a" : friend ? "#5aa9ff" : "#f0564e"; c.lineWidth = 2;
      c.beginPath(); c.ellipse(x, y - 1, 20, 7, 0, 0, 7); c.stroke();
      if (p.slow > 0) { c.fillStyle = "rgba(122,154,218,.5)"; c.beginPath(); c.ellipse(x, y - 1, 20, 7, 0, 0, 7); c.fill(); }
      const leap = battle.shots.find((s) => s.f === p && (s.kind === "boulder2" || s.kind === "comet2") && s.t < s.skill.wait);
      if (leap) hop = Math.sin(leap.t / leap.skill.wait * Math.PI) * (leap.kind === "comet2" ? 74 : 46);
      const k = p.swing > 0 ? Math.sin((1 - p.swing / 0.3) * Math.PI) : 0; // lean into the blow
      if (p.swing > 0) pose = p.swing > 0.15 ? 5 : 0;
      c.save();
      const lean = p.swing > 0 && battle.armOf(p) ? -0.3 : 1; // shooting pushes back a little
      c.translate(x + p.face * k * 8 * lean, y - Math.round(hop));
      c.rotate(p.face * (k * 0.32 * lean + (p.dash || battle.shots.some((s) => s.f === p && s.kind === "boulder1") ? 0.35 : 0)));
      if (p.wings) drawWings(c, p.wings, 0, -30, 1, clock);
      backpack(p, 0, 0);
      figure(c, hero, fit1, pose, 0, -65, FRAME, p.face);
      if (crazy) drawCrazy(crazy, 0, 0, p.face, crazy === "fish" ? (p.swing > 0 ? 0.9 - (p.swing / 0.3) * 1.8 : -0.5) : 0, null, skinOf(p));
      if (p.flash > 0) { // lights up when hit
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = p.flash / 0.18;
        figure(c, hero, fit1, pose, 0, -65, FRAME, p.face);
      }
      c.restore();
      if (p.shield > 0) { c.strokeStyle = "rgba(143,224,240,.9)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 30, 28, 36, 0, 0, 7); c.stroke(); }
      healthBar(p, x, y - 84);
      if (name || p.place === "arena") tag(p, name || "You", x, y - 88);
      speech(p, x, y - 98);
      return;
    }
    figure(c, hero, line || prize ? [p.fit[0] || "classic", ...p.fit.slice(1, 4), "", ...p.fit.slice(5)] : fit1, line ? 5 : pose, x, y - 65 - Math.round(hop), FRAME, p.face);
    if (crazy) drawCrazy(crazy, x, y - Math.round(hop), p.face, crazy === "fish" ? -0.5 : 0, null, skinOf(p));
    if (line) {
      const t = p === me ? fishing.line.t : (p.lineAge = (p.lineAge || 0) + frameTime);
      drawRod(c, { x, y, face: p.face }, line, clock, t);
      if (line[0] === "bite") bubble(x, y - 84, () => { c.fillStyle = "#e85650"; c.fillRect(x - 2, y - 107, 4, 10); c.fillRect(x - 2, y - 95, 4, 4); });
    }
    if (prize) { // held up for everyone to see
      const image = worldPicture("fish_" + prize);
      c.save();
      c.translate(x, y - 92 + Math.sin(clock * 5) * 2);
      c.fillStyle = "rgba(255,240,160,.5)";
      for (let i = 0; i < 8; i += 1) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(-3, 0); c.lineTo(0, -30 - Math.sin(clock * 4 + i) * 3); c.lineTo(3, 0); c.fill(); }
      if (shiny) c.filter = GOLD;
      draw(c, image, -image.naturalWidth / 2, -image.naturalHeight / 2);
      c.restore();
    }
    if (p.hold) food(p.hold, x - p.face * 13, y - 9 - Math.round(hop));
    if (p.play >= 0) bubble(x, y - 86, () => { c.fillStyle = "#4c64b0"; c.beginPath(); c.roundRect(x - 8, y - 97, 16, 9, 4); c.fill(); c.fillStyle = "#ffd166"; c.fillRect(x - 6, y - 93, 4, 1.500); c.fillRect(x + 3, y - 94, 3, 3); });
    if (name && !prize && !(line && line[0] === "bite")) tag(p, name, x, y - 72);
    speech(p, x, y - 82 - (name && titleOf(p) ? 11 : 0));
  }

  function food(kind, x, y) {
    const [ax, ay] = WORLD.art[theme]["food_" + kind];
    draw(c, worldPicture("food_" + kind), Math.round(x - ax), Math.round(y - ay));
  }
  // a white speech bubble whose tip is at x, y
  function bubble(x, y, inside) {
    c.fillStyle = "#2d1b3e";
    c.beginPath(); c.roundRect(x - 18, y - 27, 36, 25, 7); c.moveTo(x - 5, y - 3); c.lineTo(x + 5, y - 3); c.lineTo(x, y + 3); c.fill();
    c.fillStyle = "#fff";
    c.beginPath(); c.roundRect(x - 16, y - 25, 32, 21, 5); c.fill();
    inside();
  }

  // What is on TV, and what is in the oven.
  function overlay(prop, hero) {
    const [, x, y, , , kind] = prop;
    if (kind === "tv" && homes[hero].tv && homes[hero].channel) {
      const left = x - 41;
      const top = y - 77;
      c.save();
      c.beginPath(); c.rect(left, top, 82, 40); c.clip();
      if (homes[hero].channel === 1) { // a cosy fire
        c.fillStyle = "#3a2256"; c.fillRect(left, top, 82, 40);
        [["#e25f34", 15, 28], ["#ffcb3e", 10, 18], ["#fff0a0", 5, 9]].forEach(([colour, wide, tall], n) => {
          c.fillStyle = colour;
          [-20, 0, 20].forEach((dx, i) => {
            const h = tall * (0.8 + 0.2 * Math.sin(clock * 7 + i * 2 + n));
            c.beginPath(); c.moveTo(x + dx - wide, top + 36); c.quadraticCurveTo(x + dx - wide * 0.6, top + 36 - h * 0.6, x + dx, top + 36 - h); c.quadraticCurveTo(x + dx + wide * 0.6, top + 36 - h * 0.6, x + dx + wide, top + 36); c.fill();
          });
        });
        c.fillStyle = "#94583f"; c.fillRect(x - 34, top + 34, 68, 6);
      } else { // a rocket among the stars
        c.fillStyle = "#1f2a5c"; c.fillRect(left, top, 82, 40);
        c.fillStyle = "#fff";
        for (let i = 0; i < 16; i += 1) c.fillRect(left + (((i * 37 - clock * (12 + (i % 3) * 14)) % 82) + 82) % 82, top + (i * 13) % 40, 1.500, 1.500);
        const ry = top + 20 + Math.sin(clock * 2) * 5;
        c.fillStyle = "#fa8a42"; c.beginPath(); c.moveTo(x - 13, ry - 4); c.lineTo(x - 21 - Math.sin(clock * 20) * 3, ry); c.lineTo(x - 13, ry + 4); c.fill();
        c.fillStyle = "#f2e6ee"; c.beginPath(); c.ellipse(x, ry, 14, 6, 0, 0, 7); c.fill();
        c.fillStyle = "#e85650"; c.beginPath(); c.ellipse(x + 10, ry, 5, 4, 0, 0, 7); c.fill();
        c.fillStyle = "#4cbcaa"; c.beginPath(); c.arc(x, ry, 3, 0, 7); c.fill();
      }
      c.restore();
    }
    const now = (kind === "oven" || kind === "stove") && stage(hero, kind);
    if (!now) return;
    if (now === "cooking") {
      const part = (clock - pots[hero + kind].at) / COOK;
      bubble(x, y - 74, () => { food(homes[hero][kind], x, y - 77); });
      c.fillStyle = "#2d1b3e"; c.fillRect(x - 15, y - 82, 30, 4);
      c.fillStyle = "#ffd166"; c.fillRect(x - 14, y - 81, 28 * part, 2);
    } else {
      const bob = calm.matches ? 0 : Math.sin(clock * 6) * 2;
      bubble(x, y - 74 + bob, () => food(now === "burnt" ? "burnt" : homes[hero][kind], x, y - 77 + bob));
    }
  }

  function drawParts() {
    parts.forEach((p) => {
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      c.globalAlpha = Math.min(1, p.life * 2);
      c.fillStyle = p.colour;
      if (p.shape === "dot") c.fillRect(x - 1, y - 1, 3, 3);
      if (p.shape === "puff") { c.beginPath(); c.arc(x, y, 7 - p.life * 3, 0, 7); c.fill(); }
      if (p.shape === "ring") { c.strokeStyle = p.colour; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 3, 0, 7); c.stroke(); }
      if (p.shape === "note") { c.fillRect(x, y - 7, 2, 8); c.fillRect(x, y - 7, 5, 2); c.fillRect(x - 3, y, 5, 3); }
      if (p.shape === "z") { c.fillRect(x, y, 6, 2); c.fillRect(x + 3, y + 2, 2, 1); c.fillRect(x + 1, y + 3, 2, 1); c.fillRect(x, y + 4, 6, 2); }
      if (p.shape === "heart") { c.fillRect(x - 3, y - 2, 2, 3); c.fillRect(x + 1, y - 2, 2, 3); c.fillRect(x - 2, y - 1, 4, 3); c.fillRect(x - 1, y + 2, 2, 1); }
    });
    c.globalAlpha = 1;
  }

  function text(string, x, y) {
    c.font = Math.max(10, Math.round(11 * Math.min(devicePixelRatio || 1, 3) / scale)) + "px Havoc, sans-serif"; // still readable when the camera is far away
    c.textAlign = "center";
    c.lineJoin = "round";
    c.lineWidth = 3;
    c.strokeStyle = "#2d1b3e";
    c.strokeText(string, x, y);
    c.fillStyle = "#fff";
    c.fillText(string, x, y);
  }

  let palAt = 0;
  // The name, and your title under it.
  const titleOf = (p) => (p === me ? Charity.worn : p.title || "");
  function tag(p, name, x, y) {
    const title = !shot && titleOf(p); if (!title) return text(name, x, y);
    const size = Math.max(10, Math.round(11 * Math.min(devicePixelRatio || 1, 3) / scale)); text(name, x, y - size - 1); Charity.title(c, title, x, y, clock, size);
  }

  const sky = makeSky();

  // ---------- light and life ----------
  // Every tree, home and table throws a shadow to the right, drawn once for each map.
  function shade(place) {
    const key = me.place + theme;
    const inside = Boolean(homeOf(me.place));
    let art = shades.get(key);
    if (!art) {
      const names1 = place.props.map((prop) => prop[0]);
      if (!names1.every((name) => worldPicture(name).complete)) return;
      art = document.createElement("canvas");
      art.width = place.w; art.height = place.h;
      const pen = art.getContext("2d");
      pen.imageSmoothingEnabled = false;
      place.props.forEach(([name, x, y]) => {
        if (DECOR.flat(name) || name === "boat") return;
        const [ax, ay] = WORLD.art[theme][name];
        pen.setTransform(1, 0, inside ? -0.28 : -0.5, inside ? 0.16 : 0.3, x, y - 2);
        draw(pen, worldPicture(name), -ax, -ay);
      });
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.globalCompositeOperation = "source-in";
      pen.fillStyle = "#2b1c50";
      pen.fillRect(0, 0, place.w, place.h);
      shades.set(key, art);
    }
    const now = SKY.now();
    c.globalAlpha = inside ? 0.2 : 0.27 * (1 - now.dark * 0.65) * (1 - now.rain * 0.45);
    c.drawImage(art, 0, 0);
    c.globalAlpha = 1;
  }

  // Soft cloud shadows that wander over the maps.
  let clouds = null;
  function drawClouds(view) {
    const now = SKY.now();
    const deep = 0.13 * (1 - now.dark);
    if (deep < 0.02) return;
    if (!clouds) {
      clouds = document.createElement("canvas");
      clouds.width = 1000; clouds.height = 760;
      const pen = clouds.getContext("2d");
      [[180, 160, 120], [300, 190, 150], [420, 150, 100], [700, 480, 140], [820, 520, 110], [600, 530, 100], [180, 600, 90], [260, 630, 70]].forEach(([x, y, r]) => {
        const soft = pen.createRadialGradient(x, y, r * 0.55, x, y, r);
        soft.addColorStop(0, "rgba(30,24,80,1)"); soft.addColorStop(1, "rgba(30,24,80,0)");
        pen.fillStyle = soft; pen.fillRect(x - r, y - r, r * 2, r * 2);
      });
    }
    const drift = calm.matches ? 0 : clock * 9;
    const x0 = Math.floor((view.x - drift) / 1000) * 1000 + drift;
    const y0 = Math.floor((view.y - drift * 0.3) / 760) * 760 + drift * 0.3;
    c.globalAlpha = deep;
    c.imageSmoothingEnabled = true;
    for (let x = x0; x < view.x + view.w; x += 1000) for (let y = y0; y < view.y + view.h; y += 760) c.drawImage(clouds, x, y);
    c.imageSmoothingEnabled = false;
    c.globalAlpha = 1;
  }

  // Moving light on the pond and the lake, and foam along the shore.
  const WATERS = { town: [[600, 190, 116, 60]], lake: [[540, 300, 344, 174]], zoo: Object.values(WORLD.places.zoo.pools).map(([x, y, rx, ry]) => [x, y, rx - 4, ry - 4]) };
  const drawWater = () => (WATERS[me.place] || []).forEach(drawPool);
  function drawPool(water) {
    if ( (me.place === "town" && theme === "xmas")) return;
    const [x, y, rx, ry] = water;
    const t = calm.matches ? 0 : clock;
    c.save();
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip();
    if (me.place === "lake") { c.beginPath(); c.rect(0, 0, 1200, 1000); [[460, 290, 160, 56], [510, 330, 60, 180]].forEach((r) => c.rect(...r)); c.clip("evenodd"); }
    for (let j = -ry + 8, n = 0; j < ry; j += 13, n += 1) {
      const half = rx * Math.sqrt(1 - (j / ry) ** 2);
      for (let i = 0; i < half / 26; i += 1) {
        const life = Math.sin(t * 1.1 + n * 2.3 + i * 4.1);
        if (life < 0.25) continue;
        const wx = Math.round(x - half + (((i * 71 + n * 37 + t * (6 + n % 3 * 3)) % (half * 2)) + half * 2) % (half * 2));
        const wide = Math.round(6 + life * 10);
        c.fillStyle = `rgba(214,250,255,${(0.2 + life * 0.3).toFixed(2)})`;
        c.fillRect(wx, Math.round(y + j), wide, 1);
        c.fillRect(wx + 3, Math.round(y + j) + 2, wide >> 1, 1);
      }
    }
    c.lineWidth = 2;
    [0, 0.5].forEach((off) => { const k = (t * 0.16 + off) % 1; c.strokeStyle = `rgba(255,255,255,${(0.5 * (1 - k)).toFixed(2)})`; c.beginPath(); c.ellipse(x, y, rx - 2 - k * 13, ry - 2 - k * 10, 0, 0, 7); c.stroke(); });
    c.restore();
  }

  // Trees and bushes lean in the wind, the top most of all.
  const SWAY = { tree: 2.4, bush: 1.3, reed: 2 };
  function sway(image, x, y, lean) {
    const tall = image.naturalHeight;
    const wind = Math.sin(clock * 1.25 + x * 0.013) + Math.sin(clock * 2.9 + x * 0.05) * 0.35;
    for (let j = 0; j < tall; j += 8) {
      const push = Math.round(wind * lean * Math.max(0, 1 - j / (tall * 0.75)));
      const rows = Math.min(8, tall - j);
      draw(c, image, 0, j, image.naturalWidth, rows, x + push, y + j, image.naturalWidth, rows);
    }
  }

  // Chinese New Year: a red envelope every day, and fireworks at night or after the gong.
  let party1 = 0; // fireworks go on until then
  let boomed = 0;
  function envelope() {
    const today = new Date().toDateString();
    if (store("envelope") === today) return tip(pick(["Gong! Happy New Year!", "The golden goat brings good luck.", "Look up! Fireworks!"]));
    store("envelope", today);
    because("quests", () => earn(88));
    burst("confetti", me.x, me.y - 70);
    play("win", 0.6);
    tip("A red envelope! 88 lucky coins for today.");
  }
  function drawFireworks(view) {
    if (theme !== "lunar" || me.place === "arena" || calm.matches || shot || !(SKY.now().dark > 0.4 || party1 > clock)) return;
    const colours = [["#ff5e78", "#ffd64a"], ["#ffd64a", "#fff6c8"], ["#6fe0c0", "#ffffff"], ["#d28ae8", "#ffc2d4"], ["#ff9a3c", "#ffe45c"]];
    const time = Date.now() / 1000;
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let n = 0; n < 3; n += 1) {
      const at = time / 3.3 + n / 3;
      const slot = Math.floor(at);
      const age = (at - slot) * 3.3;
      const roll = (k) => { const v = Math.sin((slot % 10000) * 12.9898 + n * 78.233 + k * 37.7) * 43758.5453; return v - Math.floor(v); };
      const x = view.x + view.w * (0.08 + roll(1) * 0.84);
      const y = view.y + view.h * (0.14 + roll(2) * 0.3);
      const [one, two] = colours[Math.floor(roll(3) * colours.length)];
      if (age < 0.6) { // on its way up
        const k = 1 - (1 - age / 0.6) ** 2;
        c.fillStyle = "#ffe9a0";
        for (let i = 0; i < 5; i += 1) { c.globalAlpha = 0.8 - i * 0.15; c.fillRect(Math.round(x), Math.round(y + (1 - k) * 170 + i * 7), 2, 5); }
        continue;
      }
      if (boomed !== slot * 3 + n && age < 0.9) { boomed = slot * 3 + n; if (open && !busy()) play("firework", 0.22); }
      const k = Math.min(1, (age - 0.6) / 1.7);
      if (k >= 1) continue;
      const size = (46 + roll(4) * 34) * (1 - (1 - k) ** 3);
      const fade = 1 - k * k;
      const glow = c.createRadialGradient(x, y, 0, x, y, size * 1.5 + 1);
      glow.addColorStop(0, one); glow.addColorStop(1, "rgba(0,0,0,0)");
      c.globalAlpha = 0.28 * fade; c.fillStyle = glow; c.fillRect(x - size * 1.5, y - size * 1.5, size * 3, size * 3);
      const many = 18 + Math.floor(roll(5) * 8);
      for (let ringNo = 0; ringNo < 2; ringNo += 1) {
        c.fillStyle = ringNo ? two : one;
        for (let i = 0; i < many; i += 1) {
          const a = (i + ringNo * 0.5) / many * 6.283;
          for (let tail = 0; tail < 3; tail += 1) {
            const r = size * (ringNo ? 0.58 : 1) * (1 - tail * 0.09);
            c.globalAlpha = fade * (1 - tail * 0.3) * (k > 0.6 && (i + Math.floor(clock * 14)) % 3 === 0 ? 0.25 : 1);
            const d = tail ? 2 : 3;
            c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.94 + k * k * 26), d, d);
          }
        }
      }
    }
    c.restore();
  }

  // Butterflies by day, fireflies by night.
  function drawCritters(view, night) {
    if (calm.matches || frosty() || SKY.now().rain > 0.4) return;
    const dark = SKY.now().dark;
    if (night ? dark < 0.45 : dark > 0.4) return;
    for (let i = 0; i < (night ? 22 : 7); i += 1) {
      const t = clock * (night ? 0.35 : 0.6) + i * 17;
      const x = view.x + (((i * 173 + Math.sin(t) * 46 + clock * 5 - view.x) % view.w) + view.w) % view.w;
      const y = view.y + (((i * 97 + Math.cos(t * 1.4) * 32 - view.y) % view.h) + view.h) % view.h;
      if (night) {
        const on = Math.max(0, Math.sin(clock * 1.7 + i * 2.1));
        if (on < 0.05) continue;
        c.fillStyle = `rgba(214,255,120,${(on * 0.22).toFixed(2)})`; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
        c.fillStyle = `rgba(244,255,190,${on.toFixed(2)})`; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
      } else {
        const open1 = Math.abs(Math.sin(clock * 9 + i)) > 0.45 ? 4 : 2;
        const bx = Math.round(x);
        const by = Math.round(y);
        c.fillStyle = "rgba(43,28,80,.2)"; c.fillRect(bx - 2, by + 18, 5, 2);
        c.fillStyle = ["#ffffff", "#ffb3d1", "#ffe07a", "#b8a4ff"][i % 4];
        c.fillRect(bx - open1, by - 3, open1, 4); c.fillRect(bx + 1, by - 3, open1, 4); c.fillRect(bx - open1 + 1, by + 1, open1 - 1, 2); c.fillRect(bx + 1, by + 1, open1 - 1, 2);
        c.fillStyle = "#2d1b3e"; c.fillRect(bx, by - 3, 1, 6);
      }
    }
  }

  // Sunlight falls through the windows onto the floor.
  const PANES = { living: [150, 356], kitchen: [184, 326], game: [218], bedroom: [104, 352], bathroom: [60, 322] };
  function drawSun() {
    const { dark, rain, warm } = SKY.now();
    const bright = 0.3 * (1 - dark) * (1 - rain * 0.7);
    if (bright < 0.03) return;
    PANES[me.place.split("_")[1]].forEach((x) => {
      const beam = c.createLinearGradient(0, 86, 0, 214);
      beam.addColorStop(0, `rgba(255,${240 - warm * 50 | 0},${190 - warm * 90 | 0},${bright})`); beam.addColorStop(1, "rgba(255,230,170,0)");
      c.fillStyle = beam;
      [-19, 1].forEach((side) => { c.beginPath(); c.moveTo(x + side, 86); c.lineTo(x + side + 17, 86); c.lineTo(x + side + 80, 214); c.lineTo(x + side + 55, 214); c.fill(); });
    });
  }

  // ---------- the title screen ----------
  // The town goes on living behind the menu: friends drive by with their pets.
  const cast1 = NAMES.map((hero, i) => ({ id: "show" + i, hero, place: "town", x: i * 330 - 200, y: 0, face: i % 2 ? -1 : 1, moving: true, act: 0, sit: -1, slot: 0, hold: "", play: -1, look: 0, prize: "", pet: ["puppy", "bunny", "dragon", "kitten", "calico", "ninetail"][i], ride: ["duck", "bubble", "truck", "saucer", "carpet", "unisteed"][i], lift: 1, speed: [92, 104, 84, 118, 98, 110][i],
    fit: ["classic", "", "", "brown", ""] }));
  let titleOn = false;
  function title(now) {
    if (open) { titleOn = false; return; }
    requestAnimationFrame(title);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0));
    last = now;
    clock += dt;
    frameTime = dt;
    const keep = [me.place, me.x, me.y, cam.x, cam.y];
    cast1.forEach((p) => {
      p.x += p.face * p.speed * (calm.matches ? 0 : dt);
      if (p.x > 1330) p.x = -130;
      if (p.x < -130) p.x = 1330;
      p.y = p.face > 0 ? 446 : 414;
      p.act = Math.max(0, p.act - dt);
      if (Math.random() < dt * 0.1) p.act = 1.2;
      pets.set(p.id, { kind: p.pet, ride: true, x: p.x, y: p.y, face: p.face, joy: p.act, moving: true });
    });
    me.place = "town";
    me.x = 600 + Math.sin(clock * 0.06) * 170;
    me.y = 470 + Math.sin(clock * 0.043) * 50;
    cam.snap = true;
    parts = parts.filter((p) => (p.life -= dt) > 0);
    parts.forEach((p) => { p.vy += p.pull * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
    try { render(); } finally {
      [me.place, me.x, me.y, cam.x, cam.y] = keep;
      cast1.forEach((p) => pets.delete(p.id));
    }
  }
  function showTitle() {
    $("world").hidden = false;
    if (titleOn) return;
    titleOn = true;
    last = performance.now();
    requestAnimationFrame(title);
  }
  // The apocalypse: red light over everything, and smoke that drifts by.
  function doomSky(view) {
    c.save();
    c.globalCompositeOperation = "multiply"; c.fillStyle = "#ff9a86"; c.fillRect(view.x - 1, view.y - 1, view.w + 2, view.h + 2);
    c.globalCompositeOperation = "source-over";
    const g = c.createLinearGradient(0, view.y, 0, view.y + view.h);
    g.addColorStop(0, "rgba(190,10,20,.34)"); g.addColorStop(0.5, "rgba(190,20,20,.08)"); g.addColorStop(1, "rgba(110,0,30,.22)");
    c.fillStyle = g; c.fillRect(view.x - 1, view.y - 1, view.w + 2, view.h + 2);
    c.restore();
  }
  // Everything that shines at night: [x, y, size, strength]
  function lamps(place) {
    const list1 = me.place === "skyline" ? [...Estate.lights(SKY.now().dark), ...Park.lights(SKY.now().dark)] : me.place === "factory" ? Factory.lights() : me.place === "base" ? Army.lights() : [];
    if (FOLKMAPS[me.place]) list1.push(...Folk.lights());
    place.props.forEach(([name, x, y]) => {
      if (name === "lamp_post") list1.push([x, y - 62, 105, 0.95]);
      if (name === "cathouse") list1.push([x - 38, y - 40, 70, 0.95], [x + 38, y - 40, 70, 0.95]);
      if (["shadeshop", "boutique", "petshop", "carshop"].includes(name)) list1.push([x - 60, y - 60, 95, 0.95], [x + 60, y - 60, 95, 0.95], [x, y - 170, 90, 0.9]);
      if (name.startsWith("stall_")) list1.push([x, y - 80, 105, 1], [x, y - 150, 60, 0.8]);
      if (["publicbank", "privatebank", "pawnshop", "clubhouse", "coinstatue", "cropbarn", "huntlodge", "buildoffice", "hangar", "boombox", "mansion0", "mansion1", "mansion2", "mansion3", "haunted", "derbyhouse", "casinohouse", "exchange", "billboard", "luckystatue", "duckstall", "coasterhouse", "carousel", "zombiegate", "cityfountain", "minehouse", "citybus", "farmhouse", "farmmarket", "farmtruck"].includes(name)) list1.push([x, y - 70, 130, 0.9]);
      if (name === "goldlamp") list1.push([x, y - 84, 100, 0.95]);
      if (name.startsWith("own_") || name.startsWith("den_") || ["labdesk", "gunstand", "lovenest", "hatchery", "eggstand", "goldbank", "giveheart", "titlehall", "labboard", "ideatree"].includes(name)) list1.push([x, y - 80, name.startsWith("own_villa") ? 230 : 130, 0.95]);
      if (name.startsWith("lab_")) list1.push([x - 60, y - 60, 90, 0.95], [x + 60, y - 60, 90, 0.95], [x, y - 160, 110, 1]);
      if (name === "ferris") list1.push([x, y - 196, 210, 0.95]);
      if (name === "campfire") list1.push([x, y - 12, 120, 1]);
      if (name.startsWith("home_")) list1.push([x - 48, y - 44, 62, 0.85], [x + 48, y - 44, 62, 0.85], [x, y - 30, 60, 0.7]);
      if (name === "shop" || name === "zoocart" || name === "zooboard" || name === "zoosign" || name === "tackle" || name === "trophy" || name === "wheel") list1.push([x, y - 46, 90, 0.85]);
      if (name === "gate") list1.push([x, y - 40, 110, 0.8]);
      if (name === "centre") list1.push([x, y - 50, theme === "normal" ? 70 : 130, 0.75]);
      if (name === "tree" && theme === "lunar" && Math.abs(x - me.x) < 460 && Math.abs(y - me.y) < 340) list1.push([x + 21, y - 22, 44, 0.8]); // its lantern
    });
    pets.forEach((pet) => { if (AURAS[petLook(pet.kind)] && !pet.ride && pet.place === me.place) list1.push([pet.x, pet.y - 24, 88, 0.95]); }); // they shine
    [me, ...others.values()].forEach((p) => { if (driving(p) && p.place === me.place && RIDES[p.ride].glow) list1.push([p.x, p.y - 34, RIDES[p.ride].glow, 1]); });
    mobs.list.forEach((m) => { if (m.kind === "boo" || m.kind === "gold") list1.push([m.x, m.y - 24, 60, 0.9]); });
    (open ? [me, ...others.values()] : cast1).forEach((p) => {
      if (p.place !== me.place) return;
      list1.push([p.x, p.y - 28, p.might > 0 ? 110 : 70, p.might > 0 ? 0.95 : 0.7]);
      if (!driving(p)) return;
      const [dx, dy] = p.look ? [0, p.look === 1 ? 1 : -1] : [p.face, 0];
      list1.push([p.x + dx * 95, p.y - 16 + dy * 80, 85, 0.9], [p.x + dx * 50, p.y - 18 + dy * 45, 45, 0.8]);
    });
    return list1;
  }

  const draw2 = (image) => { if (image.getContext) c.drawImage(image, 0, 0); else draw(c, image, 0, 0); }; // a painted room is a canvas
  function render() {
    fit();
    const place = WORLD.places[me.place];
    const hero = homeOf(me.place);
    const w = canvas.width / scale;
    const h = canvas.height / scale;
    const along = (size, view, at, rest) => (size <= view ? (size - view) * rest : Math.max(0, Math.min(size - view, at - view / 2)));
    const eye = fixing && !drag && place.props[held] ? { x: place.props[held][1], y: place.props[held][2] } : shot || me;
    const goalX = drag ? cam.x : along(place.w, w, eye.x, 0.5);
    const lift = hero && joystick && place.h < h ? Math.min(h - place.h, 158 * canvas.width / canvas.clientWidth / scale) : 0; // the lower doors stay clear of your thumbs
    const goalY = drag ? cam.y : along(place.h, h, eye.y - 26, 1) + lift;
    const ease = cam.snap || shot ? 1 : 1 - Math.exp(-7 * frameTime);
    cam.x += (goalX - cam.x) * ease;
    cam.y += (goalY - cam.y) * ease;
    cam.snap = false;
    const kick = 0; // the picture never shakes
    const cx = Math.round((cam.x + kick) * scale) / scale;
    const cy = Math.round(cam.y * scale) / scale;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = hero ? "#2d1b3e" : "#1c1430";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(scale, 0, 0, scale, -cx * scale, -cy * scale);
    c.imageSmoothingEnabled = false;

    draw2(Villa.roomOf(me.place) >= 0 ? Manor.tint("villa", Villa.roomOf(me.place)) : worldPicture(me.place));
    if (me.place === "sky") { drawWildDragons(c, picture, place.w, calm.matches ? 2 : clock); if (open) Isle.under(c, calm.matches ? 0 : clock); }
    drawWater();
    if (place.water) {
      if (!calm.matches) drawShadows(c, place, clock);
      drawBubbles(c, bubbleSpots(lakeWater), calm.matches ? 0 : clock);
      if (fishing.line) drawVisitor(c, fishing.line, clock);
    }
    if (hero) {
      const wall = worldPicture("wall_" + me.place.split("_")[1] + "_" + homes[hero].wall);
      if (cy < 0) draw(c, wall, 0, 4, place.w, 1, 0, cy, place.w, 1 - cy); // taller walls on tall screens
      draw(c, wall, 0, 0);
    }

    if (!hero || homes[hero].lamp) shade(place);
    if (hero && homes[hero].lamp) drawSun();
    if (me.place === "farm") Farm.under(c, calm.matches ? 0 : clock);
    if (me.place === "crops") Crops.under(c, calm.matches ? 0 : clock);
    if (me.place === "factory") Factory.under(c, calm.matches ? 0 : clock);
    if (me.place === "club") Club.under(c, clock);
    if (me.place === "ownvilla") Gold.under(c, calm.matches ? 0 : clock);
    if (me.place === "charity") Charity.under(c, calm.matches ? 0 : clock);
    if (atSea()) Villa.under(c, me.place, calm.matches ? 2 : clock, { x: cx, y: cy, w, h });
    const things = place.props.map((prop, index) => ({ y: DECOR.flat(prop[0]) ? -1 : prop[2], prop, index }));
    const depth = (p) => { if (p.air > 0.3 || p.hop > 6 || flying(p)) return p.y + 2000; if (p.mount) return zoo.list[p.mount[0]]?.y || p.y; const seat = seatOf(p); return seat ? seat.prop[2] + (seat.behind ? -0.5 : 0.5) : p.y; };
    if (!open) cast1.forEach((p) => things.push({ y: p.y, p, hero: p.hero, name: "" }));
    if (open) others.forEach((p, id) => {
      p.id = id;
      if (p.place === me.place && heroes[id] && !p.mount && !(me.place === "moon" && Space.away(id)) && !(me.place === "lake" && Dive.away(id))) things.push({ y: depth(p), p, hero: heroes[id], name: shot ? "" : (me.place === "arena" ? "" : "Lv" + (p.lv || 1) + " ") + nameOf(id) });
    });
    if (me.place === "lake") pals.forEach((p) => things.push({ y: p.y, p, hero: p.hero, name: HEROES[p.hero].name }));
    if (me.place === "arena") {
      bots.forEach((b) => things.push({ y: b.y, p: b, hero: b.hero, name: fighterName(b.id) }));
      battle.drawUnder(c);
    }
    if (open && me.place === "town" && rounds.on) { drawGames(); drawRopes(); }
    if (outdoors(me.place)) {
      if (open) mobs.list.forEach((mob) => things.push({ y: mob.y, mob }));
      if (open) { Boss.drawUnder(c); Boss.things(things, c); }
      battle.drawUnder(c);
    }
    if (open && me.place === "town" && rounds.on) partyThings(things);
    if (open && me.place === "zoo") zooThings(things);
    if (me.place === "farm") Farm.things(things, c, me, calm.matches ? 0 : clock);
    if (me.place === "crops") Crops.things(things, c, me, calm.matches ? 0 : clock);
    if (me.place === "club") Club.things(things, c, me, clock);
    if (me.place === "skyline") { Estate.things(things, c, me, calm.matches ? 0 : clock); Park.things(things, c, me, calm.matches ? 0 : clock); }
    if (me.place === "bay") Villa.things(things, c, me, clock);
    if (Party.on) Party.things(things, c);
    if (me.place === "catcafe") Cafe.things(things, c, me, calm.matches ? 0 : clock);
    if (me.place === "ownvilla") Gold.things(things, c, me, calm.matches ? 0 : clock);
    if (me.place === "base") Army.things(things, c, me, calm.matches ? 0 : clock);
    if (me.place === "factory") Factory.things(things, c, me, calm.matches ? 0 : clock);
    if (open && FOLKMAPS[me.place]) Folk.things(things, c, calm.matches ? 0 : clock);
    if (me.place === "research") Labs.things(things, c, me, calm.matches ? 0 : clock);
    if (me.place === "dragons") Brood.things(things, c, me, calm.matches ? 0 : clock);
    if (open && !shot) { const past = Math.min(0.1, Math.max(0, clock - palAt)); palAt = clock; Brood.friend(things, c, myId, me, Brood.palOf(), calm.matches ? 0 : clock, past, Brood.nameOfPal()); others.forEach((p, id) => Brood.friend(things, c, id, p, p.dragon, calm.matches ? 0 : clock, past, p.called)); }
    if (me.place === "charity") Charity.things(things, c, me, calm.matches ? 0 : clock);
    if (open && !shot && !rounds.playing) chests().forEach((chest) => things.push({ y: chest.y, chest }));
    if (open && !me.mount) things.push({ y: depth(me) + 0.1, p: me, hero: heroes[myId], name: shot ? "" : (me.place === "arena" ? "" : "Lv" + levelNow() + " ") + (names[myId] || "") });
    pets.forEach((pet, id) => { if (!pet.ride) things.push({ y: pet.y, pet, owner: id === myId ? me : others.get(id) }); });
    if (open) guards.list.forEach((g) => { if (!g.hide && g.place === me.place) things.push({ y: g.y, draw: () => guards.draw(c, g) }); });
    things.sort((a, b) => a.y - b.y);
    for (const thing of things) {
      if (thing.p && thing.p.hero === "boss") { drawBoss(thing.p); continue; }
      if (thing.mob) { drawMob(thing.mob); continue; }
      if (thing.draw) { thing.draw(); continue; }
      if (thing.beast) { drawBeast(thing.beast); continue; }
      if (thing.cub) { drawCub(thing.cub); continue; }
      if (thing.chest) { drawChest(thing.chest); continue; }
      if (thing.pet) { drawPet(thing.pet, thing.owner); continue; }
      if (thing.p) {
        const ghost = open && rounds.on && me.place === "town" && rounds.out(idOf(thing.p));
        if (ghost) c.globalAlpha = 0.45;
        drawHero(thing.p, thing.hero, thing.name);
        c.globalAlpha = 1;
        continue;
      }
      let [name, x, y] = thing.prop;
      if (name === "tv" && homes[hero].tv) name = "tv_on";
      if (name === "yacht0") name = "yacht" + Math.max(0, Yacht.kind); // the one you own
      const [ax, ay] = WORLD.art[theme][name];
      const image = worldPicture(name, x * 7 + y);
      const hides = open && !hero && y > me.y && me.y > y - ay && Math.abs(me.x - x) < ax && y - ay < me.y - 30;
      if (hides) c.globalAlpha = 0.55; // see yourself behind trees and homes
      const wobble = shakes.get(thing.index) > clock && !calm.matches ? Math.round(Math.sin(clock * 45) * 1.500) : 0;
      if (name === "submarine") { if (!Dive.gone) draw(c, image, x - ax, y - ay + (calm.matches ? 0 : Math.round(Math.sin(clock * 1.4) * 3))); } // rocks on the water
      else if (thing.prop[5] === "crystal") drawCrystal(thing.index, name, image, x, y, ax, ay, wobble);
      else if (name === "spaceship" && Space.gone) { draw(c, picture("space/pad"), x - ax, y - ay); } // only the platform is left
      else if (SWAY[name] && !calm.matches && image.naturalWidth) sway(image, x - ax + wobble, y - ay, SWAY[name]);
      else draw(c, image, x - ax + wobble, y - ay);
      c.globalAlpha = 1;
      if (hero) overlay(thing.prop, hero);
      if (name === "goalboard" && open) Goals.over(c, x, y, calm.matches ? 0 : clock);
      if (name === "bush" && open && !shot) drawFruit(thing.index, x, y);
      if (name === "wheel") wheelLights(x, y);
      if (name === "ferris") ferrisWheel(x, y);
      if (name === "billboard") Bets.board(c, x, y);
      if (name === "minelamp") lampGlow(x + 13, y - 40);
      if (name === "brazier") flame(x, y - 33);
      if (name === "campfire") flame(x, y - 7);
      if (name === "fireplace") flame(x, y - 8);
    }

    if (hero && !homes[hero].lamp) {
      c.fillStyle = "rgba(24,16,64,.52)";
      c.fillRect(cx - 1, cy - 1, w + 2, h + 2);
      const screen = place.props.find((prop) => prop[0] === "tv");
      if (homes[hero].tv && screen) {
        const [, x, y] = screen;
        const glow = c.createRadialGradient(x, y - 40, 10, x, y, 150);
        glow.addColorStop(0, "rgba(150,235,255,.4)");
        glow.addColorStop(1, "rgba(150,235,255,0)");
        c.fillStyle = glow;
        c.fillRect(x - 150, y - 110, 300, 260);
      }
    }

    if (fixing) drawFixing();
    if (open && !shot && me.place === "catcafe") Cafe.over(c, me, calm.matches ? 0 : clock);
    if (me.place === "club") Club.over(c, { x: cx, y: cy, w, h }, clock);
    if (atSea()) Villa.over(c, me.place, calm.matches ? 0 : clock, Chill.on, Chill.solo); if (open) Party.over(c);
    if (outdoors(me.place)) {
      const view = { x: cx, y: cy, w, h };
      drawClouds(view);
      drawCritters(view, false);
      const air = me.place === "ownvilla" ? { ...SKY.now(), rain: 0, dark: SKY.now().dark * 0.5 } : SKY.now(); // gold always shines
      sky.weather(c, view, air, frosty(), calm.matches ? 0 : clock, place);
      if (season === "doom") doomSky(view);
      if (!inClouds(me.place) && me.place !== "ownvilla") Weather.draw(c, view, calm.matches ? 0 : clock);
      if (open && !shot && !calm.matches) { const spots = me.place === "crops" ? Crops.spots() : me.place === "farm" ? Farm.spots() : me.place === "skyline" ? Estate.spots() : null; if (spots) Weather.signs(c, spots, { crops: "crops", farm: "herd", skyline: "home" }[me.place], clock); }
      if (!shot) sky.light(c, view, air, lamps(place));
      drawFireworks(view);
      drawCritters(view, true);
    }
    if (open && me.place === "ownvilla") Gold.over(c, calm.matches ? 0.7 : clock, { x: cx, y: cy, w, h });
    if (open && me.place === "base") Army.over(c, me, calm.matches ? 0 : clock);
    if (open && me.place === "factory") Factory.over(c, me, calm.matches ? 0 : clock);
    if (open && FOLKMAPS[me.place]) Folk.over(c, { x: cx, y: cy, w, h, hud: (canvas.clientWidth < 600 ? 222 : canvas.clientHeight < 500 ? 50 : 118) * w / canvas.clientWidth });
    if (open && me.place === "research") Labs.over(c, calm.matches ? 0 : clock);
    if (open && me.place === "charity") Charity.over(c, calm.matches ? 0 : clock, { x: cx, y: cy, w, h });
    if (open && outdoors(me.place) && !shot) Charity.banner(c, { x: cx, y: cy, w, h }, calm.matches ? 0 : clock);
    if (open && me.place === "farm") Farm.over(c, { x: cx, y: cy, w, h }, me, calm.matches ? 0 : clock);
    if (outdoors(me.place)) { battle.drawOver(c); if (open) { guards.drawOver(c); petFight.drawOver(c); Boss.drawOver(c); } if (open) drawParty({ x: cx, y: cy, w, h }); if (open && me.place === "zoo" && !shot) drawZooSigns({ x: cx, y: cy, w, h }); if (open) drawLoot({ x: cx, y: cy, w, h }); drawPopups(); }
    bright.forEach(([lit, p]) => Refine.draw(c, lit, Math.round(p.x), Math.round(p.y), clock, p.face)); bright = [];
    drawParts();
    if (shards.length) drawShards(frameTime);
    if (fishing.line) { // on top of everyone standing close by
      const x = Math.round(me.x);
      const y = Math.round(me.y);
      if (fishing.line.state === "aim") drawPower(c, fishing.line.power, x, y - 88);
      if (fishing.busy) drawReel(c, fishing.line, x + (me.face > 0 ? -62 : 32), y - 100, (fx, fy) => {
        const image = worldPicture("fish_" + fishing.line.kind);
        draw(c, image, fx - image.naturalWidth / 4, fy - image.naturalHeight / 4, image.naturalWidth / 2, image.naturalHeight / 2);
      });
    }
    if (me.place === "arena") {
      battle.drawLight(c, { x: cx, y: cy, w, h }, place.props.filter((p) => p[0] === "brazier").map(([, x, y]) => [x, y - 42]));
      battle.drawOver(c);
      drawPopups();
    }

    if (open && !shot && place.exits.some((exit) => exit.label)) {
      place.exits.filter((exit) => exit.label).forEach(({ area: [x, y, aw, ah], dir: [dx, dy], label }) => {
        const wide = label.length * 2.8 + 11;
        const lx = Math.max(cx + wide, Math.min(cx + w - wide, x + aw / 2));
        const door = x + aw / 2;
        const sign = door < cx ? "\u25C2 " + label : door > cx + w ? label + " \u25B8" : label; // points to doors out of view
        text(sign, lx, dx ? y - 14 : dy > 0 ? place.h - 20 : hero ? 108 : 42);
      });
    }

    if (open && target && !shot && !sayOpen && !trip && me.sit < 0) {
      const [name, x, y] = target;
      const top = Math.max(cy + 14, y - (name === "chest" ? 40 : WORLD.art[theme][name][1]) - 8 + (calm.matches ? 0 : Math.sin(clock * 5) * 2));
      c.fillStyle = "#2d1b3e";
      c.beginPath(); c.roundRect(x - 8, top - 9, 16, 14, 4); c.moveTo(x - 4, top + 4); c.lineTo(x + 4, top + 4); c.lineTo(x, top + 9); c.fill();
      c.fillStyle = "#ffd166";
      c.fillRect(x - 1, top - 6, 2, 5);
      c.fillRect(x - 1, top + 1, 2, 2);
    }

    if (open && me.place === "dragons") { battle.drawUnder(c); battle.drawOver(c); Brood.over(c, calm.matches ? 0 : clock); drawPopups(); }
    if (me.place === "sky") { battle.drawUnder(c); battle.drawOver(c); if (open) Isle.over(c, calm.matches ? 0 : clock); drawPopups(); }
    if (clock - parade < 7 && outdoors(me.place) && !shot && !calm.matches) {
      const t = clock - parade;
      drawWyrm(c, picture, { u: t, step: 0.012, n: 32, size: Math.min(0.8, h / 420), wide: t > 1 && t < 2.4,
        path: (u) => ({ x: cx - 260 + u * (w + 760) / 7, y: cy + h * 0.36 + Math.sin(u * 3) * h * 0.24, z: Math.cos(u * 3) * 0.4 }) });
    }
    if (me.place === "moon") { battle.drawUnder(c); battle.drawOver(c); if (open && !shot) drawLoot({ x: cx, y: cy, w, h }); drawPopups(); }
    if (!hero && !["moon", "diner", "chips", "mine", "club", "catcafe", "casino"].includes(me.place) && Villa.roomOf(me.place) < 0 && !calm.matches) {
      const now1 = SEASONS[season === "doom" && !inClouds(me.place) ? "doom" : theme === "xmas" ? "winter" : inClouds(me.place) ? "spring" : season]; // snow, petals or leaves
      const snow = now1 === SEASONS.winter;
      flakes.slice(0, now1.many).forEach(([fx, fy, speed], i) => {
        const x = cx + ((((fx * w + Math.sin(clock * speed + i) * 14 + (snow ? 0 : clock * 14) - cx) % w) + w) % w);
        const y = cy + ((((fy * h + clock * speed * 24 - cy) % h) + h) % h);
        const size = speed > 1.1 ? 3 : 2;
        c.fillStyle = now1.falls[i % now1.falls.length];
        c.fillRect(Math.round(x), Math.round(y), now1 === SEASONS.autumn ? size + 1 : size, snow ? size : 2);
      });
    }
    bubbles.forEach(([p, x, y]) => drawSpeech(p, x, y));
    bubbles = [];
    if (!open || shot) return;
    drawGains(frameTime);
    Guide.draw(c);
    drawChange();
  }

  function drawChange() {
    const ch = trip;
    if (!ch) return;
    const w = canvas.width;
    const h = canvas.height;
    const t = Math.min(1, ch.t);
    if (ch.kind === "slide") {
      const done = 1 - (1 - t) ** 3;
      still2.width = w;
      still2.height = h;
      still2.getContext("2d").drawImage(canvas, 0, 0);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(still, Math.round(-ch.dx * done * w), Math.round(-ch.dy * done * h), w, h);
      c.drawImage(still2, Math.round(ch.dx * (1 - done) * w), Math.round(ch.dy * (1 - done) * h));
      return;
    }
    const x = (me.x - cam.x) * scale;
    const y = (me.y - 30 - cam.y) * scale;
    const part = t < 0.5 ? 1 - t * 2 : t * 2 - 1;
    const size = part * part * Math.hypot(w, h);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#1c1430";
    c.beginPath();
    c.rect(0, 0, w, h);
    c.arc(x, y, size, 0, Math.PI * 2, true);
    c.fill();
  }

  // ---------- controls ----------
  const keys = new Set();
  const KEY = { arrowleft: "l", a: "l", arrowright: "r", d: "r", arrowup: "u", w: "u", arrowdown: "d", s: "d" };
  // Which key it is. With a Chinese or other keyboard the letter can be anything, so then its place on the keyboard counts.
  const pressedKey = ({ key, code }) => {
    if (/^Key[A-Z]$/.test(code) && !/^[a-z]$/i.test(key)) return code[3].toLowerCase();
    if (code === "Space") return " ";
    return (/^(Shift|Arrow|Escape)/.test(code) ? code.replace(/(Left|Right)$/, (side) => (code.startsWith("Shift") ? "" : side)) : key).toLowerCase();
  };
  let stick = null;
  let joystick = store("joystick") ? store("joystick") === "on" : matchMedia("(pointer: coarse)").matches;
  let freeFire = false; // J fires even when nobody is near
  $("run").addEventListener("pointerdown", (event) => { event.preventDefault(); running = true; dash(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach((name) => $("run").addEventListener(name, () => { running = false; }));
  const showPad = () => { $("pad").hidden = !joystick; };
  function setJoystick(on) {
    joystick = on;
    store("joystick", on ? "on" : "off");
    showPad();
    onChange();
  }
  showPad();

  addEventListener("keydown", (event) => {
    if (closetOpen) {
      if (event.key === "Escape") closet(false);
      return;
    }
    if (albumOpen) {
      if (event.key === "Escape") album(false);
      return;
    }
    if (panelOpen) {
      if (event.key === "Escape") panel("");
      return;
    }
    if (chooserOpen) {
      if (event.key === "Escape") { event.stopImmediatePropagation(); closeChooser(false); }
      if (event.key === "Enter" && !event.target.closest?.("button")) { event.preventDefault(); event.stopImmediatePropagation(); closeChooser(true); }
      return;
    }
    if (!open || Arcade.open || Stories.open || Space.open || Dive.open || Work.open || Fair.open || Bets.open || Wheel.open || Voyage.open || Sea.open || PetShow.open || Yacht.open || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = pressedKey(event);
    if (fixing) {
      const by = { l: [-6, 0], r: [6, 0], u: [0, -6], d: [0, 6] }[KEY[key]];
      if (by) { event.preventDefault(); shift(...by); }
      if (key === "escape" || key === "b") fix(false);
      if (key === "delete" || key === "backspace") storePiece();
      return;
    }
    if (KEY[key]) { keys.add(KEY[key]); event.preventDefault(); return; }
    if (key === "shift" || key === "v") { running = true; return; }
    const onButton = event.target.closest && event.target.closest("button");
    if (key === " " && !fishing.line && !sayOpen) { event.preventDefault(); if (onButton) onButton.blur(); if (!event.repeat) dash(); return; }
    if (event.repeat) return;
    if (key === "j" && onFoot()) { attacking = freeFire = true; return act(0); } // shoot or swing any time
    if (key === "j" && !rounds.playing && !me.dead && !busy()) {
      if (me.place === "zoo") return tip("No fighting in the zoo, please.");
      if (peaceful(me.place)) return tip("No fighting here, please.");
      if (me.place === "mine") return tip("Walk up to a crystal and press F to dig.");
      if (inClouds(me.place)) return tip("Dragons don't like fighting. Ring the gong for treasure rain!");
      if (me.place === "moon") return tip("Nobody to fight here. The aliens are up there: take the rocket!");
      if (homeOf(me.place)) return tip("Not indoors! Take it outside or to the arena.");
      if (driving(me)) return tip("Get out first: press R.");
    }
    if (key === "escape") return menu();
    if (key === "p") return drink();
    if (key === "u") return fly();
    if (key === "y" && onDragon(me)) return soar();
    if (me.place === "arena" || !$("skill1").hidden) {
      const slot = { f: 0, j: 0, e: 1, k: 1, r: 2, l: 2 }[key];
      if (slot === 0 && (me.place === "arena" || wantsAttack())) attacking = true;
      if (slot || (slot === 0 && attacking)) { event.preventDefault(); return act(slot); }
    }
    if (me.place === "zoo" && key === "x") return takePhoto();
    if (me.place === "zoo" && key === "z") return zooBook();
    if (key === "i") return openBag();
    if (key === "h") return partyButton();
    if (key === "m") return map();
    if (key === "n" && !busy()) return tip(Mini.toggle() ? "Mini map on." : "Mini map off. Press N to see it again.");
    if (key === "t" && !busy()) return panel("emotes");
    if (key === "c" && !busy()) return shop();
    if (key === "r") return drive();
    if (key === "b") return fix(true);
    if (key === "q") return fishing.line ? undefined : wave();
    if (key === "f" || key === "e" || ((key === " " || key === "enter") && !onButton)) { event.preventDefault(); holding = true; fishing.hold(true); use(); holding = false; }
  });
  addEventListener("keyup", (event) => {
    const key = pressedKey(event);
    keys.delete(KEY[key]);
    if (key === "shift" || key === "v") running = false;
    if (["f", "j"].includes(key)) attacking = freeFire = false;
    if (["f", "e", " ", "enter"].includes(key)) fishing.hold(false);
  });
  addEventListener("blur", () => { keys.clear(); dropStick(); attacking = freeFire = running = false; fishing.hold(false); });

  function dropStick() {
    stick = null;
    $("knob").style.transform = "";
  }
  function moveKnob() {
    const k = Math.min(1, 42 / (Math.hypot(stick.dx, stick.dy) || 1));
    $("knob").style.transform = `translate(${stick.dx * k}px, ${stick.dy * k}px)`;
  }

  // The TV: tap it from anywhere in the room, or use it when you stand close.
  function tvTapped(event) {
    if (busy() || sayOpen || !me.place.endsWith("_living")) return false;
    const [x, y] = onFloor(event);
    const set = WORLD.places[me.place].props.find((prop) => prop[0] === "tv");
    if (!set || Math.abs(x - set[1]) > 50 || y > set[2] + 4 || y < set[2] - 88) return false;
    panel("tvask");
    return true;
  }
  $("story-yes").addEventListener("click", () => {
    panel("");
    const hero = homeOf(me.place);
    if (hero && !homes[hero].tv) change(hero, { tv: true, channel: 0 });
    Stories.start({ play, sound: () => [speaker(), output()], done() { keys.clear(); dropStick(); } });
  });
  $("channel").addEventListener("click", () => { panel(""); if (homeOf(me.place)) ACTIONS.channel(homeOf(me.place)); });

  // The joystick, or a drag anywhere on the picture. A tap uses things.
  $("pad").addEventListener("pointerdown", (event) => {
    if (stick) return;
    event.preventDefault();
    const box = $("pad").getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    stick = { id: event.pointerId, x, y, dx: event.clientX - x, dy: event.clientY - y, far: 99, at: 0, pad: true };
    moveKnob();
    try { $("pad").setPointerCapture(event.pointerId); } catch (e) {}
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (fixing) return fixDown(event);
    if (fishing.line && ["bite", "reel"].includes(fishing.line.state)) { fishing.hold(true); if (!fishing.busy) cast(); return; }
    if (stick) return;
    stick = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, far: 0, at: performance.now() };
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
  });
  const steer = (event) => {
    if (!stick || stick.id !== event.pointerId) return;
    stick.dx = event.clientX - stick.x;
    stick.dy = event.clientY - stick.y;
    stick.far = Math.max(stick.far, Math.hypot(stick.dx, stick.dy));
    if (stick.pad) moveKnob();
  };
  const release = (event) => {
    if (!stick || stick.id !== event.pointerId) return;
    if (event.type === "pointerup" && !stick.pad && stick.far < 10 && tvTapped(event)) return; // panel lets go of the stick
    if (event.type === "pointerup" && stick.far < 10 && performance.now() - stick.at < 350 && (rounds.playing || target || (me.place === "zoo" && zooVerb()) || fishing.line || canFish() || sayOpen || me.sit >= 0 || me.place === "arena")) use();
    dropStick();
  };
  [canvas, $("pad")].forEach((area) => {
    if (area === canvas) {
      area.addEventListener("pointermove", (event) => { if (fixing) fixMove(event); });
      ["pointerup", "pointercancel"].forEach((name) => area.addEventListener(name, (event) => { if (fixing) fixUp(event); }));
    }
    area.addEventListener("pointermove", steer);
    area.addEventListener("pointerup", release);
    area.addEventListener("pointercancel", release);
    if (area === canvas) ["pointerup", "pointercancel"].forEach((name) => area.addEventListener(name, () => { if (fishing.busy) fishing.hold(false); }));
  });
  $("use").addEventListener("click", () => { if (!pressed) use(); pressed = false; });
  $("say").addEventListener("click", hush);
  $("menu").addEventListener("click", () => menu());
  $("map").addEventListener("click", map);
  $("coins").addEventListener("click", () => shop());
  $("talk").addEventListener("click", () => { if (!busy()) panel("emotes"); });
  $("drive").addEventListener("click", drive);
  $("potion").addEventListener("click", drink);
  $("build").addEventListener("click", () => fix(true));
  $("build-add").addEventListener("click", addPiece);
  $("fete-go").addEventListener("click", () => { if (busy() || trip) return; hush(); if (Party.on) PetShow.call(); else Party.start(); });
  function hues() { // curtains, wallpaper and floor
    $("hues").replaceChildren(...Object.entries(HUES).map(([part, list1]) => { const row = document.createElement("div"); const icon = document.createElement("img"); icon.src = "art/ui/ic_" + (part === "cloth" ? "curtain" : part) + ".png"; icon.alt = ""; row.append(icon, ...list1.map((ramp, n) => { const b = document.createElement("button"); const colours = ramp.slice(-3); b.style.background = part === "cloth" ? `linear-gradient(90deg, ${ramp[0]} 25%, ${ramp[1]} 25% 50%, ${ramp[2]} 50% 75%, ${ramp[3]} 75%)` : part === "wall" ? `repeating-linear-gradient(90deg, ${colours[2]} 0 6px, ${colours[0]} 6px 12px)` : `conic-gradient(${colours[1]} 25%, ${colours[2]} 0 50%, ${colours[1]} 0 75%, ${colours[2]} 0) 0 0 / 18px 18px`; b.setAttribute("aria-label", { cloth: "Curtains and rugs", wall: "Wallpaper", floor: "Floor" }[part] + " " + (n + 1)); b.setAttribute("aria-pressed", Manor.hueOf(part) === n); b.addEventListener("click", () => { Manor.paint(part, n); play("splat", 0.3); [...row.querySelectorAll("button")].forEach((o, i) => o.setAttribute("aria-pressed", i === n)); }); return b; })); return row; }));
  }
  $("build-paint").addEventListener("click", () => { const show = $("hues").hidden; if (show) hues(); $("hues").hidden = !show; held = -1; });
  $("build-store").addEventListener("click", storePiece);
  $("build-done").addEventListener("click", () => fix(false));
  $("outfit").addEventListener("click", () => { hush(); closet(true); });

  function direction() {
    let x = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0);
    let y = (keys.has("d") ? 1 : 0) - (keys.has("u") ? 1 : 0);
    if (stick && Math.hypot(stick.dx, stick.dy) > 10) { x = stick.dx; y = stick.dy; }
    const size = Math.hypot(x, y);
    return size ? [x / size, y / size] : [0, 0];
  }

  // ---------- main loop ----------
  let stepAt = 0;
  let rainAt = 0;
  let motorAt = 0;
  // The vehicle button is for outdoors, the hammer is for your own home.
  function showButtons() {
    const set = (id, on) => { if ($(id).hidden === on) $(id).hidden = !on; };
    const animal = me.place === "zoo" && Boolean(me.mount || canRide());
    if (clock > placed) { placed = clock + 0.4; placePrestige(); } // the phone may have been turned
    set("gold-bars", me.place === "ownvilla"); if (me.place === "ownvilla") { const n = Gold.bars.toLocaleString("en"); if ($("gold-bars").lastChild.textContent !== n) $("gold-bars").lastChild.textContent = n; }
    set("drive", !rounds.playing && rideable(me.place) && (Boolean(me.ride) || animal) && !fishing.line && $("skill1").hidden);
    set("run", !rounds.playing && !fixing && walks());
    $("run").style.setProperty("--wait", (leap.wait / RUN.wait * 360).toFixed(0) + "deg");
    set("fly", canFly() && !fixing);
    if (me.wings) {
      const wing = "art/space/wing_" + me.wings + ".png";
      if ($("fly").firstChild.getAttribute("src") !== wing) $("fly").firstChild.setAttribute("src", wing);
      $("fly").classList.toggle("on", Boolean(me.fly));
      $("fly").setAttribute("aria-label", me.fly ? "Land" : "Fly");
    }
    set("soar", onDragon(me) && !rounds.playing && !fixing);
    $("soar").classList.toggle("down", inClouds(me.place));
    $("soar").setAttribute("aria-label", inClouds(me.place) ? "Fly back to town" : "Fly to the dragon world");
    set("snap", me.place === "zoo");
    set("book", me.place === "zoo");
    const icon = "art/" + (animal ? "ui/saddle" : me.ride === "skydragon" ? "dragon/icon" : me.ride === "skywhale" ? "dragon/whale_icon" : "ui/drive") + ".png";
    if ($("drive").firstChild.getAttribute("src") !== icon) $("drive").firstChild.setAttribute("src", icon);
    $("drive").setAttribute("aria-label", animal ? (me.mount ? "Hop off" : "Ride") : "Drive or get out");
    set("build", myRoom() && !fixing); const fete = Manor.isMine() && !fixing; set("fete-go", fete || Party.on && !fixing);
    const faceOf = "art/ui/" + (Party.on ? "ic_paw" : "ic_balloon") + ".png"; if ($("fete-go").firstChild.getAttribute("src") !== faceOf) { $("fete-go").firstChild.setAttribute("src", faceOf); $("fete-go").setAttribute("aria-label", Party.on ? "Start a pet show" : "Start a party"); }
    $("drive").classList.toggle("on", me.drive || Boolean(me.mount));
  }
  let last = 0;
  function tick(now) {
    if (!open) return;
    requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0));
    last = now;
    clock += dt;
    frameTime = dt;
    if (trip) {
      vx = vy = 0;
      stepChange(dt);
    } else {
      const fixed = (me.mount && me.mount[1] > 0) || (rounds.playing && (rounds.state.phase === "ready" || rounds.mine.stun > 0)) || me.cd && (me.dead || me.busy > 0 || me.dash || (match && match.phase === "ready" && !watching(myId))); // no walking in the arena just now
      const [dx, dy] = sayOpen || busy() || fixed || fishing.busy ? [0, 0] : rounds.mine.dash > 0 ? rounds.mine.dir : leap.left > 0 ? leap.dir : direction();
      leap.left = Math.max(0, leap.left - dt);
      leap.wait = Math.max(0, leap.wait - dt);
      const SPEED = PACE * (me.mount ? ZOO.kinds[BEASTS[me.mount[0]]].speed : me.cd && me.slow > 0 ? 0.55 : me.cd && me.aiming > 0 ? BATTLE.AIMING : driving(me) ? RIDES[me.ride].speed : me.fly && leap.left <= 0 ? FLY.speed * (1 + Refine.bonus("wings")) * (sprints() ? 1.25 : 1) : rounds.playing ? rounds.pace() : leap.left > 0 ? RUN.burst : sprints() ? RUN.speed : 1) * (!me.mount && !driving(me) && powered("zoom") ? FRUITS.zoom.faster : 1) * (me.slowed > 0 ? 0.45 : 1) * (me.mount || driving(me) || me.place === "arena" || rounds.playing ? 1 : 1 + Perks.sum("pace"));
      if (dx || dy) { me.sit = -1; fishing.stop(); } // walking gets you up and pulls the line in
      const ease = 1 - Math.exp((me.mount && BEASTS[me.mount[0]] === "penguin" ? -2.4 : driving(me) || me.mount || me.fly || rounds.mine.stun > 0 ? -5 : -16) * dt); // speed up and slow down gently
      vx += (dx * SPEED - vx) * ease;
      vy += (dy * SPEED - vy) * ease;
      me.moving = dx !== 0 || dy !== 0;
      if (me.moving || Math.hypot(vx, vy) > 4) move(dx, dy, dt);
    }
    me.act = Math.max(0, me.act - dt);
    fishing.step(dt);
    if (me.place === "lake" && !trip) derbyStep(dt);
    partyStep(dt);
    fruitStep(dt);
    chestStep(dt);
    Trade.step(dt); Duels.step(dt);
    if (open) { Farm.step(dt, me.place === "farm" && !trip, me); Crops.step(dt, me.place === "crops" && !trip, me); Estate.step(dt, me.place === "skyline" && !trip); Park.step(dt, me.place === "skyline" && !trip); Bank.step(dt); Club.step(dt, me.place === "club" && !trip); if (me.place === "hunt" && !trip) Hunt.step(); if (!busy()) Daily.step(dt); }
    if (me.place === "zoo") zooStep(dt); else if (!$("loose").hidden) $("loose").hidden = true;
    if (me.prize && (me.prize.left -= dt) <= 0) me.prize = null;
    others.forEach((p) => {
      const k = Math.min(1, dt * 12);
      p.x += (p.tx - p.x) * k;
      p.y += (p.ty - p.y) * k;
      p.act = Math.max(0, p.act - dt);
    });
    [me, ...others.values()].forEach((p) => { if (p.dance && (p.moving || p.place !== "club")) p.dance = ""; if (p.says && (p.says.left -= dt) <= 0) p.says = null; });
    flyStep(dt);
    if (me.moving && !me.fly && (onFoot() || (peaceful(me.place) && !driving(me))) && !calm.matches && clock > stepAt) { stepAt = clock + (sprints() ? 0.13 : 0.26); mist(me.x - me.face * 5, me.y - 1, theme === "xmas" ? "rgba(255,255,255,.75)" : "rgba(238,222,190,.6)", "puff", -6); }
    stepPets(dt);
    if (outdoors(me.place) && !busy()) {
      if (SKY.now().rain > 0.5 && !frosty() && clock > rainAt) { rainAt = clock + 1.4; play("rain"); }
      if (driving(me) && me.moving && clock > motorAt) { motorAt = clock + 0.16; if (RIDES[me.ride].funky) funkySound(me.ride); else play(me.ride === "unisteed" ? "gallop" : me.ride === "carpet" ? "hum" : RIDES[me.ride].craft && RIDES[me.ride].flies ? "rotor" : RIDES[me.ride].floats ? "hum" : "motor", me.ride === "balloon" ? 0.25 : 1); }
    }
    if (!trip) Isle.step(dt);
    if (open) { Gold.step(dt); Factory.step(dt); Army.step(dt); Folk.step(dt); Labs.step(dt); Charity.step(dt); Brood.step(dt); Cafe.step(dt); payBack(); Party.step(dt); Goals.step(dt); }
    if (Chill.solo && !WORLD.places[me.place].props.some((p) => p[5] === "piano" && Math.hypot(p[1] - me.x, p[2] - me.y) < 150)) Chill.recital(false); // you walked away
    Chill.step(atSea() && !Arcade.open && !Stories.open);
    Mini.step(dt);
    Guide.move(dt);
    showButtons();
    watchPots();
    ambience(dt);
    mightStep(dt);
    if (me.place === "arena" && !trip) fightStep(dt);
    if (outdoors(me.place) && !trip) wildStep(dt);
    music();
    findTarget();
    spaceStep(dt);
    if (!Arcade.open && !Stories.open && !Space.open && !Dive.open && !Work.open && !Fair.open && !Bets.open && !Wheel.open && !Voyage.open && !Sea.open && !PetShow.open && !Yacht.open) render();
  }

  function enter() {
    if (!heroes[myId] || open) return;
    open = true;
    $("world").hidden = false;
    document.body.classList.add("playing");
    const page = document.documentElement;
    if (page.requestFullscreen) page.requestFullscreen().then(turn).catch(() => {}); // not offered on iPhone
    document.activeElement?.blur();
    cam.snap = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  // Phones can be held to the sideways picture. That only works in full screen, and not on iPhone.
  const canTurn = matchMedia("(pointer: coarse)").matches && Boolean(document.documentElement.requestFullscreen && screen.orientation && screen.orientation.lock);
  let sideways = store("sideways") === "on";
  const turn = () => { if (canTurn && sideways) return screen.orientation.lock("landscape").catch(() => {}); };
  function setSideways(on) {
    sideways = on;
    store("sideways", on ? "on" : "off");
    onChange();
  }

  // straight from the lobby to the arena
  function toBattle() {
    enter();
    goTo("town", 600, 925);
    modes();
  }

  function menu() {
    open = false;
    me.moving = false;
    keys.clear();
    dropStick();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    hush();
    if (trip && trip.go) trip.go();
    trip = null;
    if (closetOpen) closet(false);
    closeChooser(false);
    if (albumOpen) album(false);
    if (panelOpen) panel("");
    if (fixing) fix(false);
    quitRounds(true);
    fishing.stop();
    leaveDerby();
    Arcade.close();
    Stories.close();
    Space.leave();
    Dive.leave();
    Work.leave();
    Fair.leave();
    Bets.leave();
    Club.stop();
    Sea.close(); PetShow.close(); Yacht.leave(); Party.stop(); Chill.recital(false); Chill.step(false);
    Mini.step(0);
    me.sit = -1;
    if (me.place === "arena") goTo("town", 600, 925);
    document.body.classList.remove("playing");
    showTitle();
    onChange();
  }

  function start(id, isOnline) {
    myId = id;
    online = isOnline;
    heroes = {};
    names = {};
    homes = freshHomes();
    NAMES.forEach((h) => DECOR.apply(h, null));
    others = new Map();
    rounds.reset();
    me.champ = false;
    me.mount = null;
    FRUIT_KEYS.forEach((key) => { powers[key] = 0; });
    Object.keys(treats).forEach((key) => { treats[key] = 0; });
    wield = { key: "", left: 0 };
    me.crazy = "";
    loots = [];
    me.hold = "";
    const saved = (store("fit") || "").split(",");
    dress(PLAIN.map((plain, i) => saved[i] || plain));
    if (!online) setHeroes({ [id]: HEROES[store("hero")] ? store("hero") : "pip" });
    else if (Net.isHost) setHeroes({ [id]: HEROES[store("hero")] ? store("hero") : "pip" });
  }

  function stop() {
    menu();
    online = false;
    myId = "";
    heroes = {};
    names = {};
    others.clear();
    if (THEMES.includes(store("theme"))) theme = store("theme"); // back to your own choice after a visit
    onChange();
  }

  Net.on("message", receive);
  showTitle();

  return {
    HEROES, PARTS, PLAIN, locked, get wardrobe() { return Object.keys(BOUGHT).filter((key) => owned.has(key)).join(); }, start, stop, enter, toBattle, players, choose, rename, setTheme, dress, setJoystick, layers, closet,
    set onChange(fn) { onChange = fn; },
    get heroes() { return heroes; },
    get names() { return names; },
    get joystick() { return joystick; },
    get canTurn() { return canTurn; },
    get sideways() { return sideways; },
    setSideways,
    get theme() { return theme; },
    get id() { return myId; },
    get me() { return me; },
    get homes() { return homes; },
    get others() { return others; },
    get match() { return match; },
    get fishing() { return fishing; },
    get derby() { return derby; },
    get rounds() { return rounds; },
    get zoo() { return zoo; },
    get bonds() { return bonds; },
    get bag() { return bag; },
    get powers() { return powers; }, get treats() { return treats; },
    get stash() { return stash; },
    get space() { return Space; },
    get wheel() { return Wheel; }, get sea() { return Sea; }, get manor() { return Manor; }, get party() { return Party; }, get petshow() { return PetShow; }, get yacht() { return Yacht; }, get goals() { return Goals; }, get others() { return others; }, fix, get chill() { return Chill; }, get bank() { return Bank; }, get isle() { return Isle; }, get gold() { return Gold; }, get labs() { return Labs; }, get folk() { return Folk; }, get factory() { return Factory; }, get army() { return Army; }, get voyage() { return Voyage; }, get charity() { return Charity; }, get brood() { return Brood; }, get cafe() { return Cafe; }, get duels() { return Duels; }, get casino() { return Casino; }, get ledger() { return Ledger; }, get estate() { return Estate; }, get park() { return Park; }, get villa() { return Villa; }, get chill() { return Chill; }, get refine() { return Refine; }, get mini() { return Mini; }, get guide() { return Guide; }, soar, get dive() { return Dive; }, get work() { return Work; }, get fair() { return Fair; }, get bets() { return Bets; }, get crops() { return Crops; }, get hunt() { return Hunt; }, get bank() { return Bank; }, get club() { return Club; }, get daily() { return Daily; }, get pawn() { return Pawn; }, wingShop, get farm() { return Farm; }, wingShop, goodPicture, figure, rocks, eatMeal, dig,
    get chests() { return chests(); },
    get wield() { return wield; },
    get pets() { return pets; }, Boss, guards, petFight, gainXp, get level() { return levelNow(); }, bossLoot, powerPanel,
    get mobs() { return mobs.list; }, get danger() { return danger; }, setDanger,
    get potions() { return potions; },
    get coins() { return coins; },
    get sound() { return output(); },
    get bots() { return bots; }, get road() { return road; }, get streak() { return streak; }, Trade, get gems() { return gems; }, get pearls() { return pearls; }, get spoils() { return spoils; }, Atlas,
    goTo,
  };
})();
