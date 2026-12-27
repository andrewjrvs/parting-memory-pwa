# Frees the skirt of a full, closed, floor-length gown from the legs of a rigged .glb and hangs it on its own bones, Coat_<column>_<row>,
# all the way round. clothRig() in game/models.js swings them like a coat; the note cloth.closed on the first bone tells it that the
# last column is joined to the first.
# -legs is for a skirt with a slit, or a hem that shows the shoes: bare skin, gold shoes and everything below the given height stay on the legs,
# and the surface is cut where the maker joined them to the cloth. -still makes those legs hang with the skirt instead of stepping through it.
# -one leaves out the right leg, behind a slit on the left.
# -lining is for a skirt with an inside of its own: it is drawn in a little, away from the rim, or it shows through the outside.
#   python3 gown.py in.glb out.glb [-top .60] [-narrow .75] [-legs .03] [-still] [-one] [-lining]     (then hair.py, then glbpack.py)
# Made for upright models about 1 unit tall that face +Z, with Mixamo bone names and the arms held out, so that everything below the
# waist except the arms is skirt. -top is the height of the waist; without it, it is taken from the lowest spine bone.
import sys,json,struct,numpy as np
COLS=14;ROWS=6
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
at=j['meshes'][0]['primitives'][0]['attributes'];P=rd(at['POSITION']);J=rd(at['JOINTS_0']).astype(int);W=rd(at['WEIGHTS_0']);W/=W.sum(1,keepdims=True)
TOP=float(sys.argv[sys.argv.index('-top')+1]) if '-top' in sys.argv else jp[ix['Spine'],1]-.005
arm=(W*np.isin(J,[i for i,k in enumerate(names) if any(q in k for q in('Shoulder','Arm','Hand'))])).sum(1)
leg=np.zeros(len(P),bool)
if '-legs' in sys.argv:
    import io;from PIL import Image
    pr=j['meshes'][0]['primitives'][0];im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];bv=j['bufferViews'][im['bufferView']];o=bv.get('byteOffset',0);T=np.asarray(Image.open(io.BytesIO(bytes(B[o:o+bv['byteLength']]))).convert('RGB'))
    F=rd(pr['indices']).reshape(-1,3).astype(int);uv=rd(at['TEXCOORD_0'])[F].mean(1)%1;q=T[(uv[:,1]*(T.shape[0]-1)).astype(int),(uv[:,0]*(T.shape[1]-1)).astype(int)].astype(float)
    y=P[F].mean(1)[:,1];lf=(arm[F].max(1)<.35)&(y<TOP-.03)&(((q[:,0]>q[:,1])&(q[:,1]>q[:,2])&(q[:,0]-q[:,2]>45)&(q[:,1]>.45*q[:,0]))|(P[F][:,:,1].max(1)<float(sys.argv[sys.argv.index('-legs')+1])))
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    _,wl=np.unique(np.round(P*20000).astype(int),axis=0,return_inverse=True);wl=wl.ravel()
    for _ in range(2):   # specks: a face goes with most of the faces round its corners
        s=np.bincount(wl[F].ravel(),np.repeat(np.where(lf,1.,-1.),3));s=s[wl[F]].sum(1);lf=np.where(np.abs(s)>8,s>0,lf)&(y<TOP-.03)
    g=F[lf];n=wl.max()+1;e=wl[g];_,cc=connected_components(coo_matrix((np.ones(2*len(g)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,2]])),(n,n)),directed=False);k=cc[e[:,0]];small=np.bincount(k)[k]<25;w=np.nonzero(lf)[0];lf[w[small]]=False
    if '-one' in sys.argv:   # the slit shows the left leg; of the right one only the foot is kept
        gone=lf&(P[F].mean(1)[:,0]<jp[ix['Hips'],0])&(y>.07);F=F[~gone];lf=lf[~gone];print('faces of the hidden leg left out',gone.sum())
    # corners used by both get a copy of their own on the leg
    both=np.intersect1d(np.unique(F[lf]),np.unique(F[~lf]));new=np.full(len(P),-1);new[both]=len(P)+np.arange(len(both));G=F.copy();G[lf]=np.where(new[F[lf]]>=0,new[F[lf]],F[lf])
    for k in list(at):
        a,dt,nc,off=loc(at[k]);x=np.frombuffer(bytes(B),dt,a['count']*nc,off).reshape(-1,nc);x=np.concatenate([x,x[both]]).tobytes();B.extend(b'\0'*(-len(B)%4));j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(x)});B.extend(x);a.update(bufferView=len(j['bufferViews'])-1,byteOffset=0,count=a['count']+len(both))
    x=G.astype('<u4').tobytes();B.extend(b'\0'*(-len(B)%4));j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(x)});B.extend(x);j['accessors'].append({'bufferView':len(j['bufferViews'])-1,'componentType':5125,'count':G.size,'type':'SCALAR'});pr['indices']=len(j['accessors'])-1
    P,J,W=[np.concatenate([v,v[both]]) for v in(P,J,W)];arm=np.r_[arm,arm[both]];leg=np.zeros(len(P),bool);leg[np.unique(G[lf])]=True;print('faces left on the legs',lf.sum(),'corners split',len(both))
vs=np.nonzero((P[:,1]<TOP+.05)&(arm<.35)&~leg)[0];V=P[vs];c=jp[ix['Hips']]
if '-narrow' in sys.argv:   # draws the skirt in towards the body, fully from a little below the waist
    k=1-(1-float(sys.argv[sys.argv.index('-narrow')+1]))*np.clip((TOP+.02-V[:,1])/.12,0,1);V[:,0]=c[0]+(V[:,0]-c[0])*k;V[:,2]=c[2]+(V[:,2]-c[2])*k
if '-lining' in sys.argv:
    from scipy.spatial import cKDTree
    N=rd(at['NORMAL']);Nv=N[vs];ax=np.c_[V[:,0]-c[0],V[:,2]-c[2]];rr=np.maximum(np.hypot(*ax.T),1e-6);out=(Nv[:,0]*ax[:,0]+Nv[:,2]*ax[:,1])/rr;y=V[:,1]
    F=rd(j['meshes'][0]['primitives'][0]['indices']).reshape(-1,3).astype(int);fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12);m=P[F].mean(1);d=np.c_[m[:,0]-c[0],m[:,2]-c[2]];d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)
    inn=(fn[:,0]*d[:,0]+fn[:,2]*d[:,1]-fn[:,1]*.5<-.05)|(fn[:,1]<-.6);below=(m[:,1]<TOP-.05)&~leg[F].any(1);own=np.zeros(len(P));np.add.at(own,F[inn&below].ravel(),1);oth=np.zeros(len(P));np.add.at(oth,F[~inn&below].ravel(),1)
    _,wl=np.unique(np.round(P*20000).astype(int),axis=0,return_inverse=True);wl=wl.ravel();own=np.bincount(wl,own)[wl];oth=np.bincount(wl,oth)[wl];rim=(own>0)&(oth>0);lin=((own>0)&(oth==0))[vs]
    dr,_=cKDTree(P[rim]).query(V);move=np.where(lin,np.minimum(.45*dr,.022),0);V[:,0]-=ax[:,0]/rr*move;V[:,2]-=ax[:,1]/rr*move;V[:,1]+=np.where(lin&(y<.05),np.minimum(.3*dr,.006),0);print('lining points',lin.sum())
# --- the bones: columns by angle round the body from the back (0), rows from the waist to the hem, on the outside of the cloth
th=np.arctan2(V[:,0]-c[0],-(V[:,2]-c[2]))%(2*np.pi);rad=np.hypot(V[:,0]-c[0],V[:,2]-c[2]);hem=np.percentile(V[:,1],1)
ta=np.arange(COLS)*2*np.pi/COLS;ry=np.linspace(TOP,hem,ROWS);R=np.zeros((COLS,ROWS));turn=lambda a:(a+np.pi)%(2*np.pi)-np.pi
for a in range(COLS):
    for r in range(ROWS):
        m=(np.abs(turn(th-ta[a]))<.3)&(np.abs(V[:,1]-ry[r])<.03);R[a,r]=np.percentile(rad[m],80) if m.sum()>3 else np.nan
for r in range(ROWS):
    bad=np.isnan(R[:,r]);assert not bad.all(),'no cloth at row %d'%r
    R[bad,r]=np.nanmean(R[:,r])
# the closed underside, if the maker made one, is domed up inside the skirt, or it would show below the hem when the skirt swings
Rh=np.interp(th,np.r_[ta,2*np.pi],np.r_[R[:,-1],R[0,-1]]);inside=np.clip(1-rad/(.65*Rh),0,1);dome=hem+.35*inside;low=(inside>0)&(V[:,1]<dome)&('-lining' not in sys.argv);V[low,1]=dome[low]
P[vs]=V;wr(at['POSITION'],P)
C=np.stack([c[0]+np.sin(ta)[:,None]*R,np.repeat(ry[None],COLS,0),c[2]-np.cos(ta)[:,None]*R],-1)
hp=ix['Hips'];HW=np.linalg.inv(IBM[hp]);first=len(names);ibms=[]
for a in range(COLS):
    prev,pw=sk['joints'][hp],HW
    for r in range(ROWS):
        j['nodes'].append({'name':'Coat_%d_%d'%(a,r),'translation':[float(v) for v in (np.linalg.inv(pw)@np.r_[C[a,r],1])[:3]]});k=len(j['nodes'])-1
        if a==0 and r==0:j['nodes'][k]['extras']={'cloth':{'closed':True}}
        j['nodes'][prev].setdefault('children',[]).append(k);pw=HW.copy();pw[:3,3]=C[a,r];ibms.append(np.linalg.inv(pw));sk['joints'].append(k);prev=k
while len(B)%4:B.append(0)
b=np.concatenate([IBM,ibms]).transpose(0,2,1).astype('<f4').tobytes();j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b)
j['accessors'].append({'bufferView':len(j['bufferViews'])-1,'componentType':5126,'count':len(sk['joints']),'type':'MAT4'});sk['inverseBindMatrices']=len(j['accessors'])-1
# --- weights: hips and lowest spine bone at the waist, then the two nearest columns and rows, easing into the maker's weights above it
full=np.zeros((len(P),len(sk['joints'])));np.add.at(full,(np.arange(len(P))[:,None],J),W);old=full[vs].copy();new=np.zeros_like(old);q=np.arange(len(vs))
ca=th/(2*np.pi)*COLS;c0=ca.astype(int)%COLS;ft=ca-np.floor(ca);u=np.clip((TOP-V[:,1])/(TOP-hem)*(ROWS-1),-.5,ROWS-1.5);body=np.clip(.5-u,0,1)
s1=np.clip((V[:,1]-c[1])/max(jp[ix['Spine1'],1]-c[1],1e-6),0,1);new[q,hp]=body*(1-s1);new[q,ix['Spine']]=body*s1
for r in range(ROWS-1):
    h=np.maximum(0,1-np.abs(u-r-.5));np.add.at(new,(q,first+c0*ROWS+r),h*(1-ft));np.add.at(new,(q,first+(c0+1)%COLS*ROWS+r),h*ft)
legs=[i for i,k in enumerate(names) if 'Leg' in k or 'Foot' in k or 'Toe' in k];old[:,hp]+=old[:,legs].sum(1);old[:,legs]=0
t=np.clip((V[:,1]-TOP)/.05,0,1)[:,None];full[vs]=new*(1-t)+old*t
if '-still' in sys.argv:   # each leg hangs in one piece with the cloth in front of it, so that it stays behind the slit
    for side in(-1,1):
        v=np.nonzero(leg&((P[:,0]-c[0])*side>0))[0]
        if not len(v):continue
        a=np.arctan2((P[v,0]-c[0]).mean(),-(P[v,2]-c[2]).mean())%(2*np.pi)/(2*np.pi)*COLS;a0=int(a)%COLS;f=a-np.floor(a);u=np.clip((TOP-P[v,1])/(TOP-hem)*(ROWS-1),.5,ROWS-1.5);full[v]=0
        for r in range(ROWS-1):
            h=np.maximum(0,1-np.abs(u-r-.5));full[v,first+a0*ROWS+r]+=h*(1-f);full[v,first+(a0+1)%COLS*ROWS+r]+=h*f
J2=np.argsort(-full,1)[:,:4];W2=np.take_along_axis(full,J2,1);W2/=W2.sum(1,keepdims=True);J2[W2<=0]=0;wr(at['JOINTS_0'],J2);wr(at['WEIGHTS_0'],W2)
j['buffers'][0]['byteLength']=len(B);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
while len(B)%4:B.append(0)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,20+len(js)+8+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B))
print('skirt points',len(vs),'bones',COLS*ROWS,'waist',round(float(TOP),3),'hem',round(float(hem),3),'widest',round(float(R.max()*2),3))
