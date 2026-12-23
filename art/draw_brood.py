"""Dragon valley: 14 kinds of small dragons, their eggs, six houses in three sizes, and what you need to raise them.
draw_world.py uses this file. All designs are original."""
import math
import os
from PIL import Image
from draw_pip import OUT, RAMP, both, ell, poly
from draw_space import tube
from draw_street import WHITE, box, star

Art = None  # draw_world.py puts its drawing class here
RAMP.update({
    "d_dawn": [(196, 96, 150), (244, 150, 176), (255, 204, 196), (255, 242, 220)], "d_night": [(34, 32, 92), (58, 60, 146), (100, 104, 200), (172, 176, 246)],
    "d_melon": [(24, 104, 72), (44, 156, 90), (98, 204, 116), (196, 246, 160)], "d_tea": [(128, 78, 62), (184, 124, 90), (226, 178, 134), (252, 226, 192)],
})
W, H = 1500, 1000
# body, belly, wings, horns
KINDS = {"leaf": ("l_green", "cream", "leaf", "s_bark"), "ember": ("ruby", "s_peach", "l_orange", "dark"), "wave": ("l_blue", "s_white", "s_cyan", "l_teal"), "cloud": ("l_white", "s_white", "l_blue", "s_banana"),
         "bloom": ("s_pink", "s_white", "blossom", "l_green"), "melon": ("d_melon", "ruby", "l_green", "s_bark"), "candy": ("l_lilac", "s_pink", "s_cyan", "s_pink"), "tea": ("d_tea", "cream", "s_peach", "s_choco"), "volt": ("s_banana", "s_white", "l_orange", "l_blue"), "frost": ("s_cyan", "s_white", "l_white", "ice"),
         "moon": ("d_night", "l_lilac", "l_lilac", "s_banana"), "crystal": ("c_amethyst", "s_pink", "c_sapphire", "s_cyan"), "rainbow": ("l_white", "s_banana", "s_pink", "au"), "gold": ("au", "au_pale", "au_rose", "ruby")}
HOUSES = ("garden", "volcano", "lagoon", "castle", "cave", "palace")
SPOTS = {"garden": (190, 350), "volcano": (480, 350), "lagoon": (1020, 350), "castle": (1310, 350), "cave": (190, 800), "palace": (1310, 800)}


def dragon(kind, flap, k=1.0):  # looks right; k = 1 is grown, 0.62 is a baby with a large head
    body, belly, wing, horn = KINDS[kind]
    young = k < 1
    w, h = round(104 * k) + 6, round(98 * k) + 8
    s = Art(w, h)
    X, Y = lambda x: x * k + 2, lambda y: y * k + 4
    E = lambda x, y, a, b: ell(X(x), Y(y), a * k, b * k)
    Q = lambda pts: poly([(X(x), Y(y)) for x, y in pts])
    T = lambda pts, r: tube([(X(x), Y(y)) for x, y in pts], tuple(q * k for q in r))
    up = -14 if flap else 6
    # tail, then the far wing
    s.part(body, T([(40, 78), (20, 82), (8, 68), (10, 54)], (9, 7, 5, 3)), 4)
    tip = {"ember": "l_orange", "bloom": "s_banana", "volt": "l_blue", "leaf": "leaf", "moon": "s_banana", "gold": "ruby"}.get(kind, wing)
    if kind in ("moon", "volt", "gold", "rainbow"):
        s.part(tip, star(X(10), Y(50), 9 * k), 2)
    elif kind == "ember":
        s.part("l_orange", both(E(10, 50, 7, 8), Q([(4, 48), (9, 32), (17, 48)])), 3)
        s.part("s_banana", E(10, 52, 3, 4), 1, False)
    elif kind in ("cloud", "candy"):
        s.part(tip, both(E(6, 52, 6, 6), E(14, 50, 6, 6), E(10, 44, 6, 6)), 3)
    else:
        s.part(tip, Q([(10, 38), (19, 52), (10, 60), (2, 52)]), 3)
    s.part(wing, Q([(46, 62), (34, 42 + up), (18, 34 + up), (21, 45 + up), (13, 48 + up), (21, 56 + up), (20, 64 + up * 0.5), (36, 72)]), 5)
    # feet and body
    for d in (-1, 1):
        s.part(body, E(56 + d * 11, 91, 9, 5), 3)
    s.part(body, E(56, 74, 21, 19), 7)
    s.part(belly, E(61, 78, 12, 14), 4, False)
    if kind == "melon":
        s.dots((60, 20, 40), [(X(x) + i, Y(y) + j) for x, y in ((57, 73), (65, 77), (59, 84), (66, 86)) for i in (0, 1) for j in (0, 1, 2)])
    if kind == "tea":
        s.dots((70, 36, 40), [(X(x) + i, Y(y) + j) for x, y in ((55, 82), (61, 86), (67, 82), (60, 79), (66, 88)) for i in (0, 1, 2) for j in (0, 1, 2)])
    for d, a in ((-1, 42), (1, 72)):
        s.part(body, E(a, 72, 5, 8), 2)
    # things behind the head
    if kind in ("cloud", "candy"):
        a, b = ("s_white", "s_white") if kind == "cloud" else ("s_pink", "s_cyan")
        s.part(a, both(E(32, 38, 13, 13), E(36, 20, 13, 12)), 5)
        s.part(b, both(E(54, 11, 14, 11), E(76, 16, 12, 11)), 5)
    if kind == "rainbow":
        for i, c in enumerate(("ruby", "l_orange", "s_banana", "l_green", "l_blue", "l_lilac")):
            s.part(c, E(56 - 35 * math.cos(i * 0.5 - 0.15), 34 - 31 * math.sin(i * 0.5 - 0.15), 10, 10), 3)
    if kind == "bloom":
        s.part("blossom", both(*[E(56 + 33 * math.cos(i * 0.785), 38 + 29 * math.sin(i * 0.785), 12, 11) for i in range(8)]), 4)
    # horns or ears
    for d in (-1, 1):
        x = 56 + d * 19
        if kind in ("wave", "frost"):
            s.part(wing, Q([(x - 4 * d, 32), (x + 19 * d, 17), (x + 17 * d, 28), (x + 22 * d, 34), (x + 6 * d, 44)]), 3)
        elif kind == "volt":
            s.part(horn, Q([(x - 6, 24), (x + 2 * d, 10), (x - 4 * d, 10), (x + 9 * d, -4), (x + 6 * d, 7), (x + 11 * d, 7), (x + 6, 24)]), 2)
        elif kind == "crystal":
            s.part(horn, Q([(x - 7, 24), (x - 3 + 4 * d, 1), (x + 5 + 4 * d, 6), (x + 7, 24)]), 3)
        else:
            s.part(horn, T([(x, 24), (x + 5 * d, 12), (x + 3 * d, 3)], (5, 4, 1.5)), 2)
    if kind == "crystal":
        s.part("s_pink", Q([(48, 20), (56, -3), (64, 20)]), 3)
    # the head, wide with round cheeks
    s.part(body, both(E(56, 38, 30, 25), E(63, 47, 24, 15)), 9)
    s.part(belly, E(66, 50, 15, 9), 3, False)
    if kind == "melon":
        for x in (36, 47, 58, 69):
            s.dots(RAMP["d_melon"][0], [(X(x) + (i // 3) % 2, Y(15) + i) for i in range(round(11 * k))])
    if kind == "frost":
        s.part("s_white", Q([(46, 14), (56, 0), (66, 14), (62, 23), (56, 17), (50, 23)]), 2)
    # eyes
    for x, r in ((48, 1), (76, 0.86)):
        s.part("dark", E(x, 37, 6.6 * r, 8.6), 1, False)
        s.part("s_white", E(x - 1.6, 33.5, 2.7 * r, 3.2), 1, False)
        s.part("s_cyan" if kind not in ("ember", "gold") else "s_banana", E(x + 1, 42, 2.8 * r, 2.2), 1, False)
    for x in (39, 83):
        s.part("s_pink" if body not in ("s_pink",) else "ruby", E(x, 47, 4.4, 2.6), 1, False)
    s.dots(OUT, [(X(63) - 2, Y(46)), (X(63) + 5, Y(46))])
    s.dots(OUT, [(X(64.5) + i, Y(52) + (1 if abs(i) < 3 else 0)) for i in range(-3 if young else -4, 4 if young else 5)])
    s.part("s_white", Q([(69, 53), (73, 53), (71, 57.5)]), 1, False)
    # a mark of its own
    if kind == "leaf":
        s.part("s_bark", T([(56, 15), (57, 6)], (1.6, 1.4)), 1)
        for d in (-1, 1):
            s.part("l_green", E(57 + d * 8, 5, 8, 4.5), 2)
    elif kind == "ember":
        s.part("l_orange", both(Q([(44, 18), (48, 0), (55, 10), (60, -4), (68, 18)])), 3)
        s.part("s_banana", Q([(51, 18), (57, 7), (62, 18)]), 1, False)
    elif kind == "wave":
        s.part("s_white", both(E(50, 14, 5, 4), E(57, 11, 6, 5), E(64, 14, 5, 4)), 2)
    elif kind == "bloom":
        s.part("s_banana", E(56, 13, 5, 5), 2)
    elif kind == "tea":
        s.part("s_white", both(E(48, 14, 9, 6), E(60, 11, 10, 7), E(68, 16, 7, 5)), 3)
        s.part("ruby", T([(60, 12), (67, -3)], (2.4, 2.4)), 1)
    elif kind == "moon":
        s.part("s_banana", E(56, 13, 8, 8), 3)
        s.part(body, E(60, 11, 6, 6), 2, False)
        s.dots((255, 240, 180), [(X(x), Y(y)) for x, y in ((36, 28), (42, 22), (74, 24), (50, 70), (42, 78), (72, 72))])
    elif kind in ("gold", "rainbow"):
        s.part("au", Q([(44, 19), (41, 3), (50, 10), (56, -1), (62, 10), (71, 3), (68, 19)]), 3)
        s.part("ruby" if kind == "gold" else "saph", E(56, 13, 3.4, 3.4), 1)
    # the near wing
    s.part(wing, Q([(42, 66), (26, 50 + up), (9, 46 + up), (14, 56 + up), (7, 62 + up), (17, 67 + up), (18, 76 + up * 0.5), (34, 77)]), 5)
    return s, (round(X(56)), round(Y(95)))


def egg(kind):
    body, belly, wing, horn = KINDS[kind]
    s = Art(48, 58)
    s.part(body, both(ell(24, 33, 19, 21), ell(24, 24, 14, 18)), 9)
    for x, y, r in ((16, 24, 4.5), (31, 32, 5.5), (18, 42, 4), (28, 15, 3.4)):
        if kind in ("moon", "gold", "rainbow", "volt"):
            s.part(horn if kind != "rainbow" else ("ruby", "l_green", "l_blue", "s_banana")[int(r * 2) % 4], star(x, y, r + 2), 1, False)
        else:
            s.part(belly if belly != body else wing, ell(x, y, r, r), 2, False)
    s.dots(WHITE, [(13 + i, 17 - i) for i in range(4)] + [(13, 20), (13, 21)])
    return s, (24, 55)


def door(s, x, y, ramp, r=17):
    s.part("s_white", both(ell(x, y - r, r + 4, r + 4), box(x - r - 4, y - r, x + r + 4, y)), 3)
    s.part("dark", both(ell(x, y - r, r, r), box(x - r, y - r, x + r, y)), 5)
    s.part(ramp, ell(x, y - 1, r + 6, 4), 2)


def look(s, x, y, gap=16):  # the houses are friendly too
    for d in (-1, 1):
        s.part("dark", ell(x + d * gap, y, 4.4, 6), 1, False)
        s.part("s_white", ell(x + d * gap - 1.4, y - 2, 1.8, 2.2), 1, False)
        s.part("s_pink", ell(x + d * (gap + 9), y + 7, 4, 2.4), 1, False)
    s.dots(OUT, [(x + i, y + 7 + (1 if abs(i) < 3 else 0)) for i in range(-4, 5)])


def garden(n):  # a mushroom, then a treehouse
    s = Art(220, 230)
    m, G = 110, 224
    s.part("s_bark", poly([(m - 36, G), (m - 28, 150), (m + 28, 150), (m + 36, G)]), 7)
    for x, y, r in ((m - 50, 130, 40), (m + 50, 130, 40), (m, 112, 54)) + (((m - 40, 82, 34), (m + 42, 82, 34)) if n > 1 else ()) + (((m, 54, 42),) if n > 2 else ()):
        s.part("leaf" if n < 3 else "l_green", ell(x, y, r, r * 0.76), 9)
    look(s, m, 126)
    door(s, m, G - 4, "l_green")
    for i, (x, y) in enumerate(((58, 118), (166, 124), (84, 148), (140, 96), (70, 84), (152, 76), (110, 62))[:3 + n * 2 - (n == 3) * 2]):
        s.part(("s_pink", "s_banana", "s_white")[i % 3], both(*[ell(x + 5 * math.cos(a * 1.257), y + 5 * math.sin(a * 1.257), 4, 4) for a in range(5)]), 1)
        s.part("l_orange", ell(x, y, 2.4, 2.4), 1, False)
    if n > 1:
        for d in (-1, 1):
            s.part("s_banana", ell(m + d * 74, 170, 7, 9), 3)
    return s, (m, G)


def volcano(n):
    s = Art(220, 230)
    m, G = 110, 224
    top = (120, 92, 62)[n - 1]
    s.part("x_brick", poly([(12, G), (44, 172), (m - 38, top), (m + 38, top), (176, 172), (208, G)]), 13)
    s.part("l_orange", both(ell(m, top, 38, 10), *[tube([(m + d, top), (m + d * 1.3, top + 22 + abs(d))], (8, 4)) for d in (-26, 0, 24)]), 4)
    s.part("s_banana", ell(m, top, 26, 5), 2, False)
    if n > 1:
        for d in (-1, 1):
            s.part("x_brick", poly([(m + d * 96, G), (m + d * 84, 166), (m + d * 64, 166), (m + d * 46, G)]), 5)
            s.part("l_orange", ell(m + d * 74, 166, 11, 4), 2)
    for i in range(n):
        s.part("s_pink" if i % 2 else "s_white", both(ell(m - 20 + i * 24, top - 26 - i * 9, 13, 10), ell(m - 8 + i * 24, top - 32 - i * 9, 12, 10)), 4)
    look(s, m, 152)
    door(s, m, G - 4, "l_orange")
    if n > 2:
        for d in (-1, 1):
            s.part("ruby", poly([(m + d * 50, 130), (m + d * 50, 96), (m + d * 76, 104), (m + d * 50, 113)]), 2)
    return s, (m, G)


def lagoon(n):  # a shell by the water
    s = Art(220, 230)
    m, G = 110, 224
    s.part("l_blue", ell(m, G - 12, 104, 13), 5)
    s.part("s_cyan", ell(m, G - 14, 88, 8), 2, False)
    r = 62 + n * 8
    for i in range(7):
        a = math.pi * (i + 0.5) / 7
        s.part("s_pink" if i % 2 else "s_white", poly([(m - 8, G - 14), (m + 8, G - 14), (m + r * 1.15 * math.cos(a - 0.2), G - 26 - r * 1.55 * math.sin(a - 0.2)), (m + r * 1.2 * math.cos(a), G - 26 - r * 1.68 * math.sin(a)), (m + r * 1.15 * math.cos(a + 0.2), G - 26 - r * 1.55 * math.sin(a + 0.2))]), 5)
    look(s, m, G - 84)
    door(s, m, G - 10, "s_cyan")
    if n > 1:
        for d in (-1, 1):
            s.part("x_coral", both(tube([(m + d * 88, G - 12), (m + d * 88, G - 60)], (6, 5)), tube([(m + d * 88, G - 34), (m + d * 100, G - 50)], (4, 4)), tube([(m + d * 88, G - 40), (m + d * 74, G - 58)], (4, 4))), 3)
    if n > 2:
        s.part("s_white", ell(m, G - 46 - r * 1.62, 15, 15), 5)
        s.part("s_banana", star(m, G - 46 - r * 1.62, 9), 1, False)
    return s, (m, G)


def castle(n):  # on a cloud
    s = Art(220, 230)
    m, G = 110, 224
    if n > 2:
        for i, c in enumerate(("ruby", "s_banana", "l_green", "l_blue", "l_lilac")):
            q = 102 - i * 7
            s.part(c, tube([(m + q * math.cos(a / 12 * math.pi), 142 - q * 1.05 * math.sin(a / 12 * math.pi)) for a in range(13)], (4.4,) * 13), 1, False)
    towers = [(m, 92, 34)] + ([(m - 58, 124, 20), (m + 58, 124, 20)] if n > 1 else [])
    for x, y, r in towers:
        y += 26 if n == 1 else 0
        s.part("l_white", box(x - r, y, x + r, G - 14), 7)
        s.part("l_lilac" if x == m else "l_blue", poly([(x - r - 8, y + 4), (x, y - r * 1.5), (x + r + 8, y + 4)]), 6)
        s.part("s_banana", star(x, y - r * 1.5 - 3, 8), 1)
        if x != m:
            s.part("x_glass", both(ell(x, y + 26, 7, 7), box(x - 7, y + 26, x + 7, y + 40)), 2)
    look(s, m, 146)
    s.part("s_white", both(*[ell(22 + i * 25, G - 14 + (i % 2) * 3, 20, 14) for i in range(8)]), 7)
    door(s, m, G - 6, "l_lilac")
    return s, (m, G)


def cave(n):  # crystals and the moon
    s = Art(220, 230)
    m, G = 110, 224
    tips = [(-66, 60, -14), (62, 70, 14), (-34, 104, -8), (36, 112, 9), (0, 140, 0)] + ([(-90, 44, -18), (90, 48, 18)] if n > 1 else [])
    for i, (dx, tall, lean) in enumerate(tips):
        tall *= 0.86 + n * 0.14
        s.part(("c_amethyst", "c_sapphire", "s_pink", "s_cyan", "l_lilac", "c_sapphire", "c_amethyst")[i], poly([(m + dx - 17, G - 30), (m + dx + lean - 15, G - 24 - tall), (m + dx + lean, G - 46 - tall), (m + dx + lean + 15, G - 24 - tall), (m + dx + 17, G - 30)]), 6)
    s.part("d_night", both(ell(m, G - 44, 74, 44), box(m - 86, G - 40, m + 86, G)), 10)
    s.dots((255, 240, 180), [(m + x + a, G - y + b) for x, y in ((-60, 40), (-44, 66), (54, 60), (66, 32), (30, 76)) for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))])
    look(s, m, G - 62)
    door(s, m, G - 4, "l_lilac")
    if n > 2:
        s.part("s_banana", ell(m, 26, 22, 22), 6)
        s.part("s_white", ell(m - 6, 20, 5, 5), 1, False)
    return s, (m, G)


def palace(n):  # everything gold
    s = Art(260, 250)
    m, G = 130, 244
    s.part("au_pale", box(24, 172, 236, G - 6), 8)
    s.part("au", both(box(16, 164, 244, 176), box(18, G - 10, 242, G)), 3)
    for d in (-1, 1):
        for q in (46, 84):
            s.part("s_white", box(m + d * q - 6, 176, m + d * q + 6, G - 8), 3)
        if n > 1:
            s.part("au", box(m + d * 92 - 17, 118, m + d * 92 + 17, 166), 5)
            s.part("ruby", both(ell(m + d * 92, 116, 23, 20), poly([(m + d * 92 - 8, 100), (m + d * 92, 78), (m + d * 92 + 8, 100)])), 5)
    s.part("au", box(m - 46, 118, m + 46, 166), 6)
    s.part("ruby" if n < 3 else "saph", both(ell(m, 110, 52, 42), poly([(m - 12, 72), (m, 40), (m + 12, 72)])), 10)
    s.part("au", both(ell(m, 40, 6, 6), box(m - 52, 112, m + 52, 122)), 2)
    if n > 2:
        s.part("s_banana", star(m, 24, 17), 3)
    look(s, m, 92, 18)
    door(s, m, G - 6, "au", 19)
    return s, (m, G)


def lovenest():  # two dragons meet here
    s = Art(200, 190)
    m, G = 100, 182
    for d in (-1, 1):
        s.part("s_pink", tube([(m + d * 84, G - 8), (m + d * 88, 90), (m + d * 60, 30), (m, 52)], (8, 7, 7, 7)), 4)
    s.part("s_white", both(*[ell(22 + i * 22, G - 14 + (i % 2) * 4, 19, 12) for i in range(8)]), 6)
    s.part("s_bark", ell(m, G - 24, 60, 15), 5)
    s.part("s_banana", ell(m, G - 30, 50, 10), 3)
    s.part("ruby", both(ell(m - 11, 32, 15, 14), ell(m + 11, 32, 15, 14), poly([(m - 25, 36), (m + 25, 36), (m, 64)])), 6)
    s.part("s_white", ell(m - 13, 27, 5, 4), 1, False)
    for x, y in ((18, 120), (22, 72), (178, 72), (182, 120), (54, 32), (148, 32)):
        s.part("s_white", both(*[ell(x + 5 * math.cos(a * 1.257), y + 5 * math.sin(a * 1.257), 4.4, 4.4) for a in range(5)]), 2)
        s.part("s_banana", ell(x, y, 3, 3), 1, False)
    return s, (m, G)


def hatchery():  # three warm nests; the game puts the eggs in
    s = Art(220, 90)
    s.part("s_white", both(*[ell(20 + i * 20, 70 + (i % 2) * 4, 18, 12) for i in range(10)]), 6)
    for x in (42, 110, 178):
        s.part("s_bark", ell(x, 62, 31, 14), 5)
        s.part("s_banana", ell(x, 56, 25, 8), 3)
    return s, (110, 84)


def eggstand():
    s = Art(150, 150)
    m, G = 75, 144
    for d in (-1, 1):
        s.part("s_bark", box(m + d * 56 - 4, 44, m + d * 56 + 4, G), 2)
    s.part("s_cyan", box(12, 98, 138, G - 4), 6)
    for i, c in enumerate(("l_green", "ruby", "l_blue", "l_white")):
        s.part(c, both(ell(30 + i * 30, 86, 11, 14)), 4)
        s.part("s_white", ell(27 + i * 30, 80, 3, 3), 1, False)
    s.part("s_white", box(8, 96, 142, 104), 2)
    for i in range(6):
        s.part("s_pink" if i % 2 else "s_white", both(box(6 + i * 23, 22, 29 + i * 23, 46), ell(17.5 + i * 23, 46, 11.5, 9)), 4)
    look(s, m, 116, 14)
    return s, (m, G)


def dragonbook():
    s = Art(120, 120)
    m, G = 60, 114
    s.part("s_bark", poly([(m - 14, G), (m - 8, 70), (m + 8, 70), (m + 14, G)]), 4)
    s.part("ruby", poly([(6, 34), (m, 44), (114, 34), (114, 78), (m, 88), (6, 78)]), 4)
    s.part("s_white", both(poly([(11, 28), (m, 39), (m, 82), (11, 72)]), poly([(109, 28), (m, 39), (m, 82), (109, 72)])), 4)
    s.part("l_green", ell(34, 52, 11, 11), 3)
    s.part("s_pink", star(86, 52, 12), 3)
    for x in (22, 74):
        s.dots((150, 140, 180), [(x + i, 68 + (i // 6 if x < 60 else -i // 6 + 4)) for i in range(24)])
    return s, (m, G)


def feastbowl():
    s = Art(130, 84)
    s.part("l_blue", poly([(8, 34), (122, 34), (102, 76), (28, 76)]), 7)
    for i, (x, c) in enumerate(((28, "ruby"), (50, "s_banana"), (72, "s_pink"), (94, "l_green"), (40, "l_orange"), (62, "ruby"), (84, "s_banana"))):
        s.part(c, star(x, 28 - (14 if i > 3 else 0), 14), 3)
    s.part("s_white", box(4, 32, 126, 41), 2)
    look(s, 65, 54, 14)
    return s, (65, 78)


def dragonpile():
    s = Art(150, 106)
    s.part("au", both(ell(75, 88, 70, 14), ell(75, 72, 52, 18), ell(75, 54, 32, 18)), 8)
    for i, (x, y) in enumerate(((30, 82), (54, 66), (84, 48), (106, 72), (70, 84), (122, 88), (92, 88), (64, 46))):
        s.part("s_banana", ell(x, y, 9, 6), 2)
        s.part("au", ell(x, y, 4, 2.4), 1, False)
    for x, y, c in ((44, 54, "ruby"), (100, 56, "saph"), (76, 68, "emer")):
        s.part(c, poly([(x - 9, y), (x - 4, y - 7), (x + 4, y - 7), (x + 9, y), (x, y + 10)]), 3)
    return s, (75, 98)


PLAIN = (lovenest, hatchery, eggstand, dragonbook, feastbowl, dragonpile)
SPRITES = {f.__name__: (f, "") for f in PLAIN}
SPRITES.update({f"den_{f.__name__}{n}": (f, n) for f in (garden, volcano, lagoon, castle, cave, palace) for n in (1, 2, 3)})


def loose():
    os.makedirs("brood", exist_ok=True)
    for kind in KINDS:
        egg(kind)[0].finish().save(f"brood/{kind}_egg.png")
        for flap in (0, 1):
            dragon(kind, flap)[0].finish().save(f"brood/{kind}{flap}.png")
            dragon(kind, flap, 0.6)[0].finish().save(f"brood/{kind}_s{flap}.png")


def ground(theme):
    import draw_dragon
    lawns = [(x, y + 30, 165, 84) for x, y in SPOTS.values()] + [(750, 330, 170, 78), (750, 610, 330, 150), (750, 850, 250, 90)]
    draw_dragon.sky(theme, "dragons", W, H, [(480, 800, 104, 52), (1020, 800, 104, 52)], lawns)


def layout():
    solid = [[0, 0, W, 176]]
    for cx in (480, 1020):
        for yy in range(756, 846, 12):
            half = 104 * math.sqrt(max(0, 1 - ((yy + 6 - 800) / 52) ** 2)) - 6
            if half > 8:
                solid.append([round(cx - half), yy, round(half * 2), 12])
    props = [["buildsign", x, y, 120, 20, "den_" + k] for k, (x, y) in SPOTS.items()]
    props += [["lovenest", 750, 330, 160, 30, "lovenest"], ["hatchery", 560, 580, 200, 24, "hatchery"], ["eggstand", 690, 850, 120, 24, "eggstand"], ["dragonbook", 850, 846, 70, 14, "dragonbook"], ["feastbowl", 750, 690, 100, 18, "feastbowl"], ["dragonpile", 940, 580, 120, 24, "dragonpile"]]
    props += [["skytree", px, py, 22, 10, ""] for px, py in ((50, 340), (330, 330), (620, 300), (880, 300), (1165, 330), (1455, 340), (60, 640), (330, 660), (1170, 660), (1440, 640), (600, 940), (910, 940), (40, 940), (1460, 940))]
    props += [["skylamp", px, py, 12, 8, ""] for px, py in ((330, 480), (620, 470), (880, 470), (1170, 480), (380, 690), (1120, 690))]
    return {"dragons": {"w": W, "h": H, "title": "Dragon valley", "props": props, "solid": solid, "start": [750, 480], "exits": [{"area": [0, 480, 26, 80], "dir": [-1, 0], "to": "sky", "at": [1160, 520], "label": "Dragon world"}]}}


if __name__ == "__main__":  # a sheet with everything, to look at
    import sys
    import draw_world
    Art = draw_world.Art
    sheet = Image.new("RGBA", (1500, 1240), (150, 190, 170, 255))
    a = b = tall = 0
    for s, _ in [*[dragon(k, i % 2) for i, k in enumerate(KINDS)], *[dragon(k, 0, 0.6) for k in KINDS], *[egg(k) for k in KINDS], *[f(n) if n else f() for f, n in SPRITES.values()]]:
        im = s.finish()
        if a + im.width > 1500:
            a, b, tall = 0, b + tall + 4, 0
        sheet.alpha_composite(im, (a, b))
        a += im.width + 2
        tall = max(tall, im.height)
    sheet.save(sys.argv[1])
