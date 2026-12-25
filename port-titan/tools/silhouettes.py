"""Turns the pictures from tools/silhouettes.js into the paths of the weapon wheel, and prints FPSHAPE for index.html.

    pip install pillow potracer
    python3 tools/silhouettes.py FOLDER
"""
import math
import sys

import potrace
from PIL import Image

NAMES = 'pistol rifle machinegun shotgun launcher plasma saber sword knife'.split()


def simpler(p, most):
    """Leaves out the points of a line that are less than most away from it."""
    if len(p) < 3:
        return p
    (x0, y0), (x1, y1) = p[0], p[-1]
    length = math.hypot(x1 - x0, y1 - y0)
    far, at = 0, 0
    for i in range(1, len(p) - 1):
        x, y = p[i]
        d = abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / length if length > 1e-6 else math.hypot(x - x0, y - y0)
        if d > far:
            far, at = d, i
    return simpler(p[:at + 1], most)[:-1] + simpler(p[at:], most) if far > most else [p[0], p[-1]]


def path(file):
    """The height of a weapon that is 100 wide, and its path. It is traced at 4 pixels for each unit."""
    a = Image.open(file).getchannel('A')
    a = a.crop(a.getbbox())
    high = a.height * 100 / a.width
    a = a.resize((400, round(high * 4)), Image.LANCZOS).point(lambda v: 255 if v > 110 else 0)
    c = Image.new('L', (408, a.height + 8))
    c.paste(a, (4, 4))
    d = ''
    for curve in potrace.Bitmap(c.point(lambda v: 0 if v else 255)).trace(turdsize=90, alphamax=0, opttolerance=.2):
        p = [(curve.start_point.x, curve.start_point.y)]
        for s in curve.segments:
            if s.is_corner:
                p.append((s.c.x, s.c.y))
            p.append((s.end_point.x, s.end_point.y))
        half = len(p) // 2
        q = [(round((x - 4) / 4), round((y - 4) / 4)) for x, y in simpler(p[:half + 1], 2.6)[:-1] + simpler(p[half:], 2.6)]
        q = [v for i, v in enumerate(q) if i == 0 or v != q[i - 1]]
        if len(set(q)) > 2:
            d += 'M' + ' '.join(f'{x} {y}' for x, y in q) + 'Z'
    return round(high), d


print('const FPSHAPE={' + ',\n  '.join("%s:[%d,'%s']" % (n, *path(f'{sys.argv[1]}/{n}.png')) for n in NAMES) + '};')
