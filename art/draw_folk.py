"""The townspeople who live on the maps and work in your factories, what they carry, and the factory park itself.
draw_world.py uses this file. Run it alone for a sheet:  python draw_folk.py sheet.png     All designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly
from draw_street import WHITE, box, entry, star
from draw_cute import face

Art = None  # draw_world.py puts its drawing class here
FW, FH = 1760, 1010
LOTS = (430, 880, 1330)
ROWS = (402, 850)
KINDS = ("bottle", "chip", "gear", "jelly", "lens", "mirror")

# fur, face, ears, shirt, trousers, what makes them special
FOLK = {
    "waddle": ("s_white", "s_white", "duck", "x_navy", "s_choco", "cap"), "woolly": ("cream", "peach", "sheep", "s_lilac", "s_lilac", "basket"), "crumb": ("piggy", "piggy", "flop", "s_white", "x_teal", "chef"),
    "biscuit": ("miso_o", "cream", "cat", "red", "x_navy", "post"), "pebble": ("h_gold", "cream", "mouse", "s_mint", "wood", "none"), "ripple": ("capy", "cream", "round", "leaf", "x_navy", "straw"),
    "eucla": ("greyc", "cream", "koala", "s_banana", "x_navy", "none"), "hoot": ("beary", "cream", "owl", "berry", "wood", "glasses"), "ember": ("fox", "cream", "cat", "leaf", "wood", "straw"),
    "tux": ("dark", "s_white", "penguin", "x_navy", "dark", "tie"), "clover": ("s_white", "piggy", "cow", "s_pink", "x_navy", "flower"), "ziggy": ("froggy", "salad", "frog", "s_banana", "x_teal", "phones"),
    "mimi": ("s_peach", "cream", "long", "s_cyan", "s_cyan", "bow"), "bao": ("s_white", "s_white", "panda", "x_coral", "dark", "beret"), "tiger": ("bun", "cream", "round", "teal", "wood", "stripes"),
    "honey": ("beary", "cream", "round", "s_banana", "s_banana", "bow"), "inky": ("s_lilac", "s_white", "cat", "dark", "x_navy", "beret"), "chip": ("meat", "cream", "mouse", "red", "wood", "cap"),
}


def folk(what):  # 0 and 1 walk, 2 has something in the hand. They look a little to the right
    name, f = what[:-1], int(what[-1])
    fur, light, ears, top, low, wear = FOLK[name]
    s = Art(72, 92)
    m, g = 34, 87
    hop = 2 if f == 1 else 0
    y = 38 - hop  # the middle of the head
    skirt = top == low
    if ears in ("cat", "mouse") and name not in ("pebble",):  # a tail
        s.part(fur, both(*[ell(m - 13 - i * 1.7, 74 - hop - 7 * math.sin(i * 0.42), 3.6, 3.6) for i in range(7)]), 2)
    for d in (-1, 1):  # legs and shoes
        up = 4 if (f == 0 and d > 0) or (f == 1 and d < 0) else 0
        up = 0 if f == 2 else up
        s.part(fur if skirt else low, box(m + d * 6 - 4, 70, m + d * 6 + 4, 84 - up), 2)
        s.part("bill" if ears in ("duck", "penguin") else "s_choco" if low != "wood" else "red", ell(m + d * 6 + 2, 85 - up, 6.5, 3.6), 2)
    far = (m - 15, 66 - hop + (3 if f == 0 else -2 if f == 1 else 1))
    s.part(top, poly([(m - 7, y + 17), (m - 12, y + 20), (far[0] - 3, far[1] - 2), (far[0] + 4, far[1])]), 2)
    s.part(fur, ell(*far, 4.4, 4.4), 2)
    if skirt:
        s.part(top, both(poly([(m - 10, y + 13), (m + 11, y + 13), (m + 17, 78 - hop), (m - 16, 78 - hop)])), 6)
        s.dots(WHITE, [(m - 13 + i, 75 - hop - (i // 2) % 2) for i in range(27)])
    else:
        s.part(top, both(poly([(m - 11, y + 13), (m + 12, y + 13), (m + 13, 73 - hop), (m - 13, 73 - hop)])), 6)
        s.part(low, box(m - 12, 69 - hop, m + 12, 75 - hop), 2)
    if light != fur or ears == "penguin":
        s.part(light, ell(m + 2, 62 - hop, 7, 9), 2, False) if ears == "penguin" else None
    if name in ("crumb", "ember", "chip"):  # an apron
        s.part("s_white" if name != "ember" else "x_sand", box(m - 6, 58 - hop, m + 10, 74 - hop), 3)
    if name == "biscuit":  # the post bag
        s.part("wood", box(m - 14, 63 - hop, m - 2, 74 - hop), 2)
        s.dots(RAMP["wood"][0], [(m - 2 + i, 53 - hop + i // 2 if False else 62 - hop - i) for i in range(10)])
    near = (m + 16, 66 - hop + (-2 if f == 0 else 3 if f == 1 else 0)) if f < 2 else (m + 21, 60)
    s.part(top, poly([(m + 7, y + 17), (m + 13, y + 20), (near[0] + 2, near[1]), (near[0] - 4, near[1] + 2)]), 2)
    s.part(fur, ell(*near, 4.6, 4.6), 2)
    # ears behind the head
    if ears == "cat":
        for d in (-1, 1):
            s.part(fur, poly([(m + d * 19, y - 5), (m + d * 18, y - 25), (m + d * 4, y - 13)]), 4)
            s.part("s_pink", poly([(m + d * 16, y - 9), (m + d * 15.5, y - 19), (m + d * 8, y - 13)]), 1, False)
    elif ears in ("round", "panda"):
        for d in (-1, 1):
            s.part("dark" if ears == "panda" else fur, ell(m + d * 15, y - 13, 6.5, 6.5), 3)
            if ears == "round":
                s.part(light, ell(m + d * 15, y - 12, 3, 3), 1, False)
    elif ears in ("mouse", "koala"):
        r = 9 if ears == "mouse" else 10
        for d in (-1, 1):
            s.part(fur, ell(m + d * 18, y - 10, r, r), 4)
            s.part("s_pink" if ears == "mouse" else "s_white", ell(m + d * 18, y - 9, r * 0.55, r * 0.55), 2, False)
    elif ears == "long":
        for d in (-1, 1):
            s.part(fur, ell(m + d * 8 - 2, y - 24, 5.5, 14), 4)
            s.part("s_pink", ell(m + d * 8 - 2, y - 23, 2.4, 9), 1, False)
    elif ears == "cow":
        for d in (-1, 1):
            s.part("horn", poly([(m + d * 12, y - 12), (m + d * 16, y - 26), (m + d * 5, y - 15)]), 2)
            s.part("dark" if d < 0 else fur, ell(m + d * 21, y - 6, 7, 4.5), 2)
    elif ears == "frog":
        for d in (-1, 1):
            s.part(fur, ell(m + d * 10 + 2, y - 14, 8, 8), 4)
    elif ears == "owl":
        for d in (-1, 1):
            s.part(fur, poly([(m + d * 18, y - 6), (m + d * 20, y - 21), (m + d * 6, y - 13)]), 3)
    elif ears in ("duck", "penguin"):
        s.part(fur, both(ell(m - 3, y - 18, 3, 6), ell(m + 3, y - 19, 3, 7)), 2)
    if ears == "sheep":
        s.part(fur, both(*[ell(m + 18 * math.cos(a), y - 1 + 15 * math.sin(a), 8, 8) for a in np.linspace(0, 6.28, 11)]), 5)
        for d in (-1, 1):
            s.part(light, ell(m + d * 21, y - 1, 6, 4), 2)
    s.part(light if ears == "sheep" else fur, ell(m, y, 16 if ears == "sheep" else 21, 14 if ears == "sheep" else 17.5), 9)
    if ears == "sheep":
        s.part(fur, both(*[ell(m + dx, y - 12 + dy, 6, 5) for dx, dy in ((-9, 1), (0, -2), (9, 1))]), 3)
    if ears == "flop":
        for d in (-1, 1):
            s.part(fur, poly([(m + d * 6, y - 15), (m + d * 21, y - 17), (m + d * 19, y - 2)]), 3)
    if name == "tiger":
        s.dots(RAMP["s_choco"][1], [(m + dx + i % 2, y - 16 + i) for dx in (-6, 0, 6) for i in range(7)] + [(m + d * 19 - d * i, y + dy) for d in (-1, 1) for dy in (-2, -1, 3, 4) for i in range(5)])
    if ears == "cow":
        s.part("dark", ell(m - 11, y - 7, 8, 7), 2, False)
    q = m + 3  # the face looks to the right
    if ears == "penguin":
        s.part("s_white", both(ell(q - 7, y + 1, 9, 10), ell(q + 7, y + 1, 9, 10), ell(q, y + 6, 13, 9)), 3, False)
    elif ears == "owl":
        s.part("cream", both(ell(q - 8, y, 9, 9), ell(q + 8, y, 9, 9)), 3, False)
    elif ears not in ("sheep", "duck", "panda", "frog") and light != fur:
        s.part(light, ell(q, y + 8, 11, 7), 3, False)
    elif ears == "frog":
        s.part(light, ell(q, y + 9, 14, 6), 2, False)
    if name in ("crumb", "clover"):
        s.part("s_pink", ell(q + 1, y + 7, 6, 4.4), 2)
        s.dots(OUT, [(q - 1, y + 7), (q + 3, y + 7), (q - 1, y + 8), (q + 3, y + 8)])
    ey = y - 14 if ears == "frog" else y
    ex = 9
    for d in (-1, 1):
        ox = q + d * ex - (1 if ears == "frog" else 0)
        if ears == "panda":
            s.part("dark", ell(ox, ey + 1, 6, 6.6), 1, False)
        s.dots(OUT, [(ox + i, ey + j) for i in range(-2, 3) for j in range(-3, 4) if abs(i) + abs(j) < 5])
        s.dots(WHITE, [(ox - 1, ey - 2), (ox, ey - 2), (ox - 1, ey - 1), (ox, ey - 1), (ox + 1, ey + 2)])
        s.part("s_pink", ell(q + d * 14 - 1, y + 7, 3.4, 2.2), 1, False)
    if ears in ("duck", "penguin", "owl"):
        s.part("bill", ell(q + 1, y + 6, 6 if ears == "duck" else 3.6, 3.4), 2)
    elif name not in ("crumb", "clover"):
        if ears != "frog":
            s.part("dark", ell(q + 1, y + 5, 4 if ears == "koala" else 2.4, 5 if ears == "koala" else 1.8), 1)
        s.dots(OUT, [(q + 1 + d * i, y + 9 + (1 if i in (1, 2) else 0)) for d in (-1, 1) for i in range(4)])
    else:
        s.dots(OUT, [(q + 1 + d * i, y + 13 - (i == 3)) for d in (-1, 1) for i in range(4)])
    t = y - 15  # hats
    if wear == "cap" or wear == "post":
        c = "red" if name == "biscuit" else "x_navy" if name == "waddle" else "s_cyan"
        s.part(c, both(ell(m, t + 2, 15, 9), box(m - 15, t + 2, m + 15, t + 6)), 4)
        s.part(c, poly([(m + 8, t + 3), (m + 24, t + 5), (m + 23, t + 9), (m + 6, t + 8)]), 2)
        s.part("gold", ell(m + 6, t, 3, 3), 1)
    elif wear == "chef":
        s.part("s_white", both(ell(m - 8, t - 5, 8, 7), ell(m + 8, t - 5, 8, 7), ell(m, t - 9, 9, 7), box(m - 11, t - 4, m + 11, t + 6)), 4)
    elif wear == "straw":
        s.part("f_wheat", ell(m, t + 4, 25, 5.5), 3)
        s.part("f_wheat", both(ell(m, t - 3, 13, 9), box(m - 13, t - 3, m + 13, t + 3)), 4)
        s.part("red", box(m - 13, t - 1, m + 13, t + 2), 1)
    elif wear == "beret":
        s.part("red" if name == "bao" else "x_navy", both(ell(m - 3, t + 1, 17, 7), ell(m - 3, t - 6, 2, 3)), 4)
    elif wear == "bow":
        for d in (-1, 1):
            s.part("s_pink" if name == "honey" else "red", poly([(m + 11, t + 1), (m + 11 + d * 11, t - 7), (m + 11 + d * 11, t + 8)]), 2)
        s.part("s_banana", ell(m + 11, t + 1, 3, 3), 1)
    elif wear == "flower":
        s.part("s_banana", both(*[ell(m + 13 + 4.4 * math.cos(a), t + 4.4 * math.sin(a), 3.4, 3.4) for a in np.linspace(0, 6.28, 6)[:-1]]), 2)
        s.part("bill", ell(m + 13, t, 2.6, 2.6), 1, False)
    elif wear == "phones":
        s.dots(RAMP["s_pink"][1], [(round(m + 21 * math.cos(a)), round(y - 4 - 17 * math.sin(a)) + k) for a in np.linspace(0.1, 3.04, 70) for k in range(3)])
        for d in (-1, 1):
            s.part("s_pink", ell(m + d * 21, y, 5, 7), 3)
    elif wear == "glasses":
        for d in (-1, 1):
            s.dots(RAMP["gold"][1], [(round(q + d * 9 + 8 * math.cos(a / 6)), round(y + 8 * math.sin(a / 6))) for a in range(38)])
        s.dots(RAMP["gold"][1], [(q - 1, y - 1), (q, y - 1), (q + 1, y - 1)])
    if wear == "tie":
        s.part("red", poly([(q - 2, 55 - hop), (q + 3, 55 - hop), (q + 4, 66 - hop), (q, 70 - hop), (q - 3, 66 - hop)]), 2)
    if name == "woolly":
        s.part("red", both(box(m - 12, 53 - hop, m + 13, 58 - hop)), 2)
    return s, (m, g)


def thing(name):  # what they hold, the handle is in the middle
    s = Art(48, 48)
    m = 24
    if name == "can":
        s.part("s_cyan", both(box(14, 18, 32, 34)), 4)
        s.part("s_cyan", poly([(31, 28), (43, 15), (46, 18), (32, 34)]), 2)
        s.dots(RAMP["s_cyan"][0], [(round(20 + 9 * math.cos(a)), round(18 - 8 * math.sin(a)) + k) for a in np.linspace(0, 3.14, 40) for k in (0, 1)])
    elif name == "rod":
        s.dots(RAMP["wood"][0], [(10 + i, 38 - i + k) for i in range(32) for k in range(3)])
        s.dots(RAMP["wood"][2], [(10 + i, 39 - i) for i in range(32)])
        s.part("red", ell(15, 32, 3.5, 3.5), 2)
    elif name == "book":
        s.part("red", box(9, 16, 39, 34), 2)
        for d in (-1, 1):
            s.part("s_white", poly([(m, 17), (m + d * 13, 14), (m + d * 13, 30), (m, 33)]), 2)
        s.dots((150, 140, 170), [(m + d * (3 + i), 20 + j * 3) for d in (-1, 1) for j in range(4) for i in range(8)])
    elif name == "broom":
        s.part("wood", poly([(22, 2), (26, 2), (26, 32), (22, 32)]), 2)
        s.part("f_wheat", poly([(17, 31), (31, 31), (35, 46), (13, 46)]), 4)
        s.part("red", box(17, 30, 31, 33), 1)
    elif name == "bag":
        s.part("s_pink", box(12, 18, 36, 42), 4)
        s.part("s_white", star(m, 30, 7), 2)
        s.dots(RAMP["s_pink"][0], [(round(m + 7 * math.cos(a)), round(18 - 9 * math.sin(a)) + k) for a in np.linspace(0, 3.14, 30) for k in (0, 1)])
    elif name == "guitar":
        s.part("wood", poly([(26, 20), (43, 4), (46, 8), (30, 24)]), 2)
        s.part("bun", both(ell(16, 31, 11, 11), ell(26, 24, 8, 8)), 5)
        s.part("dark", ell(20, 28, 3.6, 3.6), 1, False)
    elif name == "camera":
        s.part("dark", both(box(9, 16, 39, 36), box(16, 11, 28, 17)), 4)
        s.part("s_cyan", ell(m, 26, 8, 8), 3)
        s.part("s_white", ell(21, 23, 2, 2), 1, False)
        s.part("s_banana", box(32, 18, 37, 22), 1)
    elif name == "ice":
        s.part("bun", poly([(16, 26), (32, 26), (24, 46)]), 3)
        s.part("s_pink", ell(m, 20, 10, 9), 4)
        s.part("s_mint", ell(m, 10, 7.5, 7), 3)
        s.part("red", ell(m, 3, 3, 3), 1)
    elif name == "bread":
        s.part("bun", both(ell(16, 26, 9, 8), ell(24, 24, 10, 9), ell(32, 26, 9, 8)), 5)
        s.dots(RAMP["bun"][0], [(16 + k * 7 + i, 20 + i) for k in range(3) for i in range(5)])
    elif name == "balloon":
        s.dots((120, 100, 140), [(m + round(2 * math.sin(i / 4)), 28 + i) for i in range(20)])
        s.part("red", both(ell(m, 14, 12, 14), poly([(20, 30), (28, 30), (24, 25)])), 5)
        s.dots(WHITE, [(19 + i, 7 + j) for i in range(2) for j in range(4)])
    elif name == "brush":
        s.part("wood", poly([(10, 36), (13, 39), (32, 18), (29, 15)]), 2)
        s.part("s_cyan", ell(34, 13, 5, 6), 2)
    elif name == "phone":
        s.part("dark", box(16, 10, 32, 38), 3)
        s.part("s_cyan", box(18, 13, 30, 34), 2, False)
        s.part("s_white", ell(22, 18, 2, 2), 1, False)
    elif name == "letter":
        s.part("s_white", box(9, 15, 39, 35), 2)
        s.dots(RAMP["red"][1], [(9 + i, 15 + i * 11 // 15 + k) for i in range(16) for k in (0, 1)] + [(39 - i, 15 + i * 11 // 15 + k) for i in range(16) for k in (0, 1)])
        s.part("red", ell(m, 26, 3.6, 3.6), 1)
    elif name == "crate":
        s.part("f_kraft", box(5, 10, 43, 44), 5)
        s.part("bun", both(box(5, 10, 43, 15), box(5, 39, 43, 44), box(5, 10, 10, 44), box(38, 10, 43, 44)), 2)
        s.part("s_white", star(m, 27, 8), 2)
    elif name == "crategold":
        s.part("au", box(5, 10, 43, 44), 5)
        s.part("au_pale", both(box(5, 10, 43, 15), box(5, 39, 43, 44), box(5, 10, 10, 44), box(38, 10, 43, 44)), 2)
        s.part("s_white", star(m, 27, 9), 2)
    elif name == "helmet":
        s.part("s_banana", both(ell(24, 26, 19, 16), box(5, 26, 43, 32)), 5)
        s.part("s_banana", box(3, 29, 47, 34), 2)
        s.part("s_white", box(20, 9, 28, 29), 2)
    elif name == "duck":
        s.part("duckc", both(ell(20, 30, 14, 10), ell(32, 19, 8, 8)), 5)
        s.part("bill", ell(41, 21, 4, 2.6), 1)
        s.dots(OUT, [(34, 17), (35, 17), (34, 18), (35, 18)])
    elif name == "bird":
        s.part("s_cyan", both(ell(22, 28, 11, 9), poly([(4, 22), (14, 24), (13, 31)])), 4)
        s.part("s_white", ell(25, 32, 7, 5), 2, False)
        s.part("bill", poly([(32, 25), (39, 28), (32, 30)]), 1)
        s.dots(OUT, [(28, 25), (29, 25), (28, 26), (29, 26), (20, 38), (20, 39), (25, 38), (25, 39)])
    elif name == "kit":  # a case for the labs
        s.part("l_white", box(4, 14, 44, 42), 5)
        s.part("l_blue", both(box(4, 25, 44, 30)), 1)
        s.part("l_teal", both(box(21, 18, 27, 38), box(14, 25, 34, 31)), 2)
        s.part("l_blue", both(box(16, 8, 32, 11), box(16, 8, 19, 15), box(29, 8, 32, 15)), 1)
    return s, (m, m)


THINGS = ("can", "rod", "book", "broom", "bag", "guitar", "camera", "ice", "bread", "balloon", "brush", "phone", "letter", "crate", "crategold", "helmet", "duck", "bird", "kit")


# ---------- what the factories make, 48 x 48 ----------
def good(kind):
    s = Art(48, 48)
    m = 24
    if kind == "bottle":
        for x, c, t in ((14, "s_pink", 18), (34, "s_mint", 18), (24, "s_cyan", 10)):
            s.part("s_white", box(x - 3, t - 4, x + 3, t + 4), 1)
            s.part(c, both(ell(x, t + 9, 8, 6), box(x - 8, t + 9, x + 8, 44)), 4)
            s.part("s_white", box(x - 6, t + 16, x + 6, t + 25), 1)
    elif kind == "chip":
        for i in range(4):
            s.part("gold", both(box(12 + i * 7, 3, 15 + i * 7, 45), box(3, 12 + i * 7, 45, 15 + i * 7)), 1)
        s.part("x_teal", box(8, 8, 40, 40), 5)
        s.part("dark", box(14, 14, 34, 34), 3)
        s.dots((150, 255, 236), [(20, 21), (21, 21), (20, 22), (21, 22), (28, 21), (29, 21), (28, 22), (29, 22)] + [(21 + i, 27 + (0 < i < 7)) for i in range(8)])
    elif kind == "gear":
        s.part("s_banana", star(m, m, 22, 16, 9), 5)
        s.part("bill", ell(m, m, 11, 11), 3)
        s.part("dark", ell(m, m, 5, 5), 2)
    elif kind == "jelly":
        s.part("s_white", ell(m, 41, 21, 4.5), 2)
        s.part("s_pink", both(ell(m, 18, 13, 11), poly([(11, 18), (37, 18), (42, 40), (6, 40)])), 7)
        s.dots(WHITE, [(15 + i // 3, 13 + i) for i in range(16)] + [(16 + i // 3, 13 + i) for i in range(16)])
        face(s, m, 28, 7, 4)
    elif kind == "lens":
        s.part("wood", poly([(28, 32), (34, 27), (46, 41), (40, 46)]), 3)
        s.part("gold", ell(20, 19, 17, 17), 4)
        s.part("x_glass", ell(20, 19, 12.5, 12.5), 4)
        s.dots(WHITE, [(13 + i + b, 20 - i) for i in range(8) for b in (0, 1, 2)])
    else:
        s.part("s_banana", star(m, m, 23, 16, 12), 4)
        s.part("x_glass", ell(m, m, 14, 14), 5)
        s.dots(WHITE, [(15 + i + b, 27 - i) for i in range(12) for b in (0, 1, 2)] + [(22 + i, 31 - i) for i in range(8)])
    return s, (m, m)


# ---------- the factories, 264 x 250, the door at the bottom ----------
LOOK = {"bottle": ("s_white", "l_teal", "s_pink"), "chip": ("l_blue", "x_navy", "gold"), "gear": ("s_banana", "bill", "x_navy"), "jelly": ("s_pink", "s_lilac", "s_white"), "lens": ("s_lilac", "x_navy", "gold"), "mirror": ("x_sand", "bill", "s_cyan")}


def works(kind):
    wall, trim, extra = LOOK[kind]
    s = Art(264, 262)
    G = 250
    for x, tall in ((40, 70), (66, 92)):  # chimneys, the game adds the puffs
        s.part("brickred", box(x - 9, tall, x + 9, 170), 4)
        s.part("s_white", box(x - 12, tall - 6, x + 12, tall + 3), 2)
        s.part("s_white", box(x - 9, tall + 16, x + 9, tall + 22), 1)
    # the thing on the roof tells what is made here
    if kind == "bottle":
        for x, c, tall in ((116, "s_pink", 40), (150, "s_cyan", 26), (186, "s_mint", 46)):
            s.part("wood", box(x - 7, tall - 14, x + 7, tall + 4), 2)
            s.part("s_white", box(x - 9, tall, x + 9, tall + 18), 2)
            s.part(c, both(ell(x, tall + 34, 19, 18), box(x - 19, tall + 34, x + 19, 142)), 7)
            s.dots(WHITE, [(x - 13 + b, tall + 30 + i) for i in range(26) for b in (0, 1, 2)])
            face(s, x, tall + 56, 8, 5)
    elif kind == "chip":
        for i in range(5):
            s.part("gold", box(116 + i * 17, 26, 123 + i * 17, 40), 2)
            s.part("gold", both(box(98, 48 + i * 16, 114, 54 + i * 16), box(204, 48 + i * 16, 220, 54 + i * 16)), 2)
        s.part("x_teal", box(110, 38, 208, 138), 8)
        s.part("dark", box(124, 52, 194, 124), 5)
        for d in (-1, 1):
            s.part("s_cyan", ell(159 + d * 16, 80, 8, 10), 2, False)
            s.part("s_white", ell(159 + d * 16 - 2, 76, 3, 3), 1, False)
            s.part("s_pink", ell(159 + d * 26, 94, 5, 3), 1, False)
        s.dots((150, 250, 255), [(159 + i, 98 + (3 if abs(i) < 5 else 1 if abs(i) < 9 else 0) + j) for i in range(-11, 12) for j in (0, 1, 2)])
    elif kind == "gear":
        s.part("x_navy", star(198, 98, 38, 28, 8), 5)
        s.part("s_white", ell(198, 98, 13, 13), 3)
        s.part("gold", star(136, 78, 58, 44, 10), 8)
        s.part("s_white", ell(136, 78, 34, 34), 5)
        face(s, 136, 74, 13, 9)
    elif kind == "jelly":
        s.part("s_white", ell(158, 138, 76, 12), 3)
        s.part("berry", both(ell(158, 60, 40, 34), poly([(118, 58), (198, 58), (220, 134), (96, 134)])), 12)
        s.part("s_banana", both(poly([(121, 44), (195, 44), (201, 62), (186, 78), (172, 62), (158, 82), (144, 62), (130, 78), (115, 62)])), 4)
        s.part("red", ell(158, 22, 10, 10), 4)
        s.dots(WHITE, [(116 + b - i // 6, 80 + i) for i in range(36) for b in range(4)])
        face(s, 158, 100, 18, 9)
    elif kind == "lens":
        s.part("dark", both(box(146, 104, 172, 142), box(122, 130, 196, 142)), 4)
        s.part("gold", poly([(112, 74), (128, 54), (206, 100), (194, 122)]), 6)
        s.part("s_white", poly([(122, 66), (130, 56), (150, 68), (142, 80)]), 2)
        s.part("x_navy", poly([(196, 88), (222, 102), (206, 130), (182, 116)]), 4)
        s.part("gold", ell(110, 58, 34, 34), 5)
        s.part("x_glass", ell(110, 58, 26, 26), 7)
        face(s, 110, 56, 10, 7)
        s.dots(WHITE, [(94 + i + b, 52 - i) for i in range(12) for b in (0, 1, 2)])
    else:
        s.part("s_banana", star(158, 78, 66, 44, 14), 6)
        s.part("bill", ell(158, 78, 44, 44), 4)
        s.part("x_glass", ell(158, 78, 38, 38), 8)
        s.dots(WHITE, [(132 + i + b, 82 - i) for i in range(28) for b in (0, 1, 2, 3)])
        face(s, 160, 80, 14, 9)
        s.part("s_white", both(box(140, 122, 176, 142)), 3)
    # the hall
    s.part(wall, box(20, 140, 244, G - 6), 10)
    s.part(trim, box(12, 132, 252, 146), 4)
    s.dots(WHITE, [(x, 135) for x in range(18, 248)])
    s.part(trim, box(16, G - 14, 248, G - 2), 4)
    for x in (42, 82):  # windows
        s.part("s_white", box(x - 16, 160, x + 16, 196), 2)
        s.part("x_glass", box(x - 13, 163, x + 13, 193), 4)
        s.dots(WHITE, [(x - 9 + i + b, 186 - i) for i in range(14) for b in (0, 1)])
        s.dots(RAMP["s_white"][1], [(x, q) for q in range(163, 194)] + [(q, 178) for q in range(x - 13, x + 14)])
    entry(s, 128, G - 4, trim)
    s.part("dark", box(164, 176, 236, G - 5), 4)  # the loading door
    s.part("s_grave", box(168, 176, 232, 196), 3)
    s.dots(RAMP["s_grave"][0], [(x, q) for q in (182, 188, 194) for x in range(169, 232)])
    for i in range(9):  # an awning
        s.part(extra if i % 2 else "s_white", both(box(158 + i * 9, 160, 167 + i * 9, 174), ell(162.5 + i * 9, 174, 4.5, 4)), 2)
    return s, (132, 248)


def site(kind):  # nothing here yet: a sandy lot with a sign, planks and a tiny crane
    s = Art(264, 170)
    s.part("sand", ell(132, 132, 120, 32), 6)
    s.part("wood", both(box(36, 112, 104, 118), box(42, 104, 98, 111), box(50, 97, 92, 103)), 2)
    s.part("brickred", both(*[box(176 + i * 15 + (j % 2) * 7, 128 - j * 9, 189 + i * 15 + (j % 2) * 7, 136 - j * 9) for j in range(3) for i in range(3 - j // 2)]), 2)
    s.part("s_banana", both(box(150, 22, 158, 130), box(108, 24, 214, 32)), 3)
    s.dots(RAMP["wood"][0], [(120, q) for q in range(32, 66)] + [(121, q) for q in range(32, 66)])
    s.part("s_grave", box(112, 66, 130, 76), 2)
    s.part("s_grave", box(196, 32, 212, 44), 3)
    s.part("wood", both(box(66, 78, 72, 150), box(118, 78, 124, 150)), 2)
    s.part("s_white", box(52, 70, 138, 118), 3)
    return s, (132, 150)


def jobcentre():  # where the townspeople look for work
    s = Art(230, 216)
    s.part("x_cream", box(24, 92, 206, 202), 8)
    s.part("x_coral", poly([(10, 98), (36, 52), (194, 52), (220, 98)]), 8)
    s.dots(RAMP["x_coral"][0], [(x, y) for y in range(58, 96, 9) for x in range(32 - (y - 52) // 2, 200 + (y - 52) // 2)])
    s.part("s_white", ell(115, 56, 40, 38), 5)  # a clock with a smile
    s.part("x_navy", ell(115, 56, 33, 31), 3)
    s.part("s_white", ell(115, 56, 29, 27), 3, False)
    face(s, 115, 55, 11, 7)
    for x in (56, 174):
        s.part("s_white", box(x - 20, 118, x + 20, 160), 2)
        s.part("x_glass", box(x - 17, 121, x + 17, 157), 5)
        s.dots(WHITE, [(x - 11 + i + b, 150 - i) for i in range(18) for b in (0, 1)])
        s.part("wood", box(x - 22, 160, x + 22, 170), 2)
        s.part("leaf", both(*[ell(x + d, 158, 6, 5) for d in (-14, -5, 5, 14)]), 2)
        s.part("s_pink", both(*[ell(x + d, 154, 3, 3) for d in (-10, 1, 11)]), 1)
    entry(s, 115, 202, "x_teal")
    s.part("stone", box(14, 201, 216, 209), 3)
    return s, (115, 206)


def ordertruck():  # takes big orders away
    s = Art(230, 150)
    s.part("s_white", box(10, 22, 146, 112), 8)
    s.part("s_pink", both(box(10, 84, 146, 96)), 2)
    s.part("f_kraft", box(52, 38, 104, 78), 4)
    s.part("bun", both(box(52, 38, 104, 44), box(75, 38, 81, 78)), 2)
    s.part("x_teal", both(poly([(148, 48), (190, 48), (212, 78), (212, 112), (148, 112)])), 7)
    s.part("x_glass", poly([(158, 56), (186, 56), (202, 78), (158, 78)]), 4)
    face(s, 188, 92, 8, 5)
    s.part("dark", box(6, 110, 216, 118), 3)
    for x in (44, 112, 184):
        s.part("dark", ell(x, 122, 18, 18), 5)
        s.part("s_grave", ell(x, 122, 9, 9), 3)
    return s, (112, 138)


def breakbar():  # snacks for the workers
    s = Art(200, 170)
    s.part("wood", both(box(24, 48, 31, 156), box(169, 48, 176, 156)), 3)
    s.part("s_mint", box(18, 98, 182, 156), 8)
    s.part("s_white", box(12, 92, 188, 102), 3)
    for i in range(10):
        s.part("s_banana" if i % 2 else "s_white", both(box(10 + i * 18, 24, 28 + i * 18, 48), ell(19 + i * 18, 48, 9, 8)), 3)
    s.part("s_white", ell(66, 90, 26, 5), 2)  # a pizza
    s.part("bun", ell(66, 85, 24, 8), 3)
    s.part("chedd", ell(66, 83, 19, 5.6), 2, False)
    s.part("red", both(ell(58, 82, 3, 2), ell(68, 85, 3, 2), ell(76, 82, 3, 2)), 1, False)
    for x, c in ((118, "s_pink"), (136, "s_cyan"), (154, "s_banana")):
        s.part(c, poly([(x - 7, 70), (x + 7, 70), (x + 5, 92), (x - 5, 92)]), 3)
        s.part("red", box(x, 60, x + 2, 71), 1)
    face(s, 100, 126, 20, 9)
    s.part("stone", box(10, 155, 190, 162), 2)
    return s, (100, 160)


def bosshut():  # the manager's hut, with a big golden clipboard
    s = Art(170, 200)
    s.part("s_lilac", box(24, 92, 146, 188), 8)
    s.part("x_navy", poly([(12, 98), (85, 46), (158, 98)]), 7)
    s.part("gold", box(56, 10, 114, 82), 6)
    s.part("s_white", box(63, 22, 107, 76), 3)
    s.part("dark", box(74, 5, 96, 17), 2)
    for i in range(4):
        s.part(("s_lime", "s_lime", "s_lime", "s_pink")[i], box(67, 29 + i * 11, 74, 36 + i * 11), 1)
        s.dots(RAMP["x_navy"][1], [(79 + q, 32 + i * 11 + k) for q in range(23) for k in (0, 1)])
    entry(s, 60, 188, "x_teal")
    s.part("s_white", box(92, 116, 134, 154), 2)
    s.part("x_glass", box(95, 119, 131, 151), 4)
    s.dots(WHITE, [(100 + i + b, 144 - i) for i in range(18) for b in (0, 1)])
    s.part("stone", box(16, 187, 154, 194), 3)
    return s, (85, 192)


def picnic():
    s = Art(120, 72)
    s.part("wood", both(box(26, 34, 32, 66), box(88, 34, 94, 66)), 2)
    s.part("wood", both(box(4, 46, 116, 53)), 3)
    s.part("bun", poly([(16, 24), (104, 24), (110, 36), (10, 36)]), 4)
    s.part("red", poly([(44, 24), (76, 24), (80, 36), (40, 36)]), 2)
    s.part("s_white", both(box(84, 14, 92, 27)), 2)
    s.part("s_cyan", box(26, 15, 33, 28), 2)
    return s, (60, 66)


def loose():
    import os
    os.makedirs("folk", exist_ok=True)
    for name in FOLK:
        for f in "012":
            folk(name + f)[0].finish().save(f"folk/{name}{f}.png")
    for name in THINGS:
        thing(name)[0].finish().save(f"folk/i_{name}.png")
    for kind in KINDS:
        good(kind)[0].finish().save(f"folk/g_{kind}.png")


def ground(theme, turf, details):
    xmas = theme == "xmas"
    w, h = FW, FH
    rng = np.random.default_rng(911)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    noise = lambda size: (lambda n: n / np.abs(n).max())(nd.gaussian_filter(rng.standard_normal((h, w)), size))
    fine, wide = noise(5), noise(26)
    px = turf(wide, fine, xmas).copy()
    slab = lambda cx, cy, a, b, r=26: np.hypot(np.maximum(np.abs(x - cx) - a + r, 0), np.maximum(np.abs(y - cy) - b + r, 0)) - r
    d = np.minimum.reduce([slab(w / 2, 512, w / 2 - 70, 104), slab(w / 2, 916, w / 2 - 60, 62), np.maximum(np.abs(y - 560) - 44, np.minimum(x - 200, w - 200 - x)), *[slab(vx, 700, 46, 260) for vx in (205, 655, 1105, 1555)]]) + fine * 1.4
    lots = np.minimum.reduce([slab(cx, cy - 74, 158, 112) for cx in LOTS for cy in ROWS]) + fine * 1.2
    px[d < 9] = (150, 122, 104)
    px[d < 6] = (255, 236, 204)
    on = d < 1
    row = np.floor(y / 26)
    q = (x + (row % 2) * 26) % 52
    px[on] = (246, 214, 170)
    px[on & (((x + (row % 2) * 26) // 52 + row * 3) % 7 == 0)] = (252, 226, 188)
    px[on & (((x + (row % 2) * 26) // 52 + row * 5) % 11 == 0)] = (236, 198, 156)
    px[on & ((y % 26 < 1.3) | (q < 1.3))] = (218, 178, 138)
    px[lots < 8] = (120, 128, 160)
    px[lots < 5] = (214, 222, 240)
    yard = lots < 0
    px[yard] = (190, 200, 224)
    px[yard & ((x % 40 < 1.4) | (y % 40 < 1.4))] = (166, 178, 206)
    edge = (lots < 0) & (lots > -9)  # yellow and white stripes around the yards
    px[edge] = np.where((((x + y) // 14) % 2 == 0)[..., None], (255, 214, 84), (250, 248, 255))[edge]
    belt = (np.abs(y - 566) < 15) & (x > 210) & (x < 1552)  # a flat belt along the main road, the game moves its arrows
    px[belt & (np.abs(y - 566) > 11)] = (84, 76, 120)
    px[belt & (np.abs(y - 566) <= 11)] = (122, 112, 164)
    details(px, (np.minimum(d, lots) > 12) & (y > 120), rng, xmas)
    Image.fromarray(px).quantize(110).save(f"world/{theme}/factory.png")


PLAIN = (jobcentre, ordertruck, breakbar, bosshut, picnic)
SPRITES = {**{f.__name__: (f, "") for f in PLAIN}, **{"works_" + k: (works, k) for k in KINDS}, "worksite": (site, "x")}
SNOWY = ("jobcentre", "bosshut", "breakbar", *("works_" + k for k in KINDS))


def layout():
    trees = [["tree", x + (x * 7) % 17, 112 + (x * 3) % 15, 20, 10, ""] for x in range(34, FW, 78)] + [["tree", x, y, 20, 10, ""] for x, y in ((40, 720), (60, 800), (1716, 700), (1700, 420), (1722, 800), (36, 400), (1630, 730))]
    trees += [["tree", x, FH - 4, 20, 10, ""] for x in range(60, FW, 150)]
    lots = [[x, y] for y in ROWS for x in LOTS]
    lamps = [["lamp_post", x, 452, 14, 8, ""] for x in (240, 655, 1105, 1530)] + [["lamp_post", x, 700, 14, 8, ""] for x in (250, 610, 1150, 1510)]
    return {"factory": {"w": FW, "h": FH, "title": "Factory park", "solid": [[0, 0, FW, 126], *[[x - 124, y - 66, 248, 64] for x, y in lots]], "lots": lots, "makes": list(KINDS),
                        "props": [["jobcentre", 120, 402, 190, 44, "jobcentre"], ["ordertruck", 1640, 470, 200, 26, "ordertruck"], ["breakbar", 120, 850, 170, 24, "breakbar"], ["bosshut", 1640, 850, 134, 34, "bosshut"],
                                  ["picnic", 90, 930, 96, 18, ""], ["bench", 1650, 930, 66, 10, "bench"], ["bench", 880, 640, 66, 10, "bench"], *lamps, *trees],
                        "exits": [{"area": [0, 516, 26, 90], "dir": [-1, 0], "to": "research", "at": [880, 850], "label": "Research park"}, {"area": [FW - 26, 516, 26, 90], "dir": [1, 0], "to": "base", "at": [70, 566], "label": "Fort Paw"}]}}


if __name__ == "__main__":  # a sheet with everything, to look at
    import sys
    import draw_world
    Art = draw_world.Art
    sheet = Image.new("RGBA", (1560, 1100), (120, 170, 140, 255))
    a = b = tall = 0
    for f, arg in [*[(folk, n + k) for n in FOLK for k in "02"], *[(thing, n) for n in THINGS], *[(good, k) for k in KINDS], *SPRITES.values()]:
        im = (f(arg) if arg else f())[0].finish()
        im = im.crop(im.getbbox())
        if a + im.width > 1560:
            a, b, tall = 0, b + tall + 6, 0
        sheet.alpha_composite(im, (a, b))
        a += im.width + 6
        tall = max(tall, im.height)
    sheet.save(sys.argv[1])
