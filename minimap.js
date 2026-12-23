// The small map in the corner: the place you are in, you, your friends, the boss, monsters and doors.
// Friends somewhere else are listed below it; tap one to go there.
// env: picture() of this map, place() -> { w, h, exits }, me, friends() -> [{ id, name, place, x, y, colour, face, where }],
//      foes() -> [[x, y]], boss() -> [x, y] or null, go(friend), open(), show(), store, calm()
function makeMinimap(env) {
  const $ = (id) => document.getElementById(id);
  const box = $("minimap"); const board = $("mini-view"); const list = $("mini-friends");
  const c = board.getContext("2d");
  let on = env.store("minimap") !== "0"; let wait = 0; let clock = 0; let listed = "";
  function toggle() { on = !on; env.store("minimap", on ? 1 : 0); wait = 0; button(); return on; }
  function button() { $("mini-switch").setAttribute("aria-checked", on); $("mini-switch").classList.toggle("on", on); }
  function dot(x, y, r, colour, ring = "#2d1b3e") { c.fillStyle = ring; c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.fill(); c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function step(dt) {
    clock += dt; wait -= dt;
    const show = on && env.show();
    if (box.hidden === show) box.hidden = !show;
    if (!show || wait > 0) return;
    wait = 0.09;
    const place = env.place(); const image = env.picture(); const { me } = env;
    const tall = box.clientWidth < 110 ? 84 : 112; const W = board.width = box.clientWidth * 2 || 280; const H = board.height = tall * 2;
    // the whole map if it is small, and else the part around you
    const k = Math.max(Math.min(W / place.w, H / place.h), W / 1150); const seenW = W / k; const seenH = H / k;
    const part = (size, seen, at) => (size <= seen ? (size - seen) / 2 : Math.max(0, Math.min(size - seen, at - seen / 2)));
    const ox = part(place.w, seenW, me.x); const oy = part(place.h, seenH, me.y);
    const at = (x, y) => [(x - ox) * k, (y - oy) * k];
    c.fillStyle = "#1c1430"; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = true;
    if (image && (image.naturalWidth || image.width)) c.drawImage(image, ...at(0, 0), place.w * k, place.h * k);
    place.props.forEach(([name, x, y, , , kind]) => { if (!kind || ["bush", "bench", "crystal"].includes(kind)) return; const [px, py] = at(x, y - 14); c.fillStyle = "#2d1b3e"; c.fillRect(px - 5, py - 5, 10, 10); c.fillStyle = "#fff4d8"; c.fillRect(px - 3, py - 3, 6, 6); });
    place.exits.forEach(({ area: [x, y, w, h] }) => { const [px, py] = at(x + w / 2, y + h / 2); c.fillStyle = "#2d1b3e"; c.fillRect(px - 8, py - 8, 16, 16); c.fillStyle = "#6ee0ff"; c.fillRect(px - 5, py - 5, 10, 10); });
    env.foes().forEach(([x, y]) => dot(...at(x, y), 3, "#ff5e5e"));
    const boss = env.boss(); if (boss) { const [x, y] = at(...boss); dot(x, y, 9 + Math.sin(clock * 6) * 2, "#ff3a5a"); c.fillStyle = "#fff"; c.fillRect(x - 5, y - 3, 3, 4); c.fillRect(x + 2, y - 3, 3, 4); }
    const friends = env.friends();
    friends.filter((f) => f.here).forEach((f) => { let [x, y] = at(f.x, f.y - 10); const out = x < 12 || y < 12 || x > W - 12 || y > H - 12; x = Math.max(12, Math.min(W - 12, x)); y = Math.max(12, Math.min(H - 12, y)); dot(x, y, 10, f.colour, out ? "#ffd64a" : "#2d1b3e"); c.drawImage(f.face, x - 10, y - 11, 20, 20); });
    { const [x, y] = at(me.x, me.y - 10); const r = 14 + (clock * 16) % 14; c.strokeStyle = `rgba(255,255,255,${1 - (r - 14) / 14})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); dot(x, y, 7, "#ffd64a", "#fff"); }
    const text = JSON.stringify(friends.map((f) => [f.id, f.name, f.where, f.here]));
    if (text === listed) return;
    listed = text;
    list.replaceChildren(...friends.map((f) => {
      const b = document.createElement("button"); const face = document.createElement("canvas"); const words = document.createElement("span"); const small = document.createElement("small");
      face.width = face.height = 40; face.getContext("2d").drawImage(f.face, 0, 0, 40, 40); face.style.background = f.colour;
      words.textContent = f.name; small.textContent = f.here ? "is here" : f.where; words.append(small); b.append(face, words); b.setAttribute("aria-label", f.here ? f.name + " is here" : "Go to " + f.name + ": " + f.where);
      b.addEventListener("click", () => env.go(f.id)); return b;
    }));
  }
  board.addEventListener("click", () => env.open());
  $("mini-switch").addEventListener("click", toggle);
  button();
  return { step, toggle, get on() { return on; } };
}
