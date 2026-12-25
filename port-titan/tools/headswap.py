"""Puts the head of one character on the body of another, for the swimsuits and yoga outfits of every look.

    python3 tools/headswap.py body.glb donor.gltf.json out.glb -kind swim|yoga [-hair none|bones|grow] [-reach 18] [-tone r,g,b] [-low .5]
                              [-up 0] [-fwd 0] [-size 1]

Both must be upright, about 1 unit tall, facing +Z, with Mixamo bones. Use the same file twice to keep the body's own head and
only change its skin. Then simplify.mjs, glbpack.py, and for Saturnians ring.py.

The donor's head is cut off below the jaw and set on the body's neck, chin on chin. The body's own head is drawn in to the
width of its neck, so that it closes the gap from inside. The body's skin takes the colour of the donor's face, and light that
was painted into it is evened out. -tone gives the skin colour instead, and then paints the donor's skin with it as well.
-kind plain leaves the body's colours alone and cuts its head straight off, for the cube people. -hue turns everything into shades of one colour, for Holos.
-hair says how long hair below the jaw is found: 'bones' by the Hair_ bones, 'grow' also by its colour, spreading from the crown.
-reach is how far that colour may differ. -low is the lowest height hair may reach. -up, -fwd and -size move and scale the head.
"""
import argparse, base64, io, json, struct
import cv2
import numpy as np
from PIL import Image
from scipy.cluster.vq import kmeans2
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import lsqr

TYPES = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
LEAST = {'i1': 127, 'u1': 255, '<i2': 32767, '<u2': 65535}


class Model:
    nose, under = .012, -.034

    def __init__(self, path):
        raw = open(path, 'rb').read()
        if raw[:4] == b'glTF':
            n = struct.unpack('<I', raw[12:16])[0]
            self.j, self.buf = json.loads(raw[20:20 + n]), raw[28 + n:]
        else:
            self.j = json.loads(raw)
            self.buf = base64.b64decode(self.j['buffers'][0]['uri'].split(',')[1])
        j = self.j
        prim = j['meshes'][0]['primitives'][0]
        a = prim['attributes']
        self.P, self.N, self.U, self.J, W = (self.read(a[k]).astype(float) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'))
        self.N, self.J, self.U = self.N[:, :3], self.J.astype(int), np.clip(self.U, 0, 1)
        self.F = self.read(prim['indices']).reshape(-1, 3).astype(int)
        skin = j['skins'][0]
        self.names = [j['nodes'][i]['name'].split(':')[-1] for i in skin['joints']]
        self.bind = np.array([np.linalg.inv(m) for m in self.read(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)])
        self.W = np.zeros((len(self.P), len(self.names)))
        np.add.at(self.W, (np.arange(len(self.P))[:, None], self.J), W / W.sum(1, keepdims=True))
        mat = j['materials'][prim['material']]
        self.color = self.image(mat['pbrMetallicRoughness']['baseColorTexture'])
        self.normal = self.image(mat['normalTexture']) if 'normalTexture' in mat else None
        weld = np.unique(np.round(self.P * 2e4).astype(int), axis=0, return_inverse=True)[1].ravel()
        self.weld = weld

    def read(self, i):
        a = self.j['accessors'][i]
        v, dt, k = self.j['bufferViews'][a['bufferView']], np.dtype(TYPES[a['componentType']]), WIDTH[a['type']]
        x = np.ndarray((a['count'], k), dt, self.buf, v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride') or dt.itemsize * k, dt.itemsize))
        return x / LEAST[TYPES[a['componentType']]] if a.get('normalized') else x.copy()

    def image(self, t):
        im = self.j['images'][self.j['textures'][t['index']]['source']]
        if 'uri' in im:
            data = base64.b64decode(im['uri'].split(',')[1])
        else:
            v = self.j['bufferViews'][im['bufferView']]
            o = v.get('byteOffset', 0)
            data = self.buf[o:o + v['byteLength']]
        return np.array(Image.open(io.BytesIO(data)).convert('RGB').resize((1024, 1024), Image.LANCZOS))

    def at(self, name):
        return self.bind[self.names.index(name)][:3, 3]

    def part(self, *keys):
        return self.W[:, [i for i, n in enumerate(self.names) if n.startswith(keys)]].sum(1)

    def facecolor(self):
        """The Lab colour in the middle of every face."""
        lab = cv2.cvtColor(cv2.GaussianBlur(self.color, (3, 3), 0).astype('f4') / 255, cv2.COLOR_RGB2LAB)
        uv = self.U[self.F].mean(1)
        return lab[np.minimum((uv[:, 1] * 1024).astype(int), 1023), np.minimum((uv[:, 0] * 1024).astype(int), 1023)]

    def paint(self, faces):
        """The texels that some faces use."""
        m = np.zeros((1024, 1024), 'u1')
        t = np.round(self.U[self.F[faces]] * 1024 * 16 - 8).astype('i4')
        for k in t:
            cv2.fillConvexPoly(m, k, 255, cv2.LINE_8, 4)
        return m > 0

    def chin(self):
        """Height of the underside of the chin, and how far forward the chin is: taken from the profile."""
        h = self.at('Head')
        t = self.P[self.F]
        x = t[..., 0] - h[0]
        cut = (x.min(1) <= 0) & (x.max(1) >= 0) & (t[..., 1].max(1) > h[1] - .1)
        t, x, q = t[cut], x[cut], []
        for a, b in ((0, 1), (1, 2), (2, 0)):
            s = x[:, a] * x[:, b] <= 0
            u = x[s, a] / (x[s, a] - x[s, b] + 1e-12)
            q.append(t[s, a] + (t[s, b] - t[s, a]) * u[:, None])
        q = np.concatenate(q)
        ys = np.arange(h[1] + .06, h[1] - .075, -.002)
        z = np.array([q[abs(q[:, 1] - y) < .0025, 2].max(initial=-9) for y in ys])
        z = np.interp(ys[::-1], ys[z > -9][::-1], z[z > -9][::-1])[::-1]
        near = abs(ys - h[1] - self.nose) < .024
        nose = int(np.where(near, z, -9).argmax())
        y = h[1] + self.under
        return y, z[(ys > y) & (ys < y + .014)].max(), ys[nose], z[nose]


def lab(c):
    return cv2.cvtColor(np.asarray(c, 'f4').reshape(-1, 1, 3) / 255, cv2.COLOR_RGB2LAB).reshape(-1, 3)


def centres(x, k):
    x = np.asarray(x, float)
    return kmeans2(x[np.random.default_rng(1).permutation(len(x))[:20000]], k, seed=1, minit='++')[0]


def away(x, c):
    """Distance to the nearest of some colours. Light and dark count for less than the colour itself."""
    s = np.array([.55, 1, 1])
    return np.sqrt(((np.asarray(x)[..., None, :] - c) ** 2 * s).sum(-1)).min(-1)


def skinmask(m, kind, own):
    """Which texels of the body are bare skin: sure by place, or else by colour."""
    c, fc = m.P[m.F].mean(1), m.facecolor()
    f = lambda *k: m.part(*k)[m.F].mean(1)
    side = ('Left', 'Right')
    both = lambda *k: f(*[s + n for s in side for n in k])
    leg = both('UpLeg', 'Leg', 'Foot', 'Toe')
    hip, knee, neck = m.at('LeftUpLeg')[1], m.at('LeftLeg')[1], m.at('Neck')[1]
    head = f('Head', 'Hair') > .5
    if kind == 'swim':
        sure = (both('ForeArm', 'Hand') > .5) | (leg > .5) & (c[:, 1] < knee - .03) | (c[:, 1] > neck + .015)
        cloth = (abs(c[:, 1] - hip + .01) < .018) & (leg + f('Hips') > .6)
        arm = m.at('LeftArm')[1]
        if own != 'm':
            cloth |= (abs(c[:, 1] - arm + .075) < .02) & (f('Spine') > .7) & (c[:, 2] > np.quantile(c[f('Spine2') > .5, 2], .8))
        else:
            sure |= c[:, 1] > m.at('Spine1')[1]
    else:
        sure = (both('ForeArm', 'Hand') > .5) | (both('Foot', 'Toe') > .7) & (c[:, 1] < .035)
        cloth = (f('Spine', 'Hips') > .7) & (c[:, 1] < m.at('Spine2')[1]) | (leg > .7) & (c[:, 1] > .12)
    cloth &= ~sure
    sure &= ~head
    S = centres(np.r_[fc[sure], np.repeat(headskin(m, head)[1], 4, 0)], 7)
    cloth &= away(fc, S) > 11
    C = centres(fc[cloth], 6)
    near = np.argmin([away(fc[cloth], c[None]) for c in C], 0)
    C = C[np.bincount(near, minlength=len(C)) > .05 * len(near)]  # not trims, which may look like skin
    C = C[away(C, S) > 11]
    pic = cv2.cvtColor(cv2.GaussianBlur(m.color, (3, 3), 0).astype('f4') / 255, cv2.COLOR_RGB2LAB)
    skin = np.concatenate([(away(b, S) < away(b, C)) | ((away(b, C) > 26) & (kind == 'yoga')) for b in np.array_split(pic, 16)])
    skin = cv2.medianBlur(skin.astype('u1') * 255, 5) > 0
    skin &= ~m.paint(cloth)
    skin |= m.paint(sure)
    return skin, m.paint(head), S, C


def recolor(m, mask, tone, rounds=60):
    """Paints the masked texels in one tone. Their fine light and dark stays, broad painted light goes. That is measured along
    the surface, after steps in brightness between the pieces of the picture are taken out."""
    a = m.color.astype('f4')
    lum = a @ np.array([.3, .59, .11], 'f4') + 8
    lum = np.log(lum)
    ids = np.zeros((1024, 1024), 'i4')
    for i, k in enumerate(np.round(m.U[m.F] * 1024 * 16 - 8).astype('i4')):
        cv2.fillConvexPoly(ids, k, i + 1, cv2.LINE_8, 4)
    ys, xs = np.nonzero(ids)
    f = m.F[ids[ys, xs] - 1]
    t = m.U[f] * 1024 - .5
    e, g, q = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0], np.c_[xs, ys] - t[:, 0]
    det = e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]
    det[abs(det) < 1e-9] = 1e-9
    u, v = (q[:, 0] * g[:, 1] - q[:, 1] * g[:, 0]) / det, (e[:, 0] * q[:, 1] - e[:, 1] * q[:, 0]) / det
    bc = np.clip(np.c_[1 - u - v, u, v], 0, 1)
    bc /= bc.sum(1, keepdims=True)
    on = mask[ys, xs]
    n = len(m.P)
    total, weight = np.zeros(n), np.zeros(n)
    np.add.at(total, f[on], bc[on] * lum[ys, xs][on][:, None])
    np.add.at(weight, f[on], bc[on])
    e = np.r_[m.F[:, [0, 1]], m.F[:, [1, 2]], m.F[:, [2, 0]]]
    e = np.r_[e, e[:, ::-1]]
    seen = weight > 1e-6
    vb = np.where(seen, total / np.maximum(weight, 1e-6), 0)
    piece = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False)[1]
    order = np.argsort(m.weld, kind='stable')
    p, q = order[:-1], order[1:]
    k = (m.weld[p] == m.weld[q]) & (piece[p] != piece[q]) & seen[p] & seen[q]
    p, q, i = p[k], q[k], np.arange(k.sum())
    A = coo_matrix((np.r_[np.ones(len(i)), -np.ones(len(i))], (np.r_[i, i], np.r_[piece[p], piece[q]])), (len(i), piece.max() + 1))
    step = lsqr(A, vb[p] - vb[q], damp=.05)[0][piece]
    g = m.weld[e]
    nw = m.weld.max() + 1
    G = coo_matrix((np.ones(len(g)), (g[:, 0], g[:, 1])), (nw, nw)).tocsr()
    deg = np.asarray(G.sum(1)).ravel() + 1
    tw, ww = np.bincount(m.weld, total - step * weight, nw), np.bincount(m.weld, weight, nw)
    for _ in range(rounds):
        tw, ww = (tw + G @ tw) / deg, (ww + G @ ww) / deg
    base = np.zeros((1024, 1024), 'f4')
    base[ys, xs] = ((np.where(ww > 1e-6, tw / np.maximum(ww, 1e-6), 0)[m.weld] + step)[f] * bc).sum(1)
    d = np.where(mask & (base > 0), np.exp(np.clip(lum - base, -.8, .3)), 1)[..., None]
    new = np.asarray(tone, 'f4') * np.where(d < 1, d ** .9, 1 + (d - 1) * .6)
    s = cv2.GaussianBlur(mask.astype('f4'), (0, 0), .8)[..., None]
    s = np.where(cv2.erode((mask | (ids == 0)).astype('u1'), np.ones((3, 3)))[..., None] > 0, 1, s) * mask[..., None]
    return (a * (1 - s) + new * s).clip(0, 255).astype('u1')


def onehue(pic, c):
    """The same as onehue.py does."""
    l = pic @ np.array([.3, .59, .11])
    l = np.clip(l / np.median(l), .25, 1.6)[..., None]
    c = np.array(c)
    return np.where(l <= 1, c * l, c + (255 - c) * (l - 1) * .6).clip(0, 255).astype('u1')


def spreadout(pic, used):
    """Fills unused texels with the nearest used colour, so that no edge shows in small sizes."""
    lab_ = cv2.distanceTransformWithLabels((~used).astype('u1'), cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(used)
    near = np.zeros(lab_[1].max() + 1, int)
    near[lab_[1][ys, xs]] = np.arange(len(ys))
    k = near[lab_[1]]
    out = pic[ys[k], xs[k]]
    far = lab_[0] > 10
    out[far] = np.median(pic[used], 0)
    return out


def headskin(m, faces, S=None):
    """The skin of a head: its colour, and which texels have it."""
    yc, zc, yn, zn = m.chin()
    h = m.at('Head')
    c, fc = m.P[m.F].mean(1), m.facecolor()
    n = np.cross(m.P[m.F[:, 1]] - m.P[m.F[:, 0]], m.P[m.F[:, 2]] - m.P[m.F[:, 0]])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    face = faces & (n[:, 2] > .25) & (c[:, 1] > yn - .008) & (c[:, 1] < yn + .012) & (abs(c[:, 0] - h[0]) < .038) & (c[:, 2] > zn - .05)
    t = m.paint(face)
    px = m.color[t].astype(float)
    l = px @ [.3, .59, .11]
    px = px[(l > np.quantile(l, .3)) & (l < np.quantile(l, .8))]
    return np.median(px, 0), fc[face]


def swap(o):
    body, donor = Model(o.body), Model(o.donor)
    donor.nose, donor.under, body.under = o.nose, o.chin, o.bodychin
    same = o.body == o.donor
    man = o.man
    plain = o.kind == 'plain'
    skin, headtex, S, C = (np.zeros((1024, 1024), bool),) * 2 + (None, None) if plain else skinmask(body, o.kind, 'm' if man else 'f')
    yb, zb, _, _ = body.chin()
    yd, zd, yn, zn = donor.chin()
    hb, hd = body.at('Head'), donor.at('Head')
    print(f'chin: body {yb - hb[1]:.3f}, donor {yd - hd[1]:.3f}')
    P, F = donor.P, donor.F

    # --- the donor's head
    plane = lambda p: yd - .003 + np.clip(zd - p[:, 2], 0, .2) * (0 if plain else .3)
    above = P[:, 1] > plane(P)
    near = np.hypot(P[:, 0] - hd[0], P[:, 2] - hd[2]) < .22
    hw = donor.part('Head', 'Hair_')
    if o.loose:
        hw = np.where(P[:, 2] > hd[2] + .02, 1, hw)
    core = (above & near & (hw > .3))[F].all(1)
    keep = core.copy()
    if o.drop:
        for one in o.drop.split(';'):
            *col, reach = (float(k) for k in one.split(','))
            keep &= ~((away(donor.facecolor(), lab(col)) < reach) & (P[F].mean(1)[:, 1] < yd + .09))
        core &= keep
    if o.hair != 'none':
        locks = (donor.part('Hair_') > .35)[F].all(1) & (abs(P[F].mean(1)[:, 0] - hd[0]) < .105)
        keep |= locks
    if o.hair == 'grow':
        fc, c = donor.facecolor(), P[F].mean(1)
        top = P[F[core]].max((0, 1))[1]
        crown = core & (c[:, 1] > top - .3 * (top - yn)) | core & (c[:, 1] > yn) & (c[:, 2] < hd[2] - .02)
        H = centres(fc[crown], 4)
        like = (away(fc, H) < o.reach) & (c[:, 1] > o.low) & ((c[:, 1] > yd) | (c[:, 2] < hd[2] + o.front)) & (donor.part('LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand')[F].mean(1) < .3)
        keep &= core | (away(fc, H) < o.reach + 5)
        ok = np.nonzero(like | keep)[0]
        g = donor.weld[F[ok]]
        nv = donor.weld.max() + 1
        part = connected_components(coo_matrix((np.ones(len(g) * 2), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), (nv, nv)), False)[1]
        good = np.unique(part[donor.weld[F[keep]]])
        keep[ok[np.isin(part[g[:, 0]], good)]] = True
    tone, _ = headskin(donor, core)
    if o.tone:
        tone = np.array([float(k) for k in o.tone.split(',')])
    pic = donor.color
    used = donor.paint(keep)
    if o.tone:
        old, _ = headskin(donor, core)
        X = cv2.cvtColor(cv2.GaussianBlur(pic, (3, 3), 0).astype('f4') / 255, cv2.COLOR_RGB2LAB)
        d0 = lab(old)[0]
        hue = np.hypot(X[..., 1] - d0[1], X[..., 2] - d0[2])
        near_ = np.clip((o.skinreach - hue) / 8, 0, 1) * np.clip((X[..., 0] - .22 * d0[0]) / 8, 0, 1)
        c = P[F].mean(1)
        crown = core & (c[:, 1] > P[F[core]].max((0, 1))[1] - .03)
        near_ *= np.clip((away(X, centres(donor.facecolor()[crown], 3)) - 9) / 6, 0, 1) if o.crown else 1
        near_ = cv2.GaussianBlur(near_ * used, (0, 0), 1)
        rel = (pic.astype('f4') @ np.array([.3, .59, .11], 'f4') + 4) / (old @ [.3, .59, .11] + 4)
        flat = tone * np.clip(rel, .3, 1.25)[..., None]
        pic = (pic * (1 - near_[..., None]) + flat * near_[..., None]).clip(0, 255).astype('u1')
    shade = np.array([float(k) for k in o.bodytone.split(',')]) if o.bodytone else tone
    if not same and not plain and not o.hue:
        # the donor's skin takes the body's tone towards the cut
        old = tone if o.tone else headskin(donor, core)[0]
        c = P[F].mean(1)
        edge = np.zeros((1024, 1024), 'f4')
        n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
        n = n[:, 1] / (np.linalg.norm(n, axis=1) + 1e-12)
        # only at the nape and under the jaw, so that the face stays as it is
        fade = np.clip(1.2 - (c[:, 1] - plane(c)) / .025, 0, 1) * np.clip(np.maximum((hd[2] - c[:, 2]) / .02, (-n - .3) / .3), 0, 1)
        for i in np.nonzero(core & (fade > 0))[0][np.argsort(fade[core & (fade > 0)])]:
            cv2.fillConvexPoly(edge, np.round(donor.U[F[i]] * 1024 * 16 - 8).astype('i4'), float(fade[i]), cv2.LINE_8, 4)
        X = cv2.cvtColor(cv2.GaussianBlur(pic, (3, 3), 0).astype('f4') / 255, cv2.COLOR_RGB2LAB)
        d0 = lab(old)[0]
        k = cv2.GaussianBlur(edge, (0, 0), 3) * (edge > 0) * np.clip((24 - np.hypot(X[..., 1] - d0[1], X[..., 2] - d0[2])) / 8, 0, 1) * np.clip((X[..., 0] - .4 * d0[0]) / 10, 0, 1)
        rel = np.clip((pic.astype('f4') @ np.array([.3, .59, .11], 'f4') + 4) / (old @ [.3, .59, .11] + 4), .6, 1.15)[..., None]
        c = P[F].mean(1)
        H = centres(donor.facecolor()[core & (c[:, 1] > P[F[core]].max((0, 1))[1] - .03)], 3)
        if away(d0, H) > 14:
            k *= np.clip((away(X, H) - 7) / 6, 0, 1)
        k = k[..., None]
        pic = (pic * (1 - k) + shade * (1 + (rel - 1) * .5) * k).clip(0, 255).astype('u1')
    vs, idx = np.unique(F[keep], return_inverse=True)
    s = o.size
    move = lambda p: (p - [hd[0], yd, zd]) * s + [hb[0], yb + o.up, zb + o.fwd]
    HP, HN, HU, HF = move(P[vs]), donor.N[vs], donor.U[vs], idx.reshape(-1, 3)
    names = list(body.names)
    # all of them or none: the game's hair needs strands with the same number of joints
    hairbones = [n for n in donor.names if n.startswith('Hair_')]
    if not hairbones or donor.W[vs][:, [donor.names.index(n) for n in hairbones]].max() <= 0:
        hairbones = []
    names += hairbones
    HW = np.zeros((len(vs), len(names)))
    for i, n in enumerate(donor.names):
        t = names.index(n) if n in names else names.index('Head' if 'Head' in n else 'Spine2')
        HW[:, t] += donor.W[vs][:, i]
    down = np.clip((plane(P[vs]) + .004 - P[vs][:, 1]) / .05, 0, 1) if o.hair != 'none' else np.zeros(len(vs))
    hang = HW[:, len(body.names):].sum(1)
    stiff = np.zeros_like(HW)
    stiff[:, names.index('Head')] = 1
    mix = np.maximum(down, np.clip(hang * 2, 0, 1))[:, None]
    HW = stiff * (1 - mix) + HW * mix

    # --- the body, its own head drawn in to a stump
    BP, BF, BW = body.P.copy(), body.F, np.c_[body.W, np.zeros((len(body.P), len(hairbones)))]
    if plain:
        BF = BF[~((BP[:, 1] > yb + .012) & (body.part('Head', 'Hair') > .3))[BF].any(1)]
        bpic = body.color
    elif not same:
        nk = body.at('Neck')
        y0 = yb - .026
        axis = lambda y: nk + (hb - nk) * ((y - nk[1]) / (hb[1] - nk[1]))[:, None]
        ring = (abs(BP[:, 1] - y0) < .007) & (body.part('Head', 'Neck', 'Hair') > .3)
        q = BP[ring] - axis(BP[ring, 1])
        ang, rad = np.arctan2(q[:, 0], q[:, 2]), np.hypot(q[:, 0], q[:, 2])
        bins = np.linspace(-np.pi, np.pi, 25)
        R = np.array([np.median(rad[k]) if (k := (ang >= a) & (ang < b)).any() else np.nan for a, b in zip(bins, bins[1:])])
        mid = (bins[1:] + bins[:-1]) / 2
        R = np.interp(mid, mid[~np.isnan(R)], R[~np.isnan(R)], period=2 * np.pi)
        R = np.minimum(R, np.median(R) * 1.2)
        R = (np.roll(R, 1) + 2 * R + np.roll(R, -1)) / 4
        # a collar stays as it is
        c, fc = body.P[body.F].mean(1), body.facecolor()
        collar = (away(fc, C) < np.minimum(away(fc, S), 14)) & (c[:, 1] < yb - .004)
        loose = np.zeros(len(BP), bool)
        loose[body.F[collar]] = True
        up = ~loose & (BP[:, 1] > y0) & (body.part('Head', 'Neck', 'Hair', 'Spine2') > .3) & (abs(BP[:, 0] - nk[0]) < .13)
        q = BP - axis(BP[:, 1])
        ang, rad = np.arctan2(q[:, 0], q[:, 2]), np.hypot(q[:, 0], q[:, 2])
        lim = np.interp(ang, mid, R, period=2 * np.pi) * (1 - np.clip((BP[:, 1] - yb) / .05, 0, 1) * .25)
        t = np.clip((BP[:, 1] - y0) / .01, 0, 1) * up
        k = 1 + (np.minimum(lim / np.maximum(rad, 1e-6), 1) - 1) * t
        BP[:, 0], BP[:, 2] = axis(BP[:, 1])[:, 0] + q[:, 0] * k, axis(BP[:, 1])[:, 2] + q[:, 2] * k
        BF = BF[~((BP[:, 1] > yb + .04) & (body.part('Head', 'Hair') > .3))[BF].any(1)]
        stump = up[BF].all(1) & (body.part('Head', 'Neck', 'Hair')[BF].mean(1) > .3)
        t = np.zeros((1024, 1024), 'u1')
        for u in np.round(body.U[BF[stump]] * 1024 * 16 - 8).astype('i4'):
            cv2.fillConvexPoly(t, u, 255, cv2.LINE_8, 4)
        flat = t > 0
        bpic = recolor(body, skin | flat, shade)
        bpic[flat] = shade
    else:
        bpic = recolor(body, skin & ~headtex, tone)
        bpic[headtex] = pic[headtex]
        keep_ = ~(body.part('Head', 'Hair')[BF].mean(1) > 2)
        BF = BF[keep_]
    vs, idx = np.unique(BF, return_inverse=True)
    parts = [dict(P=BP[vs], N=body.N[vs], U=body.U[vs], W=BW[vs], F=idx.reshape(-1, 3), pic=spreadout(bpic, body.paint(np.isin(body.F, vs).all(1))), nrm=None)]
    if not same:
        nrm = donor.normal
        if nrm is not None:
            nrm = np.where(cv2.dilate(used.astype('u1'), np.ones((9, 9)))[..., None] > 0, nrm, np.uint8([128, 128, 255]))
            nrm = np.array(Image.fromarray(nrm).resize((512, 512), Image.LANCZOS))
        parts.append(dict(P=HP, N=HN, U=HU, W=HW, F=HF, pic=spreadout(pic, used), nrm=nrm))
    if o.hue:
        for p in parts:
            p['pic'] = onehue(p['pic'], [float(k) for k in o.hue.split(',')])
    if o.mask:
        Image.fromarray(np.where((skin & ~headtex)[..., None], body.color, body.color // 5)).save(o.mask)
    if o.one and len(parts) == 2:
        # one part with the two pictures side by side, for cubes.py
        a, b = parts
        a['U'], b['U'] = a['U'] * [.5, 1], b['U'] * [.5, 1] + [.5, 0]
        parts = [dict(P=np.r_[a['P'], b['P']], N=np.r_[a['N'], b['N']], U=np.r_[a['U'], b['U']], W=np.r_[a['W'], b['W']],
                      F=np.r_[a['F'], b['F'] + len(a['P'])], pic=np.concatenate([a['pic'], b['pic']], 1), nrm=None)]
    write(o.out, body, donor, parts, names, hairbones, move, s)
    print('skin', tone.astype(int).tolist(), 'triangles', [len(p['F']) for p in parts], 'hair bones', len(hairbones))


def write(path, body, donor, parts, names, hairbones, move, s):
    j = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': body.j['scenes'], 'nodes': body.j['nodes'], 'skins': body.j['skins'][:1]}
    skin, nodes = j['skins'][0], j['nodes']
    ids = {n.split(':')[-1]: i for i, n in ((i, k.get('name', '')) for i, k in enumerate(nodes))}
    bind = list(body.bind)
    world = {n: b for n, b in zip(body.names, body.bind)}
    over = {c: donor.j['nodes'][p]['name'].split(':')[-1] for p, k in enumerate(donor.j['nodes']) for c in k.get('children', [])}
    for n in hairbones:
        i = next(k for k, v in enumerate(donor.j['nodes']) if v.get('name', '').split(':')[-1] == n)
        b = donor.bind[donor.names.index(n)].copy()
        b[:3, 3] = move(b[:3, 3][None])[0]
        up = over[i] if over[i] in world else 'Head'
        loc = np.linalg.inv(world[up]) @ b
        nodes.append({'name': donor.j['nodes'][i]['name'], 'matrix': loc.T.ravel().tolist()})
        m = nodes[-1].pop('matrix')
        nodes[-1].update(trs(np.array(m).reshape(4, 4).T))
        nodes[ids[up]].setdefault('children', []).append(len(nodes) - 1)
        ids[n], world[n] = len(nodes) - 1, b
        skin['joints'].append(len(nodes) - 1)
        bind.append(b)
    buf, views, acc = bytearray(), [], []

    def view(data, **k):
        while len(buf) % 4:
            buf.append(0)
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(data), **k})
        buf.extend(data)
        return len(views) - 1

    def put(x, ct, ty, target=None, **k):
        x = np.asarray(x).astype(TYPES[ct])
        acc.append({'bufferView': view(x.tobytes(), **({'target': target} if target else {})), 'componentType': ct, 'count': len(x), 'type': ty, **k})
        return len(acc) - 1

    def picture(a):
        b = io.BytesIO()
        Image.fromarray(a).save(b, 'PNG', compress_level=1)
        j['images'].append({'mimeType': 'image/png', 'bufferView': view(b.getvalue())})
        j['textures'].append({'source': len(j['images']) - 1, 'sampler': 0})
        return {'index': len(j['textures']) - 1}

    j.update(images=[], textures=[], materials=[], samplers=[{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}])
    prims = []
    for k, p in enumerate(parts):
        J = np.argsort(-p['W'], 1)[:, :4]
        W = np.take_along_axis(p['W'], J, 1)
        W /= W.sum(1, keepdims=True)
        J[W <= 0] = 0
        N = p['N'] / np.maximum(np.linalg.norm(p['N'], axis=1, keepdims=True), 1e-9)
        prims.append({'attributes': {
            'POSITION': put(p['P'], 5126, 'VEC3', 34962, min=p['P'].min(0).tolist(), max=p['P'].max(0).tolist()),
            'NORMAL': put(N, 5126, 'VEC3', 34962), 'TEXCOORD_0': put(p['U'], 5126, 'VEC2', 34962),
            'JOINTS_0': put(J, 5121, 'VEC4', 34962), 'WEIGHTS_0': put(W, 5126, 'VEC4', 34962)},
            'indices': put(p['F'].ravel(), 5125, 'SCALAR', 34963), 'material': k})
        mat = {'name': ('body', 'head')[k], 'pbrMetallicRoughness': {'baseColorTexture': picture(p['pic']), 'metallicFactor': 0, 'roughnessFactor': .65}}
        if k:
            mat['doubleSided'] = True
        if p['nrm'] is not None:
            mat['normalTexture'] = picture(p['nrm'])
        j['materials'].append(mat)
    j['meshes'] = [{'name': 'body', 'primitives': prims}]
    skin['inverseBindMatrices'] = put(np.array([np.linalg.inv(b).T for b in bind]).reshape(-1, 16), 5126, 'MAT4')
    while len(buf) % 4:
        buf.append(0)
    j.update(accessors=acc, bufferViews=views, buffers=[{'byteLength': len(buf)}])
    js = json.dumps(j, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x4E4942) + bytes(buf))


def trs(m):
    """A turn and a move, as a node keeps them."""
    r = m[:3, :3]
    w = np.sqrt(max(0, 1 + r[0, 0] + r[1, 1] + r[2, 2])) / 2
    if w > 1e-3:
        q = [(r[2, 1] - r[1, 2]) / 4 / w, (r[0, 2] - r[2, 0]) / 4 / w, (r[1, 0] - r[0, 1]) / 4 / w, w]
    else:
        v = np.linalg.eigh(np.array([[r[0, 0] - r[1, 1] - r[2, 2], r[0, 1] + r[1, 0], r[0, 2] + r[2, 0], r[2, 1] - r[1, 2]],
                                     [r[0, 1] + r[1, 0], r[1, 1] - r[0, 0] - r[2, 2], r[1, 2] + r[2, 1], r[0, 2] - r[2, 0]],
                                     [r[0, 2] + r[2, 0], r[1, 2] + r[2, 1], r[2, 2] - r[0, 0] - r[1, 1], r[1, 0] - r[0, 1]],
                                     [r[2, 1] - r[1, 2], r[0, 2] - r[2, 0], r[1, 0] - r[0, 1], r[0, 0] + r[1, 1] + r[2, 2]]]))[1][:, -1]
        q = v.tolist()
    return {'translation': m[:3, 3].tolist(), 'rotation': [float(k) for k in q]}


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('body')
    ap.add_argument('donor')
    ap.add_argument('out')
    ap.add_argument('-kind', choices=('swim', 'yoga', 'plain'), required=True)
    ap.add_argument('-man', action='store_true', help='swim shorts only, no top')
    ap.add_argument('-hair', choices=('none', 'bones', 'grow'), default='none')
    ap.add_argument('-reach', type=float, default=18)
    ap.add_argument('-low', type=float, default=.5)
    ap.add_argument('-tone')
    ap.add_argument('-loose', action='store_true', help='a big beard that partly follows the neck bone belongs to the head too')
    ap.add_argument('-drop', help='r,g,b,reach;...: leave out what has this colour near the cut, such as a collar')
    ap.add_argument('-bodytone', help="the body's skin, when the donor's face does not show it well")
    ap.add_argument('-hue', help='r,g,b')
    ap.add_argument('-one', action='store_true', help='one part with one picture, for cubes.py')
    ap.add_argument('-crown', action='store_true', help='with -tone: leave whatever has the colour of the hair on top')
    ap.add_argument('-skinreach', type=float, default=26, help='with -tone: how far the hue of the old skin may differ')
    ap.add_argument('-up', type=float, default=0)
    ap.add_argument('-fwd', type=float, default=0)
    ap.add_argument('-size', type=float, default=1)
    ap.add_argument('-chin', type=float, default=-.034, help="height of the underside of the donor's chin above the head bone")
    ap.add_argument('-bodychin', type=float, default=-.034, help='the same for the body')
    ap.add_argument('-nose', type=float, default=.012, help="height of the donor's nose above the head bone")
    ap.add_argument('-front', type=float, default=.03, help='how far in front of the head bone hair below the chin may be')
    ap.add_argument('-mask', help='also save a picture of what was taken for skin')
    swap(ap.parse_args())
