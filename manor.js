// Your mansion, your way: furniture you can move, colours you can pick, and whose house you are standing in.
// Two friends can own the same kind of mansion, so everybody inside one also says who the host is.
const HUES = {
  cloth: [ // curtains, rugs and borders: from dark to light
    ["#ba4a52", "#e87068", "#ffa08a", "#ffd6c2"], ["#1c707e", "#38a0a6", "#70cec8", "#c4f4e8"], ["#1e285c", "#30428c", "#5470be", "#9cbaea"], ["#0c4246", "#146660", "#2c947e", "#80d4b0"],
    ["#4a184e", "#76286c", "#a6428c", "#de7ab2"], ["#a8286c", "#e0509a", "#ff94c4", "#ffd4e6"], ["#a05a14", "#d8902a", "#f8c44c", "#fff0a4"], ["#241a36", "#40345c", "#665a8c", "#a89cc8"],
  ],
  wall: [ // wallpaper
    ["#f6d6bc", "#fae4ce", "#fff0de"], ["#bce0da", "#d2ece6", "#e2f6f0"], ["#c4ccea", "#d4daf2", "#e2e6f8"], ["#f4dcb4", "#fae8c6", "#fff4dc"], ["#f0bcd0", "#f8d0de", "#ffe2ea"], ["#c6dca6", "#d8eabc", "#e8f4d2"], ["#cdb8ea", "#dccaf4", "#eadcfc"], ["#5a4a7c", "#6a5890", "#7c6aa4"],
  ],
  floor: [ // boards and stone
    ["#9e664c", "#d69c6a", "#f0b480"], ["#80bab8", "#a8d6d0", "#e2f0ea"], ["#7686be", "#96a6d6", "#eceefa"], ["#d6a878", "#f6d6be", "#fff8ea"], ["#c87a9c", "#f4b4cc", "#fff0f4"], ["#4a3a68", "#7a689c", "#c8bce0"], ["#5c3a34", "#8a5c4a", "#b4846a"], ["#8a9a5a", "#b8cc84", "#f0f4d4"],
  ],
};
const MANORWARE = { // what only fits into a mansion: [wide, deep, use, price]
  manorsofa0: [150, 26, "bench", 9000], manorsofa1: [150, 26, "bench", 9000], manorsofa2: [150, 26, "bench", 9000], manorsofa3: [150, 26, "bench", 9000], partycake: [60, 14, "coffee", 6000], balloonbunch: [24, 8, "", 1500], mirrorball: [34, 10, "", 12000], catwalk: [196, 34, "", 15000], giftbox: [38, 12, "", 1000],
  goldpalm: [40, 12, "plant", 3000], flowerstand: [30, 10, "plant", 2500], floorlamp: [18, 8, "", 2000], candelabra: [20, 8, "", 4000], goldcat: [40, 12, "", 20000], glasstable: [100, 16, "coffee", 7000], minibar: [104, 18, "minibar", 12000], hifi: [96, 20, "hifi", 10000], tank: [146, 20, "aquarium", 30000],
  royaltub: [186, 46, "hottub", 40000], grandpiano: [140, 26, "piano", 50000], royalbed: [64, 16, "petbed", 8000], telescope: [40, 10, "telescope", 9000], surfboards: [70, 12, "surfboards", 3000],
};
Object.entries(MANORWARE).forEach(([name, [w, h, use]]) => { if (!DECOR.items[name]) DECOR.items[name] = [w, h, use]; });

// env: store, picture(path), theme(), me, owns(k), online(), send(data), id(), friends() -> [[id, p]], changed() after the furniture moved
function makeManor(env) {
  const place = (k) => WORLD.places["villa" + k]; const roomOf = (name) => (/^villa\d$/.test(name) ? Number(name[5]) : -1);
  const base = VILLAS.map((_, k) => place(k).props.map((p) => [...p]));
  Object.defineProperty(WORLD.places, "villax", { value: { ...place(0), title: "Another mansion", props: [], exits: [] } }); // friends in a house you are not in
  const plain = (k) => ({ cloth: k, wall: k, floor: k });
  function clean(o, k) { // from storage or from a friend, so every part is checked
    if (!o || typeof o !== "object") return null; const { w, h } = place(k); const hue = plain(k);
    Object.keys(hue).forEach((part) => { if (Number.isInteger(o.hue?.[part]) && HUES[part][o.hue[part]]) hue[part] = o.hue[part]; });
    const list = Array.isArray(o.list) ? o.list.slice(0, 60).filter((p) => Array.isArray(p) && typeof p[0] === "string" && Object.hasOwn(DECOR.items, p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2])).map(([name, x, y]) => [name, Math.round(Math.max(6, Math.min(w - 6, x))), Math.round(Math.max(80, Math.min(h - 6, y)))]) : null;
    return { list, hue };
  }
  let saved = {}; try { saved = JSON.parse(env.store("manor") || "{}") || {}; } catch (e) {}
  const mine = VILLAS.map((_, k) => clean(saved[k], k) || { list: null, hue: plain(k) });
  const theirs = new Map(); // friend's id + house -> how it looks there
  let host = ""; let next = ""; // whose house this is, and whose it will be after the door
  const lookOf = (id, k) => (id === env.id() ? mine[k] : theirs.get(id + k)) || { list: null, hue: plain(k) };
  const here = () => roomOf(env.me.place);
  function furnish(k) { const { list } = lookOf(host, k); place(k).props = list ? list.map(([name, x, y]) => [name, x, y, ...DECOR.items[name]]) : base[k].map((p) => [...p]); }
  function arrive(name) { // you walk in: called before the walls are built
    const k = roomOf(name); if (k < 0) { host = ""; return; }
    host = next || env.id(); next = ""; furnish(k);
    if (host !== env.id()) env.send({ k: "manor", a: "ask", to: host, n: k });
  }
  const pack = (k) => ({ list: mine[k].list, hue: mine[k].hue });
  const tell = (k, to = "") => { if (env.online()) env.send({ k: "manor", a: "look", n: k, to, look: pack(k) }); };
  function save(k = here()) { mine[k].list = place(k).props.map(([name, x, y]) => [name, x, y]); keep(k); env.changed(); }
  function keep(k) { env.store("manor", JSON.stringify(Object.fromEntries(mine.map((m, i) => [i, m])))); tell(k); }
  function receive(data, from) {
    if (!VILLAS[data.n]) return;
    if (data.a === "ask" && data.to === env.id()) tell(data.n, from);
    if (data.a === "look" && (!data.to || data.to === env.id())) { const look = clean(data.look, data.n); if (!look) return; const same = JSON.stringify(theirs.get(from + data.n)) === JSON.stringify(look); theirs.set(from + data.n, look); if (!same && host === from && here() === data.n) { furnish(data.n); env.changed(); } }
  }
  // Where a friend is: the same map, or another house of the same kind.
  const where = (name, home, from) => (roomOf(name) >= 0 && name === env.me.place && (typeof home === "string" && home ? home : from) !== host ? "villax" : name);
  // Whose doors are open here: your own first, then the houses where friends are now.
  function doors(k) { const all = env.owns(k) ? [env.id()] : []; env.friends().forEach(([id, p]) => { if (p.raw !== "villa" + k) return; const to = p.home || id; if (to !== env.id() && !all.includes(to)) all.push(to); }); return all; }

  // ---------- colours ----------
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); const light = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
  function ramp(from, to) { // for each brightness of the old colour, the new colour
    const a = from.map((h) => light(rgb(h))); const b = to.map(rgb); const out = new Uint8ClampedArray(768);
    for (let v = 0; v < 256; v += 1) {
      let i = 0; while (i < a.length - 2 && v > a[i + 1]) i += 1; const q = (v - a[i]) / (a[i + 1] - a[i]);
      for (let n = 0; n < 3; n += 1) out[v * 3 + n] = q < 0 && i === 0 ? b[0][n] * v / a[0] : b[i][n] + (b[i + 1][n] - b[i][n]) * Math.min(1.35, q);
    }
    return out;
  }
  const painted = new Map(); // finished pictures, only the last few
  function tint(name, k) { // "villa" is the room, "villawall" the wall with the open windows
    const { hue } = lookOf(host, k); const first = plain(k); const path = "world/" + env.theme() + "/"; const image = env.picture(path + name + k); if (!image.complete || !image.naturalWidth) return image;
    if (Object.keys(first).every((part) => hue[part] === first[part])) return image;
    const key = path + name + k + JSON.stringify(hue); if (painted.has(key)) return painted.get(key);
    const mask = env.picture(path + "villamask" + k); if (!mask.complete || !mask.naturalWidth) return image;
    const w = image.naturalWidth; const h = image.naturalHeight; const read = (one) => { const board = document.createElement("canvas"); board.width = w; board.height = h; const pen = board.getContext("2d", { willReadFrequently: true }); pen.drawImage(one, 0, 0); return [board, pen, pen.getImageData(0, 0, w, h)]; };
    const [board, pen, data] = read(image); const [, , which] = read(mask); const d = data.data; const m = which.data; const maps = [ramp(HUES.cloth[k], HUES.cloth[hue.cloth]), ramp(HUES.wall[k], HUES.wall[hue.wall]), ramp(HUES.floor[k], HUES.floor[hue.floor])]; const same = ["cloth", "wall", "floor"].map((part) => hue[part] === first[part]);
    for (let i = 0; i < d.length; i += 4) { const n = m[i] ? 0 : m[i + 1] ? 1 : m[i + 2] ? 2 : -1; if (n < 0 || same[n] || !d[i + 3]) continue; const at = Math.round(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) * 3; d[i] = maps[n][at]; d[i + 1] = maps[n][at + 1]; d[i + 2] = maps[n][at + 2]; }
    pen.putImageData(data, 0, 0); if (painted.size > 5) painted.delete(painted.keys().next().value); painted.set(key, board); return board;
  }
  const isMine = () => here() >= 0 && host === env.id() && env.owns(here());
  function paint(part, n) { const k = here(); if (!isMine() || !HUES[part]?.[n]) return; mine[k].hue[part] = n; keep(k); }
  const hueOf = (part, k = here()) => lookOf(host, k).hue[part];
  return { arrive, save, receive, where, doors, tint, paint, hueOf, isMine, roomOf, here, left(id) { VILLAS.forEach((_, k) => theirs.delete(id + k)); }, to(id) { next = id; }, get host() { return host; }, cloth: () => (here() >= 0 ? HUES.cloth[hueOf("cloth")] : null) };
}
