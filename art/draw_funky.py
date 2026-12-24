# Funky things to drive, each from the side (looking right), the front and the back.
import math
from draw_pip import OUT, RAMP, both, ell, poly
from draw_cute import star
import draw_real
import draw_guns  # more colours

tube, box = draw_real.tube, draw_real.box
RAMP.update({
    "f_china": [(150, 160, 196), (206, 216, 238), (244, 248, 255), (255, 255, 255)], "f_mint": [(38, 128, 122), (74, 186, 172), (134, 226, 206), (212, 252, 238)],
    "f_kraft": [(120, 76, 46), (172, 116, 72), (212, 158, 108), (242, 204, 160)], "f_foam": [(186, 142, 100), (228, 194, 152), (250, 230, 200), (255, 248, 234)],
    "f_glowr": [(168, 26, 32), (228, 52, 44), (255, 104, 66), (255, 190, 120)], "f_pine": [(16, 78, 60), (26, 116, 78), (48, 158, 96), (120, 212, 130)],
    "f_pump": [(168, 70, 14), (226, 112, 26), (252, 154, 52), (255, 206, 118)], "f_lit": [(236, 160, 40), (255, 206, 70), (255, 238, 130), (255, 254, 220)],
    "f_bowl": [(30, 48, 112), (46, 78, 164), (78, 122, 214), (156, 192, 250)], "f_broth": [(170, 96, 36), (214, 140, 58), (240, 180, 92), (255, 220, 150)],
    "f_rice": [(178, 178, 200), (222, 224, 236), (246, 247, 252), (255, 255, 255)], "f_salmon": [(200, 84, 50), (242, 124, 76), (255, 162, 112), (255, 214, 180)],
    "f_nori": [(12, 34, 30), (22, 56, 46), (40, 84, 66), (84, 132, 104)], "f_icing": [(196, 78, 140), (240, 122, 178), (255, 172, 210), (255, 224, 240)],
    "f_disco": [(88, 92, 140), (142, 150, 200), (198, 208, 244), (255, 255, 255)],
})
Art = None
WHITE = (255, 255, 255)
X, G = 62, 88  # the middle and the ground
KINDS = ("teacup", "coffee", "lantern", "xmastree", "pumpkin", "bathtub", "ramen", "sushi", "loo", "cupcake", "disco", "starthrone", "warboat")


def ride(what):
    kind, view = what[:-1], what[-1]
    s = Art(124, 94)
    side, back = view == "s", view == "b"

    def wheels(ramp, r=8, xs=(34, 90), half=24):
        if side:
            for x in xs:
                s.part("dark", ell(x, G - r, r, r), 3)
                s.part(ramp, ell(x, G - r, r * .58, r * .58), 2)
                s.dots(WHITE, [(round(x) - 1, round(G - r) - 1)])
        else:
            for x in (X - half, X + half):
                s.part("dark", both(box(x - 4, G - 2 * r + 2, x + 4, G - 2), ell(x, G - 2 * r + 2, 4, 2), ell(x, G - 2, 4, 2)), 3)

    def lights(half, y, r=3.6):
        s.part("k_red" if back else "f_lit", both(ell(X - half, y, r, r), ell(X + half, y, r, r)), 2)

    def smile(x, y, w=7, ink=OUT):
        for dx in (-w, w - 1):
            s.dots(ink, [(x + dx + i, y + j) for i in range(2) for j in range(4)])
        s.dots(ink, [(x - 3, y + 4), (x - 2, y + 5), (x - 1, y + 5), (x, y + 5), (x + 1, y + 5), (x + 2, y + 4)])
        s.dots(RAMP["k_pink"][2], [(x + dx + i, y + 5 + j) for dx in (-w - 3, w + 1) for i in range(3) for j in range(2)])

    if kind == "teacup":
        s.part("f_china", ell(X, G - 7, 46, 7), 5)  # the saucer
        s.part("k_pink", ell(X, G - 8.5, 36, 4.4), 2)
        if side or back:
            hx = 26 if side else X
            if side:
                s.part("k_gold", tube([(30, 50, 3.6), (14, 50, 3.6), (11, 60, 3.6), (18, 70, 3.6), (34, 72, 3.6)]), 3)
        s.part("f_china", poly([(X - 37, 46), (X + 37, 46), (X + 33, 62), (X + 24, 76), (X + 14, 82), (X - 14, 82), (X - 24, 76), (X - 33, 62)]), 10)
        s.part("f_mint", poly([(X - 36, 52), (X + 36, 52), (X + 34, 58), (X - 34, 58)]), 2, False)
        for x, y, r in ((X - 20, 67, "k_pink"), (X + 1, 72, "k_gold"), (X + 21, 66, "k_pink")):
            if view == "f" and r == "k_gold":
                y += 5
            s.part(r, both(*[ell(x + math.cos(a) * 3.6, y + math.sin(a) * 3.6, 2.5, 2.5) for a in [i * 1.2566 for i in range(5)]]), 2)
            s.part("f_lit", ell(x, y, 1.6, 1.6), 1, False)
        s.part("k_gold", ell(X, 46, 38, 6.4), 3)
        s.part("f_broth", ell(X, 46.6, 33, 4.4), 2)
        if not side and not back:
            smile(X, 60, 6)
    elif kind == "coffee":
        wheels("f_foam", 8)
        s.part("f_kraft", poly([(X - 34, 44), (X + 34, 44), (X + 28, 84), (X - 28, 84)]), 10)
        s.part("f_foam", poly([(X - 32.5, 54), (X + 32.5, 54), (X + 29.5, 74), (X - 29.5, 74)]), 5)
        for i in range(-3, 4):
            s.dots(RAMP["f_foam"][1], [(X + i * 8 + 4, y) for y in range(57, 72)])
        if back:
            s.part("k_wood", both(ell(X - 4, 64, 6, 4), ell(X + 5, 64, 6, 4)), 2)
            lights(22, 79, 3)
        elif side:
            s.part("k_red", both(ell(X - 4, 61, 5, 5), ell(X + 4, 61, 5, 5), poly([(X - 8.6, 63), (X + 8.6, 63), (X, 72)])), 3)
            s.part("f_lit", ell(X + 32, 78, 3, 4), 2)
        else:
            smile(X, 60, 9)
            lights(23, 79, 3)
        s.part("f_china", both(ell(X, 44, 38, 7), box(X - 38, 40, X + 38, 44), ell(X, 40, 38, 6.4)), 5)
        s.part("f_foam", ell(X, 40, 31, 4.4), 2)
        s.part("k_wood", tube([(X + 23, 40, 1.8), (X + 32, 14, 1.8)]), 1)  # a paper straw
        s.part("k_red", both(tube([(X + 26, 32, 2), (X + 27.6, 28, 2)]), tube([(X + 29.4, 22, 2), (X + 31, 18, 2)])), 1, False)
    elif kind == "lantern":
        s.part("k_gold", tube([(X, 84, 2), (X, 92, 1.4)]), 1)
        s.part("f_glowr", ell(X, 62, 43, 23), 14)
        for k in (-32, -17, 0, 17, 32):
            s.part("k_gold", tube([(X + k * math.cos(a), 62 + 22.5 * math.sin(a), 1) for a in [i * math.pi / 12 - math.pi / 2 for i in range(13)]]), 1, False)
        s.part("f_lit", ell(X, 62, 13, 13), 4)
        if view == "f":
            smile(X, 58, 5)
        else:
            s.part("k_red", star(X, 62, 9), 3)
        s.part("k_gold", both(ell(X, 41, 30, 5), box(X - 30, 41, X + 30, 45), ell(X, 45, 30, 4)), 3)
        s.part("dark", ell(X, 41, 24, 3), 1)
        s.part("k_gold", box(X - 14, 82, X + 14, 87), 2)
        for i in range(-4, 5):
            s.part("k_red", tube([(X + i * 2.6, 87, 1), (X + i * 2.8, 93, 1)]), 1, False)
    elif kind == "xmastree":
        if side:
            s.part("k_red", tube([(12, 86, 2.4), (98, 86, 2.4), (112, 82, 2.4), (116, 72, 2.2), (110, 68, 2)]), 2)  # a sledge
            s.part("k_wood", both(box(26, 78, 30, 86), box(84, 78, 88, 86)), 2)
        else:
            s.part("k_red", both(box(X - 28, 80, X - 23, 90), box(X + 23, 80, X + 28, 90)), 2)
        s.part("k_wood", box(X - 34, 74, X + 34, 80), 3)
        for y, w in ((78, 41), (64, 34)):
            pts = [(X - w * .55, y - 22), (X + w * .55, y - 22)]
            n = 6
            for i in range(n + 1):
                pts.append((X + w - i * 2 * w / n, y + (2 if i % 2 else -2)))
            s.part("f_pine", poly(pts), 9)
        s.part("f_pine", ell(X, 43, 23, 5), 3)
        s.part("k_white", both(ell(X - 16, 42, 6, 3), ell(X, 43, 9, 3.4), ell(X + 16, 42, 6, 3)), 2)
        s.part("k_gold", tube([(X - 25, 54, 1.2), (X - 8, 60, 1.2), (X + 10, 60, 1.2), (X + 26, 54, 1.2)]), 1, False)
        s.part("k_gold", tube([(X - 33, 69, 1.2), (X - 12, 75, 1.2), (X + 12, 75, 1.2), (X + 33, 69, 1.2)]), 1, False)
        for x, y, r in ((X - 18, 53, "k_red"), (X + 5, 52, "f_bowl"), (X + 20, 64, "k_gold"), (X - 4, 67, "k_red"), (X - 25, 73, "f_bowl"), (X + 27, 75, "k_red"), (X - 14, 64, "k_pink"), (X + 13, 72, "k_pink")):
            s.part(r, ell(x, y, 3.6, 3.6), 2)
            s.dots(WHITE, [(round(x) - 1, round(y) - 2)])
        s.part("f_lit", star(X + (40 if side else 0), 66 if side else 84, 7), 2)
    elif kind == "pumpkin":
        wheels("k_gold", 11, (32, 92), 30)
        s.part("f_pump", both(ell(X - 24, 62, 19, 21), ell(X + 24, 62, 19, 21)), 9)
        s.part("f_pump", both(ell(X - 11, 62, 17, 22.5), ell(X + 11, 62, 17, 22.5)), 9)
        s.part("f_pump", ell(X, 62, 12, 23), 7)
        s.part("dark", ell(X, 42, 27, 4.4), 2)
        s.part("f_pine", tube([(X - 28, 45, 2), (X - 40, 40, 2), (X - 44, 48, 2), (X - 38, 52, 1.4)]), 2)
        if not back:
            cx = X + (14 if side else 0)
            s.part("f_lit", both(poly([(cx - 17, 62), (cx - 11, 52), (cx - 5, 62)]), poly([(cx + 5, 62), (cx + 11, 52), (cx + 17, 62)])), 2)
            s.part("f_lit", poly([(cx - 17, 67), (cx - 9, 70), (cx, 71), (cx + 9, 70), (cx + 17, 67), (cx + 11, 77), (cx, 80), (cx - 11, 77)]), 2)
            s.part("f_pump", both(box(cx - 6, 69, cx - 2, 74), box(cx + 4, 75, cx + 8, 80)), 1, False)
        else:
            lights(24, 72, 3)
    elif kind == "bathtub":
        for x in ((34, 90) if side else (X - 24, X + 24)):
            s.part("k_gold", both(ell(x, 86, 6, 4), box(x - 3, 78, x + 3, 86)), 3)
        w = 48 if side else 36
        s.part("f_china", poly([(X - w, 48), (X + w, 48), (X + w - 6, 68), (X + w - 14, 80), (X - w + 14, 80), (X - w + 6, 68)]), 11)
        s.part("f_mint", poly([(X - w + 5, 64), (X + w - 5, 64), (X + w - 8, 70), (X - w + 8, 70)]), 2, False)
        s.part("f_china", both(ell(X, 47, w + 3, 5)), 3)
        s.part("f_bowl", ell(X, 46.6, w - 3, 3), 1)
        s.part("k_white", both(*[ell(X + dx * w / 48, 44 + dy, r, r * .8) for dx, dy, r in ((-38, 0, 7), (-27, -3, 7), (-15, 1, 6), (12, 1, 6), (24, -2, 7), (35, 1, 6))]), 4)
        if side:
            s.part("k_gold", both(tube([(104, 48, 2.6), (106, 30, 2.6), (98, 27, 2.6), (94, 34, 2.4)])), 2)
            s.part("k_ban", both(ell(88, 42, 7, 4.6), ell(92, 35, 4.4, 4.4)), 3)  # a rubber duck
            s.part("k_orange", ell(97, 36, 2.6, 1.6), 1)
            s.dots(OUT, [(93, 34), (93, 35)])
        elif not back:
            smile(X, 55, 11)
    elif kind == "ramen":
        wheels("k_red", 7)
        s.part("f_bowl", poly([(X - 44, 48), (X + 44, 48), (X + 37, 64), (X + 25, 78), (X + 16, 83), (X - 16, 83), (X - 25, 78), (X - 37, 64)]), 11)
        s.part("k_red", poly([(X - 42, 53), (X + 42, 53), (X + 39.5, 59), (X - 39.5, 59)]), 2, False)
        s.dots(RAMP["k_gold"][2], [(x, y) for x in range(X - 38, X + 38) for y in (55, 56) if x % 8 < 4])
        s.part("f_china", ell(X, 48, 45, 6.4), 3)
        s.part("f_broth", ell(X, 48, 40, 4.6), 2)
        for i in range(6):
            s.part("f_lit", tube([(X - 34 + i * 12, 49, 1.4), (X - 30 + i * 12, 45, 1.4), (X - 25 + i * 12, 49, 1.4)]), 1)
        s.part("k_white", ell(X + 29, 44, 8, 5), 3)  # an egg
        s.part("k_orange", ell(X + 29, 44, 4, 2.6), 2)
        s.part("k_white", ell(X - 29, 44, 7, 4.4), 2)
        s.part("k_pink", star(X - 29, 44, 3.4), 1, False)
        s.part("f_nori", poly([(X - 44, 47), (X - 42, 28), (X - 32, 29), (X - 35, 47)]), 2)
        s.part("k_wood", both(tube([(X + 34, 46, 1.6), (X + 46, 16, 1.6)]), tube([(X + 38, 47, 1.6), (X + 54, 20, 1.6)])), 1)
        if view == "f":
            smile(X, 64, 9, WHITE)
    elif kind == "sushi":
        wheels("k_wood", 7)
        w = 47 if side else 33
        s.part("f_rice", both(ell(X - w + 16, 68, 15, 13), ell(X + w - 16, 68, 15, 13), box(X - w + 14, 56, X + w - 14, 81)), 9)
        for i in range(17):
            x = X - w + 8 + (i * 37) % (2 * w - 16)
            s.dots(RAMP["f_rice"][0], [(x, 64 + i * 5 % 14), (x + 1, 64 + i * 5 % 14)])
        s.part("f_salmon", poly([(X - w - 2, 64), (X - w + 5, 50), (X - w + 18, 44), (X + w - 18, 44), (X + w - 5, 50), (X + w + 2, 64), (X + w - 9, 61), (X - w + 9, 61)]), 7)
        for i in range(6 if side else 4):
            x = X - w + 12 + i * 15
            s.part("f_rice", poly([(x, 46), (x + 3, 46), (x - 2, 60), (x - 5, 60)]), 1, False)
        s.part("f_nori", poly([(X - 11, 43), (X + 11, 43), (X + 12, 82), (X - 12, 82)]), 5)
        if side:
            smile(X + 31, 66, 6)
        elif not back:
            smile(X, 62, 6, WHITE)
        s.part("dark", ell(X, 44, 21, 3), 1)
    elif kind == "loo":
        wheels("k_gold", 7, (40, 86), 21)
        if side:
            s.part("f_china", box(14, 30, 34, 66), 6)
            s.part("k_gold", both(box(11, 26, 37, 32), ell(29, 40, 4, 3)), 3)
            s.part("f_china", poly([(28, 52), (100, 52), (94, 68), (80, 80), (44, 82), (30, 74)]), 10)
            s.part("k_gold", both(ell(68, 51, 36, 5)), 3)
            s.part("f_bowl", ell(68, 50.4, 28, 2.6), 1)
            s.part("k_white", both(ell(108, 60, 7, 8), box(104, 66, 113, 80)), 3)  # its paper roll
            s.part("k_wood", ell(108, 60, 2.6, 3), 1)
        else:
            if back:
                s.part("f_china", poly([(X - 24, 54), (X + 24, 54), (X + 18, 80), (X - 18, 80)]), 7)
                s.part("f_china", box(X - 27, 36, X + 27, 66), 7)
                s.part("k_gold", box(X - 30, 32, X + 30, 38), 3)
                s.part("k_red", star(X, 52, 8), 3)
            else:
                s.part("f_china", poly([(X - 32, 52), (X + 32, 52), (X + 26, 70), (X + 14, 82), (X - 14, 82), (X - 26, 70)]), 9)
                s.part("k_gold", ell(X, 52, 34, 6), 3)
                s.part("f_bowl", ell(X, 51.6, 26, 3.4), 1)
                smile(X, 63, 9)
        s.part("k_gold", both(poly([(X + 2, 77), (X - 1, 68), (X + 4, 72), (X + 8, 65), (X + 12, 72), (X + 17, 68), (X + 14, 77)])) if side else ell(X, 86, 0.1, 0.1), 2)
    elif kind == "cupcake":
        wheels("k_pink", 7)
        s.part("f_mint", poly([(X - 38, 58), (X + 38, 58), (X + 28, 84), (X - 28, 84)]), 8)
        for i in range(-4, 5):
            s.part("f_china", poly([(X + i * 8.6 - 1.4, 60), (X + i * 8.6 + 1.4, 60), (X + i * 6.6 + 1, 83), (X + i * 6.6 - 1, 83)]), 1, False)
        s.part("f_icing", both(*[ell(X + i * 13, 57, 9, 8) for i in range(-3, 4)]), 6)
        s.part("f_icing", both(*[ell(X + i * 12, 47, 9, 7) for i in range(-2, 3)]), 5)
        s.part("dark", ell(X, 42, 22, 3), 1)
        for i in range(16):
            x = X - 38 + (i * 29) % 76
            y = 47 + (i * 11) % 15
            s.dots(RAMP[("k_red", "k_gold", "f_bowl", "f_mint")[i % 4]][2], [(x, y), (x + 1, y), (x + 2, y + 1)])
        cx = X + (34 if side else -30)
        s.part("k_red", ell(cx, 42, 5.6, 5.6), 3)
        s.part("f_pine", tube([(cx, 37, .9), (cx + 4, 31, .9)]), 1)
        if view == "f":
            smile(X, 66, 10)
    elif kind == "starthrone":  # a flying throne on a cloud of stars
        s.part("f_disco", both(*[ell(X + i * 12, G - 5 - (i % 2) * 3, 12, 7) for i in range(-3, 4)]), 5)
        s.part("k_gold", both(poly([(X - 30, 8), (X - 20, 22), (X - 9, 4), (X, 18), (X + 9, 4), (X + 20, 22), (X + 30, 8), (X + 28, 52), (X - 28, 52)])) if not side else poly([(X - 38, 6), (X - 26, 18), (X - 18, 8), (X - 14, 52), (X - 36, 52)]), 5)
        s.part("f_bowl", box(X - 20, 26, X + 20, 52) if not side else box(X - 31, 24, X - 20, 52), 4)
        s.part("k_gold", poly([(X - 36, 48), (X + 36, 48), (X + 30, 78), (X - 30, 78)]), 7)
        s.part("f_bowl", poly([(X - 28, 54), (X + 28, 54), (X + 23, 72), (X - 23, 72)]), 4)
        s.part("f_lit", star(X, 63, 9), 3)
        for d in (-1, 1):
            s.part("k_gold", ell(X + d * 35, 46, 6, 6), 3)
            s.part("k_pink" if d < 0 else "f_mint", ell(X + d * 35, 46, 3, 3), 1)
            s.part("f_lit", star(X + d * 42, 80, 5), 1)
    elif kind == "warboat":  # the smallest battleship in the world
        s.part("f_china", both(*[ell(X + i * 13, G - 3, 11, 5) for i in range(-3, 4)]), 3)
        s.part("f_bowl", poly([(X - 44, 48), (X + (50 if side else 44), 46), (X + 32, 82), (X - 34, 82)]), 9)
        s.part("k_gold", poly([(X - 45, 47), (X + (51 if side else 45), 45), (X + (48 if side else 42), 52), (X - 43, 53)]), 2)
        s.part("k_red", poly([(X - 38, 74), (X + 38, 73), (X + 32, 83), (X - 34, 83)]), 3)
        if side:
            s.part("f_disco", both(ell(X + 30, 42, 9, 7), poly([(X + 30, 37), (X + 56, 27), (X + 58, 33), (X + 33, 45)])), 3)
            s.part("f_lit", both(ell(X - 22, 63, 4, 4), ell(X - 6, 63, 4, 4)), 2)
            smile(X + 22, 60, 6)
        elif not back:
            smile(X, 60, 9)
            s.part("k_gold", star(X, 76, 5), 1)
        else:
            lights(24, 64, 4)
        s.part("k_wood", box(X - 41, 12, X - 38, 48), 1)
        s.part("k_red", poly([(X - 38, 12), (X - 16, 19), (X - 38, 27)]), 2)
        s.part("f_lit", star(X - 32, 19, 4), 1, False)
    elif kind == "disco":
        s.part("dark", ell(X, 88, 22, 4), 2)
        s.part("k_gold", poly([(X - 9, 78), (X + 9, 78), (X + 15, 88), (X - 15, 88)]), 3)
        s.part("f_disco", ell(X, 62, 41, 23), 12)
        for j in range(-2, 4):
            y = 58 + j * 7
            half = 41 * math.sqrt(max(0, 1 - ((y - 62) / 23) ** 2))
            for i in range(-6, 7):
                x = X + math.sin(i * .25) * half
                if abs(i) < 6:
                    c = ("k_pink", "f_disco", "f_mint", "k_gold", "f_disco", "f_bowl", "f_disco")[(i * 3 + j * 5) % 7]
                    nx = X + math.sin((i + 1) * .25) * half
                    s.part(c, box(x + 1, y - 2, nx, y + 3.4), 2, False)
        s.part("k_gold", ell(X, 41, 24, 4), 2)
        s.part("dark", ell(X, 40.6, 19, 2.6), 1)
        if view == "f":
            s.part("dark", both(box(X - 17, 56, X - 2, 64), box(X + 2, 56, X + 17, 64), box(X - 19, 55, X + 19, 57)), 2)
            s.dots(WHITE, [(X - 14 + i, 60 - i) for i in range(3)] + [(X + 5 + i, 60 - i) for i in range(3)])
    return s, (X, G)


SPRITES = {f"ride_{kind}{view}": (ride, kind + view) for kind in KINDS for view in "sfb"}
