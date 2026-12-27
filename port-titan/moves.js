// Port Titan story animations: poses written as plain numbers, fitted to whatever skeleton a character has.
// Used by index.html (the game), editor.html and tools/animcheck. Needs three.js only when clips are built.
//
// They live in story.json, next to "characters", and need no files of their own:
//   "poses":      [{"id": "tree", "name": "Tree", "pelvis": [0, 0, 0], "ll": [[0, -1, 0], [0, -1, 0]], ...}]
//   "animations": [{"id": "tree-flow", "name": "Tree, both sides", "loop": true, "keys": [[0, "mountain", 1], [3, "tree", 6], [12, "mountain"]]}]
// A key is [seconds, a pose's id or a pose written in place, seconds it is held]. The body runs smoothly through the keys and rests where it is held.
// An animation that loops should end in the pose it began with. "breath" is how much the chest rises, 1 for one that loops and 0 for one that does not.
// "rate" is how many frames a second are worked out while the body moves: 15, or 30 for one that does not loop.
//
// A pose is seen from the character: x is to their left, y up, z the way they face. Angles are in degrees. Everything in it can be left out:
//   "like": id        starts from another pose, and changes only what is named here. "flip": true swaps left and right, after everything else
//   "pelvis": [lean forward, tilt to the left, turn to the left]   [90, 0, 0] is face down, [-90, 0, 0] on the back, [180, 0, 0] upside down
//   "spine": [bend forward, bend to the left, turn to the left]    of the chest, from the pelvis. "head" is the same, from the chest
//   "ll", "rl", "la", "ra"   left leg, right leg, left arm, right arm, as two directions and, for a straight limb, the way the knee or elbow points:
//                     [[0, -1, 0], [0, -1, 0]] hangs down. Or a place to reach for: {"to": [x, y, z], "of": "floor", "pole": [the way the knee or elbow points]}.
//                     "of" is floor, pelvis, chest or head, which turn with the body, or a joint: lk rk (knees) lf rf (ankles) lh rh (wrists) ls rs (shoulders).
//                     Legs are measured in the height of the hips when standing, arms in arm lengths. For "floor", y is the height of the ankle above where it stands.
//   "lf", "rf"        feet. A number is flat on the ground, turned that far to the left. [turn, heel] raises the heel that many degrees, on the ball of the foot.
//                     "point", "flex", or [the way the toes point, the way the sole faces]. Left out, the foot stays square to the shin
//   "lh", "rh"        hands: [the way the fingers point, the way the palm faces]. null for the fingers keeps them in line with the arm. "flat" is flat on the ground
//   "level": ["hands", "feet"]   turns the whole body until both touch the ground, whatever its proportions. The parts are in PARTS; an l or r in front is one side.
//                     Hands and feet that are flat on the ground stay flat. "still": ["ll", "rl"] does the same for a shin or forearm that lies on it
//   "hips": [x, y, z] where the hips are, for a pose on two feet with "floor" legs. y is 1 when standing
//   "down": "seat"    this part stays on the ground, and a leg or arm that would go through it bends up instead of lifting the body.
//                     ["seat", "head"] leans the pelvis until the second part is down as well
//   "up": .3          how high the lowest part of the body is above the ground, as a share of the height of the hips. Without it the body rests on the ground
//   "at": [x, z]      where the middle of the body is, from the middle of the spot. "on": "feet" (or another part) puts that part there instead
window.PT_MOVES=(()=>{
'use strict';
const LIMITS={poses:300,animations:200,keys:200,seconds:600},ID=/^[a-z0-9-]{1,40}$/i,BAD=['constructor','prototype'];
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=(v,d,lo=-1e4,hi=1e4)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
const three=(v,d)=>Array.isArray(v)?[num(v[0],0),num(v[1],0),num(v[2],0)]:d;
const FIELDS=['like','flip','pelvis','spine','head','ll','rl','la','ra','lf','rf','lh','rh','level','still','down','hips','up','at','on'];
const PARTS={feet:['foot','toebase'],hands:['hand'],knees:['leg'],elbows:['forearm'],seat:['hips','upleg'],back:['spine','spine1','spine2','shoulder'],head:['head','neck']};

/* ---------- reading ---------- */
const readPose=p=>{const o={};for(const k of FIELDS)if(p[k]!=null)o[k]=p[k];return o;};
const readPoses=raw=>{const seen=new Set();return(Array.isArray(raw)?raw:[]).filter(p=>obj(p)&&typeof p.id==='string'&&ID.test(p.id)&&!BAD.includes(p.id)&&!seen.has(p.id)&&seen.add(p.id)).slice(0,LIMITS.poses).map(p=>({id:p.id,name:String(p.name||p.id).slice(0,80),...readPose(p)}));};
function readAnims(raw){
  const seen=new Set();return(Array.isArray(raw)?raw:[]).filter(a=>obj(a)&&typeof a.id==='string'&&ID.test(a.id)&&!BAD.includes(a.id)&&!seen.has(a.id)&&seen.add(a.id)).slice(0,LIMITS.animations).map(a=>{
    let end=-1;const keys=[];for(const k of Array.isArray(a.keys)?a.keys:[]){if(!Array.isArray(k)||!(typeof k[1]==='string'||obj(k[1])))continue;
      const t=Math.max(num(k[0],0,0,LIMITS.seconds),keys.length?end+.01:0),hold=num(k[2],0,0,LIMITS.seconds);if(t+hold>LIMITS.seconds||keys.length>=LIMITS.keys)break;keys.push(hold?[t,obj(k[1])?readPose(k[1]):k[1],hold]:[t,obj(k[1])?readPose(k[1]):k[1]]);end=t+hold;}
    const o={id:a.id,name:String(a.name||a.id).slice(0,80),loop:!!a.loop,keys};if(a.breath!=null)o.breath=num(a.breath,1,0,4);if(a.rate!=null)o.rate=num(a.rate,15,5,60);return o;}).filter(a=>a.keys.length);
}
// What is wrong with a story's poses and animations. named: a list of [where, animation id] for everything in the story that asks for one.
function problems(st,named){
  const out=[],P=new Set((st.poses||[]).map(p=>p.id)),A=new Set((st.animations||[]).map(a=>a.id));
  const like=(p,at)=>{if(p.like&&!P.has(p.like))out.push(at+' is like the pose "'+p.like+'", which does not exist.');};
  for(const p of st.poses||[])like(p,'The pose "'+p.id+'"');
  for(const a of st.animations||[])for(const k of a.keys)if(typeof k[1]==='string'){if(!P.has(k[1]))out.push('The animation "'+a.id+'" uses the pose "'+k[1]+'", which does not exist.');}else like(k[1],'A key of the animation "'+a.id+'"');
  for(const[at,id]of named||[])if(!P.has(id)&&!A.has(id))out.push(at+' uses the animation "'+id+'", which does not exist.');
  return out;
}
// The animation with this id, or a pose with it, held for as long as it is wanted.
function find(st,id){
  if(!st||typeof id!=='string')return null;const a=(st.animations||[]).find(x=>x.id===id);if(a)return a;
  const p=(st.poses||[]).find(x=>x.id===id);if(!p)return null;if(!HELD.has(p))HELD.set(p,{id:p.id,name:p.name,loop:true,keys:[[0,p.id,9]]});return HELD.get(p);
}
const HELD=new WeakMap();
// A pose with everything it takes from others filled in.
const mirror=v=>Array.isArray(v)?[-v[0],v[1],v[2]]:v;
function flipped(p){
  const o=Object.assign({},p),turn=v=>Array.isArray(v)?[v[0],-num(v[1],0),-num(v[2],0)]:v,other=s=>typeof s==='string'?s.replace(/^[lr](?=[kfhs]$|hand|foot|feet|knee|elbow)/,c=>c==='l'?'r':'l'):s;
  const limb=v=>Array.isArray(v)?v.map(mirror):obj(v)?Object.assign({},v,{to:mirror(v.to),of:other(v.of),pole:mirror(v.pole)}):v,foot=v=>typeof v==='number'?-v:Array.isArray(v)?typeof v[0]==='number'?[-v[0],v[1]]:v.map(mirror):v,hand=v=>Array.isArray(v)?v.map(mirror):v;
  for(const k of['pelvis','spine','head'])if(p[k])o[k]=turn(p[k]);for(const[a,b,f]of[['ll','rl',limb],['la','ra',limb],['lf','rf',foot],['lh','rh',hand]]){o[a]=f(p[b]);o[b]=f(p[a]);}
  if(Array.isArray(p.hips))o.hips=mirror(p.hips);if(Array.isArray(p.at))o.at=[-num(p.at[0],0),num(p.at[1],0)];if(p.level)o.level=[].concat(p.level).map(other);if(p.still)o.still=[].concat(p.still).map(s=>s==='ll'?'rl':s==='rl'?'ll':s==='la'?'ra':s==='ra'?'la':s);if(p.on)o.on=other(p.on);return o;
}
function whole(st,p,deep=0){
  if(typeof p==='string')p=(st.poses||[]).find(x=>x.id===p)||{};let o=readPose(p);
  if(o.like&&deep<8)o=Object.assign(whole(st,o.like,deep+1),o);const f=o.flip;delete o.like;delete o.flip;return f?flipped(o):o;
}

/* ---------- fitting a pose to a skeleton ---------- */
const CORE=['hips','spine','neck','head',...['left','right'].flatMap(s=>['arm','forearm','hand','upleg','leg','foot'].map(n=>s+n))],SIDES=[['left',1,'l'],['right',-1,'r']];
const {plainBone: plain, curve} = window.PT_SHARED;
const rigs=new WeakMap();
// What there is to know about a model at rest (root: the scene of its file, not a copy that is already moving). null if its bones are not a person's.
function rigOf(root){if(!rigs.has(root)){let r=null;try{r=measure(root);}catch(e){console.warn('No story animations for this model:',e);}rigs.set(root,r);}return rigs.get(root);}
function measure(root){
  const T=window.THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),B={},R=new Map(),P=new Map(),bones=[],skins=[];root.updateMatrixWorld(true);
  root.traverse(o=>{if(o.isSkinnedMesh)skins.push(o);if(o.isBone){bones.push(o);R.set(o,o.getWorldQuaternion(Q()));P.set(o,o.getWorldPosition(V()));const n=plain(o.name);if(!B[n])B[n]=o;}});
  if(!skins.length||CORE.some(n=>!B[n]))return null;
  // the skin has to be at rest where the bones are
  const sk=skins[0].skeleton,inv=o=>sk.boneInverses[sk.bones.indexOf(o)];for(const n of CORE){const o=B[n],p=o.parent;if(!inv(o)||!inv(p))continue;const q=Q();inv(p).clone().multiply(inv(o).clone().invert()).decompose(V(),q,V());if(q.angleTo(o.quaternion)>.05)return null;}
  const order=['hips','spine','spine1','spine2','neck','head',...SIDES.flatMap(([s])=>['shoulder','arm','forearm','hand','upleg','leg','foot','toebase'].map(n=>s+n))].filter(n=>B[n]);
  // The outermost points of the skin round every bone, so that the body can be set down on them. Hair and cloth hang by themselves and are left out.
  const dirs=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(x||y||z)dirs.push(V(x,y,z).normalize());
  const lead=o=>{while(o&&o.isBone){const n=plain(o.name);if(/^(hair|dangle|coat|jacket)/i.test(o.name))return null;if(order.includes(n)&&B[n]===o)return n;o=o.parent;}return null;},best={},v=V();
  // where the skin of vertex i is at rest. Weights and places can be stored as whole numbers, so they are scaled here and not by three.js
  const whole=t=>!t.normalized?1:t.array instanceof Uint8Array?1/255:t.array instanceof Int8Array?1/127:t.array instanceof Uint16Array?1/65535:t.array instanceof Int16Array?1/32767:1,X=new T.Matrix4(),u=V();
  const rest=(m,i,g,a,b)=>{const at=V().fromBufferAttribute(g.position,i).multiplyScalar(whole(g.position)).applyMatrix4(m.bindMatrix);v.set(0,0,0);b.forEach((w,k)=>{if(w)v.addScaledVector(u.copy(at).applyMatrix4(X.multiplyMatrices(m.skeleton.bones[a[k]].matrixWorld,m.skeleton.boneInverses[a[k]])),w);});return v.applyMatrix4(m.bindMatrixInverse).applyMatrix4(m.matrixWorld);};
  // Many models have hair, a bun, horns or a ring around the head that moves with the head or an arm instead of hanging by itself. It would hold a body that lies down up in the
  // air. So the head counts only as far as a skull reaches, and an arm only as far as an arm is thick; the rest sinks into the towel. In heights of the hips.
  const H=P.get(B.hips).y,SKULL={x:.11,up:.24,back:.13,front:.14},THICK=.12,line={};for(const[s]of SIDES)for(const[n,to]of[['arm','forearm'],['forearm','hand']])line[s+n]=P.get(B[s+to]).clone().sub(P.get(B[s+n])).normalize();
  const solid=(n,v)=>{if(n==='head')v.set(Math.max(-SKULL.x*H,Math.min(SKULL.x*H,v.x)),Math.min(SKULL.up*H,v.y),Math.max(-SKULL.back*H,Math.min(SKULL.front*H,v.z)));
    const d=line[n];return!d||v.lengthSq()-v.dot(d)**2<(THICK*H)**2;};
  for(const m of skins){const g=m.geometry.attributes,ix=g.skinIndex,w=g.skinWeight,names=m.skeleton.bones.map(lead),n=g.position.count,step=Math.max(1,Math.floor(n/9000));
    for(let i=0;i<n;i+=step){let a=[ix.getX(i),ix.getY(i),ix.getZ(i),ix.getW(i)],b=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)],sum=b[0]+b[1]+b[2]+b[3]||1,by={};b.forEach((u,k)=>{const nm=names[a[k]];if(nm)by[nm]=(by[nm]||0)+u/sum;});
      const nm=Object.keys(by).sort((p,q)=>by[q]-by[p])[0];if(!nm||by[nm]<.55)continue;rest(m,i,g,a,b.map(u=>u/sum)).sub(P.get(B[nm]));if(!solid(nm,v))continue;const l=best[nm]=best[nm]||dirs.map(()=>null);dirs.forEach((d,k)=>{const s=v.dot(d);if(!l[k]||s>l[k].s)l[k]={s,p:v.clone()};});}}
  const skin={};for(const n in best)skin[n]=[...new Set(best[n].filter(Boolean).map(x=>x.p))];
  // the palm, from the knuckles, in the axes the model rests in
  const palm={};for(const[s,m]of SIDES){const at=f=>B[s+'hand'+f+'1']&&P.get(B[s+'hand'+f+'1']).clone().sub(P.get(B[s+'hand'])),F=['index','middle','ring','pinky'].map(at),along=P.get(B[s+'hand']).clone().sub(P.get(B[s+'forearm'])).normalize();
    if(F[0]&&F[1]&&F[3]){const fd=F.filter(Boolean).reduce((a,p)=>a.add(p),V()).normalize(),ac=F[0].clone().sub(F[3]);ac.addScaledVector(fd,-ac.dot(fd)).normalize();palm[s]={fd,pn:m<0?V().crossVectors(ac,fd):V().crossVectors(fd,ac)};}else palm[s]={fd:along,pn:V(0,-1,0).addScaledVector(along,along.y).normalize()};}
  const len=(a,b)=>P.get(B[a]).distanceTo(P.get(B[b])),fingers=bones.filter(o=>/hand.?(thumb|index|middle|ring|pinky).?\d$/i.test(o.name));
  const rig={B,R,P,order,skin,palm,len,fingers,hipY:P.get(B.hips).y,arm:len('rightarm','rightforearm')+len('rightforearm','righthand'),mid:V((P.get(B.leftupleg).x+P.get(B.rightupleg).x)/2,0,P.get(B.hips).z),spine:['spine','spine1','spine2'].filter(n=>B[n]),toHips:B.hips.parent.matrixWorld.clone().invert()};rig.parts=partsOf(rig);return rig;
}
// Works out where every bone is in one pose. Returns {q: name -> turn away from rest, p: name -> place}.
function solve(rig,pose){
  const T=window.THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),{B,P,len,hipY,arm,mid}=rig,rad=Math.PI/180,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),axis=(a,d)=>Q().setFromAxisAngle(a,d*rad);
  const vec=(v,d)=>{const a=three(v,null);if(!a)return d.clone();const r=V(...a);return r.lengthSq()>1e-8?r.normalize():d.clone();};
  const euler=a=>axis(Y,a[2]).multiply(axis(Z,-a[1])).multiply(axis(X,a[0])),frame=(a,b)=>{const z=V().crossVectors(a,b);if(z.lengthSq()<1e-8)z.crossVectors(a,Math.abs(a.x)<.9?X:Y);z.normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,V().crossVectors(z,a).normalize(),z));};
  const turn=(a,b,c,d)=>frame(c,d).multiply(frame(a,b).invert()),at=n=>P.get(B[n]);
  const pel=three(pose.pelvis,[0,0,0]),spi=three(pose.spine,[0,0,0]),hea=three(pose.head,[0,0,0]),still=[].concat(pose.still||[]),floorY=at('leftfoot').y;
  const hipsAt=three(pose.hips,[0,1,0]);
  // floor: the height that no leg or arm may go below
  const build=(G,floor)=>{const q={},p={},put=(n,from)=>{const o=from||plain(B[n].parent.name);return p[n]=at(n).clone().sub(at(o)).applyQuaternion(q[o]).add(p[o]);};
    q.hips=G.clone().multiply(euler(pel));p.hips=V(mid.x+hipsAt[0]*hipY,hipsAt[1]*hipY,mid.z+hipsAt[2]*hipY);
    let below='hips';rig.spine.forEach((n,i)=>{const t=(i+1)/rig.spine.length;put(n,below);q[n]=q.hips.clone().multiply(euler(spi.map(a=>a*t)));below=n;});
    const chest=below;put('neck',chest);q.neck=q[chest].clone().multiply(euler(hea.map(a=>a*.45)));put('head','neck');q.head=q[chest].clone().multiply(euler(hea));
    const named={lk:'leftleg',rk:'rightleg',lf:'leftfoot',rf:'rightfoot',lh:'lefthand',rh:'righthand',ls:'leftarm',rs:'rightarm'};
    const goal=(L,unit)=>{const to=V(...three(L.to,[0,0,0])).multiplyScalar(unit),of=L.of||'chest';if(of==='floor')return to.add(V(mid.x,floorY,mid.z));
      const n=of==='pelvis'?'hips':of==='chest'?chest:of==='head'?'head':named[of];if(!n||!p[n])return to.add(p[chest]);return named[of]?to.applyQuaternion(G).add(p[n]):to.applyQuaternion(q[n]).add(p[n]);};
    // bend: the way the joint folds at rest, straight in front of or behind it. dflt: which way it would fold with the limb straight
    const limb=(key,a,b,c,bend,unit,body)=>{const L=pose[key]||null,s=p[a],l1=len(a,b),l2=len(b,c),r1=at(b).clone().sub(at(a)).normalize(),r2=at(c).clone().sub(at(b)).normalize();let u,l,f1,f2;
      if(obj(L)&&L.to){const to=goal(L,unit),d=to.sub(s),D=Math.max(Math.abs(l1-l2)+.01*l1,Math.min(d.length(),(l1+l2)*.998));d.normalize();const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));
        const natural=bend.clone().negate().applyQuaternion(Q().setFromUnitVectors(r1,d.clone().applyQuaternion(body.clone().invert()))).applyQuaternion(body),o=L.pole?vec(L.pole,natural).applyQuaternion(G):natural;o.addScaledVector(d,-o.dot(d));if(o.lengthSq()<1e-6)o.copy(natural).addScaledVector(d,-natural.dot(d));o.normalize();
        u=d.clone().multiplyScalar(x).addScaledVector(o,h).normalize();l=d.clone().multiplyScalar(D).addScaledVector(u,-l1).normalize();f1=f2=o.negate();}
      else{const A=Array.isArray(L)?L:[],stay=still.includes(key);u=A[0]?vec(A[0],r1).applyQuaternion(G):r1.clone().applyQuaternion(body);l=A[1]?vec(A[1],r2):null;l=l?stay?l:l.applyQuaternion(G):A[0]?u.clone():r2.clone().applyQuaternion(body);
        const n=V().crossVectors(u,l);if(n.length()>.06){n.normalize();f1=V().crossVectors(n,u);f2=V().crossVectors(n,l);}
        else if(A[2])f1=f2=vec(A[2],Z).applyQuaternion(G).negate();
        else f1=f2=bend.clone().applyQuaternion(Q().setFromUnitVectors(r1,u.clone().applyQuaternion(body.clone().invert()))).applyQuaternion(body);}
      q[a]=turn(r1,bend,u,f1);p[b]=s.clone().addScaledVector(u,l1);q[b]=turn(r2,bend,l,f2);p[c]=p[b].clone().addScaledVector(l,l2);return{l,knee:f1.clone().negate(),straight:u.dot(l)>.998};};
    for(const[s,,k]of SIDES){put(s+'upleg','hips');const spec=pose[k+'l'],foot=pose[k+'f'],fn=s+'foot',tn=B[s+'toebase']?s+'toebase':null;let ball=null;
      const flat=typeof foot==='number'?[foot,0]:Array.isArray(foot)&&typeof foot[0]==='number'?[num(foot[0],0),num(foot[1],0)]:null;let L=spec;
      // a raised heel turns about the ball of the foot, which stays where it is
      if(flat){const yaw=axis(Y,flat[0]),tq=yaw.clone().multiply(axis(X,flat[1]));ball={q:tq,yaw};if(tn&&obj(spec)&&spec.of==='floor'&&flat[1]){const v=at(tn).clone().sub(at(fn));const d=v.clone().applyQuaternion(yaw).sub(v.applyQuaternion(tq)).divideScalar(hipY),to=three(spec.to,[0,0,0]);L=Object.assign({},spec,{to:[to[0]+d.x,to[1]+d.y,to[2]+d.z]});}}
      const old=pose[k+'l'];pose[k+'l']=L;limb(k+'l',s+'upleg',s+'leg',s+'foot',V(0,0,-1),hipY,q.hips);pose[k+'l']=old;const shin=q[s+'leg'];
      if(ball){q[fn]=ball.q;if(tn){put(tn,fn);q[tn]=ball.yaw;}continue;}
      if(Array.isArray(foot))q[fn]=turn(Z,V(0,-1,0),vec(foot[0],Z).applyQuaternion(G),vec(foot[1],V(0,-1,0)).applyQuaternion(G));else q[fn]=shin.clone().multiply(axis(X,foot==='point'?62:foot==='flex'?-12:0));
      if(tn){put(tn,fn);q[tn]=q[fn].clone();}}
    if(floor!=null)for(const[s,,k]of SIDES)lift(rig,{q,p},s+'leg',floor,typeof pose[k+'f']==='number');
    for(const[s,m,k]of SIDES){const sh=B[s+'shoulder']?s+'shoulder':null,L=pose[k+'a'];if(sh){put(sh,chest);q[sh]=q[chest].clone();}
      const under=sh||chest,first=put(s+'arm',under).clone();
      // the shoulder goes up and forward with the arm a little
      if(sh&&L){const want=obj(L)&&L.to?goal(L,arm).sub(first).normalize():vec(Array.isArray(L)?L[0]:null,V(m,0,0)).applyQuaternion(G),now=at(s+'arm').clone().sub(at(sh)).normalize().applyQuaternion(q[chest]);const high=Math.max(0,want.dot(Y.clone().applyQuaternion(q[chest])));q[sh]=Q().slerp(Q().setFromUnitVectors(now,want),.1+.22*high).multiply(q[chest]);put(s+'arm',sh);}
      const H=rig.palm[s],h=pose[k+'h'],an=s+'arm',fn=s+'forearm',hn=s+'hand';let spec=L,pn=null;const flat=h==='flat';
      if(flat)pn=V(0,-1,0);else if(Array.isArray(h)&&h[1])pn=vec(h[1],V(0,-1,0)).applyQuaternion(G);
      // hanging arms, a little away from the body, if the pose does not say
      if(!spec)spec=[[m*.24,-.97,.02],[m*.12,-.98,.14]].map(d=>V(...d).applyQuaternion(G.clone().invert().multiply(q[chest])).toArray());
      const old=pose[k+'a'];pose[k+'a']=spec;const got=limb(k+'a',an,fn,hn,Z,arm,q[chest]);pose[k+'a']=old;
      // a straight arm turns from the shoulder, half of the way that the palm asks for
      if(got.straight&&pn&&!(Array.isArray(spec)&&spec[2])){const f=m>0?V().crossVectors(pn,got.l):V().crossVectors(got.l,pn);if(f.lengthSq()>.05){f.normalize();const was=got.knee.clone().negate(),ang=was.angleTo(f)*Math.sign(V().crossVectors(was,f).dot(got.l)||1),t=Q().setFromAxisAngle(got.l,ang*.5);q[an].premultiply(t);q[fn].premultiply(t);}}
      let fd=got.l;if(Array.isArray(h)&&h[0])fd=vec(h[0],fd).applyQuaternion(G);else if(flat)fd=vec(null,V(0,0,1).applyQuaternion(G).setY(0));if(flat)fd.setY(0).normalize();
      q[hn]=pn||fd!==got.l?turn(H.fd,H.pn,fd,pn||H.pn.clone().applyQuaternion(q[fn])):q[fn].clone();
      // half of the wrist's twist is taken by the forearm, as in a real arm
      const d=q[hn].clone().multiply(q[fn].clone().invert()),tw=2*Math.atan2(V(d.x,d.y,d.z).dot(got.l),d.w),t=Math.atan2(Math.sin(tw),Math.cos(tw));q[fn].premultiply(Q().setFromAxisAngle(got.l,t*.5));if(floor!=null)lift(rig,{q,p},s+'arm',floor,flat);}
    return{q,p};};
  let G=Q(),S=build(G);
  // both parts on the ground: turn the body about the level line between them, a few times over, since flat hands and feet do not turn with it
  if(Array.isArray(pose.level)&&pose.level.length>1)for(let i=0;i<9;i++){const a=lowest(rig,S,pose.level[0]),b=lowest(rig,S,pose.level[1]);if(!a||!b)break;const d=b.clone().sub(a),flat=Math.hypot(d.x,d.z);if(Math.abs(d.y)<.001*hipY||flat<.05*hipY)break;
    const ax=V().crossVectors(V(d.x,0,d.z).normalize(),Y).normalize();G=Q().setFromAxisAngle(ax,-Math.max(-.6,Math.min(.6,Math.atan2(d.y,flat)))).multiply(G);S=build(G);}
  if(pose.down){const[a,b]=[].concat(pose.down),seat=()=>a==='seat'?lowOf(rig,S,rig.parts.core):(lowest(rig,S,a)||{y:0}).y;
    for(let i=0;i<8;i++){const y=seat();if(b){const v=lowest(rig,S,b);if(v){const z=v.clone().sub(S.p.hips).applyQuaternion(G.clone().invert()).z;if(Math.abs(z)>.05*hipY)pel[0]-=Math.max(-12,Math.min(12,(y-v.y)/z/rad));}}S=build(G,y);}}
  // then down onto the ground, and to its place on the spot
  let lo=1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;each(rig,S,null,v=>{lo=Math.min(lo,v.y);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);});
  const move=V(0,(S.up=num(pose.up,0,0,5)*hipY)-lo,0),to=Array.isArray(pose.at)?[num(pose.at[0],0),num(pose.at[1],0)]:[0,0];
  if(pose.on){const c=V();let n=0;each(rig,S,pose.on,v=>{c.add(v);n++;});if(n){c.divideScalar(n);move.x=mid.x+to[0]*hipY-c.x;move.z=mid.z+to[1]*hipY-c.z;}}
  else if(!pose.hips){move.x=mid.x+to[0]*hipY-(x0+x1)/2;move.z=mid.z+to[1]*hipY-(z0+z1)/2;}else{move.x=to[0]*hipY;move.z=to[1]*hipY;}
  for(const n in S.p)S.p[n].add(move);return S;
}
const partBones=part=>{if(part==null)return null;let s='',k=String(part);if(!PARTS[k]){const m=/^([lr])(.+)$/.exec(k);if(m){s=m[1]==='l'?'left':'right';k=({foot:'feet',hand:'hands',knee:'knees',elbow:'elbows'})[m[2]]||m[2];}}const l=PARTS[k];return l?n=>{const side=(n.match(/^(left|right)/)||[''])[0];return l.includes(n.slice(side.length))&&(!s||side===s);}:()=>false;};
function each(rig,S,part,fn){const ok=partBones(part),v=new window.THREE.Vector3();for(const n in rig.skin){if(ok&&!ok(n))continue;for(const r of rig.skin[n])fn(v.copy(r).applyQuaternion(S.q[n]).add(S.p[n]));}}
function lowest(rig,S,part){let b=null;each(rig,S,part,v=>{if(!b||v.y<b.y)b=v.clone();});return b;}

// The skin in parts: the middle with the upper half of the thighs, the head, and each leg and arm. Each is a list of [bone, points].
const LIMBS=['leftleg','rightleg','leftarm','rightarm'],chainOf=(rig,l)=>{const s=/^left/.test(l)?'left':'right';return(/leg$/.test(l)?['upleg','leg','foot','toebase']:['arm','forearm','hand']).map(n=>s+n).filter(n=>rig.B[n]);};
function partsOf(rig){
  const o={core:[],head:[]},add=(k,n,l)=>{if(l.length)o[k].push([n,l]);};for(const l of LIMBS)o[l]=[];
  for(const n in rig.skin){const l=rig.skin[n],m=/^(left|right)(upleg|leg|foot|toebase|arm|forearm|hand)$/.exec(n);if(!m){add(/^(neck|head)$/.test(n)?'head':'core',n,l);continue;}
    const k=m[1]+(/arm|hand/.test(m[2])?'arm':'leg');if(m[2]!=='upleg'){add(k,n,l);continue;}
    const half=rig.len(n,m[1]+'leg')*.5,near=p=>p.length()<half;add('core',n,l.filter(near));add(k,n,l.filter(p=>!near(p)));}
  return o;
}
// Bends a leg or arm up until nothing of it is below this height: at the hip or at the knee, whichever is further from the lowest point. flat keeps the foot or hand as it is turned.
function lift(rig,S,limb,floor,flat){
  const T=window.THREE,bones=chainOf(rig,limb),[a,b]=bones,Y=new T.Vector3(0,1,0),v=new T.Vector3(),w=new T.Vector3();
  const turn=(from,at,by)=>{const r=v.clone().sub(at).setY(0),d=r.length();if(d<1e-5||!by)return;const q=new T.Quaternion().setFromAxisAngle(r.divideScalar(d).cross(Y),by);for(let i=from;i<bones.length;i++)if(!(flat&&i>1))S.q[bones[i]].premultiply(q);};
  let moved=false;for(let n=0;n<10;n++){let lo=1e9,on='';for(const[o,l]of rig.parts[limb])for(const p of l){w.copy(p).applyQuaternion(S.q[o]).add(S.p[o]);if(w.y<lo){lo=w.y;on=o;v.copy(w);}}
    const D=floor-lo;if(D<.0005*rig.hipY)break;moved=true;
    const pa=S.p[a].clone(),pb=S.p[b].clone(),d1=Math.hypot(v.x-pa.x,v.z-pa.z),d2=on===a?0:Math.hypot(v.x-pb.x,v.z-pb.z),sum=d1**4+d2**4+(.05*rig.hipY)**4;
    turn(0,pa,Math.min(.4,D*d1**3/sum));turn(1,pb,Math.min(.4,D*d2**3/sum));
    for(let i=1;i<bones.length;i++){const n=bones[i],o=bones[i-1];S.p[n]=rig.P.get(rig.B[n]).clone().sub(rig.P.get(rig.B[o])).applyQuaternion(S.q[o]).add(S.p[o]);}}
  return moved;
}
// How low the whole body reaches. The same as lowest(), and much quicker, because it runs for every frame.
const low=(rig,S)=>lowOf(rig,S,Object.entries(rig.skin));
function lowOf(rig,S,part){let lo=1e9;for(const[n,l]of part){const{x,y,z,w}=S.q[n],a=2*(x*y+w*z),b=1-2*(x*x+z*z),c=2*(y*z-w*x),h=S.p[n].y;for(const r of l){const v=a*r.x+b*r.y+c*r.z+h;if(v<lo)lo=v;}}return lo;}
// How long an animation takes once through.
const seconds=a=>{const k=a.keys,e=k[k.length-1];return Math.max(e[0]+(e[2]||0)-k[0][0],.1);};

/* ---------- a clip for one skeleton ---------- */
// The animation a of the story st, as a THREE.AnimationClip for the model whose file has this scene; null if it cannot take it. Kept with the model.
const made=new WeakMap();
function clip(st,a,root){
  let by=made.get(root);if(!by)made.set(root,by=new Map());if(by.has(a))return by.get(a);let c=null;const rig=rigOf(root);
  if(rig)try{c=build(st,a,rig);}catch(e){console.warn('The animation '+a.id+' could not be built:',e);}by.set(a,c);return c;
}
function build(st,a,rig){
  const T=window.THREE,V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),{B,R,P,order}=rig,up=n=>n==='hips'?null:order.includes(plain(B[n].parent.name))?plain(B[n].parent.name):null,parent=order.map(up),top=B.hips.parent.getWorldQuaternion(Q()).invert(),I=Q();
  // each key as one row of numbers: hips, height, then every bone's own turn. A key that is held counts twice, so that the body comes to rest there
  const rows=[],times=[],row=new Map();let prev=null;
  for(const[t,pose,hold]of a.keys){let r=typeof pose==='string'?row.get(pose):null;if(!r){const S=solve(rig,whole(st,pose));r=[S.p.hips.x,S.p.hips.y,S.p.hips.z,S.up];order.forEach((n,i)=>{const w=S.q[n].clone().multiply(R.get(B[n])),pq=parent[i]?S.q[parent[i]].clone().multiply(R.get(B[parent[i]])).invert():top;r.push(...pq.clone().multiply(w).normalize().toArray());});if(typeof pose==='string')row.set(pose,r);}
    r=r.slice();if(prev)for(let i=4;i<r.length;i+=4){let d=0;for(let k=0;k<4;k++)d+=r[i+k]*prev[i+k];if(d<0)for(let k=0;k<4;k++)r[i+k]=-r[i+k];}
    rows.push(r);times.push(t);if(hold){rows.push(r);times.push(t+hold);}prev=r;}
  const n=rows.length,sample=curve(times,rows);
  const rate=a.rate||(a.loop?15:30),still=(i)=>rows[i]===rows[i+1],T0=times[0],end=Math.max(times[n-1]-T0,.1),ts=[];
  for(let i=0;i<n-1;i++){const d=times[i+1]-times[i],k=Math.max(1,Math.round(d*(still(i)?3:rate)));for(let j=0;j<k;j++)ts.push(times[i]+d*j/k);}ts.push(n>1?times[n-1]:T0+end);
  // a whole number of breaths in a loop, so that it joins up
  const breath=(a.breath==null?a.loop?1:0:a.breath)*1.5*Math.PI/180,breaths=Math.max(1,Math.round(end/4.5))*Math.PI*2/end,ci=order.indexOf(rig.spine[rig.spine.length-1]),kids=order.map((_,i)=>i).filter(i=>parent[i]===order[ci]),ax=new T.Vector3(1,0,0).applyQuaternion(R.get(B[order[ci]]).clone().invert()),bq=Q();
  const F=ts.length,hip=new Float32Array(F*3),rot=order.map(()=>new Float32Array(F*4)),L=order.map(Q),S={q:{},p:{}},iR=order.map(o=>R.get(B[o]).clone().invert()),W=order.map(Q);
  // where every bone is with these turns
  const above=order.map((_,i)=>parent[i]?order.indexOf(parent[i]):-1);
  const place=r=>order.forEach((o,i)=>{const pi=above[i],up=parent[i];W[i].copy(pi<0?I.copy(top).invert():W[pi]).multiply(L[i]);S.q[o]=W[i].clone().multiply(iR[i]);S.p[o]=pi<0?V().fromArray(r):P.get(B[o]).clone().sub(P.get(B[up])).applyQuaternion(S.q[up]).add(S.p[up]);});
  // what the body rests on from one key to the next: its middle if that is down in both, or else the legs, arms and head that are. from and to: how high that is in each
  const downs=[];rows.forEach((r,i)=>{if(i&&still(i-1)){downs.push(downs[i-1]);return;}order.forEach((o,k)=>L[k].fromArray(r,4+k*4).normalize());place(r);const lo=low(rig,S),o={};for(const k in rig.parts)o[k]=lowOf(rig,S,rig.parts[k])-lo;downs.push(o);});
  const rests=downs.slice(1).map((b,i)=>{const a=downs[i],both=(k,e)=>a[k]<e*rig.hipY&&b[k]<e*rig.hipY,on=both('core',.05)?['core']:[...LIMBS,'head'].filter(k=>both(k,.02));return on.length?{on,from:Math.min(...on.map(k=>a[k])),to:Math.min(...on.map(k=>b[k]))}:null;});
  let seg=0;ts.forEach((t,f)=>{const r=sample(t);while(seg<n-2&&t>=times[seg+1])seg++;order.forEach((o,i)=>L[i].fromArray(r,4+i*4).normalize());
    if(breath){bq.setFromAxisAngle(ax,-breath*(1-Math.cos((t-T0)*breaths))/2);L[ci].multiply(bq);bq.invert();for(const i of kids)L[i].premultiply(bq);}
    // the ground again: between two poses the body would sink into it or float above it
    place(r);const rest=rests[seg],h=V().fromArray(r);let lo=low(rig,S);
    if(rest){const u=Math.max(0,Math.min(1,(t-times[seg])/Math.max(.001,times[seg+1]-times[seg])));let y=1e9;for(const k of rest.on)y=Math.min(y,lowOf(rig,S,rig.parts[k]));
      y=Math.min(y-rest.from-(rest.to-rest.from)*u,lowOf(rig,S,rig.parts.core),lowOf(rig,S,rig.parts.head));
      // a leg or arm that swings lower than that bends out of the way
      if(lo<y-.001*rig.hipY&&LIMBS.map(l=>lift(rig,S,l,y)).some(Boolean))order.forEach((o,i)=>{const pi=above[i];W[i].copy(S.q[o]).multiply(R.get(B[o]));L[i].copy(pi<0?top:I.copy(W[pi]).invert()).multiply(W[i]);});
      lo=y;}
    h.y+=r[3]-lo;h.applyMatrix4(rig.toHips).toArray(hip,f*3);L.forEach((q,i)=>q.toArray(rot[i],f*4));});
  for(const v of rot)for(let i=4;i<v.length;i+=4)if(v[i]*v[i-4]+v[i+1]*v[i-3]+v[i+2]*v[i-2]+v[i+3]*v[i-1]<0)for(let k=0;k<4;k++)v[i+k]=-v[i+k];
  const tt=Float32Array.from(ts,t=>t-T0),tracks=[new T.VectorKeyframeTrack(B.hips.name+'.position',tt,hip)];order.forEach((o,i)=>tracks.push(new T.QuaternionKeyframeTrack(B[o].name+'.quaternion',tt,rot[i])));
  for(const o of rig.fingers)tracks.push(new T.QuaternionKeyframeTrack(o.name+'.quaternion',[0,end],o.quaternion.toArray().concat(o.quaternion.toArray())));
  const c=new T.AnimationClip('story:'+a.id,end,tracks);c.built=true;c.story=a.id;c.loop=!!a.loop;return c;
}
return{seconds,LIMITS,FIELDS,PARTS,readPoses,readAnims,problems,find,whole,solve,rigOf,clip};
})();
