// Pets and vehicles, and what they cost. Nothing here changes a fight.
const PETS = {
  puppy: { name: "Puppy", price: 60, call: [520, 700] },
  kitten: { name: "Kitten", price: 90, call: [900, 700] },
  bunny: { name: "Bunny", price: 120, call: [1200, 1300], hops: true },
  turtle: { name: "Turtle", price: 160, call: [260, 230] },
  jelly: { name: "Star jelly", price: 300, call: [700, 1400], floats: 10 },
  dragon: { name: "Baby dragon", price: 500, call: [300, 520], floats: 6 },
};
// up: how high the seat is from the side, front and back. back: how far behind the
// middle you sit. over: you stand on it, so it is drawn in front of your feet.
const RIDES = {
  scooter: { name: "Scooter", price: 80, speed: 1.5, over: true, up: [6, 6, 6], back: 4, wide: 20 },
  kart: { name: "Go-kart", price: 200, speed: 1.9, up: [21, 21, 22], back: 6, wide: 44 },
  bubble: { name: "Bubble car", price: 350, speed: 2, up: [27, 30, 29], back: 4, wide: 50 },
  duck: { name: "Duck car", price: 500, speed: 2, up: [29, 31, 31], back: 5, wide: 48 },
  truck: { name: "Monster truck", price: 700, speed: 2.1, up: [41, 41, 40], back: 7, wide: 52 },
  saucer: { name: "Flying saucer", price: 1000, speed: 2.4, up: [25, 25, 25], back: 0, wide: 44, floats: 9 },
};

// What everything in the game pays.
const PAY = {
  start: 100, // a gift, so everybody can buy something small straight away
  fish: (points, golden) => (2 + points * 3) * (golden ? 2 : 1),
  pearl: 5,
  ko: 5,
  win: 25, // a fight or a fishing contest
  friends: 15, // more if real friends took part
  game: 4, // a mini game
  record: 12, // and more for a new best score
  boss: 60,
  quest: 40,
  allQuests: 60,
};

// e0 to e11 are pictures in art/ui.
const EMOTES = ["e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10", "e11", "Follow me!", "Nice one!", "Help!", "Again?", "Good game!", "Be right back"];

// A pet walks along the path its owner took, so it never cuts through walls or water.
function stepPet(pet, owner, dt) {
  const last = pet.trail[pet.trail.length - 1] || pet;
  const far = Math.hypot(owner.x - pet.x, owner.y - pet.y);
  if (far > 420) { pet.x = owner.x - owner.face * 26; pet.y = owner.y; pet.trail = []; }
  if (Math.hypot(owner.x - last.x, owner.y - last.y) > 5) pet.trail.push({ x: owner.x, y: owner.y });
  pet.moving = false;
  let left = far > 38 ? Math.max(110, far * 3.2) * dt : 0;
  while (left > 0 && pet.trail.length) {
    const next = pet.trail[0];
    const dx = next.x - pet.x;
    const dy = next.y - pet.y;
    const step = Math.hypot(dx, dy);
    if (Math.abs(dx) > 1) pet.face = dx > 0 ? 1 : -1;
    pet.moving = true;
    if (step <= left) { pet.x = next.x; pet.y = next.y; pet.trail.shift(); left -= step; } else { pet.x += dx / step * left; pet.y += dy / step * left; left = 0; }
  }
  if (!pet.moving && far < 60) pet.face = owner.x >= pet.x ? 1 : -1;
  pet.joy = Math.max(0, (pet.joy || 0) - dt);
}
