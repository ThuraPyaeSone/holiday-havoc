"""Draws the neighbourhood, the four homes and their furniture, and writes the
map layout to ../world.js. There are three themes, normal, xmas
and lunar (Chinese New Year, see draw_lunar.py).
All designs are original. Run: python draw_world.py"""
import json
import math
import os
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import draw_pip as dp
import draw_zoo
import draw_lunar
import draw_space
import draw_dragon
import draw_street
import draw_farm
import draw_lucky
import draw_more
import draw_work
import draw_animals  # adds its colours to the shared palette
from draw_pip import OUT, RAMP, S, both, ell, poly

dp.PAD = 0
WHITE = (255, 255, 255)
RAMP.update({
    "wood": [(102, 56, 58), (148, 88, 66), (194, 130, 80), (232, 180, 114)],
    "glass": [(70, 146, 176), (116, 200, 212), (176, 236, 232), (240, 255, 252)],
    "leaf": [(34, 98, 84), (52, 138, 92), (96, 180, 98), (166, 218, 116)],
    "dark": [(45, 27, 62), (58, 34, 80), (70, 42, 96), (84, 52, 112)],
})


class Art(dp.Sprite):
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = np.zeros((h, w, 4), np.uint8)

    def part(self, ramp, draw, depth=6, line=True):
        big = Image.new("L", (self.w * S, self.h * S))
        draw(ImageDraw.Draw(big))
        box = big.getbbox()
        if not box:  # outside the picture
            return
        x0, y0 = (max(0, v // S - 3) for v in box[:2])
        x1, y1 = min(self.w, box[2] // S + 4), min(self.h, box[3] // S + 4)
        self.shade(self.px[y0:y1, x0:x1], np.array(big.crop((x0 * S, y0 * S, x1 * S, y1 * S))) > 0, ramp, depth, line)

    def dots(self, color, points):
        for x, y in points:
            if 0 <= x < self.w and 0 <= y < self.h:
                self.px[int(y), int(x)] = (*color, 255)


draw_zoo.Art = draw_lunar.Art = draw_space.Art = draw_dragon.Art = draw_work.Art = draw_street.Art = draw_farm.Art = draw_lucky.Art = draw_more.Art = Art


def box(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def rows(s, color, x0, x1, ys):
    s.dots(color, [(x, y) for y in ys for x in range(x0, x1)])


def window(s, x, y, w=11, h=11, round_=False):
    if round_:
        s.part("trim", ell(x, y, w + 3, h + 3), 4)
        s.part("glass", ell(x, y, w, h), 6)
    else:
        s.part("trim", box(x - w - 3, y - h - 3, x + w + 3, y + h + 3), 4)
        s.part("glass", box(x - w, y - h, x + w, y + h), 6)
    s.dots(RAMP["trim"][1], [(x, j) for j in range(y - h + 1, y + h)] + [(i, y) for i in range(x - w + 1, x + w)])


def door(s, ramp="wood", x=120, y=215):
    s.part("trim", both(box(x - 21, y - 40, x + 21, y), ell(x, y - 40, 21, 16)), 5)
    s.part(ramp, both(box(x - 16, y - 40, x + 16, y), ell(x, y - 40, 16, 12)), 6)
    for i in (-6, 5):
        s.dots(RAMP[ramp][1], [(x + i, j) for j in range(y - 48, y)])
    s.part("gold", ell(x + 10, y - 22, 2.6, 2.6), 2)


# ---------- homes: 240 x 230, door at the bottom middle ----------
def base(s, wall, x0=40, x1=200, top=120):
    s.part(wall, box(x0, top, x1, 212), 8)
    rows(s, RAMP[wall][1], x0 + 4, x1 - 4, range(top + 14, 206, 12))
    s.part("stone", box(x0 - 4, 204, x1 + 4, 215), 5)


def home_pip():  # a big duck for a workshop
    s = Art(240, 230)
    s.part("tube", box(172, 40, 188, 90), 6)
    s.part("trim", box(168, 34, 192, 43), 4)
    base(s, "cream")
    s.part("coat", both(ell(104, 38, 9, 15), ell(120, 32, 9, 17), ell(135, 39, 8, 13)), 7)
    s.part("coat", poly([(120 + 100 * math.cos(a / 40 * math.pi), 140 - 98 * math.sin(a / 40 * math.pi)) for a in range(41)]), 34)
    for x in (86, 154):
        window(s, x, 94, 12, 12, True)
    s.part("bill", both(ell(120, 134, 48, 12), ell(120, 128, 30, 9)), 9)
    rows(s, RAMP["bill"][0], 82, 159, [138])
    window(s, 66, 174)
    window(s, 174, 174)
    door(s, "boot")
    return s, (120, 215)


def home_mochi():  # a fox-eared tea house
    s = Art(240, 230)
    for d in (-1, 1):
        s.part("berry", poly([(120 + d * 24, 70), (120 + d * 62, 14), (120 + d * 84, 86)]), 12)
        s.part("cream", poly([(120 + d * 40, 68), (120 + d * 60, 32), (120 + d * 72, 78)]), 6, False)
    base(s, "cream")
    s.part("berry", poly([(24, 138), (18, 126), (52, 92), (72, 56), (168, 56), (188, 92), (222, 126), (216, 138)]), 20)
    for k, y in enumerate((74, 92, 110)):
        for x in range(70 - k * 14, 172 + k * 14, 14):
            s.dots(RAMP["berry"][1], [(x + i, y + abs(i - 5) // 2) for i in range(11)])
    s.part("cream", both(ell(120, 92, 21, 15), ell(120, 78, 6, 5)), 10)
    s.dots(RAMP["cream"][0], [(120 + d, 80 + abs(d) // 2 + j) for d in (-9, -4, 1, 6) for j in range(5)])
    s.part("gold", box(20, 132, 220, 139), 4)
    window(s, 64, 176)
    window(s, 176, 176)
    door(s)
    for x in (104, 115, 126):
        s.part("teal", box(x, 162, x + 10, 184), 4)
    for x in (36, 204):
        s.part("red", ell(x, 153, 9, 11), 8)
        s.part("gold", both(box(x - 5, 141, x + 5, 144), box(x - 5, 162, x + 5, 165)), 2)
    return s, (120, 215)


def home_boulder():  # a stone den under a giant pot lid
    s = Art(240, 230)
    s.part("stone", both(ell(120, 164, 96, 62), box(26, 160, 214, 214)), 26)
    for x, y in ((44, 188), (62, 200), (184, 196), (200, 180), (40, 160), (196, 154), (84, 150), (158, 148)):
        s.dots(RAMP["stone"][1], [(x + i, y) for i in range(9)] + [(x + 9, y - i) for i in range(5)])
    s.part("steel", poly([(120 + 106 * math.cos(a / 40 * math.pi), 118 - 66 * math.sin(a / 40 * math.pi)) for a in range(41)]), 22)
    s.part("steel", box(10, 114, 230, 126), 6)
    s.dots(OUT, [(x, 120) for x in range(20, 226, 17)])
    s.part("red", both(ell(120, 46, 17, 13), box(112, 50, 128, 60)), 9)
    s.part("cream", poly([(104, 142), (120, 92), (136, 142)]), 10)
    s.part("gold", poly([(110, 122), (130, 122), (133, 130), (107, 130)]), 4)
    window(s, 62, 172, 11, 11, True)
    window(s, 178, 172, 11, 11, True)
    door(s)
    s.part("steel", both(box(104, 180, 136, 184), box(104, 200, 136, 204)), 3)
    return s, (120, 215)


def home_tock():  # a cottage wearing a top hat
    s = Art(240, 230)
    s.part("gold", both(ell(222, 158, 9, 12), ell(222, 184, 9, 12), box(196, 168, 224, 175)), 5)
    base(s, "cream")
    s.part("navy", poly([(62, 12), (178, 12), (172, 122), (68, 122)]), 20)
    s.part("red", poly([(66, 92), (174, 92), (172, 122), (68, 122)]), 8)
    s.part("navy", ell(120, 126, 104, 14), 10)
    s.part("gold", ell(120, 62, 32, 32), 9)
    s.part("trim", ell(120, 62, 25, 25), 30, False)
    for i in range(12):
        a = i * math.pi / 6
        s.dots(OUT, [(round(120 + 21 * math.cos(a)) + j, round(62 + 21 * math.sin(a))) for j in (0, 1)])
    s.dots(OUT, [(120 + i, y) for y in range(46, 63) for i in (0, 1)] + [(x, 62 + i) for x in range(120, 132) for i in (0, 1)])
    window(s, 64, 176)
    window(s, 176, 176)
    door(s, "red")
    return s, (120, 215)


def season(name):  # the little picture beside the date
    s = Art(24, 24)
    if name == "spring":
        for i in range(5):
            a = i / 5 * 2 * math.pi - 1.57
            s.part("rose1", ell(12 + 5.4 * math.cos(a), 12 + 5.4 * math.sin(a), 4.2, 4.2), 3)
        s.part("gold", ell(12, 12, 3, 3), 2)
    if name == "summer":
        for i in range(8):
            a = i / 8 * 2 * math.pi
            s.part("bill", poly([(12 + 10.5 * math.cos(a), 12 + 10.5 * math.sin(a)), (12 + 6 * math.cos(a + 0.4), 12 + 6 * math.sin(a + 0.4)), (12 + 6 * math.cos(a - 0.4), 12 + 6 * math.sin(a - 0.4))]), 1)
        s.part("gold", ell(12, 12, 6, 6), 4)
    if name == "autumn":
        s.part("wood", poly([(11, 16), (13, 16), (14, 22), (12, 22)]), 1)
        s.part("red", poly([(12, 1), (15, 7), (20, 5), (18, 10), (23, 13), (17, 14), (17, 18), (12, 16), (7, 18), (7, 14), (1, 13), (6, 10), (4, 5), (9, 7)]), 5)
    if name == "doom":  # a green skull with red eyes
        s.part("z_skin", both(ell(12, 10, 9.5, 9), box(7, 14, 17, 21)), 4)
        s.part("dark", both(ell(8, 11, 3, 3.4), ell(16, 11, 3, 3.4), poly([(12, 13), (14, 16), (10, 16)])), 1, False)
        s.part("red", both(ell(8, 11, 1.2, 1.4), ell(16, 11, 1.2, 1.4)), 1, False)
        s.dots(OUT, [(x, y) for x in (9, 12, 15) for y in (18, 19, 20)])
    if name == "winter":
        for i in range(3):
            a = i * math.pi / 3 + 1.57
            x, y = math.cos(a), math.sin(a)
            s.part("glass", poly([(12 + 10 * x - y * 1.4, 12 + 10 * y + x * 1.4), (12 + 10 * x + y * 1.4, 12 + 10 * y - x * 1.4), (12 - 10 * x + y * 1.4, 12 - 10 * y - x * 1.4), (12 - 10 * x - y * 1.4, 12 - 10 * y + x * 1.4)]), 1)
        for i in range(6):
            a = i * math.pi / 3 + 1.57
            s.part("glass", ell(12 + 7.5 * math.cos(a), 12 + 7.5 * math.sin(a), 2, 2), 1)
        s.part("trim", ell(12, 12, 3, 3), 2)
    return s.finish()


# ---------- outdoors ----------
def tree():
    s = Art(90, 110)
    s.part("wood", poly([(39, 70), (51, 70), (55, 103), (35, 103)]), 6)
    s.part("leaf", both(ell(45, 34, 27, 26), ell(24, 56, 20, 19), ell(66, 56, 20, 19), ell(45, 62, 24, 20)), 22)
    for x, y in ((30, 28), (52, 22), (20, 54), (62, 48), (42, 60), (70, 62), (46, 40)):
        s.dots(RAMP["leaf"][1], [(x + i, y + abs(i - 3) // 2) for i in range(7)])
    return s, (45, 102)


def bush():
    s = Art(60, 44)
    s.part("leaf", both(ell(18, 27, 14, 12), ell(42, 27, 14, 12), ell(30, 20, 16, 14)), 12)
    for x, y in ((17, 24), (30, 16), (43, 26), (26, 30), (37, 18)):
        s.part("red", ell(x, y, 2.4, 2.4), 2)
    return s, (30, 38)


def fountain():
    s = Art(130, 110)
    s.part("stone", ell(65, 78, 58, 26), 12)
    s.part("glass", ell(65, 73, 48, 18), 10)
    s.part("stone", both(box(57, 38, 73, 78), ell(65, 78, 14, 6)), 7)
    s.part("stone", ell(65, 38, 26, 10), 8)
    s.part("glass", ell(65, 35, 20, 6), 5)
    s.part("gold", both(ell(65, 26, 7, 8), ell(65, 15, 4, 5)), 5)
    s.dots(WHITE, [(x, y) for x, y0 in ((42, 40), (88, 40), (50, 44), (80, 44)) for y in range(y0, y0 + 28) if y % 5 < 3])
    return s, (65, 102)


def lamp_post():
    s = Art(40, 90)
    s.part("navy", both(box(17, 26, 23, 82), box(11, 78, 29, 84)), 4)
    s.part("gold", ell(20, 18, 10, 11), 8)
    s.part("navy", poly([(8, 11), (20, 2), (32, 11)]), 4)
    return s, (20, 84)


def gate():  # the way to the arena
    s = Art(160, 140)
    for x in (24, 136):
        s.part("marble", box(x - 12, 40, x + 12, 128), 7)
        s.dots(RAMP["marble"][1], [(x + i, y) for i in (-6, 0, 6) for y in range(46, 122)])
        s.part("marble", both(box(x - 17, 122, x + 17, 134), box(x - 16, 34, x + 16, 44)), 4)
    s.part("marble", box(4, 24, 156, 38), 5)
    s.part("marble", poly([(4, 25), (80, 2), (156, 25)]), 6)
    s.part("gold", ell(80, 16, 7, 6), 3)
    s.part("red", poly([(56, 38), (104, 38), (104, 84), (80, 72), (56, 84)]), 5)
    s.part("gold", box(56, 38, 104, 43), 2, False)
    for d in (-1, 1):  # laurel
        for i in range(4):
            a = 0.2 + i * 0.36 - 0.6
            s.part("gold", ell(80 + d * 11 * math.cos(a), 57 - 11 * math.sin(a), 3, 2.200), 2, False)
    return s, (80, 132)


def pillar():  # a marble column with ivy
    s = Art(52, 124)
    s.part("marble", box(6, 106, 46, 118), 4)
    s.part("marble", box(10, 98, 42, 108), 4)
    s.part("marble", box(13, 24, 39, 100), 9)
    s.dots(RAMP["marble"][1], [(x, y) for x in (19, 26, 33) for y in range(28, 98)])
    s.part("marble", both(box(8, 14, 44, 26), ell(10, 20, 6, 6), ell(42, 20, 6, 6)), 4)
    s.part("marble", box(5, 6, 47, 15), 4)
    s.part("leaf", both(*[ell(15 + i * 5, 58 + i * 6, 4.500, 3.500) for i in range(5)]), 3)
    return s, (26, 116)


def brazier():
    s = Art(44, 60)
    for d in (-1, 1):
        s.part("dark", poly([(22 + d * 3, 26), (22 + d * 6, 26), (22 + d * 15, 54), (22 + d * 12, 54)]), 2)
    s.part("gold", both(ell(22, 24, 18, 6), poly([(4, 24), (40, 24), (32, 36), (12, 36)])), 5)
    s.part("dark", ell(22, 22, 13, 3.500), 2)
    return s, (22, 54)


def flag(ramp):  # a hanging banner
    s = Art(50, 104)
    s.part("wood", box(23, 8, 27, 100), 3)
    s.part("gold", both(ell(25, 7, 5, 5), box(6, 13, 44, 17)), 3)
    s.part(ramp, poly([(9, 17), (41, 17), (41, 66), (25, 56), (9, 66)]), 5)
    s.part("gold", poly([(25, 26), (31, 36), (25, 46), (19, 36)]), 3)
    return s, (25, 98)


def tackle():  # the tackle stand, with the fish book
    s = Art(110, 100)
    for x in (18, 92):
        s.part("wood", box(x - 3, 26, x + 3, 92), 3)
    s.part("wood", box(12, 60, 98, 90), 6)
    s.part("wood", box(8, 54, 102, 63), 4)
    for i in range(6):
        s.part("teal" if i % 2 else "trim", both(box(8 + i * 16, 12, 24 + i * 16, 30), ell(16 + i * 16, 30, 8, 6)), 4)
    s.part("coat", both(ell(52, 75, 13, 7), poly([(62, 75), (74, 67), (74, 83)])), 4)  # a fish for a sign
    s.dots(OUT, [(45, 73), (46, 73), (45, 74), (46, 74)])
    s.part("red", both(box(24, 46, 40, 56)), 3)
    s.part("trim", box(26, 48, 38, 54), 2, False)
    s.part("steel", both(box(66, 44, 84, 56)), 4)
    s.part("gold", ell(75, 50, 4, 4), 2)
    return s, (55, 90)


def trophy():  # where fishing contests start
    s = Art(84, 84)
    s.part("wood", box(8, 58, 76, 76), 6)
    s.part("wood", box(26, 44, 58, 74), 6)
    s.part("trim", both(box(12, 62, 22, 72)), 2)
    s.part("trim", both(box(62, 62, 72, 72)), 2)
    s.part("coat", both(ell(42, 59, 8, 5), poly([(48, 59), (55, 54), (55, 64)])), 3)
    s.part("gold", both(ell(29, 20, 7, 7), ell(55, 20, 7, 7)), 3)
    s.part("gold", both(poly([(27, 10), (57, 10), (54, 24), (47, 32), (37, 32), (30, 24)]), box(39, 30, 45, 40), box(32, 39, 52, 45)), 7)
    s.part("trim", ell(42, 19, 5, 4), 2)
    return s, (42, 76)


def campfire():
    s = Art(56, 40)
    for i in range(9):
        a = i / 9 * 2 * math.pi
        s.part("stone", ell(28 + 20 * math.cos(a), 24 + 9 * math.sin(a), 5, 4), 3)
    s.part("wood", poly([(14, 27), (17, 22), (42, 27), (40, 31)]), 3)
    s.part("wood", poly([(42, 22), (44, 27), (16, 31), (14, 27)]), 3)
    return s, (28, 34)


def boat():
    s = Art(110, 60)
    s.part("red", poly([(4, 22), (106, 22), (92, 46), (18, 46)]), 7)
    s.part("trim", poly([(3, 18), (107, 18), (104, 27), (6, 27)]), 4)
    s.part("wood", ell(55, 21, 44, 5), 2)
    s.part("wood", box(34, 16, 42, 25), 2)
    s.part("wood", box(68, 16, 76, 25), 2)
    s.part("wood", poly([(50, 20), (92, 2), (94, 5), (52, 24)]), 2)
    return s, (55, 46)


def barrel():
    s = Art(34, 42)
    s.part("wood", both(box(6, 8, 28, 36), ell(17, 22, 14, 14)), 6)
    s.part("steel", both(box(4, 13, 30, 16), box(4, 28, 30, 31)), 2)
    s.part("glass", ell(17, 9, 10, 3.500), 2)
    return s, (17, 36)


RAMP["rose1"] = [(190, 74, 118), (236, 118, 152), (255, 168, 190), (255, 218, 226)]


def fish(kind):  # every fish looks to the left
    s = Art(56, 40)
    eye = lambda x, y: s.dots(OUT, [(x + i, y + j) for i in range(3) for j in range(3)]) or s.dots(WHITE, [(x, y)])
    tail = lambda x, y, r=9: poly([(x, y), (x + r, y - r), (x + r - 3, y), (x + r, y + r)])
    if kind == "pebble":
        s.part("steel", both(ell(23, 20, 13, 6.500), tail(33, 20, 8)), 4)
        s.dots(RAMP["steel"][0], [(22, 18), (27, 21), (31, 18), (25, 23)])
        eye(14, 17)
    if kind == "sunny":
        s.part("bill", poly([(18, 14), (28, 4), (34, 14)]), 3)
        s.part("bill", tail(38, 20, 11), 4)
        s.part("coat", ell(25, 20, 17, 10), 7)
        s.dots(RAMP["coat"][0], [(x, y) for x, y in ((24, 16), (30, 16), (27, 20), (33, 20), (24, 24), (30, 24))])
        eye(12, 16)
    if kind == "stripe":
        s.part("red", poly([(16, 13), (22, 4), (36, 12)]), 3)
        s.part("red", tail(38, 20, 10), 4)
        s.part("leaf", ell(25, 20, 17, 9), 6)
        for x in (21, 28, 35):
            s.part("dark", poly([(x, 12), (x + 3, 12), (x + 1, 24), (x - 1, 24)]), 2, False)
        eye(12, 17)
    if kind == "bubble":
        for i in range(12):
            a = i / 12 * 2 * math.pi
            s.part("teal", poly([(25 + 13 * math.cos(a - 0.12), 20 + 13 * math.sin(a - 0.12)), (25 + 18 * math.cos(a), 20 + 18 * math.sin(a)), (25 + 13 * math.cos(a + 0.12), 20 + 13 * math.sin(a + 0.12))]), 2)
        s.part("teal", both(ell(25, 20, 15, 14), tail(38, 20, 8)), 7)
        s.part("trim", ell(24, 27, 10, 6), 3, False)
        eye(14, 14)
        eye(26, 14)
        s.dots(OUT, [(20, 21), (21, 22), (22, 21)])
    if kind == "koi":
        s.part("trim", both(ell(25, 20, 17, 9), tail(38, 20, 12)), 6)
        s.part("red", both(ell(26, 14, 4, 4), ell(32, 14, 4, 4), poly([(22, 15), (36, 15), (29, 24)])), 3, False)
        s.part("red", tail(43, 20, 7), 2, False)
        eye(12, 17)
    if kind == "catfish":
        s.part("navy", both(ell(24, 24, 18, 9), tail(38, 24, 10)), 6)
        s.part("dark", both(box(11, 12, 27, 16), box(14, 1, 24, 14)), 3)
        s.part("red", box(14, 10, 24, 12), 1, False)
        for d_ in (0, 4):
            s.dots(OUT, [(8 - i, 26 + d_ + i // 3) for i in range(7)])
        eye(13, 20)
    if kind == "eel":
        pts = [(8 + i, 20 + 8 * math.sin(i / 6.5)) for i in range(0, 41)]
        s.part("berry", both(*[ell(x, y, 5 - max(0, i - 28) * 0.28, 5 - max(0, i - 28) * 0.28) for i, (x, y) in enumerate(pts)]), 4)
        s.part("gold", both(*[ell(x, y, 1.500, 1.500) for x, y in pts[8:34:5]]), 1, False)
        eye(6, 18)
    if kind == "ray":
        s.part("tube", both(poly([(2, 20), (24, 4), (46, 20), (24, 34)]), poly([(38, 19), (55, 12), (40, 23)])), 7)
        star = [(24 + (8 if i % 2 == 0 else 3.500) * math.sin(i * math.pi / 5), 20 - (8 if i % 2 == 0 else 3.500) * math.cos(i * math.pi / 5)) for i in range(10)]
        s.part("gold", poly(star), 3, False)
        eye(10, 18)
    if kind == "duck":
        s.part("gold", both(ell(28, 23, 16, 10), ell(16, 14, 9, 9), tail(41, 23, 11)), 7)
        s.part("bill", ell(6, 16, 6, 3), 2)
        s.part("coat", ell(30, 23, 8, 5), 3)
        eye(13, 11)
    if kind == "glow":
        s.part("dark", both(ell(25, 21, 15, 9), tail(36, 21, 10)), 5)
        s.part("gold", ell(32, 21, 8, 7), 5, False)
        s.part("leaf", poly([(18, 13), (26, 5), (31, 13)]), 3)
        s.dots((255, 250, 180), [(28, 8), (48, 10), (8, 8), (44, 34)])
        eye(13, 18)
    if kind == "snow":
        s.part("glass", both(ell(25, 20, 17, 10), tail(38, 20, 12)), 7)
        for i in range(6):
            a = i * math.pi / 3
            s.dots(WHITE, [(round(28 + q * math.cos(a)), round(20 + q * math.sin(a))) for q in range(0, 8)])
        eye(12, 17)
    if kind == "moon":
        s.part("navy", both(ell(25, 20, 17, 11), tail(38, 20, 12)), 6)
        s.part("gold", ell(27, 19, 7, 7), 4, False)
        s.part("navy", ell(30.500, 17, 6, 6), 2, False)
        s.dots((255, 250, 200), [(16, 26), (38, 14), (36, 27), (47, 13), (47, 28)])
        eye(12, 17)
    if kind == "umbrella":
        s.part("boot", both(ell(25, 24, 17, 8), tail(38, 24, 9)), 5)
        s.part("red", both(poly([(8, 16), (12, 7), (24, 3), (36, 7), (40, 16)])), 4)
        s.part("trim", both(poly([(18, 16), (21, 4), (27, 4), (30, 16)])), 2, False)
        s.part("cream", ell(22, 28, 8, 3), 1, False)
        eye(12, 21)
    if kind == "blossom":
        s.part("rose1", both(poly([(16, 14), (24, 4), (32, 12)]), tail(38, 20, 12)), 4)
        s.part("rose1", ell(25, 20, 17, 10), 7)
        for i in range(5):
            a = i / 5 * 2 * math.pi - 1.57
            s.part("trim", ell(29 + 4.4 * math.cos(a), 20 + 4.4 * math.sin(a), 3, 3), 2)
        s.part("gold", ell(29, 20, 2.2, 2.2), 1)
        eye(12, 17)
    if kind == "melon":
        s.part("leaf", both(ell(25, 20, 18, 12), tail(39, 20, 10)), 6)
        s.part("trim", ell(24, 21, 15, 8.500), 2, False)
        s.part("red", ell(24, 21.500, 13.500, 7), 5, False)
        s.dots(OUT, [(x + d, y) for x, y in ((20, 24), (25, 19), (27, 25), (32, 21)) for d in (0, 1)])
        eye(12, 16)
    if kind == "maple":
        leaf = [(56, 20), (47, 23), (50, 34), (42, 27), (37, 31), (37, 9), (42, 13), (50, 6), (47, 17)]
        s.part("red", poly(leaf), 4)
        s.part("bill", both(poly([(14, 14), (20, 4), (26, 10), (32, 5), (35, 14)]), ell(24, 20, 16, 9.500)), 6)
        s.dots(RAMP["bill"][0], [(x, 20) for x in range(20, 37)] + [(24 + i, 20 - i) for i in range(5)] + [(24 + i, 20 + i) for i in range(5)] + [(30 + i, 20 - i) for i in range(4)] + [(30 + i, 20 + i) for i in range(4)])
        eye(12, 16)
    if kind == "icicle":
        for x, h in ((16, 8), (22, 12), (28, 10), (34, 7)):
            s.part("glass", poly([(x - 3, 13), (x + 3, 13), (x + 1, 13 - h)]), 2)
        s.part("steel", both(ell(25, 20, 17, 8.500), poly([(38, 20), (52, 9), (47, 19), (54, 20), (47, 22), (51, 32)])), 6)
        s.part("glass", ell(28, 18, 9, 4), 3, False)
        s.dots(WHITE, [(22, 16), (23, 16), (31, 23), (36, 19)])
        eye(12, 17)
    if kind == "boot":
        s.part("wood", both(box(20, 6, 34, 26), poly([(8, 24), (34, 20), (34, 32), (8, 32)]), ell(12, 27, 7, 6)), 7)
        s.part("dark", box(6, 31, 35, 35), 2)
        s.part("coat", box(18, 4, 36, 10), 3)
        s.dots(RAMP["trim"][3], [(18, 22), (19, 22), (20, 21), (18, 18), (19, 18)])
    return s, (28, 20)


def bench():
    s = Art(80, 44)
    s.part("navy", both(box(12, 20, 17, 40), box(63, 20, 68, 40)), 3)
    s.part("wood", both(box(6, 6, 74, 12), box(6, 14, 74, 20)), 4)
    s.part("wood", box(4, 24, 76, 32), 5)
    return s, (40, 40)


def mailbox(ramp):
    s = Art(40, 50)
    s.part("wood", box(17, 24, 23, 46), 4)
    s.part(ramp, both(box(6, 14, 34, 28), ell(20, 14, 14, 9)), 8)
    s.dots(OUT, [(x, 18) for x in range(12, 28)])
    s.part("gold", box(31, 4, 34, 16), 2)
    return s, (20, 46)


# ---------- indoors ----------
def bed(ramp):
    s = Art(70, 96)
    s.part("wood", both(box(5, 8, 65, 40), ell(35, 9, 30, 6)), 6)
    s.part("trim", box(8, 26, 62, 86), 6)
    s.part("trim", both(ell(35, 34, 20, 8)), 7)
    s.part(ramp, box(6, 46, 64, 88), 9)
    s.part("trim", box(6, 44, 64, 51), 4)
    s.part("wood", box(5, 84, 65, 92), 4)
    return s, (35, 92)


def shelf():
    s = Art(76, 80)
    s.part("wood", box(4, 4, 72, 76), 6)
    names = ["red", "teal", "gold", "tube", "navy", "berry", "coat", "leaf", "bill"]
    for k, y in enumerate((26, 48, 70)):
        s.part("dark", box(9, y - 17, 67, y), 4, False)
        x = 10
        for i in range(8):
            h = 12 + (i * 7 + k * 5) % 5
            if (i + k * 2) % 7 != 5:
                s.part(names[(i * 2 + k * 3) % 9], box(x, y - h, x + 6, y), 3, False)
            x += 7
    return s, (38, 76)


def lamp():
    s = Art(44, 86)
    s.part("gold", both(box(20, 30, 24, 78), ell(22, 78, 11, 4)), 3)
    s.part("coat", poly([(13, 6), (31, 6), (40, 32), (4, 32)]), 9)
    return s, (22, 81)


def plant():
    s = Art(56, 74)
    for x, y, r in ((16, 24, 0.5), (40, 24, -0.5), (28, 14, 0), (12, 38, 0.9), (44, 38, -0.9)):
        s.part("leaf", poly([(28, 50), (x - 7, y + 4), (x - r * 12, y - 12), (x + 7, y + 4)]), 6)
    s.part("bill", poly([(14, 46), (42, 46), (38, 69), (18, 69)]), 7)
    return s, (28, 69)


def table():
    s = Art(96, 64)
    s.part("wood", both(box(16, 28, 23, 60), box(73, 28, 80, 60)), 4)
    s.part("wood", ell(48, 25, 44, 17), 9)
    s.part("trim", ell(36, 21, 11, 5), 4)
    s.part("bill", both(ell(33, 18, 4, 3), ell(39, 18, 4, 3)), 3)
    s.part("teal", both(box(58, 13, 69, 25), ell(63, 25, 6, 2.5)), 4)
    return s, (48, 60)


def paint():
    s = Art(66, 78)
    s.part("wood", both(poly([(30, 4), (35, 4), (54, 73), (48, 73)]), poly([(30, 4), (35, 4), (17, 73), (11, 73)])), 4)
    s.part("trim", box(9, 13, 57, 50), 5)
    for i, r in enumerate(("berry", "teal", "coat", "tube")):
        s.part(r, ell(20 + (i % 2) * 25, 24 + (i // 2) * 15, 8, 5.5), 5)
    s.part("wood", box(6, 49, 60, 54), 3)
    return s, (33, 73)


def workbench():  # Pip
    s = Art(110, 86)
    s.part("wood", both(box(8, 46, 17, 82), box(93, 46, 102, 82)), 4)
    s.part("wood", box(4, 38, 106, 50), 5)
    s.part("tube", both(ell(30, 28, 10, 10), box(30, 19, 58, 37)), 8)
    s.part("tube", poly([(56, 20), (72, 13), (72, 43), (56, 36)]), 8)
    s.part("trim", ell(72, 28, 4, 15), 4)
    s.part("gold", ell(90, 28, 9, 9), 5)
    s.part("dark", ell(90, 28, 3.5, 3.5), 3)
    s.part("red", box(24, 60, 52, 80), 6)
    s.part("glass", box(62, 64, 84, 80), 6)
    return s, (55, 82)


def stove():  # Mochi
    s = Art(100, 96)
    s.part("teal", box(8, 42, 92, 92), 9)
    s.part("dark", box(22, 58, 78, 84), 5)
    s.part("bill", both(ell(38, 78, 8, 6), ell(50, 74, 9, 10), ell(62, 78, 8, 6)), 6, False)
    s.part("steel", box(4, 36, 96, 45), 4)
    for y in (30, 19):
        s.part("wood", box(24, y - 9, 76, y + 4), 6)
        s.part("gold", box(23, y - 10, 77, y - 6), 3)
    s.part("cream", both(ell(38, 8, 9, 6), ell(60, 8, 9, 6)), 6)
    return s, (50, 92)


def dummy():  # Boulder
    s = Art(80, 96)
    s.part("wood", both(box(36, 50, 44, 90), box(20, 86, 60, 92), box(6, 40, 74, 47)), 4)
    s.part("coat", both(ell(40, 50, 18, 22)), 12)
    s.part("coat", ell(40, 18, 14, 14), 10)
    s.part("red", box(22, 32, 58, 38), 4)
    s.part("trim", ell(40, 53, 11, 12), 5)
    s.part("red", ell(40, 53, 6, 6.5), 4)
    s.dots(OUT, [(x + i, 16 + j) for x in (34, 44) for i in (0, 1, 2) for j in (0, 1, 2) if i == j or i + j == 2])
    return s, (40, 92)


def clock():  # Tock
    s = Art(60, 124)
    s.part("wood", both(box(8, 24, 52, 118), ell(30, 25, 22, 17)), 8)
    s.part("wood", box(4, 110, 56, 120), 4)
    s.part("gold", ell(30, 34, 17, 17), 6)
    s.part("trim", ell(30, 34, 13, 13), 20, False)
    s.dots(OUT, [(30, y) for y in range(25, 35)] + [(x, 34) for x in range(30, 38)])
    s.part("dark", box(18, 58, 42, 104), 4)
    s.part("gold", both(box(29, 58, 31, 84), ell(30, 87, 7, 7)), 5)
    return s, (30, 120)


# ---------- modern furniture ----------
def food(kind):  # what comes out of the kitchen
    s = Art(26, 24)
    if kind not in ("juice", "tea"):
        s.part("trim", ell(13, 17, 12, 5), 3)
    if kind == "cookies":
        for x, y in ((8, 14), (17, 14), (12, 9)):
            s.part("wood", ell(x, y, 5, 4), 3)
            s.dots(OUT, [(x - 2, y - 1), (x + 1, y), (x + 2, y - 2)])
    if kind == "pizza":
        s.part("coat", poly([(3, 9), (23, 9), (13, 20)]), 4)
        s.part("wood", poly([(2, 7), (24, 7), (24, 10), (2, 10)]), 2)
        s.part("red", both(ell(9, 12, 2, 1.800), ell(16, 12, 2, 1.800), ell(13, 16, 1.600, 1.500)), 2, False)
    if kind == "cake":
        s.part("berry", box(5, 9, 21, 18), 4)
        s.part("trim", both(box(5, 7, 21, 11), ell(8, 11, 2.500, 2.500), ell(13, 11, 2.500, 3), ell(18, 11, 2.500, 2.500)), 3)
        s.part("red", ell(13, 5, 3, 3), 2)
    if kind == "dumplings":
        for x, y in ((7, 14), (19, 14), (13, 10)):
            s.part("cream", both(ell(x, y, 5.500, 4.200), ell(x, y - 4, 1.600, 1.600)), 4)
    if kind == "noodles":
        s.part("red", both(poly([(3, 11), (23, 11), (19, 21), (7, 21)])), 5)
        s.part("coat", ell(13, 10, 9, 3.500), 2)
        s.part("wood", both(poly([(15, 1), (17, 2), (14, 11), (12, 11)]), poly([(20, 2), (21, 3), (16, 11), (15, 10)])), 1)
    if kind == "burnt":
        s.part("dark", both(ell(9, 13, 6, 5), ell(16, 12, 6, 5)), 4)
    if kind == "juice":
        s.part("bill", poly([(7, 7), (19, 7), (17, 21), (9, 21)]), 4)
        s.part("teal", box(14, 1, 16, 9), 1)
    if kind == "tea":
        s.part("trim", both(poly([(5, 9), (19, 9), (17, 20), (7, 20)]), ell(20, 13, 3.500, 3.500)), 4)
        s.part("wood", ell(12, 9, 6, 2), 1)
    return s, (13, 21)


def tv(on=False):
    s = Art(130, 92)
    s.part("wood", box(4, 62, 126, 88), 6)
    s.part("trim", both(box(10, 67, 60, 83), box(70, 67, 120, 83)), 3)
    s.dots(OUT, [(x, 75) for x in (54, 55, 74, 75)])
    s.part("dark", both(box(55, 54, 75, 63), box(16, 4, 114, 57)), 5)
    s.part("glass" if on else "navy", box(21, 9, 109, 52), 8, False)
    if on:
        s.part("leaf", poly([(21, 52), (21, 40), (48, 30), (76, 42), (109, 33), (109, 52)]), 6, False)
        s.part("gold", ell(90, 20, 6, 6), 4, False)
        s.part("coat", both(ell(56, 34, 7, 6), ell(62, 27, 5, 5)), 4)
        s.part("bill", ell(68, 28, 4, 2), 2, False)
    return s, (65, 88)


def sofa(ramp):  # seen from behind, facing the TV
    s = Art(130, 66)
    s.part(ramp, both(box(12, 12, 118, 36), ell(38, 14, 25, 8), ell(92, 14, 25, 8)), 8)
    s.part(ramp, both(box(4, 20, 22, 58), ell(13, 20, 9, 7), box(108, 20, 126, 58), ell(117, 20, 9, 7)), 7)
    s.part(ramp, box(14, 28, 116, 58), 7)
    s.dots(RAMP[ramp][0], [(65, y) for y in range(32, 55)])
    s.part("wood", both(box(10, 57, 17, 63), box(113, 57, 120, 63)), 3)
    return s, (65, 61)


def coffee_table():
    s = Art(90, 44)
    s.part("steel", both(box(12, 20, 16, 40), box(74, 20, 78, 40)), 3)
    s.part("glass", ell(45, 18, 41, 13), 6)
    s.part("red", box(24, 12, 42, 20), 3)
    s.part("trim", ell(58, 16, 7, 4), 3)
    return s, (45, 39)


def fridge():
    s = Art(56, 100)
    s.part("steel", box(5, 4, 51, 96), 9)
    rows(s, OUT, 6, 51, [38])
    s.part("dark", both(box(10, 24, 13, 34), box(10, 44, 13, 62)), 2)
    for x, y, r in ((30, 14, "red"), (39, 20, "gold"), (34, 52, "teal")):
        s.part(r, box(x, y, x + 6, y + 6), 2)
    s.part("trim", box(24, 60, 41, 76), 2)
    s.dots((255, 94, 120), [(32 + a, 66 + b) for a, b in ((-2, 0), (2, 0), (-1, 1), (0, 1), (1, 1), (0, 2), (-1, 0), (1, 0))])
    return s, (28, 96)


def counter():
    s = Art(100, 70)
    s.part("teal", box(5, 28, 95, 66), 6)
    for x in (8, 38, 68):
        s.part("teal", box(x, 33, x + 25, 61), 4)
        s.part("gold", box(x + 10, 37, x + 16, 39), 2)
    s.part("trim", box(2, 16, 98, 30), 5)
    s.part("steel", ell(34, 22, 17, 5), 4)
    s.part("steel", both(box(32, 6, 35, 18), box(32, 5, 43, 8), box(40, 6, 43, 13)), 2)
    s.part("wood", box(62, 18, 86, 25), 3)
    s.part("red", ell(70, 17, 4, 4), 3)
    s.part("leaf", ell(79, 17, 4, 3.5), 3)
    return s, (50, 66)


def oven():
    s = Art(54, 74)
    s.part("steel", box(4, 22, 50, 70), 7)
    s.part("dark", box(10, 41, 44, 63), 5)
    s.part("bill", box(15, 50, 39, 58), 5, False)
    s.part("dark", box(3, 17, 51, 27), 4)
    for x in (12, 21, 33, 42):
        s.part("red", ell(x, 33, 2.6, 2.6), 2)
    s.part("steel", both(box(12, 6, 36, 20), box(35, 9, 47, 12)), 6)
    s.part("trim", ell(24, 6, 12, 3), 3)
    return s, (27, 70)


def chair():
    s = Art(36, 58)
    s.part("wood", both(box(6, 34, 10, 54), box(26, 34, 30, 54)), 3)
    s.part("teal", both(box(6, 8, 30, 32), ell(18, 9, 12, 5)), 6)
    s.part("teal", box(4, 30, 32, 40), 5)
    return s, (18, 54)


def toilet():
    s = Art(44, 66)
    s.part("trim", box(8, 6, 36, 28), 6)
    s.part("steel", box(19, 9, 25, 12), 2)
    s.part("trim", poly([(12, 40), (32, 40), (30, 61), (14, 61)]), 5)
    s.part("trim", ell(22, 38, 15, 11), 6)
    s.part("glass", ell(22, 37, 9, 6), 4)
    return s, (22, 61)


def basin():
    s = Art(56, 96)
    s.part("gold", ell(28, 22, 18, 19), 6)
    s.part("glass", ell(28, 22, 14, 15), 9)
    s.part("teal", box(8, 60, 48, 92), 6)
    s.part("gold", both(box(23, 74, 26, 78), box(30, 74, 33, 78)), 2)
    s.part("trim", both(ell(28, 57, 24, 9)), 6)
    s.part("glass", ell(28, 55, 15, 4.5), 4)
    s.part("steel", both(box(26, 42, 30, 54), box(26, 42, 36, 45)), 2)
    return s, (28, 92)


def bathtub():
    s = Art(90, 70)
    s.part("steel", both(box(74, 8, 77, 34), box(64, 8, 77, 11), ell(64, 14, 6, 3)), 2)
    s.part("trim", both(box(6, 34, 84, 56), ell(16, 54, 11, 11), ell(74, 54, 11, 11), box(16, 50, 74, 65)), 9)
    s.part("trim", ell(45, 34, 42, 12), 6)
    s.part("glass", ell(45, 34, 35, 8), 6)
    for x, y, q in ((24, 32, 6), (34, 29, 7), (45, 31, 6), (30, 36, 5)):
        s.part("trim", ell(x, y, q, q * 0.8), 4, False)
    s.part("coat", both(ell(60, 31, 6, 4), ell(63, 26, 4, 4)), 3)
    s.part("bill", ell(68, 27, 2.6, 1.6), 2, False)
    return s, (45, 65)


def washer():
    s = Art(50, 64)
    s.part("trim", box(4, 6, 46, 60), 7)
    s.part("steel", box(7, 10, 43, 20), 3)
    s.part("red", ell(14, 15, 3, 3), 2)
    s.part("teal", box(24, 12, 39, 17), 2)
    s.part("steel", ell(25, 39, 15, 15), 5)
    s.part("glass", ell(25, 39, 11, 11), 7)
    s.part("berry", ell(22, 44, 6, 4), 3, False)
    return s, (25, 60)


def wardrobe():
    s = Art(66, 100)
    s.part("wood", both(box(5, 8, 61, 92), box(2, 4, 64, 12)), 7)
    s.part("wood", box(9, 16, 32, 86), 5)
    s.part("wood", box(34, 16, 57, 86), 5)
    s.part("glass", box(38, 21, 53, 72), 6)
    s.part("gold", both(ell(29, 52, 2, 4), ell(36, 52, 2, 4)), 2)
    s.part("wood", both(box(8, 90, 16, 96), box(50, 90, 58, 96)), 3)
    return s, (33, 96)


def nightstand():
    s = Art(38, 56)
    s.part("wood", box(4, 24, 34, 52), 5)
    s.part("gold", both(box(16, 31, 22, 34), box(16, 42, 22, 45)), 2)
    s.part("red", both(ell(19, 15, 8, 8), ell(13, 7, 3, 3), ell(25, 7, 3, 3)), 5)
    s.part("trim", ell(19, 15, 5.5, 5.5), 6, False)
    s.dots(OUT, [(19, 12), (19, 13), (19, 14), (19, 15), (20, 15), (21, 15)])
    return s, (19, 52)


def desk(ramp):
    s = Art(82, 84)
    s.part("trim", both(box(6, 44, 12, 80), box(70, 44, 76, 80)), 3)
    s.part("trim", box(50, 48, 74, 72), 4)
    s.part("dark", both(box(12, 6, 58, 36), box(30, 34, 40, 42)), 4)
    s.part("tube", box(16, 10, 54, 32), 6, False)
    for y, x1, c in ((14, 36, "teal"), (19, 46, "coat"), (24, 30, "berry")):
        s.dots(RAMP[c][3], [(x, y + j) for x in range(20, x1) for j in (0, 1)])
    s.part("wood", box(3, 40, 79, 49), 5)
    s.part("trim", box(20, 41, 48, 45), 2)
    s.part(ramp, both(ell(68, 35, 5, 6)), 4)
    s.part(ramp, both(box(26, 54, 46, 68), ell(36, 54, 10, 4)), 5)
    s.part("steel", box(34, 68, 38, 80), 2)
    return s, (41, 80)


def arcade(ramp):
    s = Art(58, 110)
    s.part(ramp, poly([(6, 6), (52, 6), (52, 56), (55, 66), (55, 106), (3, 106), (3, 66), (6, 56)]), 8)
    s.part("gold", box(8, 9, 50, 21), 4)
    s.dots(OUT, [(x + i, 13 + j) for x in (16, 26, 36) for i, j in ((0, 0), (4, 0), (1, 1), (2, 1), (3, 1), (0, 2), (4, 2), (1, 3), (3, 3))])
    s.part("dark", box(10, 25, 48, 54), 5)
    for i, (x, y) in enumerate(((16, 30), (24, 30), (32, 30), (40, 30), (20, 36), (28, 36), (36, 36))):
        s.dots(RAMP[("berry", "teal", "coat")[i % 3]][3], [(x + a, y + b) for a in range(3) for b in range(3)])
    s.dots(WHITE, [(28 + a, 48 + b) for a, b in ((0, 0), (-1, 1), (0, 1), (1, 1), (-2, 2), (-1, 2), (0, 2), (1, 2), (2, 2))])
    s.part("trim", poly([(8, 57), (50, 57), (54, 68), (4, 68)]), 4)
    s.part("dark", box(17, 53, 20, 63), 2)
    s.part("red", ell(18, 53, 4, 4), 3)
    for x, r in ((32, "teal"), (40, "gold")):
        s.part(r, ell(x, 62, 3, 2.4), 2)
    s.part("dark", box(20, 78, 38, 96), 4)
    s.part("gold", both(box(24, 83, 26, 89), box(32, 83, 34, 89)), 2)
    return s, (29, 106)


def speaker():
    s = Art(36, 84)
    s.part("dark", box(4, 4, 32, 80), 5)
    for y, q in ((18, 7), (37, 9), (61, 11)):
        s.part("steel", ell(18, y, q, q), 4)
        s.part("tube", ell(18, y, q - 3, q - 3), 4)
    return s, (18, 80)


def beanbag(ramp):
    s = Art(62, 52)
    s.part(ramp, both(ell(31, 33, 26, 14), poly([(8, 28), (18, 10), (31, 5), (44, 10), (54, 28)])), 14)
    s.part(ramp, ell(31, 31, 18, 8), 6)
    return s, (31, 48)


def big_tree():  # Christmas centrepiece, stands where the fountain is
    s = Art(150, 200)
    s.part("wood", box(66, 160, 84, 186), 5)
    for y, w, h in ((168, 58, 58), (132, 47, 52), (98, 35, 46), (66, 22, 38)):
        s.part("leaf", poly([(75, y - h), (75 + w, y - 4), (75 + w * 0.6, y + 3), (75 + w * 0.3, y - 1), (75, y + 5), (75 - w * 0.3, y - 1), (75 - w * 0.6, y + 3), (75 - w, y - 4)]), 14)
    for i, (x, y) in enumerate(((75, 52), (64, 62), (88, 64), (54, 90), (74, 84), (96, 92), (44, 124), (66, 118), (88, 124), (108, 126), (34, 158), (56, 152), (80, 156), (102, 152), (120, 160))):
        s.part(("red", "gold", "teal", "berry")[i % 4], ell(x, y, 4, 4), 3)
    s.part("gold", poly([(75 + (15 if i % 2 == 0 else 6.5) * math.sin(i * math.pi / 5), 24 - (15 if i % 2 == 0 else 6.5) * math.cos(i * math.pi / 5)) for i in range(10)]), 5)
    for x, y, w, a, b in ((22, 192, 26, "red", "gold"), (54, 196, 20, "teal", "trim"), (100, 194, 28, "tube", "gold"), (128, 188, 18, "berry", "trim")):
        s.part(a, box(x - w / 2, y - w * 0.8, x + w / 2, y), 5)
        s.part(b, box(x - 2, y - w * 0.8, x + 2, y), 3, False)
        s.part(b, both(ell(x - 4, y - w * 0.8 - 2, 4, 3), ell(x + 4, y - w * 0.8 - 2, 4, 3)), 2)
    return s, (75, 196)


def small_tree():  # indoors, stands where the plant is
    s = Art(56, 90)
    s.part("red", poly([(18, 72), (38, 72), (35, 86), (21, 86)]), 5)
    for y, w, h in ((72, 24, 30), (54, 18, 26), (37, 12, 22)):
        s.part("leaf", poly([(28, y - h), (28 + w, y), (28, y + 4), (28 - w, y)]), 9)
    for i, (x, y) in enumerate(((28, 30), (20, 48), (34, 50), (14, 66), (28, 64), (42, 67))):
        s.part(("gold", "red", "teal")[i % 3], ell(x, y, 3, 3), 2)
    s.part("gold", ell(28, 13, 5, 5), 3)
    return s, (28, 86)


LIGHTS = {"home_pip": (22, 218, 152, 8), "home_mochi": (22, 218, 142, 8), "home_boulder": (16, 224, 129, 8), "home_tock": (22, 218, 141, 7)}
SNOWY = (*draw_more.SNOWY, "derbyhouse", "exchange", "billboard", "farmhouse", "silo", "farmmarket", "haybale", "farmsign", "farmtruck", "shadeshop", "boutique", "petshop", "carshop", "parasol", "flowerbox", "haunted", "carousel", "duckstall", "minehouse", "home_pip", "home_mochi", "home_boulder", "home_tock", "tree", "bush", "lamp_post", "bench", "centre", "tackle", "shop", "barrel", "zoosign", "zoocart", "zooboard", "topiary", "acacia", "priderock", "bambooclump", "igloo", *(f"mailbox_{h}" for h in ("pip", "mochi", "boulder", "tock")))


def decorate(s, name):
    """Snow on everything facing up, plus lights and a wreath on each home."""
    if name in LIGHTS:
        x0, x1, y, sag = LIGHTS[name]
        n = (x1 - x0) // 14
        for i in range(n + 1):
            x = x0 + i * 14
            if abs(x - 120) < 17:
                continue
            yy = y + sag * abs(math.sin(i * math.pi / 3.5)) * 0.6
            s.part(("red", "gold", "teal", "berry")[i % 4], ell(x, yy, 3, 3.6), 2)
        s.part("leaf", ell(120, 183, 9, 9), 4)
        s.part("trim", ell(120, 183, 4, 4), 3)
        s.part("red", both(ell(116, 191, 4, 3), ell(124, 191, 4, 3)), 2)
    if name in SNOWY:
        solid = s.px[..., 3] > 0
        deep = 16 if name in LIGHTS else 11 if name in ("tree", "centre") else 5
        for x in range(s.w):
            column = np.flatnonzero(solid[:, x])
            if not len(column):
                continue
            thick = int(deep + 3 * math.sin(x / 3.1) + 2 * math.sin(x / 7.3 + 1))
            top = column[0]
            limit = min(top + thick, column[-1])
            if name in LIGHTS and top > 165:
                continue
            for y in range(top, limit):
                if solid[y, x]:
                    s.px[y, x] = (*((250, 253, 255) if y < limit - 3 else (190, 214, 240)), 255)


# ---------- pets, two steps each, looking right ----------
def pet(what):
    kind, step = what[:-1], int(what[-1])
    s = Art(48, 44)
    a, b = (2, 0) if step else (0, 2)  # which feet are up
    eye = lambda x, y: s.dots(OUT, [(x + i, y + j) for i in range(2) for j in range(3)]) or s.dots(WHITE, [(x, y)])
    feet = lambda ramp, *xs: [s.part(ramp, ell(x, 38 - (a if i % 2 else b), 3.5, 3.5), 2) for i, x in enumerate(xs)]
    if kind == "puppy":
        s.part("wood", poly([(9, 27), (3, 17 + a), (6, 16 + a), (14, 25)]), 2)
        feet("wood", 14, 20, 27, 33)
        s.part("wood", ell(22, 30, 13, 8), 6)
        s.part("cream", ell(25, 34, 8, 4), 2, False)
        s.part("wood", ell(33, 19, 11, 10), 6)
        s.part("cream", ell(38, 23, 6, 5), 3, False)
        s.part("boot", box(24, 27, 38, 30), 2)
        s.part("dark", ell(25, 19, 4, 8), 3)
        s.dots(OUT, [(x, y) for x in (41, 42, 43) for y in (20, 21)])
        eye(35, 16)
    if kind == "kitten":
        s.part("stone", poly([(9, 30), (3, 18), (5, 10 + a), (9, 11 + a), (8, 18), (14, 27)]), 2)
        feet("stone", 14, 20, 27, 33)
        s.part("stone", ell(22, 30, 13, 8), 6)
        s.part("stone", both(poly([(24, 13), (25, 3), (32, 10)]), poly([(35, 10), (42, 3), (43, 13)])), 3)
        s.part("stone", ell(33, 19, 11, 9), 6)
        s.part("trim", both(ell(36, 24, 6, 3.500), ell(24, 34, 7, 3)), 2, False)
        s.dots(RAMP["stone"][0], [(16, 24), (16, 25), (20, 23), (20, 24), (24, 23), (24, 24), (33, 11), (33, 12), (36, 11), (36, 12)])
        s.dots(RAMP["red"][2], [(38, 22), (39, 22)])
        eye(30, 17)
        eye(39, 17)
    if kind == "bunny":
        up = 3 if step else 0
        s.part("trim", ell(9, 31 - up, 5, 5), 3)
        s.part("trim", ell(16, 37 - up, 6, 3.500), 2)
        s.part("trim", ell(29, 37 - up, 4, 3.500), 2)
        s.part("trim", ell(20, 30 - up, 12, 8), 6)
        s.part("trim", both(ell(27, 8 - up / 2, 3.500, 9), ell(34, 8 - up / 2, 3.500, 9)), 3)
        s.part("berry", both(ell(27, 9 - up / 2, 1.500, 6), ell(34, 9 - up / 2, 1.500, 6)), 1, False)
        s.part("trim", ell(31, 22 - up, 10, 9), 6)
        s.dots(RAMP["berry"][2], [(40, 22 - up), (41, 22 - up), (36, 26 - up), (37, 26 - up)])
        eye(35, 19 - up)
    if kind == "turtle":
        s.part("leaf", poly([(6, 33), (2, 36), (10, 36)]), 2)
        feet("leaf", 13, 29)
        s.part("leaf", both(ell(37, 26, 7, 7), box(28, 29, 38, 34)), 4)
        s.part("teal", both(ell(20, 28, 15, 12)), 7)
        s.part("coat", box(5, 33, 35, 36), 2)
        s.part("leaf", both(ell(14, 26, 3.500, 3.500), ell(22, 22, 3.500, 3), ell(28, 28, 3, 3)), 1, False)
        eye(39, 23)
    if kind == "jelly":
        up = 2 if step else 0
        for i, x in enumerate((15, 21, 27, 33)):
            s.part("tube", poly([(x - 2, 24 - up), (x + 2, 24 - up), (x + (2 if (i + step) % 2 else -2), 38 - up)]), 1)
        s.part("tube", both(ell(24, 18 - up, 14, 13), box(10, 18 - up, 38, 25 - up)), 8)
        star = [(20 + (5 if i % 2 == 0 else 2.200) * math.sin(i * math.pi / 5), 12 - up - (5 if i % 2 == 0 else 2.200) * math.cos(i * math.pi / 5)) for i in range(10)]
        s.part("gold", poly(star), 2, False)
        s.dots(RAMP["berry"][3], [(22, 23 - up), (23, 23 - up), (36, 23 - up), (37, 23 - up)])
        eye(26, 19 - up)
        eye(34, 19 - up)
    if kind == "dragon":
        tip = 2 if step else 16
        s.part("red", poly([(12, 32), (3, 27), (1, 20), (5, 21), (7, 25), (15, 27)]), 2)
        s.part("coat", poly([(19, 24), (6, tip), (16, tip + (3 if step else -2)), (25, 22)]), 3)
        feet("red", 17, 28)
        s.part("red", ell(22, 29, 11, 8), 6)
        s.part("coat", ell(26, 32, 6, 4), 2, False)
        s.part("gold", both(poly([(26, 11), (24, 3), (30, 9)]), poly([(34, 9), (37, 2), (38, 10)])), 2)
        s.part("red", both(ell(32, 18, 10, 9), ell(39, 21, 6, 5)), 6)
        s.dots(OUT, [(42, 19), (42, 20)])
        eye(33, 15)
    return s, (24, 41)


# ---------- vehicles: s from the side looking right, f from the front, b from the back ----------
def ride(what):
    kind, view = what[:-1], what[-1]
    s = Art(124, 84)
    side, back = view == "s", view == "b"
    X, G = 62, 78  # the middle and the ground

    def wheel(x, r, y=None):
        y = G - r if y is None else y
        s.part("dark", ell(x, y, r, r), 4)
        s.part("steel", ell(x, y, r * 0.52, r * 0.52), 2)
        s.dots(RAMP["steel"][0], [(round(x), round(y))])

    def tyres(half, r, wide=8):  # seen from the front or back
        for x in (X - half, X + half):
            s.part("dark", both(box(x - wide / 2, G - 2 * r + 2, x + wide / 2, G - 2), ell(x, G - 2 * r + 2, wide / 2, 2), ell(x, G - 2, wide / 2, 2)), 3)

    def lights(half, y, r=4):
        s.part("red" if back else "gold", both(ell(X - half, y, r, r), ell(X + half, y, r, r)), 2)

    if kind == "scooter":
        if side:
            s.part("berry", poly([(38, 70), (80, 70), (80, 75), (38, 75)]), 3)
            s.part("steel", poly([(80, 72), (84, 72), (90, 34), (86, 34)]), 2)
            s.part("dark", box(80, 32, 92, 37), 2)
            s.part("berry", ell(86, 64, 6, 7), 3)
            s.part("gold", ell(91, 42, 3.500, 3.500), 2)
            wheel(40, 6)
            wheel(85, 6)
        else:
            tall = 34
            s.part("dark", both(ell(X, G - 4, 3.500, 4), box(X - 3.500, G - 12, X + 3.500, G - 4)), 2)
            s.part("berry", both(ell(X, G - 14, 8, 7)), 4)
            s.part("steel", box(X - 2, tall, X + 2, G - 18), 2)
            s.part("dark", box(X - 19, tall - 2, X + 19, tall + 3), 2)
            s.part("red" if back else "gold", ell(X, G - 14 if back else tall + 7, 4, 4), 2)
    if kind == "kart":
        if side:
            s.part("dark", both(box(14, 44, 32, 49), box(20, 48, 26, 62)), 2)
            s.part("red", poly([(18, 58), (46, 57), (78, 57), (108, 64), (110, 71), (18, 71)]), 6)
            s.part("trim", poly([(80, 60), (106, 66), (106, 69), (74, 69)]), 2, False)
            s.part("trim", ell(50, 65, 6, 5.500), 2)
            s.dots(OUT, [(50, y) for y in range(62, 69)] + [(49, 63)])
            s.part("dark", poly([(82, 58), (76, 48), (79, 47), (86, 58)]), 1)
            wheel(32, 10)
            wheel(94, 9)
        else:
            if back:
                s.part("dark", box(X - 26, 42, X + 26, 48), 2)
            tyres(27, 10, 11)
            s.part("red", poly([(X - 18, 57), (X + 18, 57), (X + 21, 72), (X - 21, 72)]), 6)
            s.part("trim", ell(X, 64, 7, 5), 2)
            s.dots(OUT, [(X, y) for y in range(61, 67)] + [(X - 1, 62)])
            lights(15, 69, 2.500)
    if kind == "bubble":
        if side:
            s.part("teal", both(ell(32, 62, 22, 13), ell(90, 63, 23, 11), box(28, 52, 92, 74)), 8)
            s.part("trim", both(box(12, 66, 112, 69)), 1, False)
            s.part("glass", poly([(82, 52), (74, 32), (79, 31), (92, 53)]), 3)
            s.part("dark", box(34, 50, 82, 54), 2)
            s.part("teal", poly([(46, 55), (72, 55), (70, 65), (48, 65)]), 2)
            s.part("steel", box(63, 57, 69, 59), 1)
            s.part("gold", ell(109, 61, 4, 5), 2)
            s.part("red", ell(14, 61, 3, 4), 2)
            wheel(33, 10)
            wheel(92, 10)
        else:
            tyres(25, 9, 9)
            s.part("teal", both(ell(X, 60, 28, 12), box(X - 28, 60, X + 28, 72)), 8)
            if not back:
                s.part("glass", poly([(X - 23, 53), (X - 19, 45), (X + 19, 45), (X + 23, 53)]), 3)
            s.part("trim", box(X - 27, 67, X + 27, 70), 1, False)
            lights(20, 62, 5)
            s.part("trim" if back else "dark", box(X - 9, 61, X + 9, 66), 2)
    if kind == "duck":
        if side:
            s.part("gold", poly([(14, 54), (6, 42), (24, 50)]), 3)
            s.part("gold", both(ell(34, 61, 25, 14), box(30, 50, 90, 74), ell(88, 62, 20, 13)), 8)
            s.part("coat", ell(50, 62, 15, 8), 4)
            s.part("bill", both(ell(114, 42, 8, 4)), 3)
            s.part("gold", both(ell(98, 40, 13, 13), box(88, 44, 104, 62)), 7)
            s.dots(OUT, [(x, y) for x in (101, 102, 103) for y in (35, 36, 37, 38)])
            s.dots(WHITE, [(101, 35)])
            s.part("dark", box(36, 48, 78, 52), 2)
            wheel(34, 9)
            wheel(90, 9)
        else:
            tyres(24, 8, 9)
            s.part("gold", both(ell(X, 60, 29, 14), box(X - 27, 60, X + 27, 72)), 8)
            if back:
                s.part("gold", poly([(X - 9, 60), (X, 44), (X + 9, 60)]), 4)
                lights(21, 65, 3)
            else:
                s.part("gold", ell(X, 58, 15, 13), 6)
                s.part("bill", ell(X, 63, 9, 4), 3)
                for x in (X - 9, X + 7):
                    s.dots(OUT, [(x + i, y) for i in range(3) for y in range(53, 57)])
                    s.dots(WHITE, [(x, 53)])
    if kind == "truck":
        if side:
            s.part("steel", box(26, 54, 98, 60), 2)
            s.part("navy", poly([(10, 38), (76, 38), (82, 40), (108, 43), (112, 56), (10, 56)]), 7)
            s.part("coat", poly([(108, 48), (84, 44), (90, 49), (66, 46), (74, 51), (50, 50), (70, 54), (110, 54)]), 2, False)
            s.part("glass", poly([(76, 39), (70, 22), (75, 21), (85, 41)]), 3)
            s.part("dark", box(34, 36, 76, 40), 2)
            s.part("steel", both(box(16, 18, 20, 40), ell(18, 18, 3, 2)), 2)
            s.part("gold", ell(109, 49, 3.500, 4), 2)
            wheel(32, 15)
            wheel(92, 15)
        else:
            tyres(28, 15, 15)
            s.part("steel", box(X - 22, 58, X + 22, 63), 2)
            s.part("navy", both(box(X - 28, 40, X + 28, 58), ell(X, 41, 27, 4)), 7)
            if not back:
                s.part("glass", poly([(X - 23, 40), (X - 20, 33), (X + 20, 33), (X + 23, 40)]), 2)
                s.part("steel", box(X - 11, 46, X + 11, 55), 2)
                s.dots(OUT, [(x, y) for x in range(X - 8, X + 9, 4) for y in range(48, 54)])
            else:
                s.part("trim", box(X - 9, 48, X + 9, 54), 2)
            lights(20, 49, 5)
    if kind == "saucer":
        s.part("tube", ell(X, 66, 20, 7), 3)
        s.part("steel", ell(X, 57, 44, 11), 7)
        s.part("teal", ell(X, 52, 28, 6), 4)
        for i, x in enumerate((-34, -20, 0, 20, 34)):
            s.part(("gold", "berry")[i % 2], ell(X + x, 58 + (6 if abs(x) < 5 else 4 if abs(x) < 25 else 1), 3, 2.500), 1)
    return s, (X, G)


def boss(pose):  # King Pinch, a very big crab with a sandcastle for a crown
    s = Art(190, 150)
    lift = {"0": 0, "1": 3, "2": -26}[pose]
    G = 138
    for side in (-1, 1):
        for i in range(3):
            x = 95 + side * (34 + i * 13)
            s.part("red", poly([(x - 4, 104), (x + 4, 104), (x + side * (9 + i * 2) + 3, G - i * 4 - (lift > 0) * (i % 2) * 3), (x + side * (9 + i * 2) - 4, G - i * 4)]), 2)
        ax, ay = 95 + side * 66, 78 + lift
        s.part("red", both(*[ell(95 + side * (42 + k * 4), 92 + (ay + 8 - 92) * k / 6, 6, 6) for k in range(7)]), 3)
        s.part("red", ell(ax, ay, 21, 19), 7)
        s.part("dark", poly([(ax - side * 2, ay - 22), (ax + side * 14, ay - 24), (ax + side * 2, ay - 2)]), 1, False)  # the open claw
        s.part("trim", ell(ax - side * 7, ay - 6, 4, 3), 1, False)
    s.part("red", both(ell(95, 98, 52, 33)), 10)
    s.part("bill", ell(95, 112, 34, 15), 5, False)
    s.part("coat", both(box(66, 44, 124, 70), box(60, 34, 74, 70), box(116, 34, 130, 70), box(86, 26, 104, 60)), 5)
    for x0, x1, y in ((60, 74, 34), (116, 130, 34), (86, 104, 26)):
        for x in range(x0, x1 - 2, 6):
            s.part("coat", box(x, y - 5, x + 4, y + 1), 1)
    s.part("dark", both(box(90, 50, 100, 66), ell(95, 50, 5, 5)), 1, False)
    s.part("steel", box(94, 8, 96, 26), 1)
    s.part("berry", poly([(96, 8), (112, 13), (96, 18)]), 2)
    for side in (-1, 1):  # eyes
        s.part("trim", ell(95 + side * 15, 86, 10, 11), 3)
        s.part("dark", ell(95 + side * 13, 88, 5, 6), 1, False)
        s.dots(WHITE, [(95 + side * 13 - 2 + i, 85 + j) for i in range(2) for j in range(2)])
        s.part("red", poly([(95 + side * 4, 80), (95 + side * 26, 71), (95 + side * 26, 76), (95 + side * 5, 85)]), 1)
    s.part("dark", both(ell(95, 108, 11, 5)), 1)
    s.part("trim", both(box(87, 104, 91, 108), box(99, 104, 103, 108)), 1, False)
    return s, (95, G)


# ---------- more furniture for the shop ----------
def rug(ramp):
    s = Art(120, 66)
    s.part(ramp, ell(60, 33, 54, 27), 3)
    s.part("trim", ell(60, 33, 45, 21), 2, False)
    s.part(ramp, ell(60, 33, 38, 17), 2, False)
    for i in range(8):
        a = i * math.pi / 4
        s.part("trim", ell(60 + 25 * math.cos(a), 33 + 11 * math.sin(a), 4, 2.500), 1, False)
    s.part("trim", ell(60, 33, 9, 5), 1, False)
    return s, (60, 52)


def aquarium():
    s = Art(76, 78)
    s.part("wood", box(6, 48, 70, 72), 5)
    s.part("dark", box(37, 52, 39, 70), 1, False)
    s.part("glass", box(4, 14, 72, 50), 3)
    s.part("boot", box(7, 21, 69, 47), 5, False)
    s.part("coat", box(7, 42, 69, 47), 1, False)
    s.part("leaf", both(poly([(14, 43), (12, 28), (17, 34), (19, 25), (21, 43)]), poly([(56, 43), (54, 31), (59, 35), (61, 43)])), 2, False)
    s.part("bill", both(ell(34, 29, 6, 4), poly([(39, 29), (45, 25), (45, 33)])), 2)
    s.part("tube", both(ell(48, 38, 5, 3), poly([(52, 38), (57, 35), (57, 41)])), 2)
    s.dots(OUT, [(31, 28), (45, 37)])
    s.dots(WHITE, [(26, 24), (25, 21), (42, 32), (41, 28)])
    s.part("steel", box(3, 11, 73, 15), 2)
    return s, (38, 71)


def fireplace():
    s = Art(96, 88)
    s.part("stone", box(8, 18, 88, 82), 7)
    for y in range(26, 80, 11):
        s.dots(RAMP["stone"][0], [(x, y) for x in range(12, 85)])
        s.dots(RAMP["stone"][0], [(x, y + j) for x in range(18 + (y % 2) * 9, 84, 18) for j in range(11)])
    s.part("dark", both(box(28, 44, 68, 80), ell(48, 44, 20, 12)), 3)
    s.part("wood", box(4, 12, 92, 20), 3)
    s.part("wood", both(poly([(32, 78), (34, 73), (62, 76), (62, 80)]), poly([(64, 78), (62, 73), (34, 76), (34, 80)])), 2)
    s.part("gold", ell(20, 6, 4, 5), 2)
    s.part("berry", box(70, 4, 80, 12), 2)
    return s, (48, 81)


def piano():
    s = Art(94, 72)
    s.part("dark", box(8, 8, 86, 62), 6)
    s.part("dark", box(4, 34, 90, 44), 3)
    s.part("trim", box(9, 36, 85, 42), 2)
    s.dots(OUT, [(x, y) for x in range(13, 84, 5) for y in range(36, 40)])
    s.part("gold", both(box(10, 60, 16, 67), box(78, 60, 84, 67)), 1)
    s.part("trim", poly([(36, 14), (58, 14), (60, 30), (34, 30)]), 1)
    s.dots(OUT, [(x, y) for x in range(38, 57, 3) for y in (18, 22, 26)])
    s.part("gold", ell(20, 15, 3, 4), 2)
    return s, (47, 66)


def petbed():
    s = Art(56, 34)
    s.part("tube", ell(28, 19, 24, 12), 5)
    s.part("cream", ell(28, 18, 16, 7), 2)
    s.part("berry", both(ell(28, 27, 3, 2.500), ell(23, 24, 1.500, 1.500), ell(33, 24, 1.500, 1.500)), 1, False)
    return s, (28, 29)


def shop():
    s = Art(140, 118)
    s.part("cream", box(12, 46, 128, 108), 8)
    s.part("stone", box(10, 102, 130, 110), 3)
    for i in range(8):
        s.part("berry" if i % 2 else "trim", both(box(8 + i * 15.500, 36, 23.500 + i * 15.500, 54), ell(15.700 + i * 15.500, 54, 7.700, 6)), 4)
    s.part("navy", box(26, 8, 114, 38), 5)
    s.part("gold", ell(48, 25, 6, 5), 3)  # a paw
    s.part("gold", both(ell(41, 18, 2.500, 3), ell(48, 15, 2.500, 3), ell(55, 18, 2.500, 3)), 2)
    s.part("red", both(box(74, 21, 104, 29), box(80, 14, 97, 24)), 3)  # and a car
    s.part("glass", box(83, 16, 94, 21), 1, False)
    s.part("dark", both(ell(81, 30, 4, 4), ell(97, 30, 4, 4)), 2)
    s.part("glass", box(20, 64, 54, 92), 4)
    s.part("wood", box(18, 90, 56, 95), 2)
    s.part("wood", ell(32, 86, 6, 5), 3)  # a puppy in the window
    s.part("wood", ell(39, 80, 5, 5), 3)
    s.dots(OUT, [(40, 79), (40, 80), (43, 81)])
    s.part("dark", box(70, 62, 120, 106), 4)
    for y in range(66, 86, 6):
        s.part("steel", box(72, y, 118, y + 4), 2, False)
    s.part("teal", both(ell(95, 98, 17, 6), ell(95, 93, 10, 5)), 4)
    s.part("gold", both(ell(83, 98, 2.500, 2.500), ell(107, 98, 2.500, 2.500)), 1)
    return s, (70, 109)


def mob(what):
    kind, step = what[:-1], int(what[-1])
    s = Art(48, 48)
    k = 2 if step else 0  # squashed
    eye = lambda x, y: [s.part("trim", ell(x, y, 3.5, 4), 1), s.dots(OUT, [(x + i, y + j) for i in range(2) for j in range(-1, 3)])]
    if kind in ("goo", "gold"):
        ramp = "gold" if kind == "gold" else "teal"
        s.part(ramp, both(ell(24, 31 + k, 15 + k, 13 - k), box(9 - k, 32 + k, 39 + k, 41), ell(12 - k, 40, 5, 4), ell(36 + k, 40, 5, 4)), 7)
        if kind == "gold":
            s.part("gold", poly([(15, 20 + k), (13, 9 + k), (19, 14 + k), (24, 6 + k), (29, 14 + k), (35, 9 + k), (33, 20 + k)]), 3)
            s.part("red", ell(24, 16 + k, 2.5, 2.5), 1)
        else:
            s.part("leaf", both(poly([(24, 20 + k), (17, 8 + k), (26, 13 + k)]), poly([(24, 20 + k), (33, 10 + k), (27, 19 + k)])), 2)
        eye(21, 30 + k)
        eye(31, 30 + k)
        s.dots(OUT, [(25, 35 + k), (26, 36 + k), (27, 35 + k)])
        s.dots(WHITE, [(14, 27 + k), (15, 26 + k), (14, 28 + k)])
    if kind == "cap":
        s.part("boot", both(ell(18, 42 - k, 4, 3), ell(31, 40 + k, 4, 3)), 2)
        s.part("cream", both(ell(24, 32, 10, 10)), 5)
        s.part("red", both(ell(24, 20 + k, 19, 13 - k), box(7, 20 + k, 41, 24 + k)), 7)
        s.part("trim", both(ell(14, 17 + k, 4, 3), ell(27, 12 + k, 5, 3), ell(36, 20 + k, 3, 3)), 2, False)
        eye(21, 32)
        eye(30, 32)
        s.dots(OUT, [(17, 27), (18, 27), (19, 28), (20, 28), (33, 27), (32, 27), (31, 28), (30, 28), (24, 38), (25, 37), (26, 37), (27, 38)])
    if kind == "frost":
        s.part("wood", poly([(8, 32), (1, 24 + k), (4, 22 + k), (12, 29)]), 2)
        s.part("wood", poly([(38, 32), (46, 24 - k), (43, 22 - k), (35, 29)]), 2)
        s.part("trim", ell(24, 33, 14, 10), 6)
        s.part("trim", ell(24, 19 + k, 12, 11), 6)
        s.part("navy", both(box(15, 5 + k, 33, 11 + k), box(11, 9 + k, 37, 12 + k)), 3)
        s.part("berry", box(14, 27 + k / 2, 34, 31 + k / 2), 2)
        eye(21, 19 + k)
        eye(31, 19 + k)
        s.dots(OUT, [(17, 14 + k), (18, 14 + k), (19, 15 + k), (20, 15 + k), (33, 14 + k), (32, 14 + k), (31, 15 + k), (30, 15 + k)])
        s.part("gold", poly([(25, 21 + k), (36, 23 + k), (25, 25 + k)]), 2)
    if kind == "boo":
        s.part("hair", poly([(10, 26), (7, 44 - k), (14, 39 + k), (19, 45 - k), (24, 39 + k), (30, 45 - k), (35, 39 + k), (41, 44 - k), (38, 26)]), 4)
        s.part("gold", both(ell(16, 20, 9, 12), ell(32, 20, 9, 12), ell(24, 20, 10, 13)), 6)
        s.part("leaf", poly([(22, 8), (20, 1), (26, 2), (27, 8)]), 2)
        s.part("dark", both(poly([(14, 21), (18, 14), (22, 21)]), poly([(27, 21), (31, 14), (35, 21)]), poly([(14, 25), (19, 27), (24, 25), (30, 27), (35, 25), (30, 31), (19, 31)])), 1, False)
        s.dots(RAMP["cream"][3], [(18, 19), (31, 19), (18, 18), (31, 18), (21, 29), (22, 29), (27, 29), (28, 29)])
    return s, (24, 43)


SPRITES = {f.__name__: (f, None) for f in (home_pip, home_mochi, home_boulder, home_tock, tree, bush, lamp_post, bench,
                                         shelf, lamp, plant, table, paint, workbench, stove, dummy, clock,
                                         tv, coffee_table, fridge, counter, oven, chair, toilet, basin, bathtub, washer, wardrobe, nightstand, speaker)}
SPRITES["tv_on"] = (tv, True)
for kind in ("goo", "cap", "frost", "boo", "gold"):
    for step in "01":
        SPRITES["mob_" + kind + step] = (mob, kind + step)
for step in "01":
    SPRITES["mob_nian" + step] = (draw_lunar.nian, step)
SPRITES.update(draw_work.SPRITES)
SPRITES.update(draw_street.SPRITES)
SPRITES.update(draw_farm.SPRITES)
SPRITES.update(draw_lucky.SPRITES)
SPRITES.update(draw_more.SPRITES)
import draw_boss
draw_boss.Art = Art
SPRITES.update(draw_boss.SPRITES)
SPRITES["fish_fortune"] = (draw_lunar.fortune, None)
for f in (tackle, trophy, campfire, boat, barrel):
    SPRITES[f.__name__] = (f, None)
for kind in ("pebble", "sunny", "stripe", "bubble", "koi", "catfish", "eel", "ray", "duck", "glow", "snow", "boot", "moon", "umbrella", "blossom", "melon", "maple", "icicle"):
    SPRITES["fish_" + kind] = (fish, kind)
for kind in ("puppy", "kitten", "bunny", "turtle", "jelly", "dragon"):
    for step in "01":
        SPRITES["pet_" + kind + step] = (pet, kind + step)
for kind in ("scooter", "kart", "bubble", "duck", "truck", "saucer"):
    for view in "sfb":
        SPRITES["ride_" + kind + view] = (ride, kind + view)
for f in (shop, aquarium, fireplace, piano, petbed):
    SPRITES[f.__name__] = (f, None)
for pose in "012":
    SPRITES["boss" + pose] = (boss, pose)
for ramp in ("berry", "teal", "coat"):
    SPRITES["rug_" + ramp] = (rug, ramp)
SPRITES["gate"], SPRITES["pillar"], SPRITES["brazier"] = (gate, None), (pillar, None), (brazier, None)
for kind in ("cookies", "pizza", "cake", "dumplings", "noodles", "burnt", "juice", "tea"):
    SPRITES["food_" + kind] = (food, kind)
for f in draw_zoo.PLAIN + draw_space.PLAIN + draw_dragon.PLAIN:
    SPRITES[f.__name__] = (f, None)
for kind in draw_zoo.FENCES:
    SPRITES["fence_" + kind] = (draw_zoo.fence, kind)
for kind in ("wood", "ice", "bamboo"):
    SPRITES["post_" + kind] = (draw_zoo.post, kind)
for kind in draw_zoo.FOODS:
    SPRITES["food_" + kind] = (draw_zoo.food, kind)
for kind in draw_zoo.KINDS:
    for baby in ("", "baby_"):
        for pose in "0123":
            SPRITES[f"zoo_{baby}{kind}{pose}"] = (draw_zoo.beast, f"{baby}{kind}{pose}")
COLOURS = {"pip": "coat", "mochi": "berry", "boulder": "red", "tock": "navy"}
for hero, ramp in COLOURS.items():
    SPRITES["bed_" + hero] = (bed, ramp)
    SPRITES["flag_" + hero] = (flag, ramp)
    SPRITES["mailbox_" + hero] = (mailbox, ramp)
    for f in (sofa, desk, arcade, beanbag):
        SPRITES[f"{f.__name__}_{hero}"] = (f, ramp)


def render(name, theme):
    xmas = theme == "xmas"
    if theme == "lunar" and name in draw_lunar.SPRITES:
        f, arg = draw_lunar.SPRITES[name], None
    elif name == "centre":
        f, arg = (big_tree if xmas else fountain), None
    elif name == "plant" and xmas:
        f, arg = small_tree, None
    else:
        f, arg = SPRITES[name]
    s, (ax, ay) = f(arg, xmas) if f is draw_zoo.beast else f(arg) if arg else f()
    if xmas:
        decorate(s, name)
    if theme == "lunar":
        draw_lunar.decorate(s, name)
    im = s.finish()
    x0, y0, x1, y1 = im.getbbox()
    im.crop((x0, y0, x1, y1)).save(f"world/{theme}/{name}.png")
    return theme, name, [ax - x0, ay - y0]


# ---------- ground ----------
W, H = 1200, 1040
HOMES = {"pip": (300, 330), "mochi": (900, 330), "boulder": (300, 770), "tock": (900, 770)}
PATHS = [((300, 330), (300, 430)), ((900, 330), (900, 430)), ((300, 430), (900, 430)), ((600, 430), (600, 870)),
         ((600, 870), (600, 960)), ((900, 430), (1200, 430)), ((0, 430), (300, 430)),
         ((300, 770), (300, 870)), ((900, 770), (900, 870)), ((300, 870), (900, 870))]
POND = (600, 190, 122, 66)


TURF = {False: [(88, 164, 98), (104, 182, 104), (120, 196, 110), (136, 208, 116), (156, 220, 124)],
        True: [(196, 214, 238), (210, 226, 245), (224, 236, 250), (237, 244, 254), (250, 253, 255)]}
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def turf(wide, fine, xmas):
    """Grass or snow in five tones that melt into each other."""
    h, w = wide.shape
    level = 2 + wide * 2.6 + fine * 0.55
    grid = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    near = np.round(level)  # only a thin band between two tones is mixed
    mixed = np.where(np.abs(level - np.floor(level) - 0.5) < 0.16, np.floor(level + grid), near)
    return np.array(TURF[xmas], np.uint8)[np.clip(mixed, 0, 4).astype(int)]


def details(px, free, rng, xmas):
    """Everything small that grows and lies around, in patches instead of evenly spread."""
    h, w = free.shape
    patch = nd.gaussian_filter(rng.standard_normal((h, w)), 22)
    patch /= np.abs(patch).max()
    dark, mid, tip = ((172, 194, 226), (190, 208, 236), (255, 255, 255)) if xmas else ((66, 142, 88), (88, 168, 96), (178, 230, 130))
    ok = lambda x, y, m=8: m < x < w - m and m + 6 < y < h - m and free[y - m:y + m, x - m:x + m].all()

    def blade(x, y, tall, lean):
        for k in range(tall):
            px[y - k, x + round(lean * k / tall)] = tip if k == tall - 1 else mid if k > 1 else dark

    for _ in range(5200):
        x, y = rng.integers(8, w - 8), rng.integers(16, h - 8)
        if not ok(x, y, 5) or rng.random() > 0.16 + max(0, patch[y, x]) * 1.3:
            continue
        for dx, lean in ((-3, -2), (0, 0), (3, 2)):
            blade(x + dx, y + abs(dx) // 3, 3 + rng.integers(4), lean)
    petals = [((255, 255, 255), (228, 214, 240)), ((255, 158, 178), (232, 104, 138)), ((255, 220, 104), (238, 170, 60)), ((196, 160, 246), (152, 112, 214))]
    for _ in range(9 if xmas else 34):  # beds of one colour
        bx, by, kind = rng.integers(30, w - 30), rng.integers(30, h - 30), rng.integers(4)
        for _ in range(rng.integers(5, 12)):
            x, y = int(bx + rng.normal() * 15), int(by + rng.normal() * 9)
            if not ok(x, y, 7):
                continue
            px[y + 1:y + 6, x] = (70, 146, 96)
            px[y + 4, x - 2:x] = px[y + 3, x + 1:x + 3] = (96, 180, 98)
            light, deep = ((236, 90, 96), (170, 48, 74)) if xmas else petals[kind]
            for dx in range(-2, 3):
                for dy in range(-2, 3):
                    if abs(dx) + abs(dy) <= 2 and (dx or dy):
                        px[y + dy, x + dx] = deep if dy > 0 else light
            px[y, x] = (255, 226, 120) if xmas or kind != 2 else (190, 104, 50)
    for _ in range(46):  # stones, with a little shadow
        x, y, r_ = rng.integers(16, w - 16), rng.integers(16, h - 16), 2 + rng.integers(4)
        if not ok(x, y, 9):
            continue
        gy, gx = np.mgrid[-8:9, -8:9]
        d = np.hypot(gx / (r_ + 1.5), gy / r_)
        spot = px[y - 8:y + 9, x - 8:x + 9]
        spot[np.roll(d, (2, 2), (0, 1)) < 1] = dark
        spot[d < 1.25] = (92, 90, 128)
        spot[d < 0.95] = (152, 164, 196)
        spot[(d < 0.8) & (gy + gx < 0)] = (255, 255, 255) if xmas else (200, 210, 230)
    for _ in range(0 if xmas else 9):  # mushrooms
        x, y = rng.integers(20, w - 20), rng.integers(20, h - 20)
        if ok(x, y):
            px[y:y + 5, x - 1:x + 2] = (255, 238, 214)
            px[y - 3:y, x - 4:x + 5] = (232, 86, 80)
            px[y - 4, x - 2:x + 3] = (250, 130, 110)
            px[y - 2, x - 2], px[y - 3, x + 2] = (255, 255, 255), (255, 255, 255)


def path_look(px, far, fine, xmas):
    """The grass edge throws a shadow on the path, and the path has grain and pebbles."""
    rng = np.random.default_rng(11)
    on = far < -1
    shade = on & (np.roll(far, 4, 0) > 0)
    px[on & (rng.random(far.shape) > 0.985)] = (178, 140, 132) if xmas else (222, 182, 124)
    px[on & (rng.random(far.shape) > 0.99)] = (222, 194, 186) if xmas else (252, 226, 176)
    px[shade] = (160, 124, 126) if xmas else (206, 158, 106)
    h, w = far.shape
    for _ in range(420):
        x, y = rng.integers(8, w - 8), rng.integers(8, h - 8)
        if far[y, x] > -8:
            continue
        r_ = 1 + rng.integers(2)
        px[y - r_ + 1:y + r_ + 1, x - r_:x + r_ + 2] = (150, 118, 124) if xmas else (196, 150, 106)
        px[y - r_:y + r_, x - r_:x + r_ + 1] = (214, 186, 182) if xmas else (250, 228, 190)


def ground(theme):
    xmas = theme == "xmas"
    rng = np.random.default_rng(7)
    y, x = np.mgrid[0:H, 0:W].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((H, W)), size))
    fine, wide = noise(5), noise(26)
    px = np.zeros((H, W, 3), np.uint8)
    grass = ((226, 238, 250), (243, 249, 255), (206, 223, 242)) if xmas else ((126, 200, 112), (142, 212, 118), (112, 186, 108))
    edge_, sand, tuft = ((168, 190, 218), (150, 118, 122), (184, 204, 230)) if xmas else ((92, 160, 96), (214, 166, 112), (92, 166, 98))
    px[:] = turf(wide, fine, xmas)
    far = np.hypot((x - 600) / 1.0, (y - 640) / 0.8) - 100
    for (x0, y0), (x1, y1) in PATHS:
        t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
        far = np.minimum(far, np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)) - 25)
    far += fine * 5
    for edge, color in ((3, edge_), (0, sand), (-3, (196, 160, 148) if xmas else (238, 204, 148))):
        px[far < edge] = color
    path_look(px, far, fine, xmas)
    px[(far < -5) & (fine > 0.42)] = (180, 144, 138) if xmas else (226, 188, 132)
    px[(far < -5) & (fine < -0.5)] = (232, 240, 250) if xmas else (248, 222, 172)
    cx, cy, rx, ry = POND
    d = (np.hypot((x - cx) / rx, (y - cy) / ry) - 1) * ry + fine * 6
    for edge, color in (((9, edge_), (6, (250, 253, 255)), (0, (112, 160, 204)), (-5, (176, 220, 240)), (-22, (156, 206, 234))) if xmas else
                        ((9, edge_), (6, (238, 204, 148)), (0, (52, 128, 164)), (-5, (84, 176, 200)), (-22, (68, 156, 188)))):
        px[d < edge] = color
    ripple = (np.sin(y / 4.5 + np.sin(x / 40) * 2) > 0.93) & (np.sin(x / 13 + y) > 0.3) & (d < -8)
    if xmas:  # skate marks on the ice
        ripple = (np.abs(np.hypot((x - 570) / 1.8, y - 190) - 24) < 0.7) | (np.abs(np.hypot((x - 640) / 1.6, y - 188) - 18) < 0.7)
        ripple &= d < -8
    px[ripple] = (240, 252, 255) if xmas else (176, 236, 232)
    free = (far > 8) & (d > 14)
    details(px, free, rng, xmas)
    if theme == "lunar":
        draw_lunar.paving(px, far)
        draw_lunar.petals(px, d > 8)
    Image.fromarray(px).quantize(80).save(f"world/{theme}/town.png")


def dim(color, k):
    return tuple(min(255, int(v * k)) for v in color)


# ---------- the battle arena ----------
AW, AH = 1040, 800
RING = (520, 420, 340, 226)  # middle and size of the fighting floor
RAMP["marble"] = [(150, 128, 140), (204, 184, 180), (238, 224, 210), (255, 250, 240)]


def arena(theme):  # a colosseum: sand, a stone wall, rows of crowd, and arches all around
    xmas = theme == "xmas"
    rng = np.random.default_rng(11)
    y, x = np.mgrid[0:AH, 0:AW].astype(float)
    cx, cy, rx, ry = RING
    px = np.zeros((AH, AW, 3), np.uint8)
    px[:] = (226, 238, 250) if xmas else (126, 200, 112)
    px[(np.sin(x / 23) + np.sin(y / 17 + x / 60)) > 1.1] = (243, 249, 255) if xmas else (142, 212, 118)
    oval = lambda grow: ((np.abs((x - cx) / (rx + grow))) ** 2.6 + (np.abs((y - cy) / (ry + grow))) ** 2.6) ** (1 / 2.6)
    # how far outside the sand, in pixels
    d = (oval(0) - 1) * ry
    turn = np.arctan2((y - cy) * rx / ry, x - cx)
    stone = [(168, 132, 116), (204, 168, 138), (228, 198, 162), (246, 224, 188)]
    sand, dark, light = ((232, 224, 226), (214, 206, 216), (246, 242, 244)) if xmas else ((236, 204, 146), (222, 184, 126), (246, 220, 168))
    for edge, color in ((150, OUT), (147, stone[1]), (106, OUT), (104, stone[3]), (99, stone[2]), (80, stone[0]), (77, stone[3]), (72, stone[2]), (54, stone[0]), (51, stone[3]), (46, stone[2]), (28, OUT), (26, stone[3]), (20, stone[1]), (3, OUT), (0, sand)):
        px[d < edge] = color
    n = 88
    step = (turn / (2 * math.pi) * n) % 1
    # arches in the outer wall
    k = np.abs(step - 0.5)
    arch = (d > 112) & (d < 140) & (k < 0.3) & ((d < 130) | (np.hypot(k / 0.3, (d - 130) / 10) < 1))
    px[arch] = OUT
    px[arch & (d > 114) & (k < 0.25)] = (110, 74, 92)
    px[(d > 107) & (d < 146) & (np.abs(step) < 0.05)] = stone[3]
    # blocks and gold studs in the inner wall
    px[(d > 4) & (d < 20) & (np.abs((turn / (2 * math.pi) * 60) % 1) < 0.04)] = stone[0]
    px[(d > 9) & (d < 14) & (np.abs((turn / (2 * math.pi) * 30) % 1 - 0.5) < 0.06)] = RAMP["gold"][2]
    # the crowd, in three rows
    shirts = [(232, 86, 80), (255, 203, 62), (76, 188, 170), (178, 118, 212), (242, 230, 238), (76, 100, 176), (250, 138, 66), (242, 128, 138)]
    if theme == "lunar":
        shirts = [(232, 86, 80), (255, 203, 62), (196, 52, 74), (250, 138, 66)] * 2
    skins = [(252, 200, 160), (222, 160, 122), (150, 98, 84), (242, 128, 138), (152, 172, 206), (255, 238, 218)]
    for row, seats in ((36, 92), (61, 104), (88, 116)):
        for i in range(seats):
            if rng.random() < 0.12:
                continue
            a = (i + rng.random() * 0.4) / seats * 2 * math.pi
            ca, sa = math.cos(a), math.sin(a)
            size = (abs(ca) ** 2.6 + abs(sa) ** 2.6) ** (-1 / 2.6)
            grow = 1 + row / ry
            px0, py0 = cx + ca * size * rx * grow, cy + sa * size * ry * grow
            if abs(px0 - cx) < 44 and py0 > cy or abs(py0 - cy) < 46 and px0 > cx or not (8 < px0 < AW - 8 and 12 < py0 < AH - 10):
                continue
            u, v = int(px0), int(py0)
            body, head_ = np.hypot(x[v - 12:v + 9, u - 8:u + 9] - u, (y[v - 12:v + 9, u - 8:u + 9] - v - 2) * 0.9), np.hypot(x[v - 12:v + 9, u - 8:u + 9] - u, y[v - 12:v + 9, u - 8:u + 9] - v + 5)
            part = px[v - 12:v + 9, u - 8:u + 9]
            part[body < 6.5] = OUT
            part[body < 5.3] = shirts[rng.integers(8)]
            part[head_ < 5.4] = OUT
            part[head_ < 4.2] = skins[rng.integers(6)]
            for e in (-2, 1):
                part[7, 8 + e:9 + e] = OUT
    if theme == "lunar":  # lanterns all along the wall
        for i in range(44):
            a = (i + 0.5) / 44 * 2 * math.pi
            size = (abs(math.cos(a)) ** 2.6 + abs(math.sin(a)) ** 2.6) ** (-1 / 2.6)
            u, v = cx + math.cos(a) * size * (rx + 12), cy + math.sin(a) * size * (ry + 12)
            ball = np.hypot(x - u, (y - v) * 1.15)
            for r_, color in ((8, OUT), (6.500, RAMP["red"][1]), (4.500, RAMP["red"][2])):
                px[ball < r_] = color
            px[(ball < 7) & (np.abs(y - v) > 4.500)] = RAMP["gold"][2]
    # the sand
    inside = d < 0
    gate = ((np.abs(x - cx) < 34) & (y > cy)) | ((np.abs(y - cy) < 34) & (x > cx))
    px[gate & ~inside] = sand
    px[(((np.abs(np.abs(x - cx) - 35) < 2) & (y > cy)) | ((np.abs(np.abs(y - cy) - 35) < 2) & (x > cx))) & ~inside] = OUT
    floor = inside | gate
    wave = nd.gaussian_filter(rng.standard_normal((AH, AW)), 9)
    wave /= np.abs(wave).max()
    px[floor & (wave > 0.3)] = light
    px[floor & (wave < -0.32)] = dark
    px[floor & (rng.random((AH, AW)) < 0.012)] = dim(dark, 0.9)
    px[inside & (d > -9)] = dark
    ring = np.hypot(x - cx, (y - cy) * 1.25)
    spin = np.arctan2((y - cy) * 1.25, x - cx)
    # a mosaic with a laurel wreath
    for r_, color in ((98, OUT), (96, RAMP["marble"][2]), (88, RAMP["red"][1]), (80, RAMP["gold"][2]), (77, RAMP["marble"][3])):
        px[ring < r_] = color
    px[(ring > 88) & (ring < 96) & ((spin * 24 / math.pi) % 2 < 1)] = RAMP["navy"][1]
    leaf = (np.abs(ring - 60 - 5 * np.sin(spin * 22)) < 5.5) & ((np.sin(spin * 22) > -0.72)) & (np.abs(spin + math.pi / 2) > 0.28)
    px[leaf] = RAMP["leaf"][1]
    px[leaf & (np.sin(spin * 22 + 0.8) > 0.35)] = RAMP["leaf"][2]
    star = ring < 42 * (0.45 + 0.55 * np.abs((((spin + math.pi / 2) * 4 / math.pi) % 2) - 1) ** 1.2)
    px[star] = RAMP["gold"][2]
    px[star & (x > cx)] = RAMP["gold"][1]
    px[(ring < 77) & (((x % 6) < 1) | ((y % 6) < 1)) & ~star & ~leaf] = RAMP["marble"][2]
    for sx, sy, ramp in ((cx - 230, cy - 120, "coat"), (cx + 230, cy - 120, "berry"), (cx - 230, cy + 120, "red"), (cx + 230, cy + 120, "navy")):
        pad = np.hypot(x - sx, (y - sy) * 1.5)
        for r_, color in ((30, OUT), (28, RAMP["marble"][2]), (23, RAMP[ramp][2]), (16, RAMP["marble"][3]), (11, RAMP[ramp][2])):
            px[pad < r_] = color
    Image.fromarray(px).quantize(64).save(f"world/{theme}/arena.png")


# ---------- the fishing lake ----------
LW, LH = 1040, 760
LAKE = (540, 300, 350, 180)  # middle and size of the water
PIER = [(512, 330, 568, 500), (462, 292, 618, 340)]  # left, top, right, bottom
LAKE_PATHS = [((0, 600), (760, 600)), ((540, 500), (540, 600)), ((300, 600), (300, 760)), ((760, 600), (760, 760)), ((400, 600), (400, 670))]


def lake(theme):
    xmas = theme == "xmas"
    rng = np.random.default_rng(23)
    y, x = np.mgrid[0:LH, 0:LW].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((LH, LW)), size))
    fine, wide = noise(5), noise(26)
    px = np.zeros((LH, LW, 3), np.uint8)
    grass = ((226, 238, 250), (243, 249, 255), (206, 223, 242)) if xmas else ((126, 200, 112), (142, 212, 118), (112, 186, 108))
    rim, sand, light, tuft = ((168, 190, 218), (196, 160, 148), (214, 184, 172), (184, 204, 230)) if xmas else ((92, 160, 96), (238, 204, 148), (248, 222, 172), (92, 166, 98))
    px[:] = turf(wide, fine, xmas)
    far = np.hypot(x - 400, (y - 664) / 0.7) - 78  # the camp
    for (x0, y0), (x1, y1) in LAKE_PATHS:
        t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
        far = np.minimum(far, np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)) - 25)
    cx, cy, rx, ry = LAKE
    d = (np.hypot((x - cx) / rx, (y - cy) / ry) - 1) * ry
    beach = np.minimum(far, d - 30) + fine * 5
    for edge, color in ((3, rim), (0, dim(sand, 0.88)), (-3, sand)):
        px[beach < edge] = color
    path_look(px, beach, fine, xmas)
    px[(beach < -5) & (fine > 0.42)] = dim(sand, 0.93)
    px[(beach < -5) & (fine < -0.5)] = light
    wet = d + fine * 4
    blues = ((112, 160, 204), (96, 146, 196), (78, 126, 180), (64, 108, 164)) if xmas else ((92, 188, 208), (68, 162, 192), (52, 136, 176), (42, 114, 160))
    for edge, color in ((7, dim(sand, 0.8)), (3, (250, 253, 255)), (0, blues[0]), (-14, blues[1]), (-44, blues[2]), (-90, blues[3])):
        px[wet < edge] = color
    shine = (np.sin(y / 5 + np.sin(x / 46) * 2.2) > 0.95) & (np.sin(x / 17 + y * 1.7) > 0.45) & (wet < -8)
    px[shine] = (190, 222, 240) if xmas else (150, 220, 226)
    if xmas:  # broken ice along the edge
        ice = (wet < -2) & (wet > -46 + 26 * wide - 12 * np.sin(np.arctan2(y - cy, x - cx) * 7))
        px[ice] = (214, 234, 248)
        px[ice & (fine > 0.2)] = (236, 247, 255)
        px[nd.binary_dilation(ice, iterations=2) & ~ice & (wet < -2)] = (150, 190, 222)
    else:
        for lx, ly in ((250, 250), (276, 268), (262, 330), (300, 384), (330, 398), (700, 430), (730, 420), (820, 240), (800, 220), (420, 168), (450, 160)):
            pad = np.hypot(x - lx, (y - ly) * 1.6)
            notch = (np.abs(np.arctan2(y - ly, x - lx) - 0.6) > 0.28) | (pad < 3)
            for r_, color in ((11, (34, 98, 84)), (9.5, (96, 180, 98)), (6, (120, 198, 108))):
                px[(pad < r_) & notch] = color
            if lx % 4 == 0:
                bloom = np.hypot(x - lx - 2, y - ly + 2)
                px[bloom < 4.5], px[bloom < 1.8] = (255, 170, 196), (255, 224, 120)
    # reeds
    for i in range(46):
        a = rng.random() * 2 * math.pi
        bx, by = int(cx + math.cos(a) * (rx + 8)), int(cy + math.sin(a) * (ry + 6))
        if abs(bx - cx) < 90 and by > cy:
            continue
        for k in range(4):
            tall, lean, sx = 12 + rng.integers(12), rng.random() * 6 - 3, bx + k * 4 - 6
            for h in range(tall):
                u = int(sx + lean * h / tall)
                px[by - h, u] = (180, 206, 226) if xmas else (52, 138, 92)
                px[by - h, u + 1] = (150, 180, 210) if xmas else (34, 98, 84)
            if k % 2 == 0:
                px[by - tall - 5:by - tall + 1, int(sx + lean) - 1:int(sx + lean) + 2] = (250, 253, 255) if xmas else (148, 88, 66)
    # flowers and tufts
    free = (beach > 8) & (d > 32)
    details(px, free, rng, xmas)
    if theme == "lunar":
        draw_lunar.paving(px, far)
        draw_lunar.petals(px, d > 34)
    # the pier
    deck = np.zeros((LH, LW), bool)
    for x0, y0, x1, y1 in PIER:
        deck[y0:y1, x0:x1] = True
    shadow = np.roll(nd.binary_dilation(deck, iterations=2), 10, 0) & (wet < 0)
    px[shadow] = (px[shadow] * 0.7).astype(np.uint8)
    side = np.roll(nd.binary_dilation(deck, iterations=2), 5, 0) & (y < 500)
    px[side] = RAMP["wood"][0]
    px[nd.binary_dilation(deck, iterations=2)] = OUT
    px[deck] = RAMP["wood"][2]
    px[deck & (y % 11 < 1)] = RAMP["wood"][0]
    px[deck & (y % 11 >= 1) & (y % 11 < 3)] = RAMP["wood"][3]
    px[deck & (y % 11 == 6) & ((x - 462) % 26 < 2)] = RAMP["wood"][1]
    if xmas:
        px[deck & (wide + fine > 0.45)] = (243, 249, 255)
    for bx, by in ((464, 296), (612, 296), (464, 334), (612, 334), (512, 400), (564, 400), (512, 470), (564, 470)):
        px[by - 8:by + 8, bx - 3:bx + 7] = OUT
        px[by - 6:by + 6, bx - 1:bx + 5] = RAMP["wood"][1]
        px[by - 6:by - 3, bx - 1:bx + 5] = (250, 253, 255) if xmas else RAMP["wood"][3]
    Image.fromarray(px).quantize(96).save(f"world/{theme}/lake.png")


# ---------- the zoo ----------
ZW, ZH = 1280, 1040
#          name: left, top, right, bottom, fence, where the gate is
PENS = {"giraffe": (50, 130, 390, 400, "wood", 220), "elephant": (450, 130, 830, 400, "wood", 640), "lion": (890, 130, 1230, 400, "wood", 1060),
        "capybara": (50, 690, 390, 980, "bamboo", 220), "penguin": (450, 690, 830, 980, "ice", 640), "redpanda": (890, 690, 1230, 980, "bamboo", 1060)}
ZOO_WATER = {"elephant": (735, 235, 62, 36), "capybara": (290, 850, 74, 50), "penguin": (560, 870, 86, 58)}
ZOO_GATE = 40  # half the width of a gate
ZOO_ROAD = [((220, 545), (1280, 545))] + [((x, 545), (x, 380 if y0 < 500 else 710)) for (_, y0, _, _, _, x) in PENS.values()]


def zoo(theme):
    xmas = theme == "xmas"
    rng = np.random.default_rng(31)
    y, x = np.mgrid[0:ZH, 0:ZW].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((ZH, ZW)), size))
    fine, wide = noise(5), noise(26)
    px = turf(wide, fine, xmas).copy()
    rim, sand, light = ((168, 190, 218), (196, 160, 148), (214, 184, 172)) if xmas else ((92, 160, 96), (238, 204, 148), (248, 222, 172))
    far = np.hypot(x - 640, (y - 545) / 0.62) - 170  # the square in the middle
    far = np.maximum(far, 60 - np.hypot(x - 640, (y - 545) / 0.6))  # grass around the hedge elephant
    for i, ((x0, y0), (x1, y1)) in enumerate(ZOO_ROAD):
        t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
        d = np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)) - (32 if i == 0 else 25)
        far = np.minimum(far, np.maximum(d, 60 - np.hypot(x - 640, (y - 545) / 0.6)))
    far += fine * 5
    # every pen has its own ground, in five tones like the grass
    grounds = {
        "giraffe": [(196, 158, 84), (214, 178, 96), (228, 196, 110), (238, 210, 128), (248, 226, 152)],
        "elephant": [(190, 128, 88), (206, 146, 98), (220, 164, 112), (232, 182, 128), (242, 200, 148)],
        "lion": [(212, 158, 78), (226, 176, 90), (238, 194, 106), (246, 208, 124), (252, 224, 150)],
        "capybara": [(110, 164, 104), (128, 182, 112), (146, 198, 122), (166, 212, 134), (188, 226, 150)],
        "penguin": [(172, 206, 234), (192, 220, 242), (210, 232, 248), (228, 242, 252), (244, 251, 255)],
        "redpanda": [(82, 140, 92), (96, 158, 98), (110, 174, 106), (128, 190, 116), (150, 206, 130)],
    }
    grid = np.tile(BAYER, (ZH // 4 + 1, ZW // 4 + 1))[:ZH, :ZW]
    level = 2 + wide * 2.6 + fine * 0.7
    tone = np.clip(np.where(np.abs(level - np.floor(level) - 0.5) < 0.16, np.floor(level + grid), np.round(level)), 0, 4).astype(int)
    pens = np.zeros((ZH, ZW), bool)
    for name, (x0, y0, x1, y1, _, _) in PENS.items():
        inside = np.maximum(np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2)
        colors = np.array(grounds[name], float)
        if xmas and name != "penguin":
            colors = colors * 0.45 + np.array(TURF[True], float) * 0.55
        here = inside + fine * 3 < 4
        px[here] = colors[tone[here]].astype(np.uint8)
        px[(inside + fine * 3 >= 4) & (inside + fine * 3 < 7)] = rim
        pens |= inside < 8
    for edge, color in ((3, rim), (0, dim(sand, 0.88)), (-3, sand)):
        px[far < edge] = color
    path_look(px, far, fine, xmas)
    px[(far < -5) & (fine > 0.42)] = dim(sand, 0.93)
    px[(far < -5) & (fine < -0.5)] = light
    d_all = np.full((ZH, ZW), 999.0)
    for name, (cx, cy, rx, ry) in ZOO_WATER.items():
        d = (np.hypot((x - cx) / rx, (y - cy) / ry) - 1) * ry + fine * 5
        d_all = np.minimum(d_all, d)
        looks = {"elephant": ((9, (150, 96, 74)), (4, (126, 78, 66)), (0, (104, 150, 160)), (-6, (126, 182, 186)), (-20, (110, 166, 176))),
                 "capybara": ((10, (92, 90, 128)), (7, (152, 164, 196)), (0, (62, 150, 158)), (-5, (128, 214, 200)), (-22, (104, 198, 190))),
                 "penguin": ((8, (250, 253, 255)), (3, (160, 206, 234)), (0, (70, 140, 190)), (-6, (104, 188, 222)), (-24, (78, 164, 208)))}[name]
        for edge, color in looks:
            px[d < edge] = color
        ripple = (np.sin(y / 4.5 + np.sin(x / 40) * 2) > 0.93) & (np.sin(x / 13 + y) > 0.3) & (d < -8)
        px[ripple] = (220, 248, 250)
    cx, cy, rx, ry = ZOO_WATER["capybara"]
    for i in range(26):  # stones around the hot spring
        a = i / 26 * 2 * math.pi
        sx, sy, r_ = cx + math.cos(a) * (rx + 7), cy + math.sin(a) * (ry + 6), 7 + (i * 7) % 5
        stone = np.hypot(x - sx, (y - sy) * 1.25)
        for edge, color in ((r_ + 1.5, (72, 66, 108)), (r_, (118, 126, 166)), (r_ - 1.5, (152, 164, 196))):
            px[stone < edge] = color
        px[np.hypot(x - sx + 2, (y - sy + 2) * 1.25) < r_ - 4] = (250, 253, 255) if xmas else (200, 210, 230)
    for ox, oy in ((262, 838), (318, 862), (286, 872)):  # oranges in the bath
        for r_, color in ((5.5, (120, 60, 50)), (4.5, (250, 138, 66)), (2.2, (255, 196, 120))):
            px[np.hypot(x - ox + (r_ < 3), y - oy + (r_ < 3)) < r_] = color
    # dry grass, cracks in the ice and fallen leaves
    for name, (x0, y0, x1, y1, _, _) in PENS.items():
        for _ in range(150):
            gx, gy = int(rng.integers(x0 + 10, x1 - 10)), int(rng.integers(y0 + 14, y1 - 8))
            if d_all[gy, gx] < 14 or far[gy, gx] < 8:
                continue
            if name in ("giraffe", "lion", "elephant"):
                for dx, lean in ((-3, -2), (0, 0), (3, 2)):
                    tall = 4 + int(rng.integers(5))
                    for h in range(tall):
                        px[gy - h, gx + dx + round(lean * h / tall)] = (250, 253, 255) if xmas and h > tall - 3 else (190, 140, 66) if h < 2 else (222, 176, 82) if h < tall - 1 else (252, 226, 140)
            elif name == "penguin":
                if rng.random() < 0.3:
                    for h in range(3 + int(rng.integers(12))):
                        px[gy + h // 3, gx + h] = (150, 194, 226)
                        px[gy + h // 3 + 1, gx + h] = (252, 254, 255)
            elif rng.random() < 0.5:
                px[gy, gx - 1:gx + 2] = px[gy - 1, gx] = ((250, 170, 90), (232, 104, 84), (176, 214, 104))[int(rng.integers(3))]
    details(px, (far > 8) & ~pens & (d_all > 14), rng, xmas)
    if theme == "lunar":
        draw_lunar.paving(px, far)
        draw_lunar.petals(px, (d_all > 14) & ~pens)
    Image.fromarray(px).quantize(128).save(f"world/{theme}/zoo.png")


def zoo_layout():
    props, solid = [], [[0, 0, ZW, 100]]
    for name, (x0, y0, x1, y1, what, gate) in PENS.items():
        side = (x1 - x0) / 2 - ZOO_GATE
        front, rear = (y1, y0) if y0 < 500 else (y0, y1)
        size = 130 if side < 140 else 150
        for d in (-1, 1):
            props.append([f"fence_{what}{size}", round(gate + d * (ZOO_GATE + size / 2)), front, size + 6, 7, ""])
        half = (x1 - x0) / 2
        for d in (-1, 1):
            props.append([f"fence_{what}{round(half)}", round(gate + d * half / 2), rear, round(half) + 6, 7, ""])
        for x in (x0, x1):
            solid.append([x - 5, y0, 10, y1 - y0])
            for y in range(y0 + 36, y1 - 10, 38):
                props.append([f"post_{what}", x, y, 0, 0, ""])
    props += [["topiary", 640, 562, 92, 22, ""], ["zoocart", 520, 512, 112, 22, "zoocart"], ["zooboard", 762, 508, 74, 10, "zoobook"],
              ["bench", 520, 612, 66, 10, "bench"], ["bench", 760, 612, 66, 10, "bench"]]
    props += [["lamp_post", x, y, 14, 8, ""] for x, y in ((160, 520), (300, 598), (980, 500), (1140, 598), (420, 498), (860, 598))]
    props += [["acacia", 112, 262, 16, 8, ""], ["acacia", 330, 226, 16, 8, ""], ["bigball", 520, 300, 0, 0, ""], ["acacia", 496, 214, 16, 8, ""],
              ["priderock", 1010, 246, 112, 26, ""], ["acacia", 1180, 222, 16, 8, ""],
              ["bucket", 196, 818, 24, 8, ""], ["bambooclump", 96, 792, 40, 10, ""], ["igloo", 750, 800, 86, 22, ""],
              ["bambooclump", 940, 806, 40, 10, ""], ["bambooclump", 1186, 846, 40, 10, ""], ["bambooclump", 968, 940, 40, 10, ""]]
    props += [["tree", x + (x * 7) % 17, 84 + (x * 3) % 15, 20, 10, ""] for x in range(30, ZW, 76)]
    props += [["tree", x, y, 20, 10, ""] for x, y in ((18, 200), (24, 330), (18, 720), (22, 860), (420, 260), (860, 250), (418, 800), (862, 880), (1264, 260), (1262, 780), (1264, 900))]
    props += [["bush", x, y, 44, 12, ""] for x, y in ((420, 420), (860, 420), (60, 640), (96, 540), (110, 460), (420, 664), (862, 664), (1220, 470))]
    return {"w": ZW, "h": ZH, "title": "Zoo", "props": props, "solid": solid, "pens": {k: [*v[:4], v[5]] for k, v in PENS.items()}, "pools": ZOO_WATER,
            "exits": [{"area": [ZW - 26, 512, 26, 66], "dir": [1, 0], "to": "town", "at": [106, 430], "label": "Town"}]}


# ---------- inside: every room is its own map ----------
#              Bedroom      Bathroom
#                 |            |        (doors in the back wall)
#   Kitchen --- Living room --------- Game room
#                 |
#             front door
RH, WALL = 288, 72
ROOMS = {"living": ("Living room", 480), "kitchen": ("Kitchen", 400), "game": ("Game room", 400), "bedroom": ("Bedroom", 400), "bathroom": ("Bathroom", 400)}
SIDE = (150, 234)  # top and bottom of a doorway in a side wall
BACK = {"bedroom": 70, "bathroom": 410}  # doors in the living room's back wall
FRONT = 344
LAKESIDE = 150  # the door to the lake
FLOORS = {"pip": ((222, 170, 116), "coat", "bill"), "mochi": ((236, 196, 150), "teal", "gold"),
          "boulder": ((196, 158, 134), "red", "steel"), "tock": ((190, 132, 100), "navy", "gold")}
CARPET = {"pip": (134, 112, 176), "mochi": (222, 142, 160), "boulder": (108, 124, 168), "tock": (98, 116, 176)}
WALLPAPER = [((250, 226, 178), (240, 206, 150)), ((196, 228, 216), (168, 212, 202)), ((250, 204, 206), (240, 182, 190)), ((204, 200, 236), (184, 178, 222))]
WINDOWS = {"living": (150, 356), "kitchen": (184, 326), "game": (218,), "bedroom": (104, 352), "bathroom": (60, 322)}


def rooms(theme, room):
    width = ROOMS[room][1]
    yy, xx = np.mgrid[0:RH, 0:width]
    for hero, (wood, rug, trim) in FLOORS.items():
        px = np.zeros((RH, width, 3), np.uint8)
        px[:] = wood
        for n, y in enumerate(range(8, RH, 16)):
            px[y] = dim(wood, 0.84)
            px[min(y + 1, RH - 1)] = dim(wood, 1.06)
            for x in range((n * 37) % 64, width, 64):
                px[y:y + 16, x] = dim(wood, 0.84)
        if room in ("bathroom", "kitchen"):
            size, a, b = (16, (206, 234, 238), (172, 212, 224)) if room == "bathroom" else (20, (246, 236, 222), (222, 204, 190))
            check = (xx // size + yy // size) % 2 == 0
            px[check], px[~check] = a, b
        if room == "game":
            px[:] = CARPET[hero]
            px[(xx + yy * 3) % 11 == 0] = dim(CARPET[hero], 1.12)

        def rug_at(x, y, w, h, power=2):
            d = (np.abs((xx - x) / w) ** power + np.abs((yy - y) / h) ** power) ** (1 / power)
            for edge, c in ((1.03, OUT), (1, RAMP[trim][2]), (0.91, RAMP[rug][2]), (0.66, RAMP[trim][2]), (0.61, RAMP[rug][1])):
                px[d < edge] = c

        def mat(x, y, w, h):
            for k, c in ((2, OUT), (0, RAMP[rug][2]), (-3, RAMP[trim][3])):
                px[(abs(xx - x) < w + k) & (abs(yy - y) < h + k)] = c
        px[WALL:WALL + 5] = (px[WALL:WALL + 5] * 0.72).astype(np.uint8)
        if room == "living":
            rug_at(240, 192, 118, 56, 6)
        elif room == "game":
            rug_at(206, 206, 72, 40)
        elif room == "bedroom":
            rug_at(196, 196, 74, 34)
        elif room == "bathroom":
            mat(240, 140, 32, 9)
        elif room == "kitchen":
            rug_at(190, 206, 116, 46, 4)
        px[:, :4] = px[:, -4:] = px[-4:] = OUT
        middle = (SIDE[0] + SIDE[1]) // 2
        for x, on in ((8, room in ("living", "game")), (width - 9, room in ("living", "kitchen"))):
            if on:  # doorway in a side wall
                for y in SIDE:
                    px[y - 5:y + 5, max(0, x - 9):x + 10] = OUT
                    px[y - 3:y + 3, max(0, x - 7):x + 8] = RAMP["wood"][2]
                mat(x, middle, 12, 34)
        if room in ("living", "bedroom", "bathroom"):
            mat(FRONT if room == "living" else 200, RH - 8, 28, 8)
        if room == "living":
            mat(LAKESIDE, RH - 8, 28, 8)
        if room == "living":
            for x in BACK.values():
                mat(x, WALL + 14, 22, 6)
        Image.fromarray(px).quantize(48).save(f"world/{theme}/{hero}_{room}.png")
    s = Art(width, WALL)
    for x in WINDOWS[room]:
        window(s, x, 34, 15, 14)
    if room in ("game", "bedroom"):  # poster
        x = 100 if room == "game" else 236
        s.part("gold", box(x - 12, 16, x + 12, 46), 3)
        s.part("tube", box(x - 9, 19, x + 9, 43), 6)
        s.part("coat", ell(x, 31, 6, 6), 3)
    if room == "living":
        for (name, x), ramp in zip(BACK.items(), ("wood", "teal")):
            s.part("trim", box(x - 24, 10, x + 24, WALL), 4)
            s.part(ramp, box(x - 19, 15, x + 19, WALL), 5)
            s.part(ramp, box(x - 13, 21, x + 13, 41), 3)
            s.part(ramp, box(x - 13, 47, x + 13, 66), 3)
            s.part("gold", ell(x + 14, 46, 2.6, 2.6), 2)
    if theme == "lunar":
        draw_lunar.garland(s, width)
    if theme == "xmas":  # garland with lights
        wave = lambda x: 11 + 8 * abs(math.sin(x / width * math.pi * 3))
        for x in range(8, width - 4, 6):
            s.part("leaf", ell(x, wave(x), 5, 3.6), 3, False)
        for k, x in enumerate(range(14, width - 8, 18)):
            s.part(("red", "gold", "berry", "teal")[k % 4], ell(x, wave(x) + 4, 3, 3.4), 2)
    top = np.array(s.finish())
    for i, (a, b) in enumerate(WALLPAPER):
        w = np.zeros((WALL, width, 3), np.uint8)
        cols, lines = np.arange(width), np.arange(WALL)
        if room in ("bathroom", "kitchen"):
            tile, joint = ((234, 246, 248), (196, 216, 228)) if room == "bathroom" else ((250, 244, 236), (226, 212, 204))
            w[:] = tile
            w[lines % 12 == 0] = w[:, cols % 12 == 0] = joint
            w[30:36] = b
        else:
            w[:] = a
            w[:, cols // 8 % 2 == 0] = b
        w[WALL - 9:] = RAMP["wood"][2]
        w[WALL - 9] = w[WALL - 1] = OUT
        w[:, :4] = w[:, -4:] = OUT
        w[top[..., 3] > 0] = top[top[..., 3] > 0][:, :3]
        Image.fromarray(w).save(f"world/{theme}/wall_{room}_{i}.png")


# ---------- layout ----------
# prop: [art, x, y, solid width, solid height, use]
# exit: {area, dir, to, at, label}, taken by walking in that direction inside the area
def layout():
    town = []
    for hero, (x, y) in HOMES.items():
        town += [["home_" + hero, x, y, 172, 62, ""], ["mailbox_" + hero, x + 62, y + 34, 18, 8, "mail_" + hero]]
        town += [["bush", x - 74, y + 26, 44, 12, ""], ["bush", x - 126, y + 18, 44, 12, ""]]
    town += [["centre", 600, 676, 112, 44, "centre"], ["bench", 490, 790, 66, 10, "bench"], ["bench", 710, 790, 66, 10, "bench"]]
    town += [["lamp_post", x, y, 14, 8, ""] for x, y in ((540, 480), (660, 480), (470, 910), (730, 910))]
    for x in range(30, W, 76):
        town += [["tree", x + (x * 7) % 17, 74 + (x * 3) % 15, 20, 10, ""], ["tree", x + (x * 5) % 19, H - 6 - (x * 3) % 9, 20, 10, ""]]
    for y in range(150, H - 60, 74):
        town += ([] if 400 < y < 540 else [["tree", 36 + y % 13, y, 20, 10, ""]]) + ([] if 400 < y < 500 else [["tree", W - 36 - y % 11, y, 20, 10, ""]])  # the lake road
    town += [["tree", x, y, 20, 10, ""] for x, y in ((112, 610), (206, 560), (1090, 570), (1010, 540), (470, 330), (740, 340), (130, 880), (1070, 890))]
    town += [["gate", 600, 964, 126, 14, "battle"], ["shop", 770, 590, 118, 40, "shop"], ["wheel", 430, 592, 104, 22, "wheel"], ["zoosign", 150, 398, 78, 10, "zoosign"], ["launchsign", 1076, 700, 74, 16, "launchsign"],
             ["dinerhouse", 395, 936, 116, 40, "dinerhouse"], ["chiphouse", 805, 936, 116, 40, "chiphouse"], ["citybus", 965, 946, 126, 26, "citybus"], ["farmtruck", 235, 946, 126, 26, "farmtruck"], ["bossgong", 318, 588, 78, 12, "bossgong"]]
    cx, cy, rx, ry = POND
    pond = [[cx - rx * 0.98, cy - ry * 0.4, rx * 1.96, ry * 0.8], [cx - rx * 0.75, cy - ry * 0.75, rx * 1.5, ry * 1.5], [cx - rx * 0.4, cy - ry, rx * 0.8, ry * 2]]
    places = {"town": {"w": W, "h": H, "props": town, "solid": [[round(v) for v in r] for r in pond],
                       "exits": [{"area": [x - 16, y, 32, 14], "dir": [0, -1], "to": hero + "_living", "at": [FRONT, RH - 16]} for hero, (x, y) in HOMES.items()]
                       + [{"area": [1112, 404, 40, 52], "dir": [1, 0], "to": "lake", "at": [30, 600], "label": "Lake"},
                                  {"area": [48, 404, 40, 52], "dir": [-1, 0], "to": "zoo", "at": [ZW - 34, 545], "label": "Zoo"}]}}
    cx, cy, rx, ry = RING
    stones = [["pillar", cx + a * 130, cy + b * 74, 32, 16, ""] for a in (-1, 1) for b in (-1, 1)]
    stones += [["flag_" + hero, cx + dx, cy - ry - 2, 6, 4, ""] for hero, dx in (("pip", -190), ("mochi", -64), ("boulder", 64), ("tock", 190))]
    stones += [["brazier", cx + a * 122, cy - ry + 14, 28, 10, ""] for a in (-1, 1)] + [["brazier", cx + a * 58, cy + ry - 8, 28, 10, ""] for a in (-1, 1)]
    edge = []  # the wall, as rows of thin boxes that follow the curve
    for y in range(cy - ry - 24, AH, 12):
        k = max(0, 1 - abs((y + 6 - cy) / ry) ** 2.6) ** (1 / 2.6) * rx if abs(y + 6 - cy) < ry else 0
        if k:
            edge += [[0, y, round(cx - k), 12]] + ([] if cy - 26 <= y <= cy + 14 else [[round(cx + k), y, AW, 12]])  # the lake gate
        elif y < cy:
            edge += [[0, y, AW, 12]]
        else:
            edge += [[0, y, cx - 26, 12], [cx + 26, y, AW, 12]]
    places["arena"] = {"w": AW, "h": AH, "title": "Battle arena", "props": stones, "solid": edge, "spawns": [[cx + a * 230, cy + b * 120] for b in (-1, 1) for a in (-1, 1)],
                       "exits": [{"area": [cx - 26, AH - 26, 52, 26], "dir": [0, 1], "to": "town", "at": [600, 925], "label": "Town"},
                                 {"area": [AW - 26, cy - 26, 26, 52], "dir": [1, 0], "to": "lake", "at": [300, LH - 32], "label": "Lake"}]}
    cx, cy, rx, ry = LAKE
    shore = []  # the water, as rows of thin boxes, with a gap for the pier
    for y in range(cy - ry, cy + ry, 12):
        half = rx * math.sqrt(max(0, 1 - ((y + 6 - cy) / ry) ** 2))
        cuts = [(px0, px1) for px0, py0, px1, py1 in PIER if py0 <= y + 6 <= py1]
        left, right = cx - half, cx + half
        if cuts:
            a, b = min(c[0] for c in cuts), max(c[1] for c in cuts)
            shore += [[round(left), y, round(a - left), 12], [round(b), y, round(right - b), 12]]
        elif half > 9:
            shore += [[round(left), y, round(right - left), 12]]
    for px0, py0, px1, py1 in PIER[1:]:  # the far edge of the pier
        shore += [[px0, py0 - 12, px1 - px0, 12]]
    stuff = [["tackle", 660, 566, 74, 18, "album"], ["trophy", 420, 566, 66, 16, "derby"], ["campfire", 400, 676, 40, 14, "campfire"], ["bench", 320, 650, 66, 10, "bench"], ["bench", 480, 650, 66, 10, "bench"],
             ["boat", 290, 372, 1, 1, ""], ["submarine", 692, 344, 170, 34, "submarine"], ["lamp_post", 494, 540, 14, 8, ""], ["lamp_post", 586, 540, 14, 8, ""], ["barrel", 720, 560, 24, 12, ""], ["bossgong", 590, 668, 78, 12, "bossgong"]]
    stuff += [["tree", x + (x * 7) % 17, 72 + (x * 3) % 15, 20, 10, ""] for x in range(30, LW, 76)]
    stuff += [["tree", x, y, 20, 10, ""] for x, y in ((40, 160), (110, 210), (36, 270), (60, 370), (130, 450), (44, 480), (1000, 160), (930, 190), (1004, 270), (960, 380), (1006, 450), (950, 530),
                                                    (1010, 610), (60, 700), (150, 752), (590, 752), (900, 752), (1000, 740), (880, 660))]
    stuff += [["bush", x, y, 44, 12, ""] for x, y in ((210, 700), (670, 720), (850, 590), (220, 540))]
    places["lake"] = {"w": LW, "h": LH, "title": "Fishing lake", "props": stuff, "solid": [[0, 0, LW, 96]] + shore, "water": LAKE, "pier": PIER,
                      "exits": [{"area": [0, 570, 26, 60], "dir": [-1, 0], "to": "town", "at": [1090, 430], "label": "Town"},
                                {"area": [270, LH - 26, 60, 26], "dir": [0, 1], "to": "arena", "at": [0, 0], "label": "Arena"},
                                {"area": [730, LH - 26, 60, 26], "dir": [0, 1], "to": "home", "at": [LAKESIDE, RH - 16], "label": "Home"}]}
    places["zoo"] = zoo_layout()
    places["moon"] = draw_space.layout()
    places["sky"] = draw_dragon.layout()
    places.update(draw_work.layout())
    places.update(draw_street.layout())
    places.update(draw_farm.layout())
    places.update(draw_lucky.layout(places))
    places.update(draw_more.layout())
    places["lucky"]["exits"].append({"area": [draw_more.MW - 26, 480, 26, 80], "dir": [1, 0], "to": "avenue", "at": [34, 520], "label": "Golden avenue"})
    places["farm"]["exits"].append({"area": [draw_farm.FW - 26, 320, 26, 70], "dir": [1, 0], "to": "crops", "at": [34, 340], "label": "Crop fields"})
    special = {"pip": ("workbench", 92, 22), "mochi": ("stove", 84, 24), "boulder": ("dummy", 44, 14), "tock": ("clock", 48, 14)}
    y0, tall = SIDE[0] + 6, SIDE[1] - SIDE[0] - 2
    for hero, (hx, hy) in HOMES.items():
        item, w, h = special[hero]
        bags = "beanbag_" + hero
        props = {
            "living": [["tv", 240, 112, 120, 24, "tv"], ["lamp", 328, 106, 20, 8, "lamp"], ["plant", 150, 110, 26, 10, "plant"], ["coffee_table", 240, 184, 78, 18, "coffee"],
                       ["sofa_" + hero, 240, 254, 116, 26, "sofa"], [bags, 366, 214, 46, 18, "beanbag"], ["paint", 96, 268, 44, 10, "paint"], ["plant", 452, 276, 26, 10, "plant"]],
            "kitchen": [["fridge", 34, 104, 46, 22, "fridge"], ["counter", 110, 100, 92, 20, "counter"], ["oven", 184, 100, 44, 20, "oven"], ["counter", 258, 100, 92, 20, "counter"],
                        ["shelf", 346, 98, 66, 18, "shelf"], ["chair", 116, 206, 22, 12, "chair"], ["chair", 264, 206, 22, 12, "chair"], ["table", 190, 212, 78, 26, "table"], ["plant", 32, 274, 26, 10, "plant"]],
            "game": [["arcade_" + hero, 40, 106, 50, 22, "arcade"], [item, 140, 112, w, h, item], ["speaker", 208, 100, 28, 12, "speaker"], ["desk_" + hero, 270, 104, 72, 20, "computer"],
                     ["shelf", 350, 98, 66, 18, "shelf"], [bags, 112, 226, 46, 18, "beanbag"], [bags, 300, 226, 46, 18, "beanbag"], ["plant", 370, 274, 26, 10, "plant"]],
            "bedroom": [["bed_" + hero, 46, 172, 60, 66, "bed"], ["nightstand", 98, 100, 28, 16, "alarm"], ["wardrobe", 154, 100, 56, 18, "wardrobe"], ["desk_" + hero, 292, 104, 72, 20, "computer"],
                        ["lamp", 370, 106, 20, 8, "lamp"], [bags, 330, 214, 46, 18, "beanbag"], ["plant", 34, 274, 26, 10, "plant"]],
            "bathroom": [["toilet", 60, 112, 28, 22, "toilet"], ["basin", 140, 98, 42, 16, "basin"], ["bathtub", 240, 118, 78, 26, "bathtub"], ["washer", 324, 102, 42, 18, "washer"], ["plant", 368, 274, 26, 10, "plant"]],
        }
        way = lambda area, d, to, at, label: {"area": area, "dir": d, "to": to, "at": at, "label": label}
        wide = ROOMS["living"][1]
        exits = {
            "living": [way([FRONT - 26, RH - 14, 52, 14], [0, 1], "town", [hx, hy + 22], "Outside"),
                       way([LAKESIDE - 26, RH - 14, 52, 14], [0, 1], "lake", [760, LH - 32], "Lake"),
                       way([0, y0, 26, tall], [-1, 0], hero + "_kitchen", [ROOMS["kitchen"][1] - 18, None], "Kitchen"),
                       way([wide - 26, y0, 26, tall], [1, 0], hero + "_game", [18, None], "Game room"),
                       *[way([x - 18, WALL, 36, 24], [0, -1], f"{hero}_{name}", [200, RH - 9], ROOMS[name][0]) for name, x in BACK.items()]],
            "kitchen": [way([ROOMS["kitchen"][1] - 26, y0, 26, tall], [1, 0], hero + "_living", [18, None], "Living room")],
            "game": [way([0, y0, 26, tall], [-1, 0], hero + "_living", [wide - 18, None], "Living room")],
            **{name: [way([174, RH - 14, 52, 14], [0, 1], hero + "_living", [x, WALL + 16], "Living room")] for name, x in BACK.items()},
        }
        for room, (title, width) in ROOMS.items():
            places[f"{hero}_{room}"] = {"w": width, "h": RH, "title": title, "props": props[room], "solid": [[0, 0, width, WALL + 6]], "exits": exits[room]}
    return places


THEMES = ("normal", "xmas", "lunar")


def job(task):
    theme, name = task
    if name == "ground":
        return ground(theme)
    if name == "arena":
        return arena(theme)
    if name == "lake":
        return lake(theme)
    if name == "zoo":
        return zoo(theme)
    if name == "moon":
        return draw_space.moon(theme)
    if name == "sky":
        return draw_dragon.sky(theme)
    if name in ("street", "foodstreet", "fair", "lucky", "avenue"):
        return draw_street.paved(theme, name, turf, details)
    if name == "mine":
        return draw_street.cave(theme)
    if name == "farm":
        return draw_farm.ground(theme, turf, details, path_look)
    if name == "club":
        return draw_more.clubroom(theme)
    if name in ("crops", "hunt"):
        return draw_more.field(theme, name, turf, details, path_look)
    if name in ("diner", "chips"):
        return draw_work.room(theme, name)
    return rooms(theme, name) if name in ROOMS else render(name, theme)


if __name__ == "__main__":
    import sys
    for name in ("spring", "summer", "autumn", "winter", "doom"):
        season(name).save(f"ui/season_{name}.png")
    draw_street.loose()
    draw_farm.loose()
    draw_lucky.loose()
    draw_more.loose()
    wanted = [t for t in THEMES if t in sys.argv[1:]] or THEMES  # "draw_world.py lunar" draws only that one
    only = [n for n in sys.argv[1:] if n not in THEMES]  # "draw_world.py wheel sky" draws only those pictures
    for theme in THEMES:
        os.makedirs("world/" + theme, exist_ok=True)
    art = {theme: {} for theme in THEMES}
    if wanted != THEMES or only:  # keep what is known about the others
        with open("../world.js") as f:
            art.update(json.loads(f.read().split("const WORLD = ", 1)[1].rstrip().rstrip(";"))["art"])
    with Pool(4) as pool:
        for done in pool.map(job, [(t, n) for t in wanted for n in ("ground", "arena", "lake", "zoo", "moon", "sky", "diner", "chips", "street", "foodstreet", "fair", "lucky", "mine", "farm", "avenue", "club", "crops", "hunt", *ROOMS, "centre", *SPRITES) if not only or n in only], 1):
            if done:
                art[done[0]][done[1]] = done[2]
    data = {"art": art, "homes": HOMES, "places": layout()}
    with open("../world.js", "w") as f:
        f.write("// Made by art/draw_world.py. Change the layout there, then run it again.\n")
        f.write("const WORLD = " + json.dumps(data, separators=(",", ":")).replace('"places"', '\n"places"').replace("],[", "],\n[") + ";\n")
