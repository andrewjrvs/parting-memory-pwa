"""Puts Saturn's ring round the head of a character, like the one the two Saturnian scientists were made with.

    python3 tools/ring.py packs/saturnians/clerk-m.gltf.json [more models] [-up .06] [-inner .0925]

Run it last, on a converted model (.gltf.json, after glbpack.py and animshare.py), and raise the pack's revision.
The model is changed in place. The ring is a second part of the mesh with a material of its own, and follows the head bone.
-up is how high it sits above the head bone, in heights of the model (.06 is the brow). -inner is the smallest inner radius.
The ring grows and moves back by itself when hair or a hat needs the room, so nothing at that height goes through it.
"""
import argparse, base64, io, json, sys
import numpy as np
from PIL import Image

NAME = 'saturn-ring'
WIDTH, THICK, GAP, SEGS = .0495, .0062, .004, 72
# The scientist's ring from the inside out: (share of the width, colour).
BANDS = [(.30, (194, 180, 170)), (.36, (201, 184, 170)), (.64, (212, 192, 177)), (.74, (199, 181, 167)), (.79, (208, 191, 177)), (1, (202, 187, 175))]
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def circle(pts, cx):
    """The smallest circle round some points with its middle in line with the head: only forward or back is free."""
    best = min(np.linspace(pts[:, 1].min(), pts[:, 1].max(), 400), key=lambda z: np.hypot(pts[:, 0] - cx, pts[:, 1] - z).max())
    return best, np.hypot(pts[:, 0] - cx, pts[:, 1] - best).max()


def add_ring(path, up, inner):
    j = json.load(open(path))
    if any(m.get('name') == NAME for m in j['materials']):
        sys.exit(f'{path} already has a ring. Start from the model without it.')
    buf = bytearray(base64.b64decode(j['buffers'][0]['uri'].split(',')[1]))
    acc, views = j['accessors'], j['bufferViews']

    def read(i):
        a = acc[i]
        v, dt, n = views[a['bufferView']], np.dtype(CT[a['componentType']]), NC[a['type']]
        return np.ndarray((a['count'], n), dt, bytes(buf), v.get('byteOffset', 0) + a.get('byteOffset', 0),
                          (v.get('byteStride') or dt.itemsize * n, dt.itemsize))

    def put(arr, ctype, typ, target, **more):
        while len(buf) % 4:
            buf.append(0)
        v = {'buffer': 0, 'byteOffset': len(buf), 'byteLength': arr.nbytes, 'target': target}
        if target == 34962:
            v['byteStride'] = arr.nbytes // len(arr)
        views.append(v)
        buf.extend(arr.tobytes())
        acc.append({'bufferView': len(views) - 1, 'componentType': ctype, 'count': len(arr), 'type': typ, **more})
        return len(acc) - 1

    node = next(n for n in j['nodes'] if 'mesh' in n and 'skin' in n)
    mesh, skin = j['meshes'][node['mesh']], j['skins'][node['skin']]
    head = next(i for i, n in enumerate(skin['joints']) if j['nodes'][n]['name'].endswith('Head'))
    bone = np.linalg.inv(read(skin['inverseBindMatrices'])[head].reshape(4, 4).T.astype('f8'))[:3, 3]
    pos = np.concatenate([read(p['attributes']['POSITION']) for p in mesh['primitives']]).astype('f8')
    tall = np.ptp(pos[:, 1])
    y = bone[1] + up * tall
    near = pos[abs(pos[:, 1] - y) < .012 * tall][:, [0, 2]]
    cx = bone[0]
    cz, r = circle(near, cx)
    ri = max(inner * tall, r + GAP * tall)
    ro, h, b = ri + WIDTH * tall, THICK * tall / 2, THICK * tall * .35

    # The cut through the ring, from the inner edge up and over: flat above and below, with a rounded rim.
    cut = [(ri, -h * .4), (ri, h * .4), (ri + b, h), (ro - b, h), (ro, h * .4), (ro, -h * .4), (ro - b, -h), (ri + b, -h)]
    P, N, U, F = [], [], [], []
    a = np.linspace(0, 2 * np.pi, SEGS + 1)
    ca, sa = np.cos(a), np.sin(a)
    for (r0, y0), (r1, y1) in zip(cut, cut[1:] + cut[:1]):
        nr, ny = -(y1 - y0), r1 - r0
        nr, ny = nr / np.hypot(nr, ny), ny / np.hypot(nr, ny)
        first = sum(map(len, P))
        for rr, yy in ((r0, y0), (r1, y1)):
            P.append(np.c_[cx + rr * ca, np.full(SEGS + 1, y + yy), cz + rr * sa])
            N.append(np.c_[nr * ca, np.full(SEGS + 1, ny), nr * sa])
            U.append(np.c_[np.full(SEGS + 1, (rr - ri) / (ro - ri)), np.full(SEGS + 1, .5)])
        for k in range(SEGS):
            p, q = first + k, first + SEGS + 1 + k
            F += [(p, p + 1, q), (q, p + 1, q + 1)]
    P, N, U, F = np.concatenate(P).astype('<f4'), np.concatenate(N), np.concatenate(U), np.array(F, '<u2')
    t = P[F].astype('f8')
    assert (np.einsum('ij,ij->i', np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), N[F[:, 0]]) > 0).all(), 'faces point inwards'
    n8 = np.zeros((len(N), 4), 'i1')
    n8[:, :3] = np.round(N * 127)
    J, W = np.zeros((len(P), 4), 'u1'), np.zeros((len(P), 4), 'u1')
    J[:, 0], W[:, 0] = head, 255
    attributes = {
        'POSITION': put(P, 5126, 'VEC3', 34962, min=P.min(0).tolist(), max=P.max(0).tolist()),
        'NORMAL': put(n8, 5120, 'VEC3', 34962, normalized=True),
        'TEXCOORD_0': put(np.round(U * 65535).astype('<u2'), 5123, 'VEC2', 34962, normalized=True),
        'JOINTS_0': put(J, 5121, 'VEC4', 34962),
        'WEIGHTS_0': put(W, 5121, 'VEC4', 34962, normalized=True)}
    indices = put(F.reshape(-1), 5123, 'SCALAR', 34963)

    strip = np.array([[next(c for end, c in BANDS if (k + .5) / 64 <= end) for k in range(64)]] * 4, 'u1')
    png = io.BytesIO()
    Image.fromarray(strip).save(png, 'PNG')
    j.setdefault('images', []).append({'uri': 'data:image/png;base64,' + base64.b64encode(png.getvalue()).decode()})
    j.setdefault('samplers', []).append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071})
    j.setdefault('textures', []).append({'source': len(j['images']) - 1, 'sampler': len(j['samplers']) - 1})
    j['materials'].append({'name': NAME, 'pbrMetallicRoughness': {
        'baseColorTexture': {'index': len(j['textures']) - 1}, 'metallicFactor': 0, 'roughnessFactor': .6}})
    mesh['primitives'].append({'attributes': attributes, 'indices': indices, 'material': len(j['materials']) - 1})
    while len(buf) % 4:
        buf.append(0)
    j['buffers'][0] = {'byteLength': len(buf), 'uri': 'data:application/octet-stream;base64,' + base64.b64encode(bytes(buf)).decode()}
    with open(path, 'w') as f:
        f.write(json.dumps(j, separators=(',', ':')))
    print(f'{path}: inner radius {ri / tall:.4f}, centre {cx:.3f} {cz:.3f}, height {y:.3f}')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('models', nargs='+')
    ap.add_argument('-up', type=float, default=.06)
    ap.add_argument('-inner', type=float, default=.0925)
    o = ap.parse_args()
    for m in o.models:
        add_ring(m, o.up, o.inner)
