"""Things for people with a lot of coins: aircraft, the skyline where you build apartments, and
Coral Bay with its seaside mansions. draw_world.py uses this file. All designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly
import draw_park
from draw_street import WHITE, box, entry, star

Art = None  # draw_world.py puts its drawing class here
RAMP.update({
    "x_glass": [(36, 92, 150), (62, 142, 200), (120, 200, 236), (206, 244, 255)], "x_brick": [(140, 62, 58), (188, 92, 72), (224, 130, 92), (250, 178, 132)],
    "x_cream": [(196, 160, 132), (228, 200, 166), (248, 230, 200), (255, 248, 230)], "x_teal": [(22, 92, 104), (38, 134, 140), (78, 184, 180), (160, 232, 218)],
    "x_navy": [(24, 34, 74), (38, 56, 112), (60, 88, 160), (112, 148, 216)], "x_sand": [(206, 164, 112), (232, 198, 142), (250, 226, 176), (255, 244, 210)],
    "x_coral": [(188, 70, 84), (230, 106, 104), (252, 152, 134), (255, 204, 184)],
})
DOWN = 260                  # how much park lies above the skyline
SW, SH = 1880, 880 + DOWN   # the skyline
BW, BH = 2140, 980          # Coral Bay
VW, VH, VWALL = 1000, 640, 230  # inside a mansion
LOTS = [330 + i * 270 for i in range(6)]
LOTY = 620 + DOWN                  # the front of every building
WAYS = [*[x + 135 for x in LOTS[:-1]], 1836]  # where you can walk up to the park
VILLAS = [(290, 400), (710, 400), (1140, 400), (1570, 400)]
SHORE = 760
PANES = [(44, 30, 214, 178), (232, 30, 402, 178), (420, 30, 580, 178), (598, 30, 768, 178), (786, 30, 956, 178)]  # where the sea shows


# ---------- limousine and aircraft, looking right ----------
def craft(kind):  # the ground is at the bottom. The game adds rotors, the pilot and the glass
    if kind == "limo":
        s = Art(170, 66)
        s.part("s_white", poly([(6, 34), (16, 30), (36, 30), (44, 26), (104, 26), (116, 32), (158, 35), (164, 42), (162, 54), (8, 54), (4, 46)]), 7)
        s.part("dark", box(46, 24, 102, 31), 2)
        s.part("s_cyan", poly([(103, 30), (96, 16), (101, 16), (115, 32)]), 1)
        for x in (12, 28):
            s.part("x_navy", box(x, 34, x + 12, 40), 1, False)
        s.part("gold", box(8, 46, 160, 48), 1, False)
        s.part("s_banana", ell(159, 41, 4, 4), 1)
        s.part("red", box(4, 40, 8, 45), 1)
        s.part("gold", both(poly([(150, 33), (156, 24), (159, 33)])), 1)
        for x in (32, 132):
            s.part("dark", ell(x, 53, 10, 10), 3)
            s.part("gold", ell(x, 53, 6, 6), 2)
            s.dots(WHITE, [(x, 53), (x - 1, 52)])
        return s, (72, 63)
    if kind == "balloon":  # the pilot stands behind the edge of the basket
        s = Art(130, 190)
        ramps = ("x_coral", "s_banana", "s_cyan", "s_banana", "x_coral")
        s.part("x_coral", both(ell(65, 56, 54, 52), poly([(16, 74), (114, 74), (82, 120), (48, 120)])), 12)
        for i, (w, r) in enumerate(((38, "s_banana"), (21, "s_cyan"), (8, "s_white"))):
            s.part(r, both(ell(65, 56, w, 51), poly([(65 - w * 0.94, 74), (65 + w * 0.94, 74), (65 + w * 0.3, 119), (65 - w * 0.3, 119)])), 5, False)
        s.part("s_pink", star(65, 58, 15), 3)
        s.dots(WHITE, [(30 + i // 3, 40 - i) for i in range(18)] + [(31 + i // 3, 40 - i) for i in range(18)])
        s.part("gold", box(46, 117, 84, 122), 2)
        s.dots(RAMP["s_choco"][0], [(48 + round((y - 122) * -0.02), y) for y in range(122, 160)] + [(82, y) for y in range(122, 160)])
        s.part("wood", poly([(42, 158), (88, 158), (84, 186), (46, 186)]), 5)
        s.dots(RAMP["wood"][0], [(x, y) for y in range(163, 185, 5) for x in range(46, 85) if (x + y) % 8 < 5])
        s.part("s_choco", box(39, 155, 91, 160), 2)
        return s, (65, 187)
    if kind in ("heli", "goldheli"):
        gold = kind == "goldheli"
        body, trim = ("gold", "s_night") if gold else ("red", "s_white")
        s = Art(170, 92)
        s.part(body, poly([(66, 44), (18, 30), (6, 30), (4, 38), (62, 62)]), 4)
        s.part(trim, both(poly([(8, 32), (2, 12), (13, 12), (22, 32)]), poly([(16, 40), (6, 48), (28, 44)])), 3)
        s.part(body, both(ell(94, 56, 42, 21), box(62, 40, 100, 74)), 10)
        s.part(trim, poly([(56, 57), (134, 60), (131, 65), (58, 63)]), 1, False)
        s.part("x_glass", poly([(118, 40), (136, 52), (135, 58), (116, 56)]), 3)
        s.part("dark", box(76, 36, 116, 41), 2)
        s.part(trim, both(box(64, 28, 72, 42), box(58, 34, 78, 42)), 3)
        s.part("steely", both(box(76, 74, 79, 84), box(106, 74, 109, 84), box(60, 83, 130, 87), poly([(128, 83), (138, 79), (140, 82), (130, 87)])), 2)
        if gold:
            s.part("c_ruby", star(84, 52, 6), 1)
        else:
            s.part("s_banana", star(82, 51, 6), 1)
        s.dots((255, 90, 90), [(7, 11), (8, 11)])
        return s, (94, 88)
    if kind == "plane":  # an open biplane
        s = Art(170, 100)
        s.part("s_banana", poly([(14, 54), (6, 24), (22, 24), (36, 52)]), 4)
        s.part("x_teal", poly([(10, 52), (50, 44), (118, 42), (146, 50), (148, 64), (118, 74), (60, 72), (12, 60)]), 9)
        s.part("s_white", poly([(12, 57), (60, 61), (146, 58), (146, 61), (60, 65), (14, 60)]), 1, False)
        s.part("dark", box(70, 41, 104, 46), 2)
        s.part("s_cyan", poly([(105, 44), (100, 33), (104, 33), (113, 43)]), 1)
        s.part("s_banana", poly([(56, 64), (124, 64), (132, 70), (126, 74), (50, 74)]), 4)
        s.part("red", ell(66, 69, 4, 3), 1)
        s.part("steely", both(ell(146, 57, 6, 9)), 3)
        s.part("gold", ell(152, 57, 4, 4), 2)
        s.part("steely", both(poly([(88, 74), (92, 74), (84, 88), (80, 88)]), poly([(108, 74), (112, 74), (118, 88), (114, 88)])), 1)
        for x in (82, 116):
            s.part("dark", ell(x, 89, 7, 7), 2)
            s.part("s_banana", ell(x, 89, 3, 3), 1)
        s.part("dark", ell(24, 66, 4, 4), 1)
        return s, (88, 96)
    s = Art(210, 100)  # a private jet
    s.part("x_navy", poly([(22, 48), (4, 12), (24, 12), (54, 44)]), 5)
    s.part("gold", poly([(8, 20), (6, 14), (25, 14), (30, 20)]), 1, False)
    s.part("s_white", poly([(10, 46), (40, 40), (140, 38), (172, 46), (194, 60), (196, 66), (170, 74), (60, 76), (24, 64)]), 10)
    s.part("x_navy", poly([(16, 56), (60, 63), (194, 63), (190, 69), (168, 74), (60, 76), (26, 64)]), 4, False)
    s.part("gold", poly([(12, 53), (60, 61), (195, 61), (195, 63), (60, 63.5), (14, 56)]), 1, False)
    for x in range(56, 100, 14):
        s.part("x_glass", ell(x, 51, 4, 5), 2)
    s.part("dark", box(112, 36, 146, 41), 2)
    s.part("x_glass", poly([(152, 41), (172, 47), (180, 53), (154, 51)]), 2)
    s.part("steely", both(ell(40, 50, 17, 8)), 4)
    s.part("dark", ell(55, 50, 3, 6), 1)
    s.part("s_grave", poly([(76, 66), (116, 66), (70, 86), (50, 86)]), 4)
    s.part("gold", poly([(56, 83), (74, 83), (70, 87), (50, 87)]), 1)
    s.part("steely", both(box(158, 74, 160, 88), box(92, 74, 94, 88)), 1)
    for x in (93, 159):
        s.part("dark", ell(x, 90, 5, 5), 2)
    return s, (118, 95)


# ---------- the skyline: a building is a foot, floors and a roof ----------
SIZE = {"cosy": (186, 38, 36), "tower": (170, 34, 34), "sky": (178, 27, 40)}  # width, one floor, the foot


def piece(what):
    kind, part = what.split("_")
    w, h, foot = SIZE[kind]
    m = w / 2
    wall, trim, frame = {"cosy": ("x_brick", "x_cream", "s_white"), "tower": ("x_cream", "x_teal", "x_teal"), "sky": ("x_navy", "gold", "gold")}[kind]
    if part == "floor":
        s = Art(w + 10, h + 3)
        s.part(wall if kind != "sky" else "x_glass", box(5, 0, w + 5, h + 2), 5)
        if kind == "cosy":  # little balconies with flowers
            for i in range(4):
                x = 30 + i * 45
                s.part(frame, box(x - 12, 5, x + 12, 28), 2)
                s.part("x_glass", box(x - 9, 8, x + 9, 27), 3, False)
                s.part(frame, box(x - 1, 8, x + 1, 27), 1, False)
                s.part("leaf", both(ell(x - 7, 29, 5, 4), ell(x, 28, 5, 4), ell(x + 7, 29, 5, 4)), 2)
                s.dots((255, 120, 170), [(x - 8, 27), (x + 1, 26), (x + 7, 27)])
                s.part("x_cream", box(x - 13, 31, x + 13, 35), 2)
            s.dots(RAMP[wall][0], [(x, y) for y in (12, 24) for x in range(8, w + 3) if x % 14 < 5 and min(abs(x - 30 - i * 45) for i in range(4)) > 14])
        elif kind == "tower":  # round balconies
            for i in range(3):
                x = 34 + i * 56
                s.part("x_glass", box(x - 20, 4, x + 20, 26), 4)
                s.dots(WHITE, [(x - 14 + k, 20 - k) for k in range(12)] + [(x - 13 + k, 20 - k) for k in range(12)])
                s.part(trim, box(x - 1, 4, x + 1, 26), 1, False)
                s.part(trim, both(box(x - 22, 24, x + 22, 32), ell(x, 31, 22, 3)), 3)
            s.part("s_white", box(5, h - 1, w + 5, h + 2), 1, False)
        else:  # glass from edge to edge
            for i in range(9):
                x = 5 + i * w / 8
                s.part(trim, box(x - 1, 0, x + 1, h + 2), 1, False)
            s.dots(WHITE, [(12 + (i * 23) % (w - 10) + k, 18 - k) for i in range(5) for k in range(10)])
            s.part("x_navy", box(5, h - 4, w + 5, h + 2), 2, False)
            s.dots(RAMP["gold"][2], [(x, h - 4) for x in range(5, w + 6)])
        for x in (5, w + 5):
            s.dots(OUT, [(x, y) for y in range(h + 3)])
        return s, (w // 2 + 5, h)
    if part == "foot":
        s = Art(w + 26, foot + 8)
        s.part("s_grave" if kind != "sky" else "x_navy", box(8, 4, w + 18, foot + 2), 5)
        c = m + 13
        if kind == "cosy":
            s.part("wood", box(c - 13, 8, c + 13, foot + 2), 4)
            s.part("s_banana", box(c - 8, 12, c + 8, 22), 2)
        else:
            s.part("s_banana", box(c - 26, 8, c + 26, foot + 2), 4)
            s.part(trim, both(box(c - 30, 4, c + 30, 9), box(c - 1, 8, c + 1, foot + 2)), 2)
        for d in (-1, 1):
            s.part("x_glass", box(c + d * 60 - 18, 10, c + d * 60 + 18, foot - 4), 3)
            s.part("leaf", both(ell(c + d * 88, foot - 4, 8, 9)), 3)
        s.part("stone", box(4, foot, w + 22, foot + 6), 2)
        return s, (int(c), foot + 4)
    s = Art(w + 30, 74)  # the roof
    c = m + 15
    if kind == "cosy":
        s.part("x_teal", poly([(4, 70), (26, 34), (w + 4, 34), (w + 26, 70)]), 7)
        s.dots(RAMP["x_teal"][0], [(x, y) for y in range(40, 68, 7) for x in range(12, w + 20) if (x + y) % 11 < 6])
        for d in (-1, 1):
            s.part("x_brick", poly([(c + d * 44 - 16, 62), (c + d * 44, 36), (c + d * 44 + 16, 62)]), 3)
            s.part("s_banana", ell(c + d * 44, 54, 5, 5), 2)
        s.part("x_brick", box(c + 14, 16, c + 28, 40), 3)
        s.part("x_cream", box(c + 11, 12, c + 31, 18), 2)
    elif kind == "tower":  # a garden and a pool on top
        s.part("x_teal", box(12, 60, w + 18, 70), 4)
        s.part("s_cyan", box(24, 54, 84, 61), 2)
        s.part("s_white", box(20, 58, 88, 63), 1)
        s.part("leaf", both(ell(112, 48, 13, 13), ell(132, 52, 11, 10), ell(152, 47, 13, 14)), 5)
        s.part("s_pink", poly([(48, 38), (72, 38), (60, 28)]), 2)
        s.part("s_white", box(59, 36, 61, 56), 1)
    else:  # steps, and a needle
        s.part("x_navy", box(12, 58, w + 18, 70), 4)
        s.part("x_glass", box(38, 44, w - 8, 59), 4)
        s.part("gold", both(box(36, 42, w - 6, 46), box(c - 3, 4, c + 3, 44), poly([(c - 18, 44), (c, 22), (c + 18, 44)])), 3)
        s.part("c_ruby", ell(c, 5, 4, 4), 2)
    return s, (int(c), 70)


def crane():
    s = Art(170, 200)
    s.part("s_banana", both(box(34, 22, 44, 196)), 3)
    s.dots(RAMP["s_banana"][0], [(35 + (y % 16 if y % 32 < 16 else 16 - y % 16) // 2, y) for y in range(30, 194)])
    s.part("s_banana", both(poly([(2, 30), (164, 30), (164, 36), (2, 38)]), poly([(36, 30), (39, 8), (42, 30)])), 3)
    s.dots(RAMP["s_banana"][0], [(x, 32 + (x % 8) // 2) for x in range(6, 162)])
    s.dots(OUT, [(39 + i, 8 + round(i * 0.18)) for i in range(120)] + [(39 - i, 8 + round(i * 0.6)) for i in range(34)])
    s.part("s_grave", box(2, 36, 22, 52), 3)
    s.part("x_coral", box(44, 38, 62, 56), 3)
    s.part("x_glass", box(50, 41, 61, 50), 2)
    s.part("stone", box(22, 190, 56, 199), 3)
    return s, (39, 198)


def buildoffice():  # a site office made of two boxes, with a hard hat on top
    s = Art(210, 220)
    s.part("s_banana", both(ell(104, 48, 42, 34), box(62, 46, 146, 58)), 9)
    s.part("s_banana", both(box(98, 12, 110, 50), poly([(52, 56), (156, 56), (164, 64), (48, 64)])), 3)
    s.part("s_white", box(22, 66, 186, 130), 7)
    s.part("x_teal", box(12, 130, 198, 204), 8)
    s.dots(RAMP["x_teal"][0], [(x, y) for x in range(18, 196, 9) for y in range(136, 202)])
    for x in (50, 158):
        s.part("x_glass", box(x - 17, 80, x + 17, 112), 4)
        s.part("s_banana", both(box(x - 20, 110, x + 20, 115)), 1)
    s.part("dark", box(76, 82, 132, 108), 2)
    s.part("s_banana", both(box(84, 98, 92, 104), box(95, 92, 103, 104), box(106, 86, 114, 104), poly([(118, 96), (124, 84), (130, 96)])), 1, False)
    s.part("x_glass", box(26, 148, 62, 178), 4)
    entry(s, 104, 202, "s_banana")
    s.part("wood", poly([(140, 160), (184, 160), (180, 166), (144, 166)]), 2)
    s.part("s_white", box(146, 146, 178, 160), 2)
    s.dots(RAMP["x_navy"][2], [(150 + i, 156 - (i % 9)) for i in range(26)])
    s.part("stone", box(6, 202, 204, 210), 3)
    return s, (104, 208)


def lotsign():
    s = Art(66, 66)
    s.part("wood", both(box(14, 30, 19, 62), box(47, 30, 52, 62)), 2)
    s.part("s_banana", box(4, 6, 62, 38), 4)
    s.part("s_white", box(8, 10, 58, 34), 2, False)
    return s, (33, 62)


# ---------- Coral Bay ----------
def palm():
    s = Art(130, 150)
    s.part("wood", poly([(60, 146), (72, 146), (74, 104), (82, 62), (74, 60), (64, 100)]), 4)
    s.dots(RAMP["wood"][0], [(62 + i + (146 - y) // 9, y) for y in range(70, 146, 8) for i in range(10)])
    for i, (dx, dy) in enumerate(((-58, 6), (-48, -26), (-14, -46), (30, -40), (50, -8), (40, 24), (-40, 30))):
        a, b = 76 + dx, 58 + dy
        mx, my = 76 + dx * 0.5, 50 + dy * 0.7
        s.part("leaf", both(poly([(76, 56), (mx - 3, my - 9), (a, b), (mx + 3, my + 8)])), 4)
    s.part("s_choco", both(ell(70, 64, 6, 6), ell(82, 66, 6, 6), ell(76, 70, 6, 6)), 2)
    return s, (66, 146)


def lounger():
    s = Art(88, 46)
    s.part("wood", both(box(8, 32, 80, 36), box(14, 34, 18, 44), box(68, 34, 72, 44)), 2)
    s.part("s_cyan", both(poly([(8, 32), (2, 10), (12, 8), (22, 28), (80, 28), (82, 33)])), 4)
    s.part("s_white", ell(10, 14, 6, 5), 2)
    return s, (44, 43)


def boombox():
    s = Art(70, 60)
    s.part("s_white", both(box(16, 6, 54, 10), box(16, 8, 20, 22), box(50, 8, 54, 22)), 2)
    s.part("s_pink", box(4, 18, 66, 52), 5)
    for x in (19, 51):
        s.part("dark", ell(x, 36, 11, 11), 3)
        s.part("s_cyan", ell(x, 36, 6, 6), 2)
    s.part("s_banana", box(30, 24, 40, 30), 1)
    s.dots(WHITE, [(x, y) for x in (31, 34, 37) for y in (36, 40, 44)])
    return s, (35, 54)


def surfboards():
    s = Art(80, 110)
    for x, r, t in ((20, "x_coral", "s_white"), (42, "s_banana", "s_pink"), (62, "s_cyan", "s_white")):
        s.part(r, ell(x, 52, 10, 46), 5)
        s.part(t, box(x - 2, 10, x + 2, 94), 1, False)
        s.part(t, star(x, 46, 7), 1)
    s.part("x_sand", ell(41, 100, 38, 7), 3)
    return s, (41, 103)


def hangar():  # the aircraft shop
    s = Art(330, 250)
    s.part("s_white", both(ell(165, 130, 150, 104), box(15, 128, 315, 232)), 12)
    s.part("x_navy", both(ell(165, 136, 128, 84), box(37, 134, 293, 232)), 6)
    s.part("dark", box(48, 146, 282, 232), 3, False)
    s.part("s_banana", both(*[ell(x, 150, 4, 3) for x in range(70, 270, 32)]), 1, False)
    im, (ax, ay) = craft("heli")
    s.px[228 - ay:228 - ay + im.h, 172 - ax:172 - ax + im.w][im.px[..., 3] > 0] = im.px[im.px[..., 3] > 0]
    s.part("steely", poly([(100, 172), (240, 168), (240, 171), (100, 176)]), 1)
    s.part("gold", both(box(92, 36, 238, 74)), 5)
    s.part("x_navy", box(97, 41, 233, 69), 3, False)
    im, (ax, ay) = craft("jet")
    small = np.array(Image.fromarray(im.px).resize((im.w // 2, im.h // 2), 0))
    m = small[..., 3] > 0
    s.px[31:31 + small.shape[0], 112:112 + small.shape[1]][m] = small[m]
    s.part("s_grave", box(8, 230, 322, 240), 3)
    return s, (165, 236)


def mansion(k):
    k = int(k)
    s = Art(390, 270)
    G = 250
    m = 195
    wall, trim, warm = (("x_cream", "x_coral", "wood"), ("s_white", "x_teal", "wood"), ("x_cream", "x_navy", "gold"), ("s_white", "gold", "s_pink"))[k]
    half = (112, 136, 160, 180)[k]

    def glassy(x0, y0, x1, y1, bars=3):
        s.part("s_white", box(x0 - 3, y0 - 3, x1 + 3, y1 + 3), 2)
        s.part("x_glass", box(x0, y0, x1, y1), 6)
        s.dots(WHITE, [(x0 + 5 + i + b * 26, y1 - 6 - i) for b in range(max(1, int((x1 - x0) // 40))) for i in range(int(min(18, y1 - y0 - 10)))])
        for i in range(1, bars):
            x = x0 + (x1 - x0) * i / bars
            s.part("s_white", box(x - 1, y0, x + 1, y1), 1, False)

    if k == 0:  # a beach house with a warm roof
        s.part(wall, box(m - half, 140, m + half, G - 8), 8)
        s.part(trim, poly([(m - half - 16, 144), (m - half + 22, 84), (m + half - 22, 84), (m + half + 16, 144)]), 8)
        s.dots(RAMP[trim][0], [(x, y) for y in range(92, 142, 8) for x in range(m - half, m + half) if (x + y) % 13 < 7 and abs(x - m) < half - 22 + (y - 84) * 0.6])
        s.part(wall, poly([(m - 34, 124), (m, 78), (m + 34, 124)]), 4)
        glassy(m - 13, 100, m + 13, 122, 2)
        glassy(m - 98, 162, m - 34, 222)
        glassy(m + 34, 162, m + 98, 222)
    else:  # flat white decks on top of each other
        s.part(wall, box(m - half, 162, m + half, G - 8), 8)
        s.part("s_white", box(m - half - 10, 154, m + half + 10, 166), 3)
        shift = (0, -26, 22, 0)[k]
        w2 = half * (0.62 if k < 3 else 0.7)
        s.part(wall, box(m + shift - w2, 94, m + shift + w2, 156), 8)
        s.part(trim, box(m + shift - w2 - 10, 84, m + shift + w2 + 10, 97), 3)
        glassy(m + shift - w2 + 12, 106, m + shift + w2 - 12, 146, 5)
        s.part("s_white", box(m - half - 6, 146, m + half + 6, 149), 1)
        for x in range(m - half, m + half + 1, 14):
            s.part("s_white", box(x - 0.8, 147, x + 0.8, 156), 1, False)
        glassy(m - half + 14, 178, m - 38, 226, 4)
        glassy(m + 38, 178, m + half - 14, 226, 4)
        if k == 1:
            s.part("wood", box(m + 58, 166, m + 68, G - 8), 2)
            s.part("s_pink", both(poly([(m + 60, 132), (m + 104, 132), (m + 82, 116)])), 3)
            s.part("s_white", box(m + 81, 130, m + 83, 154), 1)
        if k >= 2:
            s.part(wall, box(m + shift - 58, 38, m + shift + 58, 86), 6)
            s.part(trim, box(m + shift - 68, 30, m + shift + 68, 41), 3)
            glassy(m + shift - 46, 50, m + shift + 46, 80, 4)
        if k == 3:  # a dome, golden columns and a helipad
            s.part("gold", ell(m, 26, 30, 22), 6)
            s.part("s_white", box(m - 70, 28, m + 70, 41), 3)
            s.part("gold", both(box(m - 2, 0, m + 2, 8), ell(m, 4, 4, 4)), 1)
            for x in (-half + 6, -30, 30, half - 6):
                s.part("gold", box(m + x - 5, 166, m + x + 5, G - 8), 3)
                s.part("gold", both(box(m + x - 8, 164, m + x + 8, 170), box(m + x - 8, G - 13, m + x + 8, G - 8)), 2)
            for d in (-1, 1):
                s.part("s_cyan", both(ell(m + d * 104, G - 4, 34, 6)), 2)
    entry(s, m, G - 7, warm if warm in RAMP else "wood")
    s.part("stone", box(m - half - 8, G - 9, m + half + 8, G), 3)
    for d in (-1, 1):
        s.part("leaf", both(ell(m + d * (half - 8), G - 12, 14, 11), ell(m + d * (half - 28), G - 9, 10, 8)), 4)
        s.dots((255, 130, 180), [(m + d * (half - 8) + i, G - 16 + abs(i) % 5) for i in (-7, -2, 3, 8)])
    return s, (m, G - 3)


# ---------- inside ----------
def hifi():
    s = Art(120, 90)
    s.part("wood", box(14, 40, 106, 76), 6)
    s.part("dark", both(box(20, 76, 25, 86), box(95, 76, 100, 86)), 1)
    s.part("s_banana", both(box(22, 46, 56, 70), box(64, 46, 98, 70)), 3)
    for i in range(9):
        s.part(("x_coral", "x_teal", "s_pink", "x_navy")[i % 4], box(25 + i * 3.4, 49, 27.6 + i * 3.4, 69), 1, False)
        s.part(("x_navy", "x_coral", "s_white", "x_teal")[i % 4], box(67 + i * 3.4, 49, 69.6 + i * 3.4, 69), 1, False)
    s.part("x_cream", box(24, 30, 80, 41), 3)
    s.part("dark", ell(48, 30, 21, 6), 2)
    s.part("x_coral", ell(48, 30, 6, 2.4), 1)
    s.part("steely", both(poly([(72, 18), (76, 18), (60, 30), (57, 28)]), ell(74, 20, 4, 4)), 1)
    s.part("gold", both(poly([(88, 34), (92, 34), (94, 16), (114, 0), (80, 2), (88, 18)])), 4)
    return s, (60, 84)


def hottub():
    s = Art(190, 100)
    s.part("wood", both(ell(95, 62, 90, 34), box(5, 56, 185, 66)), 8)
    s.dots(RAMP["wood"][0], [(x, y) for x in range(12, 180, 12) for y in range(66, 92) if ((x - 95) / 90) ** 2 + ((y - 62) / 34) ** 2 < 0.94])
    s.part("s_white", ell(95, 48, 90, 34), 4)
    s.part("s_cyan", ell(95, 49, 78, 26), 7)
    s.dots(WHITE, [(95 + round(60 * math.cos(i * 2.4) * (0.3 + i % 7 / 10)), 49 + round(18 * math.sin(i * 2.4) * (0.3 + i % 7 / 10))) for i in range(40)])
    return s, (95, 95)


def telescope():
    s = Art(80, 96)
    s.part("wood", both(poly([(38, 50), (42, 50), (24, 92), (19, 92)]), poly([(38, 50), (42, 50), (62, 92), (57, 92)]), box(38, 50, 42, 94)), 2)
    s.part("gold", poly([(8, 56), (4, 46), (62, 14), (70, 26)]), 5)
    s.part("x_navy", poly([(56, 14), (66, 8), (76, 26), (66, 32)]), 3)
    return s, (40, 93)


def luxsofa():
    s = Art(170, 78)
    s.part("x_teal", both(ell(28, 34, 20, 24), ell(142, 34, 20, 24), box(26, 10, 144, 44)), 7)
    s.dots(RAMP["gold"][2], [(x, y) for x in range(44, 132, 16) for y in (20, 21, 32, 33)])
    s.part("x_teal", box(24, 40, 146, 58), 6)
    s.part("s_banana", poly([(40, 24), (62, 28), (58, 46), (38, 42)]), 3)
    s.part("x_coral", poly([(112, 28), (134, 24), (134, 42), (114, 46)]), 3)
    s.part("gold", both(box(24, 58, 146, 61), box(28, 60, 32, 72), box(138, 60, 142, 72)), 1)
    return s, (85, 70)


def minibar():
    s = Art(120, 104)
    s.part("s_night", box(10, 48, 110, 96), 7)
    s.part("gold", both(box(6, 44, 114, 50), box(16, 58, 104, 60)), 2)
    s.part("wood", box(18, 8, 102, 12), 2)
    s.part("wood", box(18, 27, 102, 30), 1)
    for i in range(7):
        c = ("s_pink", "s_cyan", "s_banana", "x_coral", "s_lime")[i % 5]
        s.part(c, both(box(23 + i * 11, 34, 30 + i * 11, 45), box(25 + i * 11, 30, 28 + i * 11, 36)), 2)
        s.part("x_glass", poly([(23 + i * 11, 17), (31 + i * 11, 17), (27 + i * 11, 26)]), 1)
    return s, (60, 98)


def villaroom(theme, k):
    walls = (((255, 236, 214), (250, 222, 194), (232, 150, 120)), ((226, 244, 240), (208, 234, 230), (78, 170, 168)), ((222, 226, 246), (206, 212, 238), (70, 96, 168)), ((255, 246, 226), (252, 236, 206), (222, 170, 50)))[k]
    floors = (((222, 172, 126), (206, 154, 110), (180, 128, 92)), ((236, 208, 170), (224, 194, 154), (200, 166, 126)), ((226, 228, 240), (210, 214, 230), (184, 190, 212)), ((250, 244, 238), (238, 228, 222), (216, 196, 172)))[k]
    y, x = np.mgrid[0:VH, 0:VW]
    px = np.zeros((VH, VW, 3), np.uint8)
    px[:] = floors[0]
    if k < 2:  # boards
        row = (y - VWALL) // 20
        px[(row * 7 + (x + row * 53) // 96) % 3 == 0] = floors[1]
        px[((y - VWALL) % 20 == 0) | ((x + row * 53) % 96 == 0)] = floors[2]
    else:  # polished stone
        tile = ((x // 64) + ((y - VWALL) // 44)) % 2 == 0
        px[tile] = floors[1]
        px[(x % 64 == 0) | ((y - VWALL) % 44 == 0)] = floors[2]
        px[((x + y * 2) % 190 < 5) & tile] = (255, 255, 255)
    px[:VWALL] = walls[0]
    px[:VWALL][((x // 26) % 2 == 0)[:VWALL]] = walls[1]
    px[VWALL - 26:VWALL] = walls[2]
    px[VWALL - 26:VWALL - 22] = tuple(min(255, v + 50) for v in walls[2])
    px[:14] = walls[2]
    for x0, y0, x1, y1 in PANES:
        px[y0 - 9:y1 + 9, x0 - 9:x1 + 9] = OUT
        px[y0 - 7:y1 + 7, x0 - 7:x1 + 7] = (255, 252, 246)
        px[y0 - 2:y1 + 2, x0 - 2:x1 + 2] = (190, 180, 210)
        px[y0:y1, x0:x1] = (110, 190, 230)
        for i in range(70):  # light on the floor
            yy = VWALL + 14 + i
            sx = int(i * 0.5)
            px[yy, x0 + sx:x1 + sx] = np.minimum(255, px[yy, x0 + sx:x1 + sx].astype(int) + 12)
    d = np.hypot((x - 500) / 250, (y - 440) / 96)  # a big rug
    for edge, c in ((1.03, OUT), (1.01, walls[2]), (0.9, (255, 250, 240)), (0.84, walls[1]), (0.4, walls[2]), (0.35, (255, 250, 240))):
        px[d < edge] = c
    for i in range(10):
        px[VWALL + i] = (px[VWALL + i] * (0.62 + i * 0.035)).astype(np.uint8)
    px[VWALL - 2:VWALL] = OUT
    px[-14:, 455:545] = walls[2]
    px[-5:] = px[:, :4] = px[:, -4:] = px[:3] = OUT
    if theme != "normal":  # garlands or red lanterns over the windows
        for gx in range(16, VW, 14):
            c = ((214, 48, 58), (250, 200, 70), (60, 150, 90))[(gx // 14) % 3] if theme == "xmas" else (222, 54, 48)
            gy = 14 + int(6 * abs(math.sin(gx / 60)))
            px[(x - gx) ** 2 + (y - gy) ** 2 < 20] = c
    Image.fromarray(px).quantize(110).save(f"world/{theme}/villa{k}.png")


# ---------- grounds ----------
def ground(theme, name, turf, details):
    xmas = theme == "xmas"
    w, h = (SW, SH) if name == "skyline" else (BW, BH)
    rng = np.random.default_rng(211 if name == "skyline" else 223)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((h, w)), size))
    fine, wide = noise(5), noise(26)
    px = turf(wide, fine, xmas).copy()
    cold = lambda c: tuple(int(v * 0.6 + q * 0.4) for v, q in zip(c, (236, 242, 252))) if xmas else c
    if name == "skyline":
        y = y - DOWN
        pave, dark, joint = cold((226, 222, 236)), cold((210, 204, 226)), cold((184, 176, 208))
        on = y > 470 + fine * 2
        px[y > 464 + fine * 2] = joint
        px[on] = pave
        px[on & ((x // 40 + y // 28) % 2 == 0)] = dark
        px[on & ((x % 40 < 1) | (y % 28 < 1))] = joint
        for lx in LOTS:  # dug earth behind a low kerb
            d = np.maximum(np.abs(x - lx) - 112, np.abs(y - 566) - 62)
            px[d < 4] = joint
            px[d < 0] = cold((255, 210, 90))
            px[(d < 0) & ((x + y) % 24 < 12)] = (70, 60, 96)
            px[d < -5] = (150, 104, 82)
            px[(d < -5) & (fine > 0.1)] = (172, 122, 94)
            px[(d < -5) & (fine < -0.3)] = (124, 82, 70)
        road = np.abs(y - 778) < 58
        px[np.abs(y - 778) < 64] = cold((250, 246, 252))
        px[np.abs(y - 778) < 60] = joint
        px[road] = (98, 92, 130)
        px[road & (fine > 0.3)] = (106, 100, 140)
        px[(np.abs(y - 778) < 3) & (x % 70 < 40)] = (255, 226, 120)
        # the investment park: a path along the four sites, and ways down between the buildings
        way = np.minimum(np.abs(y - 82) - 36, np.where(y > 82, np.min([np.abs(x - q) for q in WAYS], axis=0) - 21, 99)) + fine * 4
        way = np.where(y < 464, way, 99)
        px[way < 5] = cold((196, 158, 122))
        px[way < 1] = cold((240, 214, 168))
        px[(way < 1) & (fine > 0.3)] = cold((230, 200, 152))
        for sx, sy in draw_park.SITES:  # a round lawn with a white kerb for each of them
            d = np.hypot((x - sx) / 150, (y + DOWN - sy + 22) / 46)
            px[d < 1.04] = cold((250, 246, 252))
            px[d < 1] = cold((150, 216, 124))
            px[(d < 1) & ((x // 22) % 2 == 0)] = cold((136, 204, 114))
        free = (y < 450) & (way > 8) & (np.min([np.hypot((x - sx) / 150, (y + DOWN - sy + 22) / 46) for sx, sy in draw_park.SITES], axis=0) > 1.1)
    else:  # a boardwalk, the beach and the sea
        sand = [cold(c) for c in ((250, 226, 176), (244, 214, 160), (232, 198, 142), (255, 240, 204))]
        edge = 520 + 10 * np.sin(x / 90) + fine * 4
        px[y > edge - 6] = sand[2]
        beach = y > edge
        px[beach] = sand[0]
        px[beach & (fine > 0.25)] = sand[1]
        px[beach & (np.sin(y / 5 + np.sin(x / 40) * 2) > 0.93) & (wide > 0.1)] = sand[1]
        px[beach & (rng.random(x.shape) > 0.997)] = sand[3]
        deck = np.abs(y - 452) < 44
        for q, c in ((50, (110, 70, 84)), (47, (178, 126, 98))):
            px[np.abs(y - 452) < q] = c
        px[deck] = (222, 172, 126)
        px[deck & ((x // 18).astype(int) % 3 == 0)] = (210, 158, 114)
        px[deck & (x % 18 < 1)] = (164, 112, 88)
        shore = SHORE + 9 * np.sin(x / 120) + 5 * np.sin(x / 47)
        px[y > shore - 26] = sand[2]
        for q, c in ((0, (150, 226, 226)), (24, (104, 206, 218)), (66, (70, 178, 210)), (124, (52, 146, 196))):
            px[y > shore + q + fine * 5] = c
        d = np.hypot((x - 1960) / 118, (y - 620) / 46)  # the helipad
        for q, c in ((1.04, sand[2]), (1, (112, 108, 142)), (0.86, (255, 220, 90)), (0.79, (112, 108, 142))):
            px[d < q] = c
        px[(d < 0.79) & (((np.abs(np.abs(x - 1960) - 26) < 7) & (np.abs(y - 620) < 20)) | ((np.abs(x - 1960) < 26) & (np.abs(y - 620) < 4)))] = (255, 255, 255)
        free = y < 390
    details(px, free, rng, xmas)
    Image.fromarray(px).quantize(110).save(f"world/{theme}/{name}.png")


PLAIN = (crane, buildoffice, lotsign, palm, lounger, boombox, surfboards, hangar, hifi, hottub, telescope, luxsofa, minibar)
FLYERS = ("limo", "balloon", "heli", "plane", "jet", "goldheli")
SPRITES = {**{f.__name__: (f, "") for f in PLAIN}, **{f"mansion{k}": (mansion, str(k)) for k in range(4)}, **{f"ride_{k}s": (craft, k) for k in FLYERS},
           **{f"flat_{k}_{p}": (piece, f"{k}_{p}") for k in SIZE for p in ("foot", "floor", "roof")}}
SNOWY = ("buildoffice", "lotsign", "palm", "hangar", "mansion0", "mansion1", "mansion2", "mansion3", "flat_cosy_roof", "flat_tower_roof", "flat_sky_roof")


def layout():
    trees = [["tree", x + (x * 7) % 17, y + (x * 3) % 15, 20, 10, ""] for y, step in ((104, 74), (510, 82), (650, 74)) for x in range(30, SW, step)]
    trees = [t for t in trees if (min(abs(t[1] - q) for q in WAYS) > 44 if t[2] > 300 else min(abs(t[1] - q) for q, _ in draw_park.SITES) > 150)]
    out = {"skyline": {"w": SW, "h": SH, "title": "Skyline district", "solid": [[0, 0, SW, 274], [0, 390, 218, 345], *[[x - 112, 390, 224, 498] for x in LOTS]], "lots": [[x, LOTY] for x in LOTS], "down": DOWN, "sites": [list(q) for q in draw_park.SITES],
                       "props": [["buildoffice", 116, 650 + DOWN, 196, 40, "buildoffice"], *[["lotsign", x - 84, 654 + DOWN, 40, 8, f"lot{i}"] for i, x in enumerate(LOTS)], *[["lotsign", x - 128, y + 14, 40, 8, f"park{i}"] for i, (x, y) in enumerate(draw_park.SITES)], *trees,
                                 *[["lamp_post", x, 700 + DOWN, 14, 8, ""] for x in range(195, SW - 40, 270)], *[["lamp_post", x, 392, 14, 8, ""] for x in (110, 330, 600, 870, 1140, 1410, 1680)], *[["bench", x, 312, 60, 10, "bench"] for x in (480, 940, 1400)], *[["flowerbox", x, 868 + DOWN, 74, 14, ""] for x in range(160, SW, 300)]],
                       "exits": [{"area": [0, 720 + DOWN, 26, 110], "dir": [-1, 0], "to": "avenue", "at": [1246, 520], "label": "Golden avenue"}, {"area": [SW - 26, 720 + DOWN, 26, 110], "dir": [1, 0], "to": "bay", "at": [34, 452], "label": "Coral Bay"}]}}
    half = (120, 144, 168, 188)
    beach = [["palm", x, 552 + (x * 7) % 26, 16, 8, ""] for x in range(110, BW - 330, 236)] + [["palm", x, 392 - (x % 3) * 8, 16, 8, ""] for x in (60, 488, 913, 1345, 1788, 2110)]
    beach += [["parasol", x, 672, 30, 10, ""] for x in (360, 820, 1290, 1660)] + [["lounger", x + d, 690, 76, 12, "bench"] for x in (360, 820, 1290, 1660) for d in (-74, 74)]
    out["bay"] = {"w": BW, "h": BH, "title": "Coral Bay", "solid": [[0, 0, BW, 330], [0, SHORE + 10, BW, BH - SHORE]], "shore": SHORE,
                  "props": [*[[f"mansion{k}", x, y, half[k] * 2, 56, f"mansion{k}"] for k, (x, y) in enumerate(VILLAS)], ["hangar", 1975, 400, 316, 50, "hangar"], ["boombox", 590, 640, 60, 12, "beachradio"], ["surfboards", 1060, 610, 70, 12, "surfboards"], *beach],
                  "exits": [{"area": [0, 410, 26, 84], "dir": [-1, 0], "to": "skyline", "at": [SW - 34, 778 + DOWN], "label": "Skyline"}]}
    for k, (x, y) in enumerate(VILLAS):
        props = [["hifi", 150, 292, 96, 20, "hifi"], ["luxsofa", 500, 420, 140, 26, "bench"], ["coffee_table", 500, 486, 78, 18, "coffee"], ["plant", 40, 300, 26, 10, "plant"], ["plant", 962, 300, 26, 10, "plant"], ["minibar", 830, 292, 104, 18, "minibar"]]
        if k >= 1:
            props.append(["hottub", 170, 560, 180, 46, "hottub"])
        if k >= 2:
            props += [["telescope", 660, 296, 40, 10, "telescope"], ["piano", 840, 560, 84, 24, "piano"]]
        if k == 3:
            props += [["aquarium", 350, 286, 70, 18, "aquarium"], ["petbed", 700, 590, 40, 12, "petbed"], ["luxsofa", 240, 420, 140, 26, "bench"], ["luxsofa", 760, 420, 140, 26, "bench"]]
        out[f"villa{k}"] = {"w": VW, "h": VH, "title": ("Beach house", "Lagoon villa", "Marble mansion", "Golden palace")[k], "solid": [[0, 0, VW, VWALL + 6]], "props": props, "panes": [list(p) for p in PANES],
                            "exits": [{"area": [455, VH - 14, 90, 14], "dir": [0, 1], "to": "bay", "at": [x, y + 24], "label": "Outside"}]}
    return out


if __name__ == "__main__":  # a sheet with everything, to look at
    import sys
    import draw_world  # noqa: F401
    Art = draw_world.Art
    import draw_street
    sheet = Image.new("RGBA", (1500, 1350), (120, 160, 140, 255))
    x = y = tall = 0
    for f, a in SPRITES.values():
        im = (f(a) if a else f())[0].finish()
        if x + im.width > 1500:
            x, y, tall = 0, y + tall + 4, 0
        if y + im.height < 1350:
            sheet.alpha_composite(im, (x, y))
        x += im.width + 4
        tall = max(tall, im.height)
    sheet.save(sys.argv[1])
