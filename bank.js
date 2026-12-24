// Golden avenue: a public and a private bank with savings and loans, and the pawn shop.
const BANKS = { // rate and loan: interest for one game day. most: the savings that earn interest
  pub: { name: "Public bank", rate: 0.02, most: () => 100000, loan: 0.03, lends: (level) => 1000 + level * 300, art: "publicbank" },
  priv: { name: "Private bank", rate: 0.03, most: (level) => 1000000 + level * 50000, loan: 0.05, lends: (level) => 5000 + level * 1500, art: "privatebank", level: 5, least: 2000 },
};
const LOAN = { days: 20, away: 20 }; // game days until a loan must be paid, and the most days that count while you are away
const AWAY = { part: 0.5, days: 360 }; // savings also grow while the game is closed: half the interest, for up to 24 hours

function makeBank(env) {
  const $ = (id) => document.getElementById(id);
  const num = (n) => Math.round(n).toLocaleString("en");
  const whole = (v) => (Number.isFinite(v) && v > 0 ? Math.min(v, 1e9) : 0);
  const today = () => Math.floor(Date.now() / SKY.DAY);
  let was = {};
  try { was = JSON.parse(env.store("bank") || "{}") || {}; } catch (e) {}
  const S = Object.fromEntries(Object.keys(BANKS).map((k) => { const o = was[k] || {}; return [k, { in: whole(o.in), owe: whole(o.owe), base: whole(o.base), left: Math.min(LOAN.days, whole(o.left)) }]; }));
  let day = whole(was.day) || today();
  let on = "pub"; let many = 100; let wait = 0;
  const save = () => env.store("bank", JSON.stringify({ ...S, day }));
  const limit = (k) => Math.max(0, Math.floor(BANKS[k].lends(env.level()) - S[k].owe));
  const most = (k) => BANKS[k].most(env.level()); const daily = (k) => Math.min(S[k].in, most(k)) * BANKS[k].rate;
  function pass() { // the interest of every day that went by
    const all = today() - day; const gone = Math.min(LOAN.away, all);
    if (!all) return;
    day = today();
    let won = 0;
    for (let i = 0; i < Math.min(AWAY.days, all); i += 1) Object.keys(BANKS).forEach((k) => { const plus = daily(k) * (i ? AWAY.part : 1); S[k].in += plus; won += plus; });
    for (let i = 0; i < gone; i += 1) Object.entries(BANKS).forEach(([k, bank]) => {
      const o = S[k];
      if (!o.owe) return;
      o.owe = Math.min(o.base * 2, o.owe + o.base * bank.loan);
      o.left -= 1;
      if (o.left > 0) return;
      const saved = Math.min(o.in, o.owe); o.in -= saved; o.owe -= saved; // time is up: the bank takes it back
      const cash = Math.min(env.coins(), Math.ceil(o.owe));
      if (cash > 0 && env.money(-cash)) o.owe = Math.max(0, o.owe - cash);
      if (saved || cash) env.tip(bank.name + ": your loan was due. We took " + num(saved + cash) + " coins.");
      if (o.owe < 1) o.owe = o.base = 0; else o.left = 1;
    });
    save();
    if (won >= 1 && all > 1) { env.tip("While you were away your bank made +" + num(won) + " coins!"); env.play("coin", 0.8); }
    if (env.open()) paint();
  }
  function step(dt) { if ((wait -= dt) <= 0) { wait = 2; pass(); } }
  function paint() {
    const bank = BANKS[on]; const o = S[on];
    $("bank-name").textContent = bank.name;
    $("bank-pic").src = "art/world/normal/" + bank.art + ".png";
    $("bank-coins").lastChild.textContent = num(env.coins());
    $("bank-in").textContent = num(Math.floor(o.in));
    $("bank-rate").replaceChildren(...[["season_summer", o.in >= 1 ? "+" + num(daily(on)) : "+" + bank.rate * 100 + "%", "4 min"], ["ic_stars", o.in >= 1 ? "+" + num(daily(on) * AWAY.part * 15) : "+" + bank.rate * 100 * AWAY.part + "%", o.in >= 1 ? "1 h away" : "away"], ["ic_hold", "max " + num(most(on)), ""]].map(([icon, n, what]) => { const span = document.createElement("span"); const img = document.createElement("img"); img.src = "art/ui/" + icon + ".png"; img.alt = ""; const big = document.createElement("b"); big.textContent = n; span.append(img, big, what && "/ " + what); return span; }));
    $("bank-owe").textContent = o.owe ? "\u2212" + num(Math.ceil(o.owe)) : "0";
    $("bank-terms").textContent = o.owe ? "Pay back within " + o.left + " game days. +" + Math.round(bank.loan * 100) + "% a day" : "You can borrow " + num(limit(on)) + ". +" + Math.round(bank.loan * 100) + "% a day";
    $("bank-many").replaceChildren(...[100, 1000, 10000, "all"].map((n) => { const b = document.createElement("button"); b.textContent = n === "all" ? "All" : num(n); b.setAttribute("aria-pressed", n === many); b.addEventListener("click", () => { many = n; env.play("tick", 0.4); paint(); }); return b; }));
    $("bank-put").disabled = size(env.coins()) < 1; $("bank-take").disabled = o.in < 1; $("bank-borrow").disabled = limit(on) < 1; $("bank-pay").disabled = !o.owe || env.coins() < 1;
  }
  const size = (most) => Math.floor(many === "all" ? most : Math.min(many, most));
  function act(what) {
    pass();
    const o = S[on]; const bank = BANKS[on];
    if (what === "put") {
      const n = size(env.coins());
      if (o.in + n < (bank.least || 0)) { env.tip("The private bank starts at " + num(bank.least) + " coins."); return env.play("nibble"); }
      if (n < 1 || !env.money(-n)) return; o.in += n; env.play("coin", 1);
    } else if (what === "take") { const n = size(Math.floor(o.in)); if (n < 1) return; o.in -= n; if (o.in < 1) o.in = 0; env.money(n); env.play("coin", 1); }
    else if (what === "borrow") { const n = size(limit(on)); if (n < 1) return; if (!o.owe) { o.base = 0; o.left = LOAN.days; } o.owe += n; o.base += n; env.money(n); env.play("treasure", 0.6); }
    else { const due = Math.ceil(o.owe); const n = size(Math.min(due, env.coins())); if (n < 1 || !env.money(-n)) return; if (n >= due) { o.owe = o.base = 0; env.tip("All paid back. Thank you!"); env.play("win", 0.6); } else { o.base = Math.max(1, o.base * (1 - n / o.owe)); o.owe -= n; env.play("tick", 0.6); } }
    save(); paint();
  }
  ["put", "take", "borrow", "pay"].forEach((what) => $("bank-" + what).addEventListener("click", () => act(what)));
  function show(which) {
    pass();
    const bank = BANKS[which];
    if (bank.level && env.level() < bank.level && !S[which].in && !S[which].owe) { env.play("nibble"); return env.tip("The private bank is for members from level " + bank.level + ". Try the public bank."); }
    on = which; paint(); env.panel("bank");
  }
  return { show, step, act, set many(n) { many = n; }, get state() { return S; }, pass, get day() { return day; }, set day(v) { day = v; } };
}

// The pawn shop: most of the price now, and you can get it back for a little more.
function makePawn(env) {
  const WORTH = { crown: 900, coin: 1, gem: 25, pearl: 25, ruby: 60, amber: 60, jade: 60, sapphire: 80, amethyst: 80, prism: 240 };
  const PART = 0.85; // of what it is worth
  const FEE = 1.05;
  let was = {};
  try { was = JSON.parse(env.store("pawn") || "{}") || {}; } catch (e) {}
  const away = {};
  Object.entries(was).forEach(([key, n]) => { if (env.shopOf(key) && Number.isFinite(n) && n > 0 && !env.owned.has(key)) away[key] = Math.floor(n); });
  const value = (key) => Math.max(5, Math.round(env.costs(env.shopOf(key), key).reduce((sum, [what, many]) => sum + many * (WORTH[what] || 10), 0) * PART));
  const wares = () => [...new Set([...Object.keys(away), ...env.owned])].filter((key) => { const kind = env.shopOf(key); return kind && kind !== "trophies" && env.SHOPS[kind].goods[key].price; });
  const nameOf = (key) => env.SHOPS[env.shopOf(key)].goods[key].name;
  const shops = {
    pawn: { name: "Pawn shop", get goods() { return Object.fromEntries(wares().map((key) => [key, env.owned.has(key) ? { name: nameOf(key), gives: value(key) } : { name: nameOf(key), price: Math.ceil(away[key] * FEE) }])); },
      noteOf: (key) => (env.owned.has(key) ? "You get the coins now. Get it back whenever you like." : "We kept it safe for you. Get it back!"),
      buy(key) {
        if (env.owned.has(key)) { const n = value(key); env.off(key); env.owned.delete(key); away[key] = n; env.money(n); env.play("coin", 1); env.tip(nameOf(key) + " is at the pawn shop now."); } else { env.owned.add(key); delete away[key]; env.play("win", 0.7); env.tip("Welcome back, " + nameOf(key) + "!"); }
        env.keep(); env.store("pawn", JSON.stringify(away));
      } },
  };
  return { shops, away, value, show() { if (!wares().length) { env.play("nibble"); return env.tip("You have nothing to pawn yet. Buy a pet, a car or some clothes first."); } env.shop("pawn"); } };
}
