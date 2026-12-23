# Rebuilds a rigged one-mesh .glb out of small cubes and gives it a Mercurian's blue skin, larger head, jewel and earrings, so that it stands
# beside the regular Mercurian crew. Keeps the skeleton. Run it after turn.py and before glbpack.py. The shape comes from the model; the uniform
# of the common army is painted on by bone and height in uniform(), because the model's own picture is too fine for cubes this size.
#   python3 cubetrooper.py in.glb out.glb [-light: white hair instead of blue] [-bun: a knot of hair at the back]        needs numpy, scipy and pillow
import sys,json,struct,io,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage
BODY,HEAD,GROW=.0185,.0145,1.45          # cube sizes for a model 1 unit tall, and how much larger the head becomes
CT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
src,dst=sys.argv[1:3];raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[20+n+8:]
def rd(i):a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];k=NC[a['type']];return np.frombuffer(B,CT[a['componentType']],a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
pr=j['meshes'][0]['primitives'][0];at=pr['attributes'];P=rd(at['POSITION']).astype(float);UV=rd(at['TEXCOORD_0']).astype(float);J=rd(at['JOINTS_0']).astype(int);W=rd(at['WEIGHTS_0']).astype(float);W=W/W.sum(1,keepdims=True);F=rd(pr['indices']).reshape(-1,3).astype(int)
im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);TX=np.asarray(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB'))
sk=j['skins'][0];names=[j['nodes'][k]['name'].split(':')[-1] for k in sk['joints']];nb=len(names);IB=rd(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);jp=np.array([np.linalg.inv(m)[:3,3] for m in IB])
full=np.zeros((len(P),nb),'f4');np.add.at(full,(np.arange(len(P))[:,None],J),W)
H=jp[names.index('Head')];onhead=full[:,[k for k,x in enumerate(names) if x.startswith('Head')]].sum(1)
P=P+(P-H)*((GROW-1)*np.clip((onhead-.5)*2,0,1))[:,None]
rng=np.random.default_rng(1);t=P[F];cr=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);cnt=np.maximum(1,np.ceil(np.linalg.norm(cr,axis=1)/2/HEAD**2*60)).astype(int);fi=np.repeat(np.arange(len(F)),cnt)
r=rng.random((len(fi),2));s=np.sqrt(r[:,0]);bc=np.stack([1-s,s*(1-r[:,1]),s*r[:,1]],1);S=np.einsum('ni,nij->nj',bc,t[fi]);uv=np.einsum('ni,nij->nj',bc,UV[F[fi]])%1
C=TX[np.minimum((uv[:,1]*TX.shape[0]).astype(int),TX.shape[0]-1),np.minimum((uv[:,0]*TX.shape[1]).astype(int),TX.shape[1]-1)].astype(float)
hs=(onhead[F[fi]]*bc).sum(1)>.5;hands=np.abs(S[:,0])>abs(jp[names.index('LeftHand')][0])-.004
# every sample becomes one of a few colours
PAL=np.array([[164,168,176],[62,64,74],[196,22,34],[158,204,232],[226,234,244] if '-light' in sys.argv else [70,104,196],[250,184,40],[24,26,40],[226,60,30],[104,150,196]],float)
GRAY,COAL,RED,SKIN,HAIR,GOLD,EYE,JEWEL,LIP=range(9)
jy=lambda k:jp[names.index(k)][1];jx=lambda k:abs(jp[names.index(k)][0]);KNEE,HIP,NECK=jy('LeftLeg'),jy('Hips'),jy('Neck');SHO,ELB,WRI=jx('LeftArm'),jx('LeftForeArm'),jx('LeftHand')
def uniform(p,bone,front,top):
    # p: middles of the cubes, bone: the bone each follows, front and top: whether it can be seen from there
    x,y=np.abs(p[:,0]),p[:,1];is_=lambda *k:np.array([any(b==a or b.endswith(a) and b[:-len(a)] in('Left','Right') for a in k) for b in bone]);c=BODY;col=np.full(len(p),GRAY)
    leg=is_('UpLeg','Leg','Foot','ToeBase','Toe_End');col[leg&(y<KNEE-2*c)]=COAL;col[leg&(np.abs(y-(KNEE-3*c))<c*.5)]=GOLD;col[leg&front&(np.abs(y-KNEE)<2.1*c)]=COAL
    trunk=~leg&(x<SHO*.98)&(y<NECK);belt=trunk&(np.abs(y-(HIP+1.5*c))<c);plate=trunk&front&(y>HIP+2.5*c)&(y<NECK-1.5*c)&(x<SHO*.80);col[plate]=COAL;col[plate&(x<c*1.1)]=RED;col[belt]=COAL;col[belt&front&(x<c*1.1)]=GOLD
    arm=~leg&(x>=SHO*.86);pad=arm&(x<SHO+(ELB-SHO)*.42)&(y>jy('LeftArm')+c*.2);col[pad]=COAL;col[arm&~pad&(x<SHO+(ELB-SHO)*.42+c)&(y>jy('LeftArm')-c*.8)&(x>SHO)]=RED;col[arm&(x>WRI-3.2*c)]=COAL;col[arm&(np.abs(x-(WRI-3.2*c))<c*.5)]=GOLD
    return col
mx=C.max(1);sat=(mx-C.min(1))/np.maximum(mx,1);red=(sat>.62)&(C[:,0]>95)&(C[:,1]<C[:,0]*.4)
warm=(C[:,0]>C[:,2]*1.22)&(C[:,0]>70)
lab=np.where(red,RED,np.where(mx>96,GRAY,COAL));lab[hands&warm&~red]=SKIN;lab[hs&~red]=np.where(warm[hs&~red],SKIN,HAIR)
OV=[];ON=[];OC=[];OW=[]
D=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])
Q=[np.array(q) for q in([[1,0,0],[1,1,0],[1,1,1],[1,0,1]],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]])]
for nm,sel,c in(('body',~hs&~hands,BODY),('hands',hands,HEAD),('head',hs,HEAD)):
    X=S[sel];o=np.array([H[0]*(nm=='head')-c/2,0,0]);g=np.floor((X-o)/c).astype(int);lo=g.min(0)-3;g-=lo;sh=tuple(g.max(0)+4)
    if nm!='head':
        # the same on the left as on the right
        half=max(-lo[0],sh[0]+lo[0])+1;g[:,0]+=lo[0]+half;lo[0]=-half;sh=(2*half+1,)+sh[1:]
    k=np.ravel_multi_index(g.T,sh);tally=np.zeros((int(np.prod(sh)),len(PAL)),'f4');np.add.at(tally,(k,lab[sel]),1);
    if nm!='head':tally=tally.reshape(sh+(-1,));tally=((tally+tally[::-1])/2).reshape(-1,len(PAL))
    tot=tally.sum(1);occ=(tot>=60*(c/HEAD)**2*.16).reshape(sh)
    out=ndimage.label(~occ)[0];solid=out!=out[0,0,0];kind=tally.argmax(1).reshape(sh)
    hid=solid&(tot.reshape(sh)==0);near=ndimage.distance_transform_edt(tot.reshape(sh)==0,return_indices=True)[1];kind[hid]=kind[tuple(near[:,hid])]
    if nm=='head':
        # the face: the front of the skin below the beret, painted by hand
        mid=int(np.floor((H[0]-o[0])/c))-lo[0];hat=solid&(kind==RED);rows=[y for y in range(sh[1]) if (solid[mid-1:mid+2,y].any())]
        front={(x,y):max(np.nonzero(solid[x,y])[0],default=-1) for x in range(sh[0]) for y in range(sh[1])}
        def put(x,y,col,out_=0):
            for q in{mid+x,mid-x}:
                z=front[(q,y)]
                if z>=0:
                    if out_:solid[q,y,z+1]=True;kind[q,y,z+1]=col
                    else:kind[q,y,z]=col
        brim=next(y for y in rows if kind[mid,y,front[(mid,y)]]==RED);chin=next(y for y in rows if kind[mid,y,front[(mid,y)]]==SKIN);eye=chin+int(round((brim-chin)*.58))
        for y in range(chin,brim):
            for x in range(0,4):put(x,y,SKIN)
        back=int(np.floor((H[2]+.035-o[2])/c))-lo[2];kind[:,chin+1:brim,:back][kind[:,chin+1:brim,:back]!=RED]=HAIR
        if '-bun' in sys.argv:
            z0=min(np.nonzero(solid[mid,eye])[0]);b=slice(max(z0-3,1),z0+1);solid[mid-2:mid+3,eye-2:eye+2,b]=True;kind[mid-2:mid+3,eye-2:eye+2,b]=HAIR;solid[mid-1:mid+2,eye-3:eye+3,b]=True;kind[mid-1:mid+2,eye-3:eye+3,b]=HAIR;kind[mid-2:mid+3,eye-2:eye+2,z0]=GOLD
        put(2,eye,EYE);put(2,eye-1,EYE);put(3,eye+1,HAIR);put(2,eye+1,HAIR)
        put(0,chin+1,LIP);put(0,brim,GOLD,1);put(1,brim,GOLD,1);put(0,brim+1,GOLD,1);put(0,brim,JEWEL)
        z=front[(mid,brim)];kind[mid,brim,z+1]=JEWEL
        # an earring on each side, below the ear
        for sgn in(1,-1):
            zz=int(np.floor((H[2]-o[2])/c))-lo[2]+1;xs=np.nonzero(solid[:,eye-1,zz])[0]
            if len(xs):
                x=xs.max()+1 if sgn>0 else xs.min()-1
                for y,col in((eye-1,GOLD),(eye-2,GOLD),(eye-3,JEWEL)):solid[x,y,zz:zz+2]=True;kind[x,y,zz:zz+2]=col
        print('head',sh,'brim',brim,'chin',chin,'eye',eye)
    cell=np.argwhere(solid);tree=cKDTree(X);cen=(cell+lo+.5)*c+o;_,q=tree.query(cen);vw=np.einsum('ni,nij->nj',bc[sel][q],full[F[fi[sel]][q]])
    if nm=='head':vw[:]=0;vw[:,names.index('Head')]=1
    if nm=='body':
        up=lambda d:~solid[tuple((cell+D[d]).T)];kind[tuple(cell.T)]=uniform(cen,[names[i] for i in vw.argmax(1)],up(4),up(2))
    elif nm=='hands':kind[:]=SKIN
    cs=np.array([[a,b,d] for a in(0,1) for b in(0,1) for d in(0,1)]);cc=(cell[:,None]+cs).reshape(-1,3);S1=tuple(x+1 for x in sh);cu,ci=np.unique(np.ravel_multi_index(cc.T,S1),return_inverse=True);acc=np.zeros((len(cu),nb),'f4');np.add.at(acc,ci.ravel(),np.repeat(vw,8,0));acc/=acc.sum(1,keepdims=True)
    jit=1+rng.normal(0,.055,len(cell));base=np.clip(PAL[kind[tuple(cell.T)]]*jit[:,None],0,255);nf=0
    for d in range(6):
        nx=cell+D[d];m=~solid[tuple(np.clip(nx,0,np.array(sh)-1).T)];cl=cell[m]
        cr_=cl[:,None]+Q[d];ck=np.searchsorted(cu,np.ravel_multi_index(cr_.reshape(-1,3).T,S1))
        OV.append(((cr_+lo)*c+o).reshape(-1,3));ON.append(np.repeat(D[d][None],len(cl)*4,0));OC.append(base[m]);OW.append(acc[ck]);nf+=len(cl)
    print(nm,'cubes',len(cell),'faces',nf)
V=np.concatenate(OV);N=np.concatenate(ON);C=np.concatenate(OC);W=np.concatenate(OW);nf=len(C);V[:,1]-=V[:,1].min()
# the picture: one tile for each colour, a little darker at the rim and lighter inside it, so that every cube shows its edges
key,ix=np.unique((np.round(C/8)*8).clip(0,255).astype('u1'),axis=0,return_inverse=True);ix=ix.ravel();G=int(np.ceil(np.sqrt(len(key))));K=1024//G
e=np.minimum(np.arange(K),np.arange(K)[::-1]);e=np.minimum(e[:,None],e[None])/K;rim=np.interp(e,[0,.11,.15,.2,.26],[.84,.86,1.05,1.04,1])
A=np.zeros((G*G,3));A[:len(key)]=key;pic=np.zeros((1024,1024,3),'u1');pic[:G*K,:G*K]=np.clip(np.kron(A.reshape(G,G,3),np.ones((K,K,1)))*np.tile(rim,(G,G))[...,None],0,255)
q4=np.array([[0,0],[1,0],[1,1],[0,1]])*.84+.08;uv=((np.stack([ix%G,ix//G],1)[:,None]+q4)*K/1024).reshape(-1,2)
Jn=np.argsort(-W,1)[:,:4];Wn=np.take_along_axis(W,Jn,1);Wn/=Wn.sum(1,keepdims=True);Jn[Wn<=0]=0
I=(np.arange(nf)[:,None]*4+np.array([0,1,2,0,2,3])).reshape(-1);buf=bytearray();bvs=[];acs=[]
def add(b):
    while len(buf)%4:buf.append(0)
    bvs.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(b)});buf.extend(b);return len(bvs)-1
def ac(x,ct,ty,**k):acs.append({'bufferView':add(x.astype(CT[ct]).tobytes()),'componentType':ct,'count':len(x),'type':ty,**k});return len(acs)-1
pr['attributes']={'POSITION':ac(V,5126,'VEC3',min=V.astype('f4').min(0).tolist(),max=V.astype('f4').max(0).tolist()),'NORMAL':ac(N,5126,'VEC3'),'TEXCOORD_0':ac(uv,5126,'VEC2'),'JOINTS_0':ac(Jn,5121,'VEC4'),'WEIGHTS_0':ac(Wn,5126,'VEC4')}
pr['indices']=ac(I,5125,'SCALAR');pr['material']=0;sk['inverseBindMatrices']=ac(IB.transpose(0,2,1).reshape(-1,16),5126,'MAT4');f=io.BytesIO();Image.fromarray(pic).save(f,'PNG')
j.update(images=[{'mimeType':'image/png','bufferView':add(f.getvalue())}],samplers=[{}],textures=[{'source':0,'sampler':0}],materials=[{'name':'cubes','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.55}}],accessors=acs,bufferViews=bvs)
while len(buf)%4:buf.append(0)
j['buffers']=[{'byteLength':len(buf)}];js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x4E4942)+bytes(buf));print('triangles',nf*2,'colours',len(key))
