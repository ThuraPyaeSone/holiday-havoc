// Pets and vehicles, and what they cost. Nothing here changes a fight.
const PETS = {
  puppy: { name: "Puppy", price: 60, call: [520, 700] },
  kitten: { name: "Kitten", price: 90, call: [900, 700] },
  bunny: { name: "Bunny", price: 120, call: [1200, 1300], hops: true },
  turtle: { name: "Turtle", price: 160, call: [260, 230] },
  jelly: { name: "Star jelly", price: 300, call: [700, 1400], floats: 10 },
  dragon: { name: "Baby dragon", price: 500, call: [300, 520], floats: 6 },
  // only in the pet shop on the shopping street
  panda: { name: "Panda cub", price: 600, city: true, call: [340, 420] },
  axolotl: { name: "Axolotl", price: 700, city: true, call: [980, 1240], floats: 5 },
  cloudlamb: { name: "Cloud lamb", price: 800, city: true, call: [620, 500], floats: 12 },
  robopup: { name: "Robo pup", price: 1000, city: true, call: [1400, 900] },
  unicorn: { name: "Unicorn foal", price: 1400, city: true, call: [900, 1350], hops: true },
  phoenix: { name: "Phoenix chick", price: 2000, city: true, call: [1100, 1700], floats: 14 },
  arcticfox: { name: "Arctic fox", price: 1200, city: true, call: [760, 1040], note: "White in winter, brown in summer, like the real ones." },
  ninetail: { name: "Nine-tailed fox", price: 12000, city: true, fire: "255,120,180", call: [880, 1480] },
  moontail: { name: "Midnight nine-tail", price: 18000, city: true, fire: "110,235,255", call: [660, 1320] },
  // cats who look for a home in the cat cafe
  calico: { name: "Calico cat", price: 300, cafe: true, call: [900, 700] },
  ginger: { name: "Ginger tabby", price: 300, cafe: true, call: [820, 620] },
  tuxedo: { name: "Tuxedo cat", price: 400, cafe: true, call: [860, 660] },
  siamese: { name: "Siamese cat", price: 500, cafe: true, call: [1080, 760] },
  midnight: { name: "Midnight cat", price: 600, cafe: true, call: [760, 600] },
  foldy: { name: "Fold-eared cat", price: 700, cafe: true, call: [980, 820] },
  ragdoll: { name: "Ragdoll cat", price: 800, cafe: true, call: [940, 740] },
  // they glitter wherever they go
  goldcat: { name: "Shiny golden kitty", price: 5000, city: true, shiny: "255,220,110", call: [960, 760] },
  golddog: { name: "Shiny golden puppy", price: 6000, city: true, shiny: "255,214,100", call: [560, 740] },
  icebunny: { name: "Shiny crystal bunny", price: 9000, city: true, shiny: "170,230,255", call: [1260, 1500], hops: true },
  goldtail: { name: "Shiny golden nine-tail", price: 30000, city: true, shiny: "255,220,110", fire: "255,190,60", call: [980, 1620] },
  // only for the crown crystals of the islands
  kinglion: { name: "Shiny lion king", price: 420, crown: true, shiny: "255,214,100", fire: "255,190,60", call: [220, 140] },
  gemdrake: { name: "Shiny crystal dragon", price: 750, crown: true, shiny: "190,150,255", fire: "120,255,240", call: [330, 190] },
  starfox: { name: "Shiny star fox", price: 15000, city: true, shiny: "214,170,255", call: [840, 1320] },
};
// up: how high the seat is from the side, front and back. back: how far behind the
// middle you sit. over: you stand on it, so it is drawn in front of your feet.
const RIDES = {
  // funky: you sit inside. rim: how high the opening is (side, front, back), hole: how wide it is, trail: what it leaves behind
  teacup: { name: "Spinning teacup", price: 100, funky: true, speed: 1.6, up: [44, 44, 44], rim: [42, 42, 42], hole: 33, back: 0, wide: 46, trail: ["puff", "rgba(255,255,255,.4)"] },
  coffee: { name: "Coffee to go", price: 200, funky: true, speed: 1.8, up: [48, 48, 48], rim: [48, 48, 48], hole: 31, back: 2, wide: 38, trail: ["puff", "rgba(255,244,226,.45)"] },
  cupcake: { name: "Cupcake", price: 300, funky: true, speed: 1.9, up: [46, 46, 46], rim: [46, 46, 46], hole: 22, back: 0, wide: 42, trail: ["dot", "#ff9ad0", "#8fe0f0", "#ffd64a"] },
  bathtub: { name: "Bubble bath", price: 400, funky: true, speed: 1.9, up: [42, 42, 42], rim: [42, 42, 42], hole: 34, back: 6, wide: 50, trail: ["ring", "#bff0ff", "#ffd0ec", "#ffffff"] },
  ramen: { name: "Ramen bowl", price: 500, funky: true, speed: 2, up: [40, 40, 40], rim: [40, 40, 40], hole: 34, back: 0, wide: 46, trail: ["puff", "rgba(255,255,255,.4)"] },
  pumpkin: { name: "Pumpkin coach", price: 600, funky: true, speed: 2.05, up: [46, 46, 46], rim: [46, 46, 46], hole: 26, back: 0, wide: 44, glow: 90, trail: ["dot", "#ffb03a", "#ffe27a"] },
  sushi: { name: "Sushi racer", price: 700, funky: true, speed: 2.2, up: [44, 44, 44], rim: [44, 44, 44], hole: 21, back: 0, wide: 50, trail: ["dot", "#ffffff", "#ffa270"] },
  xmastree: { name: "Christmas tree", price: 800, funky: true, speed: 2.2, up: [45, 45, 45], rim: [46, 46, 46], hole: 20, back: 0, wide: 50, glow: 120, trail: ["dot", "#ffffff", "#ffd64a", "#ee4256"] },
  lantern: { name: "Glowing lantern", price: 1000, funky: true, speed: 2.3, up: [47, 47, 47], rim: [47, 47, 47], hole: 24, back: 0, wide: 40, floats: 12, glow: 170, trail: ["dot", "#ffd64a", "#ff7a3c"] },
  loo: { name: "Royal toilet", price: 1200, funky: true, speed: 2.35, up: [38, 37, 55], rim: [38, 36, 55], hole: 27, back: -6, wide: 50, trail: ["ring", "#8fd0ff", "#ffffff"] },
  disco: { name: "Disco ball", price: 1500, funky: true, speed: 2.4, up: [47, 47, 47], rim: [47, 47, 47], hole: 19, back: 0, wide: 42, glow: 150, trail: ["dot", "#ff5ea0", "#5ee0ff", "#ffe27a"] },
  // only for the crown crystals of the islands
  warboat: { name: "Shiny little battleship", price: 220, crown: true, funky: true, speed: 3.1, up: [44, 44, 44], rim: [43, 43, 43], hole: 30, back: 6, wide: 50, glow: 90, trail: ["ring", "#8fd0ff", "#ffffff", "#ffd64a"] },
  starthrone: { name: "Shiny star throne", price: 480, crown: true, funky: true, speed: 3.6, up: [40, 40, 40], rim: [40, 40, 40], hole: 26, back: 0, wide: 46, floats: 14, glow: 170, trail: ["dot", "#ffd64a", "#ff8ad0", "#8fe8ff", "#ffffff"] },
  // not sold any more, but whoever has one keeps it
  scooter: { name: "Scooter", price: 80, old: true, speed: 1.5, over: true, up: [6, 6, 6], back: 4, wide: 20 },
  kart: { name: "Go-kart", price: 200, old: true, speed: 1.9, up: [21, 21, 22], back: 6, wide: 44 },
  bubble: { name: "Bubble car", price: 350, old: true, speed: 2, up: [27, 30, 29], back: 4, wide: 50 },
  duck: { name: "Duck car", price: 500, old: true, speed: 2, up: [29, 31, 31], back: 5, wide: 48 },
  truck: { name: "Monster truck", price: 700, old: true, speed: 2.1, up: [41, 41, 40], back: 7, wide: 52 },
  // only in the car showroom on the shopping street
  banana: { name: "Banana car", price: 900, city: true, speed: 2.1, up: [24, 27, 27], back: 4, wide: 52 },
  shark: { name: "Shark car", price: 1200, city: true, speed: 2.15, up: [28, 29, 29], back: 5, wide: 50 },
  donut: { name: "Flying donut", price: 1500, city: true, speed: 2.3, up: [24, 24, 24], back: 0, wide: 40, floats: 10 },
  racer: { name: "Neon racer", price: 2000, city: true, speed: 2.5, up: [24, 24, 24], back: 8, wide: 54 },
  rocketcar: { name: "Rocket car", price: 3000, city: true, speed: 2.65, up: [27, 28, 28], back: 4, wide: 54 },
  // you sit sideways on these two
  carpet: { name: "Magic carpet", price: 8000, city: true, craft: true, aside: true, flies: true, high: 52, speed: 2.4, up: [17, 17, 17], back: 4, wide: 52 },
  unisteed: { name: "Rainbow unicorn", price: 12000, city: true, craft: true, aside: true, speed: 2.75, up: [66, 66, 66], back: 7, wide: 38 },
  // luxury: from the hangar at Coral Bay or the car showroom. high: how high it flies
  limo: { name: "Limousine", price: 40000, luxury: true, craft: true, speed: 2.6, up: [39, 39, 39], back: -12, wide: 78 },
  balloon: { name: "Hot-air balloon", price: 50000, luxury: true, craft: true, flies: true, high: 66, speed: 1.9, up: [27, 27, 27], back: 0, wide: 30 },
  heli: { name: "Helicopter", price: 80000, luxury: true, craft: true, flies: true, high: 72, speed: 2.8, up: [52, 52, 52], back: -4, wide: 58 },
  plane: { name: "Airplane", price: 120000, luxury: true, craft: true, flies: true, high: 84, speed: 3.2, up: [52, 52, 52], back: 3, wide: 66 },
  jet: { name: "Private jet", price: 300000, luxury: true, craft: true, flies: true, high: 92, speed: 3.6, up: [58, 58, 58], back: -11, wide: 84 },
  goldheli: { name: "Golden helicopter", price: 750000, luxury: true, craft: true, flies: true, high: 78, speed: 3.8, up: [52, 52, 52], back: -4, wide: 58 },
  skydragon: { name: "Sky dragon", price: 0, prize: true, flies: true, speed: 2.7, up: [30, 30, 30], back: 0, wide: 46, floats: 30 }, // only from the wheel
  skywhale: { name: "Star whale", price: 0, prize: true, flies: true, speed: 2.8, up: [70, 70, 70], back: 0, wide: 62, floats: 14 }, // and so is this one
  saucer: { name: "Flying saucer", price: 1000, old: true, speed: 2.4, up: [25, 25, 25], back: 0, wide: 44, floats: 9 },
};

// What everything in the game pays.
const PAY = {
  start: 100, // a gift, so everybody can buy something small straight away
  fish: (points, golden, perfect) => Math.round((20 + points * 20) * (golden ? 4 : 1) * (perfect ? 1.25 : 1)),
  newFish: 50, // the first one of a kind
  contest: 200, // winning a fishing contest
  pearl: 40,
  friends: 15, // more if real friends took part
  game: 4, // a mini game
  record: 12, // and more for a new best score
};

// e0 to e11 are pictures in art/ui.
const EMOTES = ["e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10", "e11", "Follow me!", "Nice one!", "Help!", "Again?", "Good game!", "Be right back"];

// Every pet has a spot next to its owner, on the side they are not walking to, and strolls there.
// When the owner turns round, it slips past behind them. If a wall is in between, it takes the path its owner took.
// gap: how far away the spot is. row: how much higher on the ground. wall(x, y): can nobody walk there?
function petClearWay(x, y, x2, y2, wall) {
  const n = Math.ceil(Math.hypot(x2 - x, y2 - y) / 12);
  for (let i = 1; i <= n; i += 1) if (wall(x + (x2 - x) * i / n, y + (y2 - y) * i / n)) return false;
  return true;
}
function petWalk(pet, x, y, dt, near = 3) { // smoothly: it starts late, stops for good and never overshoots
  const dx = x - pet.x; const dy = y - pet.y; const far = Math.hypot(dx, dy);
  pet.moving = far > (pet.moving ? near : near + 11);
  pet.pace = (pet.pace || 0) + ((pet.moving ? Math.max(50, Math.min(900, far * 5)) : 0) - (pet.pace || 0)) * Math.min(1, dt * 12);
  if (!pet.moving) return;
  const go = Math.min(1, pet.pace * dt / far);
  pet.x += dx * go; pet.y += dy * go;
  pet.turned = (pet.turned || 0) + dt;
  if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 0.4 && Math.sign(dx) !== pet.face && pet.turned > 0.2) { pet.face = Math.sign(dx); pet.turned = 0; }
}
function stepPet(pet, owner, dt, gap = 60, row = 3, wall = () => false) {
  pet.joy = Math.max(0, (pet.joy || 0) - dt);
  if (!pet.side) { pet.side = -owner.face || -1; pet.turn = 0; pet.ox = owner.x; }
  if (Math.hypot(owner.x - pet.x, owner.y - pet.y) > 460) { pet.x = owner.x + pet.side * gap; pet.y = owner.y - row; pet.trail = []; } // left far behind
  const went = (owner.x - pet.ox) * -pet.side; pet.ox = owner.x; // how far the owner walked away from it
  pet.turn = Math.max(0, Math.min(30, pet.turn - went));
  if (pet.turn > 18) { pet.side = -pet.side; pet.turn = 0; }
  const last = pet.trail[pet.trail.length - 1];
  if (!last || Math.hypot(owner.x - last.x, owner.y - last.y) > 8) { pet.trail.push({ x: owner.x, y: owner.y }); if (pet.trail.length > 70) pet.trail.shift(); }
  if (wall(owner.x, owner.y)) wall = () => false; // the owner flies, or stands in something
  const spot = [[gap, row], [gap * 0.7, row], [-gap, row], [-gap * 0.7, row], [gap * 0.5, -26], [-gap * 0.5, -26], [gap * 0.5, 30], [-gap * 0.5, 30]].map(([x, up]) => [owner.x + pet.side * x, owner.y - up]).find(([x, y]) => petClearWay(owner.x, owner.y, x, y, wall)) || [owner.x, owner.y - 6];
  let [x, y] = spot;
  if (petClearWay(pet.x, pet.y, x, y, wall)) {
    while (pet.trail.length > 1 && Math.hypot(pet.trail[1].x - pet.x, pet.trail[1].y - pet.y) <= Math.hypot(pet.trail[0].x - pet.x, pet.trail[0].y - pet.y)) pet.trail.shift();
    const dx = pet.x - owner.x; // on the wrong side: round behind the owner, not in front
    if (dx * (x - owner.x) < 0 && Math.abs(dx) < gap * 1.3 && !wall(owner.x, owner.y - 24)) y = Math.min(y, owner.y - 24);
  } else { // follow the path
    while (pet.trail.length > 1 && (Math.hypot(pet.trail[0].x - pet.x, pet.trail[0].y - pet.y) < 12 || petClearWay(pet.x, pet.y, pet.trail[1].x, pet.trail[1].y, wall))) pet.trail.shift();
    x = pet.trail[0].x; y = pet.trail[0].y;
  }
  petWalk(pet, x, y, dt);
}
