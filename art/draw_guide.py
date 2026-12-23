"""Draws Bolt, the little robot who shows new players around. Run it from this folder: python draw_guide.py"""
import os

from draw_pip import both, ell, poly
from PIL import Image
from draw_world import Art, box

os.makedirs("guide", exist_ok=True)


def bolt(step, talk):
    s = Art(60, 72)
    m = 30
    # the propeller that keeps it up
    w = (20, 9)[step]
    s.part("s_banana", both(ell(m - w * 0.55, 7, w * 0.55, 2.6), ell(m + w * 0.55, 7, w * 0.55, 2.6)), 2)
    s.part("s_white", box(m - 1.5, 7, m + 1.5, 15), 1)
    s.part("s_pink", ell(m, 7, 3, 3), 1)
    # small body and round hands, one of them waves
    s.part("s_cyan", ell(m, 55, 11, 9), 4)
    s.part("s_banana", ell(m, 55, 3.6, 3.6), 2)
    s.part("s_white", ell(m - 14, 54 - step * 2, 4.4, 4.4), 2)
    if not talk:
        s.part("s_white", ell(m + 15, 54 + step, 4.4, 4.4), 2)
    # a big head with a screen
    for d in (-1, 1):
        s.part("s_pink", ell(m + d * 23, 31, 4.4, 6.4), 2)
    s.part("s_white", ell(m, 31, 23, 18.5), 7)
    s.part("s_night", ell(m, 32, 18.5, 13.5), 3)
    for d in (-1, 1):
        s.part("s_cyan", ell(m + d * 7.6, 30, 3.7, 5), 2, False)
        s.part("s_white", ell(m + d * 7.6 - 1.2, 28, 1.5, 1.7), 1, False)
        s.part("s_pink", ell(m + d * 12.5, 37, 2.6, 1.5), 1, False)
    if talk:
        s.part("s_white", ell(m + 21, (50, 46)[step], 4.6, 4.6), 2)
    if talk and step:
        s.part("s_pink", ell(m, 38, 3.4, 2.8), 1, False)
    else:
        s.dots((160, 240, 255), [(m - 3, 37), (m - 2, 38), (m - 1, 38), (m, 38), (m + 1, 38), (m + 2, 38), (m + 3, 37)])
    return Image.fromarray(s.px)


if __name__ == "__main__":
    for t in (0, 1):
        for k in (0, 1):
            bolt(k, t).save(f"guide/{('fly', 'talk')[t]}{k}.png")
