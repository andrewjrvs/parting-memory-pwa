# Adds a chain of "Dangle_N" bones under a parent bone and moves a hanging part (braid, ponytail, tail)
# from that bone onto the chain, so the game can swing it with simple physics.
# usage: dangle.py in.glb out.glb parent "x,y,z;x,y,z;..." [radius=.05] [maxy=.87]
# The points run from the root (on the parent) to the tip, in mesh space. Vertices of the parent bone that lie
# within radius of that line and below maxy move onto the chain; the first segment blends back into the parent.
import sys,json,struct,numpy as np
CT={5121:('u1',1),5123:('<u2',2),5126:('<f4',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
src,dst,parent,pts=sys.argv[1:5];rad=float(sys.argv[5]) if len(sys.argv)>5 else .05;maxy=float(sys.argv[6]) if len(sys.argv)>6 else .87
C=np.array([[float(v) for v in p.split(',')] for p in pts.split(';')]);nb=len(C)
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=bytearray(raw[20+n+8:])
def loc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
    assert not v.get('byteStride') or v['byteStride']==sz*nc
    return a,dt,nc,off
def rd(i):
    a,dt,nc,off=loc(i);x=np.frombuffer(bytes(B),dt,a['count']*nc,off).reshape(-1,nc).astype('f8')
    if a.get('normalized'):x/=(255 if dt=='u1' else 65535)
    return x
def wr(i,x):
    a,dt,nc,off=loc(i)
    if a.get('normalized'):x=np.round(x*(255 if dt=='u1' else 65535))
    b=x.astype(dt).tobytes();B[off:off+len(b)]=b
sk=j['skins'][0];names=[j['nodes'][k]['name'].split(':')[-1] for k in sk['joints']]
IBM=rd(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)  # row-major
pi=names.index(parent);pnode=sk['joints'][pi];PW=np.linalg.inv(IBM[pi])
# new nodes: each a child of the one before, rotation copied from the parent bone's bind frame (identity local)
new=[];prevW=PW;prev=pnode;ibms=[]
for k,c in enumerate(C):
    loc_t=(np.linalg.inv(prevW)@np.r_[c,1])[:3]
    nd={'name':'Dangle_%d'%k,'translation':[float(v) for v in loc_t]};j['nodes'].append(nd);idx=len(j['nodes'])-1
    j['nodes'][prev].setdefault('children',[]).append(idx)
    W=PW.copy();W[:3,3]=c;ibms.append(np.linalg.inv(W));prevW=W;prev=idx;new.append(idx)
sk['joints']+=new;first=len(names)
allI=np.concatenate([IBM,np.array(ibms)]).transpose(0,2,1).astype('<f4').tobytes()
while len(B)%4:B.append(0)
j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(allI)});B.extend(allI)
j['accessors'].append({'bufferView':len(j['bufferViews'])-1,'componentType':5126,'count':len(names)+nb,'type':'MAT4'});sk['inverseBindMatrices']=len(j['accessors'])-1
moved=0
for mesh in j['meshes']:
  for prim in mesh['primitives']:
    at=prim['attributes'];P=rd(at['POSITION']);J=rd(at['JOINTS_0']).astype(int);Wt=rd(at['WEIGHTS_0'])
    pw=(Wt*(J==pi)).sum(1)
    # nearest point on the polyline, as u = segment index + t
    best=np.full(len(P),9.);u=np.zeros(len(P))
    for s in range(nb-1):
        a,b=C[s],C[s+1];ab=b-a;t=np.clip(((P-a)@ab)/(ab@ab),0,1);d=np.linalg.norm(P-(a+t[:,None]*ab),axis=1)
        m=d<best;best[m]=d[m];u[m]=s+t[m]
    sel=(pw>.5)&(best<rad)&(P[:,1]<maxy)
    # hat weights: the parent centred at u=-.5, bone k at k+.5 (the last bone is the tip and takes no weight)
    centres=np.r_[-.5,np.arange(nb-1)+.5];ids=np.r_[pi,first+np.arange(nb-1)]
    for v in np.nonzero(sel)[0]:
        uu=np.clip(u[v],-.5,nb-1.5);h=np.maximum(0,1-np.abs(uu-centres));h/=h.sum();top=np.argsort(-h)[:2]
        J[v]=[ids[top[0]],ids[top[1]],0,0];Wt[v]=[h[top[0]],h[top[1]],0,0]
        Wt[v]*=pw[v]  # keep any share the neck had
        rest=1-pw[v];
        if rest>1e-4:J[v,2]=names.index('Neck') if 'Neck' in names else pi;Wt[v,2]=rest
        moved+=1
    assert J.max()<256 or loc(at['JOINTS_0'])[1]!='u1'
    wr(at['JOINTS_0'],J.astype('f8'));wr(at['WEIGHTS_0'],Wt)
j['buffers'][0]['byteLength']=len(B)
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
while len(B)%4:B.append(0)
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B)
open(dst,'wb').write(out);print('moved',moved,'bones',nb)
