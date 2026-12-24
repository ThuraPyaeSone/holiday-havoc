// Goals for all friends together. Everybody's part counts, also when you play on different days:
// the parts are passed on when you meet in a room. A new week begins every Monday.
const GOALS = {
  kinds: { fish: ["world/normal/fish_sunny", 100, "Fish caught"], mobs: ["ui/mob", 150, "Monsters beaten"], dig: ["ui/chest_gold", 10, "Island treasures"], guest: ["ui/ic_balloon", 25, "Happy party guests"], show: ["ui/ic_paw", 6, "Pet shows"], chest: ["ui/chest", 40, "Chests opened"] },
  weeks: [["fish", "guest", "mobs"], ["dig", "chest", "fish"], ["show", "mobs", "dig"], ["guest", "chest", "fish"], ["mobs", "dig", "guest"], ["show", "fish", "chest"]],
  prize: { coins: 500000, gems: 50, pearls: 25 }, // twice as much when at least two friends helped
};

// env: store, tip, play, panel(id), open(), online(), send, me() -> { name, hero }, prize(coins, gems, pearls), hero names are checked with heroes
function makeGoals(env) {
  const $ = (id) => document.getElementById(id); const weekNow = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  let uid = env.store("uid"); if (!/^[a-z0-9]{8,24}$/.test(uid || "")) { uid = (Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10)).padEnd(10, "x"); env.store("uid", uid); }
  let S = null; let dirty = false; let tellAt = 3; let told = new Set();
  const fresh = () => ({ week: weekNow(), who: {}, got: false });
  function clean(o) { return { name: String(o?.name || "").slice(0, 16), hero: Object.hasOwn(env.heroes, o?.hero) ? o.hero : "pip", n: [0, 1, 2].map((i) => Math.max(0, Math.min(9999, Math.floor(Number(o?.n?.[i])) || 0))) }; }
  try { const was = JSON.parse(env.store("goals") || "null"); if (was && was.week === weekNow()) { S = fresh(); S.got = was.got === true; Object.entries(was.who || {}).slice(0, 12).forEach(([id, o]) => { if (/^[a-z0-9]{8,24}$/.test(id)) S.who[id] = clean(o); }); } } catch (e) {}
  S = S || fresh();
  const list = () => GOALS.weeks[S.week % GOALS.weeks.length]; const total = (i) => Object.values(S.who).reduce((a, o) => a + o.n[i], 0); const most = (i) => GOALS.kinds[list()[i]][1]; const done = (i) => total(i) >= most(i);
  const mine = () => { const o = env.me(); S.who[uid] = { ...(S.who[uid] || { n: [0, 0, 0] }), name: o.name, hero: o.hero }; return S.who[uid]; };
  const ready = () => !S.got && [0, 1, 2].every(done) && Boolean(S.who[uid]?.n.some(Boolean)); const helpers = () => Object.values(S.who).filter((o) => o.n.some(Boolean)).length;
  const keep = () => { dirty = false; env.store("goals", JSON.stringify(S)); };
  function turn() { if (S.week !== weekNow()) { S = fresh(); told = new Set(); keep(); if (env.open()) show(); } }
  function news(before) { [0, 1, 2].forEach((i) => { if (!before[i] && done(i) && !told.has(i)) { told.add(i); env.play("fanfare", 0.5); env.tip(ready() ? "All goals done! Your prize waits at the goal board." : "Goal done: " + GOALS.kinds[list()[i]][2].toLowerCase() + "!"); } }); }
  function add(kind, many = 1) { turn(); const i = list().indexOf(kind); if (i < 0 || !(many > 0)) return; const before = [0, 1, 2].map(done); mine().n[i] += many; dirty = true; news(before); if (env.open()) show(); }
  function tell() { turn(); if (!env.online()) return; const o = mine(); env.send({ k: "goal", week: S.week, uid, name: o.name, hero: o.hero, n: o.n }); }
  function receive(data) { turn(); if (data.week !== S.week || !/^[a-z0-9]{8,24}$/.test(data.uid || "") || data.uid === uid) return; if (!S.who[data.uid] && Object.keys(S.who).length >= 12) return; const o = clean(data); const old = S.who[data.uid]; const before = [0, 1, 2].map(done); if (old) o.n = o.n.map((v, i) => Math.max(v, old.n[i])); if (JSON.stringify(old) === JSON.stringify(o)) return; S.who[data.uid] = o; dirty = true; news(before); if (env.open()) show(); }
  function step(dt) { if ((tellAt -= dt) > 0) return; tellAt = 12; tell(); if (dirty) keep(); }
  addEventListener("pagehide", () => { if (dirty) keep(); });
  function claim() { if (!ready()) return; S.got = true; keep(); const k = helpers() > 1 ? 2 : 1; const { coins, gems, pearls } = GOALS.prize; env.prize(coins * k, gems * k, pearls * k); env.play("treasure"); env.play("win", 0.6); show(); }
  const pic = (src, alt = "") => { const i = document.createElement("img"); i.src = "art/" + src + ".png"; i.alt = alt; return i; }; const COLOURS = ["#ff7a9a", "#5cc8f0", "#ffd64a", "#8ad86a", "#b48af0", "#ff9a4a"];
  function show() {
    turn(); mine(); const people = Object.entries(S.who).sort((a, b) => (a[0] === uid ? -1 : b[0] === uid ? 1 : a[0] < b[0] ? -1 : 1));
    $("goals-list").replaceChildren(...list().map((kind, i) => { const [icon, need, name] = GOALS.kinds[kind]; const li = document.createElement("li"); li.title = name; if (done(i)) li.className = "done"; const bar = document.createElement("div"); bar.className = "bar"; let left = need; people.forEach(([, o], n) => { const part = Math.min(left, o.n[i]); left -= part; if (!part) return; const s = document.createElement("i"); s.style.width = part / need * 100 + "%"; s.style.background = COLOURS[n % COLOURS.length]; bar.append(s); }); const b = document.createElement("b"); b.textContent = Math.min(need, total(i)) + "/" + need; li.append(pic(icon, name), bar, b); return li; }));
    $("goals-who").replaceChildren(...people.map(([, o], n) => { const s = document.createElement("span"); const dot = document.createElement("i"); dot.style.background = COLOURS[n % COLOURS.length]; s.append(dot, o.name || env.heroes[o.hero].name); return s; }));
    const k = helpers() > 1 ? 2 : 1; const { coins, gems, pearls } = GOALS.prize; const bit = (cls, n) => { const s = document.createElement("span"); const i = document.createElement("i"); i.className = "coin " + cls; s.append(i, amountShort(n * k)); return s; };
    $("goals-prize").replaceChildren(pic(S.got ? "ui/chest_gold_open" : "ui/chest_gold"), bit("", coins), bit("gem", gems), bit("pearl", pearls)); $("goals-prize").disabled = !ready(); $("goals-prize").classList.toggle("ready", ready()); $("goals-prize").setAttribute("aria-label", S.got ? "Prize taken" : ready() ? "Take the prize" : "The prize when all three goals are done");
    const end = (S.week + 1) * 7 - 3 - Date.now() / 864e5; $("goals-left").textContent = end > 1 ? Math.floor(end) + (Math.floor(end) === 1 ? " day left" : " days left") : Math.max(1, Math.floor(end * 24)) + " h left";
  }
  $("goals-prize").addEventListener("click", claim);
  function over(c, x, y, t) { if (!ready()) return; const k = Math.sin(t * 5) * 3; c.font = "24px Havoc, sans-serif"; c.textAlign = "center"; c.lineWidth = 5; c.strokeStyle = "#2d1b3e"; c.strokeText("!", x, y - 104 + k); c.fillStyle = "#ffd64a"; c.fillText("!", x, y - 104 + k); }
  return { add, receive, step, tell, over, claim, open() { show(); env.panel("goals"); }, get state() { return S; }, get ready() { return ready(); }, list, uid };
}
