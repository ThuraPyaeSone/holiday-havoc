"""Three yachts for Coral Bay, the things for a mansion party, and small icons for both.
draw_world.py uses this file. All designs are original."""
import math
import numpy as np
from draw_pip import RAMP, both, ell, poly

Art = None  # draw_world.py puts its drawing class here
WHITE = (255, 255, 255)


def box(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def ports(s, xs, y, r=4):
    for x in xs:
        s.part("m_gold", ell(x, y, r + 1.500, r + 1.500), 1)
        s.part("glass", ell(x, y, r, r), 2, False)
        s.dots(WHITE, [(x - 1, y - 2), (x - 2, y - 1)])


def rail(s, x0, x1, y, gap=12, tall=9):
    for x in range(x0, x1 + 1, gap):
        s.dots(RAMP["m_gold"][1], [(x, y - q) for q in range(tall)])
    s.dots(RAMP["m_gold"][3], [(x, y - tall) for x in range(x0, x1 + 1)])
    s.dots(RAMP["m_gold"][1], [(x, y - tall + 1) for x in range(x0, x1 + 1)])


def foam(s, x0, x1, y):
    s.dots(WHITE, [(x, y + round(1.5 * math.sin(x / 5))) for x in range(x0, x1)])
    s.dots((190, 236, 244), [(x, y + 2 + round(1.5 * math.sin(x / 5 + 1))) for x in range(x0 + 6, x1 - 6)])


def yacht0():  # a small sailing boat with a coral stripe
    s = Art(200, 210)
    s.part("wood", box(95, 12, 99, 150), 1)
    s.part("s_white", poly([(103, 18), (103, 136), (176, 136), (150, 84), (122, 40)]), 9)
    s.part("m_coral", poly([(103, 92), (103, 110), (163, 110), (154, 92)]), 4)
    s.part("m_coral", poly([(91, 26), (91, 132), (32, 132), (52, 92), (74, 52)]), 9)
    s.dots(RAMP["m_coral"][0], [(91 - i, 130 - i // 9) for i in range(4, 54)])
    s.part("wood", box(99, 138, 178, 142), 1)
    s.part("m_ivory", poly([(66, 142), (120, 142), (128, 160), (60, 160)]), 5)
    ports(s, (78, 94, 110), 151)
    s.part("m_ivory", poly([(10, 156), (190, 152), (176, 182), (158, 194), (38, 194), (20, 176)]), 10)
    s.part("m_coral", poly([(13, 163), (187, 160), (183, 169), (17, 171)]), 3)
    s.part("wood", poly([(8, 153), (192, 149), (190, 157), (10, 160)]), 2)
    s.part("m_gold", poly([(97, 4), (116, 9), (97, 15)]), 2)
    foam(s, 26, 176, 194)
    return s, (100, 196)


def yacht1():  # a fast motor yacht
    s = Art(264, 156)
    s.part("m_black", poly([(96, 58), (174, 58), (206, 88), (88, 88)]), 6)
    s.part("m_ivory", poly([(84, 50), (164, 50), (178, 60), (86, 60)]), 4)
    s.dots((130, 220, 240), [(x, 66 + j) for x in range(104, 172) for j in range(0, 12) if (x + j) % 34 < 8])
    s.part("m_gold", box(120, 26, 123, 50), 1)
    s.part("m_ivory", ell(122, 26, 11, 5), 3)
    s.part("m_ivory", poly([(40, 86), (222, 86), (244, 100), (36, 100)]), 5)
    s.part("m_aqua", poly([(10, 100), (256, 92), (228, 124), (206, 138), (38, 138), (18, 122)]), 12)
    s.part("m_ivory", poly([(12, 104), (252, 97), (243, 107), (15, 114)]), 3)
    s.part("m_gold", poly([(17, 120), (232, 116), (228, 121), (19, 124)]), 1)
    ports(s, (60, 82, 104, 126, 148, 170), 129 - 2, 3)
    rail(s, 180, 246, 94)
    s.part("m_coral", both(ell(52, 82, 15, 6), box(38, 72, 46, 84)), 3)
    s.part("m_gold", poly([(20, 74), (23, 74), (23, 102), (20, 102)]), 1)
    s.part("m_coral", poly([(20, 74), (2, 78), (6, 82), (2, 87), (20, 88)]), 3)
    foam(s, 24, 224, 139)
    return s, (130, 141)


def yacht2():  # a palace that floats, with a pool and a helicopter place
    s = Art(372, 220)
    s.part("m_gold", both(box(176, 10, 179, 42), box(196, 18, 198, 42)), 1)
    s.part("m_ivory", both(ell(178, 14, 14, 5), ell(197, 20, 8, 7)), 3)
    s.part("m_ivory", poly([(140, 40), (224, 40), (240, 48), (136, 48)]), 4)
    s.part("m_black", poly([(142, 48), (234, 48), (248, 70), (136, 70)]), 5)
    s.part("m_ivory", poly([(108, 70), (258, 70), (276, 80), (104, 80)]), 4)
    s.part("m_plum", poly([(108, 80), (268, 80), (290, 106), (100, 106)]), 6)
    for x in range(114, 280, 22):
        s.part("glass", box(x, 85, x + 16, 101), 3)
        s.dots(WHITE, [(x + 3 + i, 97 - i * 2) for i in range(5)])
    s.part("m_ivory", poly([(54, 106), (300, 106), (330, 118), (48, 118)]), 5)
    s.part("m_gold", poly([(48, 117), (330, 117), (333, 121), (46, 121)]), 1)
    for x in range(66, 316, 25):
        s.part("glass", box(x, 124, x + 18, 140), 3)
        s.dots(WHITE, [(x + 3 + i, 136 - i * 2) for i in range(5)])
    s.part("m_ivory", poly([(8, 138), (362, 126), (322, 172), (294, 194), (40, 194), (18, 170)]), 14)
    s.part("m_navy", poly([(17, 166), (328, 164), (310, 182), (294, 194), (40, 194), (24, 178)]), 8)
    s.part("m_gold", poly([(12, 146), (356, 135), (352, 141), (13, 152)]), 1)
    ports(s, range(56, 300, 26), 158, 4)
    rail(s, 300, 352, 130)
    rail(s, 56, 104, 105)
    s.part("s_cyan", ell(76, 101, 18, 4), 2)
    s.part("m_gold", both(box(24, 100, 27, 140)), 1)
    s.part("m_plum", poly([(24, 100), (2, 106), (7, 111), (2, 118), (24, 120)]), 4)
    s.part("m_gold", both(ell(338, 150, 6, 6), box(337, 144, 340, 164)), 2)
    for i in range(24):  # small lights from the mast to both ends
        q = i / 23
        s.part("s_banana", both(ell(178 + q * 170, 14 + q * 112 + 18 * math.sin(q * math.pi), 2, 2), ell(178 - q * 152, 14 + q * 88 + 18 * math.sin(q * math.pi), 2, 2)), 1, False)
    foam(s, 30, 312, 195)
    return s, (186, 197)


def partycake():
    s = Art(76, 104)
    s.part("m_plum", both(ell(38, 90, 31, 10), box(7, 66, 69, 90)), 6)
    s.part("s_white", both(ell(38, 66, 34, 11), poly([(4, 66), (72, 66), (68, 76), (60, 72), (52, 80), (44, 73), (36, 81), (28, 73), (20, 79), (12, 72)])), 4)
    for y, r, ramp in ((56, 25, "m_coral"), (42, 18, "m_ivory"), (29, 11, "m_coral")):
        s.part(ramp, both(ell(38, y + 6, r, r * 0.3), box(38 - r, y - 5, 38 + r, y + 6)), 4)
        s.part("s_white", ell(38, y - 5, r, r * 0.3), 2)
        s.dots(RAMP["m_gold"][2], [(round(38 + math.cos(a) * r * 0.94), round(y + 5 + math.sin(a) * r * 0.3)) for a in np.linspace(0, math.pi, r)])
    for x in (32, 38, 44):
        s.part("m_aqua", box(x - 1, 12, x + 2, 23), 1)
        s.part("s_banana", ell(x + 0.5, 8, 2, 4), 1)
    return s, (38, 96)


def balloonbunch():
    s = Art(80, 118)
    spots = ((22, 34, "m_coral"), (57, 30, "m_aqua"), (40, 20, "s_banana"), (30, 54, "m_plum"), (53, 55, "m_gold"))
    for x, y, _ in spots:
        s.dots((255, 255, 255), [(round(x + (40 - x) * q), round(y + 14 + (92 - y) * q)) for q in np.linspace(0, 1, 90)])
    for x, y, ramp in spots:
        s.part(ramp, both(ell(x, y, 14, 17), poly([(x - 3, y + 20), (x + 3, y + 20), (x, y + 15)])), 7)
        s.part("s_white", ell(x - 5, y - 7, 2.500, 4), 1, False)
    s.part("m_gold", both(ell(40, 108, 11, 5), ell(40, 101, 7, 7)), 3)
    return s, (40, 111)


def giftbox(ramp="m_coral"):
    s = Art(48, 50)
    s.part(ramp, box(7, 20, 41, 45), 5)
    s.part(ramp, box(4, 14, 44, 23), 3)
    s.part("m_gold", both(box(21, 14, 27, 45)), 2)
    s.part("m_gold", both(ell(16, 9, 8, 5), ell(32, 9, 8, 5), ell(24, 12, 4, 4)), 2)
    return s, (24, 45)


def mirrorball():  # stands on the floor. The game adds the moving lights
    s = Art(60, 112)
    s.part("m_gold", both(box(28, 48, 32, 100), ell(30, 102, 18, 6)), 2)
    s.part("m_navy", ell(30, 28, 25, 25), 10)
    for j in range(-22, 23, 6):
        for i in range(-24, 25, 6):
            if i * i + j * j < 500:
                tone = ((i * 7 + j * 13) // 6) % 4
                s.dots(((255, 255, 255), (156, 186, 234), (222, 122, 178), (112, 206, 200))[tone], [(30 + i + a, 28 + j + b) for a in range(4) for b in range(4)])
    return s, (30, 105)


def catwalk():  # where the pets walk
    s = Art(210, 60)
    s.part("m_gold", both(ell(105, 38, 100, 18), box(5, 30, 205, 38)), 4)
    s.part("m_coral", ell(105, 30, 96, 17), 5)
    s.part("s_white", ell(105, 30, 40, 7), 2)
    s.dots(RAMP["m_gold"][3], [(round(105 + math.cos(a) * 98), round(41 + math.sin(a) * 15)) for a in np.linspace(0.1, math.pi - 0.1, 26)])
    return s, (105, 54)


def goalboard():  # the friends' goals of the week
    s = Art(92, 104)
    s.part("wood", both(box(16, 30, 22, 98), box(70, 30, 76, 98)), 2)
    s.part("wood", poly([(6, 24), (86, 24), (86, 74), (6, 74)]), 4)
    s.part("m_ivory", box(11, 29, 81, 69), 3)
    s.part("m_coral", poly([(2, 26), (46, 4), (90, 26), (86, 31), (46, 12), (6, 31)]), 3)
    for i, ramp in enumerate(("m_coral", "m_aqua", "m_plum")):
        y = 37 + i * 11
        s.part(ramp, ell(20, y + 1, 4, 4), 2)
        s.part("dark", box(28, y - 1, 74, y + 4), 1)
        s.part("m_gold", box(29, y, 29 + (38, 24, 31)[i], y + 3), 1, False)
    s.part("m_gold", both(ell(46, 14, 6, 6), box(44, 18, 48, 25)), 2)
    return s, (46, 98)


SPRITES = {f.__name__: (f, "") for f in (yacht0, yacht1, yacht2, partycake, balloonbunch, giftbox, mirrorball, catwalk, goalboard)}
