# Takes the tint out of gray cloth and armor in a model's own picture, so that one uniform is the same gray on everybody. Strong colors stay.
#   python3 evengray.py in.glb out.glb [how colorful still counts as gray, 0 to 1, default .22]
import sys,json,struct,io,numpy as np
from PIL import Image
src,dst=sys.argv[1:3];T=float(sys.argv[3]) if len(sys.argv)>3 else .22
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=bytearray(raw[20+n+8:])
i=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][i['bufferView']];o=v.get('byteOffset',0)
a=np.asarray(Image.open(io.BytesIO(bytes(B[o:o+v['byteLength']]))).convert('RGB')).astype('f4');mx=a.max(2);s=(mx-a.min(2))/np.maximum(mx,1)
m=np.clip((T+.06-s)/.06,0,1)[...,None]*.85;lum=(a@np.array([.3,.59,.11],'f4'))[...,None]*np.array([.985,1,1.02],'f4');out=np.round(a*(1-m)+lum*m).clip(0,255).astype('u1')
b=io.BytesIO();Image.fromarray(out).save(b,'JPEG',quality=92,subsampling=0);b=b.getvalue()
while len(B)%4:B.append(0)
j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b);i['bufferView']=len(j['bufferViews'])-1;i['mimeType']='image/jpeg'
while len(B)%4:B.append(0)
j['buffers'][0]['byteLength']=len(B);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B))
print('share taken as gray',round(float((m>.4).mean()),3))
