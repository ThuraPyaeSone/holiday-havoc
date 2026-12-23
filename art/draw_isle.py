"""What you can build in the dragon world, each in three sizes, and the upgrade pictures for the fair.
draw_world.py uses this file. All designs are original."""
import math
import os
import numpy as np
from draw_pip import OUT, both, ell, poly
from draw_street import WHITE, box, star

Art = None
SPOTS = {"nursery": (372, 336), "garden": (486, 452), "falls": (772, 322), "hoard": (200, 800), "bounce": (790, 812), "storm": (1010, 836)}


def cloud(s, x, y, w, ramp="s_white"):  # everything stands on one
    s.part(ramp, both(ell(x, y, w, 9), ell(x - w * 0.6, y - 3, w * 0.34, 9), ell(x + w * 0.55, y - 4, w * 0.38, 10), ell(x, y - 4, w * 0.4, 9)), 4)


def nursery(n):
    s = Art(170, 170)
    G = 158
    cloud(s, 85, G - 6, 70)
    s.part("s_peach", both(ell(85, G - 48, 46, 44), box(40, G - 48, 130, G - 8)), 9)  # a giant egg shell as a house
    s.part("s_white", poly([(38, G - 58), (52, G - 66), (62, G - 56), (76, G - 68), (90, G - 57), (104, G - 68), (116, G - 57), (132, G - 64), (130, G - 80), (112, G - 96), (85, G - 102), (58, G - 96), (40, G - 80)]), 6)
    s.part("dark", both(ell(85, G - 24, 15, 18), box(70, G - 24, 100, G - 8)), 2)
    s.part("s_banana", star(85, G - 80, 10), 2)
    for i in range(n):
        x = (32, 138, 85)[i]
        y = G - 18 if i < 2 else G - 108
        s.part(("s_mint", "s_pink", "gold")[i], ell(x, y, 13, 16), 5)
        s.part("s_white", both(ell(x - 4, y - 5, 3, 3), ell(x + 5, y + 2, 3, 3), ell(x - 3, y + 7, 2.5, 2.5)), 1, False)
    if n > 1:
        s.part("wood", box(126, G - 120, 130, G - 60), 1)
        s.part("s_mint", poly([(130, G - 120), (152, G - 112), (130, G - 102)]), 3)
    return s, (85, G)


def garden(n):
    s = Art(170, 170)
    G = 158
    cloud(s, 85, G - 6, 66)
    s.part("leaf", ell(85, G - 14, 56, 11), 4)
    for i in range(1 + n * 2):
        x = 85 + (0, -34, 34, -18, 20, -48, 48)[i]
        tall = (74, 44, 48, 62, 58, 34, 36)[i] + n * 8
        s.dots((52, 138, 92), [(x + k + round(math.sin(y / 9 + i) * 2), G - 14 - y) for y in range(tall) for k in (0, 1)])
        s.part("leaf", both(ell(x - 7, G - 14 - tall * 0.4, 8, 4), ell(x + 8, G - 14 - tall * 0.55, 8, 4)), 2)
        c = ("s_banana", "s_pink", "s_cyan")[i % 3]
        s.part(c, star(x, G - 14 - tall, 13 if i else 17), 4)
        s.dots(WHITE, [(x - 1, G - 17 - tall), (x, G - 18 - tall)])
    return s, (85, G)


def falls(n):
    s = Art(190, 210)
    G = 198
    top = G - 96 - n * 22
    cloud(s, 95, G - 6, 78)
    s.part("s_lilac", poly([(50, G - 12), (62, top + 20), (84, top), (110, top), (132, top + 22), (142, G - 12)]), 9)
    for i in range(n + 1):
        y = top + 8 + i * 34
        s.part("leaf", both(ell(62 + i * 3, y + 18, 15, 8), ell(130 + i * 3, y + 26, 14, 8)), 3)
    for i, r in enumerate(("s_pink", "s_peach", "s_banana", "s_mint", "s_cyan", "s_lilac")):  # rainbow water
        s.part(r, box(77 + i * 6, top + 6, 83 + i * 6, G - 18), 1, False)
    s.dots(WHITE, [(78 + (i * 13) % 35, top + 10 + (i * 29) % (G - top - 34) + k) for i in range(16 + n * 6) for k in range(4)])
    s.part("s_cyan", ell(95, G - 15, 54, 10), 3)
    s.part("s_white", both(*[ell(72 + i * 9, G - 18 - (i % 2) * 3, 7, 5) for i in range(6)]), 2)
    if n == 3:
        for i, r in enumerate(("s_pink", "s_banana", "s_cyan")):
            for a in np.linspace(math.pi, 2 * math.pi, 240):
                s.dots([(255, 110, 186), (255, 220, 84), (92, 226, 244)][i], [(round(95 + math.cos(a) * (74 - i * 4 - k)), round(top + 44 + math.sin(a) * (74 - i * 4 - k) * 0.8)) for k in range(4)])
    return s, (95, G)


def hoard(n):
    s = Art(200, 170)
    G = 158
    cloud(s, 100, G - 6, 86)
    for i in range(n):  # chests around a heap of gold
        x = (100, 42, 158)[i]
        y = G - 10 if i else G - 12 - n * 4
        s.part("gold", ell(x, y - 12, 34 if not i else 20, 14 + (n * 4 if not i else 0)), 6)
        s.dots(WHITE, [(x - 22 + (k * 11) % 44, y - 16 - (k * 7) % 10) for k in range(9)])
        w = 26 if not i else 18
        s.part("wood", box(x - w, y - 26, x + w, y - 4), 4)
        s.part("s_choco", both(ell(x, y - 34, w, 14), box(x - w, y - 36, x + w, y - 27)), 4)
        s.part("gold", both(box(x - w, y - 28, x + w, y - 24), box(x - 4, y - 32, x + 4, y - 18)), 1)
    if n > 1:
        s.part("c_ruby", both(ell(76, G - 24, 6, 6), ell(130, G - 22, 5, 5)), 2)
        s.part("s_cyan", both(ell(118, G - 32, 5, 6)), 2)
    if n > 2:
        s.part("gold", poly([(80, G - 92), (78, G - 116), (89, G - 104), (100, G - 122), (111, G - 104), (122, G - 116), (120, G - 92)]), 4)
        s.part("c_ruby", ell(100, G - 98, 4, 4), 1)
    return s, (100, G)


def bounce(n):
    s = Art(190, 120)
    G = 108
    cloud(s, 95, G - 6, 84)
    s.part(("s_cyan", "s_pink", "gold")[n - 1], both(ell(95, G - 24, 68, 20), box(27, G - 26, 163, G - 14)), 6)
    s.part("s_white", ell(95, G - 30, 60, 15), 4)
    for i in range(3):
        s.part(("s_pink", "s_banana", "s_mint")[i], ell(95, G - 31, 46 - i * 15, 11 - i * 3.4), 1, False)
    for d in (-1, 1):
        if n > 1:
            s.part("s_lilac", box(95 + d * 72 - 3, G - 74, 95 + d * 72 + 3, G - 14), 2)
            s.part("s_banana", star(95 + d * 72, G - 80, 11), 3)
    if n > 2:
        for i in range(17):
            s.part(("s_pink", "s_banana", "s_cyan")[i % 3], ell(27 + i * 8.5, G - 78 + 14 * math.sin(i / 16 * math.pi), 3, 3), 1)
    return s, (95, G)


def storm(n):
    s = Art(150, 230)
    G = 218
    cloud(s, 75, G - 6, 60, "s_grave")
    top = G - 70 - n * 34
    s.part("s_night", poly([(50, G - 10), (58, top), (92, top), (100, G - 10)]), 7)
    for i in range(n + 1):
        y = top + 18 + i * 36
        s.part("gold", box(54 - i, y, 96 + i, y + 5), 1)
        s.part("s_banana", poly([(78, y + 9), (69, y + 22), (75, y + 22), (71, y + 33), (83, y + 19), (77, y + 19), (81, y + 9)]), 1)
    s.part("gold", both(box(46, top - 6, 104, top + 3)), 2)
    s.part("s_cyan", ell(75, top - 22, 12 + n * 3, 12 + n * 3), 5)
    s.dots(WHITE, [(70 + i, top - 28 + abs(i - 3)) for i in range(7)])
    for d in (-1, 1):
        s.part("gold", poly([(75 + d * 26, top - 4), (75 + d * (24 + n * 3), top - 34 - n * 4), (75 + d * 18, top - 4)]), 2)
    return s, (75, G)


def buildsign():  # an empty place
    s = Art(110, 70)
    cloud(s, 55, 58, 46)
    s.part("wood", both(box(30, 26, 34, 58), box(76, 26, 80, 58)), 2)
    s.part("s_banana", box(20, 6, 90, 34), 4)
    s.part("s_night", both(box(50, 11, 60, 29), box(41, 16, 69, 24)), 2)
    return s, (55, 64)


KINDS = (nursery, garden, falls, hoard, bounce, storm)
SPRITES = {**{f"isle_{f.__name__}{n}": (f, n) for f in KINDS for n in (1, 2, 3)}, "buildsign": (buildsign, "")}


def perk(what):  # 32 x 32, on a round badge
    s = Art(36, 36)
    s.part({"multi": "red", "big": "bill", "fast": "s_cyan", "boom": "s_banana", "ice": "s_cyan", "heart": "s_pink", "boots": "s_lime", "gold": "gold", "pierce": "s_lilac", "wide": "s_cyan", "strong": "s_banana", "battery": "s_lime", "flash": "s_white", "shield": "x_navy"}[what], ell(17.5, 17.5, 16, 16), 5)
    d = "s_night"
    if what == "multi":
        s.part("s_white", both(ell(10, 20, 5, 5), ell(18, 13, 5, 5), ell(26, 20, 5, 5)), 2)
    if what == "big":
        s.part("s_white", ell(18, 18, 10, 10), 3)
    if what in ("fast", "strong"):
        s.part("s_white" if what == "fast" else d, poly([(20, 5), (9, 20), (16, 20), (14, 31), (27, 14), (19, 14)]), 2)
    if what == "boom":
        s.part("red", star(18, 18, 13), 3)
        s.part("s_white", star(18, 18, 6), 1)
    if what == "ice":
        s.part("s_white", both(*[poly([(18 + math.cos(a) * 12 - math.sin(a) * 1.6, 18 + math.sin(a) * 12 + math.cos(a) * 1.6), (18 - math.cos(a) * 12 - math.sin(a) * 1.6, 18 - math.sin(a) * 12 + math.cos(a) * 1.6), (18 - math.cos(a) * 12 + math.sin(a) * 1.6, 18 - math.sin(a) * 12 - math.cos(a) * 1.6), (18 + math.cos(a) * 12 + math.sin(a) * 1.6, 18 + math.sin(a) * 12 - math.cos(a) * 1.6)]) for a in (0.52, 1.57, 2.62)]), 1)
    if what == "heart":
        s.part("s_white", both(ell(13, 15, 5.5, 5.5), ell(23, 15, 5.5, 5.5), poly([(8, 17), (28, 17), (18, 28)])), 2)
    if what == "boots":
        s.part("wood", both(box(12, 8, 19, 22), poly([(12, 20), (20, 19), (28, 24), (28, 28), (12, 28)])), 2)
    if what == "gold":
        s.part("s_white", ell(18, 18, 9, 9), 2)
        s.part("gold", box(16, 13, 20, 23), 1)
    if what == "pierce":
        s.part("s_white", poly([(5, 16), (20, 16), (20, 9), (31, 18), (20, 27), (20, 20), (5, 20)]), 2)
    if what == "wide":
        s.part("s_white", poly([(6, 18), (29, 7), (29, 29)]), 2)
    if what == "battery":
        s.part("s_white", both(box(8, 12, 27, 25), box(27, 16, 30, 21)), 2)
        s.part("s_lime", box(11, 15, 21, 22), 1)
    if what == "flash":
        s.part("s_banana", star(18, 18, 12), 3)
    if what == "shield":
        s.part("s_white", poly([(8, 9), (18, 6), (28, 9), (27, 20), (18, 30), (9, 20)]), 3)
    return s


def barrel3d():
    s = Art(48, 60)
    s.part("red", both(ell(24, 30, 21, 26), box(5, 14, 43, 46)), 8)
    s.part("s_banana", both(box(4, 12, 44, 17), box(4, 43, 44, 48)), 2)
    s.part("s_banana", poly([(24, 20), (34, 38), (14, 38)]), 2)
    s.part("dark", both(box(23, 26, 26, 33), box(23, 35, 26, 37)), 1)
    return s


def key3d():
    s = Art(40, 52)
    s.part("gold", both(ell(20, 14, 12, 12), box(17, 22, 23, 48), box(22, 36, 31, 40), box(22, 43, 29, 47)), 4)
    s.part("dark", ell(20, 14, 5, 5), 1)
    return s


def chest3d(open_):
    s = Art(64, 56)
    s.part("wood", box(5, 26, 59, 52), 6)
    s.part("gold", both(box(5, 26, 59, 30), box(5, 48, 59, 52), box(28, 26, 36, 40)), 2)
    if open_:
        s.part("gold", ell(32, 23, 24, 8), 4)
        s.part("s_choco", both(poly([(5, 14), (12, 2), (52, 2), (59, 14)])), 4)
    else:
        s.part("s_choco", both(ell(32, 26, 27, 18), box(5, 20, 59, 26)), 5)
        s.part("dark", ell(32, 33, 2.4, 3), 1)
    return s


PERKS = ("multi", "big", "fast", "boom", "ice", "heart", "boots", "gold", "pierce", "wide", "strong", "battery", "flash", "shield")


def loose():
    os.makedirs("fair", exist_ok=True)
    for p in PERKS:
        perk(p).finish().save(f"fair/perk_{p}.png")
    for name, s in {"barrel": barrel3d(), "key": key3d(), "chest0": chest3d(False), "chest1": chest3d(True)}.items():
        s.finish().save(f"fair/{name}.png")
