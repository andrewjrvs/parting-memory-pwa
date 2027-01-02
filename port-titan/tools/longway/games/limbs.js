// For the mini-games in which the 3D people do something that they have no animation for (arm.js, soup.js and breathe.js). tools/longway/extra.py puts this after common.js in those.
const BONE={ra:/right.?arm$/i,rf:/right.?fore.?arm$/i,rh:/right.?hand$/i,la:/left.?arm$/i,lf:/left.?fore.?arm$/i,lh:/left.?hand$/i,sp:/spine$/i,nk:/neck$/i};
const LEGS={hp:/hips$/i,s1:/spine.?0?1$/i,s2:/spine.?0?2$/i,hd:/head$/i,ll:/left.?up.?leg$/i,lk:/left.?leg$/i,lo:/left.?foot$/i,rl:/right.?up.?leg$/i,rk:/right.?leg$/i,ro:/right.?foot$/i,rs:/right.?shoulder$/i,ls:/left.?shoulder$/i};
// Turning the bones of a figure by hand. g is the group that they stand in: every place and direction here is in its space, which is moved and turned with the floor. Call still() once g is where it stays.
function limbs(kit,g){
  const{THREE:T,clamp}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
  const at=o=>o.getWorldPosition(V()),turnOf=o=>o.getWorldQuaternion(Q());
  const space={p:V(),q:Q(),i:Q()},here=o=>at(o).sub(space.p).applyQuaternion(space.i);
  const turn=(o,q)=>{const w=space.q.clone().multiply(q).multiply(space.i),p=turnOf(o.parent);o.quaternion.premultiply(p.clone().invert().multiply(w).multiply(p));o.updateWorldMatrix(false,true);};
  const tilt=(o,ax,a)=>turn(o,Q().setFromAxisAngle(ax,a)),aim=(o,kid,d)=>turn(o,Q().setFromUnitVectors(here(kid).sub(here(o)).normalize(),d.clone().normalize()));
  const basis=(a,b)=>{const c=V().crossVectors(a,b).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,V().crossVectors(c,a),c));};
  // the hand in its own axes: d along the fingers, n out of the palm
  const hand=(h,F,side)=>{const l=o=>h.worldToLocal(at(o)),d=V();for(const k of['index','middle','ring','pinky'])if(F[k])d.add(l(F[k][0]));d.normalize();const a=l(F.index[0]).sub(l(F.pinky[0]));a.addScaledVector(d,-a.dot(d)).normalize();return basis(d,side>0?V().crossVectors(a,d):V().crossVectors(d,a)).invert();};
  // turns a hand so that its fingers point along d and its palm faces p. Half of the twist goes to the forearm, as in a real one.
  function lay(fore,hand,own,d,p){
    const flat=p.clone().addScaledVector(d,-p.dot(d)).normalize(),want=space.q.clone().multiply(basis(d,flat)).multiply(own),line=at(hand).sub(at(fore)).normalize();
    const r=want.clone().multiply(turnOf(hand).invert()),t=2*Math.atan2(V(r.x,r.y,r.z).dot(line),r.w),half=Math.atan2(Math.sin(t),Math.cos(t))*.5,pq=turnOf(fore.parent);
    fore.quaternion.premultiply(pq.clone().invert().multiply(Q().setFromAxisAngle(line,half)).multiply(pq));fore.updateWorldMatrix(false,true);hand.quaternion.copy(turnOf(hand.parent).invert().multiply(want));hand.updateWorldMatrix(false,true);}
  // two bones that reach for a place, with the elbow or the knee out toward pole
  function reach(a,b,c,to,pole){const s=here(a),l1=s.distanceTo(here(b)),l2=here(b).distanceTo(here(c)),d=to.clone().sub(s),D=Math.min(d.length(),(l1+l2)*.985);d.normalize();const k=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),out=pole.clone();out.addScaledVector(d,-out.dot(d)).normalize();
    aim(a,b,d.clone().multiplyScalar(k).addScaledVector(out,Math.sqrt(1-k*k)));aim(b,c,s.addScaledVector(d,D).sub(here(b)));}
  const still=()=>{space.p.copy(at(g));space.q.copy(turnOf(g));space.i.copy(space.q).invert();};
  return{V,Q,at,turnOf,here,turn,tilt,aim,basis,hand,lay,reach,still,space};
}
