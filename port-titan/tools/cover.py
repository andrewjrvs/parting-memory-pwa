# Covers a bare chest with cloth: repaints skin inside an area and draws the cloth across the cleft. Keeps mesh layout, bones and animations.
import sys,os,numpy as np,cv2
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cov import Model
# All lengths are % of body height, measured from the hips' x and just above Spine2. skin: spots (x,y) to read skin colour from.
# top: neckline (height at centre, extra height per |x|^2). rgb: cloth. trim: neckline edge colour. low: lowest height covered.
# poly: outline of the bare area seen from the front. Inside it (less a small margin) everything on the front surface is covered, whatever
# its colour; near its edge only skin is. like: a spot whose cloth colour and shine to copy instead of rgb.
CFG={
'martians/engineer-f':dict(skin=[(0,7),(2,1),(-1,-.5),(8,1),(9,8)],top=(7.2,.09),rgb=(58,60,66),low=-16,tol=30,lim=13.5,back=True,poly=[[(-3.6,8),(4.4,8),(4.4,4),(3.9,0),(3.4,-2),(-3.6,-2),(-4.4,0),(-4.6,3.5)]]),
'saturnians/colonist-f':dict(skin=[(0,5),(1.5,1),(-2,3)],top=(7.4,.05),like=(5,-2.6),trim=(196,150,88),low=-3,tol=26,poly=[[(-2.2,8.5),(2.2,8.5),(4,6),(4.1,2),(2.4,-.5),(0,-2),(-2.4,-.5),(-4.1,2),(-4,6)]]),
'saturnians/engineer-f':dict(skin=[(0,4),(1.5,0),(-2,-1),(0,-11)],top=(4.4,.07),rgb=(176,180,178),low=-16,tol=26,also=[(-3,-5),(2,-6),(3,-5)],poly=[[(-3.8,5.5),(3.8,5.5),(3.5,1),(3.8,-3),(3.6,-5.5),(2.4,-9),(1,-13),(-.7,-13),(-2.1,-9),(-3.6,-5.5),(-3.9,-3),(-3.6,1)]]),
'terrans/colonist-f':dict(skin=[(0,5),(.8,1),(-1,2)],top=(6.6,.1),like=(4,0),low=-4.5,tol=20,trim=(150,124,98),poly=[[(-2.4,7.5),(2.7,7.5),(2.8,5.6),(2,4),(1.6,0),(.4,-2.6),(-.4,-2.6),(-1.8,0),(-2.8,3)]]),
'terrans/engineer-f':dict(skin=[(0,3),(1,0),(-1,-1)],top=(3.6,.1),like=(0,-4),low=-3.2,tol=34,poly=[[(-3.6,5),(3.2,5),(2.8,1),(1.8,-3),(-2,-3),(-2.9,1)]]),
'terrans/scientist-f':dict(skin=[(0,4),(2,3)],top=(4.3,.05),like=(0,-1.8),low=-.4,tol=34,poly=[[(-4.7,6),(3.6,6),(3.9,-.4),(-5.1,-.4)]]),
'venusians/colonist-f':dict(skin=[(0,3),(2,0),(0,-3)],top=(5.4,0),rgb=(62,58,60),low=-16,tol=26,poly=[[(-4.3,6),(4,6),(3.9,1),(3.3,-1.5),(1.8,-4.5),(1.1,-6),(-1.1,-6),(-1.9,-4.5),(-3.7,-1.5),(-4.3,1)],[(-1.3,-7.4),(1,-7.4),(.6,-12),(0,-14),(-.8,-12)]]),
'venusians/scientist-f':dict(skin=[(0,3),(1.5,1),(0,-1)],top=(4.6,.1),like=(0,-6),low=-4.5,tol=30,trim=(176,150,112),poly=[[(-3,6),(2.9,6),(2.9,1),(2.7,-.3),(0,-3.8),(-3.1,-.2)]]),
'holos/scientist-f':dict(skin=[(4,2)],top=(6.2,.0),like=(-2.2,5.5),low=-4,tol=30,lim=8.6,all=True,poly=[[(-8.6,6.4),(8.6,6.4),(8.6,-4),(-8.6,-4)]]),
}
def lab(c):return cv2.cvtColor(np.asarray(c,'f4').reshape(1,-1,3)/255,cv2.COLOR_RGB2LAB)[0]
def texpos(m):
    f='/tmp/tp_'+m.n.replace('/','_')+'.npz'
    if os.path.exists(f):z=np.load(f);return z['T'],z['P'],z['N']
    T,P,N=m.texpos();np.savez(f,T=T,P=P,N=N);return T,P,N
def run(n,out):
    c=CFG[n];m=Model(n);T,P,N=texpos(m);b=m.bones();H=np.ptp(m.P[:,1])
    ox,oy=b['Hips'][0],b['Spine2'][1]+.02*H
    U=lambda p:np.stack([(p[...,0]-ox)/H*100,(p[...,1]-oy)/H*100,p[...,2]/H*100],-1)
    V=U(m.P);X=U(P);ok=T>=0
    # share of each point that moves with arm or head bones
    names=[m.j['nodes'][k]['name'].split(':')[-1] for k in m.j['skins'][0]['joints']]
    def share(keys):
        q=np.array([any(k in nm for k in keys) for nm in names]);return (m.W*q[m.J]).sum(1)
    loose=share(['Hair','Coat','Jacket','HeadTop'])
    tri=lambda s:np.where(ok,s[m.F[np.maximum(T,0)]].mean(-1),0)
    L=cv2.cvtColor(m.base.astype('f4')/255,cv2.COLOR_RGB2LAB)
    front=ok&(N[...,2]>.2)
    def near(spots,tol):
        r=np.zeros(ok.shape,bool)
        for x,y in spots:
            q=front&((X[...,0]-x)**2+(X[...,1]-y)**2<.5)
            z=X[...,2][q]
            if not len(z):continue
            q&=X[...,2]>z.max()-1.2
            ref=np.median(L[q],0);d=L-ref;r|=(np.sqrt((.45*d[...,0])**2+d[...,1]**2+d[...,2]**2)<tol*.5)
        return r
    skin=near(c['skin'],c['tol'])
    ax=np.abs(X[...,0]);topy=c['top'][0]+c['top'][1]*np.minimum(ax,8)**2
    # signed distance (in % of height) to the outline, from a picture of it
    k=20;im=np.zeros((40*k,40*k),'u1')
    for q in c['poly']:cv2.fillPoly(im,[np.array([((x+20)*k,(y+20)*k) for x,y in q],'i4')],1)
    sd=nd.distance_transform_edt(im)/k-nd.distance_transform_edt(1-im)/k
    at=lambda A,p:A[np.clip((p[...,1]+20)*k,0,40*k-1).astype(int),np.clip((p[...,0]+20)*k,0,40*k-1).astype(int)]
    SD=at(sd,X)
    # front surface depth, so layers behind are left alone
    gi=lambda p:(np.clip((p[...,1]+20)*2.5,0,99).astype(int),np.clip((p[...,0]+20)*2.5,0,99).astype(int))
    zf=np.full((100,100),-1e9);np.maximum.at(zf,gi(X[front&(tri(loose)<.3)]),X[...,2][front&(tri(loose)<.3)])
    seen=X[...,2]>zf[gi(X)]-1.5
    area=ok&(X[...,1]>c['low'])&(X[...,1]<topy)&(tri(loose)<.3)
    if c.get('all'):M=area&(ax<c['lim'])&(X[...,2]>np.median(V[:,2]))&(tri(share(['Arm','Hand']))<.45)
    elif c.get('back'):M=area&((skin&(ax<c['lim']))|((SD>.3)&seen&(N[...,2]>-.7)))
    else:M=area&(((SD>.3)&seen&(N[...,2]>-.7))|(skin&(SD>-.45)&(N[...,2]>-.3)&(X[...,2]>zf[gi(X)]-3)))
    if c.get('also'):M|=area&near(c['also'],16)&(SD>-1.6)&(X[...,2]>zf[gi(X)]-3)
    if 'like' in c:
        x,y=c['like'];q=front&((X[...,0]-x)**2+(X[...,1]-y)**2<.5)&seen;rgb=np.median(m.base[q],0);r=m.mr.shape[0]/1024;yy,xx=np.nonzero(q);shine=np.median(m.mr[(yy*r).astype(int),(xx*r).astype(int)],0)
    else:rgb=np.array(c['rgb'],'f4');shine=np.array([255,205,0])
    trim=np.array(c.get('trim',rgb*.78),'f4');print(n,'cloth',rgb,'shine',shine)
    # close specks (jewellery, highlights) and drop crumbs
    M=(cv2.morphologyEx(M.astype('u1'),cv2.MORPH_CLOSE,np.ones((7,7),'u1'))>0)&area
    lb,_n=nd.label(M);sz=np.bincount(lb.ravel());M=(sz[lb]>60)&M
    # whole faces: tiny flakes of mesh (jewellery, fringes) can have less than a pixel of picture each
    C=V[m.F].mean(1);cy=c['top'][0]+c['top'][1]*np.minimum(np.abs(C[:,0]),8)**2
    ft=(at(sd,C)>.3)&(C[:,2]>zf[gi(C)]-1.5)&(C[:,1]<cy-.1)&(C[:,1]>c['low'])&(loose[m.F].mean(1)<.3)
    if not c.get('all'):
        M|=ok&ft[np.maximum(T,0)];t=np.clip((np.concatenate([m.UV[m.F[ft]].reshape(-1,2),m.UV[m.F[ft]].mean(1)])*1024).astype(int),0,1023);small=np.zeros_like(M);small[t[:,1],t[:,0]]=True;M|=cv2.dilate((small&~M).astype('u1'),np.ones((3,3),'u1'))>0
    # cloth colour: light weave and broad soft folds in body space so seams match
    p=X;w=np.sin(p[...,0]*38)*np.sin(p[...,1]*38);fold=np.sin(p[...,0]*.9+np.sin(p[...,1]*.55)*1.3)*np.sin(p[...,1]*.8+p[...,0]*.25)
    sh=1+.03*w+.035*fold;col=np.asarray(rgb,'f4')*sh[...,None]
    e=topy-X[...,1];tr=(e<.55)&(e>-.1);col=np.where(tr[...,None],trim*(1+.05*w[...,None]),col)
    # grow past UV island edges so no skin bleeds in
    grow=(cv2.dilate(M.astype('u1'),np.ones((7,7),'u1'))>0)&~ok
    idx=nd.distance_transform_edt(~M,return_distances=False,return_indices=True)
    col=np.where(M[...,None],col,col[idx[0],idx[1]]);A=(M|grow).astype('f4');a=cv2.GaussianBlur(A,(0,0),.8)[...,None]
    a=np.where(ok[...,None]|(A[...,None]>0),a,0);a=np.where(grow[...,None],1,a)
    m.base=np.clip(m.base*(1-a)+col*a,0,255).astype('u1')
    m.nrm=np.clip(m.nrm*(1-a)+np.array([128,128,255])*a,0,255).astype('u1')
    s=m.mr.shape[0];am=cv2.resize(a[...,0],(s,s),interpolation=cv2.INTER_AREA)[...,None];m.mr=np.clip(m.mr*(1-am)+shine*am,0,255).astype('u1')
    # shape: which vertices are cloth now
    uv=np.clip((m.UV*1024).astype(int),0,1023);D=cv2.dilate(M.astype('u1'),np.ones((3,3),'u1'))>0
    vm=D[uv[:,1],uv[:,0]].astype('f8')
    _,wi=np.unique(np.round(m.P,6),axis=0,return_inverse=True);wi=wi.ravel();nW=wi.max()+1;cnt=np.bincount(wi)
    red=lambda a:np.stack([np.bincount(wi,a[:,k])/cnt for k in range(a.shape[1])],1)
    Q=red(V);K=np.bincount(wi,vm)/cnt;F=wi[m.F];E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]])
    S=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(nW,nW)).tocsr();S.data[:]=1;deg=np.asarray(S.sum(1)).ravel();sm=lambda a:(S@a)/np.maximum(deg,1).reshape(-1,*[1]*(a.ndim-1))
    f=(K>.5).astype('f8')
    for _ in range(3):f=np.minimum(f,sm(f)*1.05)
    f=np.clip(f,0,1)
    # stretched-cloth surface: per height, the outer hull of the chest profile
    nn=np.zeros_like(Q);fn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]])
    for k in range(3):np.add.at(nn,F[:,k],fn)
    nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
    loosew=np.bincount(wi,loose)/cnt;armw=np.bincount(wi,share(['Arm','Hand']))/cnt
    B=(loosew<.2)&(armw<.35)&(np.abs(Q[:,0])<9)&(nn[:,2]>0)&(K>.5)
    gx=np.arange(-9,9.01,.3);gy=np.arange(-17,11,.3);Z=np.full((len(gy),len(gx)),np.nan)
    ix=np.round((Q[B,0]+9)/.3).astype(int);iy=np.round((Q[B,1]+17)/.3).astype(int);g=(iy>=0)&(iy<len(gy))&(ix>=0)&(ix<len(gx))
    ZZ=np.full(Z.shape,-1e9);np.maximum.at(ZZ,(iy[g],ix[g]),Q[B,2][g]);Z=np.where(ZZ>-1e8,ZZ,np.nan)
    HZ=Z.copy()
    for r in range(len(gy)):
        i=np.nonzero(~np.isnan(Z[r]))[0]
        if len(i)<3:continue
        h=[]
        for k in i:
            while len(h)>1 and (h[-1][1]-h[-2][1])*(k-h[-2][0])<=(Z[r,k]-h[-2][1])*(h[-1][0]-h[-2][0]):h.pop()
            h.append((k,Z[r,k]))
        h=np.array(h);HZ[r,i[0]:i[-1]+1]=np.interp(np.arange(i[0],i[-1]+1),h[:,0],h[:,1])
    val=~np.isnan(HZ);num=nd.gaussian_filter(np.where(val,HZ,0),2.2);den=nd.gaussian_filter(val.astype('f8'),2.2);HS=np.where(den>.05,num/np.maximum(den,.05),np.nan)
    hz=nd.map_coordinates(np.where(np.isnan(HS),-99,HS),[(Q[:,1]+17)/.3,(Q[:,0]+9)/.3],order=1,cval=-99)
    lift=np.where((hz>-50)&B,np.clip(hz-Q[:,2],0,3.5),0);R=Q.copy();R[:,2]+=lift*f
    # open edges of the mesh keep their place, or gaps would show where pieces only overlap
    e2=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);ue,uc=np.unique(e2,axis=0,return_counts=True);rim=np.zeros(nW,bool);rim[ue[uc==1].ravel()]=True
    step=np.ones((nW,3));step[rim,:2]=0;step*=(.5*f*(armw<.3))[:,None]
    for _ in range(12):R=R+(sm(R)-R)*step
    R=np.where((R[:,2]<Q[:,2])[:,None]&(f>0)[:,None]&(nn[:,2]>.3)[:,None],np.stack([R[:,0],R[:,1],Q[:,2]*.5+R[:,2]*.5],1),R)
    R+=nn*(.12*f)[:,None]
    mv=np.linalg.norm(R-Q,axis=1);V2=V+(R-Q)[wi]
    P2=m.P+(V2-V)*H/100
    q=R;fn=np.cross(q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]]);n2=np.zeros_like(q)
    for k in range(3):np.add.at(n2,F[:,k],fn)
    n2/=np.maximum(np.linalg.norm(n2,axis=1,keepdims=True),1e-9);g=np.clip(f*2,0,1)[wi][:,None]*((n2[wi]*m.N).sum(1)>.2)[:,None]
    N2=m.N*(1-g)+n2[wi]*g;N2/=np.maximum(np.linalg.norm(N2,axis=1,keepdims=True),1e-9)
    # faces wound backwards draw dark: turn them round
    m.wr(m.at['POSITION'],P2);m.wr(m.at['NORMAL'],np.round(N2*127))
    m.save(out+n+'.gltf.json');print(n,'texels',int(M.sum()),'verts',int((f>0).sum()),'max move %.2f%%'%mv.max(),flush=True)
if __name__=='__main__':
    for n in sys.argv[2:]:run(n,sys.argv[1])
