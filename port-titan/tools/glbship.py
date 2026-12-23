# Turns a ship .glb into a static, self-contained glTF JSON in the game's ship space:
# nose along +X, top along +Y, centred on X and Z, resting just above the ground, sized in game units.
# usage: glbship.py in.glb out.json length nose(-x|+x|-z|+z|auto) straighten(0|1) [lift]
import sys,json,struct,io,base64
import numpy as np
from PIL import Image
CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
src,dst,length,nose,straight=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4],sys.argv[5]=='1';lift=float(sys.argv[6]) if len(sys.argv)>6 else .6
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[20+n+8:]
bvs=j['bufferViews'];acc=j['accessors']
def read(i):
    a=acc[i];v=bvs[a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or sz*nc
    if st==sz*nc:return np.frombuffer(B,dt,a['count']*nc,off).reshape(a['count'],nc).copy()
    return np.array([np.frombuffer(B,dt,nc,off+k*st) for k in range(a['count'])])
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1 and not j.get('skins')
p=j['meshes'][0]['primitives'][0];A=p['attributes']
pos=read(A['POSITION']).astype('f8');nrm=read(A['NORMAL']).astype('f8');uv=read(A['TEXCOORD_0']).astype('<f4');idx=read(p['indices']).reshape(-1)
R=np.eye(3)
if straight:
    # weight each triangle by its area so dense detail does not pull the axes
    t=pos[idx.reshape(-1,3)];c=t.mean(1);a=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2
    m=(c*a[:,None]).sum(0)/a.sum();d=c-m;cov=(d*a[:,None]).T@d/a.sum();w,v=np.linalg.eigh(cov);v=v[:,::-1]
    long=v[:,0];k=int(np.argmax(np.abs(long)));long=long*np.sign(long[k])
    # the smallest turn that lays the long axis flat along its own axis; roll is left as the file has it
    b=np.zeros(3);b[k]=1;vx=np.cross(long,b);sn=np.linalg.norm(vx);c=float(long@b)
    if sn>1e-9:
        K=np.array([[0,-vx[2],vx[1]],[vx[2],0,-vx[0]],[-vx[1],vx[0],0]]);R=np.eye(3)+K+K@K*((1-c)/sn**2)
    print('  straighten: long axis was',np.round(long,3),'tilt',np.round(np.degrees(np.arcsin(min(1,sn))),2),'degrees')
    pos=pos@R.T;nrm=nrm@R.T
size=pos.max(0)-pos.min(0);k=0 if size[0]>size[2] else 2
if nose=='auto':
    lo,hi=pos[:,k].min(),pos[:,k].max();o=2-k
    def girth(a0,a1):
        s=pos[(pos[:,k]>=a0)&(pos[:,k]<=a1)];return (s[:,o].max()-s[:,o].min())*(s[:,1].max()-s[:,1].min())
    nose=('-' if girth(lo,lo+(hi-lo)*.12)<girth(hi-(hi-lo)*.12,hi) else '+')+'xz'[k//2];print('  nose guessed at',nose)
# rotate about Y so the nose points along +X
T={'+x':np.eye(3),'-x':np.diag([-1.,1.,-1.]),'-z':np.array([[0,0,-1.],[0,1,0],[1,0,0]]),'+z':np.array([[0,0,1.],[0,1,0],[-1,0,0]])}[nose]
pos=pos@T.T;nrm=nrm@T.T
if straight:
    # Generated ships often come rolled and turned a little. Find the turn (about Y) and roll (about X)
    # that make the hull most mirror-symmetric left to right, and apply it.
    from scipy.spatial import cKDTree
    sub=pos[::max(1,len(pos)//3000)]
    def rot(yaw,roll):
        y,r=np.radians(yaw),np.radians(roll);Ry=np.array([[np.cos(y),0,np.sin(y)],[0,1,0],[-np.sin(y),0,np.cos(y)]]);Rx=np.array([[1,0,0],[0,np.cos(r),-np.sin(r)],[0,np.sin(r),np.cos(r)]]);return Ry@Rx
    def score(yaw,roll):
        q=sub@rot(yaw,roll).T;off=np.median(q[:,2])
        for _ in range(3):
            d,i=cKDTree(q).query(q*np.array([1,1,-1])+np.array([0,0,2*off]));off=float(np.mean((q[:,2]+q[i,2])/2))
        return d.mean(),off
    best=(1e9,0,0,0);span,cy,cr=40,0,0
    for step in (5,1,.25):
        for yaw in np.arange(cy-span,cy+span+1e-9,step):
            for roll in np.arange(cr-span,cr+span+1e-9,step):
                sc,off=score(yaw,roll)
                if sc<best[0]:best=(sc,yaw,roll,off)
        cy,cr=best[1],best[2];span=step*2
    R2=rot(best[1],best[2]);pos=pos@R2.T;nrm=nrm@R2.T;print('  symmetry: turned',round(best[1],2),'rolled',round(best[2],2),'degrees; mirror error',round(best[0]/(pos[:,0].max()-pos[:,0].min()),4),'of length')
s=length/(pos[:,0].max()-pos[:,0].min());mid=(pos.max(0)+pos.min(0))/2
pos=(pos-np.array([mid[0],pos[:,1].min(),mid[2]]))*s+np.array([0,lift,0]);pos=pos.astype('<f4')
nrm=(nrm/np.maximum(np.linalg.norm(nrm,axis=1,keepdims=True),1e-9)).astype('<f4')
buf=bytearray();views=[];accs=[]
def put(arr,ct,typ,target,minmax=False):
    while len(buf)%4:buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':arr.nbytes,'target':target});buf.extend(arr.tobytes())
    a={'bufferView':len(views)-1,'componentType':ct,'count':len(arr),'type':typ}
    if minmax:a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
    accs.append(a);return len(accs)-1
big=idx.max()>65535
prim={'attributes':{'POSITION':put(pos,5126,'VEC3',34962,True),'NORMAL':put(nrm,5126,'VEC3',34962),'TEXCOORD_0':put(uv,5126,'VEC2',34962)},'indices':put(idx.astype('<u4' if big else '<u2'),5125 if big else 5123,'SCALAR',34963),'material':0}
mat=dict(j['materials'][p.get('material',0)]);tex=j.get('textures',[]);pb=mat.get('pbrMetallicRoughness',{})
def src_of(t):return tex[t['index']]['source'] if t else None
role={src_of(pb.get('baseColorTexture')):(1024,86),src_of(mat.get('normalTexture')):(1024,82),src_of(pb.get('metallicRoughnessTexture')):(512,80)}
images=[]
for i,im in enumerate(j.get('images',[])):
    v=bvs[im['bufferView']];data=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']];sz,q=role.get(i,(512,80))
    pic=Image.open(io.BytesIO(data)).convert('RGB')
    if max(pic.size)>sz:pic=pic.resize((sz,sz),Image.LANCZOS)
    o=io.BytesIO();pic.save(o,'JPEG',quality=q,optimize=True);images.append({'uri':'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()})
while len(buf)%4:buf.append(0)
mat['name']='ship'
out={'asset':{'version':'2.0','generator':'port-titan ship pack'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'ship','mesh':0}],'meshes':[{'primitives':[prim]}],
     'materials':[mat],'textures':tex,'images':images,'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(buf),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(buf)).decode()}]}
if j.get('samplers'):out['samplers']=j['samplers']
t=json.dumps(out,separators=(',',':'));open(dst,'w').write(t)
print(src.split('/')[-1],len(raw),'->',len(t),'tris',len(idx)//3,'min',np.round(pos.min(0),2),'max',np.round(pos.max(0),2))
