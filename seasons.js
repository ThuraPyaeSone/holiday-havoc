// The calendar. A game day takes 4 real minutes and four days are a season, so a whole
// year with its apocalypse goes by in 80 minutes. It follows the real time: friends anywhere see the same day.
const SEASONS = {
  spring: { name: "Spring", hello: "Spring is here! The trees are in bloom.", wet: 0.4, late: 0, falls: ["#ffc2d4", "#ffe4ec", "#ff9ab8"], many: 34 },
  summer: { name: "Summer", hello: "It's summer! Long, warm days.", wet: 0.18, late: 0.04, falls: ["#f4ffd0"], many: 8 },
  autumn: { name: "Autumn", hello: "Autumn is here! The leaves turn red.", wet: 0.36, late: -0.01, falls: ["#e8743a", "#f0b03c", "#c84a3a"], many: 40 },
  winter: { name: "Winter", hello: "Brrr, winter! It's snowing.", wet: 0.45, late: -0.05, falls: ["#ffffff"], many: 60 },
  doom: { name: "Apocalypse", hello: "The sky turns red. Zombies are coming, and they carry lots of coins!", wet: 0, late: -0.03, falls: ["#ff6a3a", "#ffb04a", "#5a3040", "#ff8a4a"], many: 46 },
};
const CALENDAR = {
  week: 4, // days in a season
  names: Object.keys(SEASONS),
  now(at = Date.now()) {
    const days = (at + SKY.shift) / SKY.DAY + 0.24; // midnight is in the middle of the dark
    const day = Math.floor(days);
    const minutes = Math.floor((days - day) * 144) * 10;
    const n = Math.floor(day / CALENDAR.week);
    return {
      season: CALENDAR.names[n % CALENDAR.names.length], day: day % CALENDAR.week + 1, year: Math.floor(n / CALENDAR.names.length) % 1000 + 1,
      time: String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0"),
      left: Math.ceil(((n + 1) * CALENDAR.week - days) * SKY.DAY / 60000), // real minutes until the next season
    };
  },
};
// Which animals of the deep sea like which season. The others are rare then.
const SEA_SEASONS = { seahorse: "spring", clownfish: "spring", puffer: "spring", turtle: "summer", dolphin: "summer", jelly: "summer", squid: "autumn", octopus: "autumn", swordfish: "autumn", shark: "winter", orca: "winter", angler: "winter" };

// Repaints the leaves and the grass. The pictures only have a few colours each, so every
// colour simply gets a new one.
const makeSeasons = () => {
  const LEAF = [[34, 98, 84], [52, 138, 92], [96, 180, 98], [166, 218, 116]];
  const PINK = [[190, 74, 118], [236, 118, 152], [255, 168, 190], [255, 218, 226]];
  const GRASS = [[92, 160, 96], [104, 182, 104], [120, 196, 110], [136, 208, 116], [156, 220, 124], [126, 200, 112], [66, 142, 88], [70, 146, 96], [88, 164, 98], [88, 168, 96], [96, 180, 98], [178, 230, 130], [110, 174, 106], [146, 198, 122]]; // the lawn, then tufts, then the meadow in the zoo
  const REED = [[66, 118, 70], [108, 162, 78], [162, 204, 96], [214, 236, 146]];
  const WHITE = [[122, 148, 194], [172, 198, 230], [220, 234, 250], [255, 255, 255]];
  const LEAVES = {
    spring: [PINK, [[150, 98, 150], [206, 160, 200], [246, 214, 236], [255, 246, 252]], [[48, 130, 84], [84, 172, 92], [146, 214, 104], [208, 242, 136]]],
    summer: [LEAF],
    autumn: [[[150, 52, 52], [204, 84, 46], [240, 130, 58], [255, 190, 96]], [[134, 36, 62], [184, 50, 60], [226, 82, 70], [255, 146, 106]], [[166, 100, 36], [214, 152, 44], [248, 202, 76], [255, 236, 142]]],
    winter: [WHITE],
    doom: [[[46, 26, 40], [78, 42, 50], [112, 58, 58], [152, 84, 70]], [[60, 22, 34], [100, 34, 42], [146, 50, 48], [196, 82, 60]], [[54, 40, 44], [84, 62, 60], [118, 88, 76], [156, 122, 98]]],
  };
  const FIELDS = {
    spring: [[92, 168, 92], [112, 196, 104], [130, 210, 110], [150, 222, 118], [180, 236, 134], [138, 212, 114], [60, 146, 84], [66, 152, 90], [84, 172, 92], [84, 176, 90], [98, 190, 96], [198, 242, 142], [112, 188, 104], [154, 214, 124]],
    autumn: [[164, 142, 76], [184, 164, 86], [200, 180, 96], [214, 194, 106], [228, 210, 122], [204, 184, 98], [146, 112, 60], [152, 118, 64], [170, 134, 68], [176, 140, 70], [188, 152, 78], [240, 220, 134], [178, 160, 90], [206, 184, 108]],
    winter: [[168, 190, 218], [210, 226, 245], [224, 236, 250], [237, 244, 254], [250, 253, 255], [226, 238, 250], [138, 164, 200], [142, 168, 204], [160, 184, 214], [164, 188, 218], [178, 202, 228], [255, 255, 255], [196, 214, 236], [224, 234, 248]],
    doom: [[104, 46, 50], [124, 56, 56], [138, 66, 60], [154, 76, 64], [178, 92, 70], [144, 70, 62], [72, 34, 44], [78, 38, 46], [98, 46, 50], [102, 48, 52], [116, 54, 56], [214, 120, 78], [124, 60, 58], [166, 84, 68]],
  };
  const PATHS = { winter: [[[238, 204, 148], [214, 166, 112], [239, 183, 138]], [[226, 212, 206], [190, 168, 172], [228, 206, 206]]], doom: [[[238, 204, 148], [214, 166, 112], [239, 183, 138]], [[196, 130, 108], [154, 92, 84], [186, 118, 100]]] };
  const PLANTS = new Set(["pine", "tree", "bush", "topiary", "bambooclump", "acacia"]);
  const MAPS = new Set(["town", "lake", "zoo", "street", "foodstreet", "fair", "farm", "lucky", "avenue", "crops", "hunt", "skyline", "bay", "research", "charity", "factory"]);
  const shady = (list) => list.map((rgb) => rgb.map((v, i) => Math.floor(v * [0.72, 0.84, 0.8][i]))); // the ground in the woods is darker
  const key = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  const made = new Map();
  function repaint(image, swaps) {
    const board = document.createElement("canvas");
    board.width = image.naturalWidth; board.height = image.naturalHeight;
    const pen = board.getContext("2d", { willReadFrequently: true });
    pen.drawImage(image, 0, 0);
    const data = pen.getImageData(0, 0, board.width, board.height);
    const dots = new Uint32Array(data.data.buffer);
    const to = new Map();
    swaps.forEach(([from, next]) => from.forEach((colour, i) => to.set(key(colour), key(next[i]))));
    let last = 0; let out = 0;
    for (let i = 0; i < dots.length; i += 1) {
      if (dots[i] !== last) { last = dots[i]; out = to.get(last) || last; }
      dots[i] = out;
    }
    pen.putImageData(data, 0, 0);
    // it has to look like a loaded picture to everyone who draws it
    board.complete = true; board.naturalWidth = board.width; board.naturalHeight = board.height;
    return { board, pen };
  }
  function litter(pen, place, ramps) { // petals or leaves on the ground around the trees
    const roll = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
    place.props.forEach(([name, x, y], n) => {
      if (name !== "tree") return;
      const ramp = ramps[(x * 7 + y) % ramps.length];
      for (let i = 0; i < 26; i += 1) {
        const a = roll(n * 40 + i) * 6.283; const r = 14 + roll(n * 40 + i + 0.5) * 46;
        pen.fillStyle = `rgb(${ramp[1 + i % 3].join()})`;
        pen.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.42), 3, 2);
      }
    });
  }
  return {
    // which picture to show for this name. variant: trees next to each other differ
    picture(image, name, theme, season, variant = 0) {
      if (theme === "xmas" || (!PLANTS.has(name) && !MAPS.has(name)) || !image.complete || !image.naturalWidth) return image;
      if (name === "pine" && season !== "winter" && season !== "doom") return image;
      if (season === "summer" && !(theme === "lunar" && name === "tree")) return image;
      const ramps = LEAVES[season];
      const n = name === "tree" ? variant % ramps.length : season === "spring" ? 2 : variant % ramps.length;
      const id = [theme, name, season, n].join();
      if (!made.has(id)) {
        try {
          const swaps = MAPS.has(name) ? [[GRASS, FIELDS[season]], ...(name === "hunt" ? [[shady(GRASS), shady(FIELDS[season])]] : []), ...(PATHS[season] ? [PATHS[season]] : [])] : [[LEAF, ramps[n]], [REED, season === "winter" ? WHITE : season === "autumn" || season === "doom" ? LEAVES[season][2] : REED]];
          if (name === "tree") swaps.push([PINK, ramps[n]]);
          const { board, pen } = repaint(image, swaps);
          if (MAPS.has(name) && (season === "spring" || season === "autumn" || season === "doom")) litter(pen, WORLD.places[name], ramps);
          made.set(id, board);
        } catch (e) { made.set(id, image); } // opened as a file: it stays summer
      }
      return made.get(id);
    },
    forget: () => made.clear(), // the last season is not needed any more
  };
};
