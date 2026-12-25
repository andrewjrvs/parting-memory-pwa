# Turns the model of an object, such as a crate, into a static, self-contained glTF JSON for packs/props:
# front along +Z, centred on X and Z, standing on the ground, sized in game units (a tile is 4).
# usage: glbprop.py in.glb out.json width height depth yaw [colour picture size, default 512] [brightness, default 1] [from:to, or - for none] [strength of colour, default 1]
#   yaw: degrees to turn it about the vertical so that its front is along +Z. A size of 0 follows from the others, so that nothing is stretched.
#   brightness: above 1 lifts the dark parts of the colours, for a model that would be lost in a dim room.
#   from:to: stretches the part below the height `from` until it reaches `to`, and lifts the rest. It makes a table taller, and not what stands on it.
# The shading is worked out again from the faces, with a hard edge where two of them meet at more than 40 degrees. The shading a model comes with is
# made for a million triangles, and leaves smears on flat sides once most of them are gone.
# Run tools/foe_prep.mjs on the .glb first, with yaw 0: it makes plain floats and takes the triangles down.
import sys,json,struct,io,base64
import numpy as np
from PIL import Image,ImageEnhance
CT={5121:('u1',1),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
src,dst=sys.argv[1:3];want=np.array([float(v) for v in sys.argv[3:6]]);yaw=np.radians(float(sys.argv[6]));big=int(sys.argv[7]) if len(sys.argv)>7 else 512;lift=float(sys.argv[8]) if len(sys.argv)>8 else 1
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[20+n+8:];bvs=j['bufferViews']
def read(i):
    a=j['accessors'][i];v=bvs[a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
    assert v.get('byteStride') in(None,sz*nc);return np.frombuffer(B,dt,a['count']*nc,off).reshape(a['count'],nc)
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1 and not j.get('skins'),'expected one mesh with one material and no skeleton'
p=j['meshes'][0]['primitives'][0];A=p['attributes'];pos=read(A['POSITION']).astype('f8');uv=read(A['TEXCOORD_0']).astype('<f4');idx=read(p['indices']).reshape(-1)
R=np.array([[np.cos(yaw),0,np.sin(yaw)],[0,1,0],[-np.sin(yaw),0,np.cos(yaw)]]);pos=pos@R.T
lo,hi=pos.min(0),pos.max(0);size=hi-lo;given=want>0;assert given.any(),'give at least one size'
k=np.where(given,want/size,(want[given]/size[given]).mean());pos=((pos-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*k).astype('<f4')
if len(sys.argv)>9 and sys.argv[9]!='-':
    a,b=map(float,sys.argv[9].split(':'));pos[:,1]=np.where(pos[:,1]<a,pos[:,1]*b/a,pos[:,1]+b-a)
# shading: at each corner, the faces round the same point that lie within 40 degrees of this one, the larger ones counting for more
spot=np.unique(np.round(pos,4),axis=0,return_inverse=True)[1].reshape(-1)[idx];tri=pos[idx].reshape(-1,3,3).astype('f8');face=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
unit=face/np.maximum(np.linalg.norm(face,axis=1,keepdims=True),1e-12);order=np.argsort(spot,kind='stable');cut=np.flatnonzero(np.diff(spot[order]))+1;nrm=np.zeros((len(idx),3))
for corners in np.split(order,cut):
    f=corners//3;near=(unit[f]@unit[f].T)>np.cos(np.radians(40));nrm[corners]=near@face[f]
nrm/=np.maximum(np.linalg.norm(nrm,axis=1,keepdims=True),1e-12)
one,idx=np.unique(np.concatenate([pos[idx],np.round(nrm,3),uv[idx]],1).astype('<f4'),axis=0,return_inverse=True);idx=idx.reshape(-1);pos,nrm,uv=(np.ascontiguousarray(one[:,a:b]) for a,b in((0,3),(3,6),(6,8)))
assert len(pos)<65536
buf=bytearray();views=[];accs=[]
def put(arr,ct,typ,target):
    while len(buf)%4:buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':arr.nbytes,'target':target});buf.extend(arr.tobytes());a={'bufferView':len(views)-1,'componentType':ct,'count':len(arr),'type':typ}
    if typ=='VEC3':a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
    accs.append(a);return len(accs)-1
prim={'attributes':{'POSITION':put(pos,5126,'VEC3',34962),'NORMAL':put(nrm,5126,'VEC3',34962),'TEXCOORD_0':put(uv,5126,'VEC2',34962)},'indices':put(idx.astype('<u2'),5123,'SCALAR',34963),'material':0}
mat=dict(j['materials'][p.get('material',0)],name='prop');mat.pop('extensions',None);tex=j.get('textures',[]);pb=mat.get('pbrMetallicRoughness',{})
of=lambda t:tex[t['index']]['source'] if t else None
role={of(pb.get('metallicRoughnessTexture')):(256,80),of(mat.get('normalTexture')):(min(big,512),82),of(pb.get('baseColorTexture')):(big,86)};images=[]
for i,im in enumerate(j.get('images',[])):
    v=bvs[im['bufferView']];o=v.get('byteOffset',0);sz,q=role.get(i,(256,80));pic=Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')
    if max(pic.size)>sz:pic=pic.resize((sz,sz),Image.LANCZOS)
    if lift!=1 and i==of(pb.get('baseColorTexture')):pic=pic.point([round(255*(v/255)**(1/lift)) for v in range(256)]*3)
    if len(sys.argv)>10 and i==of(pb.get('baseColorTexture')):pic=ImageEnhance.Color(pic).enhance(float(sys.argv[10]))
    o=io.BytesIO();pic.save(o,'JPEG',quality=q,optimize=True);images.append({'uri':'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()})
while len(buf)%4:buf.append(0)
out={'asset':{'version':'2.0','generator':'port-titan prop pack'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'prop','mesh':0}],'meshes':[{'primitives':[prim]}],'materials':[mat],'textures':tex,'images':images,
     'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(buf),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(buf)).decode()}]}
if j.get('samplers'):out['samplers']=j['samplers']
t=json.dumps(out,separators=(',',':'));open(dst,'w').write(t)
print(src.split('/')[-1],len(raw),'->',len(t),'tris',len(idx)//3,'verts',len(pos),'size',np.round(pos.max(0)-pos.min(0),2))
