"""The pets from the shopping street: large, with the body of the real animal. Four pictures per walk.
draw_world.py sets Art. Every animal looks to the right and stands on y = G."""
import math
import numpy as np
from draw_cute import star
from draw_pip import OUT, RAMP, both, ell, poly

Art = None
TAU = math.tau
RAMP.update({
    "r_white": [(140, 146, 186), (194, 202, 228), (234, 238, 250), (255, 255, 255)], "r_black": [(24, 20, 36), (44, 38, 58), (68, 60, 86), (112, 104, 134)],
    "r_brown": [(74, 52, 48), (116, 86, 74), (156, 122, 102), (204, 174, 146)], "r_gold": [(158, 84, 22), (218, 140, 36), (250, 192, 72), (255, 238, 164)],
    "r_honey": [(150, 88, 40), (206, 138, 66), (238, 182, 104), (255, 226, 166)], "r_night": [(22, 22, 66), (40, 44, 112), (66, 78, 168), (120, 146, 232)],
    "r_violet": [(52, 34, 104), (86, 58, 156), (130, 96, 208), (194, 166, 250)], "r_pink": [(176, 74, 112), (230, 122, 152), (252, 172, 190), (255, 222, 228)],
    "r_gill": [(150, 24, 84), (212, 48, 116), (248, 96, 152), (255, 170, 200)], "r_ice": [(70, 128, 200), (124, 186, 238), (180, 226, 252), (238, 252, 255)],
    "r_flame": [(166, 32, 20), (226, 74, 24), (255, 140, 40), (255, 214, 110)], "r_sun": [(222, 116, 20), (250, 176, 40), (255, 222, 96), (255, 250, 200)],
    "r_steel": [(74, 84, 112), (124, 138, 168), (178, 192, 214), (236, 244, 252)], "r_cyan": [(16, 120, 170), (40, 186, 224), (120, 236, 250), (230, 255, 255)],
    "r_rose": [(178, 38, 92), (236, 82, 134), (255, 142, 180), (255, 208, 224)], "r_skin": [(158, 100, 92), (206, 150, 136), (238, 194, 176), (255, 228, 214)],
    "r_green": [(38, 120, 70), (74, 176, 92), (138, 220, 120), (214, 250, 180)],
})
SHADES = {k: {c: i for i, c in enumerate(v)} for k, v in RAMP.items()}


def tube(points, n=12):
    """A smooth body part through (x, y, thickness)."""
    p = [points[0], *points, points[-1]]
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(n + 1):
            t = i / n
            q = [0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in range(3)]
            out.append(ell(q[0], q[1], max(.7, q[2]), max(.7, q[2])))
    return both(*out)


def over(s, ramp, shape, depth=3):
    """Paints a marking, only on what is already there and never on its lines."""
    old = s.px.copy()
    s.part(ramp, shape, depth, False)
    keep = (old[..., 3] == 0) | (old[..., :3] == np.array(OUT)).all(-1)
    s.px[keep] = old[keep]


def fur(s, ramp, many, slope=(-1, .45), long=4, seed=3):
    """Short strands of hair, one tone lighter or darker."""
    dice = np.random.default_rng(seed)
    tones = SHADES.setdefault(ramp, {c: i for i, c in enumerate(RAMP[ramp])})
    for x, y in zip(dice.integers(0, s.w, many * 6), dice.integers(0, s.h, many * 6)):
        at = tones.get(tuple(int(v) for v in s.px[y, x, :3])) if s.px[y, x, 3] else None
        if at is None:
            continue
        to = RAMP[ramp][min(3, at + 1) if (x + y) % 3 else max(0, at - 1)]
        for i in range(long):
            px, py = round(x + slope[0] * i), round(y + slope[1] * i)
            if 0 <= px < s.w and 0 <= py < s.h and s.px[py, px, 3] and tuple(int(v) for v in s.px[py, px, :3]) in tones:
                s.px[py, px, :3] = to


def eye(s, x, y, colour, w=5, h=4):
    s.dots(OUT, [(x + i, y + j) for i in range(-1, w + 1) for j in range(-1, h) if not (i in (-1, w) and j in (-1, h - 1))])
    s.dots(colour, [(x + i, y + j) for i in range(w - 1) for j in range(h - 1)])
    s.dots(OUT, [(x + w // 2, y + j) for j in range(h - 1)])
    s.dots((255, 255, 255), [(x + w // 2 - 1, y)])


def leg(s, ramp, x, y, ground, phase, hind, r=(7, 4.4, 3), foot=None, stride=8, paw=(6, 3.4), hoof=False):
    fx = x + stride * math.cos(phase) + (0 if hind else 2)
    lift = max(0, math.sin(phase)) * 7
    fy = ground - paw[1] - lift
    L = fy - y
    if hind:
        pts = [(x, y, r[0] * 1.35), (x + 6, y + L * .36, r[0]), (fx - 6, y + L * .7, r[1]), (fx - 3, y + L * .88, r[2]), (fx, fy, r[2])]
    else:
        pts = [(x, y, r[0] * 1.1), (x - 3, y + L * .36, r[0] * .85), (fx - 1 + lift * .5, y + L * .68, r[1]), (fx - 1, fy, r[2])]
    old = s.px.copy()
    s.part(ramp, tube(pts), 5)
    line = (s.px[..., :3] == np.array(OUT)).all(-1) & (old[..., 3] > 0) & (old[..., :3] != np.array(OUT)).any(-1)  # the hip grows out of the body
    rows = np.arange(s.h)[:, None]
    s.px[line & (rows < y + 5)] = old[line & (rows < y + 5)]
    s.px[line & (rows >= y + 5) & (rows < y + 15)] = (*RAMP[ramp][0], 255)
    if hoof:
        s.part(foot or ramp, poly([(fx - 4, fy - 4), (fx + 4, fy - 4), (fx + 7, fy + paw[1]), (fx - 5, fy + paw[1])]), 2)
        return
    if foot:
        over(s, foot, both(ell(fx, fy, r[2] + 4, 11)), 3)
    s.part(foot or ramp, ell(fx + 2, fy, *paw), 3)
    s.dots(OUT, [(round(fx + k), round(fy + j)) for k in (3, 6) for j in (1, 2)])


def gait(f, still=False):
    return [f / 4 * TAU + o for o in (0, math.pi, math.pi, 0)]  # near front, far front, near hind, far hind


def ear(s, ramp, inner, x, y, w, h, lean=0):
    s.part(ramp, poly([(x - w, y), (x - w * .5 + lean, y - h * .7), (x + lean, y - h), (x + w * .6 + lean * .5, y - h * .55), (x + w, y)]), 3)
    if inner:
        over(s, inner, poly([(x - w * .3, y - 1), (x + lean * .9, y - h * .78), (x + w * .6, y - 1)]), 2)


# ---------- foxes ----------
def fox(f, coat, chest, tip, iris, tails=1, marks=None, sock=None, sky=False):
    big = tails > 1
    W, H = (216, 168) if big else (182, 128)
    G = H - 6
    s = Art(W, H)
    o = W - 62  # the chest
    y = G - 46
    p = gait(f)
    sway = math.sin(f / 4 * TAU)
    if big:
        order = [0, 8, 1, 7, 2, 6, 3, 5, 4]
        for i in order:
            a = math.radians(196 + i * 13.5 + sway * (2 if i % 2 else -2))
            L = 88 + 10 * math.sin(i / 8 * math.pi)
            wave = 11 * math.sin(i * 1.7 + f / 4 * TAU)
            bx, by = o - 42, y - 2
            ux, uy = math.cos(a), math.sin(a)
            pt = lambda k, side, r: (bx + ux * L * k - uy * side, by + uy * L * k + ux * side, r)
            path = [pt(0, 0, 4), pt(.3, wave * .5, 7.5), pt(.62, wave, 11.5), pt(.84, wave * .5, 8.5), pt(1.03, -wave * .3, 1.4)]
            s.part(coat, tube(path), 6)
            over(s, tip, tube([pt(.74, wave * .8, 12), pt(.88, wave * .4, 9), pt(1.03, -wave * .3, 2)]), 4)
    else:
        path = [(o - 42, y + 2, 5), (o - 58, y + 6 + sway * 2, 10), (o - 78, y + 2 + sway * 4, 13), (o - 94, y - 10 + sway * 5, 7), (o - 101, y - 18 + sway * 5, 1.5)]
        s.part(coat, tube(path), 8)
        if tip != coat:
            over(s, tip, tube([(o - 86, y - 4 + sway * 4, 15), (o - 104, y - 20 + sway * 5, 6)]), 5)
        fur(s, coat, 120, (-1, -.3), 6)
    leg(s, coat, o - 6, y + 4, G - 2, p[1], False, (6, 3.8, 3), sock, 9)
    leg(s, coat, o - 38, y + 4, G - 2, p[3], True, (7, 4, 3), sock, 9)
    s.part(coat, tube([(o - 40, y, 12.5), (o - 22, y, 12), (o - 4, y - 1, 14.5), (o + 7, y - 15, 11), (o + 13, y - 28, 9.5)]), 12)
    over(s, chest, tube([(o - 24, y + 12, 3), (o - 4, y + 12, 7), (o + 10, y - 2, 8), (o + 18, y - 17, 8)]), 5)
    for k in range(5):  # a ruff
        s.part(chest, poly([(o + 2 + k * 3.4, y - 16 + k), (o + 9 + k * 3, y - 18), (o + 6 + k * 2.4, y + 1 - abs(k - 2) * 2)]), 3, k in (0, 4))
    leg(s, coat, o - 40, y + 3, G, p[2], True, (8, 4.4, 3.2), sock, 9)
    leg(s, coat, o - 2, y + 5, G, p[0], False, (6.5, 4, 3.2), sock, 9)
    hx, hy = o + 17, y - 38 + (f % 2)
    ear(s, coat, None, hx + 6, hy - 7, 6, 21, 3)
    s.part(coat, both(tube([(hx, hy, 12), (hx + 10, hy + 3, 8), (hx + 19, hy + 6, 4.6), (hx + 26, hy + 7, 3)]), poly([(hx - 11, hy + 2), (hx - 13, hy + 15), (hx - 4, hy + 11), (hx - 2, hy + 18), (hx + 6, hy + 9)])), 8)
    over(s, chest, both(tube([(hx - 5, hy + 11, 5), (hx + 8, hy + 10, 4.4), (hx + 24, hy + 10, 2.6)])), 3)
    ear(s, coat, "r_rose" if coat != "r_brown" else "r_skin", hx - 5, hy - 7, 7, 24, -2)
    fur(s, coat, 170, (-1, .5), 5)
    fur(s, chest, 60, (-.4, 1), 4)
    eye(s, hx + 6, hy - 1, iris)
    s.part("r_black", ell(hx + 27, hy + 5, 3, 2.4), 2)
    s.dots(OUT, [(hx + 10 + i, hy + 11 - (i > 9)) for i in range(15)])
    if marks:
        over(s, marks, both(poly([(hx + 1, hy - 11), (hx + 5, hy - 4), (hx + 2, hy + 1), (hx - 1, hy - 4)]), poly([(hx - 7, hy + 3), (hx + 1, hy + 5), (hx - 7, hy + 7)]), poly([(o - 16, y - 13), (o - 9, y - 4), (o - 15, y + 4), (o - 19, y - 4)]), poly([(o - 30, y - 12), (o - 25, y - 4), (o - 30, y + 3), (o - 34, y - 4)])), 2)
    if big:
        s.part("r_gold", tube([(o + 3, y - 18, 1.8), (o + 11, y - 13, 1.8), (o + 21, y - 19, 1.8)]), 1)
        s.part("r_gold", ell(o + 13, y - 9, 4, 4), 2)
    if sky:  # a night sky in its coat
        dice = np.random.default_rng(8)
        pts = [(int(a), int(b)) for a, b in zip(dice.integers(20, W, 150), dice.integers(0, G - 14, 150))]
        for i, (a, b) in enumerate(pts):
            if 2 < a < W - 3 and 2 < b < H - 3 and (s.px[b - 2:b + 3, a - 2:a + 3, 3] > 0).all() and tuple(int(v) for v in s.px[b, a, :3]) in RAMP[coat]:
                s.dots((255, 255, 255) if i % 3 else (255, 220, 130), [(a, b)] + ([(a - 1, b), (a + 1, b), (a, b - 1), (a, b + 1)] if i % 4 == 0 else []))
        over(s, "r_gold", star(hx + 2, hy - 5, 5), 2)
    return s, (o - 18, G)


# ---------- the panda walks like a real bear ----------
def panda(f):
    s = Art(136, 100)
    G, y, p = 94, 50, gait(f)
    leg(s, "r_black", 88, y + 8, G - 2, p[1], False, (11, 9, 7.5), None, 6, (9, 4.4))
    leg(s, "r_black", 38, y + 8, G - 2, p[3], True, (12, 9, 7.5), None, 6, (9, 4.4))
    s.part("r_white", ell(13, y + 2, 5, 6), 3)
    s.part("r_white", tube([(34, y + 2, 23), (56, y - 1, 25), (80, y - 1, 22), (94, y - 8, 18)]), 18)
    over(s, "r_black", tube([(80, y - 30, 9), (82, y - 10, 11), (84, y + 24, 14)]), 8)
    leg(s, "r_black", 34, y + 9, G, p[2], True, (13, 10, 8), None, 6, (10, 4.8))
    leg(s, "r_black", 84, y + 6, G, p[0], False, (13, 10, 8), None, 6, (10, 4.8))
    hx, hy = 106, y - 12 + f % 2
    s.part("r_black", ell(hx + 10, hy - 17, 6.5, 6.5), 4)
    s.part("r_white", both(ell(hx, hy, 19, 17), ell(hx - 4, hy + 6, 17, 13), tube([(hx + 8, hy + 5, 10), (hx + 18, hy + 7, 7.5)])), 12)
    s.part("r_black", ell(hx - 12, hy - 15, 7.5, 7.5), 4)
    fur(s, "r_white", 170, (-.7, .7), 4)
    fur(s, "r_black", 150, (-.5, .9), 4)
    for x, w in ((hx + 3, 6), (hx + 15, 3.6)):
        over(s, "r_black", tube([(x + 1, hy - 3, w * .75), (x - 2, hy + 3, w * .8)]), 3)
    eye(s, hx + 1, hy - 3, (150, 96, 60), 4, 4)
    s.dots((255, 255, 255), [(hx + 15, hy - 3)])
    s.part("r_black", ell(hx + 23, hy + 3, 4, 3), 2)
    s.dots(OUT, [(hx + 14 + i, hy + 12 - (i > 6)) for i in range(10)])
    s.part("r_green", tube([(hx + 12, hy + 17, 2), (hx + 27, hy + 9, 2)]), 1)  # bamboo
    for d in (0, 6):
        s.part("r_green", poly([(hx + 24, hy + 10), (hx + 26 + d * .3, hy + 1 + d * 2), (hx + 29, hy + 3 + d * 2)]), 1)
    return s, (62, G)


# ---------- the axolotl swims ----------
def axolotl(f):
    s = Art(156, 88)
    y, G = 48, 78
    w = [6 * math.sin(f / 4 * TAU + i * .9) for i in range(6)]
    s.part("r_gill", tube([(52, y - 4 + w[1] * .3, 9), (30, y - 3 + w[3] * .7, 13), (13, y + w[5], 6), (4, y + w[5] * 1.2, 1)]), 5)
    for x, ph in ((100, 1), (58, 2.4)):
        d = math.sin(f / 4 * TAU + ph) * 6
        s.part("r_pink", tube([(x, y + 6, 5), (x + 5, y + 16, 3.4), (x + 3 + d, y + 23, 2.6)]), 3)
        for k in (-4, 0, 4):
            s.part("r_pink", tube([(x + 3 + d, y + 23, 1.6), (x + 6 + d + k, y + 28, 1.2)]), 1)
    s.part("r_pink", tube([(12, y + w[5], 2), (32, y + w[3] * .6, 6), (54, y + w[1] * .3, 11), (78, y, 14), (102, y - 1, 13), (122, y - 3, 15)]), 11)
    over(s, "r_white", tube([(50, y + 11, 3), (80, y + 13, 5), (118, y + 10, 5)]), 3)
    hx = 124
    for i, (dx, dy) in enumerate(((-16, -30), (-28, -19), (-32, -5))):  # feathery gills
        q = math.sin(f / 4 * TAU + i) * 3
        path = [(hx - 6, y - 8 + i * 4, 3.4), (hx + dx * .6, y + dy * .7 + q * .4, 2.8), (hx + dx, y + dy + q, 1.4)]
        for k in range(8):
            t = .25 + k * .1
            bx, by = hx - 6 + (dx + 6) * t, y - 8 + i * 4 + (dy + 8 - i * 4) * t + q * t * .6
            for side in (-1, 1):
                s.part("r_gill", tube([(bx, by, 1.5), (bx - 5 + side * -dy * .1, by + side * 6.5 - 1, .8)], 5), 1)
        s.part("r_gill", tube(path), 2)
    s.part("r_pink", both(ell(hx, y - 4, 19, 14), tube([(hx + 5, y - 1, 12), (hx + 17, y + 1, 9)])), 9)
    over(s, "r_white", tube([(hx - 8, y + 8, 4), (hx + 18, y + 8, 4)]), 3)
    dice = np.random.default_rng(4)
    s.dots(RAMP["r_pink"][1], [(int(a), int(b)) for a, b in zip(dice.integers(40, 136, 70), dice.integers(y - 14, y + 4, 70)) if s.px[int(b), int(a), 3] and tuple(int(v) for v in s.px[int(b), int(a), :3]) in RAMP["r_pink"]])
    eye(s, hx + 8, y - 8, (120, 40, 90), 4, 4)
    s.dots(OUT, [(hx + 4 + i, round(y + 4 + 2.4 * math.sin(i / 20 * math.pi))) for i in range(21)])
    s.part("r_pink", tube([(94, y + 8, 5.4), (101, y + 18, 3.6), (99 - w[0] * .6, y + 26, 2.6)]), 3)
    for k in (-4, 0, 4):
        s.part("r_pink", tube([(99 - w[0] * .6, y + 26, 1.6), (103 - w[0] * .6 + k, y + 31, 1.2)]), 1)
    return s, (78, G + 6)


# ---------- the lamb stands on its own cloud ----------
def cloudlamb(f):
    s = Art(130, 116)
    G, y, p = 98, 56, gait(f)
    for i, (x, w) in enumerate(((22, 13), (108, 13), (42, 17), (88, 17), (65, 19))):
        s.part("r_ice", ell(x, 101 + (i + f) % 2, w, 11), 6)
    for x, ph, hind in ((82, p[1], False), (44, p[3], True)):
        leg(s, "r_skin", x, y + 10, G - 4, ph, hind, (5.5, 3.6, 3), "r_brown", 5, (4, 4), True)
    curls = [(38 + 11 * i, y + 12 * math.sin(i * 2.2) * .4 + (-9 if i % 2 else 4), 13) for i in range(5)] + [(34 + 13 * i, y + 13, 10) for i in range(5)] + [(40 + 12 * i, y - 14, 10) for i in range(5)] + [(26, y, 11), (92, y - 14, 12)]
    s.part("r_white", both(*[ell(a, b, r, r) for a, b, r in curls]), 14)
    for i, (a, b, r) in enumerate(curls):  # wool
        for k in range(10):
            t = k / 10 * 4.4 + i
            q = r * .72 * (1 - k / 16)
            px, py = round(a + q * math.cos(t)), round(b + q * math.sin(t))
            if s.px[py, px, 3]:
                s.dots(RAMP["r_white"][1 if k < 7 else 0], [(px, py), (px + 1, py)])
    for x, ph, hind in ((40, p[2], True), (86, p[0], False)):
        leg(s, "r_skin", x, y + 14, G, ph, hind, (6, 4, 3.2), "r_brown", 5, (4, 4), True)
    s.part("r_white", both(ell(38, y + 10, 13, 12), ell(86, y + 8, 12, 11)), 8, False)
    hx, hy = 102, y - 24 + f % 2
    s.part("r_skin", tube([(hx + 1, hy - 1, 4), (hx + 12, hy - 5, 3), (hx + 17, hy - 2, 1)]), 2)
    s.part("r_skin", tube([(hx - 2, hy, 11), (hx + 7, hy + 6, 8), (hx + 14, hy + 13, 5.6)]), 7)
    s.part("r_skin", tube([(hx - 6, hy, 4), (hx - 16, hy + 5, 4.4), (hx - 22, hy + 11, 1.4)]), 3)
    s.part("r_white", both(*[ell(hx - 9 + i * 5, hy - 10 - 3 * math.sin(i / 3 * math.pi), 6, 6) for i in range(4)]), 5)
    eye(s, hx + 2, hy - 1, (96, 150, 220), 4, 4)
    s.dots(RAMP["r_gill"][1], [(hx + 16 + i, hy + 12 + j) for i in range(3) for j in range(2)])
    s.dots(OUT, [(hx + 9 + i, hy + 18 - i // 5) for i in range(9)])
    s.part("r_gold", ell(hx - 10, hy + 21, 4, 4.6), 2)
    return s, (62, G + 10)


# ---------- a robot dog ----------
def robopup(f):
    s = Art(140, 108)
    G, y, p = 102, 54, gait(f)

    def limb(x, ph, hind, near):
        fx = x + 8 * math.cos(ph)
        lift = max(0, math.sin(ph)) * 7
        fy = G - 4 - lift - (0 if near else 2)
        kx, ky = x + (-11 if hind else -7), (y + fy) / 2 + 3
        r = "r_steel"
        s.part(r, tube([(x, y + 6, 6.5), (kx, ky, 4.6)]), 4)
        s.part("r_black", tube([(kx, ky, 3.4), (fx, fy, 3)]), 2)
        s.part(r, tube([(kx + (fx - kx) * .25, ky + (fy - ky) * .25, 4.4), (kx + (fx - kx) * .7, ky + (fy - ky) * .7, 3.6)]), 3)
        s.part("r_cyan", ell(kx, ky, 3, 3), 2)
        s.part("r_black", poly([(fx - 5, fy - 2), (fx + 4, fy - 2), (fx + 8, fy + 4), (fx - 5, fy + 4)]), 2)
        s.part(r, ell(x, y + 5, 7.5, 7.5), 4)
        s.part("r_cyan", ell(x, y + 5, 3, 3), 2)
    limb(90, p[1], False, False)
    limb(42, p[3], True, False)
    tl = math.sin(f / 4 * TAU) * 5
    for k in range(6):
        s.part("r_steel" if k % 2 else "r_black", ell(28 - k * 3.4, y - 6 - k * 5 + tl * k * .1, 3.6 - k * .2, 3.6 - k * .2), 2)
    s.part("r_cyan", ell(8, y - 38 + tl * .6, 4.4, 4.4), 3)
    s.part("r_steel", tube([(38, y, 13), (62, y - 1, 13), (92, y - 2, 15)]), 11)
    s.part("r_white", poly([(34, y - 12), (74, y - 13), (68, y + 1), (30, y + 1)]), 5)
    s.part("r_white", poly([(78, y - 15), (100, y - 15), (106, y), (90, y + 8), (74, y + 2)]), 5)
    s.part("r_cyan", tube([(40, y + 6, 1.5), (72, y + 6, 1.5)]), 1)
    s.dots(OUT, [(50 + k, y - 9 + j) for k in (0, 6, 12) for j in range(6)])
    s.dots(RAMP["r_cyan"][2], [(51 + k, y - 9 + j) for k in (0, 6, 12) for j in range(6)])
    limb(38, p[2], True, True)
    limb(88, p[0], False, True)
    hx, hy = 108, y - 28 + f % 2
    s.part("r_black", tube([(98, y - 10, 6), (hx - 3, hy + 7, 5)]), 3)
    for k in range(3):
        s.dots(RAMP["r_steel"][2], [(98 + k * 3 + i, y - 12 - k * 4 + i // 3) for i in range(8)])
    s.part("r_steel", poly([(hx + 2, hy - 8), (hx + 9, hy - 26), (hx + 13, hy - 8)]), 3)
    s.part("r_white", poly([(hx - 12, hy - 8), (hx - 2, hy - 13), (hx + 12, hy - 11), (hx + 18, hy - 2), (hx + 29, hy + 2), (hx + 29, hy + 10), (hx + 8, hy + 14), (hx - 10, hy + 10)]), 8)
    s.part("r_steel", poly([(hx + 6, hy + 10), (hx + 28, hy + 9), (hx + 26, hy + 14), (hx + 8, hy + 16)]), 2)
    s.part("r_steel", poly([(hx - 12, hy - 7), (hx - 8, hy - 28), (hx + 1, hy - 10)]), 4)
    over(s, "r_cyan", poly([(hx - 8, hy - 11), (hx - 7, hy - 22), (hx - 2, hy - 11)]), 2)
    s.part("r_black", poly([(hx - 1, hy - 7), (hx + 14, hy - 6), (hx + 17, hy + 1), (hx + 1, hy + 2)]), 2)
    s.dots(RAMP["r_cyan"][2], [(hx + 5 + i, hy - 4 + j) for i in range(7) for j in range(4)])
    s.dots((255, 255, 255), [(hx + 6 + i, hy - 4) for i in range(3)])
    s.part("r_black", ell(hx + 28, hy + 3, 3, 2.6), 1)
    return s, (66, G)


# ---------- the unicorn foal ----------
RAINBOW = ("r_rose", "r_flame", "r_sun", "r_green", "r_cyan", "r_violet")


def unicorn(f):
    s = Art(156, 150)
    G, y, p = 144, 74, gait(f)
    wind = [4 * math.sin(f / 4 * TAU + i * .8) for i in range(7)]
    for i, r in enumerate(RAINBOW):
        s.part(r, tube([(36, y - 10 + i, 4), (22 - i * .6, y - 8 + i * 4, 5), (14 - i + wind[i], y + 14 + i * 5, 5), (6 + i * 3 + wind[i], y + 34 + i * 3, 1.2)]), 3)
    leg(s, "r_white", 90, y + 6, G - 3, p[1], False, (8, 5, 4), "r_gold", 11, (4, 5), True)
    leg(s, "r_white", 44, y + 6, G - 3, p[3], True, (10, 5.4, 4), "r_gold", 11, (4, 5), True)
    s.part("r_white", tube([(42, y - 2, 17), (64, y + 1, 15), (88, y - 2, 17), (100, y - 20, 12), (110, y - 38, 9.5), (114, y - 46, 9)]), 14)
    leg(s, "r_white", 40, y + 6, G, p[2], True, (11, 5.8, 4.2), "r_gold", 11, (4, 5), True)
    leg(s, "r_white", 88, y + 8, G, p[0], False, (7.4, 4.8, 3.8), "r_gold", 11, (4, 5), True)
    hx, hy = 116, y - 48 + f % 2
    ear(s, "r_white", None, hx + 6, hy - 8, 4, 14, 2)
    s.part("r_white", tube([(hx, hy, 11), (hx + 10, hy + 9, 8.4), (hx + 20, hy + 20, 6), (hx + 24, hy + 24, 6)]), 8)
    over(s, "r_pink", ell(hx + 27, hy + 26, 6, 6), 3)
    s.dots(OUT, [(hx + 27, hy + 23), (hx + 28, hy + 23), (hx + 28, hy + 24)] + [(hx + 20 + i, hy + 29 - i // 4) for i in range(7)])
    s.part("r_sun", poly([(hx + 3, hy - 9), (hx + 22, hy - 38), (hx + 11, hy - 5)]), 3)
    for k in range(5):
        s.dots(RAMP["r_sun"][0], [(round(hx + 6 + k * 3 + i), round(hy - 10 - k * 5 + i * .6)) for i in range(6 - k)])
    ear(s, "r_white", "r_pink", hx - 4, hy - 7, 4.6, 16, -2)
    for i, r in enumerate(RAINBOW):  # the mane
        a = i * 6.4
        x0, y0 = hx - 5 - a * .55, hy - 7 + a
        s.part(r, tube([(x0 + 3, y0, 3.6), (x0 - 8, y0 + 2 + wind[i] * .4, 5.4), (x0 - 15 + wind[i] * .5, y0 + 13, 4.8), (x0 - 20 + wind[i], y0 + 25, 1.2)]), 3)
    s.part("r_rose", tube([(hx + 2, hy - 9, 3.6), (hx + 10, hy - 4, 3.6), (hx + 10, hy + 4, 1.2)]), 2)
    eye(s, hx + 5, hy + 3, (120, 80, 210), 5, 5)
    fur(s, "r_white", 70, (-1, .3), 4)
    over(s, "r_sun", star(44, y, 7), 2)
    return s, (64, G)


# ---------- the phoenix really flies ----------
def phoenix(f):
    s = Art(190, 168)
    x, y = 104, 84
    up = (1, .35, -.55, .2)[f]  # the wing beat

    def wing(near):
        bx, by = x + (2 if near else 12), y - 8
        for layer, (n, long, ramps) in enumerate(((9, 74, ("r_flame",)), (7, 52, ("r_sun",)), (5, 32, ("r_gold",)))):
            for i in range(n):
                k = i / (n - 1)
                a = math.radians(-88 * up - 4 + (0 if near else 14)) + math.radians(-6 - k * 74 * (1 if up > 0 else -.9))
                a = math.pi - a if False else a
                L = long * (1 - .42 * k)
                ux, uy = -abs(math.cos(a)) * .92 - .1, math.sin(a)
                sx, sy = bx - k * 22, by - (1 - k) * 6 * up
                s.part(ramps[0], tube([(sx, sy, 4.4), (sx + ux * L * .55, sy + uy * L * .55, 5.4 - layer * .6), (sx + ux * L, sy + uy * L + 3, 1.2)], 8), 3)
    for i in range(5):  # long tail feathers with an eye at the end
        w = 6 * math.sin(f / 4 * TAU + i)
        a = (i - 2) * 11
        tx, ty = 18 + abs(i - 2) * 7, y + 44 + a + w
        s.part("r_flame" if i % 2 else "r_sun", tube([(x - 22, y + 10, 5), (x - 50, y + 24 + a * .4, 5), (tx + 6, ty - 3, 4), (tx - 8, ty + 3, 1.2)]), 3)
        s.part("r_sun", ell(tx, ty, 6.6, 5.4), 3)
        s.part("r_cyan", ell(tx, ty, 3, 2.6), 1)
    wing(False)
    s.part("r_flame", tube([(x - 26, y + 9, 7), (x - 6, y + 3, 15), (x + 14, y - 5, 14), (x + 26, y - 22, 9), (x + 32, y - 32, 9)]), 12)
    over(s, "r_sun", tube([(x - 8, y + 15, 5), (x + 16, y + 6, 8), (x + 32, y - 14, 5)]), 5)
    dice = np.random.default_rng(6)
    for a, b in zip(dice.integers(x - 14, x + 26, 60), dice.integers(y - 16, y + 18, 60)):  # little feathers
        if s.px[b, a, 3] and tuple(int(v) for v in s.px[b, a, :3]) != OUT:
            s.dots((226, 74, 24) if a % 2 else (255, 240, 170), [(a, b), (a + 1, b + 1), (a + 2, b + 1), (a + 3, b)])
    for d in (0, 9):
        s.part("r_gold", tube([(x + 2 + d, y + 16, 2.6), (x - 4 + d, y + 26, 2)]), 2)
        for k in (-4, 0, 4):
            s.part("r_gold", tube([(x - 4 + d, y + 26, 1.4), (x - 5 + d + k, y + 32, 1)], 4), 1)
    hx, hy = x + 35, y - 36
    for i in range(4):
        s.part(("r_flame", "r_sun", "r_flame", "r_sun")[i], tube([(hx - 2, hy - 6, 3), (hx - 10 - i * 2, hy - 17 + i * 3, 2.8), (hx - 18 - i * 3, hy - 25 + i * 8 + math.sin(f + i) * 2, 1)]), 2)
    s.part("r_flame", ell(hx, hy, 11, 10), 6)
    over(s, "r_sun", ell(hx + 4, hy + 5, 7, 5), 3)
    s.part("r_gold", poly([(hx + 9, hy - 4), (hx + 20, hy - 1), (hx + 22, hy + 8), (hx + 16, hy + 4), (hx + 9, hy + 5)]), 3)
    eye(s, hx + 2, hy - 3, (60, 220, 240), 4, 4)
    wing(True)
    return s, (96, 162)


# ---------- the shiny ones ----------
def goldcat(f):
    s = Art(142, 104)
    G, y, p = 98, 56, gait(f)
    sw = math.sin(f / 4 * TAU) * 4
    s.part("r_gold", tube([(36, y - 2, 5), (22, y - 8, 4.6), (13, y - 26 + sw, 4.4), (18, y - 42 + sw, 4), (26, y - 46 + sw, 2.6)]), 4)
    leg(s, "r_gold", 88, y + 4, G - 2, p[1], False, (6.5, 4.4, 3.4), "r_white", 9)
    leg(s, "r_gold", 46, y + 4, G - 2, p[3], True, (8, 4.4, 3.4), "r_white", 9)
    s.part("r_gold", tube([(42, y, 13.5), (62, y + 1, 12.5), (84, y - 2, 13), (96, y - 14, 10), (103, y - 22, 9)]), 11)
    over(s, "r_white", tube([(58, y + 13, 3), (90, y + 8, 6), (106, y - 8, 7)]), 4)
    leg(s, "r_gold", 42, y + 4, G, p[2], True, (9, 4.8, 3.6), "r_white", 9)
    leg(s, "r_gold", 88, y + 4, G, p[0], False, (7, 4.6, 3.6), "r_white", 9)
    hx, hy = 109, y - 29 + f % 2
    ear(s, "r_gold", None, hx + 8, hy - 8, 6, 14, 2)
    s.part("r_gold", both(ell(hx, hy, 14, 12.6), ell(hx + 8, hy + 5, 10, 7.6)), 9)
    ear(s, "r_gold", "r_rose", hx - 6, hy - 7, 6.6, 17, -1)
    over(s, "r_white", both(ell(hx + 13, hy + 7, 7, 4.6), ell(hx + 4, hy + 11, 9, 4)), 3)
    for k in range(5):  # tabby stripes
        over(s, "r_honey", tube([(46 + k * 9, y - 15, 1.9), (44 + k * 9, y - 6, 1.7), (47 + k * 9, y + 3, .8)]), 1)
    for k in (-4, 1, 6):
        over(s, "r_honey", tube([(hx + k, hy - 13, 1.4), (hx + k + 1, hy - 7, .9)]), 1)
    fur(s, "r_gold", 130, (-1, .4), 4)
    eye(s, hx + 5, hy - 2, (90, 210, 130), 5, 5)
    s.part("r_rose", ell(hx + 18, hy + 3.4, 2.2, 1.6), 1)
    s.dots(OUT, [(hx + 11 + i, hy + 9 - (i > 5)) for i in range(8)])
    s.dots((255, 255, 255), [(hx + 13 + i, hy + 5 + d * (i // 4)) for d in (0, 1, -1) for i in range(5, 15) if hx + 13 + i < 142])
    s.part("r_rose", tube([(95, y - 21, 2), (103, y - 14, 2), (112, y - 17, 2)]), 1)
    s.part("r_sun", ell(105, y - 9, 4.4, 4.4), 2)
    return s, (64, G)


def golddog(f):
    s = Art(154, 114)
    G, y, p = 108, 58, gait(f)
    sw = math.sin(f / 4 * TAU) * 6
    s.part("r_honey", both(tube([(36, y - 6, 5), (20, y - 14 + sw * .5, 6), (6, y - 26 + sw, 2.4)]), *[poly([(32 - k * 6, y - 8 - k * 3 + sw * .15 * k), (22 - k * 5, y - 10 - k * 3), (20 - k * 6, y + 7 - k * 4 + sw * .2 * k)]) for k in range(4)]), 6)
    leg(s, "r_honey", 94, y + 6, G - 2, p[1], False, (8, 5.4, 4.2), None, 10, (7, 4))
    leg(s, "r_honey", 46, y + 4, G - 2, p[3], True, (10, 5.4, 4.2), None, 10, (7, 4))
    s.part("r_honey", tube([(42, y - 2, 16), (64, y + 1, 15), (92, y - 1, 18), (104, y - 18, 13), (110, y - 28, 11)]), 14)
    for k in range(9):  # long hair under the belly and on the chest
        s.part("r_honey", poly([(56 + k * 6, y + 10), (64 + k * 6, y + 9), (57 + k * 6, y + 21 + k % 2 * 3)]), 3, False)
    over(s, "r_gold", tube([(98, y + 12, 7), (110, y - 4, 8), (118, y - 18, 6)]), 5)
    leg(s, "r_honey", 42, y + 4, G, p[2], True, (12, 5.8, 4.4), None, 10, (7.6, 4.2))
    leg(s, "r_honey", 94, y + 8, G, p[0], False, (9, 5.6, 4.4), None, 10, (7.6, 4.2))
    hx, hy = 116, y - 34 + f % 2
    s.part("r_honey", both(ell(hx, hy, 15, 13), tube([(hx + 8, hy + 3, 9), (hx + 20, hy + 6, 7), (hx + 27, hy + 6, 5.6)])), 10)
    over(s, "r_gold", tube([(hx + 14, hy + 10, 4), (hx + 28, hy + 10, 4)]), 3)
    s.part("r_gill", ell(hx + 20, hy + 15, 4.4, 5 + f % 2), 2)
    s.dots(OUT, [(hx + 10 + i, hy + 12 - (i > 10)) for i in range(20)])
    s.part("r_honey", tube([(hx - 5, hy - 7, 5), (hx - 11, hy + 3, 7), (hx - 9, hy + 14, 5), (hx - 7, hy + 18, 2)]), 5)
    fur(s, "r_honey", 260, (-1, .6), 5)
    fur(s, "r_gold", 90, (-.4, 1), 5)
    eye(s, hx + 7, hy - 4, (120, 70, 30), 4, 4)
    s.part("r_black", ell(hx + 31, hy + 2, 3.8, 3), 2)
    s.part("r_rose", tube([(98, y - 26, 2.4), (106, y - 16, 2.4), (119, y - 17, 2.4)]), 1)
    s.part("r_sun", star(112, y - 9, 6), 2)
    return s, (68, G)


def icebunny(f):
    s = Art(122, 124)
    G, y = 118, 88
    hop = (0, 1, 2, 1)[f]
    y0 = y - hop * 2
    s.part("r_white", ell(17, y0 + 4, 9, 8), 5)
    s.part("r_ice", tube([(78, y0 + 8, 6), (84 + hop * 3, y0 + 20, 4), (87 + hop * 4, G - 6 - hop * 2, 3.4)]), 4)
    s.part("r_ice", tube([(34, y0 + 2, 19), (52, y0 - 4, 20), (72, y0 - 6, 16), (84, y0 - 20, 12)]), 15)
    over(s, "r_white", tube([(60, y0 + 13, 5), (80, y0 + 4, 8), (92, y0 - 10, 6)]), 5)
    s.part("r_ice", ell(36, y0 + 5, 18, 17), 12)  # the strong hind leg
    s.part("r_ice", tube([(28 - hop * 3, G - 8 - hop * 3, 6), (38 - hop * 3, G - 6 - hop * 2, 5), (56 - hop * 4, G - 5 - hop, 4.6)]), 4)
    s.part("r_ice", tube([(72, y0 + 8, 6.6), (76 + hop * 3, y0 + 20, 4.4), (80 + hop * 5, G - 4 - hop * 2, 3.8)]), 4)
    hx, hy = 92, y0 - 28
    for dx, lean in ((5, 2), (-5, -8)):
        s.part("r_ice", tube([(hx + dx, hy - 8, 4), (hx + dx + lean * .6 - hop, hy - 28, 6.6), (hx + dx + lean - hop * 3, hy - 48, 4), (hx + dx + lean - hop * 3, hy - 53, 1.4)]), 5)
        over(s, "r_rose", tube([(hx + dx, hy - 13, 1.4), (hx + dx + lean * .7 - hop, hy - 28, 2.8), (hx + dx + lean - hop * 3, hy - 45, 1.4)]), 2)
    s.part("r_ice", both(ell(hx, hy, 14, 13), ell(hx + 9, hy + 5, 10, 8.4)), 9)
    over(s, "r_white", both(ell(hx + 13, hy + 8, 8, 5), ell(hx - 2, hy + 11, 8, 4)), 3)
    fur(s, "r_ice", 90, (-1, .4), 4)
    eye(s, hx + 4, hy - 3, (60, 90, 220), 5, 5)
    s.part("r_rose", ell(hx + 18, hy + 4, 2.2, 1.8), 1)
    s.dots(OUT, [(hx + 12 + i, hy + 10 - (i > 4)) for i in range(7)])
    for a, b, r in ((28, y0 - 14, 11), (40, y0 - 20, 14), (53, y0 - 22, 12), (65, y0 - 19, 9)):  # ice crystals on its back
        s.part("r_cyan", poly([(a - r * .42, b + 6), (a - r * .5, b - r * .4), (a - 2, b - r * 1.2), (a + r * .35, b - r * .3), (a + r * .4, b + 6)]), 3)
        s.dots((255, 255, 255), [(round(a - r * .22), round(b - r * .5 + i)) for i in range(int(r * .8))])
    return s, (52, G)


# ---------- only for conquerors ----------
def kinglion(f):  # a golden lion with a mane of light and a crown
    s = Art(170, 136)
    G, y, p = 130, 76, gait(f)
    sw = math.sin(f / 4 * TAU) * 5
    s.part("r_gold", tube([(38, y - 6, 4), (20, y - 2, 3.4), (10, y - 20 + sw, 3), (16, y - 34 + sw, 3)]), 3)
    s.part("r_flame", both(ell(18, y - 40 + sw, 7, 9), poly([(12, y - 42 + sw), (20, y - 58 + sw), (25, y - 40 + sw)])), 4)
    leg(s, "r_gold", 100, y + 6, G - 2, p[1], False, (9, 6, 5), "r_sun", 10, (8, 4.4))
    leg(s, "r_gold", 48, y + 4, G - 2, p[3], True, (11, 6, 4.6), "r_sun", 10, (8, 4.4))
    s.part("r_gold", tube([(44, y - 2, 17), (66, y + 2, 15), (96, y - 1, 20), (108, y - 16, 16)]), 14)
    over(s, "r_sun", tube([(58, y + 14, 4), (90, y + 15, 6)]), 4)
    leg(s, "r_gold", 44, y + 4, G, p[2], True, (13, 6.4, 5), "r_sun", 10, (8.4, 4.6))
    leg(s, "r_gold", 100, y + 8, G, p[0], False, (10, 6.4, 5.2), "r_sun", 10, (8.4, 4.6))
    fur(s, "r_gold", 150, (-1, .4), 5)
    hx, hy = 120, y - 28 + f % 2
    for layer, (n, r, ramp) in enumerate(((17, 40, "r_flame"), (15, 32, "r_sun"), (12, 25, "r_flame"))):  # the mane
        s.part(ramp, both(ell(hx - 7, hy + 4, r * .7, r * .76), *[poly([(hx - 7 + r * .62 * math.cos(a - .2), hy + 4 + r * .66 * math.sin(a - .2)), (hx - 7 + r * math.cos(a), hy + 5 + r * 1.06 * math.sin(a) + math.sin(f + i) * 1.4), (hx - 7 + r * .62 * math.cos(a + .2), hy + 4 + r * .66 * math.sin(a + .2))]) for i in range(n) for a in [i / n * TAU + layer * .2]]), 7)
    for d in (-1, 1):
        s.part("r_gold", ell(hx - 4 + d * 12, hy - 12, 6, 6), 3)
    s.part("r_gold", both(ell(hx, hy, 16, 14.6), ell(hx + 9, hy + 6, 11, 8.6)), 10)
    over(s, "r_white", both(ell(hx + 13, hy + 9, 8, 5), ell(hx + 5, hy + 13, 9, 4)), 3)
    eye(s, hx + 4, hy - 3, (110, 236, 255), 6, 5)
    s.part("r_rose", poly([(hx + 15, hy + 2), (hx + 22, hy + 2), (hx + 19, hy + 7)]), 2)
    s.dots(OUT, [(hx + 10 + i, hy + 11 - (i > 6)) for i in range(11)])
    s.part("r_sun", poly([(hx - 14, hy - 13), (hx - 19, hy - 31), (hx - 8, hy - 22), (hx - 2, hy - 36), (hx + 5, hy - 22), (hx + 15, hy - 30), (hx + 12, hy - 12)]), 4)
    for k, r in ((-8, "r_rose"), (-1, "r_cyan"), (6, "r_rose")):
        s.part(r, ell(hx + k, hy - 17, 2.6, 2.8), 1)
    return s, (72, G)


def gemdrake(f):  # a dragon grown out of crystal
    s = Art(196, 160)
    G, y, p = 154, 96, gait(f)
    sw = math.sin(f / 4 * TAU) * 6
    up = (1, .7, .4, .7)[f]

    def wing(dx, near):
        bx, by = 92 + dx, y - 14
        tips = [(bx - 74, by - 40 * up - 14), (bx - 60, by - 62 * up - 8), (bx - 34, by - 78 * up - 4), (bx + 2, by - 74 * up - 2)]
        s.part("r_cyan" if near else "r_violet", poly([(bx + 8, by), tips[3], (bx - 10, by - 50 * up), tips[2], (bx - 28, by - 38 * up), tips[1], (bx - 42, by - 22 * up), tips[0], (bx - 12, by + 8)]), 4)
        for q in tips:
            s.part("r_ice" if near else "r_night", tube([(bx + 4, by, 3), ((bx + q[0]) / 2, (by + q[1]) / 2 - 2, 2.2), (*q, 1)], 34), 2)

    wing(12, False)
    s.part("r_violet", tube([(46, y, 11), (28, y + 8, 8), (12, y - 2 + sw, 5), (6, y - 18 + sw, 3)]), 6)
    s.part("r_cyan", poly([(0, y - 16 + sw), (4, y - 36 + sw), (14, y - 17 + sw)]), 3)
    leg(s, "r_violet", 108, y + 6, G - 2, p[1], False, (8, 5.4, 4.4), "r_night", 9, (7.4, 4.2))
    leg(s, "r_violet", 54, y + 4, G - 2, p[3], True, (11, 5.8, 4.4), "r_night", 9, (7.4, 4.2))
    s.part("r_violet", tube([(48, y, 16), (74, y + 4, 17), (104, y - 2, 17), (120, y - 22, 11), (130, y - 40, 10)]), 13)
    over(s, "r_ice", tube([(66, y + 16, 5), (98, y + 12, 7), (120, y - 8, 6), (134, y - 30, 4)]), 4)
    leg(s, "r_violet", 50, y + 4, G, p[2], True, (13, 6.2, 4.8), "r_night", 9, (8, 4.4))
    leg(s, "r_violet", 108, y + 8, G, p[0], False, (9.4, 5.8, 4.8), "r_night", 9, (8, 4.4))
    for i, (a, b, r) in enumerate(((40, y - 14, 9), (54, y - 16, 12), (70, y - 14, 14), (112, y - 26, 11), (120, y - 40, 9))):
        s.part(("r_cyan", "r_rose")[i % 2], poly([(a - r * .5, b + 5), (a - r * .4, b - r * .5), (a - 3, b - r * 1.4), (a + r * .4, b - r * .3), (a + r * .5, b + 5)]), 3)
    hx, hy = 136, y - 46 + f % 2
    for k in (0, 7):
        s.part("r_cyan", poly([(hx - 10 + k, hy - 6), (hx - 26 + k, hy - 30), (hx - 2 + k, hy - 10)]), 3)
    s.part("r_violet", both(ell(hx, hy, 14, 12), tube([(hx + 6, hy + 2, 9), (hx + 20, hy + 5, 7), (hx + 27, hy + 5, 5)])), 9)
    over(s, "r_ice", tube([(hx + 8, hy + 10, 3.4), (hx + 26, hy + 10, 3)]), 2)
    dice = np.random.default_rng(8)
    for a, b in zip(dice.integers(30, 150, 170), dice.integers(y - 50, y + 22, 170)):  # facets that glitter
        if s.px[b, a, 3] and tuple(int(v) for v in s.px[b, a, :3]) in SHADES["r_violet"]:
            s.dots((214, 246, 255) if a % 3 else (255, 190, 236), [(a, b), (a + 1, b - 1), (a + 2, b - 2)])
    eye(s, hx + 3, hy - 5, (120, 255, 240), 6, 5)
    s.dots(OUT, [(hx + 28, hy + 3), (hx + 29, hy + 3), *[(hx + 10 + i, hy + 9 - (i > 12)) for i in range(20)]])
    wing(0, True)
    return s, (82, G)


KINDS = {
    "kinglion": kinglion, "gemdrake": gemdrake,
    "panda": panda, "axolotl": axolotl, "cloudlamb": cloudlamb, "robopup": robopup, "unicorn": unicorn, "phoenix": phoenix, "goldcat": goldcat, "golddog": golddog, "icebunny": icebunny,
    "arcticfox": lambda f: fox(f, "r_white", "r_white", "r_white", (90, 180, 240)), "arcticsummer": lambda f: fox(f, "r_brown", "r_honey", "r_brown", (250, 180, 60), sock="r_black"),
    "ninetail": lambda f: fox(f, "r_white", "r_white", "r_rose", (236, 60, 110), 9, "r_gill", "r_rose"), "moontail": lambda f: fox(f, "r_night", "r_violet", "r_cyan", (120, 240, 255), 9, "r_cyan", "r_black"),
    "goldtail": lambda f: fox(f, "r_gold", "r_white", "r_flame", (240, 90, 40), 9, "r_flame", "r_white"), "starfox": lambda f: fox(f, "r_violet", "r_pink", "r_sun", (255, 214, 90), sock="r_night", sky=True),
}
SPRITES = {f"pet_{k}{f}": ((lambda make=make, f=f: make(f)), None) for k, make in KINDS.items() for f in range(4)}


# ---------- Red Thunder, the gun that needs only one shot ----------
box = lambda x0, y0, x1, y1: poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
RAMP.update({"g_red": [(108, 26, 18), (166, 48, 26), (214, 80, 40), (250, 142, 82)], "g_iron": [(24, 28, 40), (44, 52, 68), (74, 86, 106), (130, 146, 166)], "g_brass": [(150, 84, 20), (214, 146, 36), (252, 204, 74), (255, 246, 180)], "g_olive": [(48, 56, 20), (86, 98, 34), (130, 142, 56), (190, 198, 104)]})


def thunder(s, x, y):  # x, y: the grip
    p = lambda ramp, pts, d=4, line=True: s.part(ramp, poly([(x + a, y + b) for a, b in pts]), d, line)
    b = lambda ramp, x0, y0, x1, y1, d=3, line=True: s.part(ramp, box(x + x0, y + y0, x + x1, y + y1), d, line)
    p("g_iron", [(-34, -8), (-16, -10), (-14, 1), (-32, 2)], 4)  # the stock
    p("g_iron", [(-50, -12), (-34, -11), (-30, 4), (-34, 16), (-50, 18)], 5)
    p("g_red", [(-57, -14), (-46, -14), (-43, 19), (-56, 20)], 5)
    for i in range(3):
        b("g_brass", -53, -8 + i * 9, -49, -5 + i * 9, 1)
    p("g_iron", [(-9, 0), (6, 0), (3, 22), (-11, 24)], 5)  # the grip
    p("g_red", [(-6, 5), (3, 5), (0, 20), (-8, 21)], 3)
    s.part("g_iron", tube([(x + 6, y + 3, 1.7), (x + 14, y + 12, 1.7), (x + 24, y + 9, 1.7), (x + 25, y + 1, 1.7)]), 2)
    s.part("g_brass", tube([(x + 13, y + 1, 1.5), (x + 14, y + 7, 1.3)]), 1)
    p("g_iron", [(-18, -13), (34, -13), (34, 3), (-18, 3)], 6)  # the body
    for i in range(5):
        p("g_iron", [(-14 + i * 6, -17), (-10 + i * 6, -17), (-9 + i * 6, -11), (-13 + i * 6, -11)], 2)
    b("steely", -12, -5, 26, -1, 2)
    p("g_red", [(6, -26), (30, -28), (38, -20), (38, -9), (10, -8), (4, -16)], 6)
    s.part("dark", ell(x + 18, y - 17, 7, 6.4), 2)
    s.part("g_brass", ell(x + 18, y - 15.4, 3.2, 2.6), 1, False)  # its sign: a paw
    s.dots(RAMP["g_brass"][2], [(round(x + 18 + dx + i), round(y - 20 + dy + j)) for dx, dy in ((-4, 1), (-1.5, -1), (1.5, -1), (4, 1)) for i in (0, 1) for j in (0, 1)])
    b("g_iron", 34, -20, 104, -10, 4)  # the lower barrel
    b("dark", 103, -19, 107, -11, 1)
    p("g_red", [(28, -31), (52, -35), (98, -35), (104, -31), (104, -20), (36, -19)], 7)  # the upper barrel
    for i in range(6):
        s.part("dark", ell(x + 50 + i * 9, y - 27, 3.4, 3.8), 1)
        s.part("g_brass", ell(x + 50 + i * 9, y - 26.4, 2, 2.4), 1, False)
    p("g_iron", [(102, -38), (112, -40), (118, -28), (114, -15), (102, -16)], 5)  # the mouth
    s.part("dark", ell(x + 115, y - 28, 3.6, 9), 2)
    p("g_red", [(100, -42), (107, -42), (110, -14), (102, -13)], 4)
    b("g_brass", 30, -24, 45, -20, 2)
    p("g_red", [(40, -12), (64, -14), (68, -2), (62, 10), (42, 10), (37, 0)], 6)  # the drum with shells
    p("g_brass", [(43, -7), (59, -8), (61, 3), (45, 4)], 3)
    for i in range(3):
        s.dots(RAMP["g_red"][0], [(round(x + 47 + i * 5), round(y - 6 + j)) for j in range(8)])
    p("g_red", [(72, -12), (98, -12), (100, -4), (95, 3), (74, 3)], 5)  # the pump
    for i in range(5):
        p("g_olive", [(75 + i * 4.6, -8), (78 + i * 4.6, -8), (77 + i * 4.6, 1), (74 + i * 4.6, 1)], 1)
    b("g_iron", 2, -33, 8, -25, 2)  # sights
    s.part("g_brass", ell(x + 5, y - 34, 4, 3), 2)
    b("g_brass", 96, -45, 99, -35, 1)


def gun(_=None):
    s = Art(184, 72)
    thunder(s, 60, 47)
    return s, (60, 47)


def gunstand():  # where it waits for somebody with a million coins
    s = Art(210, 152)
    for x in (30, 180):
        s.part("wood", box(x - 6, 30, x + 6, 144), 4)
        s.part("g_brass", ell(x, 28, 7, 6), 3)
    s.part("g_iron", box(18, 36, 192, 100), 5)
    s.part("r_steel", box(25, 42, 185, 94), 4)
    thunder(s, 77, 84)
    s.part("g_iron", box(14, 102, 196, 112), 3)
    s.part("wood", box(20, 112, 190, 142), 5)
    for x in (40, 160):
        s.part("g_brass", star(x, 127, 9), 3)
    s.part("dark", box(66, 114, 144, 140), 3)
    rows = {"1": [".1.", "11.", ".1.", ".1.", "111"], "M": ["1...1", "11.11", "1.1.1", "1...1", "1...1"]}
    px = 88
    for ch in "1M":
        for j, line in enumerate(rows[ch]):
            for i, v in enumerate(line):
                if v == "1":
                    s.dots(RAMP["g_brass"][2], [(px + i * 4 + a, 118 + j * 4 + b) for a in range(4) for b in range(4)])
        px += (len(rows[ch][0]) + 1) * 4
    return s, (105, 143)


SPRITES["gunstand"] = (gunstand, None)


def loose():
    gun()[0].finish().save("ui/crazy_boom.png")
