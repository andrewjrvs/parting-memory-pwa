# Turns a Tripo model of a framed picture into one that hangs flat on a wall. Tripo carves what is painted: a city stands half a metre out of its poster, and
# a portrait has a back. This draws the model as seen straight from the front, and puts that on a thin frame with a flat canvas (34 triangles).
# usage: wallpic.py in.glb out.json|out.glb size frame [picture size, default 1024]        (needs numpy, scipy and Pillow)
#   size: the longer side, in game units (a tile is 4).   frame: how wide the frame is, as a share of the picture's width.
# Run tools/foe_prep.mjs on the .glb first, with yaw 0: it makes plain floats, and leaves the front along +X as Tripo has it.
# The front of the result is along +Z, the bottom at 0 and the back at z 0. PROP_AT in game/models.js says how high it hangs.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from glb import Glb,Pack,jpeg,jpeg_uri,write_glb,write_json
src,dst=sys.argv[1:3];size,frame=map(float,sys.argv[3:5]);big=int(sys.argv[5]) if len(sys.argv)>5 else 1024
g=Glb(src);p=g.j['meshes'][0]['primitives'][0];pos=g.raw(p['attributes']['POSITION']).astype('f8');uv=g.raw(p['attributes']['TEXCOORD_0']).astype('f8');idx=g.raw(p['indices']).reshape(-1,3)
tex=np.asarray(g.picture(g.color(p['material']))).astype('f4');th,tw=tex.shape[:2]
# the view from the front: x runs along -Z, and what is further along +X is nearer
lo,hi=pos.min(0),pos.max(0);S=2048/max(hi[1]-lo[1],hi[2]-lo[2]);W,H=int((hi[2]-lo[2])*S),int((hi[1]-lo[1])*S)
P=np.stack([(hi[2]-pos[:,2])*S,(hi[1]-pos[:,1])*S],1);near=np.full((H,W),-np.inf);at=np.zeros((H,W,2))
for t in idx:
    a,b,c=P[t];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9:continue
    x0,y0=np.maximum(np.floor(P[t].min(0)-.5),0).astype(int);x1,y1=np.ceil(P[t].max(0)+.5).astype(int);x1=min(x1,W);y1=min(y1,H)
    if x1<=x0 or y1<=y0:continue
    X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d
    z=pos[t[0],0]*(1-u-w)+pos[t[1],0]*u+pos[t[2],0]*w;ok=(u>=-1e-6)&(w>=-1e-6)&(u+w<=1+1e-6)&(z>near[y0:y1,x0:x1])
    near[y0:y1,x0:x1][ok]=z[ok];at[y0:y1,x0:x1][ok]=(uv[t[0]]*(1-u-w)[...,None]+uv[t[1]]*u[...,None]+uv[t[2]]*w[...,None])[ok]
tx=np.clip(at[...,0]*tw-.5,0,tw-1.001);ty=np.clip(at[...,1]*th-.5,0,th-1.001);ix,iy=tx.astype(int),ty.astype(int);fx,fy=(tx-ix)[...,None],(ty-iy)[...,None]
pic=(tex[iy,ix]*(1-fx)+tex[iy,ix+1]*fx)*(1-fy)+(tex[iy+1,ix]*(1-fx)+tex[iy+1,ix+1]*fx)*fy
gap=~np.isfinite(near);yy,xx=distance_transform_edt(gap,return_distances=False,return_indices=True);pic=pic[yy,xx] # an uneven edge takes the color next to it
img=Image.fromarray(pic.round().astype('u1'));img=img.resize((big,big),Image.LANCZOS)
w,h=size*W/max(W,H),size*H/max(W,H);f=frame*w;V=[];T=[];N=[]
def ring(d,z):return np.array([[-w/2+d,d,z],[w/2-d,d,z],[w/2-d,h-d,z],[-w/2+d,h-d,z]])
def face(q,edge=None):
    q=np.array(q);m=np.cross(q[1]-q[0],q[2]-q[0]);m/=np.linalg.norm(m);e=q if edge is None else np.array(edge)
    for i in(0,1,2,0,2,3):V.append(q[i]);N.append(m);T.append([np.clip((e[i][0]+w/2)/w,.004,.996),np.clip(1-e[i][1]/h,.004,.996)])
R=[ring(0,0),ring(0,.055),ring(f*.4,.095),ring(f,.065),ring(f,.04)] # back edge, front edge, ridge of the frame, its inner edge, canvas
for a,b in zip(R,R[1:]):
    for i in range(4):k=(i+1)%4;face([a[i],a[k],b[k],b[i]])
face(R[-1])
pos,nrm,tc=(np.array(q,'<f4') for q in(V,N,T));K=Pack();glb=dst.endswith('.glb');at={'POSITION':K.put(pos,'VEC3',34962,minmax=True),'NORMAL':K.put(nrm,'VEC3',34962),'TEXCOORD_0':K.put(tc,'VEC2',34962)}
image={'bufferView':K.add(jpeg(img,88)),'mimeType':'image/jpeg'} if glb else jpeg_uri(img,88)
out={'asset':{'version':'2.0','generator':'port-titan wall picture'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'prop','mesh':0}],'meshes':[{'primitives':[{'attributes':at,'material':0}]}],
    'materials':[{'name':'prop','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.7}}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[image],
    'accessors':K.accs,'bufferViews':K.views}
(write_glb if glb else write_json)(dst,out,K.buf)
print(dst.split('/')[-1],'%.2f x %.2f'%(w,h),len(pos)//3,'triangles')
