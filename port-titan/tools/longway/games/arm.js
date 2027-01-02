// Two games in one. Arm-wrestling: lean to push (tilt the phone away, pull up with a finger or the mouse, or the up arrow),
// and shake for a burst (shake the phone, wiggle the finger, tap the button, or the space bar): match() is that game. With mash=1 in the settings: tap as fast as you can, to lift or turn
// something heavy (art=hatch or art=wheel). heave() draws those two in 3D, in place of the thing that the step names (at), with the captain and, at the wheel, mate=ID on the other side of it. away=ID+ID are not there meanwhile, so that nobody stands right behind them.
// who=ID in the settings is one of the story's characters: the two then sit at a table as 3D people, in the open floor in front of the place the step names (at), and the people in
// watch=ID+ID stand by. table() is all of that. Their arms have no animation: pull() works the joints out from the score (n: 1 you win, -1 they do) in every picture.
// Without who, or where the people cannot be drawn, it is played with two plain arms.
const BONE={ra:/right.?arm$/i,rf:/right.?fore.?arm$/i,rh:/right.?hand$/i,la:/left.?arm$/i,lf:/left.?fore.?arm$/i,lh:/left.?hand$/i,sp:/spine$/i,nk:/neck$/i};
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
function table(kit){
  const{THREE:T,clamp}=kit,S=kit.settings,TOP=.945,LIFT=.05,men=[],crowd=[],g=new T.Group(),{V,here,tilt,aim,hand,lay,reach,still}=limbs(kit,g),X=V(1,0,0),Z=V(0,0,1);
  // s: 1 on the near side of the table (you), -1 on the other
  function sit(who,s){
    const seat=new T.Group(),f=kit.buildHero(Object.assign({},who,{unarmed:true,calm:true}));seat.position.z=s*.78;seat.rotation.y=s>0?Math.PI:0;g.add(seat);f.g.scale.setScalar(1.15*(who.size||1));seat.add(f.g);f.pose('wait');g.updateWorldMatrix(true,true);kit.holdPose(f,'dine',seat,.5);
    const m=kit.mixers.find(x=>x.g===f.g),M={s,f,seat,m,lean:.7,press:0,strain:0,grip:kit.handRig(f.g,kit.findBone(f.g,BONE.rh),'right'),flat:kit.handRig(f.g,kit.findBone(f.g,BONE.lh),'left')};for(const k in BONE)if(!(M[k]=kit.findBone(f.g,BONE[k])))throw new Error('no '+k);
    if(!M.grip||!M.flat)throw new Error('no fingers');
    M.R=hand(M.rh,M.grip.fingers,1);M.L=hand(M.lh,M.flat.fingers,-1);
    const stool=(c,y,w,h)=>kit.add(seat,kit.G.box,kit.pm(c),0,y,-.04,w,h,w);stool(0x805634,.47,.5,.07);for(const[x,z]of[[-.18,-.22],[.18,-.22],[-.18,.14],[.18,.14]])kit.add(seat,kit.G.box,kit.pm(0x5a3a22),x,.22,z,.07,.44,.07);
    // as far forward, and as near, as it takes for the elbow to be on the wood
    const was=m.after;m.after=dt=>{if(was)was(dt);if(M.on)pull(M);};m.mixer.update(.02);if(was)was(.02);g.updateWorldMatrix(true,true);const keep=M.sp.quaternion.clone(),up=here(M.ra).distanceTo(here(M.rf));
    for(M.lean=.45;M.lean<1;M.lean+=.05){M.sp.quaternion.copy(keep);tilt(M.sp,X,-s*M.lean);const d=elbow(s).sub(here(M.ra));if(Math.abs(d.y)<up*.55)break;}
    {const d=elbow(s).sub(here(M.ra)),flat=Math.sqrt(Math.max(.01,up*up*.97-d.x*d.x-d.y*d.y));seat.position.z+=d.z+s*flat;}M.sp.quaternion.copy(keep);M.on=true;return M;}
  const elbow=s=>V(s*.07,TOP+LIFT,s*.25);let n=0,jolt=0,time=0;
  function pull(M){
    const{s,strain,press}=M;still();const a=clamp(n,-1,1.14)*1.42,mine=n*s,wob=(k,f)=>Math.sin(time*f+k+s)*strain,up=here(M.ra).distanceTo(here(M.rf)),low=here(M.rf).distanceTo(here(M.rh));
    // the back: over the table, toward the side the arm is pushed to, and harder when it is losing
    tilt(M.sp,X,-s*(M.lean+.1*press+.03*strain+.04*Math.max(0,-mine)+wob(0,23)*.006));tilt(M.sp,Z,n*.16+s*.05*strain*Math.sin(time*2.1+s));tilt(M.nk,X,s*(M.lean*.62-.14*Math.max(0,-mine)-.12*strain));tilt(M.nk,Z,wob(2,31)*.012-n*.1);
    const e=elbow(s),c=Math.cos(a),sn=Math.sin(a),spin=v=>V(v.x*c-v.y*sn,v.x*sn+v.y*c,v.z);
    aim(M.ra,M.rf,e.clone().sub(here(M.ra)));const from=here(M.rf);
    // the two wrists, side by side across the middle line, turning together about the line between the elbows
    const dz=s*.07,high=Math.sqrt(Math.max(.01,low*low-(from.z-dz)**2)),tall=Math.min(high,HIGH),w=spin(V(s*.045+wob(1,37)*.004,tall,0));w.y=Math.max(w.y,.03);w.add(V(0,TOP+LIFT,dz));aim(M.rf,M.rh,w.clone().sub(from));
    lay(M.rf,M.rh,M.R,spin(V(-s*.12,.74,-s*.66).normalize()),spin(V(-s,0,0)));M.grip.apply('cradle',.9);
    // the other hand holds the edge of the table
    reach(M.la,M.lf,M.lh,V(-s*.36,TOP+.045,s*.27),V(-s,.1,s*.35));lay(M.lf,M.lh,M.L,V(s*.55,0,-s*.8).normalize(),V(0,-1,0));M.flat.apply('cradle',.25+.35*strain);}
  let HIGH=.3;
  function build(){
    const b=(c,x,y,z,w,h,d)=>kit.add(g,kit.G.box,kit.pm(c),x,y,z,w,h,d);for(let i=0;i<4;i++)b(i%2?0x7a5232:0x8a5e3a,0,.9,-.27+i*.18,1.25,.09,.172);for(const x of[-.5,.5])for(const z of[-.24,.24])b(0x5a3a22,x,.43,z,.1,.86,.1);b(0x5a3a22,0,.3,0,1,.07,.07);
    const cup=(x,z)=>{kit.add(g,kit.G.cyl,kit.pm(0x9aa2a8),x,TOP+.06,z,.055,.12);};cup(-.5,.12);cup(-.44,-.16);
    const lamp=new T.PointLight(0xffc88a,.35,7);lamp.position.set(.7,2.5,.5);g.add(lamp);}
  return{
    async load(){
      const foe=S.who&&kit.cast(S.who),by=String(S.watch||'').split('+').map(i=>i&&kit.cast(i)).filter(Boolean);if(!foe)throw new Error('nobody');await kit.ready([kit.me,foe,...by]);
      // in front of the place that the step names, and not on the tables there
      g.position.z=kit.settings.ahead==null?4:+kit.settings.ahead;kit.root.add(g);build();g.updateWorldMatrix(true,true);still();
      men.push(sit(kit.me,1),sit(foe,-1));HIGH=Math.min(...men.map(M=>{const l=here(M.rf).distanceTo(here(M.rh));return Math.sqrt(Math.max(.01,l*l-.18*.18));}));
      by.forEach((w,i)=>{const o=new T.Group(),f=kit.buildHero(Object.assign({},w,{unarmed:true,calm:true}));o.position.set(-1.3,0,i?-.72:.3);o.rotation.y=Math.PI/2+(i?-.3:.1);f.g.scale.setScalar(1.15*(w.size||1));o.add(f.g);g.add(o);f.pose('wait');crowd.push(f);});
      for(let i=0;i<20;i++)for(const M of men)M.m.after(.03);},
    close(){kit.root.remove(g);},
    cheer(){for(const f of crowd)f.pose('celebrate');},calm(){for(const f of crowd)f.pose('wait');},
    hit(k){jolt=k;},
    // score, how hard both are pushing (0 to 1), and the camera: from your side of the table, a little nearer when it is close
    show(dt,score,mine,theirs){
      time+=dt;n+=(score-n)*(1-Math.exp(-dt*9));men.forEach((M,i)=>{const p=i?theirs:mine;M.press+=(p-M.press)*(1-Math.exp(-dt*7));M.strain+=(Math.min(1,p*p*1.1)-M.strain)*(1-Math.exp(-dt*6));});const{press,strain}=men[0];jolt=Math.max(0,jolt-dt*2.5);const C=kit.camera,wide=clamp(innerWidth/innerHeight,.45,1.6),far=(wide<1?1.7+(1-wide)*1.75:1.7-.55*(wide-1))-.14*press,a=CAM.turn+Math.sin(time*.23)*.03,sh=(jolt*jolt*.03+strain*.0025);
      const eye=V(Math.cos(a)*far,CAM.up+(far-1.5)*.35+Math.sin(time*53)*sh,Math.sin(a)*far),look=V(-.05,wide<1?.98:1.02,CAM.z);g.localToWorld(eye);g.localToWorld(look);C.position.copy(eye);C.up.set(0,1,0);C.lookAt(look);C.rotateZ(n*.05);if(C.fov!==48){C.fov=48;C.updateProjectionMatrix();}},
  };
}
const CAM={turn:.4,up:1.78,z:.02};
/* The match. n is the score. lean is how hard you push (0 to 1), and hers is how hard they do. What counts is the push, which is the lean for as long as the arm has strength:
   above hers the arms go your way, and below it they go back. Leaning as far as it goes tires the arm in a few seconds, and half of that rests it. They take turns (ROUND): an even push,
   a surge, and then they are tired. A burst is ready every few seconds: it breaks a surge, and while they are tired it counts double. It is weak from a tired arm. */
const ROUND=[['even',2,1.2,.34],['wind',.6,0,.34],['surge',1.7,.5,.92],['tired',1.9,0,.1]],HOLD={degrees:20,wait:1.5,fill:5};
function match(kit,B,T,foe,hard,flat){
  const{g}=B,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),c=kit.ui.lastElementChild,tilt=kit.tilt||{pitch:null,shakes:0};let n,t,all,lean,arm,fill,part,left,hers,jump,done,level,angle,shakes,drag=null,up=false,seen,pulled;
  const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}},tilted=()=>tilt.pitch!=null,tell=(k,w,s=2.4)=>{if(!seen[k]){seen[k]=1;B.say(w,s);return true;}};
  const spot=()=>({x:B.w/2,y:B.h-Math.min(132,B.h*.24),tall:Math.min(132,B.h*.27),side:Math.min(150,B.w*.36)});
  const next=i=>{part=i;const[,a,b]=ROUND[i];left=a+Math.random()*b;};
  function burst(){
    if(done||all<HOLD.wait||fill<1)return;const p=ROUND[part][0];fill=0;jump=(p==='tired'?.26:.14)*(.35+.65*Math.min(1,arm*2));seen.burst=1;buzz(60);kit.noise(.2,.3,420);kit.tone('sawtooth',160,320,.25,.16);if(T)T.hit(.7);if(p==='surge'||p==='wind'){next(3);B.say('You broke the surge!',1.6);}}
  // a finger or the mouse: pressed anywhere and pulled up. Going up and down quickly is a shake
  const near=e=>{const s=spot();return Math.hypot(e.clientX-s.x-s.side,e.clientY-s.y)<50;};
  c.addEventListener('pointerdown',e=>{if(near(e))return burst();if(!drag){drag={id:e.pointerId,y:e.clientY,now:0,way:0,top:e.clientY,turns:0,at:0};try{c.setPointerCapture(e.pointerId);}catch(x){}}});
  c.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const y=e.clientY,d=y-drag.top;drag.now=clamp((drag.y-y)/Math.max(80,B.h*.15),0,1);if(y>drag.y)drag.y=y;
    if(drag.way?d*drag.way>0:Math.abs(d)>18){drag.way=drag.way||Math.sign(d);drag.top=y;}else if(Math.abs(d)>26&&drag.way){const was=B.t-drag.at;drag.turns=was<.28?drag.turns+1:1;drag.at=B.t;drag.way=-drag.way;drag.top=y;if(drag.turns>=3){drag.turns=0;burst();}}});
  for(const k of['pointerup','pointercancel'])c.addEventListener(k,e=>{if(drag&&e.pointerId===drag.id)drag=null;});
  const isUp=e=>e.code==='ArrowUp'||e.code==='KeyW';addEventListener('keyup',e=>{if(isUp(e))up=false;});addEventListener('blur',()=>{up=false;drag=null;});
  // the phone: how far it has gone forward from where it was at the start. Whoever sits back takes that place along
  function tipped(){
    if(!tilted())return 0;const a=(screen.orientation&&screen.orientation.angle)||0;if(level==null||a!==angle){angle=a;level=tilt.pitch;}if(all<HOLD.wait)level+=(tilt.pitch-level)*.2;level=Math.min(level,tilt.pitch+5);return clamp((tilt.pitch-level-2)/HOLD.degrees,0,1);}
  function bar(x,y,w,h,k,col,back='rgba(20,26,32,.85)'){g.fillStyle=back;g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=col;g.fillRect(x,y,w*clamp(k,0,1),h);}
  return{
    start(){n=0;t=0;all=0;lean=0;arm=1;fill=0;jump=0;hers=.34;done=false;level=null;seen={};pulled=0;drag=null;up=false;shakes=tilt.shakes;next(0);B.begin();B.say(tilted()?'Hold the phone still':'Get ready',HOLD.wait);if(T)T.calm();},
    key(e){if(isUp(e)){up=true;return true;}if(e.code==='Space'||e.code==='Enter'){if(!e.repeat)burst();return true;}},
    frame(dt){
      B.t+=dt;all+=dt;B.taps.length=0;g.clearRect(0,0,B.w,B.h);if(!T){g.fillStyle='rgba(8,10,14,.72)';g.fillRect(0,0,B.w,B.h);}const tip=tipped(),ready=all<HOLD.wait,want=ready||done?0:Math.max(tip,drag?drag.now:0,up?1:0);lean+=(want-lean)*(1-Math.exp(-dt*(jump>0?3:11)));
      if(tilt.shakes!==shakes){shakes=tilt.shakes;burst();}
      const push=clamp(lean*(.2+.8*Math.min(1,arm*2.5)),0,1);
      if(!ready&&!done){
        // whoever holds on for long finds it easier, so that nobody is stuck here
        const ease=1-clamp((all-20)/35,0,.75);left-=dt;if(left<=0)next((part+1)%ROUND.length);const p=ROUND[part];hers+=(p[3]*(.8+.04*hard)*ease-hers)*(1-Math.exp(-dt*7));
        arm=clamp(arm+dt*(.24-.5*lean**1.5),0,1);fill=Math.min(1,fill+dt/HOLD.fill);pulled+=lean*dt;
        n+=(push-hers)*.3*dt;if(jump>0){const j=Math.min(jump,dt*.7);jump-=j;n+=j;}n=clamp(n,-.85,1);
        if(Math.random()<dt*8*Math.max(push,hers))kit.noise(.1,.05*hers+.02,p[0]==='surge'?230:150);
        tell('how',tilted()?'Tip the phone away from you to push':'Press anywhere and pull up to push',3.2);if(all>7&&pulled<.5&&!seen.again){seen.again=1;seen.how=0;}
        if(p[0]==='surge'&&all>4.5)tell('surge',foe+' surges. Push hard!',1.8);if(arm<.12)tell('arm','Your arm is tired. Ease off a little',2.4);if(fill>=1&&B.words[1]<=0)tell('burst',tilted()?'Shake the phone for a burst!':'Tap Burst, or wiggle your finger!',2.6);
        if(n>=1){done=true;buzz(180);if(T){T.hit(1);T.cheer();}kit.noise(.25,.5,220);kit.tone('sine',330,495,.5,.2);B.finish('You win');}}
      const surging=!done&&!ready&&ROUND[part][0]==='surge',s=spot();if(T)T.show(dt,done?1.14:n,done?0:clamp(lean+jump*3,0,1),done||ready?.2:hers);else flat(B.w/2,n);
      {const k=g.createLinearGradient(0,s.y-130,0,B.h);k.addColorStop(0,'rgba(6,8,12,0)');k.addColorStop(.5,'rgba(6,8,12,.62)');g.fillStyle=k;g.fillRect(0,s.y-130,B.w,B.h-s.y+130);if(B.words[1]>0){g.globalAlpha=Math.min(1,B.words[1]*1.4);g.fillStyle='rgba(6,8,12,.6)';g.fillRect(0,B.h*.2-26,B.w,52);g.globalAlpha=1;}}
      if(!done){
        // in the middle: your push, and a mark where theirs is. On the left: the strength of your arm. On the right: the burst
        const w=30,top=s.y-s.tall/2,over=push>=hers,mark=top+s.tall*(1-hers);g.fillStyle='rgba(20,26,32,.85)';g.fillRect(s.x-w/2-3,top-3,w+6,s.tall+6);g.fillStyle=over?'#ffc24a':'#a8845a';g.fillRect(s.x-w/2,top+s.tall*(1-push),w,s.tall*push);
        g.fillStyle=surging?'#ff6a4a':'#8fb4f4';g.fillRect(s.x-w/2-12,mark-3,w+24,6);B.text('You',s.x,top+s.tall+20,15);B.text(foe.split(' ').pop(),s.x+w/2+18,mark,15,surging?'#ff9a80':'#a8c4f0','system-ui,sans-serif','left',90);
        const bw=Math.min(92,s.side*.7),bx=s.x-s.side-bw/2;bar(bx,s.y-7,bw,14,arm,arm<.3?'#ff7a5a':'#8fd6a0');B.text('Your arm',bx+bw/2,s.y+24,15);
        const r=34,on=fill>=1,bxx=s.x+s.side;g.fillStyle=on?'#ffb04a':'rgba(20,26,32,.85)';g.beginPath();g.arc(bxx,s.y,on?r+Math.sin(B.t*9)*2:r,0,7);g.fill();g.lineWidth=5;g.strokeStyle=on?'#ffe2ae':'#c89048';g.beginPath();g.arc(bxx,s.y,r+5,-Math.PI/2,-Math.PI/2+Math.PI*2*fill);g.stroke();B.text(tilted()?'Shake':'Burst',bxx,s.y,15,on?'#241503':'#b8c4cc');}
      B.saying(dt);B.ending(dt);kit.render(dt);}};
}
/* The hatch and the wheel, in 3D. Everything follows the score (n: 0 to 1), and hit, which jumps to 1 at every tap. rig() makes somebody whose back, legs and arms are put where stand() says in every
   picture: they have no animation for this. g has the floor at 0, the thing at its -z end, and the room toward +z, as places in game/things.js do. */
const LEGS={hp:/hips$/i,s1:/spine.?0?1$/i,s2:/spine.?0?2$/i,hd:/head$/i,ll:/left.?up.?leg$/i,lk:/left.?leg$/i,lo:/left.?foot$/i,rl:/right.?up.?leg$/i,rk:/right.?leg$/i,ro:/right.?foot$/i,rs:/right.?shoulder$/i,ls:/left.?shoulder$/i};
function heave(kit,art){
  const{THREE:T,clamp,G}=kit,g=new T.Group(),{V,Q,here,turnOf,turn,tilt,hand,lay,reach,still,space}=limbs(kit,g),crew=[],UP=V(0,1,0),mix=(a,b,k)=>a+(b-a)*clamp(k,0,1),soft=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
  let n=0,hit=0,time=0,strain=0,won=0,roll=0,sink=0;
  const box=(o,c,x,y,z,w,h,d)=>kit.add(o,G.box,kit.pm(c),x,y,z,w,h,d),rod=(o,c,x,y,z,r,l,ax)=>{const m=kit.add(o,G.sc,kit.pm(c),x,y,z,r,l,r);if(ax==='x')m.rotation.z=Math.PI/2;if(ax==='z')m.rotation.x=Math.PI/2;return m;};
  // face: the way they look, along the floor
  function rig(who,x,z,face){
    const o=new T.Group(),f=kit.buildHero(Object.assign({},who,{unarmed:true,calm:true}));o.position.set(x,0,z);o.rotation.y=Math.atan2(face.x,face.z);f.g.scale.setScalar(1.15*(who.size||1));o.add(f.g);g.add(o);f.pose('wait');
    const m=kit.mixers.find(x=>x.g===f.g),M={f,m,o,face:face.clone().normalize(),lean:.3,side:0};M.right=V().crossVectors(M.face,UP);
    for(const[k,re]of Object.entries({...BONE,...LEGS}))if(!(M[k]=kit.findBone(f.g,re))&&!['s1','s2','rs','ls'].includes(k))throw new Error('no '+k);
    // the animation stands still, so what it set is what every picture starts from
    m.mixer.update(.02);m.mixer.timeScale=0;g.updateWorldMatrix(true,true);M.grips=[1,-1].map(s=>kit.handRig(f.g,s>0?M.rh:M.lh,s>0?'right':'left'));if(!M.grips[0]||!M.grips[1])throw new Error('no fingers');
    M.own=[hand(M.rh,M.grips[0].fingers,1),hand(M.lh,M.grips[1].fingers,-1)];M.rest=[...new Set(Object.keys({...BONE,...LEGS}).map(k=>M[k]).filter(Boolean))].map(b=>[b,b.quaternion.clone(),b.position.clone()]);
    M.hip=here(M.hp);M.sole=(here(M.lo).y+here(M.ro).y)/2;M.feet=[M.ro,M.lo].map(b=>space.i.clone().multiply(turnOf(b)));M.leg=here(M.rl).distanceTo(here(M.rk))+here(M.rk).distanceTo(here(M.ro));M.arm=here(M.ra).distanceTo(here(M.rf))+here(M.rf).distanceTo(here(M.rh));
    const was=m.after;m.after=dt=>{still();stand(M);if(was)was(dt);stand(M);};crew.push(M);return M;}
  /* P.hips and P.feet (right, left) are places, lean is how far the back goes forward, side how far to the right, look how far the head goes up again. P.hands (right, left): {at: what is held,
     d: along the fingers, p: out of the palm, thick, deep: how far along the hand it lies, open}, and P.elbow is the way the elbows go */
  function stand(M){
    const P=M.plan(M);for(const[b,q,p]of M.rest){b.quaternion.copy(q);b.position.copy(p);}
    M.hp.parent.updateWorldMatrix(true,false);M.hp.position.copy(M.hp.parent.worldToLocal(g.localToWorld(P.hips.clone())));M.hp.updateWorldMatrix(false,true);
    const ax=V().crossVectors(UP,M.face),back=[M.sp,M.s1,M.s2].filter(Boolean),tip=.35;tilt(M.hp,ax,P.lean*tip);for(const b of back){tilt(b,ax,P.lean*(1-tip)/back.length);tilt(b,M.face,P.side/back.length);}
    tilt(M.nk,ax,-P.look*.5);tilt(M.hd,ax,-P.look*.5);if(P.turn){tilt(M.nk,UP,P.turn*.5);tilt(M.hd,UP,P.turn*.5);}
    [[M.rl,M.rk,M.ro],[M.ll,M.lk,M.lo]].forEach(([a,b,c],i)=>{const s=i?-1:1;reach(a,b,c,P.feet[i],M.face.clone().addScaledVector(M.right,s*(P.knees||.3)));const q=space.q.clone().multiply(Q().setFromAxisAngle(UP,-s*.3)).multiply(M.feet[i]);c.quaternion.copy(turnOf(c.parent).invert().multiply(q));c.updateWorldMatrix(false,true);});
    [[M.ra,M.rf,M.rh],[M.la,M.lf,M.lh]].forEach(([a,b,c],i)=>{const H=P.hands[i],R=M.grips[i],kd=R.palm.kd,s=i?-1:1;reach(a,b,c,H.at.clone().addScaledVector(H.d,-kd*(H.deep||.88)).addScaledVector(H.p,-(H.thick||.03)-kd*.12),P.elbow.clone().addScaledVector(M.right,s*.5));lay(b,c,M.own[i],H.d,H.p);R.apply('handle',H.open==null?1:H.open);});}

  /* ---------- the hatch ---------- a round steel lid between two rails, with ice all over it. It goes straight up, by the bar along its lower edge */
  const RISE=1.02,BAR=V(0,.4,-1.17);let lid=null,ice=[],light=null,glow=null;const up=()=>n*RISE+hit*.02+won*.07;
  function hatch(){
    const plate=new T.Shape();plate.moveTo(-1.9,0);plate.lineTo(1.9,0);plate.lineTo(1.9,3.5);plate.lineTo(-1.9,3.5);const hole=new T.Path();hole.absarc(0,1.28,1,0,Math.PI*2,true);plate.holes.push(hole);
    const wall=new T.Mesh(new T.ExtrudeGeometry(plate,{depth:.4,bevelEnabled:false,curveSegments:20}),kit.pm(0x3c4a54));wall.position.z=-1.96;g.add(wall);
    const warm=new T.Mesh(new T.CircleGeometry(1.02,28),new T.MeshBasicMaterial({map:kit.canvasTex(64,64,(c,w)=>{const k=c.createRadialGradient(w*.5,w*.62,2,w*.5,w*.55,w*.5);k.addColorStop(0,'#fff0c4');k.addColorStop(.4,'#f0b45c');k.addColorStop(1,'#5a3212');c.fillStyle=k;c.fillRect(0,0,w,w);})}));warm.position.set(0,1.28,-1.93);g.add(warm);
    for(const x of[-1.72,1.72])for(let i=0;i<6;i++)box(g,0x8a98a4,x,.35+i*.56,-1.54,.1,.1,.05);
    for(const x of[-1.27,1.27]){box(g,0x6a7884,x,1.75,-1.44,.16,3.5,.24);box(g,0x22292f,x-Math.sign(x)*.06,1.75,-1.38,.06,3.5,.1);}
    lid=new T.Group();lid.position.set(0,1.28,-1.42);g.add(lid);const round=(c,z,r,l)=>{const m=kit.add(lid,new T.CylinderGeometry(1,1,1,40),kit.pm(c),0,0,z,r,l,r);m.rotation.x=Math.PI/2;};round(0x8a98a4,0,1.13,.13);round(0x5c6c78,.05,1,.1);for(const y of[-.5,.5])box(lid,0x8a98a4,0,y,.02,2.5,.17,.09);rod(lid,0x46545f,0,.1,.12,.42,.07,'z');
    const ring=new T.Mesh(new T.TorusGeometry(.33,.035,8,24),kit.pm(0xa87a3c));ring.position.set(0,.1,.2);lid.add(ring);for(let i=0;i<3;i++)box(lid,0xa87a3c,0,.1,.2,.05,.64,.04).rotation.z=i*Math.PI/3;for(let i=0;i<14;i++){const a=(i+.5)/14*Math.PI*2;kit.add(lid,G.ball,kit.pm(0xa8b4be),Math.cos(a)*.92,Math.sin(a)*.92,.11,.04,.04,.03);}
    const y=BAR.y-1.28,z=BAR.z+1.42;rod(lid,0xd8a24a,0,y,z,.03,1.12,'x');for(const x of[-.53,.53])box(lid,0xa87a3c,x,y,z/2,.07,.09,z);
    // ice: thick along the top and the sides, and it comes off in lumps as the lid goes up
    const cold=[0xb4cdd8,0x93b3c2,0xd6e4ea].map(c=>new T.MeshLambertMaterial({color:c,emissive:0x10202a}));let q=7;const r=()=>(q=q*16807%2147483647)/2147483647;
    for(let i=0;i<74;i++){const a=i<50?-.35+(i/49)*(Math.PI+.7):r()*Math.PI*2,d=i<50?.9+r()*.26:.35+r()*.5,s=i<50?.06+r()*.085:.035+r()*.05,o=kit.add(lid,i%3?G.ico:G.oct,cold[i%3],Math.cos(a)*d,Math.sin(a)*d+(i<50?0:.1),.1+r()*.08,s,s*(.7+r()*.6),s*.7);o.rotation.set(r()*3,r()*3,r()*3);ice.push({o,at:.06+.9*((i*29)%74)/74,home:o.position.clone(),turn:o.rotation.clone(),v:null});}
    for(let i=0;i<9;i++){const x=-.92+i*.23,l=.1+r()*.22,o=kit.add(lid,G.cone,cold[i%3],x,-Math.sqrt(Math.max(0,1.13*1.13-x*x))-l*.4,.02,.035,-l,.035);if(Math.abs(x)<.5)o.visible=false;ice.push({o,at:.02+.1*r(),home:o.position.clone(),turn:o.rotation.clone(),v:null});}
    light=new T.PointLight(0xffc070,0,7);light.position.set(0,.7,-1.1);g.add(light);const lamp=new T.PointLight(0xcfe4ff,1.05,9);lamp.position.set(2.5,2.3,.4);g.add(lamp);
    const M=rig(kit.me,0,BAR.z+.5,V(0,0,-1));M.lean=.5;M.plan=lift;M.lows=null;
    // how far the back has to go forward for the hands to reach the bar, for this body, at nine heights
    const lows=[];for(let i=0;i<9;i++){const h=i/8*(RISE+.1);M.force=h;let best=0,least=9;for(let a=-.12;a<1.25;a+=.06){M.leanNow=a;stand(M);const d=here(M.ra).distanceTo(V(.27,BAR.y+h-.05,BAR.z+.1)),miss=Math.max(0,d-M.arm*.955);if(miss<least-.004){least=miss;best=a;}}lows.push(best);}M.force=null;M.lows=lows;}
  function lift(M){
    const h=M.force==null?up():M.force,k=h/RISE,y=BAR.y+h,tall=soft(k/.78),shake=(f,a)=>Math.sin(time*f)*a*strain*(1-won),i=clamp(h/(RISE+.1)*8,0,7.999),j=i|0,lean=M.lows?M.lows[j]+(M.lows[j+1]-M.lows[j])*(i-j):M.leanNow;
    const d=V(0,.12+.45*k,-1).normalize(),p=V(0,1,.12+.45*k).normalize(),foot=BAR.z+.42;
    return{hips:V(shake(3.1,.012),mix(M.leg*.5+M.sole,M.hip.y-.03,tall)-hit*.02*(1-k),foot+mix(.27,.06,tall)),lean:lean-hit*.05,side:shake(2.3,.035),look:lean*.75+.1-strain*.22*(1-won)+won*.15,turn:shake(1.3,.05),knees:mix(.75,.25,tall),
      feet:[V(.27,M.sole,foot),V(-.27,M.sole,foot+.06)],elbow:V(0,-.6,1),hands:[.27,-.27].map(x=>({at:V(x,y+lidShake(),BAR.z),d,p,thick:.03}))};}
  const lidShake=()=>Math.sin(time*41)*.004*strain*(1-won);
  function shed(dt){
    for(const c of ice){
      if(!c.v&&n>c.at&&c.o.parent===lid){g.attach(c.o);c.v=V(c.home.x*.5+(Math.random()-.5)*.5,.3+Math.random()*.5,.5+Math.random()*.9);if(Math.random()<.4)kit.noise(.08,.09,1400);}
      if(c.v&&c.o.position.y>.04){c.v.y-=7*dt;c.o.position.addScaledVector(c.v,dt);c.o.rotation.x+=dt*5*c.v.x;c.o.rotation.z+=dt*4;if(c.o.position.y<=.04){c.o.position.y=.04;}}}}

  /* ---------- the wheel ---------- the captain on one side, and the mate on the other. Each hand goes round with the rim, lets go, and takes it again further back */
  const HUB=V(0,1.22,4.6),RIM=.58;let helm=null,drift=null;const spun=()=>-n*Math.PI*1.5-hit*.05;
  function wheel(mate){
    helm=new T.Group();helm.position.copy(HUB);g.add(helm);const wood=[0x8a5c36,0xa87448];const rim=new T.Mesh(new T.TorusGeometry(RIM,.038,10,40),kit.pm(wood[1]));helm.add(rim);const band=new T.Mesh(new T.TorusGeometry(RIM*.62,.022,8,32),kit.pm(0xd8a860));helm.add(band);
    for(let i=0;i<8;i++){const a=i*Math.PI/4,o=new T.Group();o.rotation.z=a;helm.add(o);rod(o,wood[0],0,RIM*.5,0,.024,RIM);rod(o,i?wood[1]:0xffd070,0,RIM+.13,0,.03,.2);kit.add(o,G.ball,kit.pm(i?wood[0]:0xffd070),0,RIM+.24,0,.036);}
    rod(helm,0xd8a860,0,0,0,.13,.14,'z');rod(g,0x4a3626,HUB.x,HUB.y,HUB.z+.16,.05,.34,'z');box(g,0x5a3a22,0,HUB.y*.5+.04,HUB.z+.3,.2,HUB.y+.08,.16);box(g,0x4a3020,0,.06,HUB.z+.3,.62,.12,.4);box(g,0xa87a3c,0,HUB.y+.12,HUB.z+.3,.26,.05,.22);
    const lamp=new T.PointLight(0xffc88a,1.35,8);lamp.position.set(.3,2.5,HUB.z-2);g.add(lamp);const far=new T.PointLight(0x7fc8e8,.55,10);far.position.set(-2,2.4,HUB.z+1.2);g.add(far);
    [[kit.me,1],[mate,-1]].forEach(([w,s])=>{const M=rig(w,s*(RIM+.5),HUB.z+.08,V(-s,0,-.34));M.s=s;M.plan=haul;
      // right hand, left hand. The one further from the bow is the upper one. off: where on the rim it holds, as the rim turns
      M.holds=[1,-1].map(k=>({mid:k===s?-.3:.5,off:0,go:1,from:0,at:0}));M.holds.forEach(h=>{h.at=h.mid;h.off=h.mid-s*spun();});});
    for(const M of crew)for(const h of M.holds)h.off=h.mid-M.s*spun();}
  // a place on the rim, up from where this person is nearest to it
  const edge=(s,a,r=RIM)=>V(s*Math.cos(a)*r,Math.sin(a)*r,0).add(HUB);
  function hands(dt){
    const t=spun();for(const M of crew){let busy=M.holds.some(h=>h.go<1);for(const h of M.holds){
      const a=h.off+M.s*t;if(h.go<1){h.go=Math.min(1,h.go+dt/.2);if(h.go>=1){h.off=h.to-M.s*t;h.at=h.to;}else h.at=h.from+(h.to-h.from)*soft(h.go);continue;}
      h.at=a;if(Math.abs(a-h.mid)>.42&&!busy&&!won){busy=true;h.go=0;h.from=a;h.to=h.mid-Math.sign(a-h.mid)*.34;}
      // nobody can be pulled right round, however fast it goes
      else if(Math.abs(a-h.mid)>.75){h.at=h.mid+Math.sign(a-h.mid)*.75;h.off=h.at-M.s*t;}}}}
  function haul(M){
    const s=M.s,k=s>0?hit:hit*.8,av=(M.holds[0].at+M.holds[1].at)/2,wob=(f,a)=>Math.sin(time*f+s)*a*strain,x=s*(RIM+.47-.03*k);
    return{hips:V(x+s*(.05*strain)+wob(2.1,.01),M.leg*(.9-.05*k-.03*strain)+M.sole+av*.06,HUB.z+.1),lean:.24+.16*strain-av*.16+k*.06,side:-roll*.9*s*.4+wob(2.9,.03),look:.12+.1*strain*Math.sin(time*1.7+s)+won*.15,turn:s*(-.25)+wob(1.1,.06),knees:.35,
      feet:[1,-1].map(f=>V(s*(RIM+.52+(f===s?.2:-.16)),M.sole,HUB.z+.08).addScaledVector(M.right,f*.24)),elbow:V(s*.5,-.9,.1),
      hands:M.holds.map((h,i)=>{const lift=h.go<1?Math.sin(h.go*Math.PI):0,a=h.at,f=V(-s*Math.cos(a),-Math.sin(a),0),R=V(0,0,i?1:-1).multiplyScalar(s);return{at:edge(s,a,RIM+lift*.1),d:f.clone().multiplyScalar(.86).addScaledVector(R,.5),p:f.clone().multiplyScalar(.5).addScaledVector(R,-.86),thick:.036,deep:.5,open:1-lift*.8};})};}

  const CAMS={hatch:{at:V(.1,1.2,-1),turn:1,far:3.35,tall:5,up:.5},wheel:{at:V(.12,1.18,4.6),turn:.36,far:3.45,tall:5.45,up:.42}};
  return{
    async load(){
      const mate=art==='wheel'&&kit.cast(kit.settings.mate);if(art==='wheel'&&!mate)throw new Error('nobody');await kit.ready([kit.me,mate].filter(Boolean));if(kit.thing)kit.thing.visible=false;if(kit.away)for(const i of[mate&&kit.settings.mate,...String(kit.settings.away||'').split('+')])if(i)kit.away(i);
      kit.root.add(g);g.updateWorldMatrix(true,true);still();(art==='wheel'?()=>wheel(mate):hatch)();for(let i=0;i<20;i++)for(const M of crew)M.m.after(.03);},
    close(){kit.root.remove(g);},
    start(){n=hit=won=strain=0;for(const c of ice){lid.add(c.o);c.o.position.copy(c.home);c.o.rotation.copy(c.turn);c.v=null;}for(const M of crew)for(const h of M.holds||[]){h.go=1;h.at=h.mid;h.off=h.mid-M.s*spun();}},
    show(dt,score,tap,done){
      time+=dt;n+=(score-n)*(1-Math.exp(-dt*9));hit+=(tap-hit)*(1-Math.exp(-dt*16));strain+=((done?0:.45+.55*tap)-strain)*(1-Math.exp(-dt*4));won+=((done?1:0)-won)*(1-Math.exp(-dt*3));
      const C=kit.camera,c=CAMS[art],wide=clamp(innerWidth/innerHeight,.45,1.6),far=wide<1?c.far+(1-wide)*(c.tall-c.far)/.55:c.far,s=art==='wheel'?-1:1;let a=c.turn+Math.sin(time*.23)*.04,lookY=c.at.y-(wide<1?.1:0);
      if(art==='hatch'){const h=up();lid.position.y=1.28+h+lidShake();light.intensity=clamp(h*1.5,0,1.5);shed(dt);lookY+=.16*n;}
      else{helm.rotation.z=spun()+Math.sin(time*37)*.006*strain;hands(dt);const wild=1.25-n*.95;roll=(Math.sin(time*1.15)*.1+Math.sin(time*2.7)*.025)*wild;sink=(1-n)*.16+Math.sin(time*.9)*.03*wild;}
      const eye=V(Math.sin(a)*far,c.up+(far-2)*.16,s*Math.cos(a)*far).add(V(c.at.x,c.at.y,c.at.z)),look=V(c.at.x,lookY,c.at.z),sh=strain*.0025+hit*.004;eye.y+=Math.sin(time*53)*sh;if(art==='wheel'){eye.y+=sink*1.5+Math.sin(time*1.3)*.05*(1.2-n);}
      g.localToWorld(eye);g.localToWorld(look);C.position.copy(eye);C.up.set(0,1,0);C.lookAt(look);C.rotateZ(roll);if(C.fov!==48){C.fov=48;C.updateProjectionMatrix();}},
    get rough(){return 1.1-n;},
  };
}
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,foe=S.foe||'Them',mash=!!S.mash,hard=S.hard||3;let n,hit,done,all,H=null;
  function start(){n=0;hit=0;done=false;all=0;if(H)H.start();B.begin();B.say('Tap anywhere, as fast as you can',4);}
  function arms(x,n){g.save();g.translate(x,B.h*.42);g.fillStyle='#3a2a1e';g.fillRect(-B.w*.4,40,B.w*.8,14);g.rotate(Math.max(-1.1,Math.min(1.1,n*1.1)));for(const[d,c]of[[-1,'#c9a080'],[1,'#5f86c8']]){g.strokeStyle=c;g.lineWidth=30;g.lineCap='round';g.beginPath();g.moveTo(d*B.w*.18,40);g.lineTo(d*6,-70);g.stroke();}g.fillStyle='#d8b494';g.beginPath();g.arc(0,-76,25,0,7);g.fill();g.restore();}
  // a steel lid that comes up, with light under it, and two hands on the edge
  function hatch(x){const w=Math.min(300,B.w*.74),y=B.h*.5,up=n*B.h*.17+hit*4;g.fillStyle='#10161c';g.fillRect(x-w/2,y-8,w,26);g.fillStyle='rgba(255,214,140,'+(.25+n*.6)+')';g.fillRect(x-w/2+8,y+8-up,w-16,up);g.fillStyle='#4c5a66';g.fillRect(x-w/2-16,y+10,w+32,20);
    g.fillStyle='#7c8b98';g.fillRect(x-w/2,y-34-up,w,42);g.fillStyle='#9fb0bd';g.fillRect(x-w/2,y-34-up,w,7);g.fillStyle='#39444e';for(let i=0;i<7;i++){g.beginPath();g.arc(x-w/2+18+i*(w-36)/6,y-13-up,4.5,0,7);g.fill();}
    g.fillStyle='#d8b494';for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*w*.24,y+8-up,24,12,0,0,7);g.fill();g.fillStyle='#c9a080';g.fillRect(x+d*w*.24-13,y+12-up,26,B.h*.1+up);g.fillStyle='#d8b494';}}
  function wheel(x){const r=Math.min(130,B.w*.3);g.save();g.translate(x,B.h*.4);g.rotate(n*Math.PI*1.5+(hit-.5)*.05);g.strokeStyle='#8a5c36';g.lineCap='round';g.lineWidth=12;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*r*1.28,Math.sin(a)*r*1.28);g.stroke();}g.strokeStyle='#a87448';g.lineWidth=20;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.fillStyle='#d8a860';g.beginPath();g.arc(0,0,24,0,7);g.fill();g.fillStyle='#ffd070';g.beginPath();g.arc(0,-r,8,0,7);g.fill();g.restore();}
  // what the storm brings down past the lamps, and dark behind the words and the bar
  const bits=[...Array(90)].map(()=>[Math.random(),Math.random(),.5+Math.random()]);
  function sleet(dt,k){g.strokeStyle='rgba(206,236,248,.5)';g.lineCap='round';g.beginPath();for(const b of bits){b[1]+=dt*b[2]*(.35+1.5*k);b[0]-=dt*b[2]*(.1+.5*k);if(b[1]>1.05){b[1]=-.05;b[0]=Math.random()*1.4;}const x=b[0]*B.w,y=b[1]*B.h,l=5+22*k*b[2];g.moveTo(x,y);g.lineTo(x+l*.33,y-l);}g.lineWidth=1.6;g.stroke();}
  function shade(y){const k=g.createLinearGradient(0,y-90,0,B.h);k.addColorStop(0,'rgba(6,8,12,0)');k.addColorStop(.45,'rgba(6,8,12,.66)');g.fillStyle=k;g.fillRect(0,y-90,B.w,B.h-y+90);if(B.words[1]>0){g.globalAlpha=Math.min(1,B.words[1]*1.4);g.fillStyle='rgba(6,8,12,.6)';g.fillRect(0,B.h*.2-26,B.w,52);g.globalAlpha=1;}}
  function frame(dt){
    B.t+=dt;all+=dt;g.clearRect(0,0,B.w,B.h);if(!H){g.fillStyle='rgba(8,10,14,.72)';g.fillRect(0,0,B.w,B.h);}const x=B.w/2,y=H?B.h-Math.min(150,B.h*.25):B.h*.64,w=Math.min(B.w*.7,H?420:1e4);
    // whoever holds on long enough finds it a little easier, so that nobody is stuck here
    const ease=Math.max(.15,1-Math.max(0,all-8)/20);
    if(!done){hit=Math.max(0,hit-dt*7);n=Math.max(0,n-dt*(.06+.04*hard)*ease);for(;B.taps.length;B.taps.pop()){n+=.06;hit=1;kit.tone('sine',150+n*160,210+n*200,.07,.12);}
      n=Math.min(1,n);if(n>=1){done=true;kit.tone('sine',330,495,.5,.2);B.finish(S.art==='wheel'?'She\'s holding':'It\'s open');}}
    if(H){H.show(dt,n,hit,done);if(S.art==='wheel')sleet(dt,H.rough);shade(y);}else(S.art==='wheel'?wheel:hatch)(x);
    g.fillStyle='#26323c';g.fillRect(x-w/2,y+46,w,14);g.fillStyle='#ffd070';g.fillRect(x-w/2,y+46,w*n,14);g.globalAlpha=.3+hit*.6;g.beginPath();g.arc(x,y-8,30+hit*12,0,7);g.fill();g.globalAlpha=1;B.text('Tap',x,y-8,18,'#10161c');B.text(foe,x,y+84,17,'#a8c4f0');
    B.saying(dt);B.ending(dt);kit.render(dt);
  }
  if(mash)return{async load(){if(kit.cast&&kit.holdPose){H=heave(kit,S.art==='wheel'?'wheel':'hatch');try{await H.load();}catch(e){H.close();H=null;console.warn('The '+S.art+' is drawn flat:',e);}}},start,frame,key:B.key};
  let M=null,T=null;
  return{
    async load(){if(S.who&&kit.cast&&kit.holdPose){T=table(kit);try{await T.load();}catch(e){T.close();T=null;console.warn('Arm-wrestling is drawn flat:',e);}}},
    start(){M=M||match(kit,B,T,foe,hard,arms);M.start();},frame(dt){M.frame(dt);},key:e=>M&&M.key(e),close(){if(T)T.calm();}};
});
