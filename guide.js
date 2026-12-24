// Bolt, the little robot who shows new players around. It flies next to you and talks in a small
// bubble. It never stops you: walk on, open things, or send it away with the cross.
// env: me, place(), show(), busy(), outdoors(), store, play, calm(), fresh, touch(), online(), panel(id)
const GUIDE_STEPS = [
  { text: () => "Hi, I'm Bolt! I'll show you around. Go wherever you like, I'll keep up!" },
  { text: (touch) => (touch ? "Drag your left thumb on the screen to walk." : "Walk with W A S D or the arrow keys. Hold Shift to run."), done: (g) => g.walked > 260 },
  { text: (touch) => (touch ? "Stand next to a thing and tap the big yellow button to use it." : "Stand next to a thing and press F to use it."), glow: "use" },
  { text: () => "The houses are homes, and one is yours! Go in for games, a sofa and funny shorts on TV." },
  { text: () => "This is the map. Tap a place and you travel there in a second.", glow: "map", done: (g) => g.env.panel("atlas") },
  { text: (touch) => "Need coins? Beat the little monsters outside" + (touch ? " with the Attack button." : " with J, or a click.") + " You get levels too!" },
  { text: () => "Or fish at the lake, cook in the Happy Ladle, fly the rocket and dig in the mine. Everything pays." },
  { text: () => "Tap your coins for the shop: pets, cars, weapons, wings and more.", glow: "coins", done: (g) => g.env.panel("shop") },
  { text: () => "The lucky wheel in town costs 100 coins. The big prizes are a sky dragon and a star whale you can ride!", find: ["town", "wheel"] },
  { text: () => "The Boss button calls the season boss. Drink an invincible potion first, then one hit is enough.", glow: "bosscall" },
  { text: () => "For fun: the fair has a Ferris wheel, a coaster, Zombie land and Boo Manor. Friends can join in!" },
  { text: () => "Saving up? Buy a farm, crop fields, apartments or a villa by the sea. The bank gives you interest." },
  { text: () => "Play with friends: make a room in the start menu and send them the link or the code." },
  { text: () => "That's it! I'll tell you a little about each new place. Send me away with the cross. You find me again on the map." },
];
const GUIDE_PLACES = {
  town: "The town! The shop, the lucky wheel, the boss gong and the rocket are here.",
  lake: "Stand at the water and press the yellow button to fish. The submarine dives for pearls.",
  zoo: "Pick food at the cart, then feed the animals. Friendly ones let you ride them.",
  arena: "Fight friends or King Pinch here. Levels don't count, so it's fair for everybody.",
  street: "Clothes, sunglasses, pets and cars. Just walk up to a shop.",
  foodstreet: "Meals here make you faster, stronger or luckier for a while.",
  fair: "Five rides! Walk up to one and press the yellow button.",
  lucky: "Bet on horses or trade stocks. Read the news first, and never bet everything!",
  mine: "Hit the crystals. They pay for blinking weapons and angel wings.",
  farm: "Buy land, then animals. Feed them when they're hungry, or hire a helper.",
  crops: "Plant, water, harvest. Sometimes a crop turns to gold!",
  hunt: "Wild animals run fast here. Shoot from far away and sell what you get.",
  club: "Pick a song at the DJ desk and dance. Three drinks and the room gets wobbly!",
  avenue: "Banks keep your coins and give interest. The pawn shop buys your things.",
  skyline: "Buy a lot, build floors, collect the rent. Walk up between the houses to the investment park!",
  bay: "Villas with a view of the sea. Buy one and walk right in.",
  ownvilla: "Buy gold at the bank with the big bar on its roof. Then build on the signs. The villa makes everything pay more!",
  casino: "Slots, roulette, blackjack and a ball drop. The house wins a little over time, so play for fun!",
  catcafe: "Pat the cats and give them treats. Happy cats fill the tip jar, and best friends cost half to adopt!",
  research: "Pick a lab and invest. Sell your idea after a step, or risk it for more. It can fail! Dr. Thimble at the desk can do the research for you.",
  factory: "Build a factory, then hire people for it. Sell the crates, or switch to lab kits: they make research safer and more golden!",
  base: "Fort Paw! Train soldiers in the barracks, then talk to the big map to sail out. Won islands dig coins and crown crystals for you!",
  charity: "Donate at the big heart. You get prestige points, and the hall swaps them for a title under your name!",
  sky: "Dragon world! Build with coins, ring the gong for treasure rain, and walk right to Dragon valley.",
  dragons: "Hatch an egg and feed the baby three times. Two grown dragons can meet at the heart. Mix them to find all 14!",
  moon: "Get in the rocket. Dodge the rocks, shoot the aliens and collect gems.",
};
function makeGuide(env) {
  const $ = (id) => document.getElementById(id);
  const box = $("guide"); const words = $("guide-words");
  const pictures = {}; ["fly0", "fly1", "talk0", "talk1"].forEach((key) => { pictures[key] = new Image(); pictures[key].src = "art/guide/" + key + ".png"; });
  // "" is a player from before Bolt came: it only comes when it is called
  let at = env.store("guide"); let on = at === null ? env.fresh : at !== "off" && at !== "done"; at = Math.min(GUIDE_STEPS.length, Math.max(0, Number(at) || 0));
  if (env.store("guide") === null) env.store("guide", on ? 0 : "off");
  const told = new Set(String(env.store("guide-places") || "").split(",").filter(Boolean));
  const g = { env, walked: 0 };
  const bot = { x: 0, y: 0, place: "", face: 1 };
  let clock = 0; let wait = 0.8; let text = ""; let letters = 0; let step = null; let left = 0; let was = null; let glowing = null;
  function glow(id) { const next = id && $(id) && !$(id).hidden ? $(id) : null; if (next === glowing) return; if (glowing) glowing.classList.remove("guide-glow"); glowing = next; if (next) next.classList.add("guide-glow"); }
  function say(line, next) { text = line; letters = 0; step = next; g.walked = 0; words.textContent = ""; $("guide-next").hidden = false; env.play("chime", 0.25); }
  function quiet(pause = 0.7) { text = ""; step = null; wait = pause; glow(null); }
  function button() { $("guide-switch").setAttribute("aria-checked", on); $("guide-switch").classList.toggle("on", on); }
  function next() {
    if (step) { at += 1; env.store("guide", at); }
    quiet(0.35);
  }
  function toggle(want = !on) {
    if (want && !on && at >= GUIDE_STEPS.length) at = 0; // the whole tour again
    on = want; env.store("guide", on ? at : "off"); quiet(0.4); button(); bot.place = "";
    if (!on) box.hidden = true;
    return on;
  }
  function pick() {
    while (at < GUIDE_STEPS.length && GUIDE_STEPS[at].skip && GUIDE_STEPS[at].skip(g)) at += 1;
    if (at < GUIDE_STEPS.length) { const s = GUIDE_STEPS[at]; say(s.text(env.touch()), s); left = 99; return; }
    const place = env.place();
    if (GUIDE_PLACES[place] && !told.has(place)) { told.add(place); env.store("guide-places", [...told].join(",")); say(GUIDE_PLACES[place], null); left = 11; }
  }
  function goal() { // something it points at
    if (!step) return null;
    const world = WORLD.places[env.place()];
    if (step.find && step.find[0] === env.place()) { const o = world.props.find((p) => p[0] === step.find[1]); return o ? [o[1], o[2] - 60] : null; }
    return null;
  }
  function move(dt) {
    clock += dt;
    const show = on && env.show() && Boolean(text);
    if (box.hidden === show) box.hidden = !show;
    if (!on) return;
    const { me } = env; const place = env.place();
    if (was && was[2] === place) g.walked += Math.min(30, Math.hypot(me.x - was[0], me.y - was[1])); was = [me.x, me.y, place];
    if (bot.place !== place) { bot.place = place; bot.x = me.x - 60; bot.y = me.y - 150; }
    const to = goal(); const far = to ? Math.hypot(to[0] - me.x, to[1] - me.y) : 0;
    let x = me.x - (me.face || 1) * 58; let y = me.y - 64;
    if (to && far > 90) { const k = Math.min(105, far - 40) / far; x = me.x + (to[0] - me.x) * k; y = me.y - 50 + (to[1] - me.y) * k; } // it flies ahead
    const k = Math.min(1, dt * 3.4); bot.x += (x - bot.x) * k; bot.y += (y - bot.y) * k; bot.face = me.x > bot.x ? 1 : -1;
    if (step && step.done && step.done(g)) { next(); return; } // also while a window is open
    if (!env.show()) return;
    if (!text) { if ((wait -= dt) <= 0) { wait = 1; pick(); } return; }
    if (letters < text.length) { letters = Math.min(text.length, letters + dt * 60); words.textContent = text.slice(0, Math.ceil(letters)); } else if ((left -= dt) <= 0) quiet();
    glow(step && step.glow);
  }
  function draw(c) { // in the world, above everything
    if (!on || bot.place !== env.place()) return;
    const still = env.calm(); const flap = still ? 0 : Math.floor(clock * 14) % 2; const talk = text && letters < text.length;
    const image = pictures[talk ? "talk" + (still ? 0 : Math.floor(clock * 7) % 2) : "fly" + flap];
    if (!image.complete || !image.naturalWidth) return;
    const up = still ? 0 : Math.sin(clock * 2.6) * 4; const x = Math.round(bot.x); const y = Math.round(bot.y + up);
    c.fillStyle = "rgba(45,27,62,.18)"; c.beginPath(); c.ellipse(x, Math.round(bot.y + 62), 13 - up * 0.5, 3.6, 0, 0, 7); c.fill();
    c.save(); c.translate(x, y); c.scale(bot.face, 1); c.imageSmoothingEnabled = false; c.drawImage(image, -23, -27, 46, 55); c.restore();
    const to = goal();
    if (to) { const a = Math.atan2(to[1] - bot.y, to[0] - bot.x); const r = 40 + (still ? 0 : Math.sin(clock * 6) * 4); c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a); c.beginPath(); c.moveTo(11, 0); c.lineTo(-5, -9); c.lineTo(-5, 9); c.closePath(); c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = "#2d1b3e"; c.stroke(); c.fillStyle = "#ffd64a"; c.fill(); c.restore(); }
  }
  $("guide-next").addEventListener("click", () => { if (letters < text.length) { letters = text.length; words.textContent = text; } else next(); });
  $("guide-off").addEventListener("click", () => { toggle(false); env.tip("Bye! Call me again on the map."); });
  $("guide-switch").addEventListener("click", () => toggle());
  button();
  return { move, draw, toggle, next, get on() { return on; }, get at() { return at; }, get text() { return text; }, bot };
}
