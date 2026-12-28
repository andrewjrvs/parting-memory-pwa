# Turns the model of an object, such as a crate, into a static, self-contained glTF JSON for packs/props:
# front along +Z, centred on X and Z, standing on the ground, sized in game units (a tile is 4).
# usage: glbprop.py in.glb out.json width height depth yaw [colour picture size, default 512] [brightness, default 1] [from:to, or - for none] [strength of colour, default 1]
#   yaw: degrees to turn it about the vertical so that its front is along +Z. A size of 0 follows from the others, so that nothing is stretched.
#   brightness: above 1 lifts the dark parts of the colours, for a model that would be lost in a dim room.
#   from:to: stretches the part below the height `from` until it reaches `to`, and lifts the rest. It makes a table taller, and not what stands on it.
# The shading is worked out again from the faces, with a hard edge where two of them meet at more than 40 degrees. The shading a model comes with is
# made for a million triangles, and leaves smears on flat sides once most of them are gone.
# Run tools/foe_prep.mjs on the .glb first, with yaw 0: it makes plain floats and takes the triangles down.
import sys
import numpy as np
from PIL import ImageEnhance
from glb import Glb,one_part,write_static
src,dst=sys.argv[1:3];want=np.array([float(v) for v in sys.argv[3:6]]);yaw=np.radians(float(sys.argv[6]));big=int(sys.argv[7]) if len(sys.argv)>7 else 512;lift=float(sys.argv[8]) if len(sys.argv)>8 else 1
g=Glb(src);p,pos,nrm,uv,idx=one_part(g)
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
def touch(pic):
    if lift!=1:pic=pic.point([round(255*(v/255)**(1/lift)) for v in range(256)]*3)
    return ImageEnhance.Color(pic).enhance(float(sys.argv[10])) if len(sys.argv)>10 else pic
n=write_static(dst,g,p,'prop',pos,nrm,uv,idx,{'color':(big,86),'normal':(min(big,512),82),'rough':(256,80)},touch)
print(src.split('/')[-1],g.size,'->',n,'tris',len(idx)//3,'verts',len(pos),'size',np.round(pos.max(0)-pos.min(0),2))
