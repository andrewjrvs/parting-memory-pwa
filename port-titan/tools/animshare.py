# Moves the animations out of the character models into one shared file.
#   python3 animshare.py <game folder> [<output folder>]
# Every character's clips are the same motions fitted to its own skeleton: for each bone, one character's rotation
# is another's times a fixed turn on each side (q = L * shared * R, with L and R fixed for a bone within a clip).
# So packs/anims/shared.json keeps each motion once, and each model keeps, in extras.portTitanAnim, its L and R,
# its bone offsets, its own hip movement, and any track the shared motion does not reproduce to within TOL degrees
# (a few leg tracks, where the model maker adjusts the stride to the leg length).
# To add a character: put its converted model, clips and all, in its pack and run this again. Models that are
# already done are left alone, motions already in shared.json are reused, and new ones are added to it.
# Then raise that pack.json's revision, and ANIM_REV in game/models.js if shared.json changed.
import json,sys,os,re,glob,base64
import numpy as np
TOL=.05;TOL_POS=1e-4
CT={5126:np.float32,5122:np.int16,5123:np.uint16,5120:np.int8,5121:np.uint8,5125:np.uint32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def mul(a,b):
    a,b=np.broadcast_arrays(a,b);ax,ay,az,aw=np.moveaxis(a,-1,0);bx,by,bz,bw=np.moveaxis(b,-1,0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
conj=lambda q:q*np.array([-1,-1,-1,1.])
def angle(x,y):
    d=mul(conj(x),y);return np.degrees(2*np.arctan2(np.linalg.norm(d[...,:3],axis=-1),np.abs(d[...,3])))
unit=lambda q:q/np.linalg.norm(q,axis=-1,keepdims=True)
def mean(q):return np.linalg.eigh(q.T@q)[1][:,-1]
def fit(pairs):
    # L and R with B = L * A * R over every (A,B) pair of clips: L from how the turns within a clip line up, then refined
    X=np.zeros((3,3));vec=lambda q:q[:,:3]*np.where(q[:,3:]<0,-1,1)
    for a,b in pairs:
        for r in(0,len(a)//2):X+=vec(mul(a,conj(a[r]))).T@vec(mul(b,conj(b[r])))
    U,S,Vt=np.linalg.svd(X);d=1. if np.linalg.det(Vt.T@U.T)>0 else -1.;M=Vt.T@np.diag([1,1,d])@U.T
    K=np.array([[M[0,0]-M[1,1]-M[2,2],M[0,1]+M[1,0],M[0,2]+M[2,0],M[2,1]-M[1,2]],[0,M[1,1]-M[0,0]-M[2,2],M[1,2]+M[2,1],M[0,2]-M[2,0]],[0,0,M[2,2]-M[0,0]-M[1,1],M[1,0]-M[0,1]],[0,0,0,np.trace(M)]])
    L=np.linalg.eigh(K+np.triu(K,1).T)[1][:,-1];A=np.concatenate([p[0] for p in pairs]);B=np.concatenate([p[1] for p in pairs])
    for _ in range(8):R=mean(mul(conj(mul(L,A)),B));L=mean(mul(B,conj(mul(A,R))))
    return L,R
key=lambda n:re.sub(r'\.\d+$','',n)
class Model:
    def __init__(s,f):
        s.f=f;s.g=g=json.load(open(f));s.anims=[]
        if not g.get('animations'):return
        s.buf=base64.b64decode(g['buffers'][0]['uri'].split(',',1)[1]);N=g['nodes'];rd={}
        def acc(i):
            if i not in rd:
                a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];rd[i]=np.frombuffer(s.buf,CT[a['componentType']],a['count']*NC[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1).astype(float)
            return rd[i]
        for an in g['animations']:
            T={}
            for c in an['channels']:
                sm=an['samplers'][c['sampler']];T[N[c['target']['node']]['name'],c['target']['path']]=(acc(sm['input'])[:,0],acc(sm['output']))
            t=max((v[0] for v in T.values()),key=len);K=len(t);R={};P={};S={}
            for(b,p),(ti,v)in T.items():
                if len(ti)not in(2,K):raise SystemExit('uneven keys in '+f)
                if len(ti)==2 and K>2:
                    if np.abs(v[0]-v[1]).max()>2e-3:raise SystemExit('a stepped track really moves: %s %s %s'%(f,an['name'],b))
                    v=v[:1]
                {'rotation':R,'translation':P,'scale':S}[p][b]=unit(v) if p=='rotation' else v
            s.anims.append(dict(name=an['name'],t=t,K=K,R=R,P=P,S=S))
def strip(g,buf):
    # drop the animations and rebuild the buffer from what the mesh and skin still use
    g=json.loads(json.dumps(g));del g['animations'];use=[]
    ref=lambda i:use.index(i) if i in use else(use.append(i) or len(use)-1)
    for m in g['meshes']:
        for p in m['primitives']:
            p['attributes']={k:ref(i) for k,i in p['attributes'].items()}
            if 'indices' in p:p['indices']=ref(p['indices'])
            if p.get('targets'):p['targets']=[{k:ref(i) for k,i in t.items()} for t in p['targets']]
    for s in g.get('skins',[]):
        if 'inverseBindMatrices' in s:s['inverseBindMatrices']=ref(s['inverseBindMatrices'])
    out=bytearray();acc=[];bvs=[];vm={}
    def view(i):
        if i not in vm:
            v=dict(g['bufferViews'][i]);o=v.get('byteOffset',0)
            while len(out)%4:out.append(0)
            v['byteOffset']=len(out);out.extend(buf[o:o+v['byteLength']]);bvs.append(v);vm[i]=len(bvs)-1
        return vm[i]
    for i in use:a=dict(g['accessors'][i]);a['bufferView']=view(a['bufferView']);acc.append(a)
    for im in g.get('images',[]):
        if 'bufferView' in im:im['bufferView']=view(im['bufferView'])
    g['accessors']=acc;g['bufferViews']=bvs;g['buffers']=[{'byteLength':len(out),'uri':'data:application/octet-stream;base64,'+base64.b64encode(out).decode()}]
    return g
class Bin:
    def __init__(s):s.b=bytearray()
    def add(s,a):
        while len(s.b)%4:s.b.append(0)
        o=len(s.b);s.b.extend(a.tobytes());return o
    def b64(s):return base64.b64encode(s.b).decode()
f32=lambda a:np.asarray(a,'<f4')
i16=lambda q:np.round(unit(q)*32767).astype('<i2')
def main(root,out):
    files=sorted(glob.glob(root+'/packs/*/*-[mf].gltf.json'));M=[m for m in map(Model,files) if m.anims]
    if not M:raise SystemExit('No model here holds its own animations; nothing to do.')
    bones=list(M[0].anims[0]['R']);full=lambda v,K:v if len(v)==K else np.repeat(v[:1],K,0);still=lambda q:len(q)<2 or angle(q,q[:1]).max()<.002
    src={}  # each motion is kept as the first character that has it holds it
    if os.path.exists(root+'/packs/anims/shared.json'):
        j=json.load(open(root+'/packs/anims/shared.json'));old=base64.b64decode(j['bin']);bones=j['bones']
        for k,e in j['clips'].items():
            K=e['keys'];src[k]={'raw':{b:old[o:o+K*8] for b,o in zip(bones,e['rot']) if o>=0},'K':K,'t':np.frombuffer(old,'<f4',K,e['times']).astype(float),'R':{b:unit(np.frombuffer(old,'<i2',K*4,o).reshape(-1,4).astype(float)) if o>=0 else np.array([[0,0,0,1.]]) for b,o in zip(bones,e['rot'])}}
    for m in M:
        for a in m.anims:src.setdefault(key(a['name']),a)
    B=Bin();idx={};Q={}
    for k,a in sorted(src.items()):
        e={'keys':a['K'],'times':B.add(f32(a['t']-a['t'][0])),'rot':[]};Q[k]={}
        for b in bones:
            q=a['R'][b]
            if b not in a['raw'] if 'raw' in a else still(q):e['rot'].append(-1);continue
            iq=np.frombuffer(a['raw'][b],'<i2').reshape(-1,4) if 'raw' in a else i16(q);e['rot'].append(B.add(iq));Q[k][b]=unit(iq.astype(float))
        idx[k]=e
    os.makedirs(out+'/packs/anims',exist_ok=True)
    json.dump({'format':'port-titan-animations','version':1,'bones':bones,'clips':idx,'bin':B.b64()},open(out+'/packs/anims/shared.json','w'),separators=(',',':'))
    before=after=0;own=[];worst=0;moved=[]
    for m in M:
        b2=Bin();D={'version':1};base={}
        for p,n in(('P','pos'),('S','scale')):
            base[p]=np.array([np.median([a[p][b][0] for a in m.anims],axis=0) for b in bones]);D[n]=b2.add(f32(base[p]))
        tol={'P':TOL_POS*max(1,np.abs(base['P']).max()),'S':1e-3};D['clips']=[]
        for a in m.anims:
            k=key(a['name']);K=a['K'];t=src[k]['t']-src[k]['t'][0]
            if len(t)!=K or np.abs(t-(a['t']-a['t'][0])).max()>1e-4:raise SystemExit('timing differs: '+m.f+' '+k)
            # rot, one per bone: [0, at] held still, [1, at] the shared track turned by L and R, [2, at] the model's own track
            c={'name':a['name'],'clip':k,'start':round(float(a['t'][0]),7),'rot':[],'move':[]}
            for i,b in enumerate(bones):
                q=a['R'][b];s=Q[k].get(b)
                if still(q):c['rot'].append([0,b2.add(i16(q[:1]))])
                else:
                    err=999
                    if s is not None:
                        LR=unit(i16(np.array(fit([(s,q)]))).astype(float));err=angle(mul(mul(LR[0],s),LR[1]),q).max()
                    if err<=TOL:c['rot'].append([1,b2.add(i16(LR))]);worst=max(worst,err)
                    else:c['rot'].append([2,b2.add(i16(q))]);own.append((b[10:],k,float(err)))
                for p,n in(('P','pos'),('S','scale')):
                    v=a[p][b]
                    if np.abs(v-base[p][i]).max()>tol[p]:c['move'].append([i,n,len(v),b2.add(f32(v))]);moved.append((b[10:],n,len(v)>1))
            D['clips'].append(c)
        D['bin']=b2.b64();g=strip(m.g,m.buf);g.setdefault('extras',{})['portTitanAnim']=D
        d=out+'/packs/'+m.f.split('/packs/')[1];os.makedirs(os.path.dirname(d),exist_ok=True);x=os.path.getsize(m.f);json.dump(g,open(d,'w'),separators=(',',':'))
        y=os.path.getsize(d);before+=x;after+=y;print('%-36s %5d KB -> %5d KB  (animation part %d KB)'%(m.f.split('/packs/')[1],x/1024,y/1024,len(json.dumps(D))/1024))
    s=os.path.getsize(out+'/packs/anims/shared.json');print('shared.json %d KB, %d motions from %d clips'%(s/1024,len(src),sum(len(m.anims) for m in M)));print('total %.1f MB -> %.1f MB'%(before/1e6,(after+s)/1e6));print('worst shared rotation error %.3f deg; own rotation tracks %d'%(worst,len(own)))
    if '-v' in sys.argv:
        import collections;print(collections.Counter(o[0] for o in own),max(o[2] for o in own if o[2]<900));print(collections.Counter(moved))
if __name__=='__main__':A=[a for a in sys.argv[1:] if a!='-v'];main(A[0].rstrip('/'),(A[1] if len(A)>1 else A[0]).rstrip('/'))
