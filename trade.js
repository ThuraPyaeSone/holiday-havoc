// Gifts and trades between friends in one room.
// What you offer leaves your pockets at once and waits here. It goes to your friend when they
// say yes, and comes back to you when they say no, leave, or don't answer.
const TRADE = {
  goods: [["coin", "coins", 1000000], ["gem", "gems", 10000], ["pearl", "pearls", 10000]], // and the most you can send in one go
  waits: 60, // seconds to answer an offer
  lost: 20, // seconds without any sign: it did not arrive
};

// env: store, tip, play, panel(id), open(), online(), me(), friends() -> [{ id, name, face }], name(id), send(data), have() -> [coins, gems, pearls], add([coins, gems, pearls])
function makeTrade(env) {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls = "", text = "") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const none = [0, 0, 0];
  const some = (list) => list.some((n) => n > 0);
  const clean = (list) => Array.isArray(list) && list.length === 3 && list.every((n, i) => Number.isSafeInteger(n) && n >= 0 && n <= TRADE.goods[i][2]);
  const minus = (list) => list.map((n) => -n);
  const say = (list) => list.map((n, i) => (n ? n.toLocaleString("en") + " " + (n === 1 ? TRADE.goods[i][0] : TRADE.goods[i][1]) : "")).filter(Boolean).join(" and ");
  const enough = (list) => env.have().every((n, i) => n >= list[i]);
  let to = "";
  let mine = null; // my offer: { id, to, give, want, left, off }
  let theirs = []; // offers to me: { id, from, give, want, left }
  let note = null; // a gift that has just arrived
  let shown = "";

  const keep = () => env.store("escrow", mine ? mine.give.join(",") : "");
  { // the page was closed while an offer was open: take it back
    const held = (env.store("escrow") || "").split(",").map(Number);
    if (clean(held) && some(held)) env.add(held);
    keep();
  }
  function back(why) { // my offer is off
    env.add(mine.give);
    mine = null;
    keep();
    if (why) env.tip(why);
    env.play("back", 0.6);
    if (env.open()) show();
  }

  // ---------- sending ----------
  const read = (side) => TRADE.goods.map(([kind, , most]) => Math.min(most, Math.max(0, Math.floor(Number($("trade-" + side + "-" + kind).value)) || 0)));
  function offer() {
    const give = read("give"); const want = read("want");
    if (mine || !env.friends().some((p) => p.id === to) || !(some(give) || some(want))) return;
    if (!enough(give)) { env.tip("You don't have that much."); env.play("nibble"); return; }
    env.add(minus(give));
    mine = { id: Math.floor(Math.random() * 1e9), to, give, want, left: some(want) ? TRADE.waits : TRADE.lost, off: false };
    keep();
    env.send({ k: "trade", a: "offer", to, id: mine.id, give, want });
    env.play("coin");
    wipe();
    show();
  }
  function cancel() { // the friend has the last word, so nothing can be paid twice
    if (!mine || mine.off) return;
    mine.off = true; mine.left = TRADE.lost;
    env.send({ k: "trade", a: "off", to: mine.to, id: mine.id });
    tell();
  }

  // ---------- answering ----------
  function answer(yes) {
    const o = theirs[0];
    if (!o) return;
    if (yes && !enough(o.want)) { env.tip("You need " + say(o.want) + " for this."); env.play("nibble"); return; }
    theirs.shift();
    if (yes) { env.add(o.give.map((n, i) => n - o.want[i])); env.play("win", 0.6); env.tip("Deal! " + (some(o.give) ? "You got " + say(o.give) + "." : "You gave " + say(o.want) + ".")); }
    env.send({ k: "trade", a: yes ? "yes" : "no", to: o.from, id: o.id });
    card();
  }
  function receive(data, from) {
    if (data.to !== env.me() || !Number.isSafeInteger(data.id)) return;
    if (data.a === "offer") {
      if (!clean(data.give) || !clean(data.want) || !(some(data.give) || some(data.want)) || theirs.some((o) => o.from === from)) return;
      if (!some(data.want)) { // a gift needs no answer
        env.add(data.give);
        env.send({ k: "trade", a: "got", to: from, id: data.id });
        note = { from, give: note && note.from === from ? data.give.map((n, i) => n + note.give[i]) : data.give, left: 12 };
        env.play("treasure");
      } else { theirs.push({ id: data.id, from, give: data.give, want: data.want, left: TRADE.waits + 5 }); env.play("chime"); }
      card();
      return;
    }
    if (data.a === "thanks") { env.tip(env.name(from) + " says thank you!"); env.play("chime", 0.6); return; }
    if (data.a === "off") {
      const i = theirs.findIndex((o) => o.id === data.id && o.from === from);
      if (i >= 0) { theirs.splice(i, 1); env.send({ k: "trade", a: "no", to: from, id: data.id }); card(); }
      return;
    }
    if (!mine || mine.id !== data.id || mine.to !== from) return;
    if (data.a === "got" || data.a === "yes") {
      const { want, give } = mine;
      mine = null;
      keep();
      if (data.a === "yes") env.add(want);
      env.tip(data.a === "got" ? env.name(from) + " got your " + say(give) + "." : env.name(from) + " said yes!" + (some(want) ? " You got " + say(want) + "." : ""));
      env.play("win", 0.6);
      if (env.open()) show();
    } else if (data.a === "no") back(mine.off ? "You took your offer back." : env.name(from) + " said no thanks.");
  }

  // ---------- once per frame ----------
  function step(dt) {
    const here = env.friends();
    const can = env.online() && here.length > 0;
    if ($("gift").hidden === can) $("gift").hidden = !can;
    if (mine) {
      mine.left -= dt;
      if (!here.some((p) => p.id === mine.to)) back("Your friend left, so you got everything back.");
      else if (mine.left <= 0) { if (mine.off || !some(mine.want)) back("It did not arrive, so you got everything back."); else cancel(); }
    }
    if (env.open()) {
      const list = here.map((p) => p.id + p.name).join() + Boolean(mine);
      if (list !== shown) show();
    }
    if (note && (note.left -= dt) <= 0) { note = null; card(); }
    const before = theirs.length;
    theirs.forEach((o) => { o.left -= dt; });
    theirs = theirs.filter((o) => { const stay = here.some((p) => p.id === o.from) && o.left > 0; if (!stay && here.some((p) => p.id === o.from)) env.send({ k: "trade", a: "no", to: o.from, id: o.id }); return stay; });
    if (before !== theirs.length) card();
  }

  // ---------- on screen ----------
  function heap(list) { // little pictures with numbers
    const box = el("span", "heap");
    list.forEach((n, i) => { if (n) { const bit = el("b"); bit.append(el("i", "coin " + (i ? TRADE.goods[i][0] : "")), n.toLocaleString("en")); box.append(bit); } });
    if (!some(list)) box.append(el("b", "", "nothing"));
    return box;
  }
  function card() {
    const o = theirs[0];
    const box = $("trade-card");
    box.hidden = !o && !note;
    if (box.hidden) return;
    const words = $("trade-words");
    if (o) {
      const [a, b] = [el("p"), el("p")];
      a.append(some(o.give) ? "You get " : "", some(o.give) ? heap(o.give) : "");
      b.append(some(o.give) ? "for " : "Will you give ", heap(o.want), some(o.give) ? "" : "?");
      words.replaceChildren(el("strong", "", env.name(o.from) + (some(o.give) ? " wants to trade" : " asks you")), ...(some(o.give) ? [a, b] : [b]));
    } else words.replaceChildren(el("strong", "", "A gift from " + env.name(note.from) + "!"), heap(note.give));
    $("trade-yes").textContent = o ? "Yes" : "Thank you!";
    $("trade-no").hidden = !o;
  }
  $("trade-yes").addEventListener("click", () => {
    if (theirs.length) return answer(true);
    if (!note) return;
    env.send({ k: "trade", a: "thanks", to: note.from, id: 0 });
    note = null;
    card();
  });
  $("trade-no").addEventListener("click", () => answer(false));

  function wipe() { ["give", "want"].forEach((side) => TRADE.goods.forEach(([kind]) => { $("trade-" + side + "-" + kind).value = ""; })); }
  function tell() {
    const give = read("give"); const want = read("want"); const have = env.have();
    TRADE.goods.forEach(([kind], i) => { $("trade-give-" + kind).parentNode.classList.toggle("short", give[i] > have[i]); $("trade-give-" + kind).parentNode.querySelector("small").textContent = have[i].toLocaleString("en"); });
    $("trade-send").textContent = !some(want) ? "Send gift" : some(give) ? "Offer trade" : "Ask";
    $("trade-send").disabled = !(some(give) || some(want)) || !enough(give);
    $("trade-form").hidden = Boolean(mine);
    $("trade-wait").hidden = !mine;
    if (mine) {
      $("trade-wait").firstElementChild.textContent = mine.off ? "Taking it back..." : some(mine.want) ? "Waiting for " + env.name(mine.to) + " to answer..." : "Sending your gift...";
      $("trade-cancel").hidden = mine.off || !some(mine.want);
    }
  }
  function show() {
    const list = env.friends();
    shown = list.map((p) => p.id + p.name).join() + Boolean(mine);
    if (!list.some((p) => p.id === to)) to = list.length ? list[0].id : "";
    $("trade-friends").replaceChildren(...list.map((p) => {
      const b = el("button"); b.type = "button"; b.append(p.face, el("span", "", p.name));
      b.setAttribute("aria-pressed", p.id === to);
      b.addEventListener("click", () => { to = p.id; [...$("trade-friends").children].forEach((o) => o.setAttribute("aria-pressed", o === b)); env.play("tick", 0.5); });
      return b;
    }));
    if (!list.length) $("trade-friends").append(el("p", "", "No friends here yet."));
    tell();
    if (!env.open()) env.panel("trade");
  }
  $("trade-form").addEventListener("input", tell);
  $("trade-form").addEventListener("submit", (event) => { event.preventDefault(); offer(); });
  $("trade-cancel").addEventListener("click", cancel);
  $("trade-quick").addEventListener("click", (event) => {
    const n = event.target.closest("button")?.dataset.n;
    if (!n) return;
    const box = $("trade-give-coin");
    box.value = n === "all" ? Math.min(TRADE.goods[0][2], env.have()[0]) : Math.min(TRADE.goods[0][2], env.have()[0], (Math.floor(Number(box.value)) || 0) + Number(n));
    env.play("tick", 0.5);
    tell();
  });
  return { step, receive, show, get mine() { return mine; }, get theirs() { return theirs; } };
}
