// The rules of an island battle, without any drawing, so that it can be tried out a hundred times in a second.
// Everybody who falls takes a nap. Fields: my camp is on the left, their fort on the right.
const SIEGE = { long: 1700, camp: 150, fort: 1560, squads: 24, start: 7, food: 0.8, purse: 20, limit: 200, waves: 20, last: 92, hero: 0.14, wall: 7 };
// o: units { kind: { n, power } }, hp, hit, pace, spell (buffs), caps [[key, level]], isle, power (theirs), shiny, hull 0.8 to 1, food, rnd()
function makeSiege(o) {
  const rnd = o.rnd || Math.random; const I = ISLES[o.isle]; const E = o.power; const P = Math.max(1, Object.values(o.units).reduce((n, u) => n + u.power, 0));
  const my = {}; const kinds = Object.keys(o.units).filter((u) => o.units[u].power > 0);
  kinds.forEach((u) => { const part = o.units[u].power / P; const many = Math.max(1, Math.min(o.units[u].n, Math.round(SIEGE.squads * part))); my[u] = { left: many, all: many, power: o.units[u].power / many, men: o.units[u].n / many, cost: 3 }; });
  kinds.forEach((u) => { my[u].cost = Math.max(1, Math.min(12, Math.round(3 * my[u].power / (P / SIEGE.squads)))); });
  const S = { t: 0, points: SIEGE.start + (o.food || 0), my, list: [], ev: [], sent: 0, fallen: {}, hold: false, auto: false, over: "", hero: null, heroAt: 0, clock: 0, wallAt: [0, 0], helped: false, shiny: o.shiny, P, E,
    camp: { hp: P * 4.5 * (o.hull || 1), x: SIEGE.camp }, fort: { hp: E * SIEGE.wall, x: SIEGE.fort }, spells: (o.caps || []).map(([key, lv], i) => ({ key, lv, cd: 6 + i * 3 })), rage: [0, 0], cold: [0, 0] };
  S.camp.top = S.camp.hp; S.fort.top = S.fort.hp; let last = 0; let id = 0;
  const any = (a, b) => a + rnd() * (b - a);
  function join(mine, kind, power, K, more = {}) {
    const q = { id: id += 1, mine, kind, x: mine ? SIEGE.camp + 20 : SIEGE.fort - 30, y: any(0, 1), top: power * 10 * K.hp * (mine ? 1 + (o.hp || 0) : 1), dps: power * K.hit * (mine ? 1 + (o.hit || 0) : 1), far: K.far * any(0.92, 1.08), pace: K.pace * any(0.94, 1.06) * (mine ? 1 + (o.pace || 0) : 1), rate: K.rate || 0.9, burst: K.burst || 0, fly: K.fly, sea: K.sea, dodge: K.dodge || 0, pack: K.pack, cd: any(0, 0.4), act: 0, hurt: 0, wind: 0, winds: 0.2, push: 0, pushed: 0.4, walk: 0, born: S.t, ...more }; q.steps = q.boss ? 4 : 3; q.step = q.steps; q.show = null;
    q.hp = q.top; if (q.sea) { q.x = SIEGE.camp - 90 - (id % 3) * 26; q.shots = 9; q.dps = q.dps * 0.42; } S.list.push(q); return q;
  }
  function drop(u) { const m = my[u]; if (S.over || !m || !m.left || S.points < m.cost) return false; S.points -= m.cost; m.left -= 1; const q = join(true, u, m.power, ARMY.units[u], { men: m.men }); S.ev.push(["drop", q]); return true; }
  const foes = (mine) => S.list.filter((q) => q.mine !== mine && q.hp > 0 && !q.sea);
  const shove = (q, long) => { if (q.sea || q.hp <= 0) return; q.push = q.pushed = long; q.wind = 0; S.ev.push(["push", q]); };
  function hurt(q, n) { if (q.dodge && rnd() < q.dodge) { S.ev.push(["miss", q]); return; } q.hp -= n; q.hurt = 0.16; const now = Math.ceil(q.hp / q.top * q.steps); if (q.hp > 0 && now < q.step) { q.step = now; shove(q, 0.42); } if (q.hp <= 0 && !q.gone) { q.gone = true; if (q.men) S.fallen[q.kind] = (S.fallen[q.kind] || 0) + q.men; S.ev.push([q.boss ? "hero" : "nap", q]); } }
  function crowd(list, wide = 120) { let best = null; let top = -1; list.forEach((q) => { const n = list.reduce((s, r) => s + (Math.abs(r.x - q.x) < wide ? Math.min(1, r.hp / r.top) + (r.boss ? 1 : 0) : 0), 0); if (n > top) { top = n; best = q; } }); return best; }
  // what the captains and the heroes can do
  function magic(what, mine, lv, base) {
    const them = foes(mine); const us = S.list.filter((q) => q.mine === mine && q.hp > 0 && !q.sea); const at = crowd(them); let x = at ? at.x : mine ? SIEGE.fort - 80 : SIEGE.camp + 60;
    if (what === "rage") S.rage[mine ? 0 : 1] = 7 + lv * 0.4;
    if (what === "heal") us.forEach((q) => { q.hp = Math.min(q.top, q.hp + q.top * (q.boss ? 0.06 : 0.26 + lv * 0.03)); });
    if (what === "boom") { them.filter((q) => Math.abs(q.x - x) < 120).forEach((q) => hurt(q, base * (0.24 + lv * 0.03))); }
    if (what === "freeze") S.cold[mine ? 1 : 0] = 2.2 + lv * 0.22;
    if (what === "rain") them.forEach((q) => hurt(q, base * (0.09 + lv * 0.012)));
    S.ev.push(["magic", { what, mine, x }]);
  }
  const SPELLS = { acorn: "rage", dew: "heal", boom: "boom", frosty: "freeze", stella: "rain" };
  function cast(i) { const s = S.spells[i]; if (S.over || !s || s.cd > 0) return false; s.cd = ARMY.captains[s.key].wait * (1 - Math.min(0.6, o.spell || 0)); magic(SPELLS[s.key], true, s.lv, P); return true; }
  function help(power) { if (S.helped || S.over) return false; S.helped = true; const part = Math.min(P * 0.35, power * 0.25); for (let i = 0; i < 4; i += 1) { const q = join(true, i % 2 ? "bubble" : "puff", part / 4, ARMY.units[i % 2 ? "bubble" : "puff"], { pal: true }); q.x += i * 12; } S.ev.push(["help"]); return true; }
  function zap() { if (!S.hero || S.hero.hp <= 0 || S.over) return false; S.ev.push(["zap", S.hero]); S.hero.dodge = 0; hurt(S.hero, S.hero.hp + 1); return true; } // the potion or Red Thunder
  function brain() { // the auto button
    const can = kinds.filter((u) => my[u].left).sort((a, b) => my[b].left / my[b].all - my[a].left / my[a].all)[0]; if (can) drop(can);
    const them = foes(true).length; const us = S.list.filter((q) => q.mine && q.hp > 0 && !q.sea); const well = us.length ? us.reduce((n, q) => n + q.hp / q.top, 0) / us.length : 1;
    S.spells.forEach((s, i) => { if (s.cd <= 0 && (s.key === "dew" ? well < 0.62 && us.length > 2 : them > 2 && us.length > 1)) cast(i); });
  }
  function step(dt) {
    if (S.over) return; S.t += dt; S.points = Math.min(SIEGE.purse, S.points + SIEGE.food * dt); S.spells.forEach((s) => { s.cd = Math.max(0, s.cd - dt); });
    [S.rage, S.cold].forEach((o1) => o1.forEach((v, i) => { o1[i] = Math.max(0, v - dt); }));
    const front = S.list.reduce((x, q) => (q.mine && !q.sea && q.x > x ? q.x : x), 0); S.clock += dt * (front > 1150 ? 1.9 : front > 850 ? 1.35 : 1); // the closer you get, the faster they come out
    while (S.sent < SIEGE.waves && S.clock >= 1.5 + SIEGE.last * (S.sent / (SIEGE.waves - 1)) ** 0.92) { S.sent += 1; join(false, o.isle, E * (1 - SIEGE.hero) / SIEGE.waves, I); }
    if (!S.hero && S.clock > SIEGE.last * 0.45) { S.hero = join(false, o.isle, E * SIEGE.hero, { ...I, hp: I.hp * 1.5 * (o.shiny ? 16 : 1), hit: I.hit * (o.shiny ? 2.4 : 1), pace: Math.min(58, I.pace * 0.8), pack: 1, burst: 70 }, { boss: true, y: 0.5 }); S.heroAt = 5; S.ev.push(["boss", S.hero]); S.list.forEach((q) => { if (q.mine && q.x > 520) shove(q, 0.6); }); } // everybody jumps back when the chief comes
    if (S.hero && S.hero.hp > 0 && (S.heroAt -= dt) <= 0) { S.heroAt = o.shiny ? 9 : 15; S.hero.act = 0.5; magic({ rage: "rage", heal: "heal", boom: "boom", freeze: "freeze", rain: "rain" }[I.spell], false, 1, E * 0.8); }
    if (S.auto && S.t - last > 0.5) { last = S.t; brain(); }
    const mine = S.list.filter((q) => q.mine && q.hp > 0 && !q.sea); const them = S.list.filter((q) => !q.mine && q.hp > 0);
    for (const q of S.list) {
      if (q.hp <= 0) continue; q.act = Math.max(0, q.act - dt); q.hurt = Math.max(0, q.hurt - dt); const side = q.mine ? 0 : 1; if (S.cold[side] > 0) continue;
      const fast = S.rage[side] > 0 ? 1.35 : 1; const dir = q.mine ? 1 : -1; if (q.push > 0) { q.push = Math.max(0, q.push - dt); q.walk = 0; q.x = Math.max(SIEGE.camp, Math.min(SIEGE.fort, q.x - dir * (q.boss ? 60 : 105) * dt)); continue; } q.cd -= dt * fast; let best = null; let near = 1e9;
      for (const r of q.mine ? them : mine) { if (r.hp <= 0) continue; const d = Math.abs(r.x - q.x); if (d < near) { near = d; best = r; } }
      if (q.sea) { const all = q.mine ? them : mine; best = all.length ? crowd(all, q.burst) : null; near = 0; }
      const wall = q.mine ? S.fort : S.camp; const walls = Math.abs(wall.x - q.x); const goal = best && near <= q.far ? best : walls <= Math.max(q.far, 60) ? wall : q.sea ? wall : null;
      if (goal) {
        q.walk = Math.max(0, q.walk - dt * 6); if (q.cd <= 0 && !(q.wind > 0)) { q.winds = q.wind = Math.min(0.26, q.rate * 0.32); if (q.sea) q.wind = 0.001; } // first they take a swing
        if (q.wind > 0 && (q.wind -= dt * fast) <= 0) {
          q.wind = 0; q.cd = q.rate - (q.sea ? 0 : q.winds); q.act = 0.3; let n = q.dps * q.rate * (S.rage[side] > 0 ? 1.25 : 1); if (q.sea && (q.shots -= 1) <= 0) { q.gone = true; q.hp = 0; S.ev.push(["sail", q]); }
          S.ev.push(["shot", q, goal]);
          if (goal === wall) { wall.hp -= n * (q.sea ? 0.7 : 1); if (wall.hp <= 0) { finish(q.mine ? "won" : "lost"); return; } } else { if (goal.fly && !q.fly && q.far < 100) n *= 0.6; hurt(goal, n); if (q.burst) for (const r of q.mine ? them : mine) if (r !== goal && r.hp > 0 && Math.abs(r.x - goal.x) < q.burst && Math.abs(r.y - goal.y) < 0.6) hurt(r, n * 0.4); }
        }
      } else if (q.wind = 0, q.walk = Math.min(1, q.walk + dt * 6), q.mine && S.hold && q.x > 420) q.walk = 0; else q.x = Math.max(SIEGE.camp, Math.min(SIEGE.fort, q.x + dir * q.pace * fast * dt)); // hold: wait for the others
    }
    [[S.fort, mine, E], [S.camp, them, P]].forEach(([wall, list, power], i) => { if (S.cold[1 - i] > 0 || (S.wallAt[i] -= dt) > 0) return; const near = list.filter((q) => q.hp > 0 && Math.abs(q.x - wall.x) < 260); if (!near.length) return; S.wallAt[i] = 1.6; const at = near[Math.floor(rnd() * near.length)]; S.ev.push(["tower", wall, at]); near.filter((q) => Math.abs(q.x - at.x) < 60).forEach((q) => hurt(q, power * 0.05)); }); // fort and camp shoot, too
    for (let i = S.list.length - 1; i >= 0; i -= 1) if (S.list[i].hp <= 0) S.list.splice(i, 1);
    if (S.t > 3 && !kinds.some((u) => my[u].left) && !S.list.some((q) => q.mine)) finish("lost"); else if (S.t > SIEGE.limit) finish("late");
  }
  function finish(how) { S.over = how; S.ev.push(["over", how]); }
  return { S, step, drop, cast, help, zap, get kinds() { return kinds; } };
}
