# Paints a model's whole picture in shades of one color, keeping its light and dark. Made for the Holo captain, whose face came out in skin tones.
#   python3 onehue.py in.glb out.glb [r g b, default 150 50 235]
import sys,json,struct,io,numpy as np
from PIL import Image
src,dst=sys.argv[1:3];C=np.array([float(k) for k in sys.argv[3:6]] or [150,50,235],'f4')
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=bytearray(raw[20+n+8:])
i=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][i['bufferView']];o=v.get('byteOffset',0)
im=Image.open(io.BytesIO(bytes(B[o:o+v['byteLength']]))).convert('RGB')
a=np.asarray(im).astype('f4');lum=(a@np.array([.3,.59,.11],'f4'))/np.median(a@np.array([.3,.59,.11],'f4'));lum=np.clip(lum,.25,1.6)[...,None]
out=np.where(lum<=1,C*lum,C+(255-C)*(lum-1)*.6).clip(0,255).astype('u1')
b=io.BytesIO();Image.fromarray(out).save(b,'JPEG',quality=92,subsampling=0);b=b.getvalue()
while len(B)%4:B.append(0)
j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b);i['bufferView']=len(j['bufferViews'])-1;i['mimeType']='image/jpeg'
while len(B)%4:B.append(0)
j['buffers'][0]['byteLength']=len(B);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B))

