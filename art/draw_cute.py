"""The face that everybody you fight has: big shiny eyes, pink cheeks and a small mouth.
And the zombies, who are really just sleepy and want a hug."""
from draw_pip import OUT, RAMP, both, ell, poly

WHITE = (255, 255, 255)
RAMP.update({
    "u_zom": [(66, 140, 112), (108, 188, 142), (160, 224, 170), (214, 248, 208)], "u_blush": [(226, 96, 130), (250, 132, 160), (255, 164, 186), (255, 200, 214)],
    "u_bow": [(190, 50, 110), (236, 92, 150), (255, 146, 190), (255, 206, 226)],
})
box = lambda x0, y0, x1, y1: poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def eye(s, x, y, r, glow="s_cyan"):
    s.part("dark", ell(x, y, r, r * 1.14), 2)
    s.part(glow, ell(x, y + r * 0.42, r * 0.66, r * 0.56), 2, False)
    s.part("dark", ell(x, y - r * 0.02, r * 0.52, r * 0.6), 1, False)
    s.part("s_white", ell(x - r * 0.3, y - r * 0.42, r * 0.36, r * 0.38), 1, False)
    if r > 5:
        s.part("s_white", ell(x + r * 0.38, y + r * 0.42, r * 0.17, r * 0.17), 1, False)


def face(s, cx, y, gap, r, glow="s_cyan", mouth="smile", low=1.5):  # low: how far down the mouth is, in eyes
    for d in (-1, 1):
        s.part("u_blush", ell(cx + d * (gap + r * 0.95), y + r * 1.2, r * 0.6, r * 0.34), 1, False)
        eye(s, cx + d * gap, y, r, glow)
    m = y + r * low
    w = r * 0.8
    if mouth == "open":  # a happy shout
        s.part("dark", both(ell(cx, m, w, r * 0.72), box(cx - w, m - r * 0.7, cx + w, m - r * 0.1)) if False else ell(cx, m + r * 0.1, w, r * 0.7), 2)
        s.part("u_blush", ell(cx, m + r * 0.42, w * 0.6, r * 0.28), 1, False)
        s.part("s_white", poly([(cx - w * 0.42, m - r * 0.52), (cx + w * 0.02, m - r * 0.56), (cx - w * 0.2, m - r * 0.16)]), 1, False)
    else:  # a cat smile with one small tooth
        n = max(3, round(w))
        s.dots(OUT, [(round(cx) + d * i, round(m + (0.32 * r) * (1 - ((i - n / 2) / (n / 2)) ** 2)) + j) for d in (-1, 1) for i in range(n + 1) for j in range(2 if r > 5 else 1)])
        if r > 5:
            s.part("s_white", poly([(cx + n * 0.3, m + r * 0.26), (cx + n * 0.85, m + r * 0.22), (cx + n * 0.6, m + r * 0.56)]), 1, False)


def bow(s, x, y, r, ramp="u_bow"):
    s.part(ramp, both(poly([(x, y), (x - r, y - r * 0.7), (x - r, y + r * 0.7)]), poly([(x, y), (x + r, y - r * 0.7), (x + r, y + r * 0.7)])), 2)
    s.part(ramp, ell(x, y, r * 0.3, r * 0.34), 1)


def zombie(s, kind, m, f, z, k):  # m: the middle, f: the feet, z: how big, k: the step
    cloth, hair = {"walker": ("s_cyan", "s_choco"), "bride": ("s_white", "s_pink"), "miner": ("bill", "s_banana"), "zom": ("teal", "s_choco"), "zrun": ("bill", "red"), "brute": ("s_lilac", "s_night")}[kind]
    for d in (-1, 1):
        s.part("u_zom", ell(m + d * 7 * z, f - 3 * z - (k if d > 0 else 2 - k) * 0.7, 6 * z, 4 * z), 2)
    s.part(cloth, both(ell(m, f - 14 * z, 13 * z, 11 * z), box(m - (15 if kind == "bride" else 11) * z, f - 14 * z, m + (15 if kind == "bride" else 11) * z, f - 5 * z)), 5)
    s.part("s_banana", ell(m, f - 9 * z, 2.4 * z, 2.4 * z), 1)
    s.dots(RAMP[cloth][0], [(round(m - 8 * z) + i, round(f - 7 * z) + i % 2) for i in range(round(5 * z))])
    for d in (-1, 1):  # sleepy arms held out for a hug
        s.part("u_zom", both(ell(m + d * 14 * z, f - (17 - k * d * 0.5) * z, 5.6 * z, 4.6 * z), ell(m + d * 17 * z, f - (19 - k * d * 0.5) * z, 4.4 * z, 4.4 * z)), 3)
    s.part("u_zom", both(ell(m, f - 35 * z, 20 * z, 17 * z)), 8)
    for d in (-1, 1):
        s.part("u_zom", ell(m + d * 19 * z, f - 33 * z, 3.4 * z, 4 * z), 1)
    if kind == "miner":
        s.part("s_banana", both(ell(m, f - 44 * z, 19 * z, 11 * z), box(m - 21 * z, f - 45 * z, m + 21 * z, f - 41 * z)), 4)
        s.part("s_white", ell(m, f - 48 * z, 4.4 * z, 4.4 * z), 2)
    else:
        s.part(hair, poly([(m - 20 * z, f - 35 * z), (m - 18 * z, f - 47 * z), (m - 8 * z, f - 54 * z), (m + 3 * z, f - 55 * z), (m + 14 * z, f - 50 * z), (m + 20 * z, f - 36 * z), (m + 13 * z, f - 42 * z), (m + 5 * z, f - 40 * z), (m - 2 * z, f - 44 * z), (m - 10 * z, f - 40 * z)]), 4)
        s.part("leaf", both(poly([(m + 1 * z, f - 53 * z), (m - 6 * z, f - 60 * z), (m + 1 * z, f - 58 * z)]), poly([(m + 1 * z, f - 53 * z), (m + 8 * z, f - 61 * z), (m + 5 * z, f - 55 * z)])), 1)  # something grows there
    if kind == "bride":
        s.part("s_white", both(ell(m - 18 * z, f - 34 * z, 5 * z, 13 * z), ell(m + 18 * z, f - 34 * z, 5 * z, 13 * z)), 3)
    if kind in ("bride", "zrun"):
        bow(s, m + 11 * z, f - 48 * z, 7 * z)
    face(s, m, f - 32 * z, 8.4 * z, 4.6 * z, "s_lime" if kind != "bride" else "s_pink", "open" if k else "smile", 1.45)
    if kind in ("walker", "zom", "brute"):  # a plaster
        s.part("s_peach", poly([(m - 15 * z, f - 41 * z), (m - 9 * z, f - 44 * z), (m - 8 * z, f - 41 * z), (m - 14 * z, f - 38 * z)]), 1)


# ---------- pets: a big round head, a small body, and that face; looking right ----------
RAMP.update({
    "u_gold": [(214, 128, 30), (248, 182, 48), (255, 222, 96), (255, 250, 190)], "u_sky": [(74, 140, 226), (112, 190, 250), (170, 224, 255), (236, 250, 255)],
    "u_mint": [(44, 158, 138), (92, 208, 176), (156, 240, 206), (226, 255, 240)], "u_plum": [(92, 66, 158), (134, 100, 212), (178, 146, 248), (226, 210, 255)],
    "u_tan": [(168, 104, 62), (208, 142, 86), (240, 184, 124), (255, 222, 176)], "u_ash": [(112, 124, 164), (150, 164, 204), (194, 206, 236), (236, 242, 255)],
    "u_milk": [(196, 186, 216), (228, 222, 242), (250, 247, 255), (255, 255, 255)], "u_fire": [(206, 70, 40), (244, 116, 52), (255, 166, 84), (255, 220, 150)],
})


def chibi(s, kind, step, k, ground):  # k: 1 for a pet, 1.3 for a battle pet
    import math
    P = lambda x, y: (x * k, ground - (40 - y) * k)
    E = lambda x, y, a, b=None: ell(*P(x, y), a * k, (b or a) * k)
    Y = lambda *pts: poly([P(*p) for p in pts])
    up = 1.5 if step else 0
    a, b = (2, 0) if step else (0, 2)
    N = lambda n: max(1, round(n * k))
    fur, tummy, glow = {
        "puppy": ("u_tan", "cream", "wood"), "kitten": ("u_ash", "u_milk", "s_cyan"), "bunny": ("u_milk", "u_blush", "s_pink"), "turtle": ("u_mint", "cream", "leaf"),
        "jelly": ("u_plum", "u_blush", "s_pink"), "dragon": ("u_fire", "s_banana", "s_banana"), "panda": ("u_milk", "u_milk", "s_cyan"), "axolotl": ("u_blush", "cream", "s_pink"),
        "cloudlamb": ("s_peach", "u_milk", "s_cyan"), "robopup": ("u_milk", "s_cyan", "s_cyan"), "unicorn": ("u_milk", "u_milk", "s_lilac"), "phoenix": ("u_fire", "s_banana", "s_banana"),
        "goldcat": ("u_gold", "u_milk", "s_pink"), "golddog": ("u_gold", "u_milk", "s_cyan"), "icebunny": ("u_sky", "u_milk", "s_cyan"), "starfox": ("u_plum", "u_milk", "s_banana"),
        "gunner": ("u_gold", "u_milk", "s_lime"), "saber": ("u_sky", "u_milk", "s_pink"),
        "thistle": ("s_peach", "cream", "leaf"), "frost": ("u_milk", "u_milk", "s_cyan"), "storm": ("b_owl", "u_milk", "c_amber"), "golem": ("s_grave", "s_grave", "c_jade"), "ember": ("u_fire", "u_milk", "s_banana"), "moon": ("u_plum", "u_milk", "s_banana"),
    }[kind]
    cat = kind in ("kitten", "goldcat", "gunner", "moon")
    dog = kind in ("puppy", "golddog", "saber", "robopup")
    # what is behind the body
    if cat:
        s.part(fur, both(*[E(9 - 4 * math.sin(i * 0.5), 34 - i * 3 - up * (i / 5), 2.6, 2.6) for i in range(7)]), N(2))
    if kind == "moon":
        s.part("s_banana", E(8, 14 - up, 3.4), N(2))
    if dog:
        s.part(fur, Y((12, 32), (3, 24 + a), (4, 20 + a), (8, 21 + a), (15, 29)), N(2))
    if kind in ("bunny", "icebunny"):
        s.part(tummy if kind == "icebunny" else fur, E(9, 33 - up, 4.4), N(2))
    if kind == "dragon":
        s.part(fur, Y((13, 36), (3, 33), (1, 26), (6, 28), (8, 31), (16, 31)), N(2))
        s.part("s_banana", Y((17, 28), (4, 16 + a * 2), (8, 26 + a), (12, 30)), N(2))
    if kind == "axolotl":
        s.part("s_pink", Y((12, 34), (3, 27 + a), (2, 33), (5, 39 - a), (14, 37)), N(2))
    if kind == "phoenix":
        for i, r in enumerate(("red", "bill", "s_banana")):
            s.part(r, Y((15, 32), (2 + i * 2, 24 + i * 6 + a), (6 + i * 2, 29 + i * 5), (16, 36)), N(1))
    if kind == "unicorn":
        for i, r in enumerate(("s_pink", "s_banana", "s_cyan")):
            s.part(r, Y((13, 30 + i * 2), (3 + i, 28 + i * 3 + a), (4 + i, 34 + i * 2), (13, 35 + i)), N(1))
    if kind in ("ember", "starfox"):
        for i in range(3):
            s.part("s_banana" if i == 1 else fur, Y((14, 35), (2 + i * 3, 24 - i * 6 + up), (8 + i * 3, 20 - i * 5 + up), (18, 32)), N(2))
    if kind == "storm":
        s.part(fur, Y((16, 26), (3, 18 if step else 30), (4, 26 if step else 38), (16, 36)), N(2))
    if kind == "thistle":
        s.part("c_jade", both(*[Y((18 + 10 * math.cos(t - 0.3), 28 - 10 * math.sin(t - 0.3)), (20 + 20 * math.cos(t), 24 - up - 19 * math.sin(t)), (18 + 10 * math.cos(t + 0.3), 28 - 10 * math.sin(t + 0.3))) for i in range(9) for t in [0.8 + i * 0.3]], E(18, 27, 13, 12)), N(4))
    if kind == "jelly":
        for i, x in enumerate((17, 23, 29, 35)):
            s.part(fur, Y((x - 2, 27 - up), (x + 2, 27 - up), (x + (2 if (i + step) % 2 else -1), 39 - up), (x + (0 if (i + step) % 2 else -3), 39 - up)), N(1))
    elif kind == "robopup":
        for i, x in enumerate((15, 21, 27)):
            s.part("dark", E(x, 39 - (a if i % 2 else b), 2.8, 2.8), 1)
        s.part(fur, both(E(20, 31, 9, 6)), N(4))
        s.part("s_cyan", E(20, 32, 4, 2), 1, False)
    else:
        if kind == "cloudlamb":
            s.part("u_milk", both(*[E(x, y - up, r) for x, y, r in ((12, 32, 5), (17, 28, 6), (24, 28, 6), (28, 33, 5), (20, 34, 6))]), N(4))
            for i, r in enumerate(("s_pink", "s_banana", "s_cyan")):
                s.part(r, E(14, 33 - up, 3.6 - i, 3.6 - i), 1, False)
        elif kind == "turtle":
            s.part("teal", both(E(17, 30, 13, 9)), N(5))
            for x, y in ((12, 28), (19, 25), (22, 32), (14, 34)):
                s.part("s_lime", E(x, y, 2.2, 1.8), 1, False)
        else:
            s.part("dark" if kind == "panda" else fur, E(20, 31, 10, 6.5), N(5))
            s.part(tummy, E(23, 32, 5, 3.6), N(2), False)
        feet = "dark" if kind in ("panda",) else "s_banana" if kind in ("phoenix", "storm") else "s_pink" if kind == "unicorn" else fur
        for i, x in enumerate((13, 19, 27)):
            s.part(feet, E(x, 39 - (a if i % 2 else b), 3.4, 3), N(2))
    # the head and its ears
    hy = 19 - up
    if cat:
        for x, d in ((21, -1), (38, 1)):
            s.part(fur, Y((x - 6, hy - 5), (x + d * 3, hy - 17), (x + 6, hy - 6)), N(3))
            s.part("u_blush", Y((x - 2.4, hy - 8), (x + d * 2, hy - 13.6), (x + 2.6, hy - 8)), 1, False)
    if kind in ("ember", "starfox"):
        for x, d in ((20, -1), (39, 1)):
            s.part(fur, Y((x - 7, hy - 4), (x + d * 4, hy - 18), (x + 7, hy - 6)), N(3))
            s.part("dark", Y((x - 1.6 + d * 2.4, hy - 13), (x + d * 4, hy - 17.6), (x + 1.6 + d * 2.4, hy - 13)), 1, False)
    if kind in ("bunny", "icebunny"):
        for x, d in ((24, -1), (34, 1)):
            s.part(fur, E(x + d, hy - 14, 3.8, 9), N(3))
            s.part("u_blush", E(x + d, hy - 13, 1.8, 6), 1, False)
    if kind in ("panda", "frost"):
        for x in (19, 40):
            s.part("dark" if kind == "panda" else fur, E(x, hy - 10, 4.6), N(2))
            if kind == "frost":
                s.part("u_blush", E(x, hy - 9.4, 2.4), 1, False)
    if kind in ("dragon",):
        for x, d in ((23, -1), (37, 1)):
            s.part("s_banana", Y((x - 3, hy - 9), (x + d * 3, hy - 17), (x + 3, hy - 9)), N(1))
    if kind == "axolotl":
        for d in (-1, 1):
            for i in range(3):
                s.part("s_pink", Y((29 + d * 11, hy - 5 + i * 5), (29 + d * 20, hy - 10 + i * 7 + up), (29 + d * 11, hy - 1 + i * 5)), 1)
    if kind == "storm":
        for x, d in ((20, -1), (39, 1)):
            s.part(fur, Y((x - 5, hy - 6), (x + d * 4, hy - 16), (x + 5, hy - 8)), N(2))
    if kind == "phoenix":
        for i, x in enumerate((24, 29, 34)):
            s.part("s_banana" if i % 2 else "bill", Y((x - 3, hy - 9), (x + (i - 1) * 3, hy - 18 + abs(i - 1) * 3), (x + 3, hy - 9)), 1)
    if kind == "robopup":
        s.part("steel", Y((28, hy - 15), (30.5, hy - 15), (30.5, hy - 9), (28, hy - 9)), 1)
        s.part("s_pink", E(29.2, hy - 16, 2.6), 1)
    if kind == "golem":
        s.part(fur, both(*[Y((x, hy - 15), (x + 6, hy - 15), (x + 6, hy - 6), (x, hy - 6)) for x in (17, 26, 35)]), N(2))
    w, h = (14.5, 12) if kind != "golem" else (14, 12.5)
    if kind == "jelly":
        s.part(fur, both(E(28, hy + 1, 15, 13)), N(7))
        s.part("s_banana", star(*P(22, hy - 7), 4.6 * k), 1, False)
    elif kind == "storm":
        s.part(fur, E(29, hy, 14, 12), N(6))
        s.part("u_milk", both(E(23.5, hy + 1, 6.4, 7), E(34.5, hy + 1, 6.4, 7)), N(2), False)
    elif kind == "golem":
        s.part(fur, both(E(29, hy, w, h), Y((15, hy - 8), (43, hy - 8), (43, hy + 8), (15, hy + 8))), N(5))
        s.part("leaf", both(E(18, hy - 9, 5, 2.6), E(16, hy - 5, 2.6, 4)), N(1))
    elif kind == "cloudlamb":
        s.part(fur, E(29, hy + 1, 13, 11), N(6))
        s.part("u_milk", both(*[E(x, y, r) for x, y, r in ((20, hy - 7, 5), (27, hy - 10, 5.4), (35, hy - 9, 5), (40, hy - 5, 3.6), (17, hy - 2, 3.6))]), N(3))
    else:
        s.part(fur, E(29, hy, w, h), N(7))
    if kind == "thistle":
        s.part("c_jade", both(*[Y((x - 4, hy - 7), (x, hy - 16 + abs(x - 28) * 0.4), (x + 4, hy - 7)) for x in (18, 24, 30, 36)]), N(2))
    if kind in ("puppy", "golddog", "saber"):
        ear = {"puppy": "boot" if False else "wood", "golddog": "u_tan", "saber": "c_sapphire"}[kind]
        for d in (-1, 1):
            s.part(ear, E(29 + d * 14, hy - 1 + (a if d > 0 else b) * 0.5, 4.2, 8), N(2))
    if kind == "panda":
        for x in (23.4, 35):
            s.part("dark", E(x, hy + 1.6, 5.2, 5.8), 1, False)
    if kind in ("kitten", "moon"):
        s.dots(RAMP[fur][0], [(round(P(x, 0)[0]) + j, round(P(0, y)[1])) for x, y, n in ((26, hy - 10, 1), (29, hy - 10, 1), (32, hy - 10, 1)) for j in range(1)] + [(round(P(x, 0)[0]), round(P(0, hy - 9)[1])) for x in (26, 29, 32)])
    if kind == "unicorn":
        s.part("s_banana", Y((27, hy - 10), (31, hy - 21), (33, hy - 10)), N(1))
        for i, r in enumerate(("s_pink", "s_banana", "s_cyan", "s_lilac")):
            s.part(r, E(17 - (i == 1) + i * 0.4, hy - 7 + i * 5, 4), N(1))
    if kind in ("puppy", "golddog", "saber", "moon", "ember", "starfox", "frost", "kitten", "goldcat", "gunner", "unicorn"):
        s.part("u_milk", E(29.6, hy + 7, 6.4, 4.2), N(2), False)
    face(s, *P(29.2, hy + 1.4), 6.2 * k, 4.2 * k, glow, "smile", 1.45)
    if kind == "phoenix" or kind == "storm":
        s.part("bill", Y((26.6, hy + 4), (32, hy + 4), (29.3, hy + 8)), 1)
    elif cat or dog or kind in ("ember", "starfox", "frost", "bunny", "icebunny", "panda", "thistle"):
        s.part("s_pink" if cat or "bunny" in kind else "dark", E(29.4, hy + 5, 1.5, 1.1), 1, False)
    # what it wears
    if kind in ("puppy", "golddog"):
        s.part("red", Y((20, 28 - up / 2), (37, 28 - up / 2), (36, 31 - up / 2), (21, 31 - up / 2)), 1)
        s.part("s_banana", E(29, 32 - up / 2, 2.2), 1)
    if kind in ("goldcat", "icebunny"):
        bow(s, *P(29, 30.5 - up / 2), 5 * k, "u_bow" if kind == "goldcat" else "s_banana")
    if kind == "starfox":
        s.part("s_banana", star(*P(29, hy - 7.6), 3.6 * k), 1)
    if kind == "frost":
        s.part("c_sapphire", Y((20, 28), (38, 28), (29, 34)), N(1))
        s.part("b_ice", both(*[Y((x - 2.6, 28), (x + 2.6, 28), (x - 1, 19 - up)) for x in (10, 14)]), 1)
    if kind == "ember":
        s.part("c_ruby", star(*P(29, hy - 7.6), 3.2 * k), 1)
    if kind == "storm":
        s.part("c_amber", Y((5, 30), (10, 30), (8, 34), (12, 34), (5, 41), (7, 36), (3, 36)), 1)
    if kind == "gunner":  # a hero with a toy machine gun
        s.part("red", Y((15, hy - 8), (43, hy - 8), (43, hy - 5), (15, hy - 5)), 1)
        s.part("red", Y((15, hy - 7), (9, hy - 9), (10, hy - 4)), 1)
        y = 30
        s.part("steel", Y((22, y), (38, y), (38, y + 5), (22, y + 5)), N(2))
        s.part("dark", both(*[Y((38, y + i * 2), (48, y + i * 2), (48, y + 1 + i * 2), (38, y + 1 + i * 2)) for i in range(2)]), 1)
        s.part("s_banana", both(*[E(24 + i * 3, y + 7 + (i % 2), 1.4) for i in range(5)]), 1)
        s.part(fur, both(E(26, y + 4, 3), E(35, y + 5, 2.8)), N(1))
    if kind == "saber":  # and one with a sword of light
        s.part("dark", Y((38, 32), (42, 29), (44, 31), (40, 34)), 1)
        s.part("s_pink", Y((41, 28), (47, 8), (49.6, 9), (44.4, 30)), N(1))
        s.part("s_white", Y((43, 27), (47.4, 10), (48.2, 10.4), (44, 28)), 1, False)
        s.part(fur, E(39, 33, 3), N(1))


def star(x, y, r):
    import math
    return poly([(x + (r if i % 2 == 0 else r * 0.48) * math.sin(i * math.pi / 5), y - (r if i % 2 == 0 else r * 0.48) * math.cos(i * math.pi / 5)) for i in range(10)])


# ---------- fish: one big eye, a pink cheek and a smile. d: -1 looks left, 1 looks right ----------
def fishy(s, x, y, r, d=-1, glow="s_cyan", smile=True):
    eye(s, x, y, r, glow)
    s.part("u_blush", ell(x - d * r * 1.2, y + r * 1.5, r * 0.72, r * 0.42), 1, False)
    if smile:
        n = max(3, round(r * 0.9))
        s.dots(OUT, [(round(x + d * r * 0.55) - n // 2 + i, round(y + r * 1.75 + (r * 0.34) * (1 - ((i - n / 2) / (n / 2)) ** 2))) for i in range(n + 1)])


def newfish(s, kind):  # the new ones in the lake; they look left
    import math
    tail = lambda ramp, x=38, y=21, r=10: s.part(ramp, both(ell(x + r * 0.6, y - r * 0.55, r * 0.62, r * 0.5), ell(x + r * 0.6, y + r * 0.55, r * 0.62, r * 0.5), ell(x, y, 4, 4)), 3)
    body = lambda ramp, a=17, b=13: s.part(ramp, ell(24, 21, a, b), 8)
    dots = lambda c, spots: s.dots(c, [(x + i, y + j) for x, y in spots for i in range(2) for j in range(2)])
    g = "s_cyan"
    if kind == "berry":
        tail("leaf"); body("red"); dots((255, 232, 150), ((24, 12), (31, 15), (28, 20), (35, 21), (31, 26), (25, 29)))
        s.part("leaf", both(*[poly([(24, 11), (14 + i * 7, 6 - (i % 2) * 3), (24 + (i - 1.5) * 4, 12)]) for i in range(4)]), 2)
    if kind == "panda":
        tail("dark"); body("u_milk"); s.part("dark", both(ell(18, 9, 4, 4), ell(30, 9, 4, 4)), 2); s.part("dark", ell(15, 19, 6, 6.5), 1, False); s.part("dark", poly([(28, 22), (38, 26), (28, 31)]), 2)
    if kind == "cloud":
        s.part("u_milk", both(*[ell(x, y, r, r) for x, y, r in ((13, 23, 8), (21, 15, 9), (30, 16, 9), (35, 24, 8), (24, 26, 10), (45, 18, 5), (47, 25, 5))]), 7); dots((150, 214, 255), ((22, 35), (30, 35), (26, 37)))
        g = "s_lilac"
    if kind == "donut":
        tail("s_choco"); body("u_tan", 17, 14); s.part("s_pink", both(ell(24, 18, 16, 10), *[ell(12 + i * 6, 24 + (i % 2) * 2, 3, 4) for i in range(5)]), 4); s.part("s_choco", ell(31, 21, 4, 4), 2)
        for c, spots in (((255, 240, 120), ((22, 11), (36, 17))), ((130, 230, 255), ((29, 12), (25, 26))), ((255, 255, 255), ((33, 14), (37, 24)))): dots(c, spots)
    if kind == "unicorn":
        for i, r in enumerate(("s_pink", "s_banana", "s_cyan")): s.part(r, ell(46 + (i % 2) * 3, 14 + i * 7, 6, 4), 2)
        body("u_milk")
        for i, r in enumerate(("s_pink", "s_banana", "s_cyan", "s_lilac")): s.part(r, ell(22 + i * 5, 9 + i * 1.6, 4, 4), 2)
        s.part("s_banana", poly([(12, 11), (8, -1), (18, 9)]), 2); g = "s_lilac"
    if kind == "kitty":
        tail("u_ash"); body("u_ash"); s.part("u_ash", both(poly([(9, 12), (10, 1), (19, 9)]), poly([(20, 9), (28, 1), (30, 12)])), 3)
        s.dots(RAMP["u_ash"][0], [(x, y) for x in (32, 36) for y in range(14, 20)]); s.dots(OUT, [(5 - i, 25 + j * 3) for i in range(4) for j in (0, 1)])
    if kind == "lolly":
        tail("s_pink"); body("s_pink", 16, 14); s.part("s_white", both(*[ell(26 + math.cos(t / 3) * t * 0.28, 21 + math.sin(t / 3) * t * 0.26, 1.7, 1.7) for t in range(4, 40)]), 1, False); g = "s_pink"
    if kind == "boo":
        s.part("u_milk", both(ell(23, 20, 16, 14), poly([(34, 12), (54, 14), (46, 20), (54, 25), (46, 28), (50, 34), (32, 32)])), 7); g = "s_lilac"
    if kind == "crown":
        tail("u_plum"); body("u_plum"); s.part("s_banana", poly([(11, 11), (9, 0), (17, 6), (23, -1), (29, 6), (37, 0), (35, 11)]), 3); s.part("red", ell(23, 7, 2, 2), 1, False); g = "s_banana"
    if kind == "rainbow":
        for i, r in enumerate(("red", "s_banana", "s_cyan")): s.part(r, ell(46, 12 + i * 8, 7, 4), 2)
        body("s_cyan", 18, 13)
        for i, r in enumerate(("red", "bill", "s_banana", "s_lime")): s.part(r, both(poly([(20 + i * 5, 7 + i), (25 + i * 5, 8 + i), (25 + i * 5, 34 - i), (20 + i * 5, 35 - i)])), 1, False)
        g = "s_banana"
    fishy(s, 13.5, 19, 5, -1, g)
