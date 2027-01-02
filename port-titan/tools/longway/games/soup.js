// The long table. Each of them wants one thing, and the front one is served first. shake: how far your hands wander. n: how many to feed. lines: what is said meanwhile, with | between.
// With at=(a long table) on the step it is played in 3D, in the kitchen itself: room() puts a longer table there with people along both sides, and the captain runs each thing over from the
// counter at the far end. What a tap does is the same with and without it: the captain only carries out what has been tapped, in turn. Without at, or where the people cannot be drawn, it is flat().
const FOOD=[['Soup','#d8893a'],['Bread','#d9b878'],['Tea','#8a5a38'],['Nothing','#6a8290']];
// Who sits there: origin, gender, look. Nobody here has a name, and everybody has a face to eat with. The last two are for when the captain looks like one of the others
const EATERS=[['neptunian','m',1],['terran','f',1],['jovian','f',1],['terran','m',1],['uranian','m',1],['neptunian','f',1],['jovian','m',1],['terran','f',2],['uranian','f',1],['venusian','m',1]];
function room(kit){
  const{THREE:T,clamp,G}=kit,g=new T.Group(),{V,Q,here,turn,tilt,hand,lay,reach,still}=limbs(kit,g),UP=V(0,1,0),mix=(a,b,k)=>a+(b-a)*k,soft=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},near=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-dt*r));
  const TOP=.945,ROWS=[-2.5,-1,.5,2],SIDE=1.02,BACK=-5.5,HOME=[0,-4.45],seats=[],jobs=[],shake=(kit.settings.shake||0)/12;let cap=null,time=0,served=0,over=false,front=null;
  const box=(o,c,x,y,z,w,h,d)=>kit.add(o,G.box,kit.pm(c),x,y,z,w,h,d),rod=(o,c,x,y,z,r,l)=>kit.add(o,G.sc,kit.pm(c),x,y,z,r,l,r);

  /* ---------- things ---------- */
  const bowlG=new T.LatheGeometry([[0,0],[.075,0],[.085,.015],[.15,.075],[.172,.125],[.158,.125],[.135,.075],[.06,.03],[0,.03]].map(p=>new T.Vector2(...p)),18),loafG=new T.SphereGeometry(1,12,8,0,Math.PI*2,0,Math.PI/2),CLAY=[0x5a86a8,0xe8e0cc,0xb0543e,0x7a9a6a,0xd8a848,0x8a6a9a];
  const MAT={};const two=c=>MAT[c]||(MAT[c]=new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
  const steam=(o,y,s)=>{if(!kit.glow)return;for(let i=0;i<2;i++){const m=kit.glow(0xfff0dc,s,0);m.userData={y,i,s};o.add(m);(o.userData.steam=o.userData.steam||[]).push(m);}};
  // soup (0), bread (1) or tea (2), with its underside at 0. full(k) is how much of it is left
  function dish(w,n){
    const o=new T.Group();
    if(w===0){kit.add(o,bowlG,two(CLAY[n%6]),0,0,0,1);const s=rod(o,0xc8702a,0,.1,0,.143,.006),a=kit.add(o,G.ball,kit.pm(0xe8a848),.05,.1,.03,.03,.012,.025),b=kit.add(o,G.ball,kit.pm(0x7a9a4a),-.05,.1,-.04,.025,.01,.02);steam(o,.2,.3);o.full=k=>{s.position.y=.035+.065*k;s.scale.x=s.scale.z=.06+.083*k;s.visible=k>.03;a.visible=b.visible=k>.5;o.warm=k;};}
    if(w===1){rod(o,0xd8d2c4,0,.012,0,.17,.024);const l=new T.Group();l.position.y=.02;o.add(l);kit.add(l,loafG,kit.pm(0xb0702c),0,0,0,.15,.13,.1);for(const x of[-.06,0,.06])box(l,0xe8c080,x,.115-Math.abs(x)*.35,0,.016,.016,.1).rotation.y=.4;o.full=k=>{l.scale.set(.25+.75*k,1,1);l.visible=k>.03;};}
    if(w===2){const c=new T.Mesh(new T.CylinderGeometry(.068,.06,.15,14,1,true),two(0x9aa2a8));c.position.y=.075;o.add(c);rod(o,0x9aa2a8,0,.006,0,.06,.012);const h=new T.Mesh(new T.TorusGeometry(.042,.012,6,14),kit.pm(0x868e94));h.position.set(.085,.08,0);o.add(h);const s=rod(o,0x6a3c1c,0,.13,0,.063,.006);steam(o,.24,.22);o.full=k=>{s.position.y=.02+.11*k;s.visible=k>.03;o.warm=k;};}
    o.full(1);g.add(o);return o;}
  function furnish(){
    const z0=-3.35,z1=2.85,l=z1-z0,zm=(z0+z1)/2;for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(g,(i+j)%2?0x7a5232:0x8a5e3a,-.405+i*.27,.9,zm+(j-.5)*l/2,.262,.09,l/2-.008);
    for(const z of[z0+.45,zm,z1-.45]){for(const x of[-.4,.4])box(g,0x5a3a22,x,.43,z,.13,.86,.13);box(g,0x5a3a22,0,.25,z,.7,.09,.09);}box(g,0x5a3a22,0,.25,zm,.09,.09,l-.9);
    for(let i=0;i<11;i++)box(g,0x4a2e1a,(i*7%5-2)*.1,.947,z0+.5+i*.52,.03,.006,.2);
    // down the middle: candles, salt, a jug
    for(const z of[-1.75,1.25]){rod(g,0xb08a3c,0,TOP+.02,z,.1,.04);rod(g,0xf0e6c8,0,TOP+.13,z,.035,.2);kit.add(g,G.ball,kit.bas(0xffd890),0,TOP+.27,z,.024,.05,.024);if(kit.glow){const s=kit.glow(0xffc470,1.1,.5);s.position.set(0,TOP+.27,z);g.add(s);}}
    rod(g,0x5a86a8,.02,TOP+.12,-.25,.085,.24);rod(g,0xe8e0cc,-.05,TOP+.045,-.6,.035,.09);rod(g,0x4a3a30,.06,TOP+.045,-.62,.035,.09);rod(g,0xe8e0cc,.03,TOP+.045,2.4,.035,.09);
    // the counter, with what there is on it
    box(g,0x8a5e3a,0,.94,BACK-.1,3.1,.09,.8);box(g,0x5a3a22,0,.48,BACK-.1,2.9,.84,.62);for(const x of[-.95,0,.95])box(g,0x6a4528,x,.48,BACK+.22,.84,.66,.03);
    rod(g,0x59636b,-1,1.2,BACK-.15,.34,.44);rod(g,0x6f7a82,-1,1.41,BACK-.15,.36,.04);rod(g,0xc8702a,-1,1.43,BACK-.15,.31,.02);const ladle=rod(g,0xb8c0c6,-.86,1.6,BACK-.15,.016,.5);ladle.rotation.z=-.35;for(const s of[-1,1])box(g,0x59636b,-1+s*.38,1.33,BACK-.15,.1,.04,.14);
    for(const[x,y,z,r]of[[-.22,0,-.2,.3],[.16,0,-.26,-.2],[0,0,.02,.1],[-.03,.11,-.16,.5]]){const o=kit.add(g,loafG,kit.pm(0xb0702c),x,.985+y,BACK+z,.19,.14,.12);o.rotation.y=r;}
    rod(g,0xb08a3c,1,1.24,BACK-.2,.2,.5);kit.add(g,G.ball,kit.pm(0xc8a04c),1,1.5,BACK-.2,.2,.09,.2);box(g,0x6a5020,1,1.12,BACK+.03,.04,.04,.12);for(let i=0;i<4;i++)rod(g,0x9aa2a8,.58+(i%2)*.14,1.055,BACK-.25+(i>>1)*.15,.06,.14);
    for(let i=0;i<5;i++){const b=kit.add(g,bowlG,two(CLAY[i]),-.47,.985+i*.055,BACK+.02,1);b.rotation.y=i;}
    if(kit.glow){const s=kit.glow(0xfff0dc,.9,.16);s.position.set(-1,1.75,BACK-.15);g.add(s);}
    for(const[x,y,z,i,d]of[[0,3.1,-.6,.75,8],[0,2.9,-4.3,.6,7],[.6,2.6,4,.4,7]]){const k=new T.PointLight(0xffc88a,i,d);k.position.set(x,y,z);g.add(k);}}

  /* ---------- people ---------- */
  // f is the figure and o what it stands in. What is done to a bone is taken back before the next picture, because the animation only writes the bones that it moves
  function person(who,x,z,face){
    const o=new T.Group(),f=kit.buildHero(Object.assign({},who,{unarmed:true,calm:true}));o.position.set(x,0,z);o.rotation.y=Math.atan2(face.x,face.z);f.g.scale.setScalar(1.15*(who.size||1));o.add(f.g);g.add(o);f.pose('wait');g.updateWorldMatrix(true,true);
    const M={o,f,m:kit.mixers.find(x=>x.g===f.g),arm:[0,0],lean:0,yaw:0,nod:0};for(const k of['ra','rf','rh','la','lf','lh','sp','nk','hd'])if(!(M[k]=kit.findBone(f.g,BONE[k]||LEGS[k])))throw new Error('no '+k);
    M.grips=[1,-1].map(s=>kit.handRig(f.g,s>0?M.rh:M.lh,s>0?'right':'left'));if(!M.grips[0]||!M.grips[1])throw new Error('no fingers');M.own=[hand(M.rh,M.grips[0].fingers,1),hand(M.lh,M.grips[1].fingers,-1)];M.bones=['ra','rf','rh','la','lf','lh','sp','nk','hd'].map(k=>({b:M[k],pre:Q(),post:null}));
    M.look=()=>{M.face=V(Math.sin(o.rotation.y),0,Math.cos(o.rotation.y));M.right=V().crossVectors(M.face,UP);};M.look();M.at=(r,u,f)=>o.position.clone().addScaledVector(M.right,r).addScaledVector(UP,u).addScaledVector(M.face,f);M.dir=(r,u,f)=>V().addScaledVector(M.right,r).addScaledVector(UP,u).addScaledVector(M.face,f).normalize();return M;}
  function rig(M,act){const was=M.m.after;M.m.after=dt=>{for(const k of M.bones)if(k.post&&k.b.quaternion.equals(k.post))k.b.quaternion.copy(k.pre);if(was)was(dt);for(const k of M.bones)k.pre.copy(k.b.quaternion);M.f.g.updateWorldMatrix(true,true);still();M.look();act(M,dt);for(const k of M.bones)k.post=(k.post||Q()).copy(k.b.quaternion);};}
  // One arm goes w of the way from where its animation has it to this: at is what the hand is on, d along the fingers, p out of the palm, deep how far along the hand
  function arm(M,i,w,{at,d,p,thick=.03,deep=.85,out=.5,down=-.8,back=-.35,curl='cradle',shut=.4}){
    if(w<.004)return;const[a,b,c]=i?[M.la,M.lf,M.lh]:[M.ra,M.rf,M.rh],had=[a,b,c].map(x=>x.quaternion.clone()),R=M.grips[i],kd=R.palm.kd;reach(a,b,c,at.clone().addScaledVector(d,-kd*deep).addScaledVector(p,-thick-kd*.12),M.dir(i?-out:out,down,back));lay(b,c,M.own[i],d,p);
    if(w<1){[a,b,c].forEach((x,j)=>x.quaternion.copy(had[j].slerp(x.quaternion.clone(),w)));a.updateWorldMatrix(false,true);}R.apply(curl,shut*w);}
  const palm=(M,i)=>{const h=i?M.lh:M.rh,F=M.grips[i].fingers;return here(h).lerp(here(F.middle[0]),.85);};
  const bow=(M,a,side=0)=>{const ax=V().crossVectors(UP,M.face);tilt(M.sp,ax,a);if(side)tilt(M.sp,M.face,side);tilt(M.nk,ax,-a*.45+M.nod*.5);tilt(M.hd,ax,-a*.25+M.nod*.5);};
  const glance=(M,to,dt,most=1.15)=>{let a=0;if(to){const d=to.clone().sub(here(M.hd));a=clamp(Math.atan2(V().crossVectors(M.face,d).y,M.face.dot(d)),-most,most);}M.yaw=near(M.yaw,a,5,dt);turn(M.nk,Q().setFromAxisAngle(UP,M.yaw*.45));turn(M.hd,Q().setFromAxisAngle(UP,M.yaw*.45));};
  const mouth=M=>here(M.hd).addScaledVector(M.face,.17).addScaledVector(UP,.03);

  // Somebody at the table. state: '' (nothing to do), 'want', 'eat'. w is what they want or have, t how long that has been going on
  const EAT=[7.5,6,6.5,3];
  function eater(i,who){
    const s=i%2?-1:1,z=ROWS[i>>1]+(s>0?.1:-.1),M=person(who,s*SIDE,z,V(-s,0,0));kit.holdPose(M.f,'dine',M.o,.56);M.hands=[0,0];Object.assign(M,{i,s,z,state:'',w:0,t:0,meals:0,no:0,ease:Math.random()*9,spot:V(s*.33,TOP,z),plate:null});
    const c=0x805634;box(M.o,c,0,.53,-.04,.5,.07,.48);for(const x of[-.19,.19])for(const y of[-.22,.15])box(M.o,0x5a3a22,x,.25,y,.07,.5,.07);
    M.spoon=new T.Group();rod(M.spoon,0xc4ccd2,0,0,.07,.009,.2).rotation.x=Math.PI/2;kit.add(M.spoon,G.ball,kit.pm(0xc4ccd2),0,0,.19,.03,.012,.042);M.spoon.visible=false;g.add(M.spoon);M.bite=kit.add(g,G.ball,kit.pm(0xd8a860),0,0,0,.05,.035,.045);M.bite.visible=false;
    rig(M,sit);seats.push(M);return M;}
  function sit(M,dt){
    M.t+=dt;M.no=Math.max(0,M.no-dt);const st=M.state,eat=st==='eat',u=eat?M.t/EAT[M.w]:0,beat=eat&&M.w<3&&M.t>.5,per=[1.5,1.9,2.3][M.w]||2,ph=beat?((M.t-.5)%per)/per:0;
    // up to the mouth, a moment there, and down again
    const up=beat?soft(ph<.35?ph/.35:ph<.55?1:(1-ph)/.45):0,first=M===front;M.nod=near(M.nod,eat&&M.w<3?.3-.16*up:M.pat?-.12+.14*Math.sin(M.t*6):0,7,dt);M.lean=near(M.lean,beat?.14+.1*(1-up):first?.06:.02,6,dt);bow(M,M.lean+.012*Math.sin(time*1.3+M.ease));
    const other=seats[(M.i+(Math.sin(time*.21+M.ease*3)>0?1:2))%seats.length];glance(M,M.no>0?M.at(Math.sin(M.no*16)*2,1,1.4):eat&&M.w<3?null:cap&&(st==='want'||M.pat)?here(cap.hd):other&&Math.sin(time*.37+M.ease)>-.2?here(other.hd):null,dt,M.no>0?.5:1.15);
    M.hands[0]=near(M.hands[0],st==='want'||beat?1:0,7,dt);M.hands[1]=near(M.hands[1],beat&&M.w!==2?1:0,6,dt);
    if(st==='want'){const h=here(M.hd).y,late=Math.min(1,M.t/8),wv=Math.sin(time*(first?6+4*late:2)+M.ease)*(first?.1:.025);arm(M,0,M.hands[0],{at:first?M.at(.3+wv,h+.4,.14):M.at(.33+wv,h+.06,.3),d:M.dir(wv*2.2,1,.12),p:M.dir(-.1,.1,1),out:1,down:-.5,back:.1,shut:.12});}
    else if(beat){const m=mouth(M),b=M.spot,from=M.w===0?b.clone().addScaledVector(UP,.13):M.w===1?b.clone().addScaledVector(UP,.13).addScaledVector(M.right,.08):b.clone().addScaledVector(UP,.085).addScaledVector(M.right,.05),tip=from.clone().lerp(M.w===2?m.clone().addScaledVector(M.face,.09).addScaledVector(UP,-.02):m.clone().addScaledVector(M.face,.04),up);tip.y+=Math.sin(up*Math.PI)*.03;
      if(M.w===0){const d=M.dir(.42,.28,.34+.1*up),grip=tip.clone().addScaledVector(d,.19);arm(M,0,M.hands[0],{at:grip,d:M.dir(-.7,.25,.35),p:M.dir(-.3,-.75,-.3),deep:.95,thick:.01,out:.8,shut:.8,curl:'hold'});M.spoon.position.copy(palm(M,0));M.spoon.lookAt(g.localToWorld(tip.clone()));}
      if(M.w===1){arm(M,0,M.hands[0],{at:tip,d:M.dir(-.65,.25+.4*up,.5-.6*up),p:M.dir(-.3,-.3,-1),thick:.02,deep:1,out:.8,shut:.7});M.bite.position.copy(palm(M,0)).addScaledVector(M.dir(-.3,.1,-.8),.05);}
      if(M.w===2){arm(M,0,M.hands[0],{at:tip,d:M.dir(-.45,.15,.75),p:M.dir(-1,0,-.35),thick:.06,deep:.8,out:.8,shut:.75});const k=Math.min(1,M.hands[0]*1.2)*Math.min(1,up*4);M.plate.position.copy(b).lerp(palm(M,0).addScaledVector(M.dir(-1,0,-.35),.07).addScaledVector(UP,-.08),k);M.plate.quaternion.setFromAxisAngle(M.right,.75*Math.max(0,up-.7)/.3*.8);}
      M.plate.full(clamp(1.06-u*1.1,0,1));}
    arm(M,1,M.hands[1],{at:M.spot.clone().addScaledVector(M.right,-.2).addScaledVector(UP,.06),d:M.dir(.25,-.1,1),p:M.dir(1,-.15,0),shut:.3});
    M.spoon.visible=M.w===0&&beat&&M.hands[0]>.5;M.bite.visible=M.w===1&&beat&&M.hands[0]>.5&&ph<.6;
    if(eat&&u>=1){M.state='';M.t=0;if(M.plate)M.plate.full(0);}}

  /* ---------- the captain ---------- */
  const lane=1.98,PICK=[-.66,0,.6,0];
  // what each job is made of: where to go, and what to do there
  const plan=j=>{const s=j.M.s,z=j.M.z-.72;return[...(j.w<3?[{go:[PICK[j.w],BACK+.78],face:Math.PI},{act:'take',s:.34}]:[]),{go:[s*1.35,-4.1],by:1},{go:[s*lane,Math.min(z,-3.3)],by:1},{go:[s*lane,z-.25],by:1},{go:[s*1.58,z],face:Math.atan2(-s*.8,.5)},{act:j.w<3?'give':'pat',s:j.w<3?.62:1},{go:[s*lane,z-.3],by:1},{go:[s*lane,-3.5],by:1},{act:'done',s:0}];};
  let job=null,step=0,t=0,speed=0,moving=false,item=null,hold=0,lean=0,wipe=0,yawTo=0,ends=null;const pos=V(HOME[0],0,HOME[1]);
  function carry(M,dt){
    const a=ends,w=job&&job.w,give=a==='give',k=give?soft(clamp(t/.3,0,1)):0,take=a==='take'?soft(t/.22):0,back=give?soft(clamp((t-.36)/.26,0,1)):0,pat=a==='pat'?Math.min(soft(t/.25),soft((1-t)/.25)):0;
    hold=near(hold,item||take>.3?1:0,item?14:9,dt);lean=near(lean,a==='take'?.3:give?.62*(1-back):pat*.3,11,dt);const run=Math.min(1,speed/5);bow(M,lean+.1*run-(item?.05:0),give?0:.03*Math.sin(time*9)*run*shake);
    const m=job&&(a==='give'||a==='pat')?here(job.M.hd):null;glance(M,m||(front&&!item&&!moving?here(front.hd):null),dt,.9);
    // the bowl goes with the running, and less steadily the more the hands shake
    const bob=Math.sin(time*19)*.012*run,sh=(.35+shake)*.5*(item?1:0),sway=Math.sin(time*13)*.02*sh,ch=here(M.sp).y-.0,c=M.at(sway,ch+.12+bob,.5);if(a==='take')c.lerp(V(PICK[w],1.05,BACK+.24),take*(t<.2?1:1-soft((t-.2)/.14)));
    if(item&&give&&!job.down)c.lerp(job.M.spot,k);
    if(item){item.position.copy(c);item.rotation.set(Math.sin(time*17)*.09*sh,M.o.rotation.y,Math.cos(time*15)*.11*sh);}
    const wide=[.15,.16,.075][w]||.15,on=item?c:job&&job.down&&give?job.M.spot.clone().lerp(M.at(0,1.3,.4),back):c,hw=hold*(job&&job.down?1-back:1);
    for(const i of[0,1]){const s=i?-1:1;arm(M,i,hw,{at:on.clone().addScaledVector(M.right,s*wide).addScaledVector(UP,w===2?.07:w===1?.01:.06),d:M.dir(-s*.38,-.02-lean*.3,1),p:w===1?M.dir(-s*.3,1,.1):M.dir(-s,.38,.12),thick:.02,out:.7,shut:.35});}
    if(pat>.01){const i=job.M.s>0?0:1,sh2=here(job.M.la).lerp(here(job.M.ra),.5).lerp(here(i?job.M.ra:job.M.la),0),b=here(M.o).distanceTo(here(job.M.la))<here(M.o).distanceTo(here(job.M.ra))?job.M.la:job.M.ra,n=here(b).lerp(sh2,.2).addScaledVector(UP,.1+.02*Math.max(0,Math.sin(t*16)));arm(M,1-i,pat,{at:n,d:M.dir(0,-.15,1),p:V(0,-1,0),thick:.0,out:.8,down:-.4,shut:.25});}
    if(wipe>.01){const h=here(M.hd).addScaledVector(M.face,.16).addScaledVector(UP,.17);arm(M,0,soft(wipe),{at:h.addScaledVector(M.right,Math.sin(time*3.4)*.07),d:M.dir(-1,.1,.05),p:M.dir(0,0,-1),thick:.02,out:1,down:-.1,back:.4,shut:.15});}}
  function walk(dt){
    const M=cap;if(!job&&jobs.length){job=jobs[0];job.steps=plan(job);step=0;t=0;}
    const S=job?job.steps[step]:{go:HOME,face:0,rest:1};let goal=0;ends=S.act||null;
    if(S.act){t+=dt*hurry();if(S.act==='take'&&t>.2&&!item)item=dish(job.w,job.n);
      if(S.act==='give'&&t>.3&&!job.down){job.down=true;const e=job.M;if(e.plate)g.remove(e.plate);e.plate=item;item.position.copy(e.spot);item.rotation.set(0,e.s>0?Math.PI:0,0);item=null;eats(e);kit.noise(.06,.12,900);kit.tone('sine',620,480,.06,.05);}
      if(S.act==='pat'&&!job.down){job.down=true;job.M.pat=true;}
      if(t>=S.s){t=0;step++;if(S.act==='pat'){job.M.pat=false;eats(job.M);}if(S.act==='done'){jobs.shift();job=null;}}}
    else{const dx=S.go[0]-pos.x,dz=S.go[1]-pos.z,d=Math.hypot(dx,dz);if(d<(S.by?.55:.05)){if(!S.rest){if(S.by)step++;else if(Math.abs(off(S.face-M.o.rotation.y))<.5){step++;t=0;}}goal=S.by?5:0;if(!S.by)yawTo=S.face;if(S.rest)speed=0;}
      else{goal=Math.min((item?5.4:6.4)*hurry(),S.by?99:1+d*7);yawTo=!S.by&&d<.45?S.face:Math.atan2(dx,dz);const v=Math.min(d,speed*dt);pos.x+=dx/d*v;pos.z+=dz/d*v;}}
    speed=near(speed,goal,goal>speed?9:16,dt);const go=speed>.5;if(go!==moving){moving=go;M.f.pose(go?'run':'wait');}if(go&&M.f.pace)M.f.pace(Math.max(2.4,speed));
    M.o.position.copy(pos);M.o.rotation.y+=off(yawTo-M.o.rotation.y)*(1-Math.exp(-dt*13));wipe=near(wipe,over&&!job&&!moving?1:0,4,dt);}
  const off=a=>Math.atan2(Math.sin(a),Math.cos(a)),hurry=()=>1+.45*Math.max(0,jobs.length-1),eats=e=>{e.state='eat';e.t=0;e.meals++;served++;};

  const v=new T.Vector3();
  return{
    async load(){
      if(!kit.thing)throw new Error('no table');const people=EATERS.map(([race,gender,look])=>({name:'',race,gender,look})).filter(w=>['race','gender','look'].some(k=>w[k]!==kit.me[k])).slice(0,8);await kit.ready([kit.me,...people]);kit.thing.visible=false;
      // whichever way the table faces, this one runs away from the range
      g.rotation.y=-kit.root.rotation.y;kit.root.add(g);furnish();g.updateWorldMatrix(true,true);still();people.forEach((w,i)=>eater(i,w));cap=person(kit.me,...HOME,V(0,0,1));rig(cap,carry);for(let i=0;i<12;i++)for(const M of[...seats,cap])M.m.after(.03);},
    close(){kit.root.remove(g);},
    start(){jobs.length=0;if(item)g.remove(item);job=item=front=null;step=t=speed=served=wipe=0;over=false;pos.set(HOME[0],0,HOME[1]);yawTo=0;cap.o.rotation.y=0;for(const M of seats){if(M.plate)g.remove(M.plate);Object.assign(M,{plate:null,state:'',t:0,meals:0,no:0,pat:false});}},
    // a seat for somebody who wants w, or null while all of them are busy. Whoever has had least comes first
    ask(w){const l=seats.filter(M=>!M.state&&(M.t>1.5||!M.meals)).sort((a,b)=>a.meals-b.meals),f=l.filter(M=>M.meals===l[0].meals),M=f[Math.floor(Math.random()*f.length)];if(M){M.state='want';M.w=w;M.t=0;}return M||null;},
    bring(M,w){jobs.push({M,w,n:served+jobs.length});M.state='wait';M.t=0;},refuse(M){M.no=.8;},
    get full(){return jobs.length>2;},get served(){return served;},end(){over=true;},
    // where the words of somebody go on the screen
    spot(M){v.copy(here(M.hd));v.y+=.42;g.localToWorld(v).project(kit.camera);return[(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight];},
    show(dt,first){
      time+=dt;front=first;still();walk(dt);for(const o of[item,...seats.map(M=>M.plate)])if(o&&o.userData.steam)for(const m of o.userData.steam){const k=(time*.45+m.userData.i*.5)%1;m.position.set(Math.sin(time*1.3+m.userData.i*3)*.03,m.userData.y+k*.3,0);m.scale.setScalar(m.userData.s*(.6+k));m.material.opacity=.16*Math.sin(k*Math.PI)*(o.warm||0);}
      const C=kit.camera,wide=clamp(innerWidth/innerHeight,.45,1.7),k=clamp((wide-.5)/1,0,1),eye=V(mix(.35,2.4,k)+Math.sin(time*.2)*.12,mix(3.55,3.1,k),mix(7.3,5.2,k)),look=V(mix(0,.1,k),mix(.35,.55,k),mix(-.55,-1.3,k));g.localToWorld(eye);g.localToWorld(look);C.position.copy(eye);C.up.set(0,1,0);C.lookAt(look);const fov=mix(56,48,k);if(C.fov!==fov){C.fov=fov;C.updateProjectionMatrix();}C.updateMatrixWorld();},
  };
}
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,N=S.n||18,L=String(S.lines||'').split('|').filter(Boolean);let q,fed,t,done,wob,R=null,said;
  const one=()=>{const r=Math.random(),w=r<.5?0:r<.75?1:r<.92?2:3,at=R&&R.ask(w);if(R&&!at)return;q.push({w,t:0,at,c:['#7f9fd8','#e0b090','#7fb870','#e8cf80','#c98a4a','#c8703a'][Math.floor(Math.random()*6)]});};
  function start(){if(R)R.start();q=[];fed=0;t=0;done=false;wob=0;said=L.slice();one();B.begin();B.say('Give them what they are holding out for',4);}
  const spot=i=>[B.w*(i+.5)/4+Math.sin(B.t*7+i*2)*wob*.35,B.h*.84+Math.cos(B.t*9+i*2)*wob*.8];
  function flat(){
    g.fillStyle='#1c130d';g.fillRect(0,0,B.w,B.h);const k=g.createRadialGradient(B.w/2,B.h*.4,20,B.w/2,B.h*.4,B.h*.6);k.addColorStop(0,'rgba(255,170,80,.3)');k.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=k;g.fillRect(0,0,B.w,B.h);
    g.fillStyle='#4a3322';g.fillRect(0,B.h*.62,B.w,B.h*.05);q.slice(0,5).reverse().forEach((p,r)=>{const i=Math.min(5,q.length)-1-r,x=B.w*(.5+i*.17*(i%2?-1:1)*.9),s=i?.62:1,y=B.h*(i?.44:.5);g.globalAlpha=i?.55:1;g.fillStyle=p.c;g.beginPath();g.arc(x,y-46*s,24*s,0,7);g.fill();g.fillStyle='#34404c';g.fillRect(x-34*s,y-22*s,68*s,74*s);if(!i){g.fillStyle='#f4ead8';g.beginPath();g.arc(x+74,y-76,38,0,7);g.fill();B.text(FOOD[p.w][0],x+74,y-76,15,'#3a2616');if(p.t>6)B.text('...',x,y-84,24,'#ffb0a0');}g.globalAlpha=1;});}
  // what each of them asks for, over their heads. The one to serve now is the large one
  function wants(){
    const put=[];for(const[i,p]of[...q.entries()].reverse()){const [px,py]=R.spot(p.at),big=!i,h=big?34:24,w=big?[66,72,54,90][p.w]:[46,50,38,62][p.w],no=p.at.no>0?Math.sin(p.at.no*40)*6:0,x=Math.max(w/2+6,Math.min(B.w-w/2-6,px))+no;let y=Math.max(B.h*.12,py-h/2-6+(big?Math.sin(B.t*4)*2:0));
      if(!big)for(const o of put)if(Math.abs(o[0]-x)<(o[2]+w)/2&&Math.abs(o[1]-y)<h+2)y=o[1]-h-4;put.push([x,y,w]);
      g.globalAlpha=big?1:.72;g.fillStyle=big?'#fff3dc':'#cdbfa8';g.beginPath();g.moveTo(x-7,y+h/2-1);g.lineTo(px+no,y+h/2+9);g.lineTo(x+7,y+h/2-1);g.fill();const r=h/2;g.beginPath();g.moveTo(x-w/2+r,y-r);g.arcTo(x+w/2,y-r,x+w/2,y+r,r);g.arcTo(x+w/2,y+r,x-w/2,y+r,r);g.arcTo(x-w/2,y+r,x-w/2,y-r,r);g.arcTo(x-w/2,y-r,x+w/2,y-r,r);g.fill();
      if(big){g.lineWidth=3;g.strokeStyle=p.t>6?'#ff8a5a':'#ffb04a';g.stroke();}B.text(FOOD[p.w][0],x,y+1,big?17:13,'#3a2616');g.globalAlpha=1;}}
  function frame(dt){
    B.t+=dt;if(!done){t+=dt;wob+=((S.shake||0)*(1-.5*fed/N)*3*(.6+.4*Math.sin(t*.7))-wob)*dt;if(q.length<(R?4:5)&&Math.random()<dt*(.5+fed*.03)&&fed+q.length<N)one();if(!q.length&&fed<N)one();q.forEach(p=>{p.t+=dt;});
      for(;B.taps.length;){const[x,y]=B.taps.shift();let i=-1,near=Math.min(60,B.w*.15);for(let j=0;j<4;j++){const s=spot(j),d=Math.hypot(x-s[0],y-s[1]);if(d<near){near=d;i=j;}}if(i<0||!q.length||R&&R.full)continue;
        if(q[0].w===i){const p=q.shift();if(R)R.bring(p.at,i);fed++;kit.tone('sine',330+fed*9,440+fed*9,.12,.16);if(said.length&&fed%Math.max(1,Math.floor(N/(L.length+1)))===0)B.say(said.shift(),4);}else{q[0].t+=3;if(R)R.refuse(q[0].at);kit.tone('square',150,110,.1,.07);}}
      if(fed>=N&&(!R||R.served>=N)){done=true;if(R)R.end();kit.tone('sine',440,660,.5,.16);B.finish('Everybody has been fed');}}
    if(R){R.show(dt,q.length?q[0].at:null);g.clearRect(0,0,B.w,B.h);const k=g.createLinearGradient(0,B.h*.7,0,B.h);k.addColorStop(0,'rgba(16,10,6,0)');k.addColorStop(.4,'rgba(16,10,6,.6)');g.fillStyle=k;g.fillRect(0,B.h*.7,B.w,B.h*.3);if(B.words[1]>0){g.globalAlpha=Math.min(1,B.words[1]*1.4);g.fillStyle='rgba(16,10,6,.66)';g.fillRect(0,B.h*.2-30,B.w,60);g.globalAlpha=1;}wants();}else flat();
    for(let i=0;i<4;i++){const[x,y]=spot(i);g.globalAlpha=R&&R.full?.55:1;g.fillStyle=FOOD[i][1];g.beginPath();g.arc(x,y,Math.min(44,B.w*.11),0,7);g.fill();B.text(FOOD[i][0],x,y,15,'#fff');}g.globalAlpha=1;B.text((R?R.served:fed)+' of '+N,B.w/2,B.h*.95,16,'#c8b898');B.saying(dt);B.ending(dt);kit.render(dt);
  }
  return{async load(){if(kit.thing&&kit.holdPose&&kit.handRig){R=room(kit);try{await R.load();}catch(e){R.close();kit.thing.visible=true;R=null;console.warn('The long table is drawn flat:',e);}}},start,frame,key:B.key};
});
