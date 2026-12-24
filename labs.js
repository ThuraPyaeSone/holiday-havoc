// Research park: put coins into an idea. It may become something wonderful, or it may just explode a little.
// chance: of each of the three steps. worth: what the idea is worth after each step, times what you put in.
const LABS = {
  ai: { name: "AI lab", chance: [0.8, 0.7, 0.6], worth: [1.3, 1.9, 3.4], colour: "#68bafc",
    wins: [["Nap planner", "It knows when you need a nap before you do."], ["Homework robot brain", "It explains things until you get it."], ["Cat translator", "Mostly they say: more food."], ["Dream recorder", "Watch last night again at breakfast."], ["Kind assistant", "It says please, and means it."]],
    fails: ["It only wants to talk about ducks.", "It asked for a holiday and left.", "It learned everything from one cookbook."] },
  med: { name: "Medicine lab", chance: [0.9, 0.85, 0.8], worth: [1.15, 1.4, 1.85], colour: "#5cd8c8", helps: 3,
    wins: [["Tasty cough syrup", "Children ask for it. That's a new problem."], ["Hiccup stopper", "One drop, no more hic."], ["Kind vaccine", "It doesn't hurt at all."], ["Allergy shield", "Hug every cat you like."], ["Heart helper", "Old hearts beat happily again."]],
    fails: ["It works, but it turns your hair green.", "The pills taste of old socks. Nobody finished them.", "It cures nothing, but it's good for plants."] },
  cancer: { name: "Hope lab: cancer research", chance: [0.7, 0.6, 0.5], worth: [1.5, 2.6, 5.4], colour: "#ccaafa", helps: 10,
    wins: [["Early finder", "A simple test that finds it while it's small."], ["Smart cell helpers", "They teach the body to fight back."], ["Gentle treatment", "It works, and people keep their strength."], ["Tiny delivery boats", "They bring the medicine to exactly the right place."], ["The big breakthrough", "Thousands of people go home healthy."]],
    fails: ["It didn't work this time, but every try teaches us something.", "The numbers weren't good enough. The team starts again tomorrow.", "Not yet. The team hugs, and opens a new notebook."] },
  mutant: { name: "Biomutation greenhouse", chance: [0.75, 0.65, 0.5], worth: [1.4, 2.2, 4.7], colour: "#96e078",
    wins: [["Flutter cat", "It lands on its feet, and on flowers."], ["Mushroom bunny", "It brings its own umbrella."], ["Glow carrot", "You can read by it."], ["Cupcake turtle", "Slow, and delicious-looking. Please don't."], ["Star octopus", "Eight arms, eight wishes."]],
    fails: ["The plant ate the notes.", "It grew legs and walked home.", "Everything smells of banana now."] },
  sun: { name: "Little sun power", chance: [0.6, 0.5, 0.4], worth: [1.75, 3.6, 9], colour: "#ffba5c",
    wins: [["Pocket sun", "It charges your phone for a hundred years."], ["Star kettle", "Tea in no time at all."], ["Clean power plant", "It lights up the whole town for free."], ["Night lamp moon", "It follows you home."], ["Endless battery", "Finally!"]],
    fails: ["It burned very brightly, for one second.", "The little sun wanted to go to bed early.", "Too hot. Even the marshmallows gave up."] },
  robot: { name: "Robot workshop", chance: [0.85, 0.78, 0.7], worth: [1.22, 1.6, 2.45], colour: "#ff96be",
    wins: [["Hug machine", "Soft arms, and it never lets go first."], ["Sock finder", "It found 4,000 lost socks on day one."], ["Pancake robot", "It flips them with style."], ["Robot gardener", "It sings to the tomatoes."], ["Umbrella drone", "It keeps you dry and follows you."]],
    fails: ["It put on a hat and refused to work.", "It built a smaller robot to do its job.", "All the screws were on holiday."] },
};
const LABCOST = [10000, 50000, 250000, 1000000];
const LABTIME = [25, 45, 80, 120]; // seconds for one step
const LABRULE = { back: 0.15, learn: 0.005, mostLearn: 0.05, extra: 0.1, extraCost: 0.1, first: 0.02 };
// Dr. Thimble runs one project after the other for you. Every assistant makes his steps a bit safer and golden results likelier.
const LABTEAM = { hire: 250000, help: [50000, 150000, 400000, 1000000, 2500000], names: ["Pip", "Rosie", "Hopper", "Sunny", "Blue"], safer: 0.01, golden: 0.02, more: 0.04, gold: 2 };
const LABSTEP = ["Idea", "Lab test", "Big trial"];
const MUTANTS = ["catfly", "mushbun", "carrot", "cuptle", "starpus"];

// env: store, tip, play, picture, panel, open(), me, theme(), calm(), coins(), money, xp, online(), send, here(id)
function makeLabs(env) {
  const $ = (id) => document.getElementById(id);
  const KEYS = Object.keys(LABS);
  const props = Object.fromEntries(KEYS.map((key) => [key, WORLD.places.research.props.find((p) => p[5] === "lab_" + key)]));
  const num = (v, most) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
  const any = (a, b) => a + Math.random() * (b - a);
  const say = (n) => Math.round(n).toLocaleString("en");
  const brief = (n) => (n >= 1e6 ? Math.round(n / 1e4) / 100 + "M" : n >= 1e4 ? Math.round(n / 100) / 10 + "K" : say(n));
  let was = {};
  try { was = JSON.parse(env.store("labs") || "{}") || {}; } catch (e) {}
  // run: { size, step, ends, extra, state: "work" | "good" | "won" | "lost", what }
  const goodRun = (r) => (r && Number.isInteger(r.size) && LABCOST[r.size] && [0, 1, 2].includes(r.step) && ["work", "good", "won", "lost"].includes(r.state) ? { size: r.size, step: r.step, ends: num(r.ends, Date.now() + 2e5), extra: r.extra === true, state: r.state, what: Math.floor(num(r.what, 4)), doc: r.doc === true, gold: r.gold === true, kits: Math.floor(num(r.kits, 3)) } : null);
  const S = { put: num(was.put, 1e15), got: num(was.got, 1e15), helped: num(was.helped, 1e12), wins: {}, skill: {}, run: {} };
  KEYS.forEach((k) => { const w = was.wins && was.wins[k]; S.wins[k] = [0, 1, 2, 3, 4].map((i) => Math.floor(num(Array.isArray(w) ? w[i] : 0, 1e6))); S.skill[k] = Math.floor(num(was.skill && was.skill[k], 10)); S.run[k] = goodRun(was.run && was.run[k]); });
  const d0 = was.doc || {}; S.doc = { mine: d0.mine === true, on: d0.on === true && d0.mine === true, lab: LABS[d0.lab] ? d0.lab : "ai", size: LABCOST[d0.size] ? d0.size : 0, bold: d0.bold !== false, help: Math.floor(num(d0.help, LABTEAM.help.length)), put: num(d0.put, 1e15), got: num(d0.got, 1e15), done: Math.floor(num(d0.done, 1e9)) };
  let rest = 0;
  const save = () => env.store("labs", JSON.stringify(S));
  const friends = new Map();
  const found = (k) => S.wins[k].filter((n) => n > 0).length;
  const odds = (k, step, extra, doc = false) => Math.min(0.97, LABS[k].chance[step] + Math.min(LABRULE.mostLearn, S.skill[k] * LABRULE.learn) + (extra ? LABRULE.extra : 0) + (doc ? S.doc.help * LABTEAM.safer : 0) + (env.kits.many(k) > Math.max(0, step - (S.run[k] ? S.run[k].step : 0)) ? env.kits.safer(k) : 0)); // a kit from the factories
  const golden = () => LABTEAM.golden + S.doc.help * LABTEAM.more; // how often his finished work is golden
  const value = (k, r) => Math.round(LABCOST[r.size] * LABS[k].worth[r.step] * (r.gold ? LABTEAM.gold : 1));
  let at = "ai"; let size = 0; let bits = []; let crowd = []; let told = 0; let drawn = 0;

  // ---------- the work goes on wherever you are ----------
  function finish(k) {
    const r = S.run[k]; const luck = odds(k, r.step, r.extra, r.doc); if (env.kits.take(k)) r.kits = (r.kits || 0) + 1;
    if (Math.random() < luck) {
      if (r.step < 2) { r.state = "good"; if (!r.doc) env.tip(LABS[k].name + ": the " + LABSTEP[r.step].toLowerCase() + " worked! Sell it, or go on?"); env.play("chime", r.doc ? 0.3 : 0.7); } else {
        r.state = "won"; const fresh = [0, 1, 2, 3, 4].filter((i) => !S.wins[k][i]); r.what = fresh.length ? fresh[0] : Math.floor(any(0, 5));
        r.gold = Math.random() < (r.doc ? golden() : 0) + (r.kits || 0) * env.kits.golden;
        if (!r.doc) env.tip((r.gold ? "GOLDEN breakthrough, it pays double! " : "Breakthrough! ") + LABS[k].wins[r.what][0] + ". Come to the research park!"); env.play("win", r.doc ? 0.5 : 1);
      }
    } else { r.state = "lost"; r.what = Math.floor(any(0, 3)); if (!r.doc) { env.tip(LABS[k].name + ": it failed. " + LABS[k].fails[r.what]); env.play("lost", 0.8); } }
    if (r.doc) rest = 2.5; save(); if (env.open()) paint();
  }
  // ---------- Dr. Thimble ----------
  function rounds() { // what he does next, wherever you are
    const D = S.doc; const mine = KEYS.find((k) => S.run[k] && S.run[k].doc);
    if (mine) {
      const r = S.run[mine]; if (r.state === "work") return;
      if (r.state === "good" && (D.bold || r.step < 1)) { r.step += 1; r.state = "work"; r.ends = Date.now() + LABTIME[r.size] * 1000; save(); if (env.open()) paint(); return; }
      if (r.state === "lost") { D.got += Math.round(LABCOST[r.size] * LABRULE.back); D.done += 1; return clean(mine); }
      D.got += value(mine, r); D.done += 1; return sell(mine);
    }
    if (!D.on || S.run[D.lab]) return; // he waits until you are done in his lab
    const cost = LABCOST[D.size];
    if (env.coins() < cost || !env.money(-cost)) { D.on = false; save(); env.tip("Dr. Thimble takes a break: there are not enough coins for the next project."); if (env.open()) paint(); return; }
    S.put += cost; D.put += cost; S.run[D.lab] = { size: D.size, step: 0, ends: Date.now() + LABTIME[D.size] * 1000, extra: false, state: "work", what: 0, doc: true, gold: false }; save(); if (env.open()) paint();
  }
  function hire() { if (S.doc.mine) return; if (!env.money(-LABTEAM.hire)) { env.tip("You need " + say(LABTEAM.hire - env.coins()) + " more coins to hire Dr. Thimble."); return env.play("nibble"); } S.doc.mine = true; save(); env.play("win"); env.tip("Dr. Thimble works for you now! Pick a lab and press Start."); paint(); }
  function assist() { const D = S.doc; const cost = LABTEAM.help[D.help]; if (!D.mine || !cost) return; if (!env.money(-cost)) { env.tip("You need " + say(cost - env.coins()) + " more coins for this assistant."); return env.play("nibble"); } const name = LABTEAM.names[D.help]; D.help += 1; save(); env.play("treasure", 0.6); env.tip(name + " joins the team! Better chances and more golden results."); paint(); }
  function begin(k) {
    const cost = LABCOST[size]; if (S.run[k]) return;
    if (!env.money(-cost)) { env.tip("You need " + say(cost - env.coins()) + " more coins for this."); return env.play("nibble"); }
    S.put += cost; S.run[k] = { size, step: 0, ends: Date.now() + LABTIME[size] * 1000, extra: false, state: "work", what: 0 }; save(); env.play("treasure", 0.5); env.xp(20 + size * 40); paint();
  }
  function onward(k) { const r = S.run[k]; if (!r || r.state !== "good") return; r.step += 1; r.state = "work"; r.extra = false; r.ends = Date.now() + LABTIME[r.size] * 1000; save(); env.play("dash", 0.5); paint(); }
  function extra(k) { const r = S.run[k]; if (!r || r.state !== "work" || r.extra) return; const cost = LABCOST[r.size] * LABRULE.extraCost; if (!env.money(-cost)) return env.play("nibble"); S.put += cost; r.extra = true; save(); env.play("chime", 0.5); paint(); }
  function sell(k) { // the idea after a step, or the finished thing
    const r = S.run[k]; if (!r || (r.state !== "good" && r.state !== "won")) return;
    const many = value(k, r); env.money(many); S.got += many; env.play("treasure"); env.xp(Math.round(40 + Math.sqrt(many)));
    if (r.state === "won") {
      const first = !found(k); S.wins[k][r.what] += 1; if (LABS[k].helps) S.helped += Math.round(LABCOST[r.size] / 1000 * LABS[k].helps * any(0.9, 1.2));
      env.tip((r.doc ? "Dr. Thimble: " : "") + (r.gold ? "GOLDEN " : "") + LABS[k].wins[r.what][0] + ": " + say(many) + " coins!" + (first ? " Your first one here: 2% more coins from everything, forever." : k === "mutant" ? " Look who moved into the garden!" : "")); boom(k);
    } else env.tip("Sold for " + say(many) + " coins. " + (r.doc ? "Dr. Thimble starts the next idea." : "Somebody else will go on with it."));
    S.run[k] = null; save(); tell(); paint();
  }
  function clean(k) { const r = S.run[k]; if (!r || r.state !== "lost") return; const back = Math.round(LABCOST[r.size] * LABRULE.back); env.money(back); S.got += back; S.skill[k] = Math.min(10, S.skill[k] + 1); S.run[k] = null; save(); env.play("coin"); paint(); }
  function boom(k) { const [, x, y] = props[k]; if (!env.calm()) for (let i = 0; i < 140; i += 1) bits.push({ x: x + any(-60, 60), y: y - any(60, 180), vx: any(-160, 160), vy: any(-220, 0), life: any(0.6, 1.6), colour: [LABS[k].colour, "#ffd64a", "#fff", "#ff8ad0"][i % 4] }); }

  const tell = () => { if (env.online()) env.send({ k: "lab", pets: S.wins.mutant.map((n) => Math.min(3, n)), run: KEYS.map((k) => (S.run[k] ? 1 : 0)) }); };
  function receive(data, from) { if (Array.isArray(data.pets) && data.pets.length === 5 && data.pets.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) && Array.isArray(data.run) && data.run.length === KEYS.length) friends.set(from, { pets: data.pets, run: data.run.map(Boolean) }); }
  const seen = () => [...friends.entries()].filter(([id]) => env.here(id)).map(([, o]) => o);
  function step(dt) {
    KEYS.forEach((k) => { const r = S.run[k]; if (r && r.state === "work" && Date.now() >= r.ends) finish(k); });
    if (S.doc.mine && (rest -= dt) <= 0) { rest = 1; rounds(); }
    if (env.open()) paintTime();
    if (env.me.place !== "research") { told = 0; bits = []; return; }
    if (env.online() && (told -= dt) <= 0) { told = 5; tell(); }
    const want = MUTANTS.map((_, i) => Math.max(Math.min(3, S.wins.mutant[i]), ...seen().map((o) => o.pets[i])));
    const [px, py, pw, ph] = WORLD.places.research.pen;
    MUTANTS.forEach((kind, i) => { const have = crowd.filter((o) => o.kind === kind); for (let n = have.length; n < want[i]; n += 1) { const x = px + any(20, pw - 20); const y = py + any(10, ph - 10); crowd.push({ kind, x, y, to: [x, y], wait: any(0, 2), face: 1 }); } });
    crowd.forEach((o) => {
      if ((o.wait -= dt) > 0) return; const dx = o.to[0] - o.x; const dy = o.to[1] - o.y; const d = Math.hypot(dx, dy);
      if (d < 4) { o.wait = any(0.6, 3.5); o.to = [px + any(20, pw - 20), py + any(10, ph - 10)]; o.go = false; return; }
      const v = o.kind === "cuptle" ? 16 : 34; o.x += dx / d * v * dt; o.y += dy / d * v * dt; o.go = true; if (Math.abs(dx) > 2) o.face = Math.sign(dx);
    });
    bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 170 * dt; }); bits = bits.filter((p) => p.life > 0);
  }

  // ---------- the window ----------
  function use(k) { at = k; if (S.run[k]) size = S.run[k].size; paint(); env.panel("labs"); }
  const word = (k) => { const r = S.run[k]; return !r ? "Research" : r.state === "work" ? "Look" : r.state === "good" ? "Decide" : r.state === "won" ? "Collect" : "Read"; };
  function button(text, main, go) { const b = document.createElement("button"); if (main) b.className = "main"; b.append(...text); b.addEventListener("click", go); return b; }
  const coin = () => { const i = document.createElement("i"); i.className = "coin"; return i; };
  const span = (text, name = "") => { const el = document.createElement("span"); el.textContent = text; el.className = name; return el; };
  function paint() {
    const board = at === "board"; const team = at === "team"; $("lab-board").hidden = !board; $("lab-run").hidden = board || team; $("lab-team").hidden = !team;
    if (team) return paintTeam();
    if (board) return paintBoard();
    const L = LABS[at]; const r = S.run[at]; const now = r ? r.step : -1;
    $("lab-name").textContent = L.name;
    $("lab-steps").replaceChildren(...LABSTEP.map((name, i) => {
      const li = document.createElement("li"); const p = Math.round(odds(at, i, r && r.step === i && r.extra, r && r.doc) * 100); const past = r && (i < now || (i === now && ["good", "won"].includes(r.state)));
      li.className = past ? "past" : r && i === now ? (r.state === "lost" ? "lost" : "now") : ""; li.style.setProperty("--part", p + "%"); li.style.setProperty("--tint", L.colour);
      const ring = document.createElement("i"); ring.append(span(past ? "\u2713" : r && i === now && r.state === "lost" ? "\u00d7" : p + "%")); li.append(ring, span(name), span("\u00d7" + L.worth[i], "worth")); return li;
    }));
    const cost = LABCOST[r ? r.size : size];
    $("lab-size").hidden = Boolean(r); $("lab-time").hidden = !(r && r.state === "work");
    $("lab-money").textContent = brief(cost); $("lab-prize").textContent = brief(cost * L.worth[2]); $("lab-range").value = size;
    const gone = $("lab-go"); let words = "";
    if (!r) { words = "Sell after any step, or go on to the end. If it fails, you get " + LABRULE.back * 100 + "% back and learn from it."; const b = button([coin(), say(cost)], true, () => begin(at)); b.classList.toggle("poor", env.coins() < cost); b.setAttribute("aria-label", "Invest " + say(cost) + " coins"); gone.replaceChildren(b); }
    else if (r.doc) { words = r.state === "won" && r.gold ? "Golden result! It pays " + LABTEAM.gold + " times as much." : "Dr. Thimble does this one for you" + (S.doc.help ? ", with " + S.doc.help + (S.doc.help > 1 ? " assistants." : " assistant.") : "."); gone.replaceChildren(button(["His team"], true, () => { at = "team"; paint(); })); }
    else if (r.state === "work") { words = r.extra ? "Extra scientists are helping." : "Extra scientists make this step 10% safer."; gone.replaceChildren(...(r.extra ? [] : [button(["+10% ", coin(), brief(cost * LABRULE.extraCost)], true, () => extra(at))])); }
    else if (r.state === "good") { words = "It worked! Sell now, or try the " + LABSTEP[r.step + 1].toLowerCase() + ": " + Math.round(odds(at, r.step + 1) * 100) + "% chance to get " + brief(cost * L.worth[r.step + 1]) + "."; gone.replaceChildren(button(["Sell ", coin(), brief(value(at, r))], false, () => sell(at)), button(["Go on"], true, () => onward(at))); }
    else if (r.state === "won") { words = (r.gold ? "Golden result, it pays double! " : "") + L.wins[r.what][0] + "! " + L.wins[r.what][1]; gone.replaceChildren(button([coin(), "+" + say(value(at, r))], true, () => sell(at))); }
    else { words = L.fails[r.what] + " You get a little back, and your chances in this lab grow a little."; gone.replaceChildren(button([coin(), "+" + say(cost * LABRULE.back)], true, () => clean(at))); }
    const kits = env.kits.many(at); const kit = $("lab-kits"); kit.lastChild.textContent = kits ? "\u00d7" + kits + "  +" + Math.round(env.kits.safer(at) * 100) + "%" : "Get kits"; kit.classList.toggle("none", !kits); kit.title = kits ? "Kits from the factories. Every step uses one: safer, and more golden results" : "The " + env.kits.from(at).toLowerCase() + " makes kits for this lab"; kit.setAttribute("aria-label", kit.title);
    $("lab-say").textContent = words; paintTime(); $("lab-dots").replaceChildren(...L.wins.map((w, i) => { const d = document.createElement("i"); d.className = S.wins[at][i] ? "on" : ""; d.title = S.wins[at][i] ? w[0] : "Not found yet"; return d; }));
    look();
  }
  function paintTeam() {
    const D = S.doc; const r = Object.values(S.run).find((one) => one && one.doc); $("lab-name").textContent = "Dr. Thimble's team";
    $("team-desk").hidden = !D.mine; const go = $("team-go");
    if (!D.mine) { $("team-say").textContent = "I do the research for you, one project after the other, wherever you are. You choose the lab and how much I may use."; const b = button(["Hire ", coin(), say(LABTEAM.hire)], true, hire); b.classList.toggle("poor", env.coins() < LABTEAM.hire); go.replaceChildren(b); return look(); }
    $("team-labs").replaceChildren(...KEYS.map((k) => { const image = document.createElement("img"); image.src = "art/world/normal/lab_" + k + ".png"; image.alt = ""; const b = button([image], false, () => { D.lab = k; save(); env.play("tick", 0.4); paint(); }); b.setAttribute("aria-label", LABS[k].name); b.setAttribute("aria-pressed", D.lab === k); return b; }));
    const cost = LABCOST[D.size]; const last = D.bold ? 2 : 1; let all = 1; for (let i = 0; i <= last; i += 1) all *= odds(D.lab, i, false, true);
    $("team-money").textContent = brief(cost); $("team-prize").textContent = brief(cost * LABS[D.lab].worth[last]); $("team-range").value = D.size;
    $("team-how").replaceChildren(...[[false, "Careful", "sells after 2 steps"], [true, "Bold", "goes to the end"]].map(([bold, name, how]) => { const b = button([span(name), span(how, "small")], false, () => { D.bold = bold; save(); env.play("tick", 0.4); paint(); }); b.setAttribute("aria-pressed", D.bold === bold); return b; }));
    $("team-help").replaceChildren(...LABTEAM.names.map((name, i) => { const has = i < D.help; const image = document.createElement("img"); image.src = "art/lab/help" + i + "0.png"; image.alt = ""; const b = button([image, has ? span(name) : i === D.help ? span("+ " + brief(LABTEAM.help[i])) : span("?")], i === D.help, assist); b.disabled = i !== D.help; b.className = has ? "in" : i === D.help ? "main" : "off"; b.setAttribute("aria-label", has ? name + " works here" : "Hire " + name + " for " + say(LABTEAM.help[i]) + " coins"); return b; }));
    $("team-odds").replaceChildren(...[["Success", Math.round(all * 100) + "%"], ["Golden, pays double", D.bold ? Math.round((golden() + Math.min(3, env.kits.many(D.lab)) * env.kits.golden) * 100) + "%" : "Bold only"], ["Earned for you", (D.got < D.put ? "-" : "+") + brief(Math.abs(D.got - D.put))]].map(([name, much]) => { const p = document.createElement("p"); const b = document.createElement("b"); b.textContent = much; p.append(b, span(name)); return p; }));
    const doing = r ? "I am working on it!" : D.on && S.run[D.lab] ? "I start as soon as your own project here is done." : D.on ? "On my way!" : "Assistants make every step safer and golden results more likely.";
    $("team-say").textContent = D.on || !r ? doing : "I finish this project, then I take a break.";
    go.replaceChildren(button(D.on ? ["Take a break"] : ["Start ", coin(), brief(cost)], !D.on, () => { D.on = !D.on; rest = 0.3; save(); env.play(D.on ? "dash" : "tick", 0.5); paint(); })); look();
  }
  function teamScene(t) {
    const board = $("team-view"); const c = board.getContext("2d"); const w = board.width; const h = board.height; const D = S.doc; const r = Object.values(S.run).find((one) => one && one.doc); const busy = r && r.state === "work"; c.imageSmoothingEnabled = false;
    c.fillStyle = "#33285e"; c.fillRect(0, 0, w, h); c.fillStyle = "#3e3272"; for (let i = 0; i < w; i += 40) for (let j = (i / 40) % 2 * 24; j < h - 36; j += 48) c.fillRect(i, j, 40, 24); c.fillStyle = "#d8def4"; c.fillRect(0, h - 36, w, 36); c.fillStyle = "#b4bee2"; c.fillRect(0, h - 36, w, 3);
    const put = (path, x, y, k) => { const p = env.picture(path); if (p.naturalWidth) c.drawImage(p, Math.round(x - p.naturalWidth * k / 2), Math.round(y - p.naturalHeight * k), p.naturalWidth * k, p.naturalHeight * k); };
    LABTEAM.names.forEach((_, i) => { if (i < D.help) put("lab/help" + i + (Math.floor(t * (busy ? 4 : 1.6) + i * 0.6) % 2), 214 + i * 56, h - 26 + (i % 2) * 14, 1); });
    put("world/normal/labdesk", 160, h - 2, 0.9); put("lab/doc" + (Math.floor(t * (busy ? 4 : 1.6)) % 2), 58, h - 6, 1.35);
    if (busy) { const L = LABS[KEYS.find((k) => S.run[k] === r)]; for (let i = 0; i < 9; i += 1) { const k = (t * 0.6 + i / 9) % 1; c.globalAlpha = 1 - k; c.fillStyle = L.colour; c.beginPath(); c.arc(166 + Math.sin(i * 4 + t) * 16, h - 80 - k * 60, 3 + i % 4, 0, 7); c.fill(); } c.globalAlpha = 1; const part = (r.step + 1 - Math.max(0, r.ends - Date.now()) / 1000 / LABTIME[r.size]) / (D.bold ? 3 : 2); c.fillStyle = "#1e1638"; c.fillRect(110, 12, w - 124, 16); c.fillStyle = "#5ad8a0"; c.fillRect(113, 15, (w - 130) * Math.min(1, part), 10); }
  }
  function paintTime() { const r = S.run[at]; if (r && r.state === "work") { const left = Math.max(0, (r.ends - Date.now()) / 1000); $("lab-bar").style.width = Math.min(100, 100 - left / LABTIME[r.size] * 100) + "%"; $("lab-left").textContent = Math.ceil(left) + " s"; } }
  function paintBoard() {
    $("lab-name").textContent = "Hall of discoveries"; const all = KEYS.reduce((n, k) => n + found(k), 0);
    $("lab-list").replaceChildren(...KEYS.map((k) => { const li = document.createElement("li"); const image = document.createElement("img"); image.src = "art/world/normal/lab_" + k + ".png"; image.alt = ""; const best = S.wins[k].map((n, i) => (n ? LABS[k].wins[i][0] : "")).filter(Boolean); const text = span(best.length ? best.join(", ") : "Nothing yet"); const b = document.createElement("b"); b.textContent = found(k) + "/5"; li.append(image, text, b); li.className = best.length ? "" : "off"; return li; }));
    $("lab-sum").replaceChildren(...[["Invested", brief(S.put)], ["Earned", brief(S.got)], ["People helped", say(S.helped)], ["Found", all + "/30"]].map(([a, b]) => { const p = document.createElement("p"); const s = document.createElement("b"); s.textContent = b; p.append(s, span(a)); return p; }));
    look();
  }
  function look() { if (drawn) return; drawn = requestAnimationFrame(function again(now) { if (!env.open()) { drawn = 0; return; } drawn = requestAnimationFrame(again); scene(now / 1000); }); }
  function scene(now) {
    if (at === "board") return; const t = env.calm() ? 1 : now; if (at === "team") return teamScene(t); const board = $("lab-view"); const c = board.getContext("2d"); const w = board.width; const h = board.height; const L = LABS[at]; const r = S.run[at]; c.imageSmoothingEnabled = false;
    c.fillStyle = "#33285e"; c.fillRect(0, 0, w, h); c.fillStyle = "#3e3272"; for (let i = 0; i < w; i += 40) for (let j = (i / 40) % 2 * 24; j < h - 46; j += 48) c.fillRect(i, j, 40, 24); c.fillStyle = "#d8def4"; c.fillRect(0, h - 46, w, 46); c.fillStyle = "#b4bee2"; for (let i = 0; i < w; i += 48) c.fillRect(i, h - 46, 2, 46); c.fillRect(0, h - 46, w, 3);
    const image = env.picture("world/normal/lab_" + at); if (image.naturalWidth) { const k = 0.8; c.drawImage(image, 20, h - 30 - image.naturalHeight * k, image.naturalWidth * k, image.naturalHeight * k); }
    const busy = r && r.state === "work"; const colour = r && r.state === "lost" ? "#8a8498" : L.colour; const x = w * 0.68; const y = h - 40; const part = !r ? 0.12 : busy ? (r.step + 1 - Math.max(0, r.ends - Date.now()) / 1000 / LABTIME[r.size]) / 3 : (r.step + 1) / 3;
    const g = c.createRadialGradient(x, y - 70, 5, x, y - 70, 120); g.addColorStop(0, colour + "88"); g.addColorStop(1, colour + "00"); c.fillStyle = g; c.fillRect(x - 130, y - 200, 260, 210);
    const tube = (r1) => { c.beginPath(); c.roundRect(x - r1, y - 142 - (r1 - 34), r1 * 2, 142 + (r1 - 34), [r1 * 0.8, r1 * 0.8, 6, 6]); }; c.fillStyle = "#1e1638"; tube(39); c.fill(); c.fillStyle = "#e6eeff"; tube(36); c.fill(); c.save(); tube(32); c.clip(); c.fillStyle = "#4a3f80"; c.fill(); const fill = 142 * Math.max(0.1, part); c.fillStyle = colour; c.fillRect(x - 40, y - fill + Math.sin(t * 2) * 2, 80, fill + 8); c.fillStyle = "rgba(255,255,255,.65)"; for (let i = 0; i < (busy ? 14 : 5); i += 1) { const k = (t * (busy ? 0.7 : 0.25) + i * 0.37) % 1; c.beginPath(); c.arc(x + Math.sin(i * 5 + t) * 24, y - k * fill, 2 + (i % 4), 0, 7); c.fill(); } c.restore(); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x - 25, y - 116, 6, 60); c.fillStyle = "#1e1638"; c.fillRect(x - 48, y - 6, 96, 14); c.fillStyle = "#8f9cce"; c.fillRect(x - 45, y - 3, 90, 8);
    if (r && r.state === "won") { c.save(); c.translate(x, y - 74); c.rotate(Math.sin(t * 2) * 0.12); c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5 - Math.PI / 2; const q = i % 2 ? 11 : 25; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5 - Math.PI / 2; const q = i % 2 ? 8 : 20; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); if (at === "mutant") { const pet = env.picture("lab/" + MUTANTS[r.what] + (Math.floor(t * 3) % 2)); if (pet.naturalWidth) c.drawImage(pet, x + 44, y - 74 - Math.abs(Math.sin(t * 4)) * 10, 88, 88); } for (let i = 0; i < 40; i += 1) { const k = (t * 0.4 + i * 0.17) % 1; c.fillStyle = ["#ffd64a", "#ff8ad0", "#8af0ff", "#fff"][i % 4]; c.fillRect((i * 97) % w, k * h, 4, 6); } }
    if (r && r.state === "lost") for (let i = 0; i < 9; i += 1) { const k = (t * 0.35 + i / 9) % 1; c.globalAlpha = (1 - k) * 0.7; c.fillStyle = i % 2 ? "#8a8498" : "#b4aec4"; c.beginPath(); c.arc(x + Math.sin(i * 3) * 26 + Math.sin(t + i) * 8, y - 120 - k * 80, 9 + k * 16, 0, 7); c.fill(); } c.globalAlpha = 1;
    const team = ["sprout", "luna", "penny", "olli"]; const many = r ? (r.extra ? 4 : 2) : 1; for (let i = 0; i < many; i += 1) { const image1 = env.picture("farm/" + team[i] + (Math.floor(t * (busy ? 5 : 2) + i * 0.7) % 2)); if (!image1.naturalWidth) continue; const go = busy ? Math.sin(t * 0.9 + i * 1.7) * 18 : 0; c.drawImage(image1, [x - 128, x + 52, x - 76, x + 104][i] + go, h - 88 + (i > 1 ? 12 : 0), 76, 86); }
  }

  // ---------- on the map ----------
  function things(list, c, me, t) {
    const D = S.doc; const busy = KEYS.some((k) => S.run[k] && S.run[k].doc && S.run[k].state === "work"); const stand = (name, x, y, i) => list.push({ y, draw() { const p = env.picture("lab/" + name + (Math.floor(t * (busy ? 4 : 1.6) + i * 0.6) % 2)); if (!p.naturalWidth) return; c.fillStyle = "rgba(40,24,70,.25)"; c.beginPath(); c.ellipse(x, y, 18, 5, 0, 0, 7); c.fill(); c.drawImage(p, x - 36, y - 84); } });
    stand("doc", 738, 516, 0); for (let i = 0; i < D.help; i += 1) stand("help" + i, [528, 474, 420, 502, 446][i], [512, 500, 512, 552, 546][i], i + 1);
    crowd.forEach((o) => list.push({ y: o.y, draw() { const image = env.picture("lab/" + o.kind + (o.go || o.kind === "catfly" ? Math.floor(t * 6) % 2 : Math.floor(t * 1.6) % 2)); if (!image.naturalWidth) return; const up = o.kind === "catfly" ? 16 + Math.sin(t * 3) * 5 : o.kind === "mushbun" && o.go ? Math.abs(Math.sin(t * 7)) * 8 : 0; c.fillStyle = "rgba(40,24,70,.25)"; c.beginPath(); c.ellipse(o.x, o.y, 15, 5, 0, 0, 7); c.fill(); if (o.kind === "carrot") { c.fillStyle = "rgba(255,190,90,.25)"; c.beginPath(); c.arc(o.x, o.y - 26, 34 + Math.sin(t * 3) * 3, 0, 7); c.fill(); } c.save(); c.translate(Math.round(o.x), Math.round(o.y - up)); c.scale(o.face, 1); c.drawImage(image, -33, -62); c.restore(); } })); }
  function over(c, t) {
    const theirs = seen();
    KEYS.forEach((k, n) => {
      const r = S.run[k]; const [name, x, y] = props[k]; const high = (WORLD.art[env.theme()][name] || [0, 180])[1]; const busy = (r && r.state === "work") || theirs.some((o) => o.run[n]);
      if (busy) for (let i = 0; i < 7; i += 1) { const q = (t * 0.6 + i / 7) % 1; c.globalAlpha = 1 - q; c.fillStyle = LABS[k].colour; c.beginPath(); c.arc(x + Math.sin(i * 4 + t) * 36, y - high - q * 46, 3 + (i % 3) * 2, 0, 7); c.fill(); } c.globalAlpha = 1;
      if (found(k)) { for (let i = 0; i < found(k); i += 1) { const a = t * 0.8 + i * 1.257; c.fillStyle = "#ffd64a"; c.fillRect(Math.round(x + Math.cos(a) * 96) - 2, Math.round(y - high * 0.6 + Math.sin(a) * 20) - 2, 5, 5); } }
      if (!r) return; const top = y - high - 26 + Math.sin(t * 3) * 3;
      if (r.state === "work") { const part = Math.min(1, 1 - (r.ends - Date.now()) / 1000 / LABTIME[r.size]); c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - 40, top - 6, 80, 14, 6); c.fill(); c.fillStyle = "#fff4d8"; c.fillRect(x - 37, top - 3, 74, 8); c.fillStyle = LABS[k].colour; c.fillRect(x - 37, top - 3, 74 * part, 8); return; }
      c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, top, 16, 0, 7); c.moveTo(x - 7, top + 12); c.lineTo(x + 7, top + 12); c.lineTo(x, top + 23); c.fill(); c.fillStyle = { good: "#ffd64a", won: "#8af07a", lost: "#c8c0d4" }[r.state]; c.beginPath(); c.arc(x, top, 13, 0, 7); c.fill(); c.fillStyle = "#2d1b3e"; c.font = "20px Havoc, monospace"; c.textAlign = "center"; c.fillText({ good: "?", won: "!", lost: "\u00d7" }[r.state], x, top + 7);
    });
    bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 3); c.fillStyle = p.colour; c.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); }); c.globalAlpha = 1;
  }
  $("lab-kits").addEventListener("click", () => { if (env.kits.many(at)) return env.tip($("lab-kits").title + "."); env.toFactory(); });
  $("team-range").addEventListener("input", () => { S.doc.size = Math.max(0, Math.min(3, Number($("team-range").value) || 0)); save(); env.play("tick", 0.3); paint(); });
  $("lab-range").addEventListener("input", () => { size = Math.max(0, Math.min(3, Number($("lab-range").value) || 0)); env.play("tick", 0.3); paint(); });
  return { step, use, word, things, over, receive, board: () => { at = "board"; paint(); env.panel("labs"); }, team: () => { at = "team"; paint(); env.panel("labs"); }, get more() { return KEYS.filter((k) => found(k)).length * LABRULE.first; }, get state() { return S; }, odds, left: (id) => friends.delete(id) };
}
