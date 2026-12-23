"""The five season bosses, the battle pets, the boss gong and small pictures for the window
where you level up. All designs are original. Run: python draw_boss.py [preview.png]"""
import math
import os
import sys
from PIL import Image
from draw_pip import OUT, RAMP, both, ell, poly

Art = None  # draw_world.py puts its drawing class here
WHITE = (255, 255, 255)
box = lambda x0, y0, x1, y1: poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
RAMP.update({
    "b_moss": [(40, 92, 66), (68, 138, 80), (118, 188, 98), (186, 232, 140)], "b_petal": [(190, 62, 122), (236, 106, 160), (255, 164, 200), (255, 220, 234)],
    "b_sun": [(196, 62, 20), (246, 122, 24), (255, 186, 52), (255, 238, 150)], "b_hot": [(150, 24, 34), (212, 48, 38), (255, 96, 48), (255, 176, 96)],
    "b_gourd": [(150, 58, 22), (212, 96, 28), (246, 144, 48), (255, 200, 112)], "b_vine": [(44, 62, 44), (72, 98, 54), (108, 142, 70), (164, 194, 102)],
    "b_ice": [(38, 92, 160), (82, 156, 216), (152, 214, 246), (230, 250, 255)], "b_fur": [(116, 134, 180), (168, 188, 224), (214, 228, 248), (255, 255, 255)],
    "b_night": [(34, 26, 62), (54, 42, 92), (84, 66, 132), (130, 108, 184)], "b_ember": [(140, 40, 24), (206, 74, 30), (250, 132, 52), (255, 200, 120)],
    "b_rot": [(52, 78, 66), (88, 124, 82), (134, 170, 100), (190, 214, 142)], "b_rag": [(58, 28, 50), (98, 42, 62), (142, 62, 70), (190, 100, 90)],
    "b_goo": [(52, 120, 30), (104, 190, 40), (160, 246, 74), (228, 255, 170)], "b_stone": [(62, 58, 84), (96, 94, 122), (138, 138, 164), (188, 190, 208)],
    "b_owl": [(52, 52, 110), (82, 86, 164), (124, 132, 216), (190, 200, 250)],
})
flower = lambda x, y, r: both(*[ell(x + r * math.cos(i * 1.257), y + r * math.sin(i * 1.257), r * 0.72, r * 0.72) for i in range(5)])


def eyes(s, cx, y, gap, r=9, glow="c_amber", angry="dark"):
    for d in (-1, 1):
        s.part("trim", ell(cx + d * gap, y, r, r * 1.05), 3)
        s.part(glow, ell(cx + d * (gap - 1.5), y + 1, r * 0.62, r * 0.7), 2, False)
        s.part("dark", ell(cx + d * (gap - 2), y + 1.5, r * 0.28, r * 0.52), 1, False)
        s.dots(WHITE, [(round(cx + d * (gap - 2)) - 2 + i, round(y) - 3 + j) for i in range(2) for j in range(2)])
        s.part(angry, poly([(cx + d * (gap - r - 1), y - 2), (cx + d * (gap + r + 2), y - r - 6), (cx + d * (gap + r + 2), y - r), (cx + d * (gap - r), y + 4)]), 2)


def boss(what):
    kind, pose = what[:-1], what[-1]
    s = Art(236, 200)
    X, G = 118, 186
    lift = {"0": 0, "1": 4, "2": -30}[pose]
    b = {"0": 0, "1": 3, "2": -5}[pose]
    step = 5 if pose == "1" else 0
    if kind == "spring":  # Old Croakbloom, a giant toad with a cherry tree on its back
        s.part("s_bark", both(poly([(104, 80 + b), (132, 80 + b), (128, 40 + b), (108, 40 + b)]), poly([(110, 60 + b), (78, 34 + b), (84, 30 + b), (116, 50 + b)]), poly([(126, 60 + b), (158, 32 + b), (152, 28 + b), (120, 50 + b)])), 5)
        s.part("b_petal", both(*[ell(X + x, y + b * 0.6, r, r * 0.86) for x, y, r in ((-46, 36, 22), (-22, 20, 24), (6, 14, 25), (34, 22, 24), (54, 38, 20), (0, 36, 24), (-28, 44, 17), (30, 46, 17))]), 12)
        s.dots(WHITE, [(X + x + i, y + j) for x, y in ((-50, 30), (-30, 14), (-8, 26), (10, 6), (22, 34), (42, 18), (56, 36), (-20, 44), (36, 46)) for i in range(3) for j in range(3) if (i, j) != (1, 1)])
        for d in (-1, 1):
            s.part("b_moss", ell(X + d * 70, 150 + b, 30, 26), 9)
            s.part("b_moss", both(ell(X + d * 82, G - 6, 26, 8), *[ell(X + d * (66 + i * 15), G - 3, 7, 5) for i in range(3)]), 4)
        s.part("b_moss", both(ell(X, 128 + b, 74, 50)), 16)
        s.part("cream", ell(X, 152 + b, 52, 26), 7, False)
        for x, y, r in ((-52, 108, 6), (-60, 126, 4), (54, 106, 5), (62, 124, 6), (-40, 94, 4), (42, 92, 4)):
            s.part("b_vine", ell(X + x, y + b, r, r * 0.8), 2)
        for d in (-1, 1):
            hx, hy = X + d * 86, 150 + lift
            s.part("b_moss", both(*[ell(X + d * (58 + k * 4.6), 140 + (hy - 140) * k / 6, 11, 11) for k in range(7)]), 6)
            s.part("b_moss", both(ell(hx, hy + 6, 15, 12), *[ell(hx + (i - 1) * 11, hy + (16 if lift >= 0 else -6), 5.5, 6.5) for i in range(3)]), 5)
            s.part("b_moss", ell(X + d * 32, 88 + b, 17, 16), 5)
        eyes(s, X, 88 + b, 32, 11, "c_ruby", "b_vine")
        s.part("dark", both(ell(X, 128 + b, 44, 11 if pose == "2" else 6)), 2)
        s.part("b_petal", both(ell(X, 134 + b, 24, 6)), 2, False)
        s.part("trim", both(*[poly([(X + x, 121 + b), (X + x + 9, 121 + b), (X + x + 4.5, 131 + b)]) for x in (-32, 23)]), 1)
        for x, y, r in ((-56, 78, 5), (60, 76, 6), (0, 70, 5)):
            s.part("b_petal", flower(X + x, y + b, r), 2)
            s.part("gold", ell(X + x, y + b, r * 0.6, r * 0.6), 1, False)
    if kind == "summer":  # Solmane, a lion whose mane is the midday sun
        spikes = [poly([(X + 60 * math.sin(a - 0.17), 84 + b - 56 * math.cos(a - 0.17)), (X + (96 + 6 * (i % 2) + step) * math.sin(a), 84 + b - (82 + 6 * (i % 2) + step) * math.cos(a)), (X + 60 * math.sin(a + 0.17), 84 + b - 56 * math.cos(a + 0.17))]) for i in range(18) for a in [i * math.pi / 9]]
        for d in (-1, 1):
            s.part("b_sun", both(ell(X + d * 48, 158, 25, 24)), 8)
        s.part("b_sun", ell(X, 148 + b, 50, 34), 9)
        s.part("b_hot", both(*spikes, ell(X, 84 + b, 66, 60)), 9)
        s.part("b_sun", both(*[poly([(X + 46 * math.sin(a - 0.2), 84 + b - 43 * math.cos(a - 0.2)), (X + 76 * math.sin(a), 84 + b - 68 * math.cos(a)), (X + 46 * math.sin(a + 0.2), 84 + b - 43 * math.cos(a + 0.2))]) for i in range(16) for a in [i * math.pi / 8 + 0.2]], ell(X, 84 + b, 52, 47)), 8)
        for d in (-1, 1):
            s.part("coat", ell(X + d * 36, 50 + b, 11, 11), 4)
            s.part("b_petal", ell(X + d * 36, 51 + b, 5, 5), 1, False)
        s.part("coat", both(ell(X, 86 + b, 43, 38)), 11)
        s.part("s_white", both(ell(X - 11, 104 + b, 15, 11), ell(X + 11, 104 + b, 15, 11)), 5)
        s.part("dark", ell(X, 114 + b, 13, 11 if pose == "2" else 5), 1)
        s.part("s_white", both(poly([(X - 11, 109 + b), (X - 5, 109 + b), (X - 8, 118 + b)]), poly([(X + 11, 109 + b), (X + 5, 109 + b), (X + 8, 118 + b)])), 1)
        s.part("b_hot", poly([(X - 8, 94 + b), (X + 8, 94 + b), (X, 102 + b)]), 2)
        eyes(s, X, 80 + b, 19, 9, "c_ruby", "b_hot")
        s.part("c_ruby", poly([(X, 48 + b), (X + 8, 57 + b), (X, 68 + b), (X - 8, 57 + b)]), 3)
        for d in (-1, 1):
            hy = 168 + min(0, lift) * 1.6 + (step if d > 0 else 0)
            s.part("coat", both(ell(X + d * 52, hy, 21, 16), poly([(X + d * 36, 146), (X + d * 64, 146), (X + d * 68, hy), (X + d * 36, hy)])), 6)
            s.part("s_white", both(*[poly([(X + d * 52 + i * 12 - 4, hy + 8), (X + d * 52 + i * 12 + 4, hy + 8), (X + d * 52 + i * 12, hy + 18)]) for i in (-1, 0, 1)]), 1)
    if kind == "autumn":  # Gourdjaw, the pumpkin that would not be picked
        for d in (-1, 1):
            hx, hy = X + d * 92, 128 + lift
            s.part("b_vine", both(*[ell(X + d * (48 + k * 5.6), 124 + (hy - 124) * k / 8 + 8 * math.sin(k * 0.9), 7, 7) for k in range(9)]), 4)
            s.part("s_bark", both(ell(hx, hy, 12, 12), *[poly([(hx + d * 2 + i * 6 - 4, hy - 4), (hx + d * 2 + i * 6 + 4, hy - 4), (hx + d * 5 + i * 13, hy - 27 - (i == 0) * 5)]) for i in (-1, 0, 1)]), 4)
            for i in range(2):
                s.part("s_bark", poly([(X + d * (18 + i * 26), 156), (X + d * (34 + i * 26), 152), (X + d * (40 + i * 30), G - step * (i % 2)), (X + d * (26 + i * 30), G - step * (i % 2))]), 4)
        for x, r in ((-52, 32), (52, 32), (-30, 40), (30, 40), (0, 44)):
            s.part("b_gourd", ell(X + x, 118 + b, r, 52 - abs(x) * 0.14), 11)
        s.part("c_amber", both(poly([(X - 46, 84 + b), (X - 14, 98 + b), (X - 36, 106 + b)]), poly([(X + 46, 84 + b), (X + 14, 98 + b), (X + 36, 106 + b)])), 3)
        s.dots(WHITE, [(X + d * 30 + i, 96 + b + j) for d in (-1, 1) for i in range(3) for j in range(3)])
        o = 10 if pose == "2" else 0
        s.part("dark", poly([(X - 54, 116 + b), (X + 54, 116 + b), (X + 40, 142 + b + o), (X, 150 + b + o), (X - 40, 142 + b + o)]), 2)
        s.part("c_amber", ell(X, 134 + b + o * 0.6, 30, 9), 3, False)
        s.part("b_gourd", both(*[poly([(X + x, 114 + b), (X + x + 16, 114 + b), (X + x + 8, 129 + b)]) for x in (-44, -19, 6, 29)]), 2)
        s.part("b_gourd", both(*[poly([(X + x, 148 + b + o), (X + x + 14, 148 + b + o), (X + x + 7, 134 + b + o)]) for x in (-30, -6, 17)]), 2)
        s.part("b_night", ell(X, 72 + b, 64, 13), 5)
        s.part("b_night", poly([(X - 38, 70 + b), (X + 38, 70 + b), (X + 26, 34 + b), (X + 48, 12 + b + step), (X + 8, 18 + b), (X - 22, 36 + b)]), 9)
        s.part("b_gourd", poly([(X - 37, 66 + b), (X + 37, 66 + b), (X + 34, 57 + b), (X - 33, 57 + b)]), 3)
        s.part("gold", both(box(X - 9, 54 + b, X + 9, 69 + b)), 2)
        s.part("dark", box(X - 5, 58 + b, X + 5, 65 + b), 1, False)
        for x, y, ramp in ((-68, 70, "red"), (66, 68, "bill"), (-52, 76, "bill")):
            s.part(ramp, poly([(X + x, y + b - 8), (X + x + 8, y + b), (X + x, y + b + 9), (X + x - 8, y + b)]), 2)
    if kind == "winter":  # Glacierhorn, a mammoth that carries the winter
        for d in (-1, 1):
            s.part("b_fur", both(box(X + d * 48 - 17, 140, X + d * 48 + 17, G - (step if d > 0 else 0))), 6)
            s.part("b_ice", both(*[ell(X + d * 48 + i * 10, G - 2 - (step if d > 0 else 0), 6, 4) for i in (-1, 0, 1)]), 2)
        s.part("b_fur", both(ell(X, 124 + b, 76, 46), *[poly([(X + x - 9, 150 + b), (X + x + 9, 150 + b), (X + x, 174 + b + (x % 3) * 2)]) for x in range(-60, 61, 15)]), 14)
        s.part("b_ice", both(*[poly([(X + x - w, 86 + b), (X + x + w, 86 + b), (X + x * 1.25, 86 - h + b)]) for x, w, h in ((-56, 11, 40), (-36, 12, 58), (0, 13, 74), (36, 12, 58), (56, 11, 40))]), 7)
        s.dots(WHITE, [(X + round(x * 1.1) - 3, y + b) for x, y0 in ((-56, 58), (-36, 44), (0, 30), (36, 44), (56, 58)) for y in range(y0, y0 + 20)])
        for d in (-1, 1):
            s.part("b_fur", both(ell(X + d * 58, 104 + b + (d * step), 25, 27)), 7)
            s.part("b_petal", ell(X + d * 59, 106 + b + (d * step), 14, 16), 3, False)
        s.part("b_fur", both(ell(X, 102 + b, 45, 40), *[poly([(X + x - 8, 72 + b), (X + x + 8, 72 + b), (X + x * 1.4, 54 + b)]) for x in (-14, 0, 14)]), 11)
        t = -40 if pose == "2" else step
        s.part("b_fur", both(*[ell(X + (10 * math.sin(k * 0.55) if t >= 0 else k * k * 0.42), 116 + b + (k * 7 if t >= 0 else 24 * math.sin(k * 0.42) - k * 1.3), 14 - k * 0.8, 9) for k in range(9)]), 5)
        for d in (-1, 1):
            s.part("b_ice", both(*[ell(X + d * (26 + 34 * math.sin(k * 0.25)), 122 + b + (40 * math.sin(k * 0.27) - k * 1.1) + (t * 0.5 if t < 0 else 0), 8 - k * 0.6, 8 - k * 0.6) for k in range(11)]), 4)
        eyes(s, X, 96 + b, 24, 8, "c_sapphire", "b_ice")
        s.part("gold", both(poly([(X - 26, 72 + b), (X + 26, 72 + b), (X + 20, 80 + b), (X - 20, 80 + b)])), 2)
        s.part("c_sapphire", poly([(X, 64 + b), (X + 8, 74 + b), (X, 88 + b), (X - 8, 74 + b)]), 3)
    if kind == "doom":  # Rottmaw, the giant that woke up under the graveyard
        s.part("b_stone", both(ell(X + 36, 46 + b, 26, 26), box(X + 10, 46 + b, X + 62, 104 + b)), 8)  # a gravestone on its back
        s.part("b_vine", both(box(X + 32, 32 + b, X + 40, 58 + b), box(X + 24, 38 + b, X + 48, 45 + b)), 1)
        for d in (-1, 1):
            up = step if d > 0 else 0
            s.part("b_rag", poly([(X + d * 12, 150), (X + d * 48, 150), (X + d * 52, G - 12 - up), (X + d * 16, G - 12 - up)]), 5)
            s.part("b_rot", both(ell(X + d * 36, G - 7 - up, 24, 9), *[ell(X + d * (24 + i * 12), G - 4 - up, 6, 5) for i in range(3)]), 4)
        s.part("b_rot", ell(X, 128 + b, 64, 44), 14)
        s.part("b_rag", both(ell(X, 138 + b, 62, 34), *[poly([(X + x - 9, 160 + b), (X + x + 9, 160 + b), (X + x, 176 + b + x % 7)]) for x in range(-45, 46, 15)]), 10)
        s.part("s_white", both(*[ell(X - 28, 124 + b + i * 9, 20 - i * 2, 3) for i in range(3)]), 1)  # ribs
        s.part("b_goo", both(ell(X + 22, 140 + b, 15, 12), ell(X + 14, 151 + b, 5, 8), ell(X + 28, 154 + b, 4, 9)), 4)
        for d in (-1, 1):
            hx, hy = X + d * 88, 150 + lift * (1.5 if d < 0 else 1)
            s.part("b_rag", ell(X + d * 58, 108 + b, 23, 20), 7)
            s.part("b_rot", both(*[ell(X + d * (62 + k * 4.4), 116 + (hy - 116) * k / 6, 14 - k * 0.3, 13) for k in range(7)]), 6)
            s.part("b_rot", both(ell(hx, hy + 6, 18, 14), *[ell(hx + (i - 1) * 12, hy + (17 if lift >= 0 else -8), 6, 8) for i in range(3)]), 5)
            s.part("s_white", both(*[poly([(hx + (i - 1) * 12 - 4, hy + (19 if lift >= 0 else -10)), (hx + (i - 1) * 12 + 4, hy + (19 if lift >= 0 else -10)), (hx + (i - 1) * 12, hy + (29 if lift >= 0 else -20))]) for i in range(3)]), 1)
        for d in (-1, 1):
            s.part("b_rot", ell(X + d * 48, 78 + b, 11, 14), 4)
        s.part("b_rot", both(ell(X, 70 + b, 47, 42), ell(X, 92 + b, 42, 26)), 13)
        s.part("b_goo", both(ell(X - 20, 36 + b, 17, 10), ell(X - 6, 32 + b, 13, 8), ell(X - 33, 46 + b, 6, 9)), 4)  # its brain peeks out
        s.part("b_vine", both(*[poly([(X + x - 4, 38 + b), (X + x + 5, 38 + b), (X + x * 1.35 + 6, 16 + b + abs(x - 20) * 0.6)]) for x in (12, 20, 29)]), 3)
        o = 13 if pose == "2" else 0
        s.part("dark", both(ell(X, 100 + b + o * 0.5, 33, 11 + o)), 2)
        s.part("b_goo", ell(X + 3, 106 + b + o, 18, 5), 2, False)
        s.part("s_white", both(*[poly([(X + x, 90 + b - (abs(x + 5) < 14) * 1), (X + x + 11, 90 + b), (X + x + 5, 102 + b)]) for x in (-27, -10, 14)]), 1)
        s.part("s_white", both(*[poly([(X + x, 111 + b + o), (X + x + 11, 111 + b + o), (X + x + 5, 99 + b + o)]) for x in (-18, 7)]), 1)
        eyes(s, X, 68 + b, 22, 11, "b_goo", "b_rag")
        s.part("dark", both(box(X - 6, 80 + b, X - 2, 85 + b), box(X + 2, 80 + b, X + 6, 85 + b)), 1, False)
        s.dots((60, 30, 50), [(X + 24 + i, 48 + b + (i % 4 == 0) * -2) for i in range(16)] + [(X + 27 + i * 5, 45 + b + j) for i in range(3) for j in range(7)])  # a stitch
        for x, y, r in ((-36, 88, 4), (38, 92, 3), (-60, 132, 5), (54, 146, 4)):
            s.part("b_goo", ell(X + x, y + b, r, r * 0.8), 1, False)
    return s, (X, G)


def guard(what):  # battle pets, looking right
    kind, step = what[:-1], int(what[-1])
    s = Art(64, 58)
    a, b = (3, 0) if step else (0, 3)
    up = 2 if step else 0
    G = 52

    def eye(x, y, ramp="dark"):
        s.dots(OUT, [(x + i, y + j) for i in range(3) for j in range(4)])
        s.dots(WHITE, [(x + 1, y), (x + 1, y + 1)])
    feet = lambda ramp, *xs: [s.part(ramp, both(box(x - 4, 38, x + 4, G - (a if i % 2 else b)), ell(x + 1, G - 1 - (a if i % 2 else b), 5, 3)), 2) for i, x in enumerate(xs)]
    if kind == "thistle":  # a hedgehog in armour of thorns
        feet("s_choco", 22, 42)
        s.part("c_jade", both(*[poly([(28 + 12 * math.cos(t - 0.25), 34 - 12 * math.sin(t - 0.25)), (28 + (26 + (i % 2) * 3) * math.cos(t), 33 - up - (24 + (i % 2) * 3) * math.sin(t)), (28 + 12 * math.cos(t + 0.25), 34 - 12 * math.sin(t + 0.25))]) for i in range(11) for t in [0.5 + i * 0.29]], ell(28, 34, 18, 14)), 6)
        s.part("s_peach", both(ell(43, 37, 12, 10), poly([(48, 32), (60, 40), (48, 44)])), 5)
        s.part("dark", ell(60, 40, 2.6, 2.4), 1)
        s.part("steel", both(poly([(34, 30), (40, 22), (52, 28), (50, 33)])), 3)
        eye(47, 34)
    if kind == "ember":  # a fox with three tails of fire
        for i in range(3):
            t = 0.5 + i * 0.5
            s.part("c_amber" if i % 2 else "b_ember", poly([(20, 38), (18 - 20 * math.cos(t) - 4, 36 - 26 * math.sin(t) - up), (4 + i * 5, 14 - i * 4 + up), (24, 32)]), 4)
        feet("dark", 18, 26, 36, 42)
        s.part("b_ember", ell(30, 37, 16, 9), 6)
        s.part("s_white", ell(39, 40, 6, 6), 3, False)
        s.part("b_ember", both(poly([(34, 18), (36, 5), (44, 16)]), poly([(46, 16), (52, 5), (55, 19)])), 3)
        s.part("b_ember", both(ell(45, 24, 12, 10), poly([(50, 20), (63, 28), (50, 33)])), 5)
        s.part("s_white", poly([(44, 29), (62, 29), (50, 34)]), 2, False)
        s.part("dark", ell(62, 28, 2, 2), 1)
        s.part("c_ruby", poly([(44, 12), (47, 16), (44, 20), (41, 16)]), 1)
        eye(47, 22)
    if kind == "storm":  # an owl that carries a small thunderstorm
        wing = 4 if step else 26
        s.part("b_owl", poly([(26, 26), (4, wing), (2, wing + 12), (12, wing + 14 if step else 40), (28, 40)]), 4)
        s.part("b_owl", ell(34, 32, 16, 18), 7)
        s.part("s_white", ell(37, 38, 10, 11), 4, False)
        s.dots(RAMP["b_owl"][1], [(x, y) for y, xs in ((34, (33, 38, 43)), (39, (35, 40)), (44, (33, 38, 43))) for x in xs])
        s.part("b_owl", both(poly([(22, 18), (20, 4), (32, 12)]), poly([(48, 18), (52, 4), (40, 12)])), 3)
        s.part("s_white", both(ell(31, 21, 7.5, 7.5), ell(44, 21, 7, 7.5)), 3)
        s.part("c_amber", both(ell(32, 21, 4.6, 4.6), ell(45, 21, 4.4, 4.6)), 1, False)
        s.dots(OUT, [(x + i, 20 + j) for x in (32, 45) for i in range(2) for j in range(3)])
        s.part("gold", poly([(36, 25), (42, 25), (39, 31)]), 1)
        s.part("gold", both(ell(30, 51, 4, 2.4), ell(41, 51, 4, 2.4)), 1)
        s.part("c_amber", poly([(8, 34 - up), (16, 34 - up), (12, 40 - up), (17, 40 - up), (7, 52 - up), (10, 43 - up), (5, 43 - up)]), 2)
    if kind == "frost":  # a bear cub with an ice hammer paw
        feet("b_fur", 18, 28, 38, 46)
        s.part("b_fur", ell(29, 34, 19, 13), 7)
        s.part("b_ice", both(*[poly([(x - 4, 25), (x + 4, 25), (x - 3, 10 - up + abs(x - 24) * 0.4)]) for x in (14, 23, 32)]), 3)
        s.part("b_fur", both(ell(36, 14, 4.5, 4.5), ell(52, 14, 4.5, 4.5)), 2)
        s.part("b_fur", ell(45, 25, 13, 12), 6)
        s.part("s_white", ell(51, 30, 7.5, 5.5), 3)
        s.part("dark", ell(54, 27, 3, 2), 1)
        s.part("c_sapphire", both(poly([(34, 36), (52, 36), (43, 43)])), 2)
        eye(46, 21)
    if kind == "moon":  # a tiger striped with moonlight
        s.part("b_night", both(*[ell(14 - 8 * math.sin(k * 0.5), 38 - k * 4 - up, 4, 4) for k in range(8)]), 3)
        s.part("c_prism", ell(18, 9 - up, 4.4, 4.4), 2)
        feet("b_night", 17, 26, 38, 46)
        s.part("b_night", ell(31, 34, 20, 11), 7)
        s.part("s_banana", both(*[poly([(x, 24), (x + 4, 24), (x + 1, 37)]) for x in (18, 26, 34)]), 1, False)
        s.part("b_night", both(poly([(36, 14), (36, 4), (44, 10)]), poly([(50, 10), (56, 4), (57, 15)])), 3)
        s.part("b_night", ell(47, 22, 13, 12), 6)
        s.part("s_white", both(ell(50, 28, 8, 5)), 3, False)
        s.part("s_banana", both(poly([(45, 10), (51, 10), (48, 17)]), poly([(34, 20), (40, 22), (34, 24)]), poly([(35, 27), (41, 27), (37, 30)])), 1, False)
        s.part("s_white", poly([(48, 31), (51, 31), (49, 37)]), 1)
        s.part("c_ruby", ell(55, 25, 2.4, 1.8), 1)
        s.dots((255, 240, 130), [(x + i, 20 + j) for x in (45, 53) for i in range(3) for j in range(3)])
        s.dots(OUT, [(x, 20 + j) for x in (46, 54) for j in range(3)])
    if kind == "golem":  # a small castle that woke up
        for i, x in enumerate((20, 42)):
            s.part("s_grave", box(x - 7, 40, x + 7, G - (a if i else b)), 3)
        s.part("s_grave", box(12, 18, 52, 44), 7)
        s.part("s_grave", both(*[box(x, 10, x + 8, 20) for x in (12, 22, 33, 44)]), 2)
        s.part("s_dirt", both(box(16, 40, 48, 43)), 1, False)
        s.part("c_jade", both(ell(33, 28, 5, 5), ell(46, 28, 5, 5)), 2)
        s.dots(WHITE, [(x + i, 26 + j) for x in (32, 45) for i in range(2) for j in range(2)])
        s.part("dark", box(34, 36, 48, 39), 1, False)
        s.part("s_grave", both(ell(8, 32 + up * 2, 7, 9)), 3)
        s.part("s_grave", both(ell(57, 32 - up * 2, 7, 9)), 3)
        s.part("leaf", both(ell(18, 12, 6, 3), ell(16, 17, 3, 4)), 2)
        s.part("red", poly([(38, 10), (38, 1), (48, 4), (40, 6), (40, 10)]), 1)
    return s, (32, G + 2)


def bossgong():  # hit it, and a boss comes
    s = Art(96, 104)
    G = 98
    for x in (14, 82):
        s.part("s_bark", box(x - 5, 22, x + 5, G), 4)
        s.part("s_grave", box(x - 10, G - 8, x + 10, G), 3)
    s.part("b_hot", both(poly([(2, 22), (94, 22), (86, 12), (10, 12)]), poly([(2, 22), (0, 8), (14, 14)]), poly([(94, 22), (96, 8), (82, 14)])), 4)
    s.part("steel", both(box(33, 22, 35, 36), box(61, 22, 63, 36)), 1)
    s.part("gold", ell(48, 56, 28, 28), 8)
    s.part("b_sun", ell(48, 56, 19, 19), 4)
    s.part("dark", both(ell(48, 52, 9, 8), box(43, 56, 53, 64), poly([(39, 50), (32, 38), (44, 44)]), poly([(57, 50), (64, 38), (52, 44)])), 2)  # a horned skull
    s.part("c_ruby", both(ell(44.5, 53, 2.4, 2.4), ell(51.5, 53, 2.4, 2.4)), 1, False)
    return s, (48, G)


def scroll(what):  # books of experience
    n = int(what)
    s = Art(64, 58)
    cover = ("teal", "s_lilac", "b_hot", "gold")[n]
    for i in range(min(3, n + 1)):
        y = 46 - i * 11
        s.part("cream", box(12 + i * 2, y - 6, 54 - i * 2, y + 4), 2)
        s.part(cover, both(box(9 + i * 2, y + 3, 54 - i * 2, y + 7), box(9 + i * 2, y - 8, 54 - i * 2, y - 4), box(8 + i * 2, y - 7, 13 + i * 2, y + 6)), 3)
    y = 40 - min(3, n + 1) * 11
    s.part("c_amber", poly([(32 + (r) * math.sin(i * math.pi / 5), y + 2 - r * math.cos(i * math.pi / 5)) for i in range(10) for r in [5 if i % 2 else 11]]), 3)
    return s, (32, 54)


SEASONS = ("spring", "summer", "autumn", "winter", "doom")
GUARDS = ("thistle", "frost", "storm", "golem", "ember", "moon")
SPRITES = {"bossgong": (bossgong, None)}
JOBS = {f"{k}{p}": (boss, f"{k}{p}") for k in SEASONS for p in "012"}
JOBS.update({f"guard_{k}{p}": (guard, f"{k}{p}") for k in GUARDS for p in "01"})
JOBS.update({f"xp{n}": (scroll, str(n)) for n in range(4)})

if __name__ == "__main__":
    from draw_world import Art
    os.makedirs("boss", exist_ok=True)
    made = {}
    for name, (f, arg) in {**JOBS, **SPRITES}.items():
        s, _ = f(arg) if arg else f()
        made[name] = s.finish()
        made[name].save(f"boss/{name}.png")
    if sys.argv[1:]:
        view = Image.new("RGBA", (1240, 1020), (124, 190, 120, 255))
        for i, k in enumerate(SEASONS):
            for j, p in enumerate("02"):
                view.alpha_composite(made[k + p], (i * 248, j * 210))
        for i, name in enumerate([n for n in made if n[:-1] not in SEASONS]):
            im = made[name].resize((made[name].width * 2, made[name].height * 2), 0)
            view.alpha_composite(im, (i % 7 * 140, 430 + i // 7 * 150))
        view.save(sys.argv[1])
