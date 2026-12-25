# Gives a model's skin another colour and leaves its clothes and hair alone, for a model whose skin came out in the wrong tone.
#   python3 skintone.py in.glb out.glb r,g,b [-hue 5,40] [-sat .35] [-light 60] [-above -1]
# r,g,b is the new skin. Skin is what has a hue between the two numbers of -hue (in degrees, the first may be below 0), at least the saturation -sat and the
# lightness -light (0 to 255), and lies above the height -above. The light and dark of the old skin stay.
import argparse, io, json, struct, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('to')
ap.add_argument('-hue', default='5,40'); ap.add_argument('-sat', type=float, default=.35)
ap.add_argument('-light', type=float, default=60); ap.add_argument('-above', type=float, default=-1)
o = ap.parse_args([' ' + a if a[0] == '-' and ',' in a else a for a in sys.argv[1:]])
raw = open(o.src, 'rb').read()
n = struct.unpack('<I', raw[12:16])[0]
j, B = json.loads(raw[20:20 + n]), bytearray(raw[28 + n:])


def read(i, kind, width):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    return np.frombuffer(bytes(B), kind, a['count'] * width, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, width)


prim = j['meshes'][0]['primitives'][0]
image = j['images'][j['textures'][j['materials'][prim['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
view = j['bufferViews'][image['bufferView']]
at = view.get('byteOffset', 0)
pic = np.asarray(Image.open(io.BytesIO(bytes(B[at:at + view['byteLength']]))).convert('RGB')).astype('f4')
high, low = pic.max(2), pic.min(2)
hsv = np.asarray(Image.fromarray(pic.astype('u1')).convert('HSV')).astype('f4')
a, b = (float(x) for x in o.hue.split(','))
hue = hsv[..., 0] * 360 / 255
light = pic @ np.array([.3, .59, .11], 'f4')
skin = ((hue - a) % 360 <= b - a) & ((high - low) / np.maximum(high, 1) >= o.sat) & (light >= o.light)
if o.above > -1:
    points = read(prim['attributes']['POSITION'], '<f4', 3)
    uv = read(prim['attributes']['TEXCOORD_0'], '<f4', 2) % 1 * [pic.shape[1], pic.shape[0]]
    kind = {5123: '<u2', 5125: '<u4'}[j['accessors'][prim['indices']]['componentType']]
    region = Image.new('1', (pic.shape[1], pic.shape[0]))
    draw = ImageDraw.Draw(region)
    for f in read(prim['indices'], kind, 1).reshape(-1, 3).astype(int):
        if points[f, 1].mean() > o.above:
            draw.polygon([tuple(p) for p in uv[f]], fill=1)
    skin &= ndimage.binary_dilation(np.asarray(region), iterations=3)
skin = ndimage.binary_opening(skin, iterations=1)
shade = light / np.median(light[skin])
to = np.array([float(x) for x in o.to.split(',')], 'f4')
new = np.where(shade[..., None] <= 1, to * shade[..., None], to + (255 - to) * np.clip(shade[..., None] - 1, 0, 1) * .5)
soft = ndimage.gaussian_filter(skin.astype('f4'), 1.2)[..., None]
f = io.BytesIO()
Image.fromarray((pic * (1 - soft) + new * soft).clip(0, 255).astype('u1')).save(f, 'JPEG', quality=94, subsampling=0)
B += b'\0' * (-len(B) % 4)
j['bufferViews'].append({'buffer': 0, 'byteOffset': len(B), 'byteLength': len(f.getvalue())})
B += f.getvalue()
B += b'\0' * (-len(B) % 4)
image.update(bufferView=len(j['bufferViews']) - 1, mimeType='image/jpeg')
j['buffers'][0]['byteLength'] = len(B)
text = json.dumps(j, separators=(',', ':')).encode()
text += b' ' * (-len(text) % 4)
open(o.out, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(text) + len(B)) + struct.pack('<II', len(text), 0x4E4F534A) + text
                        + struct.pack('<II', len(B), 0x004E4942) + bytes(B))
print(f'skin {skin.mean():.3f} of the picture, median lightness {np.median(light[skin]):.0f}')
