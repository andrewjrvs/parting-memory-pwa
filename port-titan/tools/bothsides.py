"""Gives a flat prop, such as a door, the same front on both sides: what lies behind a plane goes, and a mirror image of the front takes its place.

    python3 tools/bothsides.py in.json out.json plane width

in.json comes from tools/glbprop.py. plane is where to cut, as a z in game units; the door's bars should have their middle there. The cut ends up at z 0.
width is what the result is stretched to, since a handle or a hinge may have gone with the back.
"""
import base64, json, sys
import numpy as np

src, dst, plane, width = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
j = json.load(open(src))
data = base64.b64decode(j['buffers'][0]['uri'].split(',')[1])


def read(i, kind, n):
    a = j['accessors'][i]
    return np.frombuffer(data, kind, a['count'] * n, j['bufferViews'][a['bufferView']]['byteOffset']).reshape(-1, n)


prim = j['meshes'][0]['primitives'][0]
at = prim['attributes']
pos, nrm, uv = read(at['POSITION'], '<f4', 3).copy(), read(at['NORMAL'], '<f4', 3), read(at['TEXCOORD_0'], '<f4', 2)
tri = read(prim['indices'], '<u2', 1).reshape(-1, 3)
pos[:, 2] = np.maximum(pos[:, 2] - plane, 0)
p = pos[tri]
tri = tri[(p[..., 2].max(1) > 0) & (np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1) > 1e-7)]
used, tri = np.unique(tri, return_inverse=True)
tri = tri.reshape(-1, 3)
pos, nrm, uv = pos[used], nrm[used], uv[used]
lo, hi = pos[:, 0].min(), pos[:, 0].max()
print('x becomes (x - %.3f) * %.3f' % ((lo + hi) / 2, width / (hi - lo)))
pos[:, 0] = (pos[:, 0] - (lo + hi) / 2) * width / (hi - lo)
flip = np.array([1, 1, -1], '<f4')
tri = np.concatenate([tri, tri[:, ::-1] + len(pos)])
pos, nrm, uv = np.concatenate([pos, pos * flip]), np.concatenate([nrm, nrm * flip]), np.concatenate([uv, uv])
assert len(pos) < 65536
buf = bytearray()
for i, a in ((at['POSITION'], pos), (at['NORMAL'], nrm), (at['TEXCOORD_0'], uv), (prim['indices'], tri.astype('<u2'))):
    while len(buf) % 4:
        buf.append(0)
    acc = j['accessors'][i]
    acc['count'] = a.size if i == prim['indices'] else len(a)
    if 'min' in acc:
        acc['min'], acc['max'] = a.min(0).tolist(), a.max(0).tolist()
    j['bufferViews'][acc['bufferView']].update(byteOffset=len(buf), byteLength=a.nbytes)
    buf.extend(np.ascontiguousarray(a).tobytes())
j['buffers'] = [{'byteLength': len(buf), 'uri': 'data:application/octet-stream;base64,' + base64.b64encode(bytes(buf)).decode()}]
text = json.dumps(j, separators=(',', ':'))
open(dst, 'w').write(text)
print(dst, len(text), 'bytes,', len(tri), 'triangles, size', np.round(pos.max(0) - pos.min(0), 2))
