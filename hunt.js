// The hunting woods: what you shoot is kept here until the ranger buys it.
function makeHunt(env) {
  const KINDS = Object.keys(MOBS).filter((k) => MOBS[k].wild);
  const bag = (() => { try { const was = JSON.parse(env.store("hunt") || "{}") || {}; return Object.fromEntries(KINDS.map((k) => [k, Number.isFinite(was[k]) ? Math.max(0, Math.min(9999, Math.floor(was[k]))) : 0])); } catch (e) { return Object.fromEntries(KINDS.map((k) => [k, 0])); } })();
  const save = () => env.store("hunt", JSON.stringify(bag));
  const day = () => Math.floor((Date.now() + SKY.shift) / SKY.DAY);
  const today = (k) => { const v = Math.sin((day() * 3 + KINDS.indexOf(k)) * 91.17) * 43758.5453; return Math.round(MOBS[k].wild * (0.9 + (v - Math.floor(v)) * 0.5)); };
  const heap = () => KINDS.reduce((sum, k) => sum + bag[k] * today(k), 0);
  const pics = {};
  const pic = (name) => { if (!pics[name]) { pics[name] = new Image(); pics[name].src = "art/" + name + ".png"; } return pics[name]; };
  let told = false;
  function add(m) {
    const more = Math.max(1, Math.round(1.4 ** (m.tier - 1))); // on a dangerous map one animal is worth many
    bag[m.kind] = Math.min(9999, bag[m.kind] + more); save();
    const many = KINDS.reduce((sum, k) => sum + bag[k], 0);
    env.tip(MOBS[m.kind].name + (more > 1 ? " \u00d7 " + more : "") + "! You carry " + many + ". The ranger's lodge pays " + today(m.kind) + " for it.");
    if (m.kind === "stag") env.play("treasure", 0.8);
  }
  function step() {
    if (told) return;
    told = true;
    env.tip("Shoot wild animals and sell them at the lodge. Walk, don't run: they hear you!");
  }
  function lodge() {
    if (!env.armed()) { env.wield(); env.tip("The ranger lends you a bow. Shoot from far away!"); env.play("pick", 0.8); if (!heap()) return; }
    env.shop("game");
  }
  const shops = {
    game: { name: "Ranger's lodge", get goods() { return Object.fromEntries([["all", { name: "Everything", gives: heap() }], ...KINDS.map((k) => [k, { name: MOBS[k].name + " \u00d7 " + bag[k], gives: bag[k] * today(k) }])]); },
      icon: (k) => "hunt/" + (k === "all" ? "deer" : k) + "0",
      noteOf: (k) => (k === "all" ? "Sells all you have caught. Prices change every day." : "Today: " + today(k) + " each." + (k === "bear" || k === "boar" ? " Careful, it fights back!" : k === "stag" ? " Very rare!" : " It runs when you come too close.")),
      stop: (k) => ((k === "all" ? heap() : bag[k]) ? "" : k === "all" ? "You haven't caught anything yet." : "You have none of these."),
      buy(k) { if (k === "all") { env.money(heap()); KINDS.forEach((one) => { bag[one] = 0; }); } else { env.money(bag[k] * today(k)); bag[k] = 0; } save(); env.play("treasure", 0.6); } },
  };
  function mirror(c, kind, key, t, w, h) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#3f7a4c"; c.fillRect(0, h * 0.7, w, h * 0.3); c.fillStyle = "#4f8e58"; c.fillRect(0, h * 0.7, w, 6);
    (key === "all" ? ["deer", "fox", "rabbit"] : [key]).forEach((k, i, all) => {
      const image = pic("hunt/" + k + Math.floor(t * 2.6 + i) % 2);
      if (!image.complete || !image.naturalWidth) return;
      const size = all.length > 1 ? 1.5 : Math.min(2.6, h * 0.8 / image.naturalHeight); const x = all.length > 1 ? w * [0.25, 0.58, 0.85][i] : w / 2;
      c.drawImage(image, Math.round(x - image.naturalWidth * size / 2), Math.round(h * 0.9 - image.naturalHeight * size), image.naturalWidth * size, image.naturalHeight * size);
    });
  }
  return { add, step, lodge, shops, mirror, bag };
}
