"""Draws Mochi, Boulder and Tock, original animal heroes that match Pip.
Run: python draw_animals.py"""
from PIL import Image
from draw_pip import N, OUT, RAMP, Sprite, both, ell, pip, poly

WHITE = (255, 255, 255)
RAMP.update({
    "berry": [(150, 54, 92), (206, 84, 112), (242, 128, 138), (255, 176, 168)],
    "cream": [(206, 160, 160), (240, 206, 190), (255, 238, 218), (255, 252, 242)],
    "teal": [(30, 92, 104), (40, 138, 138), (76, 188, 170), (150, 226, 196)],
    "stone": [(78, 84, 132), (112, 126, 172), (152, 172, 206), (196, 214, 232)],
    "red": [(134, 36, 66), (190, 52, 70), (232, 86, 80), (255, 140, 112)],
    "steel": [(104, 104, 140), (158, 162, 188), (206, 212, 224), (246, 250, 252)],
    "navy": [(40, 42, 92), (54, 66, 132), (76, 100, 176), (122, 154, 218)],
    "gold": [(168, 92, 40), (222, 148, 48), (252, 204, 82), (255, 240, 150)],
})


def eyes(s, xs, y, shut=False, sleepy=False):
    for x in xs:
        if shut:
            s.dots(OUT, [(x - 1, y + 2), (x, y + 3), (x + 1, y + 3), (x + 2, y + 2)])
            continue
        top = y + 2 if sleepy else y
        s.dots(OUT, [(x + i, j) for j in range(top, y + 6) for i in range(3)] + [(x - 1, j) for j in range(top, y + 5)])
        s.dots((92, 62, 150), [(x, y + 4), (x + 1, y + 4), (x + 1, y + 5)])
        s.dots(WHITE, [(x, top + 1), (x + 1, top + 1), (x, top + 2)] if not sleepy else [(x, top + 1), (x + 1, top + 1)])
        if sleepy:
            s.dots(OUT, [(x - 2, top), (x + 3, top)])


def blush(s, xs, y):
    s.dots((244, 112, 122), [(x + i, y + j) for x in xs for i in range(3) for j in range(2)])


def smile(s, x, y, wide=False):
    s.dots(OUT, [(x - 2, y), (x - 1, y + 1), (x, y), (x + 1, y + 1), (x + 2, y)])
    if wide:
        s.dots((206, 68, 88), [(x - 1, y + 2), (x, y + 1), (x, y + 2), (x + 1, y + 2), (x, y + 3)])


def dumpling(s, x, y):
    s.part("cream", both(ell(x, y, 6, 4.8), ell(x, y - 4, 2, 2)), 5)
    s.dots(RAMP["cream"][0], [(x - 2, y - 2), (x, y - 3), (x, y - 2), (x + 2, y - 2)])


def mochi(b=0, shut=False, act=0):
    s = Sprite()
    s.part("berry", both(ell(12, 43 - b, 9, 11), ell(16, 50, 9, 7)), 9)  # tail
    s.part("cream", both(ell(9, 35 - b, 5, 5.5), poly([(5, 33 - b), (8, 25 - b), (14, 34 - b)])), 5, False)
    s.part("berry", both(ell(25, 57, 5, 3.6), ell(39, 57, 5, 3.6)), 4)
    s.part("berry", ell(32, 48 + b, 14, 10), 10)
    s.part("cream", ell(35, 51 + b, 8, 6), 6, False)
    for pts, inner in (([(15, 20), (15, 3), (30, 12)], [(18, 15), (18, 8), (25, 12)]), ([(37, 12), (50, 3), (52, 20)], [(42, 12), (48, 8), (49, 15)])):
        s.part("berry", poly([(x, y + b) for x, y in pts]), 5)
        s.part("cream", poly([(x, y + b) for x, y in inner]), 3, False)
    s.part("berry", ell(33, 26 + b, 21, 16.5), 13)
    s.part("cream", both(ell(25, 33 + b, 9, 7), ell(44, 33 + b, 8.5, 7), ell(35, 35 + b, 9, 6)), 5, False)
    s.part("teal", both(ell(33, 43 + b, 13, 3.4), poly([(22, 43 + b), (28, 44 + b), (25, 54 + b), (19, 52 + b)])), 3)
    eyes(s, (25, 42), 24 + b, shut, sleepy=not act)
    s.dots(OUT, [(34, 31 + b), (35, 31 + b), (36, 31 + b), (35, 32 + b)])
    smile(s, 35, 34 + b, act)
    blush(s, (20, 47), 32 + b)
    dumpling(s, 47 + act * 2, 50 + b - act * 3)
    s.part("berry", ell(41 + act, 52 + b - act * 2, 3.4, 3), 3)
    return s.finish()


def boulder(b=0, shut=False, act=0):
    s = Sprite()
    s.part("stone", both(ell(20, 55, 6.5, 5.5), ell(37, 55, 6.5, 5.5)), 5)
    s.dots(RAMP["cream"][2], [(x, 58) for x in (16, 17, 20, 21, 33, 34, 37, 38)])
    s.part("stone", ell(27, 46 + b, 17, 12), 11)
    for x in (13, 36):
        s.part("stone", ell(x, 11 + b, 5, 6.5), 4)
        s.part("berry", ell(x + 0.5, 12 + b, 2.3, 3.5), 3, False)
    s.part("stone", both(ell(26, 25 + b, 20, 16), ell(38, 31 + b, 14, 10.5)), 12)
    s.part("cream", poly([(40, 24 + b), (47, 7 + b), (51, 25 + b), (46, 27 + b)]), 4)
    s.part("cream", poly([(32, 16 + b), (35, 9 + b), (38, 17 + b)]), 3)
    eyes(s, (22, 35), 22 + b, shut)
    blush(s, (17, 38), 30 + b)
    s.dots(RAMP["stone"][0], [(47, 30 + b), (48, 30 + b), (47, 31 + b)])
    smile(s, 30, 32 + b, act)
    s.part("red", both(ell(26, 42 + b, 15, 3.2), poly([(10, 41 + b), (17, 43 + b), (9, 50 + b), (6, 46 + b)])), 3)
    x, y = 47 + act * 2, 48 + b - act  # pot lid shield
    s.part("steel", ell(x, y, 12, 13.5), 8)
    s.part("steel", ell(x, y, 8, 9.5), 4)
    s.part("red", ell(x, y, 3.5, 4), 3)
    return s.finish()


def tock(b=0, shut=False, act=0):
    s = Sprite()
    k = [0, 1.6, -1][act]  # the key turns by getting narrower and wider
    s.part("gold", both(poly([(5, 38 + b), (16, 38 + b), (16, 41 + b), (5, 41 + b)]), ell(6, 34 + b, 4 - k, 5), ell(6, 45 + b, 4 - k, 5)), 3)
    s.part("bill", both(ell(24, 57, 7, 3.2), ell(41, 57, 7, 3.2)), 3)
    s.part("navy", ell(32, 43 + b, 18, 14), 12)
    s.part("navy", both(ell(32, 25 + b, 20, 18), poly([(27, 9 + b), (30, 2 + b), (33, 6 + b), (37, 2 + b), (38, 10 + b)])), 13)
    s.part("cream", both(ell(27, 27 + b, 9.5, 10), ell(42, 27 + b, 8.5, 10), ell(34, 33 + b, 13, 7)), 5, False)
    s.part("cream", ell(35, 48 + b, 12, 9.5), 6, False)
    eyes(s, (26, 41), 24 + b, shut)
    blush(s, (20, 46), 32 + b)
    s.part("bill", poly([(31, 31 + b), (40, 31 + b), (36, 37 + b + act)]), 3)
    s.part("gold", ell(35, 48 + b, 7, 7), 4)  # clock
    s.part("trim", ell(35, 48 + b, 5, 5), 9, False)
    s.dots(OUT, [(35, 45 + b), (35, 46 + b), (35, 47 + b), (35, 48 + b)] + ([(36, 48 + b), (37, 48 + b)] if not act else [(34, 49 + b), (33, 50 + b)]))
    s.part("navy", poly([(14, 38 + b), (20, 37 + b), (18, 51 + b), (12, 52 + b)]), 4)
    wing = [(47, 43), (50, 37), (59, 28), (61, 32), (54, 45)] if act else [(47, 38), (52, 37), (58, 50), (53, 53)]
    s.part("navy", poly([(x, y + b) for x, y in wing]), 4)
    if act:  # healing hearts
        for x, y in ((57, 17), (53, 6 + act)):
            s.dots((255, 94, 120), [(x + i, y + j) for j, r in enumerate(("11011", "11111", "01110", "00100")) for i, c in enumerate(r) if c == "1"])
    return s.finish()


if __name__ == "__main__":
    crew = {"mochi": mochi, "boulder": boulder, "tock": tock}
    loops = [[pip(0), pip(1), pip(1, blink=True), pip(0), pip(0, kick=4), pip(1, kick=1)]]
    for name, draw in crew.items():
        f = [draw(0), draw(1), draw(1, True), draw(0), draw(0, False, 1), draw(1, False, 2)]
        sheet = Image.new("RGBA", (N * len(f), N))
        for i, frame in enumerate(f):
            sheet.paste(frame, (i * N, 0))
        sheet.save(name + "-sheet.png")
        f[0].save(name + ".png")
        loops.append(f)

    def scene(k, zoom, rows):
        view = Image.new("RGB", (4 * N, N * rows), (142, 208, 196))
        for r in range(rows):
            for i, f in enumerate(loops):
                j = k if rows == 1 else (0, 4)[r]
                view.paste(f[j], (i * N, r * N), f[j])
        return view.resize((view.width * zoom, view.height * zoom), 0)

    scene(0, 4, 2).save("crew-preview.png")
    gif = [scene(k, 3, 1) for k in (0, 0, 1, 1, 0, 0, 1, 2, 0, 0, 4, 5, 4, 5)]
    gif[0].save("crew-preview.gif", save_all=True, append_images=gif[1:], duration=170, loop=0)
