"""The fort by the sea: its buildings, your army and captains, ten islands with their warriors, heroes and homes,
and what floats on the sea. draw_world.py uses this file. Alone: python draw_army.py [sheet.png] draws only art/army.
All designs are original. Everybody looks to the right; the game turns them around."""
import math
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly
from draw_street import WHITE, box, star
from draw_cute import face

Art = None  # draw_world.py puts its drawing class here
FW, FH, SHORE = 1860, 1080, 820
RAMP.update({
    "a_green": [(48, 98, 84), (74, 142, 100), (118, 188, 118), (182, 230, 150)], "a_navy": [(40, 50, 116), (62, 82, 170), (96, 128, 220), (166, 196, 255)],
    "a_steel": [(92, 98, 140), (134, 144, 186), (184, 194, 226), (236, 242, 255)], "a_sea": [(28, 108, 160), (44, 148, 196), (92, 196, 226), (190, 240, 248)],
    "a_ant": [(120, 38, 40), (178, 62, 52), (228, 100, 72), (255, 168, 124)], "a_gob": [(58, 124, 62), (92, 172, 78), (146, 214, 104), (208, 246, 160)],
    "a_wolf": [(72, 78, 124), (108, 118, 172), (156, 168, 214), (212, 222, 250)], "a_crab": [(186, 48, 52), (232, 84, 70), (255, 134, 104), (255, 196, 162)],
    "a_ghost": [(150, 156, 220), (194, 202, 246), (232, 238, 255), (255, 255, 255)], "a_yeti": [(130, 176, 214), (180, 216, 240), (226, 244, 255), (255, 255, 255)],
    "a_drake": [(150, 56, 120), (204, 88, 148), (246, 134, 178), (255, 200, 218)], "a_dark": [(40, 30, 74), (62, 48, 112), (92, 74, 156), (138, 118, 206)],
})
UNITS = ("puff", "bubble", "rocket", "plane", "ship")
CAPTAINS = ("acorn", "boom", "stella", "dew", "frosty")
PEOPLES = ("ants", "goblins", "fairies", "wolves", "crabs", "mushrooms", "bees", "ghosts", "yetis", "drakes")


# ---------- parts ----------
def legs(s, m, g, step, low, shoe="s_choco", w=6):
    for d in (-1, 1):
        up = 4 if (step == 0) == (d > 0) else 0
        s.part(low, box(m + d * w - 4, g - 16, m + d * w + 4, g - 4 - up), 2)
        s.part(shoe, ell(m + d * w + 2, g - 3 - up, 6.4, 3.8), 2)


def torso(s, m, g, step, top, skin, near=None):
    b = 1 if step else 0
    s.part(skin, ell(m - 15, g - 20 + (2 if step else 0), 4.4, 4.4), 2)
    s.part(top, poly([(m - 10, g - 31 - b), (m + 11, g - 31 - b), (m + 13, g - 11), (m - 13, g - 11)]), 6)
    x, y = near or (m + 17, g - 21 - (2 if step else 0))
    s.part(top, poly([(m + 6, g - 30 - b), (m + 12, g - 27 - b), (x + 2, y), (x - 4, y + 2)]), 2)
    return x, y


def sword(s, x, y, blade="a_steel"):
    s.part(blade, poly([(x - 2, y - 3), (x + 3, y - 2), (x + 12, y - 23), (x + 8, y - 27), (x + 3, y - 21)]), 2)
    s.part("gold", poly([(x - 5, y - 4), (x + 6, y), (x + 5, y + 3), (x - 6, y - 1)]), 1)


def spear(s, x, y, tip="a_steel", rod="wood"):
    s.part(rod, poly([(x - 5, y + 20), (x - 2, y + 21), (x + 9, y - 27), (x + 6, y - 28)]), 1)
    s.part(tip, poly([(x + 3, y - 27), (x + 13, y - 25), (x + 11, y - 39)]), 2)


def shield(s, x, y, ramp, r=10):
    s.part("gold", ell(x, y, r, r * 1.1), 3)
    s.part(ramp, ell(x, y, r * .76, r * .84), 3)
    s.part("s_white", star(x, y, r * .5), 1, False)


def crown(s, x, y, r, ramp="gold", jewel="c_ruby"):
    s.part(ramp, poly([(x - r, y), (x - r * 1.15, y - r * .9), (x - r * .5, y - r * .4), (x, y - r * 1.15), (x + r * .5, y - r * .4), (x + r * 1.15, y - r * .9), (x + r, y)]), 3)
    s.part(jewel, ell(x, y - r * .3, r * .2, r * .24), 1)


def cape(s, m, top, low, ramp):
    s.part(ramp, poly([(m - 8, top), (m + 8, top), (m + 13, low - 4), (m + 2, low), (m - 10, low - 3), (m - 25, low), (m - 20, low - 16)]), 5)


# ---------- your army ----------
def unit(what):
    kind, f = what[:-1], int(what[-1])
    if kind == "rocket":  # a little truck with two smiling rockets
        s = Art(116, 88)
        for i, (x, y) in enumerate(((40, 30), (52, 20))):
            a = -0.42
            R = lambda px, py: (x + px * math.cos(a) - py * math.sin(a), y + px * math.sin(a) + py * math.cos(a))
            r = ("red", "s_banana")[i]
            s.part(r, poly([R(-24, -6), R(-30, -14), R(-16, -7)]), 2)
            s.part(r, poly([R(-24, 6), R(-30, 14), R(-16, 7)]), 2)
            s.part("s_white", poly([R(-26, -7), R(22, -7), R(22, 7), R(-26, 7)]), 4)
            s.part(r, poly([R(22, -7.4), R(32, -5), R(39, 0), R(32, 5), R(22, 7.4)]), 4)
            s.part(r, poly([R(-8, -7), R(-2, -7), R(-2, 7), R(-8, 7)]), 1, False)
        s.part("a_steel", poly([(30, 54), (52, 38), (58, 44), (44, 58)]), 3)
        s.part("a_green", both(poly([(14, 52), (74, 52), (76, 38), (94, 38), (106, 54), (106, 70), (14, 70)])), 6)
        s.part("glass", poly([(80, 42), (92, 42), (99, 53), (80, 53)]), 2)
        face(s, 58, 59, 8, 3.8)
        s.part("s_white", star(26, 61, 6), 1)
        for x in (30, 60, 92):
            s.part("dark", ell(x, 73, 10.5, 10.5), 4)
            s.part("a_steel", ell(x, 73, 5, 5), 2)
            a = f * .8
            s.part("dark", ell(x + 3 * math.cos(a), 73 + 3 * math.sin(a), 1.3, 1.3), 1, False)
        return s, (58, 83)
    if kind == "plane":
        s = Art(118, 78)
        s.part("red", poly([(12, 34), (4, 10), (20, 12), (34, 32)]), 4)
        s.part("s_banana", both(ell(56, 42, 46, 18)), 9)
        s.part("s_white", ell(58, 51, 34, 8), 4, False)
        s.part("glass", both(ell(60, 26, 17, 13)), 4)
        s.part("miso_o", ell(60, 26, 8.6, 8), 4)  # the pilot
        s.dots(OUT, [(62 + i, 24 + j) for i in (0, 1, 5, 6) for j in range(3)])
        s.part("s_choco", poly([(50, 22), (69, 21), (67, 15), (54, 15)]), 2)
        face(s, 80, 41, 7, 4.2)
        s.part("red", poly([(34, 46), (62, 46), (48, 66), (24, 66)]), 4)
        s.part("s_white", star(42, 56, 6), 1, False)
        s.part("a_steel", ell(103, 42, 4, 6), 2)
        if f:
            s.part("s_white", ell(107, 42, 2.4, 23), 1)
        else:
            s.part("s_white", both(ell(107, 34, 3, 10), ell(107, 50, 3, 10)), 1)
        return s, (58, 60)
    if kind == "ship":
        s = Art(170, 128)
        s.part("a_steel", poly([(10, 78), (160, 74), (142, 112), (28, 112)]), 8)
        s.part("red", poly([(18, 98), (149, 97), (142, 112), (28, 112)]), 3)
        s.part("s_white", poly([(34, 78), (34, 58), (98, 58), (104, 76)]), 5)
        s.part("s_white", poly([(48, 58), (48, 38), (82, 38), (88, 58)]), 5)
        s.part("glass", box(56, 43, 82, 52), 2)
        s.part("red", box(38, 28, 50, 58), 3)
        s.part("dark", box(37, 26, 51, 32), 2)
        s.part("wood", box(66, 10, 68, 38), 1)
        s.part("a_navy", poly([(68, 10), (90, 15), (68, 22)]), 2)
        s.part("a_steel", both(poly([(112, 64), (146, 53), (148, 60), (116, 72)]), ell(114, 70, 12, 9)), 4)
        face(s, 122, 87, 9, 5)
        for x in (44, 60, 76):
            s.part("glass", ell(x, 88, 4, 4), 2)
        for i in range(9):
            s.part("s_white", ell(16 + i * 17, 114 + (i + f) % 2 * 2, 10, 5), 2, False)
        return s, (85, 118)
    s = Art(80, 88)
    m, g = 34, 82
    if kind == "puff":  # a hamster with a helmet, a sword and a star on the shield
        legs(s, m, g, f, "a_navy")
        x, y = torso(s, m, g, f, "a_navy", "miso_o")
        sword(s, x + 1, y)
        s.part("miso_o", ell(x, y, 4.6, 4.6), 2)
        y = 40 - f
        for d in (-1, 1):
            s.part("miso_o", ell(m + d * 17, y - 11, 6, 6), 3)
        s.part("miso_o", ell(m, y, 21, 17.5), 9)
        s.part("cream", ell(m + 2, y + 7, 15, 9.5), 4, False)
        s.part("a_steel", both(poly([(m - 22, y - 4), (m - 19, y - 16), (m - 8, y - 23), (m + 8, y - 23), (m + 19, y - 16), (m + 22, y - 4)])), 6)
        s.part("gold", box(m - 23, y - 7, m + 23, y - 3), 2)
        s.part("red", both(ell(m, y - 27, 4, 7), ell(m - 6, y - 27, 4, 5)), 3)
        face(s, m + 3, y + 3, 8, 4.4)
        shield(s, m - 13, g - 19, "red", 11)
        return s, (34, 84)
    legs(s, m, g, f, "x_sand", "bill")  # a frog with a bubble gun
    torso(s, m, g, f, "a_green", "froggy", (m + 14, g - 20))
    y = 42 - f
    for d in (-1, 1):
        s.part("froggy", ell(m + d * 11, y - 14, 8.5, 8.5), 4)
    s.part("froggy", ell(m, y, 21, 16), 9)
    s.part("salad", ell(m + 2, y + 8, 15, 7), 3, False)
    s.part("a_green", poly([(m - 21, y - 6), (m - 15, y - 13), (m + 15, y - 13), (m + 21, y - 6)]), 3)
    s.part("s_banana", star(m, y - 10, 4), 1, False)
    face(s, m + 3, y + 1, 9, 4.6)
    s.part("s_cyan", both(box(m - 2, g - 27, m + 24, g - 16)), 4)
    s.part("s_pink", poly([(m + 23, g - 27), (m + 34, g - 32), (m + 34, g - 11), (m + 23, g - 16)]), 3)
    s.part("glass", ell(m + 6, g - 32, 8, 7), 3)
    s.part("froggy", both(ell(m + 1, g - 15, 4.4, 4), ell(m + 16, g - 15, 4.4, 4)), 2)
    return s, (34, 84)


def captain(name):
    s = Art(100, 112)
    m, g = 48, 104
    if name == "acorn":  # a squirrel who never gives up
        s.part("fox", both(ell(20, 66, 15, 22), ell(15, 42, 13, 15), ell(26, 38, 8, 8)), 8)
        s.part("cream", ell(16, 46, 6, 14), 3, False)
        skin, light, top = "fox", "cream", "red"
    elif name == "boom":
        skin, light, top = "a_dark", "s_white", "a_green"
    elif name == "stella":
        cape(s, m, 68, 100, "s_lilac")
        skin, light, top = "x_sand", "s_white", "a_navy"
    elif name == "dew":
        skin, light, top = "piggy", "s_white", "s_white"
    else:
        skin, light, top = "a_navy", "s_white", "s_cyan"
    legs(s, m, g, 1, top if name in ("frosty", "dew") else "s_choco", "bill" if name in ("stella", "frosty") else "dark", 7)
    x, y = torso(s, m, g, 0, top, skin)
    s.part("gold", both(box(m - 11, g - 17, m + 12, g - 13)), 2)
    for d in (-1, 1):  # golden shoulders
        s.part("gold", ell(m + d * 12, g - 30, 6, 4), 2)
    y0 = 48
    if name == "acorn":
        for d in (-1, 1):
            s.part(skin, poly([(m + d * 21, y0 - 7), (m + d * 19, y0 - 33), (m + d * 6, y0 - 17)]), 4)
            s.part("s_pink", poly([(m + d * 17, y0 - 13), (m + d * 17, y0 - 25), (m + d * 10, y0 - 17)]), 1, False)
    if name == "boom":
        for d in (-1, 1):
            s.part(skin, ell(m + d * 19, y0 - 14, 7, 7), 3)
            s.part("s_white", ell(m + d * 19, y0 - 13, 3.4, 3.4), 1, False)
    if name == "dew":  # an axolotl with feathery gills
        for d in (-1, 1):
            for i, a in enumerate((-.7, -.1, .5)):
                s.part("s_pink", ell(m + d * (27 + (i == 1) * 3), y0 + a * 22, 9, 3.6), 2)
    if name == "stella":
        for d in (-1, 1):
            s.part(skin, poly([(m + d * 22, y0 - 6), (m + d * 24, y0 - 27), (m + d * 7, y0 - 16)]), 3)
    s.part(skin, ell(m, y0, 26, 21), 11)
    if name == "boom":
        s.part(light, both(poly([(m - 6, y0 - 20), (m + 8, y0 - 20), (m + 11, y0 + 4), (m - 9, y0 + 4)]), ell(m + 2, y0 + 10, 17, 10)), 4, False)
    elif name == "stella":
        s.part(light, both(ell(m - 7, y0 + 2, 13, 14), ell(m + 13, y0 + 2, 13, 14)), 4, False)
    elif name == "frosty":
        s.part(light, both(ell(m - 7, y0 + 2, 12, 13), ell(m + 13, y0 + 2, 12, 13), ell(m + 3, y0 + 11, 18, 9)), 4, False)
    elif name != "dew":
        s.part(light, ell(m + 3, y0 + 9, 18, 11), 4, False)
    face(s, m + 3, y0 + 3, 10, 6.4, {"stella": "s_banana", "dew": "s_cyan"}.get(name, "s_cyan"), "smile" if name in ("dew", "stella") else "open", 1.7)
    if name in ("stella", "frosty"):
        s.part("bill", poly([(m, y0 + 8), (m + 8, y0 + 8), (m + 4, y0 + 14)]), 2)
    hat = {"acorn": "red", "boom": "a_green", "stella": "a_navy", "dew": "s_white", "frosty": "s_cyan"}[name]
    s.part(hat, both(poly([(m - 22, y0 - 13), (m - 25, y0 - 26), (m, y0 - 33), (m + 25, y0 - 26), (m + 22, y0 - 13)])), 5)
    s.part("dark" if name != "dew" else "red", poly([(m - 18, y0 - 12), (m + 24, y0 - 12), (m + 30, y0 - 7), (m - 14, y0 - 8)]), 2)
    if name == "dew":
        s.part("red", both(box(m - 2, y0 - 29, m + 2, y0 - 17), box(m - 6, y0 - 25, m + 6, y0 - 21)), 1)
    else:
        s.part("gold", star(m, y0 - 22, 7), 2)
    if name == "acorn":
        sword(s, x + 2, y, "gold")
    elif name == "boom":
        s.part("dark", ell(x + 6, y - 8, 12, 12), 5)
        s.part("s_white", ell(x + 2, y - 13, 3, 2.4), 1, False)
        s.part("wood", poly([(x + 11, y - 19), (x + 14, y - 17), (x + 18, y - 25), (x + 15, y - 26)]), 1)
        s.part("fire", star(x + 17, y - 29, 6), 1)
    elif name == "stella":
        s.part("wood", poly([(x, y + 12), (x + 3, y + 13), (x + 9, y - 28), (x + 6, y - 29)]), 1)
        s.part("s_banana", star(x + 8, y - 36, 10), 3)
    elif name == "dew":
        s.part("s_white", ell(x + 7, y - 5, 9, 11), 4)
        s.part("s_pink", ell(x + 7, y - 5, 5, 6), 2, False)
        s.part("s_white", both(box(x + 5, y - 9, x + 9, y - 1), box(x + 3, y - 7, x + 11, y - 3)), 1, False)
    else:
        s.part("wood", poly([(x - 3, y + 12), (x, y + 13), (x + 9, y - 22), (x + 6, y - 23)]), 1)
        s.part("ice", both(poly([(x + 7, y - 42), (x + 15, y - 29), (x + 7, y - 20), (x - 1, y - 29)])), 3)
    s.part(skin, ell(x, y, 5, 5), 2)
    return s, (48, 108)


# ---------- the peoples of the islands ----------
def critter(what):  # ants0 and ants1 walk
    kind, f = what[:-1], int(what[-1])
    s = Art(80, 88)
    m, g, b = 36, 82, f
    if kind == "ants":
        s.part("a_ant", ell(15, 62 - b, 13, 11), 6)
        s.part("s_banana", ell(12, 60 - b, 3, 8), 1, False)
        legs(s, m, g, f, "a_dark", "dark")
        for d in (-1, 1):
            s.part("a_dark", poly([(m + d * 8, 60), (m + d * 19, 66 + d * f * 2), (m + d * 18, 69 + d * f * 2), (m + d * 8, 64)]), 1)
        x, y = torso(s, m, g, f, "a_ant", "a_ant")
        spear(s, x, y, "leaf")
        for d in (-1, 1):
            s.part("a_dark", both(poly([(m + d * 7, 26), (m + d * 13, 8), (m + d * 15, 9), (m + d * 10, 27)]), ell(m + d * 15, 8, 3.6, 3.6)), 1)
        s.part("a_ant", ell(m, 40 - b, 21, 17), 9)
        s.part("leaf", poly([(m - 21, 33 - b), (m, 18 - b), (m + 23, 33 - b), (m, 30 - b)]), 3)
        face(s, m + 3, 42 - b, 8, 5)
    elif kind == "goblins":
        legs(s, m, g, f, "s_choco", "a_gob")
        x, y = torso(s, m, g, f, "s_peach", "a_gob")
        s.part("wood", poly([(x - 3, y + 6), (x + 2, y + 7), (x + 13, y - 18), (x + 3, y - 22)]), 3)
        s.part("a_steel", both(ell(x + 5, y - 12, 1.8, 1.8), ell(x + 11, y - 15, 1.8, 1.8)), 1)
        for d in (-1, 1):
            s.part("a_gob", poly([(m + d * 16, 38 - b), (m + d * 38, 27 - b), (m + d * 19, 49 - b)]), 4)
            s.part("s_pink", poly([(m + d * 21, 40 - b), (m + d * 32, 32 - b), (m + d * 22, 45 - b)]), 1, False)
        s.part("a_gob", ell(m, 41 - b, 21, 17), 9)
        s.part("s_choco", both(ell(m, 28 - b, 18, 10)), 5)
        s.part("gold", box(m - 18, 30 - b, m + 18, 34 - b), 2)
        face(s, m + 3, 42 - b, 8.5, 5, "s_banana", "open")
    elif kind == "fairies":
        for d in (-1, 1):
            s.part("glass", both(ell(m + d * 22, 50 - d * f * 3, 15, 10), ell(m + d * 18, 65, 9, 8)), 3)
        s.part("skin", both(box(m - 7, 66, m - 3, 77), box(m + 3, 66, m + 7, 75)), 1)
        s.part("s_pink", both(ell(m - 4, 78, 5, 3), ell(m + 7, 76, 5, 3)), 1)
        s.part("s_pink", poly([(m - 7, 50), (m + 8, 50), (m + 17, 70), (m + 6, 67), (m, 71), (m - 7, 67), (m - 16, 70)]), 4)
        s.part("skin", poly([(m + 7, 53), (m + 20, 56), (m + 20, 60), (m + 6, 58)]), 1)
        s.part("wood", poly([(m + 18, 62), (m + 21, 62), (m + 27, 38), (m + 25, 38)]), 1)
        s.part("s_banana", star(m + 27, 33, 8), 2)
        s.part("s_lilac", both(ell(m, 34, 22, 19), ell(m - 20, 44, 7, 10)), 7)
        s.part("skin", ell(m + 3, 39, 16, 13), 5, False)
        s.part("s_lilac", poly([(m - 15, 34), (m - 8, 21), (m + 16, 21), (m + 21, 35), (m + 9, 28), (m + 1, 33)]), 3, False)
        for i in range(5):
            s.part(("s_pink", "s_white", "s_banana")[i % 3], ell(m - 15 + i * 8, 20 + abs(i - 2) * 2, 4.4, 4.4), 2)
        face(s, m + 4, 41, 7, 4.8)
        return s, (36, 84)
    elif kind == "wolves":
        s.part("a_wolf", both(ell(14, 62 - f * 3, 11, 7), ell(8, 55 - f * 4, 7, 6)), 4)
        legs(s, m, g, f, "a_wolf", "a_dark")
        x, y = torso(s, m, g, f, "s_choco", "a_wolf")
        s.part("s_white", both(*[poly([(x + 1, y - 4 + i * 4), (x + 10, y - 3 + i * 4), (x + 1, y - 1 + i * 4)]) for i in range(3)]), 1)
        for d in (-1, 1):
            s.part("a_wolf", poly([(m + d * 19, 36 - b), (m + d * 19, 13 - b), (m + d * 4, 26 - b)]), 4)
            s.part("s_pink", poly([(m + d * 16, 30 - b), (m + d * 16, 20 - b), (m + d * 8, 26 - b)]), 1, False)
        s.part("a_wolf", both(ell(m, 41 - b, 21, 16), poly([(m - 24, 50 - b), (m - 12, 34 - b), (m, 57 - b)])), 8)
        s.part("s_white", both(ell(m + 6, 49 - b, 15, 8)), 4, False)
        s.part("red", poly([(m - 17, 55), (m + 17, 55), (m + 13, 61), (m - 13, 61)]), 2)
        face(s, m + 4, 41 - b, 8.5, 4.8, "s_banana")
        s.part("dark", ell(m + 5, 46 - b, 3, 2), 1)
    elif kind == "crabs":
        for d in (-1, 1):
            for i in range(3):
                q = (i + f) % 2 * 3
                s.part("a_crab", poly([(m + d * (12 + i * 3), 64), (m + d * (21 + i * 5), 68), (m + d * (22 + i * 5), 80 - q), (m + d * (18 + i * 5), 79 - q), (m + d * (12 + i * 3), 70)]), 2)
            s.part("a_crab", both(poly([(m + d * 20, 60), (m + d * 32, 48 - d * f * 3), (m + d * 28, 44 - d * f * 3), (m + d * 16, 54)]), ell(m + d * 31, 37 - d * f * 3, 9.5, 11)), 4)
            s.part("dark", poly([(m + d * 31 - 1, 38 - d * f * 3), (m + d * 31 - 6, 22 - d * f * 3), (m + d * 31 + 6, 22 - d * f * 3)]), 1, False)
        s.part("a_crab", ell(m, 60 - b, 26, 17), 9)
        s.part("s_peach", ell(m + 2, 67 - b, 16, 8), 3, False)
        s.part("a_steel", both(ell(m, 45 - b, 15, 9)), 5)
        s.part("gold", star(m, 43 - b, 5), 1)
        face(s, m + 3, 57 - b, 9, 5.6)
    elif kind == "mushrooms":
        for d in (-1, 1):
            s.part("cream", ell(m + d * 8 + 1, 80 - (3 if (f == 0) == (d > 0) else 0), 7, 4), 2)
        s.part("cream", both(ell(m, 62, 16, 17)), 7)
        s.part("wood", poly([(m + 14, 74), (m + 18, 75), (m + 25, 42), (m + 22, 41)]), 1)
        s.part("a_steel", both(poly([(m + 17, 46), (m + 13, 30), (m + 24, 38), (m + 32, 33), (m + 30, 50)])), 3)
        s.part("cream", ell(m + 17, 62, 4.6, 4.6), 2)
        s.part("red", both(ell(m, 38 - b, 32, 20), box(m - 32, 37 - b, m + 32, 45 - b)), 11)
        for x, y, r in ((-18, 34, 5), (2, 25, 6), (20, 35, 5), (-6, 40, 3.4), (10, 41, 3)):
            s.part("s_white", ell(m + x, y - b, r, r * .86), 2, False)
        face(s, m + 3, 57 - b, 7, 4.8)
    elif kind == "bees":
        for d, y in ((-1, 30), (1, 26)):
            s.part("glass", ell(m - 8 + d * 11, y + f * 5, 9, 15 - f * 5), 3)
        s.part("dark", poly([(4, 60), (17, 54), (16, 66)]), 2)
        s.part("s_banana", ell(m - 6, 60, 22, 16), 8)
        for x in (-20, -8):
            s.part("dark", poly([(m + x, 46), (m + x + 6, 45), (m + x + 6, 76), (m + x, 74)]), 1, False)
        s.part("s_banana", ell(m + 12, 54, 18, 16), 8)
        for d in (0, 1):
            s.part("dark", both(poly([(m + 8 + d * 10, 40), (m + 11 + d * 14, 24), (m + 13 + d * 14, 24), (m + 11 + d * 10, 40)]), ell(m + 12 + d * 14, 23, 3, 3)), 1)
        s.part("a_steel", poly([(m - 4, 47), (m, 38), (m + 14, 35), (m + 26, 41), (m + 29, 47)]), 4)
        s.part("wood", poly([(m + 6, 72), (m + 6, 75), (m + 38, 67), (m + 38, 64)]), 1)
        s.part("a_steel", poly([(m + 36, 61), (m + 44, 64), (m + 37, 70)]), 1)
        face(s, m + 15, 56, 7, 5)
        return s, (36, 84)
    elif kind == "ghosts":
        w = 3 if f else -3
        s.part("a_ghost", both(ell(m, 42, 25, 25), poly([(m - 25, 42), (m + 25, 42), (m + 27, 72 + w), (m + 17, 66), (m + 9, 78 - w), (m, 68), (m - 9, 78 + w), (m - 17, 66), (m - 27, 72 - w)])), 11)
        for d in (-1, 1):
            s.part("a_ghost", ell(m + d * 26, 54 - d * w, 7, 5), 3)
        s.part("s_lilac", both(ell(m, 20, 19, 6), poly([(m - 11, 20), (m + 12, 20), (m + 5, 2), (m - 4, 3)])), 4)
        s.part("s_banana", box(m - 11, 14, m + 11, 18), 1)
        s.part("s_banana", both(ell(m + 34, 62, 6, 7)), 3)
        s.part("wood", box(m + 32, 50, m + 35, 56), 1)
        face(s, m + 3, 42, 9.5, 6, "s_lilac", "open")
        return s, (36, 84)
    elif kind == "yetis":
        for d in (-1, 1):
            s.part("s_cyan", ell(m + d * 10 + 2, 79 - (4 if (f == 0) == (d > 0) else 0), 9, 5), 3)
        s.part("a_yeti", both(ell(m, 52, 27, 28), *[ell(m + 26 * math.cos(i * .7), 54 + 26 * math.sin(i * .7), 7, 7) for i in range(9)]), 11)
        for d in (-1, 1):
            s.part("a_yeti", both(ell(m + d * 30, 58 + d * f * 4, 8, 13)), 5)
            s.part("s_cyan", ell(m + d * 31, 69 + d * f * 4, 6, 5), 2)
            s.part("wood", poly([(m + d * 14, 27), (m + d * 27, 20), (m + d * 24, 10), (m + d * 31, 21), (m + d * 19, 33)]), 3)
        s.part("s_cyan", ell(m + 4, 45, 18, 13), 5, False)
        s.part("red", both(poly([(m - 24, 62), (m + 24, 62), (m + 22, 69), (m - 22, 69)]), poly([(m + 8, 66), (m + 17, 66), (m + 16, 80), (m + 8, 79)])), 3)
        face(s, m + 5, 44, 8, 5.4)
        s.part("s_white", both(poly([(m - 1, 53), (m + 3, 53), (m + 1, 57)]), poly([(m + 8, 53), (m + 12, 53), (m + 10, 57)])), 1, False)
    else:  # dragonlings
        s.part("a_drake", both(*[ell(m - 16 - i * 3, 70 - 6 * math.sin(i * .4), 6 - i * .5, 6 - i * .5) for i in range(8)]), 3)
        s.part("s_banana", poly([(2, 72), (6, 58), (15, 68)]), 2)
        for d in (-1, 1):
            q = f * 7
            s.part("s_lilac", poly([(m + d * 9, 58), (m + d * 34, 38 + q), (m + d * 36, 54 + q), (m + d * 28, 53 + q * .6), (m + d * 24, 63), (m + d * 17, 60)]), 3)
        legs(s, m, g, f, "a_drake", "a_drake", 7)
        s.part("a_drake", ell(m, 64, 15, 13), 6)
        s.part("s_banana", ell(m + 3, 66, 9, 10), 3, False)
        for d in (-1, 1):
            s.part("s_banana", poly([(m + d * 7, 26 - b), (m + d * 16, 8 - b), (m + d * 16, 28 - b)]), 3)
        s.part("a_drake", both(ell(m, 38 - b, 21, 17), ell(m + 8, 45 - b, 15, 9)), 9)
        s.part("s_pink", both(*[poly([(m - 6 + i * 8, 22 - b), (m - 2 + i * 8, 13 - b), (m + 2 + i * 8, 22 - b)]) for i in range(2)]), 2)
        face(s, m + 4, 37 - b, 9, 5.4, "s_lime", "smile", 1.9)
        s.dots(OUT, [(m + 5 + d, 44 - b) for d in (0, 1, 6, 7)])
    return s, (36, 84)


WEAR = {"ants": ("s_lilac", "gold"), "goblins": ("red", "gold"), "fairies": ("s_mint", "s_white"), "wolves": ("a_navy", "a_steel"), "crabs": ("a_sea", "gold"), "mushrooms": ("s_lilac", "gold"), "bees": ("red", "gold"),
        "ghosts": ("a_dark", "gold"), "yetis": ("a_navy", "ice"), "drakes": ("a_dark", "gold")}


def hero(kind):  # the same people, but with a cape, a crown and a magic staff, and twice as big in the game
    small, _ = critter(kind + "0")
    cloth, metal = WEAR[kind]
    s = Art(104, 112)
    cape(s, 46, 74, 108, cloth)
    a = small.px
    s.px[18:18 + a.shape[0], 8:8 + a.shape[1]] = np.where(a[..., 3:] > 0, a, s.px[18:18 + a.shape[0], 8:8 + a.shape[1]])
    tops = {"ants": 38, "goblins": 38, "fairies": 36, "wolves": 45, "crabs": 53, "mushrooms": 36, "bees": 53, "ghosts": 38, "yetis": 42, "drakes": 40}
    crown(s, 58 if kind == "bees" else 45, tops[kind], 13, metal, "c_ruby" if kind != "crabs" else "s_cyan")
    s.part("wood", poly([(82, 104), (86, 104), (90, 44), (87, 44)]), 1)
    s.part(metal, both(poly([(80, 44), (76, 28), (83, 34), (89, 20), (95, 34), (101, 28), (97, 44)])), 3)
    s.part({"ants": "leaf", "goblins": "fire", "fairies": "s_pink", "wolves": "s_cyan", "crabs": "a_sea", "mushrooms": "s_lime", "bees": "s_banana", "ghosts": "s_lilac", "yetis": "ice", "drakes": "fire"}[kind], ell(88, 36, 7, 7), 3)
    return s, (46, 104)


def fort(kind):  # where they live, and what you try to win
    s = Art(220, 210)
    c, g = 110, 196
    door = lambda x, r, ramp="dark": s.part(ramp, both(ell(x, g - r * 1.1, r, r * 1.2), box(x - r, g - r * 1.1, x + r, g)), 3)
    flag = lambda x, y, r: (s.part("wood", box(x - 1.5, y - 34, x + 1.5, y), 1), s.part(r, poly([(x + 1, y - 34), (x + 24, y - 27), (x + 1, y - 18)]), 2))
    if kind == "ants":
        flag(c, 40, "leaf")
        s.part("x_sand", poly([(8, g), (38, 128), (78, 70), (98, 34), (122, 34), (142, 72), (184, 130), (212, g)]), 16)
        for x, y, r in ((74, 118, 10), (146, 126, 11), (112, 78, 9)):
            s.part("dark", ell(x, y, r, r), 3)
        s.dots(RAMP["x_sand"][0], [(66 + i * 13 % 88, 122 + i * 29 % 64) for i in range(46)])
        door(c, 22)
        face(s, c, 104, 12, 6)
    elif kind == "goblins":
        flag(54, 70, "red")
        flag(170, 62, "red")
        for i in range(12):
            s.part("wood", poly([(12 + i * 17, g), (12 + i * 17, 112 - i % 3 * 8), (19 + i * 17, 98 - i % 3 * 8), (27 + i * 17, 112 - i % 3 * 8), (27 + i * 17, g)]), 4)
        s.part("s_choco", box(8, 136, 214, 146), 2)
        s.part("a_gob", poly([(62, 120), (110, 34), (158, 120)]), 8)
        s.part("s_peach", box(72, 116, 148, g), 6)
        face(s, c, 98, 14, 7, "s_banana", "open")
        door(c, 20)
    elif kind == "fairies":
        for x, y, r in ((60, 90, "s_lilac"), (164, 98, "s_banana"), (110, 52, "s_pink")):
            s.part("leaf", box(x - 7, y, x + 7, g), 4)
            for i in range(6):
                a = i / 6 * math.tau
                s.part(r, ell(x + 26 * math.cos(a), y + 24 * math.sin(a), 19, 18), 6)
            s.part("s_white", ell(x, y, 22, 21), 7)
            face(s, x, y, 8, 5)
        s.part("s_mint", both(ell(c, 160, 44, 40), box(c - 44, 160, c + 44, g)), 9)
        s.part("s_pink", poly([(c - 54, 146), (c, 104), (c + 54, 146)]), 6)
        door(c, 17, "s_lilac")
    elif kind == "wolves":
        s.part("stone", poly([(4, g), (24, 110), (60, 62), (96, 84), (128, 40), (170, 78), (202, 124), (216, g)]), 15)
        s.part("s_white", both(poly([(46, 80), (60, 62), (76, 73), (62, 88)]), poly([(112, 58), (128, 40), (148, 58), (128, 72)])), 3)
        s.part("s_banana", ell(176, 34, 20, 20), 6)
        door(c, 32)
        s.part("s_banana", both(ell(98, 150, 4, 5), ell(122, 150, 4, 5)), 1, False)
        flag(40, 100, "a_navy")
    elif kind == "crabs":
        s.part("sand", both(box(26, 104, 194, g), box(16, 88, 62, g), box(158, 88, 204, g)), 9)
        for x0 in (16, 158):
            for i in range(3):
                s.part("sand", box(x0 + i * 17, 74, x0 + 11 + i * 17, 92), 3)
        s.part("sand", box(78, 56, 142, 120), 8)
        for i in range(3):
            s.part("sand", box(78 + i * 24, 42, 94 + i * 24, 60), 3)
        flag(c, 44, "a_crab")
        s.part("s_pink", ell(c, 84, 18, 16), 5)
        face(s, c, 84, 8, 4.6)
        for x in (39, 181):
            s.part("dark", ell(x, 118, 7, 9), 2)
            s.part("s_peach", star(x, 152, 12), 3)
        door(c, 20)
    elif kind == "mushrooms":
        for x, y, r, k in ((44, 118, "s_lilac", .62), (178, 124, "s_banana", .56), (110, 74, "red", 1.1)):
            s.part("cream", both(poly([(x - 34 * k, y), (x + 34 * k, y), (x + 40 * k, g), (x - 40 * k, g)])), 9)
            s.part(r, both(ell(x, y, 74 * k, 48 * k), box(x - 74 * k, y - 4, x + 74 * k, y + 14 * k)), 14)
            for dx, dy, q in ((-40, -10, 9), (0, -30, 11), (38, -12, 9), (-14, 0, 6), (18, 2, 7)):
                s.part("s_white", ell(x + dx * k, y + dy * k, q * k, q * .85 * k), 2, False)
        face(s, c, 112, 13, 7)
        door(c, 20, "wood")
    elif kind == "bees":
        s.part("wood", box(98, 6, 122, 40), 4)
        for i, (y, r) in enumerate(((44, 44), (72, 66), (102, 80), (134, 86), (164, 82), (186, 66))):
            s.part("s_banana" if i % 2 else "c_amber", ell(c, y, r, 22), 9)
        face(s, c, 98, 17, 9)
        door(c, 20)
        for x, y in ((24, 60), (200, 76), (184, 34)):
            s.part("s_banana", ell(x, y, 8, 6), 3)
            s.part("glass", ell(x - 2, y - 7, 4, 5), 1)
    elif kind == "ghosts":
        s.part("a_dark", both(box(38, 96, 182, g), box(20, 74, 64, g), box(156, 74, 200, g)), 9)
        for x, y, w in ((42, 76, 30), (178, 76, 30), (110, 98, 56)):
            s.part("s_lilac", poly([(x - w, y), (x, y - w * 1.5), (x + w, y)]), 6)
        for x, y in ((42, 104), (178, 104), (78, 130), (142, 130)):
            s.part("s_banana", both(ell(x, y, 8, 10), box(x - 8, y, x + 8, y + 12)), 2)
        s.part("a_ghost", ell(c, 70, 14, 14), 5)
        face(s, c, 70, 6, 3.8)
        door(c, 19, "s_choco")
        s.part("s_banana", poly([(150, 12), (166, 6), (182, 16), (184, 32), (174, 42), (176, 24), (166, 14)]), 2)
    elif kind == "yetis":
        s.part("a_yeti", both(ell(c, 128, 92, 76), box(18, 128, 202, g)), 16)
        for r in range(5):
            for i in range(9):
                x = 24 + i * 22 + r % 2 * 11
                if ((x - c) / 86) ** 2 + ((70 + r * 26 - 128) / 72) ** 2 < 1:
                    s.dots((150, 196, 226), [(x + k, 70 + r * 26) for k in range(20) if x + k < 194] + [(x, 70 + r * 26 + k) for k in range(14)])
        s.part("ice", both(poly([(28, 104), (12, 60), (46, 84)]), poly([(192, 104), (208, 60), (174, 84)]), poly([(c - 14, 58), (c, 18), (c + 14, 58)])), 5)
        face(s, c, 100, 16, 9)
        s.part("s_cyan", both(ell(c, g - 26, 34, 34), box(c - 34, g - 26, c + 34, g)), 5)
        door(c, 24)
    else:
        s.part("a_dark", poly([(4, g), (40, 120), (74, 58), (146, 58), (182, 122), (216, g)]), 15)
        s.part("fire", poly([(74, 58), (146, 58), (136, 74), (130, 104), (120, 80), (110, 126), (98, 82), (86, 92), (84, 74)]), 5)
        s.part("s_banana", ell(c, 58, 30, 6), 2)
        for x, y, r in ((104, 34, 12), (122, 22, 15), (138, 8, 10)):
            s.part("s_white", ell(x, y, r, r * .8), 5)
        s.part("gold", both(poly([(58, 150), (46, 118), (74, 138)]), poly([(162, 150), (174, 118), (146, 138)])), 4)
        face(s, c, 146, 18, 8, "s_lime")
        door(c, 18)
    return s, (110, 198)


def isle(kind):  # the island as you see it from the ship
    s = Art(300, 150)
    top = {"ants": "x_sand", "goblins": "a_green", "fairies": "s_mint", "wolves": "stone", "crabs": "sand", "mushrooms": "leaf", "bees": "s_lime", "ghosts": "a_dark", "yetis": "a_yeti", "drakes": "s_choco"}[kind]
    s.part("a_yeti" if kind == "yetis" else "sand", ell(150, 138, 144, 16), 6)
    s.part(top, both(ell(150, 126, 126, 28), ell(100, 116, 60, 26), ell(208, 118, 54, 22)), 12)
    small = fort(kind)[0].finish()
    small = small.crop(small.getbbox()).resize((112, 106), Image.LANCZOS)
    a = np.array(small)
    a[..., 3] = np.where(a[..., 3] > 120, 255, 0)
    s.px[10:116, 94:206] = np.where(a[..., 3:] > 0, a, s.px[10:116, 94:206])
    for i, x in enumerate((40, 66, 232, 258)):
        y = 118 - (i % 2) * 6
        if kind in ("crabs", "bees", "goblins", "ants"):
            s.part("wood", poly([(x - 2, y), (x + 3, y), (x + 6, y - 30), (x + 3, y - 30)]), 1)
            for a in range(5):
                s.part("leaf", ell(x + 4 + 11 * math.cos(a * 1.25 + .4), y - 32 + 7 * math.sin(a * 1.25 + .4), 10, 4), 2)
        elif kind in ("yetis", "ghosts", "wolves"):
            s.part("s_white" if kind == "yetis" else "a_green", both(*[poly([(x - 14 + k * 3, y - k * 11), (x, y - 22 - k * 11), (x + 14 - k * 3, y - k * 11)]) for k in range(3)]), 4)
        elif kind == "drakes":
            s.part("a_dark", poly([(x - 12, y + 4), (x - 2, y - 28), (x + 12, y + 4)]), 5)
        else:
            s.part("wood", box(x - 2, y - 16, x + 2, y + 2), 1)
            s.part("s_pink" if kind == "fairies" else "leaf", ell(x, y - 24, 14, 13), 6)
    return s, (150, 142)


# ---------- the sea ----------
def afloat(kind):
    if kind == "rock":
        s = Art(110, 84)
        s.part("s_white", ell(55, 74, 52, 8), 3)
        s.part("stone", poly([(10, 74), (20, 38), (42, 12), (62, 24), (84, 20), (100, 74)]), 10)
        s.part("leaf", poly([(30, 28), (42, 12), (62, 24), (52, 32)]), 3, False)
        face(s, 56, 48, 10, 5)
        return s, (55, 78)
    if kind == "berg":
        s = Art(130, 116)
        s.part("s_white", ell(65, 106, 62, 8), 3)
        s.part("ice", poly([(8, 106), (24, 56), (46, 40), (62, 8), (86, 36), (108, 52), (122, 106)]), 13)
        s.part("s_white", poly([(48, 38), (62, 8), (84, 34), (66, 46)]), 4, False)
        face(s, 66, 72, 12, 6)
        return s, (65, 110)
    if kind == "mine":
        s = Art(84, 84)
        for i in range(8):
            a = i / 8 * math.tau
            s.part("a_steel", poly([(42 + 24 * math.cos(a - .16), 42 + 24 * math.sin(a - .16)), (42 + 38 * math.cos(a), 42 + 38 * math.sin(a)), (42 + 24 * math.cos(a + .16), 42 + 24 * math.sin(a + .16))]), 2)
        s.part("a_dark", ell(42, 42, 28, 28), 12)
        s.part("red", ell(42, 18, 5, 4), 2)
        face(s, 43, 43, 10, 6, "red", "open")
        return s, (42, 72)
    if kind == "crate":
        s = Art(80, 76)
        s.part("wood", box(10, 14, 70, 66), 4)
        s.part("bun", both(box(10, 14, 70, 21), box(10, 59, 70, 66), box(10, 14, 17, 66), box(63, 14, 70, 66)), 2)
        s.part("red", star(40, 40, 15), 4)
        s.part("s_white", ell(40, 68, 38, 6), 2, False)
        return s, (40, 70)
    if kind == "treasure":
        s = Art(90, 78)
        s.part("gold", both(*[ell(24 + i * 8, 34 - (i % 3) * 4, 7, 6) for i in range(6)]), 3)
        s.part("wood", box(12, 36, 78, 66), 5)
        s.part("gold", both(box(12, 36, 78, 42), box(20, 36, 27, 66), box(63, 36, 70, 66)), 2)
        s.part("c_ruby", ell(45, 46, 5, 6), 2)
        s.part("s_white", ell(45, 69, 42, 6), 2, False)
        return s, (45, 71)
    if kind == "pirate":  # they only want your sandwiches
        s = Art(190, 190)
        s.part("wood", both(box(92, 14, 98, 132), box(44, 50, 146, 54)), 2)
        s.part("s_white", poly([(48, 54), (142, 54), (150, 110), (95, 118), (40, 110)]), 8)
        s.part("a_dark", ell(95, 82, 22, 20), 5)
        face(s, 95, 82, 9, 5.4, "red", "open")
        s.part("a_dark", poly([(98, 14), (138, 22), (98, 38)]), 3)
        s.part("s_choco", poly([(14, 116), (176, 116), (156, 172), (34, 172)]), 10)
        s.part("gold", box(12, 112, 178, 122), 3)
        for x in (54, 95, 136):
            s.part("dark", ell(x, 146, 10, 10), 3)
            s.part("a_steel", ell(x, 146, 6, 6), 2)
        s.part("s_white", ell(95, 176, 84, 9), 3, False)
        for x, r in ((46, "a_gob"), (144, "miso_o")):
            s.part(r, ell(x, 102, 12, 11), 5)
            s.part("red", poly([(x - 13, 98), (x - 8, 90), (x + 8, 90), (x + 13, 98)]), 2)
            face(s, x, 104, 4.6, 2.8)
        return s, (95, 180)
    if kind == "serpent":  # shy, but very long
        s = Art(210, 150)
        for x, r in ((150, 30), (190, 18)):
            s.part("s_mint", ell(x, 128, r, r * 1.2), 9)
            s.part("s_pink", poly([(x - 7, 128 - r * 1.15), (x, 110 - r * 1.2), (x + 7, 128 - r * 1.15)]), 2)
        s.part("s_mint", both(*[ell(62 + 30 * math.sin(i * .28), 128 - i * 7, 21, 13) for i in range(11)]), 11)
        for d in (-1, 1):
            s.part("s_pink", poly([(66 + d * 26, 44), (66 + d * 48, 22), (66 + d * 40, 58)]), 3)
        s.part("s_mint", both(ell(66, 46, 34, 27), ell(58, 58, 26, 16)), 12)
        s.part("s_pink", both(*[poly([(56 + i * 12, 24), (62 + i * 12, 6), (68 + i * 12, 24)]) for i in range(2)]), 3)
        face(s, 62, 46, 13, 8, "s_lime", "open")
        s.part("s_white", both(ell(66, 136, 48, 8), ell(168, 138, 40, 7)), 3, False)
        return s, (80, 140)
    if kind == "wheel":  # the ship's wheel
        s = Art(180, 180)
        for i in range(8):
            a = i / 8 * math.tau
            R = lambda r, w: (90 + r * math.cos(a) - w * math.sin(a), 90 + r * math.sin(a) + w * math.cos(a))
            s.part("wood", poly([R(0, -4), R(62, -4), R(62, 4), R(0, 4)]), 3)
            s.part("bun", both(ell(*R(80, 0), 7, 7), poly([R(64, -6), R(78, -5), R(78, 5), R(64, 6)])), 4)
        ring = lambda d: (d.ellipse([(90 - 64 + 4) * 8, (90 - 64 + 4) * 8, (90 + 64 + 4) * 8, (90 + 64 + 4) * 8], fill=255), d.ellipse([(90 - 48 + 4) * 8, (90 - 48 + 4) * 8, (90 + 48 + 4) * 8, (90 + 48 + 4) * 8], fill=0))
        s.part("wood", ring, 7)
        s.part("gold", ell(90, 90, 19, 19), 6)
        s.part("red", star(90, 90, 12), 3)
        s.part("red", ell(90, 10, 6, 6), 3)
        return s, (90, 90)
    if kind == "gull":
        s = Art(56, 34)
        s.part("s_white", both(poly([(28, 20), (6, 4), (2, 8), (22, 26)]), poly([(28, 20), (50, 4), (54, 8), (34, 26)]), ell(28, 22, 9, 7)), 3)
        s.dots(OUT, [(25, 21), (31, 21)])
        s.part("bill", poly([(26, 24), (30, 24), (28, 29)]), 1)
        return s, (28, 20)
    s = Art(40, 40)  # ball: what everybody shoots
    s.part("a_dark", ell(20, 20, 14, 14), 6)
    s.part("s_white", ell(15, 14, 4, 3), 1, False)
    return s, (20, 20)


def treasure(kind):
    if kind == "crown":  # a crown crystal: only the islands have them
        s = Art(48, 48)
        s.part("gold", both(poly([(8, 44), (5, 26), (15, 33), (24, 20), (33, 33), (43, 26), (40, 44)])), 3)
        s.part("c_amethyst", poly([(24, 1), (35, 13), (31, 34), (24, 40), (17, 34), (13, 13)]), 5)
        s.part("s_cyan", poly([(24, 3), (24, 37), (18, 32), (15, 14)]), 3, False)
        s.dots(WHITE, [(19 + i // 3, 10 + i) for i in range(9)])
        return s, (24, 44)
    s = Art(130, 104)  # a mine with a little cart
    s.part("stone", poly([(4, 96), (16, 46), (42, 16), (74, 10), (104, 34), (124, 96)]), 12)
    s.part("dark", both(ell(60, 62, 25, 26), box(35, 62, 85, 96)), 4)
    s.part("wood", both(box(31, 50, 39, 96), box(81, 50, 89, 96), box(27, 42, 93, 51)), 3)
    for x, y, r in ((104, 82, "c_amethyst"), (113, 90, "s_cyan"), (20, 88, "c_amethyst")):
        s.part(r, poly([(x - 6, y + 9), (x - 5, y - 6), (x, y - 16), (x + 6, y - 4), (x + 6, y + 9)]), 3)
    s.part("a_steel", poly([(42, 70), (80, 70), (75, 88), (47, 88)]), 4)
    for i, x in enumerate((49, 57, 65, 73)):
        s.part(("c_amethyst", "s_cyan", "gold")[i % 3], ell(x, 68 - i % 2 * 4, 6, 6), 3)
    for x in (52, 70):
        s.part("dark", ell(x, 91, 5.6, 5.6), 2)
    s.part("s_banana", star(60, 33, 8), 2)
    return s, (65, 97)


AFLOAT = ("rock", "berg", "mine", "crate", "treasure", "pirate", "serpent", "wheel", "gull", "ball")


def spell(kind):
    s = Art(56, 56)
    if kind == "acorn":  # a trumpet that wakes everybody up
        s.part("gold", both(poly([(8, 26), (32, 22), (46, 8), (50, 12), (50, 42), (46, 46), (32, 34), (8, 30)]), ell(8, 28, 4, 6)), 4)
        s.part("red", poly([(16, 32), (30, 34), (30, 48), (23, 43), (16, 47)]), 2)
    elif kind == "boom":
        s.part("dark", ell(26, 33, 18, 18), 7)
        s.part("s_white", ell(19, 26, 5, 4), 1, False)
        s.part("wood", poly([(35, 19), (39, 22), (45, 13), (42, 11)]), 1)
        s.part("fire", star(45, 11, 9), 2)
    elif kind == "stella":
        for x, y, r in ((35, 34, 17), (14, 17, 10), (42, 10, 7)):
            s.part("s_banana", star(x, y, r), 4)
        s.part("s_cyan", both(poly([(26, 24), (10, 4), (12, 2), (30, 22)])), 1)
    elif kind == "dew":
        s.part("s_pink", both(ell(18, 21, 13, 13), ell(38, 21, 13, 13), poly([(6, 26), (50, 26), (28, 50)])), 8)
        s.part("s_white", both(box(25, 16, 31, 36), box(18, 23, 38, 29)), 1, False)
    else:
        for i in range(6):
            a = i / 6 * math.tau
            x, y = 28 + 21 * math.cos(a), 28 + 21 * math.sin(a)
            s.part("s_cyan", poly([(28 - 2.4 * math.sin(a), 28 + 2.4 * math.cos(a)), (28 + 2.4 * math.sin(a), 28 - 2.4 * math.cos(a)), (x + 2.4 * math.sin(a), y - 2.4 * math.cos(a)), (x - 2.4 * math.sin(a), y + 2.4 * math.cos(a))]), 2)
            s.part("s_white", ell(28 + 15 * math.cos(a), 28 + 15 * math.sin(a), 4, 4), 2)
        s.part("ice", ell(28, 28, 8, 8), 3)
    return s, (28, 28)


# ---------- the fort at home ----------
def pole(s, x, y, tall, ramp, sign="s_white"):
    s.part("a_steel", both(box(x - 1.6, y - tall, x + 1.6, y), ell(x, y - tall, 3, 3)), 1)
    s.part(ramp, poly([(x + 1, y - tall + 2), (x + 32, y - tall + 6), (x + 28, y - tall + 13), (x + 32, y - tall + 21), (x + 1, y - tall + 21)]), 2)
    s.part(sign, star(x + 13, y - tall + 12, 5), 1, False)


def windows(s, xs, y, r=9):
    for x in xs:
        s.part("s_white", ell(x, y, r + 2.4, r + 2.4), 2)
        s.part("glass", ell(x, y, r, r), 3)


def barracks():
    s = Art(270, 210)
    pole(s, 135, 62, 56, "red")
    s.part("a_green", box(20, 96, 250, 192), 9)
    s.part("a_navy", both(poly([(6, 104), (40, 52), (230, 52), (264, 104)])), 10)
    s.part("gold", box(6, 100, 264, 108), 2)
    s.part("s_white", ell(135, 78, 21, 19), 6)
    s.part("red", star(135, 78, 14), 3)
    s.part("s_white", both(box(103, 126, 167, 192), ell(135, 126, 32, 20)), 4)
    s.part("wood", both(box(109, 130, 161, 192), ell(135, 129, 26, 14)), 4)
    s.dots(OUT, [(135, y) for y in range(118, 192)])
    windows(s, (46, 78, 192, 224), 138)
    s.part("x_sand", both(*[ell(28 + i * 20, 188, 13, 7) for i in range(4)], *[ell(182 + i * 20, 188, 13, 7) for i in range(4)]), 4)
    s.part("stone", box(14, 192, 256, 200), 2)
    return s, (135, 200)


def rocketworks():
    s = Art(260, 250)
    for x, r, k in ((88, "s_banana", .8), (178, "s_cyan", .76)):
        s.part(r, both(poly([(x - 14 * k, 128), (x - 34 * k, 152), (x - 14 * k, 150)]), poly([(x + 14 * k, 128), (x + 34 * k, 152), (x + 14 * k, 150)])), 3)
        s.part("s_white", both(ell(x, 96, 17 * k, 50 * k), box(x - 17 * k, 96, x + 17 * k, 150)), 7)
    s.part("red", both(poly([(114, 120), (90, 152), (116, 150)]), poly([(152, 120), (176, 152), (150, 150)])), 4)
    s.part("s_white", both(ell(133, 74, 24, 66), box(109, 74, 157, 150)), 9)
    s.part("red", both(poly([(110, 50), (118, 26), (133, 6), (148, 26), (156, 50)])), 6)
    face(s, 133, 84, 10, 6)
    s.part("x_sand", box(20, 146, 240, 232), 8)
    s.part("a_navy", box(12, 140, 248, 156), 4)
    s.part("dark", box(146, 172, 222, 232), 4)
    for i in range(5):
        s.part("gold" if i % 2 else "dark", box(146 + i * 15.2, 164, 161 + i * 15.2, 174), 1)
    s.part("a_steel", box(152, 180, 216, 196), 2)
    windows(s, (48, 82), 186)
    s.part("s_white", box(104, 184, 134, 232), 3)
    s.part("red", box(108, 188, 130, 232), 3)
    s.part("stone", box(14, 232, 246, 240), 2)
    return s, (130, 240)


def hangar():
    s = Art(300, 200)
    pole(s, 40, 74, 60, "s_banana", "red")
    s.part("a_steel", poly([(14, 184), *[(150 - 136 * math.cos(i / 40 * math.pi), 118 - 86 * math.sin(i / 40 * math.pi)) for i in range(41)], (286, 184)]), 14)
    for i in range(1, 8):
        x = 14 + i * 34
        s.dots(RAMP["a_steel"][0], [(x, y) for y in range(round(118 - 86 * math.sqrt(max(0, 1 - ((x - 150) / 136) ** 2))) + 3, 184)])
    s.part("dark", both(ell(150, 124, 98, 62), box(52, 124, 248, 184)), 6)
    s.part("s_banana", both(ell(150, 134, 38, 36)), 10)  # a plane peeks out
    s.part("s_white", ell(150, 150, 24, 14), 4, False)
    s.part("red", both(box(64, 138, 114, 148), box(186, 138, 236, 148)), 3)
    face(s, 150, 130, 14, 8)
    s.part("glass", both(ell(150, 98, 18, 10)), 3)
    s.part("a_steel", ell(150, 160, 6, 6), 2)
    s.part("s_white", ell(150, 160, 40, 3), 1)
    s.part("a_navy", ell(150, 50, 25, 22), 5)
    s.part("s_white", poly([(130, 52), (150, 40), (170, 52), (150, 47)]), 2)
    s.part("stone", box(8, 184, 292, 192), 2)
    return s, (150, 192)


def shipyard():
    s = Art(300, 230)
    s.part("s_banana", both(box(226, 22, 238, 180), box(120, 22, 260, 34)), 4)  # the crane
    s.part("dark", box(150, 34, 152, 78), 1)
    s.part("red", box(138, 78, 166, 92), 3)
    s.part("a_sea", box(16, 112, 170, 208), 8)
    s.part("s_white", poly([(6, 118), (30, 80), (156, 80), (180, 118)]), 8)
    for i in range(6):
        s.part("a_sea", poly([(18 + i * 27, 118), (34 + i * 22, 80), (45 + i * 22, 80), (31 + i * 27, 118)]), 2, False)
    s.part("a_navy", ell(92, 98, 19, 17), 5)
    s.part("s_white", both(box(90, 88, 94, 108), ell(92, 87, 4, 4), box(83, 92, 101, 95), poly([(79, 100), (84, 100), (92, 108), (100, 100), (105, 100), (92, 113)])), 1)
    s.part("dark", box(98, 148, 158, 208), 4)
    windows(s, (42, 72), 152)
    s.part("a_steel", poly([(168, 156), (292, 150), (278, 200), (184, 200)]), 8)  # a ship on the slip
    s.part("red", poly([(178, 184), (283, 182), (278, 200), (184, 200)]), 3)
    s.part("s_white", poly([(196, 154), (196, 132), (238, 132), (246, 152)]), 4)
    face(s, 258, 167, 8, 4.6)
    s.part("wood", box(8, 206, 292, 216), 3)
    return s, (150, 216)


def academy():
    s = Art(250, 220)
    pole(s, 125, 48, 44, "s_lilac", "s_banana")
    s.part("cream", box(24, 108, 226, 202), 8)
    s.part("s_white", poly([(10, 112), (125, 42), (240, 112)]), 9)
    s.part("a_navy", poly([(40, 104), (125, 54), (210, 104)]), 4)
    s.part("gold", star(125, 84, 17), 5)
    for x in (42, 80, 170, 208):
        s.part("s_white", both(box(x - 8, 116, x + 8, 200), box(x - 12, 112, x + 12, 120), box(x - 12, 194, x + 12, 202)), 4)
    s.part("s_lilac", both(box(103, 142, 147, 202), ell(125, 142, 22, 15)), 5)
    s.part("gold", ell(139, 174, 3, 3), 1)
    for i in range(3):
        s.part("stone", box(16 - i * 4 + 4, 200 + i * 5, 230 + i * 4, 206 + i * 5), 1)
    return s, (125, 214)


def warroom():
    s = Art(240, 190)
    pole(s, 120, 36, 34, "red")
    s.part("a_green", poly([(8, 176), (40, 78), (120, 30), (200, 78), (232, 176)]), 13)
    s.part("a_navy", both(poly([(40, 78), (120, 30), (200, 78), (190, 84), (120, 44), (50, 84)])), 3)
    s.part("dark", poly([(78, 176), (104, 82), (136, 82), (162, 176)]), 5)
    s.part("a_green", both(poly([(78, 176), (104, 82), (112, 82), (92, 150), (62, 176)]), poly([(162, 176), (136, 82), (128, 82), (148, 150), (178, 176)])), 4)
    s.part("wood", box(92, 146, 148, 152), 2)  # a table with a sea map
    s.part("a_sea", poly([(96, 146), (104, 132), (136, 132), (144, 146)]), 1)
    s.part("sand", both(ell(112, 140, 5, 2.6), ell(128, 137, 4, 2.4)), 1)
    s.part("s_banana", ell(120, 104, 6, 8), 3)
    s.part("s_white", star(48, 130, 11), 2)
    s.part("s_white", star(192, 130, 11), 2)
    return s, (120, 178)


def trophyhall():
    s = Art(210, 210)
    s.part("gold", both(poly([(68, 10), (142, 10), (134, 54), (118, 66), (92, 66), (76, 54)]), box(97, 64, 113, 82), box(82, 80, 128, 90)), 8)
    s.part("gold", both(ell(62, 30, 12, 14), ell(148, 30, 12, 14)), 3)
    face(s, 105, 32, 11, 6)
    s.part("s_lilac", box(18, 100, 192, 192), 8)
    s.part("a_dark", poly([(6, 104), (26, 84), (184, 84), (204, 104)]), 6)
    for i, x in enumerate((36, 72, 138, 174)):
        s.part(("red", "s_banana", "s_cyan", "s_pink")[i], poly([(x - 11, 108), (x + 11, 108), (x + 11, 146), (x, 138), (x - 11, 146)]), 2)
        s.part("s_white", star(x, 122, 6), 1, False)
    s.part("s_white", both(box(86, 138, 124, 192), ell(105, 138, 19, 13)), 4)
    s.part("a_dark", both(box(90, 141, 120, 192), ell(105, 141, 15, 9)), 4)
    s.part("stone", box(12, 192, 198, 200), 2)
    return s, (105, 200)


def flagship():  # the pride of the fleet
    s = Art(470, 330)
    s.part("wood", both(box(232, 14, 238, 150), box(196, 58, 276, 63)), 2)
    s.part("red", poly([(238, 14), (292, 26), (238, 42)]), 3)
    s.part("s_white", star(254, 28, 7), 1, False)
    for x, r in ((150, "red"), (318, "red")):
        s.part("s_banana", box(x - 15, 74, x + 15, 156), 5)
        s.part(r, box(x - 17, 66, x + 17, 86), 4)
    s.part("s_white", poly([(96, 210), (96, 150), (372, 150), (396, 210)]), 9)
    s.part("s_white", poly([(170, 152), (174, 104), (290, 104), (302, 152)]), 8)
    s.part("a_navy", box(168, 98, 300, 108), 3)
    s.part("glass", poly([(184, 116), (286, 116), (291, 138), (183, 138)]), 3)
    for x in (210, 236, 262):
        s.part("s_white", box(x - 1.5, 116, x + 1.5, 138), 1, False)
    windows(s, [118 + i * 30 for i in range(9)], 178, 8)
    s.part("a_navy", poly([(10, 206), (448, 194), (462, 184), (430, 268), (398, 300), (56, 300), (24, 262)]), 14)
    s.part("gold", poly([(11, 210), (449, 198), (445, 208), (14, 220)]), 2)
    s.part("red", poly([(34, 276), (424, 274), (398, 300), (56, 300)]), 4)
    face(s, 378, 240, 21, 11, "s_cyan", "open")
    for x in (72, 118, 164, 210, 256, 302):
        s.part("gold", ell(x, 246, 10, 10), 3)
        s.part("dark", ell(x, 246, 6.4, 6.4), 2)
    for x, y in ((60, 190), (418, 176)):  # cannons
        s.part("a_steel", both(ell(x, y, 17, 13), poly([(x, y - 9), (x + 42, y - 25), (x + 45, y - 15), (x + 6, y + 4)])), 5)
    for i in range(21):
        s.part("s_white", ell(20 + i * 21, 304 + i % 2 * 3, 15, 8), 3, False)
    return s, (235, 306)


def sandbags():
    s = Art(90, 48)
    for r, n in ((2, 4), (1, 3), (0, 2)):
        for i in range(n):
            s.part("x_sand", ell(15 + (2 - r) * 10 + i * 20, 12 + r * 11, 12, 7.4), 4)
    return s, (45, 42)


def dummy():  # everybody trains with him, and he likes it
    s = Art(60, 90)
    s.part("wood", both(box(28, 44, 33, 84), box(8, 50, 52, 55)), 2)
    s.part("bun", both(ell(30, 58, 14, 15)), 5)
    s.part("red", ell(30, 58, 9, 9), 2, False)
    s.part("s_white", ell(30, 58, 5, 5), 1, False)
    s.part("bun", ell(30, 26, 18, 16), 7)
    s.part("a_steel", poly([(10, 22), (14, 10), (30, 4), (46, 10), (50, 22)]), 5)
    face(s, 31, 29, 8, 4.6)
    s.part("stone", ell(30, 84, 13, 4), 2)
    return s, (30, 86)


BASE = (barracks, rocketworks, hangar, shipyard, academy, warroom, trophyhall, flagship, sandbags, dummy)
SPRITES = {f.__name__: (f, None) for f in BASE}
SNOWY = ("barracks", "academy", "trophyhall")
LOOSE = [*[(unit, k + f) for k in UNITS for f in "01"], *[(captain, k) for k in CAPTAINS], *[(critter, k + f) for k in PEOPLES for f in "01"], *[(hero, k) for k in PEOPLES], *[(fort, k) for k in PEOPLES], *[(isle, k) for k in PEOPLES], *[(afloat, k) for k in AFLOAT], *[(spell, k) for k in CAPTAINS], *[(treasure, k) for k in ("crown", "mine")]]


def one(task):
    if Art is None:
        import draw_world  # it puts Art in place
    f, what = task
    name = {"unit": "u_", "captain": "c_", "critter": "", "hero": "h_", "fort": "f_", "isle": "i_", "afloat": "s_", "spell": "p_", "treasure": "t_"}[f.__name__] + what
    s, (x, y) = f(what)
    s.finish().save(f"army/{name}.png")
    return name, s.w, s.h, x, y


def loose():
    os.makedirs("army", exist_ok=True)
    if len(os.listdir("army")) < len(LOOSE):  # python draw_army.py draws them again
        for t in LOOSE:
            one(t)


def ground(theme, turf, details):
    xmas = theme == "xmas"
    w, h = FW, FH
    rng = np.random.default_rng(417)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((h, w)), size))
    fine, wide = noise(5), noise(26)
    px = turf(wide, fine, xmas).copy()
    slab = lambda cx, cy, a, b, r=26: np.hypot(np.maximum(np.abs(x - cx) - a + r, 0), np.maximum(np.abs(y - cy) - b + r, 0)) - r
    yard = np.minimum.reduce([slab(w / 2 - 20, 570, w / 2 - 110, 130, 40), np.maximum(np.abs(y - 566) - 48, x - 240), *[slab(vx, 460, 60, 90) for vx in (250, 610, 1010, 1420)], slab(1330, 760, 70, 130), slab(330, 760, 70, 130), slab(860, 760, 66, 120)]) + fine * 1.4
    px[yard < 9] = (120, 118, 142)
    px[yard < 6] = (236, 232, 244)
    on = yard < 1
    px[on] = (202, 204, 222)
    px[on & ((x // 58 + y // 58) % 2 == 0)] = (210, 212, 229)
    px[on & ((x % 58 < 1.4) | (y % 58 < 1.4))] = (178, 180, 204)
    parade = slab(840, 570, 470, 88, 20)  # where the army stands
    px[np.abs(parade) < 3] = (255, 214, 84)
    d = np.hypot(x - 840, (y - 570) * 1.25)
    px[(np.abs(d - 74) < 3) & on] = (255, 255, 255)
    a = np.arctan2(y - 570, (x - 840) / 1.25) + math.pi / 2
    k = np.abs(((a / (math.tau / 5)) % 1) - .5) * 2
    px[(d < 30 + 34 * k ** 1.6) & on] = (232, 84, 88)
    shore = y - SHORE - 14 * np.sin(x / 130) - fine * 9
    px[shore > -58] = (232, 208, 150)
    px[shore > -52] = (250, 230, 176)
    px[(shore > -52) & (fine > .3)] = (242, 218, 160)
    px[shore > -12] = (226, 196, 140)
    px[shore > 0] = (255, 255, 255)
    sea = shore > 7
    deep = np.clip((shore - 7) / 190, 0, 1)[..., None]
    col = np.array([116, 212, 232]) * (1 - deep) + np.array([44, 132, 196]) * deep
    px[sea] = (np.round(col / 10) * 10).clip(0, 255).astype(np.uint8)[sea]
    wave = (np.sin(x / 21 + 2.4 * np.sin(y / 31)) > .82) & ((y % 26) < 3) & (wide > -.25)
    px[sea & wave] = (px[sea & wave] * .55 + 255 * .45).astype(np.uint8)
    for cx in (330, 1330):  # two wooden piers
        plank = (np.abs(x - cx) < 48) & (y > SHORE - 50) & (y < SHORE + 128)
        px[(np.abs(x - cx) < 52) & (y > SHORE - 50) & (y < SHORE + 134)] = OUT
        px[plank] = (206, 146, 92)
        px[plank & ((y // 14) % 2 == 0)] = (220, 162, 104)
        px[plank & (y % 14 < 1.5)] = (150, 96, 72)
    details(px, (yard > 14) & (shore < -66) & (y > 120), rng, xmas)
    Image.fromarray(px).quantize(120).save(f"world/{theme}/base.png")


def layout():
    trees = [["tree", x + (x * 7) % 17, 112 + (x * 3) % 15, 20, 10, ""] for x in range(34, FW, 78)] + [["tree", x, y, 20, 10, ""] for x, y in ((36, 330), (30, 430), (52, 700), (1800, 420), (1820, 540), (1806, 660), (120, 742))]
    return {"base": {"w": FW, "h": FH, "title": "Fort Paw", "solid": [[0, 0, FW, 126], [0, SHORE + 6, 282, 300], [378, SHORE + 6, 904, 300], [1378, SHORE + 6, 500, 300], [282, SHORE + 118, 96, 200], [1282, SHORE + 118, 96, 200]],
                     "props": [["barracks", 250, 380, 244, 60, "barracks"], ["rocketworks", 610, 380, 230, 60, "rocketworks"], ["hangar", 1010, 380, 280, 54, "hangar"], ["academy", 1420, 380, 220, 54, "academy"], ["trophyhall", 1720, 400, 184, 50, "trophyhall"],
                               ["warroom", 860, 806, 200, 40, "warroom"], ["shipyard", 560, 812, 280, 40, "shipyard"], ["flagship", 1600, 1040, 440, 40, ""],
                               ["dummy", 200, 660, 30, 10, "dummy"], ["dummy", 270, 690, 30, 10, "dummy"], ["dummy", 1450, 640, 30, 10, "dummy"], ["sandbags", 1560, 700, 80, 14, ""], ["sandbags", 1650, 716, 80, 14, ""], ["sandbags", 130, 640, 80, 14, ""],
                               ["bench", 1110, 780, 66, 10, "bench"], *[["lamp_post", x, 700, 14, 8, ""] for x in (420, 1240)], *trees],
                     "exits": [{"area": [0, 520, 26, 92], "dir": [-1, 0], "to": "factory", "at": [FW - 190, 560], "label": "Factory park"}]}}


if __name__ == "__main__":
    import sys
    from multiprocessing import Pool
    import draw_world
    Art = draw_world.Art
    os.makedirs("army", exist_ok=True)
    with Pool(4) as pool:
        done = pool.map(draw_world.draw_army.one, draw_world.draw_army.LOOSE)
    if len(sys.argv) > 1:
        sheet = Image.new("RGBA", (1700, 1500), (120, 170, 140, 255))
        a = b = tall = 0
        for im in [Image.open(f"army/{n[0]}.png") for n in done] + [f()[0].finish() for f in BASE]:
            im = im.crop(im.getbbox())
            if a + im.width > 1700:
                a, b, tall = 0, b + tall + 6, 0
            sheet.alpha_composite(im, (a, b))
            a += im.width + 6
            tall = max(tall, im.height)
        sheet.save(sys.argv[1])
