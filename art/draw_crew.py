"""Miso the calico cat, who runs the cat cafe, and Comet the lop-eared moon bunny. Original heroes.
draw_outfits.py and draw_side.py take their heads and colours from here.
Run: python draw_crew.py   draws their own look and their skill icons."""
import math
from PIL import Image, ImageChops, ImageDraw
import draw_animals as da
from draw_pip import N, OUT, RAMP, Sprite, both, ell, poly

WHITE = (255, 255, 255)
RAMP.update({
    "wood": [(102, 56, 58), (148, 88, 66), (194, 130, 80), (232, 180, 114)], "glass": [(70, 146, 176), (116, 200, 212), (176, 236, 232), (240, 255, 252)],
    "leaf": [(34, 98, 84), (52, 138, 92), (96, 180, 98), (166, 218, 116)],
    "miso": [(206, 172, 178), (238, 214, 206), (255, 242, 228), (255, 253, 246)], "miso_o": [(204, 96, 42), (240, 142, 58), (255, 184, 96), (255, 218, 150)],
    "miso_d": [(62, 46, 72), (88, 68, 96), (120, 96, 128), (158, 134, 164)], "comet": [(162, 142, 206), (204, 188, 238), (234, 224, 255), (252, 248, 255)],
    "comet_p": [(222, 104, 150), (248, 142, 180), (255, 180, 206), (255, 216, 230)], "comet_n": [(34, 40, 104), (52, 62, 148), (80, 96, 192), (134, 156, 236)],
    "apron": [(190, 66, 92), (228, 98, 116), (252, 138, 146), (255, 190, 190)],
})
BODY = {"miso": (32, 12, 19, 9, "miso"), "comet": (32, 12, 19, 10, "comet")}
EYES = {"miso": ((26, 42), 27), "comet": ((26, 42), 28)}
OWN = {"miso": ("miso", "miso", "miso_o"), "comet": ("comet_n", "comet_n", "comet")}
SIDE = {"miso": (30, 18), "comet": (30, 18)}
MINE = {"miso": ("miso", "apron"), "comet": ("comet_n", "gold")}


def inside(shape, area):  # only the part of the shape that lies in the area
    def paint(d):
        size = d._image.size
        one, two = Image.new("L", size), Image.new("L", size)
        shape(ImageDraw.Draw(one))
        area(ImageDraw.Draw(two))
        d._image.paste(255, mask=ImageChops.darker(one, two))
    return paint


def star(x, y, r, turn=0):
    return poly([(x + (r if i % 2 == 0 else r * 0.46) * math.sin(turn + i * math.pi / 5), y - (r if i % 2 == 0 else r * 0.46) * math.cos(turn + i * math.pi / 5)) for i in range(10)])


def behind(s, hero, b):
    if hero == "miso":  # a long tail with two rings
        s.part("miso", both(*[ell(18 - 11 * math.sin(i * 0.28), 54 - i * 2.8 - b * i / 9, 3.4, 3.4) for i in range(10)]), 3)
        s.part("miso_o", ell(11.5, 27.5 - b, 3.8, 4), 3, False)
        s.part("miso_d", ell(7.4, 36 - b, 3.3, 2.2), 2, False)
    else:
        s.part("comet", ell(15, 52, 6, 5.6), 5)


def lop(s, x, y, d, long=20, lean=0):  # a soft hanging ear
    s.part("comet", both(ell(x, y, 5.6, 5), ell(x + d * 3 + lean, y + long * 0.5, 5.6, long * 0.5), ell(x + d * 3.4 + lean, y + long * 0.8, 6.2, 6)), 5)
    s.part("comet_p", both(ell(x + d * 3.4 + lean, y + long * 0.62, 2.7, long * 0.3)), 2, False)


def head(s, hero, b, shut, act):
    if hero == "miso":
        skull = ell(33, 26 + b, 20, 16)
        for ear, ramp, inner in (([(15, 21), (14, 3), (30, 12)], "miso_o", [(18, 16), (17.5, 8.5), (25, 12)]), ([(37, 12), (51, 3), (52, 21)], "miso_d", [(42, 12), (48.5, 8.5), (49, 16)])):
            s.part(ramp, poly([(x, y + b) for x, y in ear]), 5)
            s.part("comet_p", poly([(x, y + b) for x, y in inner]), 3, False)
        s.part("miso", skull, 13)
        s.part("miso_o", inside(ell(19, 15 + b, 13, 10), skull), 5, False)
        s.part("miso_d", inside(ell(47, 14 + b, 9, 9), skull), 5, False)
        s.dots(RAMP["miso_o"][0], [(x, y + b) for x in (22, 25) for y in (12, 13, 14, 15)])
        da.eyes(s, (26, 42), 24 + b, shut)
        s.dots((232, 92, 120), [(34, 31 + b), (35, 31 + b), (36, 31 + b), (35, 32 + b)])
        s.dots(OUT, [(33, 34 + b), (34, 35 + b), (35, 34 + b), (36, 35 + b), (37, 34 + b)])
        if act:
            s.dots((206, 68, 88), [(34, 36 + b), (35, 35 + b), (35, 36 + b), (36, 36 + b), (35, 37 + b)])
        s.dots(RAMP["miso"][0], [(x, y + b) for x0, d in ((19, -1), (50, 1)) for x in (x0, x0 + d, x0 + 2 * d) for y in (30, 33)])
        da.blush(s, (21, 46), 32 + b)
    else:
        lop(s, 17, 15 + b, -1, 22, -act * 1.5)
        s.part("comet", ell(33, 26 + b, 19.5, 16), 13)
        lop(s, 49, 14 + b, 1, 22, act * 1.5)
        s.part("comet", both(ell(27, 11 + b, 4, 3.6), ell(32, 9.5 + b, 4, 4), ell(37, 11 + b, 4, 3.6)), 3)  # a tuft
        s.part("comet", both(ell(30, 33 + b, 6, 4.4), ell(39, 33 + b, 6, 4.4)), 3, False)
        da.eyes(s, (26, 42), 25 + b, shut)
        s.dots((232, 92, 140), [(34, 31 + b), (35, 31 + b), (34, 32 + b), (35, 32 + b)])
        s.dots(OUT, [(32, 34 + b), (33, 35 + b), (34, 34 + b), (35, 34 + b), (36, 35 + b), (37, 34 + b)])
        s.dots(WHITE, [(34, 35 + b), (35, 35 + b), (34, 36 + b), (35, 36 + b)])
        da.blush(s, (20, 47), 33 + b)
        s.part("gold", star(24, 19 + b, 3.6), 1, False)  # the star on the forehead


def tummy(s, hero, x, w, b):  # what the hero's own clothes look like
    if hero == "miso":
        s.part("apron", poly([(x - w * 0.7, 45 + b), (x + w * 0.7, 45 + b), (x + w * 0.95, 56 + b), (x - w * 0.95, 56 + b)]), 4)
        s.part("miso", poly([(x - 5, 49 + b), (x + 5, 49 + b), (x + 4, 54 + b), (x - 4, 54 + b)]), 2)
        s.dots(RAMP["apron"][0], [(x, 51 + b), (x - 2, 50 + b), (x + 2, 50 + b), (x, 52 + b)])
    else:
        s.part("comet_n", poly([(x - w * 0.72, 40 + b), (x + w * 0.72, 40 + b), (x + w + 1, 56 + b), (x - w - 1, 56 + b)]), 7)
        s.dots(RAMP["gold"][3], [(round(x + k), y + b) for k, y in ((-9, 47), (-6, 53), (8, 48), (6, 54), (-3, 46), (11, 53))])
        s.part("gold", star(x + 1, 49 + b, 4.4), 2)


def collar(s, hero, x, w, b):
    if hero == "miso":
        s.part("red", ell(x, 42 + b, w * 0.8, 2.2), 2)
        s.part("gold", ell(x + 1, 44.6 + b, 3, 3), 2)
        s.dots(OUT, [(x + 1, 46 + b)])
    else:
        s.part("gold", both(ell(x, 42 + b, w * 0.95, 2.8), poly([(x - w * 0.8, 41 + b), (x - w * 0.3, 43 + b), (x - w * 0.75, 52 + b), (x - w * 1.1, 49 + b)])), 3)


def side(s, hero, shut):  # the head from the side, looking right
    if hero == "miso":
        s.part("miso_d", poly([(33, 13), (43, 2), (45, 17)]), 4)
        skull = both(ell(29, 26, 18.5, 16), ell(42, 32, 9.5, 7.5))
        s.part("miso", skull, 12)
        s.part("miso_o", inside(ell(20, 15, 14, 11), skull), 5, False)
        s.part("miso_d", inside(ell(41, 13, 6, 6), skull), 3, False)
        s.part("miso_o", poly([(17, 17), (20, 0), (34, 12)]), 5)
        s.part("comet_p", poly([(21, 14), (22.5, 6), (29, 12)]), 3, False)
        s.dots((232, 92, 120), [(50, 29), (51, 29), (51, 30)])
        da.eyes(s, (42,), 23, shut)
        s.dots(OUT, [(46, 34), (47, 35), (48, 34)])
        s.dots(RAMP["miso"][0], [(x, y) for x in (31, 32, 33) for y in (31, 34)])
        da.blush(s, (36,), 32)
    else:
        s.part("comet", both(ell(29, 26, 18.5, 16), ell(41, 32, 9.5, 7.5)), 12)
        s.part("comet", both(ell(32, 10, 4, 3.8), ell(37, 11.5, 3.6, 3.4)), 3)
        da.eyes(s, (41,), 24, shut)
        s.dots((232, 92, 140), [(49, 29), (50, 29), (50, 30)])
        s.dots(OUT, [(45, 34), (46, 35), (47, 34)])
        da.blush(s, (35,), 33)
        s.part("gold", star(38, 18, 3.4), 1, False)
        s.part("comet", both(ell(24, 14, 6, 5), poly([(18, 14), (29, 14), (22, 36), (10, 36)]), ell(16, 36, 7, 6)), 5)
        s.part("comet_p", both(ell(18, 30, 3, 7)), 2, False)


def latte(s, x, y):  # a cup with a cat ear handle
    s.part("trim", both(ell(x + 6, y, 3.4, 3.4)), 2)
    s.part("trim", poly([(x - 6, y - 5), (x + 6, y - 5), (x + 4.5, y + 5), (x - 4.5, y + 5)]), 4)
    s.part("wood", ell(x, y - 5, 5.4, 1.9), 1)
    s.part("apron", ell(x, y + 0.6, 1.8, 1.7), 1, False)


def rocket(s, x, y):  # a carrot that wants to go to the moon
    s.part("leaf", both(poly([(x - 10, y), (x - 17, y - 6), (x - 12, y - 1)]), poly([(x - 10, y), (x - 19, y), (x - 11, y + 2)]), poly([(x - 10, y), (x - 17, y + 6), (x - 12, y + 1)])), 1)
    s.part("bill", poly([(x - 11, y - 5), (x - 2, y - 5), (x + 11, y), (x - 2, y + 5), (x - 11, y + 5)]), 5)
    s.dots(RAMP["bill"][0], [(x - 5, y - 3), (x - 4, y - 3), (x, y + 2), (x + 1, y + 2)])
    s.part("glass", ell(x + 1, y - 0.6, 2.2, 2.2), 1)


def own(hero, b=0, shut=False, act=0):
    s = Sprite()
    behind(s, hero, b)
    x, w = BODY[hero][:2]
    for d in (-1, 1):
        s.part(OWN[hero][2], ell(x + d * 6.6, 57.5, 5.6, 3.6), 3)
    s.part(OWN[hero][0], poly([(x - w * 0.7, 39 + b), (x + w * 0.7, 39 + b), (x + w + 1, 55 + b), (x - w - 1, 55 + b)]), 8)
    tummy(s, hero, x, w, b)
    head(s, hero, b, shut, act)
    collar(s, hero, x, w, b)
    s.part(OWN[hero][0], both(ell(19, 46 + b, 3.6, 4.6), ell(20, 50 + b, 3.4, 3)), 3)
    px, py = (54, 42 + b - act * 2) if act else (48, 50 + b)
    s.part(OWN[hero][0], both(ell(44, 46 + b, 3.6, 3.6), ell((44 + px) / 2, (46 + b + py) / 2, 3.4, 3.4)), 3)
    (latte if hero == "miso" else rocket)(s, px + (4 if hero == "miso" else 3), py - 3)
    s.part(BODY[hero][4], ell(px - 1, py, 3.2, 3), 3)
    if act:
        colours = ((255, 140, 170), (255, 220, 120)) if hero == "miso" else ((255, 214, 74), (143, 224, 240))
        for i, (qx, qy) in enumerate(((60, 24 - act * 3), (52, 16), (63, 12 + act))):
            s.dots(colours[i % 2], [(qx, qy), (qx - 1, qy), (qx + 1, qy), (qx, qy - 1), (qx, qy + 1)])
    return s.finish()


if __name__ == "__main__":
    for name in BODY:
        f = [own(name, *k) for k in ((0,), (1,), (1, True), (0,), (0, False, 1), (1, False, 2))]
        sheet = Image.new("RGBA", (N * len(f), N))
        for i, frame in enumerate(f):
            sheet.paste(frame, (i * N, 0))
        sheet.save(name + "-sheet.png")
        f[0].save(name + ".png")
