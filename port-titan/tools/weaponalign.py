# Turns a weapon .glb so that it lies the way glbweapon.py expects: longest side along X, next longest up Y, centered.
# The file must have plain float positions and normals and one mesh (tripo_unpack.mjs makes such a file).
# usage: weaponalign.py in.glb out.glb flipX flipY [snap [degrees]]
# flipX and flipY are 1 or -1, whichever puts the muzzle or point at -X and the top at +Y: look at the result and run it again if needed.
# snap: any word keeps to the file's own axes, for a model that is already straight. degrees: a last turn about Z.
import sys
import numpy as np
from glb import Glb
src,dst,flipx,flipy=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
g=Glb(src);p=g.j['meshes'][0]['primitives'][0]['attributes'];P=g.rd(p['POSITION']);N=g.rd(p['NORMAL'])
c=P.mean(0);w,E=np.linalg.eigh(np.cov((P-c).T));x=E[:,2];y=E[:,1]
if len(sys.argv)>5:
    k=np.abs(x).argmax();x=np.eye(3)[k]*np.sign(x[k]);y[k]=0;m=np.abs(y).argmax();y=np.eye(3)[m]*np.sign(y[m])
x=x*flipx;y=y*flipy;z=np.cross(x,y);M=np.stack([x,y,z])
A=((P-c)@M.T);t=np.radians(float(sys.argv[6])) if len(sys.argv)>6 else 0;RZ=np.array([[np.cos(t),-np.sin(t),0],[np.sin(t),np.cos(t),0],[0,0,1]]);A=A@RZ.T;M=RZ@M;B=N@M.T;mid=(A.max(0)+A.min(0))/2;A-=mid
g.wr(p['POSITION'],A);g.wr(p['NORMAL'],B);g.save(dst);print(dst,A.min(0).round(3),A.max(0).round(3))
