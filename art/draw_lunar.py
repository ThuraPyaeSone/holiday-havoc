"""The Chinese New Year theme: blossom trees, lanterns, a golden goat (2027 is its
year), stone paths and petals. draw_world.py uses this for the "lunar" theme.
All designs are original."""
import math
import numpy as np
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly

Art = None  # draw_world.py fills this in
RAMP["blossom"] = [(190, 74, 118), (236, 118, 152), (255, 168, 190), (255, 218, 226)]


def box(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def lantern(s, x, y, r=7):
    """A round red lantern with gold caps and a tassel. y is its middle."""
    s.part("gold", box(x - 0.8, y + r, x + 0.8, y + r * 1.9), 1)
    s.part("red", ell(x, y, r, r * 0.86), 5)
    s.dots(RAMP["red"][0], [(x + d, y + j) for d in (-round(r * 0.45), round(r * 0.4)) for j in range(-round(r * 0.5), round(r * 0.5) + 1)])
    s.part("gold", both(box(x - r * 0.45, y - r - 1, x + r * 0.45, y - r * 0.7), box(x - r * 0.45, y + r * 0.7, x + r * 0.45, y + r + 1)), 1)


def tree():  # in full blossom, with a lantern on a branch
    s = Art(90, 110)
    s.part("wood", poly([(40, 68), (50, 68), (55, 103), (35, 103)]), 6)
    s.part("wood", both(poly([(44, 74), (22, 56), (26, 53), (47, 66)]), poly([(47, 74), (68, 56), (64, 53), (45, 66)])), 3)
    s.part("blossom", both(ell(45, 32, 27, 24), ell(23, 53, 20, 17), ell(67, 53, 20, 17), ell(45, 58, 22, 16)), 20)
    rng = np.random.default_rng(5)
    for _ in range(26):  # single flowers
        a, k = rng.random() * 6.283, rng.random() ** 0.5
        x, y = int(45 + math.cos(a) * 36 * k), int(43 + math.sin(a) * 28 * k)
        if s.px[y, x, 3] and s.px[y - 3, x, 3] and s.px[y + 3, x, 3] and s.px[y, x - 3, 3] and s.px[y, min(89, x + 3), 3]:
            s.dots((255, 240, 244), [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)])
            s.dots((255, 209, 92), [(x, y)])
    s.dots(OUT, [(66, y) for y in range(66, 74)])
    lantern(s, 66, 80, 7)
    return s, (45, 102)


def bush():  # with little oranges
    s = Art(60, 44)
    s.part("leaf", both(ell(18, 27, 14, 12), ell(42, 27, 14, 12), ell(30, 20, 16, 14)), 12)
    for x, y in ((16, 24), (30, 14), (44, 26), (26, 30), (38, 18)):
        s.part("bill", ell(x, y, 3, 3), 2)
    return s, (30, 38)


def lamp_post():
    s = Art(40, 90)
    s.part("red", both(box(17, 30, 23, 82), box(11, 78, 29, 84)), 4)
    s.part("gold", both(box(16, 62, 24, 65), box(16, 74, 24, 77)), 1)
    s.part("red", ell(20, 21, 13, 11), 8)
    for d in (-6, 0, 6):
        s.dots(RAMP["gold"][1], [(20 + d, y) for y in range(13 + abs(d) // 3, 30 - abs(d) // 3)])
    s.part("gold", both(box(13, 7, 27, 11), box(13, 31, 27, 35)), 2)
    s.part("dark", poly([(9, 8), (20, 1), (31, 8)]), 2)
    return s, (20, 84)


def centre():  # a golden goat under a festive gateway
    s = Art(170, 176)
    s.part("stone", ell(85, 156, 64, 15), 7)
    s.part("red", both(box(16, 62, 26, 156), box(144, 62, 154, 156)), 5)
    s.part("gold", both(box(14, 146, 28, 158), box(142, 146, 156, 158), box(14, 84, 28, 88), box(142, 84, 156, 88)), 3)
    s.part("red", box(10, 56, 160, 68), 4)
    s.dots(RAMP["gold"][2], [(x + i, 61 + j) for x in range(22, 150, 12) for i in range(4) for j in range(2)])
    for x0, x1, y in ((2, 168, 54), (36, 134, 30)):  # two curved roofs
        mid = (x0 + x1) / 2
        s.part("teal", poly([(x0, y - 10), (x0 + 10, y - 7), (mid - (x1 - x0) * 0.28, y - 18), (mid + (x1 - x0) * 0.28, y - 18), (x1 - 10, y - 7), (x1, y - 10), (x1 - 5, y + 3), (x0 + 5, y + 3)]), 7)
        s.part("gold", both(box(x0 + 6, y, x1 - 6, y + 4), ell(x0 + 2, y - 9, 3, 3), ell(x1 - 2, y - 9, 3, 3)), 2)
        for x in range(int(x0) + 14, int(x1) - 10, 8):
            s.dots(RAMP["teal"][0], [(x, k) for k in range(y - 7, y)])
    s.part("gold", ell(85, 9, 5, 5), 3)
    s.part("red", box(66, 33, 104, 47), 3)
    s.part("gold", both(ell(76, 40, 4, 4), ell(85, 40, 4, 4), ell(94, 40, 4, 4)), 2)
    for x in (37, 134):
        s.dots(OUT, [(x, y) for y in range(68, 78)])
        lantern(s, x, 88, 9)
    # the stand and the goat
    s.part("red", both(ell(85, 146, 32, 10), box(53, 134, 117, 147), ell(85, 134, 32, 10)), 7)
    s.part("gold", ell(85, 133, 27, 7), 3)
    s.part("gold", both(box(66, 112, 72, 132), box(77, 113, 82, 134), box(93, 113, 98, 134), box(102, 112, 107, 132)), 3)
    s.part("gold", both(ell(86, 106, 24, 13), ell(74, 101, 10, 9), ell(88, 97, 11, 8), ell(101, 102, 9, 9)), 8)
    s.part("gold", ell(64, 100, 5, 4), 2)
    s.part("gold", both(poly([(96, 104), (98, 80), (112, 80), (110, 106)]), ell(107, 80, 10, 8), ell(114, 84, 6, 5)), 6)
    s.part("gold", poly([(109, 90), (117, 89), (112, 99)]), 2)
    s.part("cream", both(poly([(101, 75), (94, 64), (86, 66), (84, 73), (89, 70), (95, 78)]), poly([(108, 74), (104, 62), (96, 58), (92, 62), (99, 65), (102, 75)])), 3)
    s.part("gold", ell(97, 81, 5, 3), 2)
    s.dots(OUT, [(109, 78), (110, 78), (109, 79), (110, 79), (117, 84)])
    s.part("red", box(97, 91, 111, 96), 2)
    s.part("gold", ell(104, 98, 3, 3), 1)
    return s, (85, 166)


def plant():  # a lucky orange tree
    s = Art(56, 90)
    s.part("red", poly([(15, 64), (41, 64), (37, 86), (19, 86)]), 5)
    s.part("gold", both(box(13, 62, 43, 67), ell(28, 76, 5, 5)), 2)
    s.part("wood", box(26, 48, 30, 64), 2)
    s.part("leaf", both(ell(28, 26, 17, 18), ell(17, 40, 12, 11), ell(39, 40, 12, 11)), 12)
    for x, y in ((28, 14), (19, 25), (36, 24), (28, 35), (13, 41), (42, 41), (24, 47), (35, 47)):
        s.part("bill", ell(x, y, 3.6, 3.6), 2)
    return s, (28, 85)


def nian(step):  # a small Nian: loud, shaggy, and not really dangerous
    s = Art(48, 48)
    k = 2 if step == "1" else 0
    s.part("red", both(ell(8, 31 + k, 5, 5), ell(5, 26 + k, 4, 4)), 2)
    s.part("teal", both(ell(16, 41, 5, 4), ell(33, 41 - k / 2, 5, 4)), 2)
    s.part("red", ell(24, 34 + k / 2, 14, 9), 5)
    s.part("gold", both(*[ell(25 + math.cos(a) * 13, 22 + k + math.sin(a) * 11.5, 5, 5) for a in np.arange(10) * math.pi / 5]), 4)
    s.part("red", ell(26, 23 + k, 12, 10.5), 6)
    s.part("cream", poly([(24, 14 + k), (27, 2 + k), (30, 14 + k)]), 3)
    s.part("cream", ell(28, 29 + k, 8, 5), 3)
    s.dots(OUT, [(27, 26 + k), (28, 26 + k), (29, 26 + k)] + [(x, 31 + k) for x in range(23, 34)])
    s.dots((255, 255, 255), [(24, 32 + k), (24, 33 + k), (32, 32 + k), (32, 33 + k)])
    for x in (21, 31):
        s.part("trim", ell(x, 21 + k, 3.6, 4), 1)
        s.dots(OUT, [(x + i, 21 + k + j) for i in range(2) for j in range(-1, 3)])
    s.dots(OUT, [(18, 15 + k), (19, 15 + k), (20, 16 + k), (21, 16 + k), (35, 15 + k), (34, 15 + k), (33, 16 + k), (32, 16 + k)])
    return s, (24, 43)


def fortune():  # a red and gold fish with a coin on its side, looking left
    s = Art(56, 40)
    s.part("gold", poly([(16, 14), (24, 2), (38, 6), (35, 15)]), 4)
    s.part("gold", both(poly([(36, 20), (52, 5), (48, 19)]), poly([(36, 20), (52, 35), (48, 21)])), 4)
    s.part("gold", poly([(22, 28), (30, 37), (32, 27)]), 2)
    s.part("red", ell(24, 20, 18, 10.5), 7)
    s.part("cream", ell(11, 20, 6.5, 7.5), 3, False)
    s.part("gold", ell(27, 20, 6, 6), 2)
    s.part("red", box(25.500, 18.500, 28.500, 21.500), 1)
    s.dots(OUT, [(11 + i, 16 + j) for i in range(3) for j in range(3)])
    s.dots((255, 255, 255), [(11, 16)])
    s.dots(OUT, [(5, 23), (6, 24), (7, 24), (8, 24)])
    return s, (28, 20)


EAVES = {"home_pip": (50, 190, 150), "home_mochi": (50, 190, 150), "home_boulder": (50, 190, 136), "home_tock": (50, 190, 148)}
SPRITES = {"tree": tree, "bush": bush, "lamp_post": lamp_post, "centre": centre, "plant": plant}


def decorate(s, name):
    if name in EAVES:
        x0, x1, y = EAVES[name]
        rope = lambda x: y - 6 + 5 * abs(math.sin((x - x0) / 23.300 * math.pi / 2))
        s.dots(RAMP["gold"][1], [(x, rope(x) + j) for x in range(x0, x1 + 1) for j in range(2) if abs(x - 120) > 19])
        for x in (50, 73, 97, 143, 167, 190):
            lantern(s, x, y + 3, 6)
        for x in (91, 149):  # lucky scrolls beside the door
            s.part("red", box(x - 5, 164, x + 5, 206), 2)
            s.dots(RAMP["gold"][2], [(x + i, yy + j) for yy in range(169, 203, 8) for i in (-2, 0, 2) for j in (0, 2)] + [(x + i, yy + 1) for yy in range(169, 203, 8) for i in range(-2, 3)])
        s.part("red", poly([(120, 170), (131, 181), (120, 192), (109, 181)]), 2)
        s.part("gold", poly([(120, 175), (126, 181), (120, 187), (114, 181)]), 2)
    if name == "shop":
        for x in (16, 124):
            lantern(s, x, 70, 8)
    if name == "gate":
        for x in (46, 114):
            s.dots(OUT, [(x, y) for y in range(38, 44)])
            lantern(s, x, 52, 8)


def garland(s, width):  # along the top of a wall in a home
    wave = lambda x: 9 + 7 * abs(math.sin(x / width * math.pi * 3))
    s.dots(RAMP["red"][1], [(x, wave(x) + j) for x in range(4, width - 4) for j in range(2)])
    for k, x in enumerate(range(20, width - 12, 26)):
        lantern(s, x, wave(x) + 7, 5)


def paving(px, far, shift=0):
    """Paths become warm stone tiles."""
    h, w = far.shape
    y, x = np.mgrid[0:h, 0:w]
    on = far < -4
    px[on] = np.clip(px[on] * np.array([0.99, 0.86, 0.84]) + np.array([4, 8, 14]), 0, 255).astype(np.uint8)
    row = (y + shift) // 14
    seam = (((y + shift) % 14) == 0) | (((x + (row % 2) * 13) % 26) == 0)
    tint = ((row * 7 + (x + (row % 2) * 13) // 26 * 13) % 5)
    px[on & (tint == 0)] = (px[on & (tint == 0)] * 0.95).astype(np.uint8)
    px[on & seam] = (px[on & seam] * 0.84).astype(np.uint8)


def petals(px, free, seed=4):
    """Fallen petals, in drifts."""
    rng = np.random.default_rng(seed)
    h, w = free.shape
    drift = nd.gaussian_filter(rng.standard_normal((h, w)), 26)
    drift /= np.abs(drift).max()
    for _ in range(int(w * h / 190)):
        x, y = rng.integers(4, w - 6), rng.integers(4, h - 6)
        if not free[y, x] or rng.random() > 0.05 + max(0, drift[y, x]) * 1.5:
            continue
        light, deep = ((255, 200, 214), (240, 146, 174)) if rng.random() < 0.7 else ((255, 236, 240), (255, 190, 206))
        px[y, x:x + 3] = light
        px[y + 1, x:x + 2] = deep
