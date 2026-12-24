"""Golden avenue with its banks, the nightclub, the crop fields, the hunting woods, wild
animals, crops, farming pets and zombies. draw_world.py uses this file. All designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import draw_cute
from draw_pip import OUT, RAMP, both, ell, poly
from draw_street import WHITE, box, bulbs, entry, glass, house, star
from draw_farm import legs, eye

Art = None  # draw_world.py puts its drawing class here
RAMP.update({
    "z_skin": [(70, 104, 62), (104, 148, 78), (148, 194, 98), (200, 232, 140)], "z_rag": [(88, 36, 52), (130, 54, 62), (172, 82, 78), (210, 128, 108)],
    "n_wall": [(26, 14, 54), (42, 22, 82), (66, 36, 118), (112, 70, 176)], "n_pink": [(196, 20, 130), (255, 50, 170), (255, 130, 210), (255, 214, 240)],
    "n_cyan": [(10, 120, 190), (20, 200, 240), (120, 244, 255), (220, 255, 255)], "n_floor": [(20, 14, 44), (32, 22, 66), (48, 34, 92), (78, 58, 134)],
    "f_deer": [(136, 74, 44), (186, 112, 62), (226, 156, 92), (250, 204, 146)], "f_boar": [(66, 46, 58), (100, 72, 78), (138, 104, 98), (182, 146, 128)],
    "f_soil": [(74, 44, 44), (108, 66, 54), (142, 92, 68), (178, 126, 92)], "f_wheat": [(180, 112, 28), (226, 160, 46), (250, 204, 88), (255, 238, 160)],
})
MW, MH = 1280, 860          # golden avenue
KW, KH, KWALL = 1280, 800, 150  # the nightclub
RW, RH = 1880, 1060         # the crop fields
JW, JH = 1760, 1200         # the hunting woods
CROPS = ("wheat", "carrot", "tomato", "corn", "berry", "pumpkin")
BEDS = [(280, 400), (720, 400), (1160, 400), (280, 720), (720, 720), (1160, 720), (1600, 400), (1600, 720)]  # the middle of the top edge
BW, BH = 340, 200
WILD = ("rabbit", "pheasant", "fox", "deer", "boar", "bear", "stag")


# ---------- golden avenue ----------
def publicbank():  # columns and a piggy bank on the roof
    s = Art(280, 250)
    s.part("s_pink", both(ell(140, 34, 38, 25), ell(174, 34, 14, 12), box(114, 50, 124, 62), box(156, 50, 166, 62)), 8)
    s.part("s_pink", both(poly([(150, 18), (158, 4), (166, 18)]), ell(101, 30, 5, 5)), 2)
    s.part("s_pink", ell(186, 35, 6, 8), 2)
    s.dots(OUT, [(x, y) for x in (184, 185, 188, 189) for y in (33, 34, 35, 36)] + [(x, y) for x in (168, 169, 170) for y in range(24, 29)])
    s.part("s_banana", box(128, 11, 148, 14), 1)
    s.part("s_banana", ell(138, 5, 8, 8), 2)
    s.part("s_white", poly([(14, 104), (140, 58), (266, 104)]), 6)
    s.part("s_shark", poly([(48, 98), (140, 66), (232, 98)]), 3)
    s.part("s_banana", ell(140, 86, 11, 10), 3)
    s.part("s_white", box(22, 104, 258, 118), 4)
    s.part("s_shark", box(30, 118, 250, 214), 6)
    glass(s, 66, 136, 104, 190)
    glass(s, 176, 136, 214, 190)
    entry(s, 140, 212, "s_shark")
    for x in (42, 116, 164, 238):
        s.part("s_white", box(x - 8, 122, x + 8, 208), 5)
        s.part("s_white", both(box(x - 12, 118, x + 12, 126), box(x - 12, 204, x + 12, 212)), 2)
        s.dots(RAMP["s_white"][0], [(x + d, y) for d in (-3, 3) for y in range(128, 203)])
    for i in range(3):
        s.part("stone", box(20 - i * 6, 212 + i * 8, 260 + i * 6, 221 + i * 8), 3)
    return s, (140, 236)


def privatebank():  # a dark tower with a vault for a door
    s = Art(260, 280)
    s.part("s_night", poly([(26, 60), (130, 26), (234, 60), (234, 262), (26, 262)]), 10)
    s.part("gold", poly([(18, 60), (130, 18), (242, 60), (242, 70), (130, 30), (18, 70)]), 3)
    s.part("c_sapphire", poly([(130, 4), (146, 18), (130, 36), (114, 18)]), 3)
    s.dots(WHITE, [(126, 12), (127, 11), (125, 13), (126, 13)])
    for x in (46, 78, 182, 214):
        s.part("gold", box(x - 11, 82, x + 11, 232), 2)
        s.part("s_cyan", box(x - 8, 86, x + 8, 228), 5, False)
        s.dots(WHITE, [(x - 5 + (y % 34) // 9, y) for y in range(92, 224) if y % 34 < 24])
        s.dots(RAMP["s_night"][0], [(i, y) for y in range(110, 228, 24) for i in range(x - 8, x + 9)])
    s.part("gold", ell(130, 196, 40, 40), 5)
    s.part("steely", ell(130, 196, 33, 33), 8)
    for i in range(8):
        a = i * math.pi / 4
        s.part("gold", ell(130 + 27 * math.cos(a), 196 + 27 * math.sin(a), 3, 3), 1)
    s.part("gold", both(*[poly([(130 + 18 * math.cos(a) - 2.5 * math.sin(a), 196 + 18 * math.sin(a) + 2.5 * math.cos(a)), (130 + 18 * math.cos(a) + 2.5 * math.sin(a), 196 + 18 * math.sin(a) - 2.5 * math.cos(a)),
                                (130 - 2.5 * math.sin(a), 196 + 2.5 * math.cos(a)), (130 + 2.5 * math.sin(a), 196 - 2.5 * math.cos(a))]) for a in (i * math.pi / 3 for i in range(6))]), 2)
    s.part("gold", ell(130, 196, 7, 7), 3)
    s.part("red", box(104, 238, 156, 268), 4)
    s.part("gold", box(100, 100, 160, 132), 3)
    s.part("s_night", box(104, 104, 156, 128), 2, False)
    for i in range(3):
        s.part("c_sapphire", poly([(116 + i * 14, 109), (121 + i * 14, 116), (116 + i * 14, 123), (111 + i * 14, 116)]), 1, False)
    s.part("stone", both(box(18, 256, 102, 268), box(158, 256, 242, 268)), 3)
    return s, (130, 264)


def pawnshop():  # three golden balls
    s = Art(240, 240)
    house(s, 18, 222, 70, "s_choco", "gold", 226)
    s.part("s_bark", both(box(117, 6, 123, 44), box(84, 14, 156, 20)), 2)
    for x, y in ((90, 32), (150, 32), (120, 50)):
        s.part("gold", ell(x, y, 13, 13), 5)
        s.dots(WHITE, [(x - 6, y - 5), (x - 5, y - 6), (x - 4, y - 6), (x - 6, y - 4)])
    glass(s, 32, 124, 92, 190)
    glass(s, 148, 124, 208, 190)
    s.part("gold", both(box(56, 148, 68, 182), ell(62, 146, 14, 10)), 3)  # a horn, a lute, a crown and a clock
    s.part("s_choco", both(ell(46, 174, 9, 10), box(44, 140, 48, 168)), 2)
    s.part("gold", poly([(160, 182), (158, 160), (166, 170), (172, 156), (178, 170), (186, 160), (184, 182)]), 3)
    s.part("c_ruby", ell(172, 175, 3, 3), 1)
    s.part("s_white", ell(196, 172, 9, 9), 2)
    s.dots(OUT, [(196, y) for y in range(166, 173)] + [(x, 172) for x in range(196, 201)])
    entry(s, 120, 225, "s_choco")
    from draw_work import awning
    awning(s, 18, 222, 92, "leaf", "s_banana")
    return s, (120, 226)


def clubhouse():  # Neon Noodle Club
    s = Art(300, 270)
    s.part("n_wall", poly([(20, 90), (50, 62), (250, 62), (280, 90), (280, 252), (20, 252)]), 10)
    s.part("n_cyan", both(poly([(16, 92), (48, 58), (252, 58), (284, 92), (278, 94), (249, 65), (51, 65), (22, 94)])), 2)
    s.part("n_pink", both(box(26, 110, 31, 248), box(269, 110, 274, 248)), 1)
    s.part("n_cyan", both(box(38, 110, 42, 248), box(258, 110, 262, 248)), 1)
    s.part("steely", ell(150, 38, 30, 30), 8)  # a mirror ball
    for j in range(-3, 4):
        w = math.sqrt(max(0, 1 - (j / 3.7) ** 2)) * 27
        for i in range(-3, 4):
            c = ("n_pink", "n_cyan", "s_banana", "s_white")[(i * 3 + j * 5) % 4]
            x, y = 150 + i * w / 3.4, 38 + j * 7.4
            s.part(c, box(x - w / 9, y - 2.6, x + w / 9, y + 2.6), 1, False)
    s.part("dark", box(66, 82, 234, 126), 3)
    for i, (glyph, c) in enumerate((("C", "n_pink"), ("L", "n_cyan"), ("U", "s_banana"), ("B", "n_pink"))):
        x = 84 + i * 36
        bars = {"C": [(0, 0, 6, 30), (0, 0, 22, 6), (0, 24, 22, 30)], "L": [(0, 0, 6, 30), (0, 24, 22, 30)], "U": [(0, 0, 6, 30), (16, 0, 22, 30), (0, 24, 22, 30)], "B": [(0, 0, 6, 30), (0, 0, 20, 5), (0, 12, 20, 17), (0, 25, 22, 30), (16, 0, 22, 30)]}[glyph]
        s.part(c, both(*[box(x + a, 89 + b, x + p, 89 + q) for a, b, p, q in bars]), 2)
    for x in (82, 218):
        glass(s, x - 26, 150, x + 26, 206, "n_cyan")
        for i in range(4):
            s.part(("n_pink", "s_banana", "n_cyan", "s_lime")[(i + x) % 4], box(x - 22 + i * 12, 200 - 12 * ((i * 7 + x) % 4), x - 14 + i * 12, 203), 1, False)
    s.part("n_pink", both(box(118, 158, 182, 252), ell(150, 160, 32, 20)), 3)
    s.part("dark", both(box(124, 162, 176, 252), ell(150, 163, 26, 15)), 3)
    s.part("n_wall", both(box(127, 170, 148, 252), box(152, 170, 173, 252)), 3)
    s.part("gold", both(ell(144, 212, 2.6, 5), ell(156, 212, 2.6, 5)), 1)
    s.part("red", poly([(126, 250), (174, 250), (184, 268), (116, 268)]), 2)
    bulbs(s, [(118 + 64 * i / 8, 142 - 5 * math.sin(i / 8 * math.pi)) for i in range(9)])
    return s, (150, 254)


def coinstatue():  # a big coin fountain in the middle of the avenue
    s = Art(150, 150)
    s.part("s_white", ell(75, 118, 66, 26), 8)
    s.part("s_cyan", ell(75, 114, 55, 18), 5)
    s.part("s_white", both(box(66, 76, 84, 116), ell(75, 116, 18, 7)), 4)
    s.part("gold", ell(75, 46, 36, 38), 8)
    s.part("s_banana", ell(75, 46, 27, 29), 4)
    s.part("gold", star(75, 46, 17), 3)
    s.dots(WHITE, [(x, y) for x, y0 in ((36, 100), (114, 100), (48, 96), (102, 96)) for y in range(y0, y0 + 16) if y % 5 < 3])
    s.dots(WHITE, [(50 + i, 30 - i) for i in range(8)] + [(51 + i, 31 - i) for i in range(8)])
    return s, (75, 142)


# ---------- the nightclub ----------
CLUBBERS = ("bunny", "bear", "frog", "cat", "fox", "panda")


def chibi(what):  # a whole little guest, front view; pose 0 and 1 dance, 2 has a drink
    kind, pose = what[:-1], int(what[-1])
    kind, _, look = kind.partition("-")  # the look: 1 disco with an afro, 2 birthday party, 3 cool jacket
    s = Art(64, 80)
    fur, top, low = {"bunny": ("s_white", "n_pink", "s_night"), "bear": ("beary", "s_banana", "s_night"), "frog": ("froggy", "s_lilac", "bill"), "cat": ("bill", "s_cyan", "dark"),
                     "fox": ("fox", "leaf", "s_choco"), "panda": ("s_white", "red", "dark"), "barman": ("greyc", "s_white", "dark"), "dj": ("s_lilac", "dark", "n_cyan")}[kind]
    top, low = {"1": ("n_pink" if kind in ("frog", "panda", "cat") else "n_cyan", "s_white"), "2": ("s_banana", "s_cyan"), "3": ("dark", "n_cyan")}.get(look, (top, low))
    lean = {0: -2, 1: 2, 2: 0, 3: 0, 4: 0}[pose]  # 3: both arms up, 4: arms and legs wide
    hop = 3 if pose in (1, 3) else -2 if pose == 4 else 0
    for d in (-1, 1):
        lift = 3 if pose < 2 and (d > 0) == bool(pose) else 0
        far = 15 if pose == 4 else 7
        flare = 3 if look == "1" else 0
        s.part(low, poly([(32 + d * 7 - 4, 60), (32 + d * 7 + 4, 60), (32 + d * far + 4 + flare, 74 - lift), (32 + d * far - 4 - flare, 74 - lift)]), 2)
        s.part("s_white" if kind != "barman" else "dark", ell(32 + d * far + d, 75 - lift, 6, 3.4), 2)
    x, y = 32 + lean, 34 - hop
    s.part(top, both(poly([(x - 12, y + 16), (x + 12, y + 16), (x + 14, 65), (x - 14, 65)])), 6)
    if look == "1":  # sequins
        s.dots(WHITE, [(round(x) + i, y + 18 + j) for j in range(0, 12, 3) for i in range(-10 + j % 2, 11, 4)])
    if look == "2":  # stripes and a frilly skirt
        for j, c in enumerate(("n_pink", "s_cyan")):
            s.part(c, box(x - 12, y + 19 + j * 5, x + 12, y + 21 + j * 5), 1, False)
        s.part("n_pink", both(*[ell(x + i * 6, y + 30, 5, 4) for i in range(-3, 4)]), 2)
    if look == "3":  # an open jacket and a gold chain
        s.part("s_white", poly([(x - 4, y + 16), (x + 4, y + 16), (x + 5, 64), (x - 5, 64)]), 2, False)
        s.dots((255, 206, 64), [(round(x + 6 * math.cos(a)), round(y + 17 + 7 * math.sin(a))) for a in np.linspace(0, 3.14, 24)] + [(round(x) + i, y + 25 + j) for i in (-1, 0, 1) for j in (0, 1)])
    for d in (-1, 1):  # arms: up on one side while dancing
        up = pose == 3 or (pose < 2 and (d > 0) == bool(pose))
        hx, hy = (x + d * 25, y + 19) if pose == 4 else (x + d * 21, y + 4) if up else (x + d * 19, y + 31) if pose < 2 or d < 0 else (x + 17, y + 22)
        s.part(top, poly([(x + d * 9, y + 17), (x + d * 13, y + 24), (hx + d * 1, hy + 3), (hx - d * 4, hy - 2)]), 2)
        s.part("dark" if kind == "panda" else fur, ell(hx, hy, 4.4, 4.4), 2)
    if pose == 2:
        s.part("n_pink", poly([(x + 13, y + 9), (x + 27, y + 9), (x + 23, y + 20), (x + 17, y + 20)]), 2)
        s.part("s_banana", ell(x + 26, y + 9, 3.6, 3.6), 1)
    if look == "1":  # a huge afro
        s.part("n_pink" if kind in ("bear", "fox", "bunny") else "s_lilac", both(ell(x, y - 8, 23, 19), *[ell(x + 22 * math.cos(a), y - 8 - 18 * math.sin(a), 6, 6) for a in np.linspace(-0.2, 3.34, 9)]), 7)
    if kind in ("bear", "panda", "barman"):
        for d in (-1, 1):
            s.part("dark" if kind == "panda" else fur, ell(x + d * 14, y - 12, 6, 6), 3)
    if kind == "bunny":
        s.part(fur, both(ell(x - 8, y - 22, 5, 13), ell(x + 8, y - 22, 5, 13)), 3)
        s.part("s_pink", both(ell(x - 8, y - 21, 2, 9), ell(x + 8, y - 21, 2, 9)), 1, False)
    if kind in ("cat", "fox", "dj"):
        s.part(fur, both(poly([(x - 18, y - 4), (x - 16, y - 24), (x - 3, y - 12)]), poly([(x + 18, y - 4), (x + 16, y - 24), (x + 3, y - 12)])), 3)
    if kind == "frog":
        s.part(fur, both(ell(x - 10, y - 14, 7, 7), ell(x + 10, y - 14, 7, 7)), 3)
    s.part(fur, ell(x, y, 19, 16), 8)
    if kind == "fox":
        s.part("s_white", both(ell(x - 9, y + 7, 9, 7), ell(x + 9, y + 7, 9, 7)), 2, False)
    if kind == "barman":  # a raccoon with a mask, a bow tie and an apron
        s.part("dark", both(ell(x - 8, y, 7, 5), ell(x + 8, y, 7, 5)), 2, False)
        s.part("s_white", ell(x, y + 9, 8, 5), 2, False)
        s.part("red", both(poly([(x, y + 19), (x - 9, y + 14), (x - 9, y + 24)]), poly([(x, y + 19), (x + 9, y + 14), (x + 9, y + 24)])), 1)
        s.part("dark", poly([(x - 9, y + 26), (x + 9, y + 26), (x + 12, 65), (x - 12, 65)]), 3)
    ey = y - 14 if kind == "frog" else y - 1
    ex = 10 if kind == "frog" else 8
    for d in (-1, 1):
        if kind == "panda":
            s.part("dark", ell(x + d * 8, y, 5.4, 6), 1, False)
        light = kind in ("panda", "barman")
        if kind == "dj":
            continue
        s.dots(WHITE if light else OUT, [(round(x + d * ex) + i, round(ey) + j) for i in range(-1, 2) for j in range(-2, 2)])
        s.dots(OUT if light else WHITE, [(round(x + d * ex) - (0 if light else 1), round(ey) - (0 if light else 2))])
    if kind == "dj":
        s.part("n_cyan", both(poly([(x - 17, y - 6), (x + 17, y - 6), (x + 15, y + 3), (x + 3, y + 3), (x, y), (x - 3, y + 3), (x - 15, y + 3)])), 2)
        s.part("n_pink", both(ell(x - 20, y, 5, 8), ell(x + 20, y, 5, 8)), 3)
        s.dots(RAMP["n_pink"][1], [(round(x + 20 * math.cos(a)), round(y - 18 * math.sin(a)) - 1 + k) for a in np.linspace(0.2, 2.94, 60) for k in range(3)])
    s.part("s_pink", both(ell(x - 14, y + 6, 3, 2), ell(x + 14, y + 6, 3, 2)), 1, False)
    s.dots(OUT, [(round(x) + i, round(y) + 6 + (abs(i) < 2)) for i in range(-3, 4)] + [(round(x) + i, round(y) + 4) for i in range(-1, 2)])
    if look in ("1", "3"):  # glasses
        for d in (-1, 1):
            if look == "1":
                s.part("s_banana", star(x + d * 8, ey, 8), 2)
                s.part("dark", star(x + d * 8, ey, 4.6), 1, False)
            else:
                s.part("dark", box(x + d * 8 - 7, y - 5, x + d * 8 + 7, y + 3), 2)
                s.dots(WHITE, [(round(x + d * 8) - 4 + i, round(y) - 2 + j) for i, j in ((0, 0), (1, 0), (2, 1), (3, 1))])
    if look == "2":  # a party hat
        s.part("n_pink", poly([(x - 9, y - 12), (x + 9, y - 12), (x + 1, y - 31)]), 4)
        s.dots((255, 226, 110), [(round(x) + i, y - k) for i, k in ((-4, 15), (3, 16), (0, 20), (-1, 25), (5, 14))])
        s.part("s_banana", ell(x + 1, y - 31, 3.4, 3.4), 2)
    if look == "3":  # a bright cap, back to front
        s.part("n_cyan", both(poly([(x - 16, y - 9), (x + 16, y - 9), (x + 12, y - 19), (x - 12, y - 19)])), 4)
    return s, (32, 77)


def clubbar():
    s = Art(420, 170)
    s.part("n_wall", box(16, 6, 404, 92), 6)
    s.part("n_pink", both(box(12, 2, 408, 7)), 1)
    for y in (40, 74):
        s.part("n_cyan", box(24, y, 396, y + 4), 1)
        for i in range(24):
            x = 34 + i * 15.4
            c = ("n_pink", "s_lime", "c_amber", "n_cyan", "red", "s_lilac", "s_banana")[(i * 3 + y) % 7]
            if 165 < x < 255:
                continue
            tall = 14 + (i * 5 + y) % 9
            s.part(c, both(box(x - 4, y - tall, x + 4, y), box(x - 1.6, y - tall - 6, x + 1.6, y - tall + 2)), 2)
    s.part("n_floor", box(8, 104, 412, 160), 8)
    s.part("n_pink", box(4, 98, 416, 108), 3)
    s.part("n_cyan", box(12, 148, 408, 152), 1)
    for i in range(9):
        s.part(("n_pink", "n_cyan")[i % 2], poly([(36 + i * 44, 116), (48 + i * 44, 128), (36 + i * 44, 140), (24 + i * 44, 128)]), 2)
    for x, c in ((60, "s_lime"), (110, "n_cyan"), (330, "n_pink"), (372, "c_amber")):
        s.part(c, poly([(x - 7, 84), (x + 7, 84), (x + 3, 94), (x - 3, 94)]), 2)
        s.part("s_white", box(x - 4, 97, x + 4, 99), 1)
    return s, (210, 160)


def djbooth():
    s = Art(260, 130)
    s.part("n_wall", poly([(14, 44), (246, 44), (234, 120), (26, 120)]), 8)
    s.part("n_cyan", poly([(8, 34), (252, 34), (248, 46), (12, 46)]), 3)
    for x in (62, 198):
        s.part("dark", ell(x, 27, 30, 11), 4)
        s.part("n_pink", ell(x, 26, 9, 3.6), 1)
    s.part("steely", box(106, 18, 154, 34), 3)
    for i in range(6):
        s.part(("n_pink", "s_lime", "s_banana")[i % 3], box(111 + i * 7, 22 + (i * 5) % 6, 115 + i * 7, 31), 1, False)
    s.part("n_pink", star(130, 82, 24), 4)
    s.part("s_white", star(130, 82, 11), 2)
    for d in (-1, 1):
        for i in range(4):
            s.part("n_cyan", box(130 + d * (44 + i * 16) - 5, 104 - 10 * (i % 2) - 22, 130 + d * (44 + i * 16) + 5, 108), 1)
    return s, (130, 118)


def clubspeaker():
    s = Art(90, 150)
    s.part("dark", box(8, 6, 82, 142), 8)
    s.part("n_cyan", both(box(8, 6, 82, 10), box(8, 138, 82, 142)), 1)
    for y, r in ((36, 17), (96, 30)):
        s.part("n_pink", ell(45, y, r + 3, r + 3), 2)
        s.part("n_floor", ell(45, y, r, r), 6)
        s.part("steely", ell(45, y, r * 0.36, r * 0.36), 3)
    return s, (45, 142)


def clubsofa():
    s = Art(170, 90)
    s.part("n_pink", both(box(12, 12, 158, 60), ell(14, 40, 12, 26), ell(156, 40, 12, 26)), 8)
    s.part("n_pink", both(ell(50, 56, 34, 13), ell(120, 56, 34, 13)), 5)
    s.part("n_wall", both(box(12, 66, 158, 76)), 2)
    for x in (40, 70, 100, 130):
        s.part("gold", ell(x, 28, 2.6, 2.6), 1)
    return s, (85, 78)


def clubtable():
    s = Art(80, 66)
    s.part("n_wall", both(box(36, 26, 44, 56), ell(40, 57, 18, 5)), 3)
    s.part("n_cyan", ell(40, 24, 34, 13), 4)
    s.part("n_floor", ell(40, 22, 29, 10), 3)
    s.part("n_pink", poly([(26, 6), (40, 6), (35, 19), (31, 19)]), 2)
    s.part("s_lime", poly([(44, 9), (56, 9), (52, 21), (48, 21)]), 2)
    return s, (40, 58)


DRINKS = {"neon": ("n_cyan", "red"), "sunset": ("c_amber", "s_banana"), "lime": ("s_lime", "leaf"), "galaxy": ("s_lilac", "n_pink"), "cola": ("s_choco", "s_white"), "water": ("s_shark", "s_white")}


def drink(kind):  # 64 x 64
    s = Art(64, 64)
    a, b = DRINKS[kind]
    if kind in ("cola", "water"):
        s.part("s_white", poly([(18, 14), (46, 14), (43, 58), (21, 58)]), 3)
        s.part(a, poly([(20, 24), (44, 24), (41, 56), (23, 56)]), 5, False)
        s.part("s_white", both(box(25, 27, 32, 34), box(33, 32, 40, 39)), 2)
    else:
        s.part("s_white", both(box(30, 38, 34, 56), ell(32, 58, 14, 4)), 2)
        s.part("s_white", poly([(8, 12), (56, 12), (32, 44)]), 2)
        s.part(a, poly([(14, 17), (50, 17), (32, 40)]), 5, False)
        s.part(b, poly([(14, 17), (50, 17), (43, 26), (21, 26)]), 2, False)
        s.part("c_amber" if kind != "lime" else "s_lime", ell(51, 12, 9, 9), 3)
        s.part("s_white", ell(51, 12, 4, 4), 1, False)
    s.part("n_pink", poly([(28, 26), (38, 0), (41, 1), (31, 28)]), 1)
    s.dots(WHITE, [(20 + i, 21 + i) for i in range(6)])
    return s, (32, 60)


def clubroom(theme):  # the floor and the wall
    s = Art(KW, KWALL)
    s.part("n_pink", box(0, 132, KW, 137), 1)
    s.part("n_cyan", box(0, 10, KW, 14), 1)
    for x in range(40, KW, 120):
        s.part("n_wall", box(x - 38, 26, x + 38, 122), 5)
        for i in range(6):
            tall = 12 + ((x // 120 * 7 + i * 5) % 9) * 8
            c = ("n_pink", "n_cyan", "s_banana")[(x // 120 + i) % 3]
            s.part(c, box(x - 31 + i * 11, 116 - tall, x - 24 + i * 11, 116), 1, False)
    if theme == "xmas":
        for x in range(10, KW, 18):
            s.part(("red", "gold", "leaf")[(x // 18) % 3], ell(x, 18 + 3 * math.sin(x / 40), 4, 5), 2)
    if theme == "lunar":
        for x in range(60, KW, 120):
            s.part("gold", box(x + 38, 14, x + 42, 24), 1)
            s.part("red", ell(x + 40, 34, 13, 12), 4)
            s.part("gold", both(box(x + 34, 20, x + 46, 24), box(x + 34, 44, x + 46, 48)), 1)
    top = np.array(s.finish())
    y, x = np.mgrid[0:KH, 0:KW]
    px = np.zeros((KH, KW, 3), np.uint8)
    tile = ((x // 40) + (y // 28)) % 2 == 0
    px[:] = np.where(tile[..., None], (44, 30, 86), (36, 24, 72))
    px[(x % 40 == 0) | (y % 28 == 0)] = (60, 42, 112)
    px[((x * 7 + y * 13) % 211 == 0) & tile] = (130, 100, 210)
    px[:KWALL] = (30, 18, 62)
    px[:KWALL][((x + y) % 24 < 2)[:KWALL]] = (40, 24, 80)
    dance = (np.abs(x - 640) < 246) & (np.abs(y - 470) < 142)
    px[(np.abs(x - 640) < 254) & (np.abs(y - 470) < 150)] = (255, 80, 180)
    px[(np.abs(x - 640) < 250) & (np.abs(y - 470) < 146)] = (18, 10, 40)
    px[dance] = (58, 44, 110)
    for i in range(12):
        px[KWALL + i] = (px[KWALL + i] * (0.55 + i * 0.035)).astype(np.uint8)
    px[KWALL - 3:KWALL] = OUT
    px[-14:, 600:680] = (255, 80, 180)
    px[-14, 600:680] = px[-5:] = OUT
    px[:, :4] = px[:, -4:] = OUT
    m = top[..., 3] > 0
    px[:KWALL][m] = top[m][:, :3]
    Image.fromarray(px).quantize(96).save(f"world/{theme}/club.png")


# ---------- crops ----------
def crop(what):  # 48 x 56, the root at the bottom. 0 sprout, 1 growing, 2 ripe
    kind, age = what[:-1], int(what[-1])
    s = Art(48, 56)
    s.part("f_soil", ell(24, 50, 17, 5), 2)
    if age == 0:
        s.part("leaf", both(poly([(24, 50), (12, 38), (22, 40)]), poly([(24, 50), (36, 36), (26, 40)])), 2)
        return s, (24, 51)
    big = age == 2
    if kind == "wheat":
        for i in range(5):
            x = 8 + i * 8
            lean = (i - 2) * 1.5
            tall = 30 if big else 18
            s.part("f_wheat" if big else "leaf", poly([(22 + (i - 2) * 3, 50), (25 + (i - 2) * 3, 50), (x + lean + 2, 50 - tall), (x + lean, 50 - tall)]), 1)
            if big:
                s.part("f_wheat", both(*[ell(x + lean + (k % 2) * 3, 24 - k * 4, 3, 3.4) for k in range(5)]), 2)
    if kind == "carrot":
        for i in range(-2, 3):
            s.part("leaf", poly([(23, 44), (26, 44), (24 + i * 8 + 3, 22 - big * 10 + abs(i) * 5), (24 + i * 8 - 2, 20 - big * 10 + abs(i) * 5)]), 2)
        if big:
            s.part("bill", poly([(14, 38), (34, 38), (30, 48), (24, 53), (18, 48)]), 4)
            s.dots(RAMP["bill"][0], [(x, y) for y in (42, 46) for x in range(18, 25)])
    if kind == "tomato":
        s.part("wood", box(23, 8 if big else 22, 25, 50), 1)
        s.part("leaf", both(ell(24, 30, 15 if big else 10, 14 if big else 10), ell(17, 40, 9, 7), ell(31, 40, 9, 7)), 5)
        if big:
            for x, y in ((16, 28), (32, 24), (25, 38), (13, 41), (36, 40)):
                s.part("red", ell(x, y, 5.6, 5.4), 3)
                s.dots(WHITE, [(x - 2, y - 2), (x - 1, y - 3)])
    if kind == "corn":
        s.part("leaf", box(22, 6 if big else 24, 26, 50), 2)
        for d in (-1, 1):
            for y in ((44, 32, 20) if big else (44, 34)):
                s.part("leaf", poly([(24, y), (24 + d * 12, y - 12), (24 + d * 20, y - 6), (24 + d * 11, y - 5)]), 2)
        if big:
            for d, y in ((-1, 24), (1, 32)):
                s.part("s_banana", ell(24 + d * 8, y, 5, 9), 3)
                s.dots((206, 140, 30), [(24 + d * 8 + i, y + j) for i in (-2, 1) for j in range(-6, 7, 3)])
                s.part("leaf", poly([(24 + d * 3, y + 10), (24 + d * 13, y + 10), (24 + d * 8, y + 2)]), 1)
    if kind == "berry":
        s.part("leaf", both(ell(13, 38, 11, 9), ell(35, 38, 11, 9), ell(24, 30 if big else 34, 12, 11)), 4)
        if big:
            for x, y in ((12, 42), (24, 36), (36, 43), (18, 28), (31, 28)):
                s.part("red", both(ell(x, y, 4.6, 4), poly([(x - 4.4, y + 1), (x + 4.4, y + 1), (x, y + 8)])), 3)
                s.dots((255, 226, 120), [(x - 2, y), (x + 2, y + 1), (x, y + 3)])
    if kind == "pumpkin":
        s.part("leaf", both(ell(10, 42, 9, 7), ell(38, 42, 9, 7), ell(24, 38, 9, 7)), 3)
        if big:
            s.part("bill", both(ell(15, 38, 10, 12), ell(33, 38, 10, 12), ell(24, 37, 10, 14)), 5)
            s.dots(RAMP["bill"][0], [(x, y) for x in (17, 31) for y in range(28, 48)])
            s.part("leaf", poly([(22, 25), (21, 16), (28, 14), (26, 25)]), 1)
        else:
            s.part("s_banana", star(24, 34, 7), 2)
    return s, (24, 51)


def fruit(kind):  # what you harvest, 32 x 32
    s = Art(32, 32)
    if kind == "wheat":
        for d in (-1, 0, 1):
            s.part("f_wheat", poly([(15, 28), (17, 28), (17 + d * 8, 8), (15 + d * 8, 8)]), 1)
            s.part("f_wheat", both(*[ell(16 + d * 7 + (k % 2) * 2 - 1, 14 - k * 3.4, 2.8, 3) for k in range(4)]), 2)
        s.part("red", box(11, 19, 21, 22), 1)
    if kind == "carrot":
        s.part("leaf", both(poly([(22, 11), (20, 1), (25, 8)]), poly([(22, 11), (31, 8), (26, 13)])), 2)
        s.part("bill", poly([(18, 8), (26, 15), (18, 23), (4, 30), (3, 27), (11, 14)]), 4)
    if kind == "tomato":
        s.part("red", ell(16, 18, 12, 11), 5)
        s.part("leaf", star(16, 8, 7), 2)
        s.dots(WHITE, [(9, 14), (10, 13), (11, 12), (9, 15)])
    if kind == "corn":
        s.part("s_banana", ell(16, 13, 6.4, 12), 3)
        s.dots((206, 140, 30), [(x, y) for x in range(12, 21, 3) for y in range(5, 22, 3)])
        s.part("leaf", both(poly([(16, 30), (4, 14), (12, 18)]), poly([(16, 30), (28, 14), (20, 18)])), 2)
    if kind == "berry":
        s.part("red", both(ell(16, 14, 11, 8), poly([(5.6, 16), (26.4, 16), (16, 31)])), 5)
        s.part("leaf", star(16, 7, 8), 2)
        s.dots((255, 226, 120), [(10, 15), (16, 14), (22, 15), (13, 20), (19, 20), (16, 25)])
    if kind == "pumpkin":
        s.part("bill", both(ell(9, 19, 8, 10), ell(23, 19, 8, 10), ell(16, 18, 8, 11)), 5)
        s.dots(RAMP["bill"][0], [(x, y) for x in (11, 21) for y in range(11, 27)])
        s.part("leaf", poly([(14, 9), (13, 2), (19, 1), (18, 9)]), 1)
    return s, (16, 16)


def farmpal(what):  # helpers and pets for the farm, looking right
    who, step = what[:-1], int(what[-1])
    up = step
    s = Art(64, 76)
    if who == "splash":  # a frog with a watering can
        legs(s, "froggy", step, 74, 24, 38, r=5, tall=12)
        s.part("froggy", ell(31, 52 - up, 17, 15), 6)
        s.part("wallblue", both(box(19, 46 - up, 43, 66 - up)), 4)
        s.part("froggy", both(ell(22, 18 - up, 8, 8), ell(42, 18 - up, 8, 8)), 3)
        s.part("froggy", ell(32, 30 - up, 20, 14), 6)
        for x in (23, 43):
            s.part("s_white", ell(x, 17 - up, 5, 5), 1)
            eye(s, x, 15 - up, 0)
        s.dots(OUT, [(22 + i, 34 - up + (1 if 4 < i < 18 else 0)) for i in range(23)])
        s.part("s_banana", both(ell(32, 9 - up, 20, 4), ell(32, 5 - up, 10, 5)), 2)
        s.part("s_shark", both(box(44, 48 - up, 58, 62 - up), poly([(56, 56 - up), (63, 44 - up), (63, 50 - up), (58, 62 - up)])), 3)
        return s, (32, 75)
    if who == "reaper":  # a mole who runs the fields
        legs(s, "s_night", step, 74, 24, 40, r=6, tall=11)
        s.part("s_bark", ell(32, 48 - up, 21, 20), 7)
        s.part("leaf", box(16, 48 - up, 48, 67 - up), 5)
        s.part("leaf", both(box(19, 38 - up, 24, 50 - up), box(40, 38 - up, 45, 50 - up)), 1)
        s.part("s_bark", ell(32, 27 - up, 19, 16), 6)
        s.part("s_peach", ell(42, 32 - up, 9, 6), 2)
        s.part("s_pink", ell(50, 30 - up, 4, 3.4), 1)
        s.part("s_white", both(ell(27, 25 - up, 6, 6), ell(40, 24 - up, 6, 6)), 1)
        eye(s, 26, 23 - up, 0)
        eye(s, 40, 22 - up, 0)
        s.part("s_banana", both(ell(31, 12 - up, 25, 5), ell(31, 7 - up, 13, 7)), 3)
        s.part("wood", box(50, 44 - up, 62, 64 - up), 3)  # a crate of crops
        s.part("red", ell(53, 43 - up, 4, 4), 1)
        s.part("bill", ell(59, 43 - up, 4, 4), 1)
        return s, (32, 75)
    s = Art(56, 56)
    if who == "ella":  # a baby elephant that sprays water
        legs(s, "eleph", step, 54, 16, 24, 34, 41, r=4, tall=12)
        s.part("eleph", ell(28, 33 - up, 18, 13), 6)
        s.part("eleph", ell(40, 23 - up, 11, 10), 5)
        s.part("s_pink", ell(32, 24 - up, 7, 9), 3)
        s.part("eleph", poly([(48, 22 - up), (54, 14 - up), (55, 6 - up), (51, 6 - up), (49, 13 - up), (44, 20 - up)]), 2)
        s.dots((92, 226, 244), [(52, 2 - up), (49, 3), (55, 3), (53, 0), (48, 0)])
        eye(s, 42, 20 - up, 0)
        s.part("s_banana", both(ell(38, 13 - up, 10, 3), ell(38, 10 - up, 5, 4)), 1)
    if who == "clover":  # a goat with a feed bag
        legs(s, "s_white", step, 54, 16, 22, 34, 40, r=2.6, tall=13)
        s.part("s_white", ell(28, 34 - up, 16, 10), 5)
        s.part("bill", box(18, 28 - up, 32, 42 - up), 3)
        s.part("s_banana", ell(25, 27 - up, 7, 3), 1)
        s.part("s_bark", both(poly([(38, 14 - up), (30, 4 - up), (34, 4 - up), (42, 13 - up)])), 1)
        s.part("s_white", both(ell(42, 20 - up, 9, 8), ell(49, 24 - up, 5, 4)), 4)
        s.part("s_white", poly([(35, 18 - up), (27, 20 - up), (35, 23 - up)]), 1)
        s.part("s_white", poly([(45, 27 - up), (50, 28 - up), (46, 35 - up)]), 1)
        eye(s, 43, 17 - up, 0)
        s.part("leaf", both(ell(52, 28 - up, 3, 3), ell(55, 26 - up, 3, 3)), 1)
    if who == "buzz":  # a round bee
        y = 26 + step * 3
        s.part("glass", both(ell(18, y - 14, 8, 11 - step * 4), ell(29, y - 16, 8, 12 - step * 4)), 2)
        s.part("s_banana", ell(26, y, 18, 14), 6)
        for x in (18, 28):
            s.part("dark", box(x - 2, y - 13, x + 3, y + 13), 1, False)
        s.part("s_banana", ell(39, y - 1, 10, 10), 4)
        s.part("dark", poly([(9, y - 3), (2, y), (9, y + 3)]), 1)
        eye(s, 40, y - 4, 0)
        s.part("s_pink", ell(38, y + 4, 2.6, 2), 1, False)
        s.dots(OUT, [(40 + i, y - 11 - i) for i in range(5)] + [(45 + i, y - 9 - i) for i in range(5)])
        s.part("c_amber", ell(26, y + 17, 7, 5), 2)
    return s, (28, 55)


def cropsign():
    s = Art(64, 72)
    s.part("wood", box(28, 34, 35, 68), 3)
    s.part("wood", box(4, 6, 59, 44), 5)
    s.part("s_lime", box(9, 11, 54, 39), 2, False)
    return s, (32, 68)


def cropbarn():  # seeds, helpers and the market of the fields
    s = Art(260, 210)
    s.part("leaf", poly([(26, 92), (130, 58), (234, 92), (234, 196), (26, 196)]), 10)
    s.dots(RAMP["leaf"][0], [(x, y) for x in range(42, 226, 16) for y in range(98, 192)])
    s.part("s_banana", poly([(8, 98), (32, 52), (82, 22), (130, 12), (178, 22), (228, 52), (252, 98), (230, 100), (206, 66), (130, 34), (54, 66), (30, 100)]), 6)
    s.part("s_white", box(80, 112, 180, 196), 4)
    s.part("s_choco", box(86, 118, 174, 196), 4, False)
    s.part("wood", box(76, 160, 184, 172), 3)
    for i, (ramp, x) in enumerate((("red", 94), ("bill", 110), ("s_banana", 126), ("leaf", 142), ("red", 158), ("bill", 170))):
        s.part(ramp, both(ell(x, 156, 8, 7), ell(x + 6, 151, 6, 6)), 2)
    s.part("s_white", ell(130, 80, 22, 20), 3)
    s.part("bill", poly([(122, 76), (140, 72), (128, 94)]), 2)
    s.part("leaf", poly([(132, 74), (134, 62), (143, 70)]), 1)
    for x in (52, 208):
        glass(s, x - 14, 124, x + 14, 156, "s_white")
        s.part("f_soil", box(x - 20, 162, x + 20, 172), 2)
        s.part("s_pink", both(ell(x - 11, 160, 4, 4), ell(x, 158, 4, 4), ell(x + 11, 160, 4, 4)), 1)
    return s, (130, 196)


def scarecrow():
    s = Art(80, 100)
    s.part("wood", both(box(37, 30, 43, 94), box(8, 44, 72, 49)), 2)
    s.part("red", poly([(16, 40), (64, 40), (62, 52), (54, 54), (56, 78), (24, 78), (26, 54), (18, 52)]), 5)
    s.part("s_banana", both(ell(9, 47, 6, 5), ell(71, 47, 6, 5), ell(30, 80, 7, 4), ell(46, 80, 8, 4)), 2)
    s.part("s_peach", ell(40, 27, 14, 13), 5)
    s.dots(OUT, [(x + i, 24 + j) for x in (34, 44) for i in range(3) for j in range(3)] + [(34 + i, 33 + (i % 2)) for i in range(12)])
    s.part("wood", both(ell(40, 15, 22, 5), ell(40, 9, 12, 8)), 3)
    return s, (40, 94)


# ---------- the hunting woods ----------
def wild(what):  # looking right, the feet at the bottom
    kind, step = what[:-1], int(what[-1])
    up = step * 2
    if kind == "rabbit":
        s = Art(48, 44)
        s.part("s_white", ell(8, 30 - up, 5, 5), 2)
        s.part("f_boar", both(ell(20, 31 - up, 13, 9), ell(15, 36 - up, 8, 5)), 5)
        s.part("f_boar", both(poly([(29, 20 - up), (20, 4 - up), (27, 3 - up), (34, 16 - up)]), poly([(32, 18 - up), (28, 2 - up), (34, 3 - up), (37, 17 - up)])), 2)
        s.part("f_boar", ell(34, 23 - up, 9, 8), 4)
        s.part("s_white", both(ell(39, 26 - up, 4, 3)), 1, False)
        s.part("f_boar", both(box(28, 34 - up, 32, 41 - up), box(12, 37 - up, 20, 41 - up)), 1)
        eye(s, 35, 19 - up, 0)
        return s, (24, 42)
    if kind == "pheasant":
        s = Art(64, 46)
        legs(s, "bill", step, 44, 32, 38, r=1.4, tall=9)
        s.part("bill", poly([(26, 24 - up), (0, 12 - up), (2, 8 - up), (30, 18 - up)]), 2)
        s.part("s_choco", poly([(26, 28 - up), (0, 20 - up), (3, 15 - up), (28, 20 - up)]), 2)
        s.part("fox", both(ell(34, 26 - up, 14, 9)), 5)
        s.part("s_banana", ell(30, 26 - up, 8, 5), 2)
        s.part("teal", both(ell(46, 14 - up, 6, 7), box(42, 14 - up, 49, 24 - up)), 3)
        s.part("s_white", box(41, 21 - up, 50, 24 - up), 1)
        s.part("red", ell(48, 12 - up, 3, 3), 1)
        s.part("s_banana", poly([(51, 11 - up), (58, 14 - up), (51, 17 - up)]), 1)
        eye(s, 47, 11 - up, 0)
        return s, (32, 45)
    if kind == "fox":
        s = Art(72, 54)
        legs(s, "sock", step, 52, 24, 30, 42, 48, r=2.6, tall=13)
        s.part("fox", both(poly([(22, 32 - up), (4, 22 - up), (4, 36 - up), (18, 42 - up)]), ell(9, 30 - up, 9, 8)), 4)
        s.part("s_white", ell(4, 29 - up, 4, 5), 2)
        s.part("fox", ell(35, 33 - up, 17, 9), 5)
        s.part("fox", both(poly([(46, 18 - up), (47, 5 - up), (54, 14 - up)]), poly([(54, 16 - up), (58, 5 - up), (61, 17 - up)])), 2)
        s.part("fox", both(ell(54, 23 - up, 11, 9), poly([(58, 18 - up), (71, 27 - up), (58, 31 - up)])), 4)
        s.part("s_white", poly([(56, 27 - up), (70, 27 - up), (58, 32 - up)]), 1, False)
        s.part("dark", ell(69, 26 - up, 2, 2), 1)
        eye(s, 57, 19 - up, 0)
        return s, (36, 53)
    if kind in ("deer", "stag"):
        s = Art(92, 100)
        gold = kind == "stag"
        body, horn = ("gold", "s_white") if gold else ("f_deer", "wood")
        legs(s, body, step, 97, 28, 36, 56, 63, r=3, tall=30)
        s.part("s_white", poly([(20, 58 - up), (10, 50 - up), (14, 64 - up)]), 1)
        s.part(body, ell(44, 60 - up, 24, 14), 6)
        s.part(body, poly([(56, 62 - up), (62, 34 - up), (74, 36 - up), (70, 60 - up)]), 4)
        if gold or kind == "deer":
            for d, n in ((-1, 4 if gold else 3), (1, 4 if gold else 3)):
                x0 = 68 + d * 2
                s.part(horn, both(poly([(x0, 28 - up), (x0 + 3, 28 - up), (x0 + 3 + d * 12, 4 - up), (x0 + d * 12, 4 - up)]), *[poly([(x0 + d * i * 3 + 1, 25 - i * 6 - up), (x0 + d * i * 3 + 10, 15 - i * 6 - up), (x0 + d * i * 3 + 2, 21 - i * 6 - up)]) for i in range(n)]), 2)
        s.part(body, both(ell(70, 34 - up, 10, 8), ell(80, 38 - up, 8, 5)), 4)
        s.part(body, poly([(62, 31 - up), (50, 27 - up), (62, 38 - up)]), 1)
        s.part("dark", ell(87, 37 - up, 2.4, 2.4), 1)
        s.dots(WHITE, [(x + i, y - up + j) for x, y in ((32, 54), (40, 51), (48, 54), (36, 60), (46, 61)) for i in range(3) for j in range(2)])
        eye(s, 72, 31 - up, 0)
        if gold:
            s.part("c_ruby", ell(66, 52 - up, 4, 4), 2)
        return s, (45, 98)
    if kind == "boar":
        s = Art(84, 62)
        legs(s, "f_boar", step, 60, 24, 32, 50, 58, r=3.6, tall=13)
        s.part("f_boar", both(ell(38, 34 - up, 26, 16), ell(58, 34 - up, 16, 13)), 8)
        s.part("dark", poly([(12, 28 - up), (18, 12 - up), (26, 17 - up), (32, 9 - up), (40, 15 - up), (48, 10 - up), (54, 20 - up), (40, 21 - up), (22, 24 - up)]), 3)
        s.part("s_peach", ell(74, 38 - up, 6, 7), 3)
        s.dots(OUT, [(74, 37 - up), (74, 38 - up), (77, 37 - up), (77, 38 - up)])
        s.part("s_white", poly([(65, 42 - up), (72, 30 - up), (71, 43 - up)]), 1)
        s.part("f_boar", poly([(52, 24 - up), (52, 13 - up), (61, 22 - up)]), 2)
        eye(s, 62, 27 - up, 0)
        s.dots(OUT, [(60 + i, 24 - up + i // 3) for i in range(7)])
        return s, (42, 61)
    s = Art(110, 90)  # a bear
    legs(s, "s_choco", step, 88, 28, 42, 66, 80, r=7, tall=20)
    s.part("s_choco", both(ell(48, 50 - up, 36, 24)), 10)
    s.part("s_choco", both(ell(70, 18 - up, 6, 6), ell(88, 17 - up, 6, 6)), 3)
    s.part("s_choco", ell(80, 33 - up, 19, 17), 8)
    s.part("s_peach", ell(92, 38 - up, 9, 7), 3)
    s.part("dark", ell(98, 34 - up, 4, 3), 1)
    eye(s, 82, 27 - up, 0)
    s.dots(OUT, [(80 + i, 23 - up + i // 3) for i in range(7)])
    return s, (52, 89)


def pine():
    s = Art(96, 140)
    s.part("wood", box(41, 108, 55, 134), 4)
    for i, (y, w) in enumerate(((112, 44), (84, 36), (56, 27))):
        s.part("leaf", poly([(48, y - 52), (48 + w, y), (48 + w * 0.5, y - 4), (48 + w * 0.3, y + 4), (48, y - 2), (48 - w * 0.3, y + 4), (48 - w * 0.5, y - 4), (48 - w, y)]), 10)
        s.dots(RAMP["leaf"][0], [(48 + dx + k, y - 18 + abs(k) // 2 + dx % 5) for dx in (-w // 3, 4, w // 3) for k in range(-3, 4)])
    return s, (48, 132)


def huntlodge():
    s = Art(260, 220)
    for i in range(8):  # logs
        s.part("wood", both(box(30, 90 + i * 14, 230, 103 + i * 14), ell(28, 96 + i * 14, 7, 7), ell(232, 96 + i * 14, 7, 7)), 3)
    s.part("s_bark", poly([(8, 98), (130, 22), (252, 98), (240, 108), (130, 40), (20, 108)]), 6)
    s.part("s_bark", poly([(44, 88), (130, 34), (216, 88)]), 5)
    s.part("wood", ell(130, 68, 15, 15), 4)  # antlers on the gable
    s.part("s_white", both(*[poly([(130 + d * 5, 60), (130 + d * 9, 60), (130 + d * 30, 38), (130 + d * 27, 36)]) for d in (-1, 1)], *[poly([(130 + d * 16, 50), (130 + d * 14, 38), (130 + d * 20, 47)]) for d in (-1, 1)]), 2)
    entry(s, 130, 201, "red")
    for x in (68, 192):
        glass(s, x - 20, 126, x + 20, 162, "s_white")
        s.part("s_banana", box(x - 18, 128, x + 18, 160), 4, False)
        s.part("s_white", both(box(x - 1.5, 126, x + 1.5, 162), box(x - 20, 143, x + 20, 146)), 1, False)
    s.part("red", star(130, 124, 9), 2)
    s.part("stone", box(24, 200, 236, 208), 3)
    return s, (130, 204)


def huntblind():  # a lookout tower
    s = Art(110, 170)
    s.part("wood", both(poly([(22, 80), (30, 80), (20, 164), (10, 164)]), poly([(80, 80), (88, 80), (100, 164), (90, 164)]), poly([(20, 120), (90, 146), (90, 152), (18, 126)]), poly([(90, 120), (18, 146), (18, 152), (92, 126)])), 3)
    s.part("wood", box(8, 60, 102, 88), 5)
    s.dots(RAMP["wood"][0], [(x, y) for x in range(20, 100, 12) for y in range(64, 86)])
    s.part("wood", both(box(14, 30, 20, 62), box(90, 30, 96, 62)), 2)
    s.part("leaf", poly([(2, 34), (55, 6), (108, 34)]), 5)
    return s, (55, 164)


def huntlog():
    s = Art(90, 40)
    s.part("wood", both(box(12, 10, 74, 32), ell(12, 21, 8, 11)), 6)
    s.part("s_peach", ell(75, 21, 9, 11), 3)
    s.part("wood", ell(75, 21, 4, 5), 1)
    s.part("red", both(ell(34, 8, 7, 5)), 2)
    s.part("s_white", box(32, 9, 37, 14), 1)
    return s, (45, 34)


# ---------- zombies ----------
def zombie(what):  # the same size as the other mobs, only the brute is bigger
    kind, step = what[:-1], int(what[-1])
    k = 2 if step else 0
    brute = kind == "brute"
    s = Art(72, 76) if brute else Art(48, 56)
    m, f = (36, 72) if brute else (24, 53)
    draw_cute.zombie(s, kind, m, f, 1.24 if brute else 0.86, k * 0.8)
    return s, (m, f)


def deadgrave():
    s = Art(56, 60)
    s.part("s_grave", both(box(12, 20, 44, 54), ell(28, 20, 16, 14)), 6)
    s.dots(RAMP["s_grave"][0], [(24 + i, 22) for i in range(9)] + [(28, 17 + i) for i in range(16)])
    s.part("z_skin", both(box(38, 40, 43, 54), ell(40, 38, 5, 4)), 2)
    s.part("f_soil", ell(28, 54, 22, 4), 2)
    return s, (28, 56)


PLAIN = (publicbank, privatebank, pawnshop, clubhouse, coinstatue, clubbar, djbooth, clubspeaker, clubsofa, clubtable, cropsign, cropbarn, scarecrow, pine, huntlodge, huntblind, huntlog, deadgrave)
SPRITES = {**{f.__name__: (f, "") for f in PLAIN}, **{f"mob_{k}{p}": (zombie, f"{k}{p}") for k in ("zom", "zrun", "brute") for p in "01"}}
LOOSE = {**{f"farm/crop_{k}{a}": (crop, f"{k}{a}") for k in CROPS for a in (0, 1, 2)}, **{f"farm/food_{k}": (fruit, k) for k in CROPS if k != "corn"}, **{f"farm/{w}{p}": (farmpal, f"{w}{p}") for w in ("splash", "reaper", "ella", "clover", "buzz") for p in (0, 1)},
         **{f"hunt/{k}{p}": (wild, f"{k}{p}") for k in WILD for p in (0, 1)}, **{f"club/{k}{p}": (chibi, f"{k}{p}") for k in (*CLUBBERS, "barman", "dj") for p in (0, 1, 2, 3, 4)}, **{f"club/{k}-{o}{p}": (chibi, f"{k}-{o}{p}") for k in CLUBBERS for o in (1, 2, 3) for p in range(5)}, **{f"club/drink_{k}": (drink, k) for k in DRINKS}}
SNOWY = ("publicbank", "privatebank", "pawnshop", "coinstatue", "cropsign", "cropbarn", "scarecrow", "pine", "huntlodge", "huntblind", "huntlog", "deadgrave")


def loose():
    import os
    for d in ("farm", "hunt", "club"):
        os.makedirs(d, exist_ok=True)
    for name, (f, arg) in LOOSE.items():
        f(arg)[0].finish().save(name + ".png")
    for kind in CROPS:  # golden crops
        golden(crop(kind + "2")[0].finish(), 46).save(f"farm/crop_{kind}3.png")
        golden(fruit(kind)[0].finish()).save(f"farm/gold_{kind}.png")


def golden(im, soil=999):
    px = np.array(im)
    light = px[..., :3].astype(float) @ (0.3, 0.59, 0.11)
    ramp = np.array([(176, 92, 22), (222, 142, 34), (250, 194, 52), (255, 226, 104), (255, 250, 196)])
    on = (px[..., 3] > 0) & (light > 52)
    on[soil:] = False
    px[..., :3][on] = ramp[np.clip(((light - 60) / 38).astype(int), 0, 4)][on]
    return Image.fromarray(px)


def wander(x, y, points, width):  # how far from a winding way
    far = np.full(x.shape, 999.0)
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
        far = np.minimum(far, np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)) - width)
    return far


TRAILS = [[(0, 640), (260, 660), (520, 560), (880, 620), (1240, 540), (1500, 640), (1700, 600)], [(520, 560), (600, 820), (900, 960), (1300, 900), (1500, 640)], [(880, 620), (900, 360), (1240, 260), (1500, 360)], [(260, 660), (330, 330)]]


def field(theme, name, turf, details, path_look):
    xmas = theme == "xmas"
    w, h = (RW, RH) if name == "crops" else (JW, JH)
    rng = np.random.default_rng(131 if name == "crops" else 137)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((h, w)), size))
    fine, wide = noise(5), noise(26)
    px = turf(wide, fine, xmas).copy()
    if name == "hunt":  # deeper, darker green
        px[:] = (px * ((0.86, 0.92, 0.98) if xmas else (0.72, 0.84, 0.8))).astype(np.uint8)
        far = np.minimum.reduce([wander(x, y, t, 27) for t in TRAILS])
    else:
        far = np.minimum(np.abs(y - 330) - 32, np.abs(y - 650) - 24) + np.where((x < 0) | (x > w), 999, 0)
        far = np.minimum(far, np.minimum(np.minimum(np.abs(x - 500), np.abs(x - 940)), np.abs(x - 1380)) - 26 + np.where((y < 330) | (y > 980), 999, 0))
        far = np.minimum(far, np.abs(y - 978) - 24 + np.where((x < 60) | (x > w - 60), 999, 0))
    far += fine * 6
    rim, sand, light = ((168, 190, 218), (190, 156, 150), (210, 182, 174)) if xmas else ((92, 128, 84), (190, 144, 104), (212, 170, 126)) if name == "hunt" else ((112, 146, 86), (206, 156, 112), (224, 180, 134))
    for edge, color in ((3, rim), (0, tuple(int(v * 0.86) for v in sand)), (-3, sand)):
        px[far < edge] = color
    path_look(px, far, fine, xmas)
    px[(far < -6) & (fine > 0.42)] = tuple(int(v * 0.93) for v in sand)
    px[(far < -6) & (fine < -0.5)] = light
    used = np.zeros((h, w), bool)
    if name == "crops":
        for bx, by in BEDS:  # dug earth, in rows
            inside = np.maximum(np.abs(x - bx) - BW / 2, np.abs(y - by - BH / 2) - BH / 2) + fine * 2
            row = (y - by) % 50
            soil = np.array([(98, 60, 52), (122, 76, 60), (146, 94, 70), (168, 114, 84)])
            tone = np.where(row < 6, 0, np.where(row < 16, 1, np.where(row < 34, 3, 2)))
            tone = np.where(fine > 0.35, np.maximum(tone - 1, 0), tone)
            px[inside < 6] = rim
            px[inside < 3] = (84, 52, 50)
            m = inside < 0
            px[m] = soil[tone[m]]
            used |= inside < 10
    else:
        d = np.hypot((x - 1130) / 150, (y - 760) / 54) - 1  # a little pool
        d += fine * 0.12
        for edge, color in ((0.14, rim), (0.07, sand), (0, (60, 134, 170)), (-0.1, (96, 188, 206)), (-0.4, (78, 166, 194))):
            px[d < edge] = color if not xmas or edge > 0 else (176, 216, 240)
        used |= d < 0.3
    details(px, (far > 10) & ~used, rng, xmas)
    Image.fromarray(px).quantize(110).save(f"world/{theme}/{name}.png")


def layout():
    lamps = [["lamp_post", x, y, 14, 8, ""] for x, y in ((80, 480), (80, 590), (1200, 480), (1200, 590), (330, 700), (950, 700))]
    trees = lambda w, h, gap=(): [["tree", x + (x * 7) % 17, 84 + (x * 3) % 15, 20, 10, ""] for x in range(30, w, 76)] + [["tree", x + (x * 5) % 19, h - 6 - (x * 3) % 9, 20, 10, ""] for x in range(30, w, 76)]
    out = {}
    out["avenue"] = {"w": MW, "h": MH, "title": "Golden avenue", "solid": [[0, 0, MW, 110], [0, 756, MW, 104]],
                     "props": [["publicbank", 200, 340, 236, 60, "publicbank"], ["pawnshop", 480, 336, 204, 54, "pawnshop"], ["privatebank", 760, 344, 214, 56, "privatebank"], ["clubhouse", 1070, 340, 256, 56, "clubhouse"], ["coinstatue", 640, 612, 126, 40, "coinstatue"],
                               *lamps, *[["flowerbox", x, 736, 74, 14, ""] for x in (180, 480, 800, 1100)], *[["bench", x, 706, 66, 10, "bench"] for x in (410, 870)], *trees(MW, MH)],
                     "exits": [{"area": [0, 480, 26, 80], "dir": [-1, 0], "to": "lucky", "at": [MW - 34, 520], "label": "Lucky square"}]}
    out["club"] = {"w": KW, "h": KH, "title": "Nightclub", "solid": [[0, 0, KW, KWALL + 6]],
                   "props": [["clubbar", 240, 268, 404, 58, "clubbar"], ["djbooth", 640, 262, 226, 40, "djbooth"], ["clubspeaker", 480, 256, 70, 24, ""], ["clubspeaker", 800, 256, 70, 24, ""],
                             ["clubsofa", 960, 260, 146, 26, "clubsofa"], ["clubsofa", 1160, 260, 146, 26, "clubsofa"], ["clubtable", 1060, 330, 50, 14, ""],
                             ["clubsofa", 1160, 520, 146, 26, "clubsofa"], ["clubsofa", 1160, 700, 146, 26, "clubsofa"], ["clubtable", 1040, 600, 50, 14, ""], ["clubtable", 120, 480, 50, 14, ""], ["clubtable", 240, 620, 50, 14, ""], ["clubtable", 110, 720, 50, 14, ""]],
                   "exits": [{"area": [600, KH - 16, 80, 16], "dir": [0, 1], "to": "avenue", "at": [1070, 372], "label": "Golden avenue"}]}
    props = [["cropbarn", 330, 288, 206, 46, "cropbarn"], ["farmmarket", 1080, 288, 178, 34, "cropmarket"], ["haybale", 180, 284, 56, 20, ""], ["haybale", 860, 284, 56, 20, ""], ["scarecrow", 500, 560, 20, 10, "scarecrow"], ["scarecrow", 940, 880, 20, 10, "scarecrow"], ["scarecrow", 1380, 560, 20, 10, "scarecrow"], ["barrel", 560, 286, 24, 12, ""], ["barrel", 596, 290, 24, 12, ""]]
    for i, (x, y) in enumerate(BEDS):
        props += [["cropsign", x - BW / 2 + 22, y + BH + 16, 20, 8, f"bed{i}"]]
    out["crops"] = {"w": RW, "h": RH, "title": "Crop fields", "props": props + trees(RW, RH), "solid": [[0, 0, RW, 110], [0, RH - 40, RW, 40]], "beds": [[x, y, BW, BH] for x, y in BEDS],
                    "exits": [{"area": [0, 296, 26, 70], "dir": [-1, 0], "to": "farm", "at": [1566, 372], "label": "Sunny farm"}, {"area": [RW - 26, 296, 26, 70], "dir": [1, 0], "to": "hunt", "at": [34, 640], "label": "Hunting woods"}]}
    rng = np.random.default_rng(5)
    woods = []
    spots = []
    yy = 150
    while yy < JH - 60:  # trees everywhere but on the trails, the pool and around the lodge
        for xx in range(50, JW - 30, 110):
            x, y = xx + rng.integers(-34, 35), yy + rng.integers(-24, 25)
            on = min(float(wander(np.array(float(x)), np.array(float(y)), t, 27)) for t in TRAILS)
            if on < 44 or math.hypot((x - 1130) / 200, (y - 760) / 104) < 1 or math.hypot(x - 330, (y - 270) * 1.3) < 210 or rng.random() < 0.3:
                continue
            woods.append([("pine", "pine", "tree", "bush")[rng.integers(4)], int(x), int(y), 20, 10, ""])
        yy += 84
    out["hunt"] = {"w": JW, "h": JH, "title": "Hunting woods", "solid": [[0, 0, JW, 100], [0, JH - 36, JW, 36], [1000, 726, 260, 70]],
                   "props": [["huntlodge", 330, 280, 206, 44, "huntlodge"], ["huntblind", 760, 460, 70, 16, ""], ["huntblind", 1420, 800, 70, 16, ""], ["huntlog", 640, 700, 74, 16, ""], ["huntlog", 1080, 430, 74, 16, ""], ["huntlog", 1380, 420, 74, 16, ""], ["campfire", 480, 330, 40, 14, "campfire"], *woods,
                             *[["pine", x + (x * 7) % 17, 88 + (x * 3) % 15, 20, 10, ""] for x in range(30, JW, 70)], *[["pine", x + (x * 5) % 19, JH - 8 - (x * 3) % 9, 20, 10, ""] for x in range(30, JW, 70)]],
                   "exits": [{"area": [0, 600, 26, 80], "dir": [-1, 0], "to": "crops", "at": [RW - 34, 340], "label": "Crop fields"}]}
    return out


if __name__ == "__main__":  # a sheet with everything, to look at
    import sys
    import draw_world
    Art = draw_world.Art
    sheet = Image.new("RGBA", (1500, 1650), (120, 160, 140, 255))
    x = y = tall = 0
    for im in [f(a)[0].finish() if a else f()[0].finish() for f, a in [*SPRITES.values(), *LOOSE.values()]]:
        im = im.resize((im.width * 3 // 2, im.height * 3 // 2), 0)
        if x + im.width > 1500:
            x, y, tall = 0, y + tall + 4, 0
        if y + im.height < 1650:
            sheet.alpha_composite(im, (x, y))
        x += im.width + 4
        tall = max(tall, im.height)
    sheet.save(sys.argv[1])
