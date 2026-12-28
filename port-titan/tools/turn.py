# Turns a rigged .glb that faces +X, as Tripo's own exports do, to face +Z like the other characters. Without it the shared
# animations are laid on sideways. Bakes the turn into the mesh, the skin and the top bone. python3 turn.py in.glb out.glb
# Needs plain float data with one buffer view per attribute; run it before coat.py, hair.py and glbpack.py.
import sys,numpy as np
from glb import Glb
src,dst=sys.argv[1:3];g=Glb(src);j=g.j
R=np.array([[0,0,-1.],[0,1,0],[1,0,0]]);R4=np.eye(4);R4[:3,:3]=R;H=2**-.5;RQ=(0,-H,0,H)
def edit(i,k,f):
    a,_,nc,_,step=g.loc(i);assert a['componentType']==5126 and nc==k and step==4*k;x=f(g.rd(i));g.wr(i,x)
    if 'min' in a:a['min']=x.min(0).tolist();a['max']=x.max(0).tolist()
done=set()
def once(i,k,f):
    if i not in done:done.add(i);edit(i,k,f)
for m in j['meshes']:
    for p in m['primitives']:
        for k in('POSITION','NORMAL'):once(p['attributes'][k],3,lambda x:x@R.T)
for s in j['skins']:once(s['inverseBindMatrices'],16,lambda x:np.einsum('nij,jk->nik',x.reshape(-1,4,4).transpose(0,2,1),R4.T).transpose(0,2,1).reshape(-1,16))
def mul(a,b):ax,ay,az,aw=a;bx,by,bz,bw=b;return[aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz]
J=set(j['skins'][0]['joints']);kid={c for i in J for c in j['nodes'][i].get('children',[])}
for i in J-kid:
    N=j['nodes'][i];assert 'matrix' not in N;N['translation']=(R@np.array(N.get('translation',[0,0,0]))).tolist();N['rotation']=mul(RQ,N.get('rotation',[0,0,0,1]))
g.save(dst)
