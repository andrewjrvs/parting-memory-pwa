# Rebuilds a rigged one-mesh .glb out of small cubes, so that an ordinary model matches the first Mercurians. The skeleton stays.
#   python3 cubes.py in.glb out.glb [-body .02] [-head .0145] [-paint "r,g,b>r,g,b;..."] [-legs "y;r,g,b>r,g,b;..."] [-skin "..."] [-neck .85] [-hair y,z,r,g,b] [-mane y,z] [-dab "x,y,z,radius,r,g,b;..."] [-grow 1.45] [-show]     (then gown.py, hair.py, glbpack.py)
# -body and -head are the sizes of the cubes on the body, and on the head and hands, for a model about 1 unit tall.
# -paint gives the colours: each cube takes the pair whose first colour is nearest to the model's own there, and is painted the second.
# -skin is the same for the head and hands alone. -hair paints the head above y and behind z, except gold and
# red. -mane says that grey or white above y and behind z is long hair, and takes the -skin colours. -dab paints the cubes around a point, for eyes; z 9 means the front of the face there,
# and z 8 means the front cubes whose middles lie within the radius seen from the front, for glasses and badges. -legs "y;pairs" gives other pairs for the body below y. -neck is where the head starts.
# -grow makes the head that much larger, as the first Mercurians have it. The other numbers are for the head before that.
# -show prints the model's main colours by region, to write the pairs from.
import sys,json,struct,io,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage
from scipy.cluster.vq import kmeans2
opt=lambda k,d:sys.argv[sys.argv.index(k)+1] if k in sys.argv else d
CT={5121:('u1',1),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
src,dst=sys.argv[1:3];SB=float(opt('-body',.02));SH=float(opt('-head',.0145))
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[20+n+8:]
def rd(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];assert not v.get('byteStride') or v['byteStride']==sz*nc
    x=np.frombuffer(B,dt,a['count']*nc,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,nc)
    return x/(255 if dt=='u1' else 65535) if a.get('normalized') else x
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1
pr=j['meshes'][0]['primitives'][0];at=pr['attributes'];P=rd(at['POSITION']).astype(float);UV=rd(at['TEXCOORD_0']).astype(float);J=rd(at['JOINTS_0']).astype(int);W=rd(at['WEIGHTS_0']).astype(float);W/=W.sum(1,keepdims=True);F=rd(pr['indices']).reshape(-1,3).astype(int)
v=j['bufferViews'][j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']];o=v.get('byteOffset',0);T=np.asarray(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')).astype(float)
sk=j['skins'][0];names=[j['nodes'][k]['name'].split(':')[-1] for k in sk['joints']];nb=len(names);ix={k:i for i,k in enumerate(names)}
IBM=rd(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);jp=np.array([np.linalg.inv(m)[:3,3] for m in IBM])
grow=float(opt('-grow',1));HB=jp[ix['Head']];big=lambda p:HB+(np.asarray(p)-HB)*grow
if grow!=1:P=P+(P-HB)*((grow-1)*np.clip((W*np.array(['Head' in k for k in names])[J]).sum(1)*2-1,0,1))[:,None]
# --- many points on the surface, each with its colour, its bones and the way it faces
rng=np.random.default_rng(1);t=P[F];nv=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);ar=np.linalg.norm(nv,axis=1)/2;nv/=2*ar[:,None]+1e-15
cnt=np.maximum(1,np.ceil(ar/SH**2*40)).astype(int);fi=np.repeat(np.arange(len(F)),cnt);r=rng.random((len(fi),2));q=np.sqrt(r[:,0]);bc=np.stack([1-q,q*(1-r[:,1]),q*r[:,1]],1)
S=np.einsum('ni,nij->nj',bc,t[fi]);uv=np.einsum('ni,nij->nj',bc,UV[F[fi]])%1;C=T[(uv[:,1]*(T.shape[0]-1)).astype(int),(uv[:,0]*(T.shape[1]-1)).astype(int)];SN=nv[fi]
full=np.zeros((len(P),nb),'f4');np.add.at(full,(np.arange(len(P))[:,None],J),W)
part=lambda *k:full[:,[i for i,m in enumerate(names) if any(q in m for q in k)]].sum(1)
at_=lambda w:(w[F[fi]]*bc).sum(1)
hand=at_(part('Hand'))>.6;head=~hand&(S[:,1]>float(opt('-neck',jp[ix['Head'],1])))&(np.abs(S[:,0]-jp[ix['Hips'],0])<.16)
LEG=('UpLeg','Leg','Foot','Toe');leg=at_(full[:,[i for i,m in enumerate(names) if m.startswith('Left') and any(k in m for k in LEG)]].sum(1))-at_(full[:,[i for i,m in enumerate(names) if m.startswith('Right') and any(k in m for k in LEG)]].sum(1));side=np.where(leg>.35,1,np.where(leg<-.35,2,0))
if '-show' in sys.argv:
    for nm,m in(('head',head),('hands',hand),('body',~head&~hand)):
        s=rng.permutation(np.nonzero(m)[0])[:20000];c,l=kmeans2(C[s],9,seed=1,minit='++');print(nm,*['%d,%d,%d:%d%%'%(*c[k],100*(l==k).mean()) for k in np.argsort(-np.bincount(l,minlength=9))])
# --- paint: the vote of the points on each cube's face decides, so that small dark or bright marks are not washed out
read=lambda k:[[[float(x) for x in c.split(',')] for c in p.split('>')] for p in opt(k,'').split(';') if p]
cloth,skin=read('-paint'),read('-skin');low,_,k=opt('-legs','').partition(';');legs=[[[float(x) for x in c.split(',')] for c in p.split('>')] for p in k.split(';') if p];pairs=cloth+skin+legs;Z=np.array([p[1] for p in pairs]);pick=np.zeros(len(C),int)
if cloth:pick=cKDTree([p[0] for p in cloth]).query(C)[1]
if legs:m=S[:,1]<float(low);pick[m]=len(cloth+skin)+cKDTree([p[0] for p in legs]).query(C[m])[1]
if skin:
    m=head|hand;b=[float(x) for x in opt('-mane','').split(',') if x]
    if b:m|=(S[:,1]>b[0])&(S[:,2]<b[1])&(np.abs(S[:,0]-jp[ix['Hips'],0])<.12)&(np.ptp(C,1)<50)
    pick[m]=len(cloth)+cKDTree([p[0] for p in skin]).query(C[m])[1]
hair=[float(x) for x in opt('-hair','').split(',') if x]
if hair:hair[:2]=big([0,*hair[:2]])[1:]
dabs=[[float(x) for x in d.split(',')] for d in opt('-dab','').split(';') if d]
for b in dabs:
    k=big([b[0],b[1],0]);b[0],b[1],b[3]=k[0],k[1],b[3]*grow
    if b[2]==9:b[2]=S[(np.hypot(S[:,0]-b[0],S[:,1]-b[1])<.008),2].max()-SH/2
front=lambda b:S[np.hypot(S[:,0]-b[0],S[:,1]-b[1])<.008,2].max(initial=-9)
D=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])
Q=[np.array(q) for q in([[1,0,0],[1,1,0],[1,1,1],[1,0,1]],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]])]
OV=[];ON=[];OC=[];OW=[];corners=np.array([[a,b,d] for a in(0,1) for b in(0,1) for d in(0,1)])
for nm,sel,s in(('head',head,SH),('hands',hand,SH*.8),('body',~head&~hand,SB)):
    X=S[sel];org=np.array([jp[ix['Hips'],0]-s/2,0,0]);g=np.floor((X-org)/s).astype(int);lo=g.min(0)-2;g-=lo;sh=g.max(0)+3
    u,c=np.unique(np.ravel_multi_index(g.T,sh),return_counts=True);occ=np.zeros(sh,bool);occ.ravel()[u[c>=5*(s/SH)**2]]=True
    lab=ndimage.label(~occ)[0];solid=lab!=lab[0,0,0];cell=np.argwhere(solid);cen=(cell+lo+.5)*s+org;tree=cKDTree(X);near=tree.query(cen)[1]
    vw=np.einsum('ni,nij->nj',bc[sel][near],full[F[fi[sel]]][near]) if len(X)<4e5 else np.concatenate([np.einsum('ni,nij->nj',bc[sel][k],full[F[fi[sel][k]]]) for k in np.array_split(near,20)])
    leg_=side[sel][near];grid=np.zeros(sh,int);grid[tuple(cell.T)]=leg_
    # corners are shared by the cubes that meet there, but never between the left and the right leg
    key=lambda cr,l:np.ravel_multi_index(cr.T,sh+1)*3+l
    cu,ci=np.unique(key((cell[:,None]+corners).reshape(-1,3),np.repeat(leg_,8)),return_inverse=True);acc=np.zeros((len(cu),nb),'f4');np.add.at(acc,ci,np.repeat(vw,8,0));acc/=acc.sum(1,keepdims=True);tint=rng.normal(1,.045,sh)
    for d in range(6):
        nb_=tuple((cell+D[d]).T);m=~solid[nb_]|((leg_*grid[nb_]==2)&solid[nb_]);cl=cell[m]
        if not len(cl):continue
        dist,k=tree.query((cl+lo+.5+D[d]*.5)*s+org,k=24);w=np.exp(-(dist/(s*.5))**2)*np.clip(SN[sel][k]@D[d]+.25,.02,1)+1e-9;w/=w.sum(1,keepdims=True)
        if pairs:
            vote=np.zeros((len(cl),len(Z)));np.add.at(vote,(np.arange(len(cl))[:,None],pick[sel][k]),w);col=Z[vote.argmax(1)]
        else:col=(C[sel][k]*w[...,None]).sum(1)
        mid=(cl+lo+.5)*s+org
        if hair and nm=='head':col[((mid[:,1]>hair[0])|(mid[:,2]<hair[1]))&(col[:,0]<=col[:,2]+30)]=hair[2:]
        for b in dabs:col[(np.hypot(mid[:,0]-b[0],mid[:,1]-b[1])<b[3])&(mid[:,2]>front(b)-1.6*s) if b[2]==8 else np.linalg.norm(mid-b[:3],axis=1)<b[3]]=b[4:]
        cr=(cl[:,None]+Q[d]);OV.append(((cr+lo)*s+org).reshape(-1,3));ON.append(np.repeat(D[d][None],len(cl)*4,0));OC.append(col*tint[tuple(cl.T)][:,None]);OW.append(acc[np.searchsorted(cu,key(cr.reshape(-1,3),np.repeat(leg_[m],4)))])
    print(nm,'cubes',len(cell))
V=np.concatenate(OV);N=np.concatenate(ON);C=np.concatenate(OC);W=np.concatenate(OW);nf=len(C)
# --- the picture: one small tile for each colour, with a darker rim so that every cube shows
key,ix_=np.unique(np.clip(np.round(C/8)*8,0,255).astype(int),axis=0,return_inverse=True);ix_=ix_.ravel();SZ=int(2**np.ceil(np.log2(np.sqrt(len(key)))));TP=8
tile=np.full((TP,TP),1.);tile[[0,-1]]=.86;tile[:,[0,-1]]=.86;pic=np.zeros((SZ*TP,SZ*TP,3))
for i,c in enumerate(key):pic[i//SZ*TP:(i//SZ+1)*TP,i%SZ*TP:(i%SZ+1)*TP]=tile[...,None]*c
uv=(np.stack([ix_%SZ,ix_//SZ],1)[:,None]+np.array([[.06,.06],[.94,.06],[.94,.94],[.06,.94]]))/SZ
Jn=np.argsort(-W,1)[:,:4];Wn=np.take_along_axis(W,Jn,1);Wn/=Wn.sum(1,keepdims=True);Jn[Wn<=0]=0;I=(np.arange(nf)[:,None]*4+np.array([0,1,2,0,2,3])).ravel()
buf=bytearray();bvs=[];acs=[]
def add(b,**k):
    while len(buf)%4:buf.append(0)
    bvs.append(dict({'buffer':0,'byteOffset':len(buf),'byteLength':len(b)},**k));buf.extend(b);return len(bvs)-1
def ac(x,ct,ty,tg=None,**k):acs.append(dict({'bufferView':add(x.astype(CT[ct][0]).tobytes(),**({'target':tg} if tg else {})),'componentType':ct,'count':len(x),'type':ty},**k));return len(acs)-1
pr['attributes']={'POSITION':ac(V,5126,'VEC3',34962,min=V.astype('f4').min(0).tolist(),max=V.astype('f4').max(0).tolist()),'NORMAL':ac(N,5126,'VEC3',34962),'TEXCOORD_0':ac(uv.reshape(-1,2),5126,'VEC2',34962),'JOINTS_0':ac(Jn,5121,'VEC4',34962),'WEIGHTS_0':ac(Wn,5126,'VEC4',34962)}
pr['indices']=ac(I,5125,'SCALAR',34963);pr['material']=0;sk['inverseBindMatrices']=ac(IBM.transpose(0,2,1).reshape(-1,16),5126,'MAT4')
f=io.BytesIO();Image.fromarray(pic.clip(0,255).astype('u1')).save(f,'PNG');j['images']=[{'mimeType':'image/png','bufferView':add(f.getvalue())}];j['samplers']=[{'magFilter':9729,'minFilter':9729,'wrapS':33071,'wrapT':33071}];j['textures']=[{'source':0,'sampler':0}]
j['materials']=[{'name':'cubes','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.7}}]
for k in('extensionsUsed','extensionsRequired','animations'):j.pop(k,None)
while len(buf)%4:buf.append(0)
j['accessors']=acs;j['bufferViews']=bvs;j['buffers']=[{'byteLength':len(buf)}];js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x4E4942)+bytes(buf));print('triangles',nf*2,'colours',len(key),'MB',round(len(buf)/1e6,2))
