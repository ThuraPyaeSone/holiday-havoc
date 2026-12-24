// The money book: where your coins come from and where they go. It keeps the last seven days, and everything together.
const MONEY = {
  jobs: ["Jobs", "world/normal/dinerhouse"], fish: ["Fishing", "world/normal/fish_sunny"], mobs: ["Monsters and chests", "ui/mob"], boss: ["Bosses", "ui/boss"], hunt: ["Hunting", "world/normal/huntlodge"], arena: ["Arena", "ui/duel"], games: ["Games", "ui/game"], fair: ["Fun fair", "world/normal/carousel"], space: ["Rocket flights", "world/normal/spaceship"], sea: ["Submarine", "world/normal/submarine"], zoo: ["Zoo", "world/normal/zoo_capybara0"], quests: ["Daily gifts", "ui/chest"],
  farm: ["Farm", "world/normal/farmhouse"], crops: ["Crops", "world/normal/cropbarn"], estate: ["Apartments", "world/normal/buildoffice"], park: ["Investment park", "world/normal/park_mill"], research: ["Research", "world/normal/lab_ai"], works: ["Factories", "world/normal/works_gear"], gold: ["Gold and Own Villa", "gold/bar"], bets: ["Horses and stocks", "world/normal/derbyhouse"], casino: ["Casino", "world/normal/casinohouse"], bank: ["Bank", "world/normal/publicbank"], pawn: ["Pawn shop", "world/normal/pawnshop"], dragon: ["Dragon world", "dragon/icon"],
  army: ["Army and islands", "world/normal/barracks"], cafe: ["Cat cafe", "world/normal/cathouse"], shop: ["Shopping", "ui/bag"], food: ["Food and drinks", "ui/eat"], homes: ["Mansions", "world/normal/mansion0"], yacht: ["Yacht", "world/normal/yacht0"], party: ["Parties and pet shows", "ui/ic_balloon"], refine: ["Refining", "ui/forge"], wheel: ["Lucky wheel", "ui/dice"], friends: ["Friends", "ui/visit"], give: ["Donations", "world/normal/giveheart"], other: ["Other", "ui/coin"],
};

// env: store, coins(), play
function makeLedger(env) {
  const $ = (id) => document.getElementById(id);
  const DAY = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const clean = (o) => { const out = {}; if (o && typeof o === "object") Object.keys(MONEY).forEach((k) => { if (Number.isFinite(o[k]) && o[k] > 0) out[k] = o[k]; }); return out; };
  let was = {}; try { was = JSON.parse(env.store("ledger") || "{}") || {}; } catch (e) {}
  const S = { since: typeof was.since === "string" ? was.since.slice(0, 10) : DAY(), all: { in: clean(was.all && was.all.in), out: clean(was.all && was.all.out) }, days: {} };
  Object.keys(was.days || {}).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-7).forEach((d) => { S.days[d] = { in: clean(was.days[d].in), out: clean(was.days[d].out) }; });
  let last = null; let dirty = false; let side = "in"; let span = "day";
  const save = () => { if (dirty) { dirty = false; env.store("ledger", JSON.stringify(S)); } };
  setInterval(save, 8000); addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
  function see(coins, why) { // called after every change
    if (last === null) { last = coins; return; } const n = coins - last; last = coins; if (!n) return; const key = MONEY[why] ? why : "other"; const way = n > 0 ? "in" : "out"; const day = DAY();
    if (!S.days[day]) { S.days[day] = { in: {}, out: {} }; Object.keys(S.days).sort().slice(0, -7).forEach((d) => delete S.days[d]); }
    [S.all, S.days[day]].forEach((o) => { o[way][key] = (o[way][key] || 0) + Math.abs(n); }); dirty = true;
  }
  function sums() {
    const list = span === "all" ? [S.all] : span === "day" ? [S.days[DAY()] || { in: {}, out: {} }] : Object.entries(S.days).filter(([d]) => Date.now() - new Date(d + "T00:00").getTime() < 7 * 864e5).map(([, o]) => o); const add = (way) => list.reduce((o, one) => { Object.entries(one[way]).forEach(([k, n]) => { o[k] = (o[k] || 0) + n; }); return o; }, {});
    return { in: add("in"), out: add("out") };
  }
  const say = (n) => Math.round(n).toLocaleString("en"); const brief = (n) => (Math.abs(n) >= 1e7 ? Math.round(n / 1e5) / 10 + "M" : Math.abs(n) >= 1e6 ? Math.round(n / 1e4) / 100 + "M" : Math.abs(n) >= 1e5 ? Math.round(n / 1000) + "K" : say(n)); const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  function paint() {
    const now = sums(); const got = total(now.in); const gone = total(now.out); const net = got - gone; const most = Math.max(got, gone, 1);
    $("book-in").querySelector("b").textContent = "+" + brief(got); $("book-out").querySelector("b").textContent = "\u2212" + brief(gone); $("book-net").querySelector("b").textContent = (net < 0 ? "\u2212" : "+") + brief(Math.abs(net)); $("book-net").className = net < 0 ? "bad" : "good";
    $("book-in").style.setProperty("--part", got / most * 100 + "%"); $("book-out").style.setProperty("--part", gone / most * 100 + "%");
    [["book-in", "in"], ["book-out", "out"]].forEach(([id, key]) => $(id).setAttribute("aria-pressed", side === key)); document.querySelectorAll("#book-span button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.span === span));
    const rows = Object.entries(now[side]).sort((a, b) => b[1] - a[1]); const top = rows.length ? rows[0][1] : 1; const sum = side === "in" ? got : gone;
    $("book-list").className = side; $("book-list").replaceChildren(...(rows.length ? rows.map(([k, n]) => { const li = document.createElement("li"); const image = document.createElement("img"); image.src = "art/" + MONEY[k][1] + ".png"; image.alt = ""; const name = document.createElement("span"); name.textContent = MONEY[k][0]; const many = document.createElement("b"); many.textContent = brief(n); const bar = document.createElement("i"); bar.style.width = Math.max(2, n / top * 100) + "%"; const part = document.createElement("small"); part.textContent = Math.round(n / sum * 100) + "%"; li.append(image, name, many, bar, part); return li; }) : [Object.assign(document.createElement("li"), { className: "none", textContent: side === "in" ? "Nothing earned yet." : "Nothing spent yet." })]));
    $("book-since").textContent = span === "all" ? "Counted since " + new Date(S.since + "T12:00").toLocaleDateString([], { day: "numeric", month: "long" }) : "";
  }
  const spent = (what) => S.all.out[what] || 0; // since the book began
  $("book-in").addEventListener("click", () => { side = "in"; paint(); env.play("tick", 0.4); }); $("book-out").addEventListener("click", () => { side = "out"; paint(); env.play("tick", 0.4); });
  document.querySelectorAll("#book-span button").forEach((b) => b.addEventListener("click", () => { span = b.dataset.span; paint(); env.play("tick", 0.4); }));
  function tab(which) { $("shop").classList.toggle("book", which !== "shop"); if (which !== "shop") { side = which; paint(); } ["shop", "in", "out"].forEach((k) => $("tab-" + k).setAttribute("aria-pressed", k === which)); }
  ["shop", "in", "out"].forEach((k) => $("tab-" + k).addEventListener("click", () => { tab(k); env.play("tick", 0.4); }));
  return { see, tab, sums, spent, get state() { return S; } };
}
