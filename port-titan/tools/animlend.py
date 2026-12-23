# Makes packs/anims/lend.json, which lets a character uploaded without animations borrow the game's.
#   python3 animlend.py <game folder>        (run it after animshare.py, whenever shared.json changes)
# shared.json holds each motion as local bone turns on one particular skeleton. To move a motion to a stranger's skeleton
# the game needs each bone's turn away from its rest pose, seen in the model's own space. For a bone with turn q that is
# parent's turn * A * q * B, so this file keeps A and B per bone and clip, the hip movement, and the rest pose they belong to.
import json,sys,os,glob,base64
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from animshare import mul,conj,unit,Bin,f32,i16
def rot(q,v):return mul(mul(q,np.append(v,0.)),conj(q))[:3]
def rest(g,bones):
    N=g['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};memo={}
    def world(i):
        if i not in memo:
            n=N[i];q=unit(np.array(n.get('rotation',[0,0,0,1.]),float));t=np.array(n.get('translation',[0,0,0.]),float);s=np.array(n.get('scale',[1,1,1.]),float)
            if i in par:Q,T,S=world(par[i]);memo[i]=(unit(mul(Q,q)),T+rot(Q,S*t),S*s)
            else:memo[i]=(q,t,s)
        return memo[i]
    at={n.get('name'):i for i,n in enumerate(N)}
    return [world(at[b]) for b in bones],[world(par[at[b]]) for b in bones]
def main(root):
    S=json.load(open(root+'/packs/anims/shared.json'));bones=S['bones'];best={}
    for f in sorted(glob.glob(root+'/packs/*/*-[mf].gltf.json')):
        g=json.load(open(f));D=g.get('extras',{}).get('portTitanAnim')
        if not D:continue
        for c in D['clips']:
            own=sum(k==2 for k,_ in c['rot'])
            if c['clip'] not in best or own<best[c['clip']][0]:best[c['clip']]=(own,f,g,D,c)
    B=Bin();poses=[];names=[];clips={}
    for k,(own,f,g,D,c) in sorted(best.items()):
        if own:raise SystemExit('No model holds %s wholly as the shared motion.'%k)
        buf=base64.b64decode(D['bin']);W,P=rest(g,bones)
        if f not in names:names.append(f);poses.append(B.add(f32([w[1] for w in W])))
        q=lambda at,n:unit(np.frombuffer(buf,'<i2',n*4,at).reshape(-1,4).astype(float));A=[];R=[]
        for i,(kind,at) in enumerate(c['rot']):
            back=conj(W[i][0])
            if kind==0:A.append(unit(mul(P[i][0],mul(q(at,1)[0],back))));R.append(np.array([0,0,0,1.]))
            else:L,Rr=q(at,2);A.append(unit(mul(P[i][0],L)));R.append(unit(mul(Rr,back)))
        hip=np.frombuffer(D and buf,'<f4',3,D['pos']).astype(float).reshape(1,3)
        for i,prop,n,at in c['move']:
            if i==0 and prop=='pos':hip=np.frombuffer(buf,'<f4',n*3,at).reshape(-1,3).astype(float)
        Q,T,s=P[0];hip=np.array([T+rot(Q,s*h) for h in hip])-W[0][1]
        clips[k]={'pose':names.index(f),'fixed':[i for i,r in enumerate(c['rot']) if r[0]==0],'a':B.add(i16(np.array(A))),'b':B.add(i16(np.array(R))),'hip':B.add(f32(hip)),'hips':len(hip)}
        print('%-30s from %s'%(k,os.path.relpath(f,root)))
    out=root+'/packs/anims/lend.json';json.dump({'format':'port-titan-lend','version':1,'poses':poses,'clips':clips,'bin':B.b64()},open(out,'w'),separators=(',',':'));print('lend.json %d KB'%(os.path.getsize(out)/1024))
if __name__=='__main__':main(sys.argv[1].rstrip('/'))
