"""The two places where you can work: the diner and the chip workshop. Rooms, their houses in
town, the guests, the food and the colour chips. All drawings are original.
Run: python draw_work.py [sheet.png]   (writes work/; draw_world.py makes the rooms and houses)"""
import math
import os
import sys
import numpy as np
from PIL import Image
from draw_pip import OUT, RAMP, both, ell, poly
from draw_space import box, tube

RAMP.update({
    "bun": [(168, 92, 40), (214, 134, 58), (244, 178, 88), (255, 220, 146)],
    "meat": [(84, 42, 40), (120, 62, 50), (158, 88, 62), (196, 124, 84)],
    "rawmeat": [(184, 66, 82), (222, 98, 106), (244, 138, 140), (255, 188, 184)],
    "burnt": [(24, 18, 30), (40, 30, 42), (58, 46, 56), (84, 72, 80)],
    "chedd": [(214, 132, 20), (248, 176, 36), (255, 210, 72), (255, 238, 150)],
    "salad": [(48, 124, 56), (82, 168, 66), (134, 208, 86), (198, 240, 136)],
    "chip0": [(168, 40, 66), (222, 66, 82), (250, 108, 106), (255, 170, 156)],
    "chip1": [(196, 128, 16), (242, 176, 34), (255, 212, 74), (255, 242, 160)],
    "chip2": [(30, 122, 76), (52, 168, 92), (98, 208, 116), (176, 240, 160)],
    "chip3": [(34, 78, 176), (54, 118, 228), (96, 164, 250), (172, 214, 255)],
    "chip4": [(108, 50, 164), (150, 78, 212), (188, 122, 240), (226, 182, 255)],
    "chip5": [(18, 122, 136), (32, 172, 180), (88, 216, 212), (180, 246, 236)],
    "steely": [(92, 104, 138), (134, 150, 182), (180, 196, 220), (228, 238, 248)],
    "wallred": [(150, 44, 62), (200, 66, 72), (234, 100, 88), (255, 160, 130)],
    "wallblue": [(36, 60, 122), (54, 92, 168), (86, 134, 210), (150, 190, 244)],
    "froggy": [(52, 122, 60), (88, 168, 74), (136, 206, 96), (196, 240, 146)],
    "beary": [(100, 58, 44), (142, 88, 60), (186, 124, 82), (224, 170, 122)],
    "greyc": [(92, 92, 124), (132, 134, 166), (174, 178, 204), (218, 222, 238)],
    "piggy": [(196, 88, 116), (238, 132, 148), (255, 176, 182), (255, 216, 214)],
    "duckc": [(206, 144, 28), (246, 192, 48), (255, 224, 92), (255, 246, 176)],
})
WHITE = (255, 255, 255)


# ---------- the houses in town ----------
def awning(s, x0, x1, y, one, two):
    n = 8
    w = (x1 - x0) / n
    for i in range(n):
        a = x0 + i * w
        s.part(one if i % 2 else two, both(box(a, y, a + w, y + 14), ell(a + w / 2, y + 14, w / 2 - 0.3, 5)), 3)


def dinerhouse():
    s = Art(140, 128)
    s.part("cream", box(12, 52, 128, 116), 8)
    s.part("stone", box(9, 110, 131, 118), 3)
    s.part("wallred", box(8, 40, 132, 54), 4)
    s.part("bun", poly([(38, 34), (42, 18), (56, 8), (84, 8), (98, 18), (102, 34)]), 9)  # a burger on the roof
    s.part("salad", box(35, 32, 105, 37), 2)
    s.part("meat", box(38, 36, 102, 42), 3)
    s.part("bun", box(39, 41, 101, 48), 3)
    s.dots((255, 244, 206), [(x + i, y) for x, y in ((54, 18), (66, 13), (78, 17), (88, 23), (62, 24)) for i in (0, 1, 2)])
    s.part("glass", box(20, 72, 58, 98), 5)
    s.part("wood", box(17, 97, 61, 102), 2)
    s.part("trim", ell(39, 92, 11, 3), 2)
    s.part("berry", ell(39, 87, 7, 5), 3)
    s.part("teal", both(box(76, 72, 112, 116), ell(94, 72, 18, 6)), 5)
    s.part("glass", box(82, 76, 106, 94), 3)
    s.part("gold", ell(107, 102, 2.5, 2.5), 1)
    awning(s, 10, 130, 54, "wallred", "trim")
    return s, (70, 117)


def chiphouse():
    s = Art(140, 128)
    s.part("steely", box(12, 46, 128, 116), 8)
    s.part("stone", box(9, 110, 131, 118), 3)
    for i in range(3):  # a saw-tooth workshop roof
        x = 10 + i * 40
        s.part("wallblue", poly([(x, 48), (x, 22), (x + 40, 40), (x + 40, 48)]), 5)
        s.part("glass", poly([(x + 3, 42), (x + 3, 28), (x + 18, 35), (x + 18, 42)]), 2)
    s.part("tube", box(112, 14, 122, 42), 3)
    s.part("trim", box(110, 11, 124, 17), 2)
    for i, (x, y) in enumerate(((24, 58), (44, 58), (24, 78), (44, 78))):  # four chips as a sign
        s.part(f"chip{(0, 1, 3, 2)[i]}", box(x - 8, y - 8, x + 8, y + 8), 3)
        s.part(f"chip{(1, 0, 2, 4)[i]}", box(x - 4, y - 4, x + 4, y + 4), 2)
    s.part("dark", box(66, 60, 118, 114), 4)
    for y in range(64, 90, 7):
        s.part("chedd" if y % 2 else "steely", box(68, y, 116, y + 5), 2, False)
    s.part("wood", box(72, 98, 96, 114), 3)
    s.part("chip4", box(77, 91, 87, 101), 2)
    return s, (70, 117)


# ---------- things in the rooms ----------
def dinercounter():
    s = Art(320, 130)
    s.part("steely", poly([(110, 8), (210, 8), (232, 44), (88, 44)]), 8)  # the hood
    s.part("steely", box(84, 42, 236, 50), 3)
    s.part("steely", box(92, 62, 228, 92), 4)  # stove
    for x in (118, 160, 202):
        s.part("dark", ell(x, 72, 16, 5), 2)
        s.part("meat" if x != 160 else "chedd", ell(x, 70, 9, 3), 2)
    s.part("wallred", box(14, 82, 306, 122), 7)
    s.part("trim", box(8, 76, 312, 88), 4)
    for x in range(34, 300, 36):
        s.part("chedd", ell(x, 105, 7, 7), 3)
    s.part("teal", box(262, 50, 292, 80), 4)  # till
    s.part("glass", box(266, 54, 288, 64), 2)
    s.part("gold", ell(44, 71, 9, 6), 4)  # bell
    s.part("wood", box(33, 74, 55, 79), 2)
    return s, (160, 121)


def dinertable():
    s = Art(110, 66)
    s.part("steely", both(box(51, 28, 59, 58), ell(55, 58, 18, 4)), 2)
    s.part("wallred", ell(55, 24, 46, 15), 5)
    s.part("trim", ell(55, 21, 43, 12), 4)
    s.part("steely", ell(34, 21, 10, 4), 1)
    s.part("bun", ell(34, 18, 7, 5), 3)
    s.part("berry", box(68, 9, 77, 23), 3)
    s.part("trim", box(67, 8, 78, 11), 1)
    return s, (55, 60)


def chipmachine():
    s = Art(330, 160)
    s.part("wallblue", box(20, 20, 310, 144), 10)
    s.part("dark", box(100, 32, 230, 106), 5)
    n = 0
    for y in (40, 62, 84):
        for x in range(110, 222, 23):
            s.part(f"chip{(n * 5 + n // 5) % 6}", box(x, y, x + 18, y + 18), 3, False)
            s.part(f"chip{(n * 5 + n // 5 + (n % 3)) % 6}", box(x + 5, y + 5, x + 13, y + 13), 2, False)
            n += 1
    for x in (44, 70):
        s.part("steely", ell(x, 52, 11, 11), 4)
        s.part("berry", tube([(x, 52), (x + 5, 45)], (1.5, 1)), 1)
    for i in range(3):
        s.part(f"chip{i}", ell(38 + i * 20, 84, 7, 7), 3)
    s.part("steely", tube([(262, 26), (262, 8), (290, 8)], (8, 8, 8)), 4)
    s.part("chedd", box(246, 40, 296, 62), 4)
    s.dots(OUT, [(251 + i + j, 60 - i) for j in range(0, 44, 11) for i in range(18) if 251 + i + j < 294])
    s.part("berry", ell(271, 84, 13, 13), 6)
    s.part("steely", box(6, 116, 324, 136), 5)
    for x in range(18, 324, 24):
        s.part("dark", ell(x, 127, 6, 6), 2)
    for i, x in enumerate((60, 120, 180, 240)):
        s.part(f"chip{i}", box(x, 104, x + 18, 117), 3)
    s.part("steely", both(box(24, 136, 40, 152), box(290, 136, 306, 152)), 3)
    return s, (165, 151)


def chipbelt():
    s = Art(130, 66)
    s.part("steely", both(box(16, 36, 26, 60), box(104, 36, 114, 60)), 3)
    s.part("steely", box(4, 22, 126, 42), 5)
    for x in range(14, 124, 17):
        s.part("dark", ell(x, 33, 5, 5), 2)
    for i, x in enumerate((14, 46, 78, 104)):
        s.part(f"chip{(i * 2 + 1) % 6}", box(x, 6, x + 18, 24), 3)
        s.part(f"chip{(i * 2 + 1) % 6}", box(x + 5, 11, x + 13, 19), 2)
    return s, (65, 60)


def chipcrate():
    s = Art(70, 62)
    for i, (x, y) in enumerate(((10, 12), (26, 6), (43, 11), (18, 18), (36, 17))):
        s.part(f"chip{i}", box(x, y, x + 17, y + 17), 3)
    s.part("wood", box(4, 26, 66, 56), 5)
    for y in (35, 45):
        s.dots(RAMP["wood"][0], [(x, y) for x in range(6, 65)])
    return s, (35, 56)


# ---------- guests: seen over the counter, 64 x 76 ----------
GUESTS = ("frog", "bear", "cat", "rabbit", "pig", "duck", "koala", "penguin")


def guest(kind, cross=False):
    s = Art(64, 76)
    fur = {"frog": "froggy", "bear": "beary", "cat": "bill", "rabbit": "trim", "pig": "piggy", "duck": "duckc", "koala": "greyc", "penguin": "navy"}[kind]
    shirt = {"frog": "berry", "bear": "teal", "cat": "navy", "rabbit": "tube", "pig": "leaf", "duck": "wallblue", "koala": "chedd", "penguin": "wallred"}[kind]
    s.part(shirt, both(ell(32, 74, 23, 19), box(9, 70, 55, 76)), 8)
    s.part(fur, both(ell(9, 72, 6, 7), ell(55, 72, 6, 7)), 4)
    if kind == "frog":
        s.part(fur, both(ell(18, 18, 9, 9), ell(46, 18, 9, 9)), 5)
    if kind in ("bear", "koala"):
        r = 8 if kind == "bear" else 12
        for x in (12, 52):
            s.part(fur, ell(x, 20, r, r), 5)
            s.part("piggy" if kind == "koala" else "bun", ell(x, 21, r * 0.55, r * 0.55), 2, False)
    if kind == "cat":
        s.part(fur, both(poly([(10, 32), (12, 6), (28, 20)]), poly([(54, 32), (52, 6), (36, 20)])), 5)
        s.part("piggy", both(poly([(14, 24), (15, 13), (22, 20)]), poly([(50, 24), (49, 13), (42, 20)])), 2, False)
    if kind == "rabbit":
        s.part(fur, both(ell(21, 14, 6, 14), ell(43, 14, 6, 14)), 5)
        s.part("piggy", both(ell(21, 15, 2.6, 9), ell(43, 15, 2.6, 9)), 2, False)
    if kind == "pig":
        s.part(fur, both(poly([(10, 26), (13, 10), (27, 20)]), poly([(54, 26), (51, 10), (37, 20)])), 4)
    if kind == "duck":
        s.part(fur, both(ell(30, 12, 3, 7), ell(35, 13, 3, 6)), 3)
    s.part(fur, ell(32, 38, 25, 22), 12)
    if kind == "penguin":
        s.part("trim", both(ell(23, 40, 12, 14), ell(41, 40, 12, 14), ell(32, 48, 17, 11)), 4, False)
    if kind in ("bear", "cat"):
        s.part("cream", ell(32, 47, 11, 8), 4, False)
    for x in ((18, 46) if kind == "frog" else (21, 43)):
        y = 18 if kind == "frog" else 36
        if kind == "frog":
            s.part("trim", ell(x, y, 5.5, 5.5), 2)
        s.dots(OUT, [(x + i, y + j) for i in range(-2, 2) for j in range(-3 + (2 if cross else 0), 3)])
        s.dots(WHITE, [(x - 2, y - 1 if cross else y - 3), (x - 1, y - 1 if cross else y - 3)])
        if cross:
            d = 1 if x < 32 else -1
            s.dots(OUT, [(x + i, y - 5 + (i * d + 4) // 3 + j) for i in range(-4, 5) for j in (0, 1)])
    for x in (14, 50):
        s.part("piggy" if kind != "pig" else "berry", ell(x, 45, 4, 2.6), 1, False)
    y = 48
    if kind == "duck":
        s.part("bill", ell(32, 46, 11, 6), 3)
        s.dots(RAMP["bill"][0], [(x, 46) for x in range(23, 42)])
    elif kind == "penguin":
        s.part("bill", poly([(26, 42), (38, 42), (32, 50)]), 2)
        y = 54
    elif kind == "pig":
        s.part("rawmeat", ell(32, 43, 9, 6), 3)
        s.dots(OUT, [(28 + i, 42 + j) for i in (0, 1, 7, 8) for j in range(3)])
        y = 53
    elif kind == "koala":
        s.part("dark", ell(32, 43, 5, 7), 3)
        y = 53
    elif kind != "frog":
        s.part("dark" if kind != "rabbit" else "berry", ell(32, 43, 3.4, 2.4), 1, False)
        y = 50
    if kind != "duck":
        s.dots(OUT, [(32 + i, y + (abs(i) // 2 if cross else -(abs(i) // 2) + 1)) for i in range(-4, 5)])
        if kind == "frog":
            s.dots(OUT, [(32 + i, y + (abs(i) // 3 if cross else -(abs(i) // 3) + 1)) for i in range(-11, 12)])
    return s, (32, 76)


# ---------- food and kitchen ----------
def food(kind):
    if kind == "bunlow":
        s = Art(50, 14); s.part("bun", both(box(5, 2, 45, 7), ell(25, 7, 20, 5)), 4)
    elif kind == "buntop":
        s = Art(50, 24); s.part("bun", both(poly([(25 + 21 * math.cos(i / 20 * math.pi), 20 - 17 * math.sin(i / 20 * math.pi)) for i in range(21)]), box(4, 18, 46, 21)), 9)
        s.dots((255, 246, 214), [(x + i, y) for x, y in ((15, 10), (23, 6), (31, 10), (20, 14), (36, 15), (27, 14)) for i in (0, 1)])
    elif kind in ("rawmeat", "meat", "burnt"):
        s = Art(50, 14); s.part(kind, both(box(8, 2, 42, 11), ell(8, 6.5, 5, 4.5), ell(42, 6.5, 5, 4.5)), 4)
        if kind == "meat":
            s.dots(RAMP["meat"][0], [(x + i, 4 + i) for x in (13, 21, 29, 37) for i in range(4)])
    elif kind == "cheese":
        s = Art(50, 14); s.part("chedd", both(box(3, 2, 47, 5), poly([(8, 4), (20, 4), (14, 11)]), poly([(28, 4), (42, 4), (35, 12)])), 2)
    elif kind == "salad":
        s = Art(54, 14); s.part("salad", both(box(4, 3, 50, 7), *[ell(6 + i * 7, 7, 4.4, 4) for i in range(7)]), 3)
    elif kind == "tomato":
        s = Art(50, 12); s.part("red", both(box(5, 2, 23, 9), box(27, 2, 45, 9)), 3); s.dots((255, 214, 160), [(x, 5) for x in (9, 14, 19, 31, 36, 41)])
    elif kind == "fries":
        s = Art(40, 48)
        for i, h in enumerate((8, 3, 10, 2, 7, 5)):
            s.part("chedd", box(8 + i * 4, h, 12 + i * 4, 30), 2)
        s.part("wallred", poly([(5, 20), (14, 25), (26, 25), (35, 20), (31, 44), (9, 44)]), 5)
        s.part("trim", ell(20, 34, 5, 5), 2, False)
    elif kind == "soda":
        s = Art(36, 52)
        s.part("berry", tube([(20, 16), (23, 3), (30, 2)], (1.6, 1.6, 1.6)), 1)
        s.part("wallblue", poly([(6, 16), (30, 16), (27, 48), (9, 48)]), 6)
        s.part("trim", box(4, 12, 32, 18), 2)
        s.part("trim", box(8, 27, 28, 36), 2, False)
        s.part("berry", ell(18, 31, 3.4, 3.4), 1, False)
    elif kind == "ice":
        s = Art(38, 54)
        s.part("bun", poly([(8, 28), (30, 28), (19, 51)]), 5)
        s.dots(RAMP["bun"][0], [(12 + i, 30 + i) for i in range(9)] + [(26 - i, 30 + i) for i in range(9)])
        s.part("piggy", ell(19, 22, 13, 10), 7)
        s.part("trim", ell(19, 12, 9, 8), 5)
        s.part("red", ell(20, 5, 3, 3), 1)
    elif kind == "plate":
        s = Art(68, 20); s.part("steely", ell(34, 11, 31, 7), 3); s.part("trim", ell(34, 8, 30, 6), 3); s.part("steely", ell(34, 8, 19, 3), 1, False)
    elif kind == "pan":
        s = Art(72, 32); s.part("wood", box(56, 11, 71, 17), 2); s.part("burnt", both(ell(30, 17, 27, 11)), 4); s.part("dark", ell(30, 14, 24, 8), 3)
    elif kind == "fryer":
        s = Art(60, 40); s.part("steely", box(4, 14, 56, 37), 5); s.part("chedd", ell(30, 15, 23, 6), 2); s.part("berry", ell(48, 29, 3, 3), 1); s.part("chip2", ell(39, 29, 3, 3), 1)
    elif kind in ("sodabox", "icebox"):
        s = Art(56, 74)
        a = "wallblue" if kind == "sodabox" else "piggy"
        s.part(a, box(6, 4, 50, 26), 6); s.part(a, box(6, 24, 14, 68), 3); s.part("steely", box(4, 64, 52, 71), 3)
        s.part("steely", box(27, 24, 34, 31), 2)
        for i in range(3):
            s.part(f"chip{(i, i + 3)[kind == 'icebox']}", ell(18 + i * 10, 14, 3.4, 3.4), 1)
    elif kind == "tray":
        s = Art(64, 40); s.part("steely", box(3, 12, 61, 37), 5); s.part("dark", box(8, 9, 56, 20), 3)
    return s.finish()


def pile(kind):  # an open box with something in it
    s = Art(64, 46)
    s.part("steely", box(3, 16, 61, 43), 5)
    s.part("dark", box(7, 13, 57, 26), 3)
    base = s.finish()
    out = Image.new("RGBA", base.size)
    out.alpha_composite(base)
    what = food({"bun": "buntop"}.get(kind, kind))
    if kind == "bun":
        what = what.resize((34, 16), 0)
        for x, y in ((4, 10), (26, 10), (15, 4)):
            out.alpha_composite(what, (x, y))
    else:
        for i in range(3):
            out.alpha_composite(what, (6 + (i % 2) * 2, 13 - i * 5))
    front = Art(64, 46); front.part("steely", box(3, 25, 61, 43), 5)
    out.alpha_composite(front.finish())
    return out


def frame(i):  # the chip, with a hole for the square inside
    s = Art(44, 44)
    s.part(f"chip{i}", box(2, 2, 42, 42), 5)
    for x, y in ((6, 6), (38, 6), (6, 38), (38, 38)):
        s.part("chedd", ell(x, y, 1.6, 1.6), 1, False)
    s.part("dark", box(10, 10, 34, 34), 2)
    return s.finish()


def core(i):  # every colour has its own little sign as well
    s = Art(24, 24)
    s.part(f"chip{i}", box(2, 2, 22, 22), 4)
    sign = {0: [ell(12, 12, 4, 4)], 1: [poly([(12, 7), (17, 16), (7, 16)])], 2: [box(8, 8, 16, 16)], 3: [box(7, 10, 17, 14)], 4: [box(10, 7, 14, 17), box(7, 10, 17, 14)], 5: [poly([(12, 6), (18, 12), (12, 18), (6, 12)])]}[i]
    s.part("trim", both(*sign), 1, False)
    return s.finish()


def power(kind):  # what the buttons at the top of a shift show
    s = Art(40, 40)
    if kind == "turbo":  # a flame
        s.part("red", both(ell(20, 26, 13, 12), poly([(8, 24), (14, 4), (21, 14), (27, 7), (32, 25)])), 7)
        s.part("chedd", both(ell(20, 29, 7, 8), poly([(14, 27), (20, 14), (26, 27)])), 4)
    elif kind == "star":
        s.part("chedd", poly([(20 + (17 if i % 2 == 0 else 8) * math.sin(i * math.pi / 5), 21 - (17 if i % 2 == 0 else 8) * math.cos(i * math.pi / 5)) for i in range(10)]), 6)
        s.dots(OUT, [(x, y + i) for x in (16, 23) for y in (19,) for i in (0, 1, 2)])
    elif kind == "heart":
        s.part("piggy", both(ell(13, 15, 9, 9), ell(27, 15, 9, 9), poly([(4.5, 18), (35.5, 18), (20, 36)])), 7)
        s.dots(OUT, [(x, y + i) for x in (15, 24) for y in (16,) for i in (0, 1, 2)])
    elif kind == "robot":
        s.part("chedd", both(ell(20, 5, 3, 3)), 1)
        s.part("steely", box(19, 7, 22, 12), 1)
        s.part("steely", both(box(6, 12, 34, 32), ell(6, 22, 3, 5), ell(34, 22, 3, 5)), 6)
        s.part("dark", box(10, 16, 30, 27), 3)
        s.dots((140, 255, 224), [(x + i, y + j) for x in (13, 24) for y in (19,) for i in (0, 1, 2) for j in (0, 1, 2)] + [(18, 24), (19, 25), (20, 25), (21, 24)])
        s.part("wallblue", box(12, 32, 28, 38), 2)
    elif kind == "plate":  # a covered dish
        s.part("steely", ell(20, 32, 18, 4), 2)
        s.part("chedd", both(poly([(20 + 15 * math.cos(i / 16 * math.pi), 30 - 18 * math.sin(i / 16 * math.pi)) for i in range(17)])), 6)
        s.part("red", ell(20, 9, 3, 3), 1)
    elif kind == "paint":  # a rainbow brush
        s.part("wood", tube([(33, 5), (20, 19)], (3, 3)), 2)
        s.part("steely", tube([(21, 18), (17, 22)], (5, 5)), 2)
        for i, x in enumerate(((16, 21), (12, 25), (8, 30), (6, 33))):
            s.part(f"chip{(0, 1, 2, 3)[i]}", ell(x[0], x[1], 6.5 - i * 0.7, 6.5 - i * 0.7), 2)
    elif kind == "laser":  # four ways at once
        for pts in ([(20, 1), (28, 11), (12, 11)], [(20, 39), (28, 29), (12, 29)], [(1, 20), (11, 12), (11, 28)], [(39, 20), (29, 12), (29, 28)]):
            s.part("chip5", poly(pts), 3)
        s.part("chip5", both(box(16, 9, 24, 31), box(9, 16, 31, 24)), 3)
        s.part("trim", ell(20, 20, 5, 5), 2)
    elif kind == "magnet":
        s.part("red", both(tube([(9, 32), (9, 16), (14, 8), (20, 6), (26, 8), (31, 16), (31, 32)], (5, 5, 5, 5, 5, 5, 5))), 5)
        s.part("trim", both(box(4, 28, 14, 36), box(26, 28, 36, 36)), 2)
    elif kind == "gift":
        s.part("chip4", box(6, 16, 34, 36), 6)
        s.part("chip4", box(4, 11, 36, 19), 3)
        s.part("chedd", box(17, 11, 23, 36), 2)
        s.part("chedd", both(ell(14, 7, 5, 4), ell(26, 7, 5, 4)), 2)
    elif kind == "crown":
        s.part("chedd", poly([(5, 32), (3, 11), (12, 20), (20, 6), (28, 20), (37, 11), (35, 32)]), 5)
        for x, y in ((20, 25), (11, 26), (29, 26)):
            s.part("berry", ell(x, y, 2.4, 2.4), 1)
    return s.finish()


POWERS = ("turbo", "star", "heart", "robot", "plate", "paint", "laser", "magnet", "gift", "crown")


SPRITES = {f.__name__: (f, None) for f in (dinerhouse, chiphouse, dinercounter, dinertable, chipmachine, chipbelt, chipcrate)}
for k in GUESTS:  # the ones at the tables
    SPRITES["sit_" + k] = (guest, k)
RW, RHT, WALLH = 1020, 560, 92  # wide enough to fill a big screen


def room(theme, name):
    s = Art(RW, WALLH)
    diner = name == "diner"
    for x in (90, 210, 330, 690, 810, 930):
        s.part("trim", box(x - 32, 16, x + 32, 66), 4)
        s.part("glass", box(x - 28, 20, x + 28, 62), 7)
        s.dots(RAMP["trim"][1], [(x, j) for j in range(20, 63)] + [(i, 41) for i in range(x - 28, x + 29)])
        if diner:
            awning(s, x - 36, x + 36, 10, "wallred", "trim")
    if theme != "normal":
        for x in range(10, RW, 16):
            s.part(("red", "gold") [(x // 16) % 2] if theme == "lunar" else ("red", "gold", "teal")[(x // 16) % 3], ell(x, 6 + 3 * math.sin(x / 40), 3.4, 4), 2)
    top = np.array(s.finish())
    px = np.zeros((RHT, RW, 3), np.uint8)
    y, x = np.mgrid[0:RHT, 0:RW]
    if diner:
        px[:] = np.where((((x // 40) + (y // 26)) % 2 == 0)[..., None], (250, 236, 214), (238, 164, 140))
        px[(x % 40 == 0) | (y % 26 == 0)] = (222, 196, 180)
        px[:WALLH] = (255, 226, 178)
        px[:WALLH][(x[:WALLH] // 12) % 2 == 0] = (250, 214, 160)
        px[70:WALLH] = (200, 66, 72)
    else:
        px[:] = np.where((((x // 52) + (y // 34)) % 2 == 0)[..., None], (150, 158, 186), (140, 148, 176))
        px[(x % 52 == 0) | (y % 34 == 0)] = (112, 120, 152)
        px[(y > 200) & (y < 212) & (((x + y) // 12) % 2 == 0)] = (255, 212, 74)  # keep behind the line
        px[(y > 200) & (y < 212) & (((x + y) // 12) % 2 == 1)] = (58, 46, 82)
        px[:WALLH] = (196, 214, 238)
        px[:WALLH][(x[:WALLH] // 24) % 2 == 0] = (184, 202, 230)
        px[70:WALLH] = (54, 92, 168)
    px[WALLH - 3:WALLH] = OUT
    for i in range(9):  # a soft shadow under the wall
        px[WALLH + i] = (px[WALLH + i] * (0.72 + i * 0.03)).astype(np.uint8)
    px[-6:] = OUT
    px[-14:, 480:540] = (232, 180, 114)
    px[-14, 480:540] = OUT
    px[:, :4] = px[:, -4:] = OUT
    m = top[..., 3] > 0
    px[:WALLH][m] = top[m][:, :3]
    Image.fromarray(px).quantize(96).save(f"world/{theme}/{name}.png")


DOORS = {"diner": [395, 936], "chips": [805, 936]}


def layout():
    out = {}
    for name, title in (("diner", "The Happy Ladle"), ("chips", "Chip workshop")):
        if name == "diner":
            props = [["dinercounter", 510, 176, 296, 40, "diner"]]
            for who, x, y in (("frog", 280, 290), ("rabbit", 740, 290), ("bear", 280, 420), ("koala", 740, 420), ("penguin", 110, 350), ("duck", 910, 350), ("cat", 110, 220), ("pig", 910, 220)):
                props += [["sit_" + who, x, y - 22, 40, 8, ""], ["dinertable", x, y, 84, 16, ""]]
            props += [["plant", 40, 118, 26, 10, "plant"], ["plant", 980, 118, 26, 10, "plant"], ["plant", 40, 530, 26, 10, "plant"], ["plant", 980, 530, 26, 10, "plant"]]
        else:
            props = [["chipmachine", 510, 190, 300, 34, "chips"], ["chipbelt", 260, 180, 108, 14, ""], ["chipbelt", 760, 180, 108, 14, ""], ["chipbelt", 130, 180, 108, 14, ""], ["chipbelt", 890, 180, 108, 14, ""],
                     *[["chipcrate", x, y, 60, 16, ""] for x, y in ((90, 300), (930, 300), (160, 330), (80, 410), (940, 420), (870, 340), (300, 440), (720, 450), (120, 530), (900, 530), (190, 520))]]
        out[name] = {"w": RW, "h": RHT, "title": title, "props": props, "solid": [[0, 0, RW, WALLH + 6]],
                     "exits": [{"area": [480, RHT - 16, 60, 16], "dir": [0, 1], "to": "town", "at": [DOORS[name][0], DOORS[name][1] + 20], "label": "Town"}]}
    return out


if __name__ == "__main__":
    import draw_world
    Art = draw_world.Art
    os.makedirs("work", exist_ok=True)
    pics = {f"guest_{k}{i}": guest(k, bool(i))[0].finish() for k in GUESTS for i in (0, 1)}
    pics.update({k: food(k) for k in ("bunlow", "buntop", "rawmeat", "meat", "burnt", "cheese", "salad", "tomato", "fries", "soda", "ice", "plate", "pan", "fryer", "sodabox", "icebox")})
    pics.update({"box_" + k: pile(k) for k in ("rawmeat", "bun", "cheese", "salad", "tomato")})
    pics.update({f"frame{i}": frame(i) for i in range(6)})
    pics.update({f"core{i}": core(i) for i in range(6)})
    pics.update({"pow_" + k: power(k) for k in POWERS})
    for name, im in pics.items():
        im.save(f"work/{name}.png")
    if len(sys.argv) > 1:
        sheet = Image.new("RGBA", (1200, 900), (150, 190, 170, 255))
        x = y = tall = 0
        extra = [f()[0].finish() for f, a in SPRITES.values() if not a]
        for im in [*pics.values(), *extra]:
            im = im.resize((im.width * 2, im.height * 2), 0)
            if x + im.width > 1200:
                x, y, tall = 0, y + tall + 4, 0
            sheet.alpha_composite(im, (x, y)) if y + im.height < 900 else None
            x += im.width + 4
            tall = max(tall, im.height)
        sheet.save(sys.argv[1])
