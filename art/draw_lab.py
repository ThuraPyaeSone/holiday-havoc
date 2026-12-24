"""Research park (labs where money may turn into something new) and the Giving garden, where you donate it.
draw_world.py uses this file. All designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_park import face
from draw_pip import OUT, RAMP, both, ell, poly
from draw_street import WHITE, box, entry, star

Art = None  # draw_world.py puts its drawing class here
RAMP.update({
    "l_white": [(150, 164, 204), (204, 214, 240), (238, 243, 255), (255, 255, 255)], "l_blue": [(30, 84, 170), (54, 134, 222), (104, 186, 252), (196, 234, 255)],
    "l_teal": [(14, 112, 120), (32, 164, 160), (92, 216, 200), (204, 255, 240)], "l_lilac": [(112, 76, 176), (158, 116, 220), (204, 170, 250), (240, 226, 255)],
    "l_green": [(46, 124, 74), (86, 178, 92), (150, 224, 120), (222, 255, 184)], "l_orange": [(196, 90, 30), (244, 140, 46), (255, 186, 92), (255, 230, 180)],
    "ash": [(34, 24, 48), (62, 44, 78), (96, 70, 108), (148, 116, 156)], "brickred": [(120, 34, 50), (176, 56, 62), (222, 92, 78), (255, 160, 122)], "cash": [(42, 116, 72), (84, 172, 100), (146, 218, 138), (220, 250, 196)],
})
RW, RH = 1760, 900
BW, BH = 1280, 900
LABS = {"ai": 190, "med": 466, "cancer": 742, "mutant": 1018, "sun": 1294, "robot": 1570}
LABY = 372
LABS2 = {"space": 230, "sky": 1530}  # the two in the south
LABY2 = 850


def ring(s, x, y, r, w, ramp, flat=1.0):
    pts = lambda q: [(x + q * math.cos(a), y + q * flat * math.sin(a)) for a in [i / 40 * 6.2832 for i in range(41)]]
    out, inn = pts(r), pts(r - w)
    s.part(ramp, both(*[poly([out[i], out[i + 1], inn[i + 1], inn[i]]) for i in range(40)]), 2)


def shell(s, wall, trim, x0=22, x1=198, top=92, G=206):  # what every lab has
    s.part(wall, box(x0, top, x1, G - 6), 9)
    s.part(trim, box(x0 - 6, top - 8, x1 + 6, top + 3), 3)
    s.part(trim, box(x0 - 4, G - 10, x1 + 4, G), 3)
    for x in (x0 + 26, x1 - 26):
        s.part("l_white", box(x - 17, 128, x + 17, 172), 2)
        s.part("x_glass", box(x - 14, 131, x + 14, 169), 5)
        s.dots(WHITE, [(x - 9 + i + b, 160 - i) for i in range(16) for b in (0, 1)])


def lab_ai():
    s = Art(220, 216)
    shell(s, "l_white", "l_blue")
    s.part("l_blue", both(box(108, 6, 112, 26), ell(110, 7, 6, 6)), 2)
    s.part("l_white", both(ell(110, 58, 66, 40), box(44, 58, 176, 88)), 9)
    for d in (-1, 1):
        s.part("l_blue", ell(110 + d * 68, 62, 9, 14), 3)
    s.part("dark", both(ell(110, 58, 50, 25)), 4)
    for d in (-1, 1):
        s.part("s_cyan", ell(110 + d * 20, 55, 8, 10), 2, False)
        s.part("s_white", ell(110 + d * 20 - 3, 51, 3, 3.5), 1, False)
        s.part("s_pink", ell(110 + d * 33, 66, 5, 3), 1, False)
    s.dots((150, 240, 255), [(110 + i, 68 + (2 if abs(i) < 5 else 1 if abs(i) < 8 else 0) + j) for i in range(-10, 11) for j in (0, 1)])
    entry(s, 110, 200, "l_blue", "s_cyan")
    return s, (110, 205)


def lab_med():
    s = Art(220, 216)
    shell(s, "l_white", "l_teal")
    s.part("s_pink", both(ell(66, 56, 28, 28), box(66, 28, 112, 84)), 8)  # a capsule for a roof
    s.part("s_white", both(ell(154, 56, 28, 28), box(110, 28, 154, 84)), 8)
    s.dots(WHITE, [(56 + i, 38 + j) for i in range(34) for j in (0, 1, 2)])
    face(s, 110, 54, 20, 8)
    s.part("s_red" if "s_red" in RAMP else "ruby", both(ell(104, 108, 8, 8), ell(116, 108, 8, 8), poly([(96.5, 111), (123.5, 111), (110, 125)])), 3)
    entry(s, 110, 200, "l_teal", "s_mint")
    return s, (110, 205)


def lab_cancer():  # the Hope Lab: a ribbon and a sunrise
    s = Art(220, 216)
    shell(s, "l_white", "l_lilac")
    s.part("s_banana", both(ell(110, 84, 58, 54)), 5)
    for i in range(9):
        a = math.pi * (i + 0.5) / 9
        x, y = 110 + 70 * math.cos(a), 84 - 66 * math.sin(a)
        s.part("s_banana", ell(x, y, 4, 4), 1)
    s.part("l_white", box(36, 80, 184, 90), 2)
    s.part("l_lilac", poly([(100, 34), (112, 30), (134, 82), (120, 84)]), 3)
    s.part("l_lilac", poly([(120, 34), (108, 30), (86, 82), (100, 84)]), 3)
    s.part("l_lilac", both(ell(110, 32, 15, 13)), 3)
    s.part("s_banana", ell(110, 34, 6, 6), 1)
    face(s, 110, 112, 18, 7)
    entry(s, 110, 200, "l_lilac", "s_pink")
    return s, (110, 205)


def lab_mutant():  # a greenhouse with a helix
    s = Art(220, 216)
    s.part("l_teal", both(ell(110, 104, 92, 78), box(18, 104, 202, 200)), 9)
    s.part("s_mint", both(ell(110, 106, 84, 69), box(26, 106, 194, 196)), 6, False)
    for x, h, c in ((44, 60, "l_green"), (72, 44, "s_pink"), (150, 48, "l_orange"), (178, 64, "l_green")):  # big plants inside
        s.part("leaf", both(box(x - 2, 196 - h, x + 2, 196), ell(x - 9, 184, 9, 5), ell(x + 9, 178, 9, 5)), 2)
        s.part(c, both(*[ell(x + 9 * math.cos(a), 196 - h + 9 * math.sin(a), 7, 7) for a in [i / 5 * 6.283 for i in range(5)]]), 3)
        s.dots(OUT, [(x + d * 4, 196 - h + j) for d in (-1, 1) for j in (0, 1, 2)])
    for x in (18, 64, 110, 156, 202):
        k = math.sqrt(max(0, 1 - ((x - 110) / 92) ** 2))
        s.part("l_white", box(x - 1.6, 104 - 78 * k, x + 1.6, 200), 1)
    s.part("l_white", box(16, 102, 204, 107), 1)
    for i in range(19):  # the helix on top
        y = 4 + i * 5.2
        a = i * 0.55
        x1, x2 = 110 + 17 * math.sin(a), 110 - 17 * math.sin(a)
        if i % 2 == 0:
            s.part("l_white", box(min(x1, x2), y - 1, max(x1, x2) + 1, y + 1), 1)
        s.part("s_pink", ell(x1, y, 4.6, 4.6), 1)
        s.part("l_blue", ell(x2, y, 4.6, 4.6), 1)
    s.part("l_green", box(12, 196, 208, 206), 3)
    entry(s, 110, 200, "l_green", "s_lime")
    return s, (110, 205)


def lab_sun():  # a small sun in a ring
    s = Art(220, 216)
    shell(s, "l_white", "l_orange", top=112)
    s.part("l_orange", both(poly([(60, 108), (76, 78), (144, 78), (160, 108)])), 4)
    ring(s, 110, 50, 62, 7, "l_blue", 0.34)
    s.part("s_banana", ell(110, 48, 36, 36), 8)
    face(s, 110, 46, 15, 8)
    s.part("l_blue", poly([(48, 52), (52, 60), (80, 70), (110, 73), (140, 70), (168, 60), (172, 52), (164, 56), (140, 63), (110, 66), (80, 63), (56, 56)]), 2)
    entry(s, 110, 200, "l_orange", "s_banana")
    return s, (110, 205)


def lab_robot():  # gears and a helpful arm
    s = Art(220, 216)
    for x, y, r, c in ((56, 60, 30, "l_orange"), (104, 44, 22, "l_blue")):
        s.part(c, both(ell(x, y, r, r), *[poly([(x + (r + 8) * math.cos(a + e), y + (r + 8) * math.sin(a + e)) for e in (-0.13, 0.13)] + [(x + (r - 4) * math.cos(a + e), y + (r - 4) * math.sin(a + e)) for e in (0.22, -0.22)]) for a in [i / 8 * 6.283 for i in range(8)]]), 5)
        s.part("l_white", ell(x, y, r * 0.5, r * 0.5), 3)
    s.part("l_blue", both(poly([(150, 90), (166, 90), (178, 44), (166, 40)]), poly([(166, 46), (176, 36), (146, 14), (138, 24)])), 4)
    s.part("l_white", both(ell(171, 42, 8, 8), ell(142, 19, 7, 7)), 2)
    s.part("l_orange", both(poly([(138, 22), (126, 26), (124, 40), (130, 40), (132, 31), (140, 28)]), poly([(140, 26), (146, 40), (140, 44), (136, 32)])), 2)
    shell(s, "l_blue", "l_orange", top=90)
    face(s, 110, 112, 24, 8)
    entry(s, 110, 200, "l_orange", "s_white")
    return s, (110, 205)


def lab_space():  # a rocket and a planet with a ring
    s = Art(220, 216)
    s.part("s_pink", ell(48, 44, 24, 24), 6)
    ring(s, 48, 46, 40, 6, "s_banana", 0.3)
    s.part("s_pink", both(ell(48, 38, 24, 17)), 5, False)
    face(s, 48, 36, 9, 5)
    for d in (-1, 1):
        s.part("ruby", poly([(136 + d * 18, 62), (136 + d * 38, 92), (136 + d * 16, 92)]), 3)
    s.part("l_white", both(ell(136, 48, 23, 44), box(115, 50, 157, 92)), 8)
    s.part("ruby", both(poly([(136, 0), (152, 20), (120, 20)]), ell(136, 20, 16, 6)), 4)
    s.part("dark", ell(136, 46, 13, 13), 3)
    s.part("x_glass", ell(136, 46, 10, 10), 3)
    face(s, 136, 68, 8, 5)
    shell(s, "l_lilac", "saph", top=94)
    for x, y in ((62, 116), (110, 112), (158, 118)):
        s.part("s_banana", star(x, y, 7), 2)
    entry(s, 110, 200, "saph", "s_banana")
    return s, (110, 205)


def lab_sky():  # a weather machine: a sun behind a cloud that makes rainbows
    s = Art(220, 216)
    for i, c in enumerate(("ruby", "l_orange", "s_banana", "l_green", "l_blue")):
        a = [math.pi * (1 + j / 24) for j in range(25)]
        s.part(c, both(*[poly([(110 + (88 - i * 8) * math.cos(p), 96 + (84 - i * 8) * math.sin(p)), (110 + (88 - i * 8) * math.cos(q), 96 + (84 - i * 8) * math.sin(q)), (110 + (79 - i * 8) * math.cos(q), 96 + (75 - i * 8) * math.sin(q)), (110 + (79 - i * 8) * math.cos(p), 96 + (75 - i * 8) * math.sin(p))]) for p, q in zip(a, a[1:])]), 2, False)
    s.part("s_banana", ell(134, 46, 25, 25), 6)
    s.part("l_white", both(ell(84, 70, 24, 20), ell(110, 56, 28, 27), ell(140, 70, 24, 19), box(76, 70, 148, 88)), 8)
    face(s, 110, 62, 15, 7)
    shell(s, "l_teal", "l_white", top=94)
    s.part("l_blue", both(box(184, 40, 188, 90), poly([(172, 44), (200, 44), (200, 38), (210, 46), (200, 54), (200, 48), (172, 48)])), 2)
    s.part("ruby", ell(186, 38, 5, 5), 2)
    entry(s, 110, 200, "l_teal", "s_banana")
    return s, (110, 205)


def labboard():  # the hall of discoveries
    s = Art(210, 170)
    s.part("l_blue", both(box(24, 60, 32, 162), box(178, 60, 186, 162)), 3)
    s.part("l_white", box(6, 14, 204, 112), 7)
    s.part("dark", box(14, 22, 196, 104), 3)
    for i, c in enumerate(("l_blue", "l_teal", "l_lilac", "l_green", "l_orange", "s_pink")):
        x, y = 42 + (i % 3) * 63, 44 + (i // 3) * 38
        s.part(c, ell(x, y, 13, 13), 4)
        s.part("s_white", star(x, y, 8), 1, False)
    s.part("s_banana", both(poly([(90, 14), (88, 0), (98, 7), (105, -2), (112, 7), (122, 0), (120, 14)])), 3)
    return s, (105, 160)


def flask():  # a giant flask with something nice in it
    s = Art(90, 130)
    s.part("l_white", both(ell(45, 88, 36, 34), box(36, 20, 54, 70)), 4)
    s.part("s_pink", both(ell(45, 94, 30, 26)), 6, False)
    s.part("l_white", box(31, 12, 59, 21), 2)
    face(s, 45, 90, 12, 7)
    s.dots(WHITE, [(24 + i, 76 - i) for i in range(12)])
    s.part("stone", box(14, 118, 76, 126), 3)
    return s, (45, 124)


# ---------- the Giving garden ----------
def giveheart():  # a giant heart with a slot. The game lets it beat and glow
    s = Art(330, 330)
    m, G = 165, 318
    for i, w in enumerate((146, 122, 98)):
        s.part(("au_deep", "l_white", "au")[i], both(ell(m, G - 10 - i * 17, w, 15), box(m - w, G - 22 - i * 17, m + w, G - 10 - i * 17)), 4)
        s.part(("au", "s_white", "au_pale")[i], ell(m, G - 22 - i * 17, w, 13), 3)
    s.part("ruby", both(poly([(m - 104, 116), (m + 104, 116), (m, 262)]), ell(m - 53, 92, 62, 58), ell(m + 53, 92, 62, 58), poly([(m - 111, 108), (m, 60), (m + 111, 108), (m, 262)])), 16)
    s.dots(WHITE, [(m - 92 + i + k, 82 - i) for i in range(28) for k in (0, 1, 2, 3)] + [(m - 96 + i, 96 + j) for i in range(5) for j in range(6)])
    s.part("au", both(box(m - 40, 82, m + 40, 98)), 4)
    s.part("dark", box(m - 33, 87, m + 33, 93), 2)
    s.part("cash", box(m - 20, 62, m + 20, 89), 3)
    s.part("s_banana", ell(m, 76, 7, 7), 2)
    face(s, m, 140, 38, 14)
    for d in (-1, 1):
        s.part("s_pink", ell(m + d * 64, 160, 12, 8), 2, False)
        s.part("s_white", both(ell(m + d * 126, 130, 22, 13), ell(m + d * 136, 116, 18, 12), ell(m + d * 118, 146, 15, 10)), 5)  # wings
    for x in (-112, -56, 0, 56, 112):
        s.part("s_pink", both(ell(m + x - 4, G - 14, 5, 5), ell(m + x + 4, G - 14, 5, 5), poly([(m + x - 8.6, G - 12), (m + x + 8.6, G - 12), (m + x, G - 3)])), 2)
    return s, (m, G - 1)


def cashcannon():
    s = Art(170, 140)
    s.part("ash", poly([(38, 74), (54, 100), (152, 42), (134, 8)]), 8)
    s.part("gold", both(poly([(126, 12), (146, 50), (158, 44), (138, 4)]), poly([(66, 54), (84, 86), (94, 80), (76, 48)])), 4)
    s.part("cash", both(poly([(144, 14), (160, 4), (166, 16), (150, 26)]), poly([(150, 34), (168, 30), (168, 42), (154, 46)])), 2)
    ring(s, 58, 98, 32, 9, "gold")
    s.part("gold", both(ell(58, 98, 7, 7), box(28, 96, 88, 100), box(56, 68, 60, 128)), 2)
    s.dots(OUT, [(80 + d * 14 + i, 52 - d * 8 + j) for d in (0, 1) for i in (0, 1, 2) for j in range(5)])
    s.part("ash", box(16, 126, 112, 134), 3)
    return s, (70, 131)


def rocketcrate():
    s = Art(130, 130)
    for i, (x, c, h) in enumerate(((36, "ruby", 74), (64, "saph", 92), (92, "emer", 78))):
        s.part("wood", box(x - 1.4, 60, x + 1.4, 110), 1)
        s.part(c, box(x - 9, 118 - h, x + 9, 80), 4)
        s.part("s_banana", poly([(x - 12, 120 - h), (x, 100 - h), (x + 12, 120 - h)]), 3)
        s.dots(WHITE, [(x + d, y) for y in range(124 - h, 78) for d in range(-7, 8) if (y + d) % 12 < 3])
    s.part("l_orange", box(12, 74, 118, 122), 6)
    s.part("s_banana", star(65, 98, 17), 3)
    s.dots(OUT, [(60 + d * 10, 95 + j) for d in (0, 1) for j in range(4)])
    return s, (65, 120)


def skywriter():  # a small plane on a stand
    s = Art(170, 130)
    s.part("ash", both(poly([(70, 124), (80, 74), (90, 74), (100, 124)]), box(56, 120, 114, 127)), 4)
    s.part("s_pink", both(ell(84, 52, 56, 22), poly([(34, 50), (14, 22), (34, 24), (56, 44)])), 8)
    s.part("s_white", poly([(62, 58), (112, 56), (92, 74), (44, 78)]), 4)
    s.part("x_glass", ell(96, 38, 17, 13), 4)
    s.part("gold", both(ell(142, 52, 6, 7), ell(146, 34, 4, 17), ell(146, 70, 4, 17)), 2)
    s.dots(OUT, [(116 + d * 12 + i, 48 + j) for d in (0, 1) for i in (0, 1) for j in range(5)])
    s.part("s_red" if "s_red" in RAMP else "ruby", ell(112, 58, 4, 2.6), 1, False)
    return s, (85, 125)


def feast():  # a table that is far too full
    s = Art(260, 150)
    s.part("s_white", both(box(14, 74, 246, 132), ell(130, 74, 116, 17)), 7)
    s.part("ruby", both(*[poly([(x, 86), (x + 29, 86), (x + 14.5, 104)]) for x in range(16, 240, 29)]), 3)
    for i, w in enumerate((38, 28, 18)):  # a cake with three floors
        y = 72 - i * 20
        s.part(("s_pink", "s_white", "s_pink")[i], both(box(130 - w, y - 18, 130 + w, y), ell(130, y - 18, w, 6)), 4)
        s.part("s_banana", both(*[ell(130 - w + 6 + j * 9, y - 14, 3, 4) for j in range(int(w * 2 // 9))]), 1, False)
    s.part("gold", star(130, 6, 9), 2)
    for x, c in ((52, "l_green"), (208, "l_orange")):  # towers of glasses, bowls of fruit
        s.part("gold", both(poly([(x - 24, 56), (x + 24, 56), (x + 10, 72), (x - 10, 72)])), 3)
        s.part(c, both(ell(x - 11, 50, 9, 9), ell(x + 11, 50, 9, 9), ell(x, 40, 9, 9)), 4)
    for x in (84, 176):
        s.part("s_banana", both(box(x - 5, 44, x + 5, 68)), 2)
        s.part("s_white", ell(x, 43, 7, 5), 1)
    return s, (130, 134)


def heartwell():  # a gift every minute: hearts come out of it
    s = Art(120, 120)
    s.part("l_white", both(box(38, 62, 82, 104), box(28, 100, 92, 112)), 5)
    s.part("s_pink", poly([(10, 34), (110, 34), (86, 66), (34, 66)]), 7)
    s.part("s_white", ell(60, 35, 50, 10), 3)
    s.part("ruby", ell(60, 36, 42, 7), 3)
    face(s, 60, 82, 11, 6)
    return s, (60, 109)


def donorboard():
    s = Art(150, 130)
    s.part("wood", both(box(20, 50, 28, 124), box(122, 50, 130, 124)), 3)
    s.part("au", box(6, 12, 144, 86), 6)
    s.part("s_white", box(14, 20, 136, 78), 3)
    for i, c in enumerate(("s_banana", "l_lilac", "l_orange")):
        x = 40 + i * 35
        s.part("saph", both(poly([(x - 9, 26), (x - 2, 26), (x + 3, 48), (x - 4, 48)]), poly([(x + 9, 26), (x + 2, 26), (x - 3, 48), (x + 4, 48)])), 2)
        s.part(c, ell(x, 57, 12, 12), 4)
        s.part("s_white", star(x, 57, 6), 1, False)
    return s, (75, 123)


def titlehall():  # swap prestige points for a title
    s = Art(220, 210)
    m, G = 110, 200
    s.part("l_lilac", box(30, 82, 190, G - 6), 9)
    s.part("au", poly([(16, 86), (110, 28), (204, 86)]), 7)
    s.part("l_white", both(*[box(x - 7, 88, x + 7, G - 8) for x in (44, 176)]), 3)
    s.part("au", both(*[box(x - 11, y, x + 11, y + 7) for x in (44, 176) for y in (84, G - 14)]), 2)
    s.part("ruby", both(poly([(92, 62), (106, 62), (100, 92), (86, 88)]), poly([(128, 62), (114, 62), (120, 92), (134, 88)])), 2)
    s.part("s_banana", ell(m, 54, 21, 21), 5)
    s.part("s_white", star(m, 54, 13), 2, False)
    s.part("l_white", box(66, 100, 154, 124), 3)
    s.dots(OUT, [(x, y) for y in (107, 108, 115, 116) for x in range(76, 144) if (x // 9 + y // 7) % 3])
    entry(s, m, G - 6, "ruby", "s_pink")
    s.part("au", box(22, G - 8, 198, G), 3)
    return s, (m, G - 1)


def bulb(s, x, y, k=1.0, happy=True):
    s.part("s_banana", both(ell(x, y, 11 * k, 12 * k), poly([(x - 6 * k, y + 8 * k), (x + 6 * k, y + 8 * k), (x + 5 * k, y + 16 * k), (x - 5 * k, y + 16 * k)])), 4)
    s.part("l_blue", box(x - 5 * k, y + 13 * k, x + 5 * k, y + 19 * k), 2)
    if happy:
        face(s, x, y, 5 * k, 4)
    s.dots(WHITE, [(round(x - 6 * k + i), round(y - 5 * k - i)) for i in range(3)])


def ideatree():  # every finished project hangs a bright idea in it
    s = Art(180, 200)
    s.part("l_white", both(ell(90, 184, 62, 13)), 4)
    s.part("l_lilac", ell(90, 180, 52, 9), 3)
    s.part("wood", both(poly([(74, 180), (82, 104), (98, 104), (106, 180)]), poly([(84, 128), (48, 92), (55, 86), (90, 112)]), poly([(92, 124), (128, 84), (135, 90), (97, 134)])), 4)
    for x, y, r_, c in ((46, 78, 34, "l_teal"), (134, 74, 35, "l_teal"), (90, 48, 44, "l_teal"), (90, 86, 30, "l_green")):
        s.part(c, ell(x, y, r_, r_ * 0.86), 8)
    face(s, 90, 152, 9, 5)
    for x, y, k in ((40, 74, 1.0), (90, 30, 1.25), (140, 70, 1.0), (68, 90, 0.8), (114, 96, 0.8)):
        bulb(s, x, y, k, k >= 1)
    return s, (90, 188)


def pinktree():
    s = Art(96, 120)
    s.part("wood", both(poly([(40, 116), (44, 62), (52, 62), (56, 116)]), poly([(46, 78), (26, 54), (31, 50), (49, 66)]), poly([(49, 74), (68, 48), (73, 52), (53, 80)])), 3)
    for x, y, r, c in ((26, 46, 20, "s_pink"), (70, 42, 21, "s_pink"), (48, 27, 24, "s_pink"), (48, 54, 18, "s_white")):
        s.part(c, ell(x, y, r, r * 0.85), 5)
    s.dots((255, 255, 255), [(x + i, y + j) for x, y in ((20, 40), (62, 36), (44, 18), (76, 50), (36, 32)) for i in (0, 1, 2) for j in (0, 1, 2) if (i + j) % 2])
    return s, (48, 114)


# ---------- creatures from the mutation lab: 60 x 60, two steps ----------
def mutant(what):
    k = int(what[-1])
    s = Art(66, 66)
    m, G = 33, 62
    def eyes(x, y, gap=8, c="dark"):
        for d in (-1, 1):
            s.part(c, ell(x + d * gap, y, 3.4, 4.6), 1, False)
            s.part("s_white", ell(x + d * gap - 1, y - 1.6, 1.4, 1.6), 1, False)
            s.part("s_pink", ell(x + d * (gap + 5), y + 5, 2.6, 1.6), 1, False)
        s.dots(OUT, [(x - 1, y + 5), (x, y + 6), (x + 1, y + 5)])
    kind = what[:-1]
    for d in (-1, 1):
        s.part({"catfly": "s_peach", "mushbun": "s_white", "carrot": "l_orange", "cuptle": "l_green", "starpus": "l_lilac"}[kind], ell(m + d * 8, G - 3 - (k if d > 0 else 1 - k) * 2, 6, 4), 2)
    if kind == "catfly":  # a cat with butterfly wings
        w = 1 if k else 0.72
        for d in (-1, 1):
            s.part("l_blue", both(ell(m + d * 20 * w, 26, 11 * w, 14), ell(m + d * 18 * w, 44, 8 * w, 8)), 4)
            s.part("s_pink", ell(m + d * 20 * w, 26, 5 * w, 6), 1, False)
            s.part("s_peach", poly([(m + d * 15, 12), (m + d * 3, 20), (m + d * 15, 30)]), 3)
        s.part("s_peach", ell(m, 47, 12, 12), 5)
        s.part("s_peach", ell(m, 30, 17, 14), 6)
        eyes(m, 31)
    elif kind == "mushbun":  # a bunny under a mushroom hat
        s.part("s_white", ell(m, 46, 15, 14), 6)
        for d in (-1, 1):
            s.part("s_white", ell(m + d * 17, 38, 5, 13), 3)
        s.part("ruby", both(ell(m, 26, 25, 17)), 6)
        s.part("s_white", both(ell(m - 11, 19, 5, 4), ell(m + 6, 15, 5, 4), ell(m + 17, 26, 4, 4), ell(m - 3, 28, 4, 3)), 1, False)
        s.part("s_white", box(m - 14, 36, m + 14, 45), 1, False)
        eyes(m, 43, 7)
    elif kind == "carrot":  # a carrot that glows
        for d in (-1, 0, 1):
            s.part("l_green", ell(m + d * 8, 11 - (0 if d else 3), 5, 10), 3)
        s.part("l_orange", both(ell(m, 28, 17, 14), poly([(m - 17, 28), (m + 17, 28), (m + 7, 58), (m - 7, 58)])), 7)
        s.dots(RAMP["l_orange"][0], [(m + x + i, y) for x, y in ((-13, 40), (5, 47), (-6, 53)) for i in range(6)])
        eyes(m, 29)
    elif kind == "cuptle":  # a turtle with a cupcake
        s.part("l_green", ell(m + 20, 44, 11, 10), 4)
        s.part("s_choco", poly([(m - 24, 36), (m + 14, 36), (m + 9, 57), (m - 19, 57)]), 4)
        s.part("s_pink", both(ell(m - 5, 32, 20, 9), ell(m - 5, 22, 14, 8), ell(m - 5, 14, 8, 6)), 4)
        s.part("ruby", ell(m - 5, 7, 4, 4), 2)
        eyes(m + 21, 42, 4)
    else:  # an octopus with stars
        for d in (-20, -10, 10, 20):
            s.part("l_lilac", ell(m + d, G - 7 - (k if d % 20 else 1 - k) * 2, 5, 7), 2)
        s.part("l_lilac", both(ell(m, 32, 22, 22), box(m - 20, 34, m + 20, 50)), 7)
        for x, y in ((m - 12, 20), (m + 11, 17), (m + 1, 24)):
            s.part("s_banana", star(x, y, 5), 1)
        eyes(m, 38)
    return s, (m, G)


MUTANTS = ("catfly", "mushbun", "carrot", "cuptle", "starpus")


TEAM = {"doc": ("l_lilac", "spikes"), "help0": ("r_steel", "round"), "help1": ("s_pink", "long"), "help2": ("l_green", "bulge"), "help3": ("s_banana", "tuft"), "help4": ("l_blue", "round"),
        "docb": ("l_teal", "long"), "docc": ("l_orange", "round")}  # two more who lead a team


def scientist(what):  # Dr. Thimble the hedgehog and the assistants, all in white coats
    who, f = what[:-1], int(what[-1])
    fur, ears = TEAM[who]
    s = Art(72, 88)
    b = f * 2
    if ears == "spikes":
        for a in range(-20, 201, 20):
            q = math.radians(a)
            s.part("wood", poly([(36 + 22 * math.cos(q + .2), 38 + b - 20 * math.sin(q + .2)), (36 + 36 * math.cos(q), 38 + b - 33 * math.sin(q)), (36 + 22 * math.cos(q - .2), 38 + b - 20 * math.sin(q - .2))]), 3)
    for d in (-1, 1):
        if ears == "round":
            s.part(fur, ell(36 + d * 19, 18 + b, 10, 10), 4)
            s.part("s_pink", ell(36 + d * 19, 19 + b, 5, 5), 1, False)
        elif ears == "long":
            s.part(fur, ell(36 + d * 10, 13 + b, 6, 13), 4)
        elif ears == "bulge":
            s.part(fur, ell(36 + d * 13, 18 + b, 9, 9), 4)
        s.part("dark", ell(36 + d * 8, 83, 7, 4), 2)
    if ears == "tuft":
        s.part(fur, both(ell(36, 14 + b, 3, 7), ell(41, 15 + b, 3, 6)), 2)
    s.part("l_white", poly([(23, 56 + b), (49, 56 + b), (55, 80), (17, 80)]), 6)
    s.part("s_cyan", poly([(31, 57 + b), (41, 57 + b), (36, 67 + b)]), 2)
    s.dots((60, 44, 90), [(36, y) for y in range(68 + b, 80)])
    for d in (-1, 1):
        s.part("l_white", ell(36 + d * 18, 66 + b - (4 * f if d > 0 else 0), 6, 9), 3)
        s.part(fur, ell(36 + d * 20, 73 + b - (6 * f if d > 0 else 0), 4.5, 4.5), 2)
    s.part(fur, ell(36, 38 + b, 23, 19), 8)
    s.part("l_white", ell(36, 46 + b, 13, 8), 3, False)
    for d in (-1, 1):
        s.dots((45, 27, 62), [(36 + d * 9 + i, 36 + b + j) for i in range(-2, 2) for j in range(-3, 4)])
        s.dots(WHITE, [(36 + d * 9 - 1 + i, 34 + b + j) for i in (0, 1) for j in (0, 1)])
        s.part("s_pink", ell(36 + d * 16, 45 + b, 3.4, 2.2), 1, False)
    s.part("dark", ell(36, 43 + b, 3, 2.2), 1)
    s.dots((45, 27, 62), [(36 + d * i, 47 + b + (i in (1, 2, 3))) for d in (-1, 1) for i in range(5)])
    if who.startswith("doc"):  # round glasses
        for d in (-1, 1):
            s.dots((255, 196, 60), [(round(36 + d * 9 + 7 * math.cos(a / 5)), round(36 + b + 7 * math.sin(a / 5))) for a in range(32)])
        s.dots((255, 196, 60), [(i, 35 + b) for i in range(35, 38)])
        s.part("wood", box(50, 60 + b - 4 * f, 66, 80 + b - 4 * f), 2)
        s.part("l_white", box(52, 63 + b - 4 * f, 64, 78 + b - 4 * f), 1)
    else:  # goggles on top
        s.part("dark", box(18, 23 + b, 54, 27 + b), 1)
        for d in (-1, 1):
            s.part("x_glass", ell(36 + d * 8, 25 + b, 6.5, 5.5), 2)
    return s, (36, 84)


def labdesk():  # a table with a microscope, tubes and far too many notes
    s = Art(170, 110)
    for x in (24, 146):
        s.part("l_blue", box(x - 7, 60, x + 7, 104), 4)
    s.part("l_white", poly([(18, 48), (152, 48), (164, 66), (6, 66)]), 4)
    s.part("l_blue", box(6, 66, 164, 76), 3)
    s.part("dark", both(box(34, 50, 62, 56), box(38, 22, 43, 52)), 2)
    s.part("l_blue", both(poly([(38, 14), (47, 9), (60, 34), (51, 39)]), ell(41, 10, 7, 5)), 3)
    s.part("gold", ell(42, 38, 5, 5), 2)
    for i, r_ in enumerate(("s_pink", "l_green", "l_orange")):
        s.part("x_glass", box(78 + i * 13, 24, 86 + i * 13, 52), 2)
        s.part(r_, box(79 + i * 13, 36, 85 + i * 13, 51), 2, False)
    s.part("wood", box(74, 42, 118, 47), 2)
    s.part("l_white", poly([(124, 50), (146, 48), (150, 58), (127, 60)]), 1)
    s.dots((90, 90, 150), [(130 + i, 52 + j * 3) for j in range(2) for i in range(14)])
    return s, (85, 100)


def loose():
    for who in TEAM:
        for f in "01":
            scientist(who + f)[0].finish().save(f"lab/{who}{f}.png")
    for name in MUTANTS:
        for k in (0, 1):
            mutant(f"{name}{k}")[0].finish().save(f"lab/{name}{k}.png")
    s = Art(40, 44)
    bulb(s, 20, 17, 1.35)
    s.finish().save("lab/bulb.png")
    s = Art(48, 48)  # a prestige point, and a note with wings for what you spend
    s.part("l_lilac", star(24, 25, 23), 5)
    s.part("s_banana", star(24, 25, 14), 3)
    s.dots(WHITE, [(18, 14), (19, 13), (20, 12), (17, 15)])
    s.finish().save("lab/prestige.png")
    for i, (key, c, inner, n) in enumerate((("kind", "l_green", "s_white", 5), ("pal", "l_blue", "s_white", 5), ("duck", "s_banana", "l_orange", 5), ("cat", "s_pink", "s_white", 6), ("heart", "ruby", "s_pink", 6), ("star", "l_lilac", "s_white", 7), ("cake", "l_orange", "s_pink", 8), ("hand", "au", "au_pale", 8),
                                           ("storm", "saph", "s_cyan", 9), ("dragon", "ruby", "au", 10), ("moon", "l_lilac", "saph", 11), ("legend", "s_pink", "s_cyan", 12), ("crown", "au", "ruby", 12), ("hopper", "l_teal", "s_banana", 8), ("seacap", "saph", "au", 9), ("tamer", "l_green", "au", 9), ("calmer", "ruby", "s_white", 10), ("admiral", "saph", "s_cyan", 11), ("emperor", "au", "l_lilac", 12))):
        s = Art(84, 84)  # a medal for every title
        for d in (-1, 1):
            s.part(inner if inner != "s_white" else "ruby", poly([(42 + d * 4, 50), (42 + d * 20, 46), (42 + d * 25, 80), (42 + d * 16, 73), (42 + d * 9, 82)]), 3)
        s.part(c, star(42, 36, 32, 25, n), 6)
        s.part("s_white", ell(42, 36, 19, 19), 3)
        s.part(inner if inner != "s_white" else c, star(42, 36, 15, 6.5 if n < 9 else 9, min(n, 8)), 4)
        if i >= 9:
            s.part("s_banana", both(poly([(26, 13), (23, -1), (34, 6), (42, -3), (50, 6), (61, -1), (58, 13)])), 3)
        s.finish().save(f"lab/title_{key}.png")
    s = Art(48, 48)
    for d in (-1, 1):
        s.part("s_white", both(ell(24 + d * 17, 15, 7, 9), ell(24 + d * 14, 22, 6, 6)), 3)
    s.part("cash", box(5, 20, 43, 42), 4)
    s.part("s_banana", ell(24, 31, 7, 7), 2)
    s.finish().save("lab/spent.png")


def ground(theme, name, turf, details):
    xmas = theme == "xmas"
    w, h = (RW, RH) if name == "research" else (BW, BH)
    rng = np.random.default_rng(901 if name == "research" else 902)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((h, w)), size))
    fine, wide = noise(5), noise(26)
    if name == "research":
        px = turf(wide, fine, xmas).copy()
        d = np.minimum(np.maximum(np.abs(x - w / 2) - (w / 2 - 50), np.abs(y - 470) - 116), np.abs(y - 520) - 52)
        for lx in LABS.values():
            d = np.minimum(d, np.maximum(np.abs(x - lx) - 122, np.abs(y - 330) - 46))
        for lx in LABS2.values():
            d = np.minimum(d, np.maximum(np.abs(x - lx) - 138, np.abs(y - 720) - 168))
        d = np.minimum(d, np.maximum(np.abs(x - w / 2) - 46, np.abs(y - 820) - 90))  # to the factories
        d = np.minimum(d, np.hypot((x - w / 2) / 1.7, y - 660) - 128) + fine * 1.5
        px[d < 8] = (136, 156, 204)
        px[d < 5] = (250, 252, 255)
        on = d < 0
        row = np.floor(y / 34)
        q = (x + (row % 2) * 30) % 60  # hexagons, nearly
        joint = (y % 34 < 1.4) | (q < 1.4)
        px[on] = (222, 232, 250)
        px[on & (((x + (row % 2) * 30) // 60 + row * 2) % 5 == 0)] = (196, 226, 250)
        px[on & (((x + (row % 2) * 30) // 60 + row * 3) % 11 == 0)] = (214, 206, 250)
        px[on & joint] = (178, 194, 228)
        for i, lx in enumerate(LABS.values()):  # a glowing line from every lab to the hall
            c = ((104, 186, 252), (92, 216, 200), (204, 170, 250), (150, 224, 120), (255, 186, 92), (255, 150, 190))[i]
            yy = 440 + i * 9
            line = ((np.abs(x - lx) < 2.5) & (y > 372) & (y < yy + 2)) | ((np.abs(y - yy) < 2.5) & (x > min(lx, w / 2 - 25 + i * 10) - 2) & (x < max(lx, w / 2 - 25 + i * 10) + 2)) | ((np.abs(x - (w / 2 - 25 + i * 10)) < 2.5) & (y > yy) & (y < 620))
            px[line & on] = c
        details(px, (d > 12) & (y > 120), rng, xmas)
    else:  # a garden of kindness: cream stone, pink borders, a big heart in the middle
        px = turf(wide, fine, xmas).copy()
        d = np.minimum(np.maximum(np.abs(x - w / 2) - 560, np.abs(y - 560) - 250), np.abs(y - 520) - 52 + np.where(x < 100, 0, 999)) + fine * 2
        px[d < 9] = (214, 120, 150)
        px[d < 6] = (255, 232, 240)
        px[d < 2] = (238, 164, 188)
        on = d < 0
        row = np.floor(y / 26)
        tile = (np.floor((x + (row % 2) * 26) / 52) + row * 2) % 3 == 0
        px[on] = (255, 240, 222)
        px[on & tile] = (255, 228, 214)
        px[on & ((y % 26 < 1.2) | ((x + (row % 2) * 26) % 52 < 1.2))] = (236, 200, 188)
        u, v = (x - w / 2) / 215, -(y - 545) / 150  # the heart on the floor
        q = (u * u + v * v - 1) ** 3 - u * u * v * v * v
        for k, c in ((1.07, (255, 255, 255)), (1, (250, 150, 176)), (0.94, (255, 176, 196))):
            a, b = u / k, (v + 0.06) / k - 0.06
            q = (a * a + b * b - 1) ** 3 - a * a * b * b * b
            px[on & (q < 0)] = c
        px[on & (q < 0) & ((y % 26 < 1.2) | ((x + (row % 2) * 26) % 52 < 1.2))] = (246, 158, 182)
        for hx, hy in ((180, 560), (1100, 560), (330, 760), (950, 760)):
            u, v = (x - hx) / 30, -(y - hy) / 22
            px[on & ((u * u + v * v - 1) ** 3 - u * u * v * v * v < 0)] = (255, 196, 210)
        details(px, (d > 12) & (y > 110), rng, xmas)
    Image.fromarray(px).quantize(110).save(f"world/{theme}/{name}.png")


PLAIN = (labdesk, lab_ai, lab_med, lab_cancer, lab_mutant, lab_sun, lab_robot, lab_space, lab_sky, labboard, flask, giveheart, cashcannon, rocketcrate, skywriter, feast, heartwell, donorboard, titlehall, ideatree, pinktree)
SPRITES = {f.__name__: (f, "") for f in PLAIN}


def layout():
    trees = [["tree", x + (x * 7) % 17, 116 + (x * 3) % 15, 20, 10, ""] for x in range(40, RW, 78)] + [["tree", x, y, 20, 10, ""] for x, y in ((50, 680), (430, 690), (60, 860), (450, 850), (1320, 690), (1714, 700), (1710, 860), (1340, 860))]
    lamps = [["lamp_post", x, 440, 14, 8, ""] for x in (328, 604, 880, 1156, 1432)] + [["lamp_post", x, 604, 14, 8, ""] for x in (120, 420, 1340, 1640)]
    out = {"research": {"w": RW, "h": RH, "title": "Research park", "solid": [[0, 0, RW, 130]], "pen": [560, 700, 640, 150],
                        "props": [*[[f"lab_{k}", x, LABY, 184, 50, f"lab_{k}"] for k, x in LABS.items()], *[[f"lab_{k}", x, LABY2, 184, 50, f"lab_{k}"] for k, x in LABS2.items()], ["labboard", RW / 2, 640, 170, 20, "labboard"], ["labdesk", 640, 520, 150, 22, "labteam"], ["ideatree", 1120, 520, 110, 22, "ideatree"], ["flask", 560, 610, 60, 16, "flask"], ["flask", 1200, 610, 60, 16, "flask"],
                                  *[["bench", x, 640, 66, 10, "bench"] for x in (320, 1440)], *lamps, *trees],
                        "exits": [{"area": [0, 480, 26, 80], "dir": [-1, 0], "to": "skyline", "at": [910, 1090], "label": "Skyline"}, {"area": [RW - 26, 480, 26, 80], "dir": [1, 0], "to": "charity", "at": [34, 520], "label": "Giving garden"}]}}
    pink = [["pinktree", x, 104 + (x * 3) % 14, 20, 10, ""] for x in range(30, BW, 92)] + [["pinktree", x, y, 20, 10, ""] for x, y in ((36, 400), (30, 660), (44, 860), (1246, 420), (1250, 640), (1230, 870), (340, 886), (900, 890))]
    out["charity"] = {"w": BW, "h": BH, "title": "Giving garden", "solid": [[0, 0, BW, 120]],
                      "props": [["giveheart", 640, 400, 270, 54, "giveheart"], ["cashcannon", 170, 430, 110, 26, "cashcannon"], ["titlehall", 370, 386, 170, 44, "titlehall"], ["donorboard", 880, 400, 116, 14, "donorboard"], ["rocketcrate", 1080, 420, 106, 24, "rocketcrate"],
                                ["skywriter", 210, 700, 70, 18, "skywriter"], ["feast", 1040, 720, 232, 40, "feast"], ["heartwell", 430, 740, 80, 20, "heartwell"], ["bench", 700, 780, 66, 10, "bench"], *pink],
                      "exits": [{"area": [0, 480, 26, 80], "dir": [-1, 0], "to": "research", "at": [RW - 34, 520], "label": "Research park"}]}
    return out


if __name__ == "__main__":  # a sheet with everything, to look at
    import sys
    import draw_world
    Art = draw_world.Art
    sheet = Image.new("RGBA", (1500, 1080), (120, 160, 140, 255))
    a = b = tall = 0
    for f, arg in [*SPRITES.values(), *[(mutant, m + "0") for m in MUTANTS]]:
        im = (f(arg) if arg else f())[0].finish()
        im = im.crop(im.getbbox())
        if a + im.width > 1500:
            a, b, tall = 0, b + tall + 6, 0
        sheet.alpha_composite(im, (a, b))
        a += im.width + 6
        tall = max(tall, im.height)
    sheet.save(sys.argv[1])
