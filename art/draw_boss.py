"""The five season bosses, the battle pets, the boss gong and small pictures for the window
where you level up. All designs are original. Run: python draw_boss.py [preview.png]"""
import math
import os
import sys
from PIL import Image
from draw_cute import bow, chibi, face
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


star = lambda x, y, r: poly([(x + (r if i % 2 == 0 else r * 0.48) * math.sin(i * math.pi / 5), y - (r if i % 2 == 0 else r * 0.48) * math.cos(i * math.pi / 5)) for i in range(10)])


def boss(what):  # big, round and grumpy because nobody plays with them
    kind, pose = what[:-1], what[-1]
    s = Art(236, 200)
    X, G = 118, 186
    b = {"0": 0, "1": 3, "2": -5}[pose]
    step = 5 if pose == "1" else 0
    up = pose == "2"
    mouth = "open" if up else "smile"
    if kind == "spring":  # Croakbloom, a frog with a cherry tree on its head
        s.part("s_bark", poly([(108, 66 + b), (128, 66 + b), (124, 36 + b), (112, 36 + b)]), 4)
        s.part("b_petal", both(*[ell(X + x, y + b * 0.6, r, r * 0.86) for x, y, r in ((-34, 34, 20), (-16, 20, 21), (8, 15, 22), (28, 24, 20), (40, 36, 16), (0, 36, 22))]), 11)
        s.dots(WHITE, [(X + x + i, y + j) for x, y in ((-38, 28), (-20, 14), (4, 8), (24, 22), (-6, 32), (38, 34)) for i in range(4) for j in range(4) if (i % 3, j % 3) != (0, 0)])
        for d in (-1, 1):
            s.part("b_moss", both(ell(X + d * 62, G - 14, 30, 17), *[ell(X + d * (48 + i * 14), G - 4, 9, 6) for i in range(3)]), 7)
        s.part("b_moss", both(ell(X, 126 + b, 76, 56)), 18)
        s.part("cream", ell(X, 158 + b, 44, 24), 8, False)
        for d in (-1, 1):
            s.part("b_moss", ell(X + d * 38, 82 + b, 25, 23), 8)
            hy = 112 if up else 150 + step * d
            s.part("b_moss", both(ell(X + d * 72, hy + 4, 14, 20), ell(X + d * (80 if up else 70), hy + (-14 if up else 20), 14, 11)), 6)
        face(s, X, 88 + b, 38, 15, "u_bow", mouth, 2.2)
        for x, y, r in ((-62, 66, 6), (64, 64, 7)):
            s.part("b_petal", flower(X + x, y + b, r), 2)
            s.part("gold", ell(X + x, y + b, r * 0.6, r * 0.6), 1, False)
    if kind == "summer":  # Solmane, a lion cub whose mane is the midday sun
        s.part("b_sun", ell(X + 66, 150 + b - step, 9, 22), 4)
        s.part("b_hot", ell(X + 70, 130 + b - step, 12, 13), 4)
        for d in (-1, 1):
            s.part("b_sun", ell(X + d * 38, G - 14, 25, 16), 6)
        s.part("b_sun", ell(X, 148 + b, 44, 36), 10)
        s.part("s_white", ell(X, 158 + b, 24, 22), 6, False)
        s.part("b_hot", both(*[ell(X + 66 * math.sin(i * math.pi / 7 + step * 0.03), 80 + b - 58 * math.cos(i * math.pi / 7 + step * 0.03), 19, 18) for i in range(14)], ell(X, 80 + b, 66, 58)), 10)
        s.part("b_sun", both(*[ell(X + 50 * math.sin((i + 0.5) * math.pi / 6), 82 + b - 44 * math.cos((i + 0.5) * math.pi / 6), 14, 13) for i in range(12)]), 6)
        for d in (-1, 1):
            s.part("coat", ell(X + d * 38, 46 + b, 15, 14), 5)
            s.part("b_petal", ell(X + d * 38, 48 + b, 8, 7), 1, False)
        s.part("coat", ell(X, 84 + b, 52, 45), 14)
        s.part("s_white", both(ell(X - 9, 107 + b, 13, 10), ell(X + 9, 107 + b, 13, 10)), 5, False)
        s.part("b_hot", poly([(X - 6, 96 + b), (X + 6, 96 + b), (X, 103 + b)]), 2)
        face(s, X, 82 + b, 25, 13, "b_sun", mouth, 1.95)
        s.part("b_sun", star(X, 52 + b, 10), 2)
        for d in (-1, 1):
            hy = 124 if up else 164 + step * d
            s.part("coat", ell(X + d * (56 if up else 34), hy, 15, 14), 6)
            s.part("b_petal", ell(X + d * (56 if up else 34), hy + 3, 6, 5), 1, False)
    if kind == "autumn":  # Pumpkin Puff, in a hat that is too big
        for d in (-1, 1):
            s.part("b_vine", ell(X + d * 26, G - 6 - (step if d > 0 else 0), 17, 9), 4)
            hx, hy = X + d * 84, (92 if up else 132) + step * d
            s.part("b_vine", both(*[ell(X + d * (56 + k * 5), 128 + (hy - 128) * k / 6, 6, 6) for k in range(7)]), 3)
            s.part("b_vine", both(ell(hx, hy, 12, 11), ell(hx - d * 9, hy - 8, 5, 6)), 4)
        for x, r in ((-46, 30), (46, 30), (-25, 36), (25, 36), (0, 38)):
            s.part("b_gourd", ell(X + x, 122 + b, r, 52 - abs(x) * 0.1), 13)
        s.part("b_night", ell(X, 76 + b, 62, 12), 5)
        s.part("b_night", both(poly([(X - 40, 74 + b), (X + 40, 74 + b), (X + 24, 38 + b), (X + 34, 20 + b + step), (X + 6, 24 + b), (X - 22, 42 + b)])), 9)
        s.part("s_banana", ell(X + 38, 20 + b + step, 9, 9), 3)
        s.part("u_bow", poly([(X - 39, 71 + b), (X + 39, 71 + b), (X + 35, 60 + b), (X - 34, 60 + b)]), 3)
        bow(s, X, 66 + b, 15, "s_banana")
        face(s, X, 114 + b, 30, 14, "b_sun", mouth, 1.6)
        for x, y, ramp in ((-74, 82, "red"), (72, 78, "bill")):
            s.part(ramp, poly([(X + x, y + b - 9), (X + x + 9, y + b), (X + x, y + b + 10), (X + x - 9, y + b)]), 2)
    if kind == "winter":  # Snowy Tuffle, a baby mammoth with a scarf
        for d in (-1, 1):
            s.part("b_fur", both(box(X + d * 42 - 17, 146, X + d * 42 + 17, G - 4 - (step if d > 0 else 0)), ell(X + d * 42, G - 5 - (step if d > 0 else 0), 18, 7)), 6)
            s.part("b_petal", both(*[ell(X + d * 42 + i * 10, G - 3 - (step if d > 0 else 0), 4, 3) for i in (-1, 0, 1)]), 1, False)
        s.part("b_fur", both(ell(X, 136 + b, 64, 40), *[ell(X + x, 164 + b, 11, 9) for x in range(-48, 49, 16)]), 14)
        s.part("b_ice", both(*[poly([(X + x - w, 54 + b), (X + x + w, 54 + b), (X + x * 1.2, 54 - h + b)]) for x, w, h in ((-24, 9, 26), (0, 11, 42), (24, 9, 26))]), 6)
        for d in (-1, 1):
            s.part("b_fur", ell(X + d * 66, 92 + b - (10 if up else step * d), 27, 31), 8)
            s.part("b_petal", ell(X + d * 68, 94 + b - (10 if up else step * d), 16, 20), 4, False)
        s.part("b_fur", both(ell(X, 92 + b, 56, 50), *[ell(X + x, 50 + b, 12, 11) for x in (-18, 0, 18)]), 14)
        s.part("red", both(ell(X, 142 + b, 52, 11), poly([(X + 24, 144 + b), (X + 46, 144 + b), (X + 50, 172 + b), (X + 30, 174 + b)])), 4)
        face(s, X, 92 + b, 29, 14, "c_sapphire", "open" if up else "smile", 2.8)
        s.part("b_fur", both(*[ell(X + (6 * math.sin(k * 0.8) if not up else k * k * 0.75), 102 + b + (k * 5 if not up else 12 * math.sin(k * 0.5) - k * 3), 11 - k * 0.6, 8) for k in range(7)]), 5)
        for d in (-1, 1):
            s.part("s_white", both(*[ell(X + d * (23 + k * 1.6), 122 + b + 8 * math.sin(k * 0.6), 5 - k * 0.5, 5 - k * 0.5) for k in range(6)]), 2)
        s.part("c_sapphire", star(X, 66 + b, 9), 2)
    if kind == "doom":  # Mossy Mumble, who overslept and now wants breakfast
        s.part("b_stone", both(ell(X + 44, 44 + b, 22, 22), box(X + 22, 44 + b, X + 66, 100 + b)), 7)
        s.part("b_petal", both(flower(X + 44, 34 + b, 7)), 2)
        s.part("gold", ell(X + 44, 34 + b, 4, 4), 1, False)
        for d in (-1, 1):
            s.part("u_zom", both(ell(X + d * 32, G - 8 - (step if d > 0 else 0), 23, 11), *[ell(X + d * (20 + i * 12), G - 4 - (step if d > 0 else 0), 7, 6) for i in range(3)]), 5)
        s.part("s_lilac", both(ell(X, 138 + b, 58, 40), box(X - 50, 140 + b, X + 50, 170 + b)), 13)
        for i, x in enumerate(range(-42, 43, 21)):  # stars on the pyjamas
            s.part("s_banana", star(X + x, 150 + b + (i % 2) * 12, 7), 1, False)
        for d in (-1, 1):
            hx, hy = X + d * 80, (92 if up else 140) + step * d
            s.part("s_lilac", both(*[ell(X + d * (48 + k * 4.4), 120 + (hy - 120) * k / 6, 14, 13) for k in range(6)]), 6)
            s.part("u_zom", both(ell(hx, hy, 15, 13), *[ell(hx + (i - 1) * 10, hy + (10 if not up else -11), 5.5, 6) for i in range(3)]), 5)
            s.part("u_zom", ell(X + d * 60, 76 + b, 11, 13), 4)
        s.part("u_zom", both(ell(X, 76 + b, 60, 50)), 17)
        s.part("b_moss", both(ell(X, 34 + b, 36, 14), ell(X - 32, 44 + b, 16, 12), ell(X + 32, 44 + b, 16, 12), ell(X - 14, 28 + b, 14, 10), ell(X + 14, 27 + b, 14, 10)), 7)
        s.part("s_white", both(ell(X - 24, 26 + b, 3, 8)), 1)
        s.part("red", ell(X - 24, 18 + b, 11, 7), 3)
        s.dots(WHITE, [(X - 29 + i * 6, 16 + b + (i % 2) * 3 + j) for i in range(3) for j in range(2)])
        face(s, X, 80 + b, 29, 15, "s_lime", mouth, 1.7)
        s.part("s_peach", poly([(X - 48, 62 + b), (X - 32, 54 + b), (X - 29, 61 + b), (X - 45, 69 + b)]), 2)
    return s, (X, G)


def guard(what):  # battle pets, looking right
    s = Art(72, 62)
    chibi(s, what[:-1], int(what[-1]), 1.32, 56)
    return s, (36, 56)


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
    for d in (-1, 1):
        s.part("b_hot", poly([(48 + d * 6, 43), (48 + d * 15, 33), (48 + d * 14, 47)]), 2)  # two little horns
    face(s, 48, 54, 7.4, 4.6, "s_cyan")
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
GUARDS = ("thistle", "frost", "storm", "golem", "ember", "moon", "gunner", "saber")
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
