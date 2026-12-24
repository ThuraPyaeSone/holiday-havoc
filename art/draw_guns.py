# The funny skins of Red Thunder, what they shoot, and the pictures for the party games.
import math
import numpy as np
from draw_pip import OUT, RAMP, both, ell, poly
from draw_cute import star
import draw_real

tube = draw_real.tube
box = draw_real.box
RAMP.update({
    "k_red": [(140, 22, 44), (204, 36, 62), (238, 66, 86), (255, 150, 156)], "k_white": [(186, 178, 204), (226, 222, 238), (250, 248, 255), (255, 255, 255)],
    "k_green": [(24, 88, 62), (38, 134, 84), (72, 182, 106), (150, 228, 150)], "k_gold": [(156, 92, 22), (218, 150, 40), (252, 208, 80), (255, 246, 188)],
    "k_crust": [(132, 70, 26), (188, 112, 44), (224, 158, 78), (250, 210, 136)], "k_crumb": [(206, 158, 96), (240, 206, 146), (254, 234, 188), (255, 250, 226)],
    "k_paper": [(150, 132, 116), (206, 190, 168), (238, 228, 208), (255, 252, 240)], "k_cola": [(36, 14, 16), (66, 26, 24), (104, 44, 34), (176, 96, 66)],
    "k_glass": [(96, 128, 140), (142, 182, 190), (190, 224, 228), (244, 255, 255)], "k_ban": [(178, 118, 16), (236, 180, 34), (255, 220, 70), (255, 246, 160)],
    "k_peel": [(198, 160, 96), (238, 212, 150), (255, 240, 200), (255, 255, 236)], "k_chick": [(184, 128, 30), (236, 186, 62), (254, 220, 112), (255, 244, 184)],
    "k_orange": [(170, 74, 14), (226, 114, 28), (250, 156, 56), (255, 208, 130)], "k_wood": [(104, 58, 32), (152, 94, 52), (194, 134, 80), (232, 186, 128)], "k_pink": [(176, 66, 110), (228, 110, 150), (252, 156, 186), (255, 214, 228)],
})
Art = None


def swap(s, before, a, b, where):  # repaint what was just drawn, where it is wanted
    new = np.any(s.px != before, axis=2)
    for j, i in zip(*np.nonzero(new)):
        if where(i, j):
            for k in range(4):
                if tuple(s.px[j, i, :3]) == tuple(RAMP[a][k]):
                    s.px[j, i, :3] = RAMP[b][k]
                    break


def grip(s, ramp="g_iron", inner="k_red", x=60, y=47):
    s.part("g_iron", tube([(x + 6, y + 3, 1.7), (x + 14, y + 13, 1.7), (x + 25, y + 9, 1.7), (x + 26, y, 1.7)]), 2)
    s.part("k_gold", tube([(x + 14, y + 1, 1.5), (x + 15, y + 7, 1.3)]), 1)
    s.part(ramp, poly([(x - 9, y - 2), (x + 6, y - 2), (x + 3, y + 22), (x - 12, y + 23)]), 5)
    s.part(inner, poly([(x - 6, y + 3), (x + 2, y + 3), (x - 1, y + 19), (x - 9, y + 20)]), 3)


def candy(s):
    grip(s, "k_green", "k_white")
    was = s.px.copy()
    s.part("k_white", tube([(37, 62, 8), (27, 67, 8.4), (14, 62, 8.6), (11, 49, 9), (22, 41, 9.4), (60, 38, 9.8), (166, 22, 9.8)]), 7)
    swap(s, was, "k_white", "k_red", lambda x, y: (x + y * 1.1) % 17 < 9)
    s.part("k_white", ell(168, 21.6, 5, 11), 4)
    s.part("dark", ell(169.5, 21.4, 2.8, 7), 1)
    s.part("k_green", both(poly([(100, 24), (82, 12), (80, 32)]), poly([(102, 24), (120, 8), (124, 28)])), 5)  # a big bow
    s.part("k_green", both(poly([(98, 28), (90, 50), (98, 48)]), poly([(104, 28), (114, 48), (106, 50)])), 3)
    s.part("k_gold", ell(101, 25, 7, 7), 4)
    s.dots(RAMP["k_gold"][0], [(99, 27), (100, 28), (101, 28), (102, 28), (103, 27)])
    for x, y in ((136, 38), (146, 36)):  # holly
        s.part("k_green", ell(x, y, 6, 4), 2)
    s.part("k_red", ell(141, 35, 3.4, 3.4), 2)


def lantern(s):
    grip(s, "k_red", "k_gold")
    s.part("k_wood", tube([(8, 50, 5), (60, 42, 6), (100, 36, 6)]), 4)
    for x, y in ((22, 48), (40, 45), (74, 40)):
        s.part("k_gold", tube([(x, y - 7, 2), (x + 1.6, y + 7, 2)]), 1)
    s.part("k_gold", both(ell(8, 50, 7, 9)), 4)
    s.part("k_red", ell(8, 50, 3.4, 5), 2)
    s.part("k_gold", box(88, 20, 96, 52), 3)
    s.part("k_red", ell(121, 34, 28, 24), 10)  # the lantern
    for k in (-19, -10, 0, 10, 19):
        pts = [(121 + k * math.cos(a) * 1.0, 34 + 23 * math.sin(a), 0.8) for a in [i * math.pi / 12 - math.pi / 2 for i in range(13)]]
        s.part("k_gold", tube(pts), 1, False)
    s.part("k_gold", ell(121, 34, 10.5, 10.5), 4)
    s.part("k_red", star(121, 34, 7.4), 2)
    s.part("k_gold", box(146, 20, 153, 48), 3)
    s.part("k_red", poly([(153, 24), (166, 18), (166, 48), (153, 44)]), 4)
    s.part("k_gold", ell(167, 33, 4.6, 16), 3)
    s.part("dark", ell(168.4, 33, 2.4, 11), 1)
    s.part("k_gold", ell(121, 60, 4, 3), 2)  # the tassel
    for i in range(4):
        s.part("k_red", tube([(117.5 + i * 2.4, 62, 0.9), (117 + i * 2.6, 70, 0.9)]), 1, False)
    for i in range(4):  # firecrackers under the pole
        s.part("k_red", tube([(28 + i * 6, 53 - i, 2.2), (27 + i * 6, 61 - i, 2.2)]), 2)
        s.dots(RAMP["k_gold"][2], [(round(27 + i * 6 + a), 55 - i) for a in (0, 1, 2)])


def baguette(s):
    grip(s, "k_wood", "k_crust")
    s.part("k_crust", tube([(14, 52, 6), (24, 49, 11), (50, 43, 14), (95, 35, 15), (138, 27, 14), (160, 22, 11), (169, 19, 6)]), 12)
    for i in range(6):  # the cuts on top
        x, y = 40 + i * 20, 38 - i * 3.6
        s.part("k_crumb", poly([(x - 7, y + 6), (x + 1, y - 7), (x + 8, y - 8), (x + 1, y + 6)]), 3, False)
    s.part("k_paper", poly([(26, 32), (74, 24), (80, 52), (32, 62)]), 7)  # its paper bag
    s.part("k_red", poly([(36, 31), (42, 30), (48, 58), (42, 59)]), 2, False)
    s.part("k_red", poly([(60, 27), (66, 26), (72, 53), (66, 54)]), 2, False)
    s.dots(OUT, [(126 + a, 26 + b) for a in range(2) for b in range(4)] + [(138 + a, 24 + b) for a in range(2) for b in range(4)] + [(130, 32), (131, 33), (132, 33), (133, 33), (134, 32), (135, 31)])
    s.part("k_pink", both(ell(121, 32, 3, 1.8), ell(144, 28, 3, 1.8)), 1, False)


def cola(s):
    grip(s, "k_red", "k_white")
    s.part("k_glass", both(tube([(17, 50, 15), (22, 49, 16), (52, 44, 14), (84, 39, 16), (104, 35, 15)]), tube([(104, 35, 14), (122, 31, 9), (150, 26, 7)])), 9)
    s.part("k_cola", both(tube([(16, 51, 11), (22, 50, 12), (52, 46, 10), (84, 41, 12), (104, 37, 11)]), tube([(104, 37, 10), (122, 33, 6), (136, 30, 4.6)])), 7, False)
    s.part("k_red", poly([(34, 30), (92, 21), (97, 53), (40, 63)]), 8)
    s.part("k_white", tube([(36, 53, 1.6), (50, 55, 2.4), (66, 48, 3), (82, 48, 2.4), (95, 43, 1.4)]), 2, False)
    glyph = {"F": ["1111", "1...", "111.", "1...", "1..."], "I": ["1", "1", "1", "1", "1"], "Z": ["1111", "...1", ".11.", "1...", "1111"]}
    x = 45
    for ch in "FIZZ":
        for j, line in enumerate(glyph[ch]):
            for i, v in enumerate(line):
                if v == "1":
                    s.dots((255, 255, 255), [(x + i * 2 + a, 34 + j * 2 + b - (x - 45) // 7) for a in range(2) for b in range(2)])
        x += len(glyph[ch][0]) * 2 + 2
    for bx, by, r in ((18, 46, 2), (24, 55, 1.6), (106, 32, 2), (114, 36, 1.5), (126, 31, 1.4), (102, 42, 1.4)):
        s.part("k_orange", ell(bx, by, r, r), 1, False)
    s.part("k_white", both(ell(148, 25, 6, 8), ell(154, 20, 5, 5), ell(155, 29, 5, 5), ell(161, 24, 5, 5)), 4)  # foam
    s.part("k_red", box(166, 14, 172, 34), 4)
    s.dots(RAMP["k_red"][0], [(168, y) for y in range(16, 33, 3)])


def banana(s):
    grip(s, "k_green", "k_ban")
    s.part("k_wood", tube([(6, 34, 4), (14, 42, 4.6)]), 2)
    s.part("k_ban", tube([(14, 42, 6), (30, 50, 12), (60, 52, 15), (96, 46, 15), (124, 34, 12)]), 11)
    s.part("k_peel", tube([(118, 37, 10), (138, 26, 9.6), (156, 14, 7), (163, 9, 4)]), 7)
    s.part("k_ban", both(tube([(116, 42, 6), (130, 48, 6), (146, 46, 4), (154, 40, 2)]), tube([(114, 34, 6), (118, 18, 6), (128, 6, 4), (138, 4, 2)]), tube([(118, 40, 6), (134, 38, 5), (150, 32, 3), (158, 28, 1.5)])), 4)
    for x, y in ((40, 58), (52, 61), (82, 57), (98, 53)):
        s.dots(RAMP["k_wood"][0], [(x, y), (x + 1, y), (x + 2, y + 1)])
    s.part("dark", both(box(72, 36, 90, 46), box(94, 33, 112, 43)), 3)  # cool sunglasses
    s.part("dark", box(66, 35, 114, 38), 1)
    s.dots((150, 220, 255), [(75 + i, 40 - i // 2 + j) for i in range(4) for j in range(2)] + [(97 + i, 37 - i // 2 + j) for i in range(4) for j in range(2)])


def chicken(s):
    grip(s, "k_orange", "k_chick")
    for y0 in (0, 9):  # the feet
        s.part("k_orange", tube([(44, 46 + y0 * .5, 2.6), (22, 50 + y0, 2.4), (12, 52 + y0, 2.4)]), 2)
        s.part("k_orange", both(tube([(12, 52 + y0, 2), (4, 46 + y0, 1.7)]), tube([(12, 52 + y0, 2), (3, 53 + y0, 1.7)]), tube([(12, 52 + y0, 2), (6, 59 + y0, 1.7)])), 2)
    s.part("k_chick", tube([(42, 48, 12), (62, 45, 17), (88, 41, 15), (112, 34, 9), (134, 28, 8), (146, 25, 10)]), 11)
    s.part("k_chick", both(tube([(66, 40, 8), (52, 30, 7), (40, 24, 4)]), ell(60, 36, 8, 7)), 4)  # a wing
    for i in range(3):
        s.dots(RAMP["k_chick"][0], [(50 + i * 5, 34 + i * 2), (51 + i * 5, 35 + i * 2)])
    s.part("k_red", both(ell(136, 12, 5, 6), ell(144, 8, 5, 7), ell(152, 11, 4.6, 6)), 4)
    s.part("k_chick", ell(147, 24, 13, 12), 8)
    s.part("k_orange", both(poly([(156, 16), (176, 14), (159, 24)]), poly([(156, 27), (174, 34), (152, 34)])), 4)
    s.part("k_red", tube([(158, 25, 2.4), (168, 25, 1.6)]), 1)
    s.part("k_red", both(ell(152, 40, 3.4, 5.4), ell(146, 39, 3, 4.6)), 3)
    s.part("k_white", both(ell(147, 19, 4.6, 5.2), ell(157, 17, 3.4, 4.4)), 2)
    s.dots(OUT, [(148 + a, 18 + b) for a in range(3) for b in range(3)] + [(157 + a, 16 + b) for a in range(2) for b in range(3)])


def plunger(s):
    grip(s, "k_wood", "k_pink")
    s.part("k_wood", tube([(6, 52, 6), (60, 43, 5.4), (138, 30, 5.4)]), 4)
    s.part("k_gold", ell(7, 52, 6, 8), 4)
    s.part("k_white", poly([(74, 21), (110, 15), (116, 51), (80, 57)]), 10)  # a roll of paper
    s.part("k_white", ell(77, 39, 6, 18), 3)
    s.part("k_wood", ell(77, 39, 3, 7), 2)
    s.part("k_white", poly([(104, 50), (116, 48), (120, 70), (108, 68)]), 3)
    s.dots(RAMP["k_white"][0], [(105 + i, 58) for i in range(0, 13, 2)])
    s.part("k_red", poly([(134, 22), (142, 21), (146, 40), (137, 42)]), 4)  # the cup
    s.part("k_red", both(ell(156, 27, 15, 19), poly([(142, 22), (160, 4), (166, 50), (144, 40)])), 9)
    s.part("k_red", ell(166, 26, 6, 23), 4)
    s.part("dark", ell(168, 26, 3.4, 18), 2)
    s.dots(OUT, [(150 + a, 20 + b) for a in range(2) for b in range(4)] + [(158 + a, 18 + b) for a in range(2) for b in range(4)] + [(152, 28), (153, 29), (154, 30), (155, 30), (156, 29), (157, 28)])


SKINS = {"candy": candy, "lantern": lantern, "baguette": baguette, "cola": cola, "banana": banana, "chicken": chicken, "plunger": plunger}


# ---------- what flies out ----------
def b_candy(s):
    s.part("k_white", both(poly([(8, 11), (1, 5), (1, 17)]), poly([(22, 11), (29, 5), (29, 17)])), 2)
    was = s.px.copy()
    s.part("k_white", ell(15, 11, 8, 8), 4)
    swap(s, was, "k_white", "k_red", lambda x, y: (math.atan2(y - 11, x - 15) / math.pi * 4 + math.hypot(x - 15, y - 11) * .16) % 2 < 1)


def b_plunger(s):
    s.part("k_wood", tube([(2, 11, 2), (18, 11, 2)]), 2)
    s.part("k_red", both(ell(22, 11, 6, 8), poly([(16, 9), (24, 2), (24, 20), (16, 13)])), 4)


BALLS = {
    "candy": b_candy, "plunger": b_plunger,
    "lantern": lambda s: [s.part("k_orange", star(15, 11, 11), 3), s.part("k_red", ell(15, 11, 6.6, 6), 3), s.part("k_gold", both(box(12, 4, 18, 6), box(12, 16, 18, 18)), 1)],
    "baguette": lambda s: [s.part("k_crust", both(tube([(3, 15, 3), (8, 9, 5), (15, 7, 7), (22, 9, 5), (27, 15, 3)])), 5), s.part("k_crumb", both(tube([(11, 3, 1), (12, 13, 1)]), tube([(18, 3, 1), (17, 13, 1)])), 1, False)],
    "cola": lambda s: [s.part("k_red", ell(17, 11, 8, 9), 4), s.part("k_white", star(17, 11, 5.4), 1), s.part("k_white", both(ell(6, 7, 3, 3), ell(4, 14, 2.6, 2.6), ell(9, 18, 2, 2)), 1)],
    "banana": lambda s: [s.part("k_ban", tube([(4, 5, 1.8), (9, 13, 4.6), (17, 15, 5), (25, 9, 2.4)]), 4), s.part("k_wood", ell(4, 4, 2, 2), 1)],
    "chicken": lambda s: [s.part("k_white", ell(15, 11, 10, 7.6), 6), s.dots(OUT, [(17, 9), (17, 10), (21, 9), (21, 10), (19, 13)])],
}


# ---------- the party games ----------
def chick(gold, f):
    s = Art(34, 34)
    ramp, wing = ("k_gold", "k_orange") if gold else ("k_ban", "k_ban")
    for x, up in ((13, f), (20, 1 - f)):
        s.part("k_orange", tube([(x, 26, 1.3), (x + (1 if up else -1), 30 - up * 2, 1.3), (x + 3, 30.5 - up * 2, 1.2)]), 1)
    s.part(ramp, both(ell(15, 19, 10.5, 8.6), ell(20, 12.5, 7.6, 7.2), poly([(6, 18), (1, 11), (11, 12)])), 7)
    s.part(wing, both(ell(12, 19 - f, 5, 4), poly([(8, 17), (3, 15 + f * 4), (10, 22)])), 3)
    s.part("k_orange", poly([(26, 11), (32, 13.5), (26, 16)]), 2)
    s.dots(OUT, [(21, 10), (22, 10), (21, 11), (22, 11), (21, 12), (22, 12)])
    s.dots((255, 255, 255), [(21, 10)])
    s.dots(RAMP["k_pink"][2], [(18, 15), (19, 15), (18, 16)])
    if gold:
        s.part("k_red", ell(20, 4, 2, 2), 1)
        s.part("k_gold", poly([(15, 7), (14, 1), (18, 4), (20, 0), (22, 4), (26, 1), (25, 7)]), 2)
    else:
        s.part(ramp, both(tube([(19, 6, 1), (17, 2, 1)]), tube([(20, 6, 1), (21, 1.6, 1)])), 1)
    return s


def icon_paint(s):
    s.part("k_wood", tube([(12.5, 12, 2), (12.5, 24, 2)]), 2)
    s.part("g_iron", tube([(12.5, 14, 1), (22, 13, 1), (22, 7, 1)]), 1)
    s.part("k_pink", box(3, 3, 21, 11), 4)
    s.part("k_pink", both(ell(6, 12, 2, 3), ell(15, 12, 1.8, 4)), 2)


def icon_tiles(s):
    for x, y, r in ((7, 7, "k_gold"), (18, 7, "k_gold"), (7, 18, "k_gold")):
        s.part(r, box(x - 5, y - 5, x + 5, y + 5), 3)
    s.part("dark", box(13, 13, 23, 23), 2)
    s.dots(OUT, [(17, 3), (18, 4), (17, 5), (18, 6), (19, 7), (18, 8), (18, 9), (17, 10)])


def loose():
    for key, draw in SKINS.items():
        s = Art(184, 82)
        draw(s)
        s.finish().save(f"ui/crazy_boom_{key}.png")
        s = Art(32, 23)
        BALLS[key](s)
        s.finish().save(f"ui/ball_{key}.png")
    for g in (0, 1):
        for f in (0, 1):
            chick(g, f).finish().save(f"ui/chick{'g' if g else ''}{f}.png")
    for name, draw in (("paint", icon_paint), ("tiles", icon_tiles), ("ring", lambda s: [s.part("k_gold", ell(12.5, 17, 11, 6), 3), s.part("k_orange", ell(12.5, 17, 7.6, 3.6), 2), s.part("k_gold", star(12.5, 10, 9), 4)])):
        s = Art(26, 26)
        draw(s)
        s.finish().save(f"ui/{name}.png")
