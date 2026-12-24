// Decorating: what furniture there is, what it costs, and where it fits.
const DECOR = (() => {
  const ROOMS = ["living", "kitchen", "game", "bedroom", "bathroom"];
  const NEW = { // name: [solid width, solid height, what it does]
    rug_berry: [0, 0, ""], rug_teal: [0, 0, ""], rug_coat: [0, 0, ""],
    aquarium: [66, 20, "aquarium"], fireplace: [80, 20, "fireplace"], piano: [80, 22, "piano"], petbed: [40, 14, "petbed"], barrel: [24, 12, ""], tackle: [74, 18, "album"],
  };
  const PRICE = { rug: 30, aquarium: 120, fireplace: 150, piano: 180, petbed: 40, barrel: 15, tackle: 90, plant: 15, lamp: 25, chair: 15, nightstand: 20, coffee_table: 30, table: 40, shelf: 40, speaker: 60, tv: 90, arcade: 120, sofa: 70, bed: 70, bathtub: 80, desk: 60, beanbag: 30 };
  const items = {}; // name: [solid width, solid height, use]
  const start = {}; // each room as it was built
  Object.entries(WORLD.places).forEach(([place, { props }]) => {
    if (!place.includes("_")) return;
    start[place] = props.map((prop) => [...prop]);
    props.forEach(([name, , , w, h, use]) => { items[name] = [w, h, use]; });
  });
  Object.assign(items, NEW);

  const flat = (name) => name.startsWith("rug_");
  const price = (name) => PRICE[name] || PRICE[name.split("_")[0]] || 50;
  const box = ([name, x, y]) => { const [w, h] = items[name]; return [x - w / 2, y - h, w, h]; };
  const crosses = (a, b, gap = 0) => a[0] < b[0] + b[2] + gap && a[0] + a[2] + gap > b[0] && a[1] < b[1] + b[3] + gap && a[1] + a[3] + gap > b[1];

  // Inside the room, clear of the doors, and not on top of anything else.
  function fits(place, item, others) {
    const { w, h, exits } = WORLD.places[place];
    const [wide, deep] = items[item[0]];
    const [, x, y] = item;
    if (x < Math.max(8, wide / 2) || x > w - Math.max(8, wide / 2) || y < (WORLD.places[place].panes ? 236 : 80) + deep || y > h - 8) return false;
    if (flat(item[0])) return true;
    const mine = box(item);
    const doors = exits.map(({ area: [ax, ay, aw, ah], dir: [dx, dy] }) => [ax - (dx > 0 ? 14 : 0), ay - (dy > 0 ? 22 : 0), aw + (dx ? 14 : 0), ah + (dy ? 22 : 0)]);
    return !doors.some((door) => crosses(mine, door)) && !others.some((other) => other !== item && !flat(other[0]) && crosses(mine, box(other), 2));
  }

  // Layouts come from storage and from friends, so every part is checked.
  function clean(decor) {
    if (!decor || typeof decor !== "object") return null;
    const out = {};
    ROOMS.forEach((room) => {
      if (!Array.isArray(decor[room])) return;
      out[room] = decor[room].slice(0, 40).filter((item) => Array.isArray(item) && Object.hasOwn(items, item[0]) && Number.isFinite(item[1]) && Number.isFinite(item[2]))
        .map(([name, x, y]) => [name, Math.round(Math.max(0, Math.min(480, x))), Math.round(Math.max(80, Math.min(288, y)))]);
    });
    return Object.keys(out).length ? out : null;
  }
  // Puts a home's layout into the map. No layout means the home as it was built.
  function apply(hero, decor) {
    ROOMS.forEach((room) => {
      const place = hero + "_" + room;
      WORLD.places[place].props = decor && decor[room] ? decor[room].map(([name, x, y]) => [name, x, y, ...items[name]]) : start[place].map((prop) => [...prop]);
    });
  }
  const layout = (place) => WORLD.places[place].props.map(([name, x, y]) => [name, x, y]);
  // everything the shop sells, new things first
  const sold = [...Object.keys(NEW), ...Object.keys(items).filter((name) => !Object.hasOwn(NEW, name))];
  return { items, sold, flat, price, fits, clean, apply, layout };
})();
