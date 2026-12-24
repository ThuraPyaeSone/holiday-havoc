// The lights around the pets from the shopping street: a glowing ring of runes, a pillar of light, orbs and little things that rise.
const AURAS = { // colour, second colour, what rises, floats this high while fighting monsters
  panda: ["110,235,120", "240,255,170", "leaf"], axolotl: ["255,120,190", "120,225,255", "bubble"], cloudlamb: ["150,215,255", "255,255,255", "puff"], robopup: ["70,225,255", "190,130,255", "bolt"],
  unicorn: ["255,130,220", "140,200,255", "rainbow"], phoenix: ["255,120,40", "255,230,110", "flame"], arcticfox: ["130,215,255", "255,255,255", "snow"], arcticsummer: ["255,190,90", "160,235,110", "leaf"],
  ninetail: ["255,90,160", "255,205,230", "petal"], moontail: ["80,220,255", "130,110,255", "flame"], goldtail: ["255,170,50", "255,240,150", "flame"],
  goldcat: ["255,205,80", "255,250,200", "spark"], golddog: ["255,190,70", "255,245,190", "spark"], kinglion: ["255,180,50", "255,250,190", "flame"], gemdrake: ["170,110,255", "120,255,240", "crystal"], icebunny: ["120,215,255", "225,250,255", "crystal"], starfox: ["190,120,255", "255,215,110", "star"],
};
const AURA_BITS = {
  leaf(c, s) { c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s, s, 0); c.quadraticCurveTo(0, s, -s, 0); c.fill(); },
  petal(c, s) { c.beginPath(); c.moveTo(0, s); c.quadraticCurveTo(-s * 1.2, -s * 0.2, 0, -s); c.quadraticCurveTo(s * 1.2, -s * 0.2, 0, s); c.fill(); },
  bubble(c, s) { c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, s, 0, 7); c.stroke(); c.fillRect(-s * 0.5, -s * 0.5, 2, 2); },
  puff(c, s) { [-s * 0.8, 0, s * 0.8].forEach((x, i) => { c.beginPath(); c.arc(x, i === 1 ? -s * 0.4 : 0, s * 0.7, 0, 7); c.fill(); }); },
  bolt(c, s) { c.beginPath(); c.moveTo(s * 0.3, -s * 1.4); c.lineTo(-s * 0.7, s * 0.2); c.lineTo(0, s * 0.2); c.lineTo(-s * 0.3, s * 1.4); c.lineTo(s * 0.7, -s * 0.3); c.lineTo(0, -s * 0.3); c.fill(); },
  flame(c, s) { c.beginPath(); c.arc(0, 0, s * 0.8, 0, Math.PI); c.quadraticCurveTo(-s * 0.7, -s, 0, -s * 2); c.quadraticCurveTo(s * 0.7, -s, s * 0.8, 0); c.fill(); },
  snow(c, s) { c.lineWidth = 1.6; for (let i = 0; i < 3; i += 1) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke(); } },
  crystal(c, s) { c.beginPath(); c.moveTo(0, -s * 1.5); c.lineTo(s * 0.7, 0); c.lineTo(0, s * 1.5); c.lineTo(-s * 0.7, 0); c.fill(); },
  star(c, s) { c.beginPath(); for (let i = 0; i < 8; i += 1) { const r = i % 2 ? s * 0.4 : s * 1.4; c.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } c.fill(); },
};
AURA_BITS.spark = AURA_BITS.star; AURA_BITS.rainbow = AURA_BITS.star;
// x, y: the feet. w, h: the size of the pet. front: false goes behind it, true before it
function drawAura(c, key, x, y, w, h, t, front) {
  const [one, two, kind] = AURAS[key]; const rx = w * 0.5; const ry = rx * 0.27; const beat = 0.5 + Math.sin(t * 2.6) * 0.5;
  c.save(); c.translate(Math.round(x), Math.round(y)); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
  if (!front) {
    c.save(); c.translate(0, -h * 0.48); c.scale(1, h / w * 1.05); const glow = c.createRadialGradient(0, 0, w * 0.08, 0, 0, w * 0.76); glow.addColorStop(0, `rgba(${one},${0.5 + beat * 0.16})`); glow.addColorStop(0.55, `rgba(${one},.2)`); glow.addColorStop(1, `rgba(${one},0)`); c.fillStyle = glow; c.fillRect(-w * 0.76, -w * 0.76, w * 1.52, w * 1.52); c.restore();
    const beam = c.createLinearGradient(0, 0, 0, -h * 1.15); beam.addColorStop(0, `rgba(${two},.34)`); beam.addColorStop(1, `rgba(${one},0)`); c.fillStyle = beam; // rays of light from the ring
    for (let i = 0; i < 7; i += 1) { const a = t * 0.5 + i * 0.898; const bx = Math.cos(a) * rx * 0.9; const wide = 4 + 5 * Math.abs(Math.sin(t * 1.7 + i * 2)); c.beginPath(); c.moveTo(bx - wide, Math.sin(a) * ry); c.lineTo(bx + wide, Math.sin(a) * ry); c.lineTo(bx * 1.12 + wide * 0.4, -h * 1.15); c.lineTo(bx * 1.12 - wide * 0.4, -h * 1.15); c.fill(); }
    [[1.08, 3, one, 0.9], [0.8, 1.6, two, 0.8]].forEach(([k, line, colour, light]) => { c.strokeStyle = `rgba(${colour},.28)`; c.lineWidth = line + 6; c.beginPath(); c.ellipse(0, 0, rx * k, ry * k, 0, 0, 7); c.stroke(); c.strokeStyle = `rgba(${colour},${light})`; c.lineWidth = line; c.stroke(); });
    for (let i = 0; i < 12; i += 1) { const a = t * 0.8 + i * Math.PI / 6; const far = i % 3 ? 0.98 : 1.22; c.strokeStyle = `rgba(${i % 3 ? two : one},.9)`; c.lineWidth = i % 3 ? 2 : 3; c.beginPath(); c.moveTo(Math.cos(a) * rx * 0.84, Math.sin(a) * ry * 0.84); c.lineTo(Math.cos(a) * rx * far, Math.sin(a) * ry * far); c.stroke(); }
    const ring = (t * 0.55) % 1; c.strokeStyle = `rgba(${two},${(1 - ring) * 0.7})`; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, rx * (0.8 + ring * 0.8), ry * (0.8 + ring * 0.8), 0, 0, 7); c.stroke(); // a wave runs out over the floor
  }
  for (let i = 0; i < 3; i += 1) { // orbs with a tail circle the pet
    const at = t * 1.9 + i * 2.094; if (Math.sin(at) > 0 !== front) continue;
    for (let n = 7; n >= 0; n -= 1) { const a = at - n * 0.11; const k = 1 - n / 8; c.fillStyle = `rgba(${n ? one : "255,255,255"},${k * 0.85})`; c.beginPath(); c.arc(Math.cos(a) * rx * 1.12, -h * (0.42 + 0.13 * Math.sin(a * 0.5 + i)) + Math.sin(a) * ry, 1 + k * 4, 0, 7); c.fill(); }
  }
  const many = front ? 7 : 9;
  for (let i = 0; i < many; i += 1) { // leaves, snow, flames... rise all around
    const seed = i * 7.31 + (front ? 3.7 : 0); const u = (t * (0.28 + (seed % 1) * 0.2) + seed * 0.37) % 1; const a = seed * 2.4 + t * 0.7;
    c.save(); c.translate(Math.cos(a) * rx * (0.75 + 0.35 * (seed * 1.7 % 1)) + Math.sin(t * 2 + seed) * 4, Math.abs(Math.sin(a)) * ry * (front ? 0.8 : -0.8) - u * h * 1.12);
    if (!["flame", "bolt", "puff", "bubble", "crystal"].includes(kind)) c.rotate(t * 1.4 + seed);
    const ink = kind === "rainbow" ? `hsla(${(i * 51 + t * 60) % 360},100%,72%,${Math.sin(u * Math.PI)})` : `rgba(${i % 2 ? one : two},${Math.sin(u * Math.PI)})`; c.fillStyle = c.strokeStyle = ink; AURA_BITS[kind](c, (3 + (seed * 3.1 % 1) * 3) * (kind === "flame" ? 1.4 - u * 0.7 : 1)); c.restore();
  }
  c.restore();
}
