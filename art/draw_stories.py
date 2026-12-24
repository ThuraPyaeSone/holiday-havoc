"""Little actors and things for draw_shorts.py, and the popcorn bucket.
Run: python draw_stories.py -> ui/popcorn*.png and ui/kernel*.png"""
import math
import os
import sys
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


if __name__ == "__main__":
    for level in range(4):
        popcorn(level)
    kernel(0)
    kernel(1)
