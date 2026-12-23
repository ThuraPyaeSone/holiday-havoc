"""The investment park above the skyline: windmills, a rainbow well, a film studio and a rocket pad."""
import numpy as np
from PIL import Image
from draw_pip import RAMP, both, ell, poly
from draw_street import WHITE, box, entry, star
from draw_cute import face

Art = None  # draw_world.py puts its drawing class here
SITES = [(250, 300), (710, 300), (1170, 300), (1630, 300)]


def park_mill():  # the game adds the sails, their middle is at 34, 30
    s = Art(68, 164)
    s.part("s_white", poly([(25, 30), (43, 30), (52, 156), (16, 156)]), 7)
    s.part("s_pink", poly([(23, 58), (45, 58), (46, 68), (22, 68)]), 2)
    s.part("s_pink", poly([(19, 120), (49, 120), (50, 130), (18, 130)]), 2)
    s.part("x_teal", both(ell(34, 30, 17, 14), box(17, 30, 51, 40)), 5)
    face(s, 34, 92, 7, 5)
    s.part("wood", both(box(26, 140, 42, 157), ell(34, 140, 8, 7)), 3)
    s.part("stone", box(10, 155, 58, 161), 3)
    return s, (34, 160)


def park_well():  # a derrick over a pool that shines in every colour
    s = Art(214, 214)
    s.part("stone", ell(107, 190, 100, 20), 5)
    s.part("x_navy", ell(107, 187, 88, 14), 3, False)
    for i, c in enumerate(((255, 120, 170), (255, 190, 90), (255, 240, 130), (130, 240, 170), (110, 210, 255), (190, 150, 255))):
        s.dots(c, [(x, y) for x in range(24, 190) for y in range(175, 200) if abs(((x - 107) / (78 - i * 9)) ** 2 + ((y - 187) / (11 - i * 1.4)) ** 2 - 1) < 0.17 and ((x - 107) / 88) ** 2 + ((y - 187) / 14) ** 2 < 0.9])
    legs = both(poly([(96, 34), (103, 34), (66, 186), (56, 186)]), poly([(111, 34), (118, 34), (158, 186), (148, 186)]))
    s.part("x_coral", legs, 3)
    for y, half in ((66, 21), (98, 29), (130, 37)):
        s.part("x_cream", box(107 - half, y, 107 + half, y + 6), 2)
    s.part("gold", box(84, 24, 130, 36), 3)
    s.part("s_cyan", both(ell(107, 116, 25, 23), poly([(88, 104), (107, 72), (126, 104)])), 9)  # a happy drop
    s.dots(WHITE, [(x, y) for x in range(92, 97) for y in range(100, 106)])
    face(s, 107, 116, 10, 6)
    for x, y, ramp in ((26, 196, "s_pink"), (46, 202, "s_banana"), (188, 196, "s_mint")):
        s.part(ramp, both(ell(x, y - 24, 11, 5), box(x - 11, y - 24, x + 11, y)), 4)
        s.dots(RAMP[ramp][0], [(q, y - 16) for q in range(x - 9, x + 10)] + [(q, y - 7) for q in range(x - 9, x + 10)])
    return s, (107, 204)


def park_studio():  # popcorn pictures: a cinema shaped like a big camera
    s = Art(236, 214)
    for x in (82, 138):  # reels
        s.part("x_navy", ell(x, 38, 29, 29), 6)
        s.part("s_lilac", ell(x, 38, 20, 20), 3, False)
        for dx, dy in ((0, -11), (10, 4), (-10, 4)):
            s.part("x_navy", ell(x + dx, 38 + dy, 5, 5), 1, False)
    s.part("s_lilac", box(24, 64, 196, 200), 10)
    s.part("x_navy", poly([(196, 88), (226, 74), (226, 132), (196, 118)]), 4)
    s.part("s_banana", box(24, 64, 196, 72), 2)
    s.part("s_white", box(38, 82, 182, 112), 4)
    s.dots((255, 210, 90), [(x, y) for x in range(40, 182, 8) for y in (80, 81, 113, 114)] + [(x, y) for y in range(84, 112, 8) for x in (35, 36, 184, 185)])
    face(s, 110, 134, 24, 9)
    s.part("x_coral", box(82, 160, 138, 201), 4)
    s.part("dark", box(88, 165, 132, 201), 2, False)
    for x in (52, 166):  # popcorn on both sides
        s.part("s_white", both(*[ell(x + dx, 170 + dy, 8, 7) for dx, dy in ((-10, 0), (0, -5), (10, 0))]), 3)
        s.part("s_white", poly([(x - 19, 173), (x + 19, 173), (x + 14, 201), (x - 14, 201)]), 3)
        s.dots((255, 110, 120), [(q, y) for q in range(x - 13, x + 14) for y in range(176, 200) if (q - x + 13) % 9 < 4])
    s.part("stone", box(18, 199, 202, 207), 3)
    return s, (110, 206)


def park_pad():  # the tower stands left, the rocket goes in the middle
    s = Art(236, 220)
    s.part("s_grave", both(ell(122, 196, 104, 16), box(18, 194, 226, 204)), 5)
    s.part("s_banana", ell(122, 193, 74, 9), 2, False)
    s.part("s_grave", ell(122, 193, 62, 7), 2, False)
    s.part("x_coral", both(box(36, 30, 42, 194), box(62, 30, 68, 194)), 2)
    for y in range(44, 186, 24):
        s.part("s_white", box(36, y, 68, y + 5), 1)
    s.part("x_coral", box(66, 70, 92, 76), 2)
    s.part("s_banana", both(box(28, 20, 76, 32), box(50, 6, 54, 20)), 3)
    s.part("x_glass", box(34, 23, 70, 29), 1, False)
    s.part("x_teal", both(ell(196, 172, 23, 20), box(173, 172, 219, 194)), 5)
    s.part("x_glass", box(182, 170, 210, 182), 2)
    return s, (122, 204)


def park_rocket():
    s = Art(92, 160)
    s.part("x_coral", both(poly([(24, 94), (6, 146), (28, 136)]), poly([(68, 94), (86, 146), (64, 136)])), 5)
    s.part("s_grave", box(34, 138, 58, 148), 3)
    s.part("s_white", both(ell(46, 78, 26, 66), box(24, 90, 68, 138)), 10)
    s.part("x_coral", poly([(46, 12), (37, 20), (29, 34), (24, 50), (68, 50), (63, 34), (55, 20)]), 5)
    face(s, 46, 74, 11, 8)
    s.part("s_banana", box(22, 112, 70, 120), 2)
    s.part("s_banana", star(46, 117, 11), 2)
    return s, (46, 148)


# ---------- helpers and pets with a gift ----------
# body, belly, ears, what it wears or holds
FRIENDS = {
    "molly": ("s_pink", "s_white", "none", "leaf"), "zip": ("s_white", "s_pink", "long", "scarf"), "goldie": ("s_banana", "s_white", "bird", "crown"), "sprout": ("s_mint", "s_white", "round", "coat"), "maple": ("s_choco", "s_banana", "tall", "tie"),
    "daisy": ("s_white", "s_peach", "flop", "flower"), "lulu": ("s_banana", "s_white", "cat", "bell"), "truffle": ("s_pink", "s_white", "flop", "chef"), "hazel": ("s_peach", "s_white", "cat", "tie"),
    "penny": ("s_lilac", "s_white", "cat", "tie"), "olli": ("s_cyan", "s_white", "round", "chef"), "breezy": ("s_mint", "s_white", "bird", "helmet"), "luna": ("s_night", "s_lilac", "long", "stars"),
}


def friend(what):
    body, belly, ears, wear = FRIENDS[what[:-1]]
    k = int(what[-1])  # the step
    s = Art(58, 66)
    m, g = 29, 63
    for d in (-1, 1):
        s.part(body, ell(m + d * 8, g - 3 - (k if d > 0 else 1 - k), 6, 4), 2)
    y = 27 + k
    if ears == "long":
        for d in (-1, 1):
            s.part(body, ell(m + d * 8, y - 16, 5, 11), 3)
            s.part("u_blush", ell(m + d * 8, y - 15, 2.4, 7), 1, False)
    elif ears == "cat":
        for d in (-1, 1):
            s.part(body, poly([(m + d * 17, y - 20), (m + d * 4, y - 13), (m + d * 17, y - 5)]), 3)
            s.part("u_blush", poly([(m + d * 14, y - 15), (m + d * 8, y - 11), (m + d * 14, y - 8)]), 1, False)
    elif ears in ("round", "tall"):
        for d in (-1, 1):
            s.part(body, ell(m + d * 13, y - 12, 6, 6 if ears == "round" else 9), 3)
            s.part(belly, ell(m + d * 13, y - 12, 3, 3 if ears == "round" else 5), 1, False)
    elif ears == "bird":
        s.part(body, both(ell(m - 3, y - 16, 3, 6), ell(m + 3, y - 17, 3, 7)), 2)
    if wear == "coat":
        s.part("s_white", both(ell(m, g - 13, 13, 11), box(m - 13, g - 13, m + 13, g - 4)), 4)
        s.dots(RAMP["s_grave"][1], [(m, q) for q in range(g - 14, g - 4)])
        s.part("s_lime", ell(m + 7, g - 8, 2, 3), 1)
    else:
        s.part(body, ell(m, g - 13, 13, 11), 5)
        s.part(belly, ell(m, g - 11, 8, 8), 3, False)
    for d in (-1, 1):
        s.part(body, ell(m + d * 13, g - 15 + (k if d > 0 else -k), 4, 5), 2)
    s.part(body, ell(m, y, 19, 16), 8)
    if ears == "flop":
        for d in (-1, 1):
            s.part("s_choco" if what.startswith("daisy") else body, ell(m + d * 17, y - 2, 5, 10), 3)
    face(s, m, y + 1, 8, 5)
    if ears == "bird":
        s.part("bill", ell(m, y + 7, 4, 2.6), 1)
    if wear == "leaf":
        s.part("leaf", both(ell(m - 5, y - 18, 6, 3), ell(m + 5, y - 19, 6, 3)), 2)
    elif wear == "scarf":
        s.part("x_coral", both(box(m - 13, y + 14, m + 13, y + 19), box(m + 6, y + 14, m + 12, y + 28)), 2)
    elif wear == "crown":
        s.part("gold", poly([(m - 9, y - 12), (m - 11, y - 22), (m - 5, y - 17), (m, y - 24), (m + 5, y - 17), (m + 11, y - 22), (m + 9, y - 12)]), 3)
    elif wear == "tie":
        s.part("x_coral", both(poly([(m - 3, y + 15), (m + 3, y + 15), (m + 4, y + 26), (m, y + 30), (m - 4, y + 26)])), 2)
        s.part("gold", ell(m + 15, g - 12, 4, 4), 2)
    elif wear == "flower":
        s.part("s_pink", both(*[ell(m + 11 + dx, y - 14 + dy, 3, 3) for dx, dy in ((0, -4), (4, 0), (0, 4), (-4, 0))]), 2)
        s.part("s_banana", ell(m + 11, y - 14, 2, 2), 1, False)
    elif wear == "bell":
        s.part("x_coral", box(m - 12, y + 14, m + 12, y + 17), 2)
        s.part("gold", ell(m, y + 19, 4, 4), 2)
    elif wear == "chef":
        s.part("s_white", both(ell(m - 7, y - 19, 7, 6), ell(m + 7, y - 19, 7, 6), ell(m, y - 21, 8, 6), box(m - 10, y - 19, m + 10, y - 11)), 4)
    elif wear == "helmet":
        s.part("s_banana", both(ell(m, y - 9, 17, 10), box(m - 20, y - 9, m + 20, y - 6)), 3)
    elif wear == "stars":
        s.part("gold", star(m, y - 13, 6), 2)
        s.dots((255, 240, 170), [(m - 13, y - 4), (m + 14, y - 6), (m - 8, g - 16), (m + 9, g - 9)])
    return s, (m, g)


def loose():
    for name in FRIENDS:
        for k in (0, 1):
            friend(f"{name}{k}")[0].finish().save(f"farm/{name}{k}.png")


PLAIN = (park_mill, park_well, park_studio, park_pad, park_rocket)
SPRITES = {f.__name__: (f, "") for f in PLAIN}
SNOWY = ()

if __name__ == "__main__":
    import sys
    import draw_world  # noqa: F401
    Art = draw_world.Art
    sheet = Image.new("RGBA", (1000, 240), (120, 190, 120, 255))
    x = 10
    for f in PLAIN:
        im = f()[0].finish()
        sheet.alpha_composite(im, (x, 236 - im.height))
        x += im.width + 14
    sheet.save(sys.argv[1])
    loose()
    sheet = Image.new("RGBA", (13 * 62, 70), (120, 190, 120, 255))
    for i, name in enumerate(FRIENDS):
        sheet.alpha_composite(friend(name + "0")[0].finish(), (i * 62 + 2, 2))
    sheet.resize((13 * 124, 140), 0).save(sys.argv[1].replace(".png", "2.png"))
