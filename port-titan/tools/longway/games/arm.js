// Two games in one. Arm-wrestling: tap when the ring closes, and press and hold while the other one surges. With mash=1 in the settings: tap as fast as you can, to lift or turn
// something heavy (art=hatch or art=wheel).
// who=ID in the settings is one of the story's characters: the two then sit at a table as 3D people, in the open floor in front of the place the step names (at), and the people in
// watch=ID+ID stand by. table() is all of that. Their arms have no animation: pull() works the joints out from the score (n: 1 you win, -1 they do) in every picture.
// Without who, or where the people cannot be drawn, it is played with two plain arms.
function table(kit){
  const{THREE:T,clamp}=kit,S=kit.settings,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),X=V(1,0,0),Z=V(0,0,1),TOP=.945,LIFT=.05,men=[],crowd=[],g=new T.Group();
  const at=o=>o.getWorldPosition(V()),turnOf=o=>o.getWorldQuaternion(Q());
  // all of this is worked out in the space of g, which is moved and turned with the floor
  const space={p:V(),q:Q(),i:Q()},here=o=>at(o).sub(space.p).applyQuaternion(space.i);
  const turn=(o,q)=>{const w=space.q.clone().multiply(q).multiply(space.i),p=turnOf(o.parent);o.quaternion.premultiply(p.clone().invert().multiply(w).multiply(p));o.updateWorldMatrix(false,true);};
  const tilt=(o,ax,a)=>turn(o,Q().setFromAxisAngle(ax,a)),aim=(o,kid,d)=>turn(o,Q().setFromUnitVectors(here(kid).sub(here(o)).normalize(),d.clone().normalize()));
  const basis=(a,b)=>{const c=V().crossVectors(a,b).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,V().crossVectors(c,a),c));};
  const BONE={ra:/right.?arm$/i,rf:/right.?fore.?arm$/i,rh:/right.?hand$/i,la:/left.?arm$/i,lf:/left.?fore.?arm$/i,lh:/left.?hand$/i,sp:/spine$/i,nk:/neck$/i};
  // s: 1 on the near side of the table (you), -1 on the other
  function sit(who,s){
    const seat=new T.Group(),f=kit.buildHero(Object.assign({},who,{unarmed:true,calm:true}));seat.position.z=s*.78;seat.rotation.y=s>0?Math.PI:0;g.add(seat);f.g.scale.setScalar(1.15*(who.size||1));seat.add(f.g);f.pose('wait');g.updateWorldMatrix(true,true);kit.holdPose(f,'dine',seat,.5);
    const m=kit.mixers.find(x=>x.g===f.g),M={s,f,seat,m,lean:.7,grip:kit.handRig(f.g,kit.findBone(f.g,BONE.rh),'right'),flat:kit.handRig(f.g,kit.findBone(f.g,BONE.lh),'left')};for(const k in BONE)if(!(M[k]=kit.findBone(f.g,BONE[k])))throw new Error('no '+k);
    if(!M.grip||!M.flat)throw new Error('no fingers');
    // the hand in its own axes: d along the fingers, n out of the palm
    const hand=(h,F,side)=>{const l=o=>h.worldToLocal(at(o)),d=V();for(const k of['index','middle','ring','pinky'])if(F[k])d.add(l(F[k][0]));d.normalize();const a=l(F.index[0]).sub(l(F.pinky[0]));a.addScaledVector(d,-a.dot(d)).normalize();return basis(d,side>0?V().crossVectors(a,d):V().crossVectors(d,a)).invert();};
    M.R=hand(M.rh,M.grip.fingers,1);M.L=hand(M.lh,M.flat.fingers,-1);
    const stool=(c,y,w,h)=>kit.add(seat,kit.G.box,kit.pm(c),0,y,-.04,w,h,w);stool(0x805634,.47,.5,.07);for(const[x,z]of[[-.18,-.22],[.18,-.22],[-.18,.14],[.18,.14]])kit.add(seat,kit.G.box,kit.pm(0x5a3a22),x,.22,z,.07,.44,.07);
    // as far forward, and as near, as it takes for the elbow to be on the wood
    const was=m.after;m.after=dt=>{if(was)was(dt);if(M.on)pull(M);};m.mixer.update(.02);if(was)was(.02);g.updateWorldMatrix(true,true);const keep=M.sp.quaternion.clone(),up=here(M.ra).distanceTo(here(M.rf));
    for(M.lean=.45;M.lean<1;M.lean+=.05){M.sp.quaternion.copy(keep);tilt(M.sp,X,-s*M.lean);const d=elbow(s).sub(here(M.ra));if(Math.abs(d.y)<up*.55)break;}
    {const d=elbow(s).sub(here(M.ra)),flat=Math.sqrt(Math.max(.01,up*up*.97-d.x*d.x-d.y*d.y));seat.position.z+=d.z+s*flat;}M.sp.quaternion.copy(keep);M.on=true;return M;}
  const elbow=s=>V(s*.07,TOP+LIFT,s*.25);let n=0,strain=0,jolt=0,time=0;
  function pull(M){
    const{s}=M;space.p.copy(at(g));space.q.copy(turnOf(g));space.i.copy(space.q).invert();const a=clamp(n,-1,1.14)*1.42,mine=n*s,wob=(k,f)=>Math.sin(time*f+k+s)*strain,up=here(M.ra).distanceTo(here(M.rf)),low=here(M.rf).distanceTo(here(M.rh));
    // the back: over the table, toward the side the arm is pushed to, and harder when it is losing
    tilt(M.sp,X,-s*(M.lean+.05*strain+.04*Math.max(0,-mine)+wob(0,23)*.006));tilt(M.sp,Z,n*.16+s*.05*strain*Math.sin(time*2.1+s));tilt(M.nk,X,s*(M.lean*.62-.14*Math.max(0,-mine)-.12*strain));tilt(M.nk,Z,wob(2,31)*.012-n*.1);
    const e=elbow(s),c=Math.cos(a),sn=Math.sin(a),spin=v=>V(v.x*c-v.y*sn,v.x*sn+v.y*c,v.z);
    aim(M.ra,M.rf,e.clone().sub(here(M.ra)));const from=here(M.rf);
    // the two wrists, side by side across the middle line, turning together about the line between the elbows
    const dz=s*.07,high=Math.sqrt(Math.max(.01,low*low-(from.z-dz)**2)),tall=Math.min(high,HIGH),w=spin(V(s*.045+wob(1,37)*.004,tall,0));w.y=Math.max(w.y,.03);w.add(V(0,TOP+LIFT,dz));aim(M.rf,M.rh,w.clone().sub(from));
    lay(M.rf,M.rh,M.R,spin(V(-s*.12,.74,-s*.66).normalize()),spin(V(-s,0,0)));M.grip.apply('cradle',.9);
    // the other hand holds the edge of the table
    const S0=here(M.la),to=V(-s*.36,TOP+.045,s*.27),d=to.sub(S0),l1=S0.distanceTo(here(M.lf)),l2=here(M.lf).distanceTo(here(M.lh)),D=Math.min(d.length(),(l1+l2)*.985);d.normalize();const k=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),out=V(-s,.1,s*.35);out.addScaledVector(d,-out.dot(d)).normalize();
    aim(M.la,M.lf,d.clone().multiplyScalar(k).addScaledVector(out,Math.sqrt(1-k*k)));aim(M.lf,M.lh,S0.addScaledVector(d,D).sub(here(M.lf)));lay(M.lf,M.lh,M.L,V(s*.55,0,-s*.8).normalize(),V(0,-1,0));M.flat.apply('cradle',.25+.35*strain);}
  // turns a hand so that its fingers point along d and its palm faces p. Half of the twist goes to the forearm, as in a real one.
  function lay(fore,hand,own,d,p){
    const flat=p.clone().addScaledVector(d,-p.dot(d)).normalize(),want=space.q.clone().multiply(basis(d,flat)).multiply(own),line=at(hand).sub(at(fore)).normalize();
    const r=want.clone().multiply(turnOf(hand).invert()),t=2*Math.atan2(V(r.x,r.y,r.z).dot(line),r.w),half=Math.atan2(Math.sin(t),Math.cos(t))*.5,pq=turnOf(fore.parent);
    fore.quaternion.premultiply(pq.clone().invert().multiply(Q().setFromAxisAngle(line,half)).multiply(pq));fore.updateWorldMatrix(false,true);hand.quaternion.copy(turnOf(hand.parent).invert().multiply(want));hand.updateWorldMatrix(false,true);}
  let HIGH=.3;
  function build(){
    const b=(c,x,y,z,w,h,d)=>kit.add(g,kit.G.box,kit.pm(c),x,y,z,w,h,d);for(let i=0;i<4;i++)b(i%2?0x7a5232:0x8a5e3a,0,.9,-.27+i*.18,1.25,.09,.172);for(const x of[-.5,.5])for(const z of[-.24,.24])b(0x5a3a22,x,.43,z,.1,.86,.1);b(0x5a3a22,0,.3,0,1,.07,.07);
    const cup=(x,z)=>{kit.add(g,kit.G.cyl,kit.pm(0x9aa2a8),x,TOP+.06,z,.055,.12);};cup(-.5,.12);cup(-.44,-.16);
    const lamp=new T.PointLight(0xffc88a,.35,7);lamp.position.set(.7,2.5,.5);g.add(lamp);}
  return{
    async load(){
      const foe=S.who&&kit.cast(S.who),by=String(S.watch||'').split('+').map(i=>i&&kit.cast(i)).filter(Boolean);if(!foe)throw new Error('nobody');await kit.ready([kit.me,foe,...by]);
      // in front of the place that the step names, and not on the tables there
      g.position.z=kit.settings.ahead==null?4:+kit.settings.ahead;kit.root.add(g);build();g.updateWorldMatrix(true,true);space.p.copy(at(g));space.q.copy(turnOf(g));space.i.copy(space.q).invert();
      men.push(sit(kit.me,1),sit(foe,-1));HIGH=Math.min(...men.map(M=>{const l=here(M.rf).distanceTo(here(M.rh));return Math.sqrt(Math.max(.01,l*l-.18*.18));}));
      by.forEach((w,i)=>{const o=new T.Group(),f=kit.buildHero(Object.assign({},w,{unarmed:true,calm:true}));o.position.set(-1.3,0,i?-.72:.3);o.rotation.y=Math.PI/2+(i?-.3:.1);f.g.scale.setScalar(1.15*(w.size||1));o.add(f.g);g.add(o);f.pose('wait');crowd.push(f);});
      for(let i=0;i<20;i++)for(const M of men)M.m.after(.03);},
    close(){kit.root.remove(g);},
    cheer(){for(const f of crowd)f.pose('celebrate');},calm(){for(const f of crowd)f.pose('wait');},
    hit(k){jolt=k;},
    // score, how hard both are pushing (0 to 1), and the camera: from your side of the table, a little nearer when it is close
    show(dt,score,push){
      time+=dt;n+=(score-n)*(1-Math.exp(-dt*9));strain+=(push-strain)*(1-Math.exp(-dt*6));jolt=Math.max(0,jolt-dt*2.5);const C=kit.camera,wide=clamp(innerWidth/innerHeight,.45,1.6),far=(wide<1?1.7+(1-wide)*1.75:1.7-.55*(wide-1))-.1*strain,a=CAM.turn+Math.sin(time*.23)*.03,sh=(jolt*jolt*.03+strain*.0025);
      const eye=V(Math.cos(a)*far,CAM.up+(far-1.5)*.35+Math.sin(time*53)*sh,Math.sin(a)*far),look=V(-.05,wide<1?.98:1.02,CAM.z);g.localToWorld(eye);g.localToWorld(look);C.position.copy(eye);C.up.set(0,1,0);C.lookAt(look);if(C.fov!==48){C.fov=48;C.updateProjectionMatrix();}},
  };
}
const CAM={turn:.4,up:1.78,z:.02};
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,foe=S.foe||'Them',mash=!!S.mash,hard=S.hard||3;let n,t,on,hit,done,mine,all,last,surge,tired,next,held,T=null;
  // she surges when you get this far. WARN: the time there is to put a finger down
  const MARKS=[.25,.55,.8],WARN=.7,LAST=2.1;
  async function load(){if(mash||!S.who||!kit.cast||!kit.holdPose)return;const made=table(kit);try{await made.load();T=made;}catch(e){made.close();console.warn('Arm-wrestling is drawn flat:',e);}}
  function start(){surge=0;tired=0;next=0;held=0;if(T)T.calm();n=0;t=0;on=0;hit=0;done=false;mine=0;all=0;last=-9;B.begin();B.say(mash?'Tap anywhere, as fast as you can':'Tap when the ring closes',mash?4:3);}
  function arms(x){g.save();g.translate(x,B.h*.42);g.fillStyle='#3a2a1e';g.fillRect(-B.w*.4,40,B.w*.8,14);g.rotate(Math.max(-1.1,Math.min(1.1,n*1.1)));for(const[d,c]of[[-1,'#c9a080'],[1,'#5f86c8']]){g.strokeStyle=c;g.lineWidth=30;g.lineCap='round';g.beginPath();g.moveTo(d*B.w*.18,40);g.lineTo(d*6,-70);g.stroke();}g.fillStyle='#d8b494';g.beginPath();g.arc(0,-76,25+hit*4,0,7);g.fill();g.restore();}
  // a steel lid that comes up, with light under it, and two hands on the edge
  function hatch(x){const w=Math.min(300,B.w*.74),y=B.h*.5,up=n*B.h*.17+hit*4;g.fillStyle='#10161c';g.fillRect(x-w/2,y-8,w,26);g.fillStyle='rgba(255,214,140,'+(.25+n*.6)+')';g.fillRect(x-w/2+8,y+8-up,w-16,up);g.fillStyle='#4c5a66';g.fillRect(x-w/2-16,y+10,w+32,20);
    g.fillStyle='#7c8b98';g.fillRect(x-w/2,y-34-up,w,42);g.fillStyle='#9fb0bd';g.fillRect(x-w/2,y-34-up,w,7);g.fillStyle='#39444e';for(let i=0;i<7;i++){g.beginPath();g.arc(x-w/2+18+i*(w-36)/6,y-13-up,4.5,0,7);g.fill();}
    g.fillStyle='#d8b494';for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*w*.24,y+8-up,24,12,0,0,7);g.fill();g.fillStyle='#c9a080';g.fillRect(x+d*w*.24-13,y+12-up,26,B.h*.1+up);g.fillStyle='#d8b494';}}
  function wheel(x){const r=Math.min(130,B.w*.3);g.save();g.translate(x,B.h*.4);g.rotate(n*Math.PI*1.5+(hit-.5)*.05);g.strokeStyle='#8a5c36';g.lineCap='round';g.lineWidth=12;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*r*1.28,Math.sin(a)*r*1.28);g.stroke();}g.strokeStyle='#a87448';g.lineWidth=20;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.fillStyle='#d8a860';g.beginPath();g.arc(0,0,24,0,7);g.fill();g.fillStyle='#ffd070';g.beginPath();g.arc(0,-r,8,0,7);g.fill();g.restore();}
  function frame(dt){
    B.t+=dt;all+=dt;g.clearRect(0,0,B.w,B.h);if(!T){g.fillStyle='rgba(8,10,14,.72)';g.fillRect(0,0,B.w,B.h);}const x=B.w/2,y=T?B.h-Math.min(150,B.h*.24):B.h*.64,beat=Math.max(.75,1.15-mine*.02);
    // whoever holds on long enough finds it a little easier, so that nobody is stuck here
    const ease=Math.max(.15,1-Math.max(0,all-8)/20);
    if(!done){t+=dt;hit=Math.max(0,hit-dt*(mash?7:3));
      if(mash){n=Math.max(0,n-dt*(.06+.04*hard)*ease);for(;B.taps.length;B.taps.pop()){n+=.06;hit=1;kit.tone('sine',150+n*160,210+n*200,.07,.12);}}
      else if(surge>0){
        // a surge: a finger that stays down holds the arm, and without one it goes
        surge-=dt;B.taps.length=0;if(surge<LAST){held=B.down;n-=dt*(held?.035:.34)*ease;hit=held?1:0;if(Math.random()<dt*9)kit.noise(.12,held?.05:.09,held?260:150);}
        if(surge<=0){tired=2.8;t=beat*.2;last=-9;B.say(held?'Now, while they\'re tired!':'Hold next time. Now tap!',2);}}
      else{on=t/beat%1;tired=Math.max(0,tired-dt);n-=dt*(tired?0:.04+.01*hard)*ease;
        for(;B.taps.length;B.taps.pop()){const k=on,good=(k>.64||k<.14)&&t-last>beat*.6;mine++;if(good){last=t;n+=tired?.2:.15;hit=1;kit.tone('sine',200+n*120,320+n*160,.12,.2);}else if(t>.35&&t-last>.25){n-=.1*ease;if(mine%8===0)B.say('One tap, when the ring is small',3);kit.tone('square',110,80,.1,.08);}}
        if(next<MARKS.length&&n>=MARKS[next]){next++;n=Math.min(n,.93);surge=WARN+LAST;B.down=false;B.say('Press and hold!',1.6);kit.tone('sawtooth',90,150,.5,.16);}}
      n=Math.max(-.85,Math.min(1,n));if(n>=1){done=true;if(T){T.hit(1);T.cheer();kit.noise(.25,.5,220);}kit.tone('sine',330,495,.5,.2);B.finish(mash?S.art==='wheel'?'She\'s holding':'It\'s open':'You win');}}
    if(T)T.show(dt,done?1.14:n,done?0:surge>0&&surge<LAST?1:.3+hit*.3);else(mash?S.art==='wheel'?wheel:hatch:arms)(x);
    if(T){const k=g.createLinearGradient(0,y-120,0,B.h);k.addColorStop(0,'rgba(6,8,12,0)');k.addColorStop(.6,'rgba(6,8,12,.66)');g.fillStyle=k;g.fillRect(0,y-120,B.w,B.h-y+120);if(B.words[1]>0){g.globalAlpha=Math.min(1,B.words[1]*1.4);g.fillStyle='rgba(6,8,12,.6)';g.fillRect(0,B.h*.2-26,B.w,52);g.globalAlpha=1;}}
    if(mash){const w=B.w*.7;g.fillStyle='#26323c';g.fillRect(x-w/2,y+46,w,14);g.fillStyle='#ffd070';g.fillRect(x-w/2,y+46,w*n,14);g.globalAlpha=.3+hit*.6;g.beginPath();g.arc(x,y-8,30+hit*12,0,7);g.fill();g.globalAlpha=1;B.text('Tap',x,y-8,18,'#10161c');B.text(foe,x,y+84,17,'#a8c4f0');}
    else if(!done||!T){const near=on>.64||on<.14,low=T?y+2:B.h*.8,w=Math.min(300,B.w*.7);
      if(surge>0){const r=44+Math.sin(B.t*(held?30:11))*(held?1.5:5);g.fillStyle=held?'#ffb04a':'#ff6a4a';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#ffe2ae';g.beginPath();g.arc(x,y,54,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,surge/LAST));g.stroke();B.text('Hold',x,y,20,'#1c0d06');}
      else{g.lineWidth=5;g.strokeStyle=near?'#ffd070':'#9ab0bc';g.beginPath();g.arc(x,y,34+70*(1-on),0,7);g.stroke();g.fillStyle='#ffd070';g.globalAlpha=.35+hit*.6;g.beginPath();g.arc(x,y,30,0,7);g.fill();g.globalAlpha=1;}
      B.text('You',T?x-Math.min(190,B.w*.36):x-B.w*.3,low,17);B.text(foe,T?x+Math.min(190,B.w*.36):x+B.w*.3,low,17,'#a8c4f0','system-ui,sans-serif','center',96);}
    B.saying(dt);B.ending(dt);kit.render(dt);
  }
  return{load,start,frame,key:B.key,close(){if(T)T.calm();}};
});
