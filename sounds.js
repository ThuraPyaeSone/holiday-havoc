// Fight sounds, made on the spot from noise and simple tones, so there are no
// sound files to load. play(name, loud) uses loud from 0 to 1.
function makeSounds(speaker, output, music) {
  let way = output;
  let hiss = null;
  const last = {};
  function noise(out) {
    if (hiss) return hiss;
    hiss = out.createBuffer(1, out.sampleRate, out.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return hiss;
  }
  function shape(out, at, length, loud, rise) {
    const gain = out.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(loud, at + rise);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(way());
    return gain;
  }
  // a whoosh, thud or sizzle: noise through a filter that slides from one pitch to another
  function air(from, to, length, loud, { wait = 0, type = "bandpass", q = 1, rise = 0.005 } = {}) {
    const out = speaker();
    const at = out.currentTime + wait;
    const source = out.createBufferSource();
    source.buffer = noise(out);
    source.loop = true;
    const filter = out.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(filter).connect(shape(out, at, length, loud, rise));
    source.start(at, Math.random() * 0.8);
    source.stop(at + length);
  }
  function tone(type, from, to, length, loud, { wait = 0, rise = 0.004 } = {}) {
    const out = speaker();
    const at = out.currentTime + wait;
    const osc = out.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    osc.connect(shape(out, at, length, loud, rise));
    osc.start(at);
    osc.stop(at + length);
  }
  const bell = (pitch, length, loud, wait = 0) => [1, 2.76, 5.4].forEach((k, i) => tone("sine", pitch * k, pitch * k, length / (i + 1), loud / (i + 1.5), { wait }));
  const crowd = (v, length) => { air(700, 1100, length, 0.16 * v, { q: 0.8, rise: 0.25 }); air(1500, 1900, length * 0.8, 0.07 * v, { q: 1.5, rise: 0.35 }); };

  const LIST = {
    splash: (v) => { air(1800, 500, 0.4, 0.22 * v, { q: 0.7, rise: 0.03 }); air(4200, 1800, 0.3, 0.1 * v, { q: 1, rise: 0.05 }); tone("sine", 420, 180, 0.22, 0.1 * v); },
    whalesong: (v) => { tone("sine", 190, 330, 0.8, 0.16 * v, { rise: 0.2 }); tone("sine", 330, 210, 0.9, 0.15 * v, { wait: 0.7, rise: 0.2 }); tone("sine", 382, 660, 0.8, 0.05 * v, { rise: 0.25 }); },
    pew: (v) => { tone("sine", 920 + Math.random() * 120, 420, 0.07, 0.13 * v); air(2600, 1200, 0.04, 0.09 * v, { q: 1.4 }); },
    saber: (v) => { tone("triangle", 320, 720, 0.16, 0.12 * v, { rise: 0.03 }); tone("sine", 640, 1240, 0.16, 0.06 * v, { rise: 0.03 }); air(1200, 3000, 0.14, 0.09 * v, { q: 2, rise: 0.04 }); },
    swing: (v) => air(900, 2600, 0.14, 0.22 * v, { q: 1.2, rise: 0.04 }),
    // the long-range weapons
    shootblaster: (v) => { air(3200, 700, 0.12, 0.3 * v, { q: 0.8 }); tone("square", 420, 180, 0.08, 0.06 * v); },
    shootgear: (v) => { air(1200, 2400, 0.2, 0.18 * v, { q: 3 }); tone("triangle", 760, 940, 0.14, 0.09 * v); },
    shootbow: (v) => { tone("triangle", 340, 150, 0.16, 0.2 * v); air(1800, 4200, 0.12, 0.2 * v, { q: 2 }); },
    shootsling: (v) => { tone("square", 190, 320, 0.07, 0.08 * v); air(900, 2400, 0.12, 0.2 * v, { q: 1.5, wait: 0.03 }); },
    quack: (v) => { tone("sawtooth", 520, 330, 0.13, 0.13 * v); tone("sawtooth", 500, 300, 0.16, 0.12 * v, { wait: 0.15 }); air(1400, 700, 0.12, 0.2 * v, { q: 4 }); },
    shootboom: (v) => { tone("sine", 170, 46, 0.3, 0.5 * v); air(1400, 160, 0.26, 0.45 * v, { type: "lowpass" }); tone("triangle", 520, 180, 0.09, 0.12 * v); },
    shootduck: (v) => { tone("sine", 210, 60, 0.22, 0.5 * v); air(900, 200, 0.18, 0.4 * v, { type: "lowpass" }); tone("sawtooth", 600, 420, 0.1, 0.07 * v, { wait: 0.05 }); },
    shoottrumpet: (v) => { [294, 370, 440].forEach((p) => tone("sawtooth", p, p * 1.02, 0.34, 0.09 * v, { rise: 0.02 })); air(300, 1500, 0.3, 0.2 * v); },
    shootbees: (v) => { [210, 236, 262].forEach((p, i) => tone("sawtooth", p, p * 1.12, 0.4, 0.05 * v, { wait: i * 0.04, rise: 0.04 })); },
    shootpizza: (v) => { air(500, 1500, 0.3, 0.3 * v, { q: 2, rise: 0.05 }); [0, 0.1, 0.2].forEach((wait) => tone("sine", 420, 560, 0.07, 0.08 * v, { wait })); },
    shootbubbles: (v) => { for (let i = 0; i < 5; i += 1) tone("sine", 300 + i * 90, 700 + i * 120, 0.09, 0.12 * v, { wait: i * 0.04 }); },
    shootcactus: (v) => { tone("sine", 260, 90, 0.16, 0.4 * v); for (let i = 0; i < 5; i += 1) air(3800, 2200, 0.04, 0.22 * v, { wait: i * 0.025, q: 4 }); },
    shootmagnet: (v) => { tone("sawtooth", 90, 300, 0.32, 0.12 * v, { rise: 0.05 }); tone("sine", 880, 220, 0.32, 0.12 * v); },
    shootpopcorn: (v) => { tone("sine", 520 + Math.random() * 400, 1300, 0.05, 0.16 * v); air(2400, 900, 0.04, 0.2 * v, { q: 2 }); },
    shootfish: (v) => air(500, 2600, 0.14, 0.35 * v, { rise: 0.05 }),
    shootrainbow: (v) => { tone("sine", 1500, 620, 0.12, 0.1 * v); tone("triangle", 2100, 900, 0.1, 0.06 * v); },
    firework: (v) => { air(500, 2600, 0.35, 0.12 * v, { rise: 0.2, q: 4 }); tone("sine", 120, 40, 0.5, 0.5 * v, { wait: 0.45 }); for (let i = 0; i < 6; i += 1) air(3800, 2200, 0.05, 0.16 * v, { wait: 0.6 + i * 0.07 + Math.random() * 0.04, q: 2 }); },
    lullaby: (v) => { way = music; [[523, 0], [659, 0.5], [784, 1], [659, 1.75], [587, 2.25], [698, 2.75], [523, 3.5], [392, 4.25]].forEach(([p, wait]) => { tone("sine", p, p, 0.9, 0.075 * v, { wait, rise: 0.02 }); tone("sine", p * 2, p * 2, 0.5, 0.018 * v, { wait, rise: 0.02 }); }); [131, 175, 131].forEach((p, i) => tone("triangle", p, p, 1.6, 0.05 * v, { wait: i * 1.75, rise: 0.05 }));  way = output; }, // music, so it follows the music volume
    snore: (v) => { tone("sawtooth", 72, 96, 0.9, 0.12 * v, { rise: 0.3 }); air(260, 420, 0.9, 0.5 * v, { type: "lowpass", rise: 0.35 }); air(2400, 1200, 0.7, 0.12 * v, { wait: 1.05, rise: 0.15 }); },
    sneeze: (v) => { air(900, 4200, 0.12, 0.6 * v, { rise: 0.03 }); air(5200, 500, 0.6, 0.6 * v, { wait: 0.1 }); tone("sawtooth", 420, 90, 0.4, 0.1 * v, { wait: 0.1 }); tone("sine", 140, 34, 0.6, 0.6 * v, { wait: 0.12 }); },
    squeak: (v) => { tone("sine", 700, 1500, 0.1, 0.16 * v); tone("sine", 900, 1700, 0.1, 0.12 * v, { wait: 0.12 }); },
    slurp: (v) => { for (let i = 0; i < 7; i += 1) air(700 + i * 130, 1500 + i * 160, 0.07, 0.13 * v, { wait: i * 0.075, q: 5 }); tone("sine", 300, 620, 0.12, 0.08 * v, { wait: 0.58 }); },
    burp: (v) => { for (let i = 0; i < 6; i += 1) tone("sawtooth", 115 - i * 6, 85, 0.07, 0.12 * v, { wait: i * 0.055 }); },
    page: (v) => air(1800, 3800, 0.16, 0.16 * v, { q: 0.8, rise: 0.05 }),
    crunch: (v) => { for (let i = 0; i < 4; i += 1) air(2600 - i * 300, 1100, 0.045, 0.34 * v, { wait: i * 0.075 + Math.random() * 0.02, q: 2.5 }); },
    popping: (v) => { for (let i = 0; i < 9; i += 1) tone("sine", 500 + Math.random() * 500, 1300, 0.04, 0.12 * v, { wait: i * 0.06 + Math.random() * 0.05 }); },
    gong: (v) => { [98, 147, 233, 311].forEach((p, i) => tone("sine", p * 1.02, p, 1.8 - i * 0.25, (0.3 - i * 0.05) * v)); air(900, 300, 0.5, 0.2 * v); },
    treasure: (v) => { air(300, 900, 0.25, 0.3 * v, { q: 3 }); [523, 659, 784, 1047, 1319].forEach((p, i) => tone("triangle", p, p, 0.35, 0.12 * v, { wait: 0.15 + i * 0.08 })); },
    shootwand: (v) => [1320, 1760, 2093].forEach((p, i) => tone("sine", p, p * 1.03, 0.12, 0.09 * v, { wait: i * 0.035 })),
    hit: (v) => { const k = 0.94 + Math.random() * 0.14; tone("sine", 340 * k, 190 * k, 0.13, 0.17 * v, { rise: 0.012 }); tone("triangle", 680 * k, 520 * k, 0.09, 0.05 * v, { rise: 0.01 }); air(1500, 700, 0.09, 0.09 * v, { type: "lowpass", rise: 0.015, q: 0.4 }); }, // a soft pop
    hammer: (v) => { [0, 0.16, 0.32].forEach((wait, i) => { bell(980 + i * 130, 0.3, 0.09 * v, wait); air(3200, 1800, 0.05, 0.12 * v, { wait }); }); },
    rotor: (v) => { air(420, 210, 0.11, 0.2 * v, { type: "lowpass", rise: 0.03 }); tone("sine", 96, 80, 0.12, 0.09 * v, { rise: 0.03 }); },
    hurt: (v) => { tone("sine", 240, 120, 0.2, 0.26 * v, { rise: 0.015 }); air(700, 260, 0.14, 0.14 * v, { type: "lowpass", rise: 0.02, q: 0.5 }); },
    ko: (v) => { tone("sine", 150, 32, 0.6, 0.6 * v); bell(330, 1.1, 0.16 * v, 0.03); [784, 622, 494, 392].forEach((p, i) => tone("triangle", p, p * 0.94, 0.13, 0.12 * v, { wait: 0.08 + i * 0.09 })); crowd(v, 1.8); },
    // Pip
    pip1: (v) => { air(500, 3800, 0.45, 0.3 * v, { rise: 0.03 }); tone("sawtooth", 260, 980, 0.3, 0.06 * v); },
    pop: (v) => { tone("sine", 190, 42, 0.38, 0.6 * v); air(5200, 300, 0.4, 0.45 * v, { type: "lowpass" }); for (let i = 0; i < 7; i += 1) air(4500, 6500, 0.04, 0.16 * v, { wait: 0.08 + Math.random() * 0.4, q: 4 }); },
    pip2: (v) => tone("square", 180, 760, 0.33, 0.07 * v, { rise: 0.2 }),
    party: (v) => { tone("sine", 240, 38, 0.45, 0.7 * v); air(7000, 700, 0.35, 0.5 * v, { type: "lowpass" }); [784, 988, 1175, 1568].forEach((p, i) => tone("triangle", p, p, 0.22, 0.1 * v, { wait: 0.05 + i * 0.05 })); },
    // Mochi
    mochi1: (v) => { tone("sine", 280, 720, 0.3, 0.18 * v); air(700, 1500, 0.2, 0.12 * v, { rise: 0.06 }); },
    splat: (v) => { tone("sine", 320, 55, 0.18, 0.5 * v); air(1300, 180, 0.22, 0.5 * v, { type: "lowpass", q: 3 }); },
    mochi2: (v) => { air(5200, 3600, 2.4, 0.16 * v, { type: "highpass", rise: 0.15 }); tone("sine", 1250, 1500, 0.7, 0.07 * v, { rise: 0.3 }); },
    sizzle: (v) => air(6500, 4200, 0.2, 0.16 * v, { q: 2 }),
    // Boulder
    boulder1: (v) => { tone("sawtooth", 62, 125, 0.4, 0.16 * v, { rise: 0.05 }); air(260, 1300, 0.4, 0.4 * v, { rise: 0.08 }); },
    clang: (v) => { bell(410, 0.7, 0.2 * v); air(3000, 700, 0.1, 0.35 * v); },
    boulder2: (v) => { tone("sine", 130, 540, 0.45, 0.16 * v); air(300, 1700, 0.45, 0.18 * v, { rise: 0.2 }); },
    slam: (v) => { tone("sine", 115, 26, 0.75, 0.95 * v); air(1500, 70, 0.6, 0.75 * v, { type: "lowpass" }); for (let i = 0; i < 5; i += 1) air(700, 250, 0.07, 0.22 * v, { wait: 0.14 + i * 0.07 + Math.random() * 0.04, q: 3 }); },
    // Tock
    tock1: (v) => { for (let i = 0; i < 7; i += 1) air(2600 + i * 90, 1900, 0.05, 0.22 * v, { wait: i * 0.08, q: 6 }); tone("triangle", 520, 880, 0.4, 0.07 * v); },
    tock2: (v) => { for (let i = 0; i < 4; i += 1) { const p = i % 2 ? 620 : 830; tone("square", p, p * 0.8, 0.05, 0.13 * v, { wait: i * 0.2 }); air(3600, 2400, 0.04, 0.25 * v, { wait: i * 0.2, q: 5 }); } tone("sine", 420, 105, 0.85, 0.16 * v, { rise: 0.1 }); },
    chime: (v) => { bell(523, 1.5, 0.24 * v); bell(784, 1.3, 0.16 * v, 0.06); tone("sine", 140, 40, 0.4, 0.5 * v); air(6000, 2500, 0.5, 0.18 * v, { type: "highpass" }); },
    // Miso
    miso1: (v) => { for (let i = 0; i < 5; i += 1) tone("triangle", 300 + i * 60, 260 + i * 60, 0.09, 0.12 * v, { wait: i * 0.07 }); air(900, 1800, 0.35, 0.1 * v, { rise: 0.05 }); },
    miso2: (v) => { tone("triangle", 620, 1050, 0.22, 0.13 * v, { rise: 0.05 }); tone("triangle", 1050, 560, 0.3, 0.13 * v, { wait: 0.2 }); },
    paw: (v) => { tone("sine", 210, 60, 0.3, 0.6 * v); air(1200, 200, 0.25, 0.35 * v, { type: "lowpass" }); [880, 1175].forEach((p, i) => tone("sine", p, p, 0.18, 0.08 * v, { wait: 0.05 + i * 0.07 })); },
    // Comet
    comet1: (v) => { tone("sine", 1900, 420, 0.42, 0.13 * v); air(4200, 900, 0.42, 0.16 * v, { rise: 0.1 }); },
    comet2: (v) => { [523, 659, 784, 1047].forEach((p, i) => tone("sine", p, p * 1.02, 0.16, 0.12 * v, { wait: i * 0.08 })); },
    moonfall: (v) => { tone("sine", 160, 40, 0.5, 0.6 * v); bell(1047, 1, 0.12 * v, 0.03); bell(1568, 0.8, 0.09 * v, 0.1); air(3000, 500, 0.4, 0.25 * v, { type: "lowpass" }); },
    // cats, hooves and carpets
    meow: (v) => { const k = 0.92 + Math.random() * 0.22; tone("triangle", 560 * k, 940 * k, 0.16, 0.13 * v, { rise: 0.05 }); tone("triangle", 940 * k, 600 * k, 0.26, 0.12 * v, { wait: 0.15, rise: 0.02 }); },
    purr: (v) => { for (let i = 0; i < 16; i += 1) air(170, 110, 0.05, 0.26 * v, { type: "lowpass", wait: i * 0.062, rise: 0.02 }); },
    gallop: (v) => { [0, 0.06].forEach((wait, i) => tone("sine", 190 - i * 40, 80, 0.06, 0.16 * v, { wait })); },
    whinny: (v) => { for (let i = 0; i < 7; i += 1) { const p = 1250 - i * 90; tone("triangle", p, p * 0.86, 0.07, 0.11 * v, { wait: i * 0.06 }); } bell(1568, 0.6, 0.06 * v, 0.1); },
    // the lake
    cast: (v) => { air(600, 3000, 0.3, 0.2 * v, { rise: 0.08 }); tone("triangle", 900, 1500, 0.35, 0.03 * v); },
    plop: (v) => { tone("sine", 700, 180, 0.14, 0.3 * v); air(1200, 400, 0.18, 0.2 * v, { type: "lowpass" }); },
    nibble: (v) => tone("sine", 480, 360, 0.07, 0.14 * v),
    bite: (v) => { tone("sine", 520, 120, 0.2, 0.4 * v); air(2400, 500, 0.3, 0.3 * v); [880, 880].forEach((p, i) => tone("square", p, p, 0.08, 0.07 * v, { wait: i * 0.12 })); },
    hook: (v) => { air(1000, 3400, 0.2, 0.3 * v); tone("triangle", 440, 880, 0.18, 0.14 * v); },
    reel: (v) => air(3200, 2400, 0.03, 0.12 * v, { q: 6 }),
    chest: (v) => [660, 880, 1320].forEach((p, i) => tone("triangle", p, p, 0.16, 0.13 * v, { wait: i * 0.07 })),
    lost: (v) => { tone("triangle", 392, 262, 0.35, 0.14 * v); air(1400, 300, 0.3, 0.2 * v, { type: "lowpass" }); },
    // around town
    coin: (v) => { tone("square", 988, 988, 0.07, 0.05 * v); tone("square", 1319, 1319, 0.22, 0.05 * v, { wait: 0.07 }); },
    honk: (v) => [0, 0.16].forEach((wait) => { tone("sawtooth", 392, 392, 0.12, 0.09 * v, { wait }); tone("sawtooth", 494, 494, 0.12, 0.08 * v, { wait }); }),
    honk2: (v) => [0, 0.17].forEach((wait) => tone("sawtooth", 620, 330, 0.13, 0.14 * v, { wait })),
    honk3: (v) => [0, 0.12, 0.24].forEach((wait) => tone("sine", 2100, 2050, 0.1, 0.09 * v, { wait })),
    engine: (v) => { tone("sawtooth", 60, 150, 0.4, 0.12 * v); air(300, 900, 0.35, 0.1 * v, { type: "lowpass" }); },
    fanfare: (v) => { [523, 523, 523, 698, 880].forEach((p, i) => tone("sawtooth", p, p, i > 2 ? 0.4 : 0.1, 0.07 * v, { wait: [0, 0.11, 0.22, 0.33, 0.55][i] })); bell(1397, 0.9, 0.08 * v, 0.55); },
    whistle: (v) => tone("sine", 1900, 420, 0.75, 0.13 * v, { rise: 0.03 }),
    // Funky vehicles. drive plays one beat of the song of a vehicle, horn_... is what it does when you greet somebody.
    drive: (v, kind, n) => {
      const key = (i) => 261.63 * 2 ** (i / 12); const pling = (i, loud = 0.1, wave = "triangle", long = 0.24) => tone(wave, key(i), key(i), long, loud * v);
      const song = { teacup: [12, , 16, , 19, , 14, , 17, , 21, , 11, , 14, , 19, , , ], xmastree: [16, , 16, , 16, , , , 16, , 16, , 16, , , , 16, , 19, , 12, , 14, , 16, , , , , , , ], cupcake: [12, 16, 19, 16, 14, 17, 21, 17, 16, 19, 24, 19, 17, 14, 12, ], lantern: [12, , 14, 16, , 19, , 21, 24, , 21, 19, , 16, 14, ], sushi: [9, , 10, , 14, 16, , 17, , 16, 14, , 10, , 9, ] }[kind];
      const note = song && song[n % song.length];
      if (kind === "teacup") { if (n % 2) air(4200, 3800, 0.03, 0.07 * v, { q: 9 }); if (note !== undefined) { pling(note, 0.09); pling(note + 12, 0.03, "sine", 0.4); } }
      if (kind === "coffee") { const p = 160 + Math.random() * 260; tone("sine", p, p * 1.9, 0.07, 0.13 * v); if (n % 8 === 0) air(900, 3200, 0.3, 0.09 * v, { rise: 0.15, q: 3 }); }
      if (kind === "lantern") { if (note !== undefined) { pling(note, 0.08, "triangle", 0.4); pling(note - 12, 0.04, "sine", 0.4); } if (n % 8 === 0) air(500, 1100, 0.5, 0.07 * v, { rise: 0.2 }); }
      if (kind === "xmastree") { if (n % 2 === 0) [5200, 6900].forEach((p) => air(p, p, 0.05, 0.09 * v, { type: "highpass" })); if (note !== undefined) { pling(note, 0.08, "sine", 0.3); pling(note + 12, 0.04, "triangle", 0.3); } }
      if (kind === "pumpkin") { if (n % 4 === 0) tone("sine", 130, 330, 0.16, 0.2 * v); if (n % 16 === 8) { tone("sine", 420, 640, 0.35, 0.06 * v, { rise: 0.1 }); tone("sine", 640, 380, 0.5, 0.06 * v, { wait: 0.34 }); } }
      if (kind === "bathtub") { const p = 420 + Math.random() * 600; tone("sine", p, p * 1.6, 0.05, 0.08 * v); if (n % 3 === 0) air(900, 500, 0.12, 0.07 * v, { type: "lowpass" }); if (n % 16 === 0) tone("triangle", 880, 1320, 0.08, 0.12 * v); if (n % 16 === 1) tone("triangle", 1200, 800, 0.09, 0.1 * v); }
      if (kind === "ramen") { if (n % 6 === 0) air(700, 3600, 0.34, 0.16 * v, { rise: 0.2, q: 4 }); if (n % 2) { const p = 210 + Math.random() * 120; tone("sine", p, p * 1.5, 0.06, 0.1 * v); } }
      if (kind === "sushi") { if (n % 4 === 0) air(1500, 1100, 0.04, 0.2 * v, { q: 8 }); if (note !== undefined) pling(note, 0.1, "triangle", 0.2); }
      if (kind === "loo") { const p = 500 + Math.random() * 500; tone("sine", p, p * 0.8, 0.05, 0.06 * v); if (n % 24 === 0) { air(1800, 260, 1.1, 0.2 * v, { rise: 0.1, q: 1.5 }); [0, 1, 2, 3].forEach((i) => tone("sine", 260 - i * 30, 130, 0.12, 0.1 * v, { wait: 0.6 + i * 0.13 })); } }
      if (kind === "cupcake") { if (note !== undefined) pling(note + 12, 0.06, "sine", 0.3); if (n % 4 === 0) tone("sine", 180, 380, 0.09, 0.1 * v); }
      if (kind === "disco") { if (n % 4 === 0) tone("sine", 140, 45, 0.16, 0.45 * v); if (n % 4 === 2) air(7800, 7000, 0.05, 0.13 * v, { type: "highpass" }); if (n % 8 === 4) air(1900, 1500, 0.11, 0.13 * v); const bass = [0, , 0, 12, , 0, 10, 12, 5, , 5, 17, , 5, 15, 17][n % 16]; if (bass !== undefined) tone("sawtooth", key(bass - 24), key(bass - 24), 0.12, 0.06 * v); }
    },
    horn_teacup: (v) => { bell(1568, 0.5, 0.16 * v); bell(2093, 0.6, 0.13 * v, 0.12); },
    horn_coffee: (v) => { air(800, 3400, 0.45, 0.22 * v, { rise: 0.3, q: 4 }); tone("sine", 330, 440, 0.25, 0.14 * v, { wait: 0.5 }); },
    horn_lantern: (v) => { tone("sine", 131, 128, 1.1, 0.35 * v); bell(262, 1.2, 0.14 * v); air(1600, 300, 0.2, 0.12 * v); },
    horn_xmastree: (v) => [0, 0.14, 0.28].forEach((wait) => tone("sawtooth", 180, 120, 0.12, 0.11 * v, { wait, rise: 0.03 })),
    horn_pumpkin: (v) => [0, 0.17, 0.34, 0.5].forEach((wait, i) => tone("triangle", 300 - i * 30, 210 - i * 22, 0.13, 0.17 * v, { wait })),
    horn_bathtub: (v) => [0, 0.2].forEach((wait) => { tone("triangle", 700, 1350, 0.07, 0.16 * v, { wait }); tone("triangle", 1300, 760, 0.1, 0.14 * v, { wait: wait + 0.07 }); }),
    horn_ramen: (v) => { air(600, 4200, 0.6, 0.26 * v, { rise: 0.45, q: 4 }); tone("sine", 392, 523, 0.18, 0.15 * v, { wait: 0.65 }); },
    horn_sushi: (v) => { [0, 0.13].forEach((wait) => air(1500, 1100, 0.05, 0.4 * v, { wait, q: 8 })); tone("triangle", 587, 587, 0.35, 0.14 * v, { wait: 0.28 }); },
    horn_loo: (v) => { air(2200, 240, 1.3, 0.3 * v, { rise: 0.1, q: 1.5 }); [0, 1, 2, 3, 4].forEach((i) => tone("sine", 280 - i * 30, 120, 0.13, 0.16 * v, { wait: 0.7 + i * 0.13 })); },
    horn_cupcake: (v) => [784, 988, 1175, 1568].forEach((p, i) => tone("triangle", p, p, 0.13, 0.12 * v, { wait: i * 0.09 })),
    horn_warboat: (v) => { tone("sawtooth", 147, 144, 0.9, 0.12 * v); tone("sawtooth", 185, 182, 0.9, 0.08 * v); air(900, 200, 0.3, 0.2 * v, { wait: 0.75 }); },
    horn_starthrone: (v) => { [523, 659, 784, 1047, 1319].forEach((p, i) => { tone("triangle", p, p, 0.3, 0.12 * v, { wait: i * 0.08 }); tone("sine", p * 2, p * 2, 0.4, 0.05 * v, { wait: i * 0.08 }); }); },
    horn_disco: (v) => { tone("sawtooth", 220, 880, 0.35, 0.09 * v); [523, 659, 784].forEach((p) => tone("square", p, p, 0.2, 0.05 * v, { wait: 0.38 })); },
    motor: (v) => tone("triangle", 78, 70, 0.15, 0.07 * v),
    hum: (v) => tone("sine", 220, 260, 0.17, 0.03 * v),
    thunder: (v) => { air(260, 70, 2.2, 0.32 * v, { type: "lowpass", rise: 0.12 }); air(130, 50, 1.6, 0.26 * v, { type: "lowpass", rise: 0.3, wait: 0.5 }); },
    rain: (v) => air(2600, 2400, 1.7, 0.035 * v, { rise: 0.3, q: 0.4 }),
    boss1: (v) => tone("sine", 900, 260, 0.9, 0.09 * v),
    boss2: (v) => { tone("sawtooth", 90, 180, 0.8, 0.13 * v); air(200, 700, 0.8, 0.12 * v, { type: "lowpass", rise: 0.5 }); },
    boss3: (v) => [0, 0.06, 0.12, 0.18].forEach((wait, i) => tone("sine", 300 + i * 120, 500 + i * 150, 0.1, 0.12 * v, { wait })),
    // the zoo
    shutter: (v) => { air(5200, 3000, 0.04, 0.4 * v, { q: 3 }); air(3000, 5200, 0.05, 0.35 * v, { wait: 0.09, q: 3 }); },
    munch: (v) => { for (let i = 0; i < 3; i += 1) air(1500, 600, 0.07, 0.28 * v, { wait: i * 0.18, q: 2 }); },
    yuck: (v) => { tone("sawtooth", 220, 120, 0.3, 0.07 * v); tone("triangle", 330, 160, 0.35, 0.12 * v, { wait: 0.05 }); },
    elephant: (v) => { tone("sawtooth", 330, 640, 0.25, 0.09 * v, { rise: 0.05 }); tone("sawtooth", 620, 430, 0.45, 0.09 * v, { wait: 0.22 }); air(1200, 2600, 0.6, 0.12 * v, { wait: 0.1 }); },
    lion: (v) => { tone("sawtooth", 120, 62, 0.9, 0.22 * v, { rise: 0.12 }); tone("sawtooth", 126, 58, 0.9, 0.16 * v, { rise: 0.1 }); air(500, 180, 0.9, 0.4 * v, { rise: 0.15, type: "lowpass" }); },
    giraffe: (v) => { air(900, 2200, 0.25, 0.25 * v, { q: 3, rise: 0.08 }); tone("sine", 260, 420, 0.2, 0.14 * v, { wait: 0.1 }); },
    capybara: (v) => { tone("sine", 620, 880, 0.12, 0.14 * v); tone("sine", 780, 560, 0.2, 0.12 * v, { wait: 0.14 }); },
    penguin: (v) => { [0, 0.13, 0.26].forEach((wait, i) => tone("sawtooth", 480 + i * 60, 420, 0.1, 0.07 * v, { wait })); air(800, 3000, 0.7, 0.2 * v, { wait: 0.3, rise: 0.1 }); },
    redpanda: (v) => { [1100, 1400, 1250].forEach((p, i) => tone("triangle", p, p * 1.2, 0.08, 0.12 * v, { wait: i * 0.1 })); },
    // the rocket and the dinosaurs
    laser: (v) => { tone("square", 1250, 260, 0.13, 0.08 * v); tone("sine", 1900, 420, 0.11, 0.1 * v); },
    rocket: (v) => { air(180, 700, 3.2, 0.9 * v, { type: "lowpass", rise: 0.3 }); air(900, 3000, 2.8, 0.2 * v, { q: 0.6, rise: 0.5 }); tone("sawtooth", 45, 120, 3, 0.14 * v, { rise: 0.4 }); },
    warp: (v) => { tone("sine", 180, 1500, 2.4, 0.16 * v, { rise: 0.6 }); tone("triangle", 1500, 200, 2.6, 0.1 * v, { rise: 0.4 }); air(400, 5200, 2.6, 0.25 * v, { q: 2, rise: 1 }); [523, 659, 784, 988, 1175].forEach((p, i) => tone("sine", p, p * 1.5, 0.5, 0.06 * v, { wait: 0.3 + i * 0.28 })); },
    roar: (v) => { tone("sawtooth", 170, 62, 1.2, 0.24 * v, { rise: 0.1 }); tone("sawtooth", 97, 44, 1.3, 0.24 * v, { rise: 0.12 }); air(1100, 200, 1.2, 0.6 * v, { rise: 0.1, type: "lowpass" }); },
    grunt: (v) => { tone("sawtooth", 130, 210, 0.3, 0.14 * v, { rise: 0.06 }); tone("sawtooth", 210, 110, 0.5, 0.14 * v, { wait: 0.28 }); air(500, 250, 0.7, 0.25 * v, { type: "lowpass" }); },
    boing: (v) => { for (let i = 0; i < 4; i += 1) tone("triangle", 180 + i * 50, 520 + i * 40, 0.13, (0.22 - i * 0.045) * v, { wait: i * 0.12 }); },
    // the rounds
    dash: (v) => { air(700, 3600, 0.2, 0.3 * v, { rise: 0.03 }); tone("triangle", 300, 760, 0.16, 0.08 * v); },
    bonk: (v) => { tone("sine", 260, 90, 0.16, 0.45 * v); tone("square", 520, 300, 0.07, 0.06 * v); air(1800, 400, 0.1, 0.25 * v); },
    pass: (v) => { tone("sine", 220, 520, 0.12, 0.25 * v); tone("triangle", 660, 990, 0.14, 0.12 * v, { wait: 0.06 }); },
    tick: (v) => { air(3000, 2400, 0.03, 0.22 * v, { q: 6 }); tone("square", 880, 880, 0.03, 0.03 * v); },
    boom: (v) => { tone("sine", 160, 28, 0.6, 0.9 * v); air(2600, 90, 0.5, 0.7 * v, { type: "lowpass" }); tone("sine", 380, 60, 0.25, 0.3 * v, { wait: 0.05 }); },
    pick: (v) => { tone("square", 1319, 1319, 0.05, 0.035 * v); tone("square", 1760, 1760, 0.1, 0.035 * v, { wait: 0.05 }); },
    // the match
    ready: (v) => { tone("sine", 990, 990, 0.12, 0.09 * v); tone("sine", 1480, 1480, 0.18, 0.08 * v, { wait: 0.07 }); },
    count: (v) => { tone("sine", 120, 60, 0.25, 0.6 * v); air(500, 180, 0.12, 0.3 * v, { type: "lowpass" }); },
    horn: (v) => { [196, 294, 392].forEach((p) => tone("sawtooth", p, p, 0.75, 0.07 * v, { rise: 0.06 })); crowd(v, 1.6); },
    win: (v) => { [392, 494, 587, 784, 988].forEach((p, i) => { tone("sawtooth", p, p, 0.42, 0.06 * v, { wait: i * 0.13, rise: 0.02 }); tone("triangle", p * 2, p * 2, 0.4, 0.06 * v, { wait: i * 0.13 }); }); crowd(v, 3); },
    back: (v) => [523, 784, 1047].forEach((p, i) => tone("sine", p, p, 0.3, 0.1 * v, { wait: i * 0.06 })),
  };

  return function play(name, loud = 1, ...more) {
    const now = performance.now();
    if (!LIST[name] || loud < 0.03 || now - (last[name] || -99) < 45) return; // the same sound twice at once is only louder
    last[name] = now;
    try { LIST[name](loud, ...more); } catch (e) {}
  };
}
