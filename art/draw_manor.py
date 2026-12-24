"""The rooms inside the four mansions of Coral Bay: tall windows, curtains, marble floors, rugs and
the furniture. draw_luxe.py uses this file. All designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly

Art = None  # draw_world.py puts its drawing class here
WHITE = (255, 255, 255)
VW, VH, WALL = 1000, 640, 230
PANES = [(44, 26, 214, 200), (232, 26, 402, 200), (420, 26, 580, 200), (598, 26, 768, 200), (786, 26, 956, 200)]  # where the sea shows
RAMP.update({
    "m_plum": [(74, 24, 78), (118, 40, 108), (166, 66, 140), (222, 122, 178)], "m_green": [(12, 66, 70), (20, 102, 96), (44, 148, 126), (128, 212, 176)],
    "m_ivory": [(188, 164, 152), (226, 206, 190), (248, 236, 220), (255, 252, 244)], "m_gold": [(146, 88, 30), (208, 142, 44), (248, 196, 76), (255, 240, 164)],
    "m_navy": [(30, 40, 92), (48, 66, 140), (84, 112, 190), (156, 186, 234)], "m_aqua": [(28, 112, 126), (56, 160, 166), (112, 206, 200), (196, 244, 232)],
    "m_coral": [(186, 74, 82), (232, 112, 104), (255, 160, 138), (255, 214, 194)], "m_black": [(24, 18, 40), (40, 32, 62), (64, 54, 92), (132, 122, 168)],
})
CLOTH = ("m_coral", "m_aqua", "m_navy", "m_green")  # curtains, sofas and rugs of every house
POST = ("wood", "m_ivory", "m_ivory", "m_ivory")
TRIM = ("wood", "m_gold", "m_gold", "m_gold")


def box(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


# ---------- furniture ----------
def sofa(ramp):  # deep buttons, rolled arms and a carved frame. Seen from the front
    s = Art(190, 100)
    s.part("m_gold", both(ell(95, 20, 62, 17), ell(40, 30, 24, 18), ell(150, 30, 24, 18), box(26, 24, 164, 60)), 4)
    s.part(ramp, both(ell(95, 23, 57, 15), ell(42, 33, 20, 15), ell(148, 33, 20, 15), box(28, 28, 162, 62)), 7)
    for y in (25, 36, 47):
        for x in range(48 + (y % 2) * 9, 146, 18):
            s.dots(RAMP[ramp][0], [(x - 1, y), (x + 1, y), (x, y + 1), *[(x + d * q, y - q) for q in (3, 5, 7) for d in (-1, 1)]])
            s.dots(RAMP["m_gold"][3], [(x, y)])
    s.part(ramp, box(30, 54, 160, 74), 7)
    s.dots(RAMP[ramp][0], [(x, y) for x in (73, 117) for y in range(56, 74)])
    for d in (-1, 1):
        s.part(ramp, both(ell(95 + d * 74, 46, 13, 12), box(95 + d * 74 - 11, 46, 95 + d * 74 + 11, 76)), 6)
        s.part("m_gold", ell(95 + d * 74, 46, 6, 6), 3)
        s.part("m_gold", both(box(95 + d * 74 - 5, 80, 95 + d * 74 + 5, 92), ell(95 + d * 74, 92, 6, 4)), 2)
    s.part("m_gold", box(22, 74, 168, 81), 3)
    s.dots(RAMP["m_gold"][0], [(x, 78) for x in range(28, 164, 6)])
    s.part("m_gold", both(ell(95, 5, 8, 5), ell(84, 8, 6, 4), ell(106, 8, 6, 4)), 2)
    s.part("m_ivory", poly([(42, 38), (64, 42), (60, 62), (38, 58)]), 4)
    s.part("m_gold", ell(51, 50, 5, 5), 2, False)
    s.part("m_plum", poly([(128, 42), (150, 38), (152, 58), (131, 62)]), 4)
    s.dots(RAMP["m_gold"][2], [(130 + i, 44 + round(i * 0.7)) for i in range(20)] + [(131 + i, 57 - round(i * 0.8)) for i in range(18)])
    return s, (95, 90)


def goldpalm():
    s = Art(124, 156)
    s.part("wood", poly([(58, 60), (65, 60), (67, 122), (56, 122)]), 3)
    s.dots(RAMP["wood"][0], [(x, y) for y in range(66, 120, 7) for x in range(58, 66)])
    for a, long in ((-168, 52), (-12, 52), (-146, 56), (-34, 56), (-120, 54), (-60, 54), (-92, 50), (164, 40), (16, 40)):  # leaves that bend down
        r = math.radians(a)
        mid = [(62 + math.cos(r) * long * q, 60 + math.sin(r) * long * q + 26 * q * q) for q in (0, 0.25, 0.5, 0.75, 1)]
        side = [(-math.sin(r) * w, math.cos(r) * w) for w in (2, 7, 8, 6, 0)]
        s.part("leaf", poly([(x + u, y + v) for (x, y), (u, v) in zip(mid, side)] + [(x - u, y - v) for (x, y), (u, v) in list(zip(mid, side))[::-1]]), 4)
    s.part("m_ivory", poly([(40, 116), (84, 116), (76, 148), (48, 148)]), 8)
    s.part("m_gold", both(box(37, 112, 87, 119), box(46, 146, 78, 152)), 2)
    s.part("m_gold", both(ell(62, 132, 6, 6), ell(50, 131, 2.5, 2.5), ell(74, 131, 2.5, 2.5)), 2)
    return s, (62, 150)


def floorlamp():
    s = Art(50, 126)
    s.part("m_gold", both(box(23, 34, 27, 114), ell(25, 116, 14, 5)), 2)
    s.part("m_gold", both(ell(25, 74, 4.5, 4.5), ell(25, 48, 4, 3)), 2)
    s.part("m_ivory", poly([(14, 6), (36, 6), (46, 38), (4, 38)]), 9)
    s.part("m_gold", both(box(3, 36, 47, 40), box(13, 4, 37, 8)), 1)
    s.dots(RAMP["m_gold"][2], [(x, y) for x in range(6, 46, 4) for y in (41, 42, 43)])
    return s, (25, 119)


def flowerstand():
    s = Art(66, 118)
    s.part("m_ivory", both(box(22, 70, 44, 104), box(16, 102, 50, 112), box(17, 64, 49, 72)), 5)
    s.dots(RAMP["m_ivory"][0], [(x, y) for x in (27, 33, 39) for y in range(74, 102)])
    s.part("m_gold", both(box(16, 70, 50, 73), box(15, 110, 51, 113)), 1)
    s.part("leaf", both(ell(18, 34, 12, 10), ell(48, 34, 12, 10), ell(33, 26, 20, 16)), 5)
    s.part("m_aqua", both(poly([(24, 44), (42, 44), (44, 58), (38, 66), (28, 66), (22, 58)])), 5)
    s.part("m_gold", box(23, 42, 43, 46), 1)
    for x, y, r in ((20, 30, "m_coral"), (46, 30, "m_plum"), (33, 14, "m_coral"), (26, 21, "m_ivory"), (41, 20, "m_ivory"), (33, 30, "m_plum"), (12, 38, "m_ivory"), (54, 38, "m_coral"), (24, 39, "m_plum"), (43, 40, "m_coral")):
        s.part(r, ell(x, y, 6, 5.5), 3)
        s.dots(RAMP[r][0], [(x, y), (x + 1, y), (x - 1, y - 1), (x + 1, y + 1)])
    return s, (33, 110)


def goldcat():  # a lucky golden cat on a marble block
    s = Art(66, 122)
    s.part("m_ivory", both(box(12, 86, 54, 112), box(8, 108, 58, 118), box(9, 80, 57, 88)), 6)
    s.part("m_gold", box(20, 94, 46, 104), 2)
    s.part("m_gold", both(ell(50, 66, 6, 14), ell(54, 52, 5, 8)), 4)
    s.part("m_gold", both(ell(33, 62, 17, 20), ell(24, 78, 9, 6), ell(42, 78, 9, 6)), 9)
    s.part("m_gold", both(poly([(16, 30), (17, 8), (31, 20)]), poly([(50, 30), (49, 8), (35, 20)])), 4)
    s.part("m_gold", ell(33, 32, 19, 16), 9)
    s.part("m_plum", box(20, 46, 46, 50), 2)
    s.part("m_aqua", ell(33, 52, 4, 4.5), 2)
    s.dots(OUT, [(x + i, 32 - (abs(i) == 2)) for x in (25, 41) for i in range(-2, 3)] + [(32, 37), (33, 38), (34, 37), (31, 39), (35, 39)])
    s.dots(WHITE, [(24, 24), (25, 23), (23, 25), (25, 56), (24, 57)])
    return s, (33, 115)


def grandpiano():
    s = Art(176, 142)
    s.part("m_black", poly([(24, 50), (40, 4), (120, 10), (158, 44), (154, 60)]), 6)  # the open lid
    s.part("m_gold", poly([(36, 50), (47, 13), (116, 18), (146, 46), (142, 54)]), 3)
    s.dots(RAMP["m_gold"][0], [(50 + i * 7 + j // 5, 18 + i // 2 + j) for i in range(13) for j in range(30 - i // 2)])
    s.part("m_gold", both(box(26, 86, 34, 124), box(142, 86, 150, 124), box(84, 90, 90, 118), ell(30, 126, 6, 4), ell(146, 126, 6, 4)), 2)
    s.part("m_black", both(ell(140, 66, 24, 22), box(16, 50, 142, 90)), 7)
    s.part("m_gold", box(18, 60, 162, 62), 1, False)
    s.part("m_black", box(12, 74, 164, 92), 4)
    s.part("s_white", box(22, 77, 154, 87), 2)
    s.dots(OUT, [(x, y) for x in range(27, 153, 6) for y in range(77, 87)])
    s.dots(OUT, [(x + d, y) for i, x in enumerate(range(27, 153, 6)) if i % 7 not in (2, 6) for d in (-1, 0, 1) for y in range(77, 83)])
    s.part("s_white", poly([(66, 52), (88, 56), (110, 52), (112, 72), (88, 74), (64, 72)]), 1)
    s.dots(OUT, [(x, y) for y in (59, 63, 67) for x in [*range(69, 86, 3), *range(92, 108, 3)]])
    s.part("m_gold", both(box(70, 118, 74, 134), box(104, 118, 108, 134)), 1)  # the stool
    s.part("m_plum", both(ell(89, 113, 24, 7), box(66, 112, 112, 119)), 5)
    s.part("m_gold", box(67, 118, 111, 121), 1)
    return s, (88, 130)


def tank():
    s = Art(160, 122)
    s.part("m_ivory", box(8, 82, 152, 114), 7)
    s.part("m_gold", both(box(4, 78, 156, 85), box(4, 112, 156, 117)), 2)
    for x in (34, 80, 126):
        s.part("m_gold", both(ell(x, 98, 9, 8)), 2)
        s.part("m_aqua", ell(x, 98, 5, 4.5), 2)
    s.part("glass", box(6, 10, 154, 80), 3)
    s.part("m_navy", box(10, 14, 150, 78), 9, False)
    s.part("m_aqua", box(10, 14, 150, 40), 9, False)
    s.part("x_sand", both(ell(50, 78, 42, 8), ell(112, 78, 44, 9), box(10, 72, 150, 78)), 3, False)
    s.part("m_coral", both(box(28, 48, 32, 74), box(20, 52, 24, 66), box(20, 62, 32, 66), box(37, 44, 41, 66), box(30, 62, 41, 66)), 2)
    s.part("m_plum", both(ell(124, 62, 13, 10), ell(136, 68, 9, 7)), 5)
    s.part("leaf", both(poly([(58, 76), (54, 50), (62, 38), (66, 76)]), poly([(100, 76), (96, 54), (104, 44), (108, 76)])), 3)
    s.part("m_ivory", both(box(74, 52, 92, 76), poly([(71, 54), (83, 40), (95, 54)])), 3)
    s.part("m_navy", ell(83, 70, 4, 7), 1)
    s.dots((226, 250, 255), [(14 + i, 40 - i) for i in range(22)] + [(15 + i, 40 - i) for i in range(22)] + [(22 + i, 44 - i) for i in range(14)])
    s.part("m_gold", box(4, 6, 156, 13), 2)
    return s, (80, 112)


def royaltub():
    s = Art(200, 116)
    s.part("m_ivory", both(ell(100, 72, 94, 36), box(6, 58, 194, 74)), 9)
    s.part("m_gold", both(ell(40, 92, 8, 8), ell(100, 102, 8, 8), ell(160, 92, 8, 8)), 3)
    s.part("m_aqua", both(ell(40, 92, 3.500, 3.500), ell(100, 102, 3.500, 3.500), ell(160, 92, 3.500, 3.500)), 2)
    s.part("m_gold", ell(100, 57, 95, 36), 4)
    s.part("m_ivory", ell(100, 56, 89, 32), 4)
    s.part("s_cyan", ell(100, 58, 78, 26), 7)
    s.dots(WHITE, [(100 + round(66 * math.cos(i * 2.4) * (0.2 + i % 7 / 9)), 58 + round(20 * math.sin(i * 2.4) * (0.2 + i % 7 / 9))) for i in range(46)])
    for i in range(13):  # rose petals
        s.part(("m_coral", "m_plum")[i % 3 == 0], ell(100 + 62 * math.cos(i * 2.4) * (0.35 + i * 5 % 13 / 20), 58 + 19 * math.sin(i * 2.4) * (0.35 + i * 5 % 13 / 20), 3.400, 2.200), 1, False)
    s.part("m_gold", both(box(92, 14, 98, 32), ell(100, 14, 9, 5), box(104, 14, 109, 22)), 3)
    return s, (100, 108)


def glasstable():
    s = Art(130, 74)
    s.part("m_gold", both(poly([(24, 34), (30, 34), (38, 66), (32, 66)]), poly([(106, 34), (100, 34), (92, 66), (98, 66)]), box(34, 58, 96, 61)), 2)
    s.part("m_gold", ell(65, 34, 58, 16), 3)
    s.part("glass", ell(65, 33, 53, 13), 4)
    s.dots(WHITE, [(30 + i, 36 - i // 3) for i in range(14)] + [(88 + i, 32 - i // 3) for i in range(12)])
    s.part("m_ivory", both(ell(65, 32, 17, 6), box(60, 32, 70, 38)), 3)
    for x, y, r in ((55, 25, "m_coral"), (64, 22, "s_banana"), (74, 25, "leaf"), (60, 28, "m_plum"), (69, 28, "m_coral")):
        s.part(r, ell(x, y, 5.500, 5), 3)
    for x in (32, 98):
        s.part("m_gold", both(ell(x, 34, 6, 2.500), box(x - 1, 28, x + 2, 34)), 1)
        s.part("s_white", box(x - 2, 14, x + 3, 29), 2)
        s.part("s_banana", ell(x + 0.5, 9, 2, 4), 1)
    return s, (65, 62)


def royalbed():  # for the pet
    s = Art(84, 82)
    s.part("m_plum", poly([(42, 6), (74, 34), (76, 62), (64, 60), (58, 34), (26, 34), (20, 60), (8, 62), (10, 34)]), 5)
    s.part("m_gold", both(ell(42, 6, 5, 5), box(26, 32, 58, 36)), 2)
    s.part("m_gold", ell(42, 62, 36, 15), 4)
    s.part("m_ivory", ell(42, 59, 30, 11), 5)
    s.part("m_plum", both(ell(42, 62, 4, 3), ell(35, 57, 2, 2), ell(42, 55, 2, 2), ell(49, 57, 2, 2)), 1, False)
    return s, (42, 74)


def chandelier():  # hangs from the ceiling. The game lights the candles
    s = Art(190, 118)
    s.part("m_gold", box(93, 0, 97, 40), 1)
    s.part("m_gold", both(ell(95, 42, 9, 8), ell(95, 66, 13, 10), ell(95, 84, 6, 6)), 5)
    for x, y in ((12, 50), (40, 60), (150, 60), (178, 50), (66, 66), (124, 66)):
        pts = [(95 + (x - 95) * q, 66 + (y + 8 - 66) * q + 16 * math.sin(q * math.pi)) for q in np.linspace(0, 1, 9)]
        s.part("m_gold", poly([(a, b - 2) for a, b in pts] + [(a, b + 2) for a, b in pts[::-1]]), 1)
        s.part("m_gold", ell(x, y + 6, 8, 3), 2)
        s.part("s_white", box(x - 2, y - 9, x + 3, y + 4), 2)
        s.part("s_banana", ell(x + 0.5, y - 13, 2.500, 4.500), 1)
    for i in range(15):  # strings of glass drops
        x = 12 + i * 11.900
        y = 74 + 26 * math.sin(i / 14 * math.pi)
        s.part("x_glass", poly([(x, y - 6), (x + 3, y), (x, y + 6), (x - 3, y)]), 2)
    s.part("x_glass", poly([(95, 92), (101, 102), (95, 116), (89, 102)]), 4)
    return s, (95, 0)


def candelabra():
    s = Art(56, 112)
    s.part("m_gold", both(box(26, 30, 30, 100), ell(28, 102, 14, 5), ell(28, 62, 5, 5), box(8, 40, 48, 44), box(7, 28, 11, 44), box(45, 28, 49, 44)), 2)
    for x in (9, 28, 47):
        s.part("m_gold", ell(x, 28, 6, 2.500), 1)
        s.part("s_white", box(x - 2, 14, x + 3, 27), 2)
        s.part("s_banana", ell(x + 0.5, 9, 2, 4.500), 1)
    return s, (28, 104)


SPRITES = {**{f.__name__: (f, "") for f in (goldpalm, floorlamp, flowerstand, goldcat, grandpiano, tank, royaltub, glasstable, royalbed, chandelier, candelabra)},
           **{f"manorsofa{k}": (sofa, CLOTH[k]) for k in range(4)}}


# ---------- the room ----------
def arch(x, y, pane, grow=0):  # inside a window with a round top
    x0, y0, x1, y1 = pane
    mid, half = (x0 + x1) / 2, (x1 - x0) / 2 + grow
    return (np.abs(x - mid) <= half) & (y <= y1 + grow) & ((y >= y0 + 40) | (((x - mid) / half) ** 2 + ((y - y0 - 40) / (40 + grow)) ** 2 <= 1))


PAPER = [((255, 240, 222), (250, 228, 206), (246, 214, 188)), ((226, 246, 240), (210, 236, 230), (188, 224, 218)), ((226, 230, 248), (212, 218, 242), (196, 204, 234)), ((255, 244, 220), (250, 232, 198), (244, 220, 180))]
STONE = [((158, 102, 76), (214, 156, 106), (240, 180, 128)), ((226, 240, 234), (168, 214, 208), (128, 186, 184)), ((236, 238, 250), (150, 166, 214), (118, 134, 190)), ((255, 248, 234), (246, 214, 190), (214, 168, 120))]


def wallpaper(k, theme):
    y, x = np.mgrid[0:WALL, 0:VW]
    main, stripe, low = PAPER[k]
    px = np.zeros((WALL, VW, 4), np.uint8)
    px[..., 3] = 255
    px[..., :3] = main
    px[(x // 13) % 2 == 0, :3] = stripe
    flower = ((x % 26 - 6) ** 2 + ((y + (x // 26 % 2) * 13) % 26 - 13) ** 2) < 7
    px[flower, :3] = low
    trim = [np.array(c) for c in RAMP[TRIM[k]]]
    for y0, c in ((0, 0), (2, 3), (4, 2), (9, 1), (12, 3), (13, 0)):  # the ceiling
        px[y0:15, :, :3] = trim[c]
    px[6:9][((x % 12) < 6)[6:9], :3] = trim[1]
    for y0, c in ((204, 0), (205, 3), (207, 2), (211, 1), (212, 0)):  # the panels below the windows
        px[y0:213, :, :3] = trim[c]
    px[213:, :, :3] = low
    inner = (x % 60 > 6) & (x % 60 < 54) & (y > 215) & (y < 226)
    px[inner, :3] = trim[2]
    px[inner & (x % 60 > 7) & (x % 60 < 53) & (y > 216) & (y < 225), :3] = main
    px[227:, :, :3] = trim[1]
    px[229:, :, :3] = OUT
    for p in PANES:
        for grow, c in ((8, OUT), (7, trim[1]), (5, trim[3]), (3, trim[2]), (1, OUT)):
            px[arch(x, y, p, grow), :3] = c
        hole = arch(x, y, p)
        px[hole] = 0
        mid = (p[0] + p[2]) // 2
        bars = hole & ((np.abs(x - mid) < 2) | (np.abs(y - p[1] - 40) < 2) | ((np.abs(np.hypot(x - mid, y - p[1] - 40) - 24) < 1.5) & (y < p[1] + 40)))
        px[bars] = (*trim[2], 255)
        px[hole & (x == mid - 2) | (hole & (y == p[1] + 38))] = (*trim[3], 255)
    s = Art(VW, WALL)
    s.px = px
    cloth = CLOTH[k]
    for x in (34, 223, 411, 589, 777, 966):  # columns between the windows
        s.part(POST[k], box(x - 7, 26, x + 7, 220), 7)
        if k:
            s.dots(RAMP[POST[k]][1], [(x + d, q) for d in (-3, 1, 4) for q in range(38, 210)])
        s.part(TRIM[k], both(box(x - 10, 18, x + 10, 27), box(x - 9, 30, x + 9, 34), ell(x - 8, 27, 4, 4), ell(x + 8, 27, 4, 4)), 3)
        s.part(TRIM[k], both(box(x - 10, 216, x + 10, 228), box(x - 8, 209, x + 8, 213)), 3)
    for i, (x0, y0, x1, _) in enumerate(PANES):  # curtains, tied with gold cords
        for d, e in ((1, x0 - 3), (-1, x1 + 3)):
            wide = (36, 32, 34, 36)[k]
            fold = poly([(e, y0 - 6), (e + d * wide * 1.35, y0 - 4), (e + d * wide * 1.1, y0 + 34), (e + d * wide * 0.7, y0 + 74), (e + d * 11, y0 + 104), (e + d * 17, y0 + 134), (e + d * 21, 206), (e, 206)])
            s.part(cloth, fold, 9)
            for q in (0.28, 0.55, 0.8):
                line = [(e + d * (wide * 1.2 * q * (1 - min(1, (t / 104))) + 11 * q * min(1, t / 104) + max(0, t - 104) * 0.1 * q), y0 + t) for t in range(-2, 176)]
                s.dots(RAMP[cloth][0], [(round(a), b) for a, b in line])
                s.dots(RAMP[cloth][3], [(round(a) + 1, b) for a, b in line if b % 5])
            s.part("m_gold", both(box(min(e, e + d * 13), y0 + 100, max(e, e + d * 13), y0 + 106), ell(e + d * 12, y0 + 112, 3, 7)), 2)
        mid = (x0 + x1) / 2
        for n in range(3):  # and swags above
            a = x0 + (x1 - x0) * n / 3
            b = x0 + (x1 - x0) * (n + 1) / 3
            s.part(cloth, poly([(a - 2, 17)] + [(a + (b - a) * q, 20 + 17 * math.sin(q * math.pi)) for q in np.linspace(0, 1, 12)] + [(b + 2, 17)]), 6)
            s.dots(RAMP["m_gold"][2], [(round(a + (b - a) * q), round(20 + 17 * math.sin(q * math.pi))) for q in np.linspace(0, 1, 80)])
        s.part("m_gold", both(box(x0 - 6, 14, x1 + 6, 18), ell(mid, 17, 9, 6)), 2)
    if theme != "normal":  # garlands or red lanterns
        for gx in range(16, VW, 14):
            gy = 40 + 7 * math.sin(gx / 28)
            s.part((("m_coral", "m_gold", "leaf")[gx // 14 % 3]) if theme == "xmas" else "x_coral", ell(gx, gy, 4.500, 4.500 if theme == "xmas" else 6), 3)
    return Image.fromarray(s.px)


def marble(rng, size, dark):  # soft clouds and thin veins
    n = nd.gaussian_filter(rng.standard_normal(size), 22)
    n /= np.abs(n).max()
    v = nd.gaussian_filter(rng.standard_normal(size), 9)
    v /= np.abs(v).max()
    vein = np.abs(n + v * 0.35)
    return n, vein < 0.012, vein < 0.035, dark


def paint(theme, k):
    rng = np.random.default_rng(90 + k)
    y, x = np.mgrid[0:VH, 0:VW]
    px = np.zeros((VH, VW, 3), float)
    trim = [np.array(c, float) for c in RAMP[TRIM[k]]]
    cloth = [np.array(c, float) for c in RAMP[CLOTH[k]]]
    yy = y - WALL
    if k == 0:  # warm boards, every one with its own colour
        row = yy // 18
        board = (x + row * 71) // 128
        tone = ((row * 31 + board * 17) % 7)[..., None] / 6
        px[:] = np.array(STONE[0][1]) + tone * (np.array(STONE[0][2]) - np.array(STONE[0][1]))
        grain = np.sin((x + row * 90) / 23 + np.sin(yy / 2.0 + board) * 1.4) > 0.86
        px[grain] -= 11
        px[(yy % 18 == 0) | ((x + row * 71) % 128 == 0)] = STONE[0][0]
        px[(yy % 18 == 1)] += 10
    else:  # polished stone in a diamond pattern
        base, other, line = STONE[k]
        u, w = x + yy * 1.5, x - yy * 1.5
        big = (np.floor(u / 84) + np.floor(w / 84)) % 2 == 0
        n, thin, soft, _ = marble(rng, (VH, VW), 0)
        px[:] = base
        px[big] = other
        px += (n * 13)[..., None]
        px[soft] -= 7
        px[thin] = px[thin] * 0.8 + np.array(line) * 0.2 - 8
        edge = np.minimum(np.minimum(u % 84, 84 - u % 84), np.minimum(w % 84, 84 - w % 84))
        px[edge < 1.6] = line
        hub = (np.abs(np.abs((u % 84) - 42) - 42) + np.abs(np.abs((w % 84) - 42) - 42)) < 13  # small gold stones where they meet
        px[hub] = trim[2]
        for d0, d1, c in ((10, 34, cloth[1]), (10, 12, trim[2]), (32, 34, trim[2])):  # a dark border with gold lines
            d = np.minimum(np.minimum(x, VW - 1 - x), np.minimum(yy, VH - 1 - y))
            on = (d >= d0) & (d < d1)
            px[on] = c + (n[on] * 16)[:, None]
        d = np.minimum(np.minimum(x, VW - 1 - x), np.minimum(yy, VH - 1 - y))
        px[(d >= 15) & (d < 30) & (np.abs((x + y) % 30 - 15) + np.abs(d - 22) < 6)] = trim[2]
    for x0, _, x1, _ in PANES:  # the windows shine in the floor
        for i in range(150):
            q = WALL + 2 + i
            a, b = max(0, x0 + 14 - i // 9), min(VW, x1 - 14 + i // 9)
            px[q, a:b] += (24, 34, 42) * np.array(0.9 * (1 - i / 150) * (1 if (i // 3) % 4 else 0.4))
    # a runner from the door, then the rug
    run = (np.abs(x - 500) < 44) & (y > 520)
    px[run] = cloth[1]
    for a, b, c in ((44, 41, OUT), (41, 36, trim[2]), (33, 31, trim[2])):
        px[(np.abs(x - 500) < a) & (np.abs(x - 500) >= b) & (y > 520)] = c
    px[run & (np.abs(x - 500) + np.abs((y % 36) - 18) < 11)] = trim[2]
    px[run & (np.abs(x - 500) + np.abs((y % 36) - 18) < 6)] = cloth[3]
    cx, cy, rx, ry = 500, 458, 286, 88
    dx, dy = np.abs(x - cx), np.abs(y - cy)
    fringe = (dx >= rx) & (dx < rx + 11) & (dy < ry - 2) & (y % 4 < 2)
    px[fringe] = (255, 246, 224)
    rug = (dx < rx) & (dy < ry)
    px[rug] = OUT
    band = np.minimum(rx - dx, ry - dy)
    for q, c in ((2, trim[2]), (6, cloth[0]), (9, cloth[1]), (27, trim[2]), (30, cloth[0]), (33, cloth[1])):
        px[rug & (band >= q)] = c
    along = np.where(ry - dy < rx - dx, x, y)
    px[rug & (band >= 9) & (band < 27) & (np.abs(along % 28 - 14) + np.abs(band - 18) < 8)] = trim[2]
    px[rug & (band >= 9) & (band < 27) & (np.abs(along % 28 - 14) + np.abs(band - 18) < 4.5)] = RAMP["m_plum"][2] if k else (255, 250, 240)
    px[rug & (band >= 9) & (band < 27) & (np.hypot(along % 28 - 0.5, band - 18) < 2.6)] = cloth[3]
    field = rug & (band >= 33)
    px[field & (((x + y) % 22 == 0) | ((x - y) % 22 == 0))] = cloth[2]
    px[field & (np.hypot((x + y) % 22 - 11, (x - y) % 22 - 11) < 2.4)] = trim[2]
    r = np.hypot((x - cx) / 1.9, y - cy)
    a = np.arctan2(y - cy, (x - cx) / 1.9)
    petal = r / (1 + 0.16 * np.cos(a * 12))
    for q, c in ((54, trim[2]), (51, cloth[0]), (47, RAMP["m_plum"][1] if k else (255, 250, 240)), (36, trim[2]), (33, (255, 248, 230)), (22, cloth[2]), (12, trim[2]), (8, (255, 248, 230))):
        px[field & (petal < q)] = c
    wool = rng.random((VH, VW)) > 0.82
    px[(rug | run) & wool] *= 0.94
    for i in range(16):  # shade below the wall
        px[WALL + i] *= 0.6 + i * 0.025
    px[:, :4] = px[:, -4:] = px[-5:] = OUT
    px[-14:-5, 456:544] = trim[3]
    img = Image.fromarray(np.clip(px, 0, 255).astype(np.uint8))
    top = wallpaper(k, theme)
    img.paste((110, 190, 230), (0, 0, VW, WALL))
    img.paste(top, (0, 0), top)
    return img, top


def mask(theme, k, img):  # which dots are cloth (1), wallpaper (2) and floor (3): the game can give them other colours
    global CLOTH
    old = np.asarray(img).astype(int)
    out = np.zeros((VH, VW), np.uint8)
    for n, table, other in ((3, STONE, ((9, 200, 90), (90, 9, 200), (200, 90, 9))), (2, PAPER, ((9, 200, 90), (90, 9, 200), (200, 90, 9))), (1, None, None)):
        keep = CLOTH if table is None else table[k]
        if table is None:
            CLOTH = tuple("m_black" for _ in range(4))
        else:
            table[k] = other
        new = np.asarray(paint(theme, k)[0]).astype(int)
        if table is None:
            CLOTH = keep
        else:
            table[k] = keep
        out[np.abs(new - old).sum(2) > 0] = n
    im = Image.fromarray(out, "P")
    im.putpalette([0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255] + [0] * 756)
    im.save(f"world/{theme}/villamask{k}.png", bits=2)


def room(theme, k):
    img, top = paint(theme, k)
    mask(theme, k, img)
    img.quantize(200).save(f"world/{theme}/villa{k}.png")
    top.quantize(120).save(f"world/{theme}/villawall{k}.png")


def props(k):
    out = [["hifi", 140, 292, 96, 20, "hifi"], ["goldpalm", 42, 300, 40, 12, "plant"], ["goldpalm", 958, 300, 40, 12, "plant"], ["minibar", 806, 292, 104, 18, "minibar"],
           [f"manorsofa{k}", 500, 424, 150, 26, "bench"], ["glasstable", 500, 500, 100, 16, "coffee"], ["floorlamp", 396, 412, 18, 8, ""], ["floorlamp", 604, 412, 18, 8, ""],
           ["flowerstand", 424, 610, 30, 10, "plant"], ["flowerstand", 576, 610, 30, 10, "plant"]]
    if k == 0:
        out += [["surfboards", 330, 290, 70, 12, "surfboards"], ["goldpalm", 90, 600, 40, 12, "plant"], ["petbed", 860, 590, 40, 12, "petbed"], ["telescope", 650, 296, 40, 10, "telescope"]]
    if k >= 1:
        out += [["royaltub", 132, 592, 186, 46, "hottub"], ["tank", 324, 290, 146, 20, "aquarium"], ["telescope", 660, 296, 40, 10, "telescope"]]
    if k == 1:
        out += [["petbed", 860, 590, 40, 12, "petbed"], ["goldpalm", 940, 600, 40, 12, "plant"]]
    if k >= 2:
        out += [["grandpiano", 864, 588, 140, 26, "piano"], ["royalbed", 716, 602, 64, 16, "petbed"], ["candelabra", 960, 470, 20, 8, ""], ["candelabra", 40, 470, 20, 8, ""]]
    if k == 3:
        out += [["manorsofa3", 290, 452, 150, 26, "bench"], ["manorsofa3", 710, 452, 150, 26, "bench"], ["goldcat", 440, 296, 40, 12, ""], ["goldcat", 560, 296, 40, 12, ""], ["goldpalm", 286, 608, 40, 12, "plant"]]
    return out


if __name__ == "__main__":  # a preview of every house, to look at
    import os
    import sys
    import draw_world
    for k in range(4):
        os.makedirs(sys.argv[1] + "/world/normal", exist_ok=True)
    here = os.getcwd()
    sheet = {n: f(a) if a else f() for n, (f, a) in draw_world.draw_manor.SPRITES.items()}
    os.chdir(sys.argv[1])
    for k in map(int, sys.argv[2:]):
        draw_world.draw_manor.room("normal", k)
        im = Image.open(f"world/normal/villa{k}.png").convert("RGBA")
        for n, px, py, *_ in sorted(props(k), key=lambda p: p[2]):
            if n in sheet:
                s, (ax, ay) = sheet[n]
                q = s.finish()
            else:
                f, a = draw_world.SPRITES[n]
                s, (ax, ay) = f(a) if a else f()
                q = s.finish()
            im.alpha_composite(q, (max(0, px - ax), max(0, py - ay)))
        if k >= 2:
            q = sheet["chandelier"][0].finish()
            im.alpha_composite(q, (500 - 95, 0))
        im.save(f"room{k}.png")
