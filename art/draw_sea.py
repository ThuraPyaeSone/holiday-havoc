"""Everything you meet on a dive: sea creatures from shrimp to whale, corals, the net
and the submarine. All drawings are original.
Run: python draw_sea.py [sheet.png]   (writes sea/, and the submarine for the lake)"""
import math
import os
import sys
import numpy as np
from PIL import Image
from draw_pip import OUT, RAMP, both, ell, poly
from draw_world import Art
import draw_cute
from draw_space import box, tube

RAMP.update({
    "prawn": [(196, 78, 70), (238, 118, 92), (255, 162, 126), (255, 214, 182)],
    "clown": [(206, 84, 30), (244, 126, 38), (255, 164, 66), (255, 210, 130)],
    "tang": [(28, 56, 148), (42, 92, 208), (76, 142, 244), (146, 200, 255)],
    "yolk": [(204, 142, 32), (246, 192, 50), (255, 222, 92), (255, 246, 178)],
    "coralpink": [(178, 58, 104), (226, 90, 132), (252, 136, 164), (255, 196, 206)],
    "gelly": [(150, 84, 186), (192, 124, 222), (226, 172, 246), (250, 224, 255)],
    "shell": [(92, 74, 40), (132, 108, 52), (176, 148, 74), (218, 196, 120)],
    "mossy": [(44, 104, 74), (72, 146, 92), (118, 190, 116), (182, 228, 154)],
    "deepy": [(52, 36, 66), (84, 58, 96), (122, 88, 128), (168, 134, 168)],
    "slate": [(62, 78, 108), (92, 114, 146), (134, 158, 186), (188, 208, 226)],
    "dolph": [(70, 104, 152), (104, 146, 194), (150, 190, 226), (208, 232, 248)],
    "whaleb": [(34, 62, 112), (52, 94, 154), (84, 134, 192), (142, 190, 228)],
    "belly": [(178, 192, 210), (214, 226, 236), (240, 246, 250), (255, 255, 255)],
    "ink": [(24, 22, 44), (38, 36, 66), (62, 60, 96), (108, 108, 146)],
    "octo": [(170, 52, 58), (214, 80, 70), (244, 120, 92), (255, 178, 140)],
    "kelpy": [(30, 92, 66), (48, 130, 78), (92, 172, 88), (160, 212, 116)],
    "subby": [(204, 132, 24), (248, 184, 40), (255, 216, 84), (255, 244, 176)],
})
WHITE, BLUSH = (255, 255, 255), (255, 150, 160)


def eye(s, x, y, tall=3):  # big and shiny
    r = {3: 3.6, 4: 5, 5: 7.5, 6: 7, 7: 15}[tall]
    draw_cute.eye(s, x + 1, y + tall / 2, r)


def cheek(s, x, y, r):
    s.part("u_blush", ell(x, y, r, r * 0.6), 1, False)


def grin(s, x, y, n):  # a wide smile
    s.dots(OUT, [(round(x + i), round(y + n * 0.22 * (1 - ((i - n / 2) / (n / 2)) ** 2)) + j) for i in range(n + 1) for j in (0, 1)])


def smile(s, x, y, n=4):
    s.dots(OUT, [(x + i, y + (1 if 0 < i < n - 1 else 0)) for i in range(n)])


def fish_tail(x, y, long, tall, k):  # swings with the frame
    return poly([(x, y), (x - long, y - tall + k * 3), (x - long * 0.7, y + k * 2), (x - long, y + tall + k * 3)])


def shrimp(k):
    s = Art(60, 46)
    for i in range(5):
        s.part("prawn", tube([(24 + i * 4, 28), (22 + i * 4 + k * 2, 38)], (1, 1)), 1)
    s.part("prawn", poly([(12, 34), (2, 30 + k * 2), (4, 40 + k * 2), (14, 42)]), 2)
    s.part("prawn", tube([(12, 38), (15, 26), (26, 18), (42, 20)], (3, 5, 7, 6)), 6)
    for x in (18, 24, 31):
        s.dots(RAMP["prawn"][0], [(x + i // 5, 14 + i) for i in range(4, 14)])
    s.part("prawn", tube([(44, 18), (52, 10), (58, 4 + k * 2)], (1, .8, .6)), 1)
    s.part("prawn", tube([(45, 20), (54, 17), (59, 14 - k * 2)], (1, .8, .6)), 1)
    eye(s, 41, 18)
    return s


def clownfish(k):
    s = Art(66, 48)
    s.part("clown", fish_tail(18, 24, 15, 11, k), 4)
    s.part("clown", both(poly([(24, 14), (32, 4), (44, 6), (48, 14)]), poly([(28, 34), (34, 44), (42, 35)])), 4)
    s.part("clown", ell(36, 24, 21, 13), 10)
    s.part("belly", both(ell(43, 24, 3.6, 12), ell(28, 24, 3, 11), ell(18, 24, 2.4, 6)), 2)
    s.part("clown", poly([(34, 26), (25, 30 + k * 2), (35, 34)]), 3)
    eye(s, 49, 18, 4)
    cheek(s, 43, 28, 3)
    smile(s, 51, 29)
    return s


def tang(k):
    s = Art(66, 52)
    s.part("yolk", fish_tail(17, 26, 14, 12, k), 4)
    s.part("tang", poly([(18, 18), (30, 5), (50, 12), (52, 40), (32, 48), (18, 34)]), 5)
    s.part("tang", ell(36, 26, 21, 15), 11)
    s.part("ink", tube([(20, 26), (30, 18), (42, 18), (36, 27), (26, 28)], (2, 3, 2.4, 2, 1.6)), 2, False)
    s.part("yolk", poly([(38, 28), (30, 33 + k * 2), (39, 35)]), 3)
    eye(s, 47, 20, 4)
    cheek(s, 41, 31, 3)
    smile(s, 50, 31)
    return s


def seahorse(k):
    s = Art(46, 70)
    s.part("yolk", poly([(16, 28), (6, 32 + k * 3), (8, 42), (18, 42)]), 3)
    s.part("yolk", tube([(22, 20), (20, 34), (25, 46), (21, 58), (12, 60), (14, 54)], (6, 8, 7, 4, 3, 2)), 7)
    s.part("yolk", tube([(24, 15), (34, 18), (42, 20)], (8, 4, 2.6)), 6)
    s.part("clown", both(poly([(18, 10), (17, 2), (23, 7)]), poly([(23, 8), (26, 1), (29, 8)])), 2)
    for y in (32, 38, 44, 50):
        s.dots(RAMP["yolk"][0], [(x, y) for x in range(20, 28)])
    eye(s, 25, 12, 4)
    return s


def jelly(k):
    s = Art(70, 92)
    for i, x in enumerate((16, 26, 36, 46, 56)):
        d = (3 if (i + k) % 2 else -3)
        s.part("gelly", tube([(x, 34), (x + d, 50), (x - d, 66), (x + d, 80 + (i % 2) * 8)], (2.4, 2, 1.6, 1)), 2)
    top = 34 - k * 2
    s.part("gelly", both(ell(36, top - 6, 28 + k * 2, 22), ), 16)
    s.part("coralpink", both(*[ell(13 + i * 11.5, top + 8, 6, 5) for i in range(5)]), 3)
    s.part("belly", ell(25, top - 16, 6, 4), 2, False)
    draw_cute.face(s, 36, top - 6, 9, 6, "s_lilac", "smile", 1.4)
    return s


def puffer(k):
    s = Art(76, 66)
    for i in range(14):
        a = i / 14 * 2 * math.pi
        s.part("belly", poly([(40 + math.cos(a - .1) * 24, 33 + math.sin(a - .1) * 22), (40 + math.cos(a) * 33, 33 + math.sin(a) * 31), (40 + math.cos(a + .1) * 24, 33 + math.sin(a + .1) * 22)]), 2)
    s.part("yolk", fish_tail(15, 33, 12, 9, k), 3)
    s.part("yolk", ell(40, 32, 26, 24), 18)
    s.part("belly", ell(43, 44, 19, 11), 8, False)
    s.dots(RAMP["shell"][0], [(x + i, y + j) for x, y in ((26, 20), (34, 14), (44, 13), (24, 30), (34, 24)) for i in range(3) for j in range(2)])
    s.part("clown", poly([(32, 34), (22, 34 + k * 3), (30, 44)]), 3)
    draw_cute.face(s, 48, 27, 9, 6.5, "s_cyan", "open" if k else "smile", 1.6)
    return s


def turtle(k):
    s = Art(110, 76)
    s.part("mossy", poly([(22, 48), (4, 56 + k * 3), (12, 62), (28, 56)]), 4)
    s.part("mossy", tube([(80, 40), (94, 32)], (9, 8)), 8)
    s.part("mossy", ell(96, 30, 11, 10), 8)
    s.part("shell", ell(52, 38, 36, 25), 18)
    for x, y, r in ((52, 28, 9), (33, 34, 7), (71, 34, 7), (43, 46, 7), (62, 46, 7)):
        s.part("mossy", ell(x, y, r, r * .8), 4)
    s.part("belly", poly([(20, 52), (84, 52), (74, 61), (32, 61)]), 5)
    s.part("mossy", poly([(66, 50), (80, 54), (66, 72 - k * 14), (52, 74 - k * 16)]), 6)
    eye(s, 98, 26, 4)
    cheek(s, 91, 35, 3)
    smile(s, 100, 36)
    return s


def squid(k):
    s = Art(120, 60)
    for i in range(6):
        y = 20 + i * 4
        s.part("coralpink", tube([(76, y), (92, y + (i - 2.5) * 3), (112 - k * 4, y + (i - 2.5) * (4 - k * 3))], (3, 2.4, 1.6)), 2)
    s.part("coralpink", poly([(4, 30), (22, 6 + k * 3), (38, 24), (38, 36), (22, 54 - k * 3)]), 5)
    s.part("coralpink", tube([(10, 30), (40, 30), (72, 30), (80, 30)], (4, 13, 13, 11)), 11)
    s.dots(RAMP["coralpink"][0], [(x + i, y) for x, y in ((28, 24), (40, 20), (52, 26), (36, 34), (48, 38), (60, 22)) for i in range(3)])
    draw_cute.eye(s, 70, 27, 7.5, "s_pink")
    cheek(s, 60, 36, 4)
    smile(s, 72, 39, 5)
    return s


def angler(k):
    s = Art(100, 84)
    s.part("deepy", fish_tail(20, 48, 18, 15, k), 4)
    s.part("deepy", both(poly([(30, 28), (40, 14), (52, 24)]), poly([(36, 68), (42, 80), (54, 68)])), 4)
    s.part("deepy", ell(50, 48, 34, 27), 18)
    grin(s, 60, 60, 16)
    s.part("belly", both(poly([(63, 62), (67, 63), (64, 67)]), poly([(72, 63), (75, 61), (74, 66)])), 1, False)
    cheek(s, 52, 58, 5)
    s.part("deepy", tube([(54, 22), (62, 6), (82, 8), (88, 18)], (2, 1.6, 1.4, 1.2)), 1)
    s.part("yolk", ell(89, 22 + k, 6, 6), 4)
    s.part("deepy", poly([(44, 54), (30, 58 + k * 4), (42, 66)]), 3)
    draw_cute.eye(s, 64, 42, 10, "s_banana")
    return s


def ray(k):
    s = Art(150, 84)
    s.part("slate", tube([(40, 44), (20, 46), (2, 50 + k * 4)], (3, 2, 1)), 2)
    up = -20 if k else 8
    s.part("slate", poly([(36, 44), (62, 30), (72, 24 + up), (90, 8 + (up if k else 0) + 20 * k), (98, 32), (128, 42), (96, 54)]), 8)
    s.part("tang", poly([(36, 44), (66, 34), (110, 34), (132, 42), (110, 54), (66, 54)]), 9)
    s.part("tang", poly([(54, 44), (100, 44), (78, 60), (62, 80 - k * 26)]), 8)
    s.dots(RAMP["belly"][2], [(x + i, y + j) for x, y in ((62, 40), (74, 38), (86, 42), (70, 48), (92, 36), (66, 60 - k * 8), (76, 54)) for i in range(3) for j in range(2)])
    s.part("slate", both(poly([(126, 36), (140, 32), (134, 42)]), poly([(126, 48), (140, 52), (134, 43)])), 2)
    eye(s, 116, 38, 4)
    smile(s, 120, 47)
    return s


def octopus(k):
    s = Art(110, 100)
    for i, x in enumerate((22, 36, 50, 64, 78, 90)):
        d = 7 if (i + k) % 2 else -5
        out = (x - 55) * .5
        s.part("octo", tube([(38 + i * 7, 52), (x, 70), (x + out + d, 84), (x + out - d, 94)], (7, 6, 4.500, 2)), 5)
    s.part("octo", ell(56, 34, 29, 28), 20)
    s.part("octo", ell(56, 56, 24, 10), 6, False)
    s.dots(RAMP["octo"][3], [(x + i, y + j) for x, y in ((40, 18), (48, 12), (62, 13), (36, 28)) for i in range(4) for j in range(3)])
    draw_cute.face(s, 56, 38, 11, 7.5, "s_banana", "open" if k else "smile", 1.6)
    return s


def swordfish(k):
    s = Art(180, 76)
    s.part("tang", fish_tail(26, 42, 22, 24, k), 5)
    s.part("tang", both(poly([(66, 28), (78, 2), (112, 26)]), poly([(76, 54), (74, 70), (92, 54)])), 5)
    s.part("tang", tube([(22, 42), (60, 41), (106, 40), (132, 40)], (4, 14, 15, 7)), 13)
    s.part("belly", tube([(40, 48), (76, 51), (112, 48), (130, 43)], (2, 5, 5, 2)), 4, False)
    s.part("slate", poly([(130, 36), (177, 39), (130, 44)]), 3)
    s.part("tang", poly([(98, 48), (80, 62 + k * 4), (90, 48)]), 3)
    draw_cute.eye(s, 118, 37, 7)
    cheek(s, 108, 46, 4)
    smile(s, 122, 46, 5)
    return s


def dolphin(k):
    s = Art(170, 92)
    s.part("dolph", poly([(26, 52), (4, 38 + k * 14), (10, 52 + k * 6), (4, 62 + k * 8), (28, 58)]), 5)
    s.part("dolph", poly([(76, 28), (74, 6), (100, 24)]), 5)
    s.part("dolph", tube([(20, 55), (56, 42), (96, 38), (130, 42)], (4, 15, 20, 16)), 16)
    s.part("dolph", tube([(136, 46), (156, 52)], (7, 4)), 5)
    s.part("belly", tube([(52, 56), (90, 57), (126, 55), (150, 55)], (2, 7, 8, 2.500)), 5, False)
    s.part("dolph", poly([(98, 52), (84, 78 - k * 8), (80, 74 - k * 8), (84, 52)]), 5)
    draw_cute.eye(s, 128, 42, 7.5)
    cheek(s, 118, 53, 5)
    s.dots(OUT, [(138 + i, 53 + (i < 3)) for i in range(16)])
    return s


def shark(k):
    s = Art(210, 104)
    s.part("slate", poly([(34, 54), (6, 16 + k * 6), (18, 52), (8, 80 + k * 6), (36, 62)]), 6)
    s.part("slate", poly([(92, 32), (100, 4), (126, 30)]), 6)
    s.part("slate", tube([(28, 58), (74, 50), (130, 48), (178, 50), (198, 48)], (5, 20, 25, 18, 7)), 20)
    s.part("belly", tube([(62, 66), (120, 68), (168, 62), (186, 56)], (3, 9, 9, 3)), 6, False)
    s.part("slate", poly([(130, 60), (104, 98 - k * 8), (108, 60)]), 6)
    for x in (142, 147, 152):
        s.dots(RAMP["slate"][0], [(x, y) for y in range(44, 58)])
    draw_cute.eye(s, 168, 44, 9)
    cheek(s, 154, 58, 6)
    grin(s, 166, 59, 22)
    s.part("belly", both(poly([(171, 62), (176, 63), (173, 68)]), poly([(181, 63), (185, 61), (183, 67)])), 1, False)
    return s


def orca(k):
    s = Art(230, 120)
    s.part("ink", poly([(34, 66), (4, 44 + k * 16), (14, 64 + k * 6), (4, 80 + k * 10), (38, 74)]), 6)
    s.part("ink", poly([(98, 34), (96, 2), (126, 32)]), 6)
    s.part("ink", tube([(28, 70), (76, 58), (138, 54), (190, 58), (208, 64)], (6, 24, 31, 24, 12)), 24)
    s.part("belly", tube([(70, 78), (130, 80), (184, 76), (204, 72)], (4, 9, 9, 4)), 6, False)
    s.part("belly", ell(178, 46, 12, 6), 4, False)
    s.part("ink", poly([(140, 72), (120, 114 - k * 10), (108, 108 - k * 10), (116, 72)]), 7)
    draw_cute.eye(s, 188, 58, 9)
    cheek(s, 174, 70, 6)
    grin(s, 186, 74, 16)
    return s


def whale(k):
    s = Art(330, 170)
    s.part("whaleb", poly([(40, 74), (22, 52), (2, 34 + k * 18), (8, 60 + k * 10), (4, 84 + k * 12), (24, 88), (46, 90)]), 8)
    s.part("whaleb", poly([(106, 48), (112, 32), (130, 46)]), 4)
    s.part("whaleb", tube([(36, 82), (100, 76), (190, 76), (262, 80), (296, 88)], (7, 34, 53, 48, 26)), 40)
    s.part("belly", poly([(130, 116), (200, 104), (318, 96), (312, 116), (280, 130), (220, 134), (164, 130)]), 12, False)
    for i in range(6):
        s.dots(RAMP["belly"][0], [(x, int(108 + i * 4.500 + (x - 150) * -.05)) for x in range(156 + i * 8, 312 - i * 7)])
    s.dots(OUT, [(x, int(104 - (x - 220) * .08)) for x in range(222, 320)])
    s.dots(OUT, [(x, int(105 - (x - 220) * .08)) for x in range(222, 320)])
    s.part("whaleb", poly([(190, 112), (168, 164 - k * 12), (148, 158 - k * 14), (160, 110)]), 9)
    s.dots(RAMP["whaleb"][3], [(x + i, y + j) for x, y in ((90, 60), (130, 44), (160, 38), (200, 36), (110, 80), (150, 62), (190, 58), (236, 48), (78, 78)) for i in range(5) for j in range(3)])
    draw_cute.eye(s, 262, 84, 15)
    cheek(s, 238, 104, 10)
    return s


def crab(k):
    s = Art(84, 60)
    for d in (-1, 1):
        for i in range(3):
            s.part("octo", tube([(42 + d * 20, 40 + i * 3), (42 + d * (32 + i), 44 + i * 4 + (k if i % 2 else -k) * 2), (42 + d * (30 + i * 2), 54 + i)], (2.4, 2, 1.4)), 1)
        s.part("octo", tube([(42 + d * 22, 34), (42 + d * 32, 24 - k * 2)], (3, 3)), 2)
        s.part("octo", both(ell(42 + d * 33, 15 - k * 2, 7.5, 9)), 4)
        s.part("belly", poly([(42 + d * 33 - 2.4, 5 - k * 2), (42 + d * 33 + 2.4, 5 - k * 2), (42 + d * 33, 14 - k * 2)]), 1, False)
    s.part("octo", ell(42, 38, 25, 17), 11)
    draw_cute.face(s, 42, 35, 10, 7, "s_cyan", "open" if k else "smile", 1.5)
    return s


def starfish(k):
    s = Art(72, 70)
    pts = [(36 + (32 if i % 2 == 0 else 17) * math.sin(i * math.pi / 5 + k * 0.08), 37 - (32 if i % 2 == 0 else 17) * math.cos(i * math.pi / 5 + k * 0.08)) for i in range(10)]
    s.part("coralpink", poly(pts), 9)
    s.dots(RAMP["coralpink"][3], [(x + i, y + j) for x, y in ((35, 12), (58, 28), (12, 28), (22, 58), (48, 58)) for i in range(3) for j in range(3)])
    draw_cute.face(s, 36, 35, 8, 5.6, "s_pink", "smile", 1.5)
    return s


def penguin(k):
    s = Art(96, 66)
    s.part("bill", both(ell(10, 38 - k * 3, 8, 4), ell(12, 45 + k * 3, 8, 4)), 2)
    s.part("ink", ell(42, 38, 30, 17), 11)
    s.part("belly", ell(48, 44, 24, 10), 6, False)
    s.part("ink", poly([(44, 36), (24, 54 - k * 22), (34, 58 - k * 26), (56, 42)]), 4)
    s.part("ink", ell(68, 26, 20, 18), 11)
    s.part("belly", both(ell(67, 28, 9, 10), ell(77, 28, 9, 10)), 4, False)
    draw_cute.face(s, 72, 27, 7, 5, "s_cyan", "smile", 9)
    s.part("bill", poly([(68, 31), (78, 31), (73, 37)]), 1)
    return s


def manatee(k):
    s = Art(180, 100)
    s.part("slate", poly([(28, 52), (4, 38 + k * 10), (2, 56 + k * 6), (8, 70 + k * 4), (30, 60)]), 6)
    s.part("slate", tube([(26, 56), (70, 50), (116, 50), (144, 52)], (8, 28, 30, 24)), 20)
    s.part("belly", tube([(60, 70), (110, 74), (140, 68)], (3, 7, 5)), 5, False)
    s.part("slate", poly([(108, 62), (92, 92 - k * 8), (80, 88 - k * 8), (92, 60)]), 6)
    s.part("slate", both(ell(150, 62, 13, 10), ell(162, 62, 12, 10)), 6)
    draw_cute.eye(s, 144, 44, 7.5)
    cheek(s, 132, 56, 5)
    s.dots(OUT, [(158 + i * 6 + j, 57) for i in (0, 1) for j in (0, 1)])
    grin(s, 148, 66, 14)
    return s


def narwhal(k):
    s = Art(220, 100)
    s.part("u_sky", poly([(30, 60), (4, 44 + k * 14), (12, 60 + k * 6), (4, 74 + k * 8), (34, 68)]), 6)
    s.part("u_sky", tube([(26, 64), (70, 54), (118, 52), (150, 56)], (6, 24, 29, 22)), 20)
    s.part("belly", tube([(60, 74), (110, 77), (150, 70)], (3, 8, 6)), 5, False)
    s.dots(RAMP["u_sky"][0], [(x + i, y + j) for x, y in ((60, 40), (80, 32), (98, 30), (70, 50), (90, 44), (112, 36)) for i in range(4) for j in range(3)])
    s.part("yolk", poly([(158, 42), (216, 16), (164, 52)]), 3)
    s.dots(RAMP["yolk"][0], [(168 + i * 9 + j, 45 - i * 4 - j) for i in range(5) for j in range(5)])
    s.part("u_sky", poly([(108, 68), (92, 96 - k * 8), (82, 92 - k * 8), (94, 66)]), 6)
    draw_cute.eye(s, 144, 50, 8.5, "s_lilac")
    cheek(s, 131, 63, 6)
    grin(s, 148, 67, 14)
    return s


CREATURES = (shrimp, clownfish, seahorse, tang, jelly, puffer, turtle, squid, angler, ray, octopus, swordfish, dolphin, shark, orca, whale, crab, starfish, penguin, manatee, narwhal)


# ---------- things on the way ----------
def coral1():
    s = Art(90, 90)
    s.part("coralpink", both(tube([(45, 88), (44, 60), (28, 40), (24, 18)], (8, 7, 5, 4)), tube([(45, 66), (62, 46), (64, 22)], (6, 5, 4)), tube([(44, 56), (46, 34), (42, 10)], (5, 4.500, 4)), tube([(62, 48), (78, 38), (80, 26)], (4, 4, 3)), tube([(30, 44), (14, 38), (10, 28)], (4, 3.500, 3))), 5)
    return s


def coral2():
    s = Art(100, 70)
    s.part("ufo", both(*[box(x - 7, y, x + 7, 68) for x, y in ((20, 34), (38, 16), (56, 26), (74, 40))]), 6)
    for x, y in ((20, 34), (38, 16), (56, 26), (74, 40)):
        s.part("ufo", ell(x, y, 9, 5), 3)
        s.part("hole", ell(x, y, 5, 2.500), 1)
    return s


def coral3():
    s = Art(110, 70)
    s.part("yolk", ell(54, 52, 46, 40), 24)
    for i in range(7):
        s.dots(RAMP["yolk"][0], [(int(54 + math.sin(t / 9 + i) * 3 + (i - 3) * 12 * math.cos((t - 14) / 60)), t) for t in range(16 + abs(i - 3) * 6, 68)])
    return s


def kelp():
    s = Art(70, 180)
    for x0, d in ((24, 1), (42, -1)):
        s.part("kelpy", tube([(x0, 178), (x0 + d * 10, 130), (x0 - d * 8, 80), (x0 + d * 8, 20 + (d > 0) * 20)], (3, 3, 2.500, 1.500)), 2)
        for i in range(7):
            y = 160 - i * 20
            side = d if i % 2 else -d
            x = x0 + d * math.sin(i * 1.050) * 8
            s.part("kelpy", poly([(x, y), (x + side * 20, y - 16), (x + side * 12, y - 2)]), 3)
    return s


def rock():
    s = Art(130, 90)
    s.part("crag", poly([(6, 88), (14, 48), (36, 22), (62, 12), (92, 26), (116, 56), (124, 88)]), 20)
    s.part("crag", ell(48, 40, 12, 8), 4, False)
    s.part("mossy", both(ell(66, 16, 18, 6), ell(94, 32, 10, 5)), 3)
    return s


def pillar():
    s = Art(70, 170)
    s.part("stone", poly([(16, 22), (30, 12), (54, 18), (54, 160), (16, 160)]), 12)
    for x in (24, 32, 40, 48):
        s.dots(RAMP["stone"][0], [(x, y) for y in range(30, 156) if y % 23])
    s.part("stone", box(8, 156, 62, 168), 5)
    s.part("mossy", both(ell(22, 26, 9, 5), ell(46, 90, 10, 6), ell(18, 140, 8, 8)), 3)
    return s


def vent():
    s = Art(80, 110)
    s.part("crag", poly([(14, 108), (24, 50), (28, 20), (52, 20), (56, 50), (68, 108)]), 14)
    s.part("fire", ell(40, 20, 12, 5), 3)
    s.part("lava", both(tube([(36, 26), (34, 48), (38, 66)], (2, 1.500, 1)), tube([(48, 26), (50, 40)], (1.500, 1))), 1, False)
    return s


def chest():
    s = Art(66, 54)
    s.part("wood", box(8, 24, 58, 48), 6)
    s.part("wood", both(box(8, 14, 58, 24), ell(33, 16, 25, 11)), 7)
    s.part("gold", both(box(6, 22, 60, 27), box(14, 8, 19, 48), box(47, 8, 52, 48)), 2)
    s.part("gold", ell(33, 27, 5, 6), 3)
    s.dots(OUT, [(33, y) for y in range(25, 30)])
    return s


def mine():
    s = Art(70, 70)
    for i in range(8):
        a = i / 8 * 2 * math.pi + .2
        s.part("steel", tube([(35, 35), (35 + math.cos(a) * 30, 35 + math.sin(a) * 30)], (3, 3)), 2)
    s.part("ink", ell(35, 35, 23, 23), 16)
    s.part("red", ell(35, 35, 7, 7), 4)
    return s


def net():  # open, seen from behind while it flies
    s = Art(120, 120)
    a = np.zeros((120, 120), bool)
    y, x = np.mgrid[0:120, 0:120]
    r, t = np.hypot(x - 60, y - 60), np.arctan2(y - 60, x - 60)
    edge = 52 - 5 * np.abs(np.sin(t * 5))
    for q in (14, 26, 38, 50):
        a |= np.abs(r - q * edge / 52) < 1.1
    a |= (np.abs(((t / (2 * math.pi) * 10) % 1) - .5) * r * 2 * math.pi / 10 < 1) & (r < edge)
    s.px[a] = (255, 244, 206, 255)
    ring = np.roll(a, 1, 0) & ~a
    s.px[ring] = (150, 118, 92, 255)
    for i in range(10):
        w = (i + .0) / 10 * 2 * math.pi
        s.part("gold", ell(60 + math.cos(w) * 52, 60 + math.sin(w) * 52, 4, 4), 3)
    return s


def pearl():
    s = Art(26, 26)
    s.part("gelly", ell(13, 13, 10, 10), 8)
    s.part("belly", ell(12, 12, 7, 7), 5, False)
    return s


def coin():
    s = Art(26, 26)
    s.part("gold", ell(13, 13, 10, 11), 5)
    s.part("gold", ell(13, 13, 6, 7), 2)
    return s


def submarine():
    s = Art(170, 116)
    s.part("steel", both(box(6, 62, 12, 100), box(4, 78, 20, 84)), 2)
    s.part("steel", tube([(96, 34), (96, 10), (110, 10)], (3, 3, 3)), 2)
    s.part("glass", ell(112, 10, 3, 4), 2)
    s.part("subby", both(box(70, 26, 112, 50), ell(91, 28, 21, 8)), 7)
    s.part("subby", poly([(30, 74), (12, 54), (30, 56), (48, 66)]), 5)
    s.part("subby", ell(88, 74, 72, 33), 28)
    s.part("rust", both(box(20, 82, 150, 88)), 2, False)
    s.part("steel", ell(132, 70, 23, 23), 6)
    s.part("glass", ell(133, 70, 18, 18), 12)
    for x in (52, 84):
        s.part("steel", ell(x, 68, 11, 11), 4)
        s.part("glass", ell(x, 68, 7, 7), 5)
    s.dots(WHITE, [(124 + i, 58 + j) for i in range(6) for j in range(3)])
    return s


THINGS = (coral1, coral2, coral3, kelp, rock, pillar, vent, chest, mine, net, pearl, coin, submarine)


def finish(s):
    img = s.finish() if hasattr(s, "finish") else Image.fromarray(s.px)
    return img


def sand():  # tiles; one strip per row of the sea floor is taken from it
    rng = np.random.default_rng(9)
    from scipy import ndimage as nd
    n = nd.gaussian_filter(rng.standard_normal((256, 256)), 4, mode="wrap")
    n /= np.abs(n).max()
    y, x = np.mgrid[0:256, 0:256]
    wave = np.sin(y / 256 * 2 * math.pi * 14 + np.sin(x / 256 * 2 * math.pi * 3) * 1.6 + n * 2)
    level = np.clip(np.floor(1.6 + wave * .8 + n * 1.8), 0, 3).astype(int)
    px = np.array([(150, 134, 122), (178, 160, 138), (206, 188, 156), (230, 214, 178)], np.uint8)[level]
    for _ in range(70):
        a, b = rng.integers(3, 252, 2)
        px[a:a + 2, b:b + 3] = [(250, 236, 214), (120, 108, 112), (232, 150, 140)][rng.integers(3)]
    return Image.fromarray(px)


if __name__ == "__main__":
    os.makedirs("sea", exist_ok=True)
    pics = {}
    for draw in CREATURES:
        for k in (0, 1):
            pics[f"{draw.__name__}{k}"] = finish(draw(k))
    for draw in THINGS:
        pics[draw.__name__] = finish(draw())
    for name, img in pics.items():
        img.save(f"sea/{name}.png")
    sand().quantize(24).save("sea/sand.png")
    for theme in os.listdir("world"):
        if os.path.isdir(f"world/{theme}"):
            pics["submarine"].save(f"world/{theme}/submarine.png")
    if len(sys.argv) > 1:
        sheet = Image.new("RGB", (1300, 1000), (36, 92, 140))
        x = y = tall = 6
        for img in pics.values():
            if x + img.width > 1290:
                x, y, tall = 6, y + tall + 6, 0
            sheet.paste(img, (x, y), img)
            x, tall = x + img.width + 8, max(tall, img.height)
        sheet.save(sys.argv[1])
