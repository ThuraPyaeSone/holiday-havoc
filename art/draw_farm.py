"""The farm: animals in three ages, helpers, fences, buildings and the ground.
draw_world.py uses this file. All designs are original."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, both, ell, poly
from draw_street import box, star, bulbs, WHITE

Art = None  # draw_world.py puts its drawing class here
FW, FH = 1600, 1230
PW, PH = 430, 260  # a field
PLOTS = [(284, 440), (800, 440), (1316, 440), (284, 800), (800, 800), (1316, 800)]  # the middle of the back fence
KINDS = ("chicken", "duck", "pig", "cow")


def legs(s, ramp, step, floor, *xs, r=3, tall=9):
    for i, x in enumerate(xs):
        up = 2 if (i % 2 == 0) == bool(step) else 0
        s.part(ramp, both(box(x - r, floor - tall - up, x + r, floor - 2 - up), ell(x, floor - 2 - up, r + 0.6, 2.4)), 2)


def eye(s, x, y, big=1):
    s.dots(OUT, [(x + i, y + j) for i in range(2 + big) for j in range(3 + big)])
    s.dots(WHITE, [(x + big, y), (x + big, y + 1)] if big else [(x + 1, y)])


def animal(what):  # looks to the right; the feet stand at the bottom of the picture
    kind, age, step = what[:-2], int(what[-2]), int(what[-1])
    bob = step
    if kind in ("chicken", "duck") and age == 0:  # an egg in straw, it wobbles
        s = Art(36, 34)
        s.part("s_banana", ell(18, 28, 14, 5), 2)
        s.part("s_white" if kind == "chicken" else "s_mint", ell(18 + step * 2 - 1, 18, 8, 10.5), 5)
        for x, y in ((14, 14), (20, 20), (16, 24), (22, 12)):
            s.dots((232, 180, 140) if kind == "chicken" else (70, 160, 150), [(x, y), (x + 1, y), (x, y + 1)])
        s.dots((190, 130, 40), [(x, 29 + x % 3) for x in range(7, 30, 3)])
        return s, (18, 32)
    if kind == "chicken":
        if age == 1:
            s = Art(34, 32)
            legs(s, "bill", step, 30, 14, 20, r=1.4, tall=6)
            s.part("s_banana", both(ell(15, 19 - bob, 9, 7.5), ell(21, 12 - bob, 7, 6.5)), 4)
            s.part("s_banana", ell(12, 19 - bob, 4.5, 3), 2)
            s.part("bill", poly([(27, 11 - bob), (32, 13 - bob), (27, 15 - bob)]), 1)
            eye(s, 22, 10 - bob, 0)
            return s, (17, 31)
        s = Art(50, 50)
        legs(s, "bill", step, 48, 21, 28, r=1.6, tall=9)
        s.part("s_white", poly([(12, 30 - bob), (2, 16 - bob), (9, 15 - bob), (8, 9 - bob), (16, 14 - bob), (22, 26 - bob)]), 3)
        s.part("s_white", both(ell(23, 31 - bob, 14, 11), ell(33, 20 - bob, 8, 10)), 6)
        s.part("s_white", ell(19, 31 - bob, 8, 5.5), 3)
        s.part("red", both(ell(30, 9 - bob, 3, 3.6), ell(34, 7 - bob, 3, 4), ell(38, 9 - bob, 2.6, 3.4)), 2)
        s.part("bill", poly([(40, 17 - bob), (47, 20 - bob), (40, 23 - bob)]), 1)
        s.part("red", ell(40, 26 - bob, 2.2, 3.4), 1)
        eye(s, 35, 16 - bob, 0)
        s.dots((255, 170, 180), [(32, 22 - bob), (33, 22 - bob), (32, 23 - bob), (33, 23 - bob)])
        return s, (24, 49)
    if kind == "duck":
        if age == 1:
            s = Art(36, 32)
            legs(s, "bill", step, 30, 14, 20, r=1.6, tall=6)
            s.part("s_banana", both(ell(15, 20 - bob, 10, 6.5), poly([(4, 20 - bob), (2, 13 - bob), (11, 16 - bob)]), ell(22, 12 - bob, 6.6, 6.4)), 4)
            s.part("s_choco", ell(14, 19 - bob, 5, 3), 2)
            s.part("bill", both(ell(30, 13 - bob, 4, 2)), 1)
            eye(s, 23, 9 - bob, 0)
            return s, (17, 31)
        s = Art(56, 48)
        legs(s, "bill", step, 46, 22, 30, r=2, tall=8)
        s.part("s_white", both(ell(25, 31 - bob, 17, 10), poly([(10, 30 - bob), (2, 18 - bob), (16, 23 - bob)])), 6)
        s.part("s_mint", both(ell(38, 14 - bob, 8, 8), box(34, 16 - bob, 42, 27 - bob)), 4)
        s.part("s_white", box(33, 24 - bob, 43, 27 - bob), 1)
        s.part("s_shark", ell(22, 30 - bob, 10, 5.5), 3)
        s.part("bill", both(ell(48, 15 - bob, 5.4, 2.6)), 1)
        eye(s, 40, 11 - bob, 0)
        return s, (26, 47)
    if kind == "pig":
        k = (0.52, 0.74, 1)[age]
        s = Art(round(76 * k) + 4, round(54 * k) + 4)
        X = lambda v: 2 + v * k
        Y = lambda v: 2 + (v - bob) * k
        F = round(54 * k) + 1
        legs(s, "s_pink" if age == 0 else "s_peach", step, F, X(18), X(28), X(42), X(51), r=3.6 * k, tall=12 * k)
        s.part("s_peach", both(ell(X(4), Y(20), 3 * k, 3 * k), ell(X(1.500), Y(16), 2.4 * k, 2.4 * k)), 1)
        s.part("s_peach", ell(X(32), Y(27), 27 * k, 17 * k), 7)
        s.part("s_peach", ell(X(56), Y(23), 15 * k, 14 * k), 5)
        s.part("s_pink", both(poly([(X(43), Y(17)), (X(42), Y(6)), (X(47), Y(6)), (X(54), Y(10))]), poly([(X(59), Y(9)), (X(66), Y(5)), (X(70), Y(8)), (X(68), Y(16))])), 2)
        s.part("s_pink", ell(X(67), Y(27), 6 * k, 5.4 * k), 2)
        s.dots((150, 30, 100), [(round(X(65)), round(Y(26))), (round(X(65)), round(Y(27))), (round(X(69)), round(Y(26))), (round(X(69)), round(Y(27)))])
        eye(s, round(X(57)), round(Y(17)), int(age == 2))
        s.dots((255, 140, 150), [(round(X(54)) + i, round(Y(27)) + j) for i in range(3) for j in range(2)])
        if age:
            s.part("s_choco", ell(X(24), Y(20), 6 * k, 4.5 * k), 1, False)
        return s, (round(38 * k) + 2, F)
    # cow
    k = (0.5, 0.74, 1)[age]
    s = Art(round(100 * k) + 4, round(74 * k) + 4)
    X = lambda v: 2 + v * k
    Y = lambda v: 2 + (v - bob) * k
    F = round(74 * k) + 1
    legs(s, "s_white", step, F, X(20), X(32), X(56), X(67), r=4.6 * k, tall=22 * k)
    s.part("s_white", poly([(X(8), Y(22)), (X(2), Y(48)), (X(5), Y(49)), (X(13), Y(28))]), 1)
    s.part("dark", ell(X(3), Y(50), 3.6 * k, 5 * k), 1)
    if age == 2:
        s.part("s_pink", ell(X(34), Y(54), 8, 6), 2)
    s.part("s_white", both(ell(X(24), Y(35), 17 * k, 18 * k), ell(X(56), Y(35), 17 * k, 18 * k), box(X(24), Y(17), X(56), Y(53))), 8)
    s.part("dark", ell(X(28), Y(27), 10 * k, 8 * k), 3, False)
    s.part("dark", ell(X(50), Y(42), 8 * k, 7 * k), 3, False)
    s.part("dark", ell(X(14), Y(43), 5 * k, 6 * k), 2, False)
    s.part("s_peach", both(ell(X(64), Y(16), 6 * k, 3.6 * k), ell(X(92), Y(16), 6 * k, 3.6 * k)), 2)
    if age:
        s.part("s_banana", both(poly([(X(68), Y(10)), (X(65), Y(1)), (X(74), Y(7))]), poly([(X(83), Y(7)), (X(91), Y(1)), (X(89), Y(10))])), 1)
    s.part("s_white", both(ell(X(78), Y(18), 13 * k, 13 * k), box(X(67), Y(18), X(90), Y(30))), 6)
    s.part("dark", ell(X(71), Y(16), 5 * k, 7 * k), 2, False)
    s.part("s_pink", ell(X(80), Y(32), 13 * k, 7.5 * k), 3)
    s.dots((150, 30, 100), [(round(X(v)), round(Y(31)) + j) for v in (76, 85) for j in range(2)])
    eye(s, round(X(71)), round(Y(14)), int(age == 2))
    eye(s, round(X(83)), round(Y(14)), int(age == 2))
    if age == 2:
        s.part("s_banana", ell(X(74), Y(45), 4.4, 5), 2)
        s.dots((140, 80, 20), [(round(X(74)), round(Y(48)))])
    return s, (round(50 * k) + 2, F)


def helper(what):  # Biscuit the sheepdog feeds, Bramble the bear runs the whole farm
    who, step = what[:-1], int(what[-1])
    s = Art(64, 76)
    up = step
    if who == "feeder":
        legs(s, "s_white", step, 74, 25, 38, r=5, tall=14)
        s.part("s_white", ell(8, 52 - up, 7, 5), 3)
        s.part("s_white", ell(31, 52 - up, 17, 16), 6)
        s.part("s_shark", both(box(20, 46 - up, 42, 64 - up)), 4)
        s.part("s_shark", both(box(21, 38 - up, 25, 48 - up), box(37, 38 - up, 41, 48 - up)), 1)
        s.part("s_white", both(ell(33, 28 - up, 17, 14)), 6)
        s.part("s_choco", both(ell(17, 29 - up, 5, 10), ell(49, 29 - up, 5, 10)), 3)
        s.part("s_white", both(ell(26, 20 - up, 8, 6), ell(38, 20 - up, 9, 6)), 3)
        s.part("s_banana", both(ell(33, 15 - up, 24, 5), ell(33, 10 - up, 12, 8)), 4)
        s.part("red", box(22, 12 - up, 44, 15 - up), 1)
        s.part("dark", ell(36, 32 - up, 4, 3), 1)
        eye(s, 27, 26 - up, 0)
        eye(s, 42, 26 - up, 0)
        s.part("wood", poly([(48, 52 - up), (62, 52 - up), (60, 64 - up), (50, 64 - up)]), 3)
        s.part("s_banana", ell(55, 51 - up, 7, 3), 1)
        return s, (32, 75)
    legs(s, "s_choco", step, 74, 24, 40, r=6, tall=12)
    s.part("s_choco", ell(32, 50 - up, 21, 18), 7)
    s.part("red", box(16, 38 - up, 48, 47 - up), 3)
    s.part("s_shark", box(18, 46 - up, 46, 66 - up), 5)
    s.part("s_shark", both(box(20, 38 - up, 25, 48 - up), box(39, 38 - up, 44, 48 - up)), 1)
    s.part("s_banana", both(ell(22, 47 - up, 2, 2), ell(42, 47 - up, 2, 2)), 1)
    s.part("s_choco", both(ell(17, 14 - up, 6, 6), ell(47, 14 - up, 6, 6)), 2)
    s.part("s_choco", ell(32, 25 - up, 18, 15), 6)
    s.part("s_peach", ell(33, 31 - up, 8, 6), 2)
    s.part("dark", ell(33, 28 - up, 3, 2), 1)
    s.part("leaf", both(ell(32, 11 - up, 15, 7), box(30, 9 - up, 54, 13 - up)), 3)
    eye(s, 25, 22 - up, 0)
    eye(s, 40, 22 - up, 0)
    s.part("s_white", both(box(46, 48 - up, 60, 64 - up)), 2)  # the books
    s.dots((90, 90, 140), [(x, y - up) for y in (52, 56, 60) for x in range(49, 58)])
    return s, (32, 75)


def bit(kind):  # food, meat, milk-white puffs: 32 x 32
    s = Art(32, 32)
    if kind in ("chicken", "duck"):  # a drumstick
        s.part("s_white", both(poly([(6, 24), (14, 15), (18, 19), (9, 27)]), ell(6, 23, 3, 3), ell(9, 27, 3, 3)), 2)
        s.part("s_choco" if kind == "duck" else "s_peach", ell(20, 12, 9.5, 8.5), 4)
        s.dots(WHITE, [(23, 7), (24, 7), (24, 8), (25, 9)])
    if kind == "pig":  # a ham
        s.part("s_white", both(box(3, 18, 12, 22), ell(4, 18, 3, 3), ell(4, 23, 3, 3)), 2)
        s.part("s_pink", ell(19, 16, 11, 10), 5)
        s.part("s_white", ell(22, 14, 3.4, 3), 1, False)
    if kind == "cow":  # a steak
        s.part("s_white", both(ell(14, 15, 12, 11), ell(22, 20, 8, 8)), 3)
        s.part("red", both(ell(14, 15, 9, 8), ell(22, 20, 5, 5)), 3, False)
        s.part("s_white", ell(11, 13, 3, 2.4), 1, False)
    if kind == "corn":
        s.part("s_banana", ell(16, 13, 6, 11), 3)
        s.dots((206, 140, 30), [(x, y) for x in range(12, 21, 3) for y in range(5, 22, 3)])
        s.part("leaf", both(poly([(16, 30), (4, 14), (12, 18)]), poly([(16, 30), (28, 14), (20, 18)])), 2)
    if kind == "zzz":
        s.part("s_white", ell(16, 16, 9, 9), 3)
    return s, (16, 16)


def fence(kind):
    if kind == "side":
        s = Art(16, 84)
        for y in (24, 52, 80):
            s.part("wood", both(box(4, y - 24, 11, y), ell(7.5, y - 24, 3.5, 2.5)), 2)
        return s, (8, 80)
    w = {"back": PW + 12, "front": PW // 2 - 37}[kind]
    s = Art(w, 40)
    s.part("wood", box(2, 12, w - 3, 17), 2)
    s.part("wood", box(2, 23, w - 3, 28), 2)
    n = max(2, round(w / 42))
    for i in range(n + 1):
        x = 5 + (w - 11) * i / n
        s.part("wood", both(box(x - 4, 5, x + 4, 36), ell(x, 5, 4, 3)), 3)
    return s, (w // 2, 36)


def farmsign():
    s = Art(64, 72)
    s.part("wood", box(28, 34, 35, 68), 3)
    s.part("wood", box(4, 6, 59, 44), 5)
    s.part("s_banana", box(9, 11, 54, 39), 2, False)
    return s, (32, 68)


def farmhouse():
    s = Art(250, 214)
    s.part("red", poly([(24, 92), (125, 60), (226, 92), (226, 200), (24, 200)]), 10)
    for x in range(40, 220, 16):
        s.dots((150, 36, 52), [(x, y) for y in range(96, 196)])
    s.part("s_night", poly([(8, 98), (30, 52), (78, 22), (125, 12), (172, 22), (220, 52), (242, 98), (222, 100), (200, 66), (125, 34), (50, 66), (28, 100)]), 8)
    s.part("s_white", poly([(28, 100), (50, 66), (125, 34), (200, 66), (222, 100), (216, 104), (196, 74), (125, 44), (54, 74), (34, 104)]), 3)
    s.part("s_white", box(84, 116, 166, 200), 4)
    s.part("red", box(90, 122, 160, 200), 4, False)
    for a, b in (((90, 122), (125, 200)), ((125, 122), (90, 200)), ((125, 122), (160, 200)), ((160, 122), (125, 200))):
        s.part("s_white", poly([a, (a[0] + 5, a[1]), (b[0] + 2, b[1]), (b[0] - 3, b[1])]), 1, False)
    s.part("s_white", box(122, 122, 128, 200), 1, False)
    s.part("s_white", ell(125, 78, 21, 21), 4)
    s.part("s_banana", ell(125, 78, 15, 15), 2, False)
    s.part("s_white", both(box(123, 62, 127, 94), box(109, 76, 141, 80)), 1, False)
    for x in (54, 196):
        s.part("s_white", box(x - 16, 122, x + 16, 156), 3)
        s.part("s_banana", box(x - 12, 126, x + 12, 152), 2, False)
        s.part("s_white", both(box(x - 1.5, 126, x + 1.5, 152), box(x - 12, 137, x + 12, 140)), 1, False)
    s.part("s_banana", both(ell(46, 192, 20, 13), ell(204, 192, 20, 13)), 4)
    return s, (125, 200)


def silo():
    s = Art(90, 220)
    s.part("s_shark", both(box(16, 50, 74, 208), ell(45, 50, 29, 32)), 12)
    for y in (78, 112, 146, 180):
        s.part("s_white", box(15, y, 75, y + 4), 1, False)
    s.part("red", ell(45, 24, 5, 6), 2)
    s.part("s_banana", star(45, 130, 14), 3)
    return s, (45, 208)


def farmmarket():
    s = Art(200, 170)
    s.part("wood", both(box(16, 52, 25, 156), box(175, 52, 184, 156)), 3)
    s.part("s_white", box(26, 66, 174, 112), 3)
    s.part("wood", box(12, 106, 188, 156), 6)
    for i in range(8):
        s.part("leaf" if i % 2 else "s_white", poly([(20 + i * 20, 22), (40 + i * 20, 22), (41 + i * 21 - 1, 58), (13 + i * 22, 58)]), 3)
        s.part("leaf" if i % 2 else "s_white", ell(24 + i * 21.8, 58, 11, 8), 2)
    s.part("s_banana", both(ell(48, 102, 17, 7)), 2)
    s.part("red", both(ell(94, 100, 8, 7), ell(108, 101, 8, 7), ell(101, 95, 8, 7)), 2)
    s.part("s_lime", both(ell(146, 100, 10, 8), ell(162, 102, 8, 7)), 2)
    s.part("s_banana", star(100, 130, 17), 3)
    return s, (100, 156)


def haybale():
    s = Art(80, 66)
    s.part("s_banana", both(box(12, 14, 58, 60), ell(58, 37, 16, 23)), 7)
    s.part("s_banana", ell(58, 37, 16, 23), 4)
    s.dots((190, 130, 30), [(round(58 + r * 0.7 * np.cos(r * 0.9)), round(37 + r * np.sin(r * 0.9))) for r in np.arange(1, 20, 0.12)])
    return s, (40, 60)


def farmtruck():
    s = Art(150, 116)
    s.part("wood", box(8, 48, 88, 84), 6)
    for y in (58, 70):
        s.dots(OUT, [(x, y) for x in range(12, 86)])
    s.part("s_banana", both(ell(28, 44, 17, 10), ell(56, 42, 19, 12), ell(76, 46, 12, 8)), 4)
    s.part("leaf", both(poly([(86, 40), (92, 26), (126, 26), (134, 56), (146, 60), (146, 90), (86, 90)])), 8)
    s.part("s_night", poly([(97, 34), (120, 34), (127, 55), (97, 55)]), 3)
    s.dots((132, 140, 214), [(100 + i + (53 - y) // 2, y) for y in range(37, 53) for i in (0, 1)])
    s.part("s_banana", ell(143, 72, 3.6, 5), 2)
    s.part("steel", box(134, 84, 149, 91), 2)
    for x in (32, 118):
        s.part("dark", ell(x, 92, 14, 14), 4)
        s.part("s_white", ell(x, 92, 7, 7), 2)
    return s, (76, 106)


SPRITES = {"fence_back": (fence, "back"), "fence_front": (fence, "front"), "fence_side": (fence, "side"), "farmsign": (farmsign, ""), "farmhouse": (farmhouse, ""),
           "silo": (silo, ""), "farmmarket": (farmmarket, ""), "haybale": (haybale, ""), "farmtruck": (farmtruck, "")}
LOOSE = {**{f"farm/{k}{a}{p}": (animal, f"{k}{a}{p}") for k in KINDS for a in (0, 1, 2) for p in (0, 1)}, **{f"farm/{w}{p}": (helper, f"{w}{p}") for w in ("feeder", "boss") for p in (0, 1)},
         **{f"farm/food_{k}": (bit, k) for k in (*KINDS, "corn")}}


def loose():
    import os
    os.makedirs("farm", exist_ok=True)
    for name, (f, arg) in LOOSE.items():
        f(arg)[0].finish().save(name + ".png")


def ground(theme, turf, details, path_look):
    xmas = theme == "xmas"
    rng = np.random.default_rng(91)
    y, x = np.mgrid[0:FH, 0:FW].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((FH, FW)), size))
    fine, wide = noise(5), noise(26)
    px = turf(wide, fine, xmas).copy()
    road = np.minimum(np.abs(y - 360) - 34 + np.where(x < 90, 999, 0), np.abs(y - 752) - 22 + np.where((x < 60) | (x > FW - 60), 999, 0))
    road = np.minimum(road, np.minimum(np.abs(x - 542), np.abs(x - 1058)) - 24 + np.where((y < 350) | (y > 1140), 999, 0))
    road = np.minimum(road, np.abs(y - 1130) - 26 + np.where((x < 60) | (x > FW - 60), 999, 0))
    road = np.minimum(road, np.abs(x - 800) - 34 + np.where(y < 1110, 999, 0))
    for px_, py in PLOTS:
        road = np.minimum(road, np.maximum(np.abs(x - px_) - 34, np.abs(y - py - PH - 14) - 26))
    road += fine * 6
    rim, sand, light = ((168, 190, 218), (190, 156, 150), (210, 182, 174)) if xmas else ((112, 146, 86), (206, 156, 112), (224, 180, 134))
    for edge, color in ((3, rim), (0, tuple(int(v * 0.86) for v in sand)), (-3, sand)):
        px[road < edge] = color
    path_look(px, road, fine, xmas)
    px[(road < -6) & (fine > 0.42)] = tuple(int(v * 0.93) for v in sand)
    px[(road < -6) & (fine < -0.5)] = light
    fields = np.zeros((FH, FW), bool)
    meadow = np.array([(120, 186, 92), (136, 202, 100), (154, 216, 108), (174, 228, 122), (194, 238, 140)], float)
    if xmas:
        meadow = meadow * 0.4 + np.array([228, 238, 250]) * 0.6
    tone = np.clip(np.round(2 + wide * 2 + fine + ((np.floor(x / 26) % 2) - 0.5) * 0.9), 0, 4).astype(int)
    for px_, py in PLOTS:
        inside = np.maximum(np.abs(x - px_) - PW / 2, np.abs(y - py - PH / 2) - PH / 2) + fine * 2
        px[inside < 2] = meadow[tone[inside < 2]].astype(np.uint8)
        px[(inside >= 2) & (inside < 5)] = rim
        fields |= inside < 8
    details(px, (road > 10) & ~fields, rng, xmas)
    Image.fromarray(px).quantize(110).save(f"world/{theme}/farm.png")


def layout():
    trees = [["tree", x + (x * 7) % 17, 84 + (x * 3) % 15, 20, 10, ""] for x in range(30, FW, 76)]
    trees += [["tree", x + (x * 5) % 19, FH - 6 - (x * 3) % 9, 20, 10, ""] for x in range(30, FW, 76) if abs(x - 800) > 70]
    props = [["farmhouse", 420, 310, 206, 50, "farmhouse"], ["silo", 580, 306, 60, 20, ""], ["farmmarket", 1080, 310, 178, 34, "farmmarket"], ["haybale", 230, 310, 56, 20, ""], ["haybale", 1250, 306, 56, 20, ""], ["haybale", 1330, 310, 56, 20, ""]]
    for i, (x, y) in enumerate(PLOTS):
        props += [["fence_back", x, y, PW + 8, 8, ""], ["fence_front", x - PW // 4 - 20, y + PH, PW // 2 - 41, 6, ""], ["fence_front", x + PW // 4 + 20, y + PH, PW // 2 - 41, 6, ""], ["farmsign", x - 58, y + PH + 14, 20, 8, f"plot{i}"]]
        for d in (-1, 1):
            props += [["fence_side", x + d * (PW / 2 + 2), y + 20 + k * 80, 8, 80, ""] for k in (1, 2, 3)]
    return {"farm": {"w": FW, "h": FH, "title": "Sunny farm", "props": props + trees, "solid": [[0, 0, FW, 110], [0, FH - 40, 740, 40], [860, FH - 40, FW - 860, 40]], "plots": [[x, y, PW, PH] for x, y in PLOTS],
                     "exits": [{"area": [750, FH - 26, 100, 26], "dir": [0, 1], "to": "town", "at": [235, 962], "label": "Town"}]}}
