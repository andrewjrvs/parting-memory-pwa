# Frees the skirt of a long coat from the arms and legs of a rigged .glb and hangs it on its own bones, Coat_<column>_<row>,
# which clothRig() in game/models.js swings like cloth.
#   python3 coat.py in.glb out.glb       (run unarm.py in.glb out.glb .055 .085 on the model first, then this, then glbpack.py)
# Add -fit jacket for a pale open jacket that ends at the hips, over darker or coloured clothes and with the arms held clear of it,
# or -fit skirt for a skirt open at the front that reaches from the belt to the shins, with the arms held clear of it.
# Add -dark for dark trousers and boots under a pale long coat, when the coat takes parts of them with it.
# Add -tidy when the hem is fused to the trousers or a hand, to cut them apart and drop the loose crumbs.
# Made for upright models about 1 unit tall that face +Z, with Mixamo bone names, a coat open at the front and hands beside it.
# Every point of the surface is counted as body, coat or arm by which sure example of each is nearest along the surface.
# The coat below the waist then follows the hips and the new bones only, and triangles that join a finger to it are dropped.
import sys,json,struct,io,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
FIT=sys.argv[sys.argv.index('-fit')+1] if '-fit' in sys.argv else 'coat';assert FIT in('coat','jacket','skirt')
COLS=9;ROWS={'coat':5,'jacket':4,'skirt':6}[FIT];TOP={'coat':.575,'jacket':.6,'skirt':.545}[FIT];KNEE=.44
JOIN=.5
EASE={'coat':(.61,.05),'jacket':(.63,.05),'skirt':(.56,.03)}[FIT]   # where the maker's weights begin again, and over what height
CT={5121:('u1',1),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
src,dst=sys.argv[1:3];raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=bytearray(raw[20+n+8:])
def loc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];assert not v.get('byteStride') or v['byteStride']==sz*nc
    return a,dt,nc,v.get('byteOffset',0)+a.get('byteOffset',0)
def rd(i):
    a,dt,nc,off=loc(i);x=np.frombuffer(bytes(B),dt,a['count']*nc,off).reshape(-1,nc).astype('f8')
    return x/(255 if dt=='u1' else 65535) if a.get('normalized') else x
def wr(i,x):
    a,dt,nc,off=loc(i);b=(np.round(x*(255 if dt=='u1' else 65535)) if a.get('normalized') else x).astype(dt).tobytes();B[off:off+len(b)]=b
def add(b):
    while len(B)%4:B.append(0)
    j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b);return len(j['bufferViews'])-1
sk=j['skins'][0];names=[j['nodes'][k]['name'].split(':')[-1] for k in sk['joints']];ix={k:i for i,k in enumerate(names)}
IBM=rd(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);jp=np.array([np.linalg.inv(m)[:3,3] for m in IBM])
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1
prim=j['meshes'][0]['primitives'][0];at=prim['attributes'];P=rd(at['POSITION']);J=rd(at['JOINTS_0']).astype(int);W=rd(at['WEIGHTS_0']);W/=W.sum(1,keepdims=True);F=rd(prim['indices']).reshape(-1,3).astype(int)
# --- body, coat or arm
_,weld=np.unique(np.round(P*20000).astype(int),axis=0,return_inverse=True);weld=weld.ravel();nw=weld.max()+1;Q=np.zeros((nw,3));Q[weld]=P
def near(chains):
    d=np.full(nw,9.)
    for ch in chains:
        for a,b in zip(ch,ch[1:]):
            a,b=jp[ix[a]],jp[ix[b]];ab=b-a;t=np.clip(((Q-a)@ab)/(ab@ab),0,1);d=np.minimum(d,np.linalg.norm(Q-(a+t[:,None]*ab),axis=1))
    return d
def texels(points=False):
    # the colour of the texture at each point of the mesh, or averaged over points that share a place
    im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];bv=j['bufferViews'][im['bufferView']];o=bv.get('byteOffset',0);T=np.asarray(Image.open(io.BytesIO(bytes(B[o:o+bv['byteLength']]))).convert('RGB'))
    uv=rd(at['TEXCOORD_0'])%1;px=T[(uv[:,1]*(T.shape[0]-1)).astype(int),(uv[:,0]*(T.shape[1]-1)).astype(int)].astype(float)
    if points:return px
    col=np.zeros((nw,3));np.add.at(col,weld,px);return col/np.bincount(weld)[:,None]
LR=('Left','Right');leg=near([[s+'UpLeg',s+'Leg',s+'Foot',s+'ToeBase'] for s in LR])
hand=near([[s+'Arm',s+'ForeArm',s+'Hand'] for s in LR]+[[s+'Hand']+[s+'Hand'+f+str(i) for i in range(1,5)] for s in LR for f in('Thumb','Index','Middle','Ring','Pinky')])
c=(jp[ix['LeftUpLeg']]+jp[ix['RightUpLeg']])/2;x,y,z=np.abs(Q[:,0]-c[0]),Q[:,1],Q[:,2]-c[2];low=y<KNEE;seed=np.full(nw,-1)
seed[low&(leg<.058)|(y<.2)]=0;seed[~low&(leg<.036)]=0;seed[(y>.45)&(y<.66)&(z>.03)&(x<.045)]=0          # legs, belly
seed[low&(y>.2)&(leg>=.058)]=1;seed[~low&(y<.53)&(z<-.078)]=1;seed[~low&(y<.64)&(z>.066)&(x>.05)]=1     # coat: skirt, back, front edges
seed[(hand<.012)|((hand<.03)&(y>.5))]=2
if '-dark' in sys.argv:   # dark trousers and boots under a pale coat: colour tells them apart where they flare out as far as the coat does
    tex=texels();dark=(tex.max(1)<120)|(tex.min(1)<.6*tex.max(1));seed[(seed==1)&dark]=-1;seed[dark&(y<.5)&(hand>.045)]=0
if FIT=='skirt':
    seed[:]=-1;seed[(leg<.043)&(y<.5)|(y<.13)]=0;seed[(y>.4)&(y<.56)&(z>.03)&(x<.05)]=0;seed[(y>.6)&(hand>.03)]=0
    seed[(y>.14)&(y<.5)&(leg>.068)&(z<.05)&(hand>.06)]=1;seed[(y>.31)&(y<.42)&(leg>.047)&(z<-.012)]=1;seed[(y>=.5)&(y<.555)&(np.hypot(x,z+.0)>.085)&(z<.02)&(hand>.05)]=1;seed[(hand<.03)&(x>.12)]=2
if FIT=='jacket':
    # the coat is the outermost cloth and its lining, which faces inward; what faces outward further in is the clothes under it
    tex=texels();v=tex.max(1);pale=(tex.min(1)>.8*v)&(v>172);hue=(tex.min(1)<.72*v)|(v<100)|((tex[:,2]>tex[:,0]+8)&(v<165))   # denim is a little blue and darker
    t=P[F];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);N=np.zeros((nw,3))
    for q in range(3):np.add.at(N,weld[F[:,q]],fn)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;o=Q-c;o[:,1]=0;r=np.linalg.norm(o,axis=1);out=(N*o).sum(1)/(r+1e-9)
    b=((np.arctan2(o[:,0],o[:,2])+np.pi)/(2*np.pi)*47.99).astype(int)*200+(y*199).astype(int);far=np.zeros(48*200);m=(hand>.045)&(r<.17);np.maximum.at(far,b[m],r[m]);deep=far[b]-r
    seed[:]=-1;seed[(y<.435)|(hue&(out>.3)&(deep>.006)&(y<.7))|((y<.56)&(deep>.012)&(out>.4))|((y<.6)&(z>.03)&(x<.045))|(hue&(y>.56)&(y<.7)&(hand>.045))]=0
    front=(z>.03)&(x<.05);seed[pale&(x<.13)&(deep<.004)&(y>.437)&(y<.68)&~front&(hand>.045)]=1;seed[(out<-.4)&(y>.437)&(y<.54)&~front&(hand>.045)&(r>.06)]=1;seed[(hand<.03)&(x>.12)]=2
f=weld[F];e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);A=coo_matrix((np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1)+1e-6,(e[:,0],e[:,1])),shape=(nw,nw)).tocsr()
D=np.array([dijkstra(A,directed=False,indices=np.nonzero(seed==k)[0],min_only=True) for k in range(3)]);lab=D.argmin(0)
# a finger can be fused to the coat: there, pale and grey means cloth, coloured means skin
px=texels(True);col=np.zeros((nw,3));np.add.at(col,weld,px);cloth=(col.max(1)-col.min(1))<.25*col.max(1)
if FIT=='coat':
    fused=(lab==2)&((hand>.022)|cloth&(hand>.006))&(y<.58)&(x<.15);lab[fused]=np.where(D[0]<D[1],0,1)[fused];lab[(lab==1)&(((y>.4)&(x>.15))|((y>.5)&(x>.13)))]=2
if FIT=='jacket':lab[(lab==1)&(y>.52)&(x>.135)]=2   # a loose sleeve hanging beside it
if FIT=='jacket':
    # thick bare forearms with pale stripes can pass for cloth: what the maker's weights tie mostly to an arm stays with the arm
    armw=np.zeros(nw);np.maximum.at(armw,weld,(W*np.isin(J,[i for i,k in enumerate(names) if any(q in k for q in('ForeArm','Hand'))])).sum(1));lab[(lab==1)&(armw>.5)]=2
if '-seg' in sys.argv:np.save(dst+'.lab.npy',lab[weld])
skirt=lab==1;coat=skirt[weld]&(P[:,1]<(.59 if FIT=='skirt' else .68))
# --- the bones: columns by angle round the body (0 at the back) from one front edge to the other, rows from the waist to the hem
ang=lambda p:np.arctan2(p[:,0]-c[0],-(p[:,2]-c[2]));V=P[coat&(P[:,1]<TOP+.03)];th=ang(V);hem=np.percentile(V[:,1],1.5);lo,hi=np.percentile(th,.5),np.percentile(th,99.5)
ta=np.linspace(lo,hi,COLS);ry=np.linspace(TOP,hem,ROWS);R=np.zeros((COLS,ROWS))
rad=np.hypot(V[:,0]-c[0],V[:,2]-c[2])
for a in range(COLS):
    for r in range(ROWS):
        w=np.exp(-((th-ta[a])/.18)**2-((V[:,1]-ry[r])/.025)**2);R[a,r]=(w*rad).sum()/w.sum()
C=np.stack([c[0]+np.sin(ta)[:,None]*R,np.repeat(ry[None],COLS,0),c[2]-np.cos(ta)[:,None]*R],-1)
hi_=ix['Hips'];HW=np.linalg.inv(IBM[hi_]);first=len(names);ibms=[]
for a in range(COLS):
    prev,pw=sk['joints'][hi_],HW
    for r in range(ROWS):
        j['nodes'].append({'name':'%s_%d_%d'%('Jacket' if FIT=='jacket' else 'Coat',a,r),'translation':[float(v) for v in (np.linalg.inv(pw)@np.r_[C[a,r],1])[:3]]});k=len(j['nodes'])-1
        j['nodes'][prev].setdefault('children',[]).append(k);pw=HW.copy();pw[:3,3]=C[a,r];ibms.append(np.linalg.inv(pw));sk['joints'].append(k);prev=k
v=add(np.concatenate([IBM,ibms]).transpose(0,2,1).astype('<f4').tobytes());j['accessors'].append({'bufferView':v,'componentType':5126,'count':len(sk['joints']),'type':'MAT4'});sk['inverseBindMatrices']=len(j['accessors'])-1
# --- weights: Hips and Spine at the waist, blending into the two nearest columns and rows below it
full=np.zeros((len(P),len(sk['joints'])));np.add.at(full,(np.arange(len(P))[:,None],J),W);old=full.copy()
vs=np.nonzero(coat)[0];ca=np.clip((ang(P[vs])-lo)/(hi-lo)*(COLS-1),0,COLS-1);c0=np.minimum(ca.astype(int),COLS-2);ft=ca-c0
u=np.clip((TOP-P[vs,1])/(TOP-hem)*(ROWS-1),-.5,ROWS-1.5);sp=ix['Spine'];s1=np.clip((P[vs,1]-jp[hi_,1])/(jp[ix['Spine1'],1]-jp[hi_,1]),0,1)
full[vs]=0;body=np.clip(.5-u,0,1);full[vs,hi_]=body*(1-s1);full[vs,sp]=body*s1
for r in range(ROWS-1):
    h=np.maximum(0,1-np.abs(u-r-.5));full[vs,first+c0*ROWS+r]+=h*(1-ft);full[vs,first+(c0+1)*ROWS+r]+=h*ft
if FIT=='jacket':   # the trousers join the lining there, so near the join they ride on the hips instead of the thighs
    legs=[ix[a_+b_] for a_ in LR for b_ in('UpLeg','Leg')];un=np.nonzero((lab[weld]==0)&(P[:,1]>.43)&(P[:,1]<.62))[0];k_=np.clip((P[un,1]-.43)/(JOIN-.43),0,1)
    for l_ in legs:full[un,hi_]+=full[un,l_]*k_;full[un,l_]*=1-k_
# above the waist, ease back into the maker's weights
t=np.clip((P[vs,1]-EASE[0])/EASE[1],0,1)[:,None];full[vs]=full[vs]*(1-t)+old[vs]*t
if FIT=='jacket':vs=np.r_[vs,un]
J2=np.argsort(-full,1)[:,:4];W2=np.take_along_axis(full,J2,1);W2/=W2.sum(1,keepdims=True);J2[W2<=0]=0
# a triangle left between a finger and the coat would stretch across the scene
# nor should stray scraps the model maker left floating by a hand, joined to nothing
_,part=connected_components(A,directed=False);scrap=[k for k in range(part.max()+1) if (lab[part==k]==2).all() and Q[part==k,1].max()<jp[ix['LeftHand'],1] and (part==k).sum()<.25*nw]
fl=lab[weld][F];gone=np.isin(part[weld][F[:,0]],scrap);bad=gone|((fl==1).any(1)&(fl==2).any(1)&(P[F][:,:,1].max(1)<.58)&(FIT=='coat'))
if '-tidy' in sys.argv:   # also cut the skin between the coat's hem and the trousers, and drop the crumbs that the cuts leave loose
    bad|=(fl==1).any(1)&(fl==0).any(1)&(P[F][:,:,1].max(1)<.47)
    g=weld[F[~bad]];_,now=connected_components(coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),shape=(nw,nw)),directed=False)
    size=np.bincount(now[g[:,0]],minlength=now.max()+1);whole=np.bincount(part[weld[F[:,0]]],minlength=part.max()+1)
    crumb=(size[now[weld[F[:,0]]]]<250)&(whole[part[weld[F[:,0]]]]>1000)&~bad;gone|=crumb;bad|=crumb
F=F[~bad]
wr(at['JOINTS_0'],J2);wr(at['WEIGHTS_0'],W2)
# close the hole a finger leaves in the coat with a plain patch the colour of the cloth
old_=rd(prim['indices']).reshape(-1,3).astype(int)[bad&~gone];own={}
for t in F:
    for q,r in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):own[weld[q],weld[r]]=(q,r)
nxt={}
for t in old_:
    for q,r in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
        k=(weld[r],weld[q])
        if lab[k[0]]==1 and lab[k[1]]==1 and k in own:nxt[weld[q]]=(weld[r],q)
new=[];tri=[];pale=np.nonzero((lab[weld]==1)&cloth[weld])[0]
while nxt:
    k=start=next(iter(nxt));loop=[]
    while k in nxt:k2,v=nxt.pop(k);loop.append(v);last=k2;k=k2
    if last!=start:loop.append(int(np.nonzero(weld==last)[0][0]))
    if len(loop)<3:continue
    at0=len(P)+len(new);mid=P[loop].mean(0);tone=pale[np.argsort(np.linalg.norm(P[pale]-mid,axis=1))[:40]];tone=tone[np.argsort(px[tone].sum(1))[30]]
    new+=[(v,tone) for v in loop];tri+=[(at0,at0+i,at0+i+1) for i in range(1,len(loop)-1)]
if tri:
    F=np.concatenate([F,tri]);src_=np.array(new)
    for name,i in list(at.items()):
        ac,dt,nc,off=loc(i);d=np.frombuffer(bytes(B),dt,ac['count']*nc,off).reshape(-1,nc);x_=np.concatenate([d,d[src_[:,1 if name=='TEXCOORD_0' else 0]]]);ac=dict(ac,bufferView=add(x_.tobytes()),count=len(x_));ac.pop('byteOffset',None);j['accessors'].append(ac);at[name]=len(j['accessors'])-1
ct=j['accessors'][prim['indices']]['componentType'];v=add(F.reshape(-1).astype(CT[ct][0]).tobytes());j['accessors'].append({'bufferView':v,'componentType':ct,'count':F.size,'type':'SCALAR'});prim['indices']=len(j['accessors'])-1
j['buffers'][0]['byteLength']=len(B);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
while len(B)%4:B.append(0)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,20+len(js)+8+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B))
print('coat points',int(coat.sum()),'bones',COLS*ROWS,'hem',round(float(hem),3),'angles',np.degrees([lo,hi]).round(),'triangles dropped',int(bad.sum()),'of them scraps',int(gone.sum()),'patch triangles',len(tri))
