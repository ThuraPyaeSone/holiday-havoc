// Helpers and pets who don't do chores: as long as they work, you earn more. They stroll around where they work.
const CREW = {
  crops: {
    molly: { name: "Molly the radish", price: 15000, more: 0.25, how: "Farming pet. Every plant gives 25% more" },
    zip: { name: "Zip the rabbit", price: 30000, speed: 0.25, how: "Farming pet. Plants grow 25% faster" },
    goldie: { name: "Goldie the chick", price: 60000, gold: 1, how: "Farming pet. Twice as many plants turn golden" },
    sprout: { name: "Doctor Sprout", price: 150000, more: 0.5, how: "Worker. Every plant gives 50% more" },
    maple: { name: "Maple the trader", price: 250000, share: 0.2, how: "Worker. When Digby sells, you keep 70% instead of 50%" },
  },
  farm: {
    daisy: { name: "Daisy the sheepdog", price: 12000, speed: 0.3, how: "Farming pet. Animals grow up 30% faster" },
    lulu: { name: "Lulu the lucky cat", price: 50000, gold: 0.1, how: "Farming pet. One animal in ten sells for 4 times as much" },
    truffle: { name: "Chef Truffle", price: 120000, more: 0.5, how: "Worker. Animals and meat sell for 50% more" },
    hazel: { name: "Hazel the trader", price: 200000, share: 0.2, how: "Worker. When Bramble sells, you keep 80% of the profit instead of 60%" },
  },
  skyline: {
    penny: { name: "Penny the agent", price: 400000, rent: 0.5, how: "Worker. She finds better tenants: 50% more rent" },
    olli: { name: "Olli's roof cafe", price: 1200000, rent: 1, how: "Worker. Tenants love his cakes: the rent goes up by another 100%" },
    breezy: { name: "Breezy the engineer", price: 1500000, park: 0.5, how: "Worker. The windmills and the rainbow well bring 50% more" },
    luna: { name: "Luna the star manager", price: 2000000, show: 0.1, how: "Worker. Films and rockets bring back 10% more" },
  },
};

function makeCrew(place, help, [x0, x1, y0, y1]) { // help: 0 not hired, 1 resting, 2 working
  const all = CREW[place]; const pics = {};
  const pic = (name) => { if (!pics[name]) { pics[name] = new Image(); pics[name].src = "art/farm/" + name + ".png"; } return pics[name]; };
  const any = (a, b) => a + Math.random() * (b - a);
  const walk = Object.fromEntries(Object.keys(all).map((key, i, list) => { const x = x0 + (x1 - x0) * (i + 0.5) / list.length; const y = any(y0, y1); return [key, { x, y, tx: x, ty: y, rest: any(1, 5), face: 1, moving: false }]; }));
  return {
    sum: (what) => Object.keys(all).reduce((n, key) => n + (help()[key] === 2 ? all[key][what] || 0 : 0), 0),
    step(dt) { Object.entries(walk).forEach(([key, o]) => { if (help()[key] !== 2) { o.moving = false; return; } const dx = o.tx - o.x; const dy = o.ty - o.y; const far = Math.hypot(dx, dy); o.moving = far > 3; if (o.moving) { const v = Math.min(1, 52 * dt / far); o.x += dx * v; o.y += dy * v; if (Math.abs(dx) > 1) o.face = Math.sign(dx); } else if ((o.rest -= dt) <= 0) { o.rest = any(2, 7); o.tx = Math.max(x0, Math.min(x1, o.x + any(-220, 220))); o.ty = any(y0, y1); } }); },
    things(list, c, t, text) { Object.entries(walk).forEach(([key, o]) => { if (help()[key]) list.push({ y: o.y, draw() {
      const image = pic(key + (o.moving ? Math.floor(t * 7) % 2 : Math.floor(t * 1.6) % 2)); if (!image.complete || !image.naturalWidth) return;
      c.fillStyle = "rgba(43,28,80,.28)"; c.beginPath(); c.ellipse(o.x, o.y - 1, 16, 5, 0, 0, 7); c.fill();
      c.save(); c.translate(Math.round(o.x), Math.round(o.y)); c.scale(o.face, 1); c.drawImage(image, -29, -64); c.restore();
      text(c, help()[key] === 1 ? "z z z" : key[0].toUpperCase() + key.slice(1), o.x, o.y - 70, 13);
    } }); }); },
  };
}
