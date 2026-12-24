"""The actors of the funny shorts on the TV and in the cinema. All original.
Run: python draw_shorts.py [sheet.png] -> shorts/<name>.png and shorts-data.js with where their feet are."""
import json
import math
import os
import sys
from PIL import Image
import draw_world  # more colours
from draw_world import Art, box
from draw_pip import OUT, RAMP, both, ell, poly
from draw_cute import star
from draw_real import tube
from draw_stories import bao, bear, cheeks, eyes, gull, owl, pine, sheep, smile

RAMP.update({
    "v_fur": [(48, 88, 62), (78, 130, 80), (120, 174, 104), (186, 222, 146)], "v_skin": [(150, 96, 92), (196, 136, 120), (232, 178, 154), (252, 214, 190)],
    "v_ginger": [(176, 86, 34), (224, 124, 48), (250, 166, 78), (255, 210, 142)], "v_cream": [(196, 176, 172), (232, 218, 208), (252, 244, 234), (255, 255, 255)],
    "v_capy": [(98, 62, 44), (140, 94, 62), (180, 130, 88), (216, 172, 124)], "v_toast": [(128, 70, 36), (182, 110, 54), (224, 160, 86), (250, 208, 136)], "v_crumb": [(210, 150, 84), (240, 194, 122), (254, 226, 164), (255, 244, 208)],
    "v_goo": [(40, 120, 70), (74, 176, 92), (132, 224, 120), (206, 255, 180)], "v_puff": [(150, 34, 98), (206, 60, 134), (244, 108, 172), (255, 184, 216)], "v_navy": [(26, 28, 66), (42, 46, 100), (66, 74, 144), (120, 134, 206)],
})
WHITE = (255, 255, 255)


def mouth(s, x, y, w=6, h=5):  # wide open
    s.part("dark", ell(x, y, w, h), 1)
    s.part("k_pink", ell(x, y + h * .45, w * .6, h * .4), 1, False)


def moss(s, f):  # the yeti nobody has ever seen; one arm holds the camera
    x, y = 70, 128
    s.part("v_fur", both(tube([(x + 34, 82, 11), (x + 52, 70, 10), (x + 62, 48, 9)])), 6)
    s.part("v_fur", both(ell(x, y - 26, 44, 34), *[poly([(x + d, y - 40), (x + d * 1.18, y + 2), (x + d * .8, y - 4)]) for d in (-44, -32, 32, 44)]), 12)
    s.part("v_fur", tube([(x - 36, 88, 11), (x - 46, 104, 10), (x - 34, 118, 9)]), 6)
    s.part("v_fur", both(ell(x, 44, 32, 32), *[ell(x + math.cos(a) * 29, 45 + math.sin(a) * 29, 9, 9) for a in [i * .57 for i in range(11)]]), 12)
    s.part("v_skin", both(ell(x - 9, 42, 14, 13), ell(x + 9, 42, 14, 13), ell(x, 54, 18, 12)), 6)
    for d in (-10, 10):
        s.part("trim", ell(x + d, 41, 7, 8), 2)
        s.dots(OUT, [(x + d + i + 1, 41 + j) for i in range(-1, 3) for j in range(-2, 4)])
        s.dots(WHITE, [(x + d + 1, 39), (x + d + 2, 39)])
    s.part("v_fur", both(ell(x - 13, 29 - f * 2, 9, 4.4), ell(x + 13, 29 - f * 2, 9, 4.4)), 2)
    s.part("v_skin", ell(x, 50, 5, 3.6), 2)
    for i, (a, b) in enumerate(((-26, 78), (-10, 92), (10, 80), (24, 98), (-20, 108), (4, 112))):
        s.part("v_fur", both(ell(x + a - 5, b, 6, 5), ell(x + a + 4, b + 2, 6, 5)), 3, False)
    s.part("f_pine", both(tube([(x + 2, 8, 1.4), (x + 6, 1, 3)]), tube([(x + 2, 8, 1.4), (x - 5, 3, 2.6)])), 1)
    if f:
        mouth(s, x, 60, 9, 6)
        s.part("trim", both(box(x - 5, 54, x - 2, 58), box(x + 2, 54, x + 5, 58)), 1, False)
    else:
        s.dots(OUT, [(x + i, 60 - (abs(i) > 5) - (abs(i) > 7)) for i in range(-9, 10)])
        s.part("trim", box(x + 3, 61, x + 6, 65), 1)
    cheeks(s, x, 53, 17, (255, 150, 140))
    return x, y


def cat(s, x, y, ramp, k=1.0, shut=False, arms="", grumpy=False, goggles=False):  # stands on two legs
    s.part(ramp, tube([(x - 8 * k, y - 8 * k, 3 * k), (x - 24 * k, y - 10 * k, 3 * k), (x - 27 * k, y - 26 * k, 3 * k)]), 3)
    s.part(ramp, both(ell(x - 6 * k, y - 3 * k, 5 * k, 3.4 * k), ell(x + 6 * k, y - 3 * k, 5 * k, 3.4 * k)), 2)
    s.part(ramp, ell(x, y - 16 * k, 13 * k, 15 * k), 7)
    s.part("trim", ell(x, y - 14 * k, 7 * k, 9 * k), 3, False)
    for d in (-1, 1):
        s.part(ramp, poly([(x + d * 4 * k, y - 46 * k), (x + d * 16 * k, y - 60 * k), (x + d * 18 * k, y - 38 * k)]), 3)
        s.part("k_pink", poly([(x + d * 8 * k, y - 47 * k), (x + d * 14 * k, y - 54 * k), (x + d * 15 * k, y - 43 * k)]), 1, False)
    s.part(ramp, ell(x, y - 36 * k, 19 * k, 15 * k), 8)
    if ramp == "v_ginger":
        for d in (-6, 0, 6): s.part("v_toast", box(x + d - 1, y - 51 * k + abs(d) * .4, x + d + 1, y - 45 * k), 1, False)
    s.part("trim", both(ell(x - 4 * k, y - 30 * k, 5 * k, 4 * k), ell(x + 4 * k, y - 30 * k, 5 * k, 4 * k)), 2, False)
    s.dots(RAMP["k_pink"][1], [(round(x) + i, round(y - 33 * k)) for i in (-1, 0, 1)])
    s.dots(OUT, [(round(x) + i, round(y - 31 * k) + abs(abs(i) - 2) * -1 + 1) for i in range(-4, 5)])
    eyes(s, round(x), round(y - 37 * k), round(9 * k), shut)
    if grumpy: s.part(ramp, both(box(x - 13 * k, y - 43 * k, x - 4 * k, y - 38 * k), box(x + 4 * k, y - 43 * k, x + 13 * k, y - 38 * k)), 1, False); s.dots(OUT, [(round(x) + d * i, round(y - 38 * k)) for d in (-1, 1) for i in range(5, 13)])
    if goggles: s.part("f_bowl", both(ell(x - 8 * k, y - 48 * k, 7 * k, 5 * k), ell(x + 8 * k, y - 48 * k, 7 * k, 5 * k)), 2)
    if arms == "up": s.part(ramp, both(tube([(x - 11 * k, y - 22 * k, 4), (x - 24 * k, y - 34 * k, 4)]), tube([(x + 11 * k, y - 22 * k, 4), (x + 24 * k, y - 34 * k, 4)])), 3)
    elif arms == "push": s.part(ramp, both(ell(x - 12 * k, y - 16 * k, 4 * k, 7 * k), tube([(x + 9 * k, y - 20 * k, 4.4), (x + 28 * k, y - 18 * k, 4.4)])), 3)
    else: s.part(ramp, both(ell(x - 13 * k, y - 16 * k, 4 * k, 7 * k), ell(x + 13 * k, y - 16 * k, 4 * k, 7 * k)), 3)


def goose(s, f):
    x, y = 46, 104
    s.part("k_orange", both(box(x - 9, y - 12 - f, x - 6, y), box(x + 5, y - 12, x + 8, y - f * 2), box(x - 10, y - 3, x + 2, y), box(x + 4, y - 3 - f * 2, x + 16, y - f * 2)), 2)
    s.part("v_navy", both(poly([(x - 22, y - 50), (x + 18, y - 52), (x + 26, y - 12), (x - 34, y - 12)])), 10)  # a very expensive coat
    s.part("k_gold", both(*[ell(x + 6, y - 44 + i * 10, 2.2, 2.2) for i in range(3)]), 1)
    s.part("v_navy", poly([(x - 16, y - 54), (x + 20, y - 56), (x + 14, y - 40), (x - 10, y - 40)]), 4)
    s.part("v_cream", both(tube([(x + 3, y - 46, 7), (x + 5, y - 66, 6), (x + 9, y - 82, 6)]), ell(x + 12, y - 88, 11, 9)), 6)
    s.part("k_orange", both(poly([(x + 20, y - 92), (x + 39, y - 86), (x + 20, y - 83)]), poly([(x + 20, y - 84), (x + 35, y - 80 + f * 3), (x + 18, y - 80 + f)])), 2)
    s.part("dark", both(box(x + 5, y - 93, x + 21, y - 91), box(x + 11, y - 93, x + 21, y - 86)), 2)  # sunglasses
    s.dots(WHITE, [(x + 14 + i, y - 88 - i) for i in range(3)])
    s.part("k_gold", tube([(x - 2, y - 58, 1.6), (x + 5, y - 55, 1.6), (x + 12, y - 58, 1.6)]), 1)
    s.part("k_pink", both(box(x - 34, y - 34, x - 18, y - 20)), 4); s.part("k_gold", tube([(x - 31, y - 34, 1.2), (x - 26, y - 42, 1.2), (x - 21, y - 34, 1.2)]), 1)
    return x, y


def woolly(s, f):
    x, y = 48, 96
    s.part("dark", both(box(x - 10, y - 14, x - 5, y - f * 2), box(x + 6, y - 14, x + 11, y - 2 + f * 2)), 2)
    s.part("v_cream", both(*[ell(x + math.cos(a) * 25, y - 34 + math.sin(a) * 20, 13, 12) for a in [i * .628 for i in range(10)]], ell(x, y - 34, 26, 22)), 10)
    s.part("v_puff", both(*[ell(x + d, y - 53 + abs(d) * .16, 9, 7) for d in range(-24, 25, 8)]), 5)  # a scarf that is also wool
    s.part("dark", ell(x, y - 68, 14, 15), 6)
    s.part("v_cream", both(ell(x - 8, y - 80, 8, 6), ell(x + 1, y - 84, 9, 7), ell(x + 10, y - 80, 8, 6)), 4)
    s.part("v_cream", both(ell(x - 17, y - 70, 7, 3.4), ell(x + 17, y - 70, 7, 3.4)), 2)
    for d in (-6, 6): s.part("trim", ell(x + d, y - 69, 4, 3 if f else 4), 1); s.dots(OUT, [(x + d, y - 69), (x + d + 1, y - 69), (x + d, y - 68), (x + d + 1, y - 68)])
    s.dots((255, 170, 170), [(x + i, y - 61) for i in (-2, -1, 0, 1, 2)])
    return x, y


def snail(s, f):
    x, y = 50, 78
    s.part("v_goo", both(ell(x - 2 + f, y - 6, 40 - f * 2, 7), tube([(x + 28, y - 8, 7), (x + 34, y - 26, 6.4)])), 5)
    s.part("v_goo", both(tube([(x + 32, y - 30, 1.6), (x + 29, y - 44, 1.6)]), tube([(x + 37, y - 30, 1.6), (x + 42, y - 43, 1.6)]), ell(x + 29, y - 45, 4, 4), ell(x + 42, y - 44, 4, 4)), 2)
    s.dots(OUT, [(x + 29, y - 45), (x + 30, y - 45), (x + 42, y - 44), (x + 43, y - 44), (x + 36, y - 22), (x + 37, y - 22), (x + 38, y - 23)])
    s.part("v_toast", both(ell(x - 8, y - 32, 27, 25)), 11)  # a designer bag that is also a house
    for i in range(-2, 3):
        for j in range(-2, 3):
            if i * i + j * j < 7: s.part("k_gold", star(x - 8 + i * 10 + (j % 2) * 5, y - 32 + j * 10, 2.6), 1, False)
    s.part("k_gold", tube([(x - 22, y - 54, 2.2), (x - 16, y - 66, 2.2), (x + 0, y - 66, 2.2), (x + 6, y - 54, 2.2)]), 2)
    s.part("k_wood", box(x - 14, y - 26, x - 3, y - 9), 2); s.dots(RAMP["k_gold"][2], [(x - 6, y - 17), (x - 5, y - 17)])
    return x, y


def puffer(s, f):  # a small frog in a very large jacket
    x, y = 56, 104
    s.part("v_goo", both(ell(x - 13, y - 2, 9, 3), ell(x + 13, y - 2 - f, 9, 3)), 2)
    for i, w in enumerate((36, 44, 48, 45, 36)): s.part("v_puff", ell(x, y - 13 - (i * 15), w, 11), 7)
    s.part("v_puff", both(ell(x - 46, y - 34, 11, 26), ell(x + 46, y - 34, 11, 26)), 7)
    s.part("k_gold", box(x - 1, y - 78, x + 1, y - 8), 1, False)
    s.part("v_goo", both(ell(x, y - 88, 11, 8), ell(x - 6, y - 96, 5, 5), ell(x + 6, y - 96, 5, 5)), 5)
    eyes(s, x, y - 96, 6)
    s.dots(OUT, [(x + i, y - 86) for i in range(-5, 6)])
    return x, y


def scarecrow(s, f):
    x, y = 44, 112
    s.part("k_wood", box(x - 3, y - 60, x + 3, y), 2)
    s.part("k_wood", tube([(x - 34, y - 62 - f * 14, 2.4), (x, y - 62, 2.4), (x + 34, y - 62 - f * 14, 2.4)]), 2)
    s.part("k_red", poly([(x - 20, y - 74), (x + 20, y - 74), (x + 24, y - 30), (x - 24, y - 30)]), 7)
    s.part("k_gold", both(*[tube([(x + d * 34, y - 62 - f * 14, 1.4), (x + d * 42, y - 66 - f * 14 + j * 5, 1)]) for d in (-1, 1) for j in range(4)]), 1)
    s.part("v_crumb", ell(x, y - 86, 16, 15), 7)
    s.part("v_toast", both(ell(x, y - 97, 24, 4), poly([(x - 13, y - 98), (x - 7, y - 112), (x + 9, y - 111), (x + 13, y - 98)])), 4)
    for d in (-6, 6): s.dots(OUT, [(x + d + i, y - 88 + j) for i, j in ((-2, -2), (-1, -1), (0, 0), (1, 1), (2, 2), (2, -2), (1, -1), (-1, 1), (-2, 2))])
    s.dots(OUT, [(x + i, y - 79 + (i % 2)) for i in range(-8, 9)])
    return x, y


def gus(s, f, sock=False):  # a hamster who is the captain
    x, y = 44, 84
    if sock:
        s.part("k_red", both(box(x - 17, y - 46, x + 17, y - 6), ell(x + 10, y - 9, 24, 9)), 9)
        s.part("trim", both(box(x - 19, y - 52, x + 19, y - 43)), 3)
        for i in (0, 1): s.part("trim", box(x - 17, y - 34 + i * 12, x + 17, y - 30 + i * 12), 1, False)
    else:
        s.part("v_cream", both(ell(x - 9, y - 5, 8, 5), ell(x + 9, y - 5, 8, 5), ell(x, y - 21, 18, 18)), 8)
        s.part("k_orange", box(x - 16, y - 20, x + 16, y - 16), 1, False); s.part("f_bowl", box(x - 7, y - 30, x + 7, y - 23), 2)
        s.part("v_cream", both(tube([(x - 15, y - 26, 5), (x - 25, y - (20 if not f else 38), 4.6)]), tube([(x + 15, y - 26, 5), (x + 25, y - (20 if not f else 38), 4.6)])), 3)
    s.part("v_ginger", both(ell(x - 13, y - 64, 6, 6), ell(x + 13, y - 64, 6, 6)), 3)
    s.part("v_ginger", ell(x, y - 52, 20, 16), 8)
    s.part("v_cream", both(ell(x - 10, y - 46, 9, 8), ell(x + 10, y - 46, 9, 8)), 4, False)
    s.dots(RAMP["k_pink"][1], [(x - 1, y - 51), (x, y - 51), (x + 1, y - 51)])
    eyes(s, x, y - 55, 9); cheeks(s, x, y - 47, 13)
    if f: mouth(s, x, y - 44, 4, 3.4)
    else: s.part("trim", box(x - 2, y - 47, x + 2, y - 43), 1)
    return x, y


def kettle(s, f):  # the ship's robot, who boils
    x, y = 42, 78
    s.part("dark", both(ell(x - 12, y - 4, 7, 4), ell(x + 12, y - 4, 7, 4)), 2)
    s.part("steel", tube([(x - 17, y - 26, 4), (x - 31, y - 34, 3.4), (x - 35, y - 46, 3)]), 3)
    s.part("k_wood", tube([(x + 15, y - 50, 2.6), (x + 31, y - 48, 2.6), (x + 31, y - 22, 2.6), (x + 18, y - 20, 2.6)]), 2)
    s.part("steel", both(ell(x, y - 26, 23, 22)), 11)
    s.part("k_red", box(x - 22, y - 16, x + 22, y - 12), 1, False)
    s.part("dark", box(x - 14, y - 38, x + 14, y - 22), 3)
    for d in (-7, 7): s.dots(RAMP["f_mint"][2], [(x + d + i, y - 32 + j) for i in range(-2, 3) for j in range(-2 if not f else 0, 3 if not f else 1)])
    s.part("steel", ell(x, y - 48, 13, 4), 2); s.part("k_red", ell(x, y - 54, 4, 4), 2)
    return x, y


def slot(s, f):
    x, y = 48, 118
    s.part("k_gold", both(ell(x, y - 98, 34, 14), box(x - 34, y - 98, x + 34, y - 84)), 6)
    for i in range(7): s.part("f_lit" if (i + f) % 2 else "k_red", ell(x - 28 + i * 9.4, y - 100 - 6 * math.cos((i - 3) * .45), 2.6, 2.6), 1)
    s.part("k_red", poly([(x - 36, y - 84), (x + 36, y - 84), (x + 36, y), (x - 36, y)]), 9)
    s.part("dark", box(x - 30, y - 78, x + 30, y - 48), 2)  # the wheels turn in shorts.js
    s.part("k_gold", box(x - 26, y - 40, x + 26, y - 34), 2); s.part("dark", box(x - 20, y - 22, x + 20, y - 8), 2)
    s.part("steel", tube([(x + 38, y - 40, 2.6), (x + 45, y - (62 if not f else 34), 2.6)]), 2); s.part("k_red", ell(x + 45, y - (66 if not f else 30), 6, 6), 3)
    return x, y


def sock(s, side):
    x, y, d = 24, 46, -1 if side == "l" else 1
    s.part("k_red" if d < 0 else "f_bowl", both(box(x - 8, y - 40, x + 8, y - 8), ell(x + d * 6, y - 7, 15, 7)), 7)
    s.part("trim", box(x - 10, y - 44, x + 10, y - 37), 2)
    for i in (0, 1): s.part("trim", box(x - 8, y - 31 + i * 9, x + 8, y - 28 + i * 9), 1, False)
    s.part("k_gold", ell(x + d * 15, y - 7, 4, 5), 2, False)
    return x, y


def alien(s, f):
    x, y = 32, 70
    s.part("v_goo", both(*[tube([(x + d, y - 18, 4), (x + d * 1.5, y - 2 - (f if d > 0 else 0) * 2, 3.4)]) for d in (-12, -4, 4, 12)]), 3)
    s.part("v_goo", both(ell(x, y - 34, 24, 22), tube([(x - 8, y - 52, 1.6), (x - 13, y - 66, 1.6)]), tube([(x + 8, y - 52, 1.6), (x + 13, y - 66, 1.6)]), ell(x - 13, y - 66, 3.4, 3.4), ell(x + 13, y - 66, 3.4, 3.4)), 9)
    s.part("trim", ell(x, y - 38, 11, 11), 4); s.dots(OUT, [(x + i, y - 38 + j) for i in range(-3, 4) for j in range(-3, 4) if i * i + j * j < 14]); s.dots(WHITE, [(x - 2, y - 40), (x - 1, y - 40)])
    if f: mouth(s, x, y - 21, 7, 4)
    else: smile(s, x, y - 22, 4)
    return x, y


def ship(s, _):  # a rocket that is mostly tape
    x, y = 66, 58
    s.part("k_red", both(poly([(x - 34, y - 34), (x - 56, y - 52), (x - 46, y - 24)]), poly([(x - 34, y - 14), (x - 56, y + 2), (x - 46, y - 22)])), 4)
    s.part("v_cream", both(ell(x, y - 24, 44, 17), poly([(x + 20, y - 40), (x + 58, y - 24), (x + 20, y - 8)])), 10)
    s.part("k_red", poly([(x + 36, y - 33), (x + 58, y - 24), (x + 36, y - 15)]), 4)
    s.part("f_bowl", ell(x + 12, y - 27, 11, 9), 3); s.part("steel", box(x - 48, y - 31, x - 40, y - 17), 2)
    for a, b in ((-20, -34), (-8, -14)): s.part("steel", both(poly([(x + a - 8, y + b - 2), (x + a + 8, y + b + 2), (x + a + 7, y + b + 6), (x + a - 9, y + b + 2)]), poly([(x + a - 5, y + b + 7), (x + a + 2, y + b - 7), (x + a + 6, y + b - 5), (x + a - 1, y + b + 9)])), 1)
    return x, y


def toast(s, f):  # a hero
    x, y = 40, 84
    s.part("v_toast", both(box(x - 12, y - 14, x - 7, y - 2), box(x + 7, y - 14, x + 12, y - 2), ell(x - 13, y - 2, 7, 3), ell(x + 13, y - 2, 7, 3)), 2)
    s.part("v_toast", both(tube([(x - 24, y - 40, 3.4), (x - 33, y - 28, 3.4), (x - 24, y - 20, 3.4)]), tube([(x + 24, y - 40, 3.4), (x + 33, y - 28, 3.4), (x + 24, y - 20, 3.4)])), 2)
    s.part("v_toast", both(box(x - 24, y - 56, x + 24, y - 12), ell(x - 13, y - 58, 15, 12), ell(x + 13, y - 58, 15, 12)), 8)
    s.part("v_crumb", both(box(x - 19, y - 54, x + 19, y - 17), ell(x - 11, y - 57, 11, 8), ell(x + 11, y - 57, 11, 8)), 5, False)
    s.part("dark", both(box(x - 21, y - 50, x + 21, y - 47), ell(x - 9, y - 46, 8, 6), ell(x + 9, y - 46, 8, 6)), 2)
    s.dots(WHITE, [(x - 12 + i, y - 45 - i) for i in range(4)] + [(x + 6 + i, y - 45 - i) for i in range(4)])
    if f: mouth(s, x, y - 30, 6, 4)
    else: s.dots(OUT, [(x + i, y - 30 - (i > 3)) for i in range(-5, 7)])
    s.part("k_red", both(poly([(x - 18, y - 20), (x + 18, y - 20), (x + 14, y - 13), (x - 14, y - 13)]), poly([(x - 16, y - 18), (x - 38, y - 10 + f * 4), (x - 34, y - 4 + f * 3), (x - 14, y - 13)])), 3)
    return x, y


def butter(s, f):
    x, y = 34, 56
    s.part("f_lit", ell(x, y - 2, 27 + f * 3, 4), 2)
    s.part("f_lit", poly([(x - 20, y - 36), (x + 20, y - 36), (x + 23, y - 2), (x - 23, y - 2)]), 7)
    s.part("trim", poly([(x - 20, y - 36), (x + 20, y - 36), (x + 18, y - 42), (x - 18, y - 42)]), 2)
    eyes(s, x, y - 24, 8); cheeks(s, x, y - 18, 13); smile(s, x, y - 18, 3)
    for d in (-8, 8): s.dots(OUT, [(x + d - 3, y - 27), (x + d + 3, y - 27), (x + d - 4, y - 28), (x + d + 4, y - 28)])
    s.part("k_pink", both(poly([(x + 10, y - 42), (x + 1, y - 50), (x + 1, y - 38)]), poly([(x + 10, y - 42), (x + 19, y - 50), (x + 19, y - 38)])), 2)
    return x, y


def moto(s, _):
    x, y = 46, 46
    for d in (-26, 26): s.part("dark", ell(x + d, y - 13, 13, 13), 4); s.part("steel", ell(x + d, y - 13, 7, 7), 2)
    s.part("k_red", both(poly([(x - 30, y - 28), (x + 10, y - 32), (x + 22, y - 22), (x + 4, y - 12), (x - 20, y - 14)])), 6)
    s.part("steel", tube([(x + 26, y - 13, 2.4), (x + 14, y - 40, 2.4), (x + 7, y - 42, 2.4)]), 2); s.part("f_lit", ell(x + 21, y - 33, 4, 4), 2); s.part("steel", tube([(x - 8, y - 9, 3), (x - 40, y - 7, 3)]), 2)
    return x, y


def capy(s, f):  # was always here
    x, y = 52, 74
    s.part("v_capy", both(ell(x - 10, y - 20, 34, 20), box(x - 34, y - 18, x + 14, y)), 10)
    s.part("v_capy", both(box(x + 2, y - 48, x + 34, y - 22), ell(x + 10, y - 38, 16, 14), ell(x + 28, y - 32, 14, 11)), 8)
    s.part("v_capy", ell(x + 0, y - 51, 5, 5), 2); s.part("dark", ell(x + 38, y - 37, 3, 2.4), 1)
    s.dots(OUT, [(x + 14 + i, y - 42) for i in range(7)] + [(x + 15 + i, y - 41) for i in range(5)] + [(x + 32 + i, y - 26) for i in range(8)])
    s.part("k_orange", ell(x + 12, y - 60, 9, 8.4), 5); s.part("f_pine", tube([(x + 12, y - 68, 1.2), (x + 17, y - 71, 2)]), 1)
    if f: s.part("k_gold", both(ell(x + 22, y - 12, 8, 8)), 3); s.part("k_red", both(poly([(x + 10, y - 30), (x + 15, y - 31), (x + 22, y - 18), (x + 17, y - 18)]), poly([(x + 34, y - 28), (x + 30, y - 30), (x + 22, y - 18), (x + 27, y - 18)])), 1)
    return x, y


def loaf(s, _):
    x, y = 40, 46
    s.part("v_ginger", both(ell(x - 14, y - 15, 20, 15), ell(x + 8, y - 15, 20, 15), box(x - 32, y - 16, x + 26, y - 1)), 9)
    for d in (-20, -10, 0): s.part("v_toast", box(x + d, y - 30, x + d + 3, y - 20), 1, False)
    for d in (-1, 1): s.part("v_ginger", poly([(x + 14 + d * 3, y - 34), (x + 14 + d * 11, y - 43), (x + 14 + d * 13, y - 28)]), 3)
    s.part("v_ginger", ell(x + 14, y - 25, 15, 12), 6); eyes(s, x + 14, y - 26, 7, True); s.part("trim", ell(x + 14, y - 20, 6, 3), 2, False); s.dots(RAMP["k_pink"][1], [(x + 13, y - 22), (x + 14, y - 22)])
    return x, y


def diver(s, _):  # nose down, paws first
    x, y = 26, 78
    s.part("v_ginger", tube([(x, y - 56, 3), (x + 4, y - 74, 2.6)]), 2)
    s.part("v_ginger", both(ell(x, y - 42, 10, 18), tube([(x - 4, y - 16, 3.4), (x - 3, y - 2, 3)]), tube([(x + 4, y - 16, 3.4), (x + 3, y - 2, 3)])), 6)
    for d in (-1, 1): s.part("v_ginger", poly([(x + d * 5, y - 32), (x + d * 17, y - 40), (x + d * 14, y - 24)]), 2)
    s.part("v_ginger", ell(x, y - 24, 15, 12), 6); eyes(s, x, y - 23, 7); s.part("f_bowl", box(x - 13, y - 36, x + 13, y - 32), 2)
    return x, y


def trophy(s, _):
    x, y = 20, 44
    s.part("k_wood", box(x - 9, y - 7, x + 9, y), 3)
    s.part("k_gold", both(tube([(x - 10, y - 36, 2), (x - 17, y - 30, 2), (x - 9, y - 22, 2)]), tube([(x + 10, y - 36, 2), (x + 17, y - 30, 2), (x + 9, y - 22, 2)])), 2)
    s.part("k_gold", both(poly([(x - 12, y - 40), (x + 12, y - 40), (x + 8, y - 22), (x + 3, y - 16), (x + 3, y - 7), (x - 3, y - 7), (x - 3, y - 16), (x - 8, y - 22)])), 6)
    s.part("k_red", star(x, y - 31, 5), 1, False)
    return x, y


def pizza(s, burnt):
    x, y = 30, 44
    s.part("dark" if burnt else "v_toast", ell(x, y - 20, 27, 18), 5); s.part("dark" if burnt else "f_lit", ell(x, y - 21, 22, 14), 3)
    for a in range(7):
        px, py = x + math.cos(a * 2.4) * (6 + a * 2), y - 21 + math.sin(a * 2.4) * (3 + a * 1.4)
        s.part("steel" if burnt else "k_red", ell(px, py, 4, 3), 2)
    return x, y


def squirrel(s, f):
    x, y = 26, 44
    s.part("v_ginger", tube([(x - 8, y - 6, 5), (x - 20, y - 14, 7), (x - 14, y - 32, 7), (x - 20, y - 38, 4)]), 5)
    s.part("v_ginger", both(ell(x, y - 11, 9, 11), ell(x + 4, y - 27, 10, 9), poly([(x - 2, y - 33), (x - 1, y - 43), (x + 5, y - 35)]), poly([(x + 7, y - 35), (x + 11, y - 43), (x + 13, y - 32)])), 5)
    eyes(s, x + 5, y - 28, 5); s.part("trim", ell(x + 1, y - 9, 5, 7), 2, False)
    if f: mouth(s, x + 6, y - 21, 3, 3)
    return x, y


def tent(s, _):
    x, y = 60, 68
    s.part("f_bowl", poly([(x - 54, y), (x - 6, y - 62), (x + 4, y - 62), (x + 54, y)]), 9); s.part("dark", poly([(x - 14, y), (x - 1, y - 46), (x + 14, y)]), 2); s.part("k_gold", tube([(x - 1, y - 60, 1.4), (x - 1, y - 68, 1.4)]), 1)
    return x, y


def old(draw, x, y, *a, **k):
    def go(s, _): draw(s, x, y, *a, **k); return x, y
    return go


CAST = {  # name: (draw, frame, wide, high)
    "moss0": (moss, 0, 146, 134), "moss1": (moss, 1, 146, 134), "squirrel0": (squirrel, 0, 46, 48), "squirrel1": (squirrel, 1, 46, 48), "tent": (tent, 0, 120, 72), "pizza": (pizza, 0, 60, 48), "pizzaburnt": (pizza, 1, 60, 48),
    "bear": (old(bear, 46, 78, scarf=False), 0, 92, 82), "bearup": (old(bear, 46, 78, scarf=False, up=True), 0, 92, 82), "pine": (old(pine, 26, 80, 1.1, False), 0, 54, 84),
    "biscuit": (old(cat, 44, 70, "v_ginger", arms="up", goggles=True), 0, 88, 74), "duchess": (old(cat, 34, 66, "v_cream", grumpy=True), 0, 72, 70), "duchesspush": (old(cat, 34, 66, "v_cream", arms="push", grumpy=True), 0, 72, 70), "loaf": (loaf, 0, 76, 50), "diver": (diver, 0, 52, 82),
    "capy0": (capy, 0, 100, 78), "capy1": (capy, 1, 100, 78), "trophy": (trophy, 0, 40, 48), "owl": (old(owl, 20, 40), 0, 40, 44), "gull0": (old(gull, 44, 56, f=0), 0, 82, 60), "gull1": (old(gull, 44, 56, f=1), 0, 82, 60),
    "goose0": (goose, 0, 90, 108), "goose1": (goose, 1, 90, 108), "woolly0": (woolly, 0, 98, 100), "woolly1": (woolly, 1, 98, 100), "snail0": (snail, 0, 100, 82), "snail1": (snail, 1, 100, 82), "puffer0": (puffer, 0, 116, 108), "puffer1": (puffer, 1, 116, 108),
    "scarecrow0": (scarecrow, 0, 90, 116), "scarecrow1": (scarecrow, 1, 90, 116), "bao": (old(bao, 30, 46, 1.3), 0, 60, 50), "sheep": (old(sheep, 32, 34), 0, 66, 42),
    "gus0": (gus, 0, 88, 88), "gus1": (gus, 1, 88, 88), "gussock0": (lambda s, f: gus(s, 0, True), 0, 88, 88), "gussock1": (lambda s, f: gus(s, 1, True), 0, 88, 88), "kettle0": (kettle, 0, 84, 82), "kettle1": (kettle, 1, 84, 82), "slot0": (slot, 0, 104, 122), "slot1": (slot, 1, 104, 122),
    "sockl": (sock, "l", 50, 50), "sockr": (sock, "r", 50, 50), "alien0": (alien, 0, 64, 74), "alien1": (alien, 1, 64, 74), "ship": (ship, 0, 130, 66),
    "toast0": (toast, 0, 80, 88), "toast1": (toast, 1, 80, 88), "butter0": (butter, 0, 70, 60), "butter1": (butter, 1, 70, 60), "moto": (moto, 0, 92, 50),
}
if __name__ == "__main__":
    os.makedirs("shorts", exist_ok=True); feet = {}; pics = []
    for name, (draw, f, w, h) in CAST.items():
        s = Art(w, h); x, y = draw(s, f); im = s.finish(); im.save(f"shorts/{name}.png", optimize=True); feet[name] = [round(x), round(y)]; pics.append(im)
    open("../shorts-data.js", "w", newline="\n").write("// Made by art/draw_shorts.py: where the feet of every actor are in their picture.\nconst SHORTFEET = " + json.dumps(feet) + ";\n")
    if len(sys.argv) > 1:
        sheet = Image.new("RGBA", (900, 700), (120, 160, 110, 255)); x = y = 0
        for im in pics:
            if x + im.width > 900: x, y = 0, y + 118
            sheet.alpha_composite(im, (x, y)); x += im.width
        sheet.resize((1800, 1400), 0).save(sys.argv[1])
