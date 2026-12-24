// The fight itself: attacks, skills, damage and training bots. It draws and
// decides nothing about rooms or rounds, so it can also run fights on its own.
//
// Balance: every hero has the same health, speed and basic attack. Only the two
// skills differ. balance.html plays many bot fights to compare the heroes.
// What the arena pays, in coins, gems and points on the prize road.
const ARENA = {
  ko: { bot: 25, friend: 50 }, // one knockout
  win: { ranked: 250, last: 200, duel: 200, team: 250, boss: 500 },
  easy: 100, // King Pinch, beaten with a potion
  gems: { win: 2, boss: 6 },
  friends: 100, // more if real friends took part
  lost: 50, draw: 80,
  each: 0.2, streak: 5, // every win in a row pays 20% more, up to 5 times
  points: { ko: 1, win: 5 },
  road: [{ at: 10, coins: 200, potions: 1 }, { at: 25, coins: 300, gems: 5 }, { at: 50, coins: 500, potions: 2 }, { at: 80, coins: 700, gems: 10 }, { at: 120, coins: 1000, potions: 3 },
    { at: 170, coins: 1300, gems: 15 }, { at: 230, coins: 1600, gems: 15, potions: 2 }, { at: 300, coins: 2500, gems: 25, potions: 3 }],
  more: { every: 80, coins: 1000, gems: 10, potions: 1 }, // and it goes on for ever
};
const BATTLE = {
  HP: 120,
  HIT: { damage: 5, reach: 50, every: 0.5 },
  // What you carry decides the basic attack. These shoot; everything else, and bare hands, is melee.
  // A shot hurts less than a blow, can miss, and slows the shooter for a moment, so melee can catch up.
  RANGED: {
    blaster: { damage: 5, every: 0.9, range: 135, radius: 13, speed: 330, push: 60 }, // short and wide
    gear: { damage: 5, every: 0.87, range: 165, radius: 11, speed: 300, push: 50 },
    bow: { damage: 7, every: 1.2, range: 215, radius: 7, speed: 460, push: 50 }, // far, fast and narrow
    sling: { damage: 4, every: 0.6, range: 175, radius: 8, speed: 360, push: 30 }, // small and quick
    wand: { damage: 5, every: 0.86, range: 175, radius: 9, speed: 230, push: 30, turn: 2.4 }, // slow stars that follow a little
  },
  // Out of treasure chests, for a short time: about twice as strong as a normal weapon. See chests.js.
  CRAZY: {
    duck: { damage: 14, every: 0.85, range: 230, radius: 14, speed: 270, push: 220, blast: 58 },
    trumpet: { damage: 13, every: 0.7, range: 190, radius: 36, speed: 420, push: 260, pierce: true },
    bees: { damage: 5, every: 0.75, range: 260, radius: 10, speed: 210, push: 40, turn: 7, count: 3 },
    fish: { damage: 17, every: 0.8, range: 84, radius: 84, push: 360, slam: true },
    pizza: { damage: 8, every: 0.85, range: 340, radius: 20, speed: 390, push: 120, pierce: true, back: true }, // out and home again
    bubbles: { damage: 5, every: 0.75, range: 185, radius: 14, speed: 160, push: 60, count: 5, fan: 0.3 },
    cactus: { damage: 7, every: 0.75, range: 150, radius: 12, speed: 390, push: 90, count: 8, ring: true }, // all around you
    magnet: { damage: 12, every: 0.7, range: 240, radius: 32, speed: 470, push: -260, pierce: true }, // pulls
    popcorn: { damage: 4, every: 0.2, range: 175, radius: 10, speed: 400, push: 25, wild: 0.36 },
    boom: { damage: 60, every: 0.7, range: 380, radius: 22, speed: 680, push: 280, blast: 92 }, // the bought one: knocks out everything at once, see mighty() in game.js
    rainbow: { damage: 5, every: 0.28, range: 300, radius: 12, speed: 900, push: 30, pierce: true },
  },
  AIMING: 0.6, // how fast you walk just after a shot
  // damage is the same for everyone: 14 for the first skill, 24 for the second
  SKILLS: {
    pip: [
      { name: "Confetti rocket", icon: "pip1", cd: 6, range: 210, damage: 14, radius: 50, speed: 380 },
      { name: "Party popper", icon: "pip2", cd: 14, range: 154, damage: 24, wait: 0.34 },
    ],
    mochi: [
      { name: "Dumpling toss", icon: "mochi1", cd: 6, range: 190, damage: 14, radius: 44, wait: 0.38 },
      { name: "Steam cloud", icon: "mochi2", cd: 14, range: 80, damage: 4, radius: 68, time: 2.45, tick: 0.4 }, // 6 puffs of 4
    ],
    boulder: [
      { name: "Lid charge", icon: "boulder1", cd: 6, range: 125, damage: 14, radius: 20, speed: 430, push: 110 },
      { name: "Belly flop", icon: "boulder2", cd: 14, range: 78, damage: 24, radius: 58, wait: 0.56, push: 110 },
    ],
    tock: [
      { name: "Gear return", icon: "tock1", cd: 6, range: 170, damage: 7, radius: 28, speed: 340 }, // 7 out and 7 back
      { name: "Slow time", icon: "tock2", cd: 14, range: 80, damage: 24, radius: 92, wait: 0.89 },
    ],
    miso: [
      { name: "Yarn ball", icon: "miso1", cd: 6, range: 200, damage: 14, radius: 24, speed: 330 }, // rolls through everybody
      { name: "Giant paw", icon: "miso2", cd: 14, range: 110, damage: 24, radius: 62, wait: 0.52 },
    ],
    comet: [
      { name: "Carrot comet", icon: "comet1", cd: 6, range: 190, damage: 14, radius: 56, wait: 0.36 },
      { name: "Moon hop", icon: "comet2", cd: 14, range: 78, damage: 24, radius: 72, wait: 0.5, push: 110 },
    ],
    // King Pinch, for everyone together. The circles show where to run from.
    boss: [
      { name: "Falling rocks", damage: 18, radius: 46, range: 400, wait: 1.05 },
      { name: "Claw slam", damage: 26, radius: 104, range: 90, wait: 0.95 },
      { name: "Bubble ring", damage: 12, radius: 16, range: 330, speed: 150 },
    ],
  },
};

// env: blocked(x, y), hit(from, target, damage, kx, ky, slow), sound(name, x, y), shake(size, x, y), calm(), cast(fighter, slot, x, y, tx, ty)
function makeBattle(env) {
  let shots = [];
  let sparks = [];
  let lights = []; // short flashes of light
  let marks = []; // rings, rays and cracks
  let mood = 0; // 0 is daylight; big skills dim the arena up to 1
  let clock = 0;
  const alive = (f) => !f.dead && f.hp > 0;

  function fighter(f) { // adds what a fighter needs to any hero
    return Object.assign(f, { hp: BATTLE.HP, dead: false, cd: [0, 0, 0], shield: 0, slow: 0, flash: 0, swing: 0, aiming: 0, kx: 0, ky: 0, quiet: 99, dir: [f.face || 1, 0], busy: 0, dash: null });
  }

  const armKey = (f) => { if (f.crazy && Object.hasOwn(BATTLE.CRAZY, f.crazy)) return f.crazy; const key = f.fit ? f.fit[4] : f.arm; if (key === "prismwand") return "wand"; return key && Object.hasOwn(BATTLE.RANGED, key) ? key : ""; };
  const armOf = (f) => BATTLE.CRAZY[armKey(f)] || BATTLE.RANGED[armKey(f)] || null;

  function nearest(f, all, range = Infinity) {
    let best = null;
    all.forEach((o) => {
      if (o === f || !alive(o) || env.ally?.(f, o)) return;
      const d = Math.max(0, Math.hypot(o.x - f.x, o.y - f.y) - (o.girth || 0));
      if (d < range) { range = d; best = o; }
    });
    return best;
  }

  // ---------- light and marks ----------
  const quiet = Boolean(env.quiet); // no pictures when bots fight without a screen
  const glow = (x, y, r, colour, life = 0.35) => { if (!quiet) lights.push({ x, y, r, colour, life, max: life }); };
  const mark = (kind, x, y, r, colour, life, more) => { if (!quiet) marks.push({ kind, x, y, r, colour, life, max: life, ...more }); };
  const wave = (x, y, r, colour, wide = 5, life = 0.4) => mark("wave", x, y, r, colour, life, { wide });
  const rays = (x, y, r, colour, life = 0.28) => mark("rays", x, y, r, colour, life, { turn: Math.random() * 6 });
  function cracks(x, y, r) {
    const paths = Array.from({ length: 16 }, (_, i) => { // short broken pieces, more of them near the middle
      const a = (i + Math.random() * 0.6) / 16 * 6.283;
      const size = i % 2 ? 0.55 : 0.8 + Math.random() * 0.3;
      const from = i % 2 ? 0.25 : 0.5;
      return [from, from + 0.16, from + 0.3].map((k) => { const w = a + (Math.random() - 0.5) * 0.45; return [Math.cos(w) * r * k * size, Math.sin(w) * r * k * size / 1.25]; });
    }).filter((path) => path.every(([dx, dy]) => !env.blocked(x + dx, y + dy))); // only in the sand
    mark("crack", x, y, r, "", 1.2, { paths });
  }
  function impact(f) { // a blow lands
    glow(f.x, f.y - 26, 46, "255,240,190", 0.16);
    rays(f.x, f.y - 26, 24, "#fff", 0.16);
  }
  function fall(f) { // a knockout
    glow(f.x, f.y - 20, 150, "255,214,120", 0.7);
    rays(f.x, f.y - 24, 74, "#ffe97a", 0.5);
    wave(f.x, f.y, 90, "#ffd64a", 6, 0.6);
    env.shake(0.3, f.x, f.y);
  }

  // Aims at the closest rival in range, or else straight ahead.
  function use(f, hero, slot, all, aim = null) {
    if (!alive(f) || f.cd[slot] > 0 || f.busy > 0 || f.dash) return false;
    const arm = slot ? null : armOf(f);
    const skill = slot ? BATTLE.SKILLS[hero][slot - 1] : arm || BATTLE.HIT;
    const range = slot ? skill.range + (skill.radius || 0) * 0.6 : arm ? arm.range + 20 : skill.reach + 30;
    const rival = aim || nearest(f, all, Math.max(range, 90));
    let [dx, dy] = rival ? [rival.x - f.x, rival.y - f.y] : f.dir;
    const far = Math.hypot(dx, dy) || 1;
    dx /= far; dy /= far;
    const reach = rival ? Math.min(far, skill.range || 0) : (skill.range || 0) * 0.8;
    f.cd[slot] = slot ? skill.cd : skill.every;
    const tx = f.x + dx * reach;
    const ty = f.y + dy * reach;
    launch(f, hero, slot, f.x, f.y, dx, dy, tx, ty, true);
    env.cast(f, slot, dx, dy, tx, ty);
    return true;
  }

  // mine: only the attacker's own device decides who was hit; elsewhere it is just for show.
  function launch(f, hero, slot, x, y, dx, dy, tx, ty, mine) {
    if (Math.abs(dx) > 0.15) f.face = dx > 0 ? 1 : -1;
    f.dir = [dx, dy];
    f.swing = 0.3;
    const arm = slot ? null : armOf(f);
    const skill = slot ? BATTLE.SKILLS[hero][slot - 1] : arm || BATTLE.HIT;
    const kind = slot ? hero + slot : arm ? (arm.slam ? "slam" : "shoot") : "swing";
    const noise = arm ? "shoot" + armKey(f) : kind;
    const shot = { f, hero, kind, skill, x, y, dx, dy, tx, ty, sx: x, sy: y, mine, t: 0, struck: new Set() };
    if (arm) { shot.look = noise.slice(5); f.aiming = arm.slam ? 0 : Math.min(0.55, arm.every * 0.6); }
    if (shot.look === "boom") { shot.skin = Object.hasOwn(GUNSKINS, f.gun) ? f.gun : "thunder"; shot.x += dx * 46; shot.y += dy * 46; glow(shot.x + dx * 30, shot.y - 30, 90, "255,190,80", 0.18); spray(shot.x + dx * 34, shot.y - 32, 12, GUNSKINS[shot.skin].ink, 170, "star"); }
    if (arm && arm.wild) { const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * arm.wild; shot.dx = Math.cos(a); shot.dy = Math.sin(a); }
    for (let i = 1; arm && i < (arm.count || 1); i += 1) { // the others fan out
      const a = Math.atan2(dy, dx) + (arm.ring ? i / arm.count * 6.283 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (arm.fan || 0.5));
      shots.push({ ...shot, dx: Math.cos(a), dy: Math.sin(a), struck: new Set() });
    }
    if (!mine) { shots.push(shot); env.sound(noise, x, y); if (slot) charge(shot); return; }
    if (["pip2", "boulder2", "miso2", "comet2"].includes(kind)) f.busy = skill.wait;
    if (kind === "tock2") f.busy = 0.25;
    if (kind === "boulder1") f.dash = { dx, dy, left: skill.range };
    shots.push(shot);
    env.sound(noise, x, y);
    if (slot) charge(shot);
  }

  const TINT = { pip: "255,120,190", mochi: "255,190,150", boulder: "150,200,255", tock: "255,214,90", miso: "255,140,130", comet: "190,170,255", boss: "255,120,70" };
  function charge({ f, hero, kind }) { // a gathering of light as a skill starts
    glow(f.x, f.y - 28, kind.endsWith("2") ? 120 : 70, TINT[hero], 0.4);
    wave(f.x, f.y, 40, `rgb(${TINT[hero]})`, 3, 0.3);
  }

  function strike(shot, target, push = 120, slow = 0, dx = 0, dy = 0) {
    if (!dx && !dy) { dx = target.x - shot.x; dy = target.y - shot.y; }
    const far = Math.hypot(dx, dy) || 1;
    env.hit(shot.f, target, shot.skill.damage, dx / far * push, dy / far * push, slow);
  }
  const around = (shot, all, radius, x = shot.x, y = shot.y) => all.filter((o) => o !== shot.f && alive(o) && !env.ally?.(shot.f, o) && Math.hypot(o.x - x, (o.y - y) * 1.15) < radius + 8 + (o.girth || 0));
  function once(shot, list, push, slow) {
    if (!shot.mine) return;
    list.forEach((o) => { if (!env.ally?.(shot.f, o) && !shot.struck.has(o)) { shot.struck.add(o); strike(shot, o, push, slow); } });
  }

  const PARTY = ["#ff5e78", "#ffd64a", "#5cced4", "#ffffff", "#b276d4"];
  function spray(x, y, many, colours, fast = 130, shape = "dot") {
    if (quiet) return;
    for (let i = 0; i < many && sparks.length < 320; i += 1) {
      const a = Math.random() * 6.283;
      const v = fast * (0.3 + Math.random() * 0.7);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 30, life: 0.35 + Math.random() * 0.4, colour: colours[Math.floor(Math.random() * colours.length)], shape });
    }
  }

  const STEP = {
    swing(s, all) {
      if (s.t >= 0.08 && !s.gone) {
        s.gone = true;
        s.x = s.f.x; s.y = s.f.y;
        const near = all.filter((o) => {
          if (o === s.f || !alive(o)) return false;
          const ox = o.x - s.x;
          const oy = o.y - s.y;
          const d = Math.hypot(ox, oy);
          return d < BATTLE.HIT.reach + (o.girth || 0) && (d < 16 + (o.girth || 0) || (ox * s.dx + oy * s.dy) / d > 0.35);
        });
        once(s, near, 90);
      }
      return s.t < 0.22;
    },
    slam(s, all) {
      if (s.t < 0.1) return true;
      if (!s.gone) {
        s.gone = true;
        s.x = s.f.x + s.dx * 24; s.y = s.f.y + s.dy * 24;
        spray(s.x, s.y - 6, 34, ["#8fe0f0", "#fff", "#5cced4"], 300);
        spray(s.x, s.y - 6, 8, ["rgba(255,255,255,.7)"], 110, "puff");
        wave(s.x, s.y, s.skill.radius * 1.2, "#fff", 8, 0.4);
        wave(s.x, s.y, s.skill.radius * 0.8, "#5cced4", 6, 0.3);
        glow(s.x, s.y - 10, 120, "120,220,240", 0.35);
        env.shake(0.22, s.x, s.y);
        env.sound("splat", s.x, s.y);
        once(s, around(s, all, s.skill.radius), s.skill.push);
      }
      return s.t < 0.3;
    },
    shoot(s, all, dt) {
      const { speed, range, radius, turn, push, blast, pierce } = s.skill;
      if (turn) { // drifts towards whoever is in front of it
        const goal = around(s, all, s.look === "bees" ? 190 : 90).filter((o) => s.look === "bees" || (o.x - s.x) * s.dx + (o.y - s.y) * s.dy > 0).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
        if (goal) {
          const now = Math.atan2(s.dy, s.dx);
          const off = Math.atan2(goal.y - s.y, goal.x - s.x) - now;
          const by = Math.max(-turn * dt, Math.min(turn * dt, Math.atan2(Math.sin(off), Math.cos(off))));
          s.dx = Math.cos(now + by); s.dy = Math.sin(now + by);
        }
      }
      s.x += s.dx * speed * dt; s.y += s.dy * speed * dt;
      s.flown = (s.flown || 0) + speed * dt;
      if (s.look === "wand" && Math.random() < 0.5) spray(s.x, s.y - 24, 1, ["#fff096", "#fff"], 25, "ember");
      if (s.look === "blaster" && Math.random() < 0.5) spray(s.x, s.y - 24, 1, PARTY, 60);
      if (s.look === "boom") spray(s.x - s.dx * 14, s.y - 26, 2, GUNSKINS[s.skin || "thunder"].ink, 50, "ember");
      if (s.look === "duck" && Math.random() < 0.4) spray(s.x, s.y - 16, 1, ["rgba(255,255,255,.7)"], 20, "puff");
      if (s.look === "rainbow") spray(s.x, s.y - 24, 1, ["#ff5e78", "#ffd64a", "#6fdc6a", "#5aa9ff", "#d28ae8"], 50, "star");
      if (s.skill.back && !s.home && (s.flown > range / 2 || env.blocked(s.x, s.y))) { s.home = true; s.flown = Math.max(s.flown, range / 2); s.struck.clear(); }
      if (s.home) { // back to the one who threw it
        const far = Math.hypot(s.f.x - s.x, s.f.y - s.y);
        if (far < 22 || s.t > 3) return false;
        s.dx = (s.f.x - s.x) / far; s.dy = (s.f.y - s.y) / far; s.flown = range / 2;
      }
      if (s.look === "popcorn" && Math.random() < 0.3) spray(s.x, s.y - 24, 1, ["#fff6c8", "#ffd64a"], 30);
      if (s.look === "pizza" && Math.random() < 0.4) spray(s.x, s.y - 22, 1, ["#ffd64a", "#e8405c", "#6fbf5a"], 40);
      if (pierce) { // goes on through everyone
        const hit = around(s, all, radius).filter((o) => !s.struck.has(o));
        once(s, hit, push);
        if (!s.mine) hit.forEach((o) => s.struck.add(o));
        return s.flown < range && (s.home || !env.blocked(s.x, s.y));
      }
      const met = around(s, all, radius)[0];
      if (!met && s.flown < range && !env.blocked(s.x, s.y)) return true;
      if (blast) {
        once(s, around(s, all, blast), push);
        spray(s.x, s.y - 16, 34, ["#ffd64a", "#fff", "#ff9a3c"], 270, "star");
        spray(s.x, s.y - 16, 10, ["rgba(255,255,255,.8)"], 120, "puff");
        glow(s.x, s.y - 14, 150, "255,205,90", 0.45);
        wave(s.x, s.y, blast * 1.2, "#ffd64a", 8);
        rays(s.x, s.y - 16, 56, "#fff6c8");
        if (s.look === "boom") { spray(s.x, s.y - 16, 30, GUNSKINS[s.skin || "thunder"].ink, 340, s.skin === "thunder" ? "ember" : "star"); wave(s.x, s.y, blast * 1.7, GUNSKINS[s.skin || "thunder"].ink[0], 10, 0.5); env.sound("boom", s.x, s.y); return false; }
        env.shake(0.2, s.x, s.y);
        env.sound("pop", s.x, s.y); env.sound("quack", s.x, s.y);
        return false;
      }
      if (met) once(s, [met], push);
      spray(s.x, s.y - 24, met ? 10 : 5, s.look === "blaster" ? PARTY : s.look === "sling" ? ["#ff5e78", "#fff", "#c8324a"] : ["#fff", "#ffe97a"], 120);
      return false;
    },
    pip1(s, all, dt) {
      s.x += s.dx * s.skill.speed * dt; s.y += s.dy * s.skill.speed * dt;
      const flown = Math.hypot(s.x - s.sx, s.y - s.sy);
      spray(s.x - s.dx * 12, s.y - 24 - s.dy * 12, 1, ["#ffcb3e", "#ff8a4a", "#fff0a0"], 40, "ember");
      if (Math.random() < 0.6) spray(s.x - s.dx * 14, s.y - 20, 1, ["rgba(255,255,255,.5)"], 20, "puff");
      if (flown < s.skill.range && !env.blocked(s.x, s.y) && !around(s, all, 12).length) return true;
      spray(s.x, s.y - 20, 40, PARTY, 260);
      spray(s.x, s.y - 20, 12, ["#fff6c8"], 170, "star");
      glow(s.x, s.y - 18, 150, "255,150,90", 0.45);
      rays(s.x, s.y - 20, 60, "#fff0a0");
      wave(s.x, s.y, s.skill.radius * 1.2, "#ffd64a", 7);
      wave(s.x, s.y, s.skill.radius * 0.8, "#ff5e78", 4, 0.3);
      env.shake(0.16, s.x, s.y);
      env.sound("pop", s.x, s.y);
      once(s, around(s, all, s.skill.radius), 170);
      return false;
    },
    pip2(s, all) {
      if (s.t < s.skill.wait) return true;
      if (!s.gone) {
        s.gone = true;
        s.x = s.f.x; s.y = s.f.y;
        for (let i = 0; i < (quiet ? 0 : 80); i += 1) { const a = Math.atan2(s.dy, s.dx) + (Math.random() - 0.5) * 1.3; const v = 120 + Math.random() * 340; sparks.push({ x: s.x, y: s.y - 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35 + Math.random() * 0.25, colour: PARTY[i % 5], shape: i % 3 ? "dot" : "ribbon" }); }
        glow(s.x + s.dx * 50, s.y - 20 + s.dy * 50, 210, "255,110,190", 0.55);
        rays(s.x + s.dx * 22, s.y - 26 + s.dy * 22, 56, "#fff");
        wave(s.x + s.dx * 60, s.y + s.dy * 60, 90, "#ff9ed2", 6, 0.45);
        env.shake(0.3, s.x, s.y);
        env.sound("party", s.x, s.y);
        once(s, all.filter((o) => { const ox = o.x - s.x; const oy = o.y - s.y; const d = Math.hypot(ox, oy); return o !== s.f && alive(o) && d < s.skill.range + (o.girth || 0) && (d < 20 + (o.girth || 0) || (ox * s.dx + oy * s.dy) / d > 0.78); }), 260);
      }
      return s.t < s.skill.wait + 0.2;
    },
    mochi1(s, all) {
      if (s.t < s.skill.wait) return true;
      s.x = s.tx; s.y = s.ty;
      spray(s.x, s.y - 6, 30, ["#ffeeda", "#fff", "#f0ceb8"], 210);
      spray(s.x, s.y - 6, 7, ["rgba(255,255,255,.7)"], 90, "puff");
      glow(s.x, s.y - 8, 110, "255,200,150", 0.4);
      wave(s.x, s.y, s.skill.radius * 1.1, "#fff", 7);
      env.shake(0.12, s.x, s.y);
      env.sound("splat", s.x, s.y);
      once(s, around(s, all, s.skill.radius), 100, 0.8);
      return false;
    },
    mochi2(s, all, dt) { // the steam moves along with Mochi
      s.x = s.tx = s.f.x; s.y = s.ty = s.f.y;
      if (!quiet && Math.random() < dt * 45) sparks.push({ x: s.x + (Math.random() - 0.5) * 100, y: s.y - 4 + (Math.random() - 0.5) * 64, vx: 0, vy: -30, life: 0.9, colour: "rgba(255,255,255,.75)", shape: "puff" });
      const beat = Math.floor(s.t / s.skill.tick);
      if (beat > (s.beat || 0)) { s.beat = beat; s.struck.clear(); wave(s.x, s.y, s.skill.radius, "#ffb4a0", 3, 0.35); env.sound("sizzle", s.x, s.y); once(s, around(s, all, s.skill.radius), 0, 0.4); }
      return s.t < s.skill.time;
    },
    boulder1(s, all) {
      s.x = s.f.x; s.y = s.f.y;
      if (Math.random() < 0.6) spray(s.x, s.y - 4, 1, ["#c4d6e8", "#fff"], 50, "puff");
      spray(s.x + s.dx * 20, s.y - 22, 1, ["#fff", "#bfe0ff"], 90, "star");
      const met = around(s, all, s.skill.radius).filter((o) => !s.struck.has(o));
      if (met.length) {
        s.struck.size || env.shake(0.18, s.x, s.y);
        glow(met[0].x, met[0].y - 24, 100, "170,215,255", 0.3);
        rays(met[0].x, met[0].y - 24, 46, "#dff0ff");
        env.sound("clang", s.x, s.y);
      }
      once(s, met, s.skill.push);
      if (!s.mine) met.forEach((o) => s.struck.add(o));
      return s.t < s.skill.range / s.skill.speed + 0.05 && !(s.mine && !s.f.dash);
    },
    boulder2(s, all) {
      if (s.t < s.skill.wait) return true;
      if (!s.gone) {
        s.gone = true;
        s.x = s.f.x; s.y = s.f.y;
        spray(s.x, s.y, 44, ["#c28250", "#e8b472", "#fff", "#98acce"], 300, "rock");
        spray(s.x, s.y, 14, ["rgba(236,204,146,.8)"], 190, "puff");
        cracks(s.x, s.y, s.skill.radius * 1.15);
        glow(s.x, s.y, 170, "255,190,110", 0.5);
        wave(s.x, s.y, s.skill.radius * 1.5, "#fff", 9, 0.45);
        wave(s.x, s.y, s.skill.radius, "#e8b472", 5, 0.35);
        env.shake(0.45, s.x, s.y);
        env.sound("slam", s.x, s.y);
        once(s, around(s, all, s.skill.radius), s.skill.push);
      }
      return s.t < s.skill.wait + 0.35;
    },
    tock1(s, all, dt) {
      const out = s.skill.range / s.skill.speed;
      if (s.t < out && !s.back) {
        s.x += s.dx * s.skill.speed * dt; s.y += s.dy * s.skill.speed * dt;
        if (env.blocked(s.x, s.y)) s.back = true;
      } else {
        if (!s.turned) { s.turned = true; s.back = true; s.struck.clear(); }
        const dx = s.f.x - s.x;
        const dy = s.f.y - s.y;
        const far = Math.hypot(dx, dy);
        if (far < 14 || s.t > 2.5) return false;
        s.x += dx / far * s.skill.speed * 1.1 * dt; s.y += dy / far * s.skill.speed * 1.1 * dt;
      }
      (s.trail ||= []).push([s.x, s.y]);
      if (s.trail.length > 9) s.trail.shift();
      if (Math.random() < 0.5) spray(s.x, s.y - 20, 1, ["#fff096", "#fccc52"], 60, "ember");
      once(s, around(s, all, s.skill.radius), 60);
      return true;
    },
    tock2(s, all) {
      if (s.mine && s.t < s.skill.wait) around(s, all, s.skill.radius).forEach((o) => { if (!((s.slowed ||= new Map()).get(o) > s.t)) { s.slowed.set(o, s.t + 0.4); env.hit(s.f, o, 0, 0, 0, 0.5); } });
      if (s.t < s.skill.wait) return true;
      if (!s.gone) {
        s.gone = true;
        spray(s.x, s.y - 10, 44, ["#fff096", "#fccc52", "#fff"], 270, "star");
        glow(s.x, s.y - 10, 220, "255,220,110", 0.65);
        rays(s.x, s.y - 14, 95, "#fff6c8", 0.4);
        wave(s.x, s.y, s.skill.radius * 1.25, "#fff096", 8, 0.5);
        env.shake(0.3, s.x, s.y);
        env.sound("chime", s.x, s.y);
        once(s, around(s, all, s.skill.radius), 150);
      }
      return s.t < s.skill.wait + 0.25;
    },
    miso1(s, all, dt) {
      s.x += s.dx * s.skill.speed * dt; s.y += s.dy * s.skill.speed * dt;
      const flown = Math.hypot(s.x - s.sx, s.y - s.sy);
      (s.trail ||= []).push([s.x, s.y]);
      if (Math.random() < 0.3) spray(s.x, s.y - 6, 1, ["#ff8a90", "#fff"], 60, "puff");
      const met = around(s, all, s.skill.radius).filter((o) => !s.struck.has(o));
      if (met.length) { spray(s.x, s.y - 18, 16, ["#e85660", "#ff9aa0", "#fff"], 190); env.sound("hit", s.x, s.y); }
      once(s, met, 110);
      if (!s.mine) met.forEach((o) => s.struck.add(o));
      if (flown < s.skill.range && !env.blocked(s.x, s.y)) return true;
      spray(s.x, s.y - 14, 26, ["#e85660", "#ff9aa0", "#fff"], 210); wave(s.x, s.y, 34, "#ff9aa0", 4, 0.3);
      return false;
    },
    miso2(s, all) {
      if (s.t < s.skill.wait) return true;
      if (!s.gone) {
        s.gone = true; s.x = s.tx; s.y = s.ty;
        spray(s.x, s.y, 34, ["#ffd9c8", "#fff", "#ff8aa0"], 280, "star"); spray(s.x, s.y, 12, ["rgba(255,240,226,.85)"], 180, "puff");
        glow(s.x, s.y, 170, "255,160,150", 0.5); wave(s.x, s.y, s.skill.radius * 1.5, "#fff", 9, 0.45); wave(s.x, s.y, s.skill.radius, "#ff8aa0", 5, 0.35);
        env.shake(0.3, s.x, s.y); env.sound("paw", s.x, s.y);
        once(s, around(s, all, s.skill.radius), 140);
      }
      return s.t < s.skill.wait + 0.4;
    },
    comet1(s, all) {
      if (s.t < s.skill.wait) return true;
      s.x = s.tx; s.y = s.ty;
      spray(s.x, s.y - 6, 30, ["#ff9a4a", "#ffd64a", "#fff", "#8fe0f0"], 240, "star"); spray(s.x, s.y - 6, 8, ["rgba(210,200,255,.8)"], 110, "puff");
      glow(s.x, s.y - 8, 130, "190,170,255", 0.45); rays(s.x, s.y - 10, 50, "#fff0b0"); wave(s.x, s.y, s.skill.radius * 1.15, "#d8c8ff", 7);
      env.shake(0.14, s.x, s.y); env.sound("pop", s.x, s.y);
      once(s, around(s, all, s.skill.radius), 150);
      return false;
    },
    comet2(s, all) { // up to the moon and down again
      if (s.t < s.skill.wait) return true;
      if (!s.gone) {
        s.gone = true; s.x = s.f.x; s.y = s.f.y;
        spray(s.x, s.y, 44, ["#ffd64a", "#fff", "#b8a0ff", "#8fe0f0"], 300, "star");
        glow(s.x, s.y, 190, "190,170,255", 0.55); wave(s.x, s.y, s.skill.radius * 1.5, "#fff6c8", 9, 0.45); wave(s.x, s.y, s.skill.radius, "#b8a0ff", 5, 0.35);
        env.shake(0.35, s.x, s.y); env.sound("moonfall", s.x, s.y);
        once(s, around(s, all, s.skill.radius), s.skill.push);
      }
      return s.t < s.skill.wait + 0.35;
    },
    boss1(s, all) { // a rock drops on the marked spot
      if (s.t < s.skill.wait) return true;
      s.x = s.tx; s.y = s.ty;
      spray(s.x, s.y - 4, 26, ["#98acce", "#70789c", "#fff"], 230, "rock");
      cracks(s.x, s.y, s.skill.radius);
      wave(s.x, s.y, s.skill.radius * 1.2, "#fff", 7);
      glow(s.x, s.y, 110, "255,190,110", 0.4);
      env.shake(0.18, s.x, s.y);
      env.sound("slam", s.x, s.y);
      once(s, around(s, all, s.skill.radius), 130);
      return false;
    },
    boss2(s, all) {
      if (s.t < s.skill.wait) return true;
      s.x = s.f.x; s.y = s.f.y;
      spray(s.x, s.y, 50, ["#e8b472", "#fff", "#ff8a4a"], 330, "rock");
      cracks(s.x, s.y, s.skill.radius);
      wave(s.x, s.y, s.skill.radius * 1.3, "#ff8a4a", 10, 0.5);
      glow(s.x, s.y, 220, "255,130,80", 0.55);
      env.shake(0.5, s.x, s.y);
      env.sound("slam", s.x, s.y);
      once(s, around(s, all, s.skill.radius), 260);
      return false;
    },
    boss3(s, all, dt) { // twelve slow bubbles fly out
      s.x = s.f.x; s.y = s.f.y;
      s.balls = s.balls || Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + s.dx; return { x: s.sx, y: s.sy, dx: Math.cos(a), dy: Math.sin(a) }; });
      s.balls = s.balls.filter((ball) => {
        ball.x += ball.dx * s.skill.speed * dt; ball.y += ball.dy * s.skill.speed * dt;
        const met = around(s, all, s.skill.radius, ball.x, ball.y);
        if (met.length) { once(s, met, 90); spray(ball.x, ball.y - 14, 8, ["#8fe0f0", "#fff"], 110); env.sound("pop", ball.x, ball.y); return false; }
        return Math.hypot(ball.x - s.sx, ball.y - s.sy) < s.skill.range && !env.blocked(ball.x, ball.y);
      });
      return s.balls.length > 0;
    },
  };

  // Health, timers and pushes for fighters this device moves itself.
  function care(f, dt, heal) {
    f.cd = f.cd.map((v) => Math.max(0, v - dt));
    f.shield = Math.max(0, f.shield - dt);
    f.slow = Math.max(0, f.slow - dt);
    f.busy = Math.max(0, f.busy - dt);
    f.aiming = Math.max(0, f.aiming - dt);
    f.quiet += dt;
    if (alive(f) && f.quiet > 5) f.hp = Math.min(f.max || BATTLE.HP, f.hp + heal * dt);
    const go = (dx, dy) => {
      let moved = false;
      if (!env.blocked(f.x + dx, f.y)) { f.x += dx; moved = true; }
      if (!env.blocked(f.x, f.y + dy)) { f.y += dy; moved = true; }
      return moved;
    };
    if (f.dash) {
      const by = Math.min(f.dash.left, BATTLE.SKILLS.boulder[0].speed * dt);
      f.dash.left -= by;
      if (!go(f.dash.dx * by, f.dash.dy * by) || f.dash.left <= 0) f.dash = null;
    }
    if (Math.abs(f.kx) + Math.abs(f.ky) > 5) {
      go(f.kx * dt, f.ky * dt);
      f.kx *= Math.exp(-7 * dt); f.ky *= Math.exp(-7 * dt);
    }
  }

  // Keeps fighters from standing inside each other.
  function apart(f, all) {
    if (!alive(f) || f.dash) return;
    all.forEach((o) => {
      if (o === f || !alive(o)) return;
      const dx = f.x - o.x || (Math.random() - 0.5);
      const dy = (f.y - o.y) * 1.6;
      const far = Math.hypot(dx, dy) || 1;
      const gap = 32 + (o.girth || 0) * 0.7;
      if (far >= gap || f.heavy) return;
      const by = Math.min(3, (gap - far) / 2);
      if (!env.blocked(f.x + dx / far * by, f.y)) f.x += dx / far * by;
      if (!env.blocked(f.x, f.y + dy / far * by / 1.6)) f.y += dy / far * by / 1.6;
    });
  }

  // Returns "ko" when this blow knocks the fighter out.
  function hurt(f, damage, kx, ky, slow) {
    if (!alive(f) || f.shield > 0) return "";
    f.slow = Math.max(f.slow, slow || 0);
    if (!damage) return "";
    f.quiet = 0;
    f.hp = Math.max(0, f.hp - damage);
    if (!f.dash && !f.heavy) { f.kx = kx; f.ky = ky; }
    if (f.hp > 0) return "hurt";
    f.dead = true;
    f.dash = null;
    f.kx = f.ky = 0;
    return "ko";
  }

  function step(dt, all) {
    clock += dt;
    shots = shots.filter((s) => { s.t += dt; return (s.f.dead && s.kind !== "tock1" ? false : STEP[s.kind](s, all, dt)); });
    sparks = sparks.filter((p) => (p.life -= dt) > 0);
    sparks.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; });
    lights = lights.filter((l) => (l.life -= dt) > 0);
    marks = marks.filter((m) => (m.life -= dt) > 0);
    const big = shots.some((s) => s.kind.endsWith("2"));
    mood += ((big ? 1 : 0) - mood) * Math.min(1, dt * (big ? 9 : 4));
    all.forEach((f) => { f.flash = Math.max(0, f.flash - dt); f.swing = Math.max(0, f.swing - dt); });
  }

  // ---------- training bots ----------
  // skill 0 to 1: how quickly they react
  function think(b, hero, all, dt, speed, level) {
    if (!alive(b)) return;
    b.mind = b.mind || { wait: 0.5, side: 1, turn: 0 };
    const m = b.mind;
    const rival = nearest(b, all);
    m.turn -= dt;
    if (m.turn <= 0) { m.turn = 0.6 + Math.random() * 1.2; m.side = Math.random() < 0.5 ? -1 : 1; m.shy = Math.random(); }
    if (!rival) { b.moving = false; return; }
    const dx = rival.x - b.x;
    const dy = rival.y - b.y;
    const away = Math.hypot(dx, dy) || 1;
    const far = Math.max(1, away - (rival.girth || 0) * 0.9); // to the edge of a big one
    // step back while the good moves are recharging, come close when one is ready
    const arm = armOf(b);
    const [one, two] = BATTLE.SKILLS[hero];
    const eager = [one, two].filter((skill, i) => b.cd[i + 1] <= 0).map((skill) => skill.range * 0.7);
    // shooters keep their distance, but come closer when a skill is ready
    const want = arm ? Math.min(arm.range * (0.5 + m.shy * 0.3), m.shy < 0.6 ? Math.min(...eager, 999) : 999) : b.cd[0] <= 0.15 || m.shy < 0.45 || armOf(rival) ? 38 : 75; // never back off from someone who shoots
    let mx = dx / away * (far > want ? 1 : -0.6) - dy / away * m.side * 0.55;
    let my = dy / away * (far > want ? 1 : -0.6) + dx / away * m.side * 0.55;
    const size = Math.hypot(mx, my) || 1;
    mx /= size; my /= size;
    if (b.busy <= 0 && !b.dash) {
      const v = speed * (b.slow > 0 ? 0.55 : b.aiming > 0 ? BATTLE.AIMING : 1) * (0.8 + level * 0.2) * dt;
      const x0 = b.x;
      const y0 = b.y;
      if (!env.blocked(b.x + mx * v, b.y)) b.x += mx * v;
      if (!env.blocked(b.x, b.y + my * v)) b.y += my * v;
      if (Math.hypot(b.x - x0, b.y - y0) < v * 0.3) { m.side *= -1; if (!env.blocked(b.x - my * v * m.side, b.y + mx * v * m.side)) { b.x -= my * v * m.side; b.y += mx * v * m.side; } }
      b.face = dx > 0 ? 1 : -1;
    }
    b.moving = true;
    m.wait -= dt;
    if (m.wait > 0) return;
    m.wait = 0.12 + (1 - level) * 0.7 * Math.random();
    const miss = (1 - level) * 40 + 14;
    const aim = { x: rival.x + (Math.random() - 0.5) * miss, y: rival.y + (Math.random() - 0.5) * miss };
    if (b.cd[2] <= 0 && far < two.range * 0.85 && Math.random() < 0.3 + level * 0.4) return use(b, hero, 2, all, aim);
    if (b.cd[1] <= 0 && far < one.range * 0.85 && Math.random() < 0.3 + level * 0.4) return use(b, hero, 1, all, aim);
    if (far < (arm ? arm.range * 0.9 : BATTLE.HIT.reach - 6)) use(b, hero, 0, all, arm ? aim : rival);
  }

  // The boss: it walks slowly to somebody, and picks a new attack every few seconds.
  function rule(b, all, dt, speed) {
    if (!alive(b)) return;
    const m = b.mind = b.mind || { wait: 2.2, turn: 0, prey: null, next: 0 };
    const prey = all.filter((o) => o !== b && alive(o) && !env.ally?.(b, o));
    m.turn -= dt;
    if (m.turn <= 0 || !prey.includes(m.prey)) { m.turn = 4 + Math.random() * 3; m.prey = prey[Math.floor(Math.random() * prey.length)]; }
    b.moving = false;
    if (!m.prey) return;
    const dx = m.prey.x - b.x;
    const dy = m.prey.y - b.y;
    const far = Math.hypot(dx, dy) || 1;
    const angry = b.hp < b.max / 2;
    if (b.busy <= 0 && far > 64) {
      const v = speed * (angry ? 0.62 : 0.45) * (b.slow > 0 ? 0.6 : 1) * dt;
      if (!env.blocked(b.x + dx / far * v, b.y)) b.x += dx / far * v;
      if (!env.blocked(b.x, b.y + dy / far * v)) b.y += dy / far * v;
      b.face = dx > 0 ? 1 : -1;
      b.moving = true;
    }
    m.wait -= dt;
    if (m.wait > 0) return;
    m.wait = angry ? 1.9 : 2.7;
    const send = (slot, ax, ay, tx, ty) => { launch(b, "boss", slot, b.x, b.y, ax, ay, tx, ty, true); env.cast(b, slot, ax, ay, tx, ty); };
    const close = prey.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < 100);
    const slot = close && m.next % 2 === 0 ? 2 : m.next % 3 === 1 ? 3 : 1;
    m.next += 1;
    b.busy = 0.9;
    if (slot === 1) prey.forEach((o) => send(1, dx / far, dy / far, o.x, o.y));
    if (slot === 2) send(2, dx / far, dy / far, b.x, b.y);
    if (slot === 3) { b.busy = 0.4; send(3, Math.random(), 0, b.x, b.y); }
  }

  // ---------- drawing ----------
  const ring = (c, x, y, r, colour, wide) => { c.strokeStyle = colour; c.lineWidth = wide; c.beginPath(); c.ellipse(x, y, r, r / 1.25, 0, 0, 7); c.stroke(); };
  const disc = (c, x, y, r, colour) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, r, r / 1.25, 0, 0, 7); c.fill(); };
  function gear(c, x, y, r, turn) {
    c.fillStyle = "#2d1b3e";
    c.save(); c.translate(x, y); c.rotate(turn);
    for (const [size, colour] of [[r + 2, "#2d1b3e"], [r, "#fccc52"]]) {
      c.fillStyle = colour;
      c.beginPath(); c.arc(0, 0, size * 0.78, 0, 7); c.fill();
      for (let i = 0; i < 8; i += 1) { c.rotate(Math.PI / 4); c.fillRect(-size * 0.17, -size, size * 0.34, size * 0.5); }
    }
    c.fillStyle = "#4cbcaa"; c.beginPath(); c.arc(0, 0, r * 0.35, 0, 7); c.fill();
    c.restore();
  }
  function halo(c, x, y, r, colour, power) {
    const shade = c.createRadialGradient(x, y, 0, x, y, r);
    shade.addColorStop(0, `rgba(${colour},${power})`);
    shade.addColorStop(0.45, `rgba(${colour},${power * 0.4})`);
    shade.addColorStop(1, `rgba(${colour},0)`);
    c.fillStyle = shade;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Every light right now: [x, y, size, colour, power]
  function lamps() {
    const list = lights.map((l) => [l.x, l.y, l.r * (1.15 - 0.3 * l.life / l.max), l.colour, 0.85 * l.life / l.max]);
    shots.forEach((s) => {
      const f = s.f;
      if (s.kind === "shoot") list.push([s.x, s.y - 24, 34, s.look === "wand" ? "255,230,120" : TINT[s.hero], s.look === "wand" || BATTLE.CRAZY[s.look] ? 0.7 : 0.3]);
      if (s.kind === "pip1") list.push([s.x, s.y - 24, 70, "255,170,80", 0.75]);
      if (s.kind === "pip2" && s.t < s.skill.wait) list.push([f.x + s.dx * 20, f.y - 28 + s.dy * 20, 30 + s.t * 190, "255,120,200", 0.8]);
      if (s.kind === "mochi1") list.push([s.tx, s.ty, 60, "255,200,150", 0.35]);
      if (s.kind === "mochi2") list.push([s.x, s.y - 14, 120 + Math.sin(clock * 7) * 8, "255,150,120", 0.5 * Math.min(1, (s.skill.time - s.t) * 3)]);
      if (s.kind === "boulder1") list.push([f.x + s.dx * 18, f.y - 24 + s.dy * 18, 74, "150,205,255", 0.75]);
      if (s.kind === "boulder2" && s.t < s.skill.wait) list.push([f.x, f.y - 20, 80, "255,190,110", 0.5]);
      if (s.kind === "miso1") list.push([s.x, s.y - 14, 52, "255,150,150", 0.5]);
      if (s.kind === "miso2" || s.kind === "comet1") list.push([s.tx, s.ty, 80, TINT[s.hero], 0.5]);
      if (s.kind === "comet2") list.push([f.x, f.y - 30, 90, "255,230,140", 0.6]);
      if (s.kind === "tock1") list.push([s.x, s.y - 20, 66, "255,214,90", 0.7]);
      if (s.kind === "tock2") list.push([s.x, s.y - 8, 110 + s.t * 50, "255,214,90", 0.55]);
    });
    return list;
  }
  // Dims the arena during big skills and cuts the lights out of the dark, then adds their glow.
  const dark = quiet ? null : document.createElement("canvas");
  function shine(c, list, power) {
    const total = list.reduce((sum, l) => sum + l[4], 0);
    const k = power * (env.calm() ? 0.4 : 1) / Math.max(1, total * 0.8); // many lights together never get too bright
    c.save();
    c.globalCompositeOperation = "lighter";
    list.forEach(([x, y, r, colour, p]) => halo(c, x, y, r, colour, p * k));
    c.restore();
  }
  function drawLight(c, view, fires) {
    const list = lamps();
    const k = mood * (env.calm() ? 0.25 : 0.62);
    if (k > 0.02) {
      const w = Math.ceil(view.w / 2) + 1;
      const h = Math.ceil(view.h / 2) + 1;
      if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; }
      const d = dark.getContext("2d");
      d.setTransform(1, 0, 0, 1, 0, 0);
      d.globalCompositeOperation = "copy";
      d.fillStyle = `rgba(22,12,58,${k})`;
      d.fillRect(0, 0, w, h);
      d.globalCompositeOperation = "destination-out";
      d.setTransform(0.5, 0, 0, 0.5, -view.x / 2, -view.y / 2);
      list.forEach(([x, y, r]) => halo(d, x, y, r * 1.3, "0,0,0", 1));
      fires.forEach(([x, y]) => halo(d, x, y, 90, "0,0,0", 0.9));
      c.drawImage(dark, view.x, view.y, w * 2, h * 2);
    }
    c.save();
    shine(c, list, 0.14);
    c.globalCompositeOperation = "lighter";
    if (k > 0.02) fires.forEach(([x, y]) => halo(c, x, y, 70, "255,150,60", mood * 0.5));
    c.restore();
  }

  function drawUnder(c) { // on the floor, below the fighters
    shine(c, lamps(), 0.55); // most light falls on the floor, so the fighters stay easy to see
    marks.forEach((m) => {
      const k = 1 - m.life / m.max;
      if (m.kind === "wave") { c.globalAlpha = 1 - k; ring(c, m.x, m.y, m.r * (0.25 + 0.75 * Math.sqrt(k)), m.colour, m.wide * (1 - k) + 1); }
      if (m.kind === "crack") {
        c.globalAlpha = Math.min(1, m.life * 1.5);
        [["#ffb45e", 5 * Math.max(0, 1 - k * 3)], ["rgba(122,78,58,.75)", 2.500]].forEach(([colour, wide]) => {
          if (wide <= 0) return;
          c.strokeStyle = colour; c.lineWidth = wide; c.lineJoin = "round";
          c.beginPath();
          m.paths.forEach((path) => path.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](m.x + x, m.y + y)));
          c.stroke();
          c.fillStyle = "rgba(122,78,58,.28)";
          c.beginPath(); c.ellipse(m.x, m.y, m.r * 0.42, m.r * 0.32, 0, 0, 7); c.fill();
        });
      }
      c.globalAlpha = 1;
    });
    shots.forEach((s) => {
      const k = Math.min(1, s.t / (s.skill.wait || 1));
      if (s.kind === "mochi1") { disc(c, s.tx, s.ty, s.skill.radius, "rgba(255,238,218,.35)"); ring(c, s.tx, s.ty, s.skill.radius * k, "#fff", 2); }
      if (s.kind === "mochi2") { disc(c, s.tx, s.ty, s.skill.radius, "rgba(255,255,255,.4)"); ring(c, s.tx, s.ty, s.skill.radius, "#f2808a", 2);
        c.lineCap = "round";
        for (let i = 0; i < 6; i += 1) { // steam winding around
          const r = s.skill.radius * (0.35 + (i % 3) * 0.26);
          const a = clock * (3.4 - (i % 3) * 0.7) + i * 1.05;
          c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 5 - (i % 3);
          c.beginPath(); c.ellipse(s.tx, s.ty, r, r / 1.25, 0, a, a + 1.1); c.stroke();
        }
      }
      if (s.kind === "boss1" || s.kind === "boss2") {
        const [x, y] = s.kind === "boss1" ? [s.tx, s.ty] : [s.f.x, s.f.y];
        disc(c, x, y, s.skill.radius, "rgba(232,60,50,.24)");
        disc(c, x, y, s.skill.radius * k, "rgba(232,60,50,.26)");
        ring(c, x, y, s.skill.radius, "#ffd64a", 2.5);
      }
      if (s.kind === "boulder2") {
        if (s.t < s.skill.wait) { disc(c, s.f.x, s.f.y, s.skill.radius, "rgba(232,86,80,.22)"); ring(c, s.f.x, s.f.y, s.skill.radius * k, "#e85650", 2); }
      }
      if (s.kind === "miso1" && s.trail) { // the thread it leaves
        [["#2d1b3e", 4], ["#ff7a86", 2]].forEach(([ink, wide]) => { c.strokeStyle = ink; c.lineWidth = wide; c.lineCap = "round"; c.beginPath(); s.trail.forEach(([x, y], i) => c.lineTo(x - s.dy * Math.sin(i * 0.7) * 4, y - 4 + s.dx * Math.sin(i * 0.7) * 4)); c.stroke(); });
      }
      if (s.kind === "miso2" && s.t < s.skill.wait) { disc(c, s.tx, s.ty, s.skill.radius, "rgba(255,130,150,.24)"); ring(c, s.tx, s.ty, s.skill.radius * k, "#ff8aa0", 2.5); }
      if (s.kind === "comet1") { disc(c, s.tx, s.ty, s.skill.radius, "rgba(190,170,255,.3)"); ring(c, s.tx, s.ty, s.skill.radius * k, "#fff", 2); }
      if (s.kind === "comet2" && s.t < s.skill.wait) { disc(c, s.f.x, s.f.y, s.skill.radius, "rgba(255,230,140,.26)"); ring(c, s.f.x, s.f.y, s.skill.radius * k, "#ffd64a", 2.5); }
      if (s.kind === "tock2") {
        disc(c, s.x, s.y, s.skill.radius, "rgba(252,204,82,.25)"); ring(c, s.x, s.y, s.skill.radius, "#fccc52", 4); ring(c, s.x, s.y, s.skill.radius * 0.86, "#fff096", 1.500);
        for (let i = 0; i < 12; i += 1) { // the hours on the clock
          const a = i / 12 * 6.283 + s.t * 0.4;
          const long = i % 3 ? 0.76 : 0.66;
          c.strokeStyle = "#a4602c"; c.lineWidth = i % 3 ? 2 : 4;
          c.beginPath(); c.moveTo(s.x + Math.cos(a) * s.skill.radius * long, s.y + Math.sin(a) * s.skill.radius * long / 1.25); c.lineTo(s.x + Math.cos(a) * s.skill.radius * 0.84, s.y + Math.sin(a) * s.skill.radius * 0.84 / 1.25); c.stroke();
        }
        c.strokeStyle = "#364284"; c.lineWidth = 3;
        [[s.t * 6.283, 0.8], [s.t * 1.2, 0.5]].forEach(([a, l]) => { c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x + Math.sin(a) * s.skill.radius * l, s.y - Math.cos(a) * s.skill.radius * l / 1.25); c.stroke(); });
      }
      if (s.kind === "pip2" && s.t < s.skill.wait) {
        const a = Math.atan2(s.dy, s.dx);
        c.fillStyle = "rgba(255,94,120,.25)"; c.beginPath(); c.moveTo(s.f.x, s.f.y); c.arc(s.f.x, s.f.y, s.skill.range * k, a - 0.67, a + 0.67); c.fill();
      }
    });
  }
  function drawBolt(c, s) {
    const y = s.y - 24;
    c.fillStyle = "rgba(45,27,62,.22)"; c.beginPath(); c.ellipse(s.x, s.y, 7, 3, 0, 0, 7); c.fill();
    if (s.look === "gear") return gear(c, s.x, y, 9, clock * 16);
    c.save(); c.translate(s.x, y);
    const ball = s.look === "boom" && s.skin && s.skin !== "thunder" && env.picture && env.picture("ui/ball_" + s.skin);
    if (ball) { c.rotate(["plunger"].includes(s.skin) ? Math.atan2(s.dy, s.dx) : clock * 13 * (s.dx < 0 ? -1 : 1)); if (ball.naturalWidth) c.drawImage(ball, -ball.naturalWidth * 0.75, -ball.naturalHeight * 0.75, ball.naturalWidth * 1.5, ball.naturalHeight * 1.5); c.restore(); return; }
    if (s.look === "boom") { c.rotate(Math.atan2(s.dy, s.dx)); [["#2d1b3e", 24, 11], ["#ff7a3c", 21, 8.5], ["#ffd64a", 15, 6], ["#fff", 8, 3.5]].forEach(([ink, a, b]) => { c.fillStyle = ink; c.beginPath(); c.ellipse(0, 0, a, b, 0, 0, 7); c.fill(); }); c.restore(); return; }
    if (s.look === "bubbles") {
      const r = 10 + Math.sin(clock * 7 + s.dx * 9) * 1.5;
      c.fillStyle = "rgba(168,226,248,.45)"; c.strokeStyle = "#2d1b3e"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = "#c8f0ff"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = "#fff"; c.fillRect(-5, -6, 4, 3); c.fillRect(3, 4, 2, 2);
    } else if (s.look === "cactus") {
      c.rotate(Math.atan2(s.dy, s.dx)); c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(-12, -5); c.lineTo(14, 0); c.lineTo(-12, 5); c.fill();
      c.fillStyle = "#8fd05c"; c.beginPath(); c.moveTo(-10, -3); c.lineTo(9, 0); c.lineTo(-10, 3); c.fill(); c.fillStyle = "#fff"; c.fillRect(-9, -1, 8, 1);
    } else if (s.look === "magnet") {
      c.rotate(Math.atan2(s.dy, s.dx)); c.lineCap = "round";
      [0, 12, 24].forEach((gap, i) => [["#2d1b3e", 7], [i % 2 ? "#6aa8ff" : "#ff5e78", 4]].forEach(([ink, line]) => { c.strokeStyle = ink; c.lineWidth = line; c.beginPath(); c.arc(16 - gap, 0, 24 - i * 3, 2.2, 4.08); c.stroke(); }));
    } else if (s.look === "pizza" || s.look === "popcorn") {
      const image = env.picture && env.picture("ui/shot_" + s.look);
      c.rotate(clock * (s.look === "pizza" ? 15 : 9));
      if (image && image.naturalWidth) c.drawImage(image, -Math.round(image.naturalWidth / 2), -Math.round(image.naturalHeight / 2));
    } else if (s.look === "duck" || s.look === "bees") {
      const image = env.picture && env.picture("ui/shot_" + s.look);
      if (s.look === "duck") c.rotate((s.dx < 0 ? -1 : 1) * clock * 9); else c.translate(0, Math.sin(clock * 20 + s.dy * 9) * 3);
      c.scale(s.dx < 0 ? -1 : 1, 1);
      if (image && image.naturalWidth) c.drawImage(image, -Math.round(image.naturalWidth / 2), -Math.round(image.naturalHeight / 2));
    } else if (s.look === "trumpet") {
      c.rotate(Math.atan2(s.dy, s.dx)); c.lineCap = "round";
      const grow = 0.5 + Math.min(1, s.flown / 120) * 0.6;
      [[0, "#fff", 6], [-13, "#8fd8ff", 5], [-25, "#ffe97a", 4]].forEach(([back, colour, wide]) => {
        [["rgba(45,27,62,.5)", wide + 3], [colour, wide]].forEach(([ink, line]) => { c.strokeStyle = ink; c.lineWidth = line; c.beginPath(); c.arc(back - 22, 0, (34 + back * 0.4) * grow, -0.95, 0.95); c.stroke(); });
      });
    } else if (s.look === "rainbow") {
      c.rotate(Math.atan2(s.dy, s.dx));
      const long = Math.min(95, s.flown);
      c.fillStyle = "#fff"; c.globalAlpha = 0.6; c.fillRect(-long, -9, long + 6, 18); c.globalAlpha = 1;
      ["#ff5e78", "#ffb43a", "#ffe45c", "#6fdc6a", "#5aa9ff"].forEach((colour, i) => { c.fillStyle = colour; c.fillRect(-long, -7.500 + i * 3, long + 8 - Math.abs(i - 2) * 3, 3); });
    } else if (s.look === "bow") {
      c.rotate(Math.atan2(s.dy, s.dx));
      c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-34, -1, 22, 2);
      c.fillStyle = "#2d1b3e"; c.fillRect(-15, -3, 26, 6); c.beginPath(); c.moveTo(8, -7); c.lineTo(20, 0); c.lineTo(8, 7); c.fill();
      ["#fff", "#e85650", "#fff", "#e85650", "#fff"].forEach((colour, i) => { c.fillStyle = colour; c.fillRect(-13 + i * 4.500, -1.500, 4.500, 3); });
      c.fillStyle = "#c4d6e8"; c.beginPath(); c.moveTo(9, -4); c.lineTo(17, 0); c.lineTo(9, 4); c.fill();
    } else if (s.look === "sling") {
      c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill();
      c.fillStyle = "#e8405c"; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill();
      c.fillStyle = "#ffc2cf"; c.fillRect(-3, -4, 3, 2);
      c.fillStyle = "#60b462"; c.fillRect(-1, -9, 4, 3);
    } else if (s.look === "wand") {
      c.rotate(clock * 7);
      [["#2d1b3e", 13], ["#ffd64a", 10], ["#fff6c8", 5]].forEach(([colour, r]) => { c.fillStyle = colour; c.beginPath(); for (let i = 0; i < 10; i += 1) { const a = i * Math.PI / 5; const k = i % 2 ? r * 0.5 : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.fill(); });
    } else { // a puff of confetti
      c.rotate(clock * 9);
      PARTY.forEach((colour, i) => { const a = i * 1.257; c.fillStyle = "#2d1b3e"; c.fillRect(Math.cos(a) * 8 - 4, Math.sin(a) * 8 - 4, 8, 8); c.fillStyle = colour; c.fillRect(Math.cos(a) * 8 - 3, Math.sin(a) * 8 - 3, 6, 6); });
    }
    c.restore();
  }
  function drawOver(c) {
    shots.forEach((s) => {
      if (s.kind === "boss1") { // the rock on its way down
        const drop = (1 - Math.min(1, s.t / s.skill.wait)) ** 0.6 * 330;
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(s.tx, s.ty - 12 - drop, 17, 0, 7); c.fill();
        c.fillStyle = "#7086ac"; c.beginPath(); c.arc(s.tx, s.ty - 12 - drop, 15, 0, 7); c.fill();
        c.fillStyle = "#98acce"; c.beginPath(); c.arc(s.tx - 4, s.ty - 17 - drop, 8, 0, 7); c.fill();
      }
      if (s.kind === "boss3") (s.balls || []).forEach((ball) => {
        c.fillStyle = "rgba(143,224,240,.5)"; c.strokeStyle = "#fff"; c.lineWidth = 2;
        c.beginPath(); c.arc(ball.x, ball.y - 14, 13, 0, 7); c.fill(); c.stroke();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(ball.x - 5, ball.y - 19, 3, 0, 7); c.fill();
      });
      if (s.kind === "swing") {
        const a = Math.atan2(s.dy, s.dx);
        const k = s.t / 0.22;
        c.lineCap = "round";
        [[`rgba(${TINT[s.hero]},${0.8 * (1 - k)})`, 13, 36], [`rgba(255,255,255,${1 - k})`, 5, 39]].forEach(([colour, wide, r]) => {
          c.strokeStyle = colour; c.lineWidth = wide * (1 - k) + 1;
          c.beginPath(); c.arc(s.f.x, s.f.y - 22, r, a - 1.2 + k, a - 1.2 + 2.4 * Math.min(1, k * 1.7) + 0.05); c.stroke();
        });
      }
      if (s.kind === "shoot") drawBolt(c, s);
      if (s.kind === "pip1") {
        c.save(); c.translate(s.x, s.y - 24); c.rotate(Math.atan2(s.dy, s.dx));
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(-13, -7, 26, 14, 7); c.fill();
        c.fillStyle = "#b276d4"; c.beginPath(); c.roundRect(-11, -5, 16, 10, 4); c.fill();
        c.fillStyle = "#ffcb3e"; c.beginPath(); c.moveTo(4, -5); c.lineTo(12, 0); c.lineTo(4, 5); c.fill();
        c.restore();
      }
      if (s.kind === "mochi1") {
        const k = Math.min(1, s.t / s.skill.wait);
        const x = s.sx + (s.tx - s.sx) * k;
        const y = s.sy + (s.ty - s.sy) * k - 24 - Math.sin(k * Math.PI) * 60;
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(x, y, 11, 0, 7); c.arc(x, y - 9, 5, 0, 7); c.fill();
        c.fillStyle = "#ffeeda"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.arc(x, y - 9, 3, 0, 7); c.fill();
      }
      if (s.kind === "miso1") { // the ball of yarn
        c.save(); c.translate(s.x, s.y - 15); c.rotate((s.dx < 0 ? -1 : 1) * clock * 11);
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill(); c.fillStyle = "#e85660"; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill();
        c.strokeStyle = "#ff9aa0"; c.lineWidth = 2; [[-6, 0.3], [0, 0.9], [6, 0.3]].forEach(([y, b]) => { c.beginPath(); c.moveTo(-10 + Math.abs(y) * 0.4, y); c.quadraticCurveTo(0, y - 8 * b, 10 - Math.abs(y) * 0.4, y); c.stroke(); });
        c.restore();
      }
      if (s.kind === "miso2") { // a giant paw from above
        const k = Math.min(1, s.t / s.skill.wait); const y = s.ty - (1 - k ** 3) * 190 - 4; const fade = s.t > s.skill.wait ? 1 - (s.t - s.skill.wait) / 0.4 : Math.min(1, k * 3);
        c.save(); c.globalAlpha = Math.max(0, fade); c.translate(s.tx, y);
        const blob = (x, y1, rx, ry, ink) => { c.fillStyle = ink; c.beginPath(); c.ellipse(x, y1, rx, ry, 0, 0, 7); c.fill(); };
        const toes = [[-27, -20], [-10, -33], [10, -33], [27, -20]];
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.roundRect(-20, -150, 40, 130, 14); c.fill(); toes.forEach(([x, y1]) => blob(x, y1, 14, 15, "#2d1b3e")); blob(0, -2, 34, 27, "#2d1b3e");
        c.fillStyle = "#fff2e4"; c.beginPath(); c.roundRect(-17, -148, 34, 128, 12); c.fill(); toes.forEach(([x, y1]) => blob(x, y1, 11, 12, "#fff2e4")); blob(0, -2, 31, 24, "#fff2e4");
        toes.forEach(([x, y1]) => blob(x, y1, 6, 7, "#ff9ab0")); blob(0, 2, 17, 13, "#ff9ab0");
        c.restore();
      }
      if (s.kind === "comet1") { // a carrot falling from the sky
        const k = Math.min(1, s.t / s.skill.wait); const side = s.dx < 0 ? 1 : -1; const x = s.tx + side * (1 - k) * 90; const y = s.ty - 10 - (1 - k) * 210;
        c.save(); c.translate(x, y); c.rotate(Math.atan2(210, -side * 90));
        ["#ffd64a", "#fff2a0", "#b8a0ff"].forEach((ink, i) => { c.globalAlpha = 0.75 - i * 0.18; c.fillStyle = ink; c.beginPath(); c.moveTo(-8, -9 + i * 3); c.lineTo(-54 - i * 10 - Math.sin(clock * 40 + i) * 8, 0); c.lineTo(-8, 9 - i * 3); c.fill(); }); c.globalAlpha = 1;
        c.fillStyle = "#2d1b3e"; c.beginPath(); c.moveTo(-14, -10); c.lineTo(20, 0); c.lineTo(-14, 10); c.fill(); c.fillStyle = "#ff8a3a"; c.beginPath(); c.moveTo(-12, -7); c.lineTo(15, 0); c.lineTo(-12, 7); c.fill();
        c.fillStyle = "#ffb46a"; c.fillRect(-8, -4, 8, 2); c.fillStyle = "#5ac86a"; c.fillRect(-20, -5, 7, 3); c.fillRect(-22, -1, 9, 3); c.fillRect(-20, 3, 7, 3);
        c.restore();
      }
      if (s.kind === "boulder1") { // a wall of air in front of the shield
        const a = Math.atan2(s.dy, s.dx);
        c.lineCap = "round";
        [["rgba(150,205,255,.55)", 12, 34], ["#fff", 4, 38]].forEach(([colour, wide, r]) => { c.strokeStyle = colour; c.lineWidth = wide; c.beginPath(); c.arc(s.f.x, s.f.y - 24, r, a - 0.9, a + 0.9); c.stroke(); });
        c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2;
        for (let i = -2; i < 3; i += 1) { const x = s.f.x - s.dx * 26 - s.dy * i * 9; const y = s.f.y - 24 - s.dy * 26 + s.dx * i * 9; const l = 22 + ((i * 7 + Math.floor(clock * 30)) % 3) * 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x - s.dx * l, y - s.dy * l); c.stroke(); }
      }
      if (s.kind === "tock1") (s.trail || []).forEach(([x, y], i) => { c.globalAlpha = i / 22; gear(c, x, y - 20, 8 + i * 0.7, clock * 14 - i); });
      c.globalAlpha = 1;
      if (s.kind === "tock1") gear(c, s.x, s.y - 20, 15, clock * 14);
    });
    marks.forEach((m) => {
      if (m.kind !== "rays") return;
      const k = 1 - m.life / m.max;
      c.fillStyle = m.colour; c.globalAlpha = 1 - k;
      c.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = m.turn + i / 10 * 6.283;
        const far = m.r * (0.5 + 0.5 * Math.sqrt(k)) * (i % 2 ? 0.65 : 1);
        const near = m.r * 0.75 * k;
        c.moveTo(m.x + Math.cos(a - 0.09) * near, m.y + Math.sin(a - 0.09) * near);
        c.lineTo(m.x + Math.cos(a) * far, m.y + Math.sin(a) * far);
        c.lineTo(m.x + Math.cos(a + 0.09) * near, m.y + Math.sin(a + 0.09) * near);
        c.lineTo(m.x + Math.cos(a) * near * 0.8, m.y + Math.sin(a) * near * 0.8);
      }
      c.fill();
    });
    sparks.forEach((p) => {
      c.globalAlpha = Math.min(1, p.life * 3);
      c.fillStyle = p.colour;
      if (p.shape === "puff") { c.beginPath(); c.arc(p.x, p.y, 9, 0, 7); c.fill(); } else if (p.shape === "ember") { const r = 2 + p.life * 7; c.fillRect(p.x - r / 2, p.y - r / 2, r, r); } else if (p.shape === "rock") { c.fillStyle = "#2d1b3e"; c.fillRect(p.x - 4, p.y - 4, 8, 7); c.fillStyle = p.colour; c.fillRect(p.x - 3, p.y - 3, 6, 5); } else if (p.shape === "ribbon") c.fillRect(p.x - 4, p.y - 1, 8, 3);
      else if (p.shape === "star") { c.fillRect(p.x - 3, p.y - 1, 7, 3); c.fillRect(p.x - 1, p.y - 3, 3, 7); } else c.fillRect(p.x - 1.5, p.y - 1.5, 4, 4);
    });
    c.globalAlpha = 1;
  }

  return { armOf, fighter, use, launch, care, apart, hurt, step, think, rule, spray, impact, fall, drawUnder, drawOver, drawLight, alive, nearest, clear() { shots = []; sparks = []; lights = []; marks = []; }, get shots() { return shots; } };
}

// Plays one fight between two bots with nothing on screen. Returns the winner, or "draw".
function trainingFight(a, b, blocked, spawns, speed, level = 0.9, arms = ["", ""]) {
  let result = "";
  const dealt = [0, 0];
  const all = [];
  const battle = makeBattle({
    blocked, quiet: true, sound() {}, shake() {}, cast() {},
    hit(from, to, damage, kx, ky, slow) {
      const before = to.hp;
      const got = battle.hurt(to, damage, kx, ky, slow);
      dealt[all.indexOf(from)] += before - to.hp;
      if (got === "ko" && !result) result = from.side;
    },
  });
  [a, b].forEach((hero, i) => { const [x, y] = spawns[i]; all.push(Object.assign(battle.fighter({ x, y, face: 1 }), { hero, arm: arms[i], side: i ? "b" : "a" })); });
  let t = 0;
  for (; !result && t < 90; t += 1 / 30) {
    (Math.random() < 0.5 ? all : [...all].reverse()).forEach((f) => { battle.think(f, f.hero, all, 1 / 30, speed, level); battle.care(f, 1 / 30, 0); battle.apart(f, all); });
    battle.step(1 / 30, all);
  }
  return { win: result || "draw", time: t, dealt };
}
