"""Draws the picture for the phone's home screen (run from art/): ui/icon-180, -192 and -512."""
from PIL import Image, ImageDraw
import math
S = 90  # drawn small, then made bigger, so the dots stay sharp
INK = (45, 27, 62)

def draw():
    im = Image.new("RGB", (S, S)); d = ImageDraw.Draw(im); c = S / 2
    for y in range(S):  # sunburst in the colours of the game
        for x in range(S):
            a = math.atan2(y - c - 6, x - c); far = math.hypot(x - c, y - c - 6)
            ray = int((a + math.pi) / (2 * math.pi) * 16) % 2
            im.putpixel((x, y), ((255, 240, 170) if ray else (255, 225, 120)) if far < 27 else ((255, 170, 74) if ray else (255, 138, 92)) if far < 45 else ((242, 86, 122) if ray else (214, 62, 112)))
    for y in range(S - 17, S):  # the ground
        for x in range(S):
            edge = S - 15 + round(math.sin(x / 9) * 1.5)
            if y >= edge: im.putpixel((x, y), INK if y == edge else (140, 214, 92) if y < edge + 4 else (92, 176, 82))
    for i, (x, y) in enumerate([(12, 13), (74, 10), (20, 33), (79, 34), (9, 52), (81, 55), (33, 7), (58, 6)]):  # confetti
        colour = [(255, 255, 255), (98, 214, 240), (255, 214, 74), (168, 232, 90)][i % 4]
        d.rectangle((x - 1, y - 1, x + 3, y + 3), fill=INK); d.rectangle((x, y, x + 2, y + 2), fill=colour)
    p = Image.open("pip.png").convert("RGBA"); p = p.crop(p.getbbox())
    x = (S - p.width) // 2; y = S - 9 - p.height
    d.ellipse((S / 2 - 20, S - 13, S / 2 + 20, S - 6), fill=(62, 130, 66))
    im.paste(p, (x, y), p)
    return im

if __name__ == "__main__":
    im = draw()
    for size in (180, 192, 512):  # Android cuts a circle out of it: the hero stays inside
        im.resize((540, 540), Image.NEAREST).resize((size, size), Image.LANCZOS).save(f"ui/icon-{size}.png")
