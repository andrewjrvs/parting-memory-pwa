// First person: defenses, duels and whole floors.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- first person defense ----------
   The story step "defend" turns a floor into a shooter for as long as it takes: the player picks one of the crew, moves freely and holds the
   thing on the tiles lettered "guard" against "waves" of enemies who come in on the tiles lettered "from". Everything runs in fpStep(), on its own clock.
   The numbers of the turn-based game still count: health, armor, weapons, skills and gear come from the crew member, and FOES describes the enemies.
   GUNS says how each weapon handles here. every: seconds between shots. load: seconds to reload. pow: how much of a turn-based hit each shot does.
   spread and kick are in radians. blast (radius) makes it lob shells at speed; reach makes it a blade.
   pellets: one shot is this many, each with its own spread and pow. near: units after which they weaken. push: how hard it shoves whoever is close. rack: it is pumped after each shot.
   tap: seconds between shots for quick taps on a touch screen. auto: it keeps firing while the thumb is down, and a tap fires this many shots.
   heavy: the harder blow, for a thumb that let go after a moment or the right mouse button. With both, the two hands strike together. */
const GUNS={
  pistol:{every:.3,tap:.17,mag:12,load:1.1,pow:.9,spread:.006,kick:.03},
  pistols:{every:.15,tap:.1,mag:20,load:1.6,pow:.62,spread:.012,kick:.02,heavy:{every:.32,pow:.75,both:true}},
  rifle:{every:.12,auto:3,mag:30,load:1.7,pow:.36,spread:.014,kick:.012},
  machinegun:{every:.075,auto:4,mag:50,load:2.3,pow:.58,spread:.022,kick:.008},
  shotgun:{every:.95,mag:6,load:2.4,pow:.42,spread:.075,kick:.1,pellets:8,near:8,push:6,rack:true},
  launcher:{every:.9,mag:4,load:2.2,pow:1.5,blast:3.4,speed:24,kick:.06},
  plasma:{every:1.3,mag:2,load:2.6,pow:1.4,blast:4.6,speed:19,kick:.08},
  saber:{every:.5,tap:.38,reach:3.3,pow:1.1,kick:0,heavy:{every:.65,pow:1.7}},
  sword:{every:.4,tap:.28,reach:3.3,pow:.85,kick:0,heavy:{every:.6,pow:1.8}},
  knives:{every:.2,tap:.13,reach:2.9,pow:.55,kick:0,heavy:{every:.45,pow:1.3,both:true}},
  // everyone has these. The harder blow is a kick, which pushes back; the Kick button does the same with any weapon in hand
  fists:{every:.36,tap:.26,reach:2.3,pow:.8,kick:0,heavy:{boot:true}}
};
const FPBOOT={every:1,reach:2.7,push:9,stun:.5};
const fpName=(w,h)=>w==='fists'?brass(h)?'Brass knuckles':'Fists':WEAPONS[w].name,fpBoth=w=>w==='fists'||isPair(w);
const FPS={cap:7,hp:2.2,hurt:.9,eye:1.7,range:2.6,rest:7,share:.4,bout:2}; // enemies at once, their health, the damage they do to the crew, eye height, units for each tile of range, seconds between waves, share of the experience; bout: the same for a duel
// The views: side, up and back place the camera, in units from the crew member's feet. The first is through their own eyes.
const FPVIEWS=[{name:'First person'},{name:'Over the shoulder',side:.5,up:1.72,back:1.25},{name:'Third person',side:.5,up:1.95,back:3.3}];
// Aiming by touch. zone: radians round the crosshair in which it pulls onto an enemy. hold: seconds after which letting go is a heavy blow. spin: seconds until a machine gun starts on somebody in
// the crosshair, and still: until it starts on nobody, which takes a thumb that stays put. drag: how far a thumb moves, out of 1, to be looking round.
const FPTOUCH={zone:.2,hold:.28,spin:.13,still:.35,drag:.3,turn:2.9,edge:2.2,tilt:1.5};
const fpOpt={lock:store('fplock')==='1',auto:store('fpauto')==='1',zone:store('fpzone')!=='0'};
const isRoam=()=>!!fp&&!!fp.roam,fpLive=()=>!!fp&&(state==='fps'||fp.roam&&state==='explore');
let fp=null,fpView=clamp(store('fpview')|0,0,FPVIEWS.length-1);
const fpScene=new THREE.Scene(),fpCam=new THREE.PerspectiveCamera(50,1,.01,20),fpArm=new THREE.Group();fpScene.add(new THREE.HemisphereLight(0xffe8d0,0x4a4048,1.05),fpArm);{const l=new THREE.DirectionalLight(0xfff0dc,.75);l.position.set(-2,4,3);fpScene.add(l);}
const fpFlash=glow(0xffc070,.5,0);fpScene.add(fpFlash);
const fpSparks=new THREE.Points(pGeo,arena.children.find(o=>o.isPoints&&o.geometry===pGeo).material);fpSparks.frustumCulled=false;fpSparks.visible=false;world.add(fpSparks);

/* What stands in the way: one box for every wall and every thing on the floor, as {x, z, hx, hz, h}. */
function fpSolids(top){
  const out=[],done=new Map(),W=map.W;
  for(let z=0;z<map.H;z++)for(let x=0;x<W;x++)if(map.g[z][x]===1){const rail=map.open&&map.open[z*W+x];out.push({x:x*CELL,z:z*CELL,hx:CELL/2,hz:CELL/2,h:rail?1.1:top+1});}
  for(const p of map.props.values()){if(done.has(p)||p.type==='wallterm'||!p.mesh)continue;
    const b=new THREE.Box3(),one=new THREE.Box3();p.mesh.updateMatrixWorld(true);
    if(p.type==='person')b.setFromCenterAndSize(p.mesh.position,new THREE.Vector3(1,3.6,1));
    if(p.type!=='person'||p.place&&p.place!=='talk')p.mesh.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.union(one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));});
    if(b.isEmpty())continue;
    // a little smaller than the shape, since few of them fill their box to the corners
    const s={x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2,hx:Math.max(.2,(b.max.x-b.min.x)/2*.92),hz:Math.max(.2,(b.max.z-b.min.z)/2*.92),h:b.max.y*.95,p};done.set(p,s);out.push(s);}
  return out;
}
// How far a line gets before it meets something solid, up to max. d is a unit vector. Every enemy asks this many times a second, so it makes nothing that
// has to be thrown away again: LINE is the stretch of the line that can still be inside the box, and fpSlab cuts it down to what lies between two sides.
const LINE=new Float64Array(2);
function fpSlab(o,d,lo,hi){
  if(Math.abs(d)<1e-6)return o>=lo&&o<=hi;const p=(lo-o)/d,q=(hi-o)/d;LINE[0]=Math.max(LINE[0],Math.min(p,q));LINE[1]=Math.min(LINE[1],Math.max(p,q));return LINE[0]<=LINE[1];
}
function fpCast(x,y,z,dx,dy,dz,max,skip){
  let best=max;if(dy<0)best=Math.min(best,-y/dy);else if(dy>0)best=Math.min(best,(fp.top-y)/dy);
  for(const s of fp.solids){if(s===skip)continue;LINE[0]=0;LINE[1]=best;
    if(fpSlab(x,dx,s.x-s.hx,s.x+s.hx)&&fpSlab(z,dz,s.z-s.hz,s.z+s.hz)&&fpSlab(y,dy,0,s.h))best=Math.min(best,LINE[0]);}
  return best;
}
function fpSees(x,y,z,tx,ty,tz,skip){const dx=tx-x,dy=ty-y,dz=tz-z,d=Math.hypot(dx,dy,dz)||1;return fpCast(x,y,z,dx/d,dy/d,dz/d,d,skip)>=d-.05;}
// Keeps a body of radius r out of everything solid. Two rounds, so that a corner cannot push it into the next wall.
function fpPush(o,r){
  for(let n=0;n<2;n++)for(const s of fp.solids){const dx=o.x-s.x,dz=o.z-s.z,px=s.hx+r-Math.abs(dx),pz=s.hz+r-Math.abs(dz);if(px<=0||pz<=0)continue;
    const cx=Math.max(0,Math.abs(dx)-s.hx),cz=Math.max(0,Math.abs(dz)-s.hz);
    if(cx>0&&cz>0){const c=Math.hypot(cx,cz);if(c>=r)continue;o.x+=Math.sign(dx)*cx/c*(r-c);o.z+=Math.sign(dz)*cz/c*(r-c);}
    else if(px<pz)o.x+=(dx<0?-1:1)*px;else o.z+=(dz<0?-1:1)*pz;}
}
// Steps from every open tile to the nearest of the tiles in ks, for enemies to walk down.
function fpField(ks){
  const W=map.W,d=new Int16Array(W*map.H).fill(-1),q=[];for(const k of ks){d[k]=0;q.push(k);}
  for(let i=0;i<q.length;i++)for(let n=0;n<4;n++){const x=q[i]%W+DX[n],z=(q[i]/W|0)+DZ[n],k=kk(x,z);if(isOpen(x,z)&&!inWay(k)&&d[k]<0&&between(q[i],n)<0){d[k]=d[q[i]]+1;q.push(k);}}
  return d;
}
const fpTile=o=>[clamp(Math.round(o.x/CELL),0,map.W-1),clamp(Math.round(o.z/CELL),0,map.H-1)];
function fpNext(field,f){
  const[x,z]=fpTile(f),W=map.W,free=(a,b)=>a>=0&&b>=0&&a<W&&b<map.H&&field[kk(a,b)]>=0,here=field[kk(x,z)];let best=here<0?1e9:here,at=null;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz||!free(x+dx,z+dz)||dx&&dz&&!(free(x+dx,z)&&free(x,z+dz)))continue;const v=field[kk(x+dx,z+dz)]+(dx&&dz?.4:0);if(v<best){best=v;at=[x+dx,z+dz];}}
  return at;
}

/* ----- the step ----- */
// Fights until it is won, somebody gives up or the story has moved on, and says if it was won. fight(i): one try by party[i]. lost(): asks to try again (0) or stop (1).
// The weapons in hand always come back. A lost try also gives back the health, potions and grenades it took. costly: but not if they stop then.
async function fpTries(s,fight,lost,costly){
  const had={potions,grenades,hp:party.map(h=>h.hp),arms:party.map(h=>[h.weapon,h.wi])};busy=true;
  for(;;){
    const won=await fight(await fpPick(s.title,paras(s.text),s.lend,!!s.fists));party.forEach((h,i)=>{[h.weapon,h.wi]=had.arms[i];h.bare=handsOnly(h);derive(h);});if(won||state!=='fps')return won;
    const stop=await lost()===1;if(stop&&costly)return false;potions=had.potions;grenades=had.grenades;party.forEach((h,i)=>{h.hp=had.hp[i];});if(stop)return false;
  }
}
// Back to where the crew stood before, with what they learned. more(): what else is different then.
async function fpLeave(from,gain,more){
  await fade(true);fpClose();for(const h of party)h.hp=Math.max(1,Math.round(h.hp));backTo(from);const up=gain>0&&addXp(gain);if(more)more();drawParty();await fade(false);if(up){levelToast();await wait(1);}
}
// If the crew holds, s.flag is turned on.
async function defend(s){
  const fl=s.floor?((chapterNow()||{}).floors||[]).find(f=>f.id===s.floor):map&&map.data,on=c=>!!(c&&fl&&(fl.grid||[]).some(r=>r.includes(c))&&(fl.legend||{})[c]);
  const waves=(Array.isArray(s.waves)?s.waves:[]).map(w=>(Array.isArray(w)?w:[]).filter(k=>FOES[k]).slice(0,24)).filter(w=>w.length).slice(0,10);
  if(!fl||!on(s.guard)||!on(s.from)||!waves.length){toast('Story error','A defense needs a floor, something to guard, a way in for the enemies, and waves');return;}
  if(autoPlay){if(s.flag)run.flags[s.flag]=true;return;}
  const from=standing(),name=(fl.legend[s.guard]||{}).name||'the post';
  const won=await fpTries(s,i=>fpFight(s,fl,waves,name,i),()=>say(name+' is lost',['They got past you this time. {The crew|You} can go back to the moment before the attack and try again.'],['Try again','Fall back']),true);
  if(state!=='fps')return;
  // a story can set the pay itself, and then there is no experience
  const set=s.reward!=null&&s.reward!=='',gain=won&&!set?Math.round(waves.flat().reduce((a,k)=>a+FOES[k].xp,0)*FPS.share):0,pay=set?Math.max(0,s.reward|0):gain;
  if(won){wins++;if(set)credits+=pay;toast(name+' holds',set?pay?'+'+pay+' credits':'':'+'+gain+' experience'+winnings(gain),2200);await wait(1.8);}
  await fpLeave(from,gain,()=>{if(won&&s.flag)run.flags[s.flag]=true;});
}
// One of the crew against one opponent, on the floor they are on, round the tile lettered "at". True if the crew won.
async function fpDuel(s){
  const fl=((chapterNow()||{}).floors||[]).find(f=>f.id===(s.floor||run.loc&&run.loc.id)),m=fl&&floorMap(fl.id),F=FOES[s.foe];
  if(!m||!F||!m.marks[s.at]){toast('Story error','A duel needs a floor, a marked tile and an opponent');return true;}if(autoPlay)return true;
  duelLook=s.who?{who:s.who}:null;const from=standing(),name=(foeLook(s.foe,!!s.fists)||{}).called||F.name;
  const won=await fpTries(s,i=>fpFight(Object.assign({},s,{duel:true}),fl,[[s.foe]],name,i),()=>say(name+' wins this one',['{The crew can pick somebody and go again, or come back when they are ready|You can go again, or come back when you are ready}.'],['Go again','Not now']));
  duelLook=null;if(state!=='fps')return false;
  const gain=won?F.xp*FPS.bout:0;if(won){wins++;toast(name+' is beaten','+'+gain+' experience',1800);await wait(1.2);}
  await fpLeave(from,gain);
  return won;
}
const fpLent=lend=>[].concat(lend||[]).filter(w=>GUNS[w]),fpOwned=h=>(h.weapons||[]).filter(w=>GUNS[w]);
const fpArms=(h,lend)=>{const g=foundOnly();if(g)return[...new Set(fpLent(lend).concat(g))].concat('fists');const l=[...new Set(fpLent(lend).concat(fpOwned(h)))];if(!l.length)return['fists'];if(!l.some(w=>!GUNS[w].reach))l.push('pistol');return h.weapons[0]||fpLent(lend).length?l.concat('fists'):['fists',...l];};
async function fpPick(title,text,lend,bare){
  if(!party.some(h=>h.hp>0))party[0].hp=1;const lent=fpLent(lend);if(lent.length>1)text=text.concat('To take along: '+lent.map(w=>WEAPONS[w].name.toLowerCase()).join(', ')+'.');
  const l=party.map(h=>{derive(h);return{label:h.name,off:h.hp<=0,note:h.hp<=0?'Down':RACES[h.race].label+', '+Math.ceil(h.hp)+' health'+(bare?', might '+h.st.mig:', '+fpArms(h,lent.length>1?null:lend).filter((w,i,l)=>l.length<2||w!=='fists'||!h.weapons[0]||brass(h)).map(w=>fpName(w,h).toLowerCase()).join(', '))};});
  // nobody to choose between in a crew of one
  return say(title||'Hold the line',party.length>1?text.concat('Who goes?'):text,l);
}

/* ----- one try ----- */
// Somebody in a first person view, with nothing decided yet. top: how high the ceiling is.
const fpNew=top=>({x:0,z:0,yaw:0,pitch:0,vx:0,vz:0,lookX:0,lookY:0,bob:0,kick:0,lean:0,dip:1,hurt:0,hurtAt:0,quiet:9,med:0,
  top,solids:[],post:[],ways:[],foes:[],bolts:[],trails:[],ready:{},queue:[],wave:0,waves:[],rest:0,spawnIn:0,door:0,name:'',lend:null,duel:null,bare:false,boot:0,act:0,health:0,max:0,warned:1,
  paused:false,over:false,down:0,fire:false,keys:new Set(),stick:null,look:null,shine:new Map(),holds:new Map(),turner:null,turned:false,onto:-9,todo:[],burst:0,hand:1,way:1,target:null,lob:false,lobbed:0,assist:fpTouch?.028:.01,t:0,frame:0,aimed:null,arms:[],ammo:{},wi:0,cool:0,load:0,hud:{},field:null,near:null,nearK:-1,end:null});
async function fpFight(s,fl,waves,name,i){
  toast('Getting into position','',1500);await wait(.3);
  const kinds=[...new Set(waves.flat())],looks=kinds.map(k=>foeLook(k,!!s.duel&&!!s.fists)).filter(Boolean);
  await Promise.race([Promise.all([loadWeapons(),...looks.concat(party).map(w=>needChar(w,true)).filter(Boolean)]),wait(20)]);
  await fade(true);fpClear();
  // a duel keeps the floor as the story has left it
  map=s.duel?floorMap(fl.id):makeFloor(fl);buildWorld();state='fps';$('sheet').hidden=true;$('leaveBtn').hidden=true;$('landBtn').hidden=true;$('labels').textContent='';$('hint').textContent='';
  document.body.classList.remove('space','combat','shipfight');document.body.classList.add('game','fps');
  const top=clamp(+fl.height||3.5,3.5,10);
  fp=Object.assign(fpNew(top),{x:map.sx*CELL,z:map.sz*CELL,yaw:-map.sdir*Math.PI/2,med:40,waves,rest:5,name,lend:s.lend,duel:s.duel?s:null,bare:!!s.duel&&!!s.fists});
  if(s.duel){const k=map.marks[s.at][0];fp.mid=[k%map.W*CELL,(k/map.W|0)*CELL];fp.x=fp.mid[0]-4.6;fp.z=fp.mid[1];fp.yaw=-Math.PI/2;fp.rest=2.6;fp.med=0;s=Object.assign({},s,{from:s.at,guard:s.at});}
  fp.solids=fpSolids(top);fp.ways=map.marks[s.from];fp.post=s.duel?[]:fp.solids.filter(o=>o.p&&o.p.letter===s.guard);
  if(!s.duel&&!fp.post.length){const k=map.marks[s.guard][0];fp.post=[{x:k%map.W*CELL,z:(k/map.W|0)*CELL,hx:.6,hz:.6,h:1.5}];}
  fp.max=fp.health=clamp(s.health|0||120,20,2000);fp.field=fpField(map.marks[s.guard]);fpSparks.visible=true;
  // one of each enemy is built now, so that the first of a kind does not hold up the fight when it walks in
  for(const k of kinds){const f=fpFoe(k);f.g.position.set(fp.x,0,fp.z);floorG.add(f.g);fpLegs(f,f.speed);fp.ready[k]=f;}
  fp.arc=fpArc();fpTake(i);fpAim();try{renderer.compile(world,wCam);renderer.compile(fpScene,fpCam);}catch(e){}
  // a figure that is not in the scene loses its animation after a few frames, so theirs are kept with them until they walk in
  for(const k of kinds){const f=fp.ready[k];floorG.remove(f.g);f.mix=mixers.filter(x=>x.g===f.g);}
  if(s.duel){fp.queue=[];fp.wave=1;fpSpawn(s.foe);const f=fp.foes[0];f.x=fp.mid[0]+4.6;f.z=fp.mid[1];f.yaw=-Math.PI/2;f.hunter=true;f.hp=f.max=clamp(s.health|0||f.max,10,999);f.speed*=.85;f.g.position.set(f.x,0,f.z);f.g.rotation.y=f.yaw;f.pose(f.ready);}
  const done=new Promise(res=>{fp.end=res;});fpHud(true);await fade(false);
  if(s.duel){toast(name,s.fists?fpTouch?'Tap to punch. Hold and let go, or press Kick, to kick':'Click to punch, right click or F to kick':'One against one',2400);return done;}
  toast('Protect '+name.replace(/^(The|An?) /,m=>m.toLowerCase()),fpTouch?'Left thumb moves, right thumb aims. Let go to attack':'Click to take aim. WASD moves, the mouse fires',4200);
  return done;
}
// Puts one of the crew behind the gun.
function fpTake(i){
  const h=party[i];Object.assign(fp,{h,i,arms:fp.bare?['fists']:fpArms(h,fp.lend),ammo:{},down:0,quiet:9,cool:.3,load:0});fpLetGo();h.used={};fpFootMake(h);for(const w of fp.arms)fp.ammo[w]=GUNS[w].mag||0;fpDraw(0);
  // on a slow connection their model can still be on its way
  const more=needChar(h);if(more)more.then(()=>{if(fp&&fp.h===h){fpBuildGun(h.weapon,h);fpBodyMake();fpFootMake(h);}});
}
function fpDraw(n){
  const h=fp.h;fp.todo=[];fp.burst=0;fp.hand=1;fp.swing=0;fpRing.close();fp.wi=(n+fp.arms.length)%fp.arms.length;h.weapon=fp.arms[fp.wi];h.bare=h.weapon==='fists';derive(h);fp.load=0;fp.cool=Math.max(fp.cool,.25);fp.dip=1;fpBuildGun(h.weapon,h);fpBodyMake();
}
const fpGun=()=>GUNS[fp.h.weapon];
function fpReload(){const G=fpGun();if(!G.mag||fp.load>0||fp.ammo[fp.h.weapon]>=G.mag||fp.down)return;fp.load=G.load;tone('square',240,180,.06,.07);tone('square',420,300,.05,.06,.12);}
function fpFinish(won){if(!fp||fp.over)return;fp.over=true;fp.won=won;fpLetGo();fpUnlock();if(won)sfx.win();else sfx.lose();const f=fp;wait(won?.6:1.1).then(()=>{f.paused=!won;f.end(won);});}

/* ----- the weapon in view ----- */
// Blades are held upright, leaning ahead. m: 1 for the right hand, -1 for the left.
const fpPalm=(A,w)=>w==='fists'?A.palm:w==='knives'?A.palm.knife:isBlade(w)?A.palm.blade:A.palm,fpCurl=w=>w==='fists'?'fist':w==='saber'?'saber':isBlade(w)?'handle':'grip';
const fpRest=(w,m=1)=>w==='knives'?(m>0?FPKNIFE:FPKNIFE2):isBlade(w)?FPSABER:FPGUN;
// A weapon with its grip at the origin, pointing ahead (-Z). One of a pair is drawn at a time. userData: how far the muzzle is ahead, and the height of its top.
function fpShape(w,acc,m=1){
  const g=new THREE.Group();if(w==='fists'){g.userData.tip=.1;return g;}const file=WEAPON_MODEL[WEAPONS[w].pair||w];
  if(file){
    // the file has the grip at the origin, the barrel along -Y and the top along +Z
    const t=new THREE.Group();t.quaternion.copy(fpRest(w,m));g.add(t);t.add(file.clone(true));t.updateMatrixWorld(true);
    const b=new THREE.Box3().setFromObject(t);g.userData.tip=-b.min.z;g.userData.top=b.max.y;if(isBlade(w))g.userData.long=-new THREE.Box3().setFromObject(file).min.y;}
  else if(isBlade(w)){const s=new THREE.Group();s.rotation.set(-.5,0,.35);g.add(s);if(WEAPON_MODEL.hilt){const m=WEAPON_MODEL.hilt.clone(true);m.rotation.x=Math.PI;m.position.y=.08;s.add(m);}else{add(s,G.cyl,gunM,0,0,0,.022,.26,.022);add(s,G.cyl,darkM,0,.13,0,.036,.03,.036);}add(s,G.sc,bas(acc),0,.66,0,.014,1,.014);for(const[r,o]of[[.026,.4],[.05,.16]])add(s,G.sc,bladeGlow(acc,o),0,.66,0,r,1.02,r);g.userData.tip=.3;}
  else{
    const big=w==='launcher',e=bas(big?0xff9a3a:0x4fe0ff);
    add(g,G.box,darkM,0,-.03,0,.034,.12,.05).rotation.x=.25;add(g,G.box,gunM,0,.055,-.09,big?.075:.055,.085,.36);add(g,G.box,darkM,0,.045,.19,.04,.075,.22);
    if(big){const b=add(g,G.cyl,gunM,0,.06,-.4,.055,.36,.055);b.rotation.x=Math.PI/2;const c=add(g,G.cyl,darkM,0,.06,-.58,.063,.05,.063);c.rotation.x=Math.PI/2;const d=add(g,G.cyl,darkM,0,-.015,-.16,.06,.11,.06);d.rotation.x=Math.PI/2;}
    else{add(g,G.box,darkM,0,.06,-.37,.046,.05,.24);const b=add(g,G.cyl,gunM,0,.066,-.55,.013,.16,.013);b.rotation.x=Math.PI/2;add(g,G.box,darkM,0,-.05,-.14,.03,.13,.06).rotation.x=-.2;}
    for(const x of[-1,1])add(g,G.box,e,x*(big?.039:.029),.062,-.09,.003,.014,.2);add(g,G.box,darkM,0,.112,-.06,.02,.03,.1);add(g,G.box,e,0,.128,-.11,.006,.01,.006);g.userData.tip=big?.6:.63;for(const o of g.children)o.position.y+=.06;}
  return g;
}
function fpBuildGun(w,h){
  fpArm.clear();for(const m of fpBoth(w)?[1,-1]:[1])fpArm.add(fpSide(w,h,m));
  fpArm.userData={at:w==='fists'?[.2,-.2,-.56]:w==='knives'?[.24,-.24,-.6]:isBlade(w)?[.1,-.21,-.76]:w==='plasma'?[.3,-.2,-.62]:w==='pistol'||w==='pistols'?[.18,-.19,-.68]:[.2,-.27,-.66],tip:fpArm.children[0].userData.tip,top:fpArm.children[0].userData.top,in:fpArm.children[0].userData.in||0,rise:fpArm.children[0].userData.rise||0};
}
// True for a gun that the left hand steadies.
const fpTwo=w=>w!=='pistol'&&!isBlade(w)&&!fpBoth(w);
function fpSide(w,h,m){
  const g=new THREE.Group();const L=LOOKS[(h.look||0)%4],holo=h.race==='holo',suit=lam(holo?0x4fe0ff:new THREE.Color(L.suit).multiplyScalar(.62).getHex(),holo?{transparent:true,opacity:.55}:{}),glove=lam(holo?0x9ff0ff:0x23262e,holo?{transparent:true,opacity:.6}:{}),trim=bas(L.acc);
  const tube=(m,a,b,r0,r1)=>{const d=new THREE.Vector3().subVectors(b,a),o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,d.length(),18),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(o);return o;};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),arm=(hx,hy,hz,ex,ey,ez)=>{const a=V(hx,hy,hz),e=V(ex,ey,ez),c=a.clone().lerp(e,.16);tube(suit,e,c,.075,.052);tube(trim,a.clone().lerp(e,.15),a.clone().lerp(e,.19),.055,.055);tube(glove,c,a,.045,.04);
    // a closed hand: the palm and four fingers across the grip
    add(g,G.ball,glove,hx,hy,hz,.046,.052,.05);for(let i=0;i<4;i++)add(g,G.ball,glove,hx-Math.sign(ex-hx||1)*.03,hy+.03-i*.021,hz-.03,.026,.0135,.026);};
  const shape=fpShape(w,L.acc,m);g.add(shape);g.userData=shape.userData;
  if(!fpSleeves(g,h,w,m,shape)){arm(.0,-.0,.012,.16*m,-.3,.5);if(fpTwo(w))arm(-.03,.06,-.3,-.34,-.34,.34);}
  return g;
}

/* ----- the crew member's own arms and body -----
   Both come from the model that is drawn for them everywhere else, an uploaded one included. In first person only the triangles of the arms are kept.
   In the other views the whole figure is there: its legs follow the walk and run clips, and its arms are bent to hold the weapon where the player aims. */
const fpV=(x,y,z)=>new THREE.Vector3(x,y,z),fpQ=()=>new THREE.Quaternion(),fpAt=o=>o.getWorldPosition(fpV()),fpTurn=o=>o.getWorldQuaternion(fpQ()),fpTilt=(x,y,z)=>fpQ().setFromEuler(new THREE.Euler(x,y,z));
// Weapon frame (barrel -Y, top +Z) to view frame (ahead -Z, up +Y), for guns and for a raised saber.
const FPGUN=fpQ().setFromEuler(new THREE.Euler(0,Math.PI,0)).multiply(fpQ().setFromEuler(new THREE.Euler(-Math.PI/2,0,0))),FPSABER=fpQ().setFromEuler(new THREE.Euler(-.5,0,.35)).multiply(fpQ().setFromEuler(new THREE.Euler(Math.PI,0,0))),
  [FPKNIFE,FPKNIFE2]=[1,-1].map(m=>fpQ().setFromEuler(new THREE.Euler(-.95,m*.3,0,'YXZ')).multiply(fpQ().setFromEuler(new THREE.Euler(Math.PI,0,0))));
// Finds both arms of a figure that stands as its file has it, unposed and facing +Z. Null if it has no such bones.
function fpHands(g){
  g.updateMatrixWorld(true);const out={};
  for(const side of['right','left']){
    const hand=findBone(g,new RegExp(side+'.?hand$','i'))||findBone(g,new RegExp('hand.?'+side[0]+'$','i')),fore=hand&&hand.parent,up=fore&&fore.parent;if(!up||!up.isBone||!up.parent)return null;
    const rig=handRig(g,hand,side);let palm=rig&&rig.palm;
    if(!palm){const inv=fpTurn(hand).invert(),fd=fpAt(hand).sub(fpAt(fore)).normalize(),ac=fpV(0,0,1);ac.addScaledVector(fd,-ac.dot(fd)).normalize();const pn=side==='right'?fpV().crossVectors(ac,fd):fpV().crossVectors(fd,ac);palm=gripAt(.09,fd.applyQuaternion(inv),ac.applyQuaternion(inv),pn.applyQuaternion(inv));}
    out[side]={up,fore,hand,rig,palm,rest:[up,fore,hand].map(b=>b.quaternion.clone()),l1:fpAt(up).distanceTo(fpAt(fore)),l2:fpAt(fore).distanceTo(fpAt(hand))};}
  return out;
}
const fpFace=(b,q)=>{b.quaternion.copy(fpTurn(b.parent).invert().multiply(q));b.updateMatrixWorld(true);},fpSwing=(b,from,to)=>fpFace(b,fpQ().setFromUnitVectors(from.normalize(),to.normalize()).multiply(fpTurn(b)));
// Bends an arm so that the hand is at p, turned to q, with the elbow toward pole. miss is what an arm too short to get there falls short by.
function fpReach(A,p,q,pole){
  [A.up,A.fore,A.hand].forEach((b,i)=>b.quaternion.copy(A.rest[i]));A.up.updateWorldMatrix(true,true);
  const a=fpAt(A.up),dir=p.clone().sub(a),d=clamp(dir.length(),Math.abs(A.l1-A.l2)+.01,(A.l1+A.l2)*.995);dir.normalize();
  const cos=clamp((A.l1*A.l1+d*d-A.l2*A.l2)/(2*A.l1*d),-1,1),out=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize(),elbow=a.clone().addScaledVector(dir,A.l1*cos).addScaledVector(out,A.l1*Math.sqrt(1-cos*cos));
  fpSwing(A.up,fpAt(A.fore).sub(a),elbow.sub(a));const e=fpAt(A.fore),ax=a.addScaledVector(dir,d).sub(e).normalize();fpSwing(A.fore,fpAt(A.hand).sub(e),ax.clone());
  // most of the turn of the wrist belongs to the forearm
  const D=q.clone().multiply(fpTurn(A.hand).invert());let t=2*Math.atan2(D.x*ax.x+D.y*ax.y+D.z*ax.z,D.w);t-=TAU*Math.round(t/TAU);fpFace(A.fore,fpQ().setFromAxisAngle(ax,t*.6).multiply(fpTurn(A.fore)));fpFace(A.hand,q);A.miss=p.clone().sub(fpAt(A.hand));
}
// A hand round the grip of a weapon at p, turned q (in the weapon frame). Returns how the weapon is turned in the end: where a blade would bend the wrist more than FPWRIST (radians), it gives way.
const FPWRIST=.45;
function fpGrip(A,w,p,q,pole){
  const k=fpPalm(A,w),hold=q.clone().multiply(k.q.clone().invert()),hq=hold.clone(),reach=()=>fpReach(A,p.clone().sub(k.at.clone().applyQuaternion(hq)),hq,pole);if(!isBlade(w)){reach();return q;}
  // where the forearm runs depends on how the hand is turned, so the two are brought together in a few rounds
  const f=A.palm.fd.clone().applyQuaternion(hold),fore=p.clone().sub(fpAt(A.up)).normalize();
  for(let i=0;i<8;i++){hq.copy(hold);bendBack(hq,f,fore,FPWRIST);reach();fore.lerp(fpAt(A.hand).sub(fpAt(A.fore)).normalize(),.6).normalize();}
  return hq.multiply(k.q);
}
// How a blade is held in the view, at rest and at the far end of a blow. m: 1 for the right hand. e: 1 for a blow from the right, -1 from the left. k: how far the blow has come, 0 to 1.
// The way it points comes from fpRest() and turn. The fingers close round it from where the forearm is (FPFORE), so that the wrist stays straight. In between the hand turns evenly from one to the other.
const FPFORE={rest:[-.5,.35,-.8],cut:[-.6,.35,-.7],back:[-.25,.35,-.9]},FPBLOW=[-.5,.9,.6];
function fpBlade(w,m,e,k){
  const hold=(turn,fore)=>fpHold(fpV(0,1,0).applyQuaternion(turn.multiply(fpRest(w,m))),fpV(fore[0]*m,fore[1],fore[2]));
  const q=hold(fpQ(),FPFORE.rest),[x,y,z]=FPBLOW;return k>0?q.slerp(hold(fpTilt(x,y*e,z*e),e*m>0?FPFORE.cut:FPFORE.back),k):q;
}
// How a blade is turned whose handle ends toward y, in a hand whose fingers come from along z.
function fpHold(y,z){z.addScaledVector(y,-z.dot(y)).normalize();return fpQ().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fpV().crossVectors(y,z),y,z));}
// A cut with a saber or a longsword, which both hands hold: it is drawn back over one shoulder, sweeps across the body and comes back to rest. t: when (0 to 1). at: how far the hands are from rest. tip: where the blade points.
// FPCUT[0] comes from the right and [1] from the left. The blade stays well away from the line of the arms, or the wrists could not follow.
const FPREADY=[-.16,.93,-.33],FPCUT=[
  [{t:.16,at:[.07,.12,.02],tip:[.62,.78,.05]},{t:.34,at:[-.02,.05,-.07],tip:[-.3,.8,-.52]},{t:.5,at:[-.13,-.07,-.04],tip:[-.95,.02,-.3]}],
  [{t:.16,at:[-.13,.12,.02],tip:[-.75,.65,.05]},{t:.34,at:[-.04,.05,-.07],tip:[.15,.82,-.55]},{t:.5,at:[.07,-.07,-.04],tip:[.93,.05,-.35]}]];
// Where the hands are and the blade points at u (0 to 1) of a cut, along a smooth curve. e: 1 from the right, -1 from the left. u 0 is at rest.
function fpCutAt(e,u){
  const rest={at:[0,0,0],tip:FPREADY};if(!(u>0&&u<1))return{at:fpV(0,0,0),tip:fpV(...FPREADY).normalize()};
  const L=[{t:0,...rest},...FPCUT[e>0?0:1],{t:1,...rest}],i=L.findIndex(p=>p.t>=u),a=L[i-1],b=L[i],o=L[i-2],n=L[i+1],T=b.t-a.t,k=(u-a.t)/T,k2=k*k,k3=k2*k;
  const mix=f=>fpV(...a[f].map((v,c)=>{const v1=b[f][c],m0=o?(v1-o[f][c])/(b.t-o.t)*T:0,m1=n?(n[f][c]-v)/(n.t-a.t)*T:0;return(2*k3-3*k2+1)*v+(k3-2*k2+k)*m0+(3*k2-2*k3)*v1+(k3-k2)*m1;}));
  return{at:mix('at'),tip:mix('tip').normalize()};
}
// One of the two hands on a handle that points toward tip, with p in its fist. The knuckles face the way that the forearm runs, so the wrist only has to bend along the handle. What goes past FPCLASP is taken up by the fist, which closes a little askew.
// from: where the arm comes from, which then is straight. Without it the arm bends from the shoulder that it has. Returns how the blade is turned.
function fpClasp(A,w,p,tip,from,pole){
  const k=fpPalm(A,w),y=tip.clone().negate(),fore=p.clone().sub(from||fpAt(A.up)).normalize();let q,hq,at;
  for(let i=0;i<6;i++){
    q=fpHold(y.clone(),fore.clone());hq=q.clone().multiply(k.q.clone().invert());
    bendBack(hq,A.palm.fd.clone().applyQuaternion(hq),fore,FPCLASP);at=p.clone().sub(k.at.clone().applyQuaternion(hq));
    if(from)fore.copy(at).sub(from).normalize();else{fpReach(A,at,hq,pole);fore.lerp(fpAt(A.hand).sub(fpAt(A.fore)).normalize(),.6).normalize();}}
  if(from){A.up.position.copy(A.up.parent.worldToLocal(at.clone().addScaledVector(fore,-(A.l1+A.l2)*.995)));A.up.updateMatrixWorld(true);fpReach(A,at,hq,pole);}
  return q;
}
// FPCLASP: how far a wrist bends (radians). FPLOW: how far down the handle the left hand is. FPELBOW: where the arms come from, sideways from the middle of the body, and from the hands at rest.
const FPLOW=.1,FPELBOW=[.26,-.2,.46],FPCLASP=.36;
// A saber or a longsword in first person, in both hands of g: at from where it rests, pointing toward tip.
function fpWieldTwo(g,at,tip){
  const{A,L,shape,w}=g.userData.wield||{};if(!A){g.position.copy(at);g.children[0].quaternion.setFromUnitVectors(fpV(0,-1,0).applyQuaternion(fpRest(fp.h.weapon)),tip);return;} // the plain sleeve only moves along
  // the arms are worked out in the axes of g, as if nothing above it had moved
  const up=g.parent,mid=-fpArm.position.x;g.parent=null;g.position.set(0,0,0);g.updateMatrixWorld(true);const from=m=>fpV(mid+FPELBOW[0]*m,FPELBOW[1],FPELBOW[2]);
  const q=fpClasp(A,w,at,tip,from(1),fpV(.5,-1,0));fpClasp(L,w,at.clone().addScaledVector(tip,-FPLOW),tip,from(-1),fpV(-.5,-1,0));
  shape.position.copy(at);shape.quaternion.copy(q.multiply(fpRest(w).clone().invert()));g.parent=up;
}
// A knife in first person, held by the hand of g, moved by at from where it rests and turned q (see fpBlade). The shoulder stays where it is, so the arm bends and stretches with a blow.
// It is far behind the hand, with the elbow out: a forearm that rose along the blade would leave the hand no way to hold it.
function fpWield(g,at,q){
  const{A,shape,w,m,from}=g.userData.wield||{};
  if(!A){const w=fp.h.weapon,m=g===fpArm.children[1]?-1:1,y=r=>fpV(0,1,0).applyQuaternion(r);g.position.add(at);g.children[0].quaternion.setFromUnitVectors(y(fpRest(w,m)),y(q));return;} // the plain sleeve only moves along
  // the arm is worked out in the axes of g, as if nothing above it had moved
  const up=g.parent,pos=g.position.clone();g.parent=null;g.position.set(0,0,0);g.updateMatrixWorld(true);
  const rest=fpRest(w,m),place=v=>{A.up.position.copy(A.up.parent.worldToLocal(v));A.up.updateMatrixWorld(true);};place(from.clone());
  q=fpGrip(A,w,at,q,fpV(m,-.55,0));place(fpAt(A.up).add(A.miss)); // a short arm is brought up to the weapon whole
  shape.position.copy(at);shape.quaternion.copy(q.multiply(rest.clone().invert()));g.position.copy(pos);g.parent=up;
}
// The streak that a blade leaves behind in a cut: a ribbon through where it was in the last frames.
const fpRibbon=(()=>{const n=9,g=new THREE.BufferGeometry(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*6),3));for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.visible=false;fpScene.add(m);return{n,m,was:[]};})();
function fpStreak(g,on){
  const S=fpRibbon;if(!g){S.was=[];S.m.visible=false;return;}
  const o=(g.userData.wield||{}).shape||g.children[0],len=o.userData.long||1;o.updateWorldMatrix(true,false);
  if(on){const d=fpV(0,-1,0).applyQuaternion(fpRest(fp.h.weapon));S.was.unshift([d.clone().multiplyScalar(len*.35).applyMatrix4(o.matrixWorld),d.multiplyScalar(len).applyMatrix4(o.matrixWorld)]);if(S.was.length>S.n)S.was.pop();}else S.was.pop();
  S.m.visible=S.was.length>1;if(!S.m.visible)return;
  const P=S.m.geometry.attributes.position,C=S.m.geometry.attributes.color,c=new THREE.Color(fp.h.weapon==='saber'?LOOKS[(fp.h.look||0)%4].acc:0x9fb4cc);
  for(let i=0;i<S.n;i++){const p=S.was[Math.min(i,S.was.length-1)],f=.4*Math.max(0,1-i/(S.was.length-1));p.forEach((v,j)=>{P.setXYZ(i*2+j,v.x,v.y,v.z);const b=f*(j?1:.15);C.setXYZ(i*2+j,c.r*b,c.g*b,c.b*b);});}
  P.needsUpdate=C.needsUpdate=true;
}
// The left hand under the barrel, with p in its palm. fd: where its fingers point. pn: where its palm faces.
function fpProp(A,p,fd,pn,pole){
  const M=(f,n)=>{n=n.clone().addScaledVector(f,-n.dot(f)).normalize();return fpQ().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,n,fpV().crossVectors(f,n)));},k=A.palm,hq=M(fd,pn).multiply(M(k.fd,k.pn).invert());
  fpReach(A,p.clone().sub(k.fd.clone().multiplyScalar(k.kd*.75).addScaledVector(k.pn,k.kd*.3).applyQuaternion(hq)),hq,pole);
}
// The triangles of a skinned mesh that belong to the bones in keep.
const fpCuts=new WeakMap();
function fpCut(o,keep,key){
  const src=o.geometry,had=fpCuts.get(src)||fpCuts.set(src,{}).get(src);if(had[key]){if(src.attributes.outfit)had[key].setAttribute('outfit',src.attributes.outfit);return had[key];}
  const I=src.attributes.skinIndex,W=src.attributes.skinWeight,n=I.count,on=new Uint8Array(n),use=o.skeleton.bones.map(b=>keep.has(b)),get=['getX','getY','getZ','getW'];
  for(let i=0;i<n;i++){let a=0,all=0;for(const f of get){const w=W[f](i);all+=w;if(use[I[f](i)])a+=w;}on[i]=a>all*.6?1:0;}
  const ix=src.index,m=ix?ix.count:n,list=[];for(let i=0;i<m;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;if(on[a]&&on[b]&&on[c])list.push(a,b,c);}
  // what is left follows the arm alone, or it would be stretched back to where the chest is
  const F=new Float32Array(n*4);for(let i=0;i<n;i++)if(on[i]){let a=0;get.forEach((f,k)=>{if(use[I[f](i)])a+=F[i*4+k]=W[f](i);});for(let k=0;k<4;k++)F[i*4+k]/=a;}
  const g=new THREE.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,k==='skinWeight'?new THREE.BufferAttribute(F,4):src.attributes[k]);g.setIndex(list);if(Array.isArray(o.material))o.material.forEach((_,i)=>g.addGroup(0,list.length,i));return had[key]=g;
}
const fpOwn=h=>(ensurePack(h),!!packChar(h));
// For the right hand. FPBACK: from the grip of a gun in view to the shoulder. FPTURN: how a pistol is turned, up and inward, so that it points at the crosshair and the hand on it lies nearer to the line of the arm.
const FPBACK=[.25,-.3,.92],FPTURN=[.14,.2];
// Puts the arms of h round the weapon in view, which has its grip at the origin of g. False if the model has none to use.
function fpSleeves(g,h,w,m,shape){
  if(!fpOwn(h))return false;const b=buildHero(Object.assign({},h,{unarmed:true,bare:false})),H=fpHands(b.g),long=isBlade(w)&&!isPair(w),two=fpTwo(w),keep=new Set();
  for(let i=mixers.length-1;i>=0;i--)if(mixers[i].g===b.g)mixers.splice(i,1);
  if(!H)return false;const L=H.left,A=m>0?H.right:L;for(const a of two||long?[A,L]:[A])a.up.traverse(o=>keep.add(o));
  brighten(b.g,h.race);for(const m of b.mats)if(m.color)m.color.multiplyScalar(.75);b.g.traverse(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh)o.geometry=fpCut(o,keep,two||long?'both':m>0?'right':'left');else{let p=o;while(p&&!keep.has(p))p=p.parent;if(!p)o.visible=false;}});
  b.g.rotation.y=Math.PI;b.g.updateMatrixWorld(true);
  // only the arms show, so each shoulder is moved to where its arm comes into view from below
  const from=(a,x,y,z)=>{a.up.position.copy(a.up.parent.worldToLocal(fpV(x,y,z)));a.up.updateMatrixWorld(true);},q=fpRest(w,m),near=a=>from(a,...fpAt(a.up).add(a.miss).toArray()); // near: a short arm is brought up to the weapon whole
  if(long){g.add(b.g);g.userData.wield={A,L,shape,w};const c=fpCutAt(1,0);fpWieldTwo(g,c.at,c.tip);for(const a of[A,L])if(a.rig)a.rig.apply(fpCurl(w),1);return true;}
  if(isBlade(w)){g.add(b.g);g.userData.wield={A,shape,w,m,from:fpV(.33*m,-.44,.84).normalize().multiplyScalar((A.l1+A.l2)*.93)};fpWield(g,fpV(0,0,0),fpBlade(w,m,1,0));if(A.rig)A.rig.apply(fpCurl(w),1);return true;}
  if(w==='fists'){if(brass(h))brassOn(A.rig);from(A,.17*m,-.3,.36);fpProp(A,fpV(0,0,0),fpV(-.12*m,.42,-.9).normalize(),fpV(-.75*m,-.55,-.2),fpV(.5*m,-1,.1));}
  else{
    // behind a gun: the arm comes from FPBACK, almost straight. A third of the turn that is left at the wrist goes to the hand on the grip. With more, the fingers would come off it.
    const k=fpPalm(A,w),back=fpV(FPBACK[0]*m,FPBACK[1],FPBACK[2]).normalize(),aim=two?fpQ():fpTilt(FPTURN[0],FPTURN[1]*m,0),hq=aim.clone().multiply(q).multiply(k.q.clone().invert()),f=A.palm.fd.clone().applyQuaternion(hq);
    hq.premultiply(fpQ().slerp(fpQ().setFromUnitVectors(f,back.clone().negate()),.33));const at=k.at.clone().applyQuaternion(hq).negate();
    from(A,...at.clone().addScaledVector(back,(A.l1+A.l2)*.985).toArray());fpReach(A,at,hq,fpV(.5*m,-1,0));shape.quaternion.copy(aim);if(!two){g.userData.in=Math.sin(FPTURN[1])*(g.userData.tip||.4);g.userData.rise=Math.sin(FPTURN[0])*(g.userData.tip||.4);}}
  near(A);if(A.rig)A.rig.apply(fpCurl(w),1);
  if(two){from(L,-.17,-.36,-.05);fpProp(L,fpV(.03,w==='plasma'?-.01:w==='rifle'||w==='machinegun'||w==='shotgun'?.04:.015,w==='plasma'?-.29:-.33),fpV(.5,.25,-.83).normalize(),fpV(.25,.95,.1),fpV(-.6,-1,0));near(L);if(L.rig)L.rig.apply('hold',1);}
  g.add(b.g);return true;
}
// The leg that comes up for a kick, stretched out ahead with its sole forward. fpFoot holds it, and is kept until another of the crew steps in.
const fpFoot=new THREE.Group();fpScene.add(fpFoot);fpFoot.visible=false;
function fpFootMake(h){
  fpFoot.clear();const b=fpOwn(h)?buildHero(Object.assign({},h,{unarmed:true,bare:false})):null;
  if(b){for(let i=mixers.length-1;i>=0;i--)if(mixers[i].g===b.g)mixers.splice(i,1);
    b.g.updateMatrixWorld(true);const foot=findBone(b.g,/right.?foot$/i)||findBone(b.g,/foot.?r$/i),shin=foot&&foot.parent,up=shin&&shin.parent;
    if(up&&up.isBone&&up.parent){const keep=new Set();up.traverse(o=>keep.add(o));brighten(b.g,h.race);for(const m of b.mats)if(m.color)m.color.multiplyScalar(.75);
      b.g.traverse(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh)o.geometry=fpCut(o,keep,'leg');else{let p=o;while(p&&!keep.has(p))p=p.parent;if(!p)o.visible=false;}});
      b.g.rotation.y=Math.PI;b.g.updateMatrixWorld(true);const A={up,fore:shin,hand:foot,rest:[up,shin,foot].map(o=>o.quaternion.clone()),l1:fpAt(up).distanceTo(fpAt(shin)),l2:fpAt(shin).distanceTo(fpAt(foot))},q=fpQ().setFromAxisAngle(fpV(1,0,0),1.25).multiply(fpTurn(foot));
      up.position.copy(up.parent.worldToLocal(fpV(0,-.62,.72)));up.updateMatrixWorld(true);fpReach(A,fpV(0,0,0),q,fpV(0,1,0));fpFoot.add(b.g);return;}}
  const m=lam(0x3a4254),o=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,.95,14),m);o.position.set(0,-.3,.36);o.rotation.x=.87;fpFoot.add(o);add(fpFoot,G.box,darkM,0,.04,-.05,.12,.3,.1);
}
// The whole figure, for the views from outside. It is made again when the weapon, the view or the crew member changes.
function fpBodyMake(){
  if(!fp)return;const old=fp.body;if(old){floorG.remove(old.g);floorG.remove(old.flash);}fp.body=null;if(!fpView)return;
  const h=fp.h,w=h.weapon,bare=w==='fists',mount=!bare&&!!WEAPONS[w].shoulder,own=fpOwn(h),b=buildHero(Object.assign({},h,{unarmed:own&&!mount,bare,still:false,calm:false})),H=own&&!mount&&!bare?fpHands(b.g):null;
  const B={g:b.g,pose:b.pose||(()=>{}),pace:b.pace||(()=>{}),H,turn:old?old.turn:0,down:false,flash:glow(0xffc070,.7,0),spine:H&&(findBone(b.g,/spine$/i)||findBone(b.g,/spine/i))};
  if(H)for(const m of isPair(w)?[1,-1]:[1]){const A=m>0?H.right:H.left,k=fpPalm(A,w),fix=new THREE.Group(),hold=new THREE.Group();fix.scale.setScalar(1/(A.hand.getWorldScale(fpV()).x||1));hold.position.copy(k.at);hold.quaternion.copy(k.q);const gun=fpShape(w,LOOKS[(h.look||0)%4].acc,m);gun.quaternion.copy(fpRest(w,m)).invert();fix.add(hold);B.hold=hold;hold.add(gun);A.hand.add(fix);}
  brighten(B.g,h.race);floorG.add(B.g);floorG.add(B.flash);fp.body=B;
}
function fpBodyStep(dt){
  const F=fp,B=F.body;if(!B)return;const w=F.h.weapon,s=Math.sin(F.yaw),c=Math.cos(F.yaw),v=Math.hypot(F.vx,F.vz),go=v>.6&&!F.down&&!F.over;
  // the legs turn toward where they are going, and step backwards when that is behind
  let ang=go?Math.atan2(F.vx*c-F.vz*s,-(F.vx*s+F.vz*c)):0,back=false;if(Math.abs(ang)>1.75){back=true;ang-=Math.PI*Math.sign(ang);}
  B.turn+=(-ang*.7-B.turn)*Math.min(1,dt*10);B.g.position.set(F.x,0,F.z);B.g.rotation.y=F.yaw+Math.PI+B.turn;
  if(F.down||F.over&&!F.won){if(F.down&&!B.down){B.down=true;B.pose('down');}}else if(F.act>0){F.act-=dt;for(const x of mixers)if(x.g===B.g)x.mixer.update(dt*.7);}else if(go)fpLegs(B,back?-v:v);else B.pose(w==='fists'?'ready_fists':isBlade(w)?'ready_swing':'ready_gun',true);
  B.flash.material.opacity=0;if(!B.H||F.down)return;
  const H=B.H,A=H.right,L=H.left,sp=B.spine;
  // the clip may not set the spine every frame, so its last turn is taken back first
  if(sp){if(B.post&&sp.quaternion.equals(B.post))sp.quaternion.copy(B.pre);B.pre=sp.quaternion.clone();B.g.updateMatrixWorld(true);fpFace(sp,fpQ().setFromAxisAngle(fpV(0,1,0),-B.turn).multiply(fpTurn(sp)));B.post=sp.quaternion.clone();}
  const G=fpGun(),low=F.load>0?Math.sin(Math.PI*clamp(F.load/G.load,0,1)):0,view=fpQ().setFromEuler(new THREE.Euler(clamp(F.pitch,-.9,.9)-low*.7-F.dip*.5+F.kick*.1,F.yaw,0,'YXZ')),to=(x,y,z)=>fpV(x,y,z).applyQuaternion(view),mid=fpAt(A.up).add(fpAt(L.up)).multiplyScalar(.5),size=(A.l1+A.l2)/.52;
  const spot=w==='knives'?[.19,-.16,-.33]:isBlade(w)?[.04,-.2,-.36]:w==='pistols'?[.14,-.03,-.44]:w==='pistol'?[.06,-.02,-.46]:[.11,-.07,-.27];let p=null;
  for(const m of isPair(w)?[1,-1]:[1]){const D=m>0?A:L,at=[spot[0]*m,spot[1],spot[2]],q=view.clone(),mine=F.hand===m||F.both,k=F.swing>0&&mine?Math.sin((1-F.swing)*Math.PI):0,cut=isBlade(w)&&!isPair(w)?fpCutAt(F.way||1,F.swing>0?1-F.swing:0):null;if(cut)cut.at.toArray().forEach((v,i)=>{at[i]+=v;});else at[0]-=k*.3*m;
    const o=mid.clone().add(to(at[0]*size,at[1]*size,(at[2]+(mine?F.kick*.05:0))*size));if(cut){const tip=cut.tip.applyQuaternion(view);B.hold.quaternion.copy(D.hand.getWorldQuaternion(fpQ()).invert().multiply(fpClasp(D,w,o,tip,null,to(.7,-1,.2))));fpClasp(L,w,o.clone().addScaledVector(tip,-FPLOW*size),tip,null,to(-.7,-1,.2));if(L.rig)L.rig.apply(fpCurl(w),1);}else{q.multiply(isBlade(w)?fpBlade(w,m,m,k):fpRest(w,m));fpGrip(D,w,o,q,to(.7*m,-1,.2));}if(D.rig)D.rig.apply(fpCurl(w),1);if(!p||F.hand===m)p=o;}
  if(!isBlade(w)&&!isPair(w)){const pistol=w==='pistol';fpProp(L,p.clone().add(pistol?to(-.02,-.05,.0):to(-.005,(w==='rifle'||w==='machinegun'||w==='shotgun'?.05:w==='launcher'?.03:.065)-low*.12,-.26+low*.16)),to(.62,.3,-.72),to(.5,.85,.1),to(-.7,-1,.1));if(L.rig)L.rig.apply('brace',1);}
  if(F.flash>0&&!G.reach){B.flash.material.opacity=.95;B.flash.position.copy(p).add(to(0,.05,-(fpArm.userData.tip||.4)-.05));B.flash.scale.setScalar(.3+R()*.2);}
}
function fpLook(n){fpView=(n+FPVIEWS.length)%FPVIEWS.length;store('fpview',fpView);fpBodyMake();toast(FPVIEWS[fpView].name,'',900);}
// Where the line of the crosshair starts: the eyes, or a point beside the shoulder that the camera looks past. A wall at that side brings it in.
function fpEye(){
  const V=FPVIEWS[fpView];if(!V.back)return[fp.x,FPS.eye,fp.z];
  const c=Math.cos(fp.yaw),s=Math.sin(fp.yaw),y=Math.min(V.up,fp.top-.3),side=Math.max(0,Math.min(V.side,fpCast(fp.x,FPS.eye,fp.z,c,0,-s,V.side+.25)-.25));return[fp.x+c*side,y,fp.z-s*side];
}

/* ----- enemies ----- */
function fpFoe(kind,fists=!!fp.bare){
  const F=FOES[kind],b=buildFoe(kind,fists),look=foeLook(kind,fists)||{},hp=Math.round(F.hp*FPS.hp),drone=isDrone(kind);brighten(b.g,F.model==='mech'&&(look.foe||!look.race)?'mech':look.race);
  const bare=isBare(kind,fists),far=F.rng>1&&!bare;
  return{kind,name:F.name,g:b.g,mats:b.mats,pose:b.pose||(()=>{}),pace:b.pace||(()=>{}),stun:0,hp,max:hp,armor:F.armor,bare,kx:0,kz:0,away:0,dmg:bare&&!F.bare&&F.model==='soldier'?F.dmg.map(n=>Math.max(2,Math.round(n*.75))):F.dmg,crit:F.crit,pierce:F.pierce||0,rng:far?F.rng:1,x:0,z:0,ox:(R()-.5)*1.7,oz:(R()-.5)*1.7,yaw:0,
    r:F.model==='mech'?.8:F.model==='beast'?.65:drone?.55:.45,lo:drone?1.15:0,hi:drone?2.05:F.h*F.scale,speed:1.3+F.mov*.65,far,range:F.rng*FPS.range,stop:.5+R()*.4,hunter:drone||F.model==='beast',
    act:bare?'attack_punch':far?'attack_shoot':'attack_swing',ready:bare?'ready_fists':far?'ready_gun':'ready_swing',windup:far?.6:.45,lead:far?FIGHT.attack_shoot.hit:FIGHT.attack_swing.hit,rate:far?1.2:.9,
    wind:0,struck:false,cool:.4+R(),look:0,sees:false,seesPost:false,hunt:false,held:false,mad:0,flash:0,dead:false,t:R()*6,drone,big:F.model==='mech'};
}
function fpSpawn(kind){
  const f=fp.ready[kind]||fpFoe(kind);delete fp.ready[kind];for(const x of f.mix||[]){x.idle=0;if(!mixers.includes(x))mixers.push(x);}const k=fp.ways[fp.door++%fp.ways.length];f.x=k%map.W*CELL+(R()-.5);f.z=(k/map.W|0)*CELL+(R()-.5);f.g.position.set(f.x,0,f.z);floorG.add(f.g);fp.foes.push(f);
}
const fpPost=(x,z)=>fp.post.reduce((m,s)=>{const d=Math.hypot(Math.max(0,Math.abs(x-s.x)-s.hx),Math.max(0,Math.abs(z-s.z)-s.hz));return d<m.d?{d,s}:m;},{d:1e9,s:null});
function fpLit(f,on){for(const m of f.mats){if(m.emissive){if(on)m.emissive.setScalar(.6);else m.emissive.setHex(m.userData.e||0);}else m.color.setHex(on?0xff7070:0xffffff);}}
function fpHurtFoe(f,d,crit){
  if(f.gave)return roamStruck(f);if(f.dead)return;if(fp.roam&&!f.alert){d*=2;crit=true;roamAlert(f);}d=Math.max(1,Math.round(d));f.hp-=d;f.mad=5;f.flash=.09;fpLit(f,true);fpFloat(f,d,crit);fp.mark=.12;fp.markBig=crit||f.hp<=0;
  if(fp.roam&&roamYields(f))return roamYield(f);
  if(f.hp<=0){f.dead=true;f.t=0;f.pose('down');sfx.die();burst(f.x,(f.lo+f.hi)/2,f.z,f.drone?0x4fe0ff:0xffb03a,18,4,.6);if(f.drone||f.big)sfx.boom();}
  // a hard hit throws off a blow that is on its way
  else{tone('square',300,160,.05,.07);if(fp.roam)roamCover(f);if(d>=f.max*.25&&!f.big){f.wind=0;f.cool=Math.max(f.cool,.45);f.stun=.4;f.pose('hit');}}
}
function fpFloat(f,d,crit){v3.set(f.x,f.hi+.15,f.z).project(wCam);if(v3.z>1)return;const e=document.createElement('div');e.className='float'+(crit?' crit':'');e.textContent=d;e.style.left=(v3.x*.5+.5)*innerWidth+'px';e.style.top=(-v3.y*.5+.5)*innerHeight+'px';$('labels').append(e);setTimeout(()=>e.remove(),900);}
function fpHurtMe(f,x,z,shot,more=1){
  const h=fp.h;if(fp.down||fp.over)return;const g=guard(h,shot);if(g.miss){toast('Deflected','',500);return;}
  h.hp-=Math.max(1,Math.round((rollDmg(f,h,0).d*more-g.cut)*FPS.hurt));fp.quiet=0;fp.hurt=1;fp.hurtAt=Math.atan2(x-fp.x,z-fp.z);sfx.hit();
  if(h.hp<=0&&!h.used.stand&&has(h,'stand')){h.used.stand=true;h.hp=1;toast('Still standing','',900);}
  if(h.hp<=0){h.hp=0;fp.down=1.6;fpLetGo();sfx.lose();const left=party.some(o=>o.hp>0);toast(h.name+' is down',fp.duel?'':left?'Somebody else has to take over':'There is nobody left to send',1600);}
}
function fpHurtPost(n){
  if(fp.over)return;fp.health=Math.max(0,fp.health-Math.max(1,n));const s=fp.post[0];burst(s.x+(R()-.5)*s.hx*2,1.2+R(),s.z+(R()-.5)*s.hz*2,0xffa040,8,3,.5);noise(.08,.1,500);const k=fp.health/fp.max;
  if(k<=.25&&fp.warned>.25){fp.warned=.25;sfx.alarm();toast(fp.name+' is failing','Get them off it',1800);}else if(k<=.5&&fp.warned>.5){fp.warned=.5;sfx.alarm();toast(fp.name+' is at half strength','',1500);}
  if(k<=0){sfx.boom();burst(s.x,1.6,s.z,0xff8a3a,90,10,1);fp.shake=1;fpFinish(false);}
}
// Walks or runs a figure so that its feet keep up with the ground. v: units a second, below 0 for backwards.
function fpLegs(b,v){b.pose(Math.abs(v)>2.6?'run':'walk',true);b.pace(v);}
function fpFoeStep(f,dt){
  if(f.flash>0&&(f.flash-=dt)<=0)fpLit(f,false);f.t+=dt;
  if(f.kx||f.kz){f.x+=f.kx*dt;f.z+=f.kz*dt;const k=Math.exp(-dt*7);f.kx*=k;f.kz*=k;if(Math.hypot(f.kx,f.kz)<.3)f.kx=f.kz=0;fpPush(f,f.r*.9);}
  if(f.gave){f.kx=f.kz=0;return;}
  if(f.dead){if(f.drone){f.g.position.y=Math.max(-1.1,f.g.position.y-dt*3.2);f.g.rotation.z+=dt*2;}else if(f.t>1.3)f.g.position.y-=dt*1.2;if(f.t>2.4)floorG.remove(f.g);return;}
  const dx=fp.x-f.x,dz=fp.z-f.z,dp=Math.hypot(dx,dz),eye=Math.min(1.6,f.hi*.8),post=fpPost(f.x,f.z);f.mad-=dt;f.cool-=dt;f.look-=dt;
  if(f.look<=0){f.look=.2+R()*.15;f.sees=!fp.down&&fpSees(f.x,eye,f.z,fp.x,1.4,fp.z);f.seesPost=!!post.s&&fpSees(f.x,eye,f.z,post.s.x,Math.min(1.4,post.s.h*.7),post.s.z,post.s);f.hunt=!!fp.duel||!fp.down&&(f.mad>0&&dp<18||f.hunter&&dp<16||f.sees&&dp<7);}
  if(fp.roam&&roamFoeStep(f,dt,dp))return;
  const tx=f.hunt?fp.x:post.s.x,tz=f.hunt?fp.z:post.s.z,D=f.hunt?dp:post.d,clear=f.hunt?f.sees:f.far?f.seesPost:true,reach=f.far?f.range*(f.held?1:f.stop):f.r+1.35;
  const turn=(a,k)=>{let d=a-f.yaw;d-=TAU*Math.round(d/TAU);f.yaw+=d*Math.min(1,dt*k);};
  let go=false;
  if(f.wind>0){f.wind-=dt;turn(Math.atan2(tx-f.x,tz-f.z),10);if(fp.duel&&!f.far&&D>f.r+.8&&D<5){f.x+=Math.sin(f.yaw)*f.speed*.75*dt;f.z+=Math.cos(f.yaw)*f.speed*.75*dt;}if(!f.struck&&f.wind<=f.lead){f.struck=true;f.pose(f.act);}
    if(f.wind<=0){f.cool=f.rate*(.8+R()*.5);if(fp.duel||fp.roam&&f.far&&!f.drone&&R()<.6){f.away=.35+R()*.7;f.side=R()<.5?-1:1;}
      if(f.far){const y=f.drone?(f.lo+f.hi)/2:1.35,s=Math.sin(f.yaw),c=Math.cos(f.yaw),x0=f.x+s*(f.r+.25),z0=f.z+c*(f.r+.25),ty=f.hunt?1.35:Math.min(1.3,post.s.h*.6),off=.035*Math.hypot(tx-x0,tz-z0);fpBolt(f,x0,y,z0,tx+(R()-.5)*off*2-x0,ty+(R()-.5)*off-y,tz+(R()-.5)*off*2-z0,17,0xff4a3a,.08);tone('sawtooth',900,220,.12,.08);}
      else{sfx.swing();if(D<reach+.55){if(f.hunt)fpHurtMe(f,f.x,f.z,false,f.boot?1.35:1);else fpHurtPost(rollDmg(f,{armor:0},0).d);}}}}
  // in a duel they circle and give ground between blows
  else if(f.away>0&&!(f.stun>0)){f.away-=dt;const a=Math.atan2(tx-f.x,tz-f.z),b=a+f.side*(D<3?2.2:1.5);f.held=false;turn(a,8);f.x+=Math.sin(b)*f.speed*.7*dt;f.z+=Math.cos(b)*f.speed*.7*dt;fpLegs(f,-f.speed*.7);}
  else if(clear&&D<reach){f.held=true;f.pose(f.ready);turn(Math.atan2(tx-f.x,tz-f.z),8);if(f.cool<=0&&!fp.down){if(fp.duel&&f.bare){f.boot=R()<.3;f.act=f.boot?'attack_kick':'attack_punch';f.lead=FIGHT[f.act].hit;f.windup=f.lead+.16;}f.wind=f.windup;f.struck=false;}}
  else{go=!((f.stun-=dt)>0);f.held=false;}
  if(go){
    let gx=tx,gz=tz;if(!(f.hunt&&f.sees&&dp<9)&&!(!f.hunt&&post.d<1.5)){const n=fpNext(f.hunt?fp.near:fp.field,f);if(n){gx=n[0]*CELL+f.ox;gz=n[1]*CELL+f.oz;}
      // behind a closed door there is no way to go, so they wait for whoever comes through it
      else if(fp.roam&&!f.sees&&fp.near[kk(...fpTile(f))]<0){f.pose(f.ready);go=false;}}
    if(go){const a=Math.atan2(gx-f.x,gz-f.z);turn(a,7);f.x+=Math.sin(a)*f.speed*dt;f.z+=Math.cos(a)*f.speed*dt;fpLegs(f,f.speed);}}
  fpSettle(f,dp,dx,dz);
}
// Keeps a figure clear of the others, of the crew member and of everything solid, and draws it there.
function fpSettle(f,dp,dx,dz){
  for(const o of fp.foes)if(o!==f&&!o.dead){const x=f.x-o.x,z=f.z-o.z,d=Math.hypot(x,z),m=f.r+o.r+.15;if(d<m&&d>.001){f.x+=x/d*(m-d)*.5;f.z+=z/d*(m-d)*.5;}}
  if(dp<f.r+.6&&dp>.001){f.x-=dx/dp*(f.r+.6-dp);f.z-=dz/dp*(f.r+.6-dp);}
  fpPush(f,f.r*.9);f.g.position.set(f.x,f.drone?.05+Math.sin(f.t*3)*.1:0,f.z);f.g.rotation.y=f.yaw;
}

/* ----- shots ----- */
function fpBolt(by,x,y,z,dx,dy,dz,speed,color,size,more){
  const d=Math.hypot(dx,dy,dz)||1,m=new THREE.Mesh(G.ball,bas(color));m.scale.setScalar(size);m.add(glow(color,7,.9));m.position.set(x,y,z);floorG.add(m);fp.bolts.push(Object.assign({by,m,x,y,z,vx:dx/d*speed,vy:dy/d*speed,vz:dz/d*speed,life:4,fall:0},more));
}
function fpBlast(x,y,z,rad,dmg,color){
  sfx.boom();burst(x,Math.max(.4,y),z,color,70,9,.8);fp.shake=Math.max(fp.shake||0,.5);fp.light=6;
  for(const f of fp.foes){if(f.dead&&!f.gave)continue;const d=Math.hypot(f.x-x,f.z-z)-f.r;if(d<rad&&fpSees(x,Math.max(.6,y),z,f.x,1.2,f.z))fpHurtFoe(f,dmg(f)*(1-.5*Math.max(0,d)/rad),false);}
}
// near: how far a swung saber reaches a bolt. ahead: how far to the side, as a cosine. pow: the damage of a bolt sent back, against what it would have done.
const FPPARRY={near:2.4,ahead:.35,pow:1.5};
function fpParry(b){
  const f=b.by,on=f&&!f.dead&&fp.foes.includes(f),v=Math.hypot(b.vx,b.vy,b.vz)*1.5,o=on?null:fpOver(fp.yaw,fp.pitch,0),far=on?0:Math.min(o.wall,30),d=on?[f.x-b.x,(f.lo+f.hi)/2-b.y,f.z-b.z]:[o.x+o.dx*far-b.x,o.y+o.dy*far-b.y,o.z+o.dz*far-b.z],l=Math.hypot(...d)||1;
  b.mine=b.back=true;b.life=4;[b.vx,b.vy,b.vz]=d.map(c=>c/l*v);const c=LOOKS[(fp.h.look||0)%4].acc;b.m.material.color.setHex(c);for(const g of b.m.children)if(g.material&&g.material.color)g.material.color.setHex(c);
  burst(b.x,b.y,b.z,c,14,4,.35);fp.light=Math.max(fp.light||0,3);fp.shake=Math.max(fp.shake||0,.12);tone('square',1500,420,.1,.1);noise(.05,.12,3200);
}
// Where o is from whoever leads: how far (d, and x and z of it), and how much of that is straight ahead (1) and not to the side (0) or behind (-1).
const fpToward=o=>{const x=o.x-fp.x,z=o.z-fp.z,d=Math.hypot(x,z)||1;return{x,z,d,ahead:(-Math.sin(fp.yaw)*x-Math.cos(fp.yaw)*z)/d};};
// Whether a blow that goes this far lands on enemy f.
const fpWithin=(f,reach,ahead)=>{const t=fpToward(f);return t.d<reach+f.r&&t.ahead>ahead&&fpSees(fp.x,1.4,fp.z,f.x,1.4,f.z);};
function fpBoltStep(b,dt){
  b.life-=dt;b.vy-=b.fall*dt;const v=Math.hypot(b.vx,b.vy,b.vz),d=v*dt,ux=b.vx/v,uy=b.vy/v,uz=b.vz/v,post=!b.mine&&fp.post.find(s=>Math.abs(b.x+ux*d-s.x)<s.hx+.1&&Math.abs(b.z+uz*d-s.z)<s.hz+.1&&b.y<s.h+.3);
  let hit=false,foe=null;
  // a saber that is being swung sends a bolt back to where it came from
  if(!b.mine&&fp.h.weapon==='saber'&&fp.swing>.25&&!fp.down){const t=fpToward(b);if(t.d<FPPARRY.near&&t.ahead>FPPARRY.ahead&&b.vx*t.x+b.vz*t.z<0)return fpParry(b);}
  if(post){fpHurtPost(rollDmg(b.by,{armor:0},0).d);hit=true;}
  else if(!b.mine&&!fp.down&&Math.hypot(b.x-fp.x,b.z-fp.z)<.55&&b.y>.1&&b.y<2){fpHurtMe(b.by,b.x-b.vx,b.z-b.vz,true);hit=true;}
  else if(b.mine&&(foe=fp.foes.find(f=>!f.dead&&Math.hypot(b.x-f.x,b.z-f.z)<f.r+.3&&b.y>f.lo-.3&&b.y<f.hi+.3))){hit=true;if(b.back){const r=rollDmg(b.by,foe,0);burst(b.x,b.y,b.z,0x9fe8ff,8,3,.3);fpHurtFoe(foe,r.d*FPPARRY.pow,r.crit);}}
  else{const c=fpCast(b.x,b.y,b.z,ux,uy,uz,d);if(c<d){b.x+=ux*Math.max(0,c-.05);b.y+=uy*Math.max(0,c-.05);b.z+=uz*Math.max(0,c-.05);hit=true;if(!b.mine)burst(b.x,b.y,b.z,0xff6a3a,5,2,.3);else if(!b.back)roamHit(b.x+ux*.1,b.z+uz*.1);}}
  if(hit||b.life<=0){if(b.blast)fpBlast(b.x,b.y,b.z,b.blast,b.dmg,b.color);b.gone=true;floorG.remove(b.m);return;}
  b.x+=ux*d;b.y+=uy*d;b.z+=uz*d;b.m.position.set(b.x,b.y,b.z);
}
// The enemy under the crosshair: {f, t, head}. The aim is a little kinder further away, and more so on a touch screen.
function fpOver(yaw,pitch,slack,all){
  const c=Math.cos(pitch),dx=-Math.sin(yaw)*c,dy=Math.sin(pitch),dz=-Math.cos(yaw)*c,[ex,ey,ez]=fpEye(),wall=fpCast(ex,ey,ez,dx,dy,dz,90);let best=null;
  // all: also whoever has given up, but only right under the crosshair
  for(const f of fp.foes){if(f.dead&&!(all&&f.gave))continue;if(f.gave)slack=0;const x=f.x-ex,z=f.z-ez,t=(x*dx+z*dz)/(c*c||1);if(t<=0||t-f.r>wall||best&&t>best.t)continue;
    const y=ey+dy*t,off=Math.hypot(dx*t-x,dz*t-z),up=Math.max(0,f.lo-y,y-f.hi);if(off<f.r+t*slack&&up<.05+t*slack*.7)best={f,t,head:!f.drone&&y>f.hi*.8&&off<f.r*.6};}
  return{best,wall,dx,dy,dz,x:ex,y:ey,z:ez};
}
// Nobody who still fights is near, so a blow at somebody on their knees was meant for them.
const fpAlone=()=>!fp.foes.some(o=>!o.dead&&Math.hypot(o.x-fp.x,o.z-fp.z)<6);
const fpHand=(m=1)=>{const c=Math.cos(fp.yaw),s=Math.sin(fp.yaw);return[fp.x+c*.2*m-s*.7,FPS.eye-.16+Math.sin(fp.pitch)*.7,fp.z-s*.2*m-c*.7];};
// how: 'tap' for a quick tap, 'heavy' for the harder blow.
function fpShoot(how){
  const h=fp.h,w=h.weapon,G=GUNS[w],V=how==='heavy'&&G.heavy||G;if(V.boot)return fpKick();if(fp.cool>0||fp.load>0||fp.down||fp.over||fp.duel&&fp.rest>0)return;
  if(G.mag&&fp.ammo[w]<=0)return fpReload();
  fp.cool=Math.max(fp.cool,-.03)+(how==='tap'&&G.tap||V.every);fp.kick=1;fp.both=!!V.both;if(fpBoth(w))fp.hand=-fp.hand;const roll=(f,k)=>{const r=rollDmg(h,f,lr(h));return[r.d*V.pow*k,r.crit];};
  if(G.reach){sfx.swing();fp.swing=1;fp.way=-fp.way;if(w==='fists')fpAct('attack_punch',.5);for(const f of fp.foes){if(f.dead&&!(f.gave&&fpAlone()))continue;if(fpWithin(f,G.reach,.55)){const[d2,c]=roll(f,1);fpHurtFoe(f,d2,c);}}return;}
  if(fp.roam)roamNoise();
  fp.flash=.05;fp.light=Math.max(fp.light||0,2.2);const steady=clamp(1-(h.st.aim-10)*.05,.5,1.4);
  if(G.auto){tone('sawtooth',w==='rifle'?1150:820,300,.07,.09);noise(.04,.07,2600);}else if(G.blast){tone('sine',190,60,.22,.3);noise(.12,.2,900);}else if(G.pellets)sfx.blam();else sfx.shot();
  if(G.blast){fp.ammo[w]--;const o=fpOver(fp.yaw,fp.pitch,0),[x,y,z]=fpHand(),far=Math.min(o.wall,40),color=h.wcolor||0xff9a3a,tx=o.x+o.dx*far-x,ty=o.y+o.dy*far-y,tz=o.z+o.dz*far-z;
    fpBolt(h,x,y,z,tx,ty+(w==='launcher'?far*.05:0),tz,G.speed,color,w==='plasma'?.2:.12,{mine:true,fall:w==='launcher'?5:0,blast:G.blast+(h.rad>1&&w==='launcher'?1:0),color,dmg:f=>roll(f,1)[0]});}
  else if(G.pellets){
    // everything that lands on one enemy counts as one hit
    fp.ammo[w]--;const got=new Map(),tight=clamp(steady,.7,1.2);
    for(let i=0;i<G.pellets;i++){const a=i/G.pellets*TAU+R(),far=G.spread*tight*Math.sqrt(R()),o=fpOver(fp.yaw+Math.cos(a)*far,fp.pitch+Math.sin(a)*far,0,true),d=o.best?o.best.t:o.wall,x=o.x+o.dx*d,y=o.best?clamp(o.y+o.dy*d,o.best.f.lo,o.best.f.hi):o.y+o.dy*d,z=o.z+o.dz*d;fpTrail(x,y,z,1);
      if(o.best){const[d2,c]=roll(o.best.f,(o.best.head?1.6:1)*clamp(G.near/d,.35,1)),g=got.get(o.best.f)||{d:0,c:false,t:d};g.d+=d2;g.c=g.c||c||o.best.head;got.set(o.best.f,g);burst(x,y,z,0xffc070,2,2.5,.25);}else if(o.wall<89){burst(x,y,z,0x9fe8ff,2,2,.25);roamHit(x,z);}}
    for(const[f,g]of got){if(g.t<5&&!f.big){const k=G.push/(Math.hypot(f.x-fp.x,f.z-fp.z)||1);f.kx=(f.x-fp.x)*k;f.kz=(f.z-fp.z)*k;}fpHurtFoe(f,g.d,g.c);}}
  else for(const m of V.both?[1,-1]:[fp.hand]){if(fp.ammo[w]<=0)break;fp.ammo[w]--;
    const n=()=>(R()+R()-1)*G.spread*steady,o=fpOver(fp.yaw+n(),fp.pitch+n(),fp.assist,true),d=o.best?o.best.t:o.wall,x=o.x+o.dx*d,y=o.best?clamp(o.y+o.dy*d,o.best.f.lo,o.best.f.hi):o.y+o.dy*d,z=o.z+o.dz*d;fpTrail(x,y,z,m);
    if(o.best){const[d2,c]=roll(o.best.f,o.best.head?1.6:1);burst(x,y,z,0xffc070,4,2.5,.25);fpHurtFoe(o.best.f,d2,c||o.best.head);}else if(o.wall<89){burst(x,y,z,0x9fe8ff,4,2,.25);roamHit(x,z);}}
  fp.pitch=clamp(fp.pitch+G.kick*.35,-1.2,1.2);if(fp.ammo[w]<=0)fpReload();
}
// A move of the whole figure, for the views from outside.
function fpAct(clip,t){fp.act=t;if(fp.body)fp.body.pose(clip);}
// A kick, whatever is in hand: it hits whoever is nearest ahead, and pushes them back.
function fpKick(){
  if(!fp||fp.paused||fp.down||fp.over||fp.boot>0||fp.duel&&fp.rest>0)return;const h=fp.h,K=FPBOOT,M=MOVES.kick;fp.boot=K.every;fp.leg=1;fp.cool=Math.max(fp.cool,.3);sfx.swing();fpAct(M.act,.75);
  let t=null,near=1e9;for(const f of fp.foes){if(f.dead)continue;const d=Math.hypot(f.x-fp.x,f.z-fp.z);if(d<near&&fpWithin(f,K.reach,.6)){near=d;t=f;}}
  if(!t)return;const r=rollDmg(Object.assign(Object.create(h),{rng:1,weapon:'fists',dmg:M.dmg,dbonus:fistBonus(h),crit:.05+h.st.aim*.005+(RACES[h.race].crit||0)+M.crit}),t,lr(h));
  if(!t.big){t.kx=(t.x-fp.x)/near*K.push;t.kz=(t.z-fp.z)/near*K.push;t.wind=0;t.stun=K.stun;t.cool=Math.max(t.cool,K.stun);}fpHurtFoe(t,r.d,r.crit);if(!t.dead&&!t.big)t.pose('hit');fp.shake=Math.max(fp.shake||0,.25);noise(.08,.16,420);
}
function fpTrail(x,y,z,hand){const[a,b,c]=fpHand(hand),m=new THREE.Mesh(G.box,bas(0x8ff0ff,{transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set((a+x)/2,(b+y)/2,(c+z)/2);m.lookAt(x,y,z);m.scale.set(.025,.025,Math.hypot(x-a,y-b,z-c));floorG.add(m);fp.trails.push({m,t:.07});}
// Where a grenade leaves the hand and how fast: onto the enemy it is meant for, or ahead and up. FALL pulls it down.
const FPFALL=14,fpCanThrow=()=>!!fp&&!fp.bare&&!fp.paused&&!fp.down&&!fp.over&&!(fp.lobbed>0);
function fpThrow(){
  const[x,y,z]=fpHand(fpBoth(fp.h.weapon)||fpTouch?-1:1),f=fpAimed();
  if(f){const dx=f.x-x,dy=(f.lo+f.hi)/2-y,dz=f.z-z,t=clamp(Math.hypot(dx,dy,dz)/14,.35,1.3);return{x,y,z,vx:dx/t,vy:dy/t+FPFALL*t/2,vz:dz/t};}
  const c=Math.cos(fp.pitch),up=Math.sin(fp.pitch)+.22,k=15/Math.hypot(c,up);return{x,y,z,vx:-Math.sin(fp.yaw)*c*k,vy:up*k,vz:-Math.cos(fp.yaw)*c*k};
}
function fpGrenade(){
  if(!fpCanThrow())return;const h=fp.h;if(grenades<1){toast('No grenades left','',800);return;}const o=fpThrow();grenades--;fp.lobbed=.7;fp.cool=Math.max(fp.cool,.45);fp.dip=Math.max(fp.dip,.8);sfx.swing();
  fpBolt(h,o.x,o.y,o.z,o.vx,o.vy,o.vz,Math.hypot(o.vx,o.vy,o.vz),0xffb03a,.1,{mine:true,fall:FPFALL,blast:fpNade(h),color:0xff8a3a,dmg:f=>Math.max(1,ri(8,13)+h.gbonus-f.armor)});
}
const fpNade=h=>3.4+.8*(h.grad-1);
// The path of a grenade, drawn while its button is held.
function fpArc(){
  const g=new THREE.Group(),dots=[...Array(14)].map(()=>{const o=new THREE.Mesh(G.ball,bas(0xffd8a0));o.scale.setScalar(.05);g.add(o);return o;}),ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,40),bas(0xff9a3a,{transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;g.add(ring);g.visible=false;floorG.add(g);return{g,dots,ring};
}
function fpArcStep(){
  const A=fp.arc,on=fp.lob&&grenades>0&&fpCanThrow();A.g.visible=on;if(!on)return;
  const o=fpThrow(),dt=.04,pts=[];for(let i=0;i<60;i++){o.vy-=FPFALL*dt;const v=Math.hypot(o.vx,o.vy,o.vz),d=v*dt,c=fpCast(o.x,o.y,o.z,o.vx/v,o.vy/v,o.vz/v,d),k=Math.min(d,c)/v;o.x+=o.vx*k;o.y+=o.vy*k;o.z+=o.vz*k;pts.push([o.x,o.y,o.z]);if(c<d)break;}
  A.dots.forEach((m,i)=>{m.position.set(...pts[Math.floor((i+1)/A.dots.length*(pts.length-1))]);});A.ring.position.set(o.x,Math.max(.05,o.y),o.z);A.ring.scale.setScalar(fpNade(fp.h)*.8);
}
function fpDrink(){if(!fp||fp.paused||fp.down||fp.over)return;const h=fp.h;if(potions<1)return toast('No potions left','',800);if(h.hp>=h.max)return toast('Already at full health','',800);potions--;h.hp=Math.min(h.max,h.hp+h.pot);sfx.heal();}

/* ----- aiming by touch -----
   The right thumb is a stick that turns the view, and letting go of it attacks. A target zone round the crosshair pulls the aim onto whoever is in it.
   With auto lock the view follows one enemy and a push of the stick picks the next. With auto fire the weapon goes off by itself. */
const fpWrap=a=>a-TAU*Math.round(a/TAU);
// How far off the crosshair an enemy is: a to the side and p up, in radians. s: half its width, d: its distance.
function fpOff(f){const[x,y,z]=fpEye(),dx=f.x-x,dz=f.z-z,d=Math.hypot(dx,dz)||.01,h=f.lo+(f.hi-f.lo)*.62;return{a:fpWrap(Math.atan2(-dx,-dz)-fp.yaw),p:Math.atan2(h-y,d)-fp.pitch,s:Math.atan(f.r*.8/d),d:Math.hypot(f.x-fp.x,f.z-fp.z),seen:()=>fpSees(x,y,z,f.x,h,f.z)};}
function fpNear(w){let b=null;for(const f of fp.foes){if(f.dead)continue;const o=fpOff(f),e=Math.hypot(o.a,o.p)-o.s;if(e<w&&(!b||e<b.e)&&o.seen())b={f,o,e};}return b;}
// The enemy that the controls are holding on to, if any.
const fpAimed=()=>!fpTouch||!fp?null:fpOpt.lock?fp.target:fp.caught;
function fpOrder(how){const G=fpGun();if(fp.todo.length<(G.blast?1:G.reach?3:6))fp.todo.push({how,wait:.4});}
function fpLetGo(){if(!fp)return;fp.fire=false;fp.look=fp.stick=null;fp.holds.clear();fp.todo=[];fp.burst=0;fp.lob=false;fpRing.close();}
// Auto lock: the next enemy in view on that side (x), or the nearest or furthest one (y).
function fpSwitch(x,y){
  const l=fp.foes.filter(f=>!f.dead).map(f=>({f,o:fpOff(f)})).filter(e=>e.f!==fp.target&&e.o.seen());if(!l.length)return;
  if(Math.abs(x)>=Math.abs(y)){const go=e=>{const a=-e.o.a*Math.sign(x);return a>0?a:a+TAU;};l.sort((a,b)=>go(a)-go(b));}else l.sort((a,b)=>(a.o.d-b.o.d)*(y<0?1:-1));
  fp.target=l[0].f;fp.lost=0;
}
function fpLookStep(dt){
  const F=fp,S=F.look,T=FPTOUCH;F.caught=null;if(!fpTouch||F.down||F.over){F.target=null;return;}
  if(fpOpt.lock){
    if(F.target&&(F.target.dead||!F.foes.includes(F.target)))F.target=null;
    if(F.target){F.lost=fpOff(F.target).seen()?0:(F.lost||0)+dt;if(F.lost>.7)F.target=null;}
    if(!F.target){let v=1e9;for(const f of F.foes){if(f.dead)continue;const o=fpOff(f),k=Math.abs(o.a)*4+o.d*.5-(f.held?3:0);if(k<v&&o.d<34&&o.seen()){v=k;F.target=f;F.lost=0;}}if(F.target)F.pushed=true;}
    if(F.target){const o=fpOff(F.target),k=1-Math.exp(-dt*14);F.yaw+=clamp(o.a*k,-6*dt,6*dt);F.pitch=clamp(F.pitch+o.p*k,-1.2,1.2);
      const d=S?Math.hypot(S.x,S.y):0;if(d<.35)F.pushed=false;else if(d>.6&&!F.pushed){F.pushed=true;fpSwitch(S.x,S.y);}return;}
  }else F.target=null;
  // with nobody to lock on to, the stick turns the view as it does without auto lock
  const d=S?Math.hypot(S.x,S.y):0,c=!fpOpt.lock&&fpOpt.zone?fpNear(T.zone):null;F.caught=c&&c.f;
  // the zone holds an enemy that is in it, until the stick is pushed most of the way
  if(c&&d<.8){const k=1-Math.exp(-dt*11*(1-d/.9));F.yaw+=c.o.a*k;F.pitch+=c.o.p*k;}
  F.edge=d>.92?Math.min(1,(F.edge||0)+dt*2.2):0;
  if(d){const k=Math.pow(d,1.7)/d*(c?d<.8?.25:.6:1);F.yaw-=S.x*k*(T.turn+T.edge*F.edge)*dt;F.pitch-=S.y*k*T.tilt*dt;}
  F.pitch=clamp(F.pitch,-1.2,1.2);
}
// Decides whether the weapon goes off now.
function fpTrigger(dt){
  const F=fp,G=fpGun(),auto=fpTouch&&fpOpt.auto;if(F.fire||F.keys.has('Space'))return fpShoot();if(F.load>0){F.todo=[];F.burst=0;return;}
  // with auto fire but neither a zone nor a lock, the crosshair itself has to be on somebody
  const f=fpAimed(),o=f&&fpOff(f),off=o?Math.hypot(o.a,o.p):9,near=o&&off<(G.reach?.5:Math.max(.04,o.s*.8+F.assist));
  if(auto&&!fpOpt.lock&&!fpOpt.zone){const b=fpOver(F.yaw,F.pitch,G.reach?.3:F.assist).best;if(b&&(!G.reach||Math.hypot(b.f.x-F.x,b.f.z-F.z)<G.reach+b.f.r))fpShoot();return;}
  if(auto){if(near&&(!G.reach||o.d<G.reach+f.r)&&o.seen())fpShoot();return;}
  // a machine gun fires while the thumb is down, but a thumb that is only looking round fires at nobody. A second finger always fires.
  if(G.auto&&F.holds.size){
    if(f?near&&o.seen():fpOver(F.yaw,F.pitch,F.assist).best)F.onto=F.t;const T=FPTOUCH,on=F.t-F.onto<.15;
    if([...F.holds].some(([id,t])=>{const d=F.t-t;return d>T.spin&&(on||id!==F.turner||!F.turned&&d>T.still);})){F.burst=0;return fpShoot();}
  }
  if(F.cool>0)return;if(F.burst>0){F.burst--;return fpShoot();}
  // the first in line waits a moment for the aim to settle on the enemy it is meant for
  const n=F.todo[0];if(!n)return;n.wait-=dt;if(!f||near||n.wait<=0||fpGun().heavy&&fpGun().heavy.boot){F.todo.shift();if(G.auto&&n.how==='tap'){F.burst=G.auto-1;fpShoot();}else fpShoot(n.how);}
}

/* ----- one moment of the fight ----- */
function fpStep(dt){
  const F=fp,h=F.h;F.t+=dt;
  // the crew member
  const K=c=>F.keys.has(c)?1:0;let mx=K('KeyD')-K('KeyA'),mz=K('KeyW')+K('ArrowUp')-K('KeyS')-K('ArrowDown');if(F.stick){mx+=F.stick.x;mz+=F.stick.y;}const len=Math.hypot(mx,mz);if(len>1){mx/=len;mz/=len;}
  F.yaw+=(K('ArrowLeft')-K('ArrowRight'))*2.3*dt+F.lookX;F.pitch=clamp(F.pitch+F.lookY,-1.2,1.2);F.lookX=F.lookY=0;fpLookStep(dt);if(F.down||F.over)mx=mz=0;
  const sp=clamp(3.9+h.mov*.45,4.4,7),s=Math.sin(F.yaw),c=Math.cos(F.yaw),k=1-Math.exp(-dt*11);F.vx+=((c*mx-s*mz)*sp-F.vx)*k;F.vz+=((-s*mx-c*mz)*sp-F.vz)*k;F.x+=F.vx*dt;F.z+=F.vz*dt;fpPush(F,.45);if(F.duel)for(const o of[F,...F.foes]){o.x=clamp(o.x,F.mid[0]-13,F.mid[0]+13);o.z=clamp(o.z,F.mid[1]-9.2,F.mid[1]+9.2);}
  const pace=Math.hypot(F.vx,F.vz),b0=F.bob;F.bob+=pace*dt*1.5;if(pace>1&&Math.floor(b0/Math.PI)!==Math.floor(F.bob/Math.PI))sfx.step();F.lean+=(mx-F.lean)*Math.min(1,dt*8);
  F.quiet+=dt;if(!F.down&&F.quiet>5&&h.hp<h.max*.6)h.hp=Math.min(h.max*.6,h.hp+2.5*dt);
  if(!F.down&&F.med>0&&h.hp<h.max&&F.solids.some(o=>o.p&&o.p.type==='med'&&Math.hypot(o.x-F.x,o.z-F.z)<3)){const n=Math.min(F.med,h.max-h.hp,9*dt);h.hp+=n;F.med-=n;if(F.med<=0)toast('The first aid cabinet is empty','',1400);}
  F.cool-=dt;F.lobbed-=dt;F.boot-=dt;if(F.load>0&&(F.load-=dt)<=0){F.ammo[h.weapon]=fpGun().mag;tone('square',300,520,.06,.08);}
  fpTrigger(dt);
  // what the enemies walk towards when they are after the crew member
  const[tx,tz]=fpTile(F),tk=kk(tx,tz);if(tk!==F.nearK&&isOpen(tx,tz)&&(!inWay(tk)||!F.near)){F.nearK=tk;F.near=fpField([tk]);}if(!F.near)F.near=F.field;
  if(!(F.duel&&F.rest>0)){if(F.calm>0)F.calm-=dt;const sl=F.calm>0?dt*.5:dt;for(const f of F.foes)fpFoeStep(f,sl);}F.foes=F.foes.filter(f=>f.gave||!(f.dead&&f.t>2.4));
  for(const b of F.bolts.slice())fpBoltStep(b,dt);F.bolts=F.bolts.filter(b=>!b.gone);
  for(const t of F.trails){t.t-=dt;t.m.material.opacity=Math.max(0,t.t/.07)*.8;if(t.t<=0)floorG.remove(t.m);}F.trails=F.trails.filter(t=>t.t>0);
  updParticles(dt);
  if(F.over)return;
  if(F.roam&&!F.down)return roamStep(dt);
  if(F.down){F.down-=dt;if(F.down<=0){F.down=.01;if(!F.duel&&party.some(o=>o.hp>0))fpRelief();else fpFinish(false);}}
  if(F.roam)return;
  // waves
  const alive=F.foes.reduce((n,f)=>n+(f.dead?0:1),0);
  if(F.duel){if(F.rest>0){F.rest-=dt;if(F.rest<=0){sfx.fight();toast('Fight!','',900);}}else if(!alive&&!(F.foes[0]&&F.foes[0].t<1.1))fpFinish(true);return;}
  if(F.rest>0){F.rest-=dt;if(F.rest<=0){F.queue=F.waves[F.wave].slice();F.wave++;F.spawnIn=0;sfx.fight();toast('Wave '+F.wave+' of '+F.waves.length,F.wave===F.waves.length?'The last one':'',1500);}}
  else if(F.queue.length){F.spawnIn-=dt;if(F.spawnIn<=0&&alive<FPS.cap){fpSpawn(F.queue.shift());F.spawnIn=.6;}}
  else if(!alive){if(F.wave>=F.waves.length)fpFinish(true);else{F.rest=FPS.rest;toast('Quiet, for now','Reload. The next wave is on its way',2200);sfx.pick();}}
}
// Somebody else in the crew takes over from the one who fell, back where the fight began.
async function fpRelief(){
  fp.paused=true;fpUnlock();const f=fp,i=await fpPick(f.h.name+' is down',['The rest of the crew hears it over the radio. There is no time to argue.'],f.lend);if(fp!==f)return;
  // on a first person floor the next one steps in on the spot
  if(f.roam){roamOwn();run.lead=i;f.own=[party[i].weapon,party[i].wi];}else{f.x=map.sx*CELL;f.z=map.sz*CELL;f.yaw=-map.sdir*Math.PI/2;}f.pitch=0;f.nearK=-1;for(const o of f.foes)if(Math.hypot(o.x-f.x,o.z-f.z)<6)o.cool=Math.max(o.cool,1.5);fpTake(i);f.keys.clear();f.paused=false;
}
const fpHelp=()=>fpTouch?['Drag on the left to move and on the right to aim. Every time you let go on the right you attack, so tap quickly to keep firing. Rifles and machine guns keep firing while you hold and an enemy is in the crosshair. To fire anywhere else, hold your thumb still, or hold a second finger down. Blades and twin pistols hit harder if you aim for a moment before you let go.','Hold Weapons, slide towards the one you want and let go. Or tap Weapons, and then tap one.','Hold Grenade to see where it will land, and let go to throw. Zone pulls your aim onto an enemy near the crosshair. Auto lock follows one enemy, and a push of the stick picks the next. Auto fire attacks by itself. Kick pushes back whoever is close, with any weapon in hand. With your fists up, a tap punches and a longer hold kicks. With an arc saber, swing as a bolt comes near to send it back. Tap the ammunition to reload, and the goal at the top left for Auto lock, Auto fire and Zone.']:['WASD moves, the mouse aims and fires, and the arrow keys turn. The right button is a harder blow with blades and fires both twin pistols. With your fists up it kicks. With an arc saber, swing as a bolt comes near to send it back. R reloads, holding Q opens the weapon wheel, where the mouse picks one, and a quick Q or the mouse wheel goes through them. G throws a grenade, F kicks, H drinks a potion and V changes the view. Space fires too.'];
async function fpPause(){
  if(!fp||fp.paused||fp.over||fp.down)return;if(fp.roam)return roamPause();const f=fp;f.paused=true;fpLetGo();f.keys.clear();fpUnlock();
  const n=await say('Paused',fpHelp(),['Back to the fight','Give up'],null,{at:0,deep:1});
  if(fp!==f)return;f.paused=false;if(n===1)fpFinish(false);
}

/* ----- the view, the readouts and the controls ----- */
function fpAim(dt=0){
  const V=FPVIEWS[fpView];
  if(!V.back)wCam.position.set(fp.x,FPS.eye+Math.sin(fp.bob*2)*.035,fp.z);
  else{const[x,y,z]=fpEye(),c=Math.cos(fp.pitch),dx=Math.sin(fp.yaw)*c,dy=-Math.sin(fp.pitch),dz=Math.cos(fp.yaw)*c,room=Math.max(.1,fpCast(x,y,z,dx,dy,dz,V.back+.3)-.3);
    // a wall behind pushes the camera in at once; it drifts back out
    fp.back=Math.min(room,fp.back==null?room:fp.back+dt*5);wCam.position.set(x+dx*fp.back,y+dy*fp.back,z+dz*fp.back);if(fp.body)fp.body.g.visible=Math.hypot(wCam.position.x-fp.x,wCam.position.z-fp.z)>.8;}
  wCam.rotation.set(fp.pitch,fp.yaw,0);wCam.updateMatrixWorld();
}
function fpFrame(dt){
  const F=fp;if(!F)return;if(!F.paused)fpStep(dt);if(fp!==F||!floorG)return;
  const h=F.h,u=fpArm.userData;F.kick*=Math.exp(-dt*13);F.dip*=Math.exp(-dt*9);F.hurt=Math.max(0,F.hurt-dt*1.6);F.shake=Math.max(0,(F.shake||0)-dt*1.8);F.light=Math.max(0,(F.light||0)-dt*28);F.flash=(F.flash||0)-dt;F.swing=Math.max(0,(F.swing||0)-dt*(F.h.weapon==='fists'?4.6:F.h.weapon==='knives'?6:2.7));F.leg=Math.max(0,(F.leg||0)-dt*2.1);F.mark=(F.mark||0)-dt;
  fpAim(dt);fpArcStep();fpBodyStep(F.paused?0:dt);if(F.down&&!fpView)wCam.position.y=Math.max(.5,FPS.eye-(1.6-F.down)*1.6);wCam.rotation.z=-F.lean*.012+(R()-.5)*F.shake*.05+(F.down&&!fpView?.5*Math.min(1,1.6-F.down):0);wCam.rotation.x+=(R()-.5)*F.shake*.05;
  if(!F.roam)pos.yaw=F.yaw;else for(const m of markers)if(!m.userData.still)m.rotation.y=Math.atan2(F.x-m.position.x,F.z-m.position.z);torchL.position.copy(wCam.position);torchL.intensity=(darkOn?1.7:1)+F.light;for(const t of lamps)t.s.scale.setScalar(2.4*(.9+Math.sin(time*3+t.p)*.1));for(const f of turners)f(dt);
  const G=fpGun(),[x,y,z]=u.at,low=F.load>0?Math.sin(Math.PI*clamp(F.load/G.load,0,1)):0,tall=wCam.aspect<1,w=tall?.5:1,bx=Math.cos(F.bob)*.008,by=-Math.abs(Math.sin(F.bob))*.012,pair=fpBoth(h.weapon),fist=h.weapon==='fists',kick=pair?0:F.kick,after=G.every-F.cool,rack=G.rack&&!low&&after>.4&&after<.8?Math.sin((after-.4)/.4*Math.PI):0;
  fpArm.position.set(x*w+bx,y+(tall?.045:0)+by-F.dip*.35-low*.16,z-(tall?.2:0)+kick*(G.blast||G.rack?.09:.045)+rack*.05);fpArm.rotation.set(kick*(G.blast||G.rack?.2:.09)-low*.55-F.dip*.6+rack*.13,-F.lean*.03+low*.25,F.lean*-.04-rack*.16);
  if(G.reach&&!pair){const g=fpArm.children[0],c=fpCutAt(F.way||1,F.swing>0?1-F.swing:0);fpWieldTwo(g,c.at,c.tip);fpStreak(F.swing>.86?null:g,F.swing>.45);}else fpStreak(null);
  // each hand of a pair moves on its own
  if(pair)fpArm.children.forEach((g,i)=>{const m=i?-1:1,mine=F.hand===m||F.both,k=F.swing>0&&mine?Math.sin((1-F.swing)*Math.PI):0,r=mine&&!G.reach?F.kick:0;if(fist){g.position.set((i?-2*x*w:0)-m*k*(x*w*.8),k*.1+(m<0?.02:0),-k*.42-(m<0?.05:0));g.rotation.set(0,m*k*.25,m*k*.5);return;}g.position.set(i?-2*x*w:0,0,r*.045);if(G.reach)fpWield(g,fpV(-m*k*.2,k*.06,-k*.14),fpBlade(h.weapon,m,m,k));else g.rotation.set(r*.09,0,0);});
  {const k=Math.sin(F.leg*Math.PI);fpFoot.visible=F.leg>0&&!F.down;fpFoot.position.set((.16-k*.1)*w,-1+k*.82,-.2-k*.95);fpFoot.rotation.x=-(1-k)*.8;if(k>0&&!pair){fpArm.position.y-=k*.08;fpArm.position.x+=k*.05;}}
  fpArm.visible=!F.down;fpFlash.material.opacity=F.flash>0?.95:0;fpFlash.position.set(fpArm.position.x-(pair&&F.hand<0?2*x*w-u.in:u.in),fpArm.position.y+(u.top?u.top*.5:.06)+u.rise,fpArm.position.z-(u.tip||.4)-.03);fpFlash.scale.setScalar(.22+R()*.12);
  renderer.render(world,wCam);if(!fpView){renderer.autoClear=false;renderer.clearDepth();renderer.render(fpScene,fpCam);renderer.autoClear=true;}fpHud();
}
function fpHud(all){
  const F=fp,h=F.h,H=F.hud,D=F.duel&&F.foes[0],G=fpGun(),set=(id,v,f)=>{if(all||H[id]!==v){H[id]=v;f($(id),v);}},txt=(id,v)=>set(id,v,(e,t)=>{e.textContent=t;}),bar=(id,v)=>set(id,Math.round(v*200)/200,(e,t)=>{e.style.transform='scaleX('+t+')';});
  const left=F.queue.length+F.foes.reduce((n,f)=>n+(f.dead?0:1),0);
  txt('fpPost',F.roam?F.goal:F.name);bar('fpPostBar',F.duel?D?clamp(D.hp/D.max,0,1):0:F.roam?0:F.health/F.max);txt('fpWave',F.roam?named(map.name)+(F.after?' · '+F.after+' after you':''):F.duel?F.duel.title||'One against one':F.rest>0?(F.wave?'Wave '+(F.wave+1):'First wave')+' in '+Math.ceil(F.rest):'Wave '+F.wave+' of '+F.waves.length+' · '+left+' left');
  txt('fpName',h.name);txt('fpHp',Math.ceil(h.hp)+' / '+h.max);bar('fpHpBar',clamp(h.hp/h.max,0,1));txt('fpGun',fpName(h.weapon,h));txt('fpAmmo',G.mag?F.load>0?'Reloading':F.ammo[h.weapon]+' / '+G.mag:'');
  set('fpZone',fpTouch&&!fpOpt.lock&&fpOpt.zone&&!F.down&&!F.over?(F.caught?'on ':'- ')+Math.round(Math.tan(FPTOUCH.zone)/Math.tan(wCam.fov*Math.PI/360)*innerHeight):null,(e,v)=>{e.hidden=v==null;if(v!=null){const[c,n]=v.split(' ');e.className=c==='on'?c:'';e.style.width=e.style.height=n+'px';}});
  const ready=!!G.heavy&&!fpOpt.auto&&[...F.holds.values()].some(t=>F.t-t>FPTOUCH.hold);set('fpAim',(F.holds.size?'on ':'')+(ready?'strong ':'')+(F.load>0||F.cool>.35?'busy ':'')+(fpOpt.lock?'lock':''),(e,v)=>{e.className=v;});
  txt('fpGrenN',String(grenades));txt('fpPotN',String(potions));set('fpSwap',F.arms.length>1,(e,v)=>{e.hidden=!v;});set('fpSwapI',h.weapon,(e,v)=>{e.innerHTML=fpIcon(v);});set('fpLoad',!!G.mag,(e,v)=>{e.hidden=!v;});
  fpHabitHud(set);
  set('fpGren',!F.bare,(e,v)=>{e.hidden=!v;});
  const aim=!F.paused&&!G.blast&&fpOver(F.yaw,F.pitch,F.assist).best,over=!!aim&&(!G.reach||Math.hypot(aim.f.x-F.x,aim.f.z-F.z)<G.reach+aim.f.r);set('fpCross',(over?'on':'')+(F.mark>0?F.markBig?' big':' hit':''),(e,v)=>{e.className=v;});
  set('fpHurt',Math.round(Math.max(F.hurt*.6,!F.down&&h.hp<h.max*.3?.35:0)*20)/20,(e,v)=>{e.style.opacity=v;});
  set('fpFrom',F.hurt>.05?Math.round((F.yaw-F.hurtAt+Math.PI)*20)/20:null,(e,v)=>{e.style.opacity=v==null?0:1;if(v!=null)e.style.transform='rotate('+v+'rad)';});
  set('fpUse',F.roam&&!F.paused&&F.use?F.use.text:'',(e,v)=>{e.hidden=!v;e.lastElementChild.textContent=v;});
  if(all||F.frame++%5===0)fpMap();
}
function fpMap(){
  if(fp.roam&&fp.loaded)look();
  // a large first person floor scrolls under whoever leads
  const W=map.W,H=map.H,big=Math.max(W,H),X=fp.x/CELL,Z=fp.z/CELL,M=smallMap(fp.roam?Math.min(big,ROAM.map):big,X,Z);
  const known=(x,z)=>!fp.roam||map.seen[kk(clamp(Math.round(x),0,W-1),clamp(Math.round(z),0,H-1))];
  for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(map.g[z][x]!==1&&known(x,z))M.tile(x,z,'#2a3350');
  for(const s of fp.solids)if(s.p&&known(s.x/CELL,s.z/CELL))M.box(s.x/CELL,s.z/CELL,s.hx*2/CELL,s.hz*2/CELL,fp.post.includes(s)?'#5fe08a':s.p.type==='med'?'#bfffd0':fp.roam&&s.p.type==='person'?'#ffffff':fp.roam&&s.p.type==='door'?'#c8d0e0':fp.roam&&s.p.type==='crate'?'#ffb03a':'#5a6884');
  if(fp.roam)for(const l of fp.spots)M.ring(l);
  for(const f of fp.foes)if(!f.dead&&(!fp.roam||f.alert||f.sighted))M.dot(f.x/CELL,f.z/CELL,f.big?4:2.7,'#ff4a4a');
  M.arrow(X,Z,-fp.yaw,6,4,4.5);
}
function fpClear(){if(!fp)return;habitEnd();party.forEach(derive);for(const s of fp.shine.values())for(const c of s.copies)if(c.parent)c.parent.remove(c);fpUnlock();fpRing.close();if(fp.roam)roamOwn();if(floorG)for(const g of fpHung())floorG.remove(g);fp=null;fpSparks.visible=false;pLife.fill(0);for(let i=0;i<PN;i++)pPos[i*3+1]=-999;pGeo.attributes.position.needsUpdate=true;torchL.intensity=1;$('labels').textContent='';}
function fpClose(){const on=isRoam();fpClear();document.body.classList.remove('fps','roam');if(on&&map&&state==='explore'){reveal();drawParty();}}
// The outline of each weapon from the side, seen in its model by tools/silhouettes.py: how high it is when it is 100 wide, and its path.
const FPSHAPE={pistol:[66,'M79 65 80 62 75 45 73 43 62 45 57 40 54 34 30 31 29 25 0 24 0 13 22 12 27 14 33 11 34 10 33 1 45 0 52 0 57 2 69 2 86 0 89 13 97 15 98 20 97 31 91 33 90 37 100 61 80 66 79 66 79 65ZM64 41 68 40 66 35 59 34 57 38 61 42 64 41Z'],
  rifle:[52,'M66 51 66 46 62 34 60 33 48 33 47 33 44 26 28 25 27 27 25 27 21 22 0 22 0 12 1 12 1 9 2 9 1 7 2 7 2 4 4 4 4 6 7 9 8 8 9 9 10 8 11 9 12 8 14 9 14 8 16 9 16 8 18 9 20 8 25 9 31 8 43 8 43 6 41 5 41 0 45 0 50 0 50 5 49 6 49 8 48 8 63 8 71 12 99 12 100 13 99 35 97 35 97 34 95 34 95 32 90 24 74 23 71 25 70 29 78 44 73 46 72 48 66 52 66 51ZM55 32 56 27 54 25 47 26 47 27 46 28 48 32 55 32ZM59 32 60 30 57 26 58 28 56 32 59 32Z'],
  machinegun:[44,'M59 43 51 42 55 30 55 26 56 25 55 15 52 15 50 14 24 15 22 14 22 13 21 12 22 10 0 10 0 7 1 6 7 7 7 2 9 2 9 7 20 7 22 6 22 5 24 4 50 4 51 3 53 3 53 1 54 0 56 1 74 1 76 4 83 3 85 7 97 8 98 7 100 8 99 24 98 24 97 23 96 15 85 15 85 16 82 17 80 18 80 20 85 28 84 29 81 31 78 31 78 29 74 21 72 24 68 24 66 23 64 17 62 30 60 44 59 43ZM72 23 74 18 72 18 72 21 71 23 71 21 70 18 68 18 66 21 68 23 72 23ZM73 4 73 2 57 2 56 3 58 3 60 4 60 5 72 5 73 4Z'],
  shotgun:[24,'M73 24 73 22 69 16 66 17 61 16 60 14 56 14 56 13 49 11 44 10 43 12 19 11 18 9 5 9 4 8 0 8 0 5 4 3 5 0 6 0 7 2 32 2 33 3 38 1 48 1 50 2 57 2 67 1 68 3 71 3 75 5 95 5 97 5 97 6 98 5 100 5 99 21 95 21 83 12 75 12 75 14 80 21 73 24ZM67 15 67 14 67 12 67 14 66 15 65 12 62 12 62 15 63 16 67 15Z'],
  launcher:[47,'M84 46 82 45 83 41 83 37 80 30 75 30 71 33 65 32 60 30 58 26 54 25 52 21 47 24 36 23 36 24 34 25 33 23 23 23 22 25 19 25 18 23 9 24 9 20 0 19 1 9 8 9 8 6 11 5 19 5 20 4 22 4 24 5 33 5 34 4 37 5 36 6 43 6 44 5 48 4 49 3 50 3 50 1 51 0 52 1 74 1 75 3 73 3 73 4 83 4 86 6 87 12 89 14 90 16 90 22 98 32 100 41 99 43 100 46 99 46 84 46ZM72 31 73 31 74 27 72 26 72 29 70 32 71 28 70 26 67 25 63 24 61 27 62 29 65 31 72 31Z'],
  plasma:[26,'M91 25 89 22 80 22 70 25 64 24 62 21 35 20 33 16 29 16 21 18 18 16 10 16 0 10 0 6 3 4 9 2 32 1 33 2 52 2 56 1 68 2 71 0 77 0 81 1 84 6 86 7 93 7 97 12 100 13 99 20 94 26 93 26 91 25ZM75 20 75 17 71 19 73 21 75 21 75 20Z'],
  saber:[4,'M76 4 0 4 0 0 76 0 77 1 99 1 100 4 77 3 76 4Z'],
  sword:[20,'M76 20 76 12 19 12 8 12 0 10 8 8 22 8 76 8 75 1 76 0 77 0 77 8 95 9 97 8 99 9 100 10 98 12 79 11 77 12 77 20 76 20Z'],
  knife:[24,'M60 24 59 23 60 17 49 17 43 16 12 16 0 13 15 8 37 7 60 7 61 0 63 0 62 6 64 7 66 8 81 8 87 9 98 7 100 10 100 17 98 19 94 19 92 18 78 19 64 17 62 18 61 24 60 24Z']};
// The picture of a weapon on the wheel, in a square of 100. Blades lie across it, and a pair is drawn twice.
function fpIcon(w){
  if(w==='fists')return'<path d="M22 44q0-9 8-9h2v-5q0-8 8-8 6 0 8 4 3-4 8-4 6 0 8 5 3-3 7-3 8 0 8 9v24q0 9-6 15v14H38V73Q22 66 22 54Z"/>';
  const k=(WEAPONS[w]||{}).pair||w,[h,d]=FPSHAPE[k]||FPSHAPE.pistol,at=(x,y,a,z,t)=>'<path d="'+d+'" fill-rule="evenodd" stroke-width="'+(t||0)+'" transform="translate('+x+' '+y+') rotate('+a+') scale('+z+') translate(-50 '+-h/2+')"/>';
  if(w==='knives')return at(50,50,45,1.05,4)+at(50,50,135,1.05,4);if(w==='pistols')return at(38,34,0,.66)+at(62,68,0,.66);
  return isBlade(w)?at(50,50,45,1.1,k==='saber'?6:4):at(50,50,0,k==='pistol'?.86:1);
}
/* The weapon wheel. open() puts it round a point, with the weapons in a ring and the first at the top. aim() takes where the thumb or the mouse is, from its middle,
   and marks the weapon that way, and close(true) takes it out. A tap on the open wheel counts from its middle in the same way. */
const fpRing={on:false,n:0,pick:null,dx:0,dy:0,at:0,dead:15,
  open(x,y){
    const el=$('fpRing'),n=this.n=fp.arms.length,R=48,size=Math.min(40,Math.round(TAU*R/n*.98));if(n<2)return;
    this.x=x=clamp(x,73,innerWidth-73);const low=y<98;this.y=y=clamp(y,73,innerHeight-73-(low?25:0));
    el.innerHTML='<div'+(low?' class="low"':'')+' style="left:'+x+'px;top:'+y+'px"><u></u>'+fp.arms.map((w,i)=>{const t=i*TAU/n-Math.PI/2;
      return'<svg viewBox="0 0 100 100" width="'+size+'" height="'+size+'" class="'+(i===fp.wi?'has':'')+'" style="left:'+(67+Math.cos(t)*R)+'px;top:'+(67+Math.sin(t)*R)+'px">'+fpIcon(w)+'</svg>';}).join('')+'<b></b></div>';
    const d=el.firstChild;d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const q=d.getBoundingClientRect();this.aim(e.clientX-q.left-q.width/2,e.clientY-q.top-q.height/2);this.close(true);});
    this.on=true;this.pick=null;this.dx=this.dy=0;this.name();el.hidden=false;document.body.classList.add('ring');
  },
  name(){const w=fp.arms[this.pick==null?fp.wi:this.pick];$('fpRing').querySelector('b').textContent=fpName(w,fp.h)+(GUNS[w].mag?'  '+fp.ammo[w]+' / '+GUNS[w].mag:'');},
  aim(x,y){
    if(!this.on)return;this.dx=x;this.dy=y;const p=Math.hypot(x,y)>this.dead?Math.round((Math.atan2(y,x)+Math.PI/2)/TAU*this.n+this.n)%this.n:null;if(p===this.pick)return;
    const el=$('fpRing'),a=360/this.n;this.pick=p;el.querySelectorAll('svg').forEach((o,i)=>o.classList.toggle('on',i===p));
    el.querySelector('u').style.background=p==null?'':'conic-gradient(from '+(p-.5)*a+'deg,var(--amber) '+a+'deg,transparent 0)';this.name();if(p!=null)sfx.step();
  },
  close(take){if(!this.on)return;const p=this.pick;this.on=false;this.pick=null;$('fpRing').hidden=true;document.body.classList.remove('ring');if(take&&p!=null&&fp&&!fp.paused&&!fp.over&&!fp.down&&p!==fp.wi)fpDraw(p);}
};
let fpTouch=matchMedia('(pointer:coarse)').matches,fpNoLock=false,fpHeld=0;
const fpLocked=()=>document.pointerLockElement===canvas;
function fpUnlock(){if(fpLocked())document.exitPointerLock();}
// Some frames do not let a page hold the mouse. There, dragging aims and Space fires.
function fpLock(){
  if(fpLocked()||fpNoLock)return;const no=()=>{if(!fpNoLock){fpNoLock=true;toast('Drag to aim, Space fires','This window cannot hold the mouse',3200);}};
  if(!canvas.requestPointerLock)return no();try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(e=>{if(e&&e.name!=='SecurityError')no();});}catch(e){no();}
}
document.addEventListener('pointerlockerror',()=>{if(fpLive()&&!fp.again){fpNoLock=true;toast('Drag to aim, Space fires','This window cannot hold the mouse',3200);}});
document.addEventListener('pointerlockchange',()=>{fpHeld=performance.now();if(fpLive()&&!fpLocked())fpPause();});
// the first movement after the mouse is caught can be the jump to where it is held, so it does not count
document.addEventListener('mousemove',e=>{if(fp&&!fp.paused&&fpLocked()&&performance.now()-fpHeld>60){if(fpRing.on){let x=fpRing.dx+clamp(e.movementX,-300,300),y=fpRing.dy+clamp(e.movementY,-300,300);const d=Math.hypot(x,y),k=d>90?90/d:1;return fpRing.aim(x*k,y*k);}fp.lookX-=clamp(e.movementX,-300,300)*.0022;fp.lookY-=clamp(e.movementY,-300,300)*.0022;}});
document.addEventListener('mousedown',e=>{if(!fp||fp.paused||!fpLocked())return;if(e.button===0)fp.fire=true;else if(e.button===2&&fpGun().heavy&&!fp.down&&!fp.over)fpOrder('heavy');});document.addEventListener('mouseup',()=>{if(fp&&!fpTouch)fp.fire=false;});
document.addEventListener('wheel',e=>{if(fp&&!fp.paused&&fpLocked()&&fp.arms.length>1&&performance.now()-(fp.rolled||0)>250){fp.rolled=performance.now();fpDraw(fp.wi+(e.deltaY>0?1:-1));}},{passive:true});
addEventListener('blur',()=>{if(fpLive())fpPause();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&fpLive())fpPause();});
{const pad=$('fpPad'),base=$('fpStick'),knob=base.firstElementChild,hold=new Map(),SPAN=52;
  const aim=(o,e)=>{const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;if(!fp||fp.paused)return;
    // slower while the crosshair is on somebody, so that a thumb can stay on them
    const k=(e.pointerType==='touch'?.0062:.005)*(fpTouch&&$('fpCross').className.startsWith('on')?.6:1);fp.lookX-=dx*k;fp.lookY-=dy*k;};
  // the stick on the right rests above the weapon's name and jumps to the thumb
  const aimS=$('fpAim'),aimK=aimS.firstElementChild,far=(e,o)=>{let x=(e.clientX-o.x)/SPAN,y=(e.clientY-o.y)/SPAN;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}return[x,y,d];};
  const drop=e=>{const o=hold.get(e.pointerId);hold.delete(e.pointerId);if(!o)return;if(o.kind==='move'){if(fp)fp.stick=null;base.classList.remove('on');base.style.cssText='';knob.style.transform='';}
    if(o.kind==='turn'){aimS.style.transform=aimK.style.transform='';if(fp)fp.look=null;}
    if((o.kind==='turn'||o.kind==='tap')&&fp){const at=fp.holds.get(e.pointerId);fp.holds.delete(e.pointerId);
      // every touch on the right that ends is an attack, unless the weapon was already firing
      if(at!=null&&e.type!=='pointercancel'&&!fpOpt.auto&&!fp.paused&&!fp.down&&!fp.over){const t=fp.t-at,G=fpGun();if(!G.auto||t<=FPTOUCH.spin||t<=FPTOUCH.still&&o.kind==='turn'&&!fp.turned)fpOrder(G.heavy&&t>FPTOUCH.hold?'heavy':'tap');}}
    if(o.kind==='lob'&&fp){const on=fp.lob;fp.lob=false;if(on&&e.type!=='pointercancel')fpGrenade();}};
  const move=e=>{const o=hold.get(e.pointerId);if(!o||o.kind==='tap'||o.kind==='lob')return;if(o.kind==='look')return aim(o,e);const[x,y,d]=far(e,o);
    if(o.kind==='turn'){aimK.style.transform='translate('+x*SPAN*.6+'px,'+y*SPAN*.6+'px)';if(fp){fp.look=d<.12?null:{x,y};if(d>FPTOUCH.drag)fp.turned=true;}return;}knob.style.transform='translate('+x*SPAN*.8+'px,'+y*SPAN*.8+'px)';if(fp)fp.stick=d<.12?null:{x,y:-y};};
  pad.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();if(!fp||fp.paused)return;if(e.pointerType==='mouse'){fpTouch=false;document.body.classList.remove('touch');fp.assist=.01;if(!fpNoLock)return fpLock();}else{fpTouch=true;document.body.classList.add('touch');fp.assist=.028;}
    try{pad.setPointerCapture(e.pointerId);}catch(_){}
    fpRing.close();
    const has=k=>[...hold.values()].some(o=>o.kind===k),left=e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&!has('move'),kind=left?'move':e.pointerType==='mouse'?'look':has('turn')?'tap':'turn';hold.set(e.pointerId,{kind,x:e.clientX,y:e.clientY});
    if(kind==='turn'||kind==='tap')fp.holds.set(e.pointerId,fp.t);
    if(kind==='turn'){fp.turner=e.pointerId;fp.turned=false;const r=aimS.getBoundingClientRect();aimS.style.transform='translate('+(e.clientX-r.left-r.width/2)+'px,'+(e.clientY-r.top-r.height/2)+'px)';}
    if(left){base.classList.add('on');base.style.cssText='left:'+(e.clientX-60)+'px;top:'+(e.clientY-60)+'px;bottom:auto';}});
  const gren=$('fpGren');gren.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();if(!fpCanThrow())return;if(grenades<1)return fpGrenade();try{gren.setPointerCapture(e.pointerId);}catch(_){}hold.set(e.pointerId,{kind:'lob'});fp.lob=true;});
  for(const el of[pad,gren]){el.addEventListener('pointermove',move);for(const ev of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,drop);el.addEventListener('contextmenu',e=>e.preventDefault());}
  // Weapons: hold, slide towards one and let go. A tap leaves the wheel open to tap one, and with two weapons it takes the other.
  const sw=$('fpSwap');let by=null;
  sw.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();if(!fp||fp.paused||fp.over||fp.down)return;if(fpRing.on)return fpRing.close();try{sw.setPointerCapture(e.pointerId);}catch(_){}by={id:e.pointerId,x:e.clientX,y:e.clientY,far:false};fpRing.open(e.clientX,e.clientY);});
  sw.addEventListener('pointermove',e=>{if(!by||by.id!==e.pointerId)return;const x=e.clientX-by.x,y=e.clientY-by.y;if(Math.hypot(x,y)>fpRing.dead)by.far=true;if(by.far)fpRing.aim(e.clientX-fpRing.x,e.clientY-fpRing.y);});
  for(const ev of['pointerup','pointercancel','lostpointercapture'])sw.addEventListener(ev,e=>{if(!by||by.id!==e.pointerId)return;const far=by.far;by=null;if(!fpRing.on)return;if(e.type!=='pointerup'||far)return fpRing.close(e.type==='pointerup');if(fp.arms.length<3)fpDraw(fp.wi+1);});
  const show=()=>{for(const[id,on]of[['fpLockT',fpOpt.lock],['fpAutoT',fpOpt.auto],['fpZoneT',fpOpt.zone&&!fpOpt.lock]])$(id).setAttribute('aria-pressed',on);$('fpZoneT').disabled=fpOpt.lock;};show();
  // on a touch screen the box shows only what to do, until a tap opens it
  $('fpTop').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!e.target.closest('#fpTog'))$('fpTop').classList.toggle('open');});
  for(const[id,k]of[['fpLockT','lock'],['fpAutoT','auto'],['fpZoneT','zone']])$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(fp&&fp.paused)return;fpOpt[k]=!fpOpt[k];store('fp'+k,fpOpt[k]?1:0);if(fp){fp.todo=[];fp.burst=0;fp.target=null;}show();});
  for(const[id,fn]of[['fpLoad',fpReload],['fpArms',fpReload],['fpPot',fpDrink],['fpHabit',fpHabit],['fpHold',fpHoldOn],['fpKickB',fpKick],['fpLook',()=>fpLook(fpView+1)],['fpUse',()=>roamUse()]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(fp&&!fp.paused&&!fp.over&&!fp.down)fn();});}
document.body.classList.toggle('touch',fpTouch);
// Full screen, where the browser has it. An iPhone doesn't, so the button stays away there.
{const d=document,root=d.documentElement,on=()=>d.fullscreenElement||d.webkitFullscreenElement,b=$('fsBtn');d.body.classList.toggle('canfull',!!(d.fullscreenEnabled||d.webkitFullscreenEnabled));
  b.onclick=()=>{try{const p=on()?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(root.requestFullscreen||root.webkitRequestFullscreen).call(root,{navigationUI:'hide'});if(p&&p.catch)p.catch(()=>{});}catch(e){}};
  const show=()=>{b.setAttribute('aria-label',on()?'Leave full screen':'Full screen');b.querySelector('path').setAttribute('d',on()?'M7 2v5H2M16 7h-5V2M11 16v-5h5M2 11h5v5':'M2 7V2h5M11 2h5v5M16 11v5h-5M7 16H2v-5');};for(const n of['fullscreenchange','webkitfullscreenchange'])d.addEventListener(n,show);}
const FPKEYS=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
function fpKey(e){
  if(!fp||fp.paused)return;const c=e.code;if(FPKEYS.includes(c))fp.keys.add(c);else if(e.repeat||fp.over||fp.down)return;
  else if(c==='KeyE'&&fp.roam)roamUse();else if(c==='KeyR')fpReload();else if(c==='KeyQ'){fpRing.open(innerWidth/2,innerHeight/2);fpRing.at=e.timeStamp;}else if(c==='KeyE'){if(fp.arms.length>1)fpDraw(fp.wi+1);}else if(/^Digit[1-9]$/.test(c)){if(fp.arms[+c[5]-1])fpDraw(+c[5]-1);}else if(c==='KeyV')fpLook(fpView+1);else if(c==='KeyG'){if(!fp.bare)fpGrenade();}else if(c==='KeyF')fpKick();else if(c==='KeyX'&&fp.roam)SIT.down();else if(c==='KeyH')fpDrink();else if(c==='KeyC')fpHabit();else if(c==='KeyB')fpHoldOn();else if(c==='Escape'||c==='KeyP')fpPause();else return;
  e.preventDefault();
}
// a quick press of Q changes to the weapon before, and holding it keeps the wheel open
addEventListener('keyup',e=>{if(!fp)return;fp.keys.delete(e.code);if(e.code==='KeyQ'&&fpRing.on){if(fpRing.pick==null&&e.timeStamp-fpRing.at<250)fpDraw(fp.wi-1);else fpRing.close(true);}});

/* ---------- first person floors ----------
   A floor with "fps": true is explored in first person from start to finish: free movement in place of steps, with the enemies already standing there.
   state stays "explore", so every trigger and step of the story works as it does anywhere else, and fp.roam tells the two kinds of first person apart.
   roamTick() starts it on such a floor and ends it when the crew leaves. The clock stops while anybody talks or a menu is open (fp.paused).
   Letters: "foes" stand on their tile, look the way of "dir", and walk between it and the marked tiles in "path": "ab". "use" on an object words its button. They notice whoever they see or hear.
   Their "meet" event runs when the first of a group notices, and "win" when the last is down. A "fight" step sends its group in on the tiles lettered "at", or from nearby.
   "weapons": "found" on the story means that the crew has only what it finds: whatever enemies drop, and weapons in crates and "give" steps. run.guns lists them. */
const ROAM={reach:4.1,see:24,dim:12,wide:1.15,near:3.6,hear:6,notice:.35,share:.5,hide:.6,grab:1.5,wake:.35,map:16,yield:.42,meek:.6}; // reach: how far away things can be used. see, wide, near: what enemies see, in units and radians to each side, and how close is too close. hear: steps that a shot carries. map: tiles across the small map. dim: see, on a dark floor. yield: the share of their health at which they may give up, and meek how likely that is
let roamOff=false;
const roamFloor=()=>state==='explore'&&!!map&&!!map.data&&!!map.data.fps&&!site&&!autoPlay;
const foundOnly=()=>STORY&&run&&STORY.weapons==='found'?(run.guns||(run.guns=[])).filter(w=>GUNS[w]):null;
const roamMenu=()=>['menu','story','term','sheet','shop','skills','coder'].some(id=>!$(id).hidden);
function roamTick(){
  if(state==='arcade')return; // the floor waits where it is
  if(!busy)roamOff=false;if(state==='explore'&&floorG&&map&&!site&&darkOn!==isDark())buildWorld();const want=roamFloor()&&!roamOff;
  if(isRoam()&&(!want||fp.map!==map))fpClose();if(want&&!fp)roamStart();
}
// Waits, behind a dark screen, until the enemies' and the crew's models are there.
const roamReady=async()=>{for(let i=0;i<220&&roamFloor()&&!roamOff&&!(isRoam()&&fp.map===map&&fp.loaded);i++)await wait(.1);};
function roamStart(){
  const F=fp=Object.assign(fpNew(clamp(+map.data.height||3.5,3.5,10)),{roam:true,map,x:pos.px,z:pos.pz,yaw:pos.yaw,med:40,at:[pos.x,pos.z],tile:-1,trod:kk(pos.x,pos.z),loaded:false,stale:true,use:null,look2:0,goal:'',after:0,spots:[],events:[],drops:[],hot:null,check:null,keep:true,own:null});
  let still=false;Object.defineProperty(F,'paused',{get:()=>still||!F.loaded||busy&&!F.hot||roamMenu(),set:v=>{still=v;}});
  F.end=()=>roamLost(F);document.body.classList.add('fps','roam');$('sheet').hidden=true;fpSparks.visible=true;
  let i=run.lead|0;if(!party[i]||party[i].hp<=0)i=party.findIndex(h=>h.hp>0);if(i<0){i=0;party[0].hp=1;}
  const looks=[...map.enc.values()].flatMap(e=>e.group.map(k=>foeLook(k,!!e.fists))).filter(Boolean).concat(party[i]);
  Promise.race([Promise.all([loadWeapons(),...looks.map(w=>needChar(w,true)).filter(Boolean)]),wait(20)]).then(()=>{
    if(fp!==F)return;roamFoes();F.arc=fpArc();for(const d of run.drops||[])if(d.at===map.id)roamShow(d);roamTake(i);roamSolids();fpAim();
    try{renderer.compile(world,wCam);renderer.compile(fpScene,fpCam);}catch(e){}F.loaded=true;roamTile();fpHud(true);});
}
// Whoever leads. Their own weapon goes back in their hand when they stop.
function roamTake(i){const h=party[i];run.lead=i;fp.own=[h.weapon,h.wi];fpTake(i);}
function roamOwn(){const F=fp;if(!F.own||!F.h)return;[F.h.weapon,F.h.wi]=F.own;F.h.bare=handsOnly(F.h);for(const h of party)h.hp=h.hp>0?Math.max(1,Math.round(h.hp)):0;derive(F.h);}
function roamSolids(){fp.stale=false;fp.solids=fpSolids(fp.top);fp.nearK=-1;fp.tile=-1;}
// The floor is built again when doors change. What belongs to the view is taken off it first, and put back on the new one.
const fpHung=()=>{const F=fp;return[...F.foes.map(f=>f.g),...(F.bolts||[]).map(b=>b.m),...(F.trails||[]).map(t=>t.m),...(F.drops||[]).map(d=>d.g),...F.body?[F.body.g,F.body.flash]:[],...F.arc?[F.arc.g]:[]];};
function roamHang(on){const F=fp,all=fpHung();for(const g of all)if(on)floorG.add(g);else floorG.remove(g);if(on)F.stale=true;}

/* ----- the enemies on the floor ----- */
function roamSpawn(e){const F=fp;if(!isRoam()||F.map!==map||!F.loaded)return;const l=e.group.map(k=>needChar(foeLook(k,!!e.fists),true)).filter(Boolean);if(!l.length)return roamFoes();Promise.race([Promise.all(l),wait(15)]).then(()=>{if(fp===F)roamFoes();});}
// Makes the figures match the groups in map.enc: new groups get theirs, and those of a group that is gone leave.
function roamFoes(){
  const F=fp,on=new Set(map.enc.values());
  F.foes=F.foes.filter(f=>{if(f.dead||!f.enc||on.has(f.enc))return true;floorG.remove(f.g);return false;});
  for(const[k,e]of map.enc){if(F.foes.some(f=>f.enc===e))continue;const L=(map.data.legend||{})[e.letter]||{},x0=k%map.W*CELL,z0=(k/map.W|0)*CELL,way=[...String(L.path||'')].filter(c=>map.marks[c]).map(c=>map.marks[c][0]);
    e.group.forEach((kind,i)=>{const a=i*2.4,f=roamFoe(kind,!!e.fists),r=i?1.3+.15*i:0;Object.assign(f,{enc:e,k,alert:false,x:x0+Math.sin(a)*r,z:z0+Math.cos(a)*r,face:L.dir==null?null:facing(L.dir),way:way.length?[k,...way]:null,leg:0,rest:R()*2,seen:0});
      fpPush(f,f.r);f.yaw=f.face==null?Math.atan2(F.x-f.x,F.z-f.z)+Math.PI*.8:f.face;f.g.position.set(f.x,0,f.z);f.g.rotation.y=f.yaw;f.hx=f.x;f.hz=f.z;floorG.add(f.g);F.foes.push(f);});}
}
// "tough" on a floor: how much more health its enemies have, 1 to 3. Half of what is more than 1 goes for the damage they do.
function roamFoe(kind,fists){
  const f=fpFoe(kind,fists),n=clamp(+map.data.tough||1,1,3);if(n>1){f.hp=f.max=Math.round(f.max*n);f.dmg=f.dmg.map(d=>d*(1+(n-1)/2));}return f;
}
function roamAlert(f){
  if(f.alert||f.dead)return;const all=fp.foes.filter(o=>!o.alert&&!o.dead&&(o===f||f.enc&&o.enc===f.enc||Math.hypot(o.x-f.x,o.z-f.z)<9&&fpSees(f.x,1.4,f.z,o.x,1.4,o.z)));
  for(const o of all){o.alert=true;o.cool=Math.max(o.cool,ROAM.wake+R()*.4);o.look=0;roamMark(o);}sfx.fight();
  for(const e of new Set(all.map(o=>o.enc)))if(e&&e.letter&&!e.met){e.met=true;if(findEvent('meet',e.letter))fp.events.push(()=>trigger('meet',e.letter));}
}
/* "surrender" on the story: {"value": "mercy", "spared": 6, "struck": -12}. A soldier who is badly hurt may give up: the gun falls, and they kneel. That counts
   as beaten, and the global value goes up by "spared". Hitting somebody who has given up changes it by "struck". The events "yield" and "struck" run then. */
const roamTerms=()=>STORY&&STORY.surrender&&typeof STORY.surrender==='object'?STORY.surrender:null;
function roamYields(f){
  const F=FOES[f.kind];if(!roamTerms()||F.model!=='soldier'||F.captain||f.asked||f.hp>f.max*ROAM.yield||f.hp<-f.max*.3)return false;
  f.asked=true;return R()<ROAM.meek;
}
function roamYield(f){
  f.hp=Math.max(1,f.hp);f.dead=f.gave=true;f.t=0;f.wind=0;if(f.flash>0){f.flash=0;fpLit(f,false);}f.g.position.y=0;f.pose('wait');const m=mixers.find(x=>x.g===f.g);f.after0=m&&m.after||null;roamLay(f);holdPose(f,'yield',f.g,0);tone('triangle',420,210,.25,.12);
  const s=roamTerms(),w=(foeLook(f.kind,f.bare)||{}).gender==='m'?'He':'She';if(s.value)changeValue(s.value,+s.spared||0);toast('{They|You} can stop now',w+(f.bare?' has had enough':' has put it down and given up'),1500);if(findEvent('yield',''))fp.events.push(()=>trigger('yield',''));
}
// What they were holding is on the floor in front of them.
function roamLay(f){
  const L=foeLook(f.kind,f.bare)||{},had=[];if(f.bare)return;f.g.traverse(o=>{if(o.name==='held')had.push(o);});if(!had.length)return;for(const o of had)o.parent.remove(o);
  had.forEach((o,i)=>{const g=new THREE.Group(),t=new THREE.Group();t.rotation.x=-Math.PI/2;g.add(t);weaponMesh(t,L.weapon||'pistol',bas(0x4fe0ff),0);g.rotation.set(0,f.yaw+1.1+i*.8,Math.PI/2,'YXZ');
    const a=f.yaw+(i?-.5:.5);g.position.set(f.x+Math.sin(a)*.85,.07,f.z+Math.cos(a)*.85);floorG.add(g);});
}
function roamStruck(f){
  // a shot that was already on its way doesn't count
  if(f.t<1.3)return;f.gave=false;f.t=0;f.pose('wait');const m=mixers.find(x=>x.g===f.g);if(m)m.after=f.after0||null;f.g.position.y=0;f.pose('down');sfx.die();burst(f.x,.9,f.z,0xffb03a,12,3,.5);
  const s=roamTerms();if(s&&s.value)changeValue(s.value,+s.struck||0);toast('Not like that','The gun was already on the floor',1800);if(findEvent('struck',''))fp.events.push(()=>trigger('struck',''));
}
// A shot of the crew's that ends in somebody who isn't an enemy. Their letter's "shot" event runs, at most every few seconds.
function roamHit(x,z){
  const F=fp;if(!F.roam||F.t<(F.sorry||0))return;const s=F.solids.find(s=>s.p&&s.p.type==='person'&&s.p.letter&&Math.abs(x-s.x)<s.hx+.12&&Math.abs(z-s.z)<s.hz+.12);
  if(!s||!findEvent('shot',s.p.letter))return;F.sorry=F.t+4;F.events.push(()=>trigger('shot',s.p.letter));
}
function roamMark(f){v3.set(f.x,f.hi+.35,f.z).project(wCam);if(v3.z>1)return;const e=document.createElement('div');e.className='float crit';e.textContent='!';e.style.left=(v3.x*.5+.5)*innerWidth+'px';e.style.top=(-v3.y*.5+.5)*innerHeight+'px';$('labels').append(e);setTimeout(()=>e.remove(),900);}
// A shot is heard as far as sound can walk, so a closed door keeps it in.
function roamNoise(){if(!fp.near)return;for(const f of fp.foes)if(!f.alert&&!f.dead){const d=fp.near[kk(...fpTile(f))];if(d>=0&&d<=ROAM.hear)f.heard=.25+d*.08;}}
// Somebody with a gun who is badly hurt gets out of sight for a moment, once.
function roamCover(f){
  if(!f.far||f.drone||f.big||f.hid||f.hp>f.max*ROAM.hide)return;f.hid=true;const d=fpField([kk(...fpTile(f))]),W=map.W;let best=-1;
  for(let k=0;k<d.length;k++)if(d[k]>0&&d[k]<5&&(best<0||d[k]<d[best])&&!fpSees(k%W*CELL,1.3,(k/W|0)*CELL,fp.x,1.4,fp.z))best=k;
  if(best>=0)f.cover={x:best%W*CELL,z:(best/W|0)*CELL,field:fpField([best]),t:4.5,wait:1.1};
}
// What an enemy does here before and besides fighting. True if that was all for this moment.
function roamFoeStep(f,dt,dp){
  const turn=(a,k)=>{f.yaw+=fpWrap(a-f.yaw)*Math.min(1,dt*k);},dx=fp.x-f.x,dz=fp.z-f.z,done=()=>{fpSettle(f,dp,dx,dz);return true;};
  const go=(x,z,v)=>{turn(Math.atan2(x-f.x,z-f.z),7);f.x+=Math.sin(f.yaw)*v*dt;f.z+=Math.cos(f.yaw)*v*dt;fpLegs(f,v);};
  if(f.sees)f.sighted=true;
  if(f.alert){
    f.hunt=true;if(!f.cover||f.stun>0||f.wind>0)return false;const c=f.cover;c.t-=dt;
    if(c.t<=0||c.wait<=0){f.cover=null;return false;}
    if(Math.hypot(c.x-f.x,c.z-f.z)<.8){c.wait-=dt;f.pose(f.ready);turn(Math.atan2(dx,dz),8);return done();}
    const n=fpNext(c.field,f);go(n?n[0]*CELL:c.x,n?n[1]*CELL:c.z,f.speed*1.15);return done();}
  if(f.heard>0&&(f.heard-=dt)<=0){roamAlert(f);f.hunt=true;return false;}
  const ahead=Math.abs(fpWrap(Math.atan2(dx,dz)-f.yaw));
  if(f.sees&&(dp<ROAM.near&&ahead<2||dp<(darkOn?ROAM.dim:ROAM.see)&&ahead<ROAM.wide)){f.seen+=dt*(dp<9?2:1);if(f.seen>ROAM.notice){roamAlert(f);f.hunt=true;return false;}}else f.seen=Math.max(0,f.seen-dt);
  if(f.stun>0){f.stun-=dt;return done();}
  if(f.way){
    // on patrol: to the next tile on the round, and then a look about
    const k=f.way[f.leg%f.way.length],x=k%map.W*CELL,z=(k/map.W|0)*CELL;if(f.leg!==f.goingTo){f.goingTo=f.leg;f.round=fpField([k]);}
    if(Math.hypot(x-f.x,z-f.z)<1.2){f.rest-=dt;f.pose('wait');if(f.rest<=0){f.rest=1.5+R()*2;f.leg++;}}
    else{const n=fpNext(f.round,f);go(n?n[0]*CELL:x,n?n[1]*CELL:z,Math.min(2,f.speed*.5));}
    return done();}
  f.pose('wait');if(f.face!=null)turn(f.face+Math.sin(f.t*.45)*.5,2);return done();
}

/* ----- moving about ----- */
function roamTile(){
  const F=fp,[x,z]=fpTile(F),k=kk(x,z);F.tile=k;F.goal=objective();
  if(isOpen(x,z)&&!inWay(k)){const moved=pos.x!==x||pos.z!==z;Object.assign(pos,{x,z,px:x*CELL,pz:z*CELL});F.at=[x,z];if(moved)run.beat=((run.beat|0)+1)%5040;}
  roamFacing();F.spots=reveal();F.needs=roamNeeds(F.spots);fpMap();
  // a marked tile counts when somebody walks onto it, not when the floor is built again around them
  if(k!==F.trod){F.trod=k;for(const c in map.marks){const L=(map.data.legend||{})[c];if(L&&L.kind==='mark'&&map.marks[c].includes(k)&&(L.place!=='light'||litNow(k))){if(findEvent('step',c))F.events.push(()=>trigger('step',c));break;}}}
}
function roamFacing(){pos.dir=((Math.round(-fp.yaw/(Math.PI/2))%4)+4)%4;pos.yaw=-pos.dir*Math.PI/2;}
// One moment on the floor, after everybody has moved.
function roamStep(dt){
  const F=fp;
  // a story step has put the crew somewhere else
  if(pos.x!==F.at[0]||pos.z!==F.at[1]){F.x=pos.px;F.z=pos.pz;F.yaw=pos.yaw;F.vx=F.vz=0;F.at=[pos.x,pos.z];F.trod=kk(pos.x,pos.z);F.tile=-1;}
  if(F.stale)roamSolids();const[x,z]=fpTile(F);if(kk(x,z)!==F.tile)roamTile();else roamFacing();
  for(const f of F.foes)if(f.dead&&!f.counted){f.counted=true;roamDown(f);}
  const was=F.after;F.after=F.foes.reduce((n,f)=>n+(f.alert&&!f.dead?1:0),0);
  if(was&&!F.after){F.keep=true;for(const h of party)if(h.hp<=0){h.hp=Math.max(1,Math.round(h.max*.3));toast(h.name+' is back on their feet','',1500);}}
  for(const d of F.drops.slice()){d.g.rotation.y+=dt*1.4;if(Math.hypot(d.x-F.x,d.z-F.z)<ROAM.grab)roamGrab(d);}
  if(F.hot){if(F.hot.foes.length&&F.hot.foes.every(f=>f.dead&&f.t>.9)){const h=F.hot;F.hot=null;sfx.win();h.res(true);}F.use=null;roamShine();return;}
  if((F.look2-=dt)<=0){F.look2=.1;F.use=roamNear();roamShine();}{const w=Math.sin(F.t*4.5);for(const[k,l,a,b]of[[0,0,.55,.15],[0,1,.95,.05],[1,0,.32,.12],[1,1,.7,.25]])for(const m of SHINE[k][l])m.opacity=a+b*w;}
  if(F.events.length&&!busy){roamDo(F.events.shift());return;}
  // the last quiet moment, which the crew goes back to if everybody falls
  if(F.keep&&!F.after&&!busy){F.keep=false;roamFacing();F.check=JSON.stringify(Object.assign(snapshot('check',''),{story:null}));keepLive();autosave();}
}
// Runs a part of the story. The mouse is let go for it and caught again afterwards.
function roamDo(fn){
  const held=fpLocked();fpLetGo();fp.keys.clear();
  withBusy(async()=>{fpUnlock();await fn();}).then(()=>{if(!isRoam()||fp.over)return;fp.keep=true;fp.stale=true;fp.tile=-1;fp.quiet=Math.max(fp.quiet,1);
    if(held&&!fpTouch&&!fpLocked()&&!fp.paused&&canvas.requestPointerLock){const F=fp;F.again=true;try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(e){}setTimeout(()=>{F.again=false;},400);}});
}

/* ----- using things ----- */
/* What can be used glows yellow: brightly for the one that the button is for, and faintly for what the goal needs, from wherever it can be seen. People never glow.
   Objects share their materials, so the glow is two more copies of each mesh in its place: light added on top, and a yellow rim that is the same shape
   pushed a little outwards on the screen and seen from behind. roamShine() keeps F.shine, which holds the copies of every object that glows. It makes them
   again when the object gets another mesh, such as a model that has just loaded. */
function shineMat(rim,skinning){
  const m=new THREE.MeshBasicMaterial({color:rim?0xffdc28:0xffb400,transparent:true,depthWrite:false,fog:false,side:rim?THREE.BackSide:THREE.FrontSide,blending:rim?THREE.NormalBlending:THREE.AdditiveBlending,polygonOffset:!rim,polygonOffsetFactor:-1,polygonOffsetUnits:-2,skinning});
  if(rim){m.onBeforeCompile=o=>{o.vertexShader=o.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 rimN=vec4(normal,0.);\n#ifdef USE_SKINNING\nrimN=bindMatrix*rimN;rimN=bindMatrixInverse*(boneMatX*rimN*skinWeight.x+boneMatY*rimN*skinWeight.y+boneMatZ*rimN*skinWeight.z+boneMatW*rimN*skinWeight.w);\n#endif\nvec2 rimD=(normalMatrix*rimN.xyz).xy;gl_Position.xy+=rimD/max(length(rimD),.0001)*min(.011*gl_Position.w,.05)*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);');};m.customProgramCacheKey=()=>'rim';}
  return m;
}
// by kind (0 use, 1 goal), then light or rim, then without or with bones
const SHINE=[0,1].map(()=>[false,true].map(rim=>[false,true].map(skin=>shineMat(rim,skin))));
// The tiles of what the goal needs, and of the first closed door on the way to each.
function roamNeeds(l){
  const W=map.W,at=fpTile(fp),k0=kk(at[0],at[1]),from=new Map([[k0,-1]]),all=l.flat(),out=new Set(all);
  for(const k of from.keys()){const p=map.props.get(k);if(k!==k0&&p&&p.back==null&&p.type!=='door')continue;for(let d=0;d<4;d++){const x=k%W+DX[d],z=(k/W|0)+DZ[d],n=kk(x,z);if(x>=0&&z>=0&&x<W&&z<map.H&&!from.has(n)&&(isOpen(x,z)||map.props.has(n)))from.set(n,k);}}
  for(const g of all){let door=-1;for(let k=from.has(g)?from.get(g):-1;k>=0;k=from.get(k)){const p=map.props.get(k);if(p&&p.type==='door')door=k;}if(door>=0)out.add(door);}
  return out;
}
function roamShine(){
  const F=fp,want=new Map();if(!F.hot){for(const k of F.needs||[]){const p=map.props.get(k);if(p&&p.mesh&&p.type!=='person')want.set(p.mesh,1);}if(F.use&&F.use.p.mesh&&F.use.p.type!=='person')want.set(F.use.p.mesh,0);}
  const parts=o=>{const l=[],thin=[];o.traverseVisible(m=>{if(!m.isMesh||m.userData.shine)return;const a=[].concat(m.material)[0];if(!(a.alphaTest>0))(a.transparent&&!a.depthWrite?thin:l).push(m);});return l.length?l:thin;};
  for(const[o,s]of F.shine){const l=want.has(o)?parts(o):[];if(want.get(o)!==s.kind||l.length!==s.of.length||l.some((m,i)=>m!==s.of[i])){for(const c of s.copies)if(c.parent)c.parent.remove(c);F.shine.delete(o);}}
  for(const[o,kind]of want)if(!F.shine.has(o)){const of=parts(o),copies=of.flatMap(m=>SHINE[kind].map(mats=>{const skin=m.isSkinnedMesh,c=skin?new THREE.SkinnedMesh(m.geometry,mats[1]):new THREE.Mesh(m.geometry,mats[0]);
    if(skin){c.bind(m.skeleton,m.bindMatrix);c.frustumCulled=false;}c.userData.shine=true;c.renderOrder=2;m.add(c);return c;}));F.shine.set(o,{kind,of,copies});}
}
const roamVerb=p=>p.type==='door'?p.locked&&!(p.flag&&run.flags[p.flag])?'Try':'Open':p.type==='person'?'Talk to':p.type==='crate'?'Open':arcadeGames(p).length?'Play':p.type==='scenery'||p.type==='parked'?'Look at':'Use';
function roamNear(){
  const F=fp,s=-Math.sin(F.yaw),c=-Math.cos(F.yaw);let best=null;
  for(const[k,p]of map.props){const o=p.back==null?0:CELL*.42,dx=k%map.W*CELL+(o&&DX[p.back]*o)-F.x,dz=(k/map.W|0)*CELL+(o&&DZ[p.back]*o)-F.z,d=Math.hypot(dx,dz)||.01;if(d>ROAM.reach)continue;const on=(dx*s+dz*c)/d;if(on<.72)continue;
    if((p.type==='scenery'||p.type==='parked'||p.type==='person')&&!(p.letter&&findEvent('bump',p.letter))&&!arcadeGames(p).length)continue;const v=d-on*3;if(!best||v<best.v)best={v,k,p};}
  if(!best)return null;const p=best.p,n=named(p.name||'')||{door:'the door',crate:'the crate',med:'the first aid cabinet',wallterm:'the terminal',lift:'the lift',person:'them'}[p.type]||'it';
  // of a thing that is described in more than one sentence, the first one is its name
  const short=p.type==='person'?n:n.replace(/^(.*?\b(?!Dr\b|Mrs?\b|St\b)\w{2,})\. [A-Z].*$/,'$1');
  return Object.assign(best,{text:p.use?named(p.use):roamVerb(p)+' '+short.replace(/^(The|An?|Your|Her|His|Their|One|Some|Something|Somebody|Another) /,m=>m.toLowerCase())});
}
function roamUse(){
  const F=fp,u=F.use;if(!isRoam()||F.paused||F.down||F.over||F.hot||!u||map.props.get(u.k)!==u.p)return;F.use=null;const p=u.p;
  // nobody has to stop for a plain door
  if(p.type==='door'&&!(p.letter&&findEvent('bump',p.letter))&&(!p.locked||p.flag&&run.flags[p.flag])){openDoor(u.k);return;}
  if(F.after&&(p.type==='person'||p.type==='wallterm')){toast('Not now','Somebody is after you',1200);return;}
  roamDo(()=>interact(p,u.k));
}
// A weapon for the crew, in a story where it has only what it finds.
function roamGun(w){
  const l=run.guns||(run.guns=[]);if(l.includes(w))return;l.push(w);if(!isRoam()||!fp.h)return;const F=fp,first=F.arms.length===1;F.arms=fpArms(F.h,F.lend);for(const a of F.arms)if(F.ammo[a]==null)F.ammo[a]=GUNS[a].mag||0;
  fpDraw(first||F.h.weapon==='fists'?F.arms.indexOf(w):Math.max(0,F.arms.indexOf(F.h.weapon)));
}
// Things that lie on the floor until somebody walks over them. run.drops remembers them: {at: floor, x, z, it: a weapon, "potion" or "grenade"}.
function roamShow(d){
  const g=new THREE.Group(),s=glow(d.it==='potion'?0x5fe08a:0xffb03a,1.5,.5);if(GUNS[d.it]){const m=fpShape(d.it,LOOKS[0].acc,1),o=new THREE.Group();o.add(m);o.rotation.z=Math.PI/2;o.scale.setScalar(1.5);g.add(o);}else add(g,d.it==='potion'?G.cyl:G.ball,lam(d.it==='potion'?0x5fe08a:0x6a7a4a),0,0,0,.12,d.it==='potion'?.3:.16,.12);
  g.add(s);g.position.set(d.x,.55,d.z);floorG.add(g);fp.drops.push({g,d,x:d.x,z:d.z});
}
function roamGrab(o){
  const d=o.d;fp.drops.splice(fp.drops.indexOf(o),1);floorG.remove(o.g);run.drops=(run.drops||[]).filter(x=>x!==d);sfx.pick();
  if(d.it==='potion'){potions++;toast('A potion','',1000);}else if(d.it==='grenade'){grenades++;toast('A grenade','',1000);}else{roamGun(d.it);toast(WEAPONS[d.it].name,'You can use it from now on',1800);}
}
function roamDown(f){
  const e=f.enc,F=FOES[f.kind],kind=(foeLook(f.kind,f.bare)||{}).weapon||'pistol',have=foundOnly(),armed=F.model==='soldier'&&!f.bare;
  const it=armed&&have&&!have.includes(kind)&&!(run.drops||[]).some(d=>d.it===kind)&&GUNS[kind]?kind:R()<.2?'potion':R()<.12?'grenade':'';
  if(it){const o={x:f.x,z:f.z};fpPush(o,.5);const d={at:map.id,x:Math.round(o.x*100)/100,z:Math.round(o.z*100)/100,it};(run.drops||(run.drops=[])).push(d);roamShow(d);}
  fp.won2=(fp.won2||0)+Math.round(F.xp*ROAM.share);
  if(e){const i=e.group.indexOf(f.kind);if(i>=0)e.group.splice(i,1);if(e.group.length)return;map.enc.delete(f.k);if(e.letter&&findEvent('win',e.letter))fp.events.push(()=>trigger('win',e.letter));fp.tile=-1;}
  else if(fp.foes.some(o=>!o.enc&&!o.dead))return;
  wins++;const gain=fp.won2;fp.won2=0;if(gain&&addXp(gain)){levelToast(3400,'They are under Crew and skills in the menu');}
}
// The step "fight": this group comes in, and the story goes on when it is down. The tiles lettered s.at are where they come from.
async function roamFight(group,s){
  const F=fp;await Promise.race([Promise.all(group.map(k=>needChar(foeLook(k,!!s.fists),true)).filter(Boolean)),wait(15)]);if(fp!==F||F.over)return false;
  roamSolids();const d=fpField([kk(...fpTile(F))]),W=map.W;let ks=(map.marks[s.at]||[]).slice();
  if(!ks.length){ks=[...d.keys()].filter(k=>d[k]>2&&d[k]<7).sort((a,b)=>Math.abs(d[a]-4)-Math.abs(d[b]-4)+(R()-.5));if(!ks.length)ks=[...d.keys()].filter(k=>d[k]>0);}if(!ks.length)ks=[kk(...fpTile(F))];
  const foes=group.map((kind,i)=>{const f=roamFoe(kind,!!s.fists),k=ks[i%ks.length];Object.assign(f,{alert:true,x:k%W*CELL+f.ox*.6,z:(k/W|0)*CELL+f.oz*.6,cool:.8+R(),seen:0});fpPush(f,f.r);f.yaw=Math.atan2(F.x-f.x,F.z-f.z);f.g.position.set(f.x,0,f.z);floorG.add(f.g);F.foes.push(f);return f;});
  sfx.fight();toast(s.title||'Here they come','',1500);F.tile=-1;
  return new Promise(res=>{F.hot={foes,res};});
}

/* ----- stopping ----- */
async function roamLost(F){
  F.paused=true;const h=F.hot;F.hot=null;if(h)h.res(false);
  if(await say('Nobody is left standing',['It goes dark. But this is a story, and stories can go back a page.'],['Go back to the last quiet moment','Leave the game'])===1)return showTitle();
  await fade(true);const g=F.check&&JSON.parse(F.check);fpClose();if(!g)return showTitle();g.story=STORY;busy=false;applySave(g);for(const m of party)m.hp=Math.max(m.hp,Math.round(m.max*.6));$('fade').classList.add('on');await roamReady();await fade(false);
}
async function roamPause(){
  const F=fp;F.paused=true;fpLetGo();F.keys.clear();fpUnlock();
  for(;;){
    const os=[['back','Back to the game'],...party.filter(h=>h.hp>0).length>1?[['lead','Somebody else leads']]:[],['crew','Crew and skills'],['help','How to play'],['menu','Save or quit']],n=os[await say('Paused',[named(map.name)+'. '+F.goal],os.map(o=>o[1]),null,{at:0,deep:1})][0];if(fp!==F)return;
    if(n==='help'){await say('How to play',fpHelp().concat(fpTouch?'A button appears under the crosshair when there is something to open, take or talk to.':'E opens doors and crates, and talks to people. Hold Q for the weapon wheel.').concat('An enemy who has not noticed you takes double damage. They hear shots, but not through a closed door.'),['Back'],null,{at:0,deep:2});if(fp!==F)return;continue;}
    if(n==='lead'){const l=party.map(h=>({label:h.name,off:h.hp<=0||h===F.h,note:h.hp<=0?'Down':RACES[h.race].label+', '+Math.ceil(h.hp)+' health'+(h===F.h?', leading now':'')})),i=await say('Who leads?',['The others stay close behind.'],l.concat('Back'),null,{at:l.length,deep:2});if(fp!==F)return;if(i<party.length){roamOwn();roamTake(i);}else continue;}
    if(n==='crew'){const i=party.length>1?await say('Crew and skills',['Whose?'],party.map(h=>({label:h.name,note:h.pts>0?h.pts+' skill points to spend':''})).concat('Back'),null,{at:party.length,deep:2}):0;if(fp!==F)return;if(i>=party.length)continue;
      roamOwn();openSheet(i);while(fp===F&&roamMenu())await wait(.15);if(fp!==F)return;roamTake(party.indexOf(F.h));}
    if(n==='menu')openMenu();
    break;}
  F.paused=false;
}

// The people at the place "beachvolley" and the ball they keep in the air
const BEACHBALL=PT_BEACHBALL({THREE,R,add,G,lam,bas,pm,canvasTex,playStory:(b,id,from,then)=>b.move?b.move(id,{once:true,then,at:from}):0,loopStory:(b,id)=>b.move?b.move(id,{}):0,
  thud(set,b){const p=set.localToWorld(new THREE.Vector3(b.u,b.y,b.v));if(state!=='explore'||p.distanceTo(wCam.position)>26)return;noise(.05,.105,900);tone('sine',260,90,.09,.14);}});
