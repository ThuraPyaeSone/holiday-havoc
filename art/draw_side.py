"""Draws every hero from the side, sitting astride, for riding the dragon. Clothes, hats
and hair are separate pictures, like in draw_outfits.py. Run: python draw_side.py"""
import math
import os
import sys
from multiprocessing import Pool
from PIL import Image
import draw_animals as da
import draw_outfits as do
import draw_crew as crew
from draw_outfits import BARE, BODY, BOSSWEAR, CITYHATS, CITYWEAR, CLOTHES, COLOURS, HAIR, HATS, OWN, SEAHATS, SEAWEAR, STYLE, WHITE, box
from draw_pip import N, OUT, RAMP, Sprite, both, ell, poly

# the middle of the head from the side, and how wide it is
SIDE = {"pip": (30, 17), "mochi": (29, 18), "boulder": (25, 18), "tock": (31, 19), **crew.SIDE}
# clothes: main colour, second colour, and what kind: suit, skirt or tail
LOOK = {"ancient": ("trim", "gold", "skirt"), "medieval": ("navy", "gold", "suit"), "victorian": ("wood", "cream", "suit"), "retro": ("bill", "gold", "suit"), "modern": ("teal", "trim", "suit"),
        "future": ("trim", "tube", "suit"), "festive": ("red", "trim", "suit"), "sundress": ("coat", "red", "skirt"), "gown": ("berry", "gold", "skirt"), "party": ("navy", "tube", "skirt"), "gladiator": ("gold", "red", "strips"),
        "mermaid": ("gelly", "aqua", "skirt"), "coral": ("coralpink", "gold", "skirt"), "jelly": ("gelly", "aqua", "skirt"), "pearl": ("trim", "gold", "skirt"), "wave": ("deepblue", "aqua", "skirt"),
        "abyss": ("abyss", "aqua", "suit"), "admiral": ("navy", "gold", "suit"), "seaking": ("gold", "aqua", "cape"),
        "neon": ("hotpink", "limey", "suit"), "rider": ("leather", "gold", "suit"), "starsuit": ("night", "gold", "suit"), "cloudgown": ("skyblue", "trim", "skirt"), "dino": ("dinog", "bill", "suit"),
        "blossomguard": ("b_moss", "b_petal", "skirt"), "sunmane": ("b_sun", "b_hot", "cape"), "gourdcloak": ("b_night", "b_gourd", "cape"), "frostplate": ("b_ice", "navy", "cape"), "doomplate": ("rusty", "toxic", "cape")}
MINE = {"pip": ("coat", "bill"), "mochi": ("berry", "teal"), "boulder": ("stone", "red"), "tock": ("navy", "cream"), **crew.MINE}


def limb(points, wide):
    """A bent arm or leg."""
    shapes = [ell(x, y, wide, wide) for x, y in points]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        k = wide / max(1, math.hypot(x1 - x0, y1 - y0))
        nx, ny = (y1 - y0) * k, (x0 - x1) * k
        shapes.append(poly([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)]))
    return both(*shapes)


def head(s, hero, shut, bald):
    if hero in crew.BODY:
        crew.side(s, hero, shut)
    if hero == "pip":
        if not bald:
            s.part("hair", both(ell(30, 24, 17, 15.5), poly([(23, 11), (20, 3), (30, 7), (35, 2), (39, 11)])), 12)
        else:
            s.part("skin", ell(31, 24, 16, 15), 8)
        s.part("skin", both(ell(37, 28, 10.5, 11), ell(48, 30, 2.8, 2.2)), 6)
        if not bald:
            s.part("hair", poly([(17, 32), (15, 18), (28, 9), (41, 11), (49, 20), (48, 25), (43, 20), (40, 25), (35, 20), (32, 29), (28, 36), (21, 38)]), 6)
        s.part("skin", ell(29, 30, 3, 3.8), 3)
        da.eyes(s, (42,), 25, shut)
        da.blush(s, (37,), 32)
        s.dots(OUT, [(43, 35), (44, 36), (45, 35)])
    if hero == "mochi":
        s.part("berry", poly([(33, 13), (43, 2), (44, 17)]), 4)
        s.part("berry", both(ell(29, 26, 19, 16.5), poly([(40, 22), (56, 30), (42, 38)])), 13)
        s.part("cream", both(ell(39, 34, 11, 6.5), poly([(40, 29), (58, 30), (56, 34), (42, 39)])), 5, False)
        s.part("berry", poly([(18, 17), (22, 0), (36, 13)]), 5)
        s.part("cream", poly([(22, 14), (24, 6), (31, 12)]), 3, False)
        s.dots(OUT, [(57, 29), (58, 29), (59, 29), (58, 30), (59, 30), (58, 31)])
        da.eyes(s, (42,), 23, shut)
        s.dots(OUT, [(50, 35), (51, 36), (52, 36), (53, 35)])
        da.blush(s, (35,), 32)
    if hero == "boulder":
        s.part("stone", ell(33, 11, 4, 5.5), 4)
        s.part("stone", both(ell(25, 25, 18.5, 16), ell(42, 31, 13, 9.5)), 12)
        s.part("cream", poly([(45, 24), (55, 5), (56, 26), (51, 28)]), 4)
        s.part("cream", poly([(37, 19), (42, 10), (44, 21)]), 3)
        s.part("stone", ell(17, 11, 5, 6.5), 4)
        s.part("berry", ell(18, 12, 2.3, 3.6), 3, False)
        da.eyes(s, (35,), 21, shut)
        da.blush(s, (31,), 29)
        s.dots(RAMP["stone"][0], [(52, 29), (53, 29), (52, 30)])
        s.dots(OUT, [(44, 34), (45, 35), (46, 35), (47, 35), (48, 34)])
    if hero == "tock":
        s.part("navy", both(ell(31, 25, 19.5, 18), poly([(23, 9), (24, 1), (29, 5), (34, 1), (37, 10)])), 13)
        s.part("cream", both(ell(42, 27, 8, 10), ell(38, 33, 10, 7)), 5, False)
        s.part("bill", poly([(47, 26), (62, 31), (48, 36)]), 4)
        s.dots(RAMP["bill"][0], [(x, 31) for x in range(49, 58)])
        da.eyes(s, (41,), 23, shut)
        da.blush(s, (37,), 32)


def rider(hero, look, shut):
    look, _, bald = look.partition("-")
    x, w, _, _, paw = BODY[hero]
    sleeve, legs, shoes = OWN[hero] if look == "classic" else STYLE[look]
    main, extra, kind = (*MINE[hero], "suit") if look == "classic" else LOOK[look]
    x -= 2
    q = w * 0.78  # from the side everybody is slimmer
    s = Sprite()
    do.behind(s, hero, 0, 0)
    if look == "seaking":
        s.part("aqua", poly([(x - q * 0.6, 40), (x + 2, 40), (x - 4, 58), (x - q - 13, 60), (x - q - 9, 52)]), 7)
    # the far arm, holding on
    far = paw if look in BARE else sleeve
    s.part(far, limb([(x + q * 0.4, 45), (x + q + 9, 48)], 2.6), 3)
    # body, leaning forward a little
    s.part(main, poly([(x - q * 0.55, 38), (x + q * 0.75, 38), (x + q * 0.95, 47), (x + q * 0.85, 56), (x - q * 0.95, 56), (x - q * 0.9, 47)]), 8)
    if look == "classic":
        if hero == "mochi":
            s.part("cream", ell(x + q * 0.5, 50, 5, 5), 4, False)
        if hero == "tock":
            s.part("cream", ell(x + q * 0.5, 49, 6, 7), 4, False)
    elif kind in ("suit", "cape"):
        s.part(extra, box(x - q * 0.92, 51, x + q * 0.92, 54), 2)
        s.dots(RAMP[extra][3], [(round(x + q * 0.6), y) for y in (42, 45, 48)])
    # the near leg hangs down over the side of the dragon
    knee, foot = (x + 9, 57), (x + 7, 65)
    s.part(legs, limb([(x - 1, 54), knee, foot], 4.3), 4)
    s.part(shoes, both(ell(foot[0] + 2.5, 66, 6.2, 2.9)), 3)
    if look == "modern":
        s.dots(WHITE, [(round(foot[0]) + i, 68) for i in range(-2, 8)])
    if kind == "skirt":
        hem = [(x - q - 5, 57), (x - 3, 61), (x + 5, 62), (x + 14, 60)]
        s.part(extra, both(*[ell(px, py, 4, 2.4) for px, py in hem], *[ell(px + 4, py + 1, 4, 2.4) for px, py in hem[:3]]), 3)
        s.part(main, poly([(x - q * 0.85, 47), (x + q * 0.85, 47), (x + 14, 55), (x + 16, 60), (x + 4, 62), (x - 5, 61), (x - q - 7, 57)]), 8)
        s.part(extra, box(x - q * 0.88, 46, x + q * 0.92, 48), 2)
        s.dots(RAMP[extra][3], [(round(px) + i, py + j) for px, py in ((x - 7, 54), (x, 57), (x + 6, 54), (x + 10, 58), (x - 2, 51)) for i in (0, 1) for j in (0, 1)])
    if kind == "strips":
        for i in range(4):
            s.part("wood", poly([(x - q + i * 5, 51), (x - q + 4 + i * 5, 51), (x - q + 5 + i * 5.6, 59), (x - q + 1 + i * 5.6, 59)]), 2)
        s.part("red", box(x - q * 0.92, 50, x + q * 0.92, 52), 2)
    if look == "abyss":
        s.dots(RAMP["aqua"][3], [(round(x + q * 0.2), y) for y in range(41, 51)] + [(round(x + 1 + i), 55) for i in range(8)])
        s.dots((255, 110, 220), [(round(x - q * 0.4), y) for y in range(42, 51)])
    head(s, hero, shut, bald)
    # the scarf and the collar go over the lower edge of the head
    if look == "classic" and hero not in ("pip", "tock"):
        s.part(extra, both(ell(x + 1, 41.5, q * 0.95, 3), poly([(x - q * 0.6, 40), (x - q - 10, 43), (x - q - 8, 49), (x - q * 0.4, 44)])), 3)
    if look in ("festive", "future", "seaking", "pearl", "modern"):
        s.part({"festive": "trim", "future": "steel", "seaking": "gold", "pearl": "gelly", "modern": "teal"}[look], ell(x + 1, 41.5, q * 0.9, 2.6), 3)
    # the near arm reaches for the mane
    s.part(far, limb([(x + 1, 45), (x + 7, 51), (x + q + 8, 49)], 2.9), 3)
    if look in ("medieval", "gladiator", "admiral", "seaking"):
        s.part("steel" if look == "medieval" else "gold", ell(x + 1, 44, 5, 3.8), 4)
    elif look in BARE and look not in ("gladiator", "ancient"):
        s.part(sleeve, ell(x + 1, 44.5, 4.2, 3.6), 4)
    s.part(paw, ell(x + q + 9, 49, 3.2, 3), 3)
    return s.finish()


def hat(hero, kind):
    x, r = SIDE[hero]
    t = BODY[hero][3]
    eye = {"pip": 43, "mochi": 43, "boulder": 36, "tock": 42, "miso": 43, "comet": 42}[hero]
    s = Sprite()
    if kind == "shades":
        s.part("bill", poly([(x - r + 1, t + 13), (eye - 3, t + 13), (eye - 3, t + 16.5), (x - r + 1, t + 17)]), 3)
        s.part("gold", ell(eye, t + 17, 5.6, 5.6), 3)
        s.part("tube", ell(eye, t + 17, 3.8, 3.9), 5, False)
        s.dots(WHITE, [(eye - 2, t + 15), (eye - 1, t + 15), (eye - 2, t + 16)])
        return s.finish()
    if kind in CITYHATS:
        s.part("dark", box(x - r + 2, t + 15.5, eye, t + 17.5), 2)
        do.glasses(s, kind, (eye,), t + 17, x, r, t)
        return s.finish()
    if kind == "headphones":
        s.part("steel", poly([(x - 3, t + 16), (x - 2, t - 2), (x + 3, t - 2), (x + 3, t + 16)]), 3)
        s.part("tube", ell(x, t + 18, 6.5, 7.5), 5)
        s.part("teal", ell(x, t + 18, 3.4, 4.2), 3)
        return s.finish()
    whole = BODY[hero]
    BODY[hero] = (x, whole[1], r, t, whole[4])
    image = do.hat(hero, kind, 0)
    BODY[hero] = whole
    return image.transpose(Image.FLIP_LEFT_RIGHT).transform((N, N), Image.AFFINE, (1, 0, N - 1 - 2 * (x + 4), 0, 1, 0)) if kind == "cap" else image


def hair(hero, name):
    kind, _, colour = name.partition("-")
    c = COLOURS[colour]
    x, r = SIDE[hero]
    t = BODY[hero][3]
    s = Sprite()
    front = x + r * 0.72
    # over the top, down the back, and the fringe
    cap = lambda low: poly([(x - r - 1, t + low)] + [(x + (r + 1.5) * math.cos(a), t + 17 - 19 * math.sin(a)) for a in [math.pi * (1 - i / 20) for i in range(17)]] + [(front, t + 10), (front - 4, t + 14), (front - 8, t + 9), (front - 12, t + 17), (x - 2, t + 14), (x - 5, t + low)])
    if kind == "bob":
        s.part(c, cap(30), 8)
    if kind == "spiky":
        s.part(c, poly([(x - r + 2, t + 26), (x - r - 8, t + 24), (x - r - 1, t + 18), (x - r - 9, t + 11), (x - r + 2, t + 8), (x - r - 2, t - 2), (x - 6, t), (x - 3, t - 8), (x + 5, t - 1), (x + 13, t - 5), (x + 14, t + 3), (front + 5, t + 7), (front - 2, t + 12), (front - 8, t + 8), (front - 12, t + 17), (x - 3, t + 14), (x - 6, t + 24)]), 8)
    if kind == "long":
        s.part(c, poly([(x - r - 1, t + 14), (x - 4, t + 14), (x - 5, t + 30), (x - 9, t + 46), (x - r - 6, t + 42), (x - r - 3, t + 30)]), 6)
        s.part(c, cap(28), 8)
    if kind == "buns":
        s.part(c, ell(x - 9, t - 1, 7.5, 7.5), 6)
        s.part("red", ell(x - 7, t + 5, 4, 2), 2)
        s.part(c, cap(24), 8)
    if kind == "curls":
        s.part(c, cap(24), 6)
        for i in range(8):
            a = math.pi * (1.3 - i / 7 * 1.05)
            s.part(c, ell(x - 1 + (r + 1) * math.cos(a), t + 17 - 19 * math.sin(a), 6.8, 6.8), 6)
    if kind == "ponytail":
        s.part(c, poly([(x - r + 2, t + 5), (x - r - 9, t + 6), (x - r - 13, t + 18), (x - r - 9, t + 33), (x - r - 5, t + 20), (x - r + 2, t + 14)]), 6)
        s.part("teal", ell(x - r + 1, t + 9, 3.5, 3.5), 3)
        s.part(c, cap(20), 8)
    if kind == "mohawk":
        s.part(c, poly([(x - r - 3, t + 20), (x - r - 6, t + 9), (x - r + 1, t + 8), (x - 14, t - 6), (x - 7, t - 2), (x - 3, t - 11), (x + 4, t - 3), (x + 10, t - 8), (x + 13, t + 5), (x + 3, t + 4), (x - 9, t + 6), (x - r + 4, t + 17)]), 6)
    if kind == "braids":
        s.part(c, cap(24), 8)
        for i in range(4):
            s.part(c, ell(x - 7 - i * 1.6, t + 25 + i * 5.5, 4.8 - i * 0.4, 4), 4)
        s.part("red", ell(x - 13, t + 46, 3.2, 2.2), 2)
    return s.finish()


def job(work):
    folder, hero, name = work
    if folder == "side":
        out = Image.new("RGBA", (N * 2, N))
        for i in (0, 1):
            out.paste(rider(hero, name, bool(i)), (i * N, 0))
    else:
        out = hat(hero, name) if folder == "sidehat" else hair(hero, name)
    out.save(f"outfits/{folder}-{hero}-{name}.png")


if __name__ == "__main__":
    looks = ["classic", *CLOTHES, *SEAWEAR, *CITYWEAR, *BOSSWEAR]
    jobs = [("side", h, n) for h in BODY for n in looks] + [("side", "pip", n + "-bald") for n in looks]
    jobs += [("sidehat", h, n) for h in BODY for n in [*HATS, *SEAHATS, *CITYHATS]] + [("sidehair", h, f"{n}-{c}") for h in BODY for n in HAIR for c in COLOURS]
    with Pool(4) as pool:
        pool.map(job, [j for j in jobs if not (set(sys.argv[1:]) & set(BODY)) or j[1] in sys.argv[1:]], 4)  # or one hero: python draw_side.py miso
    if set(sys.argv[1:]) & set(BODY):
        sys.exit()
    if sys.argv[1:]:  # python draw_side.py sheet.png shows them all
        rows = [[(f"side-{h}-{n}", "", "") for n in looks[:13]] for h in BODY]
        rows += [[(f"side-{h}-{looks[i + 7]}" + ("-bald" if h == "pip" else ""), f"sidehair-{h}-{HAIR[i % 8]}-{list(COLOURS)[i % 6]}", f"sidehat-{h}-{[*HATS, *SEAHATS][i]}" if i % 2 else "") for i in range(13)] for h in BODY]
        rows += [[(f"side-{h}-classic", "", f"sidehat-{h}-{n}") for n in [*HATS, *SEAHATS]] for h in BODY]
        view = Image.new("RGB", (13 * N, len(rows) * N), (120, 170, 190))
        for r, row in enumerate(rows):
            for i, names in enumerate(row):
                for name in filter(None, names):
                    im = Image.open(f"outfits/{name}.png").convert("RGBA").crop((0, 0, N, N))
                    view.paste(im, (i * N, r * N), im)
        view.resize((view.width * 2, view.height * 2), 0).save(sys.argv[1])
