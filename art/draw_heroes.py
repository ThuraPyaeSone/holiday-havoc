"""Detailed 144x144 heroes and their weapons. All designs are original.
Run: python draw_heroes.py"""
import math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
import draw_pip as dp
import draw_animals  # adds its colours to the shared palette
from draw_pip import OUT, RAMP, S, both

N = dp.N = 144
dp.PAD = 0
OX, OY = 24, 16  # room around the hero for big weapons


def ell(x, y, rx, ry):
    return dp.ell(x + OX, y + OY, rx, ry)


def poly(points):
    return dp.poly([(x + OX, y + OY) for x, y in points])


class Sprite(dp.Sprite):
    """Same drawing as Pip's, but each part only works on its own small area."""
    def part(self, ramp, draw, depth=6, line=True):
        big = Image.new("L", (N * S, N * S))
        draw(ImageDraw.Draw(big))
        box = big.getbbox()
        if not box:
            return
        x0, y0 = (max(0, v // S - 3) for v in box[:2])
        x1, y1 = (min(N, v // S + 4) for v in box[2:])
        self.shade(self.px[y0:y1, x0:x1], np.array(big)[y0 * S:y1 * S, x0 * S:x1 * S] > 0, ramp, depth, line)

    def dots(self, color, points):
        super().dots(color, [(x + OX, y + OY) for x, y in points])

WHITE = (255, 255, 255)
CONFETTI = [(255, 94, 120), (255, 214, 74), (92, 206, 196), WHITE, (178, 118, 212)]
RAMP.update({
    "wood": [(102, 56, 58), (148, 88, 66), (194, 130, 80), (232, 180, 114)],
    "glass": [(70, 146, 176), (116, 200, 212), (176, 236, 232), (240, 255, 252)],
})


class At:
    """Places a weapon: x, y is the grip, and it points along the angle."""
    def __init__(self, x, y, angle=0, k=1.0):
        self.x, self.y, self.k = x, y, k
        self.c, self.s = math.cos(math.radians(angle)), math.sin(math.radians(angle))

    def at(self, x, y):
        x, y = x * self.k, y * self.k
        return self.x + x * self.c - y * self.s, self.y + x * self.s + y * self.c

    def p(self, *pts):
        return poly([self.at(x, y) for x, y in pts])

    def box(self, x0, y0, x1, y1):
        return self.p((x0, y0), (x1, y0), (x1, y1), (x0, y1))

    def e(self, x, y, rx, ry):
        return self.p(*[(x + rx * math.cos(a / 16 * math.pi), y + ry * math.sin(a / 16 * math.pi)) for a in range(32)])

    def dots(self, s, color, *pts):
        s.dots(color, [tuple(int(round(v)) for v in self.at(x, y)) for x, y in pts])


def line(s, color, x0, y0, x1, y1, gap=1):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    s.dots(color, [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(0, int(n) + 1, gap)])


# ---------- weapons ----------
def blaster(s, t):
    s.part("wood", t.p((-3, 4), (4, 4), (2, 16), (-4, 15)), 4)
    s.part("tube", both(t.e(-11, 0, 8, 9), t.box(-11, -9, 0, 9)), 8)
    s.part("gold", t.box(-13, -9.5, -9, 9.5), 6)
    s.part("tube", t.box(-2, -7, 24, 7), 7)
    s.part("gold", t.box(13, -7.5, 17, 7.5), 6)
    s.part("tube", t.p((23, -7), (36, -13), (36, 13), (23, 7)), 9)
    s.part("trim", t.e(36, 0, 4, 13.5), 4)
    s.part("hole", t.e(36.6, 0, 2.2, 10.5), 3, False)
    s.part("gold", t.box(18, -10, 27, -6), 3)
    s.part("glass", t.e(22.5, -14, 7, 6), 6)
    for i, p in enumerate([(19, -13), (22, -11), (25, -13), (21, -16), (25, -10), (18, -11), (23, -14)]):
        t.dots(s, CONFETTI[i % 5], p, (p[0] + 1, p[1]))
    s.part("trim", t.e(6, 1, 3.6, 3.6), 5)
    t.dots(s, (206, 52, 70), (6, 1), (7, 0))


def umbrella(s, t):
    s.part("wood", t.box(-20, -1.6, 14, 1.6), 2)
    s.part("wood", both(t.e(-21, 4, 4.5, 6)), 3)
    s.part("teal", t.p((6, -5), (12, -10), (26, -7), (42, 0), (26, 7), (12, 10), (6, 5)), 8)
    s.part("trim", t.p((10, -2.5), (40, -0.5), (40, 0.5), (10, 2.5)), 3, False)
    s.part("gold", t.box(24, -7.6, 28, 7.6), 6)
    s.part("steel", t.p((40, -3), (53, 0), (40, 3)), 3)


def steamer(s, t):
    s.part("wood", t.box(-28, -2, 26, 2), 3)
    s.part("gold", both(t.e(-28, 0, 3.5, 3.5), t.box(-6, -2.6, -3, 2.6), t.box(6, -2.6, 9, 2.6)), 3)
    s.part("teal", both(t.p((20, 2), (22, 5), (4, 13), (8, 7)), t.p((20, -2), (22, -5), (6, -12), (10, -6))), 3)
    s.part("cream", both(t.e(44, 0, 6.5, 10), t.e(50, 0, 3, 3)), 6)
    for y in (-4, 0, 4):
        t.dots(s, RAMP["cream"][0], (46, y), (47, y), (48, y * 0.7))
    s.part("wood", t.box(33, -13.5, 43, 13.5), 7)
    s.part("gold", both(t.box(33, -14, 35, 14), t.box(41, -14, 43.5, 14)), 4)
    s.part("wood", t.box(24, -12.5, 33, 12.5), 7)
    s.part("gold", t.box(23, -13, 25.5, 13), 4)
    s.part("red", t.e(29, 0, 3, 3), 3)


def chopsticks(s, t):
    for a in (-0.32, 0.32):
        q = lambda x, y: (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a))
        s.part("red", t.p(*[q(*v) for v in ((-18, -2.6), (16, -2), (16, 2), (-18, 2.6))]), 3)
        s.part("gold", t.p(*[q(*v) for v in ((-10, -2.8), (-6, -2.8), (-6, 2.8), (-10, 2.8))]), 3)
        s.part("steel", t.p(*[q(*v) for v in ((15, -3.4), (38, 0), (15, 3.4))]), 3)


def rolling_pin(s, t):
    s.part("wood", t.box(-20, -2.4, 24, 2.4), 3)
    s.part("red", t.box(-18, -2.8, -4, 2.8), 3)
    for x in (-15, -11, -7):
        t.dots(s, RAMP["red"][0], (x, -2), (x, -1), (x + 1, 0), (x + 1, 1), (x + 2, 2))
    s.part("red", both(t.e(31, -23, 5, 5.5), t.e(31, 23, 5, 5.5)), 4)
    s.part("wood", t.box(21, -19, 41, 19), 11)
    s.part("steel", both(t.box(20, -16, 42, -11), t.box(20, 11, 42, 16)), 7)
    s.part("gold", t.e(31, 0, 5.5, 5.5), 5)
    for y in (-14, 14):
        t.dots(s, OUT, (24, y), (31, y), (38, y))


def ladle(s, t):
    s.part("steel", t.box(-20, -2, 26, 2), 3)
    s.part("red", t.box(-22, -3, -6, 3), 3)
    for a in range(-3, 4):
        r = a * 0.62
        s.part("gold", t.p(*[(34 + math.cos(r + d) * m, math.sin(r + d) * m) for d, m in ((-0.22, 9), (0, 18), (0.22, 9))]), 3)
    s.part("steel", t.e(34, 0, 12, 12), 9)
    s.part("steel", t.e(34, 0, 7, 7), 4)


def clock_spear(s, t):
    s.part("wood", t.box(-24, -1.8, 26, 1.8), 3)
    s.part("gold", both(t.p((-31, 0), (-24, -3.5), (-22, 0), (-24, 3.5)), t.box(-5, -2.6, -2, 2.6), t.box(6, -2.6, 9, 2.6)), 3)
    s.part("gold", both(t.p((22, -3), (26, -14), (31, -12), (29, -3)), t.p((22, 3), (26, 14), (31, 12), (29, 3))), 4)
    s.part("steel", t.p((32, -4), (38, -7.5), (58, 0), (38, 7.5), (32, 4)), 7)
    line(s, RAMP["steel"][0], *t.at(36, 0), *t.at(52, 0))
    s.part("gold", t.e(28, 0, 7.5, 7.5), 5)
    s.part("glass", t.e(28, 0, 4, 4), 4)


def gear(s, t):
    pts = []
    for i in range(10):
        for d, r in ((-0.2, 15), (-0.13, 21), (0.13, 21), (0.2, 15)):
            a = i / 10 * math.tau + d
            pts.append((12 + math.cos(a) * r, math.sin(a) * r))
    s.part("gold", t.p(*pts), 9)
    s.part("steel", t.e(12, 0, 10, 10), 5)
    s.part("red", t.e(12, 0, 5, 5), 4)
    for i in range(6):
        t.dots(s, OUT, (12 + math.cos(i * math.pi / 3) * 7.5, math.sin(i * math.pi / 3) * 7.5))


WEAPONS = [("Confetti blaster", blaster, 0), ("Brolly lance", umbrella, -45), ("Steamer staff", steamer, -45), ("Chopstick blades", chopsticks, -45),
           ("Rolling pin hammer", rolling_pin, -45), ("Ladle mace", ladle, -45), ("Clock spear", clock_spear, -45), ("Gear thrower", gear, 0)]


# ---------- faces ----------
def eyes(s, xs, y, shut=False, sleepy=False, iris=(92, 62, 150)):
    glow = tuple(min(255, c + 70) for c in iris)
    for x in xs:
        if shut:
            s.dots(OUT, [(x, y + 5), (x + 1, y + 6), (x + 2, y + 6), (x + 3, y + 6), (x + 4, y + 5)])
            continue
        top = y + 3 if sleepy else y
        s.dots(OUT, [(x + i, j) for j in range(top, y + 9) for i in range(5) if not (i in (0, 4) and j in (y, y + 8))])
        s.dots(iris, [(x + i, j) for j in range(y + 5, y + 8) for i in range(1, 4)])
        s.dots(glow, [(x + 2, y + 7), (x + 3, y + 7), (x + 3, y + 6)])
        s.dots(WHITE, [(x + 1, top + 1), (x + 2, top + 1), (x + 1, top + 2), (x + 2, top + 2), (x + 1, y + 6)])
        s.dots(OUT, [(x - 1, top + 1), (x + 5, top + 1)] + ([(x + i, top) for i in range(-1, 6)] if sleepy else []))


def blush(s, xs, y):
    s.dots((244, 112, 122), [(x + i, y + j) for x in xs for i in range(5) for j in range(3) if not (i in (0, 4) and j != 1)])


def smile(s, x, y, wide=False):
    s.dots(OUT, [(x - 3, y), (x - 2, y + 1), (x - 1, y + 1), (x, y), (x + 1, y + 1), (x + 2, y + 1), (x + 3, y)])
    if wide:
        s.dots((206, 68, 88), [(x + i, y + j) for j, w in ((2, 1), (3, 1), (4, 0)) for i in range(-w, w + 1)])


# ---------- heroes ----------
def pip(b=0, shut=False, act=0):
    s = Sprite()
    # confetti backpack
    s.part("tube", both(ell(20, 76 + b, 8, 13)), 7)
    s.part("gold", both(poly([(12, 70 + b), (28, 70 + b), (28, 73 + b), (12, 73 + b)]), ell(20, 63 + b, 5, 3)), 3)
    s.part("glass", ell(18, 80 + b, 4, 5), 4)
    # boots
    for x in (37, 57):
        s.part("boot", both(ell(x + 2, 101, 8.5, 5.5), poly([(x - 5, 90), (x + 5, 90), (x + 6, 100), (x - 5, 100)])), 6)
        s.part("trim", poly([(x - 6, 89), (x + 6, 89), (x + 6, 93), (x - 6, 93)]), 3)
        s.dots(RAMP["gold"][2], [(x + 5, 97), (x + 6, 97), (x + 5, 98), (x + 6, 98)])
        line(s, RAMP["boot"][0], x - 4, 104, x + 9, 104)
    # raincoat
    s.part("coat", poly([(37, 68 + b), (58, 68 + b), (69, 91 + b), (65, 96 + b), (47, 98 + b), (31, 96 + b), (26, 91 + b)]), 10)
    s.part("trim", poly([(27, 89 + b), (68, 89 + b), (69, 92 + b), (48, 95 + b), (26, 92 + b)]), 4, False)
    s.part("wood", poly([(31, 79 + b), (64, 79 + b), (66, 84 + b), (29, 84 + b)]), 4)
    s.part("gold", poly([(45, 78 + b), (52, 78 + b), (52, 85 + b), (45, 85 + b)]), 3)
    # duck hood
    s.part("coat", both(ell(40, 25 + b, 4, 6.5), ell(47, 22 + b, 4, 7.5), ell(54, 25 + b, 3.4, 5.5)), 4)
    s.part("coat", ell(49, 50 + b, 29, 26), 19)
    for i in range(9):
        a = 2.3 + i * 0.21
        s.dots(RAMP["coat"][0], [(round(49 + 25.5 * math.cos(a)), round(50 + b + 22.5 * math.sin(a)))])
    s.part("skin", ell(56, 57 + b, 19, 15.5), 6)
    s.part("hair", poly([(37, 55 + b), (39, 44 + b), (49, 40 + b), (63, 40 + b), (73, 46 + b), (76, 56 + b), (71, 49 + b), (66, 53 + b), (61, 46 + b), (55, 54 + b), (49, 47 + b), (43, 57 + b), (41, 52 + b)]), 5)
    s.part("bill", both(ell(59, 37 + b, 20, 5), ell(73, 36 + b, 8, 4.5)), 5)
    line(s, RAMP["bill"][0], 44, 39 + b, 77, 39 + b)
    # goggles on the hood
    s.part("wood", poly([(24, 38 + b), (44, 25 + b), (72, 27 + b), (72, 30 + b), (45, 29 + b), (25, 42 + b)]), 3)
    for x, y in ((45, 28), (62, 27)):
        s.part("gold", ell(x, y + b, 7.5, 6.5), 4)
        s.part("glass", ell(x, y + b, 5, 4.2), 5)
        s.dots(WHITE, [(x - 2, y - 2 + b), (x - 1, y - 2 + b), (x - 2, y - 1 + b)])
    eyes(s, (47, 63), 54 + b, shut, iris=(40, 118, 150))
    blush(s, (40, 68), 64 + b)
    smile(s, 58, 65 + b, act)
    s.dots(RAMP["skin"][0], [(44, 61 + b), (46, 62 + b), (68, 61 + b), (70, 62 + b)])  # freckles
    s.part("red", both(ell(48, 74 + b, 16, 3.5), poly([(36, 73 + b), (30, 86 + b), (25, 80 + b)])), 4)
    t = At(57 - act * 3, 86 + b, -2 - act * 3)
    blaster(s, t)
    s.part("coat", both(ell(38, 79 + b, 7, 6.5), ell(46 - act, 83 + b, 6, 5)), 6)
    s.part("skin", ell(54 - act * 2, 86 + b, 4.5, 4.2), 4)
    for i in range(16 * bool(act)):
        x, y = t.at(41 + (i * 7) % 13 + act * 2, -17 + i * 2.2)
        s.dots(CONFETTI[i % 5], [(int(x), int(y)), (int(x) + 1, int(y)), (int(x), int(y) + 1)])
    return s.finish()


def mochi(b=0, shut=False, act=0):
    s = Sprite()
    # two tails
    for dx, dy in ((0, 0), (10, 13)):
        s.part("berry", both(ell(17 + dx, 74 + dy - b, 12, 15), ell(26 + dx, 86, 12, 9)), 11)
        s.part("cream", both(ell(12 + dx, 63 + dy - b, 7, 7.5), poly([(6 + dx, 61 + dy - b), (11 + dx, 48 + dy - b), (19 + dx, 62 + dy - b)])), 6, False)
    staff = At(97 + act, 77 + b, -90 + act * 3, 0.92)
    steamer(s, staff)
    for x in (41, 62):
        s.part("berry", ell(x, 102, 7.5, 4.6), 5)
    # robe
    s.part("teal", poly([(38, 70 + b), (65, 70 + b), (74, 97 + b), (64, 101 + b), (40, 101 + b), (30, 97 + b)]), 11)
    s.part("gold", poly([(30, 95 + b), (74, 95 + b), (74, 98 + b), (52, 102 + b), (30, 98 + b)]), 3, False)
    s.part("cream", poly([(45, 70 + b), (60, 70 + b), (53, 82 + b)]), 4)
    s.part("red", poly([(34, 82 + b), (70, 82 + b), (71, 89 + b), (33, 89 + b)]), 5)
    s.part("gold", ell(53, 85 + b, 4, 4), 4)
    s.dots(RAMP["teal"][3], [(40, 92 + b), (41, 91 + b), (42, 92 + b), (41, 93 + b), (61, 92 + b), (62, 91 + b), (63, 92 + b), (62, 93 + b)])
    # head
    for ear, inner in (([(24, 46), (22, 17), (46, 32)], [(28, 38), (27, 25), (39, 33)]), ([(58, 32), (80, 17), (82, 46)], [(65, 33), (76, 25), (77, 38)])):
        s.part("berry", poly([(x, y + b) for x, y in ear]), 7)
        s.part("cream", poly([(x, y + b) for x, y in inner]), 4, False)
    s.part("berry", ell(53, 52 + b, 31, 24), 18)
    s.part("cream", both(ell(41, 63 + b, 13, 10), ell(68, 63 + b, 12.5, 10), ell(55, 66 + b, 13, 8)), 7, False)
    s.part("cream", both(ell(46, 45 + b, 3, 2), ell(65, 45 + b, 3, 2)), 2, False)
    for i in range(5):  # flower
        a = i / 5 * math.tau - 1.57
        s.part("trim", ell(32 + 4.4 * math.cos(a), 34 + b + 4.4 * math.sin(a), 3.3, 3.3), 3)
    s.part("gold", ell(32, 34 + b, 2.4, 2.4), 2)
    s.part("gold", both(ell(83, 48 + b, 2.6, 2.6), ell(83, 53 + b, 2, 3)), 2)
    eyes(s, (41, 63), 49 + b, shut, sleepy=not act, iris=(168, 76, 60))
    s.dots(OUT, [(x, 60 + b) for x in range(53, 58)] + [(54, 61 + b), (55, 61 + b), (56, 61 + b), (55, 62 + b)])
    smile(s, 55, 63 + b, act)
    blush(s, (33, 71), 62 + b)
    # sleeves
    s.part("teal", both(ell(38, 78 + b, 6, 6), poly([(33, 77 + b), (43, 78 + b), (40, 92 + b), (28, 90 + b)])), 6)
    s.part("teal", poly([(63, 73 + b), (92, 71 + b), (94, 85 + b), (84, 90 + b), (69, 86 + b)]), 6)
    s.part("berry", ell(97 + act, 78 + b, 4.6, 4.4), 4)
    if act:
        for x, y in ((95, 11 + act), (111, 21 - act)):
            s.part("cream", both(ell(x, y, 6, 4.8), ell(x, y - 4, 2, 2)), 5)
            s.dots(RAMP["cream"][0], [(x - 2, y - 2), (x, y - 3), (x + 2, y - 2)])
            line(s, RAMP["gold"][2], x - 11, y - 1, x - 8, y - 1)
    return s.finish()


def boulder(b=0, shut=False, act=0):
    s = Sprite()
    # cape
    s.part("red", poly([(28, 66 + b), (60, 66 + b), (56, 98), (40, 101), (28, 97), (18, 101), (12, 94)]), 9)
    pin = At(9, 82 + b, -99 - act * 5, 0.8)
    rolling_pin(s, pin)
    for x in (35, 62):
        s.part("stone", both(ell(x, 98, 10, 8.5)), 7)
        s.part("steel", poly([(x - 9, 90), (x + 9, 90), (x + 10, 96), (x - 10, 96)]), 4)
        s.dots(RAMP["cream"][2], [(x + d, y) for d in (-5, -4, 1, 2, 6, 7) for y in (103, 104)])
    s.part("stone", ell(48, 83 + b, 25, 17), 15)
    # breastplate and belt
    s.part("steel", poly([(30, 70 + b), (66, 70 + b), (70, 84 + b), (50, 91 + b), (28, 84 + b)]), 8)
    line(s, RAMP["steel"][0], 49, 72 + b, 49, 88 + b)
    s.part("wood", poly([(25, 87 + b), (72, 87 + b), (71, 93 + b), (26, 93 + b)]), 4)
    s.part("gold", ell(49, 90 + b, 5, 5), 4)
    # head
    for x in (26, 60):
        s.part("stone", ell(x, 33 + b, 7, 9), 5)
        s.part("berry", ell(x + 1, 34 + b, 3.4, 5), 4, False)
    s.part("stone", both(ell(45, 51 + b, 29, 22), ell(62, 59 + b, 20, 15)), 17)
    # saucepan helmet
    s.part("steel", poly([(6, 29 + b), (28, 32 + b), (28, 36 + b), (6, 33 + b)]), 3)
    s.part("red", poly([(2, 27 + b), (14, 28.500 + b), (14, 35 + b), (2, 33 + b)]), 4)
    s.part("steel", poly([(26, 19 + b), (58, 19 + b), (62, 38 + b), (43, 41 + b), (23, 38 + b)]), 9)
    s.part("steel", poly([(21, 35 + b), (43, 38 + b), (64, 35 + b), (64, 40 + b), (43, 43 + b), (21, 40 + b)]), 3)
    s.dots(OUT, [(x, y + b) for x, y in ((28, 38), (36, 39), (50, 39), (58, 38))])
    s.part("gold", ell(43, 30 + b, 4, 4), 4)
    # horns
    s.part("cream", poly([(66, 48 + b), (76, 21 + b), (84, 50 + b), (76, 53 + b)]), 6)
    s.part("gold", poly([(68, 41 + b), (81, 41 + b), (82, 45 + b), (67, 45 + b)]), 3)
    s.dots(RAMP["cream"][0], [(74, 34 + b), (75, 35 + b), (76, 35 + b), (77, 34 + b)])
    eyes(s, (38, 58), 47 + b, shut, iris=(46, 108, 96))
    line(s, OUT, 36, 44 + b - act, 42, 45 + b + act)
    line(s, OUT, 58, 45 + b + act, 64, 44 + b - act)
    blush(s, (30, 63), 59 + b)
    s.dots(RAMP["stone"][0], [(76, 58 + b), (77, 58 + b), (76, 59 + b), (77, 59 + b)])
    smile(s, 52, 62 + b, act)
    line(s, WHITE, 64, 66 + b, 64, 68 + b)
    # shoulder, arm, shield
    s.part("stone", both(ell(23, 80 + b, 8, 6.5), ell(10, 82 + b, 6, 5.5)), 6)
    s.part("steel", ell(29, 73 + b, 9, 7), 7)
    s.dots(OUT, [(25, 74 + b), (29, 72 + b), (33, 74 + b)])
    x, y = 79 + act * 3, 83 + b - act
    s.part("steel", ell(x, y, 19, 20.5), 9)
    s.part("red", ell(x, y, 14.5, 16), 8)
    s.part("steel", poly([(x - 2.5, y - 16), (x + 2.5, y - 16), (x + 2.5, y + 16), (x - 2.5, y + 16)]), 3)
    s.part("steel", poly([(x - 14.5, y - 2.5), (x + 14.5, y - 2.5), (x + 14.5, y + 2.5), (x - 14.5, y + 2.5)]), 3)
    s.part("gold", ell(x, y, 6.5, 7), 6)
    for i in range(8):
        a = i / 8 * math.tau + 0.39
        s.dots(OUT, [(round(x + 17 * math.cos(a)), round(y + 18.500 * math.sin(a)))])
    return s.finish()


def tock(b=0, shut=False, act=0):
    s = Sprite()
    # wind-up key
    k = [0, 2.6, -1][act]
    s.part("gold", both(poly([(8, 73 + b), (28, 73 + b), (28, 78 + b), (8, 78 + b)]), ell(10, 66 + b, 6.5 - k, 8), ell(10, 85 + b, 6.5 - k, 8)), 4)
    if k < 2:
        s.part("hole", both(ell(10, 65 + b, 2, 3.4), ell(10, 86 + b, 2, 3.4)), 2, False)
    t = At(90, 78 + b - act * 4, -88 + act * 3, 0.9)
    clock_spear(s, t)
    for x in (39, 62):
        s.part("bill", ell(x, 102, 10.5, 4.6), 4)
        s.dots(RAMP["bill"][0], [(x - 3, 104), (x - 3, 105), (x + 3, 104), (x + 3, 105)])
    s.part("navy", ell(50, 81 + b, 26, 20), 17)
    s.part("cream", ell(54, 85 + b, 18, 15), 9, False)
    # waistcoat
    s.part("red", poly([(30, 70 + b), (48, 70 + b), (54, 84 + b), (50, 100 + b), (34, 96 + b), (26, 84 + b)]), 7)
    s.part("red", poly([(75, 70 + b), (62, 70 + b), (57, 84 + b), (62, 99 + b), (71, 94 + b), (76, 84 + b)]), 7)
    line(s, RAMP["gold"][2], 47, 71 + b, 53, 84 + b)
    line(s, RAMP["gold"][2], 53, 84 + b, 49, 99 + b)
    line(s, RAMP["gold"][2], 63, 71 + b, 58, 84 + b)
    line(s, RAMP["gold"][2], 58, 84 + b, 62, 97 + b)
    # head
    s.part("navy", ell(51, 50 + b, 29, 25), 18)
    s.part("cream", both(ell(43, 54 + b, 13.5, 14), ell(65, 54 + b, 12.5, 14), ell(54, 63 + b, 19, 10)), 7, False)
    # top hat with a gear
    s.part("navy", ell(45, 30 + b, 25, 5.5), 4)
    s.part("navy", poly([(30, 5 + b), (59, 4 + b), (58, 28 + b), (45, 31 + b), (32, 29 + b)]), 10)
    s.part("red", poly([(31, 21 + b), (58, 20 + b), (58, 27 + b), (45, 30 + b), (32, 28 + b)]), 4)
    gear(s, At(48, 22 + b, 12 * act, 0.36))
    s.part("trim", poly([(57, 24 + b), (69, 7 + b), (72, 12 + b), (62, 26 + b)]), 4)
    eyes(s, (42, 62), 49 + b, shut, iris=(56, 96, 190))
    # monocle
    for r, color in ((8.6, OUT), (7.6, RAMP["gold"][2])):
        s.dots(color, [(round(64 + r * math.cos(i / 32 * math.pi)), round(53 + b + r * math.sin(i / 32 * math.pi))) for i in range(64)])
    line(s, RAMP["gold"][1], 71, 57 + b, 74, 70 + b, 2)
    blush(s, (34, 70), 62 + b)
    s.part("bill", poly([(48, 60 + b), (61, 60 + b), (55, 69 + b + act)]), 4)
    line(s, RAMP["bill"][0], 50, 63 + b, 59, 63 + b)
    s.part("gold", both(poly([(54, 73 + b), (44, 68 + b), (44, 78 + b)]), poly([(54, 73 + b), (64, 68 + b), (64, 78 + b)]), ell(54, 73 + b, 3, 3)), 4)
    # pocket watch
    s.part("gold", both(ell(55, 89 + b, 8, 8), ell(55, 80 + b, 2.4, 2.4)), 5)
    s.part("trim", ell(55, 89 + b, 5.6, 5.6), 9, False)
    s.dots(OUT, [(55, y + b) for y in (85, 86, 87, 88, 89)] + ([(56, 89 + b), (57, 89 + b), (58, 89 + b)] if not act else [(54, 90 + b), (53, 91 + b), (52, 92 + b)]))
    # wings
    s.part("navy", poly([(24, 72 + b), (32, 70 + b), (30, 91 + b), (22, 95 + b), (18, 90 + b)]), 6)
    h = act * 4
    s.part("navy", poly([(70, 72 + b), (78, 70 + b), (90, 73 + b - h), (91, 81 + b - h), (78, 84 + b)]), 6)
    if act:
        for x, y in ((99, 60), (80, 12 + act * 2), (100, 88 - act * 2)):
            s.dots((255, 94, 120), [(x + i, y + j) for j, r in enumerate(("0110110", "1111111", "1111111", "0111110", "0011100", "0001000")) for i, c in enumerate(r) if c == "1"])
            s.dots((255, 196, 200), [(x + 1, y + 1), (x + 2, y + 1), (x + 1, y + 2)])
    return s.finish()


HEROES = {"pip": pip, "mochi": mochi, "boulder": boulder, "tock": tock}
FRAMES = [(0,), (1,), (1, True), (0, False, 1), (1, False, 2)]


def render(job):
    name, frame = job
    return HEROES[name](*FRAMES[frame])


if __name__ == "__main__":
    BG = (142, 208, 196)
    with Pool(4) as pool:
        done = pool.map(render, [(name, k) for name in HEROES for k in range(5)], 1)
    loops = []
    for h, name in enumerate(HEROES):
        f = done[h * 5:h * 5 + 5]
        sheet = Image.new("RGBA", (N * len(f), N))
        for i, frame in enumerate(f):
            sheet.paste(frame, (i * N, 0))
        sheet.save(name + "-hero-sheet.png")
        loops.append(f)

    icons = []
    for name, draw, angle in WEAPONS:
        s = Sprite()
        draw(s, At(46 if draw in (blaster, gear) else 44, 58 if angle == 0 else 66, angle, 1))
        icon = s.finish()
        icon.save("weapon-" + name.lower().replace(" ", "-") + ".png")
        icons.append(icon)

    def grid(images, cols, zoom):
        rows = math.ceil(len(images) / cols)
        v = Image.new("RGB", (cols * N, rows * N), BG)
        for i, im in enumerate(images):
            v.paste(im, (i % cols * N, i // cols * N), im)
        return v.resize((v.width * zoom, v.height * zoom), 0)

    grid([f[0] for f in loops], 2, 4).save("heroes-preview.png")
    grid(icons, 4, 3).save("weapons-preview.png")
    gif = [grid([f[k] for f in loops], 2, 3) for k in (0, 0, 1, 1, 0, 0, 1, 2, 0, 0, 3, 4, 3, 4)]
    gif[0].save("heroes-preview.gif", save_all=True, append_images=gif[1:], duration=170, loop=0)
