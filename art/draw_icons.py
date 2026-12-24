"""Little pictures that stand in for words: the ship's buttons, the battle's buttons and the weather.
Run from art/: python draw_icons.py"""
import math
from PIL import Image, ImageDraw
INK = (45, 27, 62, 255); N = 32
C = dict(w="#ffffff", c="#dbe8fb", C="#a9bfe6", b="#5ac8ff", B="#2f7fd0", y="#ffd64a", Y="#f09a2c", r="#ff6a5e", R="#c43a48", g="#6fdc6a", G="#2f9a5a", p="#ff9ad8", v="#a884f0", V="#6a4ac0", k="#2d1b3e", s="#c4d0e2", S="#8494ae", o="#ff9a4a", t="#e8c890", T="#b4804a", m="#8af0c8")
def art(fn, line=True):
    im = Image.new("RGBA", (N, N)); d = ImageDraw.Draw(im); fn(D(d)); px = im.load(); out = Image.new("RGBA", (N, N)); q = out.load()
    for y in range(N):
        for x in range(N):
            if px[x, y][3]: q[x, y] = px[x, y]
            elif line and any(0 <= x + a < N and 0 <= y + b < N and px[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = INK
    return out
class D:
    def __init__(s, d): s.d = d
    def e(s, x, y, rx, ry, c): s.d.ellipse((x - rx, y - ry, x + rx, y + ry), fill=C[c])
    def r(s, x, y, w, h, c): s.d.rectangle((x, y, x + w - 1, y + h - 1), fill=C[c])
    def p(s, pts, c): s.d.polygon(pts, fill=C[c])
    def l(s, pts, c, w=2): s.d.line(pts, fill=C[c], width=w, joint="curve")
    def a(s, x, y, rad, f, t, c, w=2): s.d.arc((x - rad, y - rad, x + rad, y + rad), f, t, fill=C[c], width=w)
def cloud(g, y=0, a="w", b="c"):
    for x, yy, r in ((9, 14, 6), (16, 10, 8), (23, 14, 6)): g.e(x, yy + y, r, r - 1, b)
    for x, yy, r in ((9, 13, 5), (16, 9, 7), (22, 13, 5)): g.e(x, yy + y, r, r - 2, a)
    g.r(6, 15 + y, 20, 4, b)
def star(g, x, y, r, c): g.p([(x + math.sin(i * math.pi / 5) * (r if i % 2 == 0 else r * .45), y - math.cos(i * math.pi / 5) * (r if i % 2 == 0 else r * .45)) for i in range(10)], c)
def flake(g, x, y, r, c="w"):
    for i in range(3): a = i * math.pi / 3 + .52; g.l([(x - math.cos(a) * r, y - math.sin(a) * r), (x + math.cos(a) * r, y + math.sin(a) * r)], c)
def face(g, x, y): g.r(x - 4, y, 2, 3, "k"); g.r(x + 3, y, 2, 3, "k"); g.r(x - 1, y + 3, 3, 1, "k"); g.r(x - 7, y + 3, 2, 1, "p"); g.r(x + 6, y + 3, 2, 1, "p")
def rain(g): cloud(g); face(g, 16, 11); [g.l([(x + 2, y), (x, y + 5)], "b", 3) for x, y in ((8, 21), (15, 23), (22, 21))]
def storm(g): cloud(g, 0, "C", "S"); face(g, 16, 10); g.p([(17, 17), (11, 25), (15, 25), (13, 31), (21, 22), (17, 22), (20, 17)], "y")
def hail(g): cloud(g); face(g, 16, 11); [(g.e(x, y, 3, 3, "C"), g.e(x - 1, y - 1, 1, 1, "w")) for x, y in ((8, 24), (16, 27), (24, 23))]
def snow(g): cloud(g); face(g, 16, 11); [flake(g, x, y, 3, "w") for x, y in ((8, 24), (16, 27), (24, 24))]
def blizzard(g): cloud(g, 0, "c", "C"); face(g, 16, 10); [g.l([(x, y), (x + 9, y)], "w", 2) for x, y in ((3, 22), (15, 23), (8, 27), (20, 28))]; flake(g, 6, 28, 2); flake(g, 27, 24, 2)
def sun(g, x=16, y=16, r=8):
    for i in range(8): a = i * math.pi / 4; g.p([(x + math.cos(a) * (r + 6), y + math.sin(a) * (r + 6)), (x + math.cos(a + .3) * r, y + math.sin(a + .3) * r), (x + math.cos(a - .3) * r, y + math.sin(a - .3) * r)], "Y")
    g.e(x, y, r, r, "y"); face(g, x, y - 2)
def wind(g): [(g.l([(3, y), (x, y)], "c", 3), g.a(x, y - 4, 4, -90, 90, "c", 3)) for x, y in ((18, 12), (25, 19))]; g.l([(5, 25), (17, 25)], "c", 3); g.e(26, 27, 3, 2, "g"); g.e(8, 6, 3, 2, "o")
def fog(g): cloud(g, -1); face(g, 16, 10); [g.l([(x, y), (x + w, y)], "c", 3) for x, y, w in ((4, 22, 17), (10, 27, 18))]
def rainbow(g): [g.a(16, 22, 14 - i * 2, 180, 360, c, 3) for i, c in enumerate("royGbv"[:6].replace("G", "g"))]; [g.e(x, 23, 5, 4, "w") for x in (5, 27)]
def aurora(g): g.r(2, 2, 28, 28, "k"); [[g.l([(x, 7 + round(math.sin(x * .35 + i) * 3) + i * 5), (x, 15 + round(math.sin(x * .35 + i) * 3) + i * 5)], c, 1) for x in range(3, 29)] for i, c in enumerate("vbm")]; [g.r(x, y, 1, 1, "w") for x, y in ((6, 4), (24, 4), (15, 3), (28, 9))]; g.p([(2, 30), (9, 22), (15, 28), (22, 20), (30, 30)], "w")
def stars(g): star(g, 20, 13, 10, "y"); face(g, 20, 11); [g.l([(2, a), (b, c)], k, 3) for a, b, c, k in ((30, 11, 20, "Y"), (22, 8, 15, "o"), (29, 17, 24, "r"))]
def ash(g): g.p([(1, 30), (11, 13), (21, 13), (31, 30)], "T"); g.p([(11, 13), (21, 13), (23, 20), (19, 18), (17, 24), (14, 18), (9, 19)], "o"); [g.e(*q, "s") for q in ((12, 8, 4, 3), (18, 5, 5, 4), (24, 9, 3, 3))]; g.r(12, 25, 2, 3, "k"); g.r(18, 25, 2, 3, "k")
def calm(g): sun(g, 20, 13, 7); [g.e(x, y, r, r - 1, "w") for x, y, r in ((9, 23, 5), (16, 21, 6), (22, 24, 4))]; g.r(7, 23, 17, 5, "w")
def crop(g): g.l([(16, 29), (16, 12)], "G", 3); g.e(9, 16, 6, 4, "g"); g.e(23, 12, 6, 4, "g"); g.e(16, 7, 4, 5, "m"); g.p([(6, 27), (26, 27), (23, 31), (9, 31)], "T")
def herd(g): g.e(16, 17, 10, 9, "w"); g.e(5, 11, 4, 3, "k"); g.e(27, 11, 4, 3, "k"); g.e(22, 13, 4, 4, "k"); g.e(16, 22, 8, 5, "p"); g.r(11, 13, 2, 3, "k"); g.r(20, 13, 2, 3, "w"); g.r(13, 21, 2, 2, "R"); g.r(18, 21, 2, 2, "R")
def home(g): g.r(7, 15, 18, 14, "t"); g.p([(3, 16), (16, 4), (29, 16)], "r"); g.r(13, 20, 6, 9, "T"); g.r(21, 18, 3, 4, "b"); g.r(8, 18, 3, 4, "b"); g.r(22, 5, 4, 6, "R")
def fast(g): g.p([(4, 6), (16, 16), (4, 26)], "g"); g.p([(16, 6), (28, 16), (16, 26)], "g")
def gold(g): star(g, 16, 17, 14, "y"); star(g, 15, 15, 6, "w")
def play(g): g.p([(8, 4), (27, 16), (8, 28)], "g")
def auto(g): g.r(6, 10, 20, 16, "s"); g.r(8, 12, 16, 9, "k"); g.r(11, 14, 3, 4, "m"); g.r(18, 14, 3, 4, "m"); g.l([(16, 9), (16, 5)], "S", 2); g.e(16, 4, 2, 2, "r"); g.r(3, 15, 3, 6, "S"); g.r(26, 15, 3, 6, "S")
def hold(g): g.p([(16, 2), (28, 6), (27, 19), (16, 30), (5, 19), (4, 6)], "B"); g.p([(16, 5), (16, 26), (7, 17), (7, 8)], "b")
def horn(g): g.p([(3, 13), (10, 13), (22, 5), (22, 27), (10, 19), (3, 19)], "y"); g.r(20, 5, 3, 22, "Y"); g.a(20, 16, 9, -40, 40, "w", 2)
def sonar(g): g.e(16, 16, 13, 13, "G"); g.a(16, 16, 12, 0, 360, "m", 1); g.a(16, 16, 6, 0, 360, "m", 1); g.p([(16, 16), (27, 10), (22, 5)], "m"); g.e(10, 12, 2, 2, "y")
def wiper(g): g.a(16, 27, 22, 205, 335, "c", 7); g.a(16, 27, 22, 205, 335, "b", 3); g.l([(16, 28), (24, 7)], "k", 3); g.e(16, 28, 3, 3, "S")
def light(g): g.p([(12, 9), (30, 3), (30, 29), (12, 23)], "y"); g.r(4, 9, 9, 14, "S"); g.r(11, 7, 3, 18, "s")
def flare(g): star(g, 19, 11, 10, "p"); star(g, 19, 11, 5, "w"); g.l([(4, 30), (14, 18)], "Y", 3)
def ship(g): g.p([(2, 19), (30, 19), (25, 28), (7, 28)], "B"); g.r(9, 12, 12, 7, "w"); g.r(12, 6, 4, 6, "r"); g.r(11, 14, 2, 2, "b"); g.r(16, 14, 2, 2, "b"); g.r(3, 26, 26, 2, "c")
def swords(g):
    for f in (1, -1): X = lambda x: 16 + (x - 16) * f; g.l([(X(6), 26), (X(25), 6)], "s", 4); g.l([(X(5), 19), (X(12), 26)], "Y", 3)
def mad(g): g.p([(16, 1), (31, 29), (1, 29)], "r"); g.r(14, 10, 4, 10, "w"); g.r(14, 23, 4, 4, "w")
def hot(g): g.p([(16, 1), (23, 11), (27, 9), (28, 20), (23, 29), (9, 29), (4, 20), (7, 11), (11, 14)], "r"); g.p([(16, 9), (21, 17), (24, 17), (22, 26), (10, 26), (8, 18), (12, 19)], "o"); g.e(16, 24, 5, 5, "y"); face(g, 16, 21)
def shield(g): g.p([(16, 2), (28, 6), (27, 19), (16, 30), (5, 19), (4, 6)], "G"); g.p([(16, 5), (25, 8), (24, 18), (16, 26), (8, 18), (7, 8)], "g"); g.l([(10, 15), (15, 20), (23, 10)], "w", 3)
def again(g): g.a(16, 17, 11, -50, 230, "g", 5); g.p([(18, 1), (29, 8), (18, 14)], "g")
def balloon(g): g.l([(16, 20), (13, 30)], "w", 2); g.l([(23, 18), (17, 30)], "w", 2); g.e(22, 11, 7, 9, "y"); g.e(12, 12, 8, 10, "r"); g.e(9, 8, 2, 3, "w"); g.e(24, 7, 1, 2, "w")
def curtain(g): g.r(3, 3, 26, 4, "Y"); g.r(11, 7, 10, 21, "b"); g.p([(4, 7), (15, 7), (9, 18), (11, 29), (4, 29)], "r"); g.p([(28, 7), (17, 7), (23, 18), (21, 29), (28, 29)], "r"); g.r(5, 17, 5, 3, "y"); g.r(22, 17, 5, 3, "y")
def wall(g): g.r(3, 4, 26, 24, "w"); [g.r(x, 4, 4, 24, "p") for x in (6, 14, 22)]; g.r(3, 23, 26, 5, "Y"); g.r(3, 4, 26, 3, "Y")
def floor(g): [g.p([(16 + a * 7, 5 + b * 6), (23 + a * 7, 11 + b * 6), (16 + a * 7, 17 + b * 6), (9 + a * 7, 11 + b * 6)], c) for a, b, c in ((0, 0, "w"), (-1, 1, "Y"), (1, 1, "Y"), (0, 2, "w"))]
def anchor(g): g.a(16, 6, 4, 0, 360, "s", 2); g.r(14, 9, 4, 20, "s"); g.r(8, 12, 16, 3, "s"); g.a(16, 16, 12, 15, 165, "s", 4); g.p([(1, 22), (4, 15), (9, 21)], "s"); g.p([(31, 22), (28, 15), (23, 21)], "s")
def shovel(g): g.l([(24, 6), (13, 17)], "T", 4); g.l([(20, 3), (28, 11)], "T", 4); g.p([(9, 13), (18, 22), (12, 29), (3, 30), (3, 20)], "s")
def note(g): g.l([(12, 24), (12, 6), (26, 3), (26, 21)], "p", 4); g.e(9, 25, 5, 4, "p"); g.e(23, 22, 5, 4, "p")
def heart(g): g.e(10, 11, 7, 7, "r"); g.e(22, 11, 7, 7, "r"); g.p([(3, 13), (29, 13), (16, 29)], "r"); g.e(9, 9, 2, 2, "w")
def dance(g): g.e(16, 6, 4, 4, "y"); g.l([(16, 10), (16, 20)], "p", 5); g.l([(5, 6), (15, 13), (27, 17)], "p", 3); g.l([(8, 29), (15, 20), (25, 24), (23, 30)], "b", 3)
def paw(g): g.e(16, 21, 8, 7, "o"); [g.e(x, y, 3, 4, "o") for x, y in ((6, 14), (12, 7), (20, 7), (26, 14))]
if __name__ == "__main__":
    names = "rain storm hail snow blizzard wind fog rainbow aurora stars ash calm crop herd home fast gold play auto hold horn sonar wiper light flare ship swords mad again hot shield balloon curtain wall floor anchor shovel note heart dance paw".split()
    made = {"drought": art(sun), **{n: art(globals()[n]) for n in names}}; sheet = Image.new("RGB", (10 * 104, 4 * 104), "#8fb8a0")
    for i, (n, im) in enumerate(made.items()): im.save(f"ui/ic_{n}.png"); big = im.resize((96, 96), 0); sheet.paste(big, (i % 10 * 104 + 4, i // 10 * 104 + 4), big)
    import sys
    if len(sys.argv) > 1: sheet.save(sys.argv[1])
