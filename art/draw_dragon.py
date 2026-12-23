"""The sky dragon, the lucky wheel and the dragon world map. All drawings are original.
The dragon comes in pieces (head, body, leg, tail) so that the game can let it swirl.
Run: python draw_dragon.py [sheet.png]   (the pieces, into dragon/)
The wheel and the map are also written by draw_world.py, together with the other maps."""
import math
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly
from draw_space import box, tube

Art = None  # set by draw_world
RAMP.update({
    "jade": [(18, 92, 118), (28, 146, 152), (66, 204, 178), (176, 250, 214)],
    "ember": [(150, 40, 66), (214, 72, 66), (250, 130, 84), (255, 206, 140)],
    "dusk": [(84, 56, 158), (128, 88, 212), (178, 134, 246), (228, 200, 255)],
    "belly": [(206, 146, 104), (246, 206, 140), (255, 236, 186), (255, 252, 230)],
    "mane": [(170, 40, 120), (230, 74, 146), (255, 132, 176), (255, 204, 220)],
    "horn": [(190, 110, 44), (240, 170, 52), (255, 216, 92), (255, 246, 184)],
    "deepsky": [(44, 52, 128), (68, 88, 190), (104, 142, 240), (170, 210, 255)],
    "cloud": [(150, 158, 220), (196, 204, 246), (230, 236, 255), (255, 255, 255)],
})
KINDS = {"jade": ("jade", "mane"), "ember": ("ember", "horn"), "dusk": ("dusk", "jade")}


def head(kind, wide, k):
    """Looks to the right. wide: the mouth is open. k: 1 for the big one, 0.5 for the one you ride."""
    skin, mane = KINDS[kind]
    s = Art(round(124 * k), round(104 * k))
    p = lambda pts: [(x * k, y * k) for x, y in pts]
    t = lambda pts, sizes: tube(p(pts), [v * k for v in sizes])
    e = lambda x, y, a, b: ell(x * k, y * k, a * k, b * k)
    d = lambda v: max(1, v * k)
    # the mane streams back
    for i, (x, y) in enumerate(((4, 30), (0, 48), (4, 66), (12, 82), (26, 94))):
        s.part(mane, t([(52, 50), ((52 + x) / 2 + 4, (50 + y) / 2 - 6 + i * 3), (x, y)], (11, 8, 1.5)), d(5))
    s.part("horn", t([(50, 34), (36, 18), (14, 12)], (5, 4, 1.6)), d(3))
    s.part("horn", t([(34, 18), (28, 6)], (3, 1.4)), d(2))
    drop = 13 if wide else 0
    if wide:
        s.part("lava", poly(p([(58, 56), (108, 54), (104, 74), (70, 80)])), d(4))
    s.part(skin, both(t([(50, 62), (74, 72 + drop), (100, 68 + drop)], (12, 8, 6)), e(48, 60, 14, 14)), d(6))  # the lower jaw
    if wide:
        for x in (82, 92, 101):
            s.part("trim", poly(p([(x - 4, 64 + drop), (x + 4, 64 + drop), (x, 55 + drop)])), d(2))
    s.part("belly", t([(56, 70 + drop * 0.6), (78, 77 + drop), (96, 73 + drop)], (4, 4, 3)), d(3), False)
    s.part(skin, both(e(54, 48, 24, 21), poly(p([(54, 34), (84, 40), (112, 42), (118, 52), (112, 62), (80, 64), (54, 66)])), e(108, 50, 11, 10)), d(12))
    if wide:
        for x in (76, 88, 100, 110):
            s.part("trim", poly(p([(x - 4, 61), (x + 4, 61), (x, 71)])), d(2))
    s.part(skin, e(110, 43, 7, 6), d(4))  # the nose
    s.part("dark", e(112, 43, 2.4, 2), 1, False)
    s.part("horn", t([(62, 34), (50, 14), (28, 2)], (6, 5, 1.8)), d(3))
    s.part("horn", t([(47, 14), (44, 2)], (3.4, 1.4)), d(2))
    s.part(mane, t([(60, 34), (76, 28), (88, 30)], (5, 4, 1.6)), d(3))  # a grand eyebrow
    s.part(mane, both(t([(52, 62), (42, 74), (36, 88)], (7, 6, 1.6)), t([(58, 66), (54, 78), (52, 90)], (5, 4, 1.4))), d(4))
    s.part("trim", e(76, 44, 9, 8.5), d(3))
    s.part("horn", e(78, 44, 6.4, 7), d(2), False)
    s.part("dark", e(80, 44, 3.2, 5.6), 1, False)
    x, y = round(77 * k), round(40 * k)
    s.dots((255, 255, 255), [(x + i, y + j) for i in range(max(1, round(3 * k))) for j in range(max(1, round(3 * k)))])
    s.part("mane", e(66, 57, 5, 3), 1, False)  # a rosy cheek
    return s


def body(kind, k):
    """One ring of the body, pointing right: a fin, scales and a soft belly."""
    ramp, mane = KINDS[kind]
    skin, belly = RAMP[ramp], RAMP["belly"]
    fin = RAMP[mane]
    w, tall, up = round(20 * k), round(40 * k), round(13 * k)
    px = np.zeros((up + tall + 2, w, 4), np.uint8)
    for x in range(w):
        for y in range(tall):
            v = y / (tall - 1)
            soft = v > 0.7
            tone = 1 if v < 0.08 else 3 if v < 0.24 else 2 if v < 0.5 else 1 if v < 0.7 else 2 if v < 0.86 else 1
            color = (belly if soft else skin)[tone]
            if soft and x % max(4, round(10 * k)) == 0:
                color = belly[0]
            if not soft and 0.1 < v:  # round scales, every other row half a step on
                size = max(5, round(10 * k))
                row = int(y / (size * 0.8))
                a, b = (x + (size // 2 if row % 2 else 0)) % size - size / 2 + 0.5, y % (size * 0.8)
                if abs(math.hypot(a, b) - size * 0.5) < 0.55:
                    color = skin[max(0, tone - 1)]
            px[up + 1 + y, x] = (*color, 255)
        edge = abs(x - w * 0.42) / (w * 0.5)
        high = round(up * max(0, 1 - edge ** 1.2))
        for y in range(high):
            px[up - y, x] = (*fin[3 if y > high - 3 else 2 if y > high * 0.4 else 1], 255)
        if high:
            px[up - high, x] = (*OUT, 255)
        else:
            px[up, x] = (*OUT, 255)
        px[up + tall + 1, x] = (*OUT, 255)
    return px


def leg(kind, k):  # hangs down, its paw points right
    s = Art(round(50 * k), round(60 * k))
    p = lambda pts: [(x * k, y * k) for x, y in pts]
    s.part(KINDS[kind][1], tube(p([(16, 16), (6, 26), (2, 38)]), (6 * k, 4 * k, 1.4 * k)), max(1, 3 * k))
    s.part(KINDS[kind][0], tube(p([(20, 10), (18, 28), (26, 42)]), (10 * k, 8 * k, 6 * k)), max(1, 6 * k))
    for x, y in ((44, 46), (40, 54), (28, 57)):
        s.part("horn", tube(p([(27, 44), ((27 + x) / 2 + 2, (44 + y) / 2), (x, y)]), (5 * k, 4 * k, 1.5 * k)), max(1, 2 * k))
    return s


def tail(kind, k):  # the body joins on the right
    s = Art(round(76 * k), round(64 * k))
    t = lambda pts, sizes: tube([(x * k, y * k) for x, y in pts], [v * k for v in sizes])
    for i, (x, y) in enumerate(((6, 8), (2, 24), (2, 40), (8, 56))):
        s.part(KINDS[kind][1], t([(48, 32), ((48 + x) / 2, (32 + y) / 2 + (i - 1.5) * 4), (x, y)], (8, 8, 1.5)), max(1, 5 * k))
    s.part(KINDS[kind][0], t([(74, 32), (56, 32), (38, 32)], (11, 9, 4)), max(1, 7 * k))
    return s


def wing(kind, k):  # the root is at (104, 92); it reaches up and back
    skin, fin = KINDS[kind]
    s = Art(round(122 * k), round(106 * k))
    p = lambda pts: [(x * k, y * k) for x, y in pts]
    tips = [(18, 8), (4, 36), (8, 64), (34, 84)]
    edge = [(104, 92), (86, 30)]
    for i, (x, y) in enumerate(tips):  # soft scallops between the fingers
        edge.append((x, y))
        if i < 3:
            nx, ny = tips[i + 1]
            edge.append(((x + nx) / 2 + 15, (y + ny) / 2 + 2))
    s.part("horn", poly(p(edge + [(72, 80)])), max(2, 9 * k))
    s.part(fin, poly(p([(100, 86), (84, 38), (36, 26), (44, 42), (32, 48), (44, 58), (40, 70), (62, 72)])), max(1, 6 * k), False)
    for x, y in tips:
        s.part(skin, tube(p([(86, 30), ((86 + x) / 2, (30 + y) / 2 - 4), (x, y)]), (4.4 * k, 3.4 * k, 1.6 * k)), max(1, 2 * k))
    s.part(skin, tube(p([(106, 94), (100, 58), (86, 28)]), (9 * k, 7 * k, 6 * k)), max(1, 4 * k))
    s.part("belly", tube(p([(86, 26), (88, 12)]), (4 * k, 1.4 * k)), max(1, 2 * k))
    return s


def starwhale(flap, k):
    """The star whale: round, dreamy and full of stars. flap 0..3. Its back is flat enough to sit on."""
    import draw_cute
    s = Art(round(236 * k), round(170 * k))
    p = lambda pts: [(x * k, y * k) for x, y in pts]
    e = lambda x, y, a, b: ell(x * k, y * k, a * k, b * k)
    d = lambda v: max(1, v * k)
    f = (0, .5, 1, .5)[flap]
    # the wing on the far side, the tail, the body
    far = 34 * f
    s.part("u_plum", poly(p([(112, 78), (92, 34 + far), (66, 16 + far), (74, 40 + far * .8), (56, 44 + far * .8), (76, 62 + far * .4), (90, 82)])), d(6))
    lift = (f - .5) * 12
    s.part("deepsky", both(poly(p([(40, 78), (24, 52 + lift), (2, 40 + lift), (10, 62 + lift), (22, 74 + lift)])), poly(p([(40, 78), (26, 88 + lift), (4, 100 + lift), (30, 102 + lift), (42, 90)])), tube(p([(26, 78 + lift), (52, 88), (84, 98)]), [v * k for v in (7, 15, 28)])), d(10))
    s.part("deepsky", both(e(142, 96, 72, 50), tube(p([(60, 90), (90, 98), (130, 98)]), [v * k for v in (18, 34, 44)])), d(24))
    s.part("u_milk", poly(p([(76, 122), (120, 118), (170, 112), (212, 102), (208, 124), (186, 142), (150, 149), (112, 144)])), d(9), False)
    for i in range(5):
        y0 = 121 + i * 5.4
        s.dots(RAMP["u_milk"][0], [(round(x * k), round((y0 - (x - 110) * .1) * k)) for x in range(106 + i * 10, 204 - i * 7)])
    # the night sky on its back
    s.part("u_plum", both(e(118, 62, 40, 9), e(92, 76, 20, 10)), d(4), False)
    for x, y, r in ((98, 68, 5.6), (124, 60, 7), (150, 62, 4.4), (78, 84, 4.4), (112, 86, 3.6), (138, 82, 3.4)):
        s.part("horn", draw_cute.star(x * k, y * k, r * k), 1, False)
    s.dots((255, 255, 255), [(round(x * k), round(y * k)) for x, y in ((86, 72), (106, 78), (138, 70), (112, 60), (160, 76), (68, 86), (126, 74), (150, 74), (94, 88), (60, 92))])
    # a crown of light, the big eye, the smile
    s.part("horn", both(poly(p([(150, 52), (148, 30), (158, 42), (166, 24), (174, 42), (186, 32), (182, 56)]))), d(4))
    s.part("mane", e(166, 47, 4, 4), 1)
    draw_cute.eye(s, 184 * k, 88 * k, 14 * k, "s_banana")
    s.part("u_blush", e(166, 108, 10, 6), 1, False)
    n = round(22 * k)
    s.dots(OUT, [(round(186 * k) + i, round((108 + 5 * (1 - ((i - n / 2) / (n / 2)) ** 2)) * k) + j) for i in range(n + 1) for j in range(max(1, round(2 * k)))])
    # the wing on this side, with feathers of light
    y = lambda v: v + 50 * f * max(0, (104 - v)) / 80
    for i, (x, yy, r) in enumerate(((46, 58, "u_sky"), (52, 40, "s_pink"), (66, 22, "horn"))):
        s.part(r, tube(p([(126, 102), ((126 + x) / 2 + 8, (102 + y(yy)) / 2 + 8 - i * 3), (x, y(yy) + 6)]), (10 * k, 11 * k, 5 * k)), d(5))
    s.part("deepsky", tube(p([(134, 106), (112, 92), (92, y(58))]), (12 * k, 12 * k, 6 * k)), d(6))
    return s


def orb(size=44):  # the shining pearl every dragon guards
    s = Art(size, size)
    m = size / 2
    s.part("horn", ell(m, m, m - 2, m - 2), m * 0.7)
    s.part("fire", ell(m, m, m * 0.6, m * 0.6), m * 0.4, False)
    s.part("trim", ell(m - m * 0.3, m - m * 0.35, m * 0.2, m * 0.16), 1, False)
    return s


def puff(w, h, seed):
    s = Art(w, h)
    rng = np.random.default_rng(seed)
    n = 7
    s.part("cloud", both(*[ell(w * (0.16 + 0.68 * i / (n - 1)), h * (0.62 - 0.2 * math.sin(i / (n - 1) * math.pi) + rng.random() * 0.06), w * 0.15, h * (0.22 + 0.13 * math.sin(i / (n - 1) * math.pi))) for i in range(n)], ell(w / 2, h * 0.7, w * 0.44, h * 0.2)), h * 0.3)
    return s


def icon():  # a little portrait for the wheel and the shop
    big = head("jade", False, 0.62).finish()
    return big.crop(big.getbbox())


# ---------- in the world ----------
FACES = ("berry", "gold", "teal", "hull", "ufo", "fire", "slime", "hull", "berry", "gold", "teal", "ufo")


def wheel():  # the big lucky wheel in town; the game adds the lights
    s = Art(136, 176)
    s.part("steel", both(box(18, 158, 118, 166), ell(68, 166, 50, 8), ell(68, 158, 50, 8)), 5)
    s.part("gold", ell(68, 157, 42, 5), 2)
    for d in (-1, 1):
        s.part("rust", poly([(68 + d * 6, 76), (68 + d * 16, 76), (68 + d * 40, 158), (68 + d * 26, 158)]), 5)
    s.part("gold", ell(68, 76, 60, 60), 7)
    s.part("dark", ell(68, 76, 53, 53), 2)
    for i, ramp in enumerate(FACES):
        a, b = (i - 0.5) / 12 * math.tau - math.pi / 2, (i + 0.5) / 12 * math.tau - math.pi / 2
        s.part(ramp, poly([(68, 76)] + [(68 + math.cos(a + (b - a) * j / 6) * 51, 76 + math.sin(a + (b - a) * j / 6) * 51) for j in range(7)]), 3)
    for i in range(12):
        a = i / 12 * math.tau - math.pi / 2
        s.part("trim", ell(68 + math.cos(a) * 38, 76 + math.sin(a) * 38, 4.5, 4.5), 2, False)
    s.part("gold", ell(68, 76, 17, 17), 5)
    s.part("jade", ell(68, 76, 12, 12), 6)
    s.part("horn", both(ell(68, 76, 5, 5)), 3, False)
    s.part("mane", poly([(58, 6), (78, 6), (68, 32)]), 4)
    s.part("gold", ell(68, 8, 8, 7), 3)
    for d in (-1, 1):  # two small dragons' horns on top
        s.part("horn", tube([(68 + d * 7, 8), (68 + d * 18, 8), (68 + d * 24, 1)], (3, 2.6, 1.2)), 2)
    return s, (68, 168)


def skyshrine():  # a palace on its own little cloud
    s = Art(236, 210)
    s.part("cloud", both(*[ell(30 + i * 25, 184 + (i % 2) * 6, 25, 18) for i in range(8)], ell(118, 190, 104, 16)), 12)
    s.part("hull", box(46, 106, 190, 176), 8)
    for x in (52, 84, 152, 184):
        s.part("rust", box(x - 5, 108, x + 5, 178), 4)
        s.part("gold", both(box(x - 7, 106, x + 7, 112), box(x - 7, 172, x + 7, 178)), 2)
    s.part("dark", both(box(100, 128, 136, 178), ell(118, 128, 18, 16)), 4)
    s.part("gold", both(ell(110, 152, 2.5, 2.5), ell(126, 152, 2.5, 2.5)), 1)
    curve = lambda y, half, lift, tall: poly([(118 - half, y - lift), (118 - half * 0.72, y - lift * 0.1), (118 - half * 0.42, y - tall), (118 + half * 0.42, y - tall), (118 + half * 0.72, y - lift * 0.1), (118 + half, y - lift), (118 + half * 0.8, y + 8), (118 - half * 0.8, y + 8)])
    s.part("jade", curve(104, 104, 15, 28), 9)
    s.part("gold", tube([(16, 92), (40, 108), (118, 113), (196, 108), (220, 92)], (2.5, 2.5, 2.5, 2.5, 2.5)), 1)
    s.part("hull", box(78, 50, 158, 78), 6)
    for x in (82, 106, 130, 154):
        s.part("rust", box(x - 3, 52, x + 3, 80), 3)
    s.part("jade", curve(50, 68, 12, 26), 8)
    s.part("gold", tube([(52, 40), (70, 53), (118, 57), (166, 53), (184, 40)], (2, 2, 2, 2, 2)), 1)
    s.part("horn", ell(118, 17, 11, 11), 5)
    s.part("trim", ell(114, 13, 3, 2.5), 1, False)
    return s, (118, 180)


def skynest():  # with an egg to look after
    s = Art(84, 76)
    s.part("cloud", both(*[ell(14 + i * 14, 60 + (i % 2) * 3, 13, 10) for i in range(5)]), 6)
    s.part("teal", ell(42, 34, 19, 25), 13)
    for x, y, r in ((34, 26, 5), (50, 36, 6), (38, 46, 4), (47, 18, 3.5)):
        s.part("horn", ell(x, y, r, r), 2, False)
    s.part("wood", both(*[tube([(8, 50 + i * 4), (42, 57 + i * 4), (76, 50 + i * 4)], (3, 3.5, 3)) for i in range(3)]), 3)
    return s, (42, 68)


def skygong():  # starts the hoop race
    s = Art(88, 96)
    for d in (-1, 1):
        s.part("rust", tube([(44 + d * 34, 88), (44 + d * 32, 14)], (4, 4)), 3)
        s.part("gold", ell(44 + d * 34, 88, 8, 4), 2)
    s.part("rust", tube([(6, 16), (44, 10), (82, 16)], (4, 4.5, 4)), 3)
    s.part("gold", ell(44, 50, 25, 25), 8)
    s.part("horn", ell(44, 50, 16, 16), 5)
    s.part("fire", ell(44, 50, 7, 7), 3)
    return s, (44, 90)


def skytree():
    s = Art(96, 112)
    s.part("wood", tube([(48, 104), (44, 80), (50, 58)], (7, 5, 4)), 4)
    for x, y, r in ((26, 50, 20), (70, 48, 21), (48, 30, 24), (48, 54, 20)):
        s.part("mane", ell(x, y, r, r * 0.8), 11)
    s.part("trim", both(*[ell(x, y, 2, 2) for x, y in ((24, 42), (40, 22), (58, 30), (74, 42), (48, 50), (32, 58), (66, 58))]), 1, False)
    return s, (48, 106)


def skylamp():
    s = Art(34, 70)
    s.part("gold", tube([(17, 64), (17, 40)], (2, 2)), 1)
    s.part("gold", ell(17, 65, 8, 3), 2)
    s.part("fire", ell(17, 26, 13, 15), 8)
    s.part("gold", both(box(9, 10, 25, 14), box(9, 38, 25, 42)), 2)
    s.part("trim", ell(12, 21, 3, 4), 1, False)
    return s, (17, 66)


PLAIN = (wheel, skyshrine, skynest, skygong, skytree, skylamp)
W, H, TOP = 1200, 900, 170
HOLES = [(250, 520, 118, 62), (930, 610, 136, 66), (600, 330, 92, 34)]  # where you see the town far below
LAWNS = [(600, 620, 170, 92), (270, 330, 130, 62), (950, 360, 150, 70), (200, 770, 120, 58), (1010, 800, 120, 50)]


def sky(theme, name="sky", W=W, H=H, HOLES=HOLES, LAWNS=LAWNS):  # the dragon valley uses it too
    rng = np.random.default_rng(88)
    y, x = np.mgrid[0:H, 0:W].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((H, W)), size))
    fine, mid, wide = noise(4), noise(14), noise(40)
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
    grid = np.tile(bayer, (H // 4 + 1, W // 4 + 1))[:H, :W]
    # a floor of clouds: soft heaps, lit from the top left
    heap = nd.gaussian_filter(rng.standard_normal((H, W)), (9, 17))
    heap = heap / np.abs(heap).max()
    gy, gx = np.gradient(heap)
    lit = -(gx * 0.6 + gy) * 26
    tones = np.array([(176, 178, 232), (198, 202, 244), (218, 224, 252), (236, 240, 255), (252, 253, 255)], np.uint8)
    px = tones[np.clip(np.floor(2.7 + lit + wide * 0.9 + grid - 0.3), 0, 4).astype(int)]
    # islands of grass with a soft edge
    grass = np.array([(66, 160, 132), (92, 190, 140), (126, 214, 146), (170, 236, 160)], np.uint8)
    if theme == "xmas":
        grass = np.array([(150, 186, 226), (184, 212, 242), (214, 232, 252), (240, 248, 255)], np.uint8)
    for cx, cy, rx, ry in LAWNS:
        d = np.hypot((x - cx) / rx, (y - cy) / ry) + mid * 0.14 + fine * 0.05
        rim = (d >= 1) & (d < 1.05)
        px[rim] = (134, 138, 206)
        on = d < 1
        px[on] = grass[np.clip(np.floor(1.6 + wide * 1.5 + fine * 0.9 + grid - 0.2 - (d > 0.93) * 1.0), 0, 3).astype(int)][on]
        for _ in range(int(rx * ry / 300)):  # flowers and tufts
            fx, fy = int(cx + (rng.random() - 0.5) * rx * 1.5), int(cy + (rng.random() - 0.5) * ry * 1.4)
            if d[fy, fx] < 0.85:
                if rng.random() < 0.4:
                    color = [(255, 214, 92), (255, 150, 190), (255, 255, 255)][rng.integers(3)]
                    px[fy, fx - 1:fx + 2] = px[fy - 1:fy + 2, fx] = color
                    px[fy, fx] = (255, 170, 70)
                else:
                    px[fy - 3:fy, fx] = px[fy - 2:fy, fx + 2] = grass[0]
    # holes in the clouds, with the world far below
    fields = np.array([(70, 140, 176), (86, 168, 190), (104, 178, 140), (134, 198, 142), (168, 214, 150)], np.uint8)
    for cx, cy, rx, ry in HOLES:
        d = np.hypot((x - cx) / rx, (y - cy) / ry) + mid * 0.09 + fine * 0.04
        px[(d >= 1) & (d < 1.07)] = (255, 255, 255)
        wall = (d < 1) & (y < cy + (np.sqrt(np.clip(1 - ((x - cx) / rx) ** 2, 0, 1)) * -ry) + 20 + mid * 10)
        on = d < 1
        px[on] = fields[np.clip(np.floor(2.2 + mid * 3 + wide * 1.5 + grid * 0.7), 0, 4).astype(int)][on]
        haze = on & (d > 0.7)
        px[haze] = (px[haze] * 0.6 + np.array((210, 226, 255)) * 0.4).astype(np.uint8)
        px[wall] = np.array([(150, 154, 220), (176, 180, 236)], np.uint8)[(grid[wall] + (y[wall] - cy) / ry > -0.4).astype(int)]
        for _ in range(9):  # tiny roofs
            hx, hy = int(cx + (rng.random() - 0.5) * rx), int(cy + (rng.random() * 0.6 - 0.1) * ry)
            if d[hy, hx] < 0.7:
                px[hy:hy + 2, hx:hx + 4] = (244, 232, 214)
                px[hy - 2:hy, hx - 1:hx + 5] = (226, 92, 88)
    # the evening sky behind it all
    edge = TOP - 20 + 12 * np.sin(x / 70) + 9 * np.sin(x / 29 + 1) + mid * 14
    air = np.array([(58, 44, 128), (86, 60, 160), (134, 82, 184), (196, 112, 190), (248, 150, 170), (255, 200, 160)], np.uint8)
    top = y < edge
    px[top] = air[np.clip(np.floor(y / TOP * 6 + wide * 0.5 + grid - 0.4), 0, 5).astype(int)][top]
    for _ in range(90):
        sx, sy = rng.integers(3, W - 3), rng.integers(3, 78)
        px[sy, sx] = (255, 246, 214)
        if rng.random() < 0.12:
            px[sy, sx - 1:sx + 2] = px[sy - 1:sy + 2, sx] = (255, 255, 255)
    m = np.hypot(x - 220, y - 70)  # a big moon
    px[(m < 38) & top] = (255, 236, 196)
    px[(m < 38) & (np.hypot(x - 208, y - 60) > 34) & top] = (246, 206, 170)
    for ix, iy, r in ((420, 96, 40), (900, 84, 54), (1080, 120, 30)):  # islands far away
        on = (np.abs(x - ix) < r) & (y > iy) & (y < iy + (1 - ((x - ix) / r) ** 2) * r * 0.62 + fine * 5) & top
        px[on] = np.array([(110, 76, 160), (138, 96, 178)], np.uint8)[((x[on] - ix) / r + grid[on] < 0.3).astype(int)]
        cap = (np.abs(x - ix) < r + 2) & (y > iy - 5 - fine * 3) & (y <= iy + 2) & top
        px[cap] = (120, 190, 170)
    rim = (y >= edge) & (y < edge + 3)
    px[rim] = (255, 255, 255)
    Image.fromarray(px).quantize(128).save(f"world/{theme}/{name}.png")


def layout():
    solid = [[0, 0, W, TOP + 6]]
    for cx, cy, rx, ry in HOLES:
        for yy in range(cy - ry + 6, cy + ry - 6, 12):
            half = rx * math.sqrt(max(0, 1 - ((yy + 6 - cy) / ry) ** 2)) - 6
            if half > 8:
                solid.append([round(cx - half), yy, round(half * 2), 12])
    props = [["skyshrine", 950, 330, 180, 40, "skyshrine"], ["skynest", 270, 336, 70, 16, "skynest"], ["skygong", 600, 560, 78, 10, "skygong"], ["bench", 520, 680, 66, 10, "bench"], ["bench", 690, 680, 66, 10, "bench"]]
    props += [["skytree", px, py, 22, 10, ""] for px, py in ((180, 330), (130, 760), (1080, 420), (820, 400), (1100, 780), (450, 600), (752, 600))]
    props += [["skylamp", px, py, 12, 8, ""] for px, py in ((540, 790), (660, 790), (870, 420), (1030, 420), (690, 440))]
    from draw_isle import SPOTS
    props += [["buildsign", x, y, 96 if key != "bounce" else 60, 16, "isle_" + key] for key, (x, y) in SPOTS.items()]
    return {"w": W, "h": H, "title": "Dragon world", "props": props, "solid": solid, "start": [600, 760],
            "exits": [{"area": [568, H - 26, 64, 26], "dir": [0, 1], "to": "town", "at": [430, 640], "label": "Town"}]}


if __name__ == "__main__":
    import draw_world
    Art = draw_world.Art
    os.makedirs("dragon", exist_ok=True)
    pics = {}
    for kind in KINDS:
        for size, k in (("", 1), ("_s", 0.5)):
            pics[f"{kind}_head0{size}"], pics[f"{kind}_head1{size}"] = head(kind, False, k), head(kind, True, k)
            pics[f"{kind}_body{size}"], pics[f"{kind}_leg{size}"], pics[f"{kind}_tail{size}"] = body(kind, k), leg(kind, k), tail(kind, k)
            pics[f"{kind}_wing{size}"] = wing(kind, k)
    for size, k in (("", 1), ("_s", 0.62)):
        for i in range(3):
            pics[f"whale{i}{size}"] = starwhale(i, k)
    pics.update({"orb": orb(), "puff0": puff(150, 70, 1), "puff1": puff(110, 56, 2), "puff2": puff(200, 84, 3), "icon": icon(), "whale_icon": starwhale(0, .36)})
    for name, s in pics.items():
        im = s if isinstance(s, Image.Image) else Image.fromarray(s) if isinstance(s, np.ndarray) else s.finish()
        im.save(f"dragon/{name}.png")
        pics[name] = im
    if len(sys.argv) > 1:
        sheet = Image.new("RGB", (1000, 900), (60, 60, 110))
        x = y = tall = 0
        for im in [*pics.values(), *[f()[0].finish() for f in PLAIN]]:
            if x + im.width > sheet.width:
                x, y, tall = 0, y + tall + 4, 0
            sheet.paste(im, (x, y), im)
            x, tall = x + im.width + 4, max(tall, im.height)
        sheet.save(sys.argv[1])
