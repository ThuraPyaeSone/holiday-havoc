"""The Lucky Paw casino: the building on Lucky square, the hall inside, its games and the pictures on the reels.
draw_world.py sets Art and draws everything here."""
import math
import os
import numpy as np
from PIL import Image
from draw_cute import star
from draw_pip import OUT, RAMP, both, ell, poly

Art = None
W, H, WALL = 1240, 820, 176
RAMP.update({
    "c_red": [(122, 22, 58), (184, 34, 74), (232, 62, 92), (255, 132, 138)], "c_felt": [(20, 92, 84), (30, 132, 106), (52, 172, 126), (122, 218, 160)],
    "c_plum": [(58, 28, 98), (88, 44, 142), (126, 70, 190), (182, 128, 236)], "c_gold": [(198, 108, 24), (242, 166, 38), (255, 212, 82), (255, 246, 184)],
    "c_neon": [(222, 40, 140), (255, 78, 172), (255, 136, 202), (255, 214, 236)], "c_sky": [(36, 146, 200), (66, 204, 236), (140, 236, 250), (226, 255, 255)],
    "c_white": [(190, 186, 220), (226, 222, 246), (250, 248, 255), (255, 255, 255)], "c_lime": [(70, 160, 60), (118, 206, 72), (178, 240, 104), (232, 255, 180)],
})
box = lambda x0, y0, x1, y1: poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
gem = lambda x, y, r: poly([(x, y - r), (x + r, y - r * .2), (x, y + r), (x - r, y - r * .2)])


def bulbs(s, points):
    for i, (x, y) in enumerate(points):
        s.part("c_gold" if i % 2 else "c_white", ell(x, y, 2.6, 2.6), 1)


def paw(s, x, y, r, ramp="c_gold"):
    s.part(ramp, ell(x, y + r * .3, r * .62, r * .5), 3)
    for dx, dy in ((-.72, -.18), (-.27, -.62), (.27, -.62), (.72, -.18)):
        s.part(ramp, ell(x + dx * r, y + dy * r, r * .25, r * .29), 2)


LETTERS = {"C": ["111", "1..", "1..", "1..", "111"], "A": ["111", "1.1", "111", "1.1", "1.1"], "S": ["111", "1..", "111", "..1", "111"], "I": ["1", "1", "1", "1", "1"], "N": ["1..1", "11.1", "1.11", "1..1", "1..1"], "O": ["111", "1.1", "1.1", "1.1", "111"]}


def sign(s, text, x, y, u, ramps):
    for i, ch in enumerate(text):
        rows = LETTERS[ch]
        s.part(ramps[i % len(ramps)], both(*[box(x + c * u, y + r * u, x + (c + 1) * u, y + (r + 1) * u) for r, line in enumerate(rows) for c, v in enumerate(line) if v == "1"]), 2)
        x += (len(rows[0]) + 1) * u


# ---------- the pictures on the reels ----------
def symbol(kind):
    s = Art(48, 48)
    if kind == "cherry":
        s.part("leaf", both(poly([(24, 9), (26, 9), (17, 30), (14, 30)]), poly([(24, 9), (27, 9), (35, 30), (32, 30)])), 1)
        s.part("leaf", ell(31, 9, 8, 4), 3)
        for x in (15, 33):
            s.part("c_red", ell(x, 33, 10, 10), 6)
            s.dots((255, 230, 230), [(x - 4 + i, 28 + j) for i in range(3) for j in range(3)])
    elif kind == "lemon":
        s.part("c_gold", both(ell(24, 26, 17, 13), ell(6, 26, 4, 3.4), ell(42, 26, 4, 3.4)), 7)
        s.part("leaf", ell(32, 11, 7, 4), 3)
        s.dots((255, 252, 220), [(15 + i, 20 + j) for i in range(4) for j in range(3)])
    elif kind == "bell":
        s.part("c_gold", ell(24, 8, 4, 4), 2)
        s.part("c_gold", both(ell(24, 22, 13, 14), poly([(11, 22), (37, 22), (42, 38), (6, 38)])), 7)
        s.part("c_red", box(9, 30, 39, 34), 1, False)
        s.part("c_gold", ell(24, 41, 5, 4), 2)
    elif kind == "star":
        s.part("c_neon", star(24, 25, 21), 6)
        s.dots(OUT, [(x + i, 23 + j) for x in (18, 28) for i in (0, 1) for j in range(4)] + [(22 + i, 30 + (i in (1, 2))) for i in range(4)])
    elif kind == "gem":
        s.part("c_sky", poly([(12, 9), (36, 9), (45, 20), (24, 43), (3, 20)]), 7)
        s.part("c_white", poly([(14, 11), (24, 11), (18, 20), (7, 20)]), 1, False)
        s.dots((36, 146, 200), [(3 + i, 20) for i in range(42)] + [(round(17 + i * .32), 20 + i) for i in range(22)] + [(round(31 - i * .32), 20 + i) for i in range(22)])
    else:  # the golden paw, the best one
        s.part("c_red", ell(24, 24, 22, 22), 5)
        s.part("c_gold", ell(24, 24, 18, 18), 2)
        s.part("c_red", ell(24, 24, 16, 16), 2)
        paw(s, 24, 26, 14)
    return s, (24, 24)


SYMBOLS = ("cherry", "lemon", "bell", "star", "gem", "paw")


# ---------- the building on the square ----------
def casinohouse():
    s = Art(260, 280)
    s.part("c_gold", ell(130, 46, 40, 40), 8)  # a big coin with a paw
    s.part("c_red", ell(130, 46, 32, 32), 4)
    paw(s, 130, 48, 23)
    s.part("c_plum", box(26, 104, 234, 262), 10)
    s.part("c_red", poly([(14, 112), (34, 78), (226, 78), (246, 112)]), 8)
    s.part("c_gold", box(10, 108, 250, 118), 3)
    s.part("dark", box(48, 122, 212, 164), 4)
    sign(s, "CASINO", 64, 131, 5.6, ("c_gold", "c_neon", "c_sky"))
    bulbs(s, [(54 + i * 13.8, 122) for i in range(12)] + [(54 + i * 13.8, 164) for i in range(12)])
    for d in (-1, 1):
        x = 130 + d * 88
        s.part("c_gold", box(x - 8, 118, x + 8, 254), 4)
        s.part("c_white", box(x - 5, 122, x + 5, 250), 3)
        for i, r in enumerate(("c_red", "c_neon", "c_sky", "c_lime", "c_gold")):
            s.part(r, gem(x, 136 + i * 24, 6), 2)
        x = 130 + d * 54
        s.part("c_gold", both(box(x - 19, 188, x + 19, 238), ell(x, 188, 19, 13)), 3)
        s.part("dark", both(box(x - 15, 189, x + 15, 234), ell(x, 189, 15, 9)), 3)
        s.part("c_gold", both(box(x - 13, 204, x + 13, 230)), 3)
        for k in (-1, 0, 1):
            s.part("c_white", box(x + k * 8 - 3.4, 209, x + k * 8 + 3.4, 220), 1)
            s.part(("c_red", "c_neon", "c_sky")[k + 1], ell(x + k * 8, 214.5, 2.4, 2.8), 1, False)
    s.part("c_gold", both(box(105, 186, 155, 262), ell(130, 187, 25, 17)), 4)
    s.part("c_red", both(box(110, 190, 150, 262), ell(130, 190, 20, 12)), 5)
    s.dots(OUT, [(130, y) for y in range(182, 262)])
    s.part("c_gold", both(ell(125, 224, 2.6, 6), ell(135, 224, 2.6, 6)), 1)
    s.part("c_gold", box(20, 254, 240, 264), 3)
    s.part("c_red", poly([(106, 258), (154, 258), (166, 278), (94, 278)]), 2)
    for d in (-1, 1):
        s.part("c_gold", both(box(130 + d * 34 - 2, 248, 130 + d * 34 + 2, 276), ell(130 + d * 34, 246, 4, 4)), 2)
    return s, (130, 264)


# ---------- inside ----------
def slotrow():  # three machines side by side
    s = Art(270, 170)
    for m, (body, top) in enumerate((("c_red", "c_gold"), ("c_plum", "c_neon"), ("c_sky", "c_lime"))):
        x = 45 + m * 86
        s.part("dark", box(x - 34, 150, x + 34, 164), 3)
        s.part(body, both(box(x - 36, 46, x + 36, 156), ell(x, 46, 36, 26)), 9)
        s.part(top, both(ell(x, 42, 26, 17)), 5)
        paw(s, x, 42, 12, "c_white")
        s.part("c_gold", box(x - 30, 64, x + 30, 102), 4)
        for k in (-1, 0, 1):
            s.part("c_white", box(x + k * 18 - 8, 69, x + k * 18 + 8, 97), 2)
            r = ("c_red", "c_neon", "c_sky", "c_gold")[(m + k + 1) % 4]
            s.part(r, (ell(x + k * 18, 83, 6, 6), gem(x + k * 18, 83, 7), star(x + k * 18, 83, 7))[(m + k + 1) % 3], 2)
        s.part("c_white", poly([(x - 34, 116), (x + 34, 116), (x + 38, 128), (x - 38, 128)]), 3)
        for k, r in enumerate(("c_red", "c_gold", "c_lime")):
            s.part(r, ell(x - 18 + k * 18, 121, 6, 3.6), 2)
        s.part("dark", box(x - 20, 136, x + 20, 148), 2)
        for k in range(4):
            s.part("c_gold", ell(x - 12 + k * 8, 146 - k % 2 * 2, 4, 3), 1)
        s.part("c_white", box(x + 37, 74, x + 41, 100), 1)
        s.part("c_red", ell(x + 39, 70, 5, 5), 3)
    return s, (135, 162)


def wheeltable():  # roulette
    s = Art(220, 130)
    for x in (44, 176):
        s.part("wood", box(x - 8, 84, x + 8, 124), 4)
    s.part("wood", both(ell(110, 70, 104, 46)), 8)
    s.part("c_gold", ell(110, 66, 96, 40), 2)
    s.part("c_felt", ell(110, 65, 92, 37), 4)
    s.part("c_gold", ell(66, 58, 41, 27), 5)
    s.part("dark", ell(66, 56, 36, 22), 3)
    for i in range(14):
        a0, a1 = i / 14 * math.tau, (i + 1) / 14 * math.tau
        s.part("c_red" if i % 2 else "c_white", poly([(66, 55), (66 + 33 * math.cos(a0), 55 + 19 * math.sin(a0)), (66 + 33 * math.cos(a1), 55 + 19 * math.sin(a1))]), 1, False)
    s.part("c_gold", ell(66, 53, 11, 7), 3)
    s.part("c_gold", both(box(64, 34, 68, 52), ell(66, 34, 5, 5)), 2)
    for j in range(3):
        for i in range(5):
            s.part("c_red" if (i + j) % 2 else "dark", box(116 + i * 14, 48 + j * 12, 128 + i * 14, 58 + j * 12), 1)
    for x, y, r in ((122, 50, "c_sky"), (152, 62, "c_gold"), (178, 74, "c_neon")):
        for k in range(3):
            s.part(r, ell(x, y - k * 3, 6, 3.6), 1)
    return s, (110, 116)


def raccoon(s, y=0):  # Dealer Biscuit takes this very seriously
    s.part("c_white", poly([(82, 100 + y), (90, 60 + y), (140, 60 + y), (148, 100 + y)]), 4)
    s.part("c_red", poly([(92, 100 + y), (96, 62 + y), (134, 62 + y), (138, 100 + y)]), 4)
    s.part("c_plum", both(ell(92, 18 + y, 9, 9), ell(138, 18 + y, 9, 9)), 4)
    s.part("c_neon", both(ell(92, 19 + y, 4, 4), ell(138, 19 + y, 4, 4)), 1, False)
    s.part("s_shark", ell(115, 38 + y, 31, 26), 10)
    s.part("c_white", ell(115, 47 + y, 21, 14), 4, False)
    s.part("dark", both(ell(101, 38 + y, 11, 8), ell(129, 38 + y, 11, 8)), 3, False)
    for x in (103, 127):
        s.part("c_white", ell(x, 38 + y, 5, 5.8), 1, False)
        s.dots(OUT, [(x - 1 + i, 35 + j + y) for i in range(4) for j in range(6)])
        s.dots((255, 255, 255), [(x - 1 + i, 35 + j + y) for i in (0, 1) for j in (0, 1)])
    s.part("dark", ell(115, 47 + y, 3.4, 2.4), 1)
    s.dots(OUT, [(115 + d * i, 51 + y + (i in (1, 2, 3))) for d in (-1, 1) for i in range(5)])
    s.part("c_gold", both(poly([(115, 67 + y), (104, 61 + y), (104, 73 + y)]), poly([(115, 67 + y), (126, 61 + y), (126, 73 + y)]), ell(115, 67 + y, 3, 3)), 2)
    s.part("c_lime", poly([(92, 18 + y), (138, 18 + y), (150, 27 + y), (80, 27 + y)]), 3)  # a visor


def dealer(_):
    s = Art(230, 104)
    raccoon(s, 2)
    return s, (115, 100)


def cardtable():
    s = Art(230, 204)
    raccoon(s, 2)
    for x in (50, 180):
        s.part("wood", box(x - 8, 154, x + 8, 196), 4)
    s.part("wood", ell(115, 128, 108, 48), 8)
    s.part("c_felt", ell(115, 125, 99, 40), 5)
    for x, y, r in ((92, 116, "c_red"), (114, 114, "dark"), (70, 138, "dark"), (90, 142, "c_red"), (140, 142, "c_red")):
        s.part("c_white", box(x - 8, y - 11, x + 8, y + 11), 1)
        s.part(r, gem(x, y, 5), 1, False)
    for x, y, r in ((170, 122, "c_gold"), (184, 128, "c_neon"), (46, 118, "c_sky")):
        for k in range(4):
            s.part(r, ell(x, y - k * 3, 7, 4), 1)
    return s, (115, 178)


def plinkoboard():
    s = Art(130, 190)
    s.part("c_gold", box(10, 170, 120, 184), 4)
    s.part("c_plum", both(box(12, 30, 118, 176), ell(65, 32, 53, 26)), 8)
    s.part("dark", both(box(20, 34, 110, 168), ell(65, 36, 45, 20)), 4)
    for r in range(6):
        for i in range(r + 2):
            s.part("c_white", ell(65 + (i - (r + 1) / 2) * 13, 46 + r * 16, 2.4, 2.4), 1)
    for i, r in enumerate(("c_gold", "c_neon", "c_sky", "c_lime", "c_sky", "c_neon", "c_gold")):
        s.part(r, box(22 + i * 12.4, 148, 33 + i * 12.4, 168), 2)
    s.part("c_neon", ell(74, 72, 6, 6), 3)
    s.part("c_gold", star(65, 12, 12), 4)
    bulbs(s, [(14, 48 + i * 18) for i in range(7)] + [(116, 48 + i * 18) for i in range(7)])
    return s, (65, 182)


def goldencat():  # it waves for luck
    s = Art(130, 160)
    s.part("c_red", both(box(16, 132, 114, 152), ell(65, 132, 49, 10)), 5)
    s.part("c_gold", both(ell(65, 106, 34, 32)), 11)
    s.part("c_gold", both(poly([(34, 44), (34, 14), (56, 30)]), poly([(96, 44), (96, 14), (74, 30)])), 5)
    s.part("c_red", both(poly([(39, 38), (39, 24), (50, 32)]), poly([(91, 38), (91, 24), (80, 32)])), 2, False)
    s.part("c_gold", ell(65, 54, 37, 31), 12)
    s.part("c_gold", both(ell(107, 46, 11, 12), poly([(92, 88), (100, 46), (114, 46), (110, 96)])), 5)
    for d in (-1, 1):
        s.dots(OUT, [(round(65 + d * 15 + i), round(54 - 4 * math.sin((i + 6) / 12 * math.pi)) + j) for i in range(-6, 7) for j in (0, 1)])
        s.part("c_neon", ell(65 + d * 25, 63, 5, 3), 1, False)
        s.dots(OUT, [(65 + d * i, 65 + (i in (2, 3))) for i in range(6)])
    s.part("c_red", ell(65, 61, 3, 2), 1)
    s.part("c_red", both(box(40, 82, 90, 90)), 3)
    s.part("c_white", ell(65, 92, 7, 7), 3)
    s.part("c_white", ell(65, 116, 21, 14), 4)
    paw(s, 65, 116, 10, "c_red")
    return s, (65, 146)


def casinorope():
    s = Art(90, 56)
    s.part("c_red", both(*[ell(14 + i * 6.2, 20 + 14 * math.sin(i / 10 * math.pi), 4, 4) for i in range(11)]), 3)
    for x in (12, 78):
        s.part("c_gold", both(box(x - 3, 14, x + 3, 48), ell(x, 12, 6, 6), ell(x, 48, 10, 4)), 3)
    return s, (45, 48)


def casinostool():
    s = Art(40, 44)
    s.part("c_gold", both(box(18, 16, 22, 38), ell(20, 38, 11, 4)), 3)
    s.part("c_red", both(ell(20, 14, 15, 8), box(5, 9, 35, 14), ell(20, 9, 15, 7)), 4)
    return s, (20, 38)


def friendtable():  # a round table with a fan of coloured cards, for you and your friends
    s = Art(190, 104)
    s.part("wood", both(box(84, 60, 106, 92), ell(95, 94, 34, 7)), 4)
    s.part("wood", ell(95, 52, 88, 40), 6)
    s.part("c_neon", ell(95, 47, 80, 33), 5)
    s.part("c_gold", ell(95, 47, 60, 23), 1, False)
    s.part("c_neon", ell(95, 47, 57, 21), 1, False)
    for i, (k, dx) in enumerate((("c_red", -30), ("c_gold", -10), ("leaf", 10), ("c_sky", 30))):
        tilt = dx * 0.16
        cx, cy = 95 + dx, 40 + abs(dx) * 0.16
        quad = lambda w, h: poly([(cx - w + tilt, cy - h), (cx + w + tilt, cy - h), (cx + w - tilt, cy + h), (cx - w - tilt, cy + h)])
        s.part("c_white", quad(11, 16), 2)
        s.part(k, quad(8, 13), 1, False)
        s.part("c_white", ell(cx, cy, 4, 5), 1, False)
    return s, (95, 96)


FLOOR = (friendtable, casinohouse, slotrow, wheeltable, cardtable, plinkoboard, goldencat, casinorope, casinostool)
SPRITES = {f.__name__: (f, None) for f in FLOOR}


def ground(theme):
    y, x = np.mgrid[0:H, 0:W]
    px = np.zeros((H, W, 3), np.uint8)
    px[:] = (150, 34, 74)
    u, v = (x % 80) - 40, ((y - WALL) % 60) - 30  # a soft carpet with gold diamonds
    d = np.abs(u) / 40 + np.abs(v) / 30
    px[d < 0.93] = (166, 40, 82)
    px[(d > 0.93) & (d < 1.02)] = (206, 104, 74)
    px[d < 0.2] = (240, 176, 78)
    px[d < 0.1] = (166, 40, 82)
    edge = (x < 26) | (x > W - 27) | (y > H - 27)
    px[edge] = (88, 44, 142)
    px[((x == 26) | (x == W - 27)) & (y < H - 26) | (y == H - 27) & (x > 25) & (x < W - 26)] = (255, 212, 82)
    def rug(cx, cy, rx, ry, colours):
        k = np.hypot((x - cx) / rx, (y - cy) / ry)
        for e, c in colours:
            px[k < e] = c
    rug(620, 500, 150, 78, ((1.04, OUT), (1.0, (255, 212, 82)), (.94, (88, 44, 142)), (.72, (126, 70, 190)), (.68, (88, 44, 142))))
    for cx, cy in ((330, 610), (910, 610)):
        rug(cx, cy, 190, 92, ((1.02, (112, 22, 60)), (1.0, (126, 28, 66))))
    px[:WALL] = (74, 36, 122)
    px[:WALL][((x // 34) % 2 == 0)[:WALL]] = (84, 42, 136)
    px[:14] = (242, 166, 38)
    px[12:14] = (198, 108, 24)
    px[WALL - 34:WALL] = (120, 40, 62)
    px[(y >= WALL - 30) & (y < WALL - 6) & (x % 68 > 6) & (x % 68 < 62)] = (150, 54, 74)
    px[WALL - 38:WALL - 33] = (255, 212, 82)
    for i in range(12):
        px[WALL + i] = (px[WALL + i] * (0.62 + i * 0.03)).astype(np.uint8)
    px[WALL - 2:WALL] = OUT
    px[-18:, W // 2 - 52:W // 2 + 52] = (255, 212, 82)
    px[-16:-4, W // 2 - 46:W // 2 + 46] = (232, 62, 92)
    px[-4:] = px[:, :4] = px[:, -4:] = OUT
    s = Art(W, WALL)
    s.part("dark", box(496, 28, 744, 98), 5)
    sign(s, "CASINO", 526, 43, 8, ("c_gold", "c_neon", "c_sky"))
    bulbs(s, [(504 + i * 21, 28) for i in range(12)] + [(504 + i * 21, 98) for i in range(12)] + [(496, 42 + i * 14) for i in range(4)] + [(744, 42 + i * 14) for i in range(4)])
    for i, cx in enumerate((62, 384, 856, 1178)):  # gold frames with the four suits
        s.part("c_gold", box(cx - 26, 44, cx + 26, 108), 4)
        s.part("c_white", box(cx - 20, 50, cx + 20, 102), 3)
        r = "c_red" if i % 2 else "dark"
        if i == 0:
            s.part(r, both(ell(cx - 6, 78, 7, 7), ell(cx + 6, 78, 7, 7), poly([(cx, 58), (cx + 12, 76), (cx - 12, 76)]), poly([(cx, 76), (cx + 5, 94), (cx - 5, 94)])), 2)
        elif i == 1:
            s.part(r, both(ell(cx - 6, 70, 7.4, 7.4), ell(cx + 6, 70, 7.4, 7.4), poly([(cx - 13, 73), (cx + 13, 73), (cx, 92)])), 2)
        elif i == 2:
            s.part(r, both(ell(cx - 7, 78, 6.6, 6.6), ell(cx + 7, 78, 6.6, 6.6), ell(cx, 67, 6.6, 6.6), poly([(cx, 76), (cx + 5, 94), (cx - 5, 94)])), 2)
        else:
            s.part(r, poly([(cx, 58), (cx + 12, 76), (cx, 94), (cx - 12, 76)]), 2)
    for lx in (240, 1000):  # chandeliers
        s.part("c_gold", box(lx - 2, 12, lx + 2, 34), 2)
        s.part("c_gold", both(poly([(lx - 44, 48), (lx + 44, 48), (lx + 22, 60), (lx - 22, 60)]), ell(lx, 38, 12, 8)), 4)
        for k in range(-2, 3):
            s.part("c_white", ell(lx + k * 19, 42, 4, 7), 2)
            s.part("c_sky", gem(lx + k * 13, 68 - abs(k) * 3, 5), 2)
    if theme != "normal":
        for i, gx in enumerate(range(16, W - 8, 24)):
            s.part(("c_red", "c_gold", "leaf")[i % 3] if theme == "xmas" else "c_red", ell(gx, 20 + 5 * abs(math.sin(gx / 90)), 4.4, 4.8), 2)
    top = np.array(s.finish())
    on = top[..., 3] > 0
    px[:WALL][on] = top[on][:, :3]
    Image.fromarray(px).quantize(128).save(f"world/{theme}/casino.png")


def loose():
    os.makedirs("casino", exist_ok=True)
    for k in SYMBOLS:
        symbol(k)[0].finish().save(f"casino/{k}.png")
    dealer(None)[0].finish().save("casino/dealer.png")


def layout():
    stools = [["casinostool", x, y, 26, 10, ""] for x, y in ((250, 640), (330, 658), (410, 640), (830, 672), (910, 690), (990, 672))]
    return {"casino": {"w": W, "h": H, "title": "Lucky Paw casino", "solid": [[0, 0, W, WALL + 4]],
                       "props": [["slotrow", 230, 262, 252, 40, "slots"], ["slotrow", 1010, 262, 252, 40, "slots"], ["goldencat", 620, 262, 100, 30, "goldencat"], ["plinkoboard", 470, 262, 108, 22, "plinko"], ["plinkoboard", 770, 262, 108, 22, "plinko"],
                                 ["friendtable", 620, 536, 170, 44, "friendtable"], ["casinostool", 510, 520, 26, 10, ""], ["casinostool", 730, 520, 26, 10, ""], ["wheeltable", 330, 606, 200, 50, "roulette"], ["cardtable", 910, 620, 210, 54, "cards"], *stools,
                                 ["casinorope", 520, 740, 76, 10, ""], ["casinorope", 720, 740, 76, 10, ""], *[["plant", px, py, 26, 10, ""] for px, py in ((46, 300), (1194, 300), (46, 780), (1194, 780))]],
                       "exits": [{"area": [W // 2 - 48, H - 22, 96, 22], "dir": [0, 1], "to": "lucky", "at": [640, 372], "label": "Lucky square"}]}}
