"""Lucky square: the race track, the stock exchange, the news billboard, the horses and the
company signs. draw_world.py uses this file. All designs are original."""
import math
from draw_pip import OUT, RAMP, both, ell, poly
from draw_street import WHITE, box, bulbs, entry, glass, house, star
from draw_work import awning

Art = None  # draw_world.py puts its drawing class here
RAMP.update({
    "h_cream": [(196, 150, 120), (232, 196, 158), (252, 228, 194), (255, 246, 226)], "h_brown": [(96, 50, 44), (142, 80, 58), (184, 114, 76), (222, 164, 118)],
    "h_grey": [(96, 100, 134), (138, 144, 178), (182, 188, 214), (226, 230, 244)], "h_dark": [(44, 36, 66), (68, 56, 98), (100, 84, 136), (150, 134, 186)],
    "h_gold": [(176, 96, 30), (222, 142, 46), (250, 188, 84), (255, 228, 154)], "h_green": [(70, 116, 60), (104, 160, 78), (152, 204, 108), (206, 240, 158)],
})
# coat, mane, cloth: the same order as HORSES in bets.js
HORSES = [("h_cream", "s_pink", "s_lime"), ("h_grey", "s_banana", "s_cyan"), ("h_gold", "bill", "s_night"), ("h_dark", "s_lilac", "s_banana"),
          ("s_white", "s_cyan", "s_pink"), ("h_brown", "c_amber", "red"), ("s_white", "s_lilac", "s_mint"), ("h_green", "s_lime", "c_amethyst")]


def limb(x0, y0, x1, y1, a, b):  # a leg piece, thinner at the end
    n = math.hypot(x1 - x0, y1 - y0) or 1
    dx, dy = -(y1 - y0) / n, (x1 - x0) / n
    return both(poly([(x0 + dx * a, y0 + dy * a), (x1 + dx * b, y1 + dy * b), (x1 - dx * b, y1 - dy * b), (x0 - dx * a, y0 - dy * a)]), ell(x1, y1, b, b), ell(x0, y0, a, a))


def leg(s, ramp, hoof, x, y, a, b):  # a: thigh, b: shin. 0 is straight down, plus is forwards
    kx, ky = x + 13 * math.sin(a), y + 13 * math.cos(a)
    fx, fy = kx + 13 * math.sin(b), ky + 13 * math.cos(b)
    s.part(ramp, both(limb(x, y, kx, ky, 5.4, 4), limb(kx, ky, fx, fy, 3.8, 3)), 3)
    s.part(hoof, ell(fx + 1, fy + 2, 4.4, 3.4), 2)


# thigh and shin of: far back, near back, far front, near front
GALLOP = [((-0.9, -1.3), (-0.6, -1.1), (1.1, 0.9), (0.8, 0.6)), ((0.1, -0.7), (0.4, -0.4), (0.5, -0.5), (0.0, -0.9)), ((0.9, 0.2), (1.1, 0.4), (-0.3, -1.3), (-0.6, -1.5)), ((0.0, -0.4), (-0.4, -0.8), (0.7, -0.6), (1.0, -0.3)),
          ((0, 0), (0.08, -0.08), (0, 0), (0.08, 0))]  # the last one stands


def horse(what):
    i, f = int(what[0]), int(what[1])
    coat, mane, cloth = HORSES[i]
    s = Art(120, 108)
    up = (0, -3, -5, -2, 0)[f]
    y = 64 + up
    wave = (0, 3, 1, -2, 0)[f]
    far, near, ffar, fnear = GALLOP[f]
    leg(s, coat, "dark", 34, y + 8, *far)
    leg(s, coat, "dark", 66, y + 8, *ffar)
    if f < 4:
        s.part(mane, both(poly([(24, y - 8), (10, y - 14 + wave), (0, y - 6 - wave), (6, y - 2), (2, y + 8 + wave), (14, y + 4), (26, y + 2)]), ell(22, y - 4, 7, 6)), 4)
    else:
        s.part(mane, both(ell(20, y, 8, 9), poly([(13, y - 2), (26, y), (22, y + 30), (12, y + 26)])), 4)
    s.part(coat, both(ell(38, y, 19, 14), ell(61, y, 18, 14), box(38, y - 13, 61, y + 12)), 8)
    s.part(coat, poly([(56, y - 8), (72, y - 30), (88, y - 20), (76, y + 8)]), 6)
    leg(s, coat, "dark", 37, y + 7, *near)
    leg(s, coat, "dark", 68, y + 7, *fnear)
    s.part(cloth, both(poly([(38, y - 14), (59, y - 14), (61, y + 5), (36, y + 5)])), 4)
    s.part("s_white", ell(48.5, y - 4, 6.6, 6.6), 1)
    digit(s, 47, y - 7, i + 1)
    head(s, 86, y - 27, 1, coat, mane, i, wave)
    return s, (60, 104)


DIGITS = {1: "010110010010111", 2: "110001010100111", 3: "110001010001110", 4: "101101111001001", 5: "111100110001110", 6: "011100111101111", 7: "111001010010010", 8: "111101111101111"}


def digit(s, x, y, n, colour=OUT):
    s.dots(colour, [(x + i % 3, round(y) + i // 3) for i, on in enumerate(DIGITS[n]) if on == "1"])


def head(s, x, y, k, coat, mane, i, wave=0):  # looks right. k is the size
    e = lambda dx, dy, w, h: ell(x + dx * k, y + dy * k, w * k, h * k)
    p = lambda *pts: poly([(x + a * k, y + b * k) for a, b in pts])
    s.part(coat, p((-10, -8), (-9, -24), (-1, -11)), 2)  # ears
    s.part(mane, both(e(-13, -4, 8, 8), e(-18, 7 + wave * 0.5, 8, 9), e(-22, 18 + wave, 7, 9), p((-22, 0), (-32, 12 + wave), (-22, 14))), 4)
    s.part(coat, both(e(0, 0, 14, 12.5), e(13, 6, 9, 8)), 6)
    s.part("s_white" if coat != "s_white" else "s_peach", e(17, 7, 6.4, 6.4), 3)
    s.part(coat, p((0, -8), (4, -24), (9, -8)), 2)
    s.part(mane, both(e(-3, -12, 9, 6), e(6, -10, 7, 5), e(-10, -8, 6, 7)), 3)
    s.part("dark", e(4, -1, 3.8, 5.2), 1)  # a big shiny eye
    r = max(1, round(1.6 * k))
    s.dots(WHITE, [(round(x + 4 * k) + a, round(y - 4 * k) + b) for a in range(r) for b in range(r + (k > 1))])
    s.dots(OUT, [(round(x + 19 * k) + a, round(y + 5 * k) + b) for a in range(r) for b in range(r)] + [(round(x + 10 * k + a), round(y + (11 + (a / k / 8) ** 0.5) * k)) for a in range(int(8 * k))])
    s.part("s_pink", e(-3, 6, 3.2, 1.8), 1, False)
    # everyone wears something of their own
    if i == 0:
        s.part("s_lime", both(e(-5, -18, 3, 7), e(0, -20, 3, 8), e(5, -17, 3, 6)), 2)
        s.part("s_pink", e(0, -13, 6, 4.6), 2)
    if i == 1:
        s.part("s_banana", both(p((-9, -13), (9, -11), (9, -17), (-9, -19))), 2)
        s.dots(RAMP["s_banana"][0], [(round(x + a * k), round(y - 15 * k + b)) for a in (-6, -1, 4) for b in range(-2, 3)])
    if i == 2:
        s.part("s_night", both(p((-13, -12), (13, -10), (10, -20), (-9, -22))), 3)
        s.part("gold", p((-13, -12), (13, -10), (12, -14), (-12, -16)), 2)
    if i == 3:
        s.part("s_lilac", both(p((-12, -10), (9, -11), (-2, -26), (-20, -20)), ), 4)
        s.part("s_white", both(e(-20, -19, 4.4, 4.4), p((-12, -9), (10, -10), (9, -14), (-12, -13))), 2)
    if i == 4:
        s.part("s_pink", p((-6, -4), (12, -5), (12, 1), (6, 3), (3, 0), (-2, 3), (-7, 2)), 2)
        s.dots(WHITE, [(round(x + a * k), round(y - 3 * k)) for a in (-4, -3, 7, 8)])
    if i == 5:
        s.part("s_banana", p((-1, -24), (7, -24), (3, -17), (9, -17), (-3, -7), (0, -14), (-5, -14)), 2)
    if i == 6:
        for a in range(5):
            s.part("s_pink", e(-3 + 6 * math.cos(a * 1.257), -14 + 6 * math.sin(a * 1.257), 3.6, 3.6), 1)
        s.part("s_banana", e(-3, -14, 2.6, 2.6), 1)
    if i == 7:
        s.part("red", p((-13, -9), (12, -10), (12, -14), (-13, -14)), 2)
        s.part("s_white", both(e(-1, -14, 6, 5), e(9, -14, 5, 4.6)), 2)
        s.part("s_cyan", both(e(-1, -14, 3.6, 3), e(9, -14, 3, 2.6)), 1)


def face(i):  # large, for the pictures in a race
    i = int(i)
    coat, mane, cloth = HORSES[i]
    s = Art(150, 140)
    s.part(coat, poly([(22, 139), (40, 66), (86, 74), (92, 139)]), 12)
    s.part(cloth, poly([(14, 139), (24, 116), (92, 118), (98, 139)]), 6)
    head(s, 76, 64, 2.35, coat, mane, i)
    return s, (75, 139)


# ---------- the companies ----------
FIRMS = ("nvidia", "noodle", "bubble", "paws", "cloud", "cheese", "sock", "fudge")


def firm(kind):
    s = Art(48, 48)
    back = {"nvidia": "s_lime", "noodle": "red", "bubble": "s_cyan", "paws": "s_peach", "cloud": "s_lilac", "cheese": "s_night", "sock": "s_mint", "fudge": "s_pink"}[kind]
    s.part(back, both(box(6, 3, 42, 45), box(3, 6, 45, 42)), 5)
    if kind == "nvidia":  # just a graphics card, not their logo
        s.part("dark", box(8, 14, 41, 33), 3)
        s.part("s_night", ell(17, 23.5, 7, 7), 2)
        s.part("s_night", ell(32, 23.5, 7, 7), 2)
        for x in (17, 32):
            s.part("s_white", ell(x, 23.5, 2.4, 2.4), 1)
        s.part("gold", box(12, 33, 34, 37), 1)
    if kind == "noodle":
        s.part("s_white", both(poly([(24, 6), (32, 18), (32, 32), (16, 32), (16, 18)])), 5)
        s.part("s_cyan", ell(24, 20, 4.4, 4.4), 2)
        s.part("s_banana", poly([(17, 34), (31, 34), (24, 44)]), 2)
        s.part("bill", both(poly([(16, 24), (9, 34), (16, 32)]), poly([(32, 24), (39, 34), (32, 32)])), 2)
    if kind == "bubble":
        for x, y, r in ((19, 27, 11), (33, 16, 8), (35, 33, 5)):
            s.part("s_white", ell(x, y, r, r), 4)
            s.part("s_cyan", ell(x + 1, y + 1, r - 3, r - 3), 2, False)
    if kind == "paws":
        s.part("s_choco", ell(24, 30, 9, 8), 3)
        for x, y in ((11, 22), (19, 14), (29, 14), (37, 22)):
            s.part("s_choco", ell(x, y, 4, 5), 2)
    if kind == "cloud":
        s.part("s_white", both(ell(16, 28, 9, 8), ell(26, 22, 11, 10), ell(35, 29, 8, 7), box(14, 28, 36, 36)), 5)
        s.part("s_banana", ell(36, 13, 5, 5), 2)
    if kind == "cheese":
        s.part("s_banana", poly([(7, 32), (34, 12), (42, 24), (42, 37), (7, 37)]), 5)
        for x, y, r in ((22, 31, 3.4), (33, 24, 3.6), (35, 34, 2.4)):
            s.part("c_amber", ell(x, y, r, r), 1)
    if kind == "sock":
        s.part("s_pink", both(box(16, 8, 28, 30), ell(28, 33, 11, 7), ell(22, 31, 7, 8)), 4)
        s.part("s_white", box(15, 7, 29, 13), 2)
        s.part("s_white", ell(36, 33, 3.6, 5), 2)
    if kind == "fudge":
        s.part("s_choco", both(box(12, 18, 36, 38)), 5)
        s.part("s_white", both(box(11, 14, 37, 21), ell(16, 22, 3.6, 4), ell(25, 23, 3.6, 5), ell(33, 22, 3.6, 4)), 3)
        s.part("red", ell(24, 11, 4, 4), 2)
    return s, (24, 45)


# ---------- the square ----------
def derbyhouse():  # the grandstand
    s = Art(320, 240)
    s.part("s_night", box(18, 66, 302, 226), 10)
    for row in range(4):  # the crowd
        s.part("s_lilac" if row % 2 else "s_mint", box(26, 82 + row * 21, 294, 103 + row * 21), 3)
        for k in range(16):
            x = 36 + k * 16.6 + (row % 2) * 6
            s.part(("s_pink", "s_banana", "s_cyan", "bill", "s_lime", "s_white", "red")[(k * 3 + row * 2) % 7], both(ell(x, 94 + row * 21, 5, 5), box(x - 5, 95 + row * 21, x + 5, 102 + row * 21)), 2)
            s.dots(OUT, [(round(x) - 2, 93 + row * 21), (round(x) + 2, 93 + row * 21)])
    s.part("s_white", poly([(6, 70), (34, 34), (286, 34), (314, 70)]), 7)
    for k in range(9):
        if k % 2 == 0:
            s.part("red", poly([(6 + k * 34.2, 70), (34 + k * 28, 34), (34 + (k + 1) * 28, 34), (6 + (k + 1) * 34.2, 70)]), 5)
    for x in (18, 160, 302):
        s.part("gold", box(x - 4, 68, x + 4, 226), 3)
    s.part("s_banana", both(ell(160, 34, 32, 30)), 6)  # a horseshoe
    s.part("s_night", both(ell(160, 35, 18, 18), box(148, 40, 172, 68)), 4)
    s.dots(OUT, [(160 + round(25 * math.cos(a)) + i, 35 + round(24 * math.sin(a)) + j) for a in (-2.9, -2.2, -1.57, -0.9, -0.2, 0.5, 2.6) for i in (0, 1) for j in (0, 1)])
    for d in (-1, 1):
        s.part("wood", box(160 + d * 112 - 1.5, 4, 160 + d * 112 + 1.5, 40), 1)
        s.part("s_pink" if d < 0 else "s_cyan", poly([(160 + d * 112, 5), (160 + d * 112 + 26, 12), (160 + d * 112, 20)]), 3)
    s.part("s_white", box(20, 170, 300, 226), 4)
    s.part("s_mint", box(24, 174, 296, 226), 6)
    for x in (62, 112, 208, 258):  # the counters
        s.part("dark", box(x - 18, 182, x + 18, 206), 3)
        s.part("s_banana", box(x - 21, 206, x + 21, 212), 2)
        s.part("s_white", box(x - 10, 188, x + 10, 202), 1)
        s.dots((226, 78, 98), [(x - 7 + i, 192 + j) for i in range(14) for j in (0, 5)])
    entry(s, 160, 226, "red")
    return s, (160, 226)


def exchange():  # a proud old bank with a glass tower
    s = Art(300, 280)
    s.part("s_cyan", box(92, 22, 208, 140), 12)
    for x in range(100, 204, 18):
        for y in range(32, 124, 16):
            s.part("s_banana" if (x * 7 + y * 3) % 5 < 2 else "s_night", box(x, y, x + 11, y + 9), 1, False)
    s.part("s_night", box(86, 14, 214, 24), 3)
    s.part("s_lime", both(poly([(120, 12), (150, -2), (180, 12)])), 3)
    s.part("s_white", box(24, 138, 276, 262), 8)
    s.part("s_white", poly([(10, 140), (150, 86), (290, 140)]), 8)
    s.part("s_night", poly([(48, 133), (150, 95), (252, 133)]), 5)
    s.dots((120, 244, 140), [(x, 126 - round((x - 96) * 0.17 + 5 * math.sin(x * 0.22)) + t) for x in range(96, 200) for t in range(3)])  # going up
    s.part("s_lime", poly([(196, 114), (210, 104), (208, 120)]), 1)
    s.part("gold", box(12, 138, 288, 148), 4)
    for x in (44, 88, 212, 256):
        s.part("s_white", box(x - 10, 150, x + 10, 256), 6)
        s.dots(RAMP["s_white"][1], [(x + d, y) for d in (-4, 0, 4) for y in range(160, 246)])
        s.part("gold", box(x - 14, 148, x + 14, 156), 2)
        s.part("stone", box(x - 14, 250, x + 14, 260), 2)
    glass(s, 122, 160, 178, 190, "gold")
    entry(s, 150, 262, "s_cyan")
    s.part("stone", box(14, 260, 286, 268), 3)
    s.part("stone", box(6, 266, 294, 275), 3)
    return s, (150, 274)


SCREEN = (196, 92, 118)  # half as wide, as high, and its middle above the ground. game.js draws the news on it


def billboard():
    s = Art(236, 200)
    for x in (52, 184):
        s.part("steel", box(x - 7, 120, x + 7, 192), 4)
        s.part("stone", box(x - 14, 186, x + 14, 196), 3)
    s.part("steel", box(52, 140, 184, 147), 2)
    s.part("gold", box(8, 14, 228, 132), 7)
    s.part("dark", box(16, 22, 220, 124), 5)
    bulbs(s, [(18 + i * 20, 14) for i in range(11)])
    return s, (118, 194)


def luckystatue():  # a golden horse on a fountain
    s = Art(180, 160)
    s.part("stone", ell(90, 130, 84, 24), 6)
    s.part("s_cyan", ell(90, 126, 72, 17), 5)
    s.dots(WHITE, [(90 + round(56 * math.cos(a)) + i, 127 + round(11 * math.sin(a))) for a in (0.4, 1.3, 2.2, 3.4, 4.6, 5.6) for i in range(8)])
    s.part("s_white", both(poly([(62, 122), (118, 122), (110, 92), (70, 92)])), 6)
    s.part("gold", box(64, 88, 116, 96), 3)
    keep = HORSES[2]
    y = 58
    for args in ((66, y + 8, 0.2, -0.3), (96, y + 6, 1.4, 0.2)):
        leg(s, "gold", "gold", *args)
    s.part("gold", both(ell(56, y + 6, 7, 6), poly([(58, y - 2), (44, y + 2), (40, y + 22), (52, y + 16), (62, y + 8)])), 4)
    s.part("gold", both(ell(70, y + 3, 16, 13), ell(90, y - 4, 16, 13)), 7)
    s.part("gold", poly([(82, y - 8), (94, y - 34), (110, y - 24), (102, y + 4)]), 6)
    for args in ((72, y + 10, 0.3, -0.2), (99, y + 3, 1.8, 0.6)):
        leg(s, "gold", "gold", *args)
    head(s, 108, y - 31, 0.95, "gold", "s_banana", 9)
    return s, (90, 152)


def arch_lucky():
    s = Art(260, 170)
    for x in (28, 232):
        s.part("s_night", box(x - 9, 50, x + 9, 156), 5)
        s.part("gold", box(x - 13, 148, x + 13, 162), 3)
        s.part("gold", ell(x, 46, 12, 12), 4)
    s.part("s_night", both(poly([(28, 62), (60, 36), (130, 24), (200, 36), (232, 62), (232, 76), (200, 54), (130, 44), (60, 54), (28, 76)])), 6)
    s.part("s_banana", star(130, 34, 24), 5)
    bulbs(s, [(130 + d * i * 16, 34 + (i * 16) ** 2 * 0.0026) for i in range(2, 7) for d in (-1, 1)])
    return s, (130, 162)


SPRITES = {f.__name__: (f, None) for f in (derbyhouse, exchange, billboard, luckystatue, arch_lucky)}
LOOSE = {**{f"lucky/horse{i}{f}": (horse, f"{i}{f}") for i in range(8) for f in range(5)}, **{f"lucky/face{i}": (face, i) for i in range(8)}, **{"lucky/" + k: (firm, k) for k in FIRMS}}


def loose():
    import os
    os.makedirs("lucky", exist_ok=True)
    for name, (f, arg) in LOOSE.items():
        f(arg)[0].finish().save(name + ".png")


def layout(street):  # street: the places of the shopping district, for the trees and lamps
    fair = street["fair"]
    green = [p for p in fair["props"] if p[0] in ("tree", "lamp_post", "flowerbox")]
    fair["exits"].append({"area": [fair["w"] - 26, 480, 26, 80], "dir": [1, 0], "to": "lucky", "at": [34, 520], "label": "Lucky square"})
    props = [["derbyhouse", 300, 350, 286, 50, "horses"], ["exchange", 1005, 350, 274, 40, "stocks"], ["casinohouse", 650, 344, 216, 48, "casinohouse"], ["billboard", 345, 606, 150, 16, "stocks"], ["billboard", 935, 606, 150, 16, "stocks"], ["luckystatue", 640, 612, 160, 40, "luckystatue"],
             ["bench", 410, 706, 66, 10, "bench"], ["bench", 870, 706, 66, 10, "bench"], ["bench", 300, 440, 66, 10, "bench"], ["bench", 985, 440, 66, 10, "bench"]]
    return {"lucky": {"w": fair["w"], "h": fair["h"], "title": "Lucky square", "props": props + green, "solid": fair["solid"],
                      "exits": [{"area": [0, 480, 26, 80], "dir": [-1, 0], "to": "fair", "at": [fair["w"] - 34, 520], "label": "Fun fair"}]}}
