/* Weight and balance for a player's own model and the models of a story, laid over whatever animation plays.
   - Footfalls: the body sinks a little when a foot comes down, with the feet kept where they are, and comes up again.
   - Follow-through: the chest, the head and free arms trail a little behind a turn of the body, and settle.
   - Breathing: the chest and shoulders rise and fall. The whole ribcage moves as one.
   - Leg muscles: the lower thigh and the calf give by a few millimeters at a footfall. Nothing else of the body moves by itself.
   Lengths in BODY are shares of the length of a leg, angles are degrees, hz and damp describe the springs (damp 1: no swing back). */
const BODY={
  sink:{most:.016,hz:2.4,damp:.65},
  // a foot that comes down at this many leg lengths a second counts as a full footfall, and below soft as none
  foot:{soft:.25,full:1.6,low:.1},
  // late: seconds behind. most: the largest angle
  chest:{late:.022,most:4},head:{late:.028,most:5},arm:{late:.03,most:6},hz:3,damp:.6,
  breath:{every:4.2,chest:.9,shoulder:.8},
  // how much of the follow-through is left while a weapon is aimed or held ready, and of everything in a story's own animation
  steady:.25,tale:.4,
  // from, to: where along the bone the muscle lies, 0 at its upper joint. share: how far the skin at its middle goes along
  muscle:{thigh:{from:.35,to:.95,share:.45,most:.014},calf:{from:.06,to:.7,share:.45,most:.011},hz:6,damp:.38}
};
const MUSCLES=[['thigh',/left.?up.?leg$/i,/left.?leg$/i],['calf',/left.?leg$/i,/left.?foot$/i],['thigh',/right.?up.?leg$/i,/right.?leg$/i],['calf',/right.?leg$/i,/right.?foot$/i]];
/* Gives a model four more bones, Muscle_0 to Muscle_3, and hands them a part of the skin round the lower thighs and the calves. Done once, when the
   model is read, so it needs no new file. The main bone keeps the larger part, so what looks for the main bone of the skin finds the same as before. */
function addMuscles(sc){
  if(findBone(sc,/^Muscle_0$/))return;const list=MUSCLES.map(([kind,a,b],i)=>{const top=findBone(sc,a),low=findBone(sc,b);return top&&low&&low.parent===top?{K:BODY.muscle[kind],calf:kind==='calf',top,low,i}:null;});
  const meshes=[];sc.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});if(list.includes(null)||!meshes.some(o=>o.skeleton.bones.includes(list[0].top)))return;
  for(const k of list){const b=k.bone=new THREE.Bone();b.name='Muscle_'+k.i;b.position.copy(k.low.position).multiplyScalar((k.K.from+k.K.to)/2);k.top.add(b);b.updateMatrix();
    // a calf lies behind the bone: away from where the toes point
    const toe=k.calf&&k.low.children.find(o=>o.isBone);if(toe){k.back=toe.position.clone().applyQuaternion(k.low.quaternion);k.back.addScaledVector(k.low.position,-k.back.dot(k.low.position)/k.low.position.lengthSq());if(k.back.length()<1e-6)k.back=null;else k.back.normalize().negate();}}
  BONES.delete(sc);sc.updateMatrixWorld(true);const done=new Map(),p=new THREE.Vector3(),q=new THREE.Vector3(),get=['getX','getY','getZ','getW'];
  for(const o of meshes){
    const old=o.skeleton,at=list.map(k=>old.bones.indexOf(k.top));if(at.some(i=>i<0))continue;
    if(!done.has(old))done.set(old,new THREE.Skeleton(old.bones.concat(list.map(k=>k.bone)),old.boneInverses.map(m=>m.clone()).concat(list.map((k,i)=>k.bone.matrix.clone().invert().multiply(old.boneInverses[at[i]])))));
    const A=o.geometry.attributes,P=A.position,I=A.skinIndex,W=A.skinWeight,n=P.count,full=W.normalized?{Uint8Array:255,Uint16Array:65535}[(W.array||W.data.array).constructor.name]||1:1;
    const ids=new Uint16Array(n*4),ws=new Float32Array(n*4),first=old.bones.length;
    for(let v=0;v<n;v++){
      let least=0;for(let j=0;j<4;j++){ids[v*4+j]=I[get[j]](v);ws[v*4+j]=W[get[j]](v)/full;if(ws[v*4+j]<ws[v*4+least])least=j;}
      // the bone that gives: a thigh or a shin that holds most of this point
      let j=-1,m=-1;for(let s=0;s<4;s++){const k=at.indexOf(ids[v*4+s]);if(k>=0&&ws[v*4+s]>.5){j=s;m=k;}}if(j<0||ws[v*4+least]>.05)continue;
      const k=list[m],c=k.low.position;p.fromBufferAttribute(P,v).applyMatrix4(o.bindMatrix).applyMatrix4(old.boneInverses[at[m]]);const t=p.dot(c)/c.lengthSq(),u=(t-k.K.from)/(k.K.to-k.K.from);if(u<=0||u>=1)continue;
      let s=k.K.share*Math.sin(u*Math.PI)**2;if(k.back){q.copy(p).addScaledVector(c,-t);s*=q.lengthSq()>1e-12?.5+.5*q.normalize().dot(k.back):0;}
      const w=ws[v*4+j]+(least===j?0:ws[v*4+least]);ws[v*4+j]=w*(1-s);ids[v*4+least]=first+m;ws[v*4+least]=w*s;}
    const g=new THREE.BufferGeometry().copy(o.geometry);for(const x in A)g.setAttribute(x,A[x]);g.index=o.geometry.index;g.userData=o.geometry.userData;
    g.setAttribute('skinIndex',new THREE.BufferAttribute(ids,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(ws,4));o.geometry=g;o.bind(done.get(old),o.bindMatrix);}
}
// undo() takes off what the last frame laid over the animation, and update() lays it on again. how: {off: lies down, tale: a story's animation, steady: aims, still: stands}
function bodyRig(m,g){
  const B=re=>findBone(m,re),hips=B(/hips$/i),chest=B(/spine.?2$/i)||B(/chest$/i),neck=B(/neck$/i),head=B(/head$/i),arms=[B(/left.?arm$/i),B(/right.?arm$/i)],shoulders=[B(/left.?shoulder$/i),B(/right.?shoulder$/i)];
  const legs=['left','right'].map(s=>({up:B(new RegExp(s+'.?up.?leg$','i')),low:B(new RegExp(s+'.?leg$','i')),foot:B(new RegExp(s+'.?foot$','i'))}));
  if(!hips||!chest||!neck||!head||arms.includes(null)||legs.some(l=>!l.up||!l.low||!l.foot))return null;
  const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),DEG=Math.PI/180,STEP=1/120;
  const muscles=[0,1,2,3].map(i=>B(new RegExp('^Muscle_'+i+'$'))),home=muscles.map(b=>b&&b.position.clone());
  // what was changed, with the value of the animation and the one that was put there. If it holds another by now, the animation has set it anew
  const held=[hips,chest,neck,head,...arms,...shoulders,...legs.flatMap(l=>[l.up,l.low,l.foot])].filter(Boolean).map(b=>({b,pre:Q(),post:Q()})),hipPre=V(),hipPost=V();let laid=false;
  const a=V(),b=V(),c=V(),d=V(),e=V(),pole=V(),q=Q(),r=Q(),s=Q(),inv=new THREE.Matrix4();
  const turn=(bone,by)=>{bone.parent.getWorldQuaternion(r);bone.quaternion.premultiply(s.copy(r).invert().multiply(by).multiply(r));bone.updateMatrixWorld(true);};
  const lag=(part,bones)=>({K:BODY[part],bones,was:Q(),off:V(),v:V()}),lags=[lag('chest',[chest]),lag('head',[neck,head]),lag('arm',arms)];
  const sink={x:0,v:0},give=[{x:0,v:0},{x:0,v:0}],feet=legs.map(()=>({y:0,fall:0,at:V()}));let live=false,calm=1,free=1,breath=Math.random()*6.28,long=1;
  const spring=(o,hz,damp,dt)=>{const w=hz*Math.PI*2;for(let t=dt;t>1e-6;t-=STEP){const h=Math.min(STEP,t);o.v+=(-w*w*o.x-2*damp*w*o.v)*h;o.x+=o.v*h;}};
  // the push that brings a spring to x at its farthest
  const push=(x,hz,damp)=>{const w=hz*Math.PI*2,k=Math.sqrt(1-damp*damp);return x*w*Math.exp(damp/k*Math.atan2(k,damp));};
  const undo=()=>{if(!laid)return;laid=false;for(const h of held)if(h.b.quaternion.equals(h.post))h.b.quaternion.copy(h.pre);if(hips.position.equals(hipPost))hips.position.copy(hipPre);muscles.forEach((x,i)=>{if(x)x.position.copy(home[i]);});};
  const update=(dt,back,how)=>{
    for(const h of held)h.pre.copy(h.b.quaternion);hipPre.copy(hips.position);laid=true;
    g.updateWorldMatrix(true,false);g.updateMatrixWorld(true);const floor=a.setFromMatrixPosition(g.matrixWorld).y;
    if(!live||back){live=true;sink.x=sink.v=0;for(const o of give)o.x=o.v=0;long=legs.reduce((n,l)=>n+l.up.getWorldPosition(a).distanceTo(l.low.getWorldPosition(b))+b.distanceTo(l.foot.getWorldPosition(c)),0)/2||1;
      for(const o of lags){o.off.set(0,0,0);o.v.set(0,0,0);hips.getWorldQuaternion(o.was);}lags[1].was.copy(chest.getWorldQuaternion(q));lags[2].was.copy(q);
      legs.forEach((l,i)=>{feet[i].y=l.foot.getWorldPosition(a).y-floor;feet[i].fall=0;});}
    const ease=Math.min(1,dt*8);calm+=((how.off?0:how.tale?BODY.tale:1)-calm)*ease;free+=((how.steady?BODY.steady:1)-free)*ease;
    // a foot has come down when it was falling and no longer is, near the floor
    const F=BODY.foot,M=BODY.muscle;
    legs.forEach((l,i)=>{const f=feet[i];l.foot.getWorldPosition(f.at);const y=f.at.y-floor,v=dt>0?(y-f.y)/dt/long:0;f.y=y;
      if(v<-F.soft)f.fall=Math.max(f.fall,-v);else{if(f.fall&&y<long*(F.low+.15)){const hit=clamp((f.fall-F.soft)/(F.full-F.soft),0,1)*calm;sink.v-=push(BODY.sink.most*long*hit,BODY.sink.hz,BODY.sink.damp);give[i].v-=push(hit,M.hz,M.damp);}f.fall=0;}});
    spring(sink,BODY.sink.hz,BODY.sink.damp,dt);sink.x=clamp(sink.x,-BODY.sink.most*long*1.5,BODY.sink.most*long*.3);for(const o of give){spring(o,M.hz,M.damp,dt);o.x=clamp(o.x,-1.3,1.3);}
    // down with the hips, and the knees bend so that a foot on the floor stays there. One in the air goes along
    if(Math.abs(sink.x)>1e-5){
      const poles=legs.map(l=>{l.up.getWorldPosition(a);l.low.getWorldPosition(b);l.foot.getWorldPosition(c);d.subVectors(c,a).normalize();e.subVectors(b,a);return{bend:e.addScaledVector(d,-e.dot(d)).clone(),turn:l.foot.getWorldQuaternion(Q())};});
      hips.getWorldPosition(a);a.y+=sink.x;hips.position.copy(a.applyMatrix4(inv.copy(hips.parent.matrixWorld).invert()));hips.updateMatrixWorld(true);
      legs.forEach((l,i)=>{const f=feet[i],lift=clamp(1-(f.y/long-F.low)/.15,0,1);c.copy(f.at);c.y+=sink.x*(1-lift);
        l.up.getWorldPosition(a);l.low.getWorldPosition(b);const u=a.distanceTo(b),w=b.distanceTo(l.foot.getWorldPosition(d));d.subVectors(c,a);const far=clamp(d.length(),Math.abs(u-w)+1e-4,(u+w)*.9999);d.normalize();
        pole.copy(poles[i].bend);if(pole.length()<long*.004)pole.set(0,0,1).applyQuaternion(g.getWorldQuaternion(q));pole.addScaledVector(d,-pole.dot(d)).normalize();
        const x=(u*u-w*w+far*far)/(2*far),y=Math.sqrt(Math.max(0,u*u-x*x));e.copy(a).addScaledVector(d,x).addScaledVector(pole,y);
        turn(l.up,q.setFromUnitVectors(b.sub(a).normalize(),e.sub(a).normalize()));
        l.low.getWorldPosition(a);l.foot.getWorldPosition(b);e.copy(l.up.getWorldPosition(e)).addScaledVector(d,far);turn(l.low,q.setFromUnitVectors(b.sub(a).normalize(),e.sub(a).normalize()));
        l.foot.parent.getWorldQuaternion(r);l.foot.quaternion.copy(r.invert().multiply(poles[i].turn));l.foot.updateMatrixWorld(true);});}
    // each part trails what carries it: the chest the hips, the head and the arms the chest as the animation has it
    hips.getWorldQuaternion(q);const from=[q.clone(),chest.getWorldQuaternion(Q())];from.push(from[1]);
    lags.forEach((o,i)=>{const now=from[i];q.copy(now).multiply(s.copy(o.was).invert());if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);o.was.copy(now);
      const most=o.K.most*DEG,half=Math.sqrt(Math.max(0,1-q.w*q.w)),ang=2*Math.acos(Math.min(1,q.w));a.set(0,0,0);
      // a jump to another place or pose is not a turn
      if(half>1e-5&&dt>0&&ang<1)a.set(q.x,q.y,q.z).multiplyScalar(-ang/half/dt*o.K.late*calm*(i===2&&how.steady?0:free)).clampLength(0,most);
      const w=BODY.hz*Math.PI*2;for(let t=dt;t>1e-6;t-=STEP){const h=Math.min(STEP,t);o.v.addScaledVector(b.subVectors(a,o.off),w*w*h).addScaledVector(o.v,-2*BODY.damp*w*h);o.off.addScaledVector(o.v,h);}o.off.clampLength(0,most);});
    lags.forEach((o,i)=>{const n=o.off.length();if(n<1e-4)return;a.copy(o.off).divideScalar(n);for(const x of o.bones)turn(x,q.setFromAxisAngle(a,i===1?n/2:n));});
    // breath: the chest goes up and back, the head stays level, the shoulders rise
    breath+=dt*Math.PI*2/BODY.breath.every;const air=(.5-.5*Math.cos(breath))*calm*(how.still?1:.5)*free*DEG;
    if(air>1e-5){const side=c.set(1,0,0).applyQuaternion(g.getWorldQuaternion(q)),ahead=d.set(0,0,1).applyQuaternion(q);turn(chest,q.setFromAxisAngle(side,-BODY.breath.chest*air));turn(neck,q.setFromAxisAngle(side,BODY.breath.chest*air));
      shoulders.forEach((x,i)=>{if(x)turn(x,q.setFromAxisAngle(ahead,(i?-1:1)*BODY.breath.shoulder*air));});}
    muscles.forEach((x,i)=>{if(!x)return;const K=i%2?M.calf:M.thigh;x.position.copy(home[i]);const o=give[i>>1].x*K.most*long;if(Math.abs(o)<1e-6)return;
      x.getWorldPosition(a).addScaledVector(UP,o);x.position.copy(a.applyMatrix4(inv.copy(x.parent.matrixWorld).invert()));});
    for(const h of held)h.post.copy(h.b.quaternion);hipPost.copy(hips.position);
  };
  return{undo,update,sink,give,feet,lags};
}
