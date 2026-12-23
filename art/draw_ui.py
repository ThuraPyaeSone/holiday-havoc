"""Draws the interface: the pixel font, the logo, the icons and the frames.

Run it from this folder: python draw_ui.py
"""
import math
import os

import numpy as np
import scipy.ndimage as nd
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image

from draw_pip import OUT, RAMP, S, both, ell, poly
import draw_lunar
from draw_world import Art, box

os.makedirs("ui", exist_ok=True)

# ---------- the font ----------
# Every letter is drawn thin here and made bold below. Rows 1 to 7 are capitals, 8 and 9 hang under the line.
SHEET = """
A .###. #...# #...# ##### #...# #...# #...#
B ####. #...# #...# ####. #...# #...# ####.
C .###. #...# #.... #.... #.... #...# .###.
D ####. #...# #...# #...# #...# #...# ####.
E ##### #.... #.... ####. #.... #.... #####
F ##### #.... #.... ####. #.... #.... #....
G .#### #.... #.... #..## #...# #...# .###.
H #...# #...# #...# ##### #...# #...# #...#
I ### .#. .#. .#. .#. .#. ###
J ...## ....# ....# ....# ....# #...# .###.
K #...# #..#. #.#.. ##... #.#.. #..#. #...#
L #.... #.... #.... #.... #.... #.... #####
M #.....# ##...## #.#.#.# #..#..# #.....# #.....# #.....#
N #....# ##...# #.#..# #..#.# #...## #....# #....#
O .###. #...# #...# #...# #...# #...# .###.
P ####. #...# #...# ####. #.... #.... #....
Q .###. #...# #...# #...# #.#.# #..#. .##.#
R ####. #...# #...# ####. #.#.. #..#. #...#
S .#### #.... #.... .###. ....# ....# ####.
T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
U #...# #...# #...# #...# #...# #...# .###.
V #...# #...# #...# #...# .#.#. .#.#. ..#..
W #.....# #.....# #.....# #..#..# #.#.#.# ##...## #.....#
X #...# #...# .#.#. ..#.. .#.#. #...# #...#
Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
Z ##### ....# ...#. ..#.. .#... #.... #####
a .... .... .##. ...# .### #..# .###
b #... #... ###. #..# #..# #..# ###.
c .... .... .### #... #... #... .###
d ...# ...# .### #..# #..# #..# .###
e .... .... .##. #..# #### #... .###
f .## #.. ### #.. #.. #.. #..
g .... .... .### #..# #..# #..# .### ...# .##.
h #... #... ###. #..# #..# #..# #..#
i # . # # # # #
j .# .. .# .# .# .# .# .# #.
k #... #... #..# #.#. ##.. #.#. #..#
l #. #. #. #. #. #. .#
m ....... ....... ######. #..#..# #..#..# #..#..# #..#..#
n .... .... ###. #..# #..# #..# #..#
o .... .... .##. #..# #..# #..# .##.
p .... .... ###. #..# #..# #..# ###. #... #...
q .... .... .### #..# #..# #..# .### ...# ...#
r ... ... #.# ##. #.. #.. #..
s .... .... .### #... .##. ...# ###.
t #.. #.. ### #.. #.. #.. .##
u .... .... #..# #..# #..# #..# .###
v ..... ..... #...# #...# #...# .#.#. ..#..
w ....... ....... #.....# #..#..# #..#..# #..#..# .##.##.
x .... .... #..# #..# .##. #..# #..#
y .... .... #..# #..# #..# #..# .### ...# .##.
z .... .... #### ...# .##. #... ####
0 .###. #...# #..## #.#.# ##..# #...# .###.
1 .#. ##. .#. .#. .#. .#. ###
2 .###. #...# ....# ..##. .#... #.... #####
3 .###. #...# ....# ..##. ....# #...# .###.
4 #..#. #..#. #..#. ##### ...#. ...#. ...#.
5 ##### #.... ####. ....# ....# #...# .###.
6 .###. #.... #.... ####. #...# #...# .###.
7 ##### ....# ...#. ...#. ..#.. ..#.. ..#..
8 .###. #...# #...# .###. #...# #...# .###.
9 .###. #...# #...# .#### ....# ....# .###.
. . . . . . . #
, .. .. .. .. .. .. .# .# #.
: . . # . . # .
; .. .. .# .. .. .# .# #.
! # # # # # . #
? .###. #...# ....# ..##. ..#.. ..... ..#..
' # # # . . . .
" #.# #.# ... ... ... ... ...
- ... ... ... ### ... ... ...
_ ..... ..... ..... ..... ..... ..... ..... #####
+ ..... ..#.. ..#.. ##### ..#.. ..#.. .....
= .... .... #### .... #### .... ....
/ ....# ....# ...#. ..#.. .#... #.... #....
( .# #. #. #. #. #. .#
) #. .# .# .# .# .# #.
[ ## #. #. #. #. #. ##
] ## .# .# .# .# .# ##
< ...# ..#. .#.. #... .#.. ..#. ...#
> #... .#.. ..#. ...# ..#. .#.. #...
* ..... #.#.# .###. ##### .###. #.#.# .....
# ....... .#..#.. ####### .#..#.. ####### .#..#.. .......
% ##...# ##..#. ...#.. ..#... .#.... #..##. ...##.
& .##.. #..#. #..#. .##.. #.#.# #..#. .##.#
@ .#####. #.....# #.###.# #.#.#.# #.####. #...... .#####.
$ ..#.. .#### #.#.. .###. ..#.# ####. ..#..
\u00d7 ..... ..... #...# .#.#. ..#.. .#.#. #...#
\u2026 ........ ........ ........ ........ ........ ........ #..#..#.
\u25b8 #... ##.. ###. #### ###. ##.. #...
\u25c2 ...# ..## .### #### .### ..## ...#
"""
GLYPHS = {}
for row in SHEET.strip().split("\n"):
    key, *rows = row.split(" ")
    bits = np.array([[ch == "#" for ch in r] for r in rows + ["." * len(rows[0])] * (9 - len(rows))])
    bold = np.zeros((9, bits.shape[1] + 1), bool)
    bold[:, :-1] |= bits
    bold[:, 1:] |= bits
    GLYPHS[key] = bold


def font():
    unit = 100  # one pixel; ten of them make the font size, so 20px text is perfectly sharp
    names = {ch: "u%04x" % ord(ch) for ch in GLYPHS}
    glyphs, widths = {}, {}
    for name, w in ((".notdef", 5), ("space", 4)):
        glyphs[name], widths[name] = TTGlyphPen(None).glyph(), (w * unit, 0)
    for ch, bits in GLYPHS.items():
        pen = TTGlyphPen(None)
        for r, line in enumerate(bits):
            c = 0
            while c < len(line):
                if line[c]:
                    end = c
                    while end < len(line) and line[end]:
                        end += 1
                    top, x0, x1 = (7 - r) * unit, c * unit, end * unit
                    for i, p in enumerate(((x0, top - unit), (x0, top), (x1, top), (x1, top - unit))):
                        (pen.lineTo if i else pen.moveTo)(p)
                    pen.closePath()
                    c = end
                c += 1
        glyphs[names[ch]], widths[names[ch]] = pen.glyph(), ((len(bits[0]) + 1) * unit, 0)
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap({32: "space", 160: "space", **{ord(ch): n for ch, n in names.items()}, 0x2019: names["'"], 0x2013: names["-"]})
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(widths)
    fb.setupHorizontalHeader(ascent=850, descent=-250)
    fb.setupNameTable({"familyName": "Havoc Pixel", "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=850, sTypoDescender=-250, usWinAscent=850, usWinDescent=250)
    fb.setupPost()
    fb.save("ui/havoc.ttf")


# ---------- the logo ----------
def word(s, letters, x, y, size, ramp, wave):
    """Fat round letters made from the font, each one a little up or down."""
    for i, ch in enumerate(letters):
        bits = GLYPHS[ch][:7]
        h, w = bits.shape[0] * size, bits.shape[1] * size
        big = np.kron(bits, np.ones((size * S, size * S)))
        big = nd.gaussian_filter(np.pad(big, 3 * S), size * S * 0.36) > 0.42
        up = round(math.sin(i * 1.3 + wave) * 3)

        def draw(d, big=big, x=x, up=up):
            d.bitmap(((x - 3) * S, (y + up - 3) * S), Image.fromarray((big * 255).astype(np.uint8)), fill=255)
        s.part(ramp, draw, 7)
        x += w + 1
    return x


def width(letters, size):
    return sum(GLYPHS[ch].shape[1] * size + 1 for ch in letters)


def logo(theme):
    W, H = 300, 142
    s = Art(W, H)
    if theme == "lunar":
        for x in (22, W - 22):
            s.dots(OUT, [(x + i, y) for y in range(4, 20) for i in range(2)])
            draw_lunar.lantern(s, x, 34, 14)
    word(s, "HOLIDAY", (W - width("HOLIDAY", 5)) // 2, 12, 5, "gold", 0)
    word(s, "HAVOC", (W - width("HAVOC", 8)) // 2, 60, 8, "red", 2)
    px = s.finish()
    a = np.array(px)
    solid = a[..., 3] > 0
    if theme == "xmas":  # snow lies on every top edge
        rng = np.random.default_rng(3)
        colour = solid & (a[..., :3].sum(-1) > 200)
        for x in range(W):
            for y in range(1, H):
                if solid[y, x] and not solid[y - 1, x]:
                    deep = 5 + int(2 * math.sin(x / 3.1) + rng.random() * 1.5)
                    for j in range(y + 1, min(H, y + deep)):
                        if colour[j, x] or j < y + 3:
                            a[j, x, :3] = (255, 255, 255) if j < y + deep - 2 else (206, 223, 242)
    # one thick outline and a drop shadow hold the words together
    fat = nd.binary_dilation(solid, iterations=3)
    low = np.roll(fat, 4, 0) | np.roll(fat, 2, 0)
    out = np.zeros_like(a)
    out[low] = (*RAMP["dark"][0], 255)
    out[fat] = (*OUT, 255)
    out[solid] = a[solid]
    Image.fromarray(out).save(f"ui/logo-{theme}.png")


# ---------- icons ----------
def eyes(s, y=13, xs=(9, 15)):
    s.dots(OUT, [(x + i, y + j - 2) for x in xs for i in range(2) for j in range(3)])


def face(s, ramp="gold"):
    s.part(ramp, ell(12.5, 12.5, 10, 10), 6)


def line(points, wide=2):
    def draw(d):
        d.line([(x * S, y * S) for x, y in points], fill=255, width=int(wide * S), joint="curve")
    return draw


def star(cx, cy, r, inner=0.45, n=5):
    return poly([(cx + math.sin(i * math.pi / n) * r * (1 if i % 2 == 0 else inner), cy - math.cos(i * math.pi / n) * r * (1 if i % 2 == 0 else inner)) for i in range(n * 2)])


def gear(cx, cy, r):
    return both(ell(cx, cy, r, r), *[ell(cx + math.cos(a) * r, cy + math.sin(a) * r, r * 0.3, r * 0.3) for a in np.arange(8) * math.pi / 4])


WHITE = (255, 255, 255)
HEART = both(ell(8, 9, 5, 5), ell(16, 9, 5, 5), poly([(3.4, 11), (20.6, 11), (12, 21)]))
ICONS = {
    "menu": lambda s: [s.part("cream", box(4, y, 21, y + 4), 2) for y in (4, 10, 16)],
    "map": lambda s: [s.part("cream", poly([(2, 5), (9, 3), (16, 6), (23, 3), (23, 19), (16, 22), (9, 19), (2, 21)]), 3), s.part("teal", both(ell(6, 9, 3, 4), ell(19, 15, 3, 4)), 2, False),
                      s.dots(RAMP["red"][2], [(11, 15), (12, 14), (13, 13), (14, 12), (15, 11), (16, 10), (17, 9), (16, 8), (18, 8), (16, 10), (18, 10)]), s.dots(RAMP["wood"][1], [(9, y) for y in range(5, 19, 2)] + [(16, y) for y in range(7, 21, 2)])],
    "talk": lambda s: [s.part("trim", both(ell(12.5, 10.5, 10, 8), poly([(6, 15), (5, 22), (13, 17)])), 4), s.dots(OUT, [(x + i, 10 + j) for x in (7, 12, 17) for i in range(2) for j in range(2)])],
    "goals": lambda s: [s.part("wood", box(4, 4, 21, 23), 4), s.part("cream", box(6, 7, 19, 21), 2, False), s.part("steel", box(9, 2, 16, 6), 2),
                        s.dots(RAMP["leaf"][1], [(8, 11), (9, 12), (10, 11), (11, 10), (8, 17), (9, 18), (10, 17), (11, 16)]), s.dots(RAMP["wood"][0], [(x, y) for x in range(13, 18) for y in (11, 17)])],
    "outfit": lambda s: [s.part("coat" if False else "berry", poly([(8, 3), (3, 7), (2, 13), (6, 14), (6, 22), (19, 22), (19, 14), (23, 13), (22, 7), (17, 3)]), 5), s.part("trim", ell(12.5, 3, 3.5, 2.5), 1), s.dots(RAMP["gold"][3], [(12, y) for y in (10, 14, 18)])],
    "build": lambda s: [s.part("wood", poly([(4, 20), (13, 9), (16, 12), (7, 23)]), 3), s.part("steel", poly([(9, 7), (14, 2), (18, 3), (23, 9), (20, 12), (17, 10), (15, 13)]), 4)],
    "drive": lambda s: [s.part("red", both(box(1, 11, 24, 18), ell(3, 14, 2, 4)), 5), s.part("red", poly([(6, 12), (9, 5), (17, 5), (20, 12)]), 3), s.part("glass", poly([(8, 11), (10, 7), (16, 7), (18, 11)]), 2, False), s.part("dark", both(ell(7, 19, 3.5, 3.5), ell(18, 19, 3.5, 3.5)), 2), s.dots(RAMP["trim"][3], [(7, 19), (18, 19)]), s.dots(RAMP["gold"][3], [(23, 13), (23, 14)])],
    "potion": lambda s: [s.part("glass", both(ell(12, 16, 8, 7), box(9, 4, 15, 12)), 3), s.part("berry", both(ell(12, 17, 6, 4.5)), 3, False), s.part("wood", box(8, 1, 16, 5), 2), s.dots((255, 255, 255), [(8, 12), (7, 13), (7, 14), (10, 16), (14, 18), (13, 15)])],
    "add": lambda s: s.part("leaf", both(box(9, 3, 15, 21), box(3, 9, 21, 15)), 4),
    "box": lambda s: [s.part("wood", box(3, 8, 21, 22), 5), s.part("wood", poly([(3, 8), (6, 3), (18, 3), (21, 8)]), 2), s.part("cream", box(10, 3, 14, 13), 2, False)],
    "done": lambda s: s.part("leaf", line([(4, 12), (10, 18), (20, 5)], 4.5), 3),
    "close": lambda s: [s.part("red", both(line([(5, 5), (19, 19)], 4.5), line([(19, 5), (5, 19)], 4.5)), 3)],
    "left": lambda s: s.part("gold", poly([(16, 3), (16, 21), (6, 12)]), 4),
    "right": lambda s: s.part("gold", poly([(8, 3), (8, 21), (18, 12)]), 4),
    "coin": lambda s: [s.part("gold", ell(12, 12, 10, 10), 6), s.part("gold", ell(12, 12, 6.5, 6.5), 1), s.dots(RAMP["gold"][3], [(12, y) for y in range(8, 17)] + [(11, y) for y in range(8, 17)])],
    "dice": lambda s: [s.part("trim", box(4, 4, 20, 20), 5), s.dots(RAMP["red"][1], [(x + i, y + j) for x, y in ((7, 7), (15, 7), (11, 11), (7, 15), (15, 15)) for i in range(2) for j in range(2)])],
    "again": lambda s: s.part("teal", both(line([(18, 6), (12, 4), (6, 7), (4, 13), (8, 19), (14, 20), (19, 16)], 3.5), poly([(14, 9), (22, 9), (21, 1)])), 3),
    # skills
    "pip1": lambda s: [s.part("red", poly([(5, 15), (15, 4), (21, 3), (20, 9), (9, 19)]), 5), s.part("gold", poly([(5, 15), (9, 19), (2, 22)]), 2), s.part("trim", ell(16, 8, 2.5, 2.5), 1), s.dots(RAMP["teal"][3], [(19, 15), (21, 18), (16, 19), (20, 21), (4, 6), (7, 3)])],
    "pip2": lambda s: [s.part("gold", poly([(3, 21), (8, 8), (16, 16)]), 5), s.part("berry", both(ell(12, 12, 6, 4.5)), 2), *[s.dots(RAMP[r][3], [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)]) for r, x, y in (("red", 16, 3), ("teal", 20, 8), ("gold", 12, 2), ("berry", 20, 14), ("leaf", 17, 8))]],
    "mochi1": lambda s: [s.part("cream", both(ell(12, 14, 10, 7), poly([(2, 15), (12, 4), (22, 15)])), 6), s.dots(RAMP["wood"][1], [(8, 10), (8, 11), (12, 8), (12, 9), (12, 10), (16, 10), (16, 11)])],
    "mochi2": lambda s: [s.part("trim", both(ell(7, 15, 5, 5), ell(13, 11, 7, 7), ell(18, 15, 5, 5), box(6, 14, 19, 20)), 6), s.dots(RAMP["red"][2], [(8, 23), (9, 22), (12, 23), (13, 22), (16, 23), (17, 22)])],
    "boulder1": lambda s: [s.part("steel", ell(14, 12, 9, 10), 6), s.part("gold", ell(14, 12, 3, 3), 2), s.part("trim", both(box(1, 6, 6, 8), box(0, 12, 5, 14), box(1, 18, 6, 20)), 1)],
    "boulder2": lambda s: [s.part("stone", both(ell(12, 8, 6, 6)), 4), s.part("gold", star(12, 18, 11, 0.5, 6), 2), s.dots(OUT, [(10, 7), (14, 7)])],
    "tock1": lambda s: [s.part("gold", gear(12, 12, 8), 5), s.part("dark", ell(12, 12, 3, 3), 1)],
    "tock2": lambda s: [s.part("glass", both(poly([(6, 5), (18, 5), (12, 13)]), poly([(12, 11), (18, 20), (6, 20)])), 3), s.part("gold", both(poly([(8, 20), (16, 20), (12, 16)]), poly([(9, 8), (15, 8), (12, 12)])), 1, False), s.part("wood", both(box(4, 2, 20, 5), box(4, 20, 20, 23)), 2)],
    "miso1": lambda s: [s.part("red", ell(11, 12, 9.5, 9.5), 6), s.dots(RAMP["red"][1], [(x, round(12 + k + (x - 11) * 0.5)) for k in (-6, -1, 4) for x in range(4, 19) if (x - 11) ** 2 + (k + (x - 11) * 0.5) ** 2 < 64]), s.part("red", line([(17, 19), (21, 21), (24, 18)], 2), 1)],
    "miso2": lambda s: [s.part("cream", both(ell(12, 16, 8, 7), *[ell(x, y, 3.2, 3.8) for x, y in ((4, 9), (9, 5), (15, 5), (20, 9))]), 4), s.part("berry", both(ell(12, 17, 4.6, 3.8), *[ell(x, y, 1.6, 2) for x, y in ((4, 9), (9, 5), (15, 5), (20, 9))]), 1, False)],
    "comet1": lambda s: [s.part("gold", both(poly([(12, 11), (24, 1), (17, 15)]), poly([(9, 8), (17, 0), (15, 12)])), 2), s.part("bill", poly([(3, 23), (6, 11), (13, 7), (18, 13), (13, 20)]), 4), s.part("leaf", both(line([(15, 9), (18, 6)], 2.5), line([(17, 11), (20, 9)], 2.5)), 1)],
    "comet2": lambda s: [s.part("gold", ell(11, 11, 9.5, 9.5), 5), s.part("navy", ell(15, 8, 7.5, 7.5), 3), s.part("trim", star(16, 17, 7, 0.45, 5), 2)],
    # battle modes
    "casual": lambda s: [s.part("steel", poly([(3, 3), (6, 3), (19, 17), (16, 19)]), 2), s.part("steel", poly([(21, 3), (18, 3), (5, 17), (8, 19)]), 2), s.part("wood", both(line([(17, 18), (21, 22)], 3.5), line([(7, 18), (3, 22)], 3.5)), 2), s.part("gold", both(line([(13, 20), (20, 14)], 2.5), line([(11, 20), (4, 14)], 2.5)), 1)],
    "score": lambda s: [s.part("gold", both(box(7, 3, 17, 10), ell(12, 10, 5, 5), box(11, 14, 13, 19)), 5), s.part("gold", both(line([(7, 5), (3, 6), (4, 10), (8, 11)], 2), line([(17, 5), (21, 6), (20, 10), (16, 11)], 2)), 1), s.part("wood", box(6, 18, 18, 22), 3)],
    "last": lambda s: [s.part("gold", poly([(3, 19), (2, 6), (8, 12), (12, 4), (16, 12), (22, 6), (21, 19)]), 5), s.part("red", ell(12, 15, 2.5, 2.5), 1), s.part("teal", both(ell(6, 16, 1.5, 1.5), ell(18, 16, 1.5, 1.5)), 1)],
    "duel": lambda s: [s.part("coat", ell(6.5, 10, 5, 5.5), 4), s.part("red", ell(17.5, 10, 5, 5.5), 4), s.part("coat", box(2, 16, 11, 22), 3), s.part("red", box(13, 16, 22, 22), 3), s.dots(OUT, [(7, 9), (9, 9), (15, 9), (17, 9)])],
    "team": lambda s: [s.part("navy", both(ell(5, 8, 3.5, 4), box(2, 12, 8, 21)), 3), s.part("navy", both(ell(10, 10, 3.5, 4), box(7, 14, 12, 23)), 3), s.part("red", both(ell(20, 8, 3.5, 4), box(17, 12, 23, 21)), 3), s.part("red", both(ell(15.5, 10, 3.5, 4), box(13, 14, 18, 23)), 3)],
    "boss": lambda s: [s.part("red", both(ell(4, 7, 3.5, 4.5), ell(20, 7, 3.5, 4.5)), 3), s.part("red", ell(12, 15, 9, 6.5), 5), s.part("gold", poly([(7, 9), (7, 3), (10, 6), (12, 2), (14, 6), (17, 3), (17, 9)]), 3), s.part("trim", both(ell(9, 13, 2, 2.5), ell(15, 13, 2, 2.5)), 1), s.dots(OUT, [(9, 13), (15, 13), (10, 18), (11, 17), (12, 17), (13, 17), (14, 18)])],
    "aim": lambda s: [s.part("red", ell(12.5, 12.5, 11, 11), 3), s.part("trim", ell(12.5, 12.5, 7.5, 7.5), 2, False), s.part("red", ell(12.5, 12.5, 4, 4), 2, False)],
    "run": lambda s: [s.part("teal", both(poly([(8, 5), (15, 5), (16, 12), (23, 15), (24, 20), (8, 20)])), 5), s.part("cream", box(7, 20, 24, 23), 2), s.part("gold", both(box(14, 11, 18, 12), box(17, 14, 21, 15)), 1, False), s.part("cream", both(box(1, 8, 5, 9), box(0, 13, 5, 14), box(2, 18, 5, 19)), 1)],
    # the backpack, and the fruits that grow on bushes
    "bag": lambda s: [s.part("wood", both(line([(8, 6), (9, 2)], 2.5), line([(17, 6), (16, 2)], 2.5), line([(9, 2), (16, 2)], 2.5)), 2), s.part("teal", both(ell(12.5, 9, 8.5, 6), box(4, 9, 21, 23)), 5), s.part("teal", both(box(1, 13, 5, 21), box(20, 13, 24, 21)), 2), s.part("wood", box(6, 13, 19, 21), 3), s.part("gold", box(11, 11, 14, 16), 2)],
    "fruit_zoom": lambda s: [s.part("trim", both(poly([(8, 13), (0, 6), (1, 12), (0, 17)]), poly([(17, 13), (25, 6), (24, 12), (25, 17)])), 3), s.part("navy", ell(12.5, 14.5, 8.5, 8.5), 5), s.part("leaf", star(12.5, 7, 5.5), 2), s.dots(WHITE, [(9, 12), (9, 13), (10, 11)])],
    "fruit_heart": lambda s: [s.part("red", both(ell(8.5, 12, 6.5, 6.5), ell(16.5, 12, 6.5, 6.5), poly([(2.5, 14), (22.5, 14), (12.5, 24)])), 6), s.part("wood", line([(12.5, 8), (14, 2)], 2), 1), s.part("leaf", ell(18, 4, 4, 2.2), 2), s.dots(WHITE, [(6, 10), (6, 11), (7, 9)])],
    "fruit_pepper": lambda s: [s.part("red", poly([(7, 6), (15, 5), (20, 10), (20, 17), (14, 23), (4, 24), (11, 19), (12, 14)]), 5), s.part("gold", poly([(4, 24), (9, 20.5), (11, 23.4)]), 1), s.part("leaf", both(poly([(5, 8), (8, 3), (16, 3), (17, 8), (11, 6)]), line([(12, 4), (14, 1)], 2)), 2)],
    "fruit_nut": lambda s: [s.part("wood", both(ell(12.5, 14, 8, 7), poly([(5, 15), (20, 15), (12.5, 25)])), 5), s.part("steel", both(ell(12.5, 9, 10, 5.5), box(11, 1, 14, 5)), 4), s.dots(OUT, [(7, 9), (11, 10), (15, 9), (19, 10), (9, 7), (13, 7), (17, 7)])],
    "fruit_lemon": lambda s: [s.part("gold", both(ell(12.5, 14, 8, 7), ell(4, 17, 3, 2.5), ell(21, 11, 3, 2.5)), 5), s.part("leaf", ell(17, 5, 5, 2.6), 2), s.dots(WHITE, [(9, 11), (8, 12), (10, 10)])],
    "fruit_peach": lambda s: [s.part("bill", ell(12.5, 14, 10.5, 9.8), 6), s.part("red", ell(8, 17, 4.5, 4), 2, False), s.part("leaf", both(ell(17, 4, 6, 2.8), ell(8, 4, 4, 2.2)), 2), s.dots((198, 92, 52), [(13, y) for y in range(7, 17)]), s.dots(WHITE, [(17, 10), (18, 11)])],
    # the zoo
    "camera": lambda s: [s.part("dark", both(box(2, 8, 23, 21), box(8, 5, 16, 9)), 4), s.part("steel", ell(12.5, 14.5, 6, 6), 3), s.part("glass", ell(12.5, 14.5, 4, 4), 3), s.part("gold", box(18, 10, 21, 12), 1, False), s.part("red", box(4, 5, 7, 8), 1)],
    "book": lambda s: [s.part("leaf", box(3, 3, 22, 23), 4), s.part("trim", box(6, 5, 20, 20), 2, False), s.part("wood", both(ell(13, 14, 4, 3.4), ell(8, 10.5, 1.6, 2), ell(11, 8, 1.6, 2), ell(15, 8, 1.6, 2), ell(18, 10.5, 1.6, 2)), 1, False), s.part("wood", box(3, 3, 6, 23), 2)],
    "saddle": lambda s: [s.part("red", poly([(3, 9), (22, 9), (24, 20), (15, 20), (13, 15), (10, 20), (1, 20)]), 4), s.part("wood", both(ell(12.5, 9, 9, 4), box(3, 3, 7, 10), box(19, 5, 22, 10)), 3), s.part("gold", both(ell(5, 18, 1.6, 1.6), ell(20, 18, 1.6, 1.6)), 1, False)],
    "melon": lambda s: [s.part("leaf", poly([(1, 8), (24, 8), (21, 17), (12.5, 22), (4, 17)]), 4), s.part("red", poly([(4, 8), (21, 8), (18, 15), (12.5, 18), (7, 15)]), 3), s.dots(OUT, [(8, 11), (12, 13), (17, 11), (10, 15), (14, 15)])],
    # rounds
    "pudding": lambda s: [s.part("trim", ell(12.5, 21, 11, 3), 2), s.part("gold", poly([(7, 7), (18, 7), (22, 20), (3, 20)]), 6), s.part("wood", both(ell(12.5, 7.5, 6.5, 3), box(8, 7, 10, 12), box(14, 7, 17, 11)), 2), s.part("red", ell(12.5, 4, 2.8, 2.8), 2), eyes(s, 15, (8, 15)), s.dots(OUT, [(11, 18), (12, 18), (13, 18)])],
    "coinrain": lambda s: [s.part("gold", ell(8, 17, 6, 6), 4), s.part("gold", ell(18, 10, 5, 5), 3), s.part("gold", ell(8, 5, 3.5, 3.5), 2), s.dots(RAMP["gold"][3], [(8, y) for y in range(15, 20)] + [(18, y) for y in range(8, 13)] + [(8, 4), (8, 5)])],
    "crown": lambda s: [s.part("gold", poly([(3, 20), (2, 7), (8, 12), (12, 3), (16, 12), (22, 7), (21, 20)]), 6), s.part("red", ell(12, 16, 2.5, 2.5), 1), s.part("teal", both(ell(6.5, 17, 1.6, 1.6), ell(17.5, 17, 1.6, 1.6)), 1), s.part("gold", both(ell(2.5, 6, 1.6, 1.6), ell(12, 3, 1.8, 1.8), ell(21.5, 6, 1.6, 1.6)), 1)],
    # quests
    "fish": lambda s: [s.part("teal", both(ell(10.5, 12, 8.5, 6), poly([(16, 12), (23, 5), (23, 19)])), 5), s.part("trim", ell(6, 10.5, 2, 2), 1), s.dots(OUT, [(6, 10)])],
    "bubbles": lambda s: [s.part("glass", ell(9, 14, 7, 7), 4), s.part("glass", ell(18, 7, 4.5, 4.5), 3), s.dots((255, 255, 255), [(6, 11), (7, 10), (16, 5)])],
    "forge": lambda s: (s.part("steel", poly([(2, 12), (22, 12), (22, 15), (16, 17), (15, 20), (18, 23), (6, 23), (9, 20), (8, 17), (3, 15)]), 3), s.part("gold", star(12, 6, 6), 2)),
    "perfect": lambda s: s.part("gold", star(12, 13, 11), 5),
    "night": lambda s: [s.part("gold", poly([(12 + math.cos(a) * 9.5, 12 + math.sin(a) * 9.5) for a in np.linspace(0.9, 5.4, 24)] + [(15 + math.cos(a) * 7, 10 + math.sin(a) * 7) for a in np.linspace(4.9, 1.2, 20)]), 4), s.dots(RAMP["cream"][3], [(18, 8), (17, 8), (19, 8), (18, 7), (18, 9), (21, 15)])],
    "ko": lambda s: [s.part("red", star(12, 12, 11.5, 0.62, 8), 3), s.part("gold", star(12, 12, 7, 0.6, 8), 2, False)],
    "mob": lambda s: [s.part("teal", both(ell(12, 13, 9, 9), box(3, 13, 21, 21)), 6), s.part("trim", both(ell(9, 12, 2.5, 3), ell(16, 12, 2.5, 3)), 1), s.dots(OUT, [(9, 12), (10, 12), (9, 13), (16, 12), (17, 12), (16, 13)])],
    "game": lambda s: [s.part("dark", both(ell(6, 14, 5, 6), ell(18, 14, 5, 6), box(5, 8, 19, 17)), 4), s.dots(RAMP["trim"][3], [(7, y) for y in range(10, 15)] + [(x, 12) for x in range(5, 10)]), s.dots(RAMP["red"][3], [(18, 10), (19, 10), (18, 11), (19, 11)]), s.dots(RAMP["gold"][3], [(15, 13), (16, 13), (15, 14), (16, 14)])],
    "eat": lambda s: [s.part("wood", poly([(2, 6), (22, 6), (12, 23)]), 3), s.part("gold", poly([(4, 8), (20, 8), (12, 21)]), 3, False), s.part("red", both(ell(9, 11, 2, 2), ell(15, 11, 2, 2), ell(12, 16, 2, 2)), 1, False)],
    "visit": lambda s: [s.part("cream", box(5, 11, 20, 22), 4), s.part("red", poly([(1, 12), (12.5, 2), (24, 12)]), 4), s.part("wood", box(10, 15, 15, 22), 2)],
    "decor": lambda s: [s.part("berry", box(4, 6, 21, 16), 5), s.part("berry", both(ell(4.5, 15, 3.5, 5), ell(20.5, 15, 3.5, 5), box(3, 15, 22, 20)), 3), s.part("wood", both(box(4, 20, 6, 23), box(19, 20, 21, 23)), 1)],
    "pat": lambda s: s.part("wood", both(ell(12, 16, 6.5, 5.5), ell(4.5, 11, 2.5, 3.5), ell(9, 5.5, 2.5, 3.5), ell(15, 5.5, 2.5, 3.5), ell(19.5, 11, 2.5, 3.5)), 3),
    "flag": lambda s: [s.part("wood", box(4, 2, 7, 24), 2), s.part("trim", box(7, 3, 22, 14), 3), s.dots(OUT, [(x, y) for x in range(8, 22) for y in range(4, 14) if (x // 3 + y // 3) % 2])],
    # emotes
    "e0": lambda s: [face(s), eyes(s, 10), s.part("dark", both(ell(12.5, 15, 5, 3.5)), 1), s.dots(RAMP["red"][2], [(11, 17), (12, 17), (13, 17), (14, 17)])],
    "e1": lambda s: [face(s), s.dots(OUT, [(6, 10), (7, 9), (8, 9), (9, 10), (15, 10), (16, 9), (17, 9), (18, 10)]), s.part("dark", ell(12.5, 15, 5.5, 4), 1), s.part("glass", both(ell(3, 13, 2.5, 3.5), ell(21.5, 13, 2.5, 3.5)), 2)],
    "e2": lambda s: [face(s), s.part("red", both(ell(7, 9, 2, 2), ell(10, 9, 2, 2), poly([(5, 10), (12, 10), (8.5, 14)]), ell(15, 9, 2, 2), ell(18, 9, 2, 2), poly([(13, 10), (20, 10), (16.5, 14)])), 2, False), s.dots(OUT, [(9, 16), (10, 17), (11, 18), (12, 18), (13, 18), (14, 18), (15, 17), (16, 16)])],
    "e3": lambda s: [face(s, "coat"), s.dots(OUT, [(6, 9), (7, 10), (8, 10), (9, 9), (15, 9), (16, 10), (17, 10), (18, 9)]), s.part("glass", both(box(6, 12, 10, 22), box(15, 12, 19, 22)), 2, False), s.part("dark", ell(12.5, 16, 2.5, 2.5), 1)],
    "e4": lambda s: [face(s, "red"), eyes(s, 13), s.dots(OUT, [(6, 7), (7, 8), (8, 8), (9, 9), (10, 9), (18, 7), (17, 8), (16, 8), (15, 9), (14, 9), (9, 18), (10, 17), (11, 16), (12, 16), (13, 16), (14, 17), (15, 18)])],
    "e5": lambda s: [face(s, "glass"), s.part("trim", both(ell(8.5, 10, 3, 3.5), ell(16.5, 10, 3, 3.5)), 1), s.dots(OUT, [(8, 10), (9, 10), (16, 10), (17, 10)]), s.part("dark", ell(12.5, 17.5, 2.5, 3), 1)],
    "e6": lambda s: [s.part("skin", both(box(8, 11, 20, 22), poly([(8, 13), (12, 3), (15, 3), (15, 12)]), ell(19, 16, 3, 5)), 5), s.part("coat", box(2, 11, 8, 23), 3), s.dots(RAMP["skin"][0], [(x, y) for x in range(16, 21) for y in (14, 17, 20)])],
    "e7": lambda s: s.part("skin", both(ell(12, 16, 6.5, 6.5), *[line([(12 + dx * 0.5, 14), (12 + dx, y)], 3.6) for dx, y in ((-7, 6), (-2.5, 3), (2, 3), (6.5, 5))], line([(16, 17), (21, 12)], 3.8)), 4),
    "e8": lambda s: s.part("red", HEART, 6),
    "e9": lambda s: ICONS["pip2"](s),
    "e10": lambda s: ICONS["fish"](s),
    "e11": lambda s: ICONS["casual"](s),
}


def icons():
    for name, draw in ICONS.items():
        s = Art(26, 26)
        draw(s)
        s.finish().save(f"ui/{name}.png")


# ---------- treasure chests and what is inside: bigger pictures ----------
def bee(s, x, y):
    s.part("trim", both(ell(x - 2, y - 5, 3, 4), ell(x + 3, y - 5, 3, 4)), 2)
    s.part("gold", ell(x, y, 6.5, 4.8), 3)
    s.dots(OUT, [(x - 2, y + k) for k in range(-4, 5)] + [(x + 1, y + k) for k in range(-4, 5)] + [(x + 4, y - 1)])


def chest(ramp, open_):
    def draw(s):
        if open_:
            s.part(ramp, both(ell(23, 11, 19, 9), box(4, 10, 42, 16)), 6)
            s.part("dark", both(box(5, 14, 41, 22)), 2)
            s.part("gold", both(ell(14, 20, 6, 4), ell(24, 18, 7, 5), ell(33, 20, 6, 4)), 3)
        else:
            s.part(ramp, both(ell(23, 14, 19, 11), box(4, 13, 42, 21)), 7)
        s.part(ramp, box(4, 21, 42, 37), 5)
        s.part("gold", both(box(8, 21, 12, 37), box(34, 21, 38, 37), box(3, 19, 43, 23)), 2)
        if not open_:
            s.part("gold", both(box(8, 6, 12, 21), box(34, 6, 38, 21)), 2)
        s.part("steel", both(ell(23, 24, 4.5, 5)), 2)
        s.dots(OUT, [(22, 23), (23, 23), (22, 24), (23, 24), (23, 25), (22, 25), (22, 26)])
    return draw


def crate(open_):
    def draw(s):
        if open_:
            for ramp, x, y in (("red", 13, 13), ("gold", 23, 10), ("berry", 33, 13), ("leaf", 18, 17), ("red", 28, 17)):
                s.part(ramp, ell(x, y, 5.5, 5.5), 4)
        s.part("wood", box(4, 15, 42, 37), 3)
        for y in (15, 22, 29):
            s.part("wood", box(4, y, 42, y + 6), 2)
        s.part("bamboo", both(box(5, 14, 10, 37), box(36, 14, 41, 37)), 2)
        if not open_:
            s.part("leaf", both(ell(17, 13, 8, 4), ell(28, 13, 8, 4)), 3)
            s.part("red", ell(23, 10, 6, 6), 4)
    return draw


def mystery(open_):
    def draw(s):
        if open_:
            s.part("berry", poly([(2, 12), (14, 3), (18, 9), (8, 20)]), 3)
            s.part("dark", box(6, 14, 40, 22), 2)
            s.part("gold", star(26, 11, 7), 3)
        else:
            s.part("berry", box(3, 8, 43, 17), 4)
        s.part("teal", box(5, 17, 41, 34), 5)
        s.part("dark", both(ell(12, 36, 5, 2.500), ell(34, 36, 5, 2.500)), 1)  # feet: it runs
        q = [(20, 21), (21, 20), (22, 20), (23, 20), (24, 20), (25, 21), (25, 22), (24, 23), (23, 24), (23, 25), (23, 28)]
        s.dots(RAMP["gold"][1], [(x + i, y) for x, y in q for i in (0, 1)])
        s.part("trim", both(ell(13, 24, 3.500, 3.500), ell(33, 24, 3.500, 3.500)), 1)
        s.dots(OUT, [(13, 24), (14, 24), (13, 25), (14, 25), (33, 24), (34, 24), (33, 25), (34, 25)])
    return draw


def pizza(s, x, y, r):
    s.part("wood", ell(x, y, r, r), 3)
    s.part("gold", ell(x, y, r - 2.500, r - 2.500), 3, False)
    s.part("red", both(*[ell(x + math.cos(a) * r * 0.5, y + math.sin(a) * r * 0.5, r * 0.2, r * 0.2) for a in (0.4, 1.7, 2.9, 4.1, 5.4)]), 1, False)
    s.dots(RAMP["leaf"][2], [(round(x + math.cos(a) * r * 0.25), round(y + math.sin(a) * r * 0.25)) for a in (1, 3, 5)])


def popped(s, x, y):
    s.part("cream", both(ell(x - 3, y, 3.500, 3.500), ell(x + 3, y - 1, 3.500, 3.500), ell(x, y - 3, 3.500, 3.200), ell(x, y + 2, 3.500, 3)), 3)
    s.dots(RAMP["gold"][1], [(x, y), (x + 1, y), (x, y + 1)])


def rainbow(s):
    s.part("steel", both(box(4, 15, 24, 24), ell(5, 19.5, 5, 6)), 4)
    for i, ramp in enumerate(("red", "gold", "leaf", "glass", "berry")):
        s.part(ramp, box(12 + i * 5, 11, 17 + i * 5, 26), 3)
    s.part("gold", star(43, 18.5, 9), 4)
    s.part("wood", poly([(12, 24), (18, 24), (16, 33), (10, 33)]), 3)


def voice(s, on):
    s.part("tube", both(box(3, 9, 8, 17), poly([(7, 9), (14, 3), (14, 23), (7, 17)])), 3)
    if on:
        for r in (4, 8):
            s.dots(RAMP["gold"][1], [(round(15 + r * math.cos(a / 12)) + i, round(13 + r * math.sin(a / 12))) for a in range(-11, 12) for i in (0, 1)])
    else:
        s.dots(RAMP["red"][1], [(17 + i + j, 9 + i) for i in range(8) for j in (0, 1)] + [(24 - i + j, 9 + i) for i in range(8) for j in (0, 1)])


BIG = {
    "voice": (26, 26, lambda s: voice(s, True)), "voice_off": (26, 26, lambda s: voice(s, False)),
    "chest": (46, 40, chest("wood", False)), "chest_open": (46, 40, chest("wood", True)),
    "chest_gold": (46, 40, chest("red", False)), "chest_gold_open": (46, 40, chest("red", True)),
    "crazy_duck": (52, 36, lambda s: [s.part("navy", both(box(4, 14, 34, 27), ell(5, 20.5, 5, 7)), 6), s.part("red", box(12, 13, 16, 28), 2), s.part("dark", poly([(12, 27), (20, 27), (17, 35), (10, 35)]), 3), s.part("steel", box(31, 10, 37, 31), 3), s.part("gold", both(ell(42, 15, 7.5, 7)), 5), s.part("bill", ell(48.5, 17, 3, 2), 2), s.dots(OUT, [(43, 12), (43, 13), (44, 12), (44, 13)])]),
    "crazy_trumpet": (52, 36, lambda s: [s.part("gold", both(box(3, 15, 34, 20), poly([(30, 14), (46, 3), (46, 32), (30, 21)])), 6), s.part("gold", both(line([(9, 19), (9, 27), (26, 27), (26, 19)], 3.4)), 2), s.part("red", both(box(13, 9, 16, 15), box(18, 9, 21, 15), box(23, 9, 26, 15)), 2), s.part("steel", box(0, 13, 4, 22), 2), s.part("dark", ell(46, 17.5, 3, 14), 2)]),
    "crazy_bees": (52, 36, lambda s: [s.part("gold", both(ell(17, 9, 9, 5), ell(17, 16, 14, 6), ell(17, 23, 12, 6)), 5), s.part("dark", ell(29, 17, 4, 4), 1), s.part("wood", both(box(6, 26, 28, 30), poly([(10, 29), (17, 29), (14, 35), (8, 35)])), 3), bee(s, 43, 10), bee(s, 42, 25)]),
    "crazy_fish": (52, 36, lambda s: [s.part("teal", both(ell(30, 17, 17, 11), poly([(16, 17), (3, 6), (7, 17), (3, 29)])), 8), s.part("bill", both(poly([(24, 8), (33, 1), (38, 8)]), poly([(24, 26), (31, 33), (36, 26)])), 3), s.part("cream", ell(39, 13, 4, 4), 2), s.dots(OUT, [(40, 12), (41, 12), (40, 13), (41, 13), (40, 14), (41, 14), (42, 21), (43, 21), (44, 20), (45, 20)]), s.part("wood", box(0, 15, 9, 20), 2)]),
    "crazy_rainbow": (52, 36, rainbow),
    "chest_crate": (46, 40, crate(False)), "chest_crate_open": (46, 40, crate(True)),
    "chest_mystery": (46, 40, mystery(False)), "chest_mystery_open": (46, 40, mystery(True)),
    "crazy_pizza": (52, 36, lambda s: [s.part("wood", box(4, 17, 24, 22), 2), pizza(s, 33, 18, 15)]),
    "crazy_bubbles": (52, 36, lambda s: [s.part("berry", box(3, 15, 27, 26), 5), s.part("gold", both(box(26, 13, 31, 28), box(8, 11, 16, 15)), 2), s.part("wood", poly([(9, 26), (17, 26), (14, 35), (7, 35)]), 3), s.part("glass", ell(41, 14, 8, 8), 5), s.part("glass", ell(36, 27, 4.500, 4.500), 3)]),
    "crazy_cactus": (52, 36, lambda s: [s.part("red", poly([(8, 25), (28, 25), (25, 35), (11, 35)]), 4), s.part("leaf", both(ell(18, 14, 7, 13), line([(18, 18), (30, 18), (31, 9)], 5), line([(18, 21), (6, 19), (6, 11)], 5)), 5), s.dots(RAMP["trim"][1], [(15, 6), (20, 9), (16, 13), (21, 16), (15, 20), (30, 12), (6, 14)]), s.part("berry", ell(18, 2.500, 3.500, 2.500), 2), s.part("leaf", poly([(38, 14), (51, 17), (38, 20)]), 2)]),
    "crazy_magnet": (52, 36, lambda s: [s.part("red", line([(36, 7), (18, 7), (10, 11), (7, 18), (10, 25), (18, 29), (36, 29)], 8), 5), s.part("steel", both(box(35, 3, 43, 11), box(35, 25, 43, 33)), 3), s.dots(RAMP["gold"][1], [(46, 14), (47, 15), (46, 16), (47, 17), (46, 18), (47, 19), (46, 20), (47, 21)])]),
    "crazy_popcorn": (52, 36, lambda s: [s.part("red", box(4, 12, 30, 27), 5), s.part("trim", both(box(9, 12, 13, 27), box(19, 12, 23, 27)), 2, False), s.part("steel", poly([(29, 14), (41, 9), (41, 30), (29, 25)]), 4), s.part("wood", poly([(9, 27), (17, 27), (14, 35), (7, 35)]), 3), popped(s, 11, 9), popped(s, 22, 8), popped(s, 46, 19)]),
    "shot_pizza": (30, 30, lambda s: pizza(s, 14.500, 14.500, 13)),
    "shot_popcorn": (18, 18, lambda s: popped(s, 9, 9)),
    "fizz": (30, 34, lambda s: [s.part("glass", both(box(9, 8, 21, 31), box(11, 3, 19, 9)), 5), s.part("berry", box(10, 14, 20, 30), 3, False), s.part("gold", box(11, 1, 19, 5), 2), s.part("trim", star(15, 21, 5), 1), s.part("red", ell(5, 7, 2, 2), 1), s.part("teal", ell(25, 10, 2, 2), 1), s.part("gold", ell(25, 3, 1.800, 1.800), 1)]),
    "prank": (34, 40, lambda s: [s.part("steel", both(*[line([(11, 38 - k * 5), (23, 35 - k * 5)], 2.500) for k in range(4)]), 1), s.part("skin", ell(17, 13, 9.500, 9), 5), s.part("red", both(ell(7, 8, 4.500, 5), ell(27, 8, 4.500, 5)), 3), s.part("red", ell(17, 14, 3, 3), 2), s.dots(OUT, [(13, 10), (13, 11), (21, 10), (21, 11), (12, 17), (13, 18), (14, 19), (15, 19), (16, 19), (17, 19), (18, 19), (19, 19), (20, 18), (21, 17)]), s.part("teal", poly([(12, 5), (17, -1), (22, 5)]), 2)]),
    "shot_duck": (30, 28, lambda s: [s.part("gold", both(ell(12, 19, 10.5, 7), poly([(1, 11), (8, 16), (3, 20)])), 5), s.part("gold", ell(19, 9, 7.5, 7), 5), s.part("bill", ell(26, 11, 3, 2), 2), s.part("gold", ell(11, 18, 5, 3.4), 2), s.dots(OUT, [(20, 6), (20, 7), (21, 6), (21, 7)])]),
    "shot_bees": (20, 18, lambda s: bee(s, 9, 11)),
}


def big():
    for name, (w, h, draw) in BIG.items():
        s = Art(w, h)
        draw(s)
        s.finish().save(f"ui/{name}.png")


# ---------- frames, stretched by the page ----------
def frame(name, edge, light, fill, low, size=16, foot=2):
    """A button or panel with pixel corners: outline, light top, and a darker foot it stands on."""
    y, x = np.mgrid[0:size, 0:size]
    cx, cy = np.minimum(x, size - 1 - x), np.minimum(y, size - 1 - y)
    a = np.zeros((size, size, 4), np.uint8)
    inside = cx + cy >= 2
    a[inside] = (*edge, 255)
    body = (cx >= 1) & (cy >= 1) & (cx + cy >= 3)
    a[body] = (*fill, 255)
    a[body & (y == 1)] = (*light, 255)
    a[body & (y >= size - 1 - foot)] = (*low, 255)
    Image.fromarray(a).save(f"ui/{name}.png")


def frames():
    plum = OUT
    frame("button", plum, (255, 255, 255), (255, 243, 220), (228, 194, 158))
    frame("gold", plum, (255, 244, 176), (255, 209, 92), (226, 146, 52))
    frame("teal", plum, (150, 236, 214), (76, 188, 170), (42, 128, 130))
    frame("panel", plum, (255, 255, 255), (255, 243, 220), (236, 208, 172))
    frame("well", (212, 172, 136), (222, 184, 148), (242, 220, 186), (247, 228, 198), foot=1)
    frame("dusk", plum, (104, 72, 138), (66, 42, 92), (50, 30, 74))


if __name__ == "__main__":
    font()
    logo("normal")
    logo("xmas")
    logo("lunar")
    icons()
    big()
    frames()
    names = list(ICONS)
    sheet = Image.new("RGBA", (12 * 84, 420 + math.ceil(len(names) / 12) * 84), (120, 180, 130, 255))
    for i, t in enumerate(("normal", "xmas")):
        im = Image.open(f"ui/logo-{t}.png")
        im = im.resize((im.width * 3 // 2, im.height * 3 // 2), 0)
        sheet.paste(im, (10 + i * 490, 10), im)
    from PIL import ImageDraw, ImageFont
    d = ImageDraw.Draw(sheet)
    f = ImageFont.truetype("ui/havoc.ttf", 30)
    for i, t in enumerate(("ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789", "abcdefghijklmnopqrstuvwxyz .,:;!?'\"-+=/()&%#@$", "Create a room  Play alone  Go to my home  2:30 \u00d7 3 \u25b8 \u25c2 \u2026")):
        d.text((10, 260 + i * 44), t, font=f, fill=(45, 27, 62))
    for i, n in enumerate(names):
        im = Image.open(f"ui/{n}.png").resize((78, 78), 0)
        sheet.paste(im, (i % 12 * 84, 410 + i // 12 * 84), im)
    import sys
    if len(sys.argv) > 1:
        sheet.convert("RGB").save(sys.argv[1])
