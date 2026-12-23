"""The zoo: its animals, their babies, what they eat, and everything that stands around.
draw_world.py uses this file. All designs are original."""
import math
from draw_pip import OUT, RAMP, both, ell, poly

Art = None  # draw_world.py puts its drawing class here
WHITE = (255, 255, 255)
RAMP.update({
    "capy": [(112, 64, 62), (158, 98, 74), (198, 138, 92), (232, 184, 130)],
    "eleph": [(92, 96, 148), (128, 138, 186), (168, 182, 216), (208, 222, 242)],
    "sand": [(188, 108, 62), (228, 156, 82), (250, 202, 118), (255, 232, 166)],
    "mane": [(112, 46, 52), (164, 72, 54), (210, 106, 58), (242, 152, 84)],
    "fox": [(126, 42, 54), (182, 66, 54), (226, 102, 60), (250, 152, 92)],
    "sock": [(45, 27, 62), (64, 44, 88), (88, 66, 118), (124, 104, 158)],
    "gira": [(204, 128, 62), (242, 180, 84), (255, 216, 122), (255, 240, 178)],
    "patch": [(122, 62, 54), (166, 92, 62), (196, 118, 72), (216, 146, 92)],
    "bamboo": [(66, 118, 70), (108, 162, 78), (162, 204, 96), (214, 236, 146)],
    "ice": [(112, 160, 204), (160, 206, 234), (206, 234, 248), (248, 254, 255)],
    "rock": [(104, 84, 118), (150, 124, 142), (196, 166, 166), (232, 208, 194)],
})
KINDS = ("capybara", "elephant", "giraffe", "penguin", "redpanda", "lion")
GX, GY = 100, 188  # where the animal stands on its picture


class Beast:
    """Shapes measured from the ground under the middle. The head has its own size,
    so a baby is a small body with a big head."""
    def __init__(self, baby, neck, pose, hat):
        self.s = Art(200, 200)
        self.baby, self.pose, self.hat = baby, pose, hat
        self.k = 0.5 if baby else 1
        self.hk = 0.66 if baby else 1
        self.neck = neck  # the head grows from here
        self.move = (0, 0)

    def at(self, x, y, head=False):
        if head:
            nx, ny = self.neck
            return GX + (nx + self.move[0]) * self.k + (x - nx) * self.hk, GY + (ny + self.move[1]) * self.k + (y - ny) * self.hk
        return GX + x * self.k, GY + y * self.k

    def shape(self, shapes, head):
        k = self.hk if head else self.k
        out = []
        for shape in shapes:
            if isinstance(shape, list):
                out.append(poly([self.at(x, y, head) for x, y in shape]))
            else:
                x, y, rx, ry = shape
                out.append(ell(*self.at(x, y, head), rx * k, ry * k))
        return both(*out)

    def body(self, ramp, depth, *shapes, line=True):
        self.s.part(ramp, self.shape(shapes, False), max(1, depth * self.k), line)

    def head(self, ramp, depth, *shapes, line=True):
        self.s.part(ramp, self.shape(shapes, True), max(1, depth * self.hk), line)

    def tube(self, ramp, depth, points, r0, r1, head=False, line=True):
        """A smooth neck, trunk or tail through the points."""
        dots = []
        for i in range(41):
            t = i / 40 * (len(points) - 1)
            j = min(int(t), len(points) - 2)
            p = [points[max(0, min(len(points) - 1, j + n))] for n in (-1, 0, 1, 2)]
            u = t - j
            x, y = (0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3) for a, b, c, d in zip(*p))
            r = r0 + (r1 - r0) * i / 40
            dots.append((x, y, r, r))
        (self.head if head else self.body)(ramp, depth, *dots, line=line)

    def dots(self, color, x, y, points):
        px, py = self.at(x, y, True)
        self.s.dots(color, [(round(px) + i, round(py) + j) for i, j in points])

    def eye(self, x, y, shut=False):
        big = not self.baby
        if self.pose == "3":  # squeezed shut: > <
            self.dots(OUT, x, y, [(-1, -1), (0, 0), (1, 1), (0, 2), (-1, 3), (0, -1), (1, 0), (1, 2), (0, 3)] if big else [(-1, 0), (0, 1), (-1, 2)])
        elif shut:
            self.dots(OUT, x, y, [(-2, 1), (-1, 2), (0, 2), (1, 2), (2, 1)] if big else [(-1, 1), (0, 2), (1, 1)])
        else:
            wide, tall = (4, 6) if big else (3, 4)
            self.dots(OUT, x, y, [(i, j) for i in range(wide) for j in range(tall) if not (i in (0, wide - 1) and j in (0, tall - 1) and big)] )
            self.dots((92, 62, 150), x, y, [(1, tall - 2), (2, tall - 2)] if big else [])
            self.dots(WHITE, x, y, [(1, 1), (2, 1), (1, 2)] if big else [(0, 0), (1, 1)])

    def blush(self, x, y):
        self.dots((248, 128, 134), x, y, [(i, j) for i in range(4 if not self.baby else 3) for j in range(2)])

    def mouth(self, x, y):
        if self.pose == "3":  # yuck
            self.dots(OUT, x, y, [(-3, 1), (-2, 0), (-1, 1), (0, 0), (1, 1), (2, 0), (3, 1)])
            self.dots((255, 122, 140), x, y, [(i, j) for i in range(0, 3) for j in range(2, 6)] + [(1, 6)])
            self.dots((206, 68, 98), x, y, [(1, 2), (1, 3)])
        else:
            self.dots(OUT, x, y, [(-2, 0), (-1, 1), (0, 0), (1, 1), (2, 0)] if not self.baby else [(-1, 0), (0, 1), (1, 0)])

    def legs(self, ramp, spots, r, tall, foot=None, back=None):
        """Far legs first, a bit darker. Two of the four are lifted in every other picture."""
        for i, x in enumerate(spots):
            lift = 0 if self.pose != "1" else 5 if i in (1, 2) else 0
            lean = 0 if self.pose != "1" else (-4, 4, -3, 4)[i]
            color = back if i < 2 and back else ramp
            self.body(color, r * 0.8, [(x - r, -tall), (x + r, -tall), (x + r + lean, -r * 0.6 - lift), (x - r + lean, -r * 0.6 - lift)], (x + lean, -r * 0.7 - lift, r, r * 0.7))
            if foot:
                self.body(foot, 2, (x + lean + 1, -r * 0.45 - lift, r * 1.08, r * 0.5))

    def santa(self, x, y, size=1):
        if not self.hat:
            return
        self.head("red", 4, [(x - 11 * size, y), (x + 11 * size, y), (x - 3 * size, y - 19 * size), (x - 15 * size, y - 12 * size)])
        self.head("trim", 3, (x - 15 * size, y - 10 * size, 4 * size, 4 * size))
        self.head("trim", 2, (x, y, 13 * size, 3.6 * size))

    def done(self):
        return self.s, (GX, GY)


def elephant(b):
    up = b.pose == "2"
    b.tube("eleph", 3, [(-52, -58), (-60, -48), (-60, -34)], 3, 2)
    b.body("sock", 2, (-60, -31, 4, 5))
    b.legs("eleph", (-32, 16, -20, 28), 11, 40, back="sock" if False else None)
    b.body("eleph", 20, (-10, -56, 45, 32))
    b.body("berry", 3, (-12, -80, 27, 9), [(-39, -80), (15, -80), (13, -60), (-37, -60)]) if not b.baby else None
    if not b.baby:
        b.body("gold", 1, [(-37, -63), (13, -63), (13, -59), (-37, -59)], line=False)
    trunk = [(56, -62), (70, -66), (78, -84), (72, -102), (64, -106)] if up else [(54, -58), (66, -46), (66, -28), (72, -18), (80, -22)]
    b.tube("eleph", 5, trunk, 11, 5.5, head=True)
    b.head("eleph", 16, (40, -72, 27, 26), (52, -58, 14, 12))
    b.head("trim", 2, [(48, -48), (54, -48), (62, -38), (56, -40)])
    b.head("eleph", 7, (16, -76, 19, 24), (10, -62, 12, 14))
    b.head("berry", 5, (15, -74, 12, 17), (11, -63, 7, 9), line=False)
    b.eye(47, -78, up)
    b.blush(42, -64)
    if b.pose == "3":
        b.mouth(52, -50)
    b.santa(38, -95)


def giraffe(b):
    low = b.pose == "2"
    b.tube("gira", 2, [(-40, -72), (-48, -62), (-48, -48)], 2.6, 1.6)
    b.body("mane", 2, (-48, -45, 3.4, 5))
    b.legs("gira", (-28, 8, -18, 18), 6, 56, foot="patch")
    b.body("gira", 13, (-10, -68, 32, 20))
    for x, y, rx, ry in ((-28, -72, 7, 6), (-13, -78, 7, 5), (-17, -62, 6, 5), (1, -68, 7, 6), (-32, -60, 4, 4), (12, -76, 5, 5)):
        b.body("patch", 3, (x, y, rx, ry), line=False)
    neck = [(10, -74), (26, -96), (44, -98), (54, -84)] if low else [(10, -74), (18, -96), (24, -118), (30, -134)]
    b.tube("mane", 2, [(x - 6, y - 4) for x, y in neck[:3]] + [(neck[3][0] - 8, neck[3][1] - 6)], 5, 4)
    b.tube("gira", 8, neck, 13, 8)
    spots = ((16, -82, 5, 5), (27, -96, 5, 4), (39, -98, 4, 4)) if low else ((13, -84, 6, 5), (20, -98, 5, 5), (23, -113, 4.5, 4.5), (29, -124, 3.5, 3.5))
    for x, y, rx, ry in spots:
        b.body("patch", 2, (x, y, rx, ry), line=False)
    b.move = (26, 56) if low else (0, 0)
    b.head("patch", 2, [(26, -152), (30, -152), (32, -166), (27, -166)], (29, -167, 4, 4), [(37, -152), (41, -152), (45, -165), (40, -166)], (43, -167, 4, 4))
    b.head("gira", 4, [(24, -146), (8, -152), (12, -140), (24, -138)])
    b.head("gira", 11, (35, -142, 16, 15), (47, -134, 14, 10))
    b.head("cream", 7, (52, -132, 11, 8.5))
    b.dots(OUT, 55, -136, [(0, 0), (1, 0), (4, 0)])
    b.eye(37, -147, low)
    b.blush(33, -134)
    if low:
        b.dots((112, 84, 168), 58, -127, [(i, j) for i in range(5) for j in range(9)] + [(1, 9), (2, 9), (3, 9)])
        b.dots((150, 118, 200), 59, -126, [(0, j) for j in range(7)])
    else:
        b.mouth(53, -128)
    b.santa(32, -154, 0.9)


def lion(b):
    roar = b.pose == "2"
    b.tube("sand", 2, [(-40, -36), (-54, -34), (-60, -48), (-54, -60)], 3, 2.6)
    b.body("mane", 4, (-53, -63, 6.5, 8))
    b.legs("sand", (-28, 6, -18, 16), 7.5, 26)
    b.body("sand", 13, (-10, -36, 34, 19))
    b.body("cream", 4, (-8, -23, 22, 5), line=False)
    if roar:
        b.move = (2, -5)
    petals = [(28 + math.cos(a) * 21, -54 + math.sin(a) * 20, 11, 11) for a in [i * math.pi / 5.5 for i in range(11)]]
    if b.baby:
        b.head("mane", 3, (26, -72, 6, 7), (32, -74, 5, 6))
    else:
        b.head("mane", 9, (28, -54, 24, 23), *petals)
    b.head("sand", 4, (15, -72, 6.5, 6.5), (43, -72, 6.5, 6.5))
    b.head("berry", 2, (16, -71, 3, 3), (42, -71, 3, 3), line=False)
    b.head("sand", 11, (30, -53, 21 if b.baby else 19, 19 if b.baby else 17.5))
    if roar:
        b.head("cream", 5, (34, -49, 11, 6))
        b.head("red", 3, (34, -41, 9, 8))
        b.head("berry", 2, (34, -37, 5, 3), line=False)
        b.head("trim", 1, [(27, -47), (31, -47), (29, -42)], [(37, -47), (41, -47), (39, -42)], line=False)
    else:
        b.head("cream", 5, (35, -44, 11, 7.5))
        b.mouth(37, -43)
    b.head("sock", 2, [(32, -53), (41, -53), (36.5, -47)])
    b.eye(23, -60, roar)
    b.eye(42, -60, roar)
    b.blush(17, -48)
    b.santa(28, -74)


def capybara(b):
    lie = b.pose == "2"
    down = 12 if lie else 0
    if lie:
        b.body("capy", 3, (-24, -4, 11, 4.5), (18, -4, 12, 4.5))
    else:
        b.legs("capy", (-28, 6, -19, 15), 6.5, 18, foot="sock")
    b.body("capy", 15, (-8, -32 + down, 36, 21), (10, -32 + down, 20, 19))
    b.move = (0, down)
    b.head("capy", 3, (11, -64, 6, 6), (28, -67, 5.5, 5.5))
    b.head("sock", 1, (12, -63, 2.6, 2.6), line=False)
    b.head("capy", 13, (24, -48, 21, 19), (42, -44, 18, 15), [(28, -65), (48, -58), (50, -31), (22, -30)])
    b.head("patch", 6, (50, -43, 10, 12.5), line=False)
    b.dots(OUT, 51, -52, [(0, 0), (1, 0), (0, 1), (6, 0), (6, 1)])
    b.eye(29, -55, lie)
    b.blush(25, -42)
    b.mouth(51, -36)
    if b.hat:
        b.santa(24, -63, 0.9)
    elif not b.baby:  # an orange on its head, as it should be
        b.head("bill", 5, (21, -73, 9, 8.5))
        b.head("leaf", 1, [(21, -81), (30, -86), (26, -79)])


def penguin(b):
    if b.pose == "2":  # sliding on its belly
        b.body("bill", 2, [(-34, -14), (-50, -20), (-47, -12)], [(-34, -8), (-50, -7), (-44, -1)])
        b.body("navy", 13, (-6, -17, 34, 16))
        b.body("trim", 6, (0, -10, 28, 9.5))
        b.body("navy", 3, [(-2, -24), (-26, -37), (-20, -21)])
        b.move = (24, 26)
    else:
        lift = 5 if b.pose == "1" else 0
        b.body("bill", 3, (-8, -3 - lift, 9, 4), (11, -3 if b.pose != "1" else -3, 9, 4))
        b.body("navy", 3, [(-14, -48), (-30, -24 - lift), (-24, -18 - lift), (-12, -30)])
        b.body("navy", 15, (0, -34, 22, 32))
        b.body("trim", 9, (6, -29, 16, 26))
    b.head("navy", 12, (4, -70, 20, 18))
    b.head("trim", 6, (-1, -68, 8, 9), (15, -68, 8, 9), (8, -62, 12, 8))
    b.head("bill", 3, (12, -63, 7, 4))
    b.head("gold", 3, (-13, -62, 4, 7), line=False)
    if b.pose == "3":
        b.dots((255, 122, 140), 13, -59, [(i, j) for i in range(3) for j in range(5)])
    b.eye(0, -72)
    b.eye(16, -72)
    b.blush(-4, -62)
    if b.pose != "2":
        b.head("red", 3, (3, -53, 17, 5))
        b.head("red", 2, [(-8, -52), (-16, -36), (-7, -34), (0, -50)])
        flap = b.pose in "13"
        b.body("navy", 3, [(12, -46), (34, -40 if flap else -24), (30, -32 if flap else -18), (10, -30)]) if flap else b.body("navy", 3, [(16, -46), (28, -24), (22, -18), (12, -30)])
    b.santa(2, -86)


def redpanda(b):
    stand = b.pose == "2"
    tail = [(-26, -24), (-46, -22), (-58, -36), (-56, -54)] if not stand else [(-12, -12), (-32, -8), (-46, -18), (-50, -34)]
    b.tube("fox", 5, tail, 8, 10)
    for t in (0.42, 0.68, 0.94):  # rings
        i = t * 3
        j = min(2, int(i))
        x = tail[j][0] + (tail[j + 1][0] - tail[j][0]) * (i - j)
        y = tail[j][1] + (tail[j + 1][1] - tail[j][1]) * (i - j)
        b.body("cream", 3, (x, y, 8.5, 4.5) if j == 2 else (x, y, 4.5, 8), line=False)
    if stand:
        b.body("sock", 3, (-9, -4, 9, 5), (11, -4, 9, 5))
        b.body("fox", 11, (0, -26, 18, 23))
        b.body("sock", 6, (3, -24, 11, 17), line=False)
        for d in (-1, 1):
            b.body("sock", 3, [(d * 10, -40), (d * 16, -32), (d * 32, -56), (d * 25, -61)], (d * 29, -59, 6, 6))
        b.move = (-22, -14)
    else:
        b.legs("sock", (-22, 6, -14, 14), 6.5, 20)
        b.body("fox", 12, (-6, -30, 29, 17))
        b.body("sock", 3, (-4, -17, 20, 4), line=False)
    b.head("trim", 4, (8, -66, 8, 9), (38, -66, 8, 9))
    b.head("fox", 3, (10, -64, 4.5, 5), (36, -64, 4.5, 5), line=False)
    b.head("fox", 12, (24, -50, 23, 18))
    b.head("trim", 3, (12, -59, 5, 3), (35, -59, 5, 3), (8, -45, 7, 6), (40, -45, 7, 6), line=False)
    b.head("trim", 5, (25, -42, 11, 7.5), line=False)
    b.dots(OUT, 23, -47, [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (1, 1), (2, 1), (3, 1), (2, 2)])
    b.mouth(25, -40)
    b.eye(12, -54)
    b.eye(33, -54)
    b.santa(23, -66)


NECK = {"capybara": (16, -44), "elephant": (24, -64), "giraffe": (28, -132), "penguin": (2, -54), "redpanda": (14, -42), "lion": (16, -46)}


def beast(what, xmas=False):  # "capybara0" to "capybara3", or "baby_capybara0"
    baby = what.startswith("baby_")
    kind, pose = what.replace("baby_", "")[:-1], what[-1]
    b = Beast(baby, NECK[kind], pose, xmas)
    globals()[kind](b)
    return b.done()


# ---------- what they eat ----------
def food(kind):
    s = Art(30, 26)
    if kind == "melon":
        s.part("leaf", poly([(2, 8), (28, 8), (24, 18), (15, 23), (6, 18)]), 4)
        s.part("red", poly([(5, 8), (25, 8), (21, 16), (15, 19), (9, 16)]), 3)
        s.dots(OUT, [(10, 11), (15, 13), (20, 11), (13, 16), (17, 16)])
    if kind == "peanuts":
        for x, y in ((9, 15), (19, 18), (17, 8)):
            s.part("coat", both(ell(x - 3, y, 4.500, 4), ell(x + 3, y - 1, 4.500, 4)), 3)
            s.dots(RAMP["coat"][0], [(x - 4, y), (x - 2, y + 1), (x + 3, y), (x + 4, y - 2)])
    if kind == "leaves":
        s.part("wood", poly([(4, 23), (7, 24), (24, 6), (22, 4)]), 1)
        for x, y in ((8, 12), (14, 7), (21, 4), (15, 20), (21, 14), (26, 9)):
            s.part("leaf", ell(x, y, 5, 3.500), 3)
    if kind == "herring":
        s.part("navy", both(ell(13, 13, 11, 5.500), poly([(21, 13), (28, 6), (28, 20)])), 4)
        s.part("trim", ell(12, 16, 8, 2.500), 2, False)
        s.dots(OUT, [(6, 11), (7, 11), (6, 12)])
        s.dots(RAMP["steel"][3], [(12, 9), (13, 10), (16, 9), (17, 10)])
    if kind == "bamboo":
        for x in (8, 14, 20):
            s.part("bamboo", poly([(x - 2.500, 23), (x + 2.500, 23), (x + 4.500, 5), (x - 0.500, 5)]), 2)
            s.dots(RAMP["bamboo"][0], [(x + i, y) for y in (17, 11) for i in range(-1, 4)])
        s.part("leaf", both(poly([(22, 7), (29, 2), (27, 9)]), poly([(10, 6), (2, 3), (6, 10)])), 2)
    if kind == "steak":
        s.part("red", both(ell(12, 14, 10, 8), ell(20, 11, 7, 6)), 5)
        s.part("cream", ell(12, 13, 4, 3), 2)
        s.part("trim", both(box(24, 9, 28, 12), ell(28, 8, 2, 2), ell(28, 13, 2, 2)), 1) if False else s.part("trim", ell(25, 8, 3, 2.500), 1)
    return s, (15, 23)


# ---------- around the zoo ----------
def rect(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def zoosign():  # stands in town where the road to the zoo starts
    s = Art(110, 120)
    for x in (22, 86):
        s.part("wood", rect(x - 5, 54, x + 5, 112), 3)
    s.part("wood", both(rect(8, 50, 100, 84)), 5)
    s.part("leaf", rect(13, 55, 95, 79), 3, False)
    for x in (54,):  # a paw
        s.part("trim", both(ell(x, 71, 7, 5.500), ell(x - 9, 65, 2.600, 3.200), ell(x - 3.500, 61, 2.600, 3.200), ell(x + 3.500, 61, 2.600, 3.200), ell(x + 9, 65, 2.600, 3.200)), 2)
    # a giraffe looks over it, and a small lion beside it
    s.part("gira", both(rect(23, 26, 34, 52), ell(30, 20, 11, 10), ell(38, 25, 8, 6)), 6)
    s.part("patch", both(ell(27, 38, 3, 3), ell(31, 46, 2.500, 2.500)), 1, False)
    s.part("patch", both(rect(24, 5, 27, 12), ell(25, 5, 2.500, 2.500), rect(32, 5, 35, 12), ell(34, 5, 2.500, 2.500)), 1)
    s.dots(OUT, [(x, y) for x in (32, 33) for y in (17, 18, 19)] + [(42, 23)])
    s.part("mane", both(*[ell(78 + math.cos(i) * 11, 41 + math.sin(i) * 9, 6, 6) for i in range(7)], ell(78, 41, 12, 10)), 5)
    s.part("sand", ell(78, 43, 9.500, 8), 5)
    s.dots(OUT, [(x, y) for x in (74, 82) for y in (40, 41, 42)] + [(77, 44), (78, 44), (79, 44), (78, 45)])
    return s, (54, 112)


def zoocart():  # animal food
    s = Art(130, 120)
    for x in (18, 108):
        s.part("wood", rect(x - 3, 34, x + 3, 84), 2)
    s.part("coat", rect(8, 66, 118, 98), 6)
    s.part("trim", rect(4, 62, 122, 69), 3)
    for x, ramp in ((22, "leaf"), (46, "red"), (70, "bamboo"), (94, "coat")):  # baskets
        s.part(ramp, both(ell(x, 58, 9, 6), ell(x + 5, 55, 6, 5)), 3)
        s.part("wood", rect(x - 11, 57, x + 12, 66), 3)
    for i in range(6):
        s.part("teal" if i % 2 else "trim", both(rect(4 + i * 20, 16, 24 + i * 20, 32), ell(14 + i * 20, 32, 10, 7)), 4)
    s.part("wood", rect(2, 10, 126, 18), 2)
    s.part("trim", both(ell(63, 84, 8, 6), ell(53, 77, 3, 3.500), ell(59, 74, 3, 3.500), ell(67, 74, 3, 3.500), ell(73, 77, 3, 3.500)), 2)
    for x in (30, 96):
        s.part("dark", ell(x, 101, 11, 11), 3)
        s.part("gold", ell(x, 101, 6, 6), 2)
    return s, (63, 111)


def zooboard():  # the zoo book, with photos pinned on it
    s = Art(90, 90)
    for x in (12, 78):
        s.part("wood", rect(x - 4, 14, x + 4, 84), 3)
    s.part("wood", rect(4, 14, 86, 62), 4)
    s.part("sand", rect(9, 19, 81, 57), 2, False)
    for x, y, ramp in ((22, 34, "teal"), (45, 40, "berry"), (67, 33, "gold")):
        s.part("trim", rect(x - 9, y - 10, x + 9, y + 12), 2)
        s.part(ramp, rect(x - 7, y - 8, x + 7, y + 6), 2, False)
        s.dots(OUT, [(x - 3, y - 2), (x + 2, y - 2), (x - 2, y + 1), (x - 1, y + 2), (x, y + 2), (x + 1, y + 1)])
        s.dots(RAMP["red"][2], [(x, y - 11), (x + 1, y - 11), (x, y - 10), (x + 1, y - 10)])
    s.part("leaf", poly([(0, 15), (45, 1), (90, 15), (90, 20), (0, 20)]), 3)
    return s, (45, 84)


def topiary():  # a hedge that thinks it is an elephant
    s = Art(130, 120)
    s.part("stone", ell(62, 104, 50, 11), 4)
    s.part("leaf", both(ell(52, 60, 36, 28), rect(24, 62, 42, 101), rect(62, 62, 80, 101), ell(88, 48, 22, 21)), 16)
    s.part("leaf", both(*[ell(104 + math.sin(i / 3) * 7, 56 + i * 3.200, 7 - i * 0.200, 6) for i in range(12)]), 4)
    s.part("leaf", ell(76, 48, 13, 18), 7)
    for x, y in ((34, 48), (50, 42), (60, 60), (40, 70), (28, 84), (70, 84), (92, 38), (76, 46), (54, 74)):
        s.dots(RAMP["leaf"][1], [(x + i, y + abs(i - 3) // 2) for i in range(7)])
    for x, y, r in ((40, 56, "berry"), (62, 46, "gold"), (30, 66, "trim"), (52, 84, "berry"), (74, 72, "gold"), (72, 40, "trim"), (100, 38, "berry")):
        s.part(r, ell(x, y, 3, 3), 2)
    s.dots(OUT, [(x, y) for x in (94, 95, 96) for y in (44, 45, 46, 47)])
    s.dots(WHITE, [(94, 44)])
    return s, (62, 112)


def fence(what):  # "wood130": material and width
    kind, wide = what.rstrip("0123456789"), int("".join(ch for ch in what if ch.isdigit()))
    s = Art(wide + 12, 44)
    many = max(2, round(wide / 32))
    ramp = {"wood": "wood", "ice": "ice", "bamboo": "bamboo"}[kind]
    for y in (17, 28):
        s.part(ramp, rect(4, y, wide + 8, y + 5), 2)
    for i in range(many + 1):
        x = 6 + wide * i / many
        s.part(ramp, both(rect(x - 4, 10, x + 4, 40), ell(x, 10, 4, 4)), 3)
        if kind == "bamboo":
            s.dots(RAMP["bamboo"][0], [(round(x) + d, y) for d in range(-4, 4) for y in (15, 25, 34)])
        if kind == "ice":
            s.part("trim", ell(x, 9, 5, 3), 2)
    return s, (6 + wide // 2, 40)


def post(kind):  # the sides of a pen, seen from the end
    s = Art(16, 60)
    s.part(kind, rect(5, 6, 8, 52), 1)
    s.part(kind, rect(8, 10, 11, 56), 1)
    s.part(kind, both(rect(4, 22, 12, 54), ell(8, 22, 4, 4)), 3)
    if kind == "ice":
        s.part("trim", ell(8, 21, 5, 3), 2)
    return s, (8, 54)


def acacia():
    s = Art(150, 150)
    s.part("wood", both(poly([(68, 144), (84, 144), (80, 96), (72, 96)]), poly([(74, 104), (80, 100), (48, 58), (42, 62)]), poly([(74, 102), (80, 104), (112, 56), (106, 52)])), 5)
    s.part("leaf", both(ell(46, 52, 38, 15), ell(104, 46, 38, 16), ell(76, 32, 44, 17)), 12)
    for x, y in ((30, 46), (52, 50), (76, 26), (96, 38), (118, 44), (62, 34)):
        s.dots(RAMP["leaf"][1], [(x + i, y + abs(i - 3) // 2) for i in range(7)])
    return s, (76, 143)


def priderock():
    s = Art(150, 100)
    s.part("rock", poly([(12, 92), (20, 52), (44, 34), (92, 26), (140, 20), (144, 30), (112, 46), (118, 92)]), 12)
    s.part("rock", poly([(4, 94), (10, 72), (34, 64), (50, 94)]), 7)
    s.part("rock", poly([(92, 94), (100, 70), (124, 66), (136, 94)]), 7)
    s.dots(RAMP["rock"][0], [(48 + i, 56 + i // 2) for i in range(16)] + [(74 - i // 3, 44 + i) for i in range(14)] + [(106 + i // 3, 78 + i) for i in range(9)])
    return s, (72, 92)


def bambooclump():
    s = Art(90, 140)
    for i, (x, lean, tall) in enumerate(((22, -8, 100), (68, 10, 96), (34, -3, 118), (58, 5, 124), (46, 1, 132))):
        s.part("bamboo", poly([(x - 4, 134), (x + 4, 134), (x + 4 + lean, 136 - tall), (x - 3 + lean, 136 - tall)]), 3)
        for y in range(134 - 18, 136 - tall, -18):
            at = x + lean * (134 - y) / tall
            s.dots(RAMP["bamboo"][0], [(round(at) + d, y) for d in range(-4, 5)])
            s.dots(RAMP["bamboo"][3], [(round(at) + d, y + 1) for d in range(-3, 3)])
        for k, side in enumerate((-1, 1, -1)):
            lx, ly = x + lean, 142 - tall + k * 13
            s.part("leaf", both(poly([(lx, ly), (lx + side * 13, ly - 8), (lx + side * 21, ly + 3), (lx + side * 11, ly + 2)])), 3)
    return s, (45, 133)


def igloo():
    s = Art(120, 90)
    s.part("ice", both(ell(54, 82, 48, 58)), 18)
    s.part("ice", both(ell(82, 82, 24, 32)), 8)
    s.part("dark", both(ell(84, 82, 14, 22)), 4)
    s.px[83:] = 0
    s.dots(RAMP["ice"][0], [(x, y) for y in (40, 54, 68) for x in range(6, 104) if s.px[y, x, 3] and tuple(s.px[y, x, :3]) != RAMP["dark"][1] and not (66 < x < 104 and y > 50)])
    s.dots(RAMP["ice"][0], [(x + (y // 14 % 2) * 12, y) for x in range(18, 64, 24) for y in range(30, 82) if s.px[y, x + (y // 14 % 2) * 12, 3]])
    return s, (56, 80)


def bigball():
    s = Art(50, 50)
    s.part("trim", ell(25, 25, 20, 20), 10)
    s.part("red", both(poly([(25, 25), (8, 14), (16, 7), (25, 5)])), 3, False)
    s.part("teal", both(poly([(25, 25), (44, 18), (45, 28), (40, 38)])), 3, False)
    s.part("gold", both(poly([(25, 25), (22, 45), (12, 40), (6, 30)])), 3, False)
    s.part("trim", ell(25, 25, 4, 4), 2, False)
    return s, (25, 44)


def bucket():  # yuzu for the bath
    s = Art(44, 40)
    for x, y in ((14, 14), (26, 13), (20, 9), (31, 16)):
        s.part("bill", ell(x, y, 6, 5.500), 4)
    s.part("wood", poly([(6, 16), (38, 16), (34, 36), (10, 36)]), 5)
    s.part("gold", rect(8, 24, 36, 27), 1, False)
    return s, (22, 35)


PLAIN = (zoosign, zoocart, zooboard, topiary, acacia, priderock, bambooclump, igloo, bigball, bucket)
FENCES = [m + str(w) for m in ("wood", "ice", "bamboo") for w in (130, 150, 170, 190)]
FOODS = ("melon", "peanuts", "leaves", "herring", "bamboo", "steak")
