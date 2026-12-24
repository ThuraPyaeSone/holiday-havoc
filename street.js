// The shopping district: what the shops sell, and what the meals do. The crystal shop in the mine is here too.
const CITY = new Set(["street", "foodstreet", "fair", "lucky", "avenue", "skyline", "bay", "ownvilla", "research", "charity", "factory", "base"]);
const GLASSES = {
  hearts: { name: "Heart glasses", price: 150 }, rounds: { name: "Round sunnies", price: 150 }, pixels: { name: "Deal with it", price: 250 },
  cateye: { name: "Cat eyes", price: 300 }, stars: { name: "Star shades", price: 400 }, visor: { name: "Rainbow visor", price: 700 },
};
const CITYWEAR = {
  banana: { name: "Banana", price: 500 }, tutu: { name: "Rainbow tutu", price: 650 }, pineapple: { name: "Pineapple", price: 700 }, sharky: { name: "Shark suit", price: 850 }, glowbones: { name: "Glow bones", price: 1000 }, disco: { name: "Mirror suit", price: 1500 },
  rider: { name: "Road rider", price: 300 }, starsuit: { name: "Starry suit", price: 450 }, dino: { name: "Dino onesie", price: 600 },
  neon: { name: "Neon runner", price: 700 }, cloudgown: { name: "Cloud gown", price: 900 },
};
// powers: the same ones the fruits give, but for much longer. treat: something only this dish does
const MEALS = {
  taco: { name: "Zoom tacos", how: "Run faster for 4 minutes", price: 60, lasts: 240, powers: ["zoom"], colour: "#ffb03a" },
  sushi: { name: "Tough sushi", how: "Heal, and take half the damage for 4 minutes", price: 80, lasts: 240, powers: ["nut"], heals: true, colour: "#c4d6e8" },
  ramen: { name: "Dragon ramen", how: "Run faster and hit 50% harder for 3 minutes", price: 110, lasts: 180, powers: ["zoom", "pepper"], colour: "#ff5a3a" },
  burger: { name: "Giant burger", how: "Huge and tough for 3 minutes", price: 130, lasts: 180, powers: ["peach", "nut"], colour: "#d08a4a" },
  sundae: { name: "Lucky sundae", how: "Double coins for 2 minutes", price: 350, lasts: 120, powers: ["lemon"], colour: "#ff9ad0" },
  boba: { name: "Galaxy boba", how: "Every power at once for 90 seconds", price: 500, lasts: 90, powers: ["zoom", "pepper", "nut", "lemon", "peach"], heals: true, colour: "#c08aff" },
  buns: { name: "Hug buns", how: "Your health grows back by itself for 5 minutes", price: 70, lasts: 300, powers: [], treat: "mend", heals: true, colour: "#ff9ab0" },
  pawlatte: { name: "Paw latte", how: "Run faster for 6 minutes, and heal", price: 90, lasts: 360, powers: ["zoom"], heals: true, cafe: true, colour: "#d8a070" },
  kittycake: { name: "Kitty cake", how: "Heal, run faster and take half the damage for 5 minutes", price: 150, lasts: 300, powers: ["zoom", "nut"], heals: true, cafe: true, colour: "#ff9ac0" },
  fishcookies: { name: "Lucky fish cookies", how: "Double coins and hit 50% harder for 2 minutes", price: 380, lasts: 120, powers: ["lemon", "pepper"], cafe: true, colour: "#ffb060" },
  pancakes: { name: "Feather pancakes", how: "Dash again almost at once for 4 minutes", price: 70, lasts: 240, powers: [], treat: "feather", colour: "#e8f4ff" },
  shavedice: { name: "Blizzard ice", how: "Your hits freeze monsters for 4 minutes", price: 100, lasts: 240, powers: [], treat: "frost", colour: "#8fe0ff" },
  skewer: { name: "Bat-wing skewer", how: "Every hit on a monster heals you for 4 minutes", price: 120, lasts: 240, powers: [], treat: "bat", colour: "#e85650" },
  waffle: { name: "Brainy waffle", how: "Double experience for 3 minutes", price: 200, lasts: 180, powers: [], treat: "brain", colour: "#ffd64a" },
  pie: { name: "Miner's pie", how: "Dig faster and find twice as many crystals for 4 minutes", price: 220, lasts: 240, powers: [], treat: "digger", colour: "#c070ff" },
};
const TREAT = { mend: 5, bat: 3, frost: 1.6, brain: 2, digger: 2, feather: 0.3 }; // health a second, health a hit, seconds frozen, times, times, part of the wait
const DISH_OF = Object.fromEntries(Object.entries(MEALS).filter(([, meal]) => meal.treat).map(([key, meal]) => [meal.treat, key]));

// ---------- crystals ----------
const CRYSTALS = {
  ruby: { name: "Ruby", colour: "#ff4a70" }, amber: { name: "Amber", colour: "#ffae3a" }, jade: { name: "Jade", colour: "#4af09a" },
  sapphire: { name: "Sapphire", colour: "#5aa4ff" }, amethyst: { name: "Amethyst", colour: "#c070ff" }, prism: { name: "Rainbow crystal", colour: "#ffffff" },
};
const MINE = { hits: 5, rare: 8, back: 45, rareBack: 120, gives: [2, 4], perfect: 2 }; // back: seconds until a crystal has grown again
// hits: how much harder they hit outside the arena. The prism wand shoots like the star wand.
const GEMARMS = {
  rubyblade: { name: "Ruby blade", price: { ruby: 12, amber: 4 }, hits: 1.4, glow: "255,60,110", hues: [345, 30] },
  jadespear: { name: "Jade spear", price: { jade: 12, amber: 4 }, hits: 1.4, glow: "80,255,160", hues: [140, 60] },
  sapphirehammer: { name: "Sapphire hammer", price: { sapphire: 14, jade: 4 }, hits: 1.6, glow: "80,150,255", hues: [215, 180] },
  amethystscythe: { name: "Amethyst scythe", price: { amethyst: 14, ruby: 4 }, hits: 1.7, glow: "190,100,255", hues: [280, 330] },
  prismwand: { name: "Prism wand", price: { prism: 6, sapphire: 6, amethyst: 6 }, hits: 2, glow: "255,255,255", hues: null },
};
const JEWELS = {
  rubychain: { name: "Ruby necklace", price: { ruby: 8 }, kind: "chain", stones: ["#ff4a70"] },
  jadestuds: { name: "Jade earrings", price: { jade: 8 }, kind: "studs", stones: ["#4af09a"] },
  sapphiretiara: { name: "Sapphire tiara", price: { sapphire: 12 }, kind: "tiara", stones: ["#5aa4ff", "#c8e6ff"] },
  amberset: { name: "Golden sun set", price: { amber: 14, ruby: 4 }, kind: "set", stones: ["#ffae3a", "#ff4a70"] },
  royalset: { name: "Rainbow royal set", price: { prism: 5, amethyst: 8 }, kind: "set", stones: ["#ff4a70", "#ffae3a", "#4af09a", "#5aa4ff", "#c070ff"] },
};
const HALOS = {
  gold: { name: "Golden angel band", price: { amber: 10 }, colours: ["#ffe27a", "#fff6cc", "#ffb93a"] },
  rose: { name: "Rose angel band", price: { ruby: 10, amber: 2 }, colours: ["#ff8ab8", "#ffe0ee", "#ff4a80"] },
  frost: { name: "Frost angel band", price: { sapphire: 10, jade: 2 }, colours: ["#8ad0ff", "#f0faff", "#4a8cff"] },
  twin: { name: "Twin angel bands", price: { amethyst: 12, sapphire: 6 }, colours: ["#c88aff", "#f4e6ff", "#6ae0ff"], twin: true },
  prism: { name: "Rainbow angel band", price: { prism: 6 }, colours: null },
};
// the keys that go into the outfit are "halo-gold" and so on, so that no two things share a name
const HALOWEAR = Object.fromEntries(Object.entries(HALOS).map(([key, v]) => ["halo" + key, v]));
const BOUGHT = { ...SEAWEAR, ...CITYWEAR, ...GLASSES, ...GEMARMS, ...JEWELS, ...HALOWEAR, ...TROPHIES }; // clothes you have to buy first

// Where a hero's face is: middle x, half width of the body, half width of the head, top of the head (on a 72 wide picture, 36 is the middle).
const FACE = { pip: [32, 12, 18, 9], mochi: [33, 14, 20, 10], boulder: [28, 16, 20, 10], tock: [32, 17, 20, 8], miso: [32, 12, 19, 9], comet: [32, 12, 19, 10] };
// The blinking things on top of a hero's picture. (0, 0) is the middle of its upper edge.
function drawGems(pen, hero, fit, pose, t, front) {
  const jewel = JEWELS[fit[6]]; const halo = HALOWEAR[fit[7]];
  if (!jewel && !halo) return;
  const [bx, w, r, top] = FACE[hero];
  const x = bx - 36;
  const dip = [0, 1, 1, 0, 0, 0, 1][pose] || 0;
  if (halo) {
    const colour = (i) => (halo.colours ? halo.colours[i % 3] : `hsl(${(t * 140 + i * 60) % 360},100%,72%)`);
    (halo.twin ? [0, 1] : [0]).forEach((n) => {
      const y = top + dip - 9 - n * 8 + Math.sin(t * 2.6 + n) * 1.6;
      const rx = r * (n ? 0.62 : 0.86); const ry = rx * 0.3;
      if (!front) {
        const glow = pen.createRadialGradient(x, y, 2, x, y, rx * 1.7);
        glow.addColorStop(0, colour(0)); glow.addColorStop(1, "rgba(255,255,255,0)");
        pen.globalAlpha = 0.3 + 0.18 * Math.sin(t * 5 + n); pen.fillStyle = glow; pen.fillRect(x - rx * 1.8, y - rx * 1.2, rx * 3.6, rx * 2.4); pen.globalAlpha = 1;
      }
      const [a, b] = front ? [0, Math.PI] : [Math.PI, Math.PI * 2];
      [[6, "#2d1b3e"], [4, colour(2)], [2.2, colour(0)], [0.9, "#fff"]].forEach(([wide, c]) => { pen.strokeStyle = c; pen.lineWidth = wide; pen.beginPath(); pen.ellipse(x, y, rx, ry, 0, a, b); pen.stroke(); });
      for (let i = 0; i < 6; i += 1) { // sparks run around it
        const s = t * 2.2 * (n ? -1 : 1) + i * 1.047;
        if ((Math.sin(s) > 0) !== front) continue;
        const on = Math.max(0, Math.sin(t * 9 + i * 2)); const q = 1.5 + on * 3.5;
        const px = x + Math.cos(s) * rx; const py = y + Math.sin(s) * ry;
        pen.fillStyle = colour(i); pen.fillRect(px - q, py - 0.6, q * 2, 1.2); pen.fillRect(px - 0.6, py - q, 1.2, q * 2);
        pen.fillStyle = "#fff"; pen.fillRect(px - 1, py - 1, 2, 2);
      }
    });
  }
  if (!jewel || !front) return;
  let n = 0;
  const stone = (px, py, size) => {
    const c = jewel.stones[n % jewel.stones.length];
    const on = Math.max(0, Math.sin(t * 7 - n * 1.3));
    n += 1;
    px = Math.round(px); py = Math.round(py);
    pen.fillStyle = "#2d1b3e"; pen.fillRect(px - size - 1, py - size, size * 2 + 2, size * 2); pen.fillRect(px - size, py - size - 1, size * 2, size * 2 + 2);
    pen.fillStyle = c; pen.fillRect(px - size, py - size, size * 2, size * 2);
    pen.fillStyle = "#fff"; pen.fillRect(px - size, py - size, 1, 1);
    if (on > 0.3) { const q = on * (size + 4); pen.globalAlpha = on; pen.fillRect(px - q, py - 0.5, q * 2, 1); pen.fillRect(px - 0.5, py - q, 1, q * 2); pen.globalAlpha = 1; }
  };
  const has = (kind) => jewel.kind === kind || jewel.kind === "set";
  if (has("chain")) { // a necklace over the chest
    for (let i = -4; i <= 4; i += 1) { const px = Math.round(x + i * w * 0.19); const py = Math.round(45 + dip - Math.abs(i) * 0.8); pen.fillStyle = "#8a4a1c"; pen.fillRect(px - 1, py - 1, 3, 3); pen.fillStyle = "#ffd64a"; pen.fillRect(px - 1, py - 1, 2, 2); }
    stone(x, 48 + dip, 3);
  }
  if (has("studs")) [-1, 1].forEach((d) => stone(x + d * (r - 2), top + 27 + dip, 2));
  if (has("tiara")) {
    pen.fillStyle = "#8a4a1c"; pen.fillRect(Math.round(x - r * 0.62), top + 4 + dip, Math.round(r * 1.24), 4);
    pen.fillStyle = "#ffd64a"; pen.fillRect(Math.round(x - r * 0.6), top + 4 + dip, Math.round(r * 1.2), 2);
    [-2, -1, 0, 1, 2].forEach((i) => stone(x + i * r * 0.27, top + 3 + dip - (2 - Math.abs(i)) * 2, i ? 1.5 : 2.5));
  }
}
