"""Draws clothes, hats, hair and weapons for every hero. Each is a separate
picture, so any mix works. Run: python draw_outfits.py"""
import math
import os
import sys
from multiprocessing import Pool
from PIL import Image
import draw_animals as da  # adds its colours to the shared palette
import draw_crew as crew  # Miso and Comet
from draw_pip import N, OUT, RAMP, Sprite, both, ell, poly

WHITE = (255, 255, 255)
RAMP.update({
    "wood": [(102, 56, 58), (148, 88, 66), (194, 130, 80), (232, 180, 114)],
    "glass": [(70, 146, 176), (116, 200, 212), (176, 236, 232), (240, 255, 252)],
    "leaf": [(34, 98, 84), (52, 138, 92), (96, 180, 98), (166, 218, 116)],
    "dark": [(45, 27, 62), (62, 44, 84), (84, 66, 110), (120, 104, 146)],
})
# middle x, half body width, half head width, top of head, paw colour
BODY = {"pip": (32, 12, 18, 9, "skin"), "mochi": (33, 14, 20, 10, "berry"), "boulder": (28, 16, 20, 10, "stone"), "tock": (32, 17, 20, 8, "navy"), **crew.BODY}
CLOTHES = ["ancient", "medieval", "victorian", "retro", "modern", "future", "festive", "sundress", "gown", "party", "gladiator"]
SEAWEAR = ["mermaid", "coral", "jelly", "pearl", "wave", "abyss", "admiral", "seaking"]  # for pearls from the deep sea
SEAHATS = ["seacrown", "jellyhat", "shell"]
HATS = ["laurel", "crown", "bowler", "shades", "cap", "headphones", "antenna", "santa", "bow", "helmet"]
CITYWEAR = ["neon", "rider", "starsuit", "cloudgown", "dino"]  # from the shopping street
PARTYWEAR = ["disco", "banana", "glowbones", "tutu", "pineapple", "sharky"]  # for the nightclub
CITYHATS = ["hearts", "stars", "pixels", "rounds", "visor", "cateye"]  # sunglasses
EYES = {"pip": ((30, 41), 28), "mochi": ((26, 43), 27), "boulder": ((23, 36), 25), "tock": ((27, 42), 27), **crew.EYES}
RAMP.update({"hotpink": [(176, 26, 112), (232, 52, 148), (255, 110, 186), (255, 184, 220)], "limey": [(96, 156, 20), (148, 210, 36), (196, 244, 78), (232, 255, 168)],
             "leather": [(28, 24, 38), (46, 40, 60), (72, 64, 90), (128, 118, 150)], "night": [(24, 26, 74), (38, 44, 116), (62, 74, 164), (122, 140, 220)],
             "skyblue": [(92, 150, 214), (136, 194, 240), (182, 224, 252), (232, 248, 255)], "dinog": [(30, 118, 88), (54, 164, 108), (104, 206, 130), (182, 240, 170)]})
RAMP.update({"c_ruby": [(160, 14, 60), (232, 36, 84), (255, 104, 128), (255, 206, 212)], "c_jade": [(10, 120, 82), (26, 190, 112), (104, 240, 158), (214, 255, 228)],
             "c_sapphire": [(22, 54, 178), (44, 108, 246), (104, 176, 255), (212, 236, 255)], "c_amethyst": [(98, 24, 172), (154, 58, 236), (200, 126, 255), (238, 214, 255)],
             "c_amber": [(190, 74, 8), (246, 128, 24), (255, 186, 78), (255, 238, 190)], "c_prism": [(206, 60, 190), (112, 150, 255), (150, 255, 226), (255, 255, 255)]})
# sleeves, legs, shoes
STYLE = {"ancient": ("trim", "trim", "wood"), "medieval": ("steel", "wood", "wood"), "victorian": ("wood", "dark", "dark"), "retro": ("bill", "navy", "trim"),
         "modern": ("teal", "dark", "red"), "future": ("trim", "trim", "tube"), "festive": ("red", "leaf", "wood"),
         "sundress": ("coat", "trim", "red"), "gown": ("berry", "trim", "gold"), "party": ("navy", "dark", "tube"),
         "gladiator": ("red", "red", "wood")}
STYLE.update({"mermaid": ("coralpink", "aqua", "aqua"), "coral": ("coralpink", "trim", "gold"), "jelly": ("gelly", "trim", "gelly"), "pearl": ("trim", "trim", "gold"), "wave": ("aqua", "trim", "trim"),
              "abyss": ("abyss", "abyss", "aqua"), "admiral": ("navy", "trim", "dark"), "seaking": ("gold", "aqua", "gold")})
RAMP.update({
    "aqua": [(16, 104, 132), (28, 164, 176), (82, 220, 210), (190, 255, 236)],
    "coralpink": [(178, 58, 104), (226, 90, 132), (252, 136, 164), (255, 196, 206)],
    "gelly": [(150, 84, 186), (192, 124, 222), (226, 172, 246), (250, 224, 255)],
    "abyss": [(18, 16, 50), (30, 28, 78), (50, 48, 116), (90, 92, 170)],
    "deepblue": [(24, 56, 148), (36, 94, 206), (72, 146, 246), (150, 206, 255)],
})
OWN = {"pip": ("coat", "boot", "boot"), "mochi": ("berry", "berry", "berry"), "boulder": ("stone", "stone", "stone"), "tock": ("navy", "navy", "bill"), **crew.OWN}
STYLE.update({"neon": ("hotpink", "leather", "limey"), "rider": ("leather", "navy", "red"), "starsuit": ("night", "night", "gold"), "cloudgown": ("skyblue", "trim", "trim"), "dino": ("dinog", "dinog", "bill")})
HAIR = ["bob", "spiky", "long", "buns", "curls", "ponytail", "mohawk", "braids"]
COLOURS = {"brown": "hair", "black": "ink", "blonde": "coat", "pink": "rose", "blue": "navy", "mint": "teal"}
RAMP["ink"] = [(38, 30, 58), (54, 46, 80), (78, 68, 108), (128, 118, 160)]
RAMP["rose"] = [(168, 62, 122), (222, 98, 150), (252, 148, 184), (255, 204, 216)]
GEMARMS = ["rubyblade", "jadespear", "sapphirehammer", "amethystscythe", "prismwand"]  # from the crystal shop
BOSSWEAR = ["blossomguard", "sunmane", "gourdcloak", "frostplate", "doomplate"]  # only from the season bosses
BOSSARMS = ["bloomblade", "sunflare", "gourdscythe", "glacierhammer", "plaguesaw"]
CROWNARMS = ["kingsword", "novablade", "starstaff", "phoenixstaff"]  # for the crystals of the islands
RAMP.update({
    "b_petal": [(190, 62, 122), (236, 106, 160), (255, 164, 200), (255, 220, 234)], "b_sun": [(196, 62, 20), (246, 122, 24), (255, 186, 52), (255, 238, 150)],
    "b_hot": [(150, 24, 34), (212, 48, 38), (255, 96, 48), (255, 176, 96)], "b_gourd": [(150, 58, 22), (212, 96, 28), (246, 144, 48), (255, 200, 112)],
    "b_night": [(34, 26, 62), (54, 42, 92), (84, 66, 132), (130, 108, 184)], "b_ice": [(38, 92, 160), (82, 156, 216), (152, 214, 246), (230, 250, 255)],
    "b_moss": [(40, 92, 66), (68, 138, 80), (118, 188, 98), (186, 232, 140)],
    "toxic": [(40, 120, 20), (84, 190, 30), (150, 246, 64), (226, 255, 160)], "rusty": [(96, 34, 40), (150, 54, 50), (204, 84, 66), (246, 150, 116)],
})
STYLE.update({"blossomguard": ("b_moss", "b_moss", "b_petal"), "sunmane": ("b_sun", "b_hot", "gold"), "gourdcloak": ("b_night", "b_night", "b_gourd"), "frostplate": ("b_ice", "navy", "b_ice"), "doomplate": ("rusty", "dark", "toxic")})
WEAPONS = ["blaster", "brolly", "steamer", "chopsticks", "spear", "gear", "ladle", "pin", "bow", "sling", "wand"]
BARE = ("gladiator", "ancient", "sundress", "gown", "party", "mermaid", "coral", "jelly", "pearl", "wave", "cloudgown")  # no long sleeves
# frames: bob, blink, step, wave
FRAMES = [(0, False, 0, 0), (1, False, 0, 0), (1, True, 0, 0), (0, False, 3, 0), (0, False, -3, 0), (0, False, 0, 1), (1, False, 0, 2)]


RAMP.update({"mirror": [(96, 110, 176), (146, 166, 222), (200, 216, 250), (255, 255, 255)], "peel": [(206, 142, 24), (246, 200, 50), (255, 228, 96), (255, 248, 190)],
             "glowb": [(40, 150, 160), (90, 220, 214), (150, 255, 240), (230, 255, 250)], "sharkb": [(58, 84, 128), (90, 124, 172), (134, 170, 210), (196, 222, 244)]})
STYLE.update({"disco": ("mirror", "mirror", "hotpink"), "banana": ("trim", "peel", "wood"), "glowbones": ("night", "night", "glowb"), "tutu": ("hotpink", "trim", "hotpink"), "pineapple": ("c_amber", "leaf", "wood"), "sharky": ("sharkb", "sharkb", "sharkb")})


def box(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def hand(hero, d, b, step, act):
    ax = BODY[hero][0] + d * BODY[hero][1]
    if d > 0 and act:
        return ax + (9 if act == 1 else 5), 34 + b
    return ax + d * 2 + step * 0.4 * d, 52 + b


def behind(s, hero, b, act):
    if hero in crew.BODY:
        crew.behind(s, hero, b)
    if hero == "mochi":
        s.part("berry", both(ell(12, 43 - b, 9, 11), ell(16, 50, 9, 7)), 9)
        s.part("cream", both(ell(9, 35 - b, 5, 5.5), poly([(5, 33 - b), (8, 25 - b), (14, 34 - b)])), 5, False)
    if hero == "tock":
        s.part("gold", both(box(4, 45 + b, 16, 48 + b), ell(5, 41 + b, 4, 5), ell(5, 52 + b, 4, 5)), 3)


def head(s, hero, b, shut, act, bald=False):
    if hero in crew.BODY:
        crew.head(s, hero, b, shut, act)
    if hero == "pip":
        if bald:
            s.part("skin", ell(33, 25 + b, 17, 15.500), 8)
        else:
            s.part("hair", both(ell(32, 25 + b, 18, 16), ell(15, 31 + b, 4, 7), poly([(24, 12 + b), (22, 4 + b), (32, 8 + b), (37, 3 + b), (40, 12 + b)])), 12)
        s.part("skin", both(ell(34, 29 + b, 13.5, 11), ell(18, 31 + b, 3.5, 4)), 5)
        if not bald:
            s.part("hair", poly([(18, 28 + b), (19, 16 + b), (32, 12 + b), (47, 17 + b), (49, 28 + b), (45, 22 + b), (41, 26 + b), (37, 20 + b), (31, 26 + b), (27, 21 + b), (22, 29 + b)]), 5)
        da.eyes(s, (29, 40), 26 + b, shut)
        da.blush(s, (23, 44), 33 + b)
        da.smile(s, 36, 34 + b, act)
    if hero == "mochi":
        for ear, inner in (([(15, 20), (15, 3), (30, 12)], [(18, 15), (18, 8), (25, 12)]), ([(37, 12), (50, 3), (52, 20)], [(42, 12), (48, 8), (49, 15)])):
            s.part("berry", poly([(x, y + b) for x, y in ear]), 5)
            s.part("cream", poly([(x, y + b) for x, y in inner]), 3, False)
        s.part("berry", ell(33, 26 + b, 21, 16.5), 13)
        s.part("cream", both(ell(25, 33 + b, 9, 7), ell(44, 33 + b, 8.5, 7), ell(35, 35 + b, 9, 6)), 5, False)
        da.eyes(s, (25, 42), 24 + b, shut)
        s.dots(OUT, [(34, 31 + b), (35, 31 + b), (36, 31 + b), (35, 32 + b)])
        da.smile(s, 35, 34 + b, act)
        da.blush(s, (20, 47), 32 + b)
    if hero == "boulder":
        for x in (13, 36):
            s.part("stone", ell(x, 11 + b, 5, 6.5), 4)
            s.part("berry", ell(x + 0.5, 12 + b, 2.3, 3.5), 3, False)
        s.part("stone", both(ell(26, 25 + b, 20, 16), ell(38, 31 + b, 14, 10.5)), 12)
        s.part("cream", poly([(40, 24 + b), (47, 7 + b), (51, 25 + b), (46, 27 + b)]), 4)
        s.part("cream", poly([(32, 16 + b), (35, 9 + b), (38, 17 + b)]), 3)
        da.eyes(s, (22, 35), 22 + b, shut)
        da.blush(s, (17, 38), 30 + b)
        s.dots(RAMP["stone"][0], [(47, 30 + b), (48, 30 + b), (47, 31 + b)])
        da.smile(s, 30, 32 + b, act)
    if hero == "tock":
        s.part("navy", both(ell(32, 25 + b, 20, 18), poly([(27, 9 + b), (30, 2 + b), (33, 6 + b), (37, 2 + b), (38, 10 + b)])), 13)
        s.part("cream", both(ell(27, 27 + b, 9.5, 10), ell(42, 27 + b, 8.5, 10), ell(34, 33 + b, 13, 7)), 5, False)
        da.eyes(s, (26, 41), 24 + b, shut)
        da.blush(s, (20, 46), 32 + b)
        s.part("bill", poly([(31, 31 + b), (40, 31 + b), (36, 37 + b + min(act, 1))]), 3)


def dressed(hero, look, frame):
    look, _, bald = look.partition("-")
    b, shut, step, act = FRAMES[frame]
    x, w, _, _, paw = BODY[hero]
    sleeve, legs, shoes = OWN[hero] if look == "classic" else STYLE[look]
    s = Sprite()
    behind(s, hero, b, act)
    for d in (-1, 1):  # legs and shoes
        up = 2 if step * d > 0 else 0
        fx = x + d * w * 0.5 + (1 if step else 0) * d * 0.5
        flare = 2 if look == "retro" else 0
        s.part(legs, poly([(fx - 4.5, 48), (fx + 4.5, 48), (fx + 4.5 + flare, 58 - up), (fx - 4.5 - flare, 58 - up)]), 3)
        s.part(shoes, ell(fx + 1, 58.500 - up, 6.5, 3), 3)
        if look == "modern":
            s.dots(WHITE, [(round(fx) + i, 61 - up) for i in range(-3, 6)])
    top, low = 39 + b, 53 + b
    shape = lambda extra=0, y=low: poly([(x - w * 0.7, top), (x + w * 0.7, top), (x + w + extra, y), (x - w - extra, y)])
    sx = lambda k: round(x + w * k)
    if look == "classic":  # the hero's own look, with free hands
        s.part(sleeve, shape(1, 55 + b), 8)
        if hero == "pip":
            s.dots(RAMP["bill"][1], [(x + i, y + b) for y in (45, 50) for i in (0, 1)])
        if hero == "mochi":
            s.part("cream", ell(x + 1, 50 + b, 8, 5), 5, False)
        if hero in crew.BODY:
            crew.tummy(s, hero, x, w, b)
        if hero == "tock":
            s.part("cream", ell(x + 1, 49 + b, 12, 7), 5, False)
            s.part("gold", ell(x + 1, 49 + b, 5.500, 5.500), 3)
            s.part("trim", ell(x + 1, 49 + b, 3.500, 3.500), 5, False)
            s.dots(OUT, [(x + 1, 47 + b), (x + 1, 48 + b), (x + 1, 49 + b), (x + 2, 49 + b)])
    if look == "ancient":
        s.part("trim", shape(2, 57), 7)
        s.dots(RAMP["trim"][1], [(sx(k), y) for k in (-0.5, 0.2, 0.7) for y in range(46, 56)])
        s.part("gold", poly([(sx(-0.9) - 2, 54), (x + w + 2, 54), (x + w + 2, 57), (sx(-0.9) - 2, 57)]), 2, False)
        s.part("red", poly([(sx(-0.75), top), (sx(-0.2), top), (sx(1.05), 53), (sx(0.55), 55)]), 4)
        s.part("gold", ell(sx(-0.3), 44 + b, 2.6, 2.6), 2)
    if look == "gladiator":
        s.part("red", shape(2, 56), 6)
        for i in range(-2, 3):  # leather strips with studs
            s.part("wood", box(x + i * w * 0.42 - 2.200, 51 + b, x + i * w * 0.42 + 2.200, 58), 2)
            s.dots(RAMP["gold"][3], [(round(x + i * w * 0.42), 56)])
        s.part("gold", poly([(x - w * 0.75, top), (x + w * 0.75, top), (x + w * 0.9, 51 + b), (x - w * 0.9, 51 + b)]), 6)
        s.dots(RAMP["gold"][0], [(x, y + b) for y in range(43, 50)] + [(x + i, 47 + b) for i in range(-6, 7) if i])
        s.part("red", box(x - w * 0.95, 50 + b, x + w * 0.95, 52 + b), 2)
    if look == "medieval":
        s.part("navy", shape(1, 55 + b), 7)
        s.part("gold", poly([(x - w - 1, 53 + b), (x + w + 1, 53 + b), (x + w + 1, 55 + b), (x - w - 1, 55 + b)]), 2, False)
        s.part("wood", box(x - w, 48 + b, x + w, 51 + b), 3)
        s.part("gold", both(poly([(x, 41 + b), (x + 4, 44 + b), (x, 48 + b), (x - 4, 44 + b)]), box(x - 2, 48 + b, x + 3, 52 + b)), 2)
    if look == "victorian":
        s.part("wood", shape(1, 55 + b), 7)
        s.part("cream", poly([(x - 5, top), (x + 5, top), (x + 1, 52 + b), (x - 1, 52 + b)]), 3)
        s.dots(RAMP["gold"][3], [(sx(d * 0.6), y + b) for d in (-1, 1) for y in (46, 47, 50, 51)])
    if look == "retro":
        s.part("bill", shape(), 7)
        for i, y in enumerate((44, 48)):
            s.part(("gold", "teal")[i], box(x - w * 0.92, y + b, x + w * 0.92, y + 3 + b), 3, False)
        s.part("trim", poly([(x - 7, top), (x + 7, top), (x, 47 + b)]), 3)
    if look == "modern":
        s.part("teal", shape(1), 7)
        s.part("teal", poly([(sx(-0.5), 47 + b), (sx(0.5), 47 + b), (sx(0.65), 52 + b), (sx(-0.65), 52 + b)]), 3)
        s.dots(WHITE, [(x - 3, y + b) for y in range(42, 47)] + [(x + 3, y + b) for y in range(42, 48)])
    if look == "future":
        s.part("trim", shape(1, 54 + b), 7)
        s.part("tube", both(box(sx(-0.85), 43 + b, sx(-0.6), 53 + b), box(sx(0.6), 43 + b, sx(0.85), 53 + b)), 3, False)
        s.part("dark", box(x - 6, 43 + b, x + 6, 50 + b), 3)
        s.dots(RAMP["teal"][3], [(i, 45 + b) for i in range(x - 4, x + 1)])
        s.dots((255, 94, 120), [(x + 3, 45 + b), (x + 4, 45 + b)])
        s.dots(RAMP["gold"][2], [(i, 47 + b + (i % 3 == 0)) for i in range(x - 4, x + 5)])
    if look == "festive":
        s.part("red", shape(1), 7)
        s.dots(WHITE, [(i, 44 + b + abs((i - x) % 4 - 2)) for i in range(sx(-0.75), sx(0.75) + 1)])
        s.dots(RAMP["leaf"][3], [(x + d + i, 49 + b + r) for d in (-8, 0, 8) for r, k in enumerate((0, 1, 2)) for i in range(-k, k + 1)])
    if look in ("sundress", "gown", "party"):
        main, frill, wide, hem = {"sundress": ("coat", "trim", 4, 56), "gown": ("berry", "trim", 7, 59), "party": ("navy", "tube", 5, 55)}[look]
        sway = 1 if step > 0 else -1 if step < 0 else 0
        l, e = x - w - wide + sway, x + w + wide + sway
        n = 6
        s.part(frill, both(*[ell(l + 2 + (e - l - 4) * i / n, hem, 4.4, 2.8) for i in range(n + 1)]), 3)
        s.part(main, both(poly([(x - w * 0.75, 45 + b), (x + w * 0.75, 45 + b), (e - 2, 51), (e, hem), (l, hem), (l + 2, 51)])), 8)
        s.part(main, poly([(x - w * 0.7, top), (x + w * 0.7, top), (x + w * 0.75, 48 + b), (x - w * 0.75, 48 + b)]), 4)
        if look == "sundress":
            for i, k in enumerate((-0.95, -0.35, 0.3, 0.9)):
                fx, fy = sx(k) + sway, 52 + (i % 2) * 2
                s.dots(WHITE, [(fx - 1, fy), (fx + 1, fy), (fx, fy - 1), (fx, fy + 1)])
                s.dots((232, 86, 80), [(fx, fy)])
            s.part("red", box(x - w * 0.75, 46 + b, x + w * 0.75, 48 + b), 2)
        if look == "gown":
            s.part("cream", poly([(x - 3, 48 + b), (x + 3, 48 + b), (x + 8 + sway, hem), (x - 8 + sway, hem)]), 4)
            s.part("gold", both(box(x - w * 0.78, 46 + b, x + w * 0.78, 48 + b), ell(x, 47 + b, 2.6, 2.6)), 2)
        if look == "party":
            s.dots(WHITE, [(sx(k) + sway, y) for k, y in ((-1, 53), (-0.6, 50), (-0.2, 53), (0.25, 51), (0.6, 53), (1, 51))])
            s.dots(RAMP["gold"][3], [(sx(k), y + b) for k, y in ((-0.4, 44), (0.1, 45), (0.5, 44), (-0.8 + 0.4, 52), (0.8, 50))])
            s.part("tube", box(x - w * 0.75, 46 + b, x + w * 0.75, 48 + b), 2)
    if look in CITYWEAR:
        citywear(s, look, x, w, b, step, top, shape)
    if look in PARTYWEAR:
        partywear(s, look, x, w, b, step, top, shape)
    if look in SEAWEAR:
        seawear(s, look, x, w, b, step, top, shape)
    if look in BOSSWEAR:
        bosswear(s, look, x, w, b, step, top, shape)
    head(s, hero, b, shut, act, bald)
    if look == "neon":
        s.part("hotpink", both(ell(x - w * 0.6, 42 + b, 6, 3), ell(x + w * 0.6, 42 + b, 6, 3)), 3)
    if look == "starsuit":
        s.part("gold", both(poly([(x, 43 + b), (x - 7, 39 + b), (x - 7, 47 + b)]), poly([(x, 43 + b), (x + 7, 39 + b), (x + 7, 47 + b)])), 3)
    if look == "rider":
        s.part("red", both(ell(x, 42 + b, w * 0.9, 2.8), poly([(x + 2, 42 + b), (x + 9, 43 + b), (x + 6, 51 + b)])), 3)
    if look == "seaking":
        s.part("gold", both(ell(x, 42 + b, w * 0.95, 3)), 3)
    if look == "pearl":
        s.dots(WHITE, [(round(x + d * w * 0.17) + i, 42 + b + (abs(d) < 3) + j) for d in range(-5, 6) for i in (0, 1) for j in (0, 1)])
    if look in ("admiral", "seaking"):
        for d in (-1, 1):
            s.part("gold", ell(x + d * w * 0.95, 44 + b, 5.500, 4), 4)
    if look == "classic" and hero in crew.BODY:
        crew.collar(s, hero, x, w, b)
    if look == "classic" and hero in ("mochi", "boulder"):
        s.part({"mochi": "teal", "boulder": "red"}[hero], both(ell(x, 42 + b, w * 0.95, 3), poly([(x - w * 0.8, 41 + b), (x - w * 0.3, 43 + b), (x - w * 0.6, 51 + b), (x - w, 49 + b)])), 3)
    # things around the neck go over the head's lower edge
    if look == "victorian":
        s.part("red", both(poly([(x, 43 + b), (x - 6, 40 + b), (x - 6, 46 + b)]), poly([(x, 43 + b), (x + 6, 40 + b), (x + 6, 46 + b)])), 3)
    if look == "modern":
        s.part("teal", both(ell(x - w * 0.6, 42 + b, 6, 2.6), ell(x + w * 0.6, 42 + b, 6, 2.6)), 3)
    if look == "future":
        s.part("steel", ell(x, 42 + b, w * 0.9, 2.6), 3)
    if look == "festive":
        s.part("trim", both(ell(x, 42 + b, w * 0.85, 2.6)), 3)
    if look in ("medieval", "gladiator"):
        for d in (-1, 1):
            s.part("steel" if look == "medieval" else "gold", ell(x + d * w * 0.9, 44 + b, 5, 4), 4)
    if look == "party":
        s.dots(WHITE, [(round(x + d * w * 0.16), 42 + b + (abs(d) < 3)) for d in range(-4, 5)])
    # arms, the right one waves
    for d in (-1, 1):
        ax, ay = x + d * w, 45 + b
        hx, hy = hand(hero, d, b, step, act)
        nx, ny = (hy - ay), -(hx - ax)
        k = 3.4 / max(1, math.hypot(nx, ny))
        if look not in BARE:
            s.part(sleeve, both(poly([(ax + nx * k, ay + ny * k), (hx + nx * k, hy + ny * k), (hx - nx * k, hy - ny * k), (ax - nx * k, ay - ny * k)]), ell(ax, ay, 3.4, 3.4)), 4)
        else:
            s.part(paw, both(poly([(ax + nx * k * .8, ay + ny * k * .8), (hx + nx * k * .8, hy + ny * k * .8), (hx - nx * k * .8, hy - ny * k * .8), (ax - nx * k * .8, ay - ny * k * .8)])), 3)
            if look in ("gown", "sundress", "coral", "pearl", "wave", "jelly"):  # puff sleeves
                s.part(sleeve, ell(ax, ay, 4.4, 3.8), 4)
        s.part(paw, ell(hx, hy + (0 if d > 0 and act else 1), 3.4, 3.2), 3)
    return s.finish()


def citywear(s, look, x, w, b, step, top, shape):  # from the shopping street
    sway = 1 if step > 0 else -1 if step < 0 else 0
    dot = lambda color, points: s.dots(color, [(round(px) + i, round(py) + j) for px, py in points for i in (0, 1) for j in (0, 1)])
    if look == "neon":
        s.part("hotpink", shape(1, 55 + b), 7)
        s.part("limey", poly([(x - w * 0.95, 48 + b), (x, 44 + b), (x + w * 0.95, 48 + b), (x + w * 0.95, 51 + b), (x, 47 + b), (x - w * 0.95, 51 + b)]), 2, False)
        s.dots(WHITE, [(x + d * 3, y + b) for d in (-1, 1) for y in range(41, 46)])
    if look == "rider":
        s.part("leather", shape(1, 55 + b), 7)
        s.dots(RAMP["steel"][3], [(round(x + 1 - (y - 41) * 0.2), y + b) for y in range(43, 55)] + [(round(x + d * w * 0.6) + i, 47 + b) for d in (-1, 1) for i in range(-2, 3)])
        s.part("gold", box(x - w * 0.95, 52 + b, x + w * 0.95, 54 + b), 2)
    if look == "starsuit":
        s.part("night", shape(2, 56), 7)
        s.part("trim", poly([(x - 5, top), (x + 5, top), (x, 50 + b)]), 3)
        dot((255, 240, 150), [(x + k * w, y + b) for k, y in ((-0.8, 45), (-0.5, 51), (0.6, 46), (0.85, 52), (0.35, 52), (-0.9, 53))])
        s.dots(RAMP["gold"][3], [(x, y + b) for y in (52, 54)])
    if look == "cloudgown":
        l, e = x - w - 13 + sway, x + w + 13 + sway
        s.part("trim", both(*[ell(l + 3 + (e - l - 6) * i / 6, 58, 6.4, 4) for i in range(7)]), 4)
        s.part("skyblue", poly([(x - w * 0.75, 46 + b), (x + w * 0.75, 46 + b), (e - 3, 57), (l + 3, 57)]), 9)
        s.part("trim", both(ell(x - w * 0.7 + sway, 53, 5, 2.4), ell(x + w * 0.5 + sway, 51, 6, 2.6), ell(x + w * 0.95 + sway, 55, 4, 2)), 2, False)
        s.part("skyblue", poly([(x - w * 0.7, top), (x + w * 0.7, top), (x + w * 0.75, 48 + b), (x - w * 0.75, 48 + b)]), 4)
        for i, ramp in enumerate(("red", "gold", "teal")):
            s.part(ramp, box(x - w * 0.78, 45 + b + i, x + w * 0.78, 46.5 + b + i), 1, False)
    if look == "dino":
        for i in range(3):  # a tail with spikes
            s.part("bill", poly([(x - w - 3 - i * 4, 52 + i * 2), (x - w - 7 - i * 4, 46 + i * 2), (x - w + 1 - i * 4, 49 + i * 2)]), 2)
        s.part("dinog", poly([(x - w * 0.6, 48), (x - w - 15, 57), (x - w - 14, 60), (x - w * 0.4, 58)]), 5)
        s.part("dinog", shape(2, 57), 8)
        s.part("cream", ell(x + 1, 50 + b, w * 0.6, 6.5), 4, False)
        s.dots(RAMP["cream"][0], [(px, y + b) for y in (47, 50, 53) for px in range(round(x - w * 0.4), round(x + w * 0.5))])


def partywear(s, look, x, w, b, step, top, shape):  # for the dance floor
    sway = 1 if step > 0 else -1 if step < 0 else 0
    inside = lambda y: w * 0.75 + (y - top) * w * 0.022
    if look == "disco":  # made of little mirrors
        s.part("mirror", shape(2, 57), 7)
        for j, y in enumerate(range(top + 2, 57, 3)):
            for i, px in enumerate(range(round(x - inside(y)), round(x + inside(y)), 3)):
                c = [None, (255, 120, 200), (110, 230, 255), (255, 226, 110), (255, 255, 255)][(i * 3 + j * 2 + abs(step)) % 5]
                if c:
                    s.dots(c, [(px, y), (px + 1, y)])
        s.part("hotpink", box(x - w * 0.95, 51 + b, x + w * 0.95, 53 + b), 2)
    if look == "banana":
        s.part("peel", poly([(x - w * 0.6, top), (x + w * 0.6, top), (x + w + 2, 50), (x + w * 0.7, 60), (x - w * 0.7, 60), (x - w - 2, 50)]), 8)
        s.dots((176, 116, 40), [(round(x + k * w) + i, y + b) for k, y in ((-0.6, 52), (0.5, 49), (0.7, 55), (-0.2, 56)) for i in (0, 1)])
        for k in (-1.05, -0.4, 0.4, 1.05):  # the peel hangs down around the neck
            s.part("peel", poly([(x + k * w * 0.5 - 4, top), (x + k * w * 0.5 + 4, top), (x + k * w * 1.1 + sway, 50 + b)]), 3)
    if look == "glowbones":
        s.part("night", shape(1, 56), 6)
        glow = (140, 255, 236)
        s.dots(glow, [(x + i, y + b) for y in range(top + 2 - b, 55) for i in (0, 1)])
        for y, k in ((42, 0.6), (45, 0.72), (48, 0.66)):
            s.dots(glow, [(px, y + b + (abs(px - x) > w * k * 0.7)) for px in range(round(x - w * k), round(x + w * k) + 1)])
        s.part("glowb", both(ell(x - 4, 54 + b, 4, 2.4), ell(x + 5, 54 + b, 4, 2.4)), 1, False)
    if look == "tutu":
        for i, c in enumerate(("c_ruby", "c_amber", "peel", "c_jade", "c_sapphire")):
            s.part(c, ell(x + sway, 57.5 - i * 1.9, w + 11 - i * 2.4, 4.2), 2)
        s.part("hotpink", poly([(x - w * 0.7, top), (x + w * 0.7, top), (x + w * 0.85, 49 + b), (x - w * 0.85, 49 + b)]), 5)
        s.part("trim", both(poly([(x, 43 + b), (x - 5, 40 + b), (x - 5, 46 + b)]), poly([(x + 1, 43 + b), (x + 6, 40 + b), (x + 6, 46 + b)])), 1)
    if look == "pineapple":
        s.part("c_amber", ell(x, 50, w + 4, 11), 8)
        s.dots((176, 84, 20), [(px, y) for y in range(41, 60) for px in range(round(x - w - 3), round(x + w + 4)) if ((px - round(x) + y) % 6 == 0 or (px - round(x) - y) % 6 == 0) and ((px - x) / (w + 2.5)) ** 2 + ((y - 50) / 9.6) ** 2 < 1])
        s.part("leaf", both(*[poly([(x + k * w * 0.8 - 4, top - 1), (x + k * w * 0.8 + 4, top - 1), (x + k * w * 1.25 + sway, top + 9 - abs(k) * 3)]) for k in (-1, -0.5, 0, 0.5, 1)]), 3)
    if look == "sharky":
        s.part("sharkb", poly([(x - w * 0.6, 48), (x - w - 13, 44 + sway), (x - w - 9, 52), (x - w - 13, 60 + sway), (x - w * 0.4, 56)]), 4)
        s.part("sharkb", shape(3, 58), 8)
        s.part("trim", ell(x + 1, 52 + b, w * 0.66, 6.4), 4, False)
        s.part("red", poly([(x - w * 0.8, top), (x + w * 0.8, top), (x + w * 0.62, top + 6), (x - w * 0.62, top + 6)]), 2)
        s.dots(WHITE, [(round(x + i * 4) + j, top + 1 + k) for i in range(-3, 4) for k in range(3) for j in range(-1 + (k > 0), 2 - (k > 1)) if abs(i * 4) < w * 0.75])


def seawear(s, look, x, w, b, step, top, shape):  # the flashy ones
    sway = 1 if step > 0 else -1 if step < 0 else 0
    bodice = poly([(x - w * 0.7, top), (x + w * 0.7, top), (x + w * 0.75, 48 + b), (x - w * 0.75, 48 + b)])

    def skirt(ramp, y0, y1, wide0, wide1, depth=7, n=0, frill=None):
        l, e = x - w - wide1 + sway, x + w + wide1 + sway
        if frill:
            s.part(frill, both(*[ell(l + 2 + (e - l - 4) * i / n, y1, (e - l) / n * 0.62, 2.8) for i in range(n + 1)]), 3)
        s.part(ramp, poly([(x - w * 0.75 - wide0, y0), (x + w * 0.75 + wide0, y0), (e, y1), (l, y1)]), depth)

    dot = lambda color, points: s.dots(color, [(round(px) + i, round(py) + j) for px, py in points for i in (0, 1) for j in (0, 1)])
    if look == "mermaid":
        s.part("aqua", both(poly([(x + sway, 57), (x - w - 11 + sway, 53), (x - w - 5 + sway, 62), (x + sway, 61)]), poly([(x + sway, 57), (x + w + 11 + sway, 53), (x + w + 5 + sway, 62), (x + sway, 61)])), 4)
        s.part("aqua", poly([(x - w * 0.85, 46 + b), (x + w * 0.85, 46 + b), (x + w * 0.95, 53), (x + 6 + sway, 60), (x - 6 + sway, 60), (x - w * 0.95, 53)]), 7)
        for r in range(5):
            s.dots(RAMP["aqua"][3], [(px, 49 + r * 2 + b * (r < 2)) for px in range(round(x - w * 0.8 + r), round(x + w * 0.8 - r), 4)])
            s.dots(RAMP["gelly"][2], [(px + 2, 50 + r * 2 + b * (r < 2)) for px in range(round(x - w * 0.8 + r), round(x + w * 0.8 - r - 2), 4)])
        s.part("skin" if False else "gelly", bodice, 4)
        s.part("coralpink", both(ell(x - 5, 45 + b, 5, 3.6), ell(x + 5, 45 + b, 5, 3.6)), 3)
        s.part("gold", box(x - w * 0.8, 47 + b, x + w * 0.8, 49 + b), 2)
    if look == "coral":
        skirt("coralpink", 46 + b, 59, 0, 12, 9, 10, "gold")
        s.part("trim", both(*[ell(x + sway + i * (w + 6) / 3.2, 53, 3.6, 1.8) for i in range(-3, 4)]), 2)
        s.part("coralpink", bodice, 4)
        dot(RAMP["gold"][3], [(x + k * w, y) for k, y in ((-1.2, 57), (-0.4, 57), (0.4, 57), (1.2, 57), (-0.8, 53), (0, 53), (0.8, 53))])
        s.part("gold", both(box(x - w * 0.78, 46 + b, x + w * 0.78, 48 + b), ell(x, 47 + b, 3.4, 3.4)), 2)
    if look == "jelly":
        for i in range(7):
            px = x + (i - 3) * w * 0.42
            s.part("aqua" if i % 2 else "coralpink", poly([(px - 1.500, 53), (px + 1.500, 53), (px + 1.500 + sway * 2 + (i % 2), 62), (px - 1 + sway * 2 + (i % 2), 62)]), 1)
        s.part("gelly", both(ell(x + sway, 53, w + 11, 6), poly([(x - w * 0.75, 46 + b), (x + w * 0.75, 46 + b), (x + w + 10, 53), (x - w - 10, 53)])), 9)
        dot(RAMP["aqua"][3], [(x + k * w, y) for k, y in ((-1.4, 53), (-0.9, 55), (-0.3, 56), (0.3, 56), (0.9, 55), (1.4, 53))])
        dot(WHITE, [(x + k * w, 50) for k in (-0.8, -0.1, 0.7)])
        s.part("gelly", bodice, 4)
        s.part("aqua", box(x - w * 0.78, 46 + b, x + w * 0.78, 48 + b), 2)
    if look == "pearl":
        skirt("trim", 46 + b, 60, 0, 12, 10, 9, "gold")
        s.part("gelly", poly([(x - 4, 48 + b), (x + 4, 48 + b), (x + 9 + sway, 60), (x - 9 + sway, 60)]), 4)
        for y, k in ((51, 1.15), (55, 1.5)):  # strings of pearls
            for d in (-1, 1):
                dot(RAMP["gold"][3] if y == 55 else (255, 214, 240), [(x + d * (w * 0.5 + i * 3.4), y + (1.500 if i % 3 == 1 else 0)) for i in range(int(w * k * 0.62 / 3.4) + 2)])
        s.part("trim", bodice, 4)
        s.part("gold", both(box(x - w * 0.78, 46 + b, x + w * 0.78, 48 + b), ell(x, 47 + b, 3, 3)), 2)
    if look == "wave":
        skirt("deepblue", 46 + b, 59, 0, 12, 9, 10, "trim")
        for i in range(-2, 3):  # rolling waves
            s.part("aqua", ell(x + sway + i * (w + 5) / 2.4, 53, 5, 3), 3)
        s.dots(WHITE, [(round(x + sway + i * (w + 5) / 2.4) + j, 50) for i in range(-2, 3) for j in range(-2, 2)])
        s.part("aqua", bodice, 4)
        dot(WHITE, [(x + k * w, y) for k, y in ((-1.1, 58), (-0.2, 58), (0.8, 58), (-0.7, 54), (0.4, 54))])
        s.part("trim", box(x - w * 0.78, 46 + b, x + w * 0.78, 48 + b), 2)
    if look == "abyss":
        s.part("abyss", shape(2, 56), 7)
        glow = RAMP["aqua"][3]
        s.dots(glow, [(round(x), y + b) for y in range(41, 55)] + [(round(x + d * (4 + (y - 41) * 0.5)), y + b) for d in (-1, 1) for y in range(41, 54)])
        s.dots((255, 110, 220), [(round(x + d * k), 55 + b) for d in (-1, 1) for k in range(2, int(w))] + [(round(x + d * w * 0.8), y + b) for d in (-1, 1) for y in range(44, 52)])
        s.part("aqua", ell(x, 46 + b, 3.4, 3.4), 2)
    if look == "admiral":
        s.part("navy", both(shape(5, 59)), 8)
        s.part("trim", poly([(x - 5, top), (x + 5, top), (x + 4, 59), (x - 4, 59)]), 4)
        s.dots(RAMP["gold"][2], [(round(x + d * (6 + (y - 41) * 0.12)), y) for d in (-1, 1) for y in range(41, 59)] + [(round(x + d * k), 58) for d in (-1, 1) for k in range(7, int(w) + 5)])
        dot(RAMP["gold"][3], [(x + d * 9 - 1, y + b) for d in (-1, 1) for y in (45, 49, 53)])
        s.part("red", poly([(x - w * 0.7, 42 + b), (x - w * 0.4, 41 + b), (x + w * 0.95, 53 + b), (x + w * 0.75, 55 + b)]), 3)
    if look == "seaking":
        s.part("aqua", poly([(x - w * 0.8, top), (x + w * 0.8, top), (x + w + 12 + sway, 60), (x - w - 12 + sway, 60)]), 8)  # the cape
        s.part("gold", shape(1, 56), 7)
        for r in range(4):
            s.dots(RAMP["gold"][0], [(px, 45 + r * 3 + b) for px in range(round(x - w * 0.75) + (r % 2) * 2, round(x + w * 0.75), 4)])
        s.part("aqua", ell(x, 46 + b, 4.4, 4), 3)
        s.dots(WHITE, [(round(x) - 1, 45 + b)])
        s.part("aqua", box(x - w, 52 + b, x + w, 54 + b), 2)


def bosswear(s, look, x, w, b, step, top, shape):  # won from the season bosses
    sway = 1 if step > 0 else -1 if step < 0 else 0
    dot = lambda color, points: s.dots(color, [(round(px) + i, round(py) + j) for px, py in points for i in (0, 1) for j in (0, 1)])
    bloom = lambda px, py, r: both(*[ell(px + r * math.cos(i * 1.257), py + r * math.sin(i * 1.257), r * 0.72, r * 0.72) for i in range(5)])
    cape = lambda ramp, wide, low: s.part(ramp, poly([(x - w * 0.8, top), (x + w * 0.8, top), (x + w + wide + sway, low), (x - w - wide + sway, low)]), 8)
    def shoulders(ramp, spike, size=6):
        for d in (-1, 1):
            px = x + d * w * 1.02
            s.part(spike, both(poly([(px - 3, 42 + b), (px + 3, 42 + b), (px + d * 6, 32 + b)]), poly([(px + d * 2 - 2, 44 + b), (px + d * 2 + 3, 46 + b), (px + d * 11, 38 + b)])), 2)
            s.part(ramp, ell(px, 44 + b, size, 4.6), 4)
    if look == "blossomguard":
        s.part("b_petal", both(*[ell(x + sway + i * (w + 9) / 3.2, 57, 6, 5) for i in range(-3, 4)]), 4)
        s.part("b_moss", both(*[poly([(x + sway + i * (w + 4) / 2.6 - 6, 48 + b), (x + sway + i * (w + 4) / 2.6 + 6, 48 + b), (x + sway + i * (w + 9) / 2.4, 60)]) for i in range(-2, 3)]), 4)
        s.part("b_moss", shape(0, 50 + b), 5)
        s.part("gold", box(x - w * 0.95, 49 + b, x + w * 0.95, 51.5 + b), 2)
        shoulders("b_petal", "b_moss")
        s.part("b_petal", bloom(x, 46 + b, 3.4), 2)
        s.part("gold", ell(x, 46 + b, 1.8, 1.8), 1, False)
        dot(WHITE, [(x + k * w, 57) for k in (-1.2, -0.5, 0.3, 1)])
    if look == "sunmane":
        cape("b_hot", 13, 60)
        s.part("b_sun", both(*[poly([(x + math.sin(a - 0.24) * w * 0.8, 43 + b - math.cos(a - 0.24) * 5), (x + math.sin(a) * (w + 9), 43 + b - math.cos(a) * 11), (x + math.sin(a + 0.24) * w * 0.8, 43 + b - math.cos(a + 0.24) * 5)]) for i in range(10) for a in [i * math.pi / 5 + 0.31]]), 3)
        s.part("gold", shape(1, 56), 7)
        s.part("b_hot", poly([(x - w * 0.5, 50 + b), (x + w * 0.5, 50 + b), (x, 60)]), 3)
        s.part("b_sun", ell(x, 46 + b, 5.4, 5), 3)
        s.part("c_ruby", ell(x, 46 + b, 2.6, 2.6), 1)
        shoulders("gold", "b_sun")
        dot(RAMP["b_sun"][3], [(x + d * w * 0.7, y + b) for d in (-1, 1) for y in (49, 53)])
    if look == "gourdcloak":
        l, e = x - w - 14 + sway, x + w + 14 + sway
        s.part("b_night", poly([(x - w * 0.8, top), (x + w * 0.8, top), (e, 54), *[(l + (e - l) * (1 - i / 10), 61 if i % 2 else 54) for i in range(1, 10)], (l, 54)]), 8)
        s.part("b_gourd", both(ell(x - 6, 50 + b, 7, 8), ell(x + 6, 50 + b, 7, 8), ell(x, 50 + b, 7, 8.6)), 5)
        s.dots(RAMP["c_amber"][3], [(round(x) + d * 5 + i, 47 + b + j) for d in (-1, 1) for i in (-1, 0, 1) for j in range(3 - abs(i))] + [(round(x) + i, 53 + b + (abs(i) % 3 == 0)) for i in range(-6, 7)])
        shoulders("b_gourd", "b_night")
        s.part("gold", ell(x, 42 + b, 3, 2.6), 2)
    if look == "frostplate":
        cape("navy", 11, 60)
        s.part("trim", both(*[ell(x + sway + i * (w + 10) / 3, 59.5, 5, 3) for i in range(-3, 4)]), 3)
        s.part("b_ice", shape(1, 56), 7)
        s.part("trim", poly([(x - w * 0.55, 43 + b), (x + w * 0.55, 43 + b), (x, 53 + b)]), 3)
        s.part("c_sapphire", poly([(x, 42 + b), (x + 4, 46 + b), (x, 51 + b), (x - 4, 46 + b)]), 2)
        s.part("gold", box(x - w, 53 + b, x + w, 55 + b), 2)
        shoulders("b_ice", "c_sapphire", 6.6)
        dot(WHITE, [(x + d * w * 0.72, 48 + b) for d in (-1, 1)])
    if look == "doomplate":  # rusty armour with glowing slime
        cape("dark", 12, 60)
        s.part("rusty", shape(1, 56), 7)
        s.part("steel", both(*[box(x - w * 0.6, 47 + b + i * 4, x + w * 0.6, 49 + b + i * 4) for i in range(2)]), 1)
        s.part("toxic", ell(x, 49 + b, 5, 5), 3)
        dot(RAMP["dark"][0], [(x - 2, 48 + b), (x + 1, 48 + b), (x - 1, 51 + b), (x, 51 + b), (x - 2, 49 + b), (x + 1, 49 + b)])
        shoulders("rusty", "toxic", 6.4)
        s.part("steel", both(*[poly([(x + d * w * 0.95 - 3, 43 + b), (x + d * (w + 5), 32 + b), (x + d * w * 0.95 + 3, 43 + b)]) for d in (-1, 1)]), 2)


def glasses(s, kind, ex, y, x, r, t):  # ex: where the eyes are, one or two
    many = len(ex) > 1
    if many:
        s.part({"hearts": "red", "stars": "gold", "pixels": "leather", "rounds": "wood", "visor": "steel", "cateye": "hotpink"}[kind], box(x - r + 1, y - 1.5, x + r - 1, y + 0.8), 2)
    if kind == "visor":
        x0, x1 = (ex[0] - 7, ex[-1] + 7) if many else (ex[0] - 9, ex[0] + 5)
        s.part("steel", box(x0 - 1, y - 5, x1 + 1, y + 5), 2)
        for i, ramp in enumerate(("hotpink", "gold", "limey", "aqua")):
            s.part(ramp, box(x0, y - 4 + i * 2, x1, y - 2 + i * 2), 2, False)
        s.dots(WHITE, [(round(x0) + 3 + i, y - 3 + j) for i in range(4) for j in (0, 1)])
        return
    for e in ex:
        if kind == "hearts":
            s.part("red", both(ell(e - 2.7, y - 1.6, 3.5, 3.4), ell(e + 2.7, y - 1.6, 3.5, 3.4), poly([(e - 6, y - 0.6), (e + 6, y - 0.6), (e, y + 6)])), 3)
        if kind == "stars":
            s.part("gold", poly([(e + (7.6 if i % 2 == 0 else 3.9) * math.sin(i * math.pi / 5), y - (7.6 if i % 2 == 0 else 3.9) * math.cos(i * math.pi / 5)) for i in range(10)]), 3)
            s.part("tube", ell(e, y, 3, 3), 2, False)
        if kind == "pixels":
            s.part("leather", both(box(e - 6, y - 3, e + 6, y + 1), box(e - 4, y + 1, e + 4, y + 4)), 2)
        if kind == "rounds":
            s.part("gold", ell(e, y, 6, 6), 2)
            s.part("teal", ell(e, y, 4.5, 4.5), 4, False)
        if kind == "cateye":
            d = -1 if many and e == ex[0] else 1
            s.part("hotpink", both(ell(e, y, 6, 4.6), poly([(e, y - 4), (e + d * 9, y - 8), (e + d * 6, y + 1)])), 3)
            s.part("dark", ell(e, y, 3.8, 3), 2, False)
        s.dots(WHITE, [(e - 3, y - 2), (e - 2, y - 2), (e - 3, y - 1)])


def hat(hero, kind, frame):
    b = FRAMES[frame][0]
    x, _, r, t, _ = BODY[hero]
    t += b
    k = r / 20
    s = Sprite()
    if kind == "laurel":
        for d in (-1, 1):
            for i in range(6):
                a = 0.25 + i * 0.21
                px, py = x + d * (r + 0.5) * math.cos(a), t + 16 - 17 * math.sin(a)
                s.part("leaf" if i % 2 else "gold", poly([(px - 4, py), (px, py - 3), (px + 4, py - 1), (px, py + 3)]), 2)
    if kind == "crown":
        s.part("gold", poly([(x - 12 * k, t + 5), (x - 14 * k, t - 7), (x - 6 * k, t - 2), (x, t - 10), (x + 6 * k, t - 2), (x + 14 * k, t - 7), (x + 12 * k, t + 5)]), 5)
        s.part("red", ell(x, t, 2.6, 2.6), 2)
        for d in (-1, 1):
            s.part("teal", ell(x + d * 7 * k, t + 1.5, 1.8, 1.8), 2)
    if kind == "seacrown":  # coral and gold
        for i, (px, up) in enumerate(((-13, 3), (-7, 5), (0, 6.500), (7, 5), (13, 3))):
            s.part("coralpink" if i % 2 == 0 else "aqua", poly([(x + (px - 2.500) * k, t + 3), (x + (px * 1.25 - 1.500) * k, t - up), (x + (px * 1.25 + 1.500) * k, t - up), (x + (px + 2.500) * k, t + 3)]), 2)
            s.part("trim", ell(x + px * 1.25 * k, t - up, 2.6, 2.6), 2)
        s.part("gold", both(box(x - 14 * k, t + 1, x + 14 * k, t + 6)), 3)
        s.part("aqua", ell(x, t + 3, 3.2, 3.2), 2)
    if kind == "jellyhat":
        for i in range(6):
            px = x + (i - 2.500) * 6.2 * k
            s.part("aqua" if i % 2 else "coralpink", poly([(px - 1.500, t + 4), (px + 1.500, t + 4), (px + 1 + (i % 2), t + 11), (px - 1 + (i % 2), t + 11)]), 1)
        s.part("gelly", both(ell(x, t + 1, 18 * k, 9), box(x - 18 * k, t + 1, x + 18 * k, t + 5)), 10)
        s.dots(RAMP["aqua"][3], [(round(x + i * 5 * k) + j, t + 3) for i in range(-3, 4) for j in (0, 1)])
        s.part("trim", ell(x - 7 * k, t - 3, 4, 2.2), 2, False)
    if kind == "shell":
        q = x + 10 * k
        s.part("coralpink", poly([(q, t + 9)] + [(q + math.cos(math.pi * (1 + i / 8)) * 11, t + 1 + math.sin(math.pi * (1 + i / 8)) * 9) for i in range(9)]), 6)
        s.dots(RAMP["coralpink"][0], [(round(q + (i - 1.500) * 4 * j / 6), t + 7 - j) for i in range(4) for j in range(1, 10)])
        s.part("trim", ell(q, t + 7, 3, 3), 2)
    if kind == "bowler":
        s.part("dark", both(ell(x, t - 1, 13 * k, 9), box(x - 13 * k, t - 1, x + 13 * k, t + 4)), 8)
        s.part("red", box(x - 13 * k, t, x + 13 * k, t + 4), 3)
        s.part("dark", ell(x, t + 5, 20 * k, 3.2), 3)
    if kind == "shades":
        s.part("bill", poly([(x - r + 1, t + 9), (x - 8, t + 4), (x + 8, t + 4), (x + r - 1, t + 9), (x + r - 1, t + 12), (x + 8, t + 7.5), (x - 8, t + 7.5), (x - r + 1, t + 12)]), 3)
        ex, ey = EYES[hero]
        s.part("gold", box(ex[0], ey - 1 + b, ex[1], ey + b), 2)
        for e in ex:
            s.part("gold", ell(e, ey + b, 6, 5.5), 3)
            s.part("tube", ell(e, ey + b, 4.2, 3.8), 5, False)
            s.dots(WHITE, [(e - 2, ey - 2 + b), (e - 1, ey - 2 + b), (e - 2, ey - 1 + b)])
    if kind in CITYHATS:
        ex, ey = EYES[hero]
        glasses(s, kind, ex, ey + b, x, r, t)
    if kind == "cap":
        s.part("tube", both(ell(x, t + 3, 17 * k, 9), box(x - 17 * k, t + 3, x + 17 * k, t + 6)), 8)
        s.part("gold", poly([(x - 4, t - 6), (x + 5, t - 6), (x + 8, t + 5), (x - 7, t + 5)]), 4, False)
        s.part("teal", box(x - 17 * k, t + 3, x + 17 * k, t + 7), 3)
        s.part("teal", ell(x - 17 * k, t + 6, 9, 2.6), 3)
    if kind == "headphones":
        arc = [(x + (r + 1) * math.cos(a), t + 16 - 19 * math.sin(a)) for a in [i / 16 * math.pi for i in range(17)]]
        s.part("steel", poly(arc + [(x + (r - 2) * math.cos(a), t + 16 - 15.500 * math.sin(a)) for a in [i / 16 * math.pi for i in range(16, -1, -1)]]), 3)
        for d in (-1, 1):
            s.part("tube", ell(x + d * r, t + 18, 4.5, 7), 5)
            s.part("teal", ell(x + d * (r + 1), t + 18, 2, 4), 2)
    if kind == "antenna":
        for d in (-1, 1):
            s.part("steel", poly([(x + d * 7, t + 5), (x + d * 9, t + 5), (x + d * 13, t - 5), (x + d * 11, t - 5)]), 2)
            s.part("teal", ell(x + d * 12, t - 6, 3.4, 3.4), 3)
        s.part("trim", poly([(x - r + 1, t + 10), (x - 9, t + 3), (x + 9, t + 3), (x + r - 1, t + 10), (x + r - 1, t + 14), (x + 9, t + 7), (x - 9, t + 7), (x - r + 1, t + 14)]), 3)
        s.part("red", ell(x, t + 5, 2.6, 2.6), 2)
    if kind == "helmet":
        s.part("red", both(ell(x - 1, t - 5, 15 * k, 6), poly([(x - 15 * k, t - 6), (x - 18 * k, t + 8), (x - 11 * k, t + 6)])), 6)
        s.part("gold", both(ell(x, t + 5, 18 * k, 11), box(x - 18 * k, t + 5, x + 18 * k, t + 9)), 8)
        s.part("gold", box(x - 19 * k, t + 7, x + 19 * k, t + 11), 3)
        for d in (-1, 1):
            s.part("gold", poly([(x + d * 19 * k, t + 9), (x + d * 14 * k, t + 9), (x + d * 13 * k, t + 25), (x + d * 17 * k, t + 28), (x + d * 20 * k, t + 22)]), 4)
        s.part("red", ell(x, t + 9, 2.600, 2.600), 2)
    if kind == "bow":
        q = x - 9 * k
        s.part("red", both(poly([(q, t + 3), (q - 11, t - 5), (q - 12, t + 9)]), poly([(q, t + 3), (q + 11, t - 6), (q + 12, t + 8)])), 5)
        s.part("red", ell(q, t + 2, 3.4, 3.6), 3)
    if kind == "santa":
        s.part("red", poly([(x - 15 * k, t + 5), (x - 11 * k, t - 4), (x + 2, t - 9), (x + 14, t - 6), (x + 21, t + 3), (x + 19, t + 6), (x + 12 * k, t + 5)]), 7)
        s.part("trim", ell(x + 21, t + 7, 4.2, 4.2), 4)
        s.part("trim", both(*[ell(x + i * 5.6 * k, t + 6 + abs(i) * 0.7, 4.4, 3.6) for i in range(-3, 4)]), 4)
    return s.finish()


def hair(hero, name, frame):
    kind, _, colour = name.partition("-")
    c = COLOURS[colour]
    b = FRAMES[frame][0]
    sway = FRAMES[frame][2] / 3
    x, _, r, t, _ = BODY[hero]
    t += b
    s = Sprite()
    if hero == "boulder":
        x -= 2
    brow = t + {"pip": 14, "mochi": 11, "boulder": 9, "tock": 12, "miso": 12, "comet": 12}[hero]
    arc = lambda grow=0, low=20: [(x + (r + 1 + grow) * math.cos(a), t + low - (low + 2 + grow) * math.sin(a)) for a in [math.pi * (1 - i / 16) for i in range(17)]]
    zig = [(x + r - 3, brow + 6), (x + r * 0.62, brow - 2), (x + r * 0.35, brow + 2), (x + r * 0.05, brow - 3), (x - r * 0.3, brow + 2), (x - r * 0.6, brow - 2), (x - r + 3, brow + 6)]
    lock = lambda d, low, wide=5: poly([(x + d * (r + 2), t + 12), (x + d * (r - wide + 1), t + 13), (x + d * (r - wide + 1), t + low - 3), (x + d * r + sway, t + low), (x + d * (r + 3), t + low - 5)])
    if kind == "bob":
        s.part(c, both(lock(-1, 31, 6), lock(1, 31, 6)), 5)
        s.part(c, poly(arc() + zig), 8)
    if kind == "spiky":
        s.part(c, poly([(x - r - 2, t + 18), (x - r - 6, t + 7), (x - r + 2, t + 6), (x - 15, t - 5), (x - 6, t), (x - 1, t - 9), (x + 6, t), (x + 15, t - 6), (x + r - 2, t + 5), (x + r + 6, t + 6), (x + r + 1, t + 17)] + zig), 7)
    if kind == "long":
        s.part(c, both(lock(-1, 45, 7), lock(1, 45, 7)), 6)
        s.part(c, poly(arc() + [(x + r - 3, brow + 6), (x + 3, brow - 3), (x - r + 3, brow + 6)]), 8)
    if kind == "buns":
        for d in (-1, 1):
            s.part(c, ell(x + d * 13, t - 1, 7, 7), 6)
            s.part("red", ell(x + d * 11, t + 5, 4, 2), 2)
        s.part(c, poly(arc() + zig), 8)
    if kind == "curls":
        for i in range(11):
            a = math.pi * (1.08 - i / 10 * 1.16)
            s.part(c, ell(x + (r + 1) * math.cos(a), t + 17 - 19 * math.sin(a), 7, 7), 6)
        s.part(c, both(*[ell(x + i * 6.500, t + 5 + abs(i), 6, 5.500) for i in range(-2, 3)]), 6, False)
    if kind == "ponytail":
        s.part(c, both(ell(x - r - 4 - sway, t + 18, 6, 11), poly([(x - r - 9, t + 22), (x - r + 1, t + 22), (x - r - 7 - sway * 2, t + 38)])), 6)
        s.part("teal", ell(x - r - 1, t + 9, 3.500, 3.500), 3)
        s.part(c, poly(arc() + [(x + r - 3, brow + 7), (x + r * 0.5, brow - 1), (x - r * 0.4, brow + 2), (x - r + 3, brow + 4)]), 8)
    if kind == "mohawk":
        s.part(c, poly([(x - 8, t + 6), (x - 13, t - 3), (x - 6, t - 3), (x - 6, t - 9), (x, t - 5), (x + 4, t - 10), (x + 6, t - 3), (x + 13, t - 4), (x + 8, t + 6), (x + 3, brow), (x - 3, brow)]), 6)
    if kind == "braids":
        for d in (-1, 1):
            for i in range(4):
                s.part(c, ell(x + d * (r + 1) + sway * i * 0.3, t + 21 + i * 6, 4.6 - i * 0.4, 4), 4)
            s.part("red", ell(x + d * (r + 1) + sway, t + 43, 3.200, 2.200), 2)
        s.part(c, poly(arc() + [(x + r - 3, brow + 6), (x + r * 0.5, brow + 1), (x, brow - 5), (x - r * 0.5, brow + 1), (x - r + 3, brow + 6)]), 8)
    return s.finish()


def weapon(hero, kind, frame):
    b, _, step, act = FRAMES[frame]
    hx, hy = hand(hero, 1, b, step, act)
    hy += 0 if act else 1
    turn = math.radians((14, 50, 24)[act] if kind not in ("blaster", "bow") else (90, 62, 50)[act] - (14 if kind == "bow" else 0))
    ux, uy = math.sin(turn), -math.cos(turn)
    # along the weapon, and across it
    at = lambda a, c=0: (hx + ux * a - uy * c, hy + uy * a + ux * c)
    bar = lambda a0, a1, w: poly([at(a0, -w), at(a1, -w), at(a1, w), at(a0, w)])
    dot = lambda a, c, p, q=None: ell(*at(a, c), p, q or p)
    s = Sprite()
    if kind == "blaster":
        s.part("tube", both(bar(-5, 9, 4), dot(-5, 0, 4)), 5)
        s.part("trim", bar(2, 5, 4), 3, False)
        s.part("tube", poly([at(8, -4), at(14, -7), at(14, 7), at(8, 4)]), 4)
        s.part("coat", bar(13, 15, 7), 2)
    if kind == "brolly":
        s.part("wood", bar(-9, 25, 1.200), 2)
        s.part("red", poly([at(27, 0), at(20, -6), at(5, -5), at(7, -1.500), at(4, 1), at(7, 3), at(5, 6), at(20, 6)]), 6)
        s.part("gold", dot(28, 0, 1.800), 2)
    if kind == "steamer":
        s.part("wood", bar(-12, 20, 1.500), 2)
        s.part("wood", bar(17, 22, 8), 4)
        s.part("gold", bar(22, 25, 8.500), 3)
        s.part("cream", both(dot(27, -4, 3.800), dot(27, 4, 3.800), dot(29, 0, 4)), 4)
    if kind == "chopsticks":
        for d in (-1, 1):
            s.part("red", poly([at(-6, d * 1.500), at(28, d * 6), at(28, d * 3.200), at(-6, d * 0.200)]), 2)
            s.part("gold", poly([at(20, d * 4.900), at(24, d * 5.400), at(24, d * 2.700), at(20, d * 2.200)]), 2, False)
    if kind == "spear":
        s.part("navy", bar(-12, 18, 1.500), 2)
        s.part("gold", dot(17, 0, 5.500), 4)
        s.part("trim", dot(17, 0, 3.200), 3, False)
        s.part("steel", poly([at(21, -4), at(32, 0), at(21, 4)]), 3)
        s.dots(OUT, [tuple(round(v) for v in at(*p)) for p in ((17, 0), (18, 0), (19, 0), (17, 1))])
    if kind == "gear":
        s.part("wood", bar(-6, 9, 1.800), 2)
        teeth = [dot(17 + 8.500 * math.cos(i * math.pi / 4), 8.500 * math.sin(i * math.pi / 4), 2.600) for i in range(8)]
        s.part("gold", both(dot(17, 0, 8), *teeth), 5)
        s.part("teal", dot(17, 0, 3.500), 3)
    if kind == "ladle":
        s.part("steel", bar(-10, 18, 1.300), 2)
        s.part("steel", dot(22, 0, 7.500), 5)
        s.part("bill", dot(23, 0, 4.500, 3.500), 3)
    if kind == "pin":
        s.part("red", both(bar(-8, 4, 1.800), bar(22, 27, 1.800), dot(27, 0, 2.400)), 2)
        s.part("wood", both(bar(5, 22, 5), dot(5, 0, 5), dot(22, 0, 5)), 5)
    if kind == "bow":  # a candy cane, strung, with an arrow on it
        arc = lambda r, a: at(-9 + r * math.cos(math.radians(a)), r * math.sin(math.radians(a)))
        for a in range(-72, 72, 18):
            s.part("red" if (a // 18) % 2 else "trim", poly([arc(11, a), arc(11, a + 19), arc(14.500, a + 19), arc(14.500, a)]), 2)
        (x0, y0), (x1, y1) = arc(11, -68), arc(11, 68)
        s.dots((255, 248, 234), [(round(x0 + (x1 - x0) * i / 26), round(y0 + (y1 - y0) * i / 26)) for i in range(27)])
        s.part("wood", bar(-6, 11, 0.900), 1)
        s.part("steel", poly([at(10, -3), at(16, 0), at(10, 3)]), 2)
    if kind == "sling":
        s.part("wood", both(bar(-8, 7, 2), poly([at(5, -2), at(8, -2), at(18, -8.500), at(16, -11), at(4, -3)]), poly([at(5, 2), at(8, 2), at(18, 8.500), at(16, 11), at(4, 3)])), 3)
        s.part("dark", poly([at(17, -10), at(19, -9), at(15, 0), at(19, 9), at(17, 10), at(12, 0)]), 2)
        s.part("red", dot(15, 0, 3.600), 3)
        s.part("leaf", dot(18.500, 0, 1.500, 1.200), 1)
    if kind == "rubyblade":
        s.part("gold", both(bar(-7, 2, 1.8), dot(-8, 0, 2.6)), 2)
        s.part("c_ruby", poly([at(3, -4), at(26, -5), at(36, 0), at(26, 5), at(3, 4)]), 5)
        s.dots(WHITE, [tuple(round(v) for v in at(a, -1.5)) for a in range(6, 32)])
        s.part("gold", both(bar(1, 4, 8), dot(2.5, -8, 2.2), dot(2.5, 8, 2.2)), 3)
        s.part("c_amber", dot(2.5, 0, 2.4), 1)
    if kind == "jadespear":
        s.part("gold", bar(-13, 20, 1.4), 2)
        s.part("c_jade", both(poly([at(18, -3), at(26, -7), at(39, 0), at(26, 7), at(18, 3)])), 5)
        s.part("c_jade", both(poly([at(17, -2), at(12, -9), at(23, -5)]), poly([at(17, 2), at(12, 9), at(23, 5)])), 2)
        s.dots(WHITE, [tuple(round(v) for v in at(a, -1)) for a in range(22, 36)])
    if kind == "sapphirehammer":
        s.part("gold", bar(-10, 20, 1.7), 2)
        s.part("c_sapphire", both(poly([at(15, -13), at(28, -13), at(31, -8), at(31, 8), at(28, 13), at(15, 13), at(12, 8), at(12, -8)])), 7)
        s.part("gold", bar(12, 31, 2.6), 2)
        s.dots(WHITE, [tuple(round(v) for v in at(27, c)) for c in list(range(-10, -3)) + list(range(4, 9))])
    if kind == "amethystscythe":
        s.part("gold", bar(-13, 27, 1.4), 2)
        s.part("c_amethyst", poly([at(24, 2), at(31, -3), at(33, -12), at(28, -21), at(19, -26), at(24, -17), at(24, -9), at(20, -2)]), 5)
        s.part("c_prism", dot(26, 0, 3.4), 2)
        s.dots(WHITE, [tuple(round(v) for v in at(30 - abs(c + 10) * 0.25, c)) for c in range(-19, -4)])
    if kind == "prismwand":
        s.part("gold", bar(-9, 13, 1.6), 2)
        s.part("gold", poly([at(12, -7), at(16, -5), at(16, 5), at(12, 7), at(10, 0)]), 2)
        s.part("c_prism", poly([at(14, -4), at(22, -7), at(34, 0), at(22, 7), at(14, 4)]), 5)
        s.part("c_ruby", dot(19, -10, 2.4), 1)
        s.part("c_jade", dot(19, 10, 2.4), 1)
        s.part("c_sapphire", dot(29, -8, 2), 1)
        s.part("c_amber", dot(29, 8, 2), 1)
    if kind == "bloomblade":
        s.part("b_moss", both(bar(-9, 3, 1.8), poly([at(-4, 2), at(-8, 8), at(-1, 4)])), 2)
        s.part("b_petal", poly([at(3, -3), at(12, -8), at(24, -6), at(38, 0), at(24, 6), at(12, 8), at(3, 3)]), 5)
        s.part("c_jade", bar(3, 32, 1.4), 1, False)
        s.dots(WHITE, [tuple(round(v) for v in at(a, -4)) for a in range(10, 27, 2)])
        s.part("b_petal", both(*[dot(3 + 6 * math.cos(i * 1.257), 6 * math.sin(i * 1.257), 4) for i in range(5)]), 3)
        s.part("gold", dot(3, 0, 2.6), 1)
    if kind == "sunflare":
        s.part("b_hot", bar(-9, 2, 1.9), 2)
        s.part("c_amber", poly([at(2, -5), at(9, -9), at(13, -5), at(20, -9), at(25, -5), at(39, 0), at(25, 5), at(20, 9), at(13, 5), at(9, 9), at(2, 5)]), 5)
        s.part("b_hot", poly([at(3, -2), at(28, 0), at(3, 2)]), 1, False)
        s.dots(WHITE, [tuple(round(v) for v in at(a, -3)) for a in range(8, 30, 2)])
        s.part("gold", both(*[poly([at(2 + 3 * math.cos(t - 0.4), 4 * math.sin(t - 0.4)), at(2 + 9 * math.cos(t), 10 * math.sin(t)), at(2 + 3 * math.cos(t + 0.4), 4 * math.sin(t + 0.4))]) for i in range(8) for t in [i * math.pi / 4]], dot(2, 0, 4.5)), 3)
        s.part("c_ruby", dot(2, 0, 2.4), 1)
    if kind == "gourdscythe":
        s.part("dark", bar(-14, 28, 1.7), 2)
        s.part("c_amber", poly([at(23, 3), at(32, -2), at(35, -12), at(30, -23), at(19, -30), at(25, -19), at(25, -9), at(20, -2)]), 5)
        s.part("b_gourd", both(dot(26, -3, 5, 5), dot(26, 3, 5, 5), dot(26, 0, 5.4, 5.4)), 4)
        s.dots(RAMP["c_amber"][3], [tuple(round(v) for v in at(27 - k, c)) for c in (-3, 3) for k in (0, 1)] + [tuple(round(v) for v in at(23.5, c)) for c in range(-3, 4)])
        s.dots(WHITE, [tuple(round(v) for v in at(32 - abs(c + 11) * 0.25, c)) for c in range(-23, -5)])
    if kind == "glacierhammer":
        s.part("navy", bar(-12, 20, 1.9), 2)
        s.part("b_ice", both(poly([at(14, -10), at(30, -10), at(33, -5), at(33, 5), at(30, 10), at(14, 10), at(11, 5), at(11, -5)]), poly([at(15, -9), at(22, -20), at(29, -9)]), poly([at(15, 9), at(22, 20), at(29, 9)]), poly([at(30, -5), at(40, 0), at(30, 5)])), 6)
        s.part("gold", bar(11, 33, 2.4), 2)
        s.part("c_sapphire", dot(22, 0, 4), 2)
        s.dots(WHITE, [tuple(round(v) for v in at(28, c)) for c in list(range(-9, -4)) + list(range(5, 9))])
    if kind == "plaguesaw":  # a big round saw that drips slime
        s.part("dark", bar(-13, 14, 2), 2)
        s.part("steel", both(*[poly([at(25 + 9 * math.cos(t - 0.26), 9 * math.sin(t - 0.26)), at(25 + 17 * math.cos(t), 17 * math.sin(t)), at(25 + 9 * math.cos(t + 0.3), 9 * math.sin(t + 0.3))]) for i in range(10) for t in [i * math.pi / 5]], dot(25, 0, 12)), 4)
        s.part("toxic", dot(25, 0, 7.4), 4)
        s.part("dark", both(dot(24, -2.6, 1.7), dot(24, 2.6, 1.7)), 1, False)
        s.part("rusty", bar(6, 15, 3.4), 2)
        s.dots(WHITE, [tuple(round(v) for v in at(33, c)) for c in range(-6, 2)])
    if kind == "kingsword":  # broad, white gold, with a blue heart
        s.part("c_ruby", bar(-9, 2, 1.9), 2)
        s.part("gold", dot(-10, 0, 3.4), 2)
        s.part("c_prism", poly([at(3, -5.6), at(29, -6.6), at(43, 0), at(29, 6.6), at(3, 5.6)]), 5)
        s.part("c_sapphire", poly([at(6, -1.8), at(31, -1.6), at(37, 0), at(31, 1.6), at(6, 1.8)]), 2, False)
        s.part("gold", both(poly([at(0, -4), at(2, -13), at(7, -15), at(5, -4)]), poly([at(0, 4), at(2, 13), at(7, 15), at(5, 4)]), bar(0, 6, 5)), 3)
        s.part("c_ruby", dot(3, 0, 3), 2)
    if kind == "novablade":  # two blades of light
        s.part("dark", bar(-10, 4, 2.1), 2)
        for d in (-1, 1):
            s.part("c_amethyst" if d < 0 else "c_sapphire", poly([at(4, d * 1.4), at(9, d * 9), at(27, d * 8), at(42, d * 1.2), at(28, d * 2)]), 3)
        s.part("c_prism", bar(4, 34, 1.3), 1, False)
        s.part("gold", poly([at(3 + r * math.cos(i * math.pi / 4), r * math.sin(i * math.pi / 4)) for i in range(8) for r in [4 if i % 2 else 8.5]]), 3)
        s.part("c_amethyst", dot(3, 0, 2.6), 1)
    if kind == "starstaff":
        s.part("navy", bar(-15, 20, 1.6), 2)
        s.part("gold", both(bar(17, 20, 4), dot(-15, 0, 2.6)), 2)
        for t0 in (-2.1, 2.1):
            s.part("gold", poly([at(29 + 13 * math.cos(t0 + k * (.24 if t0 < 0 else -.24)), 13 * math.sin(t0 + k * (.24 if t0 < 0 else -.24))) for k in range(7)] + [at(29 + 9.4 * math.cos(t0 + k * (.24 if t0 < 0 else -.24)), 9.4 * math.sin(t0 + k * (.24 if t0 < 0 else -.24))) for k in range(6, -1, -1)]), 2)
        s.part("c_prism", poly([at(30 + r * math.cos(i * math.pi / 5), r * math.sin(i * math.pi / 5)) for i in range(10) for r in [4.4 if i % 2 else 10]]), 4)
        s.part("c_sapphire", dot(30, 0, 2.6), 1)
    if kind == "phoenixstaff":
        s.part("dark", bar(-15, 20, 1.7), 2)
        for d in (-1, 1):
            s.part("b_hot", poly([at(16, d * 2), at(20, d * 12), at(30, d * 17), at(28, d * 10), at(37, d * 11), at(32, d * 5), at(24, d * 2)]), 3)
            s.part("c_amber", poly([at(18, d * 2), at(22, d * 8), at(29, d * 11), at(27, d * 6)]), 2, False)
        s.part("c_ruby", dot(26, 0, 6.6), 4)
        s.part("c_amber", poly([at(31, -4), at(43, 0), at(31, 4)]), 2)
        s.dots(WHITE, [tuple(round(v) for v in at(28 - k, -3)) for k in range(4)])
        s.part("gold", bar(15, 18, 4), 2)
    if kind == "wand":
        s.part("navy", bar(-9, 13, 1.400), 2)
        s.part("tube", dot(12, 0, 2.400), 2)
        s.part("gold", poly([at(20 + r * math.cos(i * math.pi / 5), r * math.sin(i * math.pi / 5)) for i in range(10) for r in [4 if i % 2 else 9.500]]), 5)
        s.part("trim", dot(20, 0, 2), 1, False)
    paw = BODY[hero][4]
    s.part(paw, ell(hx, hy, 3.4, 3.2), 3)
    return s.finish()


def sheet(job):
    folder, hero, name = job
    draw = {"clothes": dressed, "hat": hat, "hair": hair, "weapon": weapon}[folder]
    out = Image.new("RGBA", (N * len(FRAMES), N))
    for i in range(len(FRAMES)):
        out.paste(draw(hero, name, i), (i * N, 0))
    out.save(f"outfits/{folder}-{hero}-{name}.png")


if __name__ == "__main__":
    os.makedirs("outfits", exist_ok=True)
    with Pool(4) as pool:
        jobs = [("clothes", h, n) for h in BODY for n in ["classic", *CLOTHES, *SEAWEAR, *CITYWEAR, *PARTYWEAR, *BOSSWEAR]] + [("clothes", "pip", n + "-bald") for n in ["classic", *CLOTHES, *SEAWEAR, *CITYWEAR, *PARTYWEAR, *BOSSWEAR]]
        jobs += [("hat", h, n) for h in BODY for n in [*HATS, *SEAHATS, *CITYHATS]] + [("weapon", h, n) for h in BODY for n in [*WEAPONS, *GEMARMS, *BOSSARMS, *CROWNARMS]]
        jobs += [("hair", h, f"{n}-{c}") for h in BODY for n in HAIR for c in COLOURS]
        if sys.argv[1:] == ["sea"]:  # only what the deep sea shop sells
            jobs = [job for job in jobs if job[2].split("-")[0] in SEAWEAR + SEAHATS]
            sys.argv = sys.argv[:1]
        if sys.argv[1:] == ["city"]:
            jobs = [job for job in jobs if job[2].split("-")[0] in CITYWEAR + CITYHATS + GEMARMS]
            sys.argv = sys.argv[:1]
        if sys.argv[1:] == ["party"]:
            jobs = [job for job in jobs if job[2].split("-")[0] in PARTYWEAR and job[0] == "clothes" and job[2].split("-")[-1] in (*PARTYWEAR, "bald")]
            sys.argv = sys.argv[:1]
        if sys.argv[1:] == ["boss"]:
            jobs = [job for job in jobs if job[2].split("-")[0] in BOSSWEAR + BOSSARMS]
            sys.argv = sys.argv[:1]
        if sys.argv[1:] == ["crown"]:
            jobs = [job for job in jobs if job[2] in CROWNARMS]
            sys.argv = sys.argv[:1]
        only = sys.argv[1:]  # for example: python draw_outfits.py hair weapon
        pool.map(sheet, [job for job in jobs if (job[0] in only or not set(only) - set(BODY)) and (job[1] in only or not set(only) & set(BODY))], 4)  # or one hero: python draw_outfits.py miso hair
    if set(only) & set(BODY):
        sys.exit()
    view = Image.new("RGB", (N * len(SEAWEAR), N * len(BODY)), (44, 96, 150))
    for r, hero in enumerate(BODY):
        for i, cloth in enumerate(SEAWEAR):
            for path in (f"outfits/clothes-{hero}-{cloth}.png", f"outfits/hat-{hero}-{SEAHATS[i % 3]}.png"):
                im = Image.open(path).crop((0, 0, N, N))
                view.paste(im, (i * N, r * N), im)
    view.resize((view.width * 2, view.height * 2), 0).save("sea-outfits-preview.png")
    pairs = ["laurel", "crown", "bowler", "shades", "cap", "antenna", "santa", "bow", "crown", "headphones", "helmet"]
    view = Image.new("RGB", (N * len(CLOTHES), N * len(BODY)), (142, 208, 196))
    for r, hero in enumerate(BODY):
        for i, (cloth, top) in enumerate(zip(CLOTHES, pairs)):
            for path in (f"outfits/clothes-{hero}-{cloth}.png", f"outfits/hat-{hero}-{top}.png"):
                im = Image.open(path).crop((0, 0, N, N))
                view.paste(im, (i * N, r * N), im)
    view.resize((view.width * 2, view.height * 2), 0).save("outfits-preview.png")
    view = Image.new("RGB", (N * len(WEAPONS), N * len(BODY)), (142, 208, 196))
    for r, hero in enumerate(BODY):
        for i, (cut, item) in enumerate(zip([*HAIR, *HAIR], WEAPONS)):
            look = ["classic", *CLOTHES][(i + r * 3) % 12] + ("-bald" if hero == "pip" else "")
            for path in (f"clothes-{hero}-{look}", f"hair-{hero}-{cut}-{list(COLOURS)[(i + r) % 6]}", f"weapon-{hero}-{item}"):
                im = Image.open(f"outfits/{path}.png").crop((0, 0, N, N))
                view.paste(im, (i * N, r * N), im)
    view.resize((view.width * 2, view.height * 2), 0).save("hair-weapons-preview.png")
