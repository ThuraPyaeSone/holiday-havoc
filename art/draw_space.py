"""The Moon base map, and everything you meet on a rocket flight: planets, asteroids,
aliens and dinosaurs. All drawings are original.
Run: python draw_space.py [sheet.png]   (the flight, into space/)
The Moon map itself is written by draw_world.py, together with the other maps."""
import math
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly

Art = None  # set by draw_world
RAMP.update({
    "hull": [(150, 132, 176), (204, 190, 220), (238, 230, 246), (255, 255, 255)],
    "fire": [(214, 74, 48), (248, 134, 52), (255, 206, 84), (255, 248, 190)],
    "crag": [(74, 60, 104), (110, 92, 138), (150, 130, 172), (198, 180, 210)],
    "slime": [(42, 122, 92), (72, 178, 104), (134, 224, 118), (208, 250, 160)],
    "ufo": [(96, 58, 150), (138, 86, 200), (184, 128, 236), (226, 186, 255)],
    "rust": [(148, 52, 74), (202, 78, 84), (240, 124, 104), (255, 184, 146)],
    "frost": [(70, 122, 190), (112, 174, 226), (168, 220, 248), (232, 250, 255)],
    "lava": [(96, 40, 62), (150, 56, 62), (206, 88, 64), (250, 150, 84)],
    "peach": [(196, 104, 104), (236, 150, 122), (252, 194, 152), (255, 230, 196)],
    "regolith": [(98, 90, 132), (138, 130, 170), (180, 174, 206), (222, 218, 240)],
    "rexy": [(120, 62, 58), (172, 88, 62), (218, 130, 76), (248, 182, 112)],
    "trike": [(56, 92, 130), (78, 128, 164), (116, 170, 194), (176, 216, 222)],
    "stego": [(72, 110, 62), (106, 152, 70), (156, 194, 88), (206, 230, 130)],
    "brach": [(108, 84, 146), (144, 118, 186), (184, 160, 218), (222, 206, 244)],
    "ankyl": [(134, 98, 58), (178, 136, 76), (216, 178, 106), (244, 216, 154)],
    "raptor": [(40, 104, 112), (56, 146, 144), (96, 192, 176), (166, 230, 206)],
    "para": [(160, 72, 96), (206, 100, 116), (240, 144, 144), (255, 194, 184)],
    "maia": [(120, 92, 70), (164, 130, 90), (206, 174, 122), (238, 214, 168)],
    "tummy": [(206, 170, 140), (236, 208, 172), (252, 234, 204), (255, 250, 232)],
})


def box(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def tube(points, sizes, n=26):
    """A neck, a tail or a leg: round all along a smooth line through the points."""
    p, r = np.array(points, float), np.array(sizes, float)
    t = np.linspace(0, len(p) - 1, n * (len(p) - 1))
    line = []
    for v in t:
        i = min(int(v), len(p) - 2)
        k = v - i
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        q = 0.5 * ((2 * b) + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k ** 2 + (3 * b - a - 3 * c + d) * k ** 3)
        size = r[i] + (r[i + 1] - r[i]) * k
        line.append(ell(q[0], q[1], size, size))
    return both(*line)


def eye(s, x, y, tall=3):
    s.dots((255, 255, 255), [(x + i, y + j) for i in (-1, 0, 1, 2) for j in range(-1, tall + 1)])
    s.dots(OUT, [(x + i, y + j) for i in (0, 1) for j in range(tall)])
    s.dots((255, 255, 255), [(x, y)])


# ---------- the Moon map ----------
def launchpad(s):
    s.part("steel", both(ell(75, 168, 66, 15), box(9, 168, 141, 173), ell(75, 173, 66, 15)), 6)
    s.part("gold", ell(75, 167, 50, 10), 2)
    s.part("steel", ell(75, 167, 42, 8), 2, False)


def spaceship(pad=True, rocket=True):  # on its launch pad, ready to go
    s = Art(150, 190)
    if pad:
        launchpad(s)
    if not rocket:
        return s, (75, 176)
    for d in (-1, 1):
        s.part("rust", poly([(75 + d * 22, 108), (75 + d * 54, 146), (75 + d * 50, 166), (75 + d * 40, 164), (75 + d * 22, 146)]), 8)
    s.part("dark", poly([(60, 146), (90, 146), (96, 162), (54, 162)]), 4)
    s.part("hull", poly([(75, 12), (92, 34), (102, 66), (104, 104), (98, 150), (52, 150), (46, 104), (48, 66), (58, 34)]), 16)
    s.part("rust", poly([(75, 6), (86, 20), (94, 40), (56, 40), (64, 20)]), 10)
    s.part("rust", poly([(49, 126), (101, 126), (99, 138), (51, 138)]), 4)
    s.part("gold", ell(75, 72, 20, 20), 5)
    s.part("glass", ell(75, 72, 15, 15), 9)
    s.part("gold", ell(75, 110, 9, 9), 3)
    s.part("glass", ell(75, 110, 6, 6), 3)
    s.part("rust", poly([(75, 112), (82, 138), (80, 166), (70, 166), (68, 138)]), 5)
    s.part("gold", ell(75, 6, 4, 4), 2)
    return s, (75, 176)


def moondome():
    s = Art(180, 130)
    s.part("steel", both(box(12, 98, 168, 114), ell(90, 114, 78, 9)), 5)
    s.part("frost", poly([(90 + math.cos(i / 24 * math.pi) * 70, 108 - math.sin(i / 24 * math.pi) * 94) for i in range(25)]), 26)
    s.part("steel", box(8, 100, 172, 116), 5)
    for x in (44, 90, 136):
        s.part("hull", tube([(90, 13), ((90 + x) / 2 + (x - 90) * 0.3, 40), (x, 100)], (2, 2, 2)), 1)
    s.part("leaf", both(ell(48, 88, 12, 11), ell(60, 82, 10, 12)), 6)  # a garden under the glass
    s.part("berry", both(ell(46, 82, 2.500, 2.500), ell(58, 86, 2.500, 2.500)), 1)
    s.part("steel", both(box(108, 68, 146, 116), ell(127, 70, 19, 14)), 6)
    s.part("navy", both(box(113, 72, 141, 114), ell(127, 74, 14, 10)), 4)
    s.part("gold", ell(135, 94, 3, 3), 1)
    return s, (90, 116)


def dish():
    s = Art(90, 100)
    s.part("steel", poly([(30, 92), (42, 50), (50, 50), (62, 92)]), 4)
    s.part("hull", ell(44, 36, 34, 25), 12)
    s.part("steel", ell(40, 32, 24, 16), 8, False)
    s.part("rust", tube([(42, 34), (62, 12)], (2, 2)), 1)
    s.part("gold", ell(63, 11, 5, 5), 2)
    return s, (46, 92)


def moonrover():
    s = Art(110, 80)
    s.part("gold", box(18, 40, 92, 54), 4)
    s.part("hull", both(box(24, 26, 60, 42), ell(42, 27, 18, 7)), 5)
    s.part("glass", box(62, 18, 82, 40), 4)
    s.part("steel", tube([(24, 28), (18, 8)], (1.500, 1.500)), 1)
    s.part("rust", ell(18, 7, 4, 4), 2)
    for x in (24, 55, 86):
        s.part("dark", ell(x, 60, 12, 12), 5)
        s.part("steel", ell(x, 60, 5, 5), 2)
    return s, (55, 72)


def moonflag():
    s = Art(70, 90)
    s.part("steel", box(12, 8, 16, 84), 1)
    s.part("berry", poly([(17, 12), (38, 16), (62, 11), (62, 44), (38, 48), (17, 44)]), 6)
    s.part("gold", poly([(39 + (11 if i % 2 == 0 else 5) * math.sin(i * math.pi / 5), 30 - (11 if i % 2 == 0 else 5) * math.cos(i * math.pi / 5)) for i in range(10)]), 3)
    return s, (14, 84)


def moonlamp():
    s = Art(44, 86)
    s.part("steel", both(box(19, 26, 25, 78), box(12, 74, 32, 80)), 2)
    s.part("frost", ell(22, 19, 13, 14), 7)
    s.part("hull", ell(22, 15, 6, 6), 2, False)
    return s, (22, 79)


def moonrock():
    s = Art(70, 56)
    s.part("regolith", poly([(8, 46), (12, 24), (26, 10), (44, 12), (60, 28), (62, 46), (36, 51)]), 13)
    s.part("regolith", ell(32, 25, 6, 4), 2, False)
    s.part("ufo", poly([(47, 47), (44, 32), (50, 21), (56, 33), (54, 47)]), 5)
    s.part("frost", poly([(56, 48), (55, 38), (60, 31), (64, 39), (62, 48)]), 3)
    return s, (36, 48)


def dinostand():  # what you have seen on your flights
    s = Art(110, 118)
    for x in (18, 90):
        s.part("steel", box(x - 4, 60, x + 4, 110), 3)
    s.part("navy", box(6, 28, 102, 90), 6)
    s.part("tummy", box(11, 33, 97, 85), 3, False)
    rex(s, 54, 82, 0.42, 0)
    s.part("leaf", both(ell(88, 82, 8, 5), ell(80, 84, 7, 3)), 3)
    s.part("gold", poly([(54 + (12 if i % 2 == 0 else 5) * math.sin(i * math.pi / 5), 16 - (12 if i % 2 == 0 else 5) * math.cos(i * math.pi / 5)) for i in range(10)]), 3)
    return s, (54, 110)


def launchsign():  # stands in town, takes you to the Moon
    s = Art(100, 134)
    s.part("steel", both(ell(50, 118, 40, 9), box(10, 118, 90, 121), ell(50, 121, 40, 9)), 4)
    for d in (-1, 1):
        s.part("rust", poly([(50 + d * 13, 78), (50 + d * 31, 102), (50 + d * 28, 115), (50 + d * 13, 104)]), 5)
    s.part("dark", poly([(42, 104), (58, 104), (62, 114), (38, 114)]), 2)
    s.part("hull", poly([(50, 14), (61, 30), (67, 54), (66, 86), (62, 107), (38, 107), (34, 86), (33, 54), (39, 30)]), 11)
    s.part("rust", poly([(50, 10), (58, 22), (62, 34), (38, 34), (42, 22)]), 6)
    s.part("gold", ell(50, 56, 12, 12), 3)
    s.part("glass", ell(50, 56, 9, 9), 5)
    s.part("rust", box(35, 88, 65, 94), 2)
    s.part("steel", ell(82, 26, 13, 13), 6)
    for x, y, r in ((78, 22, 2.500), (87, 29, 3), (80, 32, 1.800)):
        s.part("gold", ell(x, y, r, r), 1, False)
    return s, (50, 120)


PLAIN = (spaceship, moondome, dish, moonrover, moonflag, moonlamp, moonrock, dinostand, launchsign)
MW, MH, SKY = 1100, 860, 150
CRATERS = [(150, 520, 74, 34), (880, 560, 92, 42), (470, 250, 54, 20), (330, 760, 60, 26), (760, 770, 70, 30), (1010, 760, 46, 22), (60, 300, 44, 18), (700, 330, 30, 12), (930, 420, 34, 14), (210, 660, 30, 13), (620, 600, 26, 11)]


def moon(theme):
    rng = np.random.default_rng(41)
    y, x = np.mgrid[0:MH, 0:MW].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((MH, MW)), size))
    fine, wide = noise(4), noise(34)
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
    grid = np.tile(bayer, (MH // 4 + 1, MW // 4 + 1))[:MH, :MW]
    tones = np.array([(112, 104, 148), (130, 122, 164), (148, 140, 180), (166, 159, 196), (186, 180, 212), (208, 203, 230), (230, 226, 244)], np.uint8)
    level = 2.6 + wide * 2 + fine * 0.8 + (y - 500) / 900
    line = np.full((MH, MW), 99.0)
    for (x0, y0), (x1, y1) in (((550, 420), (550, 900)), ((550, 470), (800, 400)), ((550, 470), (230, 380))):  # where everyone walks
        t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
        line = np.minimum(line, np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)) - 24 + fine * 7)
    level[line < 0] += 1.1
    level[(line >= 0) & (line < 3)] -= 0.7
    for cx, cy, rx, ry in CRATERS:
        d = np.hypot((x - cx) / rx, (y - cy) / ry) + fine * 0.07
        lit = ((x - cx) / rx * 0.6 + (y - cy) / ry * 0.8)
        level[d < 1.2] += (lit * -0.9)[d < 1.2] * (1.2 - d[d < 1.2]) * 4
        rim = (d > 0.84) & (d < 1.06)
        level[rim] += np.where(lit[rim] < 0, 1.7, 0.5)
        level[d <= 0.84] += -1.8 + lit[d <= 0.84] * 1.9
    for _ in range(320):  # small stones and pits
        px_, py_, r = rng.integers(8, MW - 8), rng.integers(SKY + 20, MH - 8), 1 + rng.integers(3)
        level[py_ - r:py_ + r, px_ - r:px_ + r + 1] += 1.5
        level[py_ + r:py_ + r + 2, px_ - r + 1:px_ + r + 3] -= 1.6
    for i in range(26):  # footprints
        fx, fy = 540 + (i % 2) * 18 + int(rng.integers(-3, 4)), 470 + i * 15
        if fy < MH - 8:
            level[fy:fy + 7, fx:fx + 5] -= 1.3
    px = tones[np.clip(np.floor(level + grid), 0, 6).astype(int)]
    # the sky, with the Earth coming up behind the hills
    edge = SKY - 14 + 10 * np.sin(x / 90) + 7 * np.sin(x / 37 + 2) + fine[SKY][None, :] * 5
    top = y < edge
    sky = np.array([(18, 14, 48), (26, 20, 66), (38, 28, 88), (54, 38, 110)], np.uint8)
    px[top] = sky[np.clip(np.floor(y / SKY * 3.2 + wide * 0.9 + grid), 0, 3).astype(int)][top]
    for _ in range(170):
        sx, sy = rng.integers(2, MW - 2), rng.integers(2, SKY - 6)
        px[sy, sx] = (255, 246, 206) if rng.random() < 0.4 else (170, 170, 226)
        if rng.random() < 0.08:
            px[sy, sx - 1:sx + 2] = px[sy - 1:sy + 2, sx] = (236, 236, 255)
    ex, ey, er = 800, 96, 66
    d = np.hypot(x - ex, y - ey)
    halo = top & (d < er + 12)
    px[halo] = (px[halo] * 0.55 + np.array((92, 150, 230)) * 0.45).astype(np.uint8)
    land = nd.gaussian_filter(np.random.default_rng(5).standard_normal((MH, MW)), 13)
    land = land / np.abs(land).max() > 0.12
    light = np.clip(1.9 - np.hypot(x - ex + 26, y - ey + 28) / 42 + (grid - 0.5) * 0.35, 0, 1.99).astype(int)
    seas, green = np.array([(48, 98, 178), (78, 152, 222)], np.uint8), np.array([(70, 142, 104), (124, 200, 120)], np.uint8)
    px[(d < er) & top] = np.where(land[..., None], green[light], seas[light])[(d < er) & top]
    swirl = (np.sin(y / 7 + np.sin(x / 26) * 2.4) > 0.8) & (fine > -0.1)
    px[(d < er) & top & swirl] = (238, 246, 255)
    px[(d >= er) & (d < er + 1.6) & top] = (176, 220, 255)
    px[(y >= edge) & (y < edge + 3)] = (236, 232, 248)
    Image.fromarray(px).quantize(96).save(f"world/{theme}/moon.png")


def layout():
    props = [["spaceship", 550, 420, 132, 34, "spaceship"], ["moondome", 230, 340, 160, 30, "moondome"], ["dinostand", 800, 372, 84, 12, "dinobook"], ["dish", 1000, 300, 44, 14, "dish"],
             ["moonrover", 350, 600, 82, 18, "moonrover"], ["moonflag", 680, 232, 8, 6, "moonflag"], ["bench", 690, 540, 66, 10, "bench"], ["bench", 430, 500, 66, 10, "bench"]]
    props += [["moonlamp", x, y, 14, 8, ""] for x, y in ((470, 330), (640, 330), (500, 640), (604, 640), (500, 800), (604, 800))]
    props += [["moonrock", x, y, 50, 14, ""] for x, y in ((90, 420), (120, 740), (1010, 660), (860, 690), (420, 232), (900, 230), (90, 230), (260, 520), (680, 810), (380, 830), (1040, 480))]
    return {"w": MW, "h": MH, "title": "Moon base", "props": props, "solid": [[0, 0, MW, SKY + 14]],
            "exits": [{"area": [518, MH - 26, 64, 26], "dir": [0, 1], "to": "town", "at": [1076, 722], "label": "Town"}]}


# ---------- the flight ----------
def ship():  # looks to the right; the crew sits behind the glass
    s = Art(150, 84)
    s.part("rust", poly([(30, 38), (4, 12), (18, 10), (52, 30)]), 6)
    s.part("dark", poly([(16, 40), (6, 34), (6, 66), (16, 60)]), 3)
    s.part("hull", poly([(14, 50), (18, 36), (36, 33), (104, 33), (124, 37), (142, 48), (145, 52), (134, 62), (112, 71), (40, 71), (20, 64)]), 14)
    s.part("rust", poly([(122, 36), (136, 43), (146, 52), (134, 62), (122, 67), (127, 52)]), 6)
    s.part("gold", poly([(17, 50), (128, 50), (128, 56), (18, 56)]), 2, False)
    s.part("rust", poly([(36, 60), (70, 60), (48, 82), (26, 82)]), 7)
    s.part("gold", ell(98, 63, 3, 3), 1)
    s.part("gold", ell(84, 63, 3, 3), 1)
    s.part("steel", both(box(30, 31, 118, 36)), 2)
    return s


def flame(f):
    s = Art(44, 34)
    long = 40 if f else 30
    s.part("rust", poly([(43, 6), (43, 28), (18, 26), (43 - long, 17), (18, 8)]), 6)
    s.part("fire", poly([(43, 9), (43, 25), (24, 23), (52 - long, 17), (24, 11)]), 4, False)
    return s


def pod():  # a gunner's little blaster, points right
    s = Art(36, 24)
    s.part("steel", box(16, 8, 34, 16), 3)
    s.part("gold", box(29, 6, 34, 18), 2)
    s.part("teal", ell(13, 12, 11, 10), 5)
    s.part("glass", ell(13, 10, 5, 4), 2)
    return s


def zip_(f):  # a small one-eyed alien in a saucer
    s = Art(56, 50)
    s.part("slime", ell(28, 18, 12, 13), 7)
    s.part("slime", both(tube([(21, 8), (17, 3)], (1.500, 2.200)), tube([(35, 8), (39, 3)], (1.500, 2.200))), 1)
    s.part("trim", ell(28, 17, 6, 6), 2)
    s.dots(OUT, [(28 + i, 16 + j) for i in (-1, 0, 1) for j in (-1, 0, 1, 2)])
    s.dots((255, 255, 255), [(27, 15)])
    s.part("ufo", ell(28, 32, 26, 10), 7)
    s.part("ufo", ell(28, 28, 15, 4), 2)
    for i, x in enumerate((10, 22, 34, 46)):
        s.part("gold" if (i + f) % 2 else "berry", ell(x, 34, 2.600, 2.600), 1)
    return s


def tank(f):  # a big grumpy one with two helpers' arms
    s = Art(84, 74)
    s.part("berry", both(tube([(18, 42), (6, 50 - f * 4), (10, 60)], (4, 3.500, 4.500)), tube([(66, 42), (78, 50 - f * 4), (74, 60)], (4, 3.500, 4.500))), 4)
    s.part("berry", both(ell(42, 26, 22, 22), ell(26, 8, 5, 7), ell(58, 8, 5, 7)), 12)
    for x in (31, 42, 53):
        s.part("trim", ell(x, 22, 5.500, 6), 2)
        s.dots(OUT, [(x + i, 22 + j) for i in (-1, 0, 1) for j in (0, 1, 2)])
    s.dots(OUT, [(x, 33 + (x % 4 < 2)) for x in range(33, 52)])
    s.part("steel", ell(42, 50, 36, 15), 9)
    s.part("gold", ell(42, 45, 24, 5), 2)
    for x in (18, 34, 50, 66):
        s.part("fire", ell(x, 54, 3.500, 3.500), 2)
    s.part("dark", poly([(34, 62), (50, 62), (46, 72), (38, 72)]), 2)
    return s


def boss(f):  # the mothership, with the queen on top
    s = Art(240, 180)
    for d in (-1, 1):
        s.part("slime", tube([(120 + d * 66, 116), (120 + d * 96, 140), (120 + d * (84 + f * 8), 168)], (10, 8, 6)), 7)
    s.part("slime", ell(120, 54, 48, 44), 24)
    s.part("gold", poly([(88, 18), (84, 4), (102, 10), (120, 0), (138, 10), (156, 4), (152, 18)]), 5)
    for x, r in ((98, 12), (142, 12), (120, 15)):
        s.part("trim", ell(x, 48, r, r), 4)
        s.part("berry", ell(x, 50, r * 0.5, r * 0.55), 2)
        s.dots(OUT, [(x + i, 49 + j) for i in (-2, -1, 0, 1) for j in range(5)])
        s.dots((255, 255, 255), [(x - 2, 49), (x - 1, 49)])
    s.part("dark", ell(120, 78, 20, 7 + f * 3), 3)
    for x in (108, 118, 128):
        s.part("trim", poly([(x, 72), (x + 7, 72), (x + 3, 79)]), 1, False)
    s.part("ufo", ell(120, 112, 112, 36), 22)
    s.part("steel", ell(120, 96, 70, 11), 4)
    s.part("ufo", ell(120, 94, 58, 7), 2)
    for i in range(9):
        a = math.pi * (0.06 + i * 0.11)
        s.part("fire" if (i + f) % 2 else "frost", ell(120 - math.cos(a) * 96, 112 + math.sin(a) * 25, 6, 5), 2)
    s.part("dark", ell(120, 146, 26, 7), 3)
    s.part("fire", ell(120, 146, 17, 4), 2, False)
    return s


def swarm(f):  # a tiny space beetle, comes in a crowd
    s = Art(34, 30)
    up = 5 if f else 0
    s.part("glass", both(poly([(15, 13), (3, 3 + up), (2, 12 + up)]), poly([(19, 13), (31, 3 + up), (32, 12 + up)])), 2)
    s.part("teal", ell(17, 17, 10, 9), 5)
    s.part("fire", both(ell(12, 15, 3.5, 4), ell(22, 15, 3.5, 4)), 1)
    s.dots(OUT, [(12, 15), (12, 16), (22, 15), (22, 16)])
    s.part("dark", poly([(14, 22), (20, 22), (17, 27)]), 1)
    return s


def spike(f):  # stops, stares, then charges
    s = Art(62, 56)
    m = [(31 + math.cos(i / 16 * 6.283 + f * 0.1) * (27 if i % 2 == 0 else 17), 28 + math.sin(i / 16 * 6.283 + f * 0.1) * (25 if i % 2 == 0 else 16)) for i in range(16)]
    s.part("lava", poly(m), 9)
    s.part("fire", ell(31, 28, 15, 14), 6)
    s.part("trim", both(ell(25, 26, 5, 5), ell(37, 26, 5, 5)), 2)
    s.dots(OUT, [(x + i, 26 + j) for x in (26, 36) for i in (0, 1) for j in (0, 1, 2)])
    s.dots(OUT, [(20 + i, 19 + i // 2) for i in range(9)] + [(42 - i, 19 + i // 2) for i in range(9)] + [(20 + i, 20 + i // 2) for i in range(9)] + [(42 - i, 20 + i // 2) for i in range(9)])
    s.part("trim", poly([(26, 34), (36, 34), (33, 38), (31, 35), (29, 38)]), 1)
    return s


def jelly(f):  # floats, and splits in two
    s = Art(58, 66)
    for i, x in enumerate((15, 24, 34, 43)):
        d = (3 if (i + f) % 2 else -3)
        s.part("berry", tube([(x, 32), (x + d, 44), (x - d, 54), (x + d, 62)], (3, 2.6, 2.2, 1.6)), 2)
    s.part("ufo", both(ell(29, 24, 25, 21), box(5, 24, 53, 32)), 12)
    s.part("frost", both(ell(15, 13, 4, 3), ell(40, 15, 5, 3.5), ell(29, 9, 3, 2)), 1, False)
    s.part("trim", both(ell(21, 25, 5, 5.5), ell(37, 25, 5, 5.5)), 2)
    s.dots(OUT, [(x + i, 25 + j) for x in (21, 36) for i in (0, 1) for j in (0, 1, 2)])
    s.dots(OUT, [(27, 32), (28, 33), (29, 33), (30, 33), (31, 32)])
    return s


def ghost(f):  # a see-through one that jumps from place to place
    s = Art(52, 58)
    d = 3 if f else 0
    s.part("frost", both(ell(26, 23, 20, 20), poly([(6, 23), (46, 23), (47, 46 + d), (39, 41), (33, 53 - d), (26, 43), (19, 53 - d), (13, 41), (5, 46 + d)])), 11)
    s.part("dark", both(ell(19, 22, 4.5, 6), ell(33, 22, 4.5, 6)), 1)
    s.dots((255, 255, 255), [(18, 19), (19, 19), (32, 19), (33, 19), (18, 20), (32, 20)])
    s.part("berry", ell(26, 33, 3.5, 3 + f), 1)
    s.part("gold", ell(26, 5, 3, 3), 1)
    return s


def gold(f):  # the thief with the sack of coins
    s = Art(66, 60)
    s.part("wood", both(ell(47, 22, 14, 14), poly([(42, 10), (52, 10), (56, 3), (38, 3)])), 6)
    s.part("gold", ell(47, 23, 6, 6), 2)
    s.part("slime", ell(25, 23, 13, 14), 7)
    s.part("dark", box(12, 17, 38, 25), 1)
    s.part("trim", both(ell(20, 21, 3.5, 3.2), ell(30, 21, 3.5, 3.2)), 1)
    s.dots(OUT, [(19, 21), (19, 22), (29, 21), (29, 22)])
    s.part("gold", ell(32, 41, 30, 11), 7)
    s.part("fire", ell(32, 37, 18, 4), 2)
    for i, x in enumerate((12, 25, 39, 52)):
        s.part("red" if (i + f) % 2 else "trim", ell(x, 43, 3, 3), 1)
    return s


def power(kind):  # a bubble with the picture of what it does
    s = Art(42, 42)
    s.part({"triple": "fire", "rapid": "gold", "pierce": "teal", "shield": "frost", "magnet": "berry", "slow": "ufo", "double": "slime", "nova": "lava"}[kind], ell(21, 21, 19, 19), 9)
    ink = "trim"
    if kind == "triple":
        for y in (11, 21, 31):
            s.part(ink, both(box(12, y - 2, 25, y + 2), ell(26, y, 5, 3.5)), 1)
    if kind == "rapid":
        for x in (10, 20):
            s.part(ink, poly([(x, 10), (x + 6, 10), (x + 14, 21), (x + 6, 32), (x, 32), (x + 7, 21)]), 1)
    if kind == "pierce":
        s.part(ink, both(box(6, 18, 27, 24), poly([(25, 11), (37, 21), (25, 31)])), 2)
    if kind == "shield":
        s.part(ink, poly([(21, 8), (32, 12), (31, 24), (21, 34), (11, 24), (10, 12)]), 3)
        s.part("frost", poly([(21, 13), (27, 15), (26, 23), (21, 28)]), 1, False)
    if kind == "magnet":
        s.part("red", tube([(12, 11), (11, 22), (21, 32), (31, 22), (30, 11)], (3.6, 3.6, 3.6, 3.6, 3.6)), 2)
        s.part(ink, both(box(8, 8, 16, 14), box(26, 8, 34, 14)), 1)
    if kind == "slow":
        s.part(ink, ell(21, 21, 12, 12), 3)
        s.dots(OUT, [(20 + i, 13 + j) for i in (0, 1) for j in range(9)] + [(20 + i, 21 + j) for i in range(8) for j in (0, 1)])
    if kind == "double":
        rows = ["#...#.####", "#...#....#", ".#.#.....#", "..#...####", ".#.#..#...", "#...#.#...", "#...#.####"]
        s.dots(OUT, [(11 + x * 2 + i + a, 14 + y * 2 + j + b) for y, line in enumerate(rows) for x, one in enumerate(line) if one == "#" for i in (0, 1) for j in (0, 1) for a in (-1, 0, 1) for b in (-1, 0, 1)])
        s.dots((255, 255, 255), [(11 + x * 2 + i, 14 + y * 2 + j) for y, line in enumerate(rows) for x, one in enumerate(line) if one == "#" for i in (0, 1) for j in (0, 1)])
    if kind == "nova":
        s.part("gold", poly([(21 + math.cos(i / 16 * 6.283) * (15 if i % 2 == 0 else 7), 21 + math.sin(i / 16 * 6.283) * (15 if i % 2 == 0 else 7)) for i in range(16)]), 3)
        s.part(ink, ell(21, 21, 4, 4), 1, False)
    return s


def gem():  # only found on a flight, pays for wings
    s = Art(30, 28)
    s.part("berry", poly([(8, 2), (22, 2), (29, 11), (15, 27), (1, 11)]), 6)
    s.part("ufo", poly([(9, 11), (21, 11), (15, 26)]), 2, False)
    s.part("hull", poly([(9, 3), (15, 3), (11, 10), (3, 10)]), 1, False)
    s.dots((255, 255, 255), [(20, 5), (21, 5), (20, 6), (23, 8)])
    return s


def fan(s, ramps, n=8, long=49, thick=5.4):
    """Feathers from the shoulder (6, 50): the longest on top."""
    for i in reversed(range(n)):
        k = i / (n - 1)
        a = -1.32 + k * 1.95
        far = long * (1 - 0.48 * k)
        x, y = 6 + math.cos(a) * far, 50 + math.sin(a) * far
        s.part(ramps[i % len(ramps)], tube([(6, 50), (6 + math.cos(a + 0.22) * far * 0.55, 50 + math.sin(a + 0.22) * far * 0.55), (x, y)], (3, thick, 1.8)), 3)
    for i in reversed(range(4)):
        a = -1.1 + i * 0.45
        s.part(ramps[(i + 1) % len(ramps)], tube([(6, 50), (6 + math.cos(a) * 20, 50 + math.sin(a) * 20)], (4, 3.5)), 2)


def wing(kind):  # the right one; the left one is its mirror
    s = Art(66, 84)
    if kind == "comet":
        fan(s, ("gold", "fire"))
    if kind == "butterfly":
        s.part("berry", poly([(4, 48), (16, 14), (40, 3), (60, 12), (58, 36), (36, 50), (6, 53)]), 12)
        s.part("ufo", poly([(6, 52), (36, 50), (50, 62), (42, 78), (24, 78), (12, 66)]), 9)
        s.part("fire", both(ell(42, 22, 10, 9), ell(24, 36, 5, 5)), 4)
        s.part("gold", both(ell(42, 22, 5, 4.5), ell(34, 64, 6, 6)), 2)
        s.part("trim", both(ell(54, 14, 2, 2), ell(56, 24, 2, 2), ell(54, 33, 2, 2), ell(43, 72, 2, 2)), 1, False)
    if kind == "crystal":
        for i, (a, far) in reversed(list(enumerate(((-1.35, 50), (-0.95, 56), (-0.5, 50), (-0.05, 42), (0.42, 33))))):
            w = 0.17
            s.part("frost" if i % 2 == 0 else "ufo", poly([(5, 50), (6 + math.cos(a - w) * far * 0.6, 50 + math.sin(a - w) * far * 0.6), (6 + math.cos(a) * far, 50 + math.sin(a) * far), (6 + math.cos(a + w) * far * 0.6, 50 + math.sin(a + w) * far * 0.6)]), 5)
            s.part("hull", poly([(10 + math.cos(a) * 8, 50 + math.sin(a) * 8), (6 + math.cos(a - w * 0.7) * far * 0.6, 50 + math.sin(a - w * 0.7) * far * 0.6), (6 + math.cos(a) * far * 0.8, 50 + math.sin(a) * far * 0.8)]), 1, False)
    if kind == "dragon":
        s.part("lava", poly([(4, 50), (22, 10), (48, 4), (62, 30), (52, 34), (54, 56), (42, 50), (36, 70), (26, 56), (12, 66)]), 12)
        for x, y in ((62, 30), (54, 56), (36, 70)):
            s.part("fire", tube([(22, 10), ((22 + x) / 2 + 4, (10 + y) / 2 - 3), (x, y)], (2.6, 2, 1.2)), 1)
        s.part("rexy", tube([(5, 50), (12, 28), (22, 10)], (4, 3.5, 3)), 3)
        s.part("gold", poly([(18, 10), (22, 0), (27, 11)]), 1)
    if kind == "galaxy":
        fan(s, ("ufo", "brach", "frost"), 7, 49, 6.6)
        rng = np.random.default_rng(4)
        for _ in range(26):
            x, y = int(rng.integers(8, 60)), int(rng.integers(4, 72))
            if s.px[y, x, 3] and s.px[y, x].sum() > 420:
                s.dots((255, 255, 255), [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)] if rng.random() < 0.4 else [(x, y)])
    if kind == "aurora":
        fan(s, ("teal", "slime", "frost", "ufo"), 10, 49, 4.6)
        s.part("trim", ell(8, 50, 5, 5), 2)
    if kind == "thunder":
        for a, far, ramp in ((0.55, 30, "ufo"), (0.15, 40, "frost"), (-0.3, 48, "gold"), (-0.75, 52, "frost"), (-1.2, 49, "gold")):
            u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
            at = lambda k, o: (6 + u[0] * far * k + v[0] * o, 50 + u[1] * far * k + v[1] * o)
            s.part(ramp, poly([at(0, -3), at(0.45, -7), at(0.42, -1), at(0.78, -5), at(0.74, -0.5), at(1, 0), at(0.6, 6), at(0.62, 1.5), at(0.28, 6), at(0.3, 2), at(0, 3)]), 3)
        s.part("trim", ell(8, 50, 5, 5), 2)
    if kind == "rainbow":
        fan(s, ("red", "fire", "gold", "slime", "teal", "frost", "ufo", "berry"), 9, 49, 5.6)
    return s


WINGS = ("comet", "butterfly", "crystal", "dragon", "galaxy", "aurora", "rainbow", "thunder")
POWERS = ("triple", "rapid", "pierce", "shield", "magnet", "slow", "double", "nova")


def blob():
    s = Art(18, 18)
    s.part("berry", ell(9, 9, 7.500, 7.500), 4)
    s.part("fire", ell(8, 8, 3.500, 3.500), 2, False)
    return s


def rock(size, seed, ramp="crag"):
    n = size * 2 + 8
    s = Art(n, n)
    rng = np.random.default_rng(seed)
    m = n / 2
    s.part(ramp, poly([(m + math.cos(i / 11 * 6.283) * size * (0.82 + rng.random() * 0.2), m + math.sin(i / 11 * 6.283) * size * (0.82 + rng.random() * 0.2)) for i in range(11)]), size * 0.55)
    for _ in range(4 if size > 16 else 2):
        a, d, r = rng.random() * 6.28, rng.random() * size * 0.55, size * (0.12 + rng.random() * 0.12)
        s.part(ramp, ell(m + math.cos(a) * d, m + math.sin(a) * d, r, r * 0.85), 1.5, False)
    if ramp == "lava":
        s.part("fire", tube([(m - size * 0.5, m - size * 0.2), (m, m + size * 0.1), (m + size * 0.3, m + size * 0.5)], (1.500, 2.200, 1.500)), 1, False)
    return s


def starcoin():
    s = Art(26, 26)
    s.part("gold", poly([(13 + (11 if i % 2 == 0 else 5.500) * math.sin(i * math.pi / 5), 13 - (11 if i % 2 == 0 else 5.500) * math.cos(i * math.pi / 5)) for i in range(10)]), 4)
    return s


def spare():  # a repair kit with a heart
    s = Art(32, 30)
    s.part("hull", both(box(3, 9, 29, 27), box(11, 3, 21, 10)), 5)
    s.part("red", both(ell(12.500, 16, 4, 4), ell(19.500, 16, 4, 4), poly([(9, 17.500), (23, 17.500), (16, 25)])), 3)
    return s


def crystal():
    s = Art(38, 50)
    s.part("frost", poly([(19, 2), (34, 18), (28, 40), (19, 48), (10, 40), (4, 18)]), 9)
    s.part("ufo", poly([(19, 10), (27, 20), (23, 36), (19, 41), (15, 36), (11, 20)]), 5, False)
    s.part("hull", poly([(13, 14), (17, 11), (14, 24), (11, 20)]), 1, False)
    return s


def planet(kind):
    s = Art(220, 200)
    ramp = {"candy": "para", "frost": "frost", "ember": "lava", "green": "raptor"}[kind]
    if kind == "candy":  # the ring goes behind and in front
        s.part("gold", ell(110, 100, 106, 24), 6)
    s.part(ramp, ell(110, 100, 74, 74), 42)
    before = s.px.copy()
    if kind == "candy":
        for y0, w in ((62, 8), (92, 14), (128, 10)):
            s.part("peach", ell(110, y0, 72, w), 5, False)
    if kind == "frost":
        for a, b, c in ((78, 60, 20), (138, 88, 26), (92, 130, 24), (140, 140, 12)):
            s.part("hull", ell(a, b, c, c * 0.5), 5, False)
    if kind == "ember":
        for pts in (((46, 84), (80, 96), (104, 78), (140, 92), (176, 80)), ((60, 132), (98, 122), (128, 142), (164, 128)), ((104, 78), (112, 48), (134, 36))):
            s.part("fire", tube(pts, [3] * len(pts)), 2, False)
    if kind == "green":
        for a, b, c in ((82, 70, 24), (140, 104, 28), (90, 142, 20), (134, 48, 13)):
            s.part("stego", both(ell(a, b, c, c * 0.6), ell(a + c * 0.5, b + 6, c * 0.6, c * 0.4)), 6, False)
    yy, xx = np.mgrid[0:200, 0:220]
    off = np.hypot(xx - 110, yy - 100) > 73  # nothing sticks out over the edge
    s.px[off] = before[off]
    dark = (np.hypot(xx - 88, yy - 76) > 84) & ~off  # its night side
    s.px[dark, :3] = (s.px[dark, :3] * 0.72 + np.array((40, 24, 84)) * 0.28).astype(np.uint8)
    if kind == "candy":
        front = Art(220, 200)
        front.part("gold", ell(110, 100, 106, 24), 6)
        hole = Art(220, 200)
        hole.part("gold", ell(110, 96, 84, 15), 6)
        ring = (front.px[..., 3] > 0) & ~(hole.px[..., 3] > 0) & (yy > 99)
        s.px[ring] = front.px[ring]
        gone = (hole.px[..., 3] > 0) & off
        s.px[gone] = 0
    return s


# Dinosaurs look to the left; x, y is on the ground under the middle; f is the second frame.
def rex(s, x, y, k=1.0, f=0):
    p = lambda *a: [(x + u * k, y + v * k) for u, v in a]
    e = lambda u, v, a, b: ell(x + u * k, y + v * k, a * k, b * k)
    z = lambda *a: [v * k for v in a]
    s.part("rexy", tube(p((20, -52), (52, -50), (82, -40), (104, -46 - f * 8)), z(20, 13, 7, 2)), 12 * k)
    s.part("rexy", tube(p((18, -44), (28, -24), (20, -8), (12, -4)), z(14, 9, 6, 5)), 7 * k)
    s.part("rexy", tube(p((22, -50), (0, -58), (-16, -76), (-24, -96)), z(24, 24, 18, 15)), 15 * k)
    s.part("tummy", tube(p((6, -38), (-12, -50), (-24, -72)), z(9, 11, 7)), 7 * k, False)
    s.part("rexy", tube(p((2, -44), (6, -22), (-4, -6), (-14, -4)), z(15, 9, 7, 5)), 7 * k)
    s.part("dark", poly(p((-40, -92), (-72, -92), (-66, -78 + f * 6), (-36, -80))), 3 * k)
    s.part("rexy", both(e(-32, -108, 22, 17), poly(p((-36, -124), (-70, -112), (-78, -98), (-72, -90), (-34, -92))), e(-68, -101, 11, 11)), 10 * k)
    s.part("rexy", poly(p((-20, -92), (-34, -86 + f * 4), (-66, -80 + f * 8), (-70, -74 + f * 8), (-36, -74 + f * 5), (-16, -82))), 5 * k)
    if k > 0.6:
        for i in range(5):
            s.part("trim", poly(p((-70 + i * 8, -91), (-64 + i * 8, -91), (-67 + i * 8, -84))), 1, False)
        eye(s, round(x - 38 * k), round(y - 114 * k))
        s.dots(OUT, [(round(x - 74 * k), round(y - 104 * k)), (round(x - 73 * k), round(y - 104 * k))])
        s.part("rust", both(e(12, -78, 6, 3), e(28, -72, 6, 3), e(44, -62, 5, 2.500), e(62, -52, 4, 2)), 1, False)
    else:
        s.dots(OUT, [(round(x - 38 * k), round(y - 112 * k)), (round(x - 38 * k), round(y - 111 * k))])
    s.part("rexy", tube(p((-16, -62), (-30, -56 - f * 3), (-36, -62 - f * 4)), z(5, 3.5, 3)), 3 * k)


def d_rex(f):
    s = Art(200, 144)
    rex(s, 86, 140, 1, f)
    return s


def d_tri(f):
    s = Art(180, 112)
    y = 108
    s.part("trike", tube([(124, 60), (150, 66), (172, 84 - f * 4)], (20, 10, 3)), 9)
    for a in (74, 128):
        s.part("trike", box(a - 9, y - 38, a + 8, y - 1), 6)
    s.part("trike", ell(100, 58, 48, 31), 20)
    s.part("tummy", ell(100, 80, 34, 9), 5, False)
    for a in (62, 114):
        s.part("trike", both(box(a - 10, y - 40, a + 9, y - 1), ell(a, y - 38, 12, 12)), 7)
        s.part("trim", both(ell(a - 7, y - 2, 3, 2), ell(a, y - 2, 3, 2)), 1)
    top = -2 if f else 0
    s.part("para", ell(62, 42 + top, 24, 35), 12)
    for i in range(7):
        a = -1.9 + i * 0.6
        s.part("gold", ell(62 + math.cos(a) * 24, 42 + top + math.sin(a) * 34, 4, 4), 2)
    s.part("trike", both(ell(44, 56 + top, 25, 20), ell(24, 64 + top, 14, 13)), 12)
    s.part("ankyl", poly([(10, 60 + top), (4, 72 + top), (16, 77 + top), (24, 70 + top)]), 4)
    s.part("trim", tube([(44, 38 + top), (30, 24 + top), (14, 20 + top)], (5, 3.500, 1.200)), 3)
    s.part("trim", tube([(56, 38 + top), (46, 20 + top), (30, 12 + top)], (5, 3.500, 1.200)), 3)
    s.part("trim", tube([(20, 54 + top), (13, 46 + top)], (4, 1.200)), 2)
    eye(s, 40, 52 + top)
    return s


def d_steg(f):
    s = Art(200, 126)
    y = 122
    s.part("stego", tube([(130, 72), (160, 76), (190, 62 - f * 6)], (20, 10, 3)), 9)
    for i, (u, v) in enumerate(((172, 66 - f * 3), (184, 62 - f * 5))):
        s.part("trim", poly([(u - 3, v + 2), (u + 4, v + 1), (u + 6, v - 17)]), 2)
    for a in (70, 138):
        s.part("stego", box(a - 9, y - 40, a + 8, y - 1), 6)
    for i, (u, v, r) in enumerate(((56, 58, 9), (72, 42, 13), (92, 32, 16), (114, 30, 17), (135, 40, 14), (152, 56, 10))):
        s.part("bill", poly([(u - r * 0.8, v + 12), (u - r, v - r * 0.5), (u, v - r * 1.7), (u + r, v - r * 0.5), (u + r * 0.8, v + 12)]), 6)
    s.part("stego", ell(104, 70, 50, 32), 20)
    s.part("tummy", ell(100, 92, 34, 9), 5, False)
    s.part("stego", tube([(66, 76), (42, 84), (26, 90 + f * 2)], (18, 12, 9)), 8)
    s.part("stego", both(ell(22, 92 + f * 2, 14, 9), ell(12, 95 + f * 2, 8, 6)), 6)
    eye(s, 20, 87 + f * 2, 2)
    for a in (58, 126):
        s.part("stego", both(box(a - 10, y - 42, a + 9, y - 1), ell(a, y - 40, 13, 13)), 7)
        s.part("trim", both(ell(a - 7, y - 2, 3, 2), ell(a, y - 2, 3, 2)), 1)
    return s


def d_brac(f):
    s = Art(250, 236)
    y = 232
    s.part("brach", tube([(168, 130), (206, 146), (244, 190 - f * 6)], (28, 14, 3)), 12)
    for a in (110, 176):
        s.part("brach", box(a - 11, y - 78, a + 10, y - 1), 7)
    s.part("brach", ell(142, 134, 56, 38), 24)
    s.part("tummy", ell(140, 160, 40, 11), 6, False)
    lean = f * 5
    s.part("brach", tube([(104, 126), (76, 92), (62, 50), (52 - lean, 26)], (28, 18, 12, 10)), 11)
    s.part("tummy", tube([(84, 128), (62, 92), (50, 56)], (8, 7, 4)), 4, False)
    s.part("brach", both(ell(46 - lean, 22, 18, 13), ell(26 - lean, 28, 14, 9), ell(48 - lean, 10, 8, 6)), 9)
    eye(s, 42 - lean, 17)
    s.dots(OUT, [(16 - lean, 26), (17 - lean, 26)] + [(x - lean, 33) for x in range(16, 34)])
    s.part("leaf", both(ell(14 - lean, 37, 7, 4), ell(8 - lean, 33, 6, 4)), 3)
    for a in (96, 160):
        s.part("brach", both(box(a - 12, y - 82, a + 11, y - 1), ell(a, y - 78, 15, 16)), 8)
        s.part("trim", both(ell(a - 8, y - 2, 3.500, 2), ell(a, y - 2, 3.500, 2)), 1)
    for u, v in ((130, 108), (150, 104), (168, 114), (142, 122)):
        s.part("ufo", ell(u, v, 5, 3.500), 1, False)
    return s


def d_anky(f):
    s = Art(190, 92)
    y = 88
    s.part("ankyl", tube([(126, 58), (152, 62), (170, 52 - f * 10)], (18, 9, 6)), 8)
    s.part("crag", both(ell(172, 48 - f * 11, 13, 11), ell(180, 54 - f * 11, 9, 8)), 7)
    for a in (64, 124):
        s.part("ankyl", box(a - 9, y - 26, a + 8, y - 1), 5)
    s.part("ankyl", ell(94, 52, 54, 27), 18)
    s.part("crag", both(ell(94, 44, 48, 20)), 12)
    for i in range(3):
        for j in range(6 - i % 2):
            s.part("trim", ell(58 + j * 14 + i % 2 * 7, 34 + i * 9, 3, 2.500), 1)
    for u in (46, 66, 88, 110, 132):
        s.part("trim", poly([(u - 5, 60), (u + 5, 60), (u - 4, 71)]), 2)
    s.part("ankyl", both(ell(34, 62 - f * 2, 20, 14), ell(18, 67 - f * 2, 11, 9)), 9)
    s.part("trim", both(poly([(42, 52 - f * 2), (52, 50 - f * 2), (52, 40 - f * 2)]), poly([(26, 50 - f * 2), (34, 49 - f * 2), (30, 40 - f * 2)])), 2)
    eye(s, 27, 58 - f * 2, 2)
    for a in (54, 114):
        s.part("ankyl", both(box(a - 9, y - 28, a + 8, y - 1), ell(a, y - 26, 11, 9)), 6)
    return s


def d_velo(f):
    s = Art(150, 96)
    y = 92
    s.part("raptor", tube([(76, 46), (106, 42), (140, 34 - f * 6)], (13, 8, 3)), 7)
    for i in range(4):  # feathers on the tail
        s.part("bill" if i % 2 else "gold", poly([(118 + i * 6, 40 - i * 2), (134 + i * 5, 26 - i * 3 - f * 5), (130 + i * 5, 38 - i * 2 - f * 4)]), 2)
    s.part("raptor", tube([(78, 50), (90, 68), (80, 80), (70, y - 4)], (11, 7, 4, 4)), 6)
    s.part("raptor", tube([(82, 46), (58, 46), (44, 34), (36, 22)], (15, 16, 10, 8)), 10)
    s.part("tummy", tube([(66, 56), (50, 48), (40, 34)], (6, 7, 4)), 4, False)
    s.part("raptor", tube([(66, 54), (72 + f * 6, 70), (58 + f * 4, 80), (50 + f * 4, y - 4)], (12, 7, 4, 4)), 6)
    s.part("raptor", both(ell(30, 20, 12, 10), poly([(28, 12), (4, 20), (4, 27), (30, 29)])), 7)
    s.part("bill", both(poly([(30, 12), (44, 2), (38, 14)]), poly([(34, 15), (50, 8), (41, 19)])), 3)
    s.dots(OUT, [(x, 25) for x in range(6, 24)])
    eye(s, 26, 16)
    s.part("gold", both(poly([(52, 48), (34, 58 - f * 4), (40, 66 - f * 4), (62, 58)]), poly([(56, 52), (42, 68 - f * 3), (52, 70 - f * 3), (66, 58)])), 4)
    return s


def d_para(f):
    s = Art(200, 150)
    y = 146
    s.part("para", tube([(118, 82), (152, 84), (190, 98 - f * 6)], (22, 13, 3)), 10)
    s.part("para", box(116, y - 54, 134, y - 1), 6)
    s.part("para", tube([(78, 92), (74, 116), (72, 124)], (9, 6, 5)), 5)
    s.part("para", ell(104, 82, 44, 29), 18)
    s.part("tummy", tube([(116, 104), (86, 98), (62, 72)], (6, 9, 6)), 5, False)
    s.part("para", tube([(78, 74), (58, 56), (52, 36)], (20, 13, 11)), 9)
    s.part("gold", tube([(48, 22), (70, 12), (96, 14 - f * 2)], (9, 7, 4)), 6)
    s.part("para", both(ell(44, 30, 17, 13), ell(26, 36, 14, 8)), 9)
    s.part("ankyl", ell(15, 38, 7, 5), 3)
    eye(s, 40, 25)
    s.dots(OUT, [(x, 41) for x in range(20, 38)])
    s.part("para", tube([(114, y - 48), (118, y - 26), (106, y - 5)], (14, 8, 7)), 7)
    s.part("para", tube([(70, 88), (62, 108 - f * 3), (54, 114 - f * 5)], (8, 5, 4)), 5)
    for u, v in ((92, 62), (110, 60), (126, 68)):
        s.part("rust", tube([(u, v), (u + 3, v + 14)], (3, 1.500)), 1, False)
    return s


def d_maia(f):  # a mother with her nest
    s = Art(210, 134)
    y = 130
    s.part("maia", tube([(142, 74), (172, 80), (200, 96 - f * 5)], (20, 11, 3)), 9)
    s.part("maia", tube([(140, 82), (146, 106), (136, y - 5)], (14, 8, 7)), 7)
    s.part("maia", ell(128, 74, 42, 28), 18)
    s.part("tummy", ell(120, 94, 26, 8), 5, False)
    s.part("maia", tube([(98, 70), (80, 60), (68, 66 + f * 3)], (18, 12, 10)), 9)
    s.part("maia", both(ell(60, 68 + f * 3, 16, 12), ell(46, 76 + f * 3, 11, 8)), 8)
    s.part("ankyl", ell(38, 78 + f * 3, 6, 5), 3)
    eye(s, 58, 63 + f * 3)
    s.part("maia", tube([(104, 84), (100, 106), (94, y - 5)], (11, 7, 6)), 6)
    s.part("wood", both(ell(44, 122, 40, 10), ell(20, 118, 14, 7), ell(70, 118, 14, 7)), 6)
    for u, v in ((22, 112), (62, 112)):
        s.part("tummy", ell(u, v, 9, 11), 6)
    s.part("maia", both(ell(42, 104 - f * 3, 10, 9), ell(34, 107 - f * 3, 6, 4)), 5)  # hatched!
    s.dots(OUT, [(38 + i, 101 - f * 3 + j) for i in (0, 1) for j in (0, 1, 2)])
    s.part("tummy", poly([(30, 114), (34, 108), (39, 113), (44, 108), (49, 113), (54, 108), (56, 120), (30, 120)]), 3)
    s.part("wood", ell(44, 124, 38, 7), 4)
    return s


def ptera(f):  # looks left
    s = Art(110, 74)
    up = 1 if f else -1
    s.part("rust", poly([(60, 38), (74, 38 - up * 8), (106, 38 - up * 30), (92, 40 - up * 6), (80, 44)]), 5)
    s.part("ankyl", tube([(78, 42), (58, 40), (44, 32)], (4, 8, 5)), 5)
    s.part("rust", poly([(54, 40), (62, 36 - up * 10), (72, 38 - up * 32), (80, 38 - up * 10), (76, 44)]), 6)
    s.part("ankyl", both(ell(38, 28, 9, 7), poly([(36, 23), (4, 31), (6, 34), (38, 34)])), 5)
    s.part("bill", poly([(40, 22), (64, 12), (46, 29)]), 3)
    s.dots(OUT, [(36, 25), (37, 25), (36, 26), (37, 26)])
    return s


def wrap(size, blur, seed):
    n = nd.gaussian_filter(np.random.default_rng(seed).standard_normal((size, size)), blur, mode="wrap")
    return n / np.abs(n).max()


def skies():
    """Tiles that repeat without a seam: the deep sky and the stars in front of it."""
    n = 512
    grid = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16, (n // 4, n // 4))
    a, b = wrap(n, 52, 3), wrap(n, 40, 9)
    tones = np.array([(14, 12, 40), (20, 16, 54), (30, 22, 74), (48, 30, 98), (74, 40, 120)], np.uint8)
    px = tones[np.clip(np.floor(1.3 + a * 2.6 + grid * 0.9), 0, 4).astype(int)]
    blue = np.array([(14, 12, 40), (18, 22, 62), (24, 36, 86), (32, 58, 112), (44, 84, 136)], np.uint8)
    px = np.where((b > 0.12 + grid * 0.12)[..., None], blue[np.clip(np.floor(1.0 + b * 3.4 + grid * 0.8), 0, 4).astype(int)], px)
    Image.fromarray(px).quantize(32).save("space/sky.png")
    for name, many, seed in (("stars", 90, 4), ("stars2", 46, 7)):
        s = np.zeros((n, n, 4), np.uint8)
        rng = np.random.default_rng(seed)
        for i in range(many):
            x, y = rng.integers(3, n - 3, 2)
            colour = ((255, 246, 206), (170, 176, 236), (255, 190, 200), (190, 240, 250))[rng.integers(4)]
            s[y, x] = (*colour, 255)
            if name == "stars2":
                s[y, x + 1] = s[y + 1, x] = s[y + 1, x + 1] = (*colour, 255)
                if i % 6 == 0:
                    for q in (2, 3):
                        s[y:y + 2, (x - q + 1) % n] = s[y:y + 2, (x + q) % n] = s[(y - q + 1) % n, x:x + 2] = s[(y + q) % n, x:x + 2] = (*colour, 200 if q == 2 else 110)
        Image.fromarray(s).save(f"space/{name}.png")


def jungle():
    """The time of the dinosaurs: sky, volcanoes, trees and the ground, all repeating sideways."""
    n = 1024
    grid = lambda h: np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16, (h // 4 + 1, n // 4))[:h, :n]
    y, x = np.mgrid[0:800, 0:n].astype(float)
    bands = np.array([(74, 92, 168), (104, 124, 196), (150, 150, 208), (206, 170, 204), (246, 190, 178), (255, 214, 164), (255, 232, 178)], np.uint8)
    px = bands[np.clip(np.floor(y / 800 * 6.4 + grid(800) - 0.2), 0, 6).astype(int)]
    Image.fromarray(px).quantize(24).save("space/dawn.png")
    # far hills with two volcanoes
    s = Art(n, 330)
    s.part("brach", poly([(-9, 340), (-9, 250), (90, 226), (150, 214), (238, 92), (252, 84), (262, 90), (284, 84), (296, 94), (380, 210), (470, 238), (600, 214), (690, 226), (760, 170), (772, 164), (796, 168), (860, 232), (960, 246), (n + 9, 250), (n + 9, 340)]), 40, False)
    s.part("fire", poly([(240, 92), (252, 86), (262, 92), (284, 86), (294, 94), (286, 112), (276, 104), (270, 138), (262, 108), (250, 122)]), 5, False)
    s.part("fire", poly([(760, 172), (772, 166), (796, 170), (788, 190), (778, 182), (770, 196)]), 3, False)
    s.px[..., :3] = (s.px[..., :3] * 0.62 + np.array((214, 176, 206)) * 0.38).astype(np.uint8)
    Image.fromarray(s.px).save("space/hills.png")
    # trees
    s = Art(n, 300)
    rng = np.random.default_rng(12)
    top = [(u, 236 - 14 * math.sin(u / n * 6.283 * 3)) for u in range(-8, n + 12, 8)]
    s.part("raptor", poly([(-8, 310), *top, (n + 8, 310)]), 20, False)
    for i in range(13):
        u = 40 + i * 78 + int(rng.integers(-12, 12))
        tall = 110 + int(rng.integers(0, 90))
        lean = int(rng.integers(-16, 17))
        u = min(max(u, 50), n - 50)
        s.part("wood", tube([(u, 262), (u + lean * 0.4, 262 - tall * 0.5), (u + lean, 262 - tall)], (7, 5, 4)), 4)
        for a in (-2.900, -2.300, -1.600, -0.900, -0.250, 0.150, -3.300):
            w = 40 if abs(a + 1.6) > 0.5 else 28
            ex_, ey_ = u + lean + math.cos(a) * w, 262 - tall + math.sin(a) * w * 0.7
            s.part("leaf", tube([(u + lean, 262 - tall), ((u + lean + ex_) / 2, min(262 - tall, ey_) - 7), (ex_, ey_ + 9)], (4, 6, 1.500)), 4)
    for i in range(17):  # ferns
        u = 26 + i * 60 + int(rng.integers(-10, 10))
        for a in (-2.700, -2.200, -1.570, -0.950, -0.450):
            s.part("stego" if i % 3 else "leaf", tube([(u, 272), (u + math.cos(a) * 20, 272 + math.sin(a) * 26), (u + math.cos(a) * 38, 272 + math.sin(a) * 24)], (4, 5, 1.500)), 3)
    s.px[..., :3] = (s.px[..., :3] * 0.86 + np.array((104, 148, 176)) * 0.14).astype(np.uint8)
    Image.fromarray(s.px).save("space/trees.png")
    # the ground
    h = 120
    fine = nd.gaussian_filter(np.random.default_rng(2).standard_normal((h, n)), 5, mode=("nearest", "wrap"))
    fine /= np.abs(fine).max()
    yy, xx = np.mgrid[0:h, 0:n].astype(float)
    edge = 10 + 4 * np.sin(xx / n * 6.283 * 5) + 2.5 * np.sin(xx / n * 6.283 * 17)
    g = np.array([(62, 128, 78), (86, 160, 84), (124, 192, 92), (170, 220, 112)], np.uint8)
    soil = np.array([(96, 56, 66), (128, 78, 74), (160, 104, 82), (190, 134, 96)], np.uint8)
    px = np.zeros((h, n, 4), np.uint8)
    lvl = np.clip(np.floor(3.3 - (yy - edge) / 11 + fine * 1.2 + grid(h) - 0.5), 0, 3).astype(int)
    px[..., :3] = np.where((yy < edge + 26 + fine * 14)[..., None], g[lvl], soil[np.clip(np.floor(2.6 - (yy - 34) / 34 + fine * 1.6 + grid(h)), 0, 3).astype(int)])
    px[..., 3] = np.where(yy >= edge, 255, 0)
    px[(yy >= edge) & (yy < edge + 2), :3] = OUT
    px[(yy >= edge + 2) & (yy < edge + 5), :3] = (206, 240, 140)
    Image.fromarray(px).save("space/ground.png")


DINOS = {"rex": d_rex, "tri": d_tri, "steg": d_steg, "brac": d_brac, "anky": d_anky, "velo": d_velo, "para": d_para, "maia": d_maia}

if __name__ == "__main__":
    import draw_world  # noqa: F401  gives us Art and the colours
    import draw_stories  # noqa: F401  the moon colours
    Art = draw_world.Art
    os.makedirs("space", exist_ok=True)
    pics = {"pad": spaceship(rocket=False)[0], "rocket": spaceship(pad=False)[0], "ship": ship(), "flame0": flame(0), "flame1": flame(1), "pod": pod(), "blob": blob(), "star": starcoin(), "spare": spare(), "gem": gem(), "crystal": crystal(),
            "rock0": rock(28, 1), "rock1": rock(28, 5), "rock2": rock(28, 9), "pebble0": rock(14, 2), "pebble1": rock(14, 6), "bomb": rock(13, 4, "lava")}
    for f in (0, 1):
        pics.update({f"zip{f}": zip_(f), f"tank{f}": tank(f), f"boss{f}": boss(f), f"ptera{f}": ptera(f)})
        pics.update({f"{name}{f}": draw(f) for name, draw in DINOS.items()})
        pics.update({f"swarm{f}": swarm(f), f"spike{f}": spike(f), f"jelly{f}": jelly(f), f"ghost{f}": ghost(f), f"gold{f}": gold(f)})
    pics.update({"pow_" + kind: power(kind) for kind in POWERS})
    pics.update({"planet_" + kind: planet(kind) for kind in ("candy", "frost", "ember", "green")})
    pics.update({"wing_" + kind: wing(kind) for kind in WINGS})
    for name, s in pics.items():
        s.finish().save(f"space/{name}.png")
    skies()
    jungle()
    if len(sys.argv) > 1:
        sheet = Image.new("RGB", (1440, 1500), (60, 60, 110))
        x = y = tall = 0
        for name, s in pics.items():
            im = Image.fromarray(s.px)
            if x + im.width > sheet.width:
                x, y, tall = 0, y + tall + 4, 0
            sheet.paste(im, (x, y), im)
            x, tall = x + im.width + 4, max(tall, im.height)
        for name in ("hills", "trees", "ground"):
            im = Image.open(f"space/{name}.png")
            sheet.paste(im, (0, y + tall), im)
        sheet.save(sys.argv[1])
