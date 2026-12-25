"""The floors, rugs and walls of the six homes: warm boards, patterned tiles, woven rugs with a
fringe, wallpaper with small motifs, panels and curtains. draw_world.py uses this file. All
designs are original."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from draw_pip import OUT, RAMP, both, ell, poly

Art = None  # draw_world.py puts its drawing class here
WHITE = (255, 255, 255)
RAMP.update({
    "h_brass": [(150, 92, 40), (214, 150, 60), (250, 204, 96), (255, 242, 178)], "h_cream": [(204, 178, 166), (236, 216, 200), (252, 242, 228), (255, 254, 248)],
    "h_rose": [(168, 74, 96), (218, 112, 128), (246, 158, 164), (255, 210, 206)], "h_sage": [(66, 116, 104), (102, 160, 138), (152, 202, 170), (208, 236, 206)],
    "h_sky": [(70, 104, 164), (108, 148, 206), (160, 196, 236), (214, 234, 252)], "h_lilac": [(108, 84, 156), (148, 124, 198), (192, 170, 230), (230, 216, 250)],
    "h_amber": [(176, 96, 44), (226, 142, 66), (252, 190, 110), (255, 226, 170)],
})
CARVED = [(104, 58, 58), (156, 96, 72), (202, 142, 92), (238, 192, 132)]


def box(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def mix(a, b, k):
    return np.array(a, float) * (1 - k) + np.array(b, float) * k


def noise(rng, size, soft):
    n = nd.gaussian_filter(rng.standard_normal(size), soft)
    return n / np.abs(n).max()


# ---------- floors ----------
def boards(px, x, y, wood, rng, high=15, long=92):
    row = y // high
    at = x + row * 53 % long + (row * 37) % long
    board = at // long
    tone = ((row * 29 + board * 17) % 9 / 8 - 0.5)[..., None]
    px[:] = np.array(wood, float) * (1 + tone * 0.15)
    px += np.array([5, -1, -7]) * ((row * 13 + board * 7) % 5 / 4 - 0.5)[..., None]
    wave = np.sin((at % long) / 15 + np.sin((y % high) / 2.3 + (row * 5 + board * 3) % 11) * 1.7 + (row * 7 + board * 11) % 13)
    px[wave > 0.93] *= 0.93
    knot = ((at % long - 24 - (row * 19 + board * 23) % 44) / 4.5) ** 2 + ((y % high - high / 2) / 2.2) ** 2
    some = (row * 31 + board * 13) % 5 == 0
    px[some & (knot < 1.9) & (knot > 0.9)] *= 0.86
    px[some & (knot < 0.3)] *= 0.82
    px[y % high == 1] = px[y % high == 1] * 1.05 + 5
    px[y % high == 0] *= 0.76
    px[at % long == 0] *= 0.76
    px[(at % long == 1) & (y % high > 1)] *= 1.06
    px[((at % long == 4) | (at % long == long - 4)) & ((y % high == 4) | (y % high == high - 4))] *= 0.68  # nails


def tiles(px, x, y, one, two, dot, rng, size=24):  # big tiles with cut corners and a little stone between them
    u, v = x % size, y % size
    odd = (x // size + y // size) % 2 == 0
    px[:] = np.where(odd[..., None], one, two)
    px += (noise(rng, x.shape, 7) * 9)[..., None]
    px += (((x // size) * 7 + (y // size) * 13) % 5 - 2)[..., None] * 1.8
    px[(u == 1) | (v == 1)] += 13
    px[(u == size - 1) | (v == size - 1)] -= 15
    px[(u == 0) | (v == 0)] = mix(two, (120, 96, 120), 0.36)
    du, dv = np.minimum(u, size - u), np.minimum(v, size - v)
    px[du + dv < 6] = mix(two, (120, 96, 120), 0.36)
    px[du + dv < 5] = dot[1]
    px[(du + dv < 4) & (np.where(u < size / 2, u, u - size) + np.where(v < size / 2, v, v - size) < 0)] = dot[2]
    shine = (np.abs((u + v) - size * 0.72) < 1.2) & (u > 5) & (v > 5) & (((x // size) * 5 + (y // size) * 3) % 4 == 0)
    px[shine] += 16


def carpet(px, x, y, main, ramps, rng):  # a playful one for the game room
    px[:] = main
    px += (noise(rng, x.shape, 14) * 8)[..., None]
    px[(x + y * 2) % 4 == 0] *= 1.045
    px[(x * 3 + y) % 7 == 0] *= 0.965
    cx, cy = x // 34, y // 30
    dx, dy = x % 34 - 17 - (cy * 11 + cx * 7) % 9 + 4, y % 30 - 15 - (cx * 5 + cy * 3) % 7 + 3
    kind = (cx * 3 + cy * 5) % 6
    a = np.arctan2(dy, dx)
    far = np.hypot(dx, dy)
    star = far < 4.2 + 2.4 * np.cos(a * 5 + 1.57)
    shapes = [star, (np.abs(far - 5) < 1.1), (np.abs(dy - np.round(3 * np.sin(dx * 0.7))) < 1.2) & (np.abs(dx) < 9), (np.abs(dx) + np.abs(dy) < 5) & (np.abs(dx) + np.abs(dy) > 2.6),
              (dy < 4) & (np.abs(dx) < (dy + 5) * 0.62), (np.minimum(np.abs(dx), np.abs(dy)) < 1.1) & (far < 5)]
    for n, shape in enumerate(shapes):
        px[shape & (kind == n)] = mix(main, ramps[n % len(ramps)], 0.62)


def rug(px, xx, yy, x, y, w, h, power, cloth, trim, fringe=True):
    d = lambda grow=0: (np.abs((xx - x) / (w + grow)) ** power + np.abs((yy - y) / (h + grow)) ** power) ** (1 / power)
    px[(np.abs((xx - x - 1) / (w + 4)) ** power + np.abs((yy - y - 5) / (h + 3)) ** power) < 1] *= 0.8  # its shadow
    if fringe and power > 3:
        for side in (-1, 1):
            f = (np.abs(xx - x - side * (w + 3)) < 5) & (np.abs(yy - y) < h * 0.86) & (yy % 3 != 0)
            px[f] = RAMP["h_cream"][2]
            px[f & (yy % 3 == 2)] = RAMP["h_cream"][0]
    e = d()
    a = np.arctan2((yy - y) / h, (xx - x) / w)
    long = a * (w + h) * 0.53
    c, t = [np.array(q, float) for q in RAMP[cloth]], [np.array(q, float) for q in RAMP[trim]]
    px[d(2) < 1] = OUT
    px[e < 1] = t[2]
    inner = np.minimum(w, h)
    deep = (1 - e) * inner  # how far inside, in pixels
    px[(e < 1) & (deep < 1.4)] = t[3]
    px[(deep > 3) & (e < 1)] = c[1]
    band = (deep > 4) & (deep < inner * 0.27)
    px[band] = c[0]
    mid = inner * 0.27 / 2 + 2
    gem = np.abs((long % 14) - 7) / 1.1 + np.abs(deep - mid)
    px[band & (gem < 4.4)] = t[2]
    px[band & (gem < 1.7)] = c[3]
    px[band & (np.abs(long % 14) < 1.2) & (np.abs(deep - mid) < 1.4)] = c[2]
    px[(deep >= inner * 0.27) & (deep < inner * 0.27 + 2)] = t[2]
    field = deep >= inner * 0.27 + 2
    px[field] = c[2]
    u, v = (xx - x) % 16, (yy - y) % 14
    net = np.abs(u - 8) * 7 / 8 + np.abs(v - 7)
    px[field & (np.abs(net - 7) < 0.7)] = c[1]
    px[field & (net < 1.7)] = c[3]
    q = np.hypot((xx - x) / (w * 0.36), (yy - y) / (h * 0.42)) * (1 + 0.13 * np.cos(np.arctan2((yy - y) / h, (xx - x) / w) * 8))
    for edge, col in ((1.06, c[0]), (1, t[2]), (0.86, c[1]), (0.62, t[3]), (0.5, c[0]), (0.3, t[2]), (0.14, c[3])):
        px[(q < edge) & field] = col
    weave = (e < 1)
    px[weave & (yy % 2 == 0)] *= 0.965
    px[weave & ((xx + yy) % 5 == 0)] *= 1.03
    px[weave] += (((yy - y) / h * -7))[weave][:, None]


def mat(px, xx, yy, x, y, w, h, cloth, trim):
    ax, ay = np.abs(xx - x), np.abs(yy - y)
    inside = lambda k: (ax < w + k) & (ay < h + k)
    px[(np.abs(xx - x) < w + 3) & (np.abs(yy - y - 3) < h + 2)] *= 0.8
    c, t = RAMP[cloth], RAMP[trim]
    px[inside(2)] = OUT
    px[inside(0)] = c[2]
    px[inside(-1) & ~inside(-3)] = t[2]
    body = inside(-3)
    along = (yy - y) if h > w else (xx - x)
    px[body & (along % 10 < 5)] = c[1]
    px[body & (along % 10 == 2)] = c[3]
    px[inside(0) & (yy % 2 == 0)] *= 0.96


def floor(room, hero, width, high, wall, wood, cloth, trim, main):
    rng = np.random.default_rng(sum(map(ord, hero + room)))
    yy, xx = np.mgrid[0:high, 0:width]
    px = np.zeros((high, width, 3), float)
    if room == "bathroom":
        tiles(px, xx, yy, (222, 242, 244), (196, 228, 234), [mix(q, (220, 244, 246), 0.25) for q in RAMP[cloth]], rng, 20)
    elif room == "kitchen":
        tiles(px, xx, yy, (252, 243, 230), mix((236, 216, 200), RAMP[cloth][3], 0.32), RAMP[cloth], rng, 26)
    elif room == "game":
        carpet(px, xx, yy, mix(main, (60, 44, 110), 0.3), [RAMP[cloth][3], RAMP[trim][3], (140, 236, 232), (255, 170, 200)], rng)
    else:
        boards(px, xx, yy, wood, rng, 15 if room == "living" else 13)
    px += (noise(rng, xx.shape, 40) * 6)[..., None]
    for n in range(20):  # the wall throws a soft shadow
        px[wall + n] *= 0.66 + 0.34 * (n / 20) ** 0.7
    side = np.minimum(xx, width - 1 - xx)
    px *= (0.86 + 0.14 * np.clip(side / 26, 0, 1))[..., None]
    px *= (0.9 + 0.1 * np.clip((high - yy) / 22, 0, 1))[..., None]
    return px, xx, yy


# ---------- walls ----------
PAPERS = [("h_amber", "h_cream"), ("h_sage", "h_cream"), ("h_rose", "h_cream"), ("h_lilac", "h_sky")]


def paper(i, width, wall):
    y, x = np.mgrid[0:wall, 0:width]
    main, light = RAMP[PAPERS[i][0]], RAMP[PAPERS[i][1]]
    a, b, c = mix(main[3], light[2], 0.42), mix(main[3], light[2], 0.12), mix(main[2], main[3], 0.42)
    px = np.zeros((wall, width, 3), float)
    px[:] = a
    if i == 0:  # sunny stripes with small flowers
        px[x // 9 % 2 == 0] = b
        u, v = x % 36 - 13, (y + (x // 36 % 2) * 12) % 24 - 12
        r, t = np.hypot(u, v), np.arctan2(v, u)
        px[r < 2.7 + 1.5 * np.cos(t * 5)] = c
        px[r < 1.1] = main[1]
    elif i == 1:  # leaves on a twig
        u, v = x % 26 - 13, (y + (x // 26 % 2) * 11) % 22 - 11
        px[(np.abs(u) < 0.8) & (np.abs(v) < 8)] = c
        for q in (-5, 0, 5):
            for d in (-1, 1):
                px[(((u - d * 4) + (v - q) * d * 0.7) / 3.7) ** 2 + (((v - q) - (u - d * 4) * d * 0.5) / 1.7) ** 2 < 1] = c
    elif i == 2:  # hearts in a net
        u, v = (x % 28) - 14, y % 24 - 12
        net = np.abs(np.abs(u) * 12 / 14 + np.abs(v) - 12) < 0.8
        px[net] = b
        px[net] = mix(b, c, 0.5)
        hx, hy = np.abs(u) / 4.4, -(v + 0.5) / 4.2
        px[(hx ** 2 + (hy - np.sqrt(hx) * 0.75) ** 2) < 1] = c
    else:  # an evening sky with stars and moons
        px[:] = mix(b, light[3], 0.2)
        u, v = x % 30 - 15, (y + (x // 30 % 2) * 13) % 26 - 13
        r, t = np.hypot(u, v), np.arctan2(v, u)
        moon = ((x // 30 + (y + (x // 30 % 2) * 13) // 26) % 3) == 0
        px[(r < 3 + 1.900 * np.cos(t * 5 + 1.57)) & ~moon] = c
        px[(r < 5) & (np.hypot(u - 2.500, v + 1.500) > 4.200) & moon] = c
        px[(np.abs(u - 10) + np.abs(v - 7) < 1.500)] = main[3]
    return px


def curtains(s, x, y, ramp, w=15, h=14):  # on a brass pole, on both sides of the window
    s.part("h_brass", both(box(x - w - 13, y - h - 9, x + w + 13, y - h - 7), ell(x - w - 14, y - h - 8, 2.200, 2.200), ell(x + w + 14, y - h - 8, 2.200, 2.200)), 1)
    for d in (-1, 1):
        e = x + d * (w + 11)
        s.part(ramp, poly([(e, y - h - 7), (e - d * 15, y - h - 7), (e - d * 11, y - 2), (e - d * 6, y + 6), (e - d * 9, y + h + 9), (e, y + h + 9)]), 5)
        s.dots(RAMP[ramp][0], [(round(e - d * (q - k / 34 * q * 0.35)), y - h - 5 + k) for q in (4, 8, 12) for k in range(0, 2 * h + (12 if q < 8 else 2))])
        s.dots(RAMP["h_brass"][2], [(e - d * k, y + 6 + q) for k in range(0, 7) for q in (0, 1)])


def sill(s, x, y, w, h):  # with a flower box
    s.part("h_cream", box(x - w - 5, y + h + 2, x + w + 5, y + h + 6), 2)


def frame(s, x, y, w, h, what):  # a small painting
    s.part("h_brass", box(x - w, y - h, x + w, y + h), 3)
    s.part("h_sky", box(x - w + 3, y - h + 3, x + w - 3, y + h - 3), 6)
    if what == "hills":
        s.part("h_amber", ell(x + 3, y - 3, 3, 3), 1, False)
        s.part("h_sage", poly([(x - w + 3, y + h - 3), (x - w + 3, y + 2), (x - 3, y - 3), (x + 3, y + 3), (x + w - 3, y), (x + w - 3, y + h - 3)]), 3, False)
    elif what == "heart":
        s.part("h_rose", both(ell(x - 3, y - 2, 3.600, 3.600), ell(x + 3, y - 2, 3.600, 3.600), poly([(x - 6, y), (x + 6, y), (x, y + 7)])), 2, False)
    else:
        s.part("h_cream", poly([(x + 4.600 * math.cos(a) * (1 if n % 2 else 1.800), y + 4.600 * math.sin(a) * (1 if n % 2 else 1.800)) for n in range(10) for a in [n * math.pi / 5 - math.pi / 2]]), 2, False)


def finish(px, room, i, width, wall):  # moulding above, panels below, tiles in the wet rooms
    y, x = np.mgrid[0:wall, 0:width]
    wet = room in ("bathroom", "kitchen")
    main = RAMP[PAPERS[i][0]]
    if wet:
        low = 40
        u, v = (x + (y // 8 % 2) * 7) % 14, y % 8
        t = y >= low
        base = mix((248, 250, 250), main[3], 0.18)
        px[t] = base
        tone = ((((x + (y // 8 % 2) * 7) // 14) * 5 + y // 8 * 3) % 7 - 3)[..., None] * 1.700
        px[t] += np.broadcast_to(tone, px.shape)[t]
        px[t & (v == 1)] += 6
        px[t & ((u == 0) | (v == 0))] = mix(base, (120, 110, 150), 0.26)
        band = (y >= low - 8) & (y < low)
        px[band] = main[1]
        px[band & (np.abs(x % 12 - 6) + np.abs(y - low + 4.500) < 3.600)] = main[3]
        px[(y == low - 9) | (y == low)] = main[0]
    else:
        low = 50
        px[low:] = RAMP["h_cream"][2]
        inner = (x % 30 > 4) & (x % 30 < 26) & (y > low + 4) & (y < wall - 11)
        px[inner] = RAMP["h_cream"][1]
        px[inner & (x % 30 > 5) & (y > low + 5)] = RAMP["h_cream"][3]
        px[low:low + 4] = CARVED[2]
        px[low] = CARVED[3]
        px[low + 3] = CARVED[0]
    for k, c in enumerate((CARVED[0], CARVED[3], CARVED[2], CARVED[2], CARVED[1])):  # under the ceiling
        px[k] = c
    px[3][(x % 8 < 4)[3]] = CARVED[1]
    for k in range(6):
        px[5 + k] *= 0.84 + k * 0.026
    px[wall - 9:] = CARVED[2]
    px[wall - 8] = CARVED[3]
    px[wall - 3] = CARVED[1]
    px[wall - 9] = px[wall - 1] = OUT
    px[:, :4] = px[:, -4:] = OUT
    return px


# ---------- the diner, the chip workshop and the nightclub ----------
def glow(px, xx, yy, x, y, rx, ry, colour, k):  # soft light on the floor
    px += (np.clip(1 - np.hypot((xx - x) / rx, (yy - y) / ry), 0, 1) ** 1.6)[..., None] * np.array(colour, float) * k


def edges(px, xx, yy, wall, door, ramp, light):
    h, w = xx.shape
    for n in range(26):
        px[wall + n] *= 0.6 + 0.4 * (n / 26) ** 0.7
    px *= (0.84 + 0.16 * np.clip(np.minimum(xx, w - 1 - xx) / 40, 0, 1))[..., None]
    px *= (0.88 + 0.12 * np.clip((h - yy) / 34, 0, 1))[..., None]
    x0, x1 = door
    m = (xx >= x0) & (xx < x1) & (yy >= h - 16)
    px[m] = RAMP[ramp][2]
    px[m & (xx % 12 < 6)] = RAMP[ramp][1]
    px[m & ((yy == h - 14) | (xx == x0 + 2) | (xx == x1 - 3))] = RAMP[light][3]
    px[(xx >= x0) & (xx < x1) & (yy == h - 16)] = OUT
    px[wall - 3:wall] = OUT
    px[-5:] = OUT
    px[:, :4] = px[:, -4:] = OUT


def paste(px, s):
    top = np.array(s.finish())
    m = top[..., 3] > 0
    px[:top.shape[0]][m] = top[m][:, :3]


def lights(s, theme, w, y0=6):
    if theme == "normal":
        return
    for x in range(10, w, 16):
        s.part(("red", "gold")[(x // 16) % 2] if theme == "lunar" else ("red", "gold", "teal")[(x // 16) % 3], ell(x, y0 + 3 * math.sin(x / 40), 3.400, 4), 2)


def save(px, theme, name, colours=220):
    Image.fromarray(np.clip(px, 0, 255).astype(np.uint8)).quantize(colours, dither=Image.Dither.NONE).save(f"world/{theme}/{name}.png")


def diner(theme, w, h, wall, awning):
    rng = np.random.default_rng(5)
    yy, xx = np.mgrid[0:h, 0:w]
    px = np.zeros((h, w, 3), float)
    u, v = xx % 34, yy % 28
    odd = (xx // 34 + yy // 28) % 2 == 0
    px[:] = np.where(odd[..., None], (253, 242, 224), (240, 150, 132))
    px += (noise(rng, xx.shape, 8) * 8)[..., None] + (((xx // 34) * 7 + (yy // 28) * 13) % 5 - 2)[..., None] * 2.0
    px[(u == 1) | (v == 1)] += 13
    px[(u == 33) | (v == 27)] -= 16
    px[(u == 0) | (v == 0)] = (206, 150, 146)
    px[(np.abs(u + v - 22) < 1.3) & (u > 5) & (v > 5) & ((xx // 34 * 5 + yy // 28 * 3) % 3 == 0)] += 18
    for x in (90, 210, 330, 690, 810, 930):  # daylight from the windows
        for d in (-15, 15):
            beam = (yy > wall) & (yy < wall + 150) & (np.abs(xx - x - d - (yy - wall) * 0.42) < 12 + (yy - wall) * 0.05)
            px += (beam * np.clip(1 - (yy - wall) / 150, 0, 1))[..., None] * np.array([26, 22, 4])
    runner = (np.abs(xx - 510) < 46) & (yy > 214)  # a long carpet from the door to the counter
    px[(np.abs(xx - 512) < 51) & (yy > 214)] *= 0.86
    r, c = [np.array(q, float) for q in ((150, 44, 66), (196, 62, 78), (226, 96, 96), (255, 186, 150))], [np.array(q, float) for q in RAMP["h_cream"]]
    ax = np.abs(xx - 510)
    px[runner] = r[1]
    px[runner & (ax > 43)] = OUT
    px[runner & (ax <= 43) & (ax > 40)] = c[2]
    gem = ax / 1.5 + np.abs(yy % 40 - 20)
    px[runner & (gem < 17)] = r[2]
    px[runner & (gem < 11)] = r[0]
    px[runner & (gem < 6)] = c[2]
    px[runner & (gem < 2.500)] = r[2]
    px[runner & (np.abs(ax - 34) < 1)] = r[3]
    px[runner & (yy % 2 == 0)] *= 0.965
    px[(yy >= 214) & (yy < 217) & (ax < 46)] = OUT
    for x, y in ((280, 290), (740, 290), (280, 420), (740, 420), (110, 350), (910, 350), (110, 220), (910, 220)):
        rug(px, xx, yy, x, y - 4, 60, 28, 2, "h_sage", "h_brass", False)
    px[:wall] = (255, 234, 198)
    top = yy < wall
    px[top & (xx // 11 % 2 == 0)] = (253, 222, 178)
    a = np.hypot(xx % 44 - 22, yy % 26 - 6)
    px[top & (np.abs(a - 5) < 0.9)] = (246, 196, 148)
    px[60:wall] = RAMP["m_coral"][1] if "m_coral" in RAMP else (200, 66, 72)
    q = (xx % 34 > 4) & (xx % 34 < 30) & (yy > 67) & (yy < wall - 7)
    px[q] = (206, 86, 88)
    px[q & (xx % 34 > 5) & (yy > 68)] = (242, 136, 120)
    for k, col in ((60, (255, 246, 226)), (61, (255, 214, 120)), (62, (214, 150, 60)), (63, (110, 40, 60)), (0, CARVED[0]), (1, CARVED[3]), (2, CARVED[2]), (3, CARVED[1])):
        px[k] = col
    s = Art(w, wall)
    for x in (90, 210, 330, 690, 810, 930):
        s.part("h_cream", box(x - 33, 16, x + 33, 58), 3)
        s.part("glass", box(x - 28, 20, x + 28, 54), 7)
        s.part("leaf", both(*[ell(x - 24 + k * 12, 55 - k % 2 * 3, 9, 7) for k in range(5)]), 4, False)
        s.dots(RAMP["h_cream"][1], [(x, j) for j in range(20, 55)] + [(i, 38) for i in range(x - 28, x + 29)])
        s.dots(WHITE, [(x - 22 + k + d, 34 - k) for k in range(10) for d in (0, 1)] + [(x + 10 + k, 34 - k) for k in range(8)])
        s.part("h_cream", box(x - 36, 55, x + 36, 60), 2)
        for k in range(5):
            s.part(("h_rose", "h_amber", "h_lilac")[(k + x // 30) % 3], ell(x - 24 + k * 12, 52, 3, 2.600), 2, False)
        awning(s, x - 36, x + 36, 9, "wallred", "trim")
    for x, what in ((150, "heart"), (270, "hills"), (750, "star"), (870, "heart")):
        frame(s, x, 34, 13, 13, what)
    for x in (30, 390, 630, 990):  # brass lamps
        s.part("h_brass", both(box(x - 1, 22, x + 1, 32), poly([(x - 9, 38), (x + 9, 38), (x + 5, 29), (x - 5, 29)])), 2)
        s.part("s_banana" if "s_banana" in RAMP else "h_cream", ell(x, 40, 4, 3), 1)
        glow(px, xx, yy, x, 50, 60, 46, (60, 44, 8), 0.7)
    lights(s, theme, w)
    edges(px, xx, yy, wall, (480, 540), "h_rose", "h_cream")
    paste(px, s)
    save(px, theme, "diner")


def chips(theme, w, h, wall):
    rng = np.random.default_rng(8)
    yy, xx = np.mgrid[0:h, 0:w]
    px = np.zeros((h, w, 3), float)
    a, b = 60, 44  # steel plates with rivets
    u, v = xx % a, yy % b
    px[:] = np.where(((xx // a + yy // b) % 2 == 0)[..., None], (150, 160, 194), (138, 148, 184))
    px += (((xx // a) * 5 + (yy // b) * 11) % 7 - 3)[..., None] * 1.800 + (noise(rng, xx.shape, 16) * 8)[..., None]
    grip = ((xx // a) * 3 + (yy // b) * 5) % 7 == 0  # some have a pattern against slipping
    px[grip & (np.abs((xx + yy) % 10 - 5) < 1.200) & ((xx - yy) % 10 < 6) & (u > 6) & (v > 6) & (u < a - 6) & (v < b - 6)] += 17
    px[(u == 1) | (v == 1)] += 18
    px[(u == a - 1) | (v == b - 1)] -= 16
    px[(u == 0) | (v == 0)] = (86, 92, 132)
    for cx in (6, a - 6):
        for cy in (6, b - 6):
            far = np.hypot(u - cx, v - cy)
            px[far < 2.300] = (104, 112, 152)
            px[np.hypot(u - cx + 0.6, v - cy + 0.6) < 1.300] = (214, 222, 242)
    hub = (510, 208)
    paths = []  # glowing lines run from the machine over the floor
    for d in (-1, 1):
        for n, (x1, y1, x2, y2) in enumerate(((60, 250, 60, 500), (100, 270, 150, 470), (140, 290, 240, 380), (150, 310, 330, 500), (130, 236, 400, 262))):
            paths.append([(510 + d * (20 + n * 22), hub[1]), (510 + d * (20 + n * 22), y1), (510 + d * x2, y1 + abs(x2 - 20 - n * 22) * 0.12), (510 + d * x2, y2)])
    for n, path in enumerate(paths):
        far = np.full(xx.shape, 99.0)
        for (x0, y0), (x1, y1) in zip(path, path[1:]):
            long = max(1, (x1 - x0) ** 2 + (y1 - y0) ** 2)
            t = np.clip(((xx - x0) * (x1 - x0) + (yy - y0) * (y1 - y0)) / long, 0, 1)
            far = np.minimum(far, np.hypot(xx - x0 - t * (x1 - x0), yy - y0 - t * (y1 - y0)))
        col = np.array(((90, 230, 250), (255, 150, 210), (255, 220, 110), (150, 250, 190), (190, 160, 255))[n % 5], float)
        px += (np.clip(1 - far / 12, 0, 1) ** 2)[..., None] * col * 0.22
        px[far < 3] = (66, 70, 116)
        px[far < 1.500] = col
        x, y = path[-1]
        r = np.hypot(xx - x, yy - y)
        for edge, c in ((9, (66, 70, 116)), (7, col), (4, (66, 70, 116)), (2, (255, 255, 255))):
            px[r < edge] = c
    line = (yy > 200) & (yy < 214)
    px[line] = np.where((((xx + yy) // 13) % 2 == 0)[..., None], (255, 208, 70), (58, 46, 82))[line]
    px[(yy == 200) | (yy == 214)] = OUT
    px[(yy == 202) & (((xx + yy) // 13) % 2 == 0)] = (255, 240, 160)
    r = np.hypot((xx - 510) / 1.350, yy - 400)  # the sign of the workshop
    for lo, hi, c in ((72, 75, (240, 246, 255)), (66, 69, (84, 176, 226)), (0, 60, (96, 106, 156))):
        px[(r > lo) & (r < hi)] = c
    du, dv = np.abs(xx - 510), np.abs(yy - 400)
    pins = (((du < 44) & (dv < 32) & (yy % 12 < 5)) | ((du < 32) & (dv < 42) & (xx % 13 < 5)))
    px[pins & (r < 60)] = (255, 214, 96)
    px[(du < 33) & (dv < 25)] = OUT
    px[(du < 31) & (dv < 23)] = (70, 200, 190)
    px[(du < 31) & (dv < 23) & (yy < 384)] = (140, 240, 220)
    for d in (-1, 1):
        px[(np.hypot(xx - 510 - d * 12, yy - 396) < 4)] = OUT
        px[(np.hypot(xx - 511 - d * 12, yy - 394) < 1.500)] = (255, 255, 255)
        px[(np.hypot((xx - 510 - d * 20) / 1.500, yy - 404) < 3)] = (255, 160, 190)
    px[(np.abs(np.hypot(xx - 510, yy - 401) - 5) < 1.100) & (yy > 402)] = OUT
    top = yy < wall
    px[top] = (206, 220, 244)
    px[top & (xx // 30 % 2 == 0)] = (194, 210, 238)
    px[top & (xx % 30 == 0)] = (166, 184, 220)
    px[60:wall] = (58, 98, 176)
    q = (xx % 48 > 4) & (xx % 48 < 44) & (yy > 66) & (yy < wall - 7)
    px[q] = (44, 76, 146)
    px[q & (xx % 48 > 5) & (yy > 67)] = (84, 132, 208)
    for k, col in ((60, (230, 240, 255)), (61, (120, 170, 236)), (62, (40, 60, 120)), (0, (60, 70, 120)), (1, (230, 240, 255)), (2, (130, 150, 200)), (3, (84, 100, 156))):
        px[k] = col
    s = Art(w, wall)
    s.part("h_brass", both(box(0, 8, w, 12), *[box(x - 3, 6, x + 3, 14) for x in range(30, w, 120)]), 2)  # pipes
    s.part("h_sage", both(box(0, 15, w, 18), *[box(x - 3, 13, x + 3, 20) for x in range(78, w, 120)]), 1)
    for n, x in enumerate((90, 210, 330, 690, 810, 930)):
        s.part("h_sky", box(x - 32, 23, x + 32, 58), 4)
        s.part("tube", box(x - 28, 27, x + 28, 54), 7)
        if n % 3 == 0:
            s.dots((120, 250, 220), [(x - 24 + k, round(41 + 7 * math.sin(k / 4) * (0.4 + k % 17 / 20))) for k in range(49)] + [(x - 24 + k, round(42 + 7 * math.sin(k / 4) * (0.4 + k % 17 / 20))) for k in range(49)])
        elif n % 3 == 1:
            for k in range(7):
                s.part(("h_rose", "h_amber", "h_sage")[k % 3], box(x - 24 + k * 7, 50 - (k * 5 % 9 + 4) * 1.500, x - 20 + k * 7, 51), 1, False)
        else:
            for k in range(8):
                s.part(("h_sage", "h_rose", "h_amber", "h_lilac")[(k * 3) % 4], box(x - 22 + k % 4 * 12, 30 + k // 4 * 12, x - 14 + k % 4 * 12, 38 + k // 4 * 12), 2, False)
    for x in (30, 150, 270, 750, 870, 990):  # dials
        s.part("h_cream", ell(x, 40, 11, 11), 3)
        s.part("h_rose", poly([(x - 1, 41), (x + 7, 33), (x + 2, 43)]), 1, False)
        s.dots(OUT, [(round(x + 8 * math.cos(q)), round(40 + 8 * math.sin(q))) for q in np.linspace(2.500, 6.900, 8)])
    lights(s, theme, w)
    edges(px, xx, yy, wall, (480, 540), "h_sky", "h_brass")
    paste(px, s)
    save(px, theme, "chips")


def club(theme, w, h, wall):
    rng = np.random.default_rng(12)
    yy, xx = np.mgrid[0:h, 0:w]
    px = np.zeros((h, w, 3), float)
    a, b = 44, 30  # dark shining stone
    u, v = xx % a, yy % b
    n = noise(rng, xx.shape, 20)
    vein = np.abs(n + noise(rng, xx.shape, 8) * 0.35)
    px[:] = np.where(((xx // a + yy // b) % 2 == 0)[..., None], (50, 36, 98), (39, 27, 80))
    px += (n * 9)[..., None]
    px[vein < 0.012] += (24, 16, 40)
    px[(u == 1) | (v == 1)] += 15
    px[(u == 0) | (v == 0)] = (24, 15, 54)
    px[(np.abs(u + v - 22) < 1.200) & (u > 4) & (v > 4) & ((xx // a * 5 + yy // b * 3) % 4 == 0)] += 26
    for x0, y0, x1, y1, cloth, trim in ((856, 190, 1262, 380, "m_plum", "m_gold"), (1030, 452, 1262, 766, "m_plum", "m_gold"), (34, 408, 330, 766, "m_navy", "n_cyan")):  # three lounges
        rug(px, xx, yy, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, 9, cloth, trim, False)
    x0, y0, x1, y1 = 24, 276, 452, 340
    m = (xx > x0) & (xx < x1) & (yy > y0) & (yy < y1)  # a lit step along the bar
    px[m] = (58, 40, 110)
    px[m & ((yy == y0 + 1) | (yy == y1 - 1) | (xx == x0 + 1) | (xx == x1 - 1))] = (90, 240, 255)
    px[m & (xx % 18 < 1)] = (44, 28, 88)
    for x, y, rx, ry, c, k in ((240, 300, 300, 90, (40, 150, 210), 0.16), (640, 290, 200, 60, (230, 60, 170), 0.45), (1060, 280, 240, 90, (230, 90, 180), 0.3), (1150, 610, 170, 170, (150, 80, 240), 0.35), (180, 590, 190, 190, (40, 130, 230), 0.35)):
        glow(px, xx, yy, x, y, rx, ry, c, k)
    dx, dy = np.maximum(np.abs(xx - 640) - 246, 0), np.maximum(np.abs(yy - 470) - 142, 0)
    out = np.hypot(dx, dy)
    px += (np.clip(1 - out / 70, 0, 1) ** 2)[..., None] * np.array((150, 40, 130)) * 0.7  # the frame shines on the floor
    px[out < 17] = (28, 17, 60)
    px[(out < 16) & (out > 13)] = (255, 90, 190)
    px[(out < 15.300) & (out > 13.700)] = (255, 214, 240)
    bulb = np.where(dx > 0, yy % 22 - 11, xx % 22 - 11)
    px[(np.hypot(bulb, out - 8) < 2.600)] = (255, 224, 120)
    px[(np.hypot(bulb, out - 8) < 1.200)] = (255, 255, 255)
    px[(out < 4) & (out > 1)] = (90, 236, 255)
    px[out <= 1] = (58, 44, 110)
    top = yy < wall
    px[top] = (40, 24, 80)
    brick = (xx + (yy // 10 % 2) * 14) % 28
    px[top] += np.broadcast_to(((((xx + (yy // 10 % 2) * 14) // 28) * 5 + yy // 10 * 7) % 5 - 2)[..., None] * 2.200, px.shape)[top]
    px[top & ((brick == 0) | (yy % 10 == 0))] = (26, 14, 56)
    px[top & (brick > 0) & (yy % 10 == 1)] += 10
    for x in range(40, w, 120):
        glow(px, xx, yy, x, 80, 80, 76, (120, 40, 150) if (x // 120) % 2 else (20, 100, 160), 0.6)
    s = Art(w, wall)
    s.part("n_cyan", box(0, 9, w, 13), 1)
    s.part("n_pink", box(0, 17, w, 19), 1)
    s.part("n_wall", box(0, wall - 20, w, wall - 3), 5)
    s.part("n_pink", box(0, wall - 21, w, wall - 18), 1)
    s.dots(RAMP["n_cyan"][2], [(x + q, wall - 10) for x in range(6, w, 16) for q in range(6)])
    for k, x in enumerate(range(40, w, 120)):
        c = ("n_pink", "n_cyan")[k % 2]
        s.part(c, both(ell(x, 50, 41, 24), box(x - 41, 50, x + 41, 122)), 2)
        s.part("n_wall", both(ell(x, 50, 37, 20), box(x - 37, 50, x + 37, 118)), 6)
        for i in range(6):
            tall = 12 + ((k * 7 + i * 5) % 9) * 7
            s.part(("n_pink", "n_cyan", "s_banana")[(k + i) % 3], box(x - 31 + i * 11, 114 - tall, x - 24 + i * 11, 114), 1, False)
            s.dots(WHITE, [(x - 30 + i * 11 + q, 115 - tall) for q in range(5)])
        s.part("h_brass", box(x + 57, 26, x + 63, 32), 1)  # wall lamps between them
        s.part("s_banana", both(ell(x + 60, 40, 5, 8)), 3)
    if theme == "xmas":
        for x in range(10, w, 18):
            s.part(("red", "gold", "leaf")[(x // 18) % 3], ell(x, 24 + 3 * math.sin(x / 40), 4, 5), 2)
    if theme == "lunar":
        for x in range(100, w, 120):
            s.part("gold", box(x - 2, 14, x + 2, 24), 1)
            s.part("red", ell(x, 34, 13, 12), 4)
            s.part("gold", both(box(x - 6, 20, x + 6, 24), box(x - 6, 44, x + 6, 48)), 1)
    edges(px, xx, yy, wall, (600, 680), "n_pink", "n_cyan")
    paste(px, s)
    save(px, theme, "club")


# ---------- the squares outside: every stone has its own tone, a border, a mosaic and a flower edge ----------
def motif(name, u, v):  # a little inlaid picture, u and v from -10 to 10. Returns (shape, colour number) pairs
    r, a = np.hypot(u, v), np.arctan2(v, u)
    if name == "street":  # a bow
        return [((np.abs(v) < np.abs(u) * 0.75) & (np.abs(u) < 9), 0), ((np.abs(v) < np.abs(u) * 0.4) & (np.abs(u) < 7) & (np.abs(u) > 3), 1), (r < 3, 2)]
    if name == "foodstreet":  # a cupcake
        return [((v > 1) & (v < 8) & (np.abs(u) < 7 - v * 0.35), 1), ((v > 1) & (v < 8) & (np.abs(u) < 7 - v * 0.35) & (np.abs(u) % 4 < 1), 2), ((np.hypot(u / 8.500, (v + 1) / 5.500) < 1) & (v < 2), 0), (np.hypot(u, v + 7) < 2.200, 3)]
    if name == "fair":  # a star
        return [(r < 6.200 + 3.200 * np.cos(a * 5 + np.pi / 2), 0), (r < 3.200 + 1.700 * np.cos(a * 5 + np.pi / 2), 1)]
    if name == "lucky":  # a horseshoe
        ring = (np.abs(np.hypot(u, v * 0.92) - 6.500) < 2.300) & ~((v > 2) & (np.abs(u) < 3.600))
        return [(ring, 0), (ring & (np.abs(np.hypot(u, v * 0.92) - 6.500) < 0.800) & (np.floor(a * 4) % 2 == 0), 2)]
    return [(r < 8.500, 0), (r < 6.500, 1), (np.abs(u) + np.abs(v) < 4.500, 0)]  # a coin


INLAY = {"street": [(232, 106, 150), (255, 186, 210), (255, 236, 244), (210, 60, 100)], "foodstreet": [(240, 130, 140), (214, 146, 84), (250, 206, 140), (214, 56, 76)],
         "fair": [(255, 196, 92), (255, 236, 170), (255, 255, 255), (240, 120, 180)], "lucky": [(84, 146, 176), (255, 214, 110), (240, 252, 250), (240, 180, 70)], "avenue": [(226, 158, 58), (255, 218, 110), (255, 246, 200), (190, 116, 46)]}


def stamp(px, name, cx, cy, k=1.0):
    n = int(11 * k) + 1
    y0, y1, x0, x1 = max(0, cy - n), min(px.shape[0], cy + n + 1), max(0, cx - n), min(px.shape[1], cx + n + 1)
    v, u = np.mgrid[y0 - cy:y1 - cy, x0 - cx:x1 - cx] / k
    part = px[y0:y1, x0:x1]
    for shape, c in motif(name, u, v):
        part[shape] = part[shape] * 0.12 + np.array(INLAY[name][c]) * 0.88


def square(base, name, d, looks, rng, fine, wide, xmas):
    h, w = d.shape
    y, x = np.mgrid[0:h, 0:w].astype(float)
    a, b, c, e = [np.array(q, float) for q in looks]
    px = base.astype(float)
    on = d < 0
    stone = np.zeros((h, w, 3))
    if name == "foodstreet":  # round cobbles with light from above
        row = np.floor(y / 16)
        u, v = (x + (row % 2) * 11) % 22 - 11, y % 16 - 8
        col = np.floor((x + (row % 2) * 11) / 22)
        r = np.hypot(u / 11, v / 8)
        seam, light, dark = r > 0.98, (r > 0.66) & (u + v * 1.300 < -5), (r > 0.72) & (u + v * 1.300 > 5)
    elif name == "street":  # long slabs
        row = np.floor(y / 26)
        s = x + (row % 2) * 32 + (row % 3) * 9
        col = np.floor(s / 64)
        u, v = s % 64, y % 26
        seam, light, dark = (u < 1) | (v < 1), (u < 2.100) | (v < 2.100), (u > 62) | (v > 24)
    else:  # turned squares
        p, q = x + y, x - y
        size = 48 if name != "fair" else 44
        row, col = np.floor(p / size), np.floor(q / size)
        u, v = p % size, q % size
        seam, light, dark = (u < 1.500) | (v < 1.500), (u < 4), (u > size - 3)
    number = (row * 31 + col * 17) % 11
    which = {"foodstreet": (col * 7 + row * 5) % 4 == 0, "street": (col + row * 2) % 3 == 0}.get(name, (row + col) % 2 == 0)
    stone[:] = np.where(which[..., None], b, a)
    stone += ((number - 5) * 1.500)[..., None] * np.array([1, 1.100, 0.900]) + (fine * 5 + wide * 5)[..., None]
    crack = (np.abs(fine - wide * 0.4) < 0.012) & (number < 2)
    stone[crack] = stone[crack] * 0.93
    if name not in ("street", "foodstreet"):  # a small jewel where four stones meet
        near = np.minimum(u, size - u) + np.minimum(v, size - v)
        stone[seam] = c
        stone[light & ~seam] += 8
        stone[dark] -= 9
        stone[near < 8] = c * 0.86
        stone[near < 6] = INLAY[name][1]
    else:
        stone[light] += 9
        stone[dark] -= 10
        stone[seam] = c
    # the avenue from side to side, between two lines
    lane = np.abs(y - 520)
    m = (np.abs(lane - 46) < 5)
    stone[m] = b * 0.93
    stone[m & (np.abs(lane - 46) > 3.500)] = e
    stone[m & (np.abs((x % 20) - 10) + np.abs(lane - 46) < 3.500)] = INLAY[name][0]
    # the border of the square
    deep = -d
    band = (deep > 9) & (deep < 27) & ~((np.abs(y - 520) < 64) & (np.abs(x - 640) > 545))
    stone[band] = c * 0.55 + a * 0.45
    along = np.where(np.abs(y - 510) - 230 > np.abs(x - 640) - 580, x, y)
    mid = np.abs(deep - 18)
    stone[band & ((mid > 7.200))] = e
    gem = np.abs(along % 24 - 12) + mid
    stone[band & (gem < 7)] = INLAY[name][0]
    stone[band & (gem < 4)] = INLAY[name][1]
    stone[band & (np.abs(along % 24) < 1.400) & (mid < 1.600)] = INLAY[name][2]
    px[on] = stone[on]
    # the kerb, in short blocks, with a shadow on the grass below
    kerb = (d >= -9) & (d < 5)
    px[(d >= 5) & (d < 11)] *= 0.86
    px[kerb] = a * 0.5 + 127 * 0.98
    px[kerb & (d < -6)] = np.array(b) * 1.02
    px[kerb & (d > 1.500)] = c * 0.92
    px[kerb & (np.where(np.abs(y - 510) - 230 > np.abs(x - 640) - 580, x, y) % 26 < 1.500)] = e
    px[(d >= -9.800) & (d < -8.600)] = e
    px[(d >= 4) & (d < 5.500)] = e * 0.72
    # the mosaic in the middle
    if name != "foodstreet":
        r = np.hypot(x - 640, (y - 560) / 0.62)
        t = np.arctan2((y - 560) / 0.62, x - 640)
        i0, i1, i2, i3 = [np.array(q, float) for q in INLAY[name]]
        look = lambda shape, colour: px.__setitem__(shape & on, colour)
        look(r < 186, e)
        look(r < 183, i2)
        look(r < 178, i0)
        look((r < 178) & (r > 158) & (np.abs((t * 32 / np.pi) % 2 - 1) * 10 + np.abs(r - 168) < 8), i1)
        look(r < 158, e)
        look(r < 155.500, a * 0.5 + i2 * 0.5)
        for turn, long, one, two in ((np.pi / 8, 150, c, b), (0, 154, i0, i1)):  # two stars, every ray half light and half dark
            k = (t + turn) % (np.pi / 4) - np.pi / 8
            edge = 56 + (long - 56) * (1 - np.abs(np.abs(k) - np.pi / 8) * 0 - np.abs(k) / (np.pi / 8)) ** 1.350
            look(r < edge + 2.500, e)
            look((r < edge) & (k < 0), one)
            look((r < edge) & (k >= 0), two)
        look(r < 60, e)
        look(r < 57, i2)
        look(r < 50, i0)
        px[(r < 183) & on] += (fine * 9)[(r < 183) & on][:, None]
        px[(r < 186) & on & ((np.floor(x / 5) + np.floor(y / 4) * 3) % 7 == 0)] *= 0.965  # the small stones
    spots = [(130, 640), (1150, 640), (130, 400), (1150, 400), (330, 440), (950, 440), (500, 690), (780, 690)] if name != "foodstreet" else [(350, 440), (550, 440), (750, 440), (940, 440), (140, 640), (300, 690), (650, 680), (1000, 690), (1150, 640)]
    for sx, sy in spots:
        r = np.hypot(x - sx, (y - sy) / 0.72)
        for k, colour in ((31, e), (29, a * 0.4 + np.array(INLAY[name][2]) * 0.6), (23, INLAY[name][1]), (21.500, a * 0.7 + 255 * 0.3)):
            px[r < k] = colour
        stamp(px, name, sx, sy, 1.250)
    # shadows where the houses stand
    for n in range(26):
        row = 282 + n
        px[row, 62:w - 62][on[row, 62:w - 62]] *= 0.9 + n * 0.0038
    # flowers along the outer edge
    for _ in range(900):
        fx, fy = int(rng.integers(40, w - 40)), int(rng.integers(240, h - 60))
        if not 13 < d[fy, fx] < 27:
            continue
        petal = np.array([(255, 255, 255), (255, 170, 200), (255, 222, 110), (190, 160, 250), (255, 140, 120)][int(rng.integers(5))])
        if xmas:
            petal = np.array([(214, 60, 70), (250, 250, 255), (240, 190, 90)][int(rng.integers(3))])
        px[fy + 2:fy + 5, fx] = (62, 140, 80)
        px[fy + 3, fx - 2:fx + 3] = (84, 170, 92)
        px[fy - 2:fy + 3, fx] = petal
        px[fy, fx - 2:fx + 3] = petal
        px[fy - 1:fy + 2, fx - 1:fx + 2] = petal
        px[fy, fx] = (250, 190, 70)
    return np.clip(px, 0, 255).astype(np.uint8)


def carpets(px, rugs):  # for the cat cafe and the casino
    yy, xx = np.mgrid[0:px.shape[0], 0:px.shape[1]]
    f = px.astype(float)
    for x, y, w, h, cloth, trim in rugs:
        rug(f, xx, yy, x, y, w, h, 2, cloth, trim, False)
    px[:] = np.clip(f, 0, 255).astype(np.uint8)
