"""Draws Pip, an original hero, as 72x72 pixel art. Run: python draw_pip.py
Needs Pillow, numpy and scipy. Shapes are drawn large, lit from the top left,
then reduced to clean pixels with a small fixed palette."""
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

N, S = 72, 8
PAD = 4  # empty space around the drawing so nothing gets cut off
OUT = (45, 27, 62)
RAMP = {  # dark to light
    "coat": [(196, 104, 40), (238, 157, 44), (255, 203, 62), (255, 233, 122)],
    "bill": [(178, 62, 48), (226, 95, 52), (250, 138, 66), (255, 183, 110)],
    "skin": [(196, 112, 92), (232, 158, 124), (252, 200, 160), (255, 225, 193)],
    "hair": [(84, 40, 74), (122, 58, 88), (163, 82, 99), (204, 116, 112)],
    "boot": [(38, 70, 112), (48, 106, 150), (72, 152, 186), (134, 208, 218)],
    "tube": [(92, 52, 128), (134, 78, 172), (178, 118, 212), (216, 170, 238)],
    "trim": [(176, 150, 190), (216, 196, 220), (242, 230, 238), (255, 255, 255)],
    "hole": [(45, 27, 62), (58, 34, 80), (70, 42, 96), (84, 52, 112)],
}
LIGHT = np.array([-0.5, -0.65, 0.58])


class Sprite:
    def __init__(self):
        self.px = np.zeros((N, N, 4), np.uint8)

    def part(self, ramp, draw, depth=6, line=True):
        big = Image.new("L", (N * S, N * S))
        draw(ImageDraw.Draw(big))
        box = big.getbbox()
        if not box:
            return
        x0, y0 = (max(0, v // S - 3) for v in box[:2])
        x1, y1 = (min(N, v // S + 4) for v in box[2:])
        area = np.array(big.crop((x0 * S, y0 * S, x1 * S, y1 * S))) > 0
        self.shade(self.px[y0:y1, x0:x1], area, ramp, depth, line)

    def shade(self, px, m, ramp, depth, line):
        rows, cols = px.shape[:2]
        d = np.minimum(nd.distance_transform_edt(m) / S, depth)
        h = nd.gaussian_filter(np.sqrt(np.maximum(0, 2 * depth * d - d * d)), S * 0.8)
        gy, gx = np.gradient(h, 1 / S)
        lum = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / np.sqrt(gx**2 + gy**2 + 1)
        cell = lambda a: a.reshape(rows, S, cols, S).mean((1, 3))
        cover = cell(m.astype(float))
        small = cover >= 0.5
        lum = cell(lum * m) / np.maximum(cover, 0.01)
        tone = np.digitize(lum, [0.18, 0.5, 0.87])
        if line:  # dark edge where this part overlaps something already drawn
            ring = nd.binary_dilation(small) & ~small & (px[..., 3] > 0)
            px[ring] = (*OUT, 255)
        px[small] = np.c_[np.array(RAMP[ramp])[tone[small]], np.full(small.sum(), 255)]
        return small

    def dots(self, color, points):
        for x, y in points:
            x, y = x + PAD, y + PAD
            if 0 <= x < N and 0 <= y < N:
                self.px[y, x] = (*color, 255)

    def finish(self):
        solid = self.px[..., 3] > 0
        self.px[nd.binary_dilation(solid) & ~solid] = (*OUT, 255)
        return Image.fromarray(self.px)


def ell(x, y, rx, ry):
    x, y = x + PAD, y + PAD
    return lambda d: d.ellipse([(x - rx) * S, (y - ry) * S, (x + rx) * S, (y + ry) * S], fill=255)


def poly(points):
    return lambda d: d.polygon([((x + PAD) * S, (y + PAD) * S) for x, y in points], fill=255)


def both(*shapes):
    return lambda d: [s(d) for s in shapes]


def pip(bob=0, blink=False, kick=0, step=0):
    s, b = Sprite(), bob
    # boots
    s.part("boot", both(ell(24 + step, 57, 5, 4), ell(23 + step, 53, 3.5, 4)), 4)
    s.part("boot", both(ell(37 - step, 57, 5, 4), ell(35 - step, 53, 3.5, 4)), 4)
    # raincoat
    s.part("coat", poly([(24, 36 + b), (37, 36 + b), (43, 52 + b), (40, 55 + b), (30, 56 + b), (20, 55 + b), (17, 52 + b)]), 7)
    s.dots(RAMP["coat"][0], [(x, 53 + b) for x in range(20, 41)])
    # duck hood: tuft, head, bill
    s.part("coat", both(ell(24, 7 + b, 2.6, 4.2), ell(29, 6 + b, 2.6, 4.6)), 3)
    s.part("coat", ell(30, 24 + b, 19, 17.5), 13)
    s.part("skin", ell(34, 28.500 + b, 12.5, 10.5), 4)
    # hair peeking out under the hood
    s.part("hair", poly([(22, 26 + b), (24, 19 + b), (31, 17 + b), (39, 17.500 + b), (45, 22 + b), (46, 26 + b), (42, 23 + b), (39, 25 + b), (36, 21.500 + b), (31, 25 + b), (28, 22.500 + b), (24, 28 + b)]), 4)
    s.part("bill", both(ell(36, 14.500 + b, 12.5, 3.6), ell(45, 14 + b, 5, 3)), 4)
    s.dots(OUT, [(20, 13 + b), (21, 13 + b), (20, 14 + b), (21, 14 + b), (20, 15 + b), (21, 15 + b)])
    s.dots((255, 255, 255), [(20, 13 + b)])
    # face
    for x in (29, 39):
        if blink:
            s.dots(OUT, [(x - 1, 30 + b), (x, 31 + b), (x + 1, 31 + b), (x + 2, 30 + b)])
        else:
            s.dots(OUT, [(x + i, y + b) for y in range(27, 33) for i in range(3)] + [(x - 1, y + b) for y in range(28, 32)])
            s.dots((92, 62, 150), [(x, 31 + b), (x + 1, 31 + b), (x + 1, 32 + b)])
            s.dots((255, 255, 255), [(x, 28 + b), (x, 29 + b), (x + 1, 28 + b), (x - 1, 29 + b)])
    s.dots((244, 128, 122), [(x + i, y + b) for x in (25, 42) for y in (33, 34) for i in range(3)])
    s.dots((150, 54, 72), [(34, 34 + b), (35, 35 + b), (36, 34 + b)] if not kick else [(34, 34 + b), (35, 34 + b), (36, 34 + b), (34, 35 + b), (35, 35 + b), (36, 35 + b), (35, 36 + b)])
    # confetti cannon
    x, y = -kick, 46 + b
    s.part("tube", both(ell(30 + x, y, 5, 6), poly([(30 + x, y - 6), (50 + x, y - 5), (50 + x, y + 5), (30 + x, y + 6)])), 6)
    s.part("trim", poly([(37 + x, y - 5.6), (41 + x, y - 5.4), (41 + x, y + 5.4), (37 + x, y + 5.6)]), 6, False)
    s.part("tube", poly([(49 + x, y - 5), (57 + x, y - 9), (57 + x, y + 9), (49 + x, y + 5)]), 7)
    s.part("trim", ell(57 + x, y, 3.2, 9.2), 3)
    s.part("hole", ell(57.500 + x, y, 1.7, 7), 3, False)
    # sleeve and hand
    s.part("coat", both(ell(25 + x / 2, 43 + b, 4.5, 4.5), ell(29 + x / 2, 46 + b, 4, 3.8)), 4)
    s.part("skin", ell(33.500 + x / 2, 47.500 + b, 2.8, 2.8), 3)
    if kick:
        for i, c in enumerate([(255, 94, 120), (255, 214, 74), (92, 206, 196), (255, 255, 255), (178, 118, 212)] * 2):
            px, py = 59 + (i * 3) % 4, 35 + i * 2 + b
            s.dots(c, [(px, py), (px + 1, py)])
    return s.finish()


if __name__ == "__main__":
    frames = [pip(0), pip(1), pip(1, blink=True), pip(0), pip(-1, step=2), pip(0, step=-2), pip(0, kick=4), pip(1, kick=1)]
    sheet = Image.new("RGBA", (N * len(frames), N))
    for i, f in enumerate(frames):
        sheet.paste(f, (i * N, 0))
    sheet.save("pip-sheet.png")
    frames[0].save("pip.png")
    view = Image.new("RGB", (N * 9 + N * 4 * 2, N * 9), (142, 208, 196))
    big = frames[0].resize((N * 9, N * 9), 0)
    view.paste(big, (0, 0), big)
    for i, k in enumerate((2, 4, 6, 7)):
        f = frames[k].resize((N * 4, N * 4), 0)
        view.paste(f, (N * 9 + i % 2 * N * 4, 20 + i // 2 * 310), f)
    view.save("pip-preview.png")
    order = [0, 0, 1, 1, 0, 0, 1, 2, 4, 0, 5, 0, 4, 0, 5, 0, 6, 7, 0, 6, 7, 0]
    gif = []
    for k in order:
        g = Image.new("RGB", (N, N), (142, 208, 196))
        g.paste(frames[k], (0, 0), frames[k])
        gif.append(g.resize((432, 432), 0))
    gif[0].save("pip-preview.gif", save_all=True, append_images=gif[1:], duration=150, loop=0)
