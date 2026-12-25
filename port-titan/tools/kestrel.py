"""Builds the Kestrel, the ship that Mia gives the crew, from curves and a painted picture. No model file goes in.

    python3 tools/kestrel.py packs/ships/kestrel.gltf.json        (needs numpy and pillow)

Ship space is the same as for tools/glbship.py: nose along +X, top along +Y, resting just above the ground. Two materials: the painted
hull, and the parts that are light.
"""
import base64, io, json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

S = 2048  # the picture. Each part of the ship has a box of it: x, y, width, height
BOX = {'top': (0, 0, 1400, 760), 'under': (0, 760, 1400, 500), 'body': (0, 1260, 1400, 420), 'pod': (0, 1680, 1400, 368), 'plain': (1400, 0, 648, 648), 'fin': (1400, 660, 648, 500)}
parts = {'hull': [], 'light': []}


def grid(P, uv, flip=False, mat='hull'):
    """A sheet of points P[i][j] with its places in the picture. Normals are smooth over the sheet."""
    P = np.asarray(P, float); n, m = P.shape[:2]
    F = []
    for i in range(n - 1):
        for j in range(m - 1):
            a, b, c, d = i * m + j, i * m + j + 1, (i + 1) * m + j, (i + 1) * m + j + 1
            F += [(a, c, b), (b, c, d)] if not flip else [(a, b, c), (b, d, c)]
    parts[mat].append((P.reshape(-1, 3), np.asarray(uv, float).reshape(-1, 2), np.array(F)))


def at(box, u, v):
    x, y, w, h = BOX[box]
    return np.stack([(x + 6 + np.clip(u, 0, 1) * (w - 12)) / S, (y + 6 + np.clip(v, 0, 1) * (h - 12)) / S], -1)


# ---------- the forward hull: a long flat oval with a blunt beak ----------
X0, X1, WIDE = -1.7, 6.5, 2.35
def half(x):  # half the width at x
    t = np.clip((x - X0) / (X1 - X0), 0, 1)
    return WIDE * np.clip(1 - np.abs((t - .46) / .54) ** 2.5, 0, 1) ** .56 if t > .46 else WIDE * (.36 + .64 * np.sin(t / .46 * np.pi / 2) ** 1.25)
xs = X1 - (X1 - X0) * (1 - np.cos(np.linspace(0, np.pi, 46))) / 2
RIM = 1.72
for box, high, flip in (('top', .74, False), ('under', -.5, True)):
    P, U = [], []
    for x in xs:
        w = half(x); t = (x - X0) / (X1 - X0); k = min(1, w / WIDE * 1.25); lift = .1 * (1 - t)
        r = np.sin(np.linspace(-np.pi / 2, np.pi / 2, 33)); z = r * w
        # flat rim, then a step up to a gentle dome
        dome = np.clip(1 - np.abs(r) ** 3.2, 0, 1) ** .62
        y = RIM + lift + (.1 if high > 0 else -.1) * np.sign(1 - np.abs(r) + 1e-9) * (np.abs(r) < .999) + high * k * dome * (.75 + .25 * np.sin(np.pi * min(1, t * 1.1)))
        P.append(np.stack([np.full_like(z, x), y, z], -1)); U.append(at(box, np.full_like(z, 1 - t), .5 + z / WIDE * .5))
    grid(P, U, flip); last = P[0] if P[0][0, 0] < P[-1][0, 0] else P[-1]
    if high > 0: stern = last
grid([stern, last], at('plain', np.full((2, 33), .4), np.full((2, 33), .4))); grid([stern, last], at('plain', np.full((2, 33), .4), np.full((2, 33), .4)), True)  # the stern of it
# ---------- the body behind and below it ----------
bx = np.linspace(2.6, -5.0, 34); P, U = [], []; a = np.linspace(0, 2 * np.pi, 29)
def body(x):
    t = (2.6 - x) / 7.6
    fat = np.sin(np.pi * min(1, (t + .02) * 1.9) / 2) ** .5
    return 1.0 * fat * (1 - .62 * max(0, (t - .42) / .58) ** 1.5), .8 * fat * (1 - .6 * max(0, (t - .42) / .58) ** 1.3), 1.05 + .62 * max(0, (t - .35) / .65) ** 1.4
for x in bx:
    w, h, y = body(x)
    c, s = np.cos(a), np.sin(a); z = w * np.sign(c) * np.abs(c) ** .8; yy = y + h * np.sign(s) * np.abs(s) ** .85
    P.append(np.stack([np.full_like(z, x), yy, z], -1)); U.append(at('body', np.full_like(a, (2.6 - x) / 7.6), .5 - .5 * np.sin(a)))
grid(P, U, True)
def cap(x, w, h, y, box, to, mat='hull', bulge=0.):  # closes an end; to is +1 when it looks forward
    c, s = np.cos(a), np.sin(a); P, U = [], []
    for r in (0, .5, .8, 1):
        P.append(np.stack([np.full_like(a, x + to * bulge * (1 - r * r)), y + h * r * np.sign(s) * np.abs(s) ** .85, w * r * np.sign(c) * np.abs(c) ** .8], -1)); U.append(at(box, .5 + .3 * r * c, .5 + .3 * r * s))
    grid(P, U, to > 0, mat)
w, h, y = body(-5.0); cap(-5.0, w, h, y, 'plain', -1)
cap(-5.03, w * .7, h * .45, y - .02, 'plain', -1, 'light')  # the hangar, lit
w, h, y = body(2.6); cap(2.6, w, h, y, 'plain', 1); cap(2.62, max(w, .5) * .9, max(h, .4) * .9, y, 'plain', 1, 'light', .22)  # the dish


def ball(c, r, box='plain', mat='hull', n=12, low=0.):
    th, ph = np.linspace(low, np.pi / 2, 7), np.linspace(0, 2 * np.pi, n + 1); P, U = [], []
    for t in th:
        P.append(np.stack([c[0] + r[0] * np.cos(t) * np.cos(ph), np.full_like(ph, c[1] + r[1] * np.sin(t)), c[2] + r[2] * np.cos(t) * np.sin(ph)], -1)); U.append(at(box, .5 + .4 * np.cos(t) * np.cos(ph), .5 + .4 * np.cos(t) * np.sin(ph)))
    grid(P, U, False, mat)


# the bridge, in three steps, with a lit window round it
ball((2.0, 2.42, 0), (1.35, .3, .8)); ball((1.95, 2.62, 0), (.8, .25, .5)); ball((2.1, 2.76, 0), (.72, .16, .46), mat='light'); ball((1.98, 2.86, 0), (.74, .14, .48))
for x, Y, z in ((4.2, 2.44, .75), (4.2, 2.44, -.75), (.1, 2.28, 1.25), (.1, 2.28, -1.25)):  # turrets
    ball((x, Y, z), (.26, .2, .26))
    for d in (-.07, .07):
        P = [np.stack([np.full(7, X), Y + .11 + .032 * np.sin(np.linspace(0, 2 * np.pi, 7)), z + d + .032 * np.cos(np.linspace(0, 2 * np.pi, 7))], -1) for X in (x, x + .62)]
        grid(P, at('plain', np.full((2, 7), .06), np.full((2, 7), .06)), False)


def slab(p, q, wide_p, wide_q, thick, box='fin'):
    """A wing from p to q. wide is how long it is along the ship at each end."""
    p, q = np.array(p, float), np.array(q, float); side = np.cross(q - p, [1, 0, 0]); side /= np.linalg.norm(side); P, U = [], []; ring = np.linspace(0, 2 * np.pi, 17)
    for t in np.linspace(0, 1, 6):
        c, w = p + (q - p) * t, wide_p + (wide_q - wide_p) * t
        P.append(c + np.outer(np.cos(ring) * w / 2, [1, 0, 0]) + np.outer(np.sin(ring) * thick * (1 - .3 * t), side)); U.append(at(box, .5 - .5 * np.cos(ring), np.full_like(ring, t)))
    # the way round depends on which side of the ship it is on, so the sheet is drawn from both sides
    grid(P, U); grid(P, U, True)


# ---------- the two engine pods ----------
for s in (-1, 1):
    cy, cz, r = 2.62, 2.75 * s, .44; X = np.concatenate([np.linspace(-1.35, -1.9, 7), np.linspace(-2.4, -5.4, 8), np.linspace(-5.7, -6.5, 6)]); P, U = [], []
    for x in X:
        k = np.sqrt(max(.1, 1 - ((x + 1.9) / .62) ** 2)) if x > -1.9 else 1 - .62 * max(0, (-5.4 - x) / 1.1) ** 1.4
        P.append(np.stack([np.full_like(a, x), cy + r * .8 * k * np.sin(a), cz + r * k * np.cos(a)], -1)); U.append(at('pod', np.full_like(a, (-1.35 - x) / 5.15), a / (2 * np.pi)))
    grid(P, U, True); cap_y = [cy, cz]
    P, U = [], []  # the glowing front
    for t in np.linspace(0, np.pi / 2, 7):
        P.append(np.stack([np.full_like(a, -1.62 + .5 * np.cos(t)), cy + .31 * np.sin(t) * np.sin(a), cz + .39 * np.sin(t) * np.cos(a)], -1)); U.append(at('plain', np.full_like(a, .5), np.full_like(a, .5)))
    grid(P, U, True, 'light')
    for side in (-1, 1):  # a long strip of light on each side of the pod
        P = [[[x, cy + dy, cz + side * (r + .012) * (1 if abs(dy) < .01 else .97)] for dy in (-.1, 0, .1)] for x in np.linspace(-2.3, -5.2, 6)]
        grid(P, at('plain', np.full((6, 3), .5), np.full((6, 3), .5)), side > 0, 'light')
    slab((-3.1, 1.65, .55 * s), (-3.95, 2.5, 2.45 * s), 2.3, 1.5, .13)
    slab((-4.6, 2.98, cz), (-5.35, 3.6, cz + .12 * s), 1.2, .55, .05)  # a tail feather on each pod: she is a bird, after all

# ---------- the paint ----------
rng = np.random.default_rng(7); pic = Image.new('RGB', (S, S), (196, 204, 214)); d = ImageDraw.Draw(pic)
STEEL, DARK, COPPER, WARM, BLUE = (172, 181, 194), (58, 67, 82), (201, 122, 62), (255, 240, 200), (150, 210, 255)
def plates(b, nx, ny):
    x, y, w, h = BOX[b]
    for i in range(nx):
        for j in range(ny):
            k = int(rng.integers(-7, 7)); d.rectangle([x + w * i / nx, y + h * j / ny, x + w * (i + 1) / nx, y + h * (j + 1) / ny], fill=tuple(c + k for c in STEEL), outline=(140, 150, 165))
for b, nx, ny in (('top', 28, 18), ('under', 28, 12), ('body', 30, 12), ('pod', 24, 12), ('plain', 10, 10), ('fin', 8, 8)): plates(b, nx, ny)
def oval(b, k):  # the outline of the forward hull, k of its full width, as points of the picture
    x, y, w, h = BOX[b]; X = np.linspace(X0 + .1, X1 - .02, 90); H = np.array([half(v) for v in X]) * k; mid = (X0 + X1) / 2
    X = mid + (X - mid) * (.5 + .5 * k); f = lambda X, Z: [(x + 6 + (1 - (p - X0) / (X1 - X0)) * (w - 12), y + 6 + (.5 + q / WIDE * .5) * (h - 12)) for p, q in zip(X, Z)]
    return f(X, H), f(X, -H)
for b in ('top', 'under'):
    for line in oval(b, .965): d.line(line, fill=COPPER, width=11, joint='curve')
    for k in (.9, .74) if b == 'top' else (.86,):
        for line in oval(b, k):
            d.line(line, fill=(88, 99, 116), width=13, joint='curve')
            for i in range(3, len(line) - 13):
                (px, py), (qx, qy) = line[i], line[i + 1]
                for f in (.2, .55, .9):
                    if rng.random() < .72: X, Y = px + (qx - px) * f, py + (qy - py) * f; d.rectangle([X - 3, Y - 3, X + 3, Y + 3], fill=WARM if rng.random() < .8 else BLUE)
x, y, w, h = BOX['top']; cy = y + h / 2
d.polygon([(x + 60, cy), (x + 290, cy - 96), (x + 250, cy - 52), (x + 250, cy + 52), (x + 290, cy + 96)], fill=(58, 70, 92)); d.line([(x + 290, cy - 96), (x + 60, cy), (x + 290, cy + 96)], fill=COPPER, width=12, joint='curve')  # the beak
font = ImageFont.load_default(58)
for z, turn in ((-1, 0), (1, 180)):  # her name, to be read from either side
    im = Image.new('L', (330, 76), 0); ImageDraw.Draw(im).text((165, 38), 'KESTREL', fill=255, font=font, anchor='mm'); im = im.transpose(Image.FLIP_LEFT_RIGHT).rotate(turn); pic.paste((44, 54, 74), (x + 330, int(cy + z * 182 - 38)), im)
x, y, w, h = BOX['body']
for v in (.36, .47):
    d.rectangle([x + 90, y + h * v - 9, x + w - 60, y + h * v + 9], fill=(80, 91, 108))
    for X in np.arange(x + 110, x + w - 80, 15):
        if rng.random() < .62: d.rectangle([X, y + h * v - 4, X + 7, y + h * v + 4], fill=WARM)
d.rectangle([x, y + h * .57, x + w, y + h * .6], fill=COPPER); d.rectangle([x, y + h * .8, x + w, y + h], fill=(104, 114, 131))
x, y, w, h = BOX['pod']
d.rectangle([x, y, x + 90, y + h], fill=DARK); d.rectangle([x + 96, y, x + 112, y + h], fill=COPPER); d.rectangle([x + w - 210, y, x + w, y + h], fill=DARK)
for X in range(x + w - 200, x + w, 22): d.line([(X, y), (X, y + h)], fill=(46, 54, 68), width=7)
x, y, w, h = BOX['fin']; d.rectangle([x, y, x + 46, y + h], fill=COPPER); d.rectangle([x + w - 46, y, x + w, y + h], fill=COPPER); d.rectangle([x, y + h - 40, x + w, y + h], fill=DARK)
x, y, w, h = BOX['plain']; d.rectangle([x, y, x + 90, y + 90], fill=DARK)
pic = pic.filter(ImageFilter.GaussianBlur(.7)); o = io.BytesIO(); pic.save(o, 'JPEG', quality=88)

# ---------- the file ----------
buf, views, accs, prims = bytearray(), [], [], []
def put(arr, ct, typ, target, mm=False):
    while len(buf) % 4: buf.append(0)
    views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': arr.nbytes, 'target': target}); buf.extend(arr.tobytes())
    e = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(arr), 'type': typ}
    if mm: e['min'], e['max'] = arr.min(0).tolist(), arr.max(0).tolist()
    accs.append(e); return len(accs) - 1
everything = np.concatenate([p[0] for l in parts.values() for p in l]); lift = np.array([-(everything[:, 0].max() + everything[:, 0].min()) / 2, .6 - everything[:, 1].min(), 0]); tris = 0
for mi, name in enumerate(parts):
    V, T, N, F, n = [], [], [], [], 0
    for P, U, f in parts[name]:
        nr = np.zeros_like(P); fn = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]])
        f = f[np.linalg.norm(fn, axis=1) > 1e-9]; fn = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]])
        for k in range(3): np.add.at(nr, f[:, k], fn)
        # points in the same place share a normal, so that a seam does not show
        _, same = np.unique(np.round(P, 4), axis=0, return_inverse=True); same = same.reshape(-1); acc = np.zeros((same.max() + 1, 3)); np.add.at(acc, same, nr); nr = acc[same]
        V.append(P + lift); T.append(U); N.append(nr / np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-12)); F.append(f + n); n += len(P)
    F = np.concatenate(F); tris += len(F); assert n < 65536
    at_ = {'POSITION': put(np.concatenate(V).astype('<f4'), 5126, 'VEC3', 34962, True), 'NORMAL': put(np.concatenate(N).astype('<f4'), 5126, 'VEC3', 34962), 'TEXCOORD_0': put(np.concatenate(T).astype('<f4'), 5126, 'VEC2', 34962)}
    prims.append({'attributes': at_, 'indices': put(F.astype('<u2').reshape(-1), 5123, 'SCALAR', 34963), 'material': mi})
while len(buf) % 4: buf.append(0)
uri = lambda kind, b: f'data:{kind};base64,' + base64.b64encode(bytes(b)).decode()
out = {'asset': {'version': '2.0', 'generator': 'port-titan kestrel'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'ship', 'mesh': 0}], 'meshes': [{'primitives': prims}],
       'materials': [{'name': 'ship', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': .15, 'roughnessFactor': .5}},
                     {'name': 'light', 'pbrMetallicRoughness': {'baseColorFactor': [.05, .3, .34, 1], 'metallicFactor': 0, 'roughnessFactor': 1}, 'emissiveFactor': [.25, .92, 1]}],
       'textures': [{'source': 0}], 'images': [{'uri': uri('image/jpeg', o.getvalue())}], 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(buf), 'uri': uri('application/octet-stream', buf)}]}
text = json.dumps(out, separators=(',', ':')); open(sys.argv[1], 'w').write(text)
if len(sys.argv) > 2: pic.save(sys.argv[2])
print(f'{tris} triangles, {len(text) / 1e3:.0f} KB, from', (everything.min(0) + lift).round(2), 'to', (everything.max(0) + lift).round(2))
