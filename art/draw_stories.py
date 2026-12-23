"""Pictures for the bedtime stories on the TV. Every page has two frames, so the
pictures move a little. All stories and drawings are original.
Run: python draw_stories.py [sheet.png]"""
import math
import os
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from draw_world import Art, box
from draw_pip import OUT, RAMP, both, ell, poly

W, H = 320, 180
RAMP.update({
    "moon": [(214, 160, 84), (244, 204, 112), (255, 232, 156), (255, 248, 214)],
    "night": [(30, 28, 84), (44, 44, 112), (62, 64, 144), (90, 96, 180)],
    "cloud": [(108, 112, 176), (146, 152, 208), (188, 196, 234), (228, 234, 252)],
    "whale": [(64, 84, 156), (92, 124, 196), (134, 168, 226), (190, 214, 246)],
    "dough": [(206, 166, 140), (238, 212, 184), (254, 242, 222), (255, 255, 250)],
    "bear": [(96, 56, 62), (136, 86, 76), (176, 120, 92), (212, 162, 122)],
    "fox": [(158, 62, 52), (212, 96, 58), (244, 138, 74), (255, 186, 116)],
    "hare": [(140, 130, 166), (190, 182, 208), (228, 222, 238), (255, 255, 255)],
    "snowy": [(150, 176, 224), (190, 212, 244), (224, 238, 254), (255, 255, 255)],
    "hill": [(22, 44, 76), (32, 66, 92), (44, 90, 104), (66, 122, 116)],
    "sea": [(28, 60, 118), (40, 88, 148), (58, 122, 176), (104, 174, 208)],
})
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def scene(*colours, stars=0, seed=1, f=0, low=H):
    """A page with a sky that fades in dithered bands, and stars that twinkle."""
    s = Art(W, H)
    bands = np.array(colours, float)
    n = (len(bands) - 1) * 3
    t = np.arange(H)[:, None] / low * n + np.tile(BAYER, (H // 4, W // 4)) * 0.9 - 0.45
    k = np.clip(np.round(t), 0, n) / 3
    i = np.minimum(k.astype(int), len(bands) - 2)
    s.px[..., :3] = (bands[i] + (bands[i + 1] - bands[i]) * (k - i)[..., None]).astype(np.uint8)
    s.px[..., 3] = 255
    rng = np.random.default_rng(seed)
    for j in range(stars):
        x, y = int(rng.integers(4, W - 4)), int(rng.integers(4, max(20, low - 50)))
        bright = (j + f) % 3
        s.dots((255, 246, 206) if bright else (150, 156, 220), [(x, y)])
        if j % 5 == 0 and bright == 1:
            s.dots((214, 214, 246), [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)])
    return s


def glow(s, x, y, r, colour, power):
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.hypot(xx - x, yy - y) / r
    k = np.round(np.clip(1 - d + (np.tile(BAYER, (H // 4, W // 4)) - 0.5) * 0.14, 0, 1) * 5) / 5 * power
    s.px[..., :3] = (s.px[..., :3] * (1 - k[..., None]) + np.array(colour) * k[..., None]).astype(np.uint8)


def hill(s, ramp, y, high, shift, depth=12, wave=90):
    top = [(x, y - high * math.sin((x + shift) / wave)) for x in range(-4, W + 8, 4)]
    s.part(ramp, poly([(-4, H + 20), *top, (W + 4, H + 20)]), depth)


def eyes(s, x, y, gap, shut=False, look=0):
    for d in (-gap, gap):
        if shut:
            s.dots(OUT, [(x + d - 2, y), (x + d - 1, y + 1), (x + d, y + 1), (x + d + 1, y + 1), (x + d + 2, y)])
        else:
            s.dots(OUT, [(x + d + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1, 2)])
            s.dots((255, 255, 255), [(x + d + look, y - 1)])


def cheeks(s, x, y, gap, colour=(255, 150, 150)):
    s.dots(colour, [(x + d + i, y + j) for d in (-gap, gap) for i in (-1, 0, 1) for j in (0, 1)])


def smile(s, x, y, w=2):
    s.dots(OUT, [(x - w, y), (x + w, y)] + [(x + i, y + 1) for i in range(1 - w, w)])


def cloud(s, x, y, k=1.0, ramp="cloud"):
    s.part(ramp, both(ell(x - 22 * k, y, 16 * k, 10 * k), ell(x, y - 6 * k, 20 * k, 15 * k), ell(x + 23 * k, y, 17 * k, 11 * k), box(x - 24 * k, y, x + 26 * k, y + 10 * k)), 9)


def moon(s, x, y, r, shut=False, open_mouth=False):
    s.part("moon", ell(x, y, r, r), r * 0.7)
    for dx, dy, q in ((-0.5, -0.5, 0.16), (0.55, -0.4, 0.12), (0.45, 0.6, 0.14)):
        s.part("moon", ell(x + dx * r, y + dy * r, q * r, q * r * 0.8), 1, False)
    eyes(s, x, round(y - 1), round(r * 0.36), shut)
    cheeks(s, x, round(y + r * 0.22), round(r * 0.58), (250, 170, 120))
    if open_mouth:
        s.part("fox", ell(x, y + r * 0.4, r * 0.16, r * 0.2), 2)
    else:
        smile(s, x, round(y + r * 0.26))


def star(s, x, y, r, ramp="moon"):
    s.part(ramp, poly([(x + (r if i % 2 == 0 else r * 0.45) * math.sin(i * math.pi / 5), y - (r if i % 2 == 0 else r * 0.45) * math.cos(i * math.pi / 5)) for i in range(10)]), 3)


def duckling(s, x, y, k=1.0, face=1, shut=False, hat=False):
    """Dot. x, y is between the feet."""
    s.part("bill", both(ell(x - 5 * k, y - 1, 4 * k, 2 * k), ell(x + 5 * k, y - 1, 4 * k, 2 * k)), 2)
    s.part("coat", both(ell(x, y - 11 * k, 13 * k, 10 * k), poly([(x - face * 8 * k, y - 14 * k), (x - face * 19 * k, y - 20 * k), (x - face * 11 * k, y - 6 * k)])), 6)
    s.part("coat", ell(x - face * 3 * k, y - 10 * k, 7 * k, 5 * k), 3)
    s.part("coat", ell(x + face * 5 * k, y - 26 * k, 10 * k, 10 * k), 6)
    s.part("bill", ell(x + face * 15 * k, y - 24 * k, 6 * k, 3 * k), 2)
    ex, ey = round(x + face * 7 * k), round(y - 28 * k)
    if shut:
        s.dots(OUT, [(ex - 2, ey), (ex - 1, ey + 1), (ex, ey + 1), (ex + 1, ey + 1), (ex + 2, ey)])
    else:
        s.dots(OUT, [(ex + i, ey + j) for i in range(2) for j in range(3)])
        s.dots((255, 255, 255), [(ex, ey)])
    if hat:
        s.part("teal", poly([(x - face * 5 * k, y - 33 * k), (x + face * 4 * k, y - 48 * k), (x + face * 14 * k, y - 32 * k)]), 4)
        s.part("trim", ell(x + face * 4 * k, y - 48 * k, 3 * k, 3 * k), 2)


def firefly(s, x, y, f):
    glow(s, x, y, 15 if f else 11, (214, 255, 130), 0.55)
    s.part("moon", ell(x, y, 2.6, 2.6), 1)


def blanket(s, x0, y0, x1, y1, a="berry", b="trim"):
    s.part(a, poly([(x0, y0 + 3), ((x0 + x1) / 2, y0 - 3), (x1, y0 + 3), (x1 + 4, y1), (x0 - 4, y1)]), 6)
    for i in range(1, 4):
        x = x0 + (x1 - x0) * i / 4
        s.part(b, poly([(x - 2, y0 + 1), (x + 2, y0 + 1), (x + 3, y1 - 1), (x - 3, y1 - 1)]), 1, False)


def bao(s, x, y, k=1.0, shut=False, sad=False, bow=True):
    """Bao, a small dumpling. x, y is the middle of the bottom."""
    s.part("dough", both(ell(x, y - 13 * k, 19 * k, 13 * k), ell(x, y - 24 * k, 8 * k, 6 * k), ell(x, y - 29 * k, 4 * k, 4 * k)), 8)
    for d in (-8, -3, 3, 8):
        s.dots(RAMP["dough"][0], [(x + d * k * (0.55 + j / 16), y - 26 * k + j) for j in range(round(7 * k))])
    eyes(s, round(x), round(y - 13 * k), round(7 * k), shut)
    cheeks(s, round(x), round(y - 9 * k), round(12 * k))
    if sad:
        s.dots(OUT, [(round(x) + i, round(y - 7 * k) + (abs(i) > 1)) for i in range(-2, 3)])
    else:
        smile(s, round(x), round(y - 9 * k))
    if bow:
        s.part("red", both(poly([(x + 8 * k, y - 26 * k), (x + 16 * k, y - 31 * k), (x + 16 * k, y - 22 * k)]), poly([(x + 8 * k, y - 26 * k), (x, y - 31 * k), (x, y - 22 * k)])), 2)


def cup(s, x, y, k=1.0):
    """A teacup that is also a boat. x, y is the middle of the waterline."""
    s.part("teal", both(ell(x + 34 * k, y - 10 * k, 10 * k, 9 * k)), 3)
    s.part("sea", ell(x + 34 * k, y - 10 * k, 5 * k, 4.500 * k), 2, False)
    s.part("teal", poly([(x - 32 * k, y - 20 * k), (x + 32 * k, y - 20 * k), (x + 22 * k, y + 8 * k), (x - 22 * k, y + 8 * k)]), 8)
    s.part("trim", box(x - 30 * k, y - 15 * k, x + 30 * k, y - 11 * k), 1, False)
    s.part("teal", box(x - 34 * k, y - 23 * k, x + 34 * k, y - 18 * k), 2)


def sea(s, y, f, ramp="sea", step=14, high=3):
    for n in range(4):
        yy = y + n * step
        edge = [(x, yy + high * math.sin(x / 13 + n * 2 + f * 1.3)) for x in range(-4, W + 8, 4)]
        s.part(ramp, poly([(-4, H + 20), *edge, (W + 4, H + 20)]), 4, n == 0)


def bear(s, x, y, k=1.0, shut=False, scarf=True, up=False):
    """Bruno sits down. x, y is the middle of the bottom."""
    s.part("bear", both(ell(x - 15 * k, y - 5 * k, 9 * k, 6 * k), ell(x + 15 * k, y - 5 * k, 9 * k, 6 * k)), 4)
    s.part("bear", ell(x, y - 21 * k, 21 * k, 20 * k), 9)
    s.part("cream", ell(x, y - 17 * k, 12 * k, 12 * k), 5, False)
    if up:
        s.part("bear", both(poly([(x + 14 * k, y - 30 * k), (x + 26 * k, y - 50 * k), (x + 33 * k, y - 46 * k), (x + 21 * k, y - 23 * k)]), ell(x + 30 * k, y - 50 * k, 5 * k, 5 * k)), 4)
        s.part("bear", ell(x - 18 * k, y - 22 * k, 6 * k, 9 * k), 4)
    else:
        s.part("bear", both(ell(x - 18 * k, y - 22 * k, 6 * k, 9 * k), ell(x + 18 * k, y - 22 * k, 6 * k, 9 * k)), 4)
    s.part("bear", both(ell(x - 14 * k, y - 63 * k, 7 * k, 7 * k), ell(x + 14 * k, y - 63 * k, 7 * k, 7 * k)), 3)
    s.part("bear", ell(x, y - 50 * k, 20 * k, 17 * k), 8)
    s.part("cream", ell(x, y - 44 * k, 9 * k, 7 * k), 4)
    s.part("dark", ell(x, y - 48 * k, 3.500 * k, 2.500 * k), 1)
    smile(s, round(x), round(y - 43 * k))
    eyes(s, round(x), round(y - 53 * k), round(9 * k), shut)
    if scarf:
        s.part("red", both(ell(x, y - 34 * k, 17 * k, 5 * k), box(x + 6 * k, y - 34 * k, x + 13 * k, y - 16 * k)), 3)


def fox(s, x, y, k=1.0, shut=False, face=1):
    s.part("fox", ell(x - face * 18 * k, y - 8 * k, 13 * k, 7 * k), 5)
    s.part("cream", ell(x - face * 28 * k, y - 9 * k, 5 * k, 5 * k), 2)
    s.part("fox", ell(x, y - 13 * k, 12 * k, 13 * k), 6)
    s.part("cream", ell(x + face * 2 * k, y - 12 * k, 6 * k, 8 * k), 3, False)
    for d in (-1, 1):
        s.part("fox", poly([(x + d * 3 * k, y - 38 * k), (x + d * 12 * k, y - 49 * k), (x + d * 14 * k, y - 32 * k)]), 3)
    s.part("fox", ell(x, y - 31 * k, 14 * k, 11 * k), 6)
    s.part("cream", both(ell(x - 6 * k, y - 26 * k, 7 * k, 5 * k), ell(x + 6 * k, y - 26 * k, 7 * k, 5 * k)), 3, False)
    s.part("dark", ell(x, y - 28 * k, 2.500 * k, 2 * k), 1)
    eyes(s, round(x), round(y - 33 * k), round(7 * k), shut)


def hare(s, x, y, k=1.0, shut=False):
    s.part("hare", both(ell(x - 5 * k, y - 45 * k, 3.500 * k, 12 * k), ell(x + 5 * k, y - 45 * k, 3.500 * k, 12 * k)), 3)
    s.part("berry", both(ell(x - 5 * k, y - 44 * k, 1.500 * k, 8 * k), ell(x + 5 * k, y - 44 * k, 1.500 * k, 8 * k)), 1, False)
    s.part("hare", ell(x, y - 11 * k, 11 * k, 11 * k), 5)
    s.part("hare", ell(x, y - 27 * k, 12 * k, 10 * k), 5)
    s.part("berry", ell(x, y - 25 * k, 2 * k, 1.500 * k), 1, False)
    eyes(s, round(x), round(y - 29 * k), round(6 * k), shut)
    cheeks(s, round(x), round(y - 25 * k), round(8 * k))


def pine(s, x, y, k=1.0, snow=True):
    s.part("wood", box(x - 3 * k, y - 10 * k, x + 3 * k, y), 2)
    for dy, w in ((8, 20), (24, 16), (39, 11)):
        s.part("hill", poly([(x, y - (dy + 26) * k), (x + w * k, y - dy * k), (x - w * k, y - dy * k)]), 6)
        if snow:
            s.part("snowy", poly([(x, y - (dy + 26) * k), (x + w * 0.45 * k, y - (dy + 13) * k), (x, y - (dy + 16) * k), (x - w * 0.45 * k, y - (dy + 13) * k)]), 2, False)


def flakes(s, f, many=60, seed=3, clear=()):
    rng = np.random.default_rng(seed)
    for i in range(many):
        x, y = int(rng.integers(0, W)), int(rng.integers(0, H))
        x, y = (x + f * 3) % W, (y + f * 6) % H
        s.dots((255, 255, 255), [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)] if i % 3 == 0 else [(x, y)])


def bigflake(s, x, y, r):
    pts = []
    for a in range(6):
        ca, sa = math.cos(a * math.pi / 3), math.sin(a * math.pi / 3)
        for j in range(r + 1):
            pts.append((round(x + ca * j), round(y + sa * j)))
        for side in (-0.6, 0.6):
            for j in range(r // 3 + 1):
                pts.append((round(x + ca * r * 0.6 + math.cos(a * math.pi / 3 + side) * j), round(y + sa * r * 0.6 + math.sin(a * math.pi / 3 + side) * j)))
    s.dots((255, 255, 255), pts)


def zzz(s, x, y, f):
    for i, r in enumerate((3, 4, 6)):
        px, py = x + i * 10 + f, y - i * 11 - f * 2
        s.dots((255, 255, 255), [(px + j, py) for j in range(r)] + [(px + j, py + r) for j in range(r)] + [(px + r - 1 - j, py + j) for j in range(r)])


NIGHT = ((22, 20, 66), (36, 38, 100), (64, 66, 146), (110, 98, 176))
DARK = ((14, 12, 44), (22, 22, 66), (36, 38, 92))
DUSK = ((52, 44, 116), (118, 74, 146), (226, 120, 136), (255, 190, 130))
DAWN = ((96, 130, 208), (164, 176, 226), (250, 204, 190), (255, 230, 170))


def reeds(s, x, y, f):
    for i, tall in enumerate((26, 34, 22)):
        s.part("leaf", poly([(x + i * 7, y), (x + i * 7 + 2, y), (x + i * 7 + 3 + f, y - tall)]), 1)
        s.part("bear", ell(x + i * 7 + 2 + f, y - tall, 2, 5), 1)


# ---------- 1: Dot and the sleepy moon ----------
def moon1(f):
    s = scene(*DARK, stars=26, f=f)
    hill(s, "hill", 138, 14, 30)
    s.part("sea", ell(214, 160, 84, 13), 5)
    s.dots((150, 200, 230), [(x + f * 3, y) for x, y in ((170, 156), (171, 156), (172, 156), (232, 162), (233, 162), (234, 162), (200, 166), (201, 166))])
    reeds(s, 282, 160, f)
    duckling(s, 108, 158 - f, 1.5)
    cloud(s, 232, 40, 1.1, "night")
    return s


def moon2(f):
    s = scene(*DARK, stars=30, seed=5, f=f)
    glow(s, 160, 78, 96, (255, 220, 140), 0.35)
    moon(s, 160, 78 + f, 42, shut=True, open_mouth=True)
    cloud(s, 104, 116, 1.4)
    cloud(s, 226, 122, 1.2)
    zzz(s, 214, 56, f)
    return s


def moon3(f):
    s = scene(*DARK, stars=30, seed=7, f=f)
    glow(s, 246, 44, 60, (255, 220, 140), 0.3)
    moon(s, 246, 44, 24, shut=True)
    s.part("hill", poly([(-4, 190), (-4, 164), (70, 150), (150, 112), (214, 88), (262, 92), (324, 130), (324, 190)]), 14)
    for x, y in ((40, 170), (120, 146), (190, 118), (270, 116), (300, 150)):
        s.part("blossom", ell(x, y, 3, 3), 1)
    duckling(s, 168, 110 - f * 2, 1.1)
    s.part("berry", both(ell(146, 88 - f * 2, 14, 9), ell(158, 84 - f * 2, 7, 6)), 5)
    s.part("trim", both(ell(143, 86 - f * 2, 2, 7), ell(150, 87 - f * 2, 2, 7)), 1, False)
    return s


def moon4(f):
    s = scene(*DARK, stars=20, seed=9, f=f)
    hill(s, "hill", 146, 10, 90)
    for i, (x, y) in enumerate(((54, 70), (92, 46), (130, 72), (186, 40), (214, 74), (252, 50), (280, 88), (70, 112), (236, 116), (160, 28), (32, 36))):
        firefly(s, x + (f if i % 2 else -f) * 2, y + (f if i % 3 else -f) * 2, (i + f) % 2)
    duckling(s, 150, 158 - f * 3, 1.5)
    return s


def moon5(f):
    s = scene(*NIGHT, stars=44, seed=11, f=f)
    moon(s, 160, 74, 38, shut=True)
    cloud(s, 160, 116, 2.3)
    blanket(s, 122, 98, 198, 122 + f)
    duckling(s, 236, 118, 1, face=-1, shut=True)
    for x, y, r in ((52, 46, 9), (84, 86, 6), (272, 40, 8), (250, 66, 5)):
        star(s, x, y + (f if x % 2 else -f), r)
    zzz(s, 194, 44, f)
    return s


def moon6(f):
    s = scene((34, 40, 116), (62, 72, 160), (112, 116, 200), (170, 156, 220), stars=20, seed=13, f=f)
    glow(s, 218, 62, 150, (255, 236, 170), 0.6)
    moon(s, 218, 62, 40 + f)
    hill(s, "hill", 142, 12, 0)
    s.part("sea", ell(214, 164, 74, 11), 4)
    s.dots((255, 240, 180), [(218 + i * (1 if f else -1), 156 + j * 3) for j in range(6) for i in range(-9 + j, 9 - j)])
    s.part("wood", both(box(44, 132, 122, 138), box(50, 138, 55, 160), box(110, 138, 115, 160)), 3)
    duckling(s, 84, 132, 1.2, hat=True)
    return s


# ---------- 2: Bao sails home ----------
def bao1(f):
    s = Art(W, H)
    s.px[:] = (250, 222, 186, 255)
    s.px[:, np.arange(W) // 16 % 2 == 0] = (255, 232, 200, 255)
    s.part("wood", box(-4, 134, 324, 146), 5)
    s.part("wood", box(-4, 146, 324, 190), 3)
    s.part("glass", box(196, 18, 290, 96), 8)
    s.part("trim", both(box(190, 12, 296, 19), box(190, 95, 296, 102), box(190, 12, 197, 102), box(289, 12, 296, 102), box(240, 12, 246, 102)), 3)
    s.dots((255, 255, 255), [(x + j, y + j * 3 + i + f * 5) for x, y in ((206, 26), (222, 48), (256, 30), (274, 58), (214, 66)) for j in range(2) for i in range(6)])
    s.part("gold", both(box(16, 104, 92, 134)), 6)
    s.part("wood", both(box(12, 100, 96, 106), box(12, 118, 96, 122)), 2)
    s.part("gold", ell(54, 98, 42, 9), 4)
    bao(s, 142, 134, 1.4, sad=True)
    s.part("teal", both(box(252, 112, 280, 134), ell(282, 122, 7, 7)), 5)
    return s


def bao2(f):
    s = scene((120, 156, 196), (150, 186, 214), (190, 214, 226))
    for x in range(8, W, 23):
        for j in range(6):
            y = (x * 7 + j * 37 + f * 14) % 130
            s.dots((236, 246, 255), [(x + j * 3, y + i) for i in range(6)])
    s.part("stone", box(-4, 96, 324, 124), 5)
    s.dots(RAMP["stone"][0], [(x, y) for x in range(20, W, 44) for y in range(98, 122)])
    sea(s, 128, f)
    cup(s, 156, 140 + f * 2, 1.25)
    s.part("wood", box(154, 48 + f * 2, 158, 116 + f * 2), 2)
    s.part("leaf", poly([(159, 48 + f * 2), (200, 74 + f * 2), (159, 98 + f * 2)]), 6)
    bao(s, 138, 116 + f * 2, 1.05)
    cup(s, 156, 140 + f * 2, 1.25)
    sea(s, 152, f)
    return s


def bao3(f):
    s = scene(*DUSK, low=130)
    sea(s, 112, f)
    s.part("whale", both(ell(212, 116, 78, 44), poly([(280, 110), (300, 72), (316, 60 + f * 3), (312, 82), (322, 96), (300, 118)])), 16)
    s.part("snowy", poly([(140, 124), (252, 128), (232, 158), (160, 158)]), 6, False)
    s.dots(RAMP["whale"][0], [(x, y) for y in range(130, 152, 6) for x in range(150, 236)])
    eyes(s, 168, 106, 0)
    eyes(s, 169, 106, 0)
    cheeks(s, 178, 116, 0, (244, 150, 180))
    s.dots(OUT, [(142 + i, 118 + round(math.sin(i / 7) * 3)) for i in range(20)])
    s.part("glass", both(ell(206, 58 - f * 2, 12, 5), ell(196, 52 - f * 2, 6, 6), ell(218, 52 - f * 2, 6, 6), box(204, 58, 209, 74)), 3)
    bao(s, 62, 128 - f * 2, 0.8)
    cup(s, 72, 148 - f * 2, 1)
    sea(s, 150, f)
    return s


def bao4(f):
    s = scene((26, 26, 62), (48, 50, 96), (74, 80, 128))
    for x, y, k in ((40, 22, 1.5), (130, 14, 1.7), (220, 20, 1.6), (296, 14, 1.4)):
        cloud(s, x, y, k, "night")
    if f:
        s.part("moon", poly([(246, 36), (262, 36), (252, 62), (264, 62), (238, 104), (246, 72), (234, 72)]), 2)
    for i in range(70):
        x, y = (i * 53 + f * 9) % W, (i * 31 + f * 17) % 150
        s.dots((150, 176, 220), [(x - j // 2, y + j) for j in range(7)])
    sea(s, 116, f, high=9)
    k = 5 if f else -3
    bao(s, 134, 120 + k, 1, shut=True)
    cup(s, 146, 142 + k, 1.2)
    sea(s, 146, f + 2, high=8)
    return s


def bao5(f):
    s = scene(*NIGHT, stars=30, seed=17, f=f)
    yy, xx = np.mgrid[0:H, 0:W]
    beam = np.abs((yy - 50) - (xx - 240) * (-0.16 if f else -0.1)) < (240 - xx) * 0.13
    beam &= xx < 240
    s.px[beam, :3] = (s.px[beam, :3] * 0.55 + np.array((255, 236, 160)) * 0.45).astype(np.uint8)
    s.part("stone", both(ell(250, 146, 58, 20), ell(286, 140, 40, 22)), 8)
    s.part("trim", poly([(230, 136), (270, 136), (262, 62), (238, 62)]), 7)
    for y0, y1 in ((74, 90), (106, 122)):
        s.part("red", poly([(237 - (y1 - 62) * 0.1, y1), (263 + (y1 - 62) * 0.1, y1), (263 + (y0 - 62) * 0.1, y0), (237 - (y0 - 62) * 0.1, y0)]), 4)
    s.part("moon", box(240, 42, 260, 60), 3)
    s.part("red", both(poly([(234, 43), (250, 28), (266, 43)]), box(234, 59, 266, 63)), 3)
    sea(s, 134, f)
    bao(s, 82, 124 + f * 2, 0.9)
    cup(s, 92, 146 + f * 2, 1.05)
    sea(s, 152, f)
    return s


def bao6(f):
    s = Art(W, H)
    s.px[:] = (92, 60, 92, 255)
    s.px[:, np.arange(W) // 16 % 2 == 0] = (100, 66, 98, 255)
    glow(s, 160, 90, 170, (255, 196, 120), 0.6)
    s.part("wood", box(-4, 152, 324, 190), 5)
    s.part("gold", box(44, 108, 276, 158), 10)
    s.part("wood", both(box(38, 102, 282, 111), box(38, 130, 282, 136), box(38, 154, 282, 161)), 3)
    for x, k in ((84, 1.1), (236, 1.1)):
        bao(s, x, 108, k, shut=True, bow=False)
    bao(s, 160, 106, 1.35, shut=True)
    blanket(s, 58, 96, 262, 128, "teal")
    for i, x in enumerate((70, 122, 200, 250)):
        for j in range(26):
            y = 56 - j + (f * 3 if i % 2 else 0)
            s.dots((255, 240, 220), [(x + round(math.sin(j / 5 + i + f) * 4) + q, y) for q in range(3)])
    zzz(s, 196, 60, f)
    return s


# ---------- 3: Bruno counts the snow ----------
def bear1(f):
    s = Art(W, H)
    s.px[:] = (62, 42, 74, 255)
    glow(s, 60, 92, 140, (255, 170, 96), 0.55)
    s.part("stone", both(*[ell(x, 6 + (x * 7) % 9, 26, 15) for x in range(0, 340, 36)]), 8)
    s.part("bear", box(-4, 146, 324, 190), 5)
    s.part("wood", both(box(28, 118, 92, 124), box(34, 124, 39, 148), box(81, 124, 86, 148)), 3)
    s.part("red", box(54, 96, 66, 118), 3)
    s.part("moon", poly([(60, 76 - f * 2), (66, 90), (60, 97), (54, 90)]), 2)
    s.part("wood", box(126, 124, 296, 150), 6)
    s.part("trim", ell(166, 116, 28, 12), 6)
    bear(s, 206, 134, 1.15, scarf=False)
    blanket(s, 146, 110, 288, 146, "navy", "gold")
    return s


def bear2(f):
    s = scene(*NIGHT, stars=24, seed=19, f=f)
    moon(s, 270, 34, 17)
    hill(s, "snowy", 128, 12, 60)
    pine(s, 38, 142, 1.5)
    pine(s, 292, 136, 1.2)
    s.part("wood", poly([(70, 150), (70, 92), (112, 66), (154, 92), (154, 150)]), 9)
    s.part("snowy", poly([(58, 96), (112, 56), (166, 96), (154, 96), (112, 70), (70, 96)]), 5)
    s.part("moon", both(box(96, 110, 128, 150), ell(112, 110, 16, 13)), 3)
    bear(s, 208, 162 - f, 1.25)
    flakes(s, f)
    return s


def bear3(f):
    s = scene(*NIGHT, stars=10, seed=21, f=f)
    hill(s, "snowy", 142, 8, 20)
    pine(s, 20, 150, 1.4)
    bear(s, 96, 168, 1.4, up=True)
    fox(s, 222, 166, 1.5, face=-1)
    for x, y, r in ((222, 78 + f * 4, 8), (156, 60 + f * 3, 9), (186, 34 - f * 2, 7), (262, 40 + f * 3, 6), (60, 40 + f * 2, 6)):
        bigflake(s, x, y, r)
    flakes(s, f, 36, 5)
    return s


def bear4(f):
    s = scene(*NIGHT, stars=20, seed=23, f=f)
    hill(s, "snowy", 126, 10, 100)
    pine(s, 26, 136, 1.4)
    pine(s, 296, 138, 1.5)
    glow(s, 160, 90, 110, (200, 210, 255), 0.25)
    bear(s, 160, 152, 1.3)
    fox(s, 86, 150, 1.15)
    hare(s, 224, 150, 1.25)
    s.part("wood", both(box(44, 148, 276, 164), ell(276, 156, 6, 8)), 6)
    s.part("snowy", both(box(50, 145, 70, 150), box(110, 145, 130, 150), box(196, 145, 206, 150)), 2, False)
    flakes(s, f, 50, 9)
    return s


def bear5(f):
    s = scene(*DARK, stars=24, seed=25, f=f)
    hill(s, "snowy", 130, 9, 10)
    pine(s, 40, 142, 1.6)
    fox(s, 120, 156, 1.15, shut=True)
    hare(s, 208, 156, 1.2, shut=True)
    bear(s, 164, 160, 1.35, shut=bool(f), scarf=False)
    s.part("red", both(ell(120, 135, 14, 5), ell(164, 117, 24, 6), ell(208, 136, 14, 5), poly([(128, 131), (146, 114), (150, 121), (132, 138)]), poly([(200, 131), (182, 114), (178, 121), (196, 138)]), box(108, 135, 116, 152)), 4)
    s.dots(RAMP["gold"][2], [(x, y + j) for x, y in ((112, 133), (120, 135), (128, 133), (148, 116), (156, 118), (164, 119), (172, 118), (180, 116), (201, 134), (209, 136), (217, 134)) for j in range(3)])
    zzz(s, 226, 92, f)
    flakes(s, f, 40, 11)
    return s


def bear6(f):
    s = scene(*DAWN, low=140)
    glow(s, 256, 104, 110, (255, 240, 180), 0.6)
    s.part("moon", ell(256, 104, 22, 22), 9)
    hill(s, "snowy", 118, 12, 70)
    pine(s, 26, 138, 1.5)
    pine(s, 62, 146, 1.1)
    s.part("snowy", ell(170, 162, 96, 26), 10)
    fox(s, 116, 146, 1.1, shut=True)
    hare(s, 226, 144, 1.1, shut=True)
    bear(s, 172, 156, 1.2, shut=True)
    blanket(s, 92, 130, 252, 162, "teal")
    s.part("snowy", both(ell(172, 76, 14, 4), ell(116, 101, 8, 3)), 2, False)
    s.part("berry", ell(172, 122 + f, 4, 3), 1)
    zzz(s, 206, 70, f)
    return s

def sheep(s, x, y, k=1.0, face=1):
    for d in (-8, 8):
        s.part("dark", box(x + d * k - 2, y - 6 * k, x + d * k + 2, y + 5 * k), 1)
    s.part("dough", both(*[ell(x + math.cos(a) * 13 * k, y - 14 * k + math.sin(a) * 7 * k, 7 * k, 7 * k) for a in np.arange(8) * math.pi / 4], ell(x, y - 14 * k, 14 * k, 9 * k)), 5)
    s.part("dark", ell(x + face * 18 * k, y - 18 * k, 7 * k, 8 * k), 3)
    s.part("trim", ell(x + face * 20 * k, y - 20 * k, 3 * k, 3 * k), 1)
    s.dots(OUT, [(round(x + face * 20 * k) + i, round(y - 20 * k) + j) for i in (0, 1) for j in (0, 1)])
    s.part("dough", ell(x + face * 14 * k, y - 26 * k, 6 * k, 4 * k), 2)


def owl(s, x, y, k=1.0, shut=False):
    s.part("bear", ell(x, y - 14 * k, 13 * k, 15 * k), 6)
    s.part("cream", ell(x, y - 9 * k, 7 * k, 9 * k), 3, False)
    s.part("bear", both(poly([(x - 12 * k, y - 22 * k), (x - 12 * k, y - 36 * k), (x - 3 * k, y - 27 * k)]), poly([(x + 12 * k, y - 22 * k), (x + 12 * k, y - 36 * k), (x + 3 * k, y - 27 * k)])), 3)
    s.part("trim", both(ell(x - 6 * k, y - 21 * k, 6 * k, 6 * k), ell(x + 6 * k, y - 21 * k, 6 * k, 6 * k)), 2)
    eyes(s, round(x), round(y - 21 * k), round(6 * k), shut)
    s.part("bill", poly([(x - 2 * k, y - 18 * k), (x + 2 * k, y - 18 * k), (x, y - 13 * k)]), 1)


def gull(s, x, y, k=1.0, f=0):
    """Gerald. x, y is under his feet, he looks to the left."""
    s.part("bill", both(box(x - 6 * k, y - 8 * k, x - 4 * k, y), box(x + 4 * k, y - 8 * k, x + 6 * k, y), box(x - 10 * k, y - 2, x - 3 * k, y), box(x, y - 2, x + 7 * k, y)), 1)
    s.part("hare", both(ell(x, y - 19 * k, 18 * k, 13 * k), poly([(x + 12 * k, y - 26 * k), (x + 32 * k, y - 25 * k), (x + 13 * k, y - 12 * k)])), 7)
    s.part("steel", poly([(x - 8 * k, y - 26 * k), (x + 12 * k, y - (28 + f * 6) * k), (x + 28 * k, y - (20 + f * 5) * k), (x + 6 * k, y - 13 * k)]), 4)
    s.part("hare", both(box(x - 18 * k, y - 38 * k, x - 7 * k, y - 20 * k), ell(x - 13 * k, y - 40 * k, 11 * k, 10 * k)), 5)
    s.part("red", poly([(x - 21 * k, y - 28 * k), (x - 4 * k, y - 28 * k), (x - 12 * k, y - 15 * k)]), 3)
    s.part("bill", both(poly([(x - 20 * k, y - 44 * k), (x - 38 * k, y - 39 * k), (x - 20 * k, y - 37 * k)]), poly([(x - 20 * k, y - 37 * k), (x - 34 * k, y - (35 - f * 3) * k), (x - 20 * k, y - 34 * k)])), 2)
    s.part("trim", ell(x - 15 * k, y - 43 * k, 4 * k, 4 * k), 1)
    s.dots(OUT, [(round(x - 16 * k) + i, round(y - 43 * k) + j) for i in (0, 1) for j in (0, 1)])


def wind(s, lines, f):
    for x, y, long in lines:
        s.dots((226, 232, 255), [(x + i + f * 6, y + round(math.sin(i / 9) * 2)) for i in range(long)])


def snore(f):
    s = scene(*DARK, stars=16, seed=31, f=f)
    glow(s, 62, 66, 90, (255, 220, 140), 0.35)
    moon(s, 62, 66 + f * 2, 44 + f * 2, shut=True, open_mouth=True)
    wind(s, ((118, 62, 60), (124, 82, 90), (116, 100, 70), (200, 58, 50), (230, 96, 60)), f)
    sheep(s, 216, 66 - f * 5, 1.15)
    for x, y, r in ((160, 40, 8), (270, 38, 7), (178, 118, 7)):
        star(s, x + f * 7, y + f * 4, r)
    s.part("wood", both(poly([(330, 112), (236, 126), (236, 132), (330, 126)]), box(300, 60, 324, 190)), 5)
    owl(s, 262, 128, 1.1)
    hill(s, "hill", 164, 8, 20)
    duckling(s, 100, 172, 1, face=1)
    return s


def tickle(f):
    s = scene(*DARK, stars=26, seed=33, f=f)
    glow(s, 214, 84, 130, (255, 220, 140), 0.4)
    moon(s, 214, 84, 64, shut=not f, open_mouth=bool(f))
    s.part("hill", poly([(-4, 190), (-4, 150), (60, 128), (124, 122), (150, 150), (190, 190)]), 12)
    duckling(s, 88, 126, 1.5)
    x, y = 188 + f * 4, 96 - f * 6  # a long feather, right under the nose
    s.part("trim", poly([(116, 100), (150, 92), (x - 14, y - 4), (x, y), (x - 10, y + 7), (150, 104)]), 4)
    s.dots(RAMP["trim"][0], [(116 + i, round(100 + (y - 100) * i / (x - 116))) for i in range(int(x - 116))])
    return s


def sneeze(f):
    s = scene((44, 34, 110), (90, 60, 160), (170, 100, 180), stars=10, seed=35, f=f)
    for i in range(28):  # rays from the big ACHOO
        a = i / 28 * 2 * math.pi + f * 0.1
        s.part("moon", poly([(74, 84), (74 + math.cos(a) * 330, 84 + math.sin(a) * 330), (74 + math.cos(a + 0.09) * 330, 84 + math.sin(a + 0.09) * 330)]), 1, False)
    moon(s, 74, 84, 50 - f * 3, shut=True)
    s.part("fox", ell(76, 108, 15 + f * 2, 13 + f * 2), 3)
    rng = np.random.default_rng(8)
    for i in range(46):
        x, y = 130 + rng.random() * 186 + f * 6, 6 + rng.random() * 168
        s.part(("coat", "teal", "berry", "trim")[i % 4], ell(x, y, 2.600, 2.600), 1)
    for x, y, r in ((160, 34, 9), (292, 54, 10), (180, 146, 8), (272, 150, 9)):
        star(s, x + f * 5, y, r)
    duckling(s, 232, 112 - f * 6, 1.5, face=-1)
    sheep(s, 286, 116 + f * 4, 0.9, -1)
    return s


def bao3b(f):
    s = scene((120, 196, 232), (160, 220, 240), (214, 240, 244), low=130)
    s.part("moon", ell(40, 30, 17, 17), 7)
    cloud(s, 150, 30, 1, "snowy")
    cloud(s, 288, 46, 0.8, "snowy")
    sea(s, 122, f)
    bao(s, 110, 109 + f, 1.35, sad=True)
    cup(s, 132, 146 + f, 1.7)
    gull(s, 186, 109 + f, 1.35, f)
    sea(s, 154, f)
    return s


def launch(f):
    s = scene((120, 196, 232), (160, 220, 240), (214, 240, 244), low=140)
    cloud(s, 60, 60, 1.1, "snowy")
    cloud(s, 270, 90, 0.9, "snowy")
    up = f * 5
    s.part("glass", both(poly([(140, 150), (178, 150), (170, 66 - up), (148, 66 - up)]), ell(136, 70 - up, 14, 9), ell(182, 70 - up, 14, 9), ell(159, 64 - up, 20, 9)), 6)
    bao(s, 152, 42 - up, 1.05)
    cup(s, 160, 62 - up, 1.05)
    wind(s, ((90, 96, 16), (216, 80, 18), (100, 40, 12)), f)
    gull(s, 262, 72 + up, 0.95, 1 - f)
    s.part("whale", both(ell(160, 166, 88, 32), poly([(236, 160), (262, 126), (280, 118 + f * 3), (276, 138), (288, 150), (256, 172)])), 14)
    eyes(s, 112, 156, 0)
    eyes(s, 113, 156, 0)
    cheeks(s, 122, 164, 0, (244, 150, 180))
    s.dots(OUT, [(88 + i, 166 + round(math.sin(i / 7) * 3)) for i in range(20)])
    sea(s, 168, f)
    return s


def fly(f):
    s = scene(*NIGHT, stars=34, seed=37, f=f)
    moon(s, 52, 36, 20)
    s.part("stone", both(ell(260, 156, 58, 20), ell(290, 150, 40, 22)), 8)
    s.part("trim", poly([(244, 146), (280, 146), (274, 88), (250, 88)]), 6)
    s.part("red", poly([(246, 124), (278, 124), (276, 106), (248, 106)]), 4)
    s.part("moon", box(253, 72, 271, 87), 3)
    s.part("red", both(poly([(247, 73), (262, 58), (277, 73)]), box(247, 86, 277, 90)), 3)
    for i, colour in enumerate((RAMP["red"][1], RAMP["coat"][2], RAMP["teal"][2])):
        s.dots(colour, [(x, round(150 - 104 * math.sin(x / 176 * 1.57) + i * 4 + j)) for x in range(0, 150) for j in range(4)])
    bao(s, 170, 62 + f * 3, 1.25)
    cup(s, 180, 86 + f * 3, 1.25)
    wind(s, ((96, 70, 22), (106, 92, 18)), f)
    sea(s, 154, f)
    return s


def heads(s, x, y, r, f, turn):
    """Bruno, the fox and the hare, stuck in a ball of snow."""
    s.part("snowy", ell(x, y, r, r), r * 0.6)
    put = lambda a, d: (x + math.cos(a + turn) * r * d, y + math.sin(a + turn) * r * d)
    bx, by = put(-1.9, 0.62)
    s.part("bear", both(ell(bx - 13, by - 14, 6, 6), ell(bx + 13, by - 14, 6, 6), ell(bx, by, 19, 17)), 7)
    s.part("cream", ell(bx, by + 6, 9, 7), 3)
    s.part("dark", both(ell(bx, by + 2, 3, 2.500), ell(bx, by + 9, 3, 3)), 1)
    eyes(s, round(bx), round(by - 3), 8)
    fx, fy = put(-0.2, 0.62)
    s.part("fox", both(poly([(fx - 11, fy - 5), (fx - 10, fy - 19), (fx - 2, fy - 9)]), poly([(fx + 11, fy - 5), (fx + 10, fy - 19), (fx + 2, fy - 9)]), ell(fx, fy, 13, 10)), 5)
    s.part("cream", both(ell(fx - 5, fy + 5, 6, 4), ell(fx + 5, fy + 5, 6, 4)), 2, False)
    s.part("dark", ell(fx, fy + 3, 2, 2), 1)
    eyes(s, round(fx), round(fy - 2), 6)
    hx, hy = put(1.75, 0.55)
    s.part("hare", both(ell(hx - 5, hy - 16, 3.500, 10), ell(hx + 5, hy - 16, 3.500, 10), ell(hx, hy, 12, 10)), 4)
    eyes(s, round(hx), round(hy - 2), 5)
    s.part("berry", ell(hx, hy + 4, 3, 3), 1)


def roll(f):
    s = scene(*NIGHT, stars=20, seed=41, f=f)
    moon(s, 282, 30, 16)
    s.part("snowy", poly([(-4, 60), (90, 92), (200, 132), (324, 168), (324, 190), (-4, 190)]), 12)
    pine(s, 34, 78, 1.1)
    pine(s, 290, 164, 1.2)
    heads(s, 156, 66 + f * 4, 52, f, f * 0.5)
    wind(s, ((38, 34, 40), (20, 50, 50), (60, 20, 30)), f)
    for x, y, r in ((92, 100, 7), (76, 88, 5), (110, 112, 5), (60, 92, 4)):
        s.part("snowy", ell(x - f * 6, y - f * 8, r, r), 2)
    flakes(s, f, 40, 13)
    return s


def heap(f):
    s = scene(*NIGHT, stars=26, seed=43, f=f)
    hill(s, "snowy", 138, 6, 0)
    pine(s, 284, 150, 1.7)
    pine(s, 30, 148, 1.3)
    for i in range(12):
        a = -0.3 - i / 11 * 2.5
        s.part("snowy", ell(160 + math.cos(a) * (112 + f * 8), 148 + math.sin(a) * (96 + f * 8), 3 + i % 3, 3 + i % 3), 2)
    s.part("snowy", ell(160, 172, 108, 56), 16)
    for d in (-1, 1):  # Bruno is upside down
        s.part("bear", box(160 + d * 13 - 8, 84 + (f if d > 0 else -f) * 3, 160 + d * 13 + 8, 128), 5)
        s.part("bear", ell(160 + d * 14, 82 + (f if d > 0 else -f) * 3, 12, 8), 4)
        s.part("cream", ell(160 + d * 14, 81 + (f if d > 0 else -f) * 3, 6, 4), 2, False)
    s.part("snowy", ell(160, 134, 34, 13), 6)
    fox(s, 92, 158 - f * 5, 1.2)
    hare(s, 230, 158, 1.2)
    s.part("snowy", both(ell(92, 160, 28, 10), ell(230, 160, 26, 10)), 5)
    s.part("snowy", ell(92, 101 - f * 5, 9, 4), 2)
    return s


def bear8(f):
    s = bear6(f)
    s.part("wood", both(poly([(-4, 74), (74, 82), (74, 87), (-4, 84)])), 3)
    owl(s, 46, 82 - f * 3, 1.2)
    return s


# eight pages for every story, in the order of stories.js
BOOKS = {"moon": (moon1, moon2, snore, moon3, tickle, sneeze, moon5, moon6),
         "bao": (bao1, bao2, bao3b, bao3, bao4, launch, fly, bao6),
         "bear": (bear1, bear2, bear3, bear4, roll, heap, bear5, bear8)}
PAGES = {f"{key}{i + 1}": f for key, book in BOOKS.items() for i, f in enumerate(book)}


def popcorn(level):  # 0 is empty, 3 is full
    s = Art(46, 52)
    s.part("dark", ell(23, 21, 17, 4), 2)
    if level:
        top = {1: ((14, 20), (24, 19), (32, 20)), 2: ((11, 17), (20, 15), (29, 16), (35, 18), (25, 11)), 3: ((10, 16), (18, 13), (27, 13), (36, 16), (15, 8), (24, 6), (32, 9), (23, 14))}[level]
        for x, y in top:
            s.part("dough", both(ell(x - 2.500, y, 3.500, 3.500), ell(x + 2.500, y + 0.500, 3.500, 3.500), ell(x, y - 2.500, 3.500, 3)), 2)
            s.dots((255, 209, 92), [(x, y), (x + 1, y)])
    s.part("trim", poly([(5, 21), (41, 21), (36, 50), (10, 50)]), 6)
    for i in (0, 2, 4):
        a, b = 5 + i * 7.200, 5 + (i + 1) * 7.200
        s.part("red", poly([(a, 21), (b, 21), (10 + (i + 1) * 5.200, 50), (10 + i * 5.200, 50)]), 3, False)
    s.finish().save(f"ui/popcorn{level}.png")


def kernel(n):  # one piece of popcorn
    s = Art(20, 19)
    s.part("dough", both(*[ell(x, y, r, r) for x, y, r in (((7, 7, 4.500), (13, 7, 4.500), (6, 12, 4), (13, 12, 5)), ((10, 6, 4.500), (5, 10, 4), (14, 11, 4.500), (9, 13, 4)))[n]]), 4)
    s.part("coat", ell(9.500 + n, 10, 2.200, 2), 1, False)
    s.finish().save(f"ui/kernel{n}.png")


def job(task):
    name, f = task
    Image.fromarray(PAGES[name](f).px[..., :3]).quantize(96).save(f"stories/{name}{'ab'[f]}.png", optimize=True)


if __name__ == "__main__":
    os.makedirs("stories", exist_ok=True)
    for level in range(4):
        popcorn(level)
    kernel(0)
    kernel(1)
    with Pool(4) as pool:
        pool.map(job, [(n, f) for n in PAGES for f in (0, 1)], 2)
    if len(sys.argv) > 1:
        sheet = Image.new("RGB", (W * 8, H * 3 + 60), (90, 160, 110))
        for i, n in enumerate(PAGES):
            sheet.paste(Image.open(f"stories/{n}a.png").convert("RGB"), (i % 8 * W, i // 8 * H))
        for level in range(4):
            im = Image.open(f"ui/popcorn{level}.png")
            sheet.paste(im, (level * 60, H * 3 + 2), im)
        sheet.save(sys.argv[1])
