"""The cat cafe with its cats, nine-tailed foxes, arctic foxes, the unicorn and the magic carpet.
draw_world.py sets Art and draws everything here."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_crew import inside
from draw_cute import bow, face, star
from draw_pip import OUT, RAMP, both, ell, poly

Art = None
W, H, WALL = 1200, 820, 176
RAMP.update({
    "k_cream": [(206, 178, 166), (236, 214, 192), (252, 238, 216), (255, 251, 238)], "k_seal": [(70, 44, 52), (104, 68, 70), (140, 96, 88), (180, 134, 116)],
    "k_orange": [(204, 96, 42), (240, 142, 58), (255, 184, 96), (255, 218, 150)], "k_black": [(48, 38, 66), (70, 56, 92), (100, 84, 124), (144, 126, 168)],
    "k_blue": [(104, 116, 156), (142, 158, 198), (184, 198, 228), (226, 234, 250)], "k_grey": [(116, 116, 140), (154, 156, 180), (192, 196, 214), (228, 232, 242)],
    "k_white": [(186, 190, 220), (220, 224, 244), (246, 248, 255), (255, 255, 255)], "k_brown": [(108, 76, 66), (148, 108, 86), (188, 146, 112), (224, 188, 150)],
    "k_rose": [(214, 74, 120), (244, 118, 158), (255, 164, 194), (255, 212, 226)], "k_gold": [(206, 118, 24), (246, 172, 40), (255, 216, 88), (255, 246, 184)],
    "k_night": [(36, 34, 96), (58, 58, 146), (92, 96, 196), (148, 158, 240)], "k_cyan": [(40, 150, 190), (76, 206, 230), (146, 240, 248), (222, 255, 255)],
    "k_wood": [(134, 84, 62), (180, 122, 82), (218, 164, 112), (246, 208, 158)], "k_mint": [(76, 160, 146), (118, 202, 180), (168, 232, 208), (222, 252, 238)],
    "k_lilac": [(142, 104, 196), (180, 144, 230), (212, 184, 250), (240, 226, 255)], "k_carpet": [(120, 24, 76), (176, 36, 92), (224, 62, 106), (255, 122, 140)],
})
box = lambda x0, y0, x1, y1: poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


# ---------- pets, looking right, two steps each ----------
CATS = {  # fur, tummy, eyes
    "calico": ("k_white", "k_white", "s_lime"), "tuxedo": ("k_black", "k_white", "s_banana"), "siamese": ("k_cream", "k_cream", "s_cyan"),
    "ginger": ("k_orange", "k_cream", "leaf"), "ragdoll": ("k_white", "k_white", "s_cyan"), "foldy": ("k_grey", "k_white", "s_banana"), "midnight": ("k_night", "k_night", "s_lime"),
}


def cat(what):
    kind, step = what[:-1], int(what[-1])
    fur, tummy, glow = CATS[kind]
    s = Art(56, 48)
    up = 1.5 if step else 0
    a, b = (2, 0) if step else (0, 2)
    lift = 5  # room under the feet, as in the other pets
    E = lambda x, y, p, q=None: ell(x, y + lift, p, q or p)
    Y = lambda *pts: poly([(x, y + lift) for x, y in pts])
    fluffy = kind == "ragdoll"
    ear = {"calico": "k_orange", "siamese": "k_seal", "ragdoll": "k_blue"}.get(kind, fur)
    tail = {"calico": "k_black", "siamese": "k_seal", "ragdoll": "k_blue"}.get(kind, fur)
    s.part(tail, both(*[E(9 - 4 * math.sin(i * 0.5), 34 - i * 3 - up * (i / 5), 2.6 + fluffy * (1 + i * 0.25)) for i in range(7)]), 2)
    if kind in ("ginger", "foldy"):
        for i in (2, 4):
            s.part({"ginger": "k_seal", "foldy": "k_black"}[kind], E(9 - 4 * math.sin(i * 0.5), 34 - i * 3 - up * (i / 5), 2.4, 0.9), 1, False)
    trunk = E(20, 31, 10 + fluffy, 6.5 + fluffy * 0.7)
    s.part(fur, trunk, 5)
    if kind == "calico":
        s.part("k_orange", inside(E(13, 27, 6, 5), trunk), 2, False)
    if kind == "ginger":
        for x in (13, 17, 21):
            s.part("k_seal", inside(E(x, 25.5, 0.9, 3), trunk), 1, False)
    s.part(tummy, E(24, 32, 5, 4), 2, False)
    feet = {"siamese": "k_seal", "tuxedo": "k_white", "ginger": "k_cream"}.get(kind, fur)
    for i, x in enumerate((13, 19, 27)):
        s.part(feet, E(x, 39 - (a if i % 2 else b), 3.4, 3), 2)
    hy = 19 - up
    if kind != "foldy":
        for x, d in ((21, -1), (38, 1)):
            s.part("k_black" if kind == "calico" and d > 0 else ear, Y((x - 6, hy - 5), (x + d * 3, hy - 17), (x + 6, hy - 6)), 3)
            s.part("k_rose", Y((x - 2.4, hy - 8), (x + d * 2, hy - 13.6), (x + 2.6, hy - 8)), 1, False)
    skull = E(29, hy, 14.5, 12)
    if fluffy:  # cheeks full of fur
        s.part(fur, both(Y((16, hy - 2), (10, hy + 5), (15, hy + 5), (13, hy + 11), (22, hy + 10)), Y((42, hy - 2), (48, hy + 5), (43, hy + 5), (45, hy + 11), (36, hy + 10))), 3)
    s.part(fur, skull, 7)
    if kind == "calico":
        s.part("k_orange", inside(E(19, hy - 8, 9, 8), skull), 4, False)
        s.part("k_black", inside(E(40, hy - 8, 6, 7), skull), 3, False)
    if kind == "tuxedo":
        s.part("k_white", inside(both(E(29.5, hy + 8, 9, 6), Y((27.6, hy + 4), (31.4, hy + 4), (29.5, hy - 9))), skull), 3, False)
    if kind == "siamese":
        s.part("k_seal", inside(E(29.5, hy + 5, 10, 8.5), skull), 4, False)
    if kind == "ragdoll":
        s.part("k_blue", inside(both(Y((14, hy - 14), (29, hy - 5), (18, hy + 2), (12, hy)), Y((44, hy - 14), (30, hy - 5), (41, hy + 2), (47, hy))), skull), 4, False)
    if kind == "ginger":
        for x, n in ((25, 3), (29, 4), (33, 3)):  # the tabby M
            s.part("k_seal", E(x, hy - 10 + abs(x - 29) * 0.2, 0.9, n * 0.75), 1, False)
        for d in (-1, 1):
            s.part("k_seal", both(E(29 + d * 13, hy + 1, 1.8, 0.8), E(29 + d * 12.4, hy + 4.4, 1.8, 0.8)), 1, False)
        s.part("k_cream", E(29.6, hy + 7, 6.4, 4.2), 2, False)
    if kind == "foldy":
        for d in (-1, 1):  # the ears lie flat, like a cap
            s.part("k_grey", Y((29 + d * 5, hy - 11), (29 + d * 13.5, hy - 9), (29 + d * 11.4, hy - 3.6), (29 + d * 6.6, hy - 6)), 2)
        s.part("k_white", E(29.6, hy + 7, 6.4, 4.2), 2, False)
        for x in (26.6, 29, 31.4):
            s.part("k_black", E(x, hy - 9.6, 0.7, 1.8), 1, False)
    if kind == "siamese":  # light rings, or the eyes get lost in the mask
        for x in (23, 35.4):
            s.part("k_cream", E(x, hy + 1.4, 5.2, 5.6), 1, False)
    face(s, 29.2, hy + 1.4 + lift, 6.2, 4.2, glow, "smile", 1.45)
    s.part("k_rose", E(29.4, hy + 5, 1.5, 1.1), 1, False)
    if kind == "calico":
        s.part("red", Y((20, 28 - up / 2), (37, 28 - up / 2), (36, 31 - up / 2), (21, 31 - up / 2)), 1)
        s.part("s_banana", E(29, 32 - up / 2, 2.2), 1)
    if kind == "tuxedo":
        bow(s, 29, 30.5 - up / 2 + lift, 5, "red")
    if kind == "siamese":
        s.part("k_gold", Y((20, 28.4 - up / 2), (37, 28.4 - up / 2), (36, 30.6 - up / 2), (21, 30.6 - up / 2)), 1)
        s.part("s_cyan", Y((29, 29 - up / 2), (31.6, 31.6 - up / 2), (29, 35 - up / 2), (26.4, 31.6 - up / 2)), 1)
    if kind == "ginger":  # a green scarf
        s.part("leaf", both(E(29, 30 - up / 2, 8.6, 2.2), Y((22, 30 - up / 2), (27, 31 - up / 2), (24, 37 - up / 2), (20, 35 - up / 2))), 2)
    if kind == "midnight":  # a moon on its collar
        s.part("k_lilac", Y((20, 28.4 - up / 2), (37, 28.4 - up / 2), (36, 31 - up / 2), (21, 31 - up / 2)), 1)
        s.part("s_banana", star(29, 33 - up / 2 + lift, 4.4), 1)
    if kind == "ragdoll":
        bow(s, 41, hy - 9 + lift, 5, "k_rose")
    return s, (26, 45)


def nap(kind):  # curled up and fast asleep
    fur, tummy, _ = CATS[kind]
    s = Art(60, 40)
    ear = {"calico": "k_orange", "siamese": "k_seal", "ragdoll": "k_blue"}.get(kind, fur)
    tail = {"calico": "k_black", "siamese": "k_seal", "ragdoll": "k_blue"}.get(kind, fur)
    ball = ell(27, 24, 20, 12)
    s.part(fur, ball, 8)
    if kind == "calico":
        s.part("k_orange", inside(ell(14, 16, 9, 7), ball), 3, False)
    if kind == "ginger":
        for x in (13, 19, 25):
            s.part("k_seal", inside(ell(x, 14, 1, 4), ball), 1, False)
    s.part(tail, both(*[ell(11 + i * 4, 30 + math.sin(i / 7 * math.pi) * 4, 3.2, 2.8) for i in range(8)]), 2)
    for x, d in ((34, -1), (50, 1)):
        r = "k_black" if kind == "calico" and d > 0 else ear
        s.part(r, poly([(x - 4.6, 16), (x + d * 2, 7 + (kind == "foldy") * 5), (x + 4.6, 16)]), 2)
    skull = ell(42, 24, 12.5, 10)
    s.part(fur, skull, 5)
    if kind == "calico":
        s.part("k_orange", inside(ell(34, 17, 7, 6), skull), 2, False)
        s.part("k_black", inside(ell(51, 17, 5, 6), skull), 2, False)
    if kind in ("siamese", "tuxedo", "foldy", "ginger"):
        s.part({"siamese": "k_seal", "ginger": "k_cream"}.get(kind, "k_white"), inside(ell(42, 30, 7, 5.4), skull), 2, False)
    if kind == "ragdoll":
        s.part("k_blue", inside(both(ell(33, 19, 6, 7), ell(51, 19, 6, 7)), skull), 3, False)
    line = (240, 230, 255) if kind in ("midnight", "tuxedo") else OUT
    s.dots(line, [(x + i, 23 + (1 if i in (1, 2) else 0)) for x in (35, 46) for i in range(4)])
    s.part("k_rose", ell(42.4, 27, 1.4, 1), 1, False)
    s.part("u_blush", both(ell(34.6, 27.6, 2.4, 1.4), ell(50, 27.6, 2.4, 1.4)), 1, False)
    return s, (30, 36)


FOXES = {  # fur, tummy, tips, ears, eyes
    "arcticfox": ("k_white", "k_white", "k_white", "k_white", "s_cyan"), "arcticsummer": ("k_brown", "k_cream", "k_cream", "k_brown", "s_banana"),
    "ninetail": ("k_white", "k_white", "k_rose", "k_white", "s_pink"), "moontail": ("k_night", "k_lilac", "k_cyan", "k_night", "s_cyan"), "goldtail": ("k_gold", "k_white", "red", "k_gold", "s_banana"),
}


def fox(what):
    kind, step = what[:-1], int(what[-1])
    fur, tummy, tip, ear, glow = FOXES[kind]
    many = not kind.startswith("arctic")
    s = Art(96, 72)
    ox, oy = 38, 27  # where the little fox stands in the bigger picture
    up = 1.5 if step else 0
    a, b = (2, 0) if step else (0, 2)
    E = lambda x, y, p, q=None: ell(x + ox, y + oy, p, q or p)
    Y = lambda *pts: poly([(x + ox, y + oy) for x, y in pts])
    if many:  # nine tails, spread like a fan
        order = sorted(range(9), key=lambda i: -abs(i - 4))
        for i in order:
            t = math.radians(174 - i * 15.5) + (0.05 if step else -0.05) * (1 if i % 2 else -1)
            long = 38 - abs(i - 4) * 1.6
            at = lambda k, bend=0.0: (13 + math.cos(t + bend * k) * long * k, 32 - math.sin(t + bend * k) * long * k)
            pts = [(*at(k, 0.34), 2.2 + 4.6 * math.sin(k * 2.5) ** 1.2) for k in (0.1, 0.25, 0.4, 0.55, 0.7, 0.82)]
            s.part(fur, both(*[E(x, y, r) for x, y, r in pts], Y((at(0.78, 0.34)[0] - 4 * math.sin(t), at(0.78, 0.34)[1] - 4 * math.cos(t)), at(1.04, 0.42), (at(0.78, 0.34)[0] + 4 * math.sin(t), at(0.78, 0.34)[1] + 4 * math.cos(t)))), 3)
            ex, ey = at(0.9, 0.38)
            s.part(tip, both(E(ex, ey, 3.2), Y((ex - 2.8 * math.sin(t), ey - 2.8 * math.cos(t)), at(1.04, 0.42), (ex + 2.8 * math.sin(t), ey + 2.8 * math.cos(t)))), 2, False)
    else:  # one big warm tail
        s.part(fur, both(E(9, 33, 5, 4.4), E(3, 28 - up, 7, 6.4), E(-1, 21 - up, 6, 6.6), E(1, 15 - up, 3.6, 4)), 5)
        if kind == "arcticsummer":
            s.part(tip, both(E(0, 16.6 - up, 3.8, 4), E(1, 13.6 - up, 2.4, 2.4)), 2, False)
    s.part(fur, E(20, 31, 10, 6.5), 5)
    s.part(tummy, E(23, 32.6, 6, 3.8), 2, False)
    socks = {"arcticsummer": "k_seal", "moontail": "k_cyan", "goldtail": "k_white", "ninetail": "k_rose"}.get(kind, fur)
    for i, x in enumerate((13, 19, 27)):
        s.part(socks, E(x, 39 - (a if i % 2 else b), 3.4, 3), 2)
    hy = 19 - up
    if many:  # tall ears with coloured tips
        for x, d in ((20, -1), (39, 1)):
            s.part(ear, Y((x - 7, hy - 4), (x + d * 4, hy - 19), (x + 7, hy - 6)), 3)
            s.part("k_rose" if kind != "moontail" else "k_cyan", Y((x - 3 + d, hy - 7), (x + d * 3, hy - 15), (x + 3 + d * 0.5, hy - 7)), 1, False)
    else:  # small round ones keep warm
        for x, d in ((20, -1), (38.6, 1)):
            s.part(ear, both(E(x + d, hy - 9, 4.4, 4.8)), 3)
            s.part("k_rose", E(x + d, hy - 9, 2.1, 2.6), 1, False)
    skull = both(E(29, hy, 14.5, 12))
    s.part(fur, both(E(29, hy, 14.5, 12), Y((15, hy + 1), (12, hy + 9), (24, hy + 11)), Y((43, hy + 1), (46, hy + 9), (34, hy + 11))), 7)
    s.part("k_white", inside(both(E(22.6, hy + 7, 7.6, 5.4), E(35.8, hy + 7, 7.6, 5.4)), skull), 3, False)
    face(s, 29.2 + ox, hy + 1.4 + oy, 6.2, 4.2, glow, "smile", 1.45)
    s.part("dark", E(29.4, hy + 5, 1.7, 1.3), 1, False)
    if many:  # a mark on the forehead, and a golden bell
        c = {"ninetail": "red", "moontail": "k_cyan", "goldtail": "red"}[kind]
        s.part(c, both(Y((29.2, hy - 11), (31, hy - 7), (29.2, hy - 4), (27.4, hy - 7)), E(24.6, hy - 6.6, 1.1, 1.4), E(33.8, hy - 6.6, 1.1, 1.4)), 1, False)
        s.part("red" if kind != "moontail" else "k_lilac", Y((20, 28 - up / 2), (37, 28 - up / 2), (36, 31 - up / 2), (21, 31 - up / 2)), 1)
        s.part("s_banana", E(29, 32.4 - up / 2, 2.8), 1)
    elif kind == "arcticfox":  # a warm scarf
        s.part("c_sapphire", both(E(29, 30 - up / 2, 8.8, 2.4), Y((22, 30 - up / 2), (27, 31 - up / 2), (23, 38 - up / 2), (19, 36 - up / 2))), 2)
        s.dots((255, 255, 255), [(x + ox, 30 + oy) for x in (24, 28, 32, 36)])
    else:  # and flowers in the summer
        for x, r in ((24, "k_rose"), (28.6, "s_banana"), (33.4, "k_rose")):
            s.part(r, E(x, hy - 11 + abs(x - 28.6) * 0.3, 2.3), 1)
            s.dots((255, 255, 255), [(round(x + ox), round(hy - 11 + oy))])
    return s, (26 + ox, 40 + oy)


# ---------- things to ride ----------
def unicorn(pose):  # s: standing. 1 and 2: galloping. It looks right
    s = Art(150, 134)
    k = {"s": 0, "1": 1, "2": 2}[pose]
    y = {0: 0, 1: -4, 2: 1}[k]
    bow_ = ("k_rose", "bill", "s_banana", "k_mint", "s_cyan", "k_lilac")
    sway = {0: 0, 1: 5, 2: -4}[k]
    for i, ramp in enumerate(bow_):  # the tail, a rainbow in the wind
        q = i * 4.4
        s.part(ramp, both(*[ell(44 - t * (30 + sway * 0.6) + i * 0.8, 64 + y + q * (0.45 + t) + math.sin(t * 5 + k * 1.6) * (5 + sway * 0.4) + t * (14 - abs(sway)), 5.4 - abs(t - 0.45) * 5, 4.4 - abs(t - 0.45) * 3.4) for t in [j / 9 for j in range(10)]]), 2)
    legs = {0: ((50, 0, 0), (62, 0, 0), (86, 0, 0), (98, 0, 0)), 1: ((48, -14, -4), (60, -9, -6), (92, 14, -8), (104, 18, -5)), 2: ((56, 12, -5), (66, 8, -2), (84, -8, -4), (94, -12, -7))}[k]
    for i in (1, 3, 0, 2):  # the far ones first
        x, dx, dy = legs[i]
        far = i in (1, 3)
        ramp = "u_ash" if far else "u_milk"
        foot = (x + dx, 122 + dy + (0 if k == 0 else -3))
        knee = (x + dx * 0.34 + (3 if dx > 0 else -1 if dx < 0 else 0), 100 + y * 0.5)
        s.part(ramp, both(ell(x, 84 + y, 8, 10), poly([(x - 6.5, 86 + y), (x + 6.5, 86 + y), (knee[0] + 5, knee[1]), (knee[0] - 5, knee[1])]), ell(*knee, 5.2, 5.2), poly([(knee[0] - 5, knee[1]), (knee[0] + 5, knee[1]), (foot[0] + 4.6, foot[1] - 5), (foot[0] - 4.6, foot[1] - 5)])), 4)
        s.part("k_gold", poly([(foot[0] - 5.4, foot[1] - 8), (foot[0] + 5.4, foot[1] - 8), (foot[0] + 7.4, foot[1]), (foot[0] - 6, foot[1])]), 2)
    s.part("u_milk", both(ell(74, 74 + y, 33, 19), ell(52, 72 + y, 14, 17), poly([(84, 64 + y), (96, 34 + y), (114, 40 + y), (108, 82 + y), (92, 90 + y)])), 14)
    for q, r in ((50, 3.4), (58, 2.4), (45, 2.2)):  # stars on its side
        s.part("k_rose" if q == 50 else "s_cyan" if q == 58 else "s_banana", star(q, 72 + y + (q % 3) * 4, r), 1, False)
    # saddle and reins
    s.part("k_lilac", poly([(60, 55 + y), (88, 55 + y), (90, 80 + y), (75, 86 + y), (59, 80 + y)]), 5)
    s.part("k_gold", poly([(59, 77 + y), (75, 83 + y), (90, 77 + y), (90, 81 + y), (75, 87 + y), (59, 81 + y)]), 2, False)
    s.part("k_rose", poly([(62, 58 + y), (60, 52 + y), (66, 55 + y), (82, 55 + y), (89, 50 + y), (88, 59 + y), (75, 62 + y)]), 4)
    # neck strap with a bell
    s.part("k_gold", poly([(91, 64 + y), (111, 70 + y), (110, 74 + y), (90, 68 + y)]), 2)
    s.part("s_cyan", ell(102, 74 + y, 3.4, 3.8), 2)
    # head
    hx, hy = 112, 36 + y
    s.part("u_milk", poly([(hx - 1, hy - 14), (hx - 4, hy - 30), (hx + 8, hy - 16)]), 3)
    s.part("k_gold", poly([(hx + 6, hy - 14), (hx + 21, hy - 37), (hx + 15, hy - 10)]), 3)
    for i in range(3):
        s.dots(RAMP["k_gold"][0], [(round(hx + 9.4 + i * 3.6 + j), round(hy - 17 - i * 5.6 + j * 0.4)) for j in range(5 - i)])
    s.part("u_milk", both(ell(hx + 2, hy, 19, 17), ell(hx + 17, hy + 6, 11.5, 9.5)), 11)
    s.part("k_rose", ell(hx + 22, hy + 7, 6.6, 6.4), 4, False)
    s.dots(RAMP["k_rose"][0], [(hx + 24, round(hy + 5)), (hx + 25, round(hy + 5)), (hx + 24, round(hy + 6))])
    from draw_cute import eye
    eye(s, hx + 6, hy - 1, 6.4, "k_lilac")
    s.dots(OUT, [(hx - 1, round(hy - 6)), (hx - 2, round(hy - 7)), (hx, round(hy - 8))])
    s.part("u_blush", ell(hx + 1, hy + 8.4, 3.6, 2), 1, False)
    s.dots(OUT, [(hx + 15 + i, round(hy + 11 + (1.2 if 1 < i < 5 else 0))) for i in range(7)])
    # the mane, from the forehead down the neck
    for i, ramp in enumerate(bow_):
        t = i / 5
        mx, my = hx - 4 - t * 24, hy - 15 + t * 40
        s.part(ramp, both(ell(mx, my, 8.6, 7.4), ell(mx - 7 - sway * 0.4, my + 5, 6.6, 5.4), ell(mx - 13 - sway * 0.9, my + 7 + math.sin(i + k) * 1.6, 4.2, 3.2)), 4)
    s.part("k_rose", both(ell(hx + 6, hy - 15, 7, 5), ell(hx + 12, hy - 12, 4, 4)), 3)
    s.part("s_banana", star(hx - 12, hy - 8, 5), 1)
    return s, (75, 123)


def carpet():  # lies flat; the game makes it wave
    s = Art(132, 44)
    s.part("k_carpet", poly([(18, 8), (114, 8), (126, 30), (6, 30)]), 4)
    s.part("k_gold", poly([(20, 10), (112, 10), (122.6, 28), (9.4, 28)]), 2, False)
    s.part("k_night", poly([(23, 12), (109, 12), (118, 26), (14, 26)]), 3, False)
    s.part("k_carpet", poly([(28, 14), (104, 14), (111, 24), (21, 24)]), 3, False)
    s.part("k_gold", poly([(66, 14), (84, 19), (66, 24), (48, 19)]), 2, False)
    s.part("k_cyan", poly([(66, 16), (76, 19), (66, 22), (56, 19)]), 2, False)
    for x in (36, 96):
        s.part("k_gold", star(x, 19, 4), 1, False)
    s.part("k_carpet", poly([(6, 30), (126, 30), (126, 34), (6, 34)]), 1)
    for x in range(9, 126, 6):  # the fringe
        s.part("k_gold", box(x - 1.3, 34, x + 1.3, 38 + x % 4 * 0.5), 1, False)
    for x, d in ((6, -1), (126, 1)):  # tassels at the corners
        s.part("k_gold", both(ell(x, 31, 3.4, 3.4), poly([(x - 2, 33), (x + 2, 33), (x + 4 + d, 42), (x - 4 + d, 42)])), 2)
    return s, (66, 36)


# ---------- the building in town ----------
def cathouse():
    s = Art(170, 176)
    s.part("k_rose", poly([(26, 62), (30, 14), (66, 48)]), 9)  # the ears
    s.part("k_rose", poly([(144, 62), (140, 14), (104, 48)]), 9)
    s.part("k_cream", poly([(34, 50), (36, 28), (54, 46)]), 4, False)
    s.part("k_cream", poly([(136, 50), (134, 28), (116, 46)]), 4, False)
    s.part("k_cream", box(26, 78, 144, 172), 8)
    s.part("k_wood", box(26, 158, 144, 172), 3)
    s.part("k_rose", both(ell(85, 70, 72, 36), box(13, 70, 157, 82)), 18)  # a head for a roof
    for i in range(5):
        s.part("k_carpet", ell(85, 40 + 0 * i, 1, 1), 1, False)
    for d in (-1, 1):  # sleeping eyes, whiskers
        s.dots(OUT, [(round(85 + d * 26 + i), round(62 + 3 * math.sin((i + 7) / 14 * math.pi)) + j) for i in range(-7, 8) for j in (0, 1)])
        s.part("u_blush", ell(85 + d * 38, 71, 6, 3), 1, False)
        for j in (0, 1):
            s.dots(OUT, [(round(85 + d * (52 + i)), 66 + j * 6 + i // 5) for i in range(12)])
    s.part("dark", poly([(81, 66), (89, 66), (85, 70)]), 1, False)
    s.dots(OUT, [(round(85 + d * i), round(72 + 2.4 * math.sin(i / 8 * math.pi))) for d in (-1, 1) for i in range(9)])
    for i in range(9):  # the awning
        x = 22 + i * 14
        s.part("k_white" if i % 2 else "k_mint", both(box(x, 86, x + 14, 100), ell(x + 7, 100, 7, 5)), 3)
    s.part("k_wood", both(box(69, 112, 101, 172), ell(85, 113, 16, 10)), 5)  # the door, with a small one for cats
    s.part("glass", both(box(75, 118, 95, 138), ell(85, 118, 10, 7)), 4)
    s.part("k_seal", both(box(78, 154, 92, 171), ell(85, 154, 7, 6)), 3)
    s.part("k_gold", ell(97, 144, 2.2, 2.2), 1)
    for x in (47, 123):  # round windows with a cat inside
        s.part("k_wood", ell(x, 130, 17, 17), 4)
        s.part("s_banana", ell(x, 130, 13, 13), 9, False)
        fur = "k_orange" if x < 80 else "k_grey"
        s.part(fur, inside(both(ell(x, 137, 9, 8), poly([(x - 9, 136), (x - 9, 122), (x - 2, 130)]), poly([(x + 9, 136), (x + 9, 122), (x + 2, 130)])), ell(x, 130, 13, 13)), 4)
        s.dots(OUT, [(x + d * 4 + i, 135 + j) for d in (-1, 1) for i in (0, 1) for j in (0, 1, 2)] + [(x, 139), (x + 1, 139)])
        s.part("leaf", both(*[ell(x + q, 151, 5, 3.4) for q in (-10, -3, 4, 11)]), 2)
        s.part("k_rose", both(*[ell(x + q, 149, 2, 1.8) for q in (-9, 1, 10)]), 1, False)
    return s, (85, 170)


# ---------- inside ----------
def cup(s, x, y, ramp="k_white"):
    s.part(ramp, ell(x + 5, y - 3, 2.6, 2.6), 1)
    s.part(ramp, poly([(x - 5, y - 7), (x + 5, y - 7), (x + 3.6, y), (x - 3.6, y)]), 2)
    s.part("k_seal", ell(x, y - 7, 4.4, 1.5), 1, False)


def cafebar():
    s = Art(270, 124)
    s.part("k_wood", box(6, 58, 264, 120), 5)
    for i in range(6):
        s.part("k_cream", box(14 + i * 42, 72, 48 + i * 42, 112), 3)
        x = 31 + i * 42
        s.part("k_rose" if i % 2 else "k_mint", both(ell(x, 95, 6, 5), *[ell(x + d * 6, 87 + (d == 0) * -2, 2.6, 3) for d in (-1, 0, 1)]), 2, False)
    s.part("k_seal", box(2, 52, 268, 62), 3)
    # the coffee machine has ears
    s.part("k_rose", both(poly([(20, 26), (22, 8), (36, 20)]), poly([(74, 26), (72, 8), (58, 20)])), 3)
    s.part("k_rose", both(box(16, 20, 78, 52)), 7)
    s.part("steel", box(22, 38, 72, 50), 3)
    s.part("dark", box(24, 40, 70, 49), 2, False)
    s.dots(OUT, [(x + i, y) for x in (36, 56) for i in range(3) for y in (27, 28, 29)] + [(47, 32), (46, 33), (48, 33)])
    s.part("steel", both(box(34, 38, 38, 44), box(54, 38, 58, 44)), 1)
    cup(s, 36, 51); cup(s, 56, 51, "k_mint")
    # the cake window
    s.part("k_gold", box(98, 14, 186, 53), 3)
    s.part("glass", box(102, 18, 182, 50), 8)
    s.part("k_white", both(box(102, 33, 182, 35), box(102, 49, 182, 51)), 1, False)
    for i, r in enumerate(("k_rose", "k_seal", "k_mint")):  # slices above, buns below
        x = 116 + i * 25
        s.part("k_cream", poly([(x - 9, 33), (x + 9, 33), (x + 9, 26), (x - 9, 28)]), 2)
        s.part(r, poly([(x - 9, 28), (x + 9, 26), (x + 9, 22), (x - 9, 25)]), 2)
        s.part("red", ell(x + 4, 21, 2, 2), 1)
        s.part("k_orange" if i != 1 else "k_cream", both(ell(x, 45, 8, 4.6), poly([(x - 7, 44), (x - 7, 37), (x - 2, 41)]), poly([(x + 7, 44), (x + 7, 37), (x + 2, 41)])), 3)
        s.dots(OUT, [(x - 3, 44), (x + 3, 44), (x, 46)])
    # the till and a plant
    s.part("k_lilac", poly([(204, 52), (208, 30), (238, 30), (242, 52)]), 5)
    s.part("k_cyan", box(212, 33, 234, 41), 2)
    s.dots((255, 255, 255), [(214 + i * 4, 46 + j * 3) for i in range(6) for j in (0, 1)])
    s.part("leaf", both(ell(254, 36, 6, 8), ell(249, 41, 5, 5), ell(259, 41, 5, 5)), 4)
    s.part("k_orange", poly([(248, 43), (261, 43), (259, 53), (250, 53)]), 2)
    return s, (135, 118)


def cattree():
    s = Art(170, 216)
    for x, y, r in ((85, 200, 60),):
        s.part("k_seal", ell(x, y + 6, r, 11), 5)
        s.part("k_cream", ell(x, y, r, 12), 6)
    s.part("k_wood", box(74, 40, 96, 200), 6)
    for y in range(46, 196, 6):
        s.dots(RAMP["k_wood"][0], [(x, y + (x - 74) // 8) for x in range(75, 96)])
    s.part("k_wood", poly([(76, 108), (76, 96), (36, 84), (34, 92)]), 3)
    s.part("k_wood", poly([(94, 146), (94, 134), (132, 122), (134, 130)]), 3)
    for x, y, r, ramp in ((85, 34, 34, "k_mint"), (34, 88, 28, "k_rose"), (136, 126, 28, "k_lilac")):  # three soft beds
        s.part("leaf", both(*[ell(x + r * 0.95 * math.cos(t), y + 6 + 7 * math.sin(t), 7, 5) for t in [i * 0.7 for i in range(9)]]), 3)
        s.part(ramp, ell(x, y + 3, r, 9), 5)
        s.part("k_cream", ell(x, y, r * 0.76, 5.4), 3)
    s.part("k_orange", both(box(108, 172, 146, 198), ell(127, 172, 19, 12)), 6)  # a little house
    s.part("dark", both(ell(127, 184, 10, 10), box(117, 184, 137, 197)), 3)
    s.part("k_orange", both(poly([(110, 168), (108, 152), (122, 162)]), poly([(144, 168), (146, 152), (132, 162)])), 3)
    for x, y, ramp in ((52, 104, "red"), (150, 142, "k_cyan")):  # toys on a string
        s.dots(OUT, [(x, y + j) for j in range(16)])
        s.part(ramp, ell(x, y + 20, 5, 5), 3)
    return s, (85, 208)


def cattable():
    s = Art(96, 62)
    s.part("k_seal", poly([(10, 26), (24, 38), (72, 38), (86, 26), (82, 54), (70, 58), (26, 58), (14, 54)]), 5)
    s.part("dark", both(ell(48, 50, 12, 10), poly([(37, 48), (38, 34), (46, 42)]), poly([(59, 48), (58, 34), (50, 42)])), 3)  # a door for cats
    s.part("k_wood", poly([(4, 24), (24, 10), (72, 10), (92, 24), (72, 38), (24, 38)]), 5)
    s.part("k_cream", poly([(14, 24), (28, 14), (68, 14), (82, 24), (68, 34), (28, 34)]), 3, False)
    cup(s, 34, 26, "k_rose"); cup(s, 62, 29, "k_mint")
    s.part("k_white", ell(48, 21, 8, 3), 1)
    s.part("k_orange", both(ell(48, 18.6, 5, 3.2), poly([(44, 18), (44, 13), (47.4, 16)]), poly([(52, 18), (52, 13), (48.6, 16)])), 2)
    return s, (48, 58)


def catsofa():
    s = Art(150, 86)
    s.part("k_mint", both(poly([(20, 22), (26, 2), (44, 16)]), poly([(130, 22), (124, 2), (106, 16)])), 4)
    s.part("k_mint", both(box(14, 16, 136, 60), ell(75, 18, 60, 10)), 10)
    s.part("k_mint", both(box(24, 44, 126, 72)), 6)
    s.part("k_cream", both(ell(50, 50, 25, 9), ell(100, 50, 25, 9)), 5)
    for x in (13, 137):
        s.part("k_mint", both(ell(x, 48, 12, 11), box(x - 12, 48, x + 12, 76)), 6)
        s.part("k_rose", both(ell(x, 52, 3.4, 3), *[ell(x + d * 4, 46 - (d == 0) * 1.6, 1.7, 2) for d in (-1, 0, 1)]), 1, False)
    s.part("k_rose", poly([(66, 28), (84, 26), (86, 43), (68, 45)]), 4)
    s.dots(OUT, [(round(75 + d * 26 + i), round(26 + 2.4 * math.sin((i + 5) / 10 * math.pi))) for d in (-1, 1) for i in range(-5, 6)])
    s.part("k_wood", both(box(20, 74, 28, 82), box(122, 74, 130, 82)), 2)
    return s, (75, 78)


def adoptboard():
    s = Art(124, 118)
    s.part("k_wood", both(box(16, 40, 24, 114), box(100, 40, 108, 114)), 3)
    s.part("k_wood", box(6, 18, 118, 86), 5)
    s.part("k_cream", box(12, 24, 112, 80), 4)
    s.part("k_rose", both(ell(62, 14, 16, 9), poly([(48, 14), (48, 1), (58, 8)]), poly([(76, 14), (76, 1), (66, 8)])), 4)
    s.dots(OUT, [(57, 13), (58, 13), (66, 13), (67, 13), (62, 16)])
    for i, r in enumerate(("k_orange", "k_black", "k_grey")):  # three photos
        x = 30 + i * 32
        s.part("k_white", box(x - 13, 31 + i % 2 * 5, x + 13, 65 + i % 2 * 5), 2)
        y = 47 + i % 2 * 5
        s.part("k_cyan", box(x - 10, y - 13, x + 10, y + 9), 2, False)
        s.part(r, both(ell(x, y + 2, 8, 7), poly([(x - 8, y), (x - 8, y - 10), (x - 1, y - 4)]), poly([(x + 8, y), (x + 8, y - 10), (x + 1, y - 4)])), 3)
        s.dots((255, 255, 255) if i == 1 else OUT, [(x - 3, y + 1), (x + 3, y + 1), (x, y + 4)])
        s.part("red", ell(x, 31 + i % 2 * 5, 2, 2), 1)
    s.part("red", poly([(62, 78), (55, 71), (57, 67), (62, 70), (67, 67), (69, 71)]), 2)
    return s, (62, 112)


def tipjar():
    s = Art(56, 92)
    s.part("k_seal", poly([(12, 50), (44, 50), (48, 88), (8, 88)]), 5)
    s.part("k_wood", ell(28, 50, 22, 6), 3)
    s.part("k_gold", both(*[ell(28 + dx, 44 - dy, 5, 3) for dx, dy in ((-8, 0), (0, 1), (8, 0), (-4, 5), (4, 6), (0, 10))]), 2)
    s.part("glass", both(box(14, 20, 42, 46), ell(28, 46, 14, 4)), 7)
    s.part("k_gold", both(*[ell(28 + dx, 43 - dy, 4.6, 2.8) for dx, dy in ((-7, 0), (1, 1), (7, 0), (-3, 5), (4, 6))]), 2)
    s.part("k_rose", both(box(12, 14, 44, 21), poly([(13, 15), (13, 3), (24, 14)]), poly([(43, 15), (43, 3), (32, 14)])), 3)
    s.dots(OUT, [(22, 30), (22, 31), (34, 30), (34, 31), (28, 34), (27, 35), (29, 35)])
    s.part("red", poly([(28, 74), (21, 67), (23, 62), (28, 66), (33, 62), (35, 67)]), 2)
    return s, (28, 86)


def yarnbasket():
    s = Art(76, 62)
    for x, y, r, ramp in ((22, 26, 13, "k_rose"), (52, 25, 13, "k_cyan"), (38, 17, 13, "s_banana")):
        s.part(ramp, ell(x, y, r, r), 6)
        for q in (-5, 0, 5):
            s.dots(RAMP[ramp][0], [(round(x + i), round(y + q + i * 0.5)) for i in range(-9, 10) if i * i + (q + i * 0.5) ** 2 < (r - 2) ** 2])
    s.part("k_wood", poly([(6, 30), (70, 30), (62, 58), (14, 58)]), 7)
    for j in range(4):
        s.dots(RAMP["k_wood"][0], [(x, 35 + j * 6 + (x // 5) % 2) for x in range(12, 66)])
    s.part("k_wood", box(4, 27, 72, 33), 2)
    s.part("k_white", poly([(60, 28), (68, 2), (71, 3), (64, 29)]), 1)  # a feather on a stick
    s.part("k_lilac", both(ell(66, 6, 4, 6), ell(71, 8, 3.4, 5)), 2)
    return s, (38, 56)


def meal(kind):
    s = Art(56, 56)
    if kind == "pawlatte":
        s.part("k_white", ell(47, 30, 6, 7), 2)
        s.part("k_rose", poly([(8, 16), (46, 16), (40, 46), (14, 46)]), 8)
        s.part("k_white", ell(27, 16, 19, 7), 3)
        s.part("k_seal", ell(27, 16, 16, 5.2), 3, False)
        s.part("k_cream", both(ell(27, 17.4, 5, 2.4), *[ell(27 + d * 5.6, 13.6 - (d == 0) * 0.8, 2, 1.1) for d in (-1, 0, 1)]), 1, False)
        s.dots(OUT, [(20, 30), (20, 31), (34, 30), (34, 31), (27, 34), (26, 35), (28, 35)])
        s.part("k_white", ell(27, 49, 24, 4.4), 2)
    if kind == "kittycake":
        s.part("k_white", ell(28, 48, 25, 5), 2)
        s.part("k_cream", both(box(9, 28, 47, 46), ell(28, 46, 19, 4)), 6)
        s.part("k_rose", box(9, 35, 47, 39), 2, False)
        s.part("k_white", both(ell(28, 27, 20, 8), poly([(12, 24), (12, 8), (25, 20)]), poly([(44, 24), (44, 8), (31, 20)])), 5)
        s.part("red", ell(28, 17, 4.4, 4.4), 3)
        s.dots(OUT, [(20, 27), (20, 28), (36, 27), (36, 28), (28, 30), (27, 31), (29, 31)])
        s.part("u_blush", both(ell(15, 31, 2.6, 1.6), ell(41, 31, 2.6, 1.6)), 1, False)
    if kind == "fishcookies":
        for x, y, r in ((22, 16, "k_wood"), (34, 27, "k_orange"), (20, 38, "k_wood")):
            s.part(r, both(ell(x, y, 13, 8), poly([(x + 10, y), (x + 20, y - 7), (x + 20, y + 7)])), 4)
            s.dots(OUT, [(x - 7, y - 2), (x - 7, y - 1), (x - 6, y - 2)])
            s.dots((255, 250, 230), [(x + i, y + (i % 2) * 2 - 1) for i in range(-2, 8)])
    return s, (28, 50)


def bite(kind):  # small, to hold in your hand
    s = Art(32, 28)
    if kind == "pawlatte":
        s.part("k_white", ell(24, 14, 3.6, 4), 1)
        s.part("k_rose", poly([(6, 7), (23, 7), (20, 23), (9, 23)]), 4)
        s.part("k_white", ell(14.5, 7, 8.5, 3), 1)
        s.part("k_seal", ell(14.5, 7, 6.5, 1.8), 1, False)
        s.dots(OUT, [(11, 14), (11, 15), (17, 14), (17, 15), (14, 17)])
    if kind == "kittycake":
        s.part("k_cream", box(5, 14, 27, 24), 3)
        s.part("k_rose", box(5, 17, 27, 19), 1, False)
        s.part("k_white", both(ell(16, 14, 10.5, 4), poly([(6, 13), (6, 4), (13, 11)]), poly([(26, 13), (26, 4), (19, 11)])), 3)
        s.part("red", ell(16, 8, 2.6, 2.6), 1)
    if kind == "fishcookies":
        s.part("k_orange", both(ell(13, 14, 9, 6), poly([(20, 14), (28, 8), (28, 20)])), 3)
        s.dots(OUT, [(8, 12), (8, 13)])
        s.dots((255, 250, 230), [(12 + i, 14 + i % 2) for i in range(7)])
    return s, (15, 16)


SPRITES = {f"pet_{k}{i}": (cat, f"{k}{i}") for k in CATS for i in "01"}
SPRITES.update({f"pet_{k}{i}": (fox, f"{k}{i}") for k in FOXES for i in "01"})
SPRITES.update({"nap_" + k: (nap, k) for k in CATS})
SPRITES.update({"ride_unisteed" + p: (unicorn, p) for p in "s12"})
SPRITES.update({"ride_carpets": (carpet, None), **{f.__name__: (f, None) for f in (cathouse, cafebar, cattree, cattable, catsofa, adoptboard, tipjar, yarnbasket)}})
SPRITES.update({"food_" + k: (bite, k) for k in ("pawlatte", "kittycake", "fishcookies")})
SPRITES.update({"meal_" + k: (meal, k) for k in ("pawlatte", "kittycake", "fishcookies")})
DOORS = {"miso": 836, "comet": 972}
PANES = [(424, 62, 494, 132), (552, 62, 632, 132), (690, 62, 760, 132)]
SHELVES = [(418, 508, 40), (560, 652, 30), (680, 768, 40)]


def ground(theme):
    y, x = np.mgrid[0:H, 0:W]
    px = np.zeros((H, W, 3), np.uint8)
    px[:] = (232, 184, 134)
    row = (y - WALL) // 22  # warm boards
    px[(row * 7 + (x + row * 61) // 104) % 3 == 0] = (222, 170, 120)
    px[(row * 5 + (x + row * 61) // 104) % 4 == 0] = (240, 196, 146)
    px[((y - WALL) % 22 == 0) | ((x + row * 61) % 104 == 0)] = (194, 140, 96)
    px[:WALL] = (255, 238, 222)
    px[:WALL][((x // 30) % 2 == 0)[:WALL]] = (255, 228, 214)
    for gx in range(30, W, 60):  # paw prints on the wallpaper
        for gy in range(34, 130, 42):
            cx = gx + (gy // 42 % 2) * 30
            for dx, dy, r in ((0, 3, 4.4), (-5, -3, 2), (0, -5, 2), (5, -3, 2)):
                px[(x - cx - dx) ** 2 + (y - gy - dy) ** 2 < r * r] = (250, 206, 202)
    px[WALL - 34:WALL] = (120, 190, 176)
    px[WALL - 34:WALL][((x // 24) % 24 == 0)[WALL - 34:WALL]] = (100, 170, 158)
    px[(y >= WALL - 34) & (y < WALL) & (x % 24 < 2)] = (92, 160, 150)
    px[WALL - 37:WALL - 32] = (250, 246, 236)
    px[:12] = (184, 124, 84)
    for x0, y0, x1, y1 in PANES:
        px[y0 - 9:y1 + 9, x0 - 9:x1 + 9] = OUT
        px[y0 - 7:y1 + 7, x0 - 7:x1 + 7] = (186, 128, 88)
        px[y0:y1, x0:x1] = (150, 214, 244)
        px[y1 - 20:y1, x0:x1] = (142, 206, 116) if theme != "xmas" else (240, 248, 255)
        cloud = ((x - x0 - 22) / 14.0) ** 2 + ((y - y0 - 20) / 6.0) ** 2 < 1
        px[cloud] = (255, 255, 255)
        px[y0:y1, (x0 + x1) // 2 - 2:(x0 + x1) // 2 + 2] = px[(y0 + y1) // 2 - 2:(y0 + y1) // 2 + 2, x0:x1] = (186, 128, 88)
        px[y1 + 5:y1 + 12, x0 - 14:x1 + 14] = (214, 160, 110)
        for i in range(150):  # sunlight on the boards
            sx, yy = int(i * 0.42), WALL + 10 + i
            px[yy, x0 + sx:x1 + sx] = np.minimum(255, px[yy, x0 + sx:x1 + sx].astype(int) + (20, 18, 6))
    for x0, x1, sy in SHELVES:  # a walkway for cats
        px[sy + 7:sy + 12, x0 + 4:x1 - 4] = (206, 170, 156)
        px[sy - 2:sy + 8, x0 - 2:x1 + 2] = OUT
        px[sy:sy + 6, x0:x1] = (222, 168, 116)
        px[sy:sy + 2, x0:x1] = (246, 204, 156)
    def rug(cx, cy, rx, ry, colours):
        d = np.hypot((x - cx) / rx, (y - cy) / ry)
        for edge, c in colours:
            px[d < edge] = c
    rug(600, 360, 190, 92, ((1.03, OUT), (1.0, (246, 150, 172)), (0.92, (255, 240, 226)), (0.86, (255, 190, 202)), (0.5, (255, 240, 226)), (0.45, (246, 150, 172))))
    for cx, cy, c in ((330, 560, (142, 210, 192)), (870, 560, (190, 164, 236)), (600, 640, (255, 212, 120))):
        rug(cx, cy, 122, 62, ((1.03, OUT), (1.0, c), (0.9, (255, 248, 236)), (0.84, c)))
    for i in range(10):
        px[WALL + i] = (px[WALL + i] * (0.66 + i * 0.033)).astype(np.uint8)
    px[WALL - 2:WALL] = OUT
    px[-18:, 548:652] = (246, 150, 172)  # the mat at the door
    px[-16:-4, 554:646] = (255, 240, 226)
    px[-5:] = px[:, :5] = px[:, -5:] = px[:3] = OUT
    s = Art(W, WALL)
    for hero, cx in DOORS.items():
        ramp, fur = ("k_rose", "k_orange") if hero == "miso" else ("k_night", "k_lilac")
        s.part("k_white", box(cx - 34, 40, cx + 34, WALL), 5)
        s.part(ramp, both(box(cx - 27, 66, cx + 27, WALL), ell(cx, 66, 27, 18)), 7)
        s.part("s_banana" if hero == "miso" else "k_cyan", ell(cx, 82, 13, 13), 5)
        s.part(fur, inside(both(ell(cx, 87, 9, 8), *([poly([(cx + d * 9, 86), (cx + d * 9, 73), (cx + d * 2, 81)]) for d in (-1, 1)] if hero == "miso" else [ell(cx + d * 8.6, 88, 3.6, 8) for d in (-1, 1)])), ell(cx, 82, 13, 13)), 3)
        s.dots(OUT, [(cx + d * 4, 86 + j) for d in (-1, 1) for j in (0, 1)] + [(cx, 90)])
        s.part("k_gold", ell(cx + 19, 124, 3, 3), 2)
        if hero == "comet":
            s.part("s_banana", star(cx - 14, 146, 5), 1, False)
            s.part("s_banana", star(cx + 8, 156, 4), 1, False)
        else:
            s.part("k_seal", both(box(cx - 9, 152, cx + 9, WALL), ell(cx, 152, 9, 7)), 3)
    for lx in (120, 330, 1100):  # lamps with ears
        s.part("dark", box(lx - 1, 0, lx + 1, 34), 1)
        s.part("s_banana", both(ell(lx, 46, 15, 12), poly([(lx - 14, 44), (lx - 14, 28), (lx - 3, 38)]), poly([(lx + 14, 44), (lx + 14, 28), (lx + 3, 38)])), 5)
    if theme != "normal":
        for i, gx in enumerate(range(16, W - 8, 24)):
            gy = 14 + 8 * abs(math.sin(gx / 90))
            s.part(("red", "gold", "leaf")[i % 3] if theme == "xmas" else "red", ell(gx, gy, 4.4, 4.8), 2)
    top = s.finish()
    top = np.array(top)
    on = top[..., 3] > 0
    px[:WALL][on] = top[on][:, :3]
    for cx in DOORS.values():
        px[(np.abs(x - cx) < 32) & (y > WALL + 2) & (y < WALL + 18)] = (246, 150, 172)
        px[(np.abs(x - cx) < 28) & (y > WALL + 5) & (y < WALL + 15)] = (255, 240, 226)
    Image.fromarray(px).quantize(120).save(f"world/{theme}/catcafe.png")


def layout(front, room):  # where the front door of a home is
    chairs = [[f"beanbag_{h}", x, y, 46, 18, "beanbag"] for h, x, y in (("mochi", 236, 572), ("tock", 424, 572), ("pip", 776, 572), ("boulder", 964, 572), ("mochi", 506, 654), ("pip", 694, 654))]
    return {"catcafe": {"w": W, "h": H, "title": "Cat cafe", "solid": [[0, 0, W, WALL + 4]],
                        "props": [["cafebar", 196, 262, 258, 48, "cafebar"], ["tipjar", 366, 236, 40, 16, "tipjar"], ["cattree", 600, 372, 112, 22, "cattree"], ["adoptboard", 1098, 246, 100, 14, "adoptboard"],
                                  ["cattable", 330, 574, 82, 28, ""], ["cattable", 870, 574, 82, 28, ""], ["cattable", 600, 656, 82, 28, ""], ["catsofa", 1086, 420, 128, 28, "bench"], ["catsofa", 112, 420, 128, 28, "bench"],
                                  ["yarnbasket", 820, 350, 58, 20, "yarnbasket"], *chairs, *[["plant", px, py, 26, 10, ""] for px, py in ((30, 790), (1170, 790), (30, 300), (1172, 300), (470, 800), (730, 800))]],
                        "exits": [{"area": [cx - 22, WALL, 44, 22], "dir": [0, -1], "to": h + "_living", "at": [front, room - 16], "label": h.title() + "'s home"} for h, cx in DOORS.items()]
                        + [{"area": [552, H - 22, 96, 22], "dir": [0, 1], "to": "town", "at": [1040, 622], "label": "Town"}]}}
