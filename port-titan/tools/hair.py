# Frees long hair that hangs down the back of a rigged .glb from the spine, hips and arms, and hangs it on its own bones,
# Hair_<column>_<row>, which clothRig() in game/models.js swings.
#   python3 hair.py in.glb out.glb       (then glbpack.py)
# Made for upright models about 1 unit tall that face +Z, with Mixamo bone names, and hair that differs in colour from the clothes
# on the back. Hair above the shoulders keeps the maker's weights, less any share the arms had.
# Add -mid for a model whose hips are well in front of or behind the middle, as with a train: front and back count from the hips.
# Add -back to take the hair's colour from the lock furthest behind the back, when a tiara or a hat covers the crown.
# Add -clear for hair that hangs behind the back without touching it, may be wider than the shoulders and may reach the knees;
# Add -split for hair over a gown: where the maker joined the hair to the skirt or the back, the surface is cut there, or a bow would pull
# the skirt up with the hair.
# with -clear, -low .60 is the height of the tips, for clothes close to the hair in colour.
import sys,json,struct,io,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
COLS=6;ROWS=6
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
sk=j['skins'][0];names=[j['nodes'][k]['name'].split(':')[-1] for k in sk['joints']];ix={k:i for i,k in enumerate(names)}
IBM=rd(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);jp=np.array([np.linalg.inv(m)[:3,3] for m in IBM])
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1
prim=j['meshes'][0]['primitives'][0];at=prim['attributes'];P=rd(at['POSITION']);J=rd(at['JOINTS_0']).astype(int);W=rd(at['WEIGHTS_0']);W/=W.sum(1,keepdims=True)
if 'neutral_bone' in ix:J[J==ix['neutral_bone']]=ix['Spine2']   # a leftover bone no animation moves
F=rd(prim['indices']).reshape(-1,3).astype(int)
_,weld=np.unique(np.round(P*20000).astype(int),axis=0,return_inverse=True);weld=weld.ravel();nw=weld.max()+1;Q=np.zeros((nw,3));Q[weld]=P
im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];bv=j['bufferViews'][im['bufferView']];o=bv.get('byteOffset',0);T=np.asarray(Image.open(io.BytesIO(bytes(B[o:o+bv['byteLength']]))).convert('RGB'))
uv=rd(at['TEXCOORD_0'])%1;px=T[(uv[:,1]*(T.shape[0]-1)).astype(int),(uv[:,0]*(T.shape[1]-1)).astype(int)].astype(float);col=np.zeros((nw,3));np.add.at(col,weld,px);col/=np.bincount(weld)[:,None]
# --- hair or not: sure examples by colour and place, the rest by which is nearest along the surface
tint=lambda c:c/np.maximum(c.sum(-1,keepdims=True),1);x,y,z=Q[:,0]-jp[ix['Hips'],0],Q[:,1],Q[:,2]
if '-mid' in sys.argv:z=z-jp[ix['Hips'],2]
crown=(y>.93)&(z<jp[ix['Head'],2]-.03-(jp[ix['Hips'],2] if '-mid' in sys.argv else 0));
if '-back' in sys.argv:back=(y>.62)&(y<.85)&(np.abs(x)<.08);crown=back&(z<np.percentile(z[back],20))
tone=np.median(tint(col[crown]),0);like=(np.linalg.norm(tint(col)-tone,axis=1)<.06)&(col.sum(1)>.45*np.median(col[crown].sum(1)))

if np.ptp(tone)>.2:   # strongly coloured hair is known by its hue, however light or dark the lock
    v=tint(col)-1/3;m=np.linalg.norm(v,axis=1);t0=tone-1/3;like|=(v@t0>.93*m*np.linalg.norm(t0))&(m>.07)
seed=np.full(nw,-1);seed[like&(z<-.06)&(np.abs(x)<.13)&(y<.93)&(y>.45)]=1;
if np.ptp(tone)>.2:seed[like&(z<-.022)&(np.abs(x)<.12)&(y<.8)&(y>.5)]=1   # strongly coloured hair can be told from any cloth, so its edges too
print('hair colour',tone.round(2))
seed[~like&(z>-.045)|(z>.03)|(np.abs(x)>.14)|(y<.45)]=0
LOW=float(sys.argv[sys.argv.index('-low')+1]) if '-low' in sys.argv else .15
if '-clear' in sys.argv:seed[:]=-1;seed[like&(z<-.032)&(np.abs(x)<.18)&(y<.85)&(y>LOW)]=1;seed[(z>.0)|(y<LOW)|(~like&(z>-.02))]=0
if '-split' in sys.argv:   # what is plainly the colour of the skirt is cloth, wherever it lies
    lum=col.sum(1,keepdims=True)/765;c3=np.c_[tint(col)*3,lum*.8];skirt=(y<.3);far=lambda m:np.min([np.linalg.norm(c3-np.median(c3[m&g],0),axis=1) for g in(lum[:,0]<=np.median(lum[m]),lum[:,0]>=np.median(lum[m]))],0)
    dh,dc=far(like&(seed==1)),far(skirt);seed[(dc<.6*dh)&(seed!=1)]=0;seed[(dc<.5*dh)]=0
f=weld[F];e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);A=coo_matrix((np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1)+1e-6,(e[:,0],e[:,1])),shape=(nw,nw)).tocsr()
D=np.array([dijkstra(A,directed=False,indices=np.nonzero(seed==k)[0],min_only=True) for k in range(2)]);hair=np.nan_to_num(D[1],posinf=9)<np.nan_to_num(D[0],posinf=9)
if '-split' in sys.argv:   # drop specks, but a loose lock that touches nothing is hair
    h2=hair[e[:,0]]&hair[e[:,1]];_,lab=connected_components(coo_matrix((np.ones(h2.sum()),(e[h2,0],e[h2,1])),shape=(nw,nw)),directed=False);big=np.bincount(lab[hair]);hair&=big[np.minimum(lab,len(big)-1)]>.03*hair.sum()
    _,lab=connected_components(A,directed=False);n_=np.bincount(lab);own=(n_<.1*nw)&(np.bincount(lab,like&(z<.04)&(y>.4)&(np.abs(x)<.19)&(np.bincount(weld,(W*np.isin(J,[i for i,k in enumerate(names) if "Hand" in k])).sum(1))<.3))>.5*n_);hair|=own[lab]
    # a lock the maker hung on an arm or a leg, though it is plainly the hair's colour and lies at the back
    limb=np.zeros(nw);np.maximum.at(limb,weld,(W*np.isin(J,[i for i,k in enumerate(names) if any(q in k for q in('Arm','Hand','Leg'))])).sum(1));hair|=(limb>.3)&(dh<.4*dc)&(z<0)&(np.abs(x)<.18)&(y<jp[ix['LeftArm'],1]-.03)&(y>.4)
if '-seg' in sys.argv:np.save(dst+'.lab.npy',hair[weld].astype(int))
SPLIT='-split' in sys.argv;edge=dijkstra(A,directed=False,indices=np.nonzero(~hair&((y>jp[ix['LeftArm'],1]-.06)|(not SPLIT)))[0],min_only=True);edge=np.minimum(edge,1)
# --- the bones: columns across the back, rows from the shoulders to the tips
TOP=jp[ix['LeftArm'],1]+.005;V=Q[hair&(y<TOP+.03)];tip=np.percentile(V[:,1],.5);lo,hi=np.percentile(V[:,0],2),np.percentile(V[:,0],98);cx=np.linspace(lo,hi,COLS);ry=np.linspace(TOP,tip,ROWS);C=np.zeros((COLS,ROWS,3))
for a in range(COLS):
    for r in range(ROWS):
        d=((V[:,0]-cx[a])/.02)**2+((V[:,1]-ry[r])/.02)**2;w=np.exp(-(d-d.min()));C[a,r]=(cx[a],ry[r],(w*V[:,2]).sum()/w.sum())
up=ix['Spine2'];HW=np.linalg.inv(IBM[up]);first=len(names);ibms=[]
for a in range(COLS):
    prev,pw=sk['joints'][up],HW
    for r in range(ROWS):
        j['nodes'].append({'name':'Hair_%d_%d'%(a,r),'translation':[float(v) for v in (np.linalg.inv(pw)@np.r_[C[a,r],1])[:3]]});k=len(j['nodes'])-1
        j['nodes'][prev].setdefault('children',[]).append(k);pw=HW.copy();pw[:3,3]=C[a,r];ibms.append(np.linalg.inv(pw));sk['joints'].append(k);prev=k
while len(B)%4:B.append(0)
b=np.concatenate([IBM,ibms]).transpose(0,2,1).astype('<f4').tobytes();j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b)
j['accessors'].append({'bufferView':len(j['bufferViews'])-1,'componentType':5126,'count':len(sk['joints']),'type':'MAT4'});sk['inverseBindMatrices']=len(j['accessors'])-1
# --- weights
full=np.zeros((len(P),len(sk['joints'])));np.add.at(full,(np.arange(len(P))[:,None],J),W);vs=np.nonzero(hair[weld]&(P[:,1]<.95))[0];base=full.copy()
keep=[ix[k] for k in('Spine2','Neck','Head')];old=np.zeros((len(vs),full.shape[1]));old[:,keep]=full[vs][:,keep];old[:,up]+=1-old.sum(1)
ca=np.clip((P[vs,0]-lo)/(hi-lo)*(COLS-1),0,COLS-1);c0=np.minimum(ca.astype(int),COLS-2);ft=ca-c0;u=np.clip((TOP-P[vs,1])/(TOP-tip)*(ROWS-1),-.5,ROWS-1.5);new=np.zeros_like(old);q=np.arange(len(vs))
new[:,up]=np.clip(.5-u,0,1)
for r in range(ROWS-1):
    h=np.maximum(0,1-np.abs(u-r-.5));new[q,first+c0*ROWS+r]+=h*(1-ft);new[q,first+(c0+1)*ROWS+r]+=h*ft
# hair that grows into the collar or shoulder stays with it, and loosens with distance from the join and from the shoulder line
s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));t=(s(edge[weld][vs]/.04)*s((TOP+.03-P[vs,1])/.06))[:,None];full[vs]=new*t+old*(1-t)
def put(i,x):   # like wr, for an accessor that has grown
    a,dt,nc,_=loc(i);x=np.round(x*(255 if dt=='u1' else 65535)) if a.get('normalized') and dt[-2]=='u' else x
    while len(B)%4:B.append(0)
    b=x.astype(dt).tobytes();j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b);a['bufferView']=len(j['bufferViews'])-1;a.pop('byteOffset',None);a['count']=len(x)//(nc if x.ndim==1 else 1)
if SPLIT:
    for q in j['materials']:q['doubleSided']=True   # where the maker made no back under the hair, the inside of the gown shows and not the room behind
    # a triangle between hair and cloth stays with the cloth, on copies of its corners, below the shoulders; one that would hang on an arm is left out
    h=hair[weld]&(P[:,1]<.95);m=h[F].any(1)&~h[F].all(1)&(P[F][:,:,1].max(1)<TOP-.05);torn=m&(limb[weld[F]].max(1)>.3);F=F[~torn];m=m[~torn];old_=np.unique(F[m][h[F[m]]]);new_=np.full(len(P),-1);new_[old_]=len(P)+np.arange(len(old_));F[m]=np.where(h[F[m]],new_[F[m]],F[m]);print('cut',int(m.sum()),'triangles')
    for k in list(at):
        if k not in('JOINTS_0','WEIGHTS_0'):x=rd(at[k]);put(at[k],np.r_[x,x[old_]])
    full=np.r_[full,base[old_]];put(prim['indices'],F.reshape(-1,1))
J2=np.argsort(-full,1)[:,:4];W2=np.take_along_axis(full,J2,1);W2/=W2.sum(1,keepdims=True);J2[W2<=0]=0
if SPLIT:put(at['JOINTS_0'],J2);put(at['WEIGHTS_0'],W2)
else:wr(at['JOINTS_0'],J2);wr(at['WEIGHTS_0'],W2)
j['buffers'][0]['byteLength']=len(B);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
while len(B)%4:B.append(0)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,20+len(js)+8+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B))
print('hair points',len(vs),'loose',int((t>.5).sum()),'bones',COLS*ROWS,'shoulder',round(float(TOP),3),'tip',round(float(tip),3),'width',round(float(lo),3),round(float(hi),3))
