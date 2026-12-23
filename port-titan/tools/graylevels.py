# Moves the gray levels of a model's own picture, so that pale cloth gets lighter and dark armor darker. Strong colors stay.
#   python3 graylevels.py in.glb out.glb 0,30,56,98,152,190,222,255     the new levels for 0, 40, 80, 110, 135, 165, 200 and 255
# Without the levels it only prints how the picture's grays are spread (5th to 95th percentile), to compare two models.
import sys,json,struct,io,numpy as np
from PIL import Image
src,dst=sys.argv[1:3]
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=bytearray(raw[28+n:])
i=j['images'][0];v=j['bufferViews'][i['bufferView']];o=v.get('byteOffset',0)
a=np.asarray(Image.open(io.BytesIO(bytes(B[o:o+v['byteLength']]))).convert('RGB')).astype('f4');mx=a.max(2);s=(mx-a.min(2))/np.maximum(mx,1);g=s<.2
print('gray levels',np.percentile(mx[g],[5,15,25,35,45,55,65,75,85,95]))
if len(sys.argv)>3:
    xs=[0,40,80,110,135,165,200,255];ys=[float(k) for k in sys.argv[3].split(',')]
    k=np.interp(mx,xs,ys)/np.maximum(mx,1);m=np.clip((.26-s)/.08,0,1);out=(a*(1-m+m*k)[...,None]).clip(0,255).astype('u1')
    b=io.BytesIO();Image.fromarray(out).save(b,'JPEG',quality=93,subsampling=0);b=b.getvalue()
    while len(B)%4:B.append(0)
    j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b);i['bufferView']=len(j['bufferViews'])-1;i['mimeType']='image/jpeg'
    while len(B)%4:B.append(0)
    j['buffers'][0]['byteLength']=len(B);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    open(dst,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B))
