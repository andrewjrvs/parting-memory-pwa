# Gives a four-legged model its moves. Reads a rigged .glb that faces +X (a Tripo quadruped export after tools/foe_prep.mjs in.glb out.glb 14000 0),
# drops any clips it came with, and writes wait, ready_swing, walk, run, attack_swing, hit and down for the kind of animal.
# usage: beast.py in.glb out.glb dog|mole|rabbit [head yaw [bone:yaw:pitch]]    then tools/turn.py, then tools/glbpack.py
# head yaw straightens a head that was modelled looking aside: degrees to its left, spread over the neck. The clips are written for the turned model,
# so they only look right after turn.py. bone:yaw:pitch turns one more bone for good, such as a horn that grows askew.
#
# A pose says where the body is and where the four feet stand; the legs are bent to reach. Lengths are shares of the shoulder height, angles are degrees.
#   at [forward, up]   pitch nose up   roll onto its right side   yaw to its left   neck, head [pitch, yaw]   tail [pitch, yaw]   ears pitch
#   feet: fl fr hl hr, each [forward, up] from where the foot stands at rest.   loose 0 to 1: how far the feet go with the body and not the floor
import sys,json,struct
import numpy as np
src,dst,kind=sys.argv[1:4];FACE=float(sys.argv[4]) if len(sys.argv)>4 else 0;FIX=sys.argv[5].split(':') if len(sys.argv)>5 else None;FPS=24
raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=bytearray(raw[20+n+8:])
nodes=j['nodes'];up={c:i for i,x in enumerate(nodes) for c in x.get('children',[])}
def qm(a,b):
    x,y,z,w=a;X,Y,Z,W=b;return np.array([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z])
def qi(a):return np.array([-a[0],-a[1],-a[2],a[3]])
def qv(q,v):u=q[:3];return v+2*np.cross(u,np.cross(u,v)+q[3]*v)
def qa(axis,deg):h=np.radians(deg)/2;return np.append(np.array(axis,float)*np.sin(h),np.cos(h))
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);q=np.append(np.cross(a,b),1+a@b);return q/np.linalg.norm(q)
def slerp0(q,t):  # a share of a turn
    q=q if q[3]>=0 else -q;h=np.arccos(min(1,q[3]));s=np.sin(h);return np.array([0,0,0,1.]) if s<1e-7 else np.append(q[:3]/s*np.sin(h*t),np.cos(h*t))
X,Y,Z=np.eye(3)
bones=j['skins'][0]['joints'];BS=set(bones)
T={i:np.array(x.get('translation',[0,0,0]),float) for i,x in enumerate(nodes)};Q={i:np.array(x.get('rotation',[0,0,0,1]),float) for i,x in enumerate(nodes)}
assert all('scale' not in nodes[i] or np.allclose(nodes[i]['scale'],1,atol=1e-3) for i in bones),'scaled bones are not handled'
def world(i):
    p=up.get(i)
    if p is None:return T[i],Q[i]
    P,q=world(p);return P+qv(q,T[i]),qm(q,Q[i])
W0={i:world(i) for i in range(len(nodes))};pos={i:W0[i][0] for i in bones}
kids={i:[c for c in nodes[i].get('children',[]) if c in BS] for i in bones}
root=next(i for i in bones if up.get(i) not in BS)
def path(i):
    o=[i]
    while o[-1]!=root:o.append(up[o[-1]])
    return o[::-1]
acc=j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']];lo,hi=np.array(acc['min']),np.array(acc['max']);tall=hi[1]-lo[1];long=hi[0]-lo[0]
# feet: the ends of the chains that reach the floor, two in front and two behind
ends=[i for i in bones if not kids[i]];low=sorted((i for i in ends if pos[i][1]<lo[1]+.2*tall),key=lambda i:pos[i][1])
near={}
for e in low:
    k=('f' if pos[e][0]>(lo[0]+hi[0])/2 else 'h')+('l' if pos[e][2]<0 else 'r');near.setdefault(k,e)
assert len(near)==4,'found feet '+str(near)
legpath={k:path(e) for k,e in near.items()};stem={k:sum(all(b in legpath[o] for o in(k,q)) for b in legpath[k]) for k,q in(('fl','fr'),('fr','fl'),('hl','hr'),('hr','hl'))}
LEG={}
for k,p in legpath.items():
    c=p[stem[k]:]
    # a collar bone, close to the spine and off to one side, stays with the body
    while k[0]=='f' and len(c)>4:c=c[1:]
    LEG[k]=c
front=legpath['fl'][:stem['fl']];legs={b for k in LEG for b in legpath[k][stem[k]:]}
# head: the chain to the highest or farthest end in front that is not a leg; tail: the chain to the end farthest back
rest=[e for e in ends if not any(b in legs for b in path(e))]
tail=[b for b in path(min(rest,key=lambda i:pos[i][0])) if b not in front and b!=root];spine=[b for b in front if b!=root]
heads=[path(e) for e in rest if any(b in path(e) for b in spine[-1:]) and not any(b in tail for b in path(e))];neck=[b for b in heads[0] if all(b in p for p in heads) and b not in spine and b!=root] if heads else []
hy=pos[neck[-1]][1] if neck else 0
ears=[p[p.index(neck[-1])+1] for p in heads if len(p)>p.index(neck[-1])+1 and pos[p[-1]][1]>hy+.03*tall and pos[p[-1]][0]<pos[neck[-1]][0]+.1*long] if neck else []
name=lambda b:nodes[b]['name']
print(kind,'spine',[name(b) for b in spine],'neck',[name(b) for b in neck],'tail',[name(b) for b in tail],'ears',[name(b) for b in ears]);print('  legs',{k:[name(b) for b in c] for k,c in LEG.items()})
H=pos[LEG['fl'][0]][1]-lo[1];mid=np.array([(pos[LEG['fl'][0]][0]+pos[LEG['hl'][0]][0])/2,H*.92+lo[1],0]);wide=hi[2]-lo[2]
order=path(root)
def walkdown(i,o):
    o.append(i)
    for c in kids[i]:walkdown(c,o)
    return o
order=walkdown(root,[])
BASE=dict(at=[0,0],pitch=0,roll=0,yaw=0,spine=[0,0],neck=[0,0],head=[0,0],tail=[0,0],ears=0,fl=[0,0],fr=[0,0],hl=[0,0],hr=[0,0],loose=0)
KEYS=list(BASE);SIZE={k:np.size(BASE[k]) for k in KEYS}
flat=lambda p:np.concatenate([np.atleast_1d(np.array(dict(BASE,**p)[k],float)) for k in KEYS])
def shape(v):
    o={};i=0
    for k in KEYS:o[k]=v[i:i+SIZE[k]];i+=SIZE[k]
    return o
def solve(p):
    body=qm(qa(Y,p['yaw'][0]),qm(qa(X,p['roll'][0]),qa(Z,p['pitch'][0])));shift=np.array([p['at'][0]*H,p['at'][1]*H,0])
    carry=lambda v:mid+shift+qv(body,v-mid)
    turn={}
    def bend(chain,py,sign=1):
        for b in chain:turn[b]=qm(qa(Y,py[1]/len(chain)),qa(Z,sign*py[0]/len(chain)))
    bend(spine,p['spine']);bend(tail,p['tail'],-1)
    if neck:
        bend(neck[:-1] or neck,p['neck']+np.array([0,FACE*.6]));turn[neck[-1]]=qm(turn.get(neck[-1],np.array([0,0,0,1.])),qm(qa(Y,p['head'][1]+FACE*.4),qa(Z,p['head'][0])))
    if FIX:turn[next(b for b in bones if nodes[b]['name']==FIX[0])]=qm(qa(Y,float(FIX[1])),qa(Z,float(FIX[2])))
    for b in ears:turn[b]=qa(Z,p['ears'][0])
    P,R={},{}
    def fk(i):
        u=up.get(i)
        if i==root:R[i]=qm(body,W0[i][1]);P[i]=carry(pos[i])
        else:P[i]=P[u]+qv(qm(R[u],qi(W0[u][1])),pos[i]-pos[u]);d=turn.get(i);R[i]=qm(qm(R[u],qi(W0[u][1])),qm(d,W0[i][1]) if d is not None else W0[i][1])
    for i in order:fk(i)
    loose=float(np.clip(p['loose'][0],0,1))
    for k,c in LEG.items():
        foot=c[-2] if len(c)>3 else c[-1];chain=c[:c.index(foot)];off=np.array([p[k][0]*H,p[k][1]*H,0])
        to=(pos[foot]+off)*(1-loose)+(carry(pos[foot])+qv(body,off))*loose
        hip=P[c[0]];reach=sum(np.linalg.norm(pos[a]-pos[b]) for a,b in zip(c,c[1:c.index(foot)+1]))*.985;d=to-hip;l=np.linalg.norm(d)
        if l>reach:to=hip+d*reach/l
        # bend the leg to the spot a little at a time, from the way it stands at rest, so the knees keep folding the way they do
        for it in range(24):
            for b in chain[::-1]:
                q=slerp0(between(P[foot]-P[b],to-P[b]),.6);seen=walkdown(b,[])
                for x in seen:P[x]=P[b]+qv(q,P[x]-P[b]);R[x]=qm(q,R[x])
            if np.linalg.norm(P[foot]-to)<.002*H:break
        # the paw keeps its angle to the floor, and lets the toes hang when it is lifted
        lift=max(0,p[k][1]);want=qm(slerp0(body,loose),qm(qa(Z,-min(55,lift*130)),W0[foot][1]));q=qm(want,qi(R[foot]))
        for x in walkdown(foot,[]):P[x]=P[foot]+qv(q,P[x]-P[foot]);R[x]=qm(q,R[x])
    out={}
    for i in order:
        u=up.get(i);pr=R[u] if u in R else (W0[u][1] if u is not None else np.array([0,0,0,1.]));out[i]=qm(qi(pr),R[i])
    pp,pq=W0[up[root]] if root in up else (np.zeros(3),np.array([0,0,0,1.]))
    return out,qv(qi(pq),P[root]-pp)
def sample(length,keys):
    t=np.array([k[0] for k in keys],float);K=np.array([flat(k[1]) for k in keys]);D=(K[1:]-K[:-1])/(t[1:]-t[:-1])[:,None];M=np.zeros_like(K)
    # a loop runs through its ends; a move stops at them. Every number stops where it turns back.
    loop=np.allclose(K[0],K[-1]) and len(keys)>3
    for i in range(len(K)):
        if 0<i<len(K)-1:a,b=D[i-1],D[i]
        elif loop:a,b=D[-1],D[0]
        else:continue
        s=a*b>0;M[i][s]=(2*a[s]*b[s]/(a[s]+b[s]))
    ts=np.linspace(0,length,max(2,round(length*FPS)+1));o=[]
    for x in np.minimum(ts,t[-1]):
        i=min(max(int(np.searchsorted(t,x,side='right'))-1,0),len(t)-2);h=t[i+1]-t[i];u=(x-t[i])/h;o.append(K[i]*(2*u**3-3*u*u+1)+M[i]*h*(u**3-2*u*u+u)+K[i+1]*(3*u*u-2*u**3)+M[i+1]*h*(u**3-u*u))
    return ts,[solve(shape(v)) for v in o]
# a step cycle: each foot is on the floor for the share "down" of the cycle, moving back, then swings forward
def gait(length,phase,stride,lift,down,extra):
    keys=[]
    for i in range(17):
        c=i/16;p=dict(extra(c))
        for k in phase:
            f=(c+phase[k])%1
            if f<down:p[k]=[stride*(.5-f/down),0]
            else:g=(f-down)/(1-down);p[k]=[stride*(-.5+(3*g*g-2*g**3)),lift*np.sin(np.pi*g)]
        keys.append((c*length,p))
    return length,keys
S=lambda c,a=0:np.sin(2*np.pi*(c+a))
side=-(mid[1]-lo[1]-wide*.55)/H  # how far the body drops when it lies on its side
def fall(t1,t2,**kw):return[(0,{}),(t1,dict(at=[-.08,.03],pitch=8,roll=14,head=[14,18],loose=.3)),(t2,dict(at=[-.1,side],roll=84,neck=[-10,0],head=[-14,0],tail=[-14,0],fl=[.1,.12],fr=[-.04,.2],hl=[-.06,.12],hr=[.08,.2],loose=1)),(t2+.12,dict(at=[-.1,side+.05],roll=80,neck=[-8,0],head=[-6,0],tail=[-14,0],fl=[.1,.12],fr=[-.04,.2],hl=[-.06,.12],hr=[.08,.2],loose=1)),(t2+.3,dict(at=[-.1,side],roll=86,neck=[-12,0],head=[-14,0],tail=[-14,0],fl=[.1,.12],fr=[-.04,.2],hl=[-.06,.12],hr=[.08,.2],loose=1))]
def breathe(low,**kw):
    a=dict(at=[0,low],**kw);b=dict(a,at=[0,low-.022],neck=[kw.get('neck',[0,0])[0]-3,0],tail=[kw.get('tail',[0,0])[0],9]);c=dict(a,at=[0,low-.004],tail=[kw.get('tail',[0,0])[0],-9]);return a,b,c
CLIPS={}
if kind=='dog':
    a,b,c=breathe(0);CLIPS['wait']=(2.8,[(0,a),(.7,b),(1.4,c),(2.1,b),(2.8,a)])
    CROUCH=dict(at=[-.05,-.15],pitch=-5,neck=[-20,0],head=[14,0],tail=[14,0],ears=16)
    CLIPS['ready_swing']=(1.4,[(0,CROUCH),(.35,dict(CROUCH,at=[-.03,-.175],head=[10,5])),(.7,dict(CROUCH,at=[-.05,-.16],tail=[14,7])),(1.05,dict(CROUCH,at=[-.06,-.18],head=[10,-5])),(1.4,CROUCH)])
    CLIPS['walk']=gait(.46,dict(fl=0,hr=0,fr=.5,hl=.5),.62,.2,.5,lambda c:dict(at=[0,-.05+.035*S(2*c,.1)],pitch=1.5*S(2*c),neck=[-6,0],head=[4,0],tail=[8,8*S(c)]))
    CLIPS['run']=gait(.42,dict(fl=.08,fr=0,hl=.5,hr=.42),.95,.3,.38,lambda c:dict(at=[0,-.04+.09*S(c,.3)],pitch=8*S(c,.05),spine=[7*S(c,.55),0],neck=[-10-6*S(c,.05),0],head=[6,0],tail=[24+10*S(c),0],ears=22))
    CLIPS['attack_swing']=(.95,[(0,CROUCH),(.09,dict(at=[-.2,-.24],pitch=-3,neck=[-14,0],head=[10,0],tail=[20,0],ears=24)),
        (.25,dict(at=[.52,.16],pitch=17,neck=[10,0],head=[12,-10],tail=[-8,0],ears=24,fl=[.85,.62],fr=[.75,.5],hl=[.12,0],hr=[.02,0])),
        (.34,dict(at=[.66,.02],pitch=4,neck=[-24,0],head=[-20,14],tail=[6,0],ears=24,fl=[.8,.12],fr=[.72,.05],hl=[.2,.05],hr=[.1,.02])),
        (.47,dict(at=[.6,-.1],pitch=-6,neck=[-20,0],head=[0,-22],tail=[14,0],ears=20,fl=[.72,0],fr=[.66,0],hl=[.35,0],hr=[.3,0])),
        (.7,dict(at=[.22,-.08],pitch=-2,neck=[-18,0],head=[8,0],tail=[12,0],fl=[.25,.1],fr=[.3,0],hl=[.2,0],hr=[.05,.1])),(.95,CROUCH)])
    CLIPS['hit']=(.5,[(0,{}),(.09,dict(at=[-.2,-.08],pitch=6,roll=7,neck=[12,16],head=[10,22],tail=[-26,0],ears=26)),(.26,dict(at=[-.12,-.1],pitch=1,roll=2,neck=[-4,8],head=[0,8],tail=[-16,0])),(.5,{})])
    CLIPS['down']=(.95,fall(.16,.5))
elif kind=='mole':
    a,b,c=breathe(0);CLIPS['wait']=(3.2,[(0,a),(.8,dict(b,head=[5,7])),(1.6,c),(2.4,dict(b,head=[5,-7])),(3.2,a)])
    LOW=dict(at=[0,-.08],pitch=3,neck=[6,0],head=[4,0],fl=[.08,0],fr=[-.05,0])
    CLIPS['ready_swing']=(1.8,[(0,LOW),(.45,dict(LOW,at=[0,-.11],head=[8,8],roll=1.5)),(.9,dict(LOW,at=[0,-.085],head=[2,0])),(1.35,dict(LOW,at=[0,-.11],head=[8,-8],roll=-1.5)),(1.8,LOW)])
    CLIPS['walk']=gait(.62,dict(fl=0,hr=.12,fr=.5,hl=.62),.6,.2,.6,lambda c:dict(at=[0,-.05+.03*S(2*c)],roll=4*S(c,.1),yaw=4*S(c),spine=[0,-5*S(c)],head=[3,5*S(c)],tail=[0,-10*S(c)]))
    CLIPS['attack_swing']=(1.15,[(0,LOW),(.18,dict(at=[-.06,.2],pitch=30,yaw=-8,neck=[8,0],head=[6,0],tail=[42,0],fl=[.45,1],fr=[.3,.8],hl=[.04,0],hr=[-.04,0])),
        (.3,dict(at=[.28,.12],pitch=14,yaw=8,neck=[-6,0],head=[0,0],tail=[22,0],fl=[.95,.6],fr=[.7,.55])),(.38,dict(at=[.4,-.18],pitch=-9,yaw=4,neck=[-12,0],head=[4,0],fl=[.8,0],fr=[.62,0],hl=[.08,0],hr=[.02,0])),
        (.6,dict(at=[.36,-.14],pitch=-6,neck=[-8,0],head=[6,0],fl=[.8,0],fr=[.62,0],hl=[.08,0],hr=[.02,0])),(.86,dict(at=[.14,-.08],pitch=1,fl=[.3,.14],fr=[.3,0])),(1.15,LOW)])
    CLIPS['hit']=(.5,[(0,{}),(.1,dict(at=[-.1,-.07],pitch=4,roll=4,neck=[8,10],head=[8,16])),(.28,dict(at=[-.06,-.07],roll=1,head=[0,6])),(.5,{})])
    CLIPS['down']=(1.1,fall(.2,.62))
else:
    a,b,c=breathe(0);CLIPS['wait']=(2.2,[(0,a),(.55,dict(b,ears=8)),(1.1,c),(1.65,dict(b,ears=-6)),(2.2,a)])
    POINT=dict(at=[-.06,-.14],pitch=-6,neck=[-12,0],head=[-8,0],ears=26)
    CLIPS['ready_swing']=(1,[(0,POINT),(.25,dict(POINT,at=[-.03,-.17],head=[-13,4])),(.5,dict(POINT,at=[-.06,-.15])),(.75,dict(POINT,at=[-.03,-.17],head=[-13,-4])),(1,POINT)])
    def hop(length,stride,high):
        # both hind feet push off, the front feet land, and the hind feet swing past them
        return length,[(0,dict(at=[0,-.16],pitch=2,ears=8,fl=[.05,0],fr=[-.03,0],hl=[.3,0],hr=[.3,0])),(.2*length,dict(at=[0,.1],pitch=16,ears=20,fl=[.3,.3],fr=[.24,.26],hl=[-.35,0],hr=[-.35,0])),
            (.45*length,dict(at=[0,high],pitch=3,ears=30,fl=[.5,high+.16],fr=[.44,high+.12],hl=[-.45,high+.2],hr=[-.45,high+.2])),(.72*length,dict(at=[0,.05],pitch=-13,ears=14,fl=[.3,0],fr=[.22,0],hl=[0,.36],hr=[0,.36])),(length,dict(at=[0,-.16],pitch=2,ears=8,fl=[.05,0],fr=[-.03,0],hl=[.3,0],hr=[.3,0]))]
    CLIPS['walk']=hop(.44,.8,.34);CLIPS['run']=hop(.38,1,.42)
    CLIPS['attack_swing']=(.9,[(0,POINT),(.09,dict(at=[-.2,-.26],pitch=-4,neck=[-10,0],head=[-12,0],ears=34,hl=[.05,0],hr=[.05,0])),
        (.25,dict(at=[.85,.24],pitch=2,neck=[-16,0],head=[-24,0],ears=40,fl=[.75,.42],fr=[.65,.36],hl=[.3,.3],hr=[.24,.3])),(.33,dict(at=[1,.2],pitch=16,neck=[4,0],head=[10,0],ears=36,fl=[1.05,.4],fr=[.95,.34],hl=[.7,.22],hr=[.62,.22])),
        (.48,dict(at=[.7,-.14],pitch=-4,neck=[-4,0],ears=16,fl=[.75,0],fr=[.68,0],hl=[.7,0],hr=[.64,0])),(.68,dict(at=[.3,.1],pitch=4,ears=20,fl=[.25,.22],fr=[.2,.2],hl=[.4,.18],hr=[.34,.18])),(.9,POINT)])
    CLIPS['hit']=(.45,[(0,{}),(.08,dict(at=[-.25,.06],pitch=12,roll=8,neck=[8,12],head=[8,18],ears=34,fl=[-.05,.16],fr=[-.05,.12],hl=[-.15,0],hr=[-.15,0])),(.24,dict(at=[-.12,-.12],pitch=-2,head=[0,6],ears=18)),(.45,{})])
    CLIPS['down']=(.8,fall(.14,.42))
j['animations']=[];FRONT=qa(Y,-90)  # the turn that turn.py gives the top bone
def put(arr,typ,mm=False):
    while len(B)%4:B.append(0)
    a=np.asarray(arr,'<f4');j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':a.nbytes});B.extend(a.tobytes());o={'bufferView':len(j['bufferViews'])-1,'componentType':5126,'count':len(a),'type':typ}
    if mm:o['min']=[float(a.min())];o['max']=[float(a.max())]
    j['accessors'].append(o);return len(j['accessors'])-1
for nm,(length,keys) in CLIPS.items():
    ts,fr=sample(length,keys);an={'name':nm,'channels':[],'samplers':[]};ti=put(ts,'SCALAR',True)
    def track(node,p,arr,typ):an['samplers'].append({'input':ti,'output':put(arr,typ),'interpolation':'LINEAR'});an['channels'].append({'sampler':len(an['samplers'])-1,'target':{'node':node,'path':p}})
    track(root,'translation',[qv(FRONT,f[1]) for f in fr],'VEC3')
    for b in order:
        q=np.array([qm(FRONT,f[0][b]) if b==root else f[0][b] for f in fr])
        for i in range(1,len(q)):
            if q[i]@q[i-1]<0:q[i]=-q[i]
        track(b,'rotation',q,'VEC4')
    j['animations'].append(an)
# plain bone names: the loader strips colons, and none of these may look like a person's bones
for k,b in enumerate(order):nodes[b]['name']='Root' if b==root else 'b%02d_%s'%(k,'leg' if b in legs else 'tail' if b in tail else 'back')
j['buffers']=[{'byteLength':len(B)}];h=json.dumps(j).encode();h+=b' '*(-len(h)%4);B+=b'\0'*(-len(B)%4)
open(dst,'wb').write(b'glTF'+struct.pack('<II',2,28+len(h)+len(B))+struct.pack('<I',len(h))+b'JSON'+h+struct.pack('<I',len(B))+b'BIN\0'+bytes(B))
