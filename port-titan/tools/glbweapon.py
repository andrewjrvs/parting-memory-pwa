# Turns a weapon .glb into a static, self-contained glTF JSON in the game's hand space:
# origin at the grip, barrel or blade along -Y, top of the weapon along +Z, sized in metres.
# usage: glbweapon.py in.glb out.json length gripX gripY   (grip point given in the file's own units)
import sys,json,struct,io,base64
import numpy as np
from PIL import Image
CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
src,dst,length,gx,gy=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[20+n+8:]
bvs=j['bufferViews'];acc=j['accessors']
def read(i):
    a=acc[i];v=bvs[a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or sz*nc
    if st==sz*nc:return np.frombuffer(B,dt,a['count']*nc,off).reshape(a['count'],nc).copy()
    return np.array([np.frombuffer(B,dt,nc,off+k*st) for k in range(a['count'])])
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1
p=j['meshes'][0]['primitives'][0];A=p['attributes']
pos=read(A['POSITION']).astype('f8');nrm=read(A['NORMAL']).astype('f8');uv=read(A['TEXCOORD_0']).astype('<f4');idx=read(p['indices']).reshape(-1)
size=pos.max(0)-pos.min(0);assert size.argmax()==0,'expected the weapon to lie along X'
s=length/size[0]
# file (x,y,z): barrel -X, top +Y, thin Z  ->  hand space: x'=z, y'=x, z'=y  (a rotation, not a mirror)
def turn(v):return np.stack([v[:,2],v[:,0],v[:,1]],1)
pos=turn((pos-np.array([gx,gy,0.0]))*s).astype('<f4');nrm=turn(nrm).astype('<f4')
buf=bytearray();views=[];accs=[]
def put(arr,ct,typ,target,minmax=False):
    while len(buf)%4:buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':arr.nbytes,'target':target});buf.extend(arr.tobytes())
    a={'bufferView':len(views)-1,'componentType':ct,'count':len(arr),'type':typ}
    if minmax:a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
    accs.append(a);return len(accs)-1
prim={'attributes':{'POSITION':put(pos,5126,'VEC3',34962,True),'NORMAL':put(nrm,5126,'VEC3',34962),'TEXCOORD_0':put(uv,5126,'VEC2',34962)},'indices':put(idx.astype('<u2'),5123,'SCALAR',34963),'material':0}
mat=j['materials'][p.get('material',0)];tex=j.get('textures',[]);pb=mat.get('pbrMetallicRoughness',{})
role={};
def src_of(t):return tex[t['index']]['source'] if t else None
role[src_of(pb.get('baseColorTexture'))]=(512,86);role[src_of(mat.get('normalTexture'))]=(512,84);role[src_of(pb.get('metallicRoughnessTexture'))]=(256,80)
images=[]
for k,im in enumerate(j.get('images',[])):
    v=bvs[im['bufferView']];data=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']];sz,q=role.get(k,(256,80))
    pic=Image.open(io.BytesIO(data)).convert('RGB')
    if max(pic.size)>sz:pic=pic.resize((sz,sz),Image.LANCZOS)
    o=io.BytesIO();pic.save(o,'JPEG',quality=q,optimize=True);images.append({'uri':'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()})
while len(buf)%4:buf.append(0)
mat=dict(mat);mat['name']='weapon'
out={'asset':{'version':'2.0','generator':'port-titan weapon pack'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'weapon','mesh':0}],'meshes':[{'primitives':[prim]}],
     'materials':[mat],'textures':tex,'images':images,'samplers':j.get('samplers',[]),'accessors':accs,'bufferViews':views,
     'buffers':[{'byteLength':len(buf),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(buf)).decode()}]}
if not out['samplers']:del out['samplers']
t=json.dumps(out,separators=(',',':'));open(dst,'w').write(t)
print(src.split('/')[-1],len(raw),'->',len(t),'verts',len(pos),'tris',len(idx)//3,'hand-space min',np.round(pos.min(0),3),'max',np.round(pos.max(0),3))
