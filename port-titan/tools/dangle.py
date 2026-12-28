# Adds a chain of "Dangle_N" bones under a parent bone and moves a hanging part (braid, ponytail, tail)
# from that bone onto the chain, so the game can swing it with simple physics.
# usage: dangle.py in.glb out.glb parent "x,y,z;x,y,z;..." [radius=.05] [maxy=.87]
# The points run from the root (on the parent) to the tip, in mesh space. Vertices of the parent bone that lie
# within radius of that line and below maxy move onto the chain; the first segment blends back into the parent.
import sys,numpy as np
from glb import Glb
src,dst,parent,pts=sys.argv[1:5];rad=float(sys.argv[5]) if len(sys.argv)>5 else .05;maxy=float(sys.argv[6]) if len(sys.argv)>6 else .87
C=np.array([[float(v) for v in p.split(',')] for p in pts.split(';')]);nb=len(C)
g=Glb(src);j,rd,wr=g.j,g.rd,g.wr;_,names,ix,_,_=g.bones();pi=ix[parent]
first,_=g.hang(pi,[C],lambda _,k:'Dangle_%d'%k)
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
        if rest>1e-4:J[v,2]=ix.get('Neck',pi);Wt[v,2]=rest
        moved+=1
    assert J.max()<256 or g.loc(at['JOINTS_0'])[1]!='u1'
    wr(at['JOINTS_0'],J.astype('f8'));wr(at['WEIGHTS_0'],Wt)
g.save(dst);print('moved',moved,'bones',nb)
