# Turns a weapon .glb into a static, self-contained glTF JSON in the game's hand space:
# origin at the grip, barrel or blade along -Y, top of the weapon along +Z, sized in metres.
# usage: glbweapon.py in.glb out.json length gripX gripY   (grip point given in the file's own units)
import sys
import numpy as np
from glb import Glb,one_part,write_static
src,dst,length,gx,gy=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
g=Glb(src);p,pos,nrm,uv,idx=one_part(g)
size=pos.max(0)-pos.min(0);assert size.argmax()==0,'expected the weapon to lie along X'
s=length/size[0]
# file (x,y,z): barrel -X, top +Y, thin Z  ->  hand space: x'=z, y'=x, z'=y  (a rotation, not a mirror)
def turn(v):return np.stack([v[:,2],v[:,0],v[:,1]],1)
pos=turn((pos-np.array([gx,gy,0.0]))*s).astype('<f4');nrm=turn(nrm).astype('<f4')
n=write_static(dst,g,p,'weapon',pos,nrm,uv,idx,{'color':(512,86),'normal':(512,84),'rough':(256,80)})
print(src.split('/')[-1],g.size,'->',n,'verts',len(pos),'tris',len(idx)//3,'hand-space min',np.round(pos.min(0),3),'max',np.round(pos.max(0),3))
