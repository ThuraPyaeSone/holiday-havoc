// Day, night and weather outdoors. Everything follows the real time, so friends
// see the same sky without sending anything.
const SKY = {
  shift: 0, // moves the time, for trying things out
  DAY: 480000, // one day and night takes 8 minutes
  SLOT: 120000, // the weather can change every 2 minutes
  // dark: 0 to 1, warm: 0 to 1 at sunset and dawn, rain: 0 to 1
  now(at = Date.now()) {
    const time = at + SKY.shift;
    const t = (time % SKY.DAY) / SKY.DAY;
    const ramp = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const { late, wet: often } = SEASONS[CALENDAR.now(at).season]; // long evenings in summer, early ones in winter
    const rise = late > 0 ? -late : 0;
    const dark = ramp(0.52 + late, 0.62 + late) * (1 - ramp(0.9 + rise, 0.99 + rise));
    const warm = Math.max(1 - Math.abs(t - 0.54 - late) / 0.08, 1 - Math.abs(t - 0.94 - rise) / 0.06, 0);
    const wet = (slot) => { const v = Math.sin(slot * 91.7) * 43758.5453; return v - Math.floor(v) < often ? 1 : 0; };
    const slot = Math.floor(time / SKY.SLOT);
    const part = (time % SKY.SLOT) / 6000; // 6 seconds to start or stop
    const rain = part >= 1 ? wet(slot) : wet(slot - 1) + (wet(slot) - wet(slot - 1)) * part;
    return { dark, warm, rain, night: dark > 0.6 };
  },
};

// lamps: [x, y, size, strength]. They cut holes in the dark and glow.
const makeSky = () => {
  const shade = document.createElement("canvas");
  const spot = (c, x, y, r, colour, power) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${colour},${power})`);
    g.addColorStop(0.5, `rgba(${colour},${power * 0.45})`);
    g.addColorStop(1, `rgba(${colour},0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  return {
    light(c, view, sky, lamps) {
      if (sky.warm > 0.02) { c.fillStyle = `rgba(255,120,60,${0.2 * sky.warm})`; c.fillRect(view.x - 1, view.y - 1, view.w + 2, view.h + 2); }
      const k = Math.max(sky.dark * 0.62, sky.rain * 0.2);
      if (k < 0.02) return;
      const w = Math.ceil(view.w / 2) + 1;
      const h = Math.ceil(view.h / 2) + 1;
      if (shade.width !== w || shade.height !== h) { shade.width = w; shade.height = h; }
      const d = shade.getContext("2d");
      d.setTransform(1, 0, 0, 1, 0, 0);
      d.globalCompositeOperation = "copy";
      d.fillStyle = sky.dark > 0.1 ? `rgba(16,14,66,${k})` : `rgba(40,50,80,${k})`;
      d.fillRect(0, 0, w, h);
      if (sky.dark > 0.1) {
        d.globalCompositeOperation = "destination-out";
        d.setTransform(0.5, 0, 0, 0.5, -view.x / 2, -view.y / 2);
        lamps.forEach(([x, y, r, power]) => spot(d, x, y, r, "0,0,0", power));
      }
      c.drawImage(shade, view.x, view.y, w * 2, h * 2);
      if (sky.dark < 0.1) return;
      c.save();
      c.globalCompositeOperation = "lighter";
      lamps.forEach(([x, y, r, power]) => spot(c, x, y, r * 0.8, "255,180,90", 0.24 * power * sky.dark));
      c.restore();
    },
    weather(c, view, sky, snow, clock, place) {
      if (sky.rain < 0.05) return;
      const many = Math.round((snow ? 170 : 130) * sky.rain * Math.min(1.6, view.w * view.h / 260000 + 0.5));
      c.fillStyle = "#fff";
      c.strokeStyle = "rgba(200,225,255,.55)";
      c.lineWidth = 1;
      c.beginPath();
      for (let i = 0; i < many; i += 1) {
        const fx = (i * 0.6180339) % 1;
        const fy = (i * 0.7548776) % 1;
        const fast = snow ? 70 + (i % 5) * 22 : 520 + (i % 4) * 60;
        const lean = snow ? -46 : -90;
        const x = view.x + ((((fx * view.w + clock * lean + (snow ? Math.sin(clock + i) * 16 : 0) - view.x) % view.w) + view.w) % view.w);
        const y = view.y + ((((fy * view.h + clock * fast - view.y) % view.h) + view.h) % view.h);
        if (snow) c.fillRect(x, y, 2 + (i % 2), 2 + (i % 2)); else { c.moveTo(x, y); c.lineTo(x - 2.2, y + 12); }
      }
      c.stroke();
      if (snow) return;
      c.strokeStyle = "rgba(220,238,255,.5)";
      for (let i = 0; i < many / 5; i += 1) { // drops landing
        const beat = clock * 1.8 + i * 0.37;
        const k = beat % 1;
        const spin = Math.floor(beat) * 7.13 + i * 3.7;
        const x = ((Math.sin(spin) * 43758.5) % 1 + 1) % 1 * place.w;
        const y = ((Math.sin(spin * 1.7) * 23421.6) % 1 + 1) % 1 * place.h;
        c.globalAlpha = (1 - k) * sky.rain;
        c.beginPath(); c.ellipse(x, y, 1 + k * 6, 0.5 + k * 2.5, 0, 0, 7); c.stroke();
      }
      c.globalAlpha = 1;
    },
  };
};
