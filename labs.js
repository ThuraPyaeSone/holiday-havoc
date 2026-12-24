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
  space: { name: "Space lab", chance: [0.65, 0.6, 0.55], worth: [1.6, 2.8, 5.4], colour: "#b49cff",
    wins: [["Moon garden", "The first tomatoes that jump."], ["Paper rocket", "Light, cheap, and it really flies."], ["Star phone", "Call anybody, on any planet."], ["Comet sled", "Mind the tail."], ["Holiday planet", "It's always Saturday there."]],
    fails: ["The rocket flew to the wrong town.", "The moon said: not today.", "Somebody packed sandwiches instead of fuel."] },
  sky: { name: "Weather lab", chance: [0.85, 0.75, 0.62], worth: [1.25, 1.75, 3], colour: "#7ad8f0",
    wins: [["Cloud on a string", "Shade wherever you go."], ["Rainbow maker", "Seven colours, one button."], ["Warm snow", "Snowballs without cold hands."], ["Wind in a jar", "Open it on a hot day."], ["Sunday sunshine", "It works every weekend."]],
    fails: ["It rained, but only indoors.", "The cloud followed somebody home.", "All the umbrellas flew away."] },
};
const LABCOST = [10000, 50000, 250000, 1000000];
const LABTIME = [25, 45, 80, 120]; // seconds for one step
const LABRULE = { hot: 1.4, hotDays: 2, away: 1800, back: 0.15, learn: 0.005, mostLearn: 0.05, extra: 0.1, extraCost: 0.1, first: 0.02 };
// Dr. Thimble runs one project after the other for you. Every assistant makes his steps a bit safer and golden results likelier.
const LABTEAM = { hire: 250000, help: [50000, 150000, 400000, 1000000, 2500000], names: ["Pip", "Rosie", "Hopper", "Sunny", "Blue"], safer: 0.01, golden: 0.02, more: 0.04, gold: 2,
  lead: ["doc", "docb", "docc"], title: ["Dr. Thimble", "Dr. Minty", "Dr. Marmalade"], leadCost: [10000000, 40000000] }; // two more teams, each in a lab of its own
// The idea tree: finished projects give bright ideas, and those buy lasting upgrades. each: what one level adds.
const LABTREE = { fast: { icon: "ic_fast", each: 0.06, name: "Faster steps" }, safe: { icon: "ic_shield", each: 0.01, name: "Safer steps" }, gold: { icon: "ic_gold", each: 0.02, name: "More golden results" }, back: { icon: "ic_again", each: 0.05, name: "More coins back when it fails" } };
const LABTREECOST = [5, 10, 20, 35, 60];
const LABDESK = [[738, 516], [780, 566], [690, 572]]; // where the teams wait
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
  const goodRun = (r) => (r && Number.isInteger(r.size) && LABCOST[r.size] && [0, 1, 2].includes(r.step) && ["work", "good", "won", "lost"].includes(r.state) ? { size: r.size, step: r.step, ends: num(r.ends, Date.now() + 2e5), extra: r.extra === true, state: r.state, what: Math.floor(num(r.what, 4)), doc: r.doc === true ? 1 : [1, 2, 3].includes(r.doc) ? r.doc : 0, hot: r.hot === true, gold: r.gold === true, kits: Math.floor(num(r.kits, 3)) } : null);
  const S = { put: num(was.put, 1e15), got: num(was.got, 1e15), helped: num(was.helped, 1e12), wins: {}, skill: {}, run: {}, at: Math.min(num(was.at, 1e14), Date.now()), bulbs: Math.floor(num(was.bulbs, 1e6)), tree: {} };
  Object.keys(LABTREE).forEach((k) => { S.tree[k] = Math.floor(num(was.tree && was.tree[k], LABTREECOST.length)); });
  KEYS.forEach((k) => { const w = was.wins && was.wins[k]; S.wins[k] = [0, 1, 2, 3, 4].map((i) => Math.floor(num(Array.isArray(w) ? w[i] : 0, 1e6))); S.skill[k] = Math.floor(num(was.skill && was.skill[k], 10)); S.run[k] = goodRun(was.run && was.run[k]); });
  const d0 = was.doc || {}; S.doc = { mine: d0.mine === true, on: d0.on === true && d0.mine === true, lab: LABS[d0.lab] ? d0.lab : "ai", size: LABCOST[d0.size] ? d0.size : 0, bold: d0.bold !== false, auto: d0.auto !== false, lead: Math.floor(num(d0.lead, LABTEAM.leadCost.length)), help: Math.floor(num(d0.help, LABTEAM.help.length)), put: num(d0.put, 1e15), got: num(d0.got, 1e15), done: Math.floor(num(d0.done, 1e9)) };
  const rest = [0, 0, 0, 0];
  // Catching up after you were away: the same work, but with its own clock and purse, and without the noise.
  let virtual = 0; let purse = 0; let learnt = 0;
  const now = () => virtual || Date.now();
  const money = (n) => { if (!virtual) return env.money(n); if (purse + n < 0) return false; purse += n; return true; };
  const wealth = () => (virtual ? purse : env.coins());
  const tip = (text) => { if (!virtual) env.tip(text); }; const play = (name, loud) => { if (!virtual) env.play(name, loud); }; const xp = (n) => { if (virtual) learnt += n; else env.xp(n); };
  const refresh = () => { if (!virtual && env.open()) paint(); };
  const save = () => { if (virtual) return; S.at = Date.now(); env.store("labs", JSON.stringify(S)); };
  const lasts = (n) => LABTIME[n] * (1 - S.tree.fast * LABTREE.fast.each); // seconds for a step
  const back = () => LABRULE.back + S.tree.back * LABTREE.back.each;
  const hotLab = () => { const v = Math.sin(Math.floor((now() + SKY.shift) / (SKY.DAY * LABRULE.hotDays)) * 91.7 + 4) * 43758.5453; return KEYS[Math.floor((v - Math.floor(v)) * KEYS.length)]; }; // everybody wants this one today
  const working = () => KEYS.filter((k) => S.run[k] && S.run[k].doc);
  const friends = new Map();
  const found = (k) => S.wins[k].filter((n) => n > 0).length;
  const odds = (k, step, extra, doc = false) => Math.min(0.97, LABS[k].chance[step] + Math.min(LABRULE.mostLearn, S.skill[k] * LABRULE.learn) + (extra ? LABRULE.extra : 0) + S.tree.safe * LABTREE.safe.each + (doc ? S.doc.help * LABTEAM.safer : 0) + (env.kits.many(k) > Math.max(0, step - (S.run[k] ? S.run[k].step : 0)) ? env.kits.safer(k) : 0)); // a kit from the factories
  const golden = (doc = true) => (doc ? LABTEAM.golden + S.doc.help * LABTEAM.more : 0) + S.tree.gold * LABTREE.gold.each; // how often his finished work is golden
  const value = (k, r) => Math.round(LABCOST[r.size] * LABS[k].worth[r.step] * (r.gold ? LABTEAM.gold : 1) * (r.hot ? LABRULE.hot : 1));

  // ---------- which research pays best ----------
  // What you can expect from one step on, for every coin you put in: g coins, t seconds. A second is worth rate. on: go on after it, extra: scientists pay off.
  function ahead(k, i, o, rate) {
    const good = LABS[k].worth[i] * (o.hot ? LABRULE.hot : 1); const kit = env.kits.many(k) > i - o.from; const used = o.used + (kit ? 1 : 0); let g = good; let t = 0; let on = false;
    if (i < 2) { const next = ahead(k, i + 1, { ...o, used }, rate); if (next.g - rate * next.t > good) { on = true; g = next.g; t = next.t; } } else g = good * (1 + Math.min(1, golden(o.doc) + used * env.kits.golden) * (LABTEAM.gold - 1));
    const p = odds(k, i, false, o.doc); const q = odds(k, i, true, o.doc); const more = (q - p) * (g - rate * t - back()) - LABRULE.extraCost; const extra = more > 0; const c = extra ? q : p;
    return { g: c * g + (1 - c) * back() - (extra ? LABRULE.extraCost : 0), t: lasts(o.size) + c * t, on, extra };
  }
  function plans(n, doc = true) { // every lab, the best one first
    const start = (k, rate) => { const a = ahead(k, 0, { from: 0, used: 0, hot: hotLab() === k, doc, size: n }, rate); return { k, g: a.g - 1, t: a.t + 2.5, extra: a.extra }; };
    let rate = 0; let list = []; for (let i = 0; i < 5; i += 1) { list = KEYS.map((k) => start(k, rate)); rate = Math.max(0, ...list.map((o) => o.g / o.t)); }
    return { rate, list: list.sort((a, b) => b.g / b.t - a.g / a.t) };
  }
  const nextStep = (k, r, rate) => { const a = ahead(k, r.step + 1, { from: r.step + 1, used: r.kits || 0, hot: r.hot, doc: Boolean(r.doc), size: r.size }, rate); return { ...a, go: a.g - rate * a.t > LABS[k].worth[r.step] * (r.hot ? LABRULE.hot : 1) }; };
  let at = "ai"; let size = 0; let bits = []; let crowd = []; const leads = LABDESK.map(([x, y]) => ({ x, y, go: false })); let told = 0; let drawn = 0; let seenAt = 0;

  // ---------- the work goes on wherever you are ----------
  function finish(k) {
    const r = S.run[k]; const luck = odds(k, r.step, r.extra, r.doc); if (env.kits.take(k)) r.kits = (r.kits || 0) + 1;
    if (Math.random() < luck) {
      if (r.step < 2) { r.state = "good"; if (!r.doc) env.tip(LABS[k].name + ": the " + LABSTEP[r.step].toLowerCase() + " worked! Sell it, or go on?"); play("chime", r.doc ? 0.3 : 0.7); } else {
        r.state = "won"; const fresh = [0, 1, 2, 3, 4].filter((i) => !S.wins[k][i]); r.what = fresh.length ? fresh[0] : Math.floor(any(0, 5));
        r.gold = Math.random() < golden(Boolean(r.doc)) + (r.kits || 0) * env.kits.golden;
        if (!r.doc) env.tip((r.gold ? "GOLDEN breakthrough, it pays double! " : "Breakthrough! ") + LABS[k].wins[r.what][0] + ". Come to the research park!"); play("win", r.doc ? 0.5 : 1);
      }
    } else { r.state = "lost"; r.what = Math.floor(any(0, 3)); if (!r.doc) { env.tip(LABS[k].name + ": it failed. " + LABS[k].fails[r.what]); env.play("lost", 0.8); } }
    if (r.doc) rest[r.doc] = 2.5; save(); refresh();
  }
  // ---------- Dr. Thimble and the other teams ----------
  function onto(k, r, extra) { // the next step of a team
    r.state = "work"; r.extra = false; r.ends = now() + lasts(r.size) * 1000; const cost = LABCOST[r.size] * LABRULE.extraCost;
    if (extra && money(-cost)) { r.extra = true; S.put += cost; S.doc.put += cost; } save(); refresh();
  }
  function rounds(who) { // what a team does next, wherever you are
    const D = S.doc; const auto = D.auto || who > 1; const mine = KEYS.find((k) => S.run[k] && S.run[k].doc === who);
    if (mine) {
      const r = S.run[mine]; if (r.state === "work") return;
      if (r.state === "good") { const next = auto ? nextStep(mine, r, plans(r.size).rate) : { go: D.bold || r.step < 1, extra: false }; if (next.go) { r.step += 1; return onto(mine, r, next.extra); } }
      if (r.state === "lost") { D.got += Math.round(LABCOST[r.size] * back()); D.done += 1; return clean(mine); }
      D.got += value(mine, r); D.done += 1; return sell(mine);
    }
    if (!D.on) return; let n = D.size; if (auto) while (n > 0 && wealth() < LABCOST[n]) n -= 1;
    const best = auto ? plans(n).list.find((o) => !S.run[o.k] && o.g > 0) : { k: D.lab, extra: false }; if (!best || S.run[best.k]) return; // everything is taken: they wait
    const cost = LABCOST[n];
    if (wealth() < cost || !money(-cost)) { if (working().length) return; D.on = false; save(); tip("The research team takes a break: there are not enough coins for the next project."); refresh(); return; }
    S.put += cost; D.put += cost; S.run[best.k] = { size: n, step: 0, ends: 0, extra: false, state: "work", what: 0, doc: who, hot: hotLab() === best.k, gold: false }; onto(best.k, S.run[best.k], best.extra);
  }
  function away(from, until) { // the teams went on while the game was closed
    const D = S.doc; const had = env.coins(); const done = D.done; purse = had; learnt = 0; virtual = from;
    try {
      for (let i = 0; i < 2000 && virtual < until; i += 1) {
        working().forEach((k) => { if (S.run[k].state === "work" && S.run[k].ends <= virtual) finish(k); });
        for (let who = 1; who <= D.lead + 1; who += 1) rounds(who);
        const ends = working().filter((k) => S.run[k].state === "work").map((k) => S.run[k].ends); if (!ends.length && !D.on) break;
        virtual = Math.max(virtual + 1000, Math.min(...ends, virtual + 60000));
      }
    } finally { virtual = 0; }
    const net = Math.round(purse - had); if (net) env.money(net); if (learnt) env.xp(learnt); save();
    if (D.done > done) env.tip("Your research teams finished " + (D.done - done) + " projects: " + (net < 0 ? "-" : "+") + brief(Math.abs(net)) + " coins."); refresh();
  }
  function lead() { const D = S.doc; const cost = LABTEAM.leadCost[D.lead]; if (!D.mine || !cost) return; if (!env.money(-cost)) { env.tip("You need " + say(cost - env.coins()) + " more coins for another team."); return env.play("nibble"); } D.lead += 1; save(); env.play("win"); env.tip(LABTEAM.title[D.lead] + " leads a team of their own now!"); paint(); }
  function grow(k) { const n = S.tree[k]; const cost = LABTREECOST[n]; if (!cost) return; if (S.bulbs < cost) { env.play("nibble"); return env.tip("You need " + (cost - S.bulbs) + " more ideas. Every finished project gives some."); } S.bulbs -= cost; S.tree[k] += 1; save(); env.play("win", 0.7); paint(); }
  function hire() { if (S.doc.mine) return; if (!env.money(-LABTEAM.hire)) { env.tip("You need " + say(LABTEAM.hire - env.coins()) + " more coins to hire Dr. Thimble."); return env.play("nibble"); } S.doc.mine = true; save(); env.play("win"); env.tip("Dr. Thimble works for you now! Pick a lab and press Start."); paint(); }
  function assist() { const D = S.doc; const cost = LABTEAM.help[D.help]; if (!D.mine || !cost) return; if (!env.money(-cost)) { env.tip("You need " + say(cost - env.coins()) + " more coins for this assistant."); return env.play("nibble"); } const name = LABTEAM.names[D.help]; D.help += 1; save(); env.play("treasure", 0.6); env.tip(name + " joins the team! Better chances and more golden results."); paint(); }
  function begin(k) {
    const cost = LABCOST[size]; if (S.run[k]) return;
    if (!env.money(-cost)) { env.tip("You need " + say(cost - env.coins()) + " more coins for this."); return env.play("nibble"); }
    S.put += cost; S.run[k] = { size, step: 0, ends: Date.now() + lasts(size) * 1000, extra: false, state: "work", what: 0, hot: hotLab() === k }; save(); env.play("treasure", 0.5); env.xp(20 + size * 40); paint();
  }
  function onward(k) { const r = S.run[k]; if (!r || r.state !== "good") return; r.step += 1; r.state = "work"; r.extra = false; r.ends = Date.now() + lasts(r.size) * 1000; save(); env.play("dash", 0.5); paint(); }
  function extra(k) { const r = S.run[k]; if (!r || r.state !== "work" || r.extra) return; const cost = LABCOST[r.size] * LABRULE.extraCost; if (!env.money(-cost)) return env.play("nibble"); S.put += cost; r.extra = true; save(); env.play("chime", 0.5); paint(); }
  function sell(k) { // the idea after a step, or the finished thing
    const r = S.run[k]; if (!r || (r.state !== "good" && r.state !== "won")) return;
    const many = value(k, r); money(many); S.got += many; S.bulbs += r.state === "won" ? (r.gold ? 5 : 3) : r.step + 1; play("treasure", r.doc ? 0.5 : 1); xp(Math.round(40 + Math.sqrt(many)));
    if (r.state === "won") {
      const first = !found(k); S.wins[k][r.what] += 1; if (LABS[k].helps) S.helped += Math.round(LABCOST[r.size] / 1000 * LABS[k].helps * any(0.9, 1.2));
      tip((r.doc ? LABTEAM.title[r.doc - 1] + ": " : "") + (r.gold ? "GOLDEN " : "") + LABS[k].wins[r.what][0] + ": " + say(many) + " coins!" + (first ? " Your first one here: 2% more coins from everything, forever." : k === "mutant" ? " Look who moved into the garden!" : "")); boom(k);
    } else if (!r.doc) tip("Sold for " + say(many) + " coins. Somebody else will go on with it.");
    S.run[k] = null; save(); if (!virtual) { tell(); refresh(); }
  }
  function clean(k) { const r = S.run[k]; if (!r || r.state !== "lost") return; const many = Math.round(LABCOST[r.size] * back()); money(many); S.got += many; S.bulbs += 1; S.skill[k] = Math.min(10, S.skill[k] + 1); S.run[k] = null; save(); play("coin", r.doc ? 0.4 : 1); refresh(); }
  function boom(k) { const [, x, y] = props[k]; if (!env.calm() && !virtual && env.me.place === "research") for (let i = 0; i < 140; i += 1) bits.push({ x: x + any(-60, 60), y: y - any(60, 180), vx: any(-160, 160), vy: any(-220, 0), life: any(0.6, 1.6), colour: [LABS[k].colour, "#ffd64a", "#fff", "#ff8ad0"][i % 4] }); }

  const tell = () => { if (env.online()) env.send({ k: "lab", pets: S.wins.mutant.map((n) => Math.min(3, n)), run: KEYS.map((k) => (S.run[k] ? 1 : 0)) }); };
  function receive(data, from) { if (Array.isArray(data.pets) && data.pets.length === 5 && data.pets.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) && Array.isArray(data.run) && data.run.length === KEYS.length) friends.set(from, { pets: data.pets, run: data.run.map(Boolean) }); }
  const seen = () => [...friends.entries()].filter(([id]) => env.here(id)).map(([, o]) => o);
  function step(dt) {
    const gap = Date.now() - seenAt; seenAt = Date.now(); if (gap > 20000 && S.doc.mine && (S.doc.on || working().length)) away(Math.max(S.at, Date.now() - LABRULE.away * 1000), Date.now());
    KEYS.forEach((k) => { const r = S.run[k]; if (r && r.state === "work" && Date.now() >= r.ends) finish(k); });
    if (S.doc.mine) for (let who = 1; who <= S.doc.lead + 1; who += 1) if ((rest[who] -= dt) <= 0) { rest[who] = 1; rounds(who); }
    if (env.open()) paintTime();
    if (env.me.place !== "research") { told = 0; bits = []; return; }
    if (env.online() && (told -= dt) <= 0) { told = 5; tell(); }
    leads.forEach((o, i) => { // the teams walk to the lab where they work
      const k = working().find((one) => S.run[one].doc === i + 1); const p = k && props[k]; const to = p ? (p[2] > 600 ? [p[1] + (p[1] < 880 ? 124 : -124), p[2] + 8] : [p[1] + 62, p[2] + 32]) : LABDESK[i];
      const dx = to[0] - o.x; const dy = to[1] - o.y; const d = Math.hypot(dx, dy); o.go = d > 3; if (o.go) { const v = Math.min(d, 110 * dt); o.x += dx / d * v; o.y += dy / d * v; }
    });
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
  const icon = (name) => { const i = document.createElement("img"); i.className = "icon"; i.src = "art/ui/" + name + ".png"; i.alt = name === "ic_gold" ? "Best: " : ""; return i; };
  const percent = (g) => (g < 0 ? "-" : "+") + Math.round(Math.abs(g) * 100) + "%"; // what you can expect on top
  const span = (text, name = "") => { const el = document.createElement("span"); el.textContent = text; el.className = name; return el; };
  function paint() {
    const board = at === "board"; const team = at === "team"; const tree = at === "tree"; $("lab-board").hidden = !board; $("lab-run").hidden = board || team || tree; $("lab-team").hidden = !team; $("lab-tree").hidden = !tree;
    if (tree) return paintTree();
    if (team) return paintTeam();
    if (board) return paintBoard();
    const L = LABS[at]; const r = S.run[at]; const now = r ? r.step : -1;
    $("lab-name").textContent = L.name;
    $("lab-steps").replaceChildren(...LABSTEP.map((name, i) => {
      const li = document.createElement("li"); const p = Math.round(odds(at, i, r && r.step === i && r.extra, r && r.doc) * 100); const past = r && (i < now || (i === now && ["good", "won"].includes(r.state)));
      li.className = past ? "past" : r && i === now ? (r.state === "lost" ? "lost" : "now") : ""; li.style.setProperty("--part", p + "%"); li.style.setProperty("--tint", L.colour);
      const ring = document.createElement("i"); ring.append(span(past ? "\u2713" : r && i === now && r.state === "lost" ? "\u00d7" : p + "%")); li.append(ring, span(name), span("\u00d7" + Math.round(L.worth[i] * ((r ? r.hot : hotLab() === at) ? LABRULE.hot : 1) * 100) / 100, "worth")); return li;
    }));
    const cost = LABCOST[r ? r.size : size];
    $("lab-size").hidden = Boolean(r); $("lab-time").hidden = !(r && r.state === "work");
    $("lab-money").textContent = brief(cost); const hot = r ? r.hot : hotLab() === at; $("lab-hot").hidden = !hot; $("lab-prize").textContent = brief(cost * L.worth[2] * (hot ? LABRULE.hot : 1));
    if (!r) { const all = plans(size, false).list; $("lab-ev").textContent = percent(all.find((o) => o.k === at).g); $("lab-ev").parentNode.classList.toggle("best", all[0].k === at); } $("lab-range").value = size;
    const gone = $("lab-go"); let words = "";
    if (!r) { words = "Sell after any step, or go on to the end. If it fails, you get " + Math.round(back() * 100) + "% back and learn from it."; const b = button([coin(), say(cost)], true, () => begin(at)); b.classList.toggle("poor", env.coins() < cost); b.setAttribute("aria-label", "Invest " + say(cost) + " coins"); gone.replaceChildren(b); }
    else if (r.doc) { words = r.state === "won" && r.gold ? "Golden result! It pays " + LABTEAM.gold + " times as much." : LABTEAM.title[r.doc - 1] + " does this one for you."; gone.replaceChildren(button(["The team"], true, () => { at = "team"; paint(); })); }
    else if (r.state === "work") { words = r.extra ? "Extra scientists are helping." : "Extra scientists make this step 10% safer."; gone.replaceChildren(...(r.extra ? [] : [button(["+10% ", coin(), brief(cost * LABRULE.extraCost)], true, () => extra(at))])); }
    else if (r.state === "good") { words = "It worked! Sell now, or try the " + LABSTEP[r.step + 1].toLowerCase() + ": " + Math.round(odds(at, r.step + 1) * 100) + "% chance to get " + brief(cost * L.worth[r.step + 1] * (r.hot ? LABRULE.hot : 1)) + "."; const go = nextStep(at, r, 0).go; gone.replaceChildren(button([...(go ? [] : [icon("ic_gold")]), "Sell ", coin(), brief(value(at, r))], !go, () => sell(at)), button([...(go ? [icon("ic_gold")] : []), "Go on"], go, () => onward(at))); }
    else if (r.state === "won") { words = (r.gold ? "Golden result, it pays double! " : "") + L.wins[r.what][0] + "! " + L.wins[r.what][1]; gone.replaceChildren(button([coin(), "+" + say(value(at, r))], true, () => sell(at))); }
    else { words = L.fails[r.what] + " You get a little back, and your chances in this lab grow a little."; gone.replaceChildren(button([coin(), "+" + say(cost * back())], true, () => clean(at))); }
    const kits = env.kits.many(at); const kit = $("lab-kits"); kit.lastChild.textContent = kits ? "\u00d7" + kits + "  +" + Math.round(env.kits.safer(at) * 100) + "%" : "Get kits"; kit.classList.toggle("empty", !kits); kit.title = kits ? "Kits from the factories. Every step uses one: safer, and more golden results" : "The " + env.kits.from(at).toLowerCase() + " makes kits for this lab"; kit.setAttribute("aria-label", kit.title);
    $("lab-say").textContent = words; paintTime(); $("lab-dots").replaceChildren(...L.wins.map((w, i) => { const d = document.createElement("i"); d.className = S.wins[at][i] ? "on" : ""; d.title = S.wins[at][i] ? w[0] : "Not found yet"; return d; }));
    look();
  }
  function paintTree() {
    $("lab-name").textContent = "Idea tree"; $("tree-bulbs").textContent = S.bulbs;
    $("tree-list").replaceChildren(...Object.keys(LABTREE).map((k) => {
      const T = LABTREE[k]; const n = S.tree[k]; const cost = LABTREECOST[n]; const b = button([icon(T.icon), span((k === "fast" ? "-" : "+") + Math.round((n + (cost ? 1 : 0)) * T.each * 100) + "%", "much")], false, () => grow(k)); b.disabled = !cost; b.className = !cost ? "full" : S.bulbs >= cost ? "main" : "poor";
      const dots = span("", "dots"); LABTREECOST.forEach((_, i) => { const d = document.createElement("i"); d.className = i < n ? "on" : ""; dots.append(d); }); b.append(dots); if (cost) { const p = span("", "price"); const image = document.createElement("img"); image.src = "art/lab/bulb.png"; image.alt = ""; p.append(image, String(cost)); b.append(p); }
      b.title = T.name; b.setAttribute("aria-label", T.name + ", level " + n + (cost ? ", next for " + cost + " ideas" : ", full")); return b;
    })); look();
  }
  function person(path, text, go, name, label, off) { const image = document.createElement("img"); image.src = path; image.alt = ""; const b = button([image, span(text)], false, go); b.className = name; b.disabled = off; b.setAttribute("aria-label", label); return b; }
  function paintTeam() {
    const D = S.doc; $("lab-name").textContent = "Research team"; $("team-desk").hidden = !D.mine; const go = $("team-go");
    if (!D.mine) { $("team-say").textContent = "We find the research that pays best, and do it for you."; const b = button(["Hire ", coin(), say(LABTEAM.hire)], true, hire); b.classList.toggle("poor", env.coins() < LABTEAM.hire); go.replaceChildren(b); return look(); }
    const cost = LABCOST[D.size]; const all = plans(D.size); const busy = working(); const hot = hotLab(); const auto = D.auto; $("lab-team").classList.toggle("auto", auto);
    const flip = button([icon("ic_auto"), icon("ic_gold")], false, () => { D.auto = !D.auto; save(); env.play("tick", 0.4); paint(); }); flip.setAttribute("aria-pressed", auto); flip.setAttribute("aria-label", "Always the best profit"); flip.title = "Always the best profit";
    $("team-how").replaceChildren(flip, ...(auto ? [] : [[false, "Careful", "\u2713\u2713"], [true, "Bold", "\u2713\u2713\u2713"]].map(([bold, name, how]) => { const b = button([span(name), span(how, "small")], false, () => { D.bold = bold; save(); env.play("tick", 0.4); paint(); }); b.setAttribute("aria-pressed", D.bold === bold); return b; })));
    $("team-labs").replaceChildren(...KEYS.map((k) => {
      const plan = all.list.find((o) => o.k === k); const image = document.createElement("img"); image.src = "art/world/normal/lab_" + k + ".png"; image.alt = ""; const b = button([image, span(percent(plan.g), plan.g > 0 ? "good" : "bad")], false, () => { if (D.auto) return env.play("nibble", 0.4); D.lab = k; save(); env.play("tick", 0.4); paint(); });
      if (all.list[0].k === k) { const i = icon("ic_gold"); i.className = "star"; b.append(i); } if (hot === k) { const i = icon("ic_hot"); i.className = "flame"; b.append(i); }
      b.setAttribute("aria-label", LABS[k].name + ", " + percent(plan.g) + (busy.includes(k) ? ", at work" : "")); b.setAttribute("aria-pressed", auto ? busy.includes(k) : D.lab === k); return b;
    }));
    const last = auto || D.bold ? 2 : 1; const main = auto ? all.list[0].k : D.lab; $("team-money").textContent = brief(cost); $("team-prize").textContent = brief(cost * LABS[main].worth[last] * (hot === main ? LABRULE.hot : 1)); $("team-range").value = D.size;
    $("team-lead").replaceChildren(...LABTEAM.lead.map((who, i) => { const has = i <= D.lead; const next = i === D.lead + 1; const price = LABTEAM.leadCost[i - 1]; return person("art/lab/" + who + "0.png", has ? LABTEAM.title[i] : next ? "+ " + brief(price) : "?", lead, has ? "in" : next ? "main" : "off", has ? LABTEAM.title[i] : "One more team for " + say(price) + " coins", !next); }));
    $("team-help").replaceChildren(...LABTEAM.names.map((name, i) => { const has = i < D.help; const next = i === D.help; return person("art/lab/help" + i + "0.png", has ? name : next ? "+ " + brief(LABTEAM.help[i]) : "?", assist, has ? "in" : next ? "main" : "off", has ? name + " works here" : "Hire " + name + " for " + say(LABTEAM.help[i]) + " coins", !next); }));
    const minute = all.list.slice(0, D.lead + 1).reduce((n, o) => n + Math.max(0, o.g / o.t), 0) * cost * 60; let chance = 1; for (let i = 0; i <= last; i += 1) chance *= odds(D.lab, i, false, true);
    $("team-odds").replaceChildren(...[auto ? ["a minute", "+" + brief(minute)] : ["Success", Math.round(chance * 100) + "%"], ["Golden", last === 2 ? Math.round((golden() + Math.min(3, env.kits.many(main)) * env.kits.golden) * 100) + "%" : "\u2013"], ["Earned", (D.got < D.put ? "-" : "+") + brief(Math.abs(D.got - D.put))]].map(([name, much]) => { const p = document.createElement("p"); const b = document.createElement("b"); b.textContent = much; p.append(b, span(name)); return p; }));
    $("team-say").textContent = D.on && !auto && S.run[D.lab] && !S.run[D.lab].doc ? "I start as soon as your own project here is done." : "";
    go.replaceChildren(button(D.on ? [icon("ic_hold"), "Take a break"] : [icon("ic_play"), "Start ", coin(), brief(cost)], !D.on, () => { D.on = !D.on; rest.fill(0.3); save(); env.play(D.on ? "dash" : "tick", 0.5); paint(); })); look();
  }
  function teamScene(t) { // one corner for every team
    const board = $("team-view"); const c = board.getContext("2d"); const w = board.width; const h = board.height; const D = S.doc; const n = D.lead + 1; const wide = w / n; c.imageSmoothingEnabled = false;
    c.fillStyle = "#33285e"; c.fillRect(0, 0, w, h); c.fillStyle = "#3e3272"; for (let i = 0; i < w; i += 40) for (let j = (i / 40) % 2 * 24; j < h - 36; j += 48) c.fillRect(i, j, 40, 24); c.fillStyle = "#d8def4"; c.fillRect(0, h - 36, w, 36); c.fillStyle = "#b4bee2"; c.fillRect(0, h - 36, w, 3);
    const put = (path, x, y, k) => { const p = env.picture(path); if (p.naturalWidth) c.drawImage(p, Math.round(x - p.naturalWidth * k / 2), Math.round(y - p.naturalHeight * k), p.naturalWidth * k, p.naturalHeight * k); };
    for (let i = 0; i < n; i += 1) {
      const k = working().find((one) => S.run[one].doc === i + 1); const r = k && S.run[k]; const busy = r && r.state === "work"; const x0 = i * wide; const x = x0 + wide / 2; const step = Math.floor(t * (busy ? 4 : 1.6)); if (i) { c.fillStyle = "#1e1638"; c.fillRect(x0 - 2, 0, 4, h); }
      put(k ? "world/normal/lab_" + k : "world/normal/labdesk", x + 26, h - 24, k ? 0.5 : 0.7); if (r && r.hot) put("ui/ic_hot", x + wide * 0.5 - 22, 62, 1);
      LABTEAM.names.forEach((_, j) => { if (j < D.help && j % n === i) put("lab/help" + j + ((step + j) % 2), n === 1 ? 300 + j * 38 : x + 8 + Math.floor(j / n) * 34, h - 8 + (j % 2) * 4, n === 1 ? 0.75 : 0.6); });
      put("lab/" + LABTEAM.lead[i] + (step % 2), x - (n === 1 ? 110 : 44), h - 5, 1);
      if (!r) continue; const part = busy ? Math.min(1, 1 - Math.max(0, r.ends - Date.now()) / 1000 / lasts(r.size)) : 1; const long = (wide - 24) / 3;
      for (let q = 0; q < 3; q += 1) { c.fillStyle = "#1e1638"; c.fillRect(x0 + 10 + q * long, 8, long - 4, 14); c.fillStyle = r.state === "lost" && q === r.step ? "#c8c0d4" : r.gold ? "#ffd64a" : LABS[k].colour; const full = q < r.step ? 1 : q === r.step ? part : 0; c.fillRect(x0 + 12 + q * long, 10, (long - 8) * full, 10); }
      if (busy) for (let q = 0; q < 6; q += 1) { const up = (t * 0.6 + q / 6) % 1; c.globalAlpha = 1 - up; c.fillStyle = LABS[k].colour; c.beginPath(); c.arc(x + 26 + Math.sin(q * 4 + t) * 16, h - 110 - up * 14, 2 + q % 3, 0, 7); c.fill(); } c.globalAlpha = 1;
    }
  }
  function treeScene(t) {
    const board = $("tree-view"); const c = board.getContext("2d"); const w = board.width; const h = board.height; c.imageSmoothingEnabled = false; c.fillStyle = "#33285e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i += 1) { c.fillStyle = i % 3 ? "#5a4c94" : "#ffe9a0"; c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i); c.fillRect((i * 83) % w, (i * 47) % (h - 30), 3, 3); } c.globalAlpha = 1; c.fillStyle = "#5fae72"; c.fillRect(0, h - 26, w, 26);
    const p = env.picture("world/normal/ideatree"); const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 130); g.addColorStop(0, "rgba(255,226,120,.45)"); g.addColorStop(1, "rgba(255,226,120,0)"); c.fillStyle = g; c.fillRect(w / 2 - 140, 0, 280, h); if (p.naturalWidth) c.drawImage(p, w / 2 - 90, h - 194);
    const b = env.picture("lab/bulb"); if (b.naturalWidth) for (let i = 0; i < Math.min(14, S.bulbs); i += 1) c.drawImage(b, 18 + (i % 7) * 22 + (i % 7 > 2 ? 290 : 0) - (i % 7 > 2 ? 0 : 0), h - 60 - Math.floor(i / 7) * 52 + Math.sin(t * 2 + i) * 4, 30, 33);
  }
  function paintTime() { const r = S.run[at]; if (r && r.state === "work") { const left = Math.max(0, (r.ends - Date.now()) / 1000); $("lab-bar").style.width = Math.min(100, 100 - left / lasts(r.size) * 100) + "%"; $("lab-left").textContent = Math.ceil(left) + " s"; } }
  function paintBoard() {
    $("lab-name").textContent = "Hall of discoveries"; const all = KEYS.reduce((n, k) => n + found(k), 0);
    $("lab-list").replaceChildren(...KEYS.map((k) => { const li = document.createElement("li"); const image = document.createElement("img"); image.src = "art/world/normal/lab_" + k + ".png"; image.alt = ""; const best = S.wins[k].map((n, i) => (n ? LABS[k].wins[i][0] : "")).filter(Boolean); const text = span(best.length ? best.join(", ") : "Nothing yet"); const b = document.createElement("b"); b.textContent = found(k) + "/5"; li.append(image, text, b); li.className = best.length ? "" : "off"; return li; }));
    $("lab-sum").replaceChildren(...[["Invested", brief(S.put)], ["Earned", brief(S.got)], ["People helped", say(S.helped)], ["Found", all + "/" + KEYS.length * 5]].map(([a, b]) => { const p = document.createElement("p"); const s = document.createElement("b"); s.textContent = b; p.append(s, span(a)); return p; }));
    look();
  }
  function look() { if (drawn) return; drawn = requestAnimationFrame(function again(now) { if (!env.open()) { drawn = 0; return; } drawn = requestAnimationFrame(again); scene(now / 1000); }); }
  function scene(now) {
    if (at === "board") return; const t = env.calm() ? 1 : now; if (at === "team") return teamScene(t); if (at === "tree") return treeScene(t); const board = $("lab-view"); const c = board.getContext("2d"); const w = board.width; const h = board.height; const L = LABS[at]; const r = S.run[at]; c.imageSmoothingEnabled = false;
    c.fillStyle = "#33285e"; c.fillRect(0, 0, w, h); c.fillStyle = "#3e3272"; for (let i = 0; i < w; i += 40) for (let j = (i / 40) % 2 * 24; j < h - 46; j += 48) c.fillRect(i, j, 40, 24); c.fillStyle = "#d8def4"; c.fillRect(0, h - 46, w, 46); c.fillStyle = "#b4bee2"; for (let i = 0; i < w; i += 48) c.fillRect(i, h - 46, 2, 46); c.fillRect(0, h - 46, w, 3);
    const image = env.picture("world/normal/lab_" + at); if (image.naturalWidth) { const k = 0.8; c.drawImage(image, 20, h - 30 - image.naturalHeight * k, image.naturalWidth * k, image.naturalHeight * k); }
    const busy = r && r.state === "work"; const colour = r && r.state === "lost" ? "#8a8498" : L.colour; const x = w * 0.68; const y = h - 40; const part = !r ? 0.12 : busy ? (r.step + 1 - Math.max(0, r.ends - Date.now()) / 1000 / lasts(r.size)) / 3 : (r.step + 1) / 3;
    const g = c.createRadialGradient(x, y - 70, 5, x, y - 70, 120); g.addColorStop(0, colour + "88"); g.addColorStop(1, colour + "00"); c.fillStyle = g; c.fillRect(x - 130, y - 200, 260, 210);
    const tube = (r1) => { c.beginPath(); c.roundRect(x - r1, y - 142 - (r1 - 34), r1 * 2, 142 + (r1 - 34), [r1 * 0.8, r1 * 0.8, 6, 6]); }; c.fillStyle = "#1e1638"; tube(39); c.fill(); c.fillStyle = "#e6eeff"; tube(36); c.fill(); c.save(); tube(32); c.clip(); c.fillStyle = "#4a3f80"; c.fill(); const fill = 142 * Math.max(0.1, part); c.fillStyle = colour; c.fillRect(x - 40, y - fill + Math.sin(t * 2) * 2, 80, fill + 8); c.fillStyle = "rgba(255,255,255,.65)"; for (let i = 0; i < (busy ? 14 : 5); i += 1) { const k = (t * (busy ? 0.7 : 0.25) + i * 0.37) % 1; c.beginPath(); c.arc(x + Math.sin(i * 5 + t) * 24, y - k * fill, 2 + (i % 4), 0, 7); c.fill(); } c.restore(); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x - 25, y - 116, 6, 60); c.fillStyle = "#1e1638"; c.fillRect(x - 48, y - 6, 96, 14); c.fillStyle = "#8f9cce"; c.fillRect(x - 45, y - 3, 90, 8);
    if (r && r.state === "won") { c.save(); c.translate(x, y - 74); c.rotate(Math.sin(t * 2) * 0.12); c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5 - Math.PI / 2; const q = i % 2 ? 11 : 25; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.fillStyle = "#ffd64a"; c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5 - Math.PI / 2; const q = i % 2 ? 8 : 20; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); if (at === "mutant") { const pet = env.picture("lab/" + MUTANTS[r.what] + (Math.floor(t * 3) % 2)); if (pet.naturalWidth) c.drawImage(pet, x + 44, y - 74 - Math.abs(Math.sin(t * 4)) * 10, 88, 88); } for (let i = 0; i < 40; i += 1) { const k = (t * 0.4 + i * 0.17) % 1; c.fillStyle = ["#ffd64a", "#ff8ad0", "#8af0ff", "#fff"][i % 4]; c.fillRect((i * 97) % w, k * h, 4, 6); } }
    if (r && r.state === "lost") for (let i = 0; i < 9; i += 1) { const k = (t * 0.35 + i / 9) % 1; c.globalAlpha = (1 - k) * 0.7; c.fillStyle = i % 2 ? "#8a8498" : "#b4aec4"; c.beginPath(); c.arc(x + Math.sin(i * 3) * 26 + Math.sin(t + i) * 8, y - 120 - k * 80, 9 + k * 16, 0, 7); c.fill(); } c.globalAlpha = 1;
    const team = ["sprout", "luna", "penny", "olli"]; const many = r ? (r.extra ? 4 : 2) : 1; for (let i = 0; i < many; i += 1) { const image1 = env.picture("farm/" + team[i] + (Math.floor(t * (busy ? 5 : 2) + i * 0.7) % 2)); if (!image1.naturalWidth) continue; const go = busy ? Math.sin(t * 0.9 + i * 1.7) * 18 : 0; c.drawImage(image1, [x - 128, x + 52, x - 76, x + 104][i] + go, h - 88 + (i > 1 ? 12 : 0), 76, 86); }
  }

  // ---------- on the map ----------
  function things(list, c, me, t) {
    const D = S.doc; const busy = KEYS.some((k) => S.run[k] && S.run[k].doc && S.run[k].state === "work"); const stand = (name, x, y, i) => list.push({ y, draw() { const p = env.picture("lab/" + name + (Math.floor(t * (busy ? 4 : 1.6) + i * 0.6) % 2)); if (!p.naturalWidth) return; c.fillStyle = "rgba(40,24,70,.25)"; c.beginPath(); c.ellipse(x, y, 18, 5, 0, 0, 7); c.fill(); c.drawImage(p, x - 36, y - 84); } });
    LABTEAM.lead.forEach((who, i) => { if (i && i > D.lead) return; const o = leads[i]; list.push({ y: o.y, draw() { const p = env.picture("lab/" + who + (Math.floor(t * (o.go || busy ? 5 : 1.6) + i * 0.4) % 2)); if (!p.naturalWidth) return; c.fillStyle = "rgba(40,24,70,.25)"; c.beginPath(); c.ellipse(o.x, o.y, 18, 5, 0, 0, 7); c.fill(); c.drawImage(p, Math.round(o.x) - 36, Math.round(o.y - (o.go ? Math.abs(Math.sin(t * 8)) * 5 : 0)) - 84); } }); });
    for (let i = 0; i < D.help; i += 1) stand("help" + i, [528, 474, 420, 502, 446][i], [512, 500, 512, 552, 546][i], i + 1);
    crowd.forEach((o) => list.push({ y: o.y, draw() { const image = env.picture("lab/" + o.kind + (o.go || o.kind === "catfly" ? Math.floor(t * 6) % 2 : Math.floor(t * 1.6) % 2)); if (!image.naturalWidth) return; const up = o.kind === "catfly" ? 16 + Math.sin(t * 3) * 5 : o.kind === "mushbun" && o.go ? Math.abs(Math.sin(t * 7)) * 8 : 0; c.fillStyle = "rgba(40,24,70,.25)"; c.beginPath(); c.ellipse(o.x, o.y, 15, 5, 0, 0, 7); c.fill(); if (o.kind === "carrot") { c.fillStyle = "rgba(255,190,90,.25)"; c.beginPath(); c.arc(o.x, o.y - 26, 34 + Math.sin(t * 3) * 3, 0, 7); c.fill(); } c.save(); c.translate(Math.round(o.x), Math.round(o.y - up)); c.scale(o.face, 1); c.drawImage(image, -33, -62); c.restore(); } })); }
  function over(c, t) {
    const theirs = seen();
    KEYS.forEach((k, n) => {
      const r = S.run[k]; const [name, x, y] = props[k]; const high = (WORLD.art[env.theme()][name] || [0, 180])[1]; const busy = (r && r.state === "work") || theirs.some((o) => o.run[n]);
      if (busy) for (let i = 0; i < 7; i += 1) { const q = (t * 0.6 + i / 7) % 1; c.globalAlpha = 1 - q; c.fillStyle = LABS[k].colour; c.beginPath(); c.arc(x + Math.sin(i * 4 + t) * 36, y - high - q * 46, 3 + (i % 3) * 2, 0, 7); c.fill(); } c.globalAlpha = 1;
      if (found(k)) { for (let i = 0; i < found(k); i += 1) { const a = t * 0.8 + i * 1.257; c.fillStyle = "#ffd64a"; c.fillRect(Math.round(x + Math.cos(a) * 96) - 2, Math.round(y - high * 0.6 + Math.sin(a) * 20) - 2, 5, 5); } }
      if (hotLab() === k) { const p = env.picture("ui/ic_hot"); if (p.naturalWidth) c.drawImage(p, Math.round(x + 74), Math.round(y - high * 0.62 + Math.sin(t * 5) * 3), 36, 36); }
      if (!r) return; const top = y - high - 26 + Math.sin(t * 3) * 3;
      if (r.state === "work") { const part = Math.min(1, 1 - (r.ends - Date.now()) / 1000 / lasts(r.size)); c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(x - 40, top - 6, 80, 14, 6); c.fill(); c.fillStyle = "#fff4d8"; c.fillRect(x - 37, top - 3, 74, 8); c.fillStyle = LABS[k].colour; c.fillRect(x - 37, top - 3, 74 * part, 8); return; }
      c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, top, 16, 0, 7); c.moveTo(x - 7, top + 12); c.lineTo(x + 7, top + 12); c.lineTo(x, top + 23); c.fill(); c.fillStyle = { good: "#ffd64a", won: "#8af07a", lost: "#c8c0d4" }[r.state]; c.beginPath(); c.arc(x, top, 13, 0, 7); c.fill(); c.fillStyle = "#2d1b3e"; c.font = "20px Havoc, monospace"; c.textAlign = "center"; c.fillText({ good: "?", won: "!", lost: "\u00d7" }[r.state], x, top + 7);
    });
    bits.forEach((p) => { c.globalAlpha = Math.min(1, p.life * 3); c.fillStyle = p.colour; c.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); }); c.globalAlpha = 1;
  }
  $("lab-kits").addEventListener("click", () => { if (env.kits.many(at)) return env.tip($("lab-kits").title + "."); env.toFactory(); });
  $("team-range").addEventListener("input", () => { S.doc.size = Math.max(0, Math.min(3, Number($("team-range").value) || 0)); save(); env.play("tick", 0.3); paint(); });
  $("lab-range").addEventListener("input", () => { size = Math.max(0, Math.min(3, Number($("lab-range").value) || 0)); env.play("tick", 0.3); paint(); });
  return { step, use, word, things, over, receive, board: () => { at = "board"; paint(); env.panel("labs"); }, tree: () => { at = "tree"; paint(); env.panel("labs"); }, plans, nextStep, hot: hotLab, away, team: () => { at = "team"; paint(); env.panel("labs"); }, get more() { return KEYS.filter((k) => found(k)).length * LABRULE.first; }, get state() { return S; }, odds, left: (id) => friends.delete(id) };
}
