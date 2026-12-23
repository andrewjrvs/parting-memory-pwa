# Moves skin weight off the arm bones for vertices that lie away from the arm (a coat skirt or panel caught by the arm),
# giving it to the torso bone at that height. usage: unarm.py in.glb out.glb [near] [far]
import sys,json,struct,numpy as np
CT={5121:('u1',1),5123:('<u2',2),5126:('<f4',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
src,dst=sys.argv[1],sys.argv[2];near=float(sys.argv[3]) if len(sys.argv)>3 else .035;far=float(sys.argv[4]) if len(sys.argv)>4 else .06
raw=bytearray(open(src,'rb').read());n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);base=20+n+8
def loc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];off=base+v.get('byteOffset',0)+a.get('byteOffset',0)
    assert not v.get('byteStride') or v['byteStride']==sz*nc
    return a,dt,nc,off
def rd(i):
    a,dt,nc,off=loc(i);x=np.frombuffer(bytes(raw),dt,a['count']*nc,off).reshape(-1,nc).astype('f8')
    if a.get('normalized'):x/=(255 if dt=='u1' else 65535)
    return x
def wr(i,x):
    a,dt,nc,off=loc(i)
    if a.get('normalized'):x=np.round(x*(255 if dt=='u1' else 65535))
    b=x.astype(dt).tobytes();raw[off:off+len(b)]=b
total=0
for mesh in j['meshes']:
  for prim in mesh['primitives']:
    at=prim['attributes'];P=rd(at['POSITION']);J=rd(at['JOINTS_0']).astype(int);W=rd(at['WEIGHTS_0'])
    sk=j['skins'][0];names=[j['nodes'][k]['name'].split(':')[-1] for k in sk['joints']];IBM=rd(sk['inverseBindMatrices']).reshape(-1,4,4)
    jp=np.array([np.linalg.inv(m.T)[:3,3] for m in IBM]);ix={nm:i for i,nm in enumerate(names)}
    def segd(p,a,b):
        ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-(a+t[:,None]*ab),axis=1)
    d=np.full(len(P),9.)
    for s in['Left','Right']:
        chains=[[s+'Shoulder',s+'Arm',s+'ForeArm',s+'Hand']]+[[s+'Hand']+[s+'Hand'+f+str(i) for i in range(1,5)] for f in['Thumb','Index','Middle','Ring','Pinky']]
        for ch in chains:
            ch=[c for c in ch if c in ix]
            for a,b in zip(ch,ch[1:]):d=np.minimum(d,segd(P,jp[ix[a]],jp[ix[b]]))
    arm=np.array([any(k in nm for k in['Arm','Hand']) and 'Shoulder' not in nm for nm in names])
    torso=[ix[k] for k in['Hips','Spine','Spine1','Spine2']];ty=np.array([jp[t][1] for t in torso])
    f=np.clip((d-near)/(far-near),0,1)
    moved=np.zeros(len(P))
    for c in range(4):
        sel=arm[J[:,c]]&(W[:,c]>0)
        moved+=np.where(sel,W[:,c]*f,0);W[:,c]=np.where(sel,W[:,c]*(1-f),W[:,c])
    tgt=np.array(torso)[np.clip(np.searchsorted(ty,P[:,1])-1,0,3)]
    # put the moved weight on the target torso bone: an existing slot if it has one, else the smallest slot
    for v in np.nonzero(moved>1e-4)[0]:
        slot=np.nonzero(J[v]==tgt[v])[0]
        if len(slot):W[v,slot[0]]+=moved[v]
        else:
            k=np.argmin(W[v]);
            if W[v,k]>1e-4:  # no free slot: fold its weight in too
                moved[v]+=W[v,k]
            J[v,k]=tgt[v];W[v,k]=moved[v]
    W/=W.sum(1,keepdims=True);wr(at['JOINTS_0'],J.astype('f8'));wr(at['WEIGHTS_0'],W)
    total+=int((moved>.05).sum())
open(dst,'wb').write(raw);print('vertices moved off the arms:',total)
