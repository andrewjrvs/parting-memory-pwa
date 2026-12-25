"""Builds packs/props/celldoor.gltf.json, the barred door of a prison cell. It needs no model from outside: every part is made here.

    python3 tools/celldoor.py packs/props/celldoor.gltf.json

The door is 3.6 wide and 3.16 high, so that it fills the frame doorFrames() puts round it, and has the same lock on both sides, since a crew can stand on either.
"""
import base64, io, json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 3.6, 3.16
rnd = np.random.default_rng(7)

# The picture: four squares of worn metal, one for each kind of part.
STEEL, DARK, PAINT, BRASS = (0, 0), (1, 0), (0, 1), (1, 1)
SIDE = 256


def metal(color, wear, scratches, rust):
    grain = rnd.normal(0, 1, (SIDE, SIDE))
    cloud = np.asarray(Image.fromarray(rnd.integers(0, 255, (8, 8), 'u1')).resize((SIDE, SIDE), Image.BICUBIC), float) / 255
    a = np.array(color, float) * (0.86 + 0.28 * cloud[..., None]) + grain[..., None] * wear
    if rust:
        spots = np.asarray(Image.fromarray(rnd.integers(0, 255, (24, 24), 'u1')).resize((SIDE, SIDE), Image.BICUBIC), float) / 255
        k = np.clip((spots * .6 + cloud * .4 - .66) * 5, 0, 1)[..., None] * rust
        a = a * (1 - k) + np.array([112, 62, 34]) * k
    im = Image.fromarray(np.clip(a, 0, 255).astype('u1'))
    d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(scratches):
        x, y = rnd.integers(0, SIDE, 2)
        dx, dy = rnd.integers(-26, 27, 2)
        d.line([x, y, x + dx, y + dy], fill=(230, 235, 240, int(rnd.integers(30, 100))), width=1)
    return im


def picture():
    im = Image.new('RGB', (2 * SIDE, 2 * SIDE))
    for (x, y), part in ((STEEL, metal((138, 146, 158), 7, 26, .45)), (DARK, metal((74, 80, 92), 5, 34, .7)),
                         (PAINT, metal((176, 128, 44), 6, 60, .5)), (BRASS, metal((60, 64, 72), 4, 12, 0))):
        im.paste(part, (x * SIDE, y * SIDE))
    return im


pos, nrm, uv, idx = [], [], [], []


def face(corners, normals, look, size):
    """One flat or bent side. The picture keeps its scale (one square is 1.8 units), and starts at a random place, so that no two parts look alike."""
    n = len(pos)
    k = np.minimum(np.array(size) / 1.8, .9)
    at = rnd.uniform(.03, .97 - k)
    for c, m, (u, v) in zip(corners, normals, ((0, 0), (1, 0), (1, 1), (0, 1))):
        pos.append(c)
        nrm.append(m)
        uv.append(((look[0] + at[0] + u * k[0]) / 2, (look[1] + at[1] + v * k[1]) / 2))
    idx.extend((n, n + 1, n + 2, n, n + 2, n + 3))


def box(x, y, z, w, h, d, look, cut=.018):
    """A box whose front and back edges are cut off at an angle, so that they catch the light."""
    c = min(cut, w / 4, h / 4, d / 4)
    X, Y, Z = w / 2, h / 2, d / 2
    ring = lambda a, b: [(-a, -b), (a, -b), (a, b), (-a, b)]
    out, inn = ring(X, Y), ring(X - c, Y - c)
    sides = ((0, -1), (1, 0), (0, 1), (-1, 0))
    at = lambda p, q: (x + p[0], y + p[1], z + q)
    for s in (1, -1):
        turn = 1 if s > 0 else -1
        face([at(p, s * Z) for p in inn[::turn]], [(0, 0, s)] * 4, look, (w, h))
        for i, (nx, ny) in enumerate(sides):
            j = (i + 1) % 4
            q = [at(out[i], s * (Z - c)), at(out[j], s * (Z - c)), at(inn[j], s * Z), at(inn[i], s * Z)]
            m = np.array([nx, ny, s]) / 2 ** .5
            face(q[::turn], [m] * 4, look, (w if i % 2 == 0 else h, c * 1.5))
    for i, (nx, ny) in enumerate(sides):
        j = (i + 1) % 4
        face([at(out[i], -(Z - c)), at(out[j], -(Z - c)), at(out[j], Z - c), at(out[i], Z - c)], [(nx, ny, 0)] * 4, look, (w if i % 2 == 0 else h, d))


def rod(x, y0, y1, z, r, look, n=10):
    a = [2 * np.pi * i / n for i in range(n + 1)]
    for p, q in zip(a, a[1:]):
        P, Q = (np.sin(p), 0, np.cos(p)), (np.sin(q), 0, np.cos(q))
        face([(x + r * P[0], y0, z + r * P[2]), (x + r * Q[0], y0, z + r * Q[2]), (x + r * Q[0], y1, z + r * Q[2]), (x + r * P[0], y1, z + r * P[2])],
             [P, Q, Q, P], look, (.12, y1 - y0))


def rivet(x, y, s, z, r=.034, look=STEEL):
    """A round head on the side s (1 front, -1 back) of a plate whose surface is at z."""
    n = 6
    for i in range(n):
        p, q = (2 * np.pi * k / n for k in (i, i + 1))
        ps = [(x + r * np.cos(t), y + r * np.sin(t), s * z) for t in (p, q)]
        top = (x, y, s * (z + r * .6))
        ns = [np.array([np.cos(t), np.sin(t), s * .8]) / 1.64 ** .5 for t in (p, q)]
        k = [ps[0], ps[1], top, top]
        m = [ns[0], ns[1], (0, 0, s), (0, 0, s)]
        face(k if s > 0 else [k[1], k[0], k[2], k[3]], m if s > 0 else [m[1], m[0], m[2], m[3]], look, (.05, .05))


def door():
    side, top, kick = .2, .2, .62
    for s in (-1, 1):
        box(s * (W - side) / 2, H / 2, 0, side, H, .2, DARK)
    box(0, H - top / 2, 0, W - 2 * side, top, .19, DARK)
    box(0, kick / 2, 0, W - 2 * side, kick, .14, DARK)
    box(0, kick - .04, 0, W - 2 * side, .09, .2, STEEL)
    # a worn warning stripe on the kick plate
    for s in (-1, 1):
        box(0, .3, s * .074, 2.9, .1, .012, PAINT, .003)
    inside = W - 2 * side
    count = 11
    for i in range(count):
        rod(-inside / 2 + inside * (i + .5) / count, kick - .02, H - top + .02, 0, .047, STEEL)
    for y in (2.42,):
        box(0, y, 0, inside, .09, .13, DARK)
    box(0, 1.45, 0, inside, .2, .15, DARK)
    # the hatch for the food tray
    box(-.45, 1.45, 0, .95, .32, .19, STEEL)
    box(-.45, 1.45, 0, .74, .13, .2, BRASS, .004)
    box(-.45, 1.3, 0, .98, .05, .3, STEEL)
    # the lock, with a keyhole and a bar to pull
    box(1.24, 1.45, 0, .5, .66, .27, STEEL, .03)
    box(1.24, 1.45, 0, .36, .5, .29, DARK, .012)
    for s in (-1, 1):
        box(1.24, 1.38, s * .15, .15, .2, .02, STEEL, .004)
        box(1.24, 1.4, s * .162, .045, .045, .01, BRASS, .002)
        box(1.24, 1.355, s * .162, .02, .07, .01, BRASS, .002)
        for dy in (-.3, .3):
            box(.86, 1.45 + dy, s * .13, .07, .07, .12, STEEL, .01)
        rod(.86, 1.12, 1.78, s * .19, .033, STEEL, 8)
        for y in (.12, .5, .9, 1.3, 1.7, 2.1, 2.5, 2.9):
            for x in (-1, 1):
                rivet(x * (W - side) / 2, y, s, .1)
        for x in np.linspace(-1.35, 1.35, 7):
            rivet(x, H - top / 2, s, .095)
            rivet(x, .1, s, .07)
            rivet(x, .49, s, .07)


door()
P, N, U, I = (np.array(a, t) for a, t in ((pos, '<f4'), (nrm, '<f4'), (uv, '<f4'), (idx, '<u2')))
assert len(P) < 65536
# every triangle has to face the way its shading does
t = P[I].reshape(-1, 3, 3)
flat = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
wrong = (flat * N[I].reshape(-1, 3, 3).sum(1)).sum(1) < -1e-9
I = I.reshape(-1, 3)
I[wrong] = I[wrong][:, ::-1]
I = I[np.linalg.norm(flat, axis=1) > 1e-9].reshape(-1)

shot = io.BytesIO()
picture().save(shot, 'JPEG', quality=86)
buf, views, accs = bytearray(), [], []
for a, ct, kind, target in ((P, 5126, 'VEC3', 34962), (N, 5126, 'VEC3', 34962), (U, 5126, 'VEC2', 34962), (I, 5123, 'SCALAR', 34963)):
    while len(buf) % 4:
        buf.append(0)
    views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes, 'target': target})
    accs.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a), 'type': kind})
    buf.extend(a.tobytes())
accs[0].update(min=P.min(0).tolist(), max=P.max(0).tolist())
b64 = lambda b: base64.b64encode(bytes(b)).decode()
out = {'asset': {'version': '2.0', 'generator': 'port-titan celldoor'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'prop', 'mesh': 0}],
       'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}],
       'materials': [{'name': 'prop', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': .3, 'roughnessFactor': .55}}],
       'textures': [{'source': 0}], 'images': [{'uri': 'data:image/jpeg;base64,' + b64(shot.getvalue())}],
       'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(buf), 'uri': 'data:application/octet-stream;base64,' + b64(buf)}]}
text = json.dumps(out, separators=(',', ':'))
open(sys.argv[1], 'w').write(text)
print(sys.argv[1], len(text), 'bytes,', len(I) // 3, 'triangles, size', np.round(P.max(0) - P.min(0), 2), 'turned', int(wrong.sum()))
