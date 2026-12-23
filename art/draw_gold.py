"""Own Villa: a garden where everything is made of gold. You build it with gold bars.
draw_world.py uses this file. All designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_park import face
from draw_pip import OUT, RAMP, both, ell, poly
from draw_street import WHITE, box, star

Art = None  # draw_world.py puts its drawing class here
RAMP.update({
    "au": [(204, 128, 12), (246, 186, 28), (255, 222, 74), (255, 248, 178)],     # bright yellow gold
    "au_deep": [(160, 88, 10), (214, 140, 20), (248, 190, 46), (255, 230, 120)],
    "au_pale": [(232, 182, 70), (252, 220, 112), (255, 242, 172), (255, 254, 232)],
    "au_rose": [(196, 96, 60), (236, 146, 92), (255, 190, 136), (255, 230, 196)],
    "ruby": [(140, 16, 58), (206, 34, 80), (246, 84, 112), (255, 190, 200)],
    "emer": [(12, 100, 78), (22, 154, 104), (78, 212, 142), (196, 255, 214)],
    "saph": [(26, 70, 168), (44, 112, 226), (104, 172, 255), (208, 236, 255)],
})
W, H = 1600, 1120
SPOTS = {"villa": (800, 450), "vault": (330, 450), "tree": (1270, 450), "statue": (520, 700), "fountain": (800, 712), "show": (1085, 700), "pool": (400, 990), "lion": (1200, 990)}
WIDE = {"villa": (380, 60), "vault": (150, 40), "tree": (60, 24), "statue": (92, 30), "fountain": (150, 44), "show": (110, 30), "pool": (250, 80), "lion": (150, 36)}


def gems(s, points, size=4):
    for i, (x, y) in enumerate(points):
        s.part(("ruby", "emer", "saph")[i % 3], poly([(x, y - size), (x + size, y), (x, y + size), (x - size, y)]), 1)


def shine(s, x, y, long=14):  # a bright slanting stripe
    s.dots(WHITE, [(x + i + k, y - i) for i in range(long) for k in (0, 1, 5)])


def crown(s, x, y, k=1.0):
    s.part("au", poly([(x - 16 * k, y), (x - 18 * k, y - 16 * k), (x - 9 * k, y - 8 * k), (x, y - 20 * k), (x + 9 * k, y - 8 * k), (x + 18 * k, y - 16 * k), (x + 16 * k, y)]), 3)
    gems(s, [(x - 9 * k, y - 4), (x, y - 5), (x + 9 * k, y - 4)], 2.6 * k)


def own_villa(k):
    k = int(k)
    s = Art(460, 380)
    m, G = 230, 360

    def pane(x, y, w=11, h=17):
        s.part("au_pale", both(box(x - w - 3, y - h, x + w + 3, y + h + 3), ell(x, y - h, w + 3, w + 3)), 2)
        s.part("x_glass", both(box(x - w, y - h, x + w, y + h), ell(x, y - h, w, w)), 4)
        s.dots(WHITE, [(x - 6 + i + b, y + 4 - i) for i in range(10) for b in (0, 1)])
        s.part("au", box(x - 0.8, y - h - w, x + 0.8, y + h), 1, False)

    def dome(x, y, r, top="ruby"):
        s.part("au", poly([(x + r * math.cos(a) * (1.06 if math.sin(a) < 0.5 else 1), y - r * 1.12 * math.sin(a)) for a in [i / 20 * math.pi for i in range(21)]]), 7)
        for d in (-0.5, 0, 0.5):
            s.dots(RAMP["au"][0], [(x + d * r * math.sqrt(max(0, 1 - q * q)), y - r * 1.1 * q) for q in [i / 40 for i in range(38)]])
        s.part("au_deep", box(x - r - 4, y - 2, x + r + 4, y + 5), 2)
        s.part("au_pale", box(x - 1.6, y - r * 1.12 - 16, x + 1.6, y - r * 1.12), 1)
        s.part(top, ell(x, y - r * 1.12 - 18, 5, 5), 2)
        shine(s, int(x - r * 0.55), int(y - r * 0.35), int(r * 0.45))

    def tower(x, top, w, r, floors=2):
        s.part("au_pale", box(x - w, top, x + w, G - 10), 6)
        dome(x, top, r, "emer")
        for i in range(floors):
            pane(x, top + 40 + i * 56, 8, 13)
        s.part("au_deep", box(x - w - 3, G - 70, x + w + 3, G - 64), 2)

    wing = (0, 0, 118, 150, 176)[k - 1]
    if k == 5:  # high towers at the back
        for x in (m - 120, m + 120):
            tower(x, 96, 20, 25, 2)
    if k >= 3:
        s.part("au", box(m - wing, 214, m + wing, G - 10), 8)
        s.part("au_deep", box(m - wing - 6, 206, m + wing + 6, 217), 3)
        for x in range(int(m - wing), int(m + wing) + 1, 16):
            s.part("au_pale", ell(x, 204, 4, 5), 1)
        for d in (-1, 1):
            for x in range(76, wing - 14, 40):
                pane(m + d * x, 270, 12, 20)
                gems(s, [(m + d * x, 314)], 5)
    if k >= 4:
        for x in (m - wing, m + wing):
            tower(x, 188, 24, 29, 2)
    half = (66, 80, 76, 82, 88)[k - 1]
    top = (232, 186, 158, 140, 124)[k - 1]
    s.part("au", box(m - half, top, m + half, G - 10), 10)
    s.part("au_deep", box(m - half - 8, top - 8, m + half + 8, top + 4), 3)
    if k == 1:  # a little golden cottage
        s.part("au_deep", poly([(m - half - 16, top + 6), (m, top - 74), (m + half + 16, top + 6)]), 9)
        s.dots(RAMP["au_deep"][0], [(x, y) for y in range(top - 60, top + 4, 9) for x in range(m - half, m + half) if (x + y) % 15 < 8 and abs(x - m) < (y - top + 74) * 0.95])
        s.part("au", box(m + 34, top - 66, m + 50, top - 24), 3)
        gems(s, [(m, top - 30)], 9)
        for x in (m - 42, m + 42):
            pane(x, 288, 10, 14)
    elif k == 2:
        s.part("au_deep", poly([(m - half - 12, top + 2), (m - half + 22, top - 50), (m + half - 22, top - 50), (m + half + 12, top + 2)]), 8)
        dome(m, top - 46, 30)
        for x in (m - 52, m, m + 52):
            pane(x, 232, 10, 15)
        for x in (m - 54, m + 54):
            pane(x, 302, 10, 15)
    else:
        dome(m, top - 4, (54, 60, 66)[k - 3])
        for x in (m - 48, m, m + 48):
            pane(x, top + 42, 12, 18)
        face(s, m, top + 92, 26, 9)
        if k == 5:
            for d in (-1, 1):
                dome(m + d * 66, top - 2, 17, "saph")
    if k == 2:
        s.part("au_pale", box(m - half - 4, 256, m + half + 4, 262), 2)
    # columns, the door with a ruby, and the steps
    for d in (-1, 1):
        x = m + d * 30
        s.part("au_pale", box(x - 5, 296, x + 5, G - 12), 3)
        s.part("au_deep", both(box(x - 8, 292, x + 8, 298), box(x - 8, G - 17, x + 8, G - 11)), 2)
    s.part("au_deep", poly([(m - 42, 294), (m, 272), (m + 42, 294)]), 4)
    gems(s, [(m, 286)], 5)
    s.part("au_pale", both(box(m - 20, 312, m + 20, G - 10), ell(m, 312, 20, 12)), 3)
    s.part("ruby", both(box(m - 16, 314, m + 16, G - 10), ell(m, 314, 16, 9)), 4)
    s.dots(RAMP["ruby"][0], [(m, y) for y in range(306, G - 10)])
    s.part("au", both(ell(m - 5, 332, 2.4, 2.4), ell(m + 5, 332, 2.4, 2.4)), 1)
    for i, w in enumerate((48, 58)):
        s.part("au_pale", box(m - w, G - 11 + i * 6, m + w, G - 4 + i * 6), 2)
    edge = max(half, wing + (24 if k >= 4 else 0))
    for d in (-1, 1):
        s.part("au", ell(m + d * (edge + 4), G - 14, 15, 14), 4)
        gems(s, [(m + d * (edge - 2), G - 18), (m + d * (edge + 9), G - 14)], 3)
    return s, (m, G - 3)


def own_vault(k):  # a piggy bank of gold. It gets bigger, and richer
    k = int(k)
    s = Art(250, 220)
    m, G = 125, 206
    r = (44, 60, 74)[k - 1]
    y = G - 14 - r * 0.86
    for d in (-1, 1):
        s.part("au_deep", both(box(m + d * r * 0.52 - 9, G - 22, m + d * r * 0.52 + 9, G - 4)), 3)
        s.part("au", both(poly([(m + d * r * 0.36, y - r * 0.62), (m + d * r * 0.86, y - r * 1.12), (m + d * r * 0.9, y - r * 0.42)])), 4)
        s.part("au_rose", poly([(m + d * r * 0.52, y - r * 0.66), (m + d * r * 0.8, y - r * 0.94), (m + d * r * 0.82, y - r * 0.56)]), 2, False)
    s.part("au", ell(m, y, r * 1.1, r * 0.9), 12)
    shine(s, int(m - r * 0.8), int(y - r * 0.1), int(r * 0.4))
    s.part("dark", box(m - r * 0.26, y - r * 0.8, m + r * 0.26, y - r * 0.72), 1)
    e = r * 0.4
    for d in (-1, 1):
        s.part("dark", ell(m + d * e, y - r * 0.12, r * 0.13, r * 0.17), 2, False)
        s.part("s_white", ell(m + d * e - 2, y - r * 0.18, r * 0.05, r * 0.06), 1, False)
        s.part("s_pink", ell(m + d * r * 0.66, y + r * 0.16, r * 0.15, r * 0.09), 1, False)
    s.part("au_rose", ell(m, y + r * 0.16, r * 0.28, r * 0.19), 4)
    for d in (-1, 1):
        s.part("au_deep", ell(m + d * r * 0.1, y + r * 0.16, r * 0.045, r * 0.08), 1, False)
    s.dots(OUT, [(m + i, y + r * 0.44 + (0 if abs(i) > 3 else 1)) for i in range(-5, 6)])
    if k >= 2:
        crown(s, m, y - r * 0.84, 1 + (k - 2) * 0.35)
    for i in range((3, 5, 7)[k - 1]):  # bars at its feet
        x = m + (i - ((3, 5, 7)[k - 1] - 1) / 2) * 27
        s.part("au_pale", poly([(x - 14, G), (x - 10, G - 10), (x + 10, G - 10), (x + 14, G)]), 3)
    return s, (m, G - 1)


def own_tree(k):  # it grows gold bars
    k = int(k)
    s = Art(240, 260)
    m, G = 120, 246
    r = (36, 50, 62)[k - 1]
    top = G - (92, 122, 150)[k - 1]
    w = 6 + k * 2.4
    s.part("au_deep", poly([(m - w * 1.8, G - 6), (m - w, G - 34), (m - w * 0.8, top), (m + w * 0.8, top), (m + w, G - 34), (m + w * 1.8, G - 6)]), 5)
    s.part("au_deep", both(poly([(m - 2, top + 34), (m - r * 0.8, top + 2), (m - r * 0.7, top - 4), (m + 2, top + 22)]), poly([(m + 2, top + 34), (m + r * 0.8, top + 2), (m + r * 0.7, top - 4), (m - 2, top + 22)])), 3)
    puffs = [(-0.95, 0.08, 0.62), (0.95, 0.08, 0.62), (-0.5, -0.55, 0.7), (0.52, -0.55, 0.7), (0, -0.05, 0.8), (0, -1.0, 0.58)]
    for i, (dx, dy, q) in enumerate(puffs):
        s.part("au" if i % 2 else "au_pale", ell(m + dx * r, top + dy * r, q * r, q * r * 0.86), 8)
    for i, (dx, dy) in enumerate([(-1.05, 0.2), (0.98, 0.16), (-0.42, -0.62), (0.5, -0.5), (0.02, -1.02), (-0.5, 0.36), (0.5, 0.4)][:3 + k * 2 - 2]):
        x, y = m + dx * r, top + dy * r
        if i % 2:
            gems(s, [(x, y)] if i % 4 == 1 else [(x, y)], 6)
        else:
            s.part("au_deep", poly([(x - 12, y + 6), (x - 8, y - 5), (x + 8, y - 5), (x + 12, y + 6)]), 3)
            s.dots(WHITE, [(x - 6 + j, y - 3) for j in range(6)])
    face(s, m, G - 52 if k > 1 else G - 44, 9 + k, 7)
    s.part("au_pale", ell(m, G - 5, 34 + k * 8, 7), 3)
    gems(s, [(m - 26 - k * 5, G - 6), (m, G - 3), (m + 26 + k * 5, G - 6)], 3)
    return s, (m, G - 1)


def own_statue(k):  # the foot. The game puts you on top, in gold
    k = int(k)
    s = Art(150, 90)
    m, G = 75, 84
    for i in range(k + 1):
        w = 60 - i * 9 if k > 1 else 46 - i * 9
        y = G - i * (17 if k > 1 else 16)
        s.part(("au_deep", "au", "au_pale", "au")[i], box(m - w, y - 17, m + w, y), 5)
    s.part("ruby", box(m - 16, G - 14, m + 16, G - 5), 2)
    s.part("au_pale", star(m, G - 10, 5), 1, False)
    if k >= 2:
        gems(s, [(m - 44, G - 8), (m + 44, G - 8), (m - 32, G - 8), (m + 32, G - 8)], 4)
    return s, (m, G - 1)


def own_fountain(k):
    k = int(k)
    s = Art(230, 210)
    m, G = 115, 198
    w = (62, 80, 98)[k - 1]
    s.part("au_deep", both(ell(m, G - 14, w, 17), box(m - w, G - 28, m + w, G - 14)), 5)
    s.part("au_pale", ell(m, G - 29, w, 15), 4)
    s.part("s_cyan", ell(m, G - 29, w - 8, 11), 5)
    y = G - 30
    for i in range(k):
        up = 40 - i * 4
        bowl = w * (0.62 - i * 0.17)
        s.part("au", poly([(m - 8 + i, y), (m - 5, y - up * 0.5), (m - 7, y - up), (m + 7, y - up), (m + 5, y - up * 0.5), (m + 8 - i, y)]), 4)
        y -= up
        s.part("au", both(poly([(m - bowl, y - 8), (m + bowl, y - 8), (m + bowl * 0.4, y + 6), (m - bowl * 0.4, y + 6)])), 4)
        s.part("au_pale", ell(m, y - 8, bowl, 7), 3)
        s.part("s_cyan", ell(m, y - 8, bowl - 6, 4), 2)
        y -= 9
    s.part("au", both(ell(m, y - 13, 11, 9), poly([(m - 9, y - 16), (m - 9, y - 28), (m - 2, y - 20)]), poly([(m + 9, y - 16), (m + 9, y - 28), (m + 2, y - 20)])), 4)  # a little cat on top
    s.dots(OUT, [(m - 4, y - 13), (m - 4, y - 12), (m + 4, y - 13), (m + 4, y - 12), (m, y - 9)])
    gems(s, [(m + d * w * 0.24, G - 12) for d in range(-3, 4)], 4)
    return s, (m, G - 1)


def own_show(k):  # golden fireworks
    k = int(k)
    s = Art(190, 190)
    m, G = 95, 180
    s.part("au_deep", box(m - 58, G - 20, m + 58, G), 5)
    s.part("au_pale", box(m - 62, G - 25, m + 62, G - 17), 2)
    gems(s, [(m - 40 + i * 20, G - 8) for i in range(5)], 4)
    for i, x in enumerate(((0,), (-28, 28), (-38, 0, 38))[k - 1]):
        top = G - (84, 92, 104)[k - 1] - (24 if k == 3 and x == 0 else 0)
        s.part(("ruby", "saph", "emer")[i], both(poly([(m + x - 12, G - 32), (m + x - 21, G - 24), (m + x - 12, G - 52)]), poly([(m + x + 12, G - 32), (m + x + 21, G - 24), (m + x + 12, G - 52)])), 2)
        s.part("au", box(m + x - 12, top + 16, m + x + 12, G - 25), 6)
        s.part(("ruby", "saph", "emer")[i], poly([(m + x - 15, top + 18), (m + x, top - 8), (m + x + 15, top + 18)]), 4)
        s.dots(WHITE, [(m + x + d, y) for y in range(top + 40, G - 26) for d in range(-10, 11) if (y + d) % 16 < 4])
        face(s, m + x, top + 30, 6, 4)
    return s, (m, G - 1)


def own_pool(k):
    k = int(k)
    s = Art(330, 160)
    m, y = 165, 92
    w, h = ((104, 34), (124, 42), (146, 50))[k - 1]
    s.part("au_deep", ell(m, y + 7, w + 14, h + 11), 5)
    s.part("au", ell(m, y, w + 14, h + 11), 6)
    s.part("s_cyan", ell(m, y, w, h), 10)
    s.dots(WHITE, [(m - w * 0.6 + i + (j % 3) * 46, y - h * 0.4 + j * 9) for j in range(7) for i in range(16) if ((m - w * 0.6 + i + (j % 3) * 46 - m) / w) ** 2 + ((j * 9 - h * 0.4) / h) ** 2 < 0.7])
    gems(s, [(m + (w + 7) * math.cos(a), y + (h + 6) * math.sin(a)) for a in [i / 14 * 6.283 for i in range(14)]], 4)
    x = m + w * 0.42  # a golden duck to float on
    s.part("au", both(ell(x, y + 4, 27, 11)), 5)
    s.part("au", both(ell(x + 13, y - 16, 12, 12), box(x + 6, y - 14, x + 18, y + 2)), 5)
    s.part("au_rose", poly([(x + 23, y - 17), (x + 34, y - 13), (x + 23, y - 9)]), 2)
    s.dots(OUT, [(x + 16 + i, y - 19 + j) for i in (0, 1) for j in (0, 1, 2)])
    if k >= 2:
        for d in (-1, 1):
            s.part("au_pale", box(m - w * 0.5 + d * 9 - 1.6, y - h - 24, m - w * 0.5 + d * 9 + 1.6, y - h + 14), 1)
        for q in (0, 9, 18):
            s.part("au_pale", box(m - w * 0.5 - 9, y - h - 16 + q, m - w * 0.5 + 9, y - h - 13 + q), 1)
    if k == 3:
        crown(s, x + 13, y - 26, 0.7)
    return s, (m, y + h + 14)


def own_lion(k):  # a very proud, very soft lion
    k = int(k)
    s = Art(220, 230)
    m, G = 110, 216
    q = (0.72, 0.9, 1.08)[k - 1]
    s.part("au_deep", box(m - 66 * q, G - 18, m + 66 * q, G), 5)
    s.part("au_pale", box(m - 70 * q, G - 24, m + 70 * q, G - 15), 2)
    b = G - 24
    s.part("au", ell(m, b - 32 * q, 38 * q, 36 * q), 8)
    s.part("au", both(ell(m - 24 * q, b - 6 * q, 17 * q, 9 * q), ell(m + 24 * q, b - 6 * q, 17 * q, 9 * q)), 4)
    s.part("au_pale", both(ell(m - 11 * q, b - 7 * q, 11 * q, 9 * q), ell(m + 11 * q, b - 7 * q, 11 * q, 9 * q)), 3)
    y = b - 84 * q
    s.part("au_deep", both(*[ell(m + 44 * q * math.cos(a), y + 40 * q * math.sin(a), 15 * q, 15 * q) for a in [i / 12 * 6.283 for i in range(12)]]), 6)
    s.part("au", both(ell(m - 28 * q, y - 28 * q, 11 * q, 11 * q), ell(m + 28 * q, y - 28 * q, 11 * q, 11 * q)), 3)
    s.part("au_pale", ell(m, y, 40 * q, 35 * q), 8)
    for d in (-1, 1):
        s.part("dark", ell(m + d * 17 * q, y - 1, 6.4 * q, 8.4 * q), 2, False)
        s.part("s_white", ell(m + d * 17 * q - 2, y - 4 * q, 2.4 * q, 2.8 * q), 1, False)
        s.part("s_pink", ell(m + d * 27 * q, y + 13 * q, 7 * q, 4 * q), 1, False)
    s.part("au_rose", poly([(m - 5 * q, y + 8 * q), (m + 5 * q, y + 8 * q), (m, y + 13 * q)]), 1)
    s.dots(OUT, [(m + i, y + 17 * q - abs(abs(i) - 4) * 0.6) for i in range(-8, 9)])
    gems(s, [(m, b - 44 * q)], 7 * q)
    if k >= 2:
        crown(s, m, y - 32 * q, 1.1 * q)
    if k == 3:
        gems(s, [(m - 50 + i * 20, G - 6) for i in range(6)], 4)
    return s, (m, G - 1)


# ---------- what is always there ----------
def goldbank():  # the gold shop, with a bar on the roof
    s = Art(230, 220)
    m, G = 115, 208
    s.part("au_pale", box(28, 92, 202, G - 6), 9)
    s.part("au_deep", box(20, 84, 210, 97), 3)
    s.part("au", poly([(48, 84), (66, 34), (164, 34), (182, 84)]), 10)  # the giant bar
    s.part("au_pale", poly([(66, 34), (74, 20), (156, 20), (164, 34)]), 4)
    face(s, m, 52, 18, 7)
    shine(s, 66, 76, 16)
    s.part("ruby", both(*[both(box(28 + i * 29, 97, 57 + i * 29, 113), ell(42.5 + i * 29, 113, 14.2, 7)) for i in range(0, 6, 2)]), 3)
    s.part("s_white", both(*[both(box(28 + i * 29, 97, 57 + i * 29, 113), ell(42.5 + i * 29, 113, 14.2, 7)) for i in range(1, 6, 2)]), 3)
    s.part("x_glass", box(42, 132, 86, 176), 5)
    s.part("x_glass", box(144, 132, 188, 176), 5)
    for x in (64, 166):
        for i, (dx, dy) in enumerate(((-12, 0), (12, 0), (0, -9))):
            s.part("au", poly([(x + dx - 11, 175 + dy), (x + dx - 8, 166 + dy), (x + dx + 8, 166 + dy), (x + dx + 11, 175 + dy)]), 2)
    s.part("au_deep", both(box(m - 21, 136, m + 21, G - 6), ell(m, 136, 21, 9)), 3)
    s.part("dark", box(m - 15, 140, m + 15, G - 6), 3)
    s.part("au_pale", box(16, G - 8, 214, G), 3)
    return s, (m, G - 1)


def goldtree():
    s = Art(70, 104)
    s.part("au_deep", box(31, 76, 39, 100), 3)
    for y, r, c in ((66, 26, "au"), (44, 21, "au_pale"), (24, 15, "au")):
        s.part(c, ell(35, y, r, r * 0.74), 6)
    gems(s, [(22, 66), (46, 60), (32, 42), (38, 22)], 3)
    return s, (35, 100)


def goldlamp():
    s = Art(40, 110)
    s.part("au_deep", box(18, 34, 22, 104), 2)
    s.part("au_deep", ell(20, 104, 10, 4), 2)
    s.part("au", ell(20, 22, 12, 12), 5)
    s.part("au_pale", ell(18, 19, 6, 6), 2, False)
    s.part("au_deep", poly([(12, 11), (20, 2), (28, 11)]), 2)
    return s, (20, 105)


def goldbench():
    s = Art(90, 56)
    s.part("au_deep", both(box(12, 34, 18, 52), box(72, 34, 78, 52)), 2)
    s.part("au", both(box(8, 10, 82, 28), ell(45, 11, 24, 8)), 5)
    s.part("ruby", box(6, 28, 84, 38), 3)
    gems(s, [(45, 14)], 5)
    return s, (45, 51)


def ownsign():
    s = Art(84, 78)
    s.part("au_deep", both(box(18, 34, 23, 74), box(61, 34, 66, 74)), 2)
    s.part("au", box(4, 6, 80, 46), 5)
    s.part("au_pale", box(9, 11, 75, 41), 2, False)
    s.part("au_deep", poly([(28, 33), (33, 20), (51, 20), (56, 33)]), 3)
    s.dots(WHITE, [(36 + i, 23) for i in range(9)])
    return s, (42, 74)


def goldthrone():
    s = Art(120, 150)
    s.part("au", both(box(22, 30, 98, 104), ell(60, 32, 38, 24)), 8)
    s.part("ruby", both(box(33, 40, 87, 96), ell(60, 42, 27, 17)), 6)
    s.part("ruby", box(20, 94, 100, 116), 5)
    s.part("au_pale", both(box(10, 78, 26, 142), box(94, 78, 110, 142)), 4)
    s.part("au", both(ell(18, 77, 11, 8), ell(102, 77, 11, 8)), 3)
    s.part("au_deep", box(22, 114, 98, 138), 4)
    crown(s, 60, 14, 0.72)
    gems(s, [(60 + d * 16, 126) for d in (-1, 0, 1)], 5)
    return s, (60, 141)


def ground(theme):
    rng = np.random.default_rng(777)
    y, x = np.mgrid[0:H, 0:W].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((H, W)), size))
    fine, wide = noise(4), noise(30)
    px = np.zeros((H, W, 3), np.uint8)
    px[:] = (255, 216, 78)  # golden grass
    px[wide > 0.15] = (255, 224, 100)
    px[wide < -0.25] = (250, 204, 60)
    px[fine > 0.42] = (255, 236, 134)
    px[fine < -0.46] = (240, 186, 44)
    for _ in range(900):  # blades
        gx, gy = rng.integers(4, W - 4), rng.integers(130, H - 6)
        for i in range(4):
            px[gy - i, gx + (i // 2)] = (232, 172, 32)
            px[gy - i, gx + 3 - (i // 3)] = (255, 244, 170)
    # paths of golden tiles between marble edges
    way = np.minimum.reduce([np.abs(y - 800) - 46, np.maximum(np.abs(x - 800) - 58, 470 - y), np.maximum(np.abs(y - 486) - 30, np.abs(x - 800) - 500)])
    round_ = np.hypot((x - 800) / 1.0, (y - 716) / 0.62) - 226
    d = np.minimum(way, round_)
    for key in SPOTS:
        sx, sy = SPOTS[key]
        w, h = WIDE[key]
        d = np.minimum(d, np.maximum(np.abs(x - sx) - w / 2 - 34, np.abs(y - sy + h / 2 - 8) - h / 2 - 26))
    d = np.minimum(d, np.maximum(np.abs(x - 205) - 70, np.abs(y - 740) - 40))
    d = np.minimum(d, np.maximum(np.abs(x - 1410) - 66, np.abs(y - 730) - 40))
    px[d < 12] = (204, 136, 20)
    px[d < 10] = (255, 250, 236)
    px[(d < 10) & ((x + y) % 30 < 2)] = (232, 214, 190)
    px[d < 2] = (190, 118, 16)
    on = d < 0
    tile = ((x // 32) + (y // 22)) % 2 == 0
    px[on] = (250, 196, 44)
    px[on & tile] = (255, 210, 70)
    px[on & ((x % 32 < 1) | (y % 22 < 1))] = (214, 146, 22)
    px[on & ((x % 32 == 1) | (y % 22 == 1))] = (255, 238, 150)
    px[on & tile & ((x + y * 2) % 230 < 6)] = (255, 252, 220)
    for q, c in ((150, (214, 146, 22)), (147, (255, 244, 190)), (138, (214, 60, 92)), (132, (255, 244, 190))):  # a ring around the fountain
        px[np.abs(np.hypot(x - 800, (y - 700) / 0.62) - 150) < (150 - q) * 0 + {150: 13, 147: 11, 138: 5, 132: 2}[q]] = c
    # a hedge of gold along the top
    px[:96] = (226, 160, 26)
    for row in (8, 36, 64, 92):
        for i in range(row % 3 * 9 - 26, W + 26, 26):
            for r, c in ((25, OUT), (23, (232, 168, 30)), (17, (255, 212, 72)), (8, (255, 244, 170))):
                px[(x - i) ** 2 + (y - row) ** 2 < r * r] = c
    if theme != "normal":
        spots = rng.random((H, W)) > 0.9985  # snow, or red paper
        px[nd.binary_dilation(spots, iterations=2) & ~on] = (255, 255, 255) if theme == "xmas" else (226, 60, 60)
    Image.fromarray(px).quantize(110).save(f"world/{theme}/ownvilla.png")


SPRITES = {f.__name__: (f, "") for f in (goldbank, goldtree, goldlamp, goldbench, ownsign, goldthrone)}
SPRITES.update({f"{f.__name__}{k}": (f, str(k)) for f, n in ((own_villa, 5), (own_vault, 3), (own_tree, 3), (own_statue, 3), (own_fountain, 3), (own_show, 3), (own_pool, 3), (own_lion, 3)) for k in range(1, n + 1)})


def loose():
    s = Art(60, 34)
    s.part("au", poly([(2, 32), (12, 8), (48, 8), (58, 32)]), 6)
    s.part("au_pale", poly([(12, 8), (17, 2), (43, 2), (48, 8)]), 2)
    shine(s, 18, 26, 10)
    s.finish().save("gold/bar.png")


def layout():
    trees = [["goldtree", x, 150 + (x * 3) % 20, 20, 10, ""] for x in range(40, W, 78) if min(abs(x - q) for q in (800, 330, 1270)) > 60 and abs(x - 800) > 250]
    trees += [["goldtree", x, y, 20, 10, ""] for x, y in ((50, 560), (560, 560), (1040, 560), (1470, 560), (1540, 640), (1290, 640), (60, 930), (140, 1010), (80, 1090), (650, 960), (660, 1080), (950, 960), (940, 1080), (1420, 930), (1520, 1000), (1460, 1090), (1330, 1095))]
    bits = [["goldlamp", x, y, 14, 8, ""] for x, y in ((420, 744), (650, 744), (950, 744), (1180, 744), (1400, 744), (725, 900), (875, 900), (725, 1060), (875, 1060))]
    bits += [["goldbench", x, 870, 70, 10, "bench"] for x in (230, 560, 1040, 1420)]
    return {"ownvilla": {"w": W, "h": H, "title": "Own Villa", "solid": [[0, 0, W, 116]], "spots": SPOTS,
                         "props": [["goldbank", 205, 700, 176, 44, "goldbank"], ["goldthrone", 1410, 716, 96, 30, "throne"], *[["ownsign", *SPOTS[k], *WIDE[k], "own_" + k] for k in SPOTS], *trees, *bits],
                         "exits": [{"area": [0, 755, 26, 90], "dir": [-1, 0], "to": "bay", "at": [2106, 452], "label": "Coral Bay"}]}}


if __name__ == "__main__":  # a sheet with everything, to look at
    import sys
    import draw_world
    Art = draw_world.Art
    sheet = Image.new("RGBA", (1700, 1500), (120, 160, 140, 255))
    a = b = tall = 0
    for f, arg in SPRITES.values():
        im = (f(arg) if arg else f())[0].finish()
        im = im.crop(im.getbbox())
        if a + im.width > 1700:
            a, b, tall = 0, b + tall + 6, 0
        if b + im.height < 1500:
            sheet.alpha_composite(im, (a, b))
        a += im.width + 6
        tall = max(tall, im.height)
    sheet.save(sys.argv[1])
