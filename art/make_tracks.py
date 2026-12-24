"""Makes the game's own club songs from nothing: python make_tracks.py [name ...] -> ../audio/club/own_<name>.mp3
Every melody is original. Ten songs, ten moods."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from numba import njit
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "audio" / "club"
RNG = np.random.default_rng(7)
NOTE = {n: i for i, n in enumerate("C Db D Eb E F Gb G Ab A Bb B".split())}
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
def key(name):  # "A3" -> midi number
    return NOTE[name[:-1]] + 12 * (int(name[-1]) + 1)
def band(x, lo=None, hi=None, order=2):
    if lo and hi: s = butter(order, [lo, hi], "band", fs=SR, output="sos")
    elif lo: s = butter(order, lo, "high", fs=SR, output="sos")
    else: s = butter(order, hi, "low", fs=SR, output="sos")
    return sosfilt(s, x)
time = lambda n: np.arange(int(n * SR)) / SR
def env(n, a=.005, d=.2, s=.6, r=.08):  # n seconds held, then let go
    t = time(n + r); e = np.minimum(1, t / a) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d))
    return e * np.clip((n + r - t) / r, 0, 1)
def saw(f, t, parts=24):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR; out = 0
    top = int(min(parts, 15000 // max(1, np.max(f))))
    for k in range(1, max(2, top + 1)): out = out + np.sin(k * ph) / k
    return out * .55

# ---------- drums ----------
def kick(deep=48, long=.32, click=.25):
    t = time(long); f = deep + 130 * np.exp(-t * 38)
    return np.tanh(1.7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)) + click * RNG.normal(size=t.size) * np.exp(-t * 400)
def snare(tone=190, long=.22, snap=.8):
    t = time(long); return .6 * np.sin(2 * np.pi * tone * t) * np.exp(-t * 26) + snap * band(RNG.normal(size=t.size), 1500, 9000) * np.exp(-t * 17)
def clap():
    t = time(.26); e = sum(np.where(t > d, np.exp(-(t - d) * (110 if d < .03 else 19)), 0) for d in (0, .011, .022, .033)); return band(RNG.normal(size=t.size), 900, 5200) * e * .7
def hat(long=.05):
    t = time(long * 4); return band(RNG.normal(size=t.size), 7500) * np.exp(-t / long) * .5
def shaker():
    t = time(.09); return band(RNG.normal(size=t.size), 4500, 11000) * np.sin(np.pi * np.minimum(1, t / .09)) ** 2 * .5
def tamb():
    t = time(.16); return (band(RNG.normal(size=t.size), 6000) + sum(np.sin(2 * np.pi * f * t) for f in (5200, 6630, 8110)) * .25) * np.exp(-t * 24) * .4
def conga(f=220, slap=False):
    t = time(.3); x = np.sin(2 * np.pi * np.cumsum(f * (1 + .25 * np.exp(-t * 60))) / SR) * np.exp(-t * (28 if slap else 13)); return x + (.5 if slap else .12) * band(RNG.normal(size=t.size), 1200, 5000) * np.exp(-t * 60)
def snap():
    t = time(.12); return band(RNG.normal(size=t.size), 1800, 3400) * np.exp(-t * 55) * 1.3
def crash():
    t = time(2.2); return band(RNG.normal(size=t.size), 4000) * np.exp(-t * 2.2) * .5

# ---------- instruments: (midi, seconds) -> sound ----------
def rhodes(m, n):
    t = time(n + .3); f = hz(m); return np.sin(2 * np.pi * f * t + 1.5 * np.exp(-t * 4) * np.sin(2 * np.pi * f * t) + .5 * np.exp(-t * 18) * np.sin(2 * np.pi * 14 * f * t)) * env(n, .004, .7, .35, .3)
def marimba(m, n=.4):
    t = time(.7); f = hz(m); return np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .3 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 22) + .1 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 60)
def logdrum(m, n):
    t = time(n + .1); f = hz(m) * (1 + .5 * np.exp(-t * 34)); ph = 2 * np.pi * np.cumsum(f) / SR; return np.tanh(1.6 * np.sin(ph + .7 * np.exp(-t * 9) * np.sin(2 * ph))) * env(n, .003, .22, .35, .1)
def upright(m, n):
    t = time(n + .1); f = hz(m); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 7) + .25 * np.sin(6 * np.pi * f * t) * np.exp(-t * 12)) * env(n, .006, .35, .3, .1) + .1 * band(RNG.normal(size=t.size), 300, 1500) * np.exp(-t * 90)
def slap(m, n):
    t = time(n + .05); x = saw(hz(m), t, 14); bright = band(x, None, 2600); dull = band(x, None, 420); k = np.exp(-t * 14); return np.tanh(1.8 * (bright * k + dull * (1 - k * .4))) * env(n, .002, .16, .45, .05)
def organ(m, n):
    t = time(n + .06); f = hz(m); tre = 1 + .12 * np.sin(2 * np.pi * 6.4 * t); return sum(a * np.sin(2 * np.pi * f * h * t) for h, a in ((.5, .4), (1, .7), (2, .5), (3, .3), (4, .15))) * tre * env(n, .01, 1, .9, .06) * .5
def brass(m, n):
    t = time(n + .1); x = saw(hz(m) * (1 + .004 * np.sin(2 * np.pi * 5.3 * t) * np.minimum(1, t * 3) - .03 * np.exp(-t * 40)), t); x = x + saw(hz(m) * 1.004, t); lo = band(x, None, 1100); hi = band(x, None, 4200); k = np.minimum(1, t / .05) * np.exp(-t * 2.2); return (lo * (1 - k) + hi * k) * env(n, .018, .3, .7, .1) * .5
def strings(m, n):
    t = time(n + .5); x = sum(saw(hz(m) * d * (1 + .003 * np.sin(2 * np.pi * 5 * t + p)), t, 12) for d, p in ((.997, 0), (1, 2), (1.004, 4))); return band(x, 150, 3000) * env(n, .22, 1, .9, .5) * .3
VOWEL = {"a": ((800, 1), (1150, .6), (2900, .18), (3600, .08)), "o": ((450, 1), (800, .5), (2830, .1), (3500, .05)), "u": ((325, 1), (700, .25), (2700, .06), (3800, .03)), "e": ((400, 1), (1700, .42), (2600, .22), (3400, .1)), "i": ((300, 1), (2200, .35), (3000, .25), (3700, .12))}
def voice(m, n, vowel="a", breath=.03, slide=0, size=1.0):  # a sung vowel; size: a small or a large singer
    r = .14; t = time(n + r); vib = .011 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .18) * 4, 0, 1)
    f = hz(m) * 2 ** (slide * np.exp(-t * 16) / 12) * (1 + vib); x = saw(f, t, 40) + breath * RNG.normal(size=t.size)
    out = 0
    for (a, ga), (b, gb) in zip(VOWEL[vowel[0]], VOWEL[vowel[-1]]):
        one = ga * band(x, a * size * .88, a * size * 1.12, 1)
        if a != b: k = np.clip((t - n * .25) / (n * .3 + .02), 0, 1); one = one * (1 - k) + gb * band(x, b * size * .88, b * size * 1.12, 1) * k
        out = out + one
    return out * env(n, .035, .6, .8, r) * 1.6
def choir(m, n, vowel="u"):
    return sum(voice(m + d, n, vowel, .08, 0, s) for d, s in ((-.07, .95), (.05, 1.04), (0, 1.12))) * .4
@njit
def _pluck(burst, period, total, damp):
    out = np.zeros(total); n = burst.size
    for i in range(total):
        out[i] = burst[i] if i < n else damp * .5 * (out[i - period] + out[i - period - 1])
    return out
def pluck(m, n, damp=.996, bright=5000):
    f = float(hz(m)); p = int(SR / f - .5); total = int((n + .25) * SR); x = _pluck(band(RNG.uniform(-1, 1, p + 2), None, bright), p, total, damp); return x * env(n, .001, 9, 1, .25)[:total] * 1.2
def wah(m, n):
    t = time(n + .03); x = saw(hz(m), t, 30); return (band(x, 500, 1100) * np.exp(-t * 9) + band(x, 1100, 2600) * (1 - np.exp(-t * 30)) * np.exp(-t * 12)) * env(n, .002, .1, .5, .03) * 1.4
def dirty(m, n, mute=False):  # a loud electric guitar playing a power chord or one note
    t = time(n + .05); ms = m if isinstance(m, (list, tuple)) else [m]; x = sum(saw(hz(k) * d, t, 26) for k in ms for d in (.998, 1.003)); x = np.tanh(6 * band(x, 90)); x = band(band(x, 100, 4600), None, 5200)
    return x * (np.exp(-t * 16) if mute else env(n, .003, 2, .9, .05)) * .5
def shred(m, n, slide=0):
    t = time(n + .06); f = hz(m) * 2 ** (slide * np.exp(-t * 18) / 12) * (1 + .009 * np.sin(2 * np.pi * 6 * t) * np.clip((t - .15) * 5, 0, 1)); return band(np.tanh(5 * saw(f, t, 26)), 300, 5000) * env(n, .004, 2, .9, .06) * .55

# ---------- for the heavy night-drive songs ----------
def hard(deep=50, long=.3):  # a punchy, dirty kick
    t = time(long); f = deep + 260 * np.exp(-t * 55) + 40 * np.exp(-t * 12); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5); return np.tanh(3.2 * x) * np.clip((long - t) / .03, 0, 1) + .3 * band(RNG.normal(size=t.size), 2500) * np.exp(-t * 220)
def rough(f, t):  # a quick saw wave
    p = (np.cumsum(np.broadcast_to(f, t.shape)) / SR + RNG.random()) % 1; return 2 * p - 1
def super_(m, n, open_=9000):  # a huge bright lead
    t = time(n + .12); x = sum(rough(hz(m) * d, t) * g for d, g in ((1, 1), (.9925, .8), (1.0078, .8), (.985, .55), (1.0155, .55), (2.003, .35))); x = band(x, max(120, hz(m) * .7), None); return band(x, None, open_) * env(n, .004, .5, .7, .12) * .3
def donk(m, n):  # the bouncing bass
    t = time(n + .04); f = hz(m); ph = 2 * np.pi * f * t; x = np.sin(ph + 3.2 * np.exp(-t * 22) * np.sin(ph * 2)) + .5 * band(rough(f, t), None, 700); return np.tanh(2.2 * x) * env(n, .002, .12, .55, .04)
def zheng(m, n, *_):  # plucked silk strings with a little bend
    x = pluck(m, n, .9975, 7500); return x + .35 * np.pad(pluck(m + 12, n * .6, .994, 8000), (0, x.size))[: x.size]
def fiddle(m, n, *_):  # a two-string fiddle
    t = time(n + .1); f = hz(m) * 2 ** (-1.6 * np.exp(-t * 20) / 12) * (1 + .013 * np.sin(2 * np.pi * 6.2 * t) * np.clip((t - .1) * 6, 0, 1)); x = saw(f, t, 30) + .04 * RNG.normal(size=t.size); return (band(x, 700, 1500) + .7 * band(x, 2300, 3600) + .4 * band(x, 200, 700)) * env(n, .03, 1, .85, .1) * 1.3
def flute(m, n, *_):  # a bamboo flute, breathy
    t = time(n + .1); f = hz(m) * 2 ** (-.8 * np.exp(-t * 25) / 12) * (1 + .012 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .12) * 6, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + .28 * np.sin(2 * ph) + .1 * np.sin(3 * ph) + .22 * band(RNG.normal(size=t.size), hz(m) * .9, hz(m) * 2.2)) * env(n, .03, 1, .85, .1) * .7
def bells(m, n, *_):  # glassy bells
    t = time(1.1); f = hz(m + 12); return sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * d) for h, a, d in ((1, .6, 5), (2.76, .3, 9), (5.4, .15, 16)))
def horn(m, n, *_): return brass(m, n) * 1.4
def organs(m, n, *_): return organ(m, n) * 1.3
def acid(m, n, *_):  # a squelching synth
    t = time(n + .03); x = rough(hz(m - 12), t); k = np.exp(-t * 13); return np.tanh(2.6 * (band(x, None, 500) * (1 - k) + band(x, 500, 3400) * k)) * env(n, .002, .2, .6, .03) * .6
def growl(m, n):  # a deep bass that talks
    t = time(n + .05); x = rough(hz(m), t) + rough(hz(m) * 1.006, t); w = .5 + .5 * np.sin(2 * np.pi * (4 / max(.2, n)) * t); return np.tanh(2.4 * (band(x, None, 260) + band(x, 260, 900) * w + .8 * band(x, 900, 2400) * (1 - w))) * env(n, .004, 1, .9, .05) * .8
def hey():  # a crowd shouts
    return sum(np.pad(voice(m, .16, "ea", .25, -3, s), (int(d * SR), 700))[: int(.3 * SR)] for m, s, d in ((55, .95, 0), (59, 1.05, .008), (62, 1, .015), (67, 1.12, .004), (50, .9, .01))) * .5
def riser(n):
    t = time(n); k = t / n; x = RNG.normal(size=t.size); return (band(x, 600, 2500) * (1 - k) + band(x, 3000, 12000) * k) * k ** 2 * .5 + .22 * np.sin(2 * np.pi * np.cumsum(200 * 8 ** k) / SR) * k ** 2
def boomer():
    t = time(1.6); return np.sin(2 * np.pi * np.cumsum(34 + 60 * np.exp(-t * 5)) / SR) * np.exp(-t * 2.4)

# ---------- the mixing desk ----------
class Song:
    def __init__(self, bpm, bars, swing=0.0):
        self.bpm, self.bars, self.q, self.swing = bpm, bars, 60 / bpm, swing
        self.n = int(round(bars * 4 * self.q * SR)); self.dry = np.zeros((2, self.n)); self.wet = np.zeros((2, self.n)); self.duck = np.ones(self.n)
    def when(self, beat):  # swing: every second eighth comes late
        half = beat * 2; k = int(np.floor(half)); return (beat + (self.swing * .27 * (1 - (half - k)) if k % 2 else 0)) * self.q
    def put(self, beat, x, loud=1.0, pan=0.0, room=.12, duck=False):
        i = int(self.when(beat) * SR) % self.n; x = np.asarray(x) * loud
        at = (i + np.arange(x.size)) % self.n  # what rings on after the end comes back at the start, so it loops
        if duck: x = x * self.duck[at]
        for ch, g in ((0, np.sqrt(.5 * (1 - pan))), (1, np.sqrt(.5 * (1 + pan)))):
            np.add.at(self.dry[ch], at, x * g); np.add.at(self.wet[ch], at, x * g * room)
    def pump(self, beats, depth=.55, long=.24):
        t = time(long)
        for b in beats:
            at = (int(b * self.q * SR) + np.arange(t.size)) % self.n; self.duck[at] = np.minimum(self.duck[at], 1 - depth * (1 - t / long) ** 1.5)
    def save(self, name, long=1.6, drive=1.15):
        t = time(long); out = []
        for ch in (0, 1):
            ir = band(RNG.normal(size=t.size), 250, 6500) * np.exp(-t * 6.9 / long); ir /= np.sqrt(np.sum(ir ** 2))
            tail = fftconvolve(self.wet[ch], ir); loop = tail[: self.n].copy(); loop[: tail.size - self.n] += tail[self.n:][: self.n]; out.append(self.dry[ch] + loop)
        x = np.stack(out); x = x + 1.3 * band(x, 1500, None, 1) + .9 * band(x, 5000, None, 1); x = band(x, 32); x = x / np.percentile(np.abs(x), 99.7) * .8; x = np.tanh(x * drive) / np.tanh(drive) * .86
        sf.write(OUT / f"own_{name}.mp3", x.T, SR, format="MP3"); print(name, round(self.n / SR, 1), "s, peak", round(float(np.abs(x).max()), 2), "rms", round(float(np.sqrt(np.mean(x ** 2))), 3))

def tune(song, notes, start, play, loud, pan=0.0, room=.3, up=0, duck=False):
    """notes: "A4:1 -:.5 C5:.5(a)" = pitch : beats (vowel); - is a rest."""
    b = start
    for one in notes.split():
        p, long = one.split(":"); vowel = None
        if "(" in long: long, vowel = long[:-1].split("(")
        long = float(long)
        if p != "-": x = play(key(p) + up, long * song.q * .92, *([vowel] if vowel else [])); song.put(b, x, loud, pan, room, duck)
        b += long
    return b

def night(name, bpm, root, chords, hook, chops, lead, extra, groove="bounce", sung=True):
    """Night-drive heavy bass: intro, sung verse, build-up, drop, break, build-up, a bigger drop."""
    s = Song(bpm, 48); R = key(root); q = s.q
    part = lambda bar: "intro" if bar < 4 else "verse" if bar < 12 else "build" if bar < 16 else "drop" if bar < 28 else "calm" if bar < 32 else "build" if bar < 36 else "drop"
    s.pump([b for b in range(192) if part(b // 4) in ("intro", "drop") or b < 48], .72, .2)
    for bar in range(48):
        b = bar * 4; now = part(bar); off, ch = chords[bar % 4]; deep = R + off
        while deep > R + 6: deep -= 12
        half = groove == "half" and now == "drop"  # half speed drums, twice as heavy
        if now in ("intro", "verse", "drop"):
            for i in (0, .75, 2.5) if half and bar % 2 else (0, 1.75) if half else (0, 1, 2, 3) if groove != "breaks" or now != "drop" else ((0, 1.5, 2.25) if bar % 2 else (0, .75, 2.5, 3.25)): s.put(b + i, hard(44 if half else 50, .4 if half else .3), .92 if now != "verse" else .7, 0, .01)
            for i in range(4): s.put(b + i + .5, hat(.075), .34, .2, .05)
        if now in ("verse", "drop"): [s.put(b + i, clap() if groove != "breaks" else snare(210, .2, .9), .42 if not half else .6, 0, .22) for i in ((2,) if half else (1, 3))]
        if now == "drop":
            for i in range(16): s.put(b + i / 4, hat(.02), .15, -.3)
            if half: [s.put(b + 3 + i / 6, hat(.02), .1 + .03 * i, .4) for i in range(6)]
            steps = {"bounce": ((.5, 0), (.75, 12), (1.5, 0), (1.75, 0), (2.5, 0), (2.75, 12), (3.25, 7), (3.5, 0), (3.75, 12)), "roll": [(i / 4, 12 if i % 4 == 2 else 0) for i in range(16) if i % 4], "off": ((.5, 0), (1.5, 0), (2.5, 0), (3.5, 12)),
                     "gallop": [(i + k, 0) for i in range(4) for k in (1 / 3, 2 / 3)], "breaks": ((0, 0), (.5, 12), (.75, 0), (1.5, 0), (2, 0), (2.25, 12), (2.75, 0), (3.5, 7), (3.75, 0)), "half": ()}[groove]
            for i, k in steps: s.put(b + i, donk(deep + k, (.21 if groove != "off" else .42) * q), .62, 0, .02, groove != "breaks")
            for i, n in (((0, 1.4), (1.5, .4), (2, .9), (3, .9)) if half else ()): s.put(b + i, growl(deep + (12 if i == 1.5 else 0), n * q), .62, 0, .03, True)
        elif now != "build":
            for i in (.5, 1.5, 2.5, 3.5): s.put(b + i, donk(deep, .4 * q), .5 if now != "calm" else .25, 0, .03, True)
        if now in ("verse", "calm", "build"):
            for i in range(8): s.put(b + i / 2, zheng(R + 36 + off + ch[(0, 1, 2, 3, 2, 1, 3, 2)[i]] - (12 if off > 5 else 0), .5), .17, .45 if i % 2 else -.45, .4)
            for k in ch[:3]: s.put(b, strings(R + 24 + off + k - (12 if off > 5 else 0), 3.8 * q), .13, 0, .5, True)
        if now == "drop":
            for i in (0, .75, 1.5, 2.5, 3.25):
                for j, k in enumerate(ch[:3]): s.put(b + i, super_(R + 24 + off + k - (12 if off > 5 else 0), .3 * q, 5200), .13, (-.6, 0, .6)[j], .2, True)
        if bar in (0, 16, 20, 24, 36, 40, 44): s.put(b, crash(), .5, 0, .2); s.put(b, boomer(), .5, 0, 0)
    for start in (12, 32):  # faster and faster
        s.put(start * 4, riser(16 * q), .55, 0, .2)
        for bar in range(4):
            many = (1, 2, 4, 8)[bar]
            for i in range(4 * many):
                if bar < 3 or i < 24: s.put((start + bar) * 4 + i / many, snare(200 + 25 * bar, .1, .8), .16 + .07 * bar, 0, .15)
        [s.put((start + 3) * 4 + 3 + i, hey(), .75, 0, .35) for i in (0, .5)]
    sing = (lambda m, n, v="a": voice(m, n, v, .05, -1.4, 1.17)) if sung else (lambda m, n, v="a": extra(m, n) * .8)
    for start in (4, 8): tune(s, hook, start * 4, sing, .5, 0, .45)
    tune(s, hook, 28 * 4, sing, .55, 0, .8); tune(s, hook, 28 * 4, choir, .25, .3, .8, -12)
    for start in (12, 32): tune(s, chops, start * 4, sing, .42, 0, .5)
    for start in (16, 20, 24, 36, 40, 44):
        tune(s, hook if start in (24, 44) else lead, start * 4, lambda m, n, v="": super_(m, n), .4, 0, .3, 0, True); tune(s, hook if start in (24, 44) else lead, start * 4, lambda m, n, v="": super_(m - 12, n, 4000), .2, .2, .2, 0, True)
        if start in (20, 24, 40, 44): tune(s, hook if start in (24, 44) else lead, start * 4, extra, .2, -.25, .4)
        if start in (24, 44): tune(s, hook, start * 4, sing, .42, .05, .4)
        [s.put((start + bar) * 4 + i, hey(), .42, .3 if bar % 2 else -.3, .3) for bar in (1, 3) for i in (2.5, 3.5)]
    s.save(name, 1.7, 1.5)

MINOR, MAJOR = (0, 3, 7, 12), (0, 4, 7, 12)
def highway(): night("highway", 136, "A1", [(0, MINOR), (8, MAJOR), (3, MAJOR), (10, MAJOR)],
    "A4:.75(a) C5:.25(a) D5:.5(e) E5:1(ea) D5:.5(e) C5:1(o) A4:.75(a) C5:.25(i) D5:.5(e) C5:.5(a) A4:.5(o) G4:1.5(ou) G4:.75(a) A4:.25(a) C5:.5(e) D5:1(oa) E5:.5(i) G5:1(a) E5:1(e) D5:.5(o) E5:.5(a) D5:2(ou)",
    "A4:.5(e) A4:.5(a) -:1 C5:.5(e) A4:.5(a) -:1 D5:.5(e) C5:.5(a) -:1 E5:.5(e) D5:.5(a) -:1 E5:.5(a) E5:.5(a) G5:.5(a) E5:.5(a) E5:.25(a) E5:.25(a) E5:.25(a) E5:.25(a) G5:.5(e) A5:.5(a) A5:2(ea)",
    "A5:.5 A5:.25 G5:.25 E5:.5 G5:.5 -:.25 E5:.25 D5:.5 E5:1.25 C5:.5 C5:.25 D5:.25 E5:.5 G5:.5 E5:.5 D5:.5 C5:1 G5:.5 G5:.25 E5:.25 D5:.5 E5:.5 -:.25 G5:.25 A5:.5 G5:1.25 D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 D5:.5", fiddle)

def write(seed, root, scale, vowels="aeaoiaeu"):
    """Makes up a tune of 16 beats the way people do: a short idea, the idea again but higher or lower, something new, and home."""
    rng = np.random.default_rng(seed); base = key(root); names = "C Db D Eb E F Gb G Ab A Bb B".split(); steps = [o * 12 + k for o in range(-1, 3) for k in scale]; home = len(scale)
    say = lambda i: (lambda m: names[m % 12] + str(m // 12 - 1))(base + steps[max(home - 3, i if i <= home + 6 else 2 * (home + 6) - i)])
    def idea(rhythms, wide):
        r = rhythms[rng.integers(len(rhythms))]; at = int(rng.choice([0, 2, 3])); out = []
        for n in r:
            out.append((at, n)); at += int(rng.choice([-2, -1, -1, 1, 1, 2, wide])); at = max(-2, min(7, at))
        return out
    def line(rhythms, sung, wide=3):
        a, b = idea(rhythms, wide), idea(rhythms, -wide); move = int(rng.choice([-1, 1, 2])); parts = [a, [(i + move, n) for i, n in a], b, a[:-1] + [(0, a[-1][1])]]; out = []
        for part in parts:
            for i, n in part: out.append(f"{say(home + i)}:{n}" + (f"({vowels[len(out) % len(vowels)]})" if sung else ""))
        return " ".join(out)
    slow = [(.75, .25, .5, 1, .5, 1), (1, .5, .5, 1.5, .5), (.5, .5, 1, .5, .5, 1), (1.5, .5, .5, .5, 1), (.5, 1, .5, .5, 1.5)]
    fast = [(.5, .25, .25, .5, .5, .25, .25, .5, 1), (.25, .25, .5, .25, .25, .5, .5, .5, 1), (.75, .75, .5, .75, .75, .5), (.5, .5, .25, .25, .5, .5, .25, .25, 1), (.75, .25, .5, .5, .25, .25, .5, 1)]
    hook, lead = line(slow, True), line(fast, False)
    t = [say(home + i) for i in (0, 1, 2, 3, 4)]
    chops = " ".join(f"{x}:.5(e) {y}:.5(a) -:1" for x, y in ((t[0], t[0]), (t[2], t[1]), (t[2], t[2]), (t[3], t[2]))) + f" {t[0]}:.5(a) {t[1]}:.5(a) {t[2]}:.5(a) {t[3]}:.5(a) " + " ".join(f"{t[3]}:.25(a)" for _ in range(4)) + f" {t[4]}:1(ea)"
    return hook, chops, lead
FIVE, SAD, SUN = (0, 3, 5, 7, 10), (0, 2, 3, 7, 8), (0, 2, 4, 7, 9)  # minor, darker and sunny five-note scales
def made(name, bpm, bass, root, scale, chords, extra, groove, seed): night(name, bpm, bass, chords, *write(seed, root, scale), extra, groove, False)
m, M = MINOR, MAJOR
def dragon(): made("dragon", 140, "C2", "C5", FIVE, [(0, m), (10, M), (8, M), (10, M)], flute, "half", 21)
def turbo(): made("turbo", 155, "G1", "G4", FIVE, [(0, m), (8, M), (3, M), (10, M)], acid, "roll", 89)

def savanna():  # afro house with a warm, sung hook
    s = Song(120, 40); four = [b for b in range(160)]; s.pump(four)
    chords = [("A2", ["C4", "E4", "G4", "B4"]), ("F2", ["C4", "E4", "A4", "G4"]), ("D2", ["C4", "F4", "A4", "E4"]), ("E2", ["B3", "D4", "G4", "E4"])]
    for bar in range(40):
        b = bar * 4; root, ch = chords[bar // 2 % 4]; quiet = bar in (24, 25, 26, 27)
        if not quiet:
            for i in range(4): s.put(b + i, kick(46), .95, 0, .01)
            for i in (1, 3): s.put(b + i, clap(), .3 if bar >= 8 else .16, .05, .25)
        for i in range(16): s.put(b + i / 4, shaker(), (.34 if i % 4 == 2 else .16), .35, .08)
        if bar >= 4:
            for i, f, sl in ((.75, 230, 0), (1.5, 310, 1), (1.75, 230, 0), (2.75, 205, 0), (3.25, 310, 1), (3.5, 230, 0), (3.75, 230, 0)): s.put(b + i, conga(f, sl), .3, -.4, .2)
        for i, long in ((0, .5), (.75, .4), (1.5, .75), (2.75, .3), (3.25, .6)):
            if bar >= 4 and not quiet: s.put(b + i, logdrum(key(root) + (12 if i in (2.75,) else 7 if i == 3.25 else 0), long * s.q), .62, 0, .03, True)
        for i in (0.5, 1.5, 2.25, 3.5):
            for k in ch: s.put(b + i, rhodes(key(k), .32), .1, .1, .3, True)
        for i, k in enumerate((0, 2, 1, 3, 2, 0, 3, 1)):
            if bar >= 8 or quiet: s.put(b + i / 2 + (.25 if i % 3 == 2 else 0), marimba(key(ch[k]) + 12), .22, .45 if i % 2 else -.45, .35)
        if bar % 2 == 0 and bar >= 16:
            for k in ch[:3]: s.put(b, strings(key(k) + 12, 7.4 * s.q), .13, 0, .5, True)
    hook = "E5:1.5(o) D5:.5(o) C5:1(a) A4:1(a) -:.5 C5:.5(e) D5:1(a) E5:2(oa) -:1 A4:.5(a) C5:.5(a) D5:1.5(e) C5:.5(e) A4:1(o) G4:1(o) -:.5 A4:.5(a) B4:1(a) G4:1(u) E4:2.5(ou)"
    for start in (8, 16, 24, 32):
        tune(s, hook, start * 4, voice, .5, -.05, .5)
        if start >= 16: tune(s, hook, start * 4, choir, .24, .3, .7, -12); tune(s, hook, start * 4, choir, .16, -.4, .7, 0)
    for bar in range(18, 40, 4): tune(s, "A5:.25(e) A5:.25(e) -:.5 G5:.5(a) E5:.75(a)", bar * 4 + 13 - 8, voice, .22, .5, .8)
    s.save("savanna", 2.2)

def sugar():  # a 1950s soul number
    s = Song(116, 36, .62); prog = [("Eb", 0), ("C", 1), ("Ab", 0), ("Bb", 2)]
    triad = {0: (0, 4, 7), 1: (0, 3, 7), 2: (0, 4, 10)}
    for bar in range(36):
        b = bar * 4; r, kind = prog[bar % 4]; root = key(r + "2") if r != "Ab" and r != "Bb" else key(r + "1"); ch = [key(r + "3") + k for k in triad[kind]]; br = bar in (16, 17, 18, 19)
        for i in range(4):
            s.put(b + i, tamb(), .3 if i % 2 else .16, .3, .15)
            if not br or i % 2: s.put(b + i, snap() if br or bar < 4 else snare(200, .2, .7) if i % 2 else kick(58, .22, .1), .55 if not br else .5, 0, .2)
        if bar >= 4 and not br: [s.put(b + i, hat(.03), .22, .25) for i in (.5, 1.5, 2.5, 3.5)]
        walk = (0, triad[kind][1], 7, (9 if kind == 0 else 10)) if bar % 2 == 0 else (12, 7, triad[kind][1], 2)
        for i, k in enumerate(walk): s.put(b + i, upright(root + k + (12 if root < 34 else 0), .9 * s.q), .62, 0, .04)
        for i in (0, 1.5, 2, 3.5):  # shoo-doo-wop
            for j, k in enumerate(ch): s.put(b + i, voice(k + 12, (.45 if i % 1 else .7) * s.q, "u" if i < 2 else "oa", .05, 0, 1.06), .1, (-.5, 0, .5)[j], .4)
        for i in (1, 3):
            for k in ch: s.put(b + i, pluck(k + 12, .12, .97, 4000), .14, -.35, .2)
        if bar >= 8 and bar % 4 == 3 or 24 <= bar < 28:
            for i in (2.5, 3, 3.5): [s.put(b + i, brass(k + 12, .14), .13, .3, .3) for k in ch]
        if bar >= 20: [s.put(b, strings(k + 24, 3.7 * s.q), .1, .2, .5) for k in ch[1:]]
    verse = "G4:.5(i) Bb4:.5(a) Bb4:1(a) C5:.5(e) Bb4:.5(e) G4:1(o) Eb4:.5(u) G4:.5(a) G4:1.5(a) F4:.5(e) Eb4:1(o) -:.5 C5:.5(a) C5:1(a) Eb5:.5(i) C5:.5(i) Ab4:1(o) Bb4:.5(a) C5:.5(a) D5:1(ea) Bb4:2(ou)"
    chorus = "Eb5:1.5(ou) D5:.5(a) Bb4:1(a) G4:1(o) Eb5:1(oa) D5:.5(e) C5:.5(e) G4:2(ou) C5:.5(i) Eb5:.5(a) Eb5:1(a) C5:.5(e) Ab4:.5(e) C5:1(o) D5:.5(a) F5:.5(a) D5:1(i) Bb4:1.75(oua)".replace("oua", "oa")
    for start, m in ((4, verse), (8, chorus), (12, verse), (16, verse), (20, chorus), (24, chorus), (28, verse), (32, chorus)): tune(s, m, start * 4, lambda k, n, v="a": voice(k, n, v, .05, -1.2), .56, 0, .38)
    s.save("sugar", 1.5, 1.4)

def butter_():  # slow, heavy funk
    s = Song(104, 32, .16)
    riff = ((0, 0, .5), (.75, 0, .2), (1, 12, .2), (1.75, 10, .25), (2.25, 0, .2), (2.5, 3, .25), (2.75, 5, .25), (3.25, 7, .2), (3.5, 10, .4))
    for bar in range(32):
        b = bar * 4; up = 5 if bar % 8 in (4, 5) else 0; br = bar in (16, 17, 18, 19); root = key("E2") + up
        for i in (0, 1.75, 2.5) if bar % 2 else (0, .75, 2.5): s.put(b + i, kick(52, .26, .35), .85, 0, .02)
        for i in (1, 3): s.put(b + i, snare(195, .2, .95), .62, 0, .16)
        for i in (1.75 - .5, 2.25, 3.75): s.put(b + i, snare(195, .1, .5), .16, 0, .1)
        for i in range(16): s.put(b + i / 4, hat(.09 if i == 14 else .024), .26 if i % 4 == 2 else .15, .25)
        for i, k, n in riff: s.put(b + i, slap(root + k, n * s.q), .5, 0, .03)
        if bar >= 4 and not br:
            for i in (.25, .5, 1.25, 2, 2.25, 3, 3.75):
                for k in (22, 26, 31): s.put(b + i, wah(root + k + (0 if up == 0 else 0), .09), .17, -.55, .12)
        if bar >= 8: [s.put(b, organ(root + 24 + k, 3.6 * s.q), .055, .4, .3) for k in (3 if up == 0 else 4, 7, 10)]
        if bar % 4 == 3 and bar >= 4 or bar in (24, 26, 28, 30):
            for i, k, n in ((0, 0, .2), (.5, 3, .2), (1, 5, .2), (1.5, 7, .7), (2.75, 5, .2), (3, 3, .2), (3.5, 0, .3)): [s.put(b + i, brass(root + 24 + k + d, n * s.q), .17, .35 if d else -.2, .22) for d in (0, 7)]
    talk = "E4:.5(a) G4:.5(e) A4:1(oa) -:.5 B4:.25(i) A4:.25(e) G4:.5(a) E4:.5(o) D4:.5(u) E4:1.5(ea) -:2 B4:.5(a) D5:.5(a) B4:.5(i) A4:.5(o) G4:.5(a) A4:.5(e) B4:1(oi) -:.5 A4:.25(a) G4:.25(a) E4:3(ou)"
    for start in (8, 12, 20, 24, 28): tune(s, talk, start * 4, lambda k, n, v="a": np.tanh(2.2 * voice(k, n, v, .01, -2, .92)) + .5 * voice(k - 12, n, v, .01, -2, .85), .42, 0, .25)
    s.save("butter", 1.0, 1.5)


def crackle(n):  # an old record
    x = np.zeros(int(n * SR)); at = RNG.integers(0, x.size, int(n * 14)); x[at] = RNG.uniform(-1, 1, at.size); return band(x, 900, 7000) * 1.6 + band(RNG.normal(size=x.size), 400, 5000) * .012
def rain():  # lo-fi for a rainy window
    s = Song(82, 24, .75)
    jazz = [("F2", (16, 19, 23, 26)), ("E2", (15, 19, 22, 26)), ("D2", (15, 19, 22, 24)), ("G2", (10, 16, 21, 25))]
    soft = lambda x: band(x, None, 2600)
    s.put(0, crackle(24 * 4 * s.q), .5, 0, 0)
    wet = band(RNG.normal(size=int(24 * 4 * s.q * SR)), 1200, 6000); s.put(0, wet, .012, .2, 0)
    for bar in range(24):
        b = bar * 4; r, ch = jazz[bar % 4]; root = key(r); drums = bar >= 4 and bar not in (12, 13)
        for j, k in enumerate(ch): s.put(b + j * .03, soft(rhodes(root + k + 12, 2.4 * s.q)), .2, -.2 + j * .12, .45); s.put(b + 2.5 + j * .03, soft(rhodes(root + k + 12, 1.2 * s.q)), .13, -.2 + j * .12, .45)
        for i, k, n in ((0, 0, 1.4), (1.5, 0, .4), (2.5, 7, .9)): s.put(b + i, upright(root + k, n * s.q), .55, 0, .03)
        if drums:
            for i in (0, 2.5) if bar % 2 else (0, 1.5, 2.75): s.put(b + i, soft(kick(50, .3, .1)), .8, 0, .02)
            for i in (1, 3): s.put(b + i, band(snare(180, .2, .7), None, 3800), .5, .05, .2)
            for i in range(8): s.put(b + i / 2, hat(.03), .16 if i % 2 else .1, .3)
    a = "E5:1 G5:.5 A5:1.5 G5:.5 E5:.5 D5:1.5 B4:.5 D5:2 C5:1 D5:.5 F5:1.5 E5:.5 D5:.5 B4:2 A4:.5 B4:1.5"
    c = "-:.5 A5:.5 G5:.5 E5:.5 C5:1 E5:1 D5:.5 E5:.5 G5:1 -:2 -:.5 F5:.5 E5:.5 D5:.5 A4:1 C5:1 B4:3 -:1"
    for start, m, how in ((4, a, bells), (8, c, bells), (12, a, flute), (16, a, bells), (20, c, flute)): tune(s, m, start * 4, lambda k, n, *_: soft(how(k - (12 if how is bells else 0), n)), .3, .15, .7)
    s.save("rain", 2.0, 1.1)

def steel(m, n, *_):  # a steel drum
    t = time(.8); f = hz(m); w = 1 + .004 * np.sin(2 * np.pi * 7 * t); return (np.sin(2 * np.pi * f * w * t) + .6 * np.sin(4.02 * np.pi * f * t) * np.exp(-t * 5) + .35 * np.sin(6.1 * np.pi * f * t) * np.exp(-t * 11)) * np.exp(-t * 5) * np.minimum(1, t / .004)
def coconut():  # reggaeton on the beach
    s = Song(96, 32); prog = [("A2", (0, 3, 7)), ("F2", (0, 4, 7)), ("C3", (0, 4, 7)), ("G2", (0, 4, 7))]
    for bar in range(32):
        b = bar * 4; r, tri = prog[bar % 4]; root = key(r); full = bar >= 4 and bar not in (16, 17)
        if full or bar >= 2:
            for i in range(4): s.put(b + i, kick(50, .3, .2), .85, 0, .01)
        if full:
            for i in (.75, 1.5, 2.75, 3.5): s.put(b + i, snare(240, .13, .8), .5, 0, .15)  # boom ch-boom chick
            for i, k, n in ((0, 0, .7), (.75, 0, .6), (1.5, 0, .5), (2, 0, .7), (2.75, 7, .6), (3.5, 0, .5)): s.put(b + i, logdrum(root - 12 + k, n * s.q), .7, 0, .02)
        for i in range(8): s.put(b + i / 2, shaker(), .3 if i % 2 else .16, .4)
        for i in (.5, 1.5, 2.5, 3.5): [s.put(b + i, pluck(root + 12 + k, .3, .99, 4500), .16, -.4, .25) for k in tri]  # an island guitar
        if bar % 8 == 7: [s.put(b + 2 + i / 4, conga(180 + i * 22, i % 2), .4, .2, .2) for i in range(8)]
    a = "E5:.75 E5:.75 D5:.5 C5:.75 D5:.75 E5:.5 A5:.75 G5:.75 E5:.5 C5:2 G5:.75 G5:.75 E5:.5 D5:.75 E5:.75 G5:.5 D5:.75 B4:.75 D5:.5 G4:2"
    song = "A4:.5(a) C5:.5(e) E5:1.5(oa) D5:.5(e) C5:1(o) C5:.5(a) A4:.5(a) C5:2(ou) -:1 G4:.5(a) C5:.5(a) E5:1.5(ea) G5:.5(i) E5:1(e) D5:.75(a) D5:.75(a) B4:.5(o) G4:2(ou)"
    for start, m, how, loud in ((0, a, steel, .4), (4, a, steel, .4), (8, song, voice, .5), (12, song, voice, .5), (18, a, steel, .45), (22, song, voice, .5), (26, a, steel, .45)): tune(s, m, start * 4, how, loud, .1, .4)
    for start in (12, 22): tune(s, song, start * 4, choir, .25, -.2, .6, -12)
    s.save("coconut", 1.6, 1.2)

def chip(wide):  # a little game console
    def play(m, n, *_):
        t = time(n); f = hz(m) * (1 + .006 * np.sin(2 * np.pi * 6 * t) * (t > .15)); p = np.cumsum(f) / SR % 1; return np.where(p < wide, 1., -1.) * np.clip((n - t) / .01, 0, 1) * (.55 + .45 * np.exp(-t * 9)) * .5
    return play
def blip(m, n, *_):
    t = time(n); p = hz(m) * t % 1; return np.round((np.abs(p * 4 - 2) - 1) * 7) / 7 * np.clip((n - t) / .008, 0, 1)
def crush(long, fast):
    t = time(long); x = np.repeat(RNG.choice([-1., 1.], int(t.size / fast) + 2), fast)[: t.size]; return x * np.exp(-t / long * 5) * .5
def arcade():  # an 8-bit boss fight
    s = Song(160, 44); prog = [("A2", (0, 3, 7)), ("A2", (0, 3, 7)), ("F2", (0, 4, 7)), ("G2", (0, 4, 7))]; boss = [("A2", (0, 3, 7)), ("Bb2", (0, 4, 7)), ("A2", (0, 3, 7)), ("E2", (0, 4, 7))]
    for bar in range(44):
        b = bar * 4; r, tri = (boss if 20 <= bar < 28 else prog)[bar % 4]; root = key(r); quiet = bar < 4
        for i in range(8): s.put(b + i / 2, blip(root + (12 if i % 2 else 0), .45 * s.q), .55, 0, 0)
        for i in range(16): s.put(b + i / 4, chip(.125)(root + 24 + (*tri, 12)[i % 4], .24 * s.q), .13, -.45, .05)  # a chord, one note after another
        if not quiet:
            for i in (0, 2, 2.5): t = time(.12); s.put(b + i, np.sign(np.sin(2 * np.pi * np.cumsum(60 + 240 * np.exp(-t * 40)) / SR)) * np.exp(-t * 22), .5, 0, 0)
            for i in (1, 3): s.put(b + i, crush(.14, 5), .5, 0, .02)
            for i in range(8): s.put(b + i / 2, crush(.03, 2), .16, .3, 0)
    a = "A4:.5 C5:.5 E5:.5 A5:1 G5:.5 E5:1 D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 A4:1 F4:.5 A4:.5 C5:.5 F5:1 E5:.5 C5:1 D5:.5 E5:.5 D5:.5 B4:.5 G4:1 B4:1"
    c = "A5:1 A5:.5 G5:.5 A5:.5 C6:.5 A5:1 E5:1 G5:1 E5:2 F5:1 F5:.5 E5:.5 F5:.5 A5:.5 C6:1 B5:1 G5:1 D5:.5 E5:.5 G5:1"
    fight = "A5:.25 A5:.25 E5:.5 A5:.25 A5:.25 E5:.5 C6:.5 B5:.5 A5:.5 E5:.5 Bb5:.25 Bb5:.25 F5:.5 Bb5:.25 Bb5:.25 F5:.5 D6:.5 C6:.5 Bb5:.5 F5:.5 A5:.5 E5:.5 C5:.5 E5:.5 A5:.5 C6:.5 E6:1 E5:.25 Ab5:.25 B5:.25 E6:.25 E5:.25 Ab5:.25 B5:.25 E6:.25 D6:.5 B5:.5 Ab5:.5 E5:.5"
    for start, m in ((4, a), (8, a), (12, c), (16, c), (20, fight), (24, fight), (28, a), (32, c), (36, c), (40, a)): tune(s, m, start * 4, chip(.5 if m is not c else .25), .34, .15, .1); (start >= 16) and tune(s, m, start * 4 + .375, chip(.125), .1, .55, .1)
    s.save("arcade", .5, 1.1)

def jungle():  # drum and bass, soft on top and fast below
    s = Song(174, 48); prog = [("D2", (0, 3, 7, 10, 14)), ("Bb1", (0, 4, 7, 11, 14)), ("F2", (0, 4, 7, 11, 14)), ("C2", (0, 4, 7, 9, 14))]
    for bar in range(48):
        b = bar * 4; r, ch = prog[bar // 2 % 4]; root = key(r); full = 8 <= bar < 24 or bar >= 32
        if bar % 2 == 0:
            for j, k in enumerate(ch): s.put(b, strings(root + 24 + k, 7.6 * s.q), .15, (j - 2) * .3, .6); s.put(b, rhodes(root + 24 + k, 3 * s.q), .1, (2 - j) * .3, .5)
        if full:
            for i in (0, 2.5) if bar % 2 == 0 else (0, 1.75, 2.5): s.put(b + i, kick(55, .2, .4), .85, 0, .01)
            for i in (1, 3): s.put(b + i, snare(215, .17, 1), .75, 0, .12)
            for i in (1.75, 2.25, 3.75) if bar % 2 else (1.75, 2.25): s.put(b + i, snare(215, .07, .6), .2, .1, .1)
            for i in range(8): s.put(b + i / 2, hat(.05), .3, .3)
            for i, k, n in ((0, 0, 1.4), (1.5, 0, .9), (2.5, 12, .4), (3, 7, .9)): [s.put(b + i, x, loud, 0, .02) for x, loud in ((growl(root + k, n * s.q), .33), (upright(root + k, n * s.q), .55))]
        elif bar >= 4:
            for i in range(8): s.put(b + i / 2, shaker(), .3, .3)
        if bar in (8, 16, 32, 40): s.put(b, crash(), .5, 0, .3)
        if bar in (7, 31): [s.put(b + i / 4, snare(215, .08, .8), .12 + i * .035, 0, .1) for i in range(16)]
    sing = "A4:3(a) C5:1(e) D5:4(oa) F5:2(e) E5:1(e) D5:1(a) A4:4(ou) C5:3(a) D5:1(a) A5:3(ae) G5:1(e) E5:4(ou) D5:2(e) C5:2(oa)"
    for start in (4, 16, 24, 40): tune(s, sing, start * 4, lambda m, n, v="a": voice(m, n, v, .08, -.6, 1.12), .5, 0, .9)
    keys = "D5:.5 F5:.5 A5:.5 C6:1.5 A5:1 F5:.5 G5:.5 A5:1 D5:2 D5:.5 F5:.5 A5:.5 D6:1.5 C6:1 A5:4"
    for start in (8, 12, 32, 36): tune(s, keys, start * 4, lambda m, n, *_: marimba(m), .3, .3, .5)
    s.save("jungle", 2.6, 1.3)

ALL = {"highway": highway, "dragon": dragon, "turbo": turbo, "savanna": savanna, "sugar": sugar, "butter": butter_, "rain": rain, "coconut": coconut, "arcade": arcade, "jungle": jungle}
if __name__ == "__main__":
    for name in sys.argv[1:] or ALL: ALL[name]()
