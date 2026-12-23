"""The shopping district and the mine: shops, food stalls, the fun fair, crystals, and the pets
and cars you can only buy there. draw_world.py uses this file. All designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly
from draw_work import awning

Art = None  # draw_world.py puts its drawing class here
WHITE = (255, 255, 255)
RAMP.update({
    "s_pink": [(176, 26, 112), (232, 52, 148), (255, 110, 186), (255, 184, 220)], "s_lime": [(96, 156, 20), (148, 210, 36), (196, 244, 78), (232, 255, 168)],
    "s_cyan": [(14, 116, 160), (30, 176, 214), (92, 226, 244), (196, 252, 255)], "s_night": [(28, 24, 66), (44, 40, 104), (70, 68, 150), (118, 122, 208)],
    "s_lilac": [(120, 82, 176), (162, 122, 214), (202, 168, 242), (234, 214, 255)], "s_mint": [(52, 150, 130), (96, 196, 168), (154, 230, 200), (214, 252, 234)],
    "s_peach": [(206, 104, 92), (242, 146, 118), (255, 190, 152), (255, 226, 200)], "s_white": [(176, 170, 206), (218, 214, 236), (244, 242, 252), (255, 255, 255)],
    "s_banana": [(196, 134, 24), (240, 186, 44), (255, 220, 84), (255, 244, 168)], "s_shark": [(58, 86, 128), (88, 124, 170), (128, 166, 206), (184, 212, 236)],
    "s_bark": [(66, 40, 62), (98, 62, 78), (134, 90, 94), (176, 128, 118)], "s_dirt": [(52, 38, 78), (74, 54, 104), (100, 76, 132), (138, 110, 166)],
    "s_grave": [(82, 88, 116), (116, 124, 152), (156, 164, 188), (200, 208, 224)], "s_choco": [(82, 42, 40), (122, 66, 52), (162, 96, 70), (206, 144, 108)],
    # crystals: dark to blinding
    "c_ruby": [(160, 14, 60), (232, 36, 84), (255, 104, 128), (255, 206, 212)], "c_amber": [(190, 74, 8), (246, 128, 24), (255, 186, 78), (255, 238, 190)],
    "c_jade": [(10, 120, 82), (26, 190, 112), (104, 240, 158), (214, 255, 228)], "c_sapphire": [(22, 54, 178), (44, 108, 246), (104, 176, 255), (212, 236, 255)],
    "c_amethyst": [(98, 24, 172), (154, 58, 236), (200, 126, 255), (238, 214, 255)], "c_prism": [(206, 60, 190), (112, 150, 255), (150, 255, 226), (255, 255, 255)],
})
PETS = ("panda", "axolotl", "robopup", "unicorn", "phoenix", "cloudlamb")
RIDES = ("racer", "banana", "shark", "donut", "rocketcar")
CRYSTALS = ("ruby", "amber", "jade", "sapphire", "amethyst", "prism")
MEALS = ("ramen", "taco", "sundae", "burger", "sushi", "boba")
SPECIALS = ("buns", "waffle", "pie", "skewer", "shavedice", "pancakes")  # on every menu, without a stall of their own
box = lambda x0, y0, x1, y1: poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def star(x, y, big, small=None, n=5, turn=0):
    small = small or big * 0.45
    return poly([(x + (small if i % 2 else big) * math.sin(turn + i * math.pi / n), y - (small if i % 2 else big) * math.cos(turn + i * math.pi / n)) for i in range(n * 2)])


# ---------- pets: 48 wide, looking right ----------
def pet(what):
    kind, step = what[:-1], int(what[-1])
    s = Art(48, 44)
    a, b = (2, 0) if step else (0, 2)
    up = 2 if step else 0
    eye = lambda x, y: s.dots(OUT, [(x + i, y + j) for i in range(2) for j in range(3)]) or s.dots(WHITE, [(x, y)])
    feet = lambda ramp, *xs: [s.part(ramp, ell(x, 38 - (a if i % 2 else b), 3.5, 3.5), 2) for i, x in enumerate(xs)]
    if kind == "panda":
        feet("dark", 13, 20, 27, 33)
        s.part("s_white", ell(21, 30, 13, 9), 6)
        s.part("dark", poly([(24, 22), (31, 24), (30, 37), (24, 37)]), 3, False)
        s.part("dark", both(ell(24, 10, 4, 4), ell(39, 10, 4, 4)), 2)
        s.part("s_white", ell(32, 19, 11.5, 10), 6)
        s.part("dark", both(ell(29, 19, 3, 3.6), ell(38, 19, 2.8, 3.6)), 1, False)
        s.dots(WHITE, [(29, 18), (30, 18), (38, 18), (39, 18)])
        s.dots(OUT, [(34, 23), (35, 23), (34, 24), (33, 25), (36, 25)])
        s.part("bamboo", poly([(36, 30), (46, 20), (47, 22), (38, 32)]), 1)
        s.part("leaf", ell(45, 18, 3, 2), 1)
    if kind == "axolotl":
        s.part("s_pink", poly([(12, 31), (2, 24 + a), (1, 32), (4, 38 - a), (13, 34)]), 3)
        feet("s_peach", 15, 27)
        s.part("s_peach", ell(20, 32, 12, 6.5), 5)
        for d, y in ((-1, 14), (-1, 19), (-1, 24)):
            s.part("s_pink", poly([(24, y + 3), (14, y - 3 + (y - 19) * 0.6 + up / 2), (23, y - 1)]), 1)
        for y in (12, 17):
            s.part("s_pink", poly([(40, y + 3), (46, y - 5 + up / 2), (43, y + 5)]), 1)
        s.part("s_peach", ell(32, 21, 12, 9), 6)
        s.dots(RAMP["s_pink"][2], [(x, 25) for x in (24, 25, 39, 40)])
        s.dots(OUT, [(31, 25), (32, 26), (33, 26), (34, 25)])
        eye(27, 19)
        eye(37, 19)
    if kind == "robopup":
        s.part("steel", box(7, 20 + a, 9, 30), 1)
        s.part("s_cyan", ell(8, 19 + a, 2.6, 2.6), 1)
        for i, x in enumerate((14, 20, 27, 32)):
            s.part("dark", box(x - 2, 33, x + 2, 40 - (a if i % 2 else b)), 1)
        s.part("s_white", box(9, 24, 33, 36), 5)
        s.part("s_cyan", box(12, 28, 24, 31), 1, False)
        s.part("s_white", both(box(22, 9, 43, 27)), 6)
        s.part("dark", box(26, 13, 43, 22), 2, False)
        s.dots(RAMP["s_cyan"][2], [(x, y) for x in (30, 31, 37, 38) for y in ((16, 17, 18) if not step else (17, 18))] + [(33, 20), (34, 21), (35, 20)])
        s.part("steel", box(31, 4, 33, 9), 1)
        s.part("s_pink", ell(32, 3.5, 2.6, 2.6), 1)
        s.part("s_cyan", poly([(24, 9), (20, 4), (28, 8)]), 1)
    if kind == "unicorn":
        for i, ramp in enumerate(("s_pink", "s_banana", "s_cyan")):
            s.part(ramp, poly([(11, 25 + i), (3 + i, 27 + i * 2 + a / 2), (2 + i * 2, 36 + i), (6 + i * 2, 36 + i), (12, 30 + i)]), 1)
        for i, x in enumerate((14, 19, 27, 32)):
            s.part("s_white", box(x - 2, 32, x + 2, 39 - (a if i % 2 else b)), 1)
            s.dots(RAMP["s_lilac"][1], [(x + j, 38 - (a if i % 2 else b)) for j in range(-1, 2)])
        s.part("s_white", ell(22, 29, 13, 7.5), 5)
        s.part("s_white", poly([(26, 30), (27, 14), (36, 12), (36, 28)]), 4)
        s.part("s_white", both(ell(34, 16, 8, 7), ell(41, 19, 4.5, 4)), 5)
        s.part("s_white", poly([(30, 10), (31, 4), (35, 9)]), 1)
        s.part("s_banana", poly([(36, 9), (42, -1), (40, 11)]), 1)
        for i, ramp in enumerate(("s_pink", "s_banana", "s_cyan", "s_lilac")):
            s.part(ramp, ell(28 - i * 0.6, 10 + i * 5, 4, 3.6), 1)
        eye(36, 14)
        s.dots(OUT, [(43, 18), (42, 21)])
    if kind == "phoenix":
        for i, (dx, ramp) in enumerate(((0, "red"), (4, "bill"), (8, "s_banana"))):
            s.part(ramp, poly([(15, 25), (2 + dx * 0.6, 33 + dx * 0.7 + a), (8 + dx, 34 + dx * 0.5), (18, 29)]), 1)
        s.part("bill", both(poly([(20, 35), (19, 40), (23, 40)]), poly([(27, 35), (27, 40), (31, 40)])), 1)
        s.part("red", ell(24, 27, 10, 9), 5)
        s.part("s_banana", ell(29, 31, 5, 5), 3, False)
        tip = 6 if step else 22
        s.part("bill", poly([(22, 22), (4, tip), (8, tip + 8), (14, tip + 10 if step else 30), (25, 29)]), 3)
        s.part("s_banana", poly([(21, 24), (9, tip + 5), (17, 28)]), 1, False)
        s.part("red", ell(33, 16, 8, 7.5), 5)
        s.part("s_banana", both(poly([(30, 10), (24, 1), (32, 6), (34, 0), (37, 9)])), 2)
        s.part("bill", poly([(39, 14), (47, 18), (39, 20)]), 1)
        eye(35, 13)
    if kind == "cloudlamb":
        for i, x in enumerate((14, 20, 26, 31)):
            s.part("dark", box(x - 1.5, 32, x + 1.5, 39 - up - (a if i % 2 else b)), 1)
        s.part("s_white", both(*[ell(x, y - up, r, r) for x, y, r in ((12, 28, 6), (18, 23, 7), (26, 23, 7), (30, 29, 6), (20, 31, 7))]), 6)
        for i, ramp in enumerate(("s_pink", "s_banana", "s_cyan")):
            s.dots(RAMP[ramp][2], [(round(20 + (9 - i) * math.cos(t / 10)), round(33 - up - (9 - i) * math.sin(t / 10))) for t in range(4, 28)])
        s.part("s_peach", ell(35, 21 - up, 7.5, 7), 4)
        s.part("s_white", both(ell(31, 14 - up, 4, 3.6), ell(36, 13 - up, 4, 3.6)), 3)
        s.part("s_peach", poly([(28, 18 - up), (22, 21 - up), (28, 23 - up)]), 1)
        eye(36, 19 - up)
        s.dots(OUT, [(41, 23 - up), (40, 24 - up)])
    return s, (24, 41)


# ---------- cars: s from the side looking right, f from the front, b from the back ----------
def ride(what):
    kind, view = what[:-1], what[-1]
    s = Art(124, 84)
    side, back = view == "s", view == "b"
    X, G = 62, 78

    def wheel(x, r, ramp="s_cyan"):
        s.part("dark", ell(x, G - r, r, r), 3)
        s.part(ramp, ell(x, G - r, r * 0.6, r * 0.6), 2)
        s.dots(WHITE, [(round(x), round(G - r))])

    def tyres(half, r, wide=8):
        for x in (X - half, X + half):
            s.part("dark", both(box(x - wide / 2, G - 2 * r + 2, x + wide / 2, G - 2), ell(x, G - 2 * r + 2, wide / 2, 2), ell(x, G - 2, wide / 2, 2)), 3)

    def lights(half, y, r=4):
        s.part("red" if back else "s_banana", both(ell(X - half, y, r, r), ell(X + half, y, r, r)), 2)

    if kind == "racer":  # a low, glowing sports car
        if side:
            s.part("s_night", poly([(8, 54), (22, 50), (30, 50), (44, 55), (80, 55), (114, 63), (118, 70), (110, 73), (10, 73), (6, 64)]), 7)
            s.part("dark", both(poly([(8, 53), (2, 42), (16, 42), (18, 44), (12, 52)])), 2)
            s.part("s_cyan", poly([(78, 56), (70, 45), (74, 45), (90, 58)]), 2)
            s.part("s_pink", poly([(8, 64), (60, 62), (116, 67), (116, 69), (60, 65), (8, 67)]), 1, False)
            s.dots(RAMP["s_cyan"][2], [(x, 72) for x in range(38, 86)])
            s.part("s_banana", poly([(104, 61), (114, 64), (108, 66)]), 1)
            s.part("red", box(6, 58, 11, 61), 1)
            wheel(28, 10, "s_pink")
            wheel(94, 10, "s_pink")
        else:
            tyres(29, 9, 11)
            s.part("s_night", both(poly([(X - 26, 54), (X + 26, 54), (X + 34, 64), (X + 32, 73), (X - 32, 73), (X - 34, 64)])), 7)
            if back:
                s.part("dark", both(box(X - 32, 41, X + 32, 45), box(X - 20, 45, X - 16, 55), box(X + 16, 45, X + 20, 55)), 2)
                s.part("red", box(X - 28, 61, X + 28, 64), 1)
            else:
                s.part("s_cyan", poly([(X - 24, 54), (X - 19, 46), (X + 19, 46), (X + 24, 54)]), 2)
                s.part("s_banana", both(poly([(X - 30, 62), (X - 16, 65), (X - 28, 67)]), poly([(X + 30, 62), (X + 16, 65), (X + 28, 67)])), 1)
            s.dots(RAMP["s_pink"][2], [(x, 70) for x in range(X - 26, X + 27)])
    if kind == "banana":
        if side:
            s.part("s_banana", poly([(4, 38), (12, 36), (20, 50), (36, 58), (76, 58), (98, 50), (108, 36), (116, 36), (114, 52), (100, 68), (78, 74), (38, 74), (18, 66), (8, 52)]), 8)
            s.part("s_choco", both(box(4, 32, 12, 38), box(108, 31, 116, 37)), 2)
            s.dots(RAMP["s_banana"][0], [(x, round(66 - abs(x - 58) ** 2 * 0.006)) for x in range(22, 96)])
            s.part("dark", box(36, 54, 78, 59), 2)
            s.part("s_cyan", poly([(80, 57), (72, 42), (76, 42), (88, 55)]), 1)
            wheel(36, 9, "s_white")
            wheel(86, 9, "s_white")
        else:
            tyres(24, 9, 9)
            s.part("s_banana", both(ell(X, 62, 28, 13), box(X - 26, 62, X + 26, 73)), 8)
            s.part("s_banana", poly([(X - 7, 62), (X - 5, 42), (X + 5, 42), (X + 7, 62)]) if back else poly([(X - 12, 66), (X - 5, 50), (X + 5, 50), (X + 12, 66)]), 3)
            s.part("s_choco", box(X - 5, 37 if back else 46, X + 5, 43 if back else 51), 2)
            lights(20, 65, 4)
    if kind == "shark":
        if side:
            s.part("s_shark", poly([(16, 56), (4, 36), (14, 38), (26, 52)]), 3)
            s.part("s_shark", both(ell(52, 61, 38, 14), poly([(74, 48), (116, 58), (112, 66), (80, 74)]), box(24, 52, 86, 74)), 8)
            s.part("s_white", poly([(18, 68), (80, 66), (112, 64), (104, 73), (24, 74)]), 3, False)
            s.part("dark", poly([(88, 64), (113, 62), (106, 68), (90, 69)]), 1)
            s.part("s_white", both(*[poly([(x, 63), (x + 5, 63), (x + 2.5, 67)]) for x in range(90, 110, 5)]), 1, False)
            s.part("s_shark", poly([(50, 70), (40, 80), (56, 74)]), 2)
            s.part("dark", box(34, 48, 78, 52), 2)
            s.dots(OUT, [(x, y) for x in (93, 94, 95) for y in (55, 56, 57)])
            s.dots(WHITE, [(93, 55)])
            s.dots(RAMP["s_shark"][0], [(x, y) for x in (78, 82, 86) for y in range(57, 64)])
            wheel(34, 9)
            wheel(80, 9)
        else:
            tyres(25, 8, 9)
            s.part("s_shark", both(ell(X, 58, 28, 15), box(X - 27, 60, X + 27, 72)), 8)
            if back:
                s.part("s_shark", poly([(X - 4, 66), (X - 12, 34), (X + 2, 48), (X + 12, 38), (X + 5, 66)]), 3)
                lights(20, 66, 3)
            else:
                s.part("s_white", ell(X, 68, 22, 7), 3, False)
                s.part("dark", ell(X, 65, 18, 5), 1)
                s.part("s_white", both(*[poly([(x, 61), (x + 6, 61), (x + 3, 65)]) for x in range(X - 15, X + 12, 6)]), 1, False)
                for x in (X - 18, X + 16):
                    s.dots(OUT, [(x + i, y) for i in range(3) for y in (52, 53, 54)])
                    s.dots(WHITE, [(x, 52)])
    if kind == "donut":  # it floats
        s.part("s_cyan", ell(X, 72, 26, 5), 2)
        s.part("s_choco", ell(X, 62, 44, 13), 6)
        s.part("s_pink", ell(X, 57, 42, 11), 6)
        s.part("s_pink", both(*[ell(X + x, 64 + (i % 2) * 2, 6, 5) for i, x in enumerate(range(-34, 35, 11))]), 2, False)
        s.part("dark", ell(X, 54, 20, 4.5), 2)
        rng = np.random.default_rng(4)
        for i in range(26):
            t = rng.random() * 6.28
            r = 0.62 + rng.random() * 0.28
            px, py = round(X + math.cos(t) * 42 * r), round(58 + math.sin(t) * 9 * r)
            s.dots(RAMP[("s_banana", "s_cyan", "s_white", "s_lime")[i % 4]][2], [(px, py), (px + 1, py), (px + 2, py + (i % 2))])
    if kind == "rocketcar":
        if side:
            s.part("bill", poly([(12, 56), (0, 60), (8, 63), (-2, 67), (12, 71)]), 2)
            s.part("s_banana", poly([(12, 59), (5, 63), (12, 68)]), 1, False)
            s.part("steel", poly([(10, 54), (20, 56), (20, 70), (10, 73)]), 2)
            s.part("s_white", poly([(18, 52), (82, 52), (104, 58), (118, 66), (104, 72), (18, 74)]), 8)
            s.part("red", poly([(94, 55), (104, 58), (118, 66), (104, 72), (94, 73)]), 4)
            s.part("red", both(poly([(18, 54), (6, 36), (20, 38), (36, 53)]), poly([(24, 70), (10, 78), (40, 74)])), 3)
            s.part("red", box(30, 62, 88, 65), 1, False)
            s.part("dark", box(36, 48, 78, 53), 2)
            s.part("s_cyan", poly([(80, 52), (72, 40), (76, 40), (88, 53)]), 1)
            wheel(36, 9, "s_banana")
            wheel(86, 9, "s_banana")
        else:
            tyres(26, 9, 9)
            s.part("red", both(poly([(X - 20, 62), (X - 36, 74), (X - 34, 56), (X - 24, 48)]), poly([(X + 20, 62), (X + 36, 74), (X + 34, 56), (X + 24, 48)])), 3)
            s.part("s_white", ell(X, 60, 25, 14), 8)
            if back:
                s.part("steel", ell(X, 63, 13, 10), 3)
                s.part("bill", ell(X, 63, 9, 7), 2)
                s.part("s_banana", ell(X, 63, 5, 4), 1, False)
            else:
                s.part("red", ell(X, 63, 14, 10), 5)
                lights(20, 60, 3.5)
    return s, (X, G)


# ---------- shops ----------
def house(s, x0, x1, top, wall, trim, floor=192):
    s.part(wall, box(x0, top, x1, floor), 10)
    s.part(trim, box(x0 - 5, top - 9, x1 + 5, top + 3), 4)
    s.part("stone", box(x0 - 3, floor - 8, x1 + 3, floor), 3)


def glass(s, x0, y0, x1, y1, frame="s_white"):
    s.part(frame, box(x0 - 4, y0 - 4, x1 + 4, y1 + 4), 3)
    s.part("dark", box(x0, y0, x1, y1), 3)
    s.part("s_night", box(x0 + 1, y0 + 1, x1 - 1, y1 - 1), 4, False)
    s.dots((132, 140, 214), [(round(x0 + 8 + i + (y1 - y) * 0.5), y) for y in range(y0 + 4, y1 - 3) for i in (0, 1, 2, 7) if x0 < x0 + 8 + i + (y1 - y) * 0.5 < x1 - 2])


def entry(s, x, y, ramp, lit="s_banana"):
    s.part("s_white", box(x - 20, y - 60, x + 20, y), 3)
    s.part(ramp, box(x - 16, y - 56, x + 16, y), 4)
    s.part(lit, box(x - 11, y - 50, x + 11, y - 18), 3)
    s.part("gold", ell(x + 11, y - 12, 2.4, 2.4), 1)


def bulbs(s, points):
    for i, (x, y) in enumerate(points):
        s.part("s_banana" if i % 2 else "s_white", ell(x, y, 2.6, 2.6), 1)


def shadeshop():  # Sunny Side: sunglasses
    s = Art(240, 230)
    house(s, 18, 222, 66, "s_peach", "s_banana", 220)
    s.part("s_banana", ell(120, 40, 32, 32), 8)  # the sun wears them
    s.part("s_banana", both(*[poly([(120 + 35 * math.cos(a - 0.12), 40 + 35 * math.sin(a - 0.12)), (120 + 46 * math.cos(a), 40 + 46 * math.sin(a)), (120 + 35 * math.cos(a + 0.12), 40 + 35 * math.sin(a + 0.12))]) for a in (math.pi + i * math.pi / 8 for i in range(9))]), 2)
    s.part("dark", both(box(86, 30, 154, 35), poly([(90, 33), (117, 33), (113, 50), (95, 50)]), poly([(123, 33), (150, 33), (145, 50), (127, 50)])), 4)
    s.part("s_pink", both(poly([(94, 36), (113, 36), (110, 47), (97, 47)]), poly([(127, 36), (146, 36), (143, 47), (130, 47)])), 2, False)
    s.dots(OUT, [(120 + i, 60 + round((49 - i * i) / 24)) for i in range(-7, 8)])
    glass(s, 32, 122, 92, 186)
    glass(s, 148, 122, 208, 186)
    for bx in (62, 178):
        for i, ramp in enumerate(("red", "s_cyan", "s_lime")):
            y = 134 + i * 17
            s.part("s_white", box(bx - 24, y + 8, bx + 24, y + 11), 1)
            for d in (-13, 13):
                s.part(ramp, both(ell(bx + d - 5, y + 3, 5, 4.4), ell(bx + d + 5, y + 3, 5, 4.4)), 1)
    entry(s, 120, 219, "s_cyan")
    awning(s, 18, 222, 92, "s_banana", "s_white")
    return s, (120, 220)


def boutique():  # clothes
    s = Art(240, 230)
    house(s, 18, 222, 62, "s_lilac", "s_pink", 220)
    s.part("s_white", ell(120, 44, 58, 26), 5)
    s.part("s_pink", ell(120, 44, 52, 21), 3)
    s.part("steel", both(box(119, 25, 122, 34), poly([(120, 32), (142, 44), (98, 44)])), 2)  # a hanger with a dress
    s.part("s_banana", poly([(111, 40), (129, 40), (131, 47), (140, 61), (100, 61), (109, 47)]), 3)
    glass(s, 30, 118, 94, 188)
    glass(s, 146, 118, 210, 188)
    for x, ramp, hem in ((48, "s_cyan", "s_white"), (76, "s_pink", "s_lime"), (164, "s_night", "gold"), (192, "s_mint", "bill")):
        s.part("s_white", ell(x, 134, 5, 5), 2)
        s.part(ramp, poly([(x - 7, 141), (x + 7, 141), (x + 8, 153), (x + 12, 174), (x - 12, 174), (x - 8, 153)]), 4)
        s.part(hem, box(x - 12, 171, x + 12, 175), 1, False)
        s.part("steel", box(x - 1, 175, x + 1, 186), 1)
    entry(s, 120, 219, "s_pink")
    awning(s, 18, 222, 88, "s_pink", "s_white")
    bulbs(s, [(120 + 58 * math.cos(a), 44 + 26 * math.sin(a)) for a in (i * math.pi / 10 for i in range(20))])
    return s, (120, 220)


def petshop():  # Fluff & Feather
    s = Art(240, 230)
    house(s, 18, 222, 72, "s_mint", "leaf", 220)
    s.part("s_white", both(poly([(84, 44), (88, 14), (108, 32)]), poly([(156, 44), (152, 14), (132, 32)]), ell(120, 50, 40, 30)), 8)  # the roof is a cat
    s.part("s_pink", both(poly([(89, 35), (91, 22), (100, 31)]), poly([(151, 35), (149, 22), (140, 31)])), 1, False)
    s.dots(OUT, [(x + i, y) for x in (104, 132) for i in range(5) for y in range(44, 51)] + [(118 + i, 56) for i in range(5)] + [(120, 57), (120, 58), (116, 60), (117, 61), (118, 61), (119, 60), (121, 60), (122, 61), (123, 61), (124, 60)])
    s.dots(WHITE, [(x + i, 45 + j) for x in (105, 133) for i in range(2) for j in range(2)])
    glass(s, 30, 124, 94, 188)
    glass(s, 146, 124, 210, 188)
    s.part("dark", both(ell(46, 162, 4, 4), ell(62, 162, 4, 4)), 1)  # a panda and a unicorn wait inside
    s.part("s_white", both(ell(54, 170, 13, 12), ell(54, 184, 15, 8)), 4)
    s.part("dark", both(ell(49, 169, 3, 4), ell(59, 169, 3, 4)), 1, False)
    s.part("red", ell(80, 183, 5, 5), 2)
    s.part("s_white", both(ell(176, 172, 11, 9), ell(186, 176, 6, 5), ell(170, 184, 14, 7)), 4)
    s.part("s_banana", poly([(178, 164), (184, 150), (184, 166)]), 1)
    s.part("s_pink", both(ell(167, 166, 4, 5), ell(164, 174, 4, 5)), 1)
    s.dots(OUT, [(180, y) for y in (170, 171, 172)])
    entry(s, 120, 219, "leaf")
    awning(s, 18, 222, 94, "s_mint", "s_white")
    return s, (120, 220)


def carshop():  # a showroom with a car on the roof
    s = Art(250, 230)
    house(s, 14, 236, 78, "s_night", "s_cyan", 220)
    s.part("steel", box(66, 62, 184, 70), 2)
    s.part("red", both(poly([(70, 52), (92, 50), (104, 34), (142, 34), (156, 50), (180, 54), (182, 62), (68, 62)])), 8)
    s.part("s_cyan", both(poly([(98, 49), (107, 38), (121, 38), (121, 49)]), poly([(126, 49), (126, 38), (140, 38), (149, 49)])), 2)
    for x in (92, 158):
        s.part("dark", ell(x, 62, 10, 9), 3)
        s.part("s_banana", ell(x, 62, 5, 4.6), 2)
    s.part("s_banana", star(37, 56, 14), 3)
    s.part("s_banana", star(213, 56, 14), 3)
    glass(s, 28, 116, 152, 200)
    s.part("s_lime", ell(90, 194, 50, 6), 2)  # turntable
    s.part("s_pink", both(poly([(48, 178), (66, 174), (78, 158), (106, 158), (118, 174), (134, 179), (134, 190), (48, 190)])), 7)
    s.part("s_cyan", poly([(72, 173), (81, 162), (103, 162), (112, 173)]), 2)
    for x in (64, 118):
        s.part("dark", ell(x, 189, 8, 8), 3)
        s.part("s_white", ell(x, 189, 4, 4), 1)
    entry(s, 196, 219, "s_cyan")
    awning(s, 14, 236, 90, "s_cyan", "s_night")
    bulbs(s, [(22 + i * 15.8, 74) for i in range(14)])
    return s, (125, 220)


def stall(kind):  # food stalls
    look = {"ramen": ("red", "s_white", "wood"), "taco": ("s_lime", "bill", "s_choco"), "sundae": ("s_pink", "s_white", "s_lilac"), "burger": ("s_banana", "red", "s_choco"),
            "sushi": ("s_night", "s_white", "wood"), "boba": ("s_lilac", "s_mint", "s_choco")}[kind]
    s = Art(190, 200)
    s.part(look[2], both(box(20, 80, 28, 188), box(162, 80, 170, 188)), 3)
    s.part("dark", box(28, 100, 162, 150), 4)
    s.part("s_banana", both(ell(60, 112, 5, 6), ell(130, 112, 5, 6)), 2)  # warm lamps
    for i in range(5):
        s.part(("s_white", "s_cyan", "s_peach")[i % 3], ell(48 + i * 24, 140, 7, 5), 1)
    s.part(look[2], box(14, 146, 176, 190), 8)
    s.part("s_white", box(10, 142, 180, 151), 3)
    for i in range(7):
        s.part(look[i % 2], poly([(22 + i * 21, 153), (43 + i * 21, 153), (32.5 + i * 21, 166)]), 2)
    awning(s, 10, 180, 78, look[0], look[1])
    dish(s, kind, 95, 44, 1.9)
    return s, (95, 190)


def dish(s, kind, x, y, k=1.0):  # the meal, also as a sign on the roof
    e = lambda dx, dy, rx, ry: ell(x + dx * k, y + dy * k, rx * k, ry * k)
    p = lambda *pts: poly([(x + a * k, y + b * k) for a, b in pts])
    if kind == "ramen":
        s.part("s_banana", e(0, -2, 15, 6), 3)
        s.part("s_white", e(-6, -5, 4.6, 4), 2)
        s.part("bill", e(-6, -5, 2.2, 2), 1, False)
        s.part("s_pink", e(5, -5, 4, 3), 1)
        s.part("leaf", p((8, -3), (13, -10), (15, -3)), 1)
        s.part("red", p((-17, -2), (17, -2), (11, 13), (-11, 13)), 6)
        s.part("s_white", p((-15, 3), (15, 3), (14, 6), (-14, 6)), 1, False)
        s.part("wood", p((4, -4), (18, -18), (20, -16), (7, -3)), 1)
    if kind == "taco":
        s.part("leaf", both(*[e(i * 5, -7 + abs(i) * 2, 4.5, 4) for i in range(-3, 4)]), 2)
        s.part("red", both(e(-7, -7, 3, 3), e(6, -8, 3, 3)), 1)
        s.part("s_banana", both(p((-18, 11), (-17, 1), (-10, -5), (0, -7), (10, -5), (17, 1), (18, 11))), 6)
        s.dots(RAMP["s_banana"][0], [(round(x + a * k), round(y + b * k)) for a, b in ((-9, 2), (-2, 5), (5, 0), (10, 6), (-5, 8))])
    if kind == "sundae":
        s.part("s_pink", e(-6, -5, 7.5, 7), 4)
        s.part("s_white", e(6, -5, 7.5, 7), 4)
        s.part("s_mint", e(0, -12, 7, 6.5), 4)
        s.part("red", e(0, -19, 3, 3), 2)
        s.part("s_cyan", p((-14, -1), (14, -1), (7, 11), (-7, 11)), 5)
        s.part("s_white", e(0, 13, 9, 2.6), 2)
        s.dots(WHITE, [(round(x + a * k), round(y + b * k)) for a, b in ((-9, 2), (-8, 4), (-7, 6))])
    if kind == "burger":
        s.part("s_choco", p((-16, 8), (16, 8), (13, 14), (-13, 14)), 3)
        s.part("s_bark", p((-17, 3), (17, 3), (17, 8), (-17, 8)), 2)
        s.part("s_banana", p((-17, 1), (17, 1), (10, 6), (4, 2), (-6, 6)), 1)
        s.part("s_lime", both(*[e(i * 6, 0, 4, 2.6) for i in range(-3, 4)]), 1)
        s.part("s_choco", both(e(0, -5, 17, 10)), 5) if False else s.part("bill", p((-17, -1), (-15, -9), (-7, -14), (7, -14), (15, -9), (17, -1)), 6)
        s.dots(RAMP["s_banana"][3], [(round(x + a * k) + i, round(y + b * k)) for a, b in ((-8, -9), (0, -11), (7, -8), (-2, -6)) for i in (0, 1)])
    if kind == "sushi":
        s.part("wood", p((-20, 8), (20, 8), (18, 13), (-18, 13)), 2)
        for dx, ramp in ((-11, "bill"), (11, "red")):
            s.part("s_white", e(dx, 4, 8, 5), 3)
            s.part(ramp, e(dx, -1, 9, 4), 3)
            s.part("dark", p((dx - 2, -5), (dx + 2, -5), (dx + 2, 8), (dx - 2, 8)), 1, False)
        s.part("dark", e(0, -9, 7, 6), 3)
        s.part("s_white", e(0, -10, 5.4, 4.2), 2)
        s.part("s_lime", e(0, -10, 2.4, 2), 1, False)
    if kind == "boba":
        s.part("s_pink", p((2, -12), (7, -24), (10, -23), (6, -12)), 1)
        s.part("s_choco", p((-11, -10), (11, -10), (8, 14), (-8, 14)), 5)
        s.part("s_peach", p((-11, -10), (11, -10), (9.5, 3), (-9.5, 3)), 3, False)
        s.part("dark", both(*[e(dx, dy, 2, 2) for dx, dy in ((-5, 11), (0, 12), (5, 11), (-3, 7), (3, 7), (-6, 6), (6, 5))]), 1, False)
        s.part("s_white", both(e(0, -11, 13, 3), e(0, -13, 9, 4)), 2)

    if kind == "buns":
        s.part("wood", p((-19, 1), (19, 1), (17, 13), (-17, 13)), 4)
        s.part("s_banana", p((-19, 5), (19, 5), (18, 8), (-18, 8)), 1, False)
        for dx, dy in ((-10, -2), (10, -2), (0, -8)):
            s.part("s_white", both(e(dx, dy, 8, 6.4), p((dx - 3, dy - 5), (dx, dy - 10), (dx + 3, dy - 5))), 4)
        s.dots(RAMP["s_pink"][1], [(round(x + a * k), round(y + b * k)) for a, b in ((-13, -1), (-7, -1), (7, -1), (13, -1), (-3, -7), (3, -7))])
    if kind == "waffle":
        s.part("bill", both(p((-15, -11), (15, -11), (15, 13), (-15, 13)), e(0, 1, 17, 12)), 5)
        for dx in (-9, 0, 9):
            for dy in (-6, 1, 8):
                s.part("s_choco", p((dx - 2.6, dy - 2), (dx + 2.6, dy - 2), (dx + 2.6, dy + 2), (dx - 2.6, dy + 2)), 1, False)
        s.part("s_banana", p((-5, -9), (6, -9), (6, -2), (3, 6), (1, -1), (-2, 2), (-5, -3)), 2)
        s.part("s_white", e(1, -10, 5, 3.6), 2)
        s.part("s_night", both(e(-9, -11, 3, 3), e(10, -10, 3, 3)), 1)
    if kind == "pie":
        s.part("s_cyan", p((-19, 4), (19, 4), (14, 14), (-14, 14)), 4)
        s.part("bill", both(e(0, 1, 18, 9), *[e(i * 6, 4, 4, 3.6) for i in range(-3, 4)]), 5)
        s.part("s_choco", both(p((-9, -4), (-7, -5), (-4, 2), (-6, 3)), p((-1, -5), (1, -5), (1, 2), (-1, 2)), p((9, -4), (7, -5), (4, 2), (6, 3))), 1, False)
        s.part("c_amethyst", p((-8, -5), (-5, -15), (-1, -5)), 2)
        s.part("c_jade", p((0, -5), (4, -18), (8, -5)), 2)
    if kind == "skewer":
        s.part("wood", p((-17, 15), (-15, 17), (18, -18), (16, -20)), 1)
        for dx, dy, ramp in ((-9, 8, "red"), (-3, 2, "s_choco"), (3, -5, "s_lime"), (9, -11, "red")):
            s.part(ramp, e(dx, dy, 7, 6.4), 3)
        s.part("dark", both(p((-9, -13), (-19, -19), (-17, -10), (-20, -4), (-13, -6), (-10, -3)), p((-7, -13), (3, -19), (1, -10), (4, -4), (-3, -6), (-6, -3)), e(-8, -8, 4, 5)), 1)
        s.dots(RAMP["red"][2], [(round(x - 10 * k), round(y - 9 * k)), (round(x - 6 * k), round(y - 9 * k))])
    if kind == "shavedice":
        s.part("s_cyan", both(e(0, -5, 14, 11), e(0, -13, 8, 7)), 6)
        s.part("s_pink", both(e(-7, -5, 6, 8), e(-2, -14, 5, 4)), 2, False)
        s.part("s_white", both(e(7, -3, 5, 5), e(1, -18, 4, 3)), 2, False)
        s.part("s_night", p((-15, 2), (15, 2), (9, 13), (-9, 13)), 5)
        s.part("s_white", p((-6, 13), (6, 13), (8, 16), (-8, 16)), 1)
        s.dots(WHITE, [(round(x + a * k), round(y + b * k)) for a, b in ((-3, 6), (-3, 8), (-4, 7), (-2, 7), (5, 7))])
    if kind == "pancakes":
        s.part("s_white", e(0, 12, 20, 4), 2)
        for dy in (9, 4, -1):
            s.part("bill", both(e(0, dy, 16, 5.4), p((-16, dy - 2), (16, dy - 2), (16, dy), (-16, dy))), 3)
        s.part("s_choco", both(e(0, -3, 11, 3), p((-10, -3), (-6, -3), (-7, 7), (-9, 7)), p((5, -3), (9, -3), (8, 3), (6, 3))), 1)
        s.part("s_banana", p((-4, -8), (4, -8), (5, -3), (-5, -3)), 2)
        s.part("s_white", both(e(-13, -11, 5.4, 3), e(-16, -14, 3.6, 2.4), e(13, -11, 5.4, 3), e(16, -14, 3.6, 2.4)), 1)


def meal(kind):
    s = Art(44, 48)
    dish(s, kind, 22, 28)
    return s, (22, 43)


def food(kind):  # the same, small enough to hold
    s = Art(34, 36)
    dish(s, kind, 17, 22, 0.72)
    return s, (17, 24)


def citybus():
    s = Art(150, 110)
    s.part("s_pink", both(box(12, 26, 138, 90), ell(20, 30, 9, 8), ell(130, 30, 9, 8)), 10)
    s.part("s_white", box(12, 62, 138, 67), 2, False)
    for x in (20, 46, 72):
        s.part("s_night", box(x, 34, x + 21, 55), 3)
        s.dots((132, 140, 214), [(x + 4 + i + (54 - y) // 2, y) for y in range(37, 53) for i in (0, 1)])
    s.part("s_night", box(116, 34, 137, 58), 3)
    s.part("s_banana", box(98, 36, 112, 88), 3)
    s.part("s_cyan", both(box(22, 10, 96, 25)), 4)  # a sign on the roof: a bag and glasses
    s.part("s_banana", both(box(32, 14, 42, 23)), 2)
    s.part("dark", both(ell(60, 18, 5, 4), ell(72, 18, 5, 4), box(56, 15, 76, 17)), 1)
    s.part("red", star(87, 18, 5.5), 1)
    s.part("s_banana", ell(138, 74, 4, 4), 2)
    for x in (38, 114):
        s.part("dark", ell(x, 90, 12, 12), 4)
        s.part("s_white", ell(x, 90, 6, 6), 2)
    return s, (75, 101)


def streetarch(name):  # over the way into each map
    s = Art(260, 170)
    one, two = {"street": ("s_pink", "s_cyan"), "food": ("bill", "s_banana"), "fair": ("s_lilac", "s_pink"), "mine": ("wood", "c_amethyst")}[name]
    for x in (28, 232):
        s.part(one, box(x - 9, 50, x + 9, 156), 5)
        s.part(two, box(x - 13, 148, x + 13, 162), 3)
        s.part(two, ell(x, 46, 12, 12), 4)
    s.part(one, both(poly([(28, 62), (60, 36), (130, 24), (200, 36), (232, 62), (232, 76), (200, 54), (130, 44), (60, 54), (28, 76)])), 6)
    s.part(two, star(130, 34, 24), 5) if name != "food" else dish(s, "ramen", 130, 34, 1.3)
    bulbs(s, [(130 + d * i * 16, 34 + (i * 16) ** 2 * 0.0026) for i in range(2, 7) for d in (-1, 1)])
    return s, (130, 162)


def cityfountain():
    s = Art(180, 150)
    s.part("s_white", ell(90, 116, 80, 27), 8)
    s.part("s_cyan", ell(90, 111, 70, 20), 5)
    s.part("s_lilac", box(80, 60, 100, 112), 4)
    s.part("s_white", ell(90, 76, 36, 11), 5)
    s.part("s_cyan", ell(90, 73, 30, 7), 3)
    s.part("s_pink", star(90, 34, 28), 7)
    s.part("s_banana", star(90, 34, 13), 3, False)
    for d in (-1, 1):
        for i in range(3):
            s.dots(RAMP["s_cyan"][3], [(round(90 + d * (18 + i * 7 + t * 0.35)), 78 + t) for t in range(0, 30, 2)])
    return s, (90, 138)


def parasol():
    s = Art(110, 104)
    s.part("s_white", ell(55, 80, 34, 12), 5)
    s.part("steel", both(box(53, 20, 57, 96), ell(55, 96, 14, 4)), 2)
    for i in range(6):
        s.part("s_pink" if i % 2 else "s_white", poly([(55, 6), (7 + i * 16, 38), (23 + i * 16, 38)]), 3)
    s.part("s_banana", ell(55, 6, 4, 4), 2)
    s.part("s_cyan", box(34, 68, 41, 79), 2)
    s.part("bill", ell(72, 76, 8, 4), 2)
    return s, (55, 98)


def flowerbox():
    s = Art(90, 50)
    s.part("s_lilac", box(8, 28, 82, 46), 5)
    s.part("leaf", both(*[ell(14 + i * 9, 25, 7, 7) for i in range(8)]), 4)
    for i in range(9):
        s.part(("s_pink", "s_banana", "s_white", "s_cyan")[i % 4], ell(12 + i * 8.3, 20 + (i % 3) * 4, 3.4, 3.2), 1)
    return s, (45, 45)


# ---------- the fun fair ----------
FERRIS = (170, 170, 140)  # middle and size of the wheel on its picture. game.js turns it


def ferris():
    s = Art(340, 380)
    x, y, r = FERRIS
    s.part("s_lilac", both(poly([(x - 7, y), (x + 7, y), (x - 84, 356), (x - 102, 356)]), poly([(x - 7, y), (x + 7, y), (x + 102, 356), (x + 84, 356)])), 5)
    s.part("s_pink", box(x - 66, 268, x + 66, 278), 3)
    s.part("s_white", box(40, 346, 300, 366), 5)
    s.part("s_pink", both(box(40, 340, 300, 348)), 2)
    s.part("s_banana", both(box(132, 300, 208, 346)), 5)
    s.part("s_night", box(140, 308, 200, 346), 3)
    s.part("red", poly([(124, 302), (170, 282), (216, 302)]), 4)
    return s, (170, 366)


def cabin(ramp):
    s = Art(38, 42)
    s.part("steel", poly([(17, 0), (21, 0), (28, 12), (10, 12)]), 1)
    s.part(ramp, both(ell(19, 14, 15, 6), box(4, 13, 34, 18)), 3)
    s.part("s_night", box(7, 17, 31, 27), 2)
    s.part(ramp, both(box(4, 26, 34, 34), ell(19, 34, 15, 5)), 5)
    return s, (19, 2)


def coasterhouse():
    s = Art(330, 250)
    pts = [(6, 190), (40, 160), (74, 74), (108, 34), (142, 60), (176, 150), (208, 176), (236, 130), (262, 96), (292, 110), (322, 176)]
    curve = []
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        for k in range(12):
            t = k / 12
            curve.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    for px, py in curve[::7]:
        s.part("s_white", box(px - 2, py, px + 2, 232), 2)
    for (x0, y0), (x1, y1) in zip(curve[::14], curve[14::14]):
        s.part("s_white", poly([(x0, y0 + 40), (x0 + 3, y0 + 40), (x1, min(230, y1 + 90)), (x1 - 3, min(230, y1 + 90))]), 1)
    s.part("red", both(poly([(a, b - 5) for a, b in curve] + [(a, b + 3) for a, b in reversed(curve)])), 3)
    for i, ramp in enumerate(("s_cyan", "s_banana", "s_lime")):  # the train at the top
        k = 34 + i * 7
        px, py = curve[k]
        s.part(ramp, both(box(px - 12, py - 22, px + 11, py - 6)), 4)
        s.part("dark", both(ell(px - 6, py - 5, 3.5, 3.5), ell(px + 6, py - 5, 3.5, 3.5)), 1)
        s.part("s_peach", ell(px, py - 25, 5, 5), 2)
    s.part("s_banana", box(96, 176, 236, 236), 7)
    s.part("s_night", both(box(108, 188, 160, 236), box(172, 188, 224, 236)), 4)
    s.part("red", poly([(86, 180), (166, 150), (246, 180)]), 5)
    s.part("s_banana", star(166, 170, 10), 2)
    return s, (165, 238)


def haunted():
    s = Art(260, 280)
    s.part("s_dirt", box(40, 110, 220, 262), 10)
    s.part("s_dirt", box(16, 74, 74, 262), 8)
    s.part("s_dirt", box(186, 84, 244, 262), 8)
    s.part("s_night", poly([(4, 80), (45, 6), (86, 80)]), 7)
    s.part("s_night", poly([(176, 90), (215, 30), (254, 90)]), 7)
    s.part("s_night", poly([(60, 114), (92, 74), (168, 74), (200, 114)]), 7)
    for i in range(7):
        s.dots(RAMP["s_dirt"][0], [(44 + i * 27 + j, 130 + (i % 3) * 32) for j in range(12)])
    for x, y, w in ((45, 118, 12), (215, 124, 12), (45, 172, 10), (215, 178, 10)):  # crooked, lit windows
        s.part("dark", poly([(x - w - 3, y - 17), (x + w, y - 20), (x + w + 3, y + 17), (x - w, y + 19)]), 2)
        s.part("s_lime", poly([(x - w, y - 14), (x + w - 3, y - 16), (x + w, y + 14), (x - w + 3, y + 15)]), 3)
        s.dots(OUT, [(x, j) for j in range(y - 14, y + 15)] + [(i, y) for i in range(x - w + 2, x + w - 2)])
    s.part("s_white", both(ell(130, 124, 25, 24), box(105, 124, 155, 146), ell(113, 146, 8, 7), ell(130, 146, 8, 7), ell(147, 146, 8, 7)), 7)  # a big friendly ghost
    s.dots(OUT, [(x + i, y) for x in (119, 135) for i in range(6) for y in range(116, 126)] + [(127 + i, 131 + j) for i in range(7) for j in range(5)])
    s.part("s_pink", both(ell(114, 130, 4, 2.4), ell(147, 130, 4, 2.4)), 1, False)
    s.part("dark", both(ell(130, 208, 30, 30), box(100, 208, 160, 262)), 4)  # a mouth for a door
    s.part("s_white", both(*[poly([(104 + i * 9, 186 - (8 - abs(i - 2.5) * 3)), (113 + i * 9, 186 - (8 - abs(i - 2.5) * 3)), (108.5 + i * 9, 200 - (8 - abs(i - 2.5) * 3))]) for i in range(6)]), 2)
    s.part("red", poly([(118, 262), (142, 262), (136, 226), (124, 226)]), 3)
    for x in (84, 176):
        s.part("bill", both(ell(x, 252, 15, 12)), 5)
        s.part("leaf", box(x - 2, 236, x + 2, 242), 1)
        s.dots(RAMP["s_banana"][3], [(x + d * 6 + i, 249 + j) for d in (-1, 1) for i in (-1, 0, 1) for j in range(3 - abs(i))] + [(x + i, 256 + abs(i) % 2) for i in range(-6, 7)])
    return s, (130, 264)


def zombiegate():
    s = Art(250, 210)
    for x in (30, 220):
        s.part("s_grave", box(x - 15, 74, x + 15, 194), 7)
        s.part("s_grave", box(x - 20, 66, x + 20, 78), 4)
        s.part("s_lime", ell(x, 56, 9, 11), 3)
        s.part("s_white", ell(x, 58, 4, 5), 1, False)
    s.part("dark", both(*[box(52 + i * 13, 100, 56 + i * 13, 194) for i in range(12)], box(46, 116, 204, 121), box(46, 176, 204, 181)), 2)
    s.part("s_bark", poly([(20, 42), (228, 34), (232, 84), (24, 90)]), 6)
    s.part("s_lime", both(ell(125, 62, 23, 21), box(108, 62, 142, 80)), 6)  # a zombie looks over the sign
    s.part("s_night", both(poly([(103, 54), (108, 38), (125, 34), (143, 39), (147, 54), (137, 46), (128, 52), (118, 45)])), 3)
    s.part("s_white", both(ell(116, 62, 7, 7), ell(135, 62, 5.5, 5.5)), 2)
    s.dots(OUT, [(117 + i, 62 + j) for i in range(3) for j in range(3)] + [(134 + i, 61 + j) for i in range(2) for j in range(2)] + [(x, 74) for x in range(115, 138)])
    s.part("s_white", both(box(119, 74, 123, 78), box(130, 74, 134, 78)), 1, False)
    for x, y in ((46, 63), (76, 60), (174, 58), (206, 56)):  # tomatoes hit the sign
        s.part("red", star(x, y, 12, 7, 7), 3)
    for x, tall in ((66, 24), (184, 28)):
        s.part("s_grave", both(box(x - 13, 194 - tall, x + 13, 198), ell(x, 194 - tall, 13, 11)), 4)
        s.dots(OUT, [(x, y) for y in range(182 - tall, 196 - tall)] + [(x + i, 186 - tall) for i in range(-4, 5)])
    return s, (125, 198)


def duckstall():
    s = Art(250, 210)
    s.part("s_night", box(26, 84, 224, 150), 5)
    for r, (y, ramp) in enumerate(((108, "s_cyan"), (136, "deep"))):
        for i in range(4):
            dx = 48 + i * 48 + r * 12
            s.part("s_banana", both(ell(dx, y - 6, 10, 7), ell(dx + 8, y - 14, 6, 6)), 3)
            s.part("bill", ell(dx + 15, y - 13, 4, 2), 1)
            s.dots(OUT, [(dx + 9, y - 16), (dx + 9, y - 15)])
        s.part("s_cyan", both(*[ell(34 + i * 14, y + 4, 9, 7) for i in range(14)]), 3)
    s.part("red", box(14, 146, 236, 200), 8)
    s.part("s_white", box(8, 140, 242, 152), 4)
    for x in (60, 125, 190):
        s.part("s_white", ell(x, 176, 17, 17), 3)
        s.part("red", ell(x, 176, 12, 12), 2)
        s.part("s_white", ell(x, 176, 7, 7), 1, False)
        s.part("red", ell(x, 176, 3, 3), 1, False)
    s.part("wood", both(box(16, 70, 26, 142), box(224, 70, 234, 142)), 3)
    awning(s, 6, 244, 66, "red", "s_white")
    s.part("s_banana", star(125, 34, 28), 6)
    s.part("red", ell(125, 35, 9, 9), 2, False)
    return s, (125, 200)


def carousel():
    s = Art(200, 210)
    s.part("s_white", ell(100, 182, 84, 18), 6)
    s.part("s_pink", ell(100, 176, 82, 16), 4)
    s.part("s_banana", box(90, 70, 110, 176), 4)
    for i, (x, y, ramp) in enumerate(((50, 128, "s_cyan"), (76, 146, "s_lilac"), (126, 144, "s_mint"), (152, 126, "s_peach"))):
        s.part("gold", box(x - 1.5, 76, x + 1.5, 180), 1)
        s.part(ramp, both(ell(x, y, 15, 8), poly([(x + 6, y - 2), (x + 10, y - 20), (x + 20, y - 16), (x + 15, y + 2)]), box(x - 12, y, x - 8, y + 16), box(x + 8, y, x + 12, y + 14)), 4)
        s.part("red", ell(x, y - 6, 6, 3.6), 1)
        s.dots(OUT, [(x + 14, y - 14), (x + 14, y - 13)])
    for i in range(8):
        s.part("s_pink" if i % 2 else "s_white", poly([(100, 14), (12 + i * 22, 74), (34 + i * 22, 74)]), 4)
    s.part("s_banana", both(*[ell(23 + i * 22, 76, 11, 7) for i in range(8)]), 3)
    s.part("red", star(100, 12, 11), 3)
    return s, (100, 194)


def balloons():
    s = Art(80, 120)
    for i, (x, y, ramp) in enumerate(((22, 36, "red"), (54, 28, "s_cyan"), (38, 18, "s_banana"), (30, 54, "s_lime"), (56, 52, "s_pink"))):
        s.dots((120, 110, 150), [(round(x + (40 - x) * t / 40), round(y + (100 - y) * t / 40)) for t in range(41)])
        s.part(ramp, both(ell(x, y, 12, 14), poly([(x - 3, y + 17), (x + 3, y + 17), (x, y + 12)])), 5)
        s.dots(WHITE, [(x - 5, y - 6), (x - 4, y - 7), (x - 5, y - 5)])
    s.part("s_lilac", box(30, 98, 50, 114), 4)
    return s, (40, 113)


# ---------- the mine ----------
def crystal(kind):
    s = Art(72, 78)
    s.part("s_dirt", both(ell(36, 66, 27, 8), poly([(12, 66), (20, 54), (34, 58), (50, 52), (60, 66)])), 4)
    if kind == "empty":
        s.dots(RAMP["s_dirt"][3], [(24, 60), (25, 59), (44, 60), (45, 59), (46, 60), (34, 63)])
        return s, (36, 70)
    ramp = RAMP["c_" + kind]
    for x, y, w, tall, lean in ((18, 62, 7, 24, -9), (54, 62, 7, 26, 10), (27, 62, 8, 38, -5), (45, 63, 8, 34, 6), (36, 64, 10, 52, 1)):
        tx, ty = x + lean, y - tall
        s.part("c_" + kind, poly([(x - w, y), (tx - w * 0.9, ty + w * 1.3), (tx, ty), (tx + w * 0.9, ty + w * 1.3), (x + w, y)]), 5)
        s.dots(ramp[3], [(round(tx - w * 0.35 + (x - tx) * t / 20), round(ty + w + (y - 5 - ty - w) * t / 20)) for t in range(18)])
        s.dots(ramp[0], [(round(tx + w * 0.4 + (x - tx) * t / 20), round(ty + w * 1.4 + (y - 3 - ty - w) * t / 20)) for t in range(18)])
    if kind == "prism":
        for i, name in enumerate(("c_ruby", "c_amber", "c_jade", "c_sapphire")):
            s.dots(RAMP[name][2], [(px, 58 - i * 9 + j) for px in range(22, 52) for j in (0, 1) if s.px[58 - i * 9 + j, px, 3] and (px + j) % 2])
    return s, (36, 70)


def gem(kind):  # in your hand and on price tags
    s = Art(24, 24)
    s.part("c_" + kind, poly([(12, 1), (21, 8), (18, 19), (12, 23), (6, 19), (3, 8)]), 4)
    s.dots(RAMP["c_" + kind][3], [(8 + i, 7 + j) for i in range(4) for j in range(3 - i // 2)])
    s.dots(RAMP["c_" + kind][0], [(12 + i, 21 - i * 2) for i in range(6)] + [(4 + i, 9) for i in range(17)])
    return s, (12, 12)


def gemshop():
    s = Art(260, 240)
    house(s, 24, 236, 84, "s_bark", "wood", 228)
    for x, tall, kind, lean in ((44, 40, "ruby", -5), (74, 56, "amber", -3), (188, 58, "jade", 4), (216, 42, "sapphire", 6), (106, 66, "amethyst", -2), (154, 66, "amethyst", 3), (130, 80, "prism", 0)):
        s.part("c_" + kind, poly([(x - 11, 84), (x + lean - 10, 84 - tall + 15), (x + lean, 84 - tall), (x + lean + 10, 84 - tall + 15), (x + 11, 84)]), 5)
        s.dots(RAMP["c_" + kind][3], [(round(x + lean - 4), y) for y in range(84 - tall + 13, 78)])
    glass(s, 38, 130, 100, 194, "wood")
    glass(s, 160, 130, 222, 194, "wood")
    s.part("s_white", poly([(50, 190), (52, 170), (62, 176), (69, 164), (76, 176), (86, 170), (88, 190)]), 2)  # a tiara
    s.part("s_banana", poly([(50, 184), (52, 166), (62, 173), (69, 158), (76, 173), (86, 166), (88, 184)]), 3)
    s.part("c_ruby", ell(69, 176, 4, 4), 1)
    s.part("s_banana", ell(191, 150, 18, 6), 2)  # an angel band
    s.part("dark", ell(191, 150, 12, 3), 1, False)
    s.part("c_sapphire", poly([(178, 190), (200, 164), (206, 168), (186, 192)]), 2)
    s.part("gold", poly([(174, 180), (190, 192), (187, 195), (172, 184)]), 1)
    s.part("wood", both(ell(130, 180, 24, 22), box(106, 180, 154, 227)), 5)
    s.part("c_amethyst", both(ell(130, 182, 15, 14), box(115, 182, 145, 208)), 3)
    s.part("gold", ell(148, 214, 2.6, 2.6), 1)
    awning(s, 24, 236, 100, "c_amethyst", "s_banana")
    return s, (130, 228)


def minehouse():  # the way down, seen from the street
    s = Art(230, 220)
    s.part("s_dirt", both(ell(115, 126, 98, 84), box(17, 126, 213, 206)), 14)
    s.part("s_dirt", both(ell(52, 170, 44, 38), ell(182, 172, 42, 36)), 8)
    for x, y, kind, k, lean in ((52, 84, "ruby", 1, -8), (178, 86, "jade", 1, 8), (90, 54, "amethyst", 1.2, -3), (144, 54, "sapphire", 1.2, 4), (32, 140, "amber", 0.8, -8), (202, 142, "prism", 0.9, 8)):
        s.part("c_" + kind, poly([(x - 9 * k, y + 12), (x + lean - 8 * k, y - 16 * k), (x + lean, y - 30 * k), (x + lean + 8 * k, y - 16 * k), (x + 9 * k, y + 12)]), 4)
        s.dots(RAMP["c_" + kind][3], [(round(x + lean - 3), j) for j in range(round(y - 18 * k), y + 6)])
    s.part("dark", both(ell(115, 150, 42, 42), box(73, 150, 157, 206)), 5)
    s.part("s_banana", ell(115, 160, 16, 14), 3, False)
    s.part("dark", ell(115, 170, 18, 12), 1, False)
    s.part("wood", both(box(66, 116, 78, 206), box(152, 116, 164, 206)), 4)
    s.part("wood", box(58, 104, 172, 120), 5)
    s.part("s_white", poly([(98, 111), (128, 92), (132, 97), (102, 116)]), 1)  # crossed picks
    s.part("steel", poly([(118, 88), (134, 92), (138, 108), (131, 96)]), 2)
    s.part("steel", both(poly([(92, 204), (99, 204), (110, 172), (108, 172)]), poly([(131, 204), (138, 204), (122, 172), (120, 172)])), 1)
    return s, (115, 206)


def minecart():
    s = Art(110, 86)
    for x, kind in ((30, "ruby"), (46, "jade"), (64, "sapphire"), (80, "amber"), (55, "amethyst")):
        s.part("c_" + kind, poly([(x - 9, 42), (x - 7, 22 - (x == 55) * 8), (x, 12 - (x == 55) * 8), (x + 7, 22 - (x == 55) * 8), (x + 9, 42)]), 3)
    s.part("s_bark", poly([(12, 36), (98, 36), (88, 70), (22, 70)]), 7)
    s.part("steel", box(8, 32, 102, 40), 3)
    for x in (34, 76):
        s.part("dark", ell(x, 72, 9, 9), 3)
        s.part("steel", ell(x, 72, 4, 4), 1)
    return s, (55, 80)


def minelamp():
    s = Art(50, 80)
    s.part("wood", box(22, 18, 28, 74), 3)
    s.part("wood", box(22, 18, 42, 23), 2)
    s.part("s_banana", ell(38, 34, 7, 9), 3)
    s.part("s_white", ell(38, 35, 3, 4), 1, False)
    s.part("steel", both(box(31, 23, 45, 27), box(32, 42, 44, 45)), 1)
    return s, (25, 74)


def stalagmite():
    s = Art(80, 90)
    s.part("s_dirt", both(poly([(8, 82), (22, 40), (30, 82)]), poly([(24, 82), (42, 8), (60, 82)]), poly([(50, 82), (62, 48), (74, 82)])), 7)
    return s, (40, 80)


# ---------- everything you meet inside the rides ----------
def spook(what):
    kind, pose = what[:-1], int(what[-1])
    s = Art(110, 130)
    k = pose * 3
    big = lambda x, y, r=9: (s.part("s_white", ell(x, y, r, r * 1.1), 3), s.dots(OUT, [(round(x) + i, round(y) + j) for i in range(-1, 3) for j in range(-1, 4)]))
    if kind in ("walker", "bride", "miner"):  # zombies, more cute than scary
        cloth, hair = {"walker": ("teal", "s_night"), "bride": ("s_white", "s_pink"), "miner": ("bill", "s_banana")}[kind]
        for d in (-1, 1):
            s.part("s_bark", box(55 + d * 11 - 6, 96, 55 + d * 11 + 6, 122 - (k if d > 0 else 3 - k)), 3)
        s.part(cloth, poly([(34, 68), (76, 68), (82 if kind != "bride" else 90, 108), (28 if kind != "bride" else 20, 108)]), 8)
        s.dots(RAMP[cloth][0], [(40 + i * 4, 106 - (i * 7) % 5 + j) for i in range(9) for j in range(4)])
        for d in (-1, 1):  # arms reach for you
            s.part(cloth, ell(55 + d * 24, 74 + k, 9, 8), 3)
            s.part("s_lime", both(ell(55 + d * 27, 84 + k * d, 8, 10), ell(55 + d * 27, 93 + k * d, 9, 7)), 4)
        s.part("s_lime", both(ell(55, 44, 32, 28), box(32, 44, 78, 68)), 10)
        s.part("s_lime", both(ell(23, 48, 5, 7), ell(87, 48, 5, 7)), 2)
        if kind == "miner":
            s.part("s_banana", both(ell(55, 28, 31, 19), box(24, 26, 86, 32)), 6)
            s.part("s_white", ell(55, 22, 8, 8), 2)
        else:
            s.part(hair, poly([(24, 40), (26, 20), (42, 11), (60, 8), (78, 16), (86, 40), (76, 30), (66, 36), (54, 26), (42, 35), (32, 29)]), 5)
        if kind == "bride":
            s.part("s_white", both(ell(30, 40, 9, 22), ell(82, 40, 9, 22)), 4)
            s.part("red", both(ell(40, 15, 5, 5), ell(52, 11, 5, 5), ell(64, 13, 5, 5)), 2)
        big(43, 46, 9)
        big(68, 47, 7)
        s.dots(OUT, [(x, 62 + (x // 5) % 2) for x in range(42, 70)])
        s.part("s_white", both(box(47, 61, 52, 66), box(59, 61, 63, 65)), 1, False)
        s.dots(RAMP["s_lime"][0], [(74 + i, 31 + i % 2) for i in range(8)] + [(30, 58), (31, 58), (30, 59)])
    if kind == "ghost":
        s.part("s_white", both(ell(55, 46, 34, 34), box(21, 46, 89, 94), *[ell(29 + i * 17, 94 + (k if i % 2 else 3 - k), 9, 11) for i in range(4)]), 10)
        s.part("s_white", both(ell(16, 62 - k, 10, 7), ell(94, 62 - k, 10, 7)), 4)
        s.dots(OUT, [(x + i, y) for x in (38, 62) for i in range(10) for y in range(36, 52) if abs(i - 4.5) / 5 + abs(y - 43.5) / 11 < 1.2])
        s.dots(WHITE, [(x + i, 39 + j) for x in (41, 65) for i in range(3) for j in range(3)])
        s.part("dark", ell(55, 64, 9, 6 + pose * 5), 2)
        s.part("s_pink", ell(55, 68 + pose * 2, 5, 3), 1, False)
        s.part("s_pink", both(ell(32, 58, 5, 3), ell(78, 58, 5, 3)), 1, False)
    if kind == "pumpkin":
        s.part("leaf", poly([(52, 26), (50, 12), (62, 8), (60, 26)]), 2)
        s.part("bill", both(ell(30, 66, 24, 32), ell(80, 66, 24, 32), ell(55, 64, 28, 38)), 10)
        s.dots(RAMP["bill"][0], [(round(55 + d * (16 + 5 * math.sin((y - 30) / 70 * 3.1))), y) for d in (-1, 1) for y in range(34, 96)])
        s.part("s_banana", both(poly([(28, 60), (38, 42), (47, 60)]), poly([(63, 60), (72, 42), (82, 60)])), 3)
        s.part("s_banana", poly([(24, 72), (34, 76), (40, 71), (48, 77), (55, 71), (62, 77), (70, 71), (76, 76), (86, 72), (74, 90 + k), (55, 94 + k), (36, 90 + k)]), 3)
        s.part("s_pink", both(ell(22, 68, 4, 3), ell(88, 68, 4, 3)), 1, False)
    if kind == "bat":
        tip = 20 if pose else 78
        s.part("s_night", both(poly([(48, 58), (4, tip), (10, tip + 22), (22, tip + 14), (28, tip + 26 if pose else 86), (40, 76)]), poly([(62, 58), (106, tip), (100, tip + 22), (88, tip + 14), (82, tip + 26 if pose else 86), (70, 76)])), 5)
        s.part("s_night", both(poly([(34, 44), (34, 22), (48, 36)]), poly([(76, 44), (76, 22), (62, 36)]), ell(55, 60, 25, 25)), 8)
        big(45, 56, 8)
        big(66, 56, 8)
        s.part("s_white", both(poly([(46, 70), (52, 70), (49, 78)]), poly([(58, 70), (64, 70), (61, 78)])), 1)
    if kind == "spider":
        for d in (-1, 1):
            for i in range(4):
                x1, y1 = 55 + d * (34 + i * 3), 34 + i * 17 + (k if i % 2 else -k)
                s.part("dark", both(poly([(55, 58), (55, 63), (x1, y1 + 3), (x1, y1)]), poly([(x1 - 2, y1), (x1 + 2, y1), (x1 + d * 9 + 1, y1 + 22), (x1 + d * 9 - 1, y1 + 22)])), 1)
        s.dots((236, 236, 250), [(55, y) for y in range(0, 32)])
        s.part("s_lilac", ell(55, 60, 28, 27), 9)
        s.part("s_pink", both(poly([(44, 40), (55, 46), (66, 40), (62, 34), (48, 34)])), 2, False)
        big(45, 58, 9)
        big(66, 58, 9)
        s.dots(OUT, [(50 + i, 74 + round(math.sin(i / 10 * 3.1) * 3)) for i in range(11)])
        s.part("s_white", both(poly([(50, 75), (54, 76), (52, 81)]), poly([(57, 76), (61, 75), (59, 81)])), 1, False)
    if kind == "duck":
        ramp = "gold" if pose else "s_banana"
        s.part(ramp, both(ell(50, 80, 34, 22), poly([(18, 74), (6, 58), (30, 66)]), ell(74, 50, 20, 19), box(62, 54, 84, 78)), 10)
        s.part("s_white" if pose else "s_peach", ell(44, 80, 17, 10), 4)
        s.part("bill", both(ell(97, 53, 9, 4), ell(95, 58, 7, 3)), 2)
        s.dots(OUT, [(77 + i, 43 + j) for i in range(4) for j in range(6)])
        s.dots(WHITE, [(77 + i, 43 + j) for i in range(2) for j in range(2)])
        s.part("steel", box(48, 98, 54, 128), 2)
        if pose:
            s.part("s_white", star(44, 80, 9), 2)
    if kind == "target":
        for r, ramp in ((40, "red"), (31, "s_white"), (22, "red"), (13, "s_white"), (6, "s_banana")):
            s.part(ramp, ell(55, 60, r, r), 4, r in (40, 6))
        s.part("steel", box(52, 100, 58, 128), 2)
    return s, (55, 128)


def thing(kind):
    s = Art(60, 60)
    if kind == "tomato":
        s.part("red", ell(30, 33, 21, 19), 7)
        s.part("leaf", star(30, 15, 13, 5), 2)
    if kind == "splat":
        s.part("red", star(30, 30, 28, 17, 9), 6)
        s.part("s_peach", ell(26, 26, 6, 5), 1, False)
    if kind == "cork":
        s.part("wood", both(ell(30, 30, 14, 14)), 5)
    if kind == "coin":
        s.part("gold", ell(30, 30, 24, 24), 7)
        s.part("s_banana", ell(30, 30, 17, 17), 4)
        s.part("gold", star(30, 30, 12), 3, False)
    if kind == "balloon":
        s.part("s_pink", both(ell(30, 24, 19, 22), poly([(25, 50), (35, 50), (30, 43)])), 7)
        s.part("s_white", star(30, 24, 10), 2, False)
    if kind == "heart":
        s.part("red", both(ell(20, 22, 13, 13), ell(40, 22, 13, 13), poly([(8, 28), (52, 28), (30, 54)])), 6)
    if kind == "tomb":
        s.part("s_grave", both(box(12, 22, 48, 58), ell(30, 22, 18, 18)), 6)
        s.dots(OUT, [(x, 26) for x in range(20, 41)] + [(x, 33) for x in range(22, 39)] + [(30, y) for y in range(12, 22)] + [(x, 15) for x in range(26, 35)])
        s.part("leaf", both(ell(12, 57, 7, 4), ell(44, 57, 9, 4)), 2)
    if kind == "bird":
        s.part("s_white", both(ell(30, 32, 13, 8), poly([(28, 30), (10, 14), (20, 32)]), poly([(32, 30), (46, 12), (40, 32)])), 3)
        s.part("bill", poly([(42, 31), (50, 33), (42, 35)]), 1)
        s.dots(OUT, [(38, 30), (38, 31)])
    return s, (30, 30)


def manor(kind):  # what stands around in Boo Manor
    s = Art(80, 120)
    if kind == "lamp0" or kind == "lamp1":  # a lantern on a stand: asleep, and lit
        on = kind[-1] == "1"
        s.part("s_night", both(box(37, 52, 43, 108), poly([(24, 116), (56, 116), (46, 106), (34, 106)])), 3)
        s.part("s_night", both(box(24, 50, 56, 55), box(28, 8, 52, 14), poly([(28, 10), (52, 10), (40, 1)])), 3)
        s.part("s_banana" if on else "s_dirt", both(ell(40, 32, 15, 18)), 6)
        s.part("s_white" if on else "s_night", ell(40, 35, 6, 9), 2, False)
        s.part("s_night", both(box(24, 12, 27, 52), box(53, 12, 56, 52)), 1)
    if kind == "armour":
        for d in (-1, 1):
            s.part("s_grave", both(box(40 + d * 10 - 7, 78, 40 + d * 10 + 7, 114), ell(40 + d * 11, 114, 10, 5)), 4)
        s.part("s_grave", poly([(18, 44), (62, 44), (56, 84), (24, 84)]), 8)
        s.part("gold", box(23, 74, 57, 80), 2)
        for d in (-1, 1):
            s.part("s_grave", ell(40 + d * 25, 50, 10, 9), 4)
            s.part("s_grave", box(40 + d * 26 - 5, 54, 40 + d * 26 + 5, 78), 3)
        s.part("s_grave", both(ell(40, 25, 17, 18), box(24, 24, 56, 42)), 7)
        s.part("dark", box(28, 24, 52, 30), 1)
        s.part("red", poly([(40, 10), (30, 1), (40, 3), (54, 0), (46, 9)]), 3)
    if kind == "plant":
        for a, b, c in ((14, 40, 34), (66, 40, 46), (26, 18, 36), (56, 16, 44), (40, 6, 40)):
            s.part("s_mint", poly([(c - 4, 84), (a - 8, b + 8), (a, b), (a + 8, b + 10), (c + 4, 84)]), 4)
        s.part("s_pink", poly([(16, 78), (64, 78), (56, 116), (24, 116)]), 7)
        s.part("s_banana", box(14, 74, 66, 82), 3)
    if kind == "vase":
        s.part("s_cyan", both(ell(40, 88, 24, 25), box(31, 56, 49, 74), box(28, 106, 52, 116)), 8)
        s.part("s_white", both(ell(40, 88, 24, 6)), 2, False)
        s.part("gold", both(box(26, 52, 54, 58), box(26, 112, 54, 117)), 2)
        s.part("s_pink", star(40, 88, 9, 4), 1, False)
    if kind == "candles":
        s.part("gold", both(box(37, 40, 43, 110), poly([(26, 116), (54, 116), (44, 106), (36, 106)]), box(16, 42, 64, 48)), 3)
        for x, y in ((18, 26), (40, 18), (62, 26)):
            s.part("s_white", box(x - 4, y, x + 4, 42), 2)
            s.part("bill", poly([(x - 5, y - 4), (x, y - 17), (x + 5, y - 4), (x, y)]), 2)
            s.part("s_banana", ell(x, y - 5, 2.4, 4), 1, False)
    if kind == "chair":
        s.part("wood", both(box(18, 84, 24, 116), box(56, 84, 62, 116)), 2)
        s.part("s_pink", both(ell(40, 34, 25, 28), box(15, 34, 65, 74)), 9)
        s.part("gold", star(40, 38, 8), 2)
        s.part("s_pink", box(12, 68, 68, 92), 6)
        for d in (-1, 1):
            s.part("wood", ell(40 + d * 29, 66, 8, 7), 3)
    if kind == "chandelier":
        s.part("gold", box(38, 0, 42, 44), 1)
        s.part("gold", both(ell(40, 62, 34, 6), ell(40, 50, 8, 10)), 4)
        for x in (8, 24, 40, 56, 72):
            s.part("s_white", box(x - 3, 44, x + 3, 60), 2)
            s.part("bill", poly([(x - 4, 42), (x, 30), (x + 4, 42), (x, 46)]), 1)
        for x in (14, 27, 40, 53, 66):
            s.part("s_cyan", poly([(x - 4, 68), (x, 82), (x + 4, 68)]), 2)
    if kind == "crown":
        s.part("gold", poly([(8, 100), (6, 62), (22, 80), (40, 52), (58, 80), (74, 62), (72, 100)]), 7)
        for x, ramp in ((20, "red"), (40, "s_cyan"), (60, "red")):
            s.part(ramp, ell(x, 90, 5, 5), 2)
    if kind == "zap":
        s.part("s_banana", star(40, 60, 38, 16, 8), 6)
        s.part("s_white", ell(40, 60, 11, 11), 3, False)
    if kind == "jar":  # the lamp that catches ghosts
        s.part("s_night", both(box(30, 90, 50, 118), box(24, 82, 56, 92)), 4)
        s.part("s_cyan", both(ell(40, 56, 25, 27)), 8)
        s.part("s_white", ell(31, 46, 6, 8), 1, False)
        s.part("gold", both(box(22, 24, 58, 32), box(32, 12, 48, 26)), 3)
        s.part("s_white", both(ell(42, 60, 9, 10), box(33, 60, 51, 70)), 3)
        s.dots(OUT, [(39 + i, 58 + j) for i in (0, 1, 6, 7) for j in range(3)])
    return s, (40, 118)


SPRITES = {f.__name__: (f, None) for f in (shadeshop, boutique, petshop, carshop, cityfountain, parasol, flowerbox, ferris, coasterhouse, haunted, zombiegate, duckstall, carousel, balloons, citybus, gemshop, minehouse, minecart, minelamp, stalagmite)}
SPRITES.update({"stall_" + k: (stall, k) for k in MEALS})
SPRITES.update({"meal_" + k: (meal, k) for k in MEALS + SPECIALS})
SPRITES.update({"food_" + k: (food, k) for k in MEALS + SPECIALS})
SPRITES.update({"crystal_" + k: (crystal, k) for k in (*CRYSTALS, "empty")})
SPRITES.update({"arch_" + k: (streetarch, k) for k in ("street", "food", "fair", "mine")})
SPRITES.update({"cabin_" + k: (cabin, k) for k in ("red", "s_cyan", "s_banana", "s_lime", "s_pink", "s_lilac")})
SPRITES.update({f"pet_{k}{i}": (pet, f"{k}{i}") for k in PETS for i in (0, 1)})
SPRITES.update({f"ride_{k}{v}": (ride, k + v) for k in RIDES for v in "sfb"})
LOOSE = {**{f"fair/{k}{i}": (spook, f"{k}{i}") for k in ("walker", "bride", "miner", "ghost", "pumpkin", "bat", "spider", "duck", "target") for i in (0, 1)},
         **{"fair/" + k: (thing, k) for k in ("tomato", "splat", "cork", "coin", "balloon", "heart", "bird", "tomb")}, **{"fair/" + k: (manor, k) for k in ("lamp0", "lamp1", "armour", "plant", "vase", "candles", "chair", "chandelier", "crown", "zap", "jar")}, **{"mine/gem_" + k: (gem, k) for k in CRYSTALS}}


def loose():  # pictures that look the same in every theme
    import os
    for name, (f, arg) in LOOSE.items():
        os.makedirs(name.split("/")[0], exist_ok=True)
        f(arg)[0].finish().save(name + ".png")


# ---------- the ground ----------
MW, MH = 1280, 860
CW, CH = 1280, 960  # the cave
FLOOR = [(640, 520, 560, 330)]  # the big hall of the cave
POOLS = [(300, 700, 84, 44), (985, 425, 88, 44)]


def paved(theme, name, turf, details):
    xmas = theme == "xmas"
    seed = {"street": 51, "foodstreet": 52, "fair": 53, "lucky": 54, "avenue": 55}[name]
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:MH, 0:MW].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((MH, MW)), size))
    fine, wide = noise(5), noise(26)
    px = turf(wide, fine, xmas).copy()
    # the square: a big rounded box, and the roads out of it
    d = np.maximum(np.abs(x - MW / 2) - 580, np.abs(y - 510) - 230)
    d = np.minimum(d, np.abs(y - 520) - 52 + np.where((x < 80) & (name != "street") | (x > MW - 80) & (name != "avenue") | (x < 80) & (name == "street"), 0, 999))
    d += fine * 3
    looks = {"street": ((250, 226, 232), (240, 204, 218), (226, 178, 202), (196, 150, 186)), "foodstreet": ((255, 236, 206), (248, 214, 170), (236, 188, 142), (206, 150, 120)),
             "fair": ((236, 226, 252), (214, 200, 244), (190, 172, 230), (156, 138, 204)),
             "lucky": ((214, 238, 232), (188, 222, 220), (156, 198, 204), (120, 160, 182)), "avenue": ((255, 240, 204), (246, 220, 164), (228, 192, 126), (184, 142, 100))}[name]
    if xmas:
        looks = tuple(tuple(int(v * 0.6 + w * 0.4) for v, w in zip(c, (236, 242, 252))) for c in looks)
    if theme == "lunar":
        looks = tuple(tuple(int(v * 0.72 + w * 0.28) for v, w in zip(c, (236, 150, 120))) for c in looks)
    on = d < 0
    px[d < 6] = looks[3]
    px[d < 3] = looks[2]
    if name in ("fair", "lucky", "avenue"):  # a big check, turned
        tile = ((np.floor((x + y) / 44) + np.floor((x - y) / 44)) % 2).astype(bool)
        joint = ((x + y) % 44 < 1.2) | ((x - y) % 44 < 1.2)
    elif name == "street":  # long slabs
        row = np.floor(y / 24)
        tile = (np.floor((x + (row % 2) * 30) / 60) + row * 2) % 3 == 0
        joint = (y % 24 < 1) | ((x + (row % 2) * 30) % 60 < 1)
    else:  # round cobbles
        row = np.floor(y / 16)
        cx = (x + (row % 2) * 11) % 22 - 11
        joint = np.hypot(cx / 11, (y % 16 - 8) / 8) > 1.02
        tile = (np.floor((x + (row % 2) * 11) / 22) * 7 + row * 5) % 4 == 0
    px[on] = looks[0]
    px[on & tile] = looks[1]
    px[on & joint] = looks[2]
    px[on & (d > -9)] = looks[1]
    px[on & (d > -9) & (d < -6.500)] = looks[2]
    ring = np.hypot(x - 640, (y - 560) / 0.62)
    if name != "foodstreet":  # a star in the middle
        a = np.arctan2((y - 560) / 0.62, x - 640)
        points = 118 + 34 * np.cos(a * 8)
        gold = ((255, 214, 120), (242, 170, 90)) if name in ("street", "lucky", "avenue") else ((255, 170, 210), (232, 120, 180))
        px[on & (ring < 176) & (ring > 168)] = gold[1]
        px[on & (ring < 166) & (ring > 163)] = gold[1]
        px[on & (ring < points)] = gold[0]
        px[on & (ring < points) & (ring > points - 5)] = gold[1]
    specks = on & (rng.random(d.shape) > 0.996)
    px[specks] = looks[3]
    if xmas:
        px[on & (wide * 1.3 + fine > 0.5)] = (246, 250, 255)
    details(px, d > 10, rng, xmas)
    Image.fromarray(px).quantize(96).save(f"world/{theme}/{name}.png")


def cave_wall():  # how far into the rock, in pixels: above 0 is wall
    y, x = np.mgrid[0:CH, 0:CW].astype(float)
    a = np.arctan2((y - 520) / 0.6, x - 640)
    size = 1 + 0.05 * np.sin(a * 5 + 1) + 0.035 * np.sin(a * 9 + 2) + 0.02 * np.sin(a * 17)
    d = (np.hypot((x - 640) / 575, (y - 540) / 350) - size) * 360
    return np.minimum(d, np.maximum(np.abs(x - 640) - 62, 700 - y))  # and the way out at the bottom


def cave(theme):
    rng = np.random.default_rng(77)
    y, x = np.mgrid[0:CH, 0:CW].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((CH, CW)), size))
    fine, wide, rough = noise(4), noise(30), noise(10)
    d = cave_wall() + rough * 7
    floor = np.array([(66, 50, 98), (78, 60, 112), (92, 72, 128), (108, 86, 146), (126, 102, 164)])
    level = 2 + wide * 2.4 + fine * 0.6
    px = floor[np.clip(np.round(level), 0, 4).astype(int)].astype(np.uint8)
    slab = np.abs(noise(14)) < 0.018
    px[slab & (d < 0)] = (58, 42, 88)
    up = np.roll(d, 46, 0)  # the face of the rock at the back
    rock = np.array([(24, 16, 44), (34, 24, 60), (46, 34, 78)])
    px[d > 0] = rock[np.clip(np.round(1 + wide * 1.6 + rough * 0.8), 0, 2).astype(int)][d > 0]
    face = (d <= 0) & (up > 0) & (y < 560)
    px[face] = (72, 54, 108)
    stripes = face & (np.sin(x / 7 + rough * 9) > 0.55)
    px[stripes] = (54, 38, 86)
    px[face & (np.sin(x / 11 + 2 + fine * 5) > 0.9)] = (104, 82, 146)
    px[(np.abs(d) < 2.5)] = (18, 10, 34)
    px[(d > 2.5) & (d < 7)] = (88, 68, 126)
    edge = (d <= 0) & (d > -10) & ~face
    px[edge] = (52, 38, 82)
    for cx, cy, rx, ry in POOLS:  # glowing water
        w = (np.hypot((x - cx) / rx, (y - cy) / ry) - 1) * ry + fine * 5
        for e, color in ((8, (46, 34, 80)), (3, (150, 255, 240)), (0, (40, 150, 190)), (-6, (58, 196, 220)), (-18, (92, 232, 240))):
            px[w < e] = color
        px[(np.sin(y / 4.5 + np.sin(x / 40) * 2) > 0.93) & (np.sin(x / 13 + y) > 0.3) & (w < -8)] = (220, 255, 255)
    # rails across the hall
    ry_ = 610 + 26 * np.sin(x / 190)
    rail = d < -22
    dry = np.ones_like(rail)
    for cx, cy, rx, ry in POOLS:
        dry &= np.hypot((x - cx) / (rx + 12), (y - cy) / (ry + 12)) > 1
    sleeper = (x % 22 < 8) & (np.abs(y - ry_) < 17)
    px[rail & dry & sleeper] = (98, 62, 78)
    px[rail & dry & sleeper & ((y - ry_) > 13)] = (56, 34, 56)
    for side in (-10, 10):
        px[rail & dry & (np.abs(y - ry_ - side) < 2.2)] = (150, 154, 188)
        px[rail & dry & (np.abs(y - ry_ - side + 1.5) < 0.8)] = (224, 230, 246)
    for _ in range(420):  # crumbs of crystal
        gx, gy = int(rng.integers(20, CW - 20)), int(rng.integers(60, CH - 20))
        if d[gy, gx] < -14 and not face[gy, gx]:
            color = RAMP["c_" + CRYSTALS[int(rng.integers(6))]][2 + int(rng.integers(2))] if rng.random() < 0.4 else (142, 118, 178)
            px[gy, gx:gx + 2] = color
            px[gy + 1, gx:gx + 2] = (50, 36, 78)
    for _ in range(90):  # veins that glow in the rock
        gx, gy = int(rng.integers(20, CW - 40)), int(rng.integers(20, CH - 20))
        if d[gy, gx] > 14 or face[gy, gx]:
            color = RAMP["c_" + CRYSTALS[int(rng.integers(6))]]
            for h in range(int(rng.integers(3, 9))):
                px[max(0, gy - h), gx + h // 2:gx + h // 2 + 3] = color[2 if h % 3 else 3]
    Image.fromarray(px).quantize(110).save(f"world/{theme}/mine.png")


VEINS = [("ruby", 250, 330), ("amber", 400, 285), ("jade", 560, 262), ("amethyst", 880, 285), ("sapphire", 1090, 520), ("ruby", 1130, 640), ("jade", 170, 470), ("sapphire", 190, 580), ("amber", 1000, 740),
         ("amethyst", 430, 780), ("jade", 850, 800), ("ruby", 540, 460), ("amber", 760, 480), ("sapphire", 400, 420), ("amethyst", 300, 560), ("ruby", 860, 690), ("jade", 1060, 300), ("sapphire", 520, 710), ("amethyst", 940, 540), ("amber", 180, 690),
         ("prism", 660, 380), ("prism", 1150, 440), ("prism", 380, 640)]


def layout():
    trees = [["tree", x + (x * 7) % 17, 84 + (x * 3) % 15, 20, 10, ""] for x in range(30, MW, 76)]
    low = [["tree", x + (x * 5) % 19, MH - 6 - (x * 3) % 9, 20, 10, ""] for x in range(30, MW, 76)]
    lamps = [["lamp_post", x, y, 14, 8, ""] for x, y in ((80, 480), (80, 590), (1200, 480), (1200, 590), (330, 700), (950, 700))]
    boxes = [["flowerbox", x, 736, 74, 14, ""] for x in (180, 480, 800, 1100)]
    seats = [["bench", x, 706, 66, 10, "bench"] for x in (410, 870)]
    top = [[0, 0, MW, 110], [0, 756, MW, 104]]
    way = lambda right, to, at, label: {"area": [MW - 26 if right else 0, 480, 26, 80], "dir": [1 if right else -1, 0], "to": to, "at": at, "label": label}
    street = [["shadeshop", 210, 330, 204, 60, "shadeshop"], ["boutique", 496, 330, 204, 60, "boutique"], ["petshop", 784, 330, 204, 60, "petshop"], ["carshop", 1072, 330, 222, 60, "carshop"],
              ["cityfountain", 640, 590, 156, 40, "cityfountain"], ["minehouse", 226, 640, 190, 50, "minehouse"], ["arch_street", 1210, 584, 0, 0, ""]]
    food = [["stall_" + kind, 150 + i * 196, 330, 164, 40, "meal_" + kind] for i, kind in enumerate(MEALS)]
    for x, y in ((250, 500), (450, 600), (650, 500), (850, 600), (1040, 500)):
        food += [["parasol", x, y, 60, 14, ""], ["bench", x - 76, y + 4, 66, 10, "bench"], ["bench", x + 76, y + 4, 66, 10, "bench"]]
    fair = [["ferris", 230, 420, 240, 30, "ferris"], ["coasterhouse", 640, 336, 270, 40, "coaster"], ["haunted", 1040, 350, 220, 50, "haunted"], ["zombiegate", 1010, 650, 200, 20, "zombies"], ["duckstall", 280, 660, 210, 36, "ducks"],
            ["carousel", 640, 610, 160, 34, ""], ["balloons", 450, 420, 20, 8, ""], ["balloons", 830, 400, 20, 8, ""], ["balloons", 480, 700, 20, 8, ""]]
    places = {
        "street": {"w": MW, "h": MH, "title": "Shopping street", "props": street[:-1] + trees + low + lamps + boxes[1:] + seats, "solid": top,
                   "exits": [way(False, "town", [880, 975], "Town"), way(True, "foodstreet", [34, 520], "Food street")]},
        "foodstreet": {"w": MW, "h": MH, "title": "Food street", "props": food + trees + low + lamps[:4] + boxes, "solid": top,
                       "exits": [way(False, "street", [MW - 34, 520], "Shopping street"), way(True, "fair", [34, 520], "Fun fair")]},
        "fair": {"w": MW, "h": MH, "title": "Fun fair", "props": fair + trees + low + lamps[:4] + boxes[1:3], "solid": top, "exits": [way(False, "foodstreet", [MW - 34, 520], "Food street")]},
    }
    wall = cave_wall()
    solid = []
    for y in range(0, CH, 12):  # rows of thin boxes that follow the rock
        row = np.flatnonzero(wall[min(CH - 1, y + 6)] < (-46 if y < 560 else -4))
        if not len(row):
            solid.append([0, y, CW, 12])
        else:
            solid += [[0, y, int(row[0]), 12], [int(row[-1]), y, CW - int(row[-1]), 12]]
    solid += [[cx - rx * 0.95, cy - ry * 0.5, rx * 1.9, ry] for cx, cy, rx, ry in POOLS] + [[cx - rx * 0.6, cy - ry * 0.95, rx * 1.2, ry * 1.9] for cx, cy, rx, ry in POOLS]
    props = [["crystal_" + kind, x, y, 44, 14, "crystal"] for kind, x, y in VEINS]
    props += [["gemshop", 720, 300, 212, 40, "gemshop"], ["minecart", 700, 620, 0, 0, ""], ["minelamp", 560, 830, 8, 6, ""], ["minelamp", 720, 830, 8, 6, ""], ["minelamp", 600, 300, 8, 6, ""], ["minelamp", 850, 330, 8, 6, ""]]
    props += [["stalagmite", x, y, 50, 14, ""] for x, y in ((120, 560), (330, 300), (1170, 560), (980, 280), (760, 800), (300, 800))]
    places["mine"] = {"w": CW, "h": CH, "title": "Crystal mine", "props": props, "solid": [[round(v) for v in r] for r in solid],
                      "exits": [{"area": [600, CH - 26, 80, 26], "dir": [0, 1], "to": "street", "at": [226, 668], "label": "Shopping street"}]}
    return places
