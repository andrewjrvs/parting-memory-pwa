# Makes an object in packs/props lighter that stands on a floor many times over, such as the rose bush.
# usage: thinprop.py in.gltf.json out.gltf.json most [from:share]        (pip install xatlas scipy; npm install meshoptimizer in the folder you run it from)
#   most: how many triangles to keep. from:share: puts a round core of 80 triangles inside all that is higher than `from`, `share` of its size, so that nobody looks
#   through the gaps between fewer leaves. The rose bush was made from the one of 6,019 triangles with 1900 .3:.7
# The picture is painted again for the new shape. The old one is cut into a thousand pieces, and triangles that reach across them would smear. What the fine folds of the
# old shape did to the light is painted in too, so there is no normal map any more. Raise WEAPON_REV in game/models.js afterwards.
import base64,io,json,os,subprocess,sys
import numpy as np,xatlas
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree
src,dst,most=sys.argv[1:4];inner=[float(v) for v in sys.argv[4].split(':')] if len(sys.argv)>4 else None;Z=1024
j=json.load(open(src));raw=base64.b64decode(j['buffers'][0]['uri'].split(',')[1]);prim=j['meshes'][0]['primitives'][0]
def read(i,wide,kind):a=j['accessors'][i];return np.frombuffer(raw,kind,a['count']*wide,j['bufferViews'][a['bufferView']].get('byteOffset',0)).reshape(-1,wide)
P=read(prim['attributes']['POSITION'],3,'<f4').astype('f8');U=read(prim['attributes']['TEXCOORD_0'],2,'<f4').astype('f8');T=read(prim['indices'],1,'<u2').astype(int).reshape(-1,3)
faces=lambda P,F:np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-12)
# corners at one place are one corner, or the shape would fall apart
_,first,same=np.unique(np.round(P,4),axis=0,return_index=True,return_inverse=True);W=P[first];F=same.reshape(-1)[T];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
nrm=np.zeros_like(W)
for k in range(3):np.add.at(nrm,F[:,k],faces(W,F))
got=subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'thinprop.mjs')],input=json.dumps(dict(P=W.reshape(-1).tolist(),N=unit(nrm).reshape(-1).tolist(),I=F.reshape(-1).tolist(),most=int(most))),capture_output=True,text=True,check=True)
J=np.array(json.loads(got.stdout)).reshape(-1,3);small=W # small: the shape as the picture is shared out. The core is shrunk there, because little of it shows
if inner:
    q=(1+5**.5)/2;ball=[list(unit(np.array([v],'f8'))[0]) for v in([-1,q,0],[1,q,0],[-1,-q,0],[1,-q,0],[0,-1,q],[0,1,q],[0,-1,-q],[0,1,-q],[q,0,-1],[q,0,1],[-q,0,-1],[-q,0,1])];mid={}
    def half(a,b):
        k=(min(a,b),max(a,b))
        if k not in mid:ball.append(list(unit(np.array([np.add(ball[a],ball[b])]))[0]));mid[k]=len(ball)-1
        return mid[k]
    tris=[]
    for a,b,c in((0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)):
        d,e,f=half(a,b),half(b,c),half(c,a);tris+=[[a,d,f],[b,e,d],[c,f,e],[d,e,f]]
    lo,hi=np.percentile(W[W[:,1]>inner[0]],[2,98],axis=0);at=(lo+hi)/2;r=np.array(ball)*(hi-lo)/2;J=np.vstack([J,np.array(tris)+len(W)])
    small=np.vstack([W,at+r*inner[1]/2]);W=np.vstack([W,at+r*inner[1]])
# points all over the old object, with their color and the way they face
rng=np.random.default_rng(1);A=np.linalg.norm(faces(P,T),axis=1);t=T[rng.choice(len(T),900000,p=A/A.sum())];r=rng.random((len(t),2));s=np.sqrt(r[:,0]);share=np.stack([1-s,s*(1-r[:,1]),s*r[:,1]],1)[...,None]
spot,uv=(P[t]*share).sum(1),(U[t]*share).sum(1);way=unit(faces(P,t));image=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
old=np.asarray(Image.open(io.BytesIO(base64.b64decode(image['uri'].split(',')[1]))).convert('RGB')).astype('f4');color=old[(uv[:,1]%1*old.shape[0]).astype(int),(uv[:,0]%1*old.shape[1]).astype(int)];tree=cKDTree(spot)
atlas=xatlas.Atlas();atlas.add_mesh(small.astype('f4'),J.astype('u4'));co=xatlas.ChartOptions();co.max_iterations=4;co.max_cost=8;po=xatlas.PackOptions();po.padding=2;po.bilinear=True;atlas.generate(co,po)
vm,X,uv=atlas[0];V,X,uv=W[vm],X.reshape(-1,3).astype(int),uv.astype('f8');big=faces(V,X);flat=unit(big);qp,qn,qa=[],[],[]
for k,tr in enumerate(X):
    a=uv[tr]*Z;lo,hi=np.floor(a.min(0)-1).astype(int).clip(0,Z-1),np.ceil(a.max(0)+1).astype(int).clip(0,Z-1);yy,xx=np.mgrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1];m=np.array([a[1]-a[0],a[2]-a[0]]).T
    if abs(np.linalg.det(m))<1e-9:continue
    l=(np.linalg.inv(m)@(np.stack([xx+.5,yy+.5],-1).reshape(-1,2)-a[0]).T).T;l=np.c_[1-l.sum(1),l];ok=l.min(1)>-.02
    qp.append(l[ok]@V[tr]);qn.append(np.repeat(flat[k][None],ok.sum(),0));qa.append(np.c_[yy.reshape(-1)[ok],xx.reshape(-1)[ok]])
# each dot takes the color of the old point that is near and faces the same way
qp,qn,qa=map(np.concatenate,(qp,qn,qa));d,i=tree.query(qp,k=24,workers=-1);along=(way[i]*qn[:,None]).sum(-1);best=np.argsort(d+.03*(1-along),1)[:,:2]
pic,full=np.zeros((Z,Z,3),'f4'),np.zeros((Z,Z),bool);pic[qa[:,0],qa[:,1]]=np.take_along_axis(color[i]*(.55+.6*np.abs(along))[...,None],best[...,None],1).mean(1);full[qa[:,0],qa[:,1]]=True
k=distance_transform_edt(~full,return_distances=False,return_indices=True);pic=pic[k[0],k[1]]
# shading as in glbprop.py, with a hard edge where faces meet at more than 50 degrees
X=X.reshape(-1);nrm=np.zeros((len(X),3));spots={}
for c,v in enumerate(vm[X]):spots.setdefault(int(v),[]).append(c)
for l in spots.values():l=np.array(l);f=l//3;nrm[l]=((flat[f]@flat[f].T)>np.cos(np.radians(50)))@big[f]
one,K=np.unique(np.concatenate([V[X],np.round(unit(nrm),3),uv[X]],1).astype('<f4'),axis=0,return_inverse=True);K=K.reshape(-1).astype('<u2');assert len(one)<65536
parts=[one[:,:3].tobytes(),one[:,3:6].tobytes(),one[:,6:].tobytes(),K.tobytes()];at=np.cumsum([0]+[len(p) for p in parts]).tolist()
j['bufferViews']=[dict(buffer=0,byteOffset=at[n],byteLength=len(p),target=34962 if n<3 else 34963) for n,p in enumerate(parts)]
j['accessors']=[dict(bufferView=n,componentType=5126,count=len(one),type=k) for n,k in enumerate(('VEC3','VEC3','VEC2'))]+[dict(bufferView=3,componentType=5123,count=len(K),type='SCALAR')]
j['accessors'][0].update(min=one[:,:3].min(0).tolist(),max=one[:,:3].max(0).tolist());prim['attributes']=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2);prim['indices']=3
f=io.BytesIO();Image.fromarray(pic.clip(0,255).astype('u1')).save(f,'JPEG',quality=88);j['images']=[dict(uri='data:image/jpeg;base64,'+base64.b64encode(f.getvalue()).decode())];j['textures']=[dict(j['textures'][0],source=0)]
m=j['materials'][0];m.pop('normalTexture',None);m['pbrMetallicRoughness']=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.85)
j['buffers']=[dict(byteLength=at[-1],uri='data:application/octet-stream;base64,'+base64.b64encode(b''.join(parts)).decode())];s=json.dumps(j,separators=(',',':'));open(dst,'w').write(s);print(len(T),'>',len(K)//3,'triangles,',len(s)//1024,'KB')
