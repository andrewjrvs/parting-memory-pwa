// Fights on the grid, and the holo program.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- combat arena ---------- */
const arena=new THREE.Scene(),arenaSky=addSky(arena),arenaGround=[];
arenaSky.hemi=softLight(.95);arena.add(arenaSky.hemi);{const l=arenaSky.sun=new THREE.DirectionalLight(0xfff0d8,.7);l.position.set(-6,14,8);arena.add(l);}
const aCam=new THREE.PerspectiveCamera(38,1,.5,900);
let arenaWall;const GS=32,TS=2,HALF=GS*TS/2,ak=(x,z)=>z*GS+x,wx=x=>(x-(GS-1)/2)*TS;
{const t=canvasTex(64,64,g=>{g.fillStyle='#0a0d16';g.fillRect(0,0,64,64);g.fillStyle='#3a4560';g.fillRect(2,2,60,60);g.fillStyle='rgba(0,0,0,.3)';for(const[a,b]of[[6,6],[55,6],[6,55],[55,55]])g.fillRect(a,b,3,3);for(let i=0;i<90;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.14)':'rgba(255,255,255,.05)';g.fillRect(R()*64,R()*64,2,2);}});
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(GS,GS);const f=new THREE.Mesh(new THREE.PlaneGeometry(GS*TS,GS*TS),lam(0xffffff,{map:t}));f.rotation.x=-Math.PI/2;arena.add(f);arenaGround.push([f.material,1]);
 const o=new THREE.Mesh(new THREE.PlaneGeometry(240,240),lam(0x8890a0,{map:deckTiles(30)}));o.rotation.x=-Math.PI/2;o.position.y=-.03;arena.add(o);arenaGround.push([o.material,.6]);
 for(const[x,z]of[[-HALF-1.6,-HALF-1.6],[HALF+1.6,-HALF-1.6],[-HALF-1.6,HALF+1.6],[HALF+1.6,HALF+1.6]]){add(arena,G.cyl,steelM,x,1.6,z,.4,3.2,.4);const s=glow(0x4fe0ff,4,.9);s.position.set(x,3.5,z);arena.add(s);add(arena,G.box,bas(0xc8f8ff),x,3.4,z,.3,.5,.3);}
 arenaWall=add(arena,G.box,wallM,0,1.5,-HALF-2.6,GS*TS+6,3,1.2);}
arena.children.forEach(o=>o.isLight||still(o));
// The tiles that light up: hl holds the ones that are lit, by tile, and hlSpare the ones that wait to be used again.
const hl=new Map(),hlSpare=[],hlM={move:bas(0x5aa0ff,{transparent:true,opacity:.42,depthWrite:false}),hit:bas(0xff4a3a,{transparent:true,opacity:.55,depthWrite:false}),aoe:bas(0xff9a3a,{transparent:true,opacity:.42,depthWrite:false}),heal:bas(0x4fe08a,{transparent:true,opacity:.5,depthWrite:false})};
function hlTile(){const m=new THREE.Mesh(G.tile,hlM.move);m.rotation.x=-Math.PI/2;m.visible=false;arena.add(m);return m;}
hlSpare.push(hlTile());
const ring=new THREE.Mesh(new THREE.RingGeometry(.72,.9,24),bas(0xffd070,{transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.05;ring.visible=false;arena.add(ring);
const flashL=new THREE.PointLight(0xff8a3a,0,14);arena.add(flashL);
const PN=400,pPos=new Float32Array(PN*3),pCol=new Float32Array(PN*3),pVel=new Float32Array(PN*3),pBase=new Float32Array(PN*3),pLife=new Float32Array(PN),pMax=new Float32Array(PN);let pNext=0;
for(let i=0;i<PN;i++)pPos[i*3+1]=-999;
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
{const p=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.45,map:glowTex,vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));p.frustumCulled=false;arena.add(p);}
const tcol=new THREE.Color();
function burst(x,y,z,color,n,speed,life){tcol.setHex(color);for(let q=0;q<n;q++){const i=pNext;pNext=(pNext+1)%PN;const a=R()*TAU,e=Math.acos(2*R()-1),s=speed*(.4+R()*.6),j=i*3;pPos[j]=x;pPos[j+1]=y;pPos[j+2]=z;pVel[j]=Math.sin(e)*Math.cos(a)*s;pVel[j+1]=Math.cos(e)*s+1.5;pVel[j+2]=Math.sin(e)*Math.sin(a)*s;pBase[j]=tcol.r;pBase[j+1]=tcol.g;pBase[j+2]=tcol.b;pLife[i]=pMax[i]=life*(.5+R()*.5);}}
function updParticles(dt){for(let i=0;i<PN;i++){if(pLife[i]<=0)continue;pLife[i]-=dt;const j=i*3;if(pLife[i]<=0){pPos[j+1]=-999;continue;}pVel[j+1]-=7*dt;pPos[j]+=pVel[j]*dt;pPos[j+1]+=pVel[j+1]*dt;pPos[j+2]+=pVel[j+2]*dt;const f=pLife[i]/pMax[i];pCol[j]=pBase[j]*f;pCol[j+1]=pBase[j+1]*f;pCol[j+2]=pBase[j+2]*f;}pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;}

// fistFight: nobody in this battle uses weapons or grenades, except machines
let fistFight=false;
// The weapon in somebody's other slot. An empty first slot is their fists; an empty second one, or brass knuckles that are on already, is nothing to swap to.
const otherArm=u=>fistFight||!u.weapons||!u.weapons[0]&&u.weapons[1]==='knuckles'?null:u.weapons[1-u.wi]||(u.wi===1?'fists':null);
let units=[],obs=new Set(),obsMeshes=[],cur=null,moved=false,acted=false,extraTurns=[],mode='basic',moveSet=new Map(),targets=new Set(),acting=false,turnResolve=null,round=1;
const v3=new THREE.Vector3();
const unitAt=(x,z)=>units.find(u=>!u.dead&&u.x===x&&u.z===z);
const inGrid=(x,z)=>x>=0&&z>=0&&x<GS&&z<GS;
const cheb=(a,b,x,z)=>Math.max(Math.abs(a-x),Math.abs(b-z));
function los(ax,az,bx,bz){const n=cheb(ax,az,bx,bz)*2;for(let i=1;i<n;i++){const x=Math.round(ax+(bx-ax)*i/n),z=Math.round(az+(bz-az)*i/n);if(obs.has(ak(x,z)))return false;}return true;}
const canHit=(ax,az,bx,bz,rng)=>{const d=cheb(ax,az,bx,bz);return d>0&&d<=rng&&(rng===1||los(ax,az,bx,bz));};
const nearest=(u,l)=>l.reduce((m,e)=>m&&cheb(u.x,u.z,m.x,m.z)<=cheb(u.x,u.z,e.x,e.z)?m:e,undefined);
// Walks out over the squares of a fight from some of them, a straight step at a time, onto the ones that ok allows: how far each is, and which it was reached from.
function spread(from,ok,limit=99){const dist=new Map(from.map(a=>[a,0])),prev=new Map(from.map(a=>[a,-1])),q=[...from];
  for(let h=0;h<q.length;h++){const x=q[h]%GS,z=q[h]/GS|0,d=dist.get(q[h]);if(d>=limit)continue;for(let i=0;i<4;i++){const nx=x+DX[i],nz=z+DZ[i],a=ak(nx,nz);if(!inGrid(nx,nz)||dist.has(a)||!ok(a))continue;dist.set(a,d+1);prev.set(a,q[h]);q.push(a);}}
  return{prev,dist};}
const bfs=(u,limit)=>spread([ak(u.x,u.z)],a=>!obs.has(a)&&!unitAt(a%GS,a/GS|0),limit);
function pathTo(prev,k){const p=[];while(prev.get(k)!==-1&&prev.get(k)!==undefined){p.unshift(k);k=prev.get(k);}return p;}
function place(u){u.g.position.set(wx(u.x),0,wx(u.z));}
function face(u,x,z){u.g.rotation.y=Math.atan2(wx(x)-u.g.position.x,wx(z)-u.g.position.z);}
function floatText(u,txt,cls){v3.set(u.g.position.x,u.height+.4,u.g.position.z).project(aCam);if(v3.z>1)return;const d=document.createElement('div');d.className='float '+(cls||'');d.textContent=txt;d.style.left=clamp((v3.x*.5+.5)*innerWidth,50,innerWidth-50)+'px';d.style.top=(-v3.y*.5+.5)*innerHeight+'px';$('labels').append(d);setTimeout(()=>d.remove(),cls==='say'?1500:950);}
function clearHL(){for(const m of hl.values()){m.visible=false;hlSpare.push(m);}hl.clear();}
function showHL(k,type){let m=hl.get(k);if(!m){m=hlSpare.pop()||hlTile();m.position.set(wx(k%GS),.03,wx(k/GS|0));still(m);m.visible=true;hl.set(k,m);}m.material=hlM[type];}
function blastTiles(u,rng,rad){rad=rad||1;const s=new Set();for(let z=0;z<GS;z++)for(let x=0;x<GS;x++){const k=ak(x,z);if(obs.has(k)||!canHit(u.x,u.z,x,z,rng))continue;if(units.some(e=>!e.dead&&e.hero!==u.hero&&cheb(e.x,e.z,x,z)<=rad))s.add(k);}return s;}
// A medkit in hand is for hurt friends on the next tile. Drones and mechs that fight for the crew cannot be healed with it.
const healer=u=>!u.bare&&isKit(u.weapon),patients=u=>units.filter(e=>!e.dead&&e!==u&&e.hero===u.hero&&!isMachine(e.kind)&&e.hp<e.max);
function basicTargets(u){if(acted)return new Set();if(healer(u))return tilesOf(patients(u).filter(e=>cheb(u.x,u.z,e.x,e.z)===1));if(u.aoe)return u.cd>0?new Set():blastTiles(u,u.rng,u.rad);const s=new Set();for(const e of units)if(!e.dead&&e.hero!==u.hero&&canHit(u.x,u.z,e.x,e.z,u.rng))s.add(ak(e.x,e.z));return s;}
const nextTo=u=>units.filter(e=>!e.dead&&e.hero!==u.hero&&cheb(u.x,u.z,e.x,e.z)===1).sort((a,b)=>a.hp-b.hp),kickReady=u=>!u.kicked||round-u.kicked>1;
const moveTargets=(u,m)=>acted||!u.sk||(m==='kick'&&!kickReady(u))?[]:nextTo(u);
const grenadeTargets=u=>grenades>0&&!acted&&!fistFight?blastTiles(u,u.grng,u.grad):new Set();
/* Masteries used by hand: turn a drone, give a second turn, bring someone back. */
const modeTargets={
  hack:u=>u.used&&!u.used.hack&&has(u,'hack')?units.filter(e=>!e.dead&&!e.hero&&isDrone(e.kind)):[],
  rally:u=>u.used&&!u.used.rally&&has(u,'rally')?units.filter(e=>!e.dead&&e.sk&&e!==u):[],
  revive:u=>potions>0&&!acted&&has(u,'revive')?units.filter(e=>e.dead&&e.sk):[]};
const tilesOf=l=>new Set(l.map(e=>ak(e.x,e.z)));
function refreshUI(){
  clearHL();if(!cur)return;const u=cur,gT=grenadeTargets(u);
  ring.visible=true;ring.position.set(wx(u.x),.05,wx(u.z));
  if(modeTargets[mode]){moveSet=new Map();targets=tilesOf(modeTargets[mode](u));for(const k of targets)showHL(k,'aoe');setHint(mode==='hack'?'Tap a drone to turn it to your side':mode==='rally'?'Tap a crew member to give them a second turn':'Tap a crew member who is down');}
  else if(MOVES[mode]){moveSet=new Map();targets=tilesOf(moveTargets(u,mode));for(const k of targets)showHL(k,'hit');setHint(mode==='kick'?'Tap an enemy to kick them back a tile':'Tap an enemy to punch');}
  else if(mode==='grenade'){targets=gT;for(const k of targets)showHL(k,'aoe');setHint('Tap an orange tile. The blast covers '+(u.grad>1?'two tiles':'the tiles')+' around it');}
  else{moveSet=moved?new Map():bfs(u,u.mov).prev;for(const k of moveSet.keys())if(k!==ak(u.x,u.z))showHL(k,'move');
    targets=basicTargets(u);for(const k of targets)showHL(k,healer(u)?'heal':u.aoe?'aoe':'hit');
    const w=u.bare?brass(u)?'your brass knuckles':'your fists':'the '+WEAPONS[u.weapon].name.toLowerCase();
    const kit=healer(u),reach=!targets.size&&swapReach(u);
    setHint(acted?'Tap a blue tile to move again, or end the turn':u.aoe&&u.cd>0?'The launcher is reloading'+(u.cd>1?' for '+u.cd+' more turns':' this turn'):targets.size?(kit?(moved?'Tap a':'Tap blue to move, or a')+' green tile to heal whoever stands there':moved?'Tap a target to use '+w:'Tap blue to move, or a target to use '+w):reach?(moved?'Swap':'Tap a blue tile to move, or swap')+' to '+swapName(u)+(isKit(u.weapons[1-u.wi])?' to heal someone next to you':' to reach a target'):kit&&!moved?'Tap a blue tile to move next to someone who is hurt':moved?'Nothing in reach. '+(fistFight?'Drink':'Throw a grenade, drink')+' a potion or end the turn':'Tap a blue tile to move');}
  const ow=otherArm(u);$('swapBtn').hidden=!ow;if(ow)$('swapBtn').textContent='Use '+(ow==='plasma'||ow==='fists'?ow:WEAPONS[ow].name.split(' ').pop().toLowerCase());
  const b=$('grenBtn');const by=!acted&&u.sk&&nextTo(u).length>0;$('punchBtn').hidden=!by||!!u.bare;$('kickBtn').hidden=!by;$('kickBtn').disabled=!kickReady(u);$('punchBtn').classList.toggle('on',mode==='punch');$('kickBtn').classList.toggle('on',mode==='kick');
  b.hidden=fistFight;b.textContent='Grenade ×'+grenades;b.disabled=gT.size===0;b.classList.toggle('on',mode==='grenade');
  for(const[id,m]of[['hackBtn','hack'],['rallyBtn','rally'],['revBtn','revive']]){$(id).hidden=!modeTargets[m](u).length;$(id).classList.toggle('on',mode===m);}
  $('potBtn').textContent='Potion ×'+potions;$('potBtn').disabled=acted||potions<1||u.hp>=u.max;$('swapBtn').disabled=acted;$('endBtn').disabled=false;habitButtons(u);
}
function finish(){acting=false;clearHL();ring.visible=false;const r=turnResolve;cur=null;turnResolve=null;drawParty();if(r)r();}
async function moveAlong(u,path){if(path.length)u.still=false;if(u.pose&&path.length)u.pose(path.length>3?'run':'walk');for(const k of path){const x=k%GS,z=k/GS|0,x0=u.g.position.x,z0=u.g.position.z;face(u,x,z);sfx.step();await tween(.11,t=>{u.g.position.x=x0+(wx(x)-x0)*t;u.g.position.z=z0+(wx(z)-z0)*t;});u.x=x;u.z=z;}place(u);idle(u);}
const isBot=t=>isMachine(t.kind);
// Damage from crew nearby who lead: the best of them, not all added up.
const leadOf=a=>(a=a.me||a).sk?units.reduce((m,h)=>!h.dead&&h.sk&&h!==a&&cheb(h.x,h.z,a.x,a.z)<=3?Math.max(m,tot(h,'lead',PTS.luck(h))):m,0):0;
// b is how much higher this roll reads because it was lucky, 0 for an ordinary one.
function rollDmg(a,t,b){let d=ri(a.dmg[0],a.dmg[1])+(a.dbonus||0),up=0;
  if(a.sk){up=extra(a,'dmg:'+kinOf(a.weapon),b)+(isBot(t)?extra(a,'robot',b):0);d+=up+(isBot(t)?tot(a,'robot'):0)+leadOf(a);}
  const crit=R()<(a.crit||.06)+(a.rng>1?extra(a,'crit',b)/100:0);d=Math.round(d*(crit?(has(a,'crit')&&a.rng>1?2:1.5):1))-Math.max(0,t.armor-(a.weapon==='rifle'&&has(a,'rifle')?2:0)-(a.pierce||0));return{d:Math.max(1,d),crit,lucky:up>0};}
// A crew member's defense against one hit: maybe turned aside, maybe softened by luck.
function guard(t,shot){if(!t.sk)return{miss:!!shot&&!!t.deflect&&R()<t.deflect,cut:0};
  if(shot&&!t.used.miss&&has(t,'firstmiss')){t.used.miss=true;return{miss:true,cut:0};}
  const b=lr(t);return{miss:!!shot&&R()<Math.min(.75,t.deflect+extra(t,'deflect',b)/100),cut:Math.floor(b/10)};}
const idle=u=>{if(u&&u.pose&&!u.dead)u.pose(cheering&&u.hero?'celebrate':u===cur?(u.bare?'ready_fists':movesOf(u.weapon,u.rng>1)[0]):'wait');};let cheering=false;
function flash(t){if(t.pose&&!t.dead){t.pose('hit');setTimeout(()=>idle(t),280);}t.mats.forEach(m=>{if(m.emissive)m.emissive.setScalar(.7);else m.color.setHex(0xff7070);});setTimeout(()=>t.mats.forEach(m=>{if(m.emissive)m.emissive.setHex(m.userData.e||0);else m.color.setHex(0xffffff);}),120);}
async function hurtUnit(t,d,crit,note){
  if(t.sk&&d>=t.hp&&!t.used.stand&&has(t,'stand')){t.used.stand=true;d=t.hp-1;note=' Still standing';}
  t.hp-=d;if(t.who&&t.hp<=0)toast(t.name+' is out of the fight','Back on their feet when it is over',2400);
  floatText(t,'-'+d+(note||''),crit?'crit':'');sfx.hit();burst(t.g.position.x,t.height*.6,t.g.position.z,t.hero?0xff5a4a:0xffc070,12,4,.45);flash(t);
  if(t.hero)drawParty();
  if(t.hp<=0){t.hp=0;t.dead=true;sfx.die();if(t.hero){drawParty();if(t.pose){t.pose('down');await wait(.25);}else{await tween(.25,k=>{t.g.rotation.x=-1.45*k;});t.g.position.y=.15;}}
    else{if(t.pose){t.pose('down');await wait(1.1);}burst(t.g.position.x,1,t.g.position.z,0xffb03a,26,5,.7);const s=t.g.scale.x;await tween(.25,k=>t.g.scale.setScalar(s*(1-k)+.001));arena.remove(t.g);}}
}
// hand: which hand it leaves, 0 right and 1 left, or -1 for the middle. shape: a model to throw in place of a ball of light.
async function projectile(a,x,z,color,size,arc,hand=-1,shape,quiet){
  const m=shape?shape.clone(true):new THREE.Mesh(G.ball,bas(color));if(shape){m.scale.setScalar(1.6);m.add(glow(color,.5,.5));}else{m.scale.setScalar(size);m.add(glow(color,6,.9));}arena.add(m);if(shape)sfx.swing();else if(!quiet)sfx.shot();
  const from=hand>=0&&a.handAt?a.handAt(hand===1):null,ax=from?from.x:a.g.position.x,az=from?from.z:a.g.position.z,y0=from?from.y:1.3,bx=wx(x),bz=wx(z),d=Math.hypot(bx-ax,bz-az);
  await tween(Math.max(.12,d/(arc?14:30)),t=>{m.position.set(ax+(bx-ax)*t,y0+((shape?.3:1.3)-y0)*t+Math.sin(t*Math.PI)*d*(arc?.3:.02),az+(bz-az)*t);if(shape)m.rotation.set(t*9,0,t*4);});arena.remove(m);
}
async function lunge(a,x,z){const ax=wx(a.x),az=wx(a.z),dx=(wx(x)-ax)*.35,dz=(wx(z)-az)*.35;sfx.swing();const arm=a.arms[0],r0=arm?arm.rotation.x:0;
  await tween(.12,t=>{a.g.position.x=ax+dx*t;a.g.position.z=az+dz*t;if(arm)arm.rotation.x=r0-1.2*t;});return async()=>{await tween(.14,t=>{a.g.position.x=ax+dx*(1-t);a.g.position.z=az+dz*(1-t);if(arm)arm.rotation.x=r0-1.2*(1-t);});};}
const strike=(a,kind)=>{if(a.pose&&!a.dead){a.pose(kind);setTimeout(()=>idle(a),480);}};
async function attack(a,t,once){
  const act=movesOf(a.weapon,a.rng>1)[1],F=FIGHT[act],hits=once?[F.hit]:F.hits||[F.hit],pair=isPair(a.weapon);let at=0;
  face(a,t.x,t.z);strike(a,act);
  const{near=0,pellets=0}=WEAPONS[a.weapon]||{},close=Math.max(Math.abs(a.x-t.x),Math.abs(a.z-t.z))<=1?near:0;
  const roll=shot=>{const g=guard(t,shot);if(g.miss)return null;const r=rollDmg(a,t,lr(a)),d=Math.max(1,r.d+close-g.cut);if(r.lucky)floatText(a,'Lucky','say');return[d,r.crit,g.cut&&d<r.d+close?' lucky':''];};
  // models raise the weapon or wind up first: the shot leaves, or the lunge starts, when their clip gets there
  const till=async s=>{if(a.pose&&s>at){await wait(s-at);at=s;}};
  if(a.rng>1){
    // the shots of a pair or a burst follow each other, and one does not wait for the last to land
    await Promise.all(hits.map(async(h,i)=>{if(a.pose||i)await wait(a.pose?h:.14*i);if(i&&t.dead)return;
      const color=a.hero?0x4fe0ff:0xff4a3a;
      if(pellets){sfx.blam();await Promise.all([...Array(pellets)].map((_,n)=>{const w=n/pellets*TAU,o=n?.13:0;return projectile(a,t.x+Math.cos(w)*o,t.z+Math.sin(w)*o,color,.05,false,-1,null,true);}));}
      else await projectile(a,t.x,t.z,color,.09,false,pair?i%2:-1);if(t.dead)return;const r=roll(true);if(!r){floatText(t,'Deflected','heal');return wait(.2);}await hurtUnit(t,...r);}));}
  else{await till(hits[0]-.12);const back=await lunge(a,t.x,t.z);at=hits[0];const first=hurtUnit(t,...roll(false));
    for(const h of hits.slice(1)){if(t.dead)break;if(a.pose)await till(h);else await wait(.2);if(t.dead)break;sfx.swing();await hurtUnit(t,...roll(false));}
    await Promise.all([first,back()]);}
}
// A punch or a kick. b is the attacker as they are for this one blow, so their weapon's numbers stay as they were.
async function brawl(a,t,name){
  const M=MOVES[name],b=Object.create(a);Object.assign(b,{me:a,rng:1,weapon:'fists'});if(a.sk)Object.assign(b,{dmg:M.dmg,dbonus:fistBonus(a)+(M.push?0:brass(a)),crit:.05+a.st.aim*.005+(RACES[a.race].crit||0)+M.crit});else if(M.push)b.dmg=a.dmg.map(n=>n+2);
  if(M.push)a.kicked=round;face(a,t.x,t.z);strike(a,M.act);if(a.pose)await wait(FIGHT[M.act].hit-.12);
  const back=await lunge(a,t.x,t.z),g=guard(t,false),r=rollDmg(b,t,lr(a)),d=Math.max(1,r.d-g.cut);if(r.lucky)floatText(a,'Lucky','say');
  const dx=Math.sign(t.x-a.x),dz=Math.sign(t.z-a.z);await Promise.all([hurtUnit(t,d,r.crit,g.cut&&d<r.d?' lucky':''),back(),M.push&&t.hp>0?knock(t,dx,dz):null]);
}
// Pushes someone one tile, if there is room. Mechs are too heavy.
async function knock(t,dx,dz){
  const x=t.x+dx,z=t.z+dz;if(FOES[t.kind]&&FOES[t.kind].model==='mech'||!inGrid(x,z)||obs.has(ak(x,z))||unitAt(x,z)||(obs.has(ak(x,t.z))&&obs.has(ak(t.x,z))))return;
  const x0=wx(t.x),z0=wx(t.z);t.x=x;t.z=z;await tween(.22,k=>{const e=1-(1-k)*(1-k);t.g.position.x=x0+(wx(x)-x0)*e;t.g.position.z=z0+(wx(z)-z0)*e;});
}
async function blast(u,x,z,dmg,bonus,kind,rad,color,src){
  rad=rad||1;const big=rad>1;
  face(u,x,z);strike(u,kind||'attack_shoot');
  // a thrown grenade leaves the hand when the arm comes over
  const thrown=kind==='attack_throw',lob=thrown&&u.throwTime?u.throwTime():0;if(lob)await wait(lob);
  await projectile(u,x,z,color||0xffb03a,big&&!thrown?.26:.16,true,lob?0:-1,thrown?WEAPON_MODEL.grenade:null);sfx.boom();burst(wx(x),1,wx(z),color||0xff8a3a,big?150:70,big?14:8,big?1.1:.8);flashL.position.set(wx(x),2,wx(z));flashL.intensity=big?7:4;
  const fs=units.filter(e=>!e.dead&&e.hero!==u.hero&&cheb(e.x,e.z,x,z)<=rad);
  const b=lr(u),up=u.sk?extra(u,'dmg:'+src,b):0,pierce=u.sk?tot(u,'pierce',b):0,lead=leadOf(u);if(up)floatText(u,'Lucky','say');
  await Promise.all(fs.map(e=>hurtUnit(e,Math.max(1,ri(dmg[0],dmg[1])+bonus+up+lead+(u.sk&&isBot(e)?tot(u,'robot',b):0)-Math.max(0,e.armor-pierce)-guard(e).cut),false)));
}
// What the player sees and hears when somebody gets health back. n, life: how many green sparks and for how long.
async function healed(t,words,pause,n=20,life=.6){sfx.heal();floatText(t,words,'heal');burst(t.g.position.x,1,t.g.position.z,0x5fe08a,n,3,life);drawParty();await wait(pause);}
// Uses the medkit on someone on the next tile. Medicine adds to it as it does to a potion, and so does a lucky roll.
async function mend(u,t){
  face(u,t.x,t.z);strike(u,'use_medkit');if(u.pose)await wait(FIGHT.use_medkit.hit);
  const up=extra(u,'heal',lr(u)),n=Math.min(t.max-t.hp,ri(u.dmg[0],u.dmg[1])+u.dbonus+up);if(up)floatText(u,'Lucky','say');
  t.hp+=n;await healed(t,'+'+n,.45);
}
async function fire(u,x,z){
  if(healer(u))return mend(u,unitAt(x,z));
  if(u.bare)return brawl(u,unitAt(x,z),!u.sk&&!isMachine(u.kind)&&kickReady(u)&&R()<.4?'kick':'punch');
  if(u.aoe){u.cd=u.wcd;return blast(u,x,z,u.dmg,u.dbonus,null,u.rad,u.wcolor,u.weapon);}
  const t=unitAt(x,z),near=()=>units.filter(e=>!e.dead&&e.hero!==u.hero&&canHit(u.x,u.z,e.x,e.z,u.rng)).sort((a,b)=>a.hp-b.hp)[0];await attack(u,t);if(!u.sk)return;
  if(kinOf(u.weapon)==='pistol'&&u.still&&has(u,'double')){const n=t.dead?near():t;if(n){await wait(.15);await attack(u,n,true);}}
  else if(kinOf(u.weapon)==='saber'&&has(u,'cleave'))for(let last=t,n;last.dead&&(n=near());last=n){await wait(.15);await attack(u,n);}
}
async function throwGrenade(u,x,z){const free=u.used&&!u.used.free&&has(u,'freegren');if(free)u.used.free=true;else grenades--;floatText(u,free?'Grenade kept':'Grenade','say');await blast(u,x,z,[6,10],u.gbonus||0,'attack_throw',u.grad,0,'grenade');}
async function drink(u){potions--;const n=(u.pot||15)+extra(u,'heal',lr(u));u.hp=Math.min(u.max,u.hp+n);await healed(u,'+'+n,.35);}
// Bring a fallen crew member back with a potion.
async function revive(u,t){
  potions--;let at=[t.x,t.z];for(let r=1;unitAt(at[0],at[1])&&r<6;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const x=t.x+dx,z=t.z+dz;if(unitAt(at[0],at[1])&&inGrid(x,z)&&!obs.has(ak(x,z))&&!unitAt(x,z))at=[x,z];}
  t.dead=false;t.hp=Math.min(t.max,(u.pot||15)+extra(u,'heal',lr(u)));[t.x,t.z]=at;t.g.rotation.set(0,t.g.rotation.y,0);rebuild(t);place(t);await healed(t,'Back up, +'+t.hp,.5,24,.7);}
// A turned drone fights for the crew but is not one of them.
async function turnDrone(u,t){u.used.hack=true;t.hero=t.ally=true;t.bar.classList.remove('foe');sfx.pick();floatText(t,'Turned','heal');burst(t.g.position.x,1.2,t.g.position.z,0x4fe0ff,24,3,.7);await wait(.5);}
// The masteries of crew who play their own turns (Holos) are used for them.
async function autoPerks(u){
  if(!u.sk)return;const d=nearest(u,modeTargets.hack(u));if(d)await turnDrone(u,d);
  const m=nearest(u,modeTargets.rally(u));if(m){u.used.rally=true;extraTurns.push(m);floatText(m,'Second turn','heal');await wait(.3);}}
function useWeapon(u,i){
  if(u.wi===i||!u.weapons||i&&!u.weapons[i])return;u.wi=i;u.weapon=u.weapons[i]||'fists';u.bare=handsOnly(u);derive(u);rebuild(u);sfx.pick();
}
function rebuild(u){
  const old=u.g,b=buildHero(u);b.g.position.copy(old.position);b.g.rotation.copy(old.rotation);b.g.scale.multiplyScalar(1.2);arena.remove(old);brighten(b.g,u.race);arena.add(b.g);Object.assign(u,{g:b.g,mats:b.mats,arms:b.arms,pose:b.pose,throwTime:b.throwTime,handAt:b.handAt});idle(u);
}
function autoWeapon(u,foes,want){
  if(fistFight)return;let i=u.wi;if(want&&!isKit(want)&&u.weapons.indexOf(want)>=0)i=u.weapons.indexOf(want);
  else if(u.weapons[1]){const adj=foes.some(f=>cheb(u.x,u.z,f.x,f.z)<=1),sc=k=>{const W=WEAPONS[u.weapons[k]];if(!W)return adj?5:0;if(W.heals)return-9;if(W.aoe&&u.cd>0)return-5;return W.rng===1?(adj?10:1):(adj?4:6)+W.rng*.1;};i=sc(1)>sc(0)?1:0;}
  useWeapon(u,i);
}
// The crew member as they would be with their other weapon in hand, and whether that one has somebody to use it on.
function swapReach(u){const w=otherArm(u);if(!w||acted)return false;const o=Object.create(u);o.wi=1-u.wi;o.weapon=w;o.bare=handsOnly(o);derive(o);return basicTargets(o).size>0;}
const swapName=u=>{const w=otherArm(u);return w==='fists'?'your fists':'the '+WEAPONS[w].name.toLowerCase();};
function heroCanAct(u){return swapReach(u)||moveTargets(u,'punch').length||modeTargets.hack(u).length||modeTargets.rally(u).length||modeTargets.revive(u).length||basicTargets(u).size||grenadeTargets(u).size||(potions>0&&u.hp<u.max);}
// Whether the player is to move now. A holo with a program, an ally and the enemies take their turns by themselves, and taps must not do anything then.
const myTurn=()=>!!cur&&!acting&&!!turnResolve;
async function tapCell(x,z){
  if(!myTurn())return;const k=ak(x,z),u=cur;
  // After an attack the turn is over, unless this one may move again.
  const after=()=>{if(!has(u,'hitrun')||u.dead||!units.some(e=>!e.dead&&!e.hero))return finish();acted=true;moved=false;mode='basic';acting=false;refreshUI();};
  if(modeTargets[mode]){if(!targets.has(k)){mode='basic';return refreshUI();}const t=modeTargets[mode](u).find(e=>e.x===x&&e.z===z);if(!t)return;acting=true;clearHL();
    if(mode==='revive'){await revive(u,t);return finish();}
    if(mode==='hack')await turnDrone(u,t);else{u.used.rally=true;extraTurns.push(t);sfx.pick();floatText(t,'Second turn','heal');}
    mode='basic';acting=false;return units.some(e=>!e.dead&&!e.hero)?refreshUI():finish();}
  if(MOVES[mode]){const t=targets.has(k)&&unitAt(x,z);if(!t){mode='basic';return refreshUI();}acting=true;clearHL();await brawl(u,t,mode);return after();}
  if(mode==='grenade'){if(targets.has(k)){acting=true;clearHL();await throwGrenade(u,x,z);after();}else{mode='basic';refreshUI();}return;}
  if(targets.has(k)){acting=true;clearHL();await fire(u,x,z);after();return;}
  if(!moved&&moveSet.has(k)&&k!==ak(u.x,u.z)){acting=true;clearHL();await moveAlong(u,pathTo(moveSet,k));moved=true;acting=false;if(acted||!heroCanAct(u))return finish();refreshUI();}
}
function heroTurn(u){return new Promise(res=>{focusOn(u);cur=u;moved=acted=false;mode='basic';turnResolve=res;drawParty();refreshUI();});}
async function approach(u,pred){
  if(pred(u.x,u.z))return true;const{prev,dist}=bfs(u,99);let best=-1,bd=1e9;
  for(const[k,d]of dist)if(d>0&&d<bd&&pred(k%GS,k/GS|0)){bd=d;best=k;}
  if(best<0)return false;const path=pathTo(prev,best).slice(0,u.mov);if(path.length)await moveAlong(u,path);return pred(u.x,u.z);
}
async function moveToward(u,x,z){const{prev,dist}=bfs(u,u.mov);let best=-1,bd=cheb(u.x,u.z,x,z)*10;for(const[k,d]of dist){if(!d)continue;const sc=cheb(k%GS,k/GS|0,x,z)*10+d;if(sc<bd){bd=sc;best=k;}}if(best>=0)await moveAlong(u,pathTo(prev,best));}
async function aiAct(u,pick,want){
  const foes=units.filter(e=>!e.dead&&e.hero!==u.hero);if(!foes.length)return;if(u.hero&&u.weapons)autoWeapon(u,foes,want);
  // nobody attacks with a medkit: someone who carries nothing else uses their fists
  if(want==='fists'||healer(u))want='punch';const list=pick?[pick]:foes,hitFrom=(x,z)=>list.some(f=>canHit(x,z,f.x,f.z,u.rng));
  // a program can ask for a punch or a kick
  if(u.sk&&MOVES[want]){if(await approach(u,(x,z)=>list.some(f=>cheb(x,z,f.x,f.z)===1))){const t=nextTo(u).find(f=>list.includes(f));if(t)return brawl(u,t,want==='kick'&&!kickReady(u)?'punch':want);}
    const n=list[0];return face(u,n.x,n.z);}
  const was=[u.x,u.z];let ok=await approach(u,hitFrom);
  if(!ok&&u.x===was[0]&&u.z===was[1]){const n=nearest(u,list);await moveToward(u,n.x,n.z);ok=hitFrom(u.x,u.z);}
  const can=list.filter(f=>canHit(u.x,u.z,f.x,f.z,u.rng)).sort((a,b)=>a.hp-b.hp);
  // up close, crew who play their own turns kick when that beats the gun in their hand, or when a launcher is reloading
  if(u.sk&&!u.aoe||u.sk&&u.cd>0){const t=nextTo(u).find(f=>list.includes(f)),avg=u.aoe?0:(u.dmg[0]+u.dmg[1])/2+u.dbonus,mv=kickReady(u)?'kick':'punch';if(t&&(MOVES[mv].dmg[0]+MOVES[mv].dmg[1])/2+fistBonus(u)>avg)return brawl(u,t,mv);}
  if(can.length&&!(u.aoe&&u.cd>0))await fire(u,can[0].x,can[0].z);
  else{const n=nearest(u,foes);face(u,n.x,n.z);}
}
// A Holo's program asks for its medkit: it goes to the one named, or to whoever is worst off. With no medkit or nobody hurt it fights on.
async function aiHeal(u,pick){
  const i=fistFight?-1:u.weapons.findIndex(isKit),l=patients(u),t=l.includes(pick)?pick:l.sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(i<0||!t)return aiAct(u);
  useWeapon(u,i);if(await approach(u,(x,z)=>cheb(x,z,t.x,t.z)===1))await mend(u,t);
}
async function aiTurn(u){focusOn(u);cur=u;ring.visible=true;ring.position.set(wx(u.x),.05,wx(u.z));if(u.hero)drawParty();await wait(.25);await autoPerks(u);await aiAct(u);ring.visible=false;cur=null;if(u.hero)drawParty();await wait(.15);}

/* ---------- holo program ---------- */
let holoCode=store('holo')||DEFAULT_CODE,holoWarned=false;
const PRELUDE='const dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z));const nearest=(list,from)=>list.slice().sort((a,b)=>dist(a,from)-dist(b,from))[0];const weakest=list=>list.slice().sort((a,b)=>a.hp-b.hp)[0];\n';
const POSTLUDE='\n;onmessage=function(e){var r;try{r=turn(e.data.me,e.data.allies,e.data.foes,e.data.state);r=r==null?{do:"wait"}:JSON.parse(JSON.stringify(r));}catch(err){r={error:String(err&&err.message||err)};}postMessage(r);};';
// A program can come from somebody else, with a crew or a save, so it never runs in the page itself. It runs in a worker inside a sandboxed frame,
// which has an origin of its own and a policy that allows no connections: it cannot reach the saves, the stored game files or any other site.
// If the browser cannot do that, the answer is an error, and the game plays the Holo's turn.
const HOLO_FRAME=`<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:"><script>
let w=null;const stop=()=>{if(w)w.terminate();w=null;};
onmessage=e=>{if(e.source!==parent)return;stop();const{id,code,data}=e.data;if(code==null)return;const say=r=>{stop();parent.postMessage({id,r},'*');};
  try{const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));w=new Worker(url);w.onmessage=m=>say(m.data);w.onerror=x=>{x.preventDefault();say({error:x.message||'The program has a syntax error'});};w.postMessage(data);setTimeout(()=>URL.revokeObjectURL(url),4000);}
  catch(x){say({error:'This browser cannot run Holo programs'});}};
<\/script>`;
let holoBox=null,holoRun=0;
const holoFrame=()=>holoBox||(holoBox=new Promise(res=>{
  const f=document.createElement('iframe'),t=setTimeout(()=>{f.remove();holoBox=null;res(null);},5000);f.setAttribute('sandbox','allow-scripts');f.hidden=true;f.title='Holo programs';f.srcdoc=HOLO_FRAME;f.onload=()=>{clearTimeout(t);res(f);};document.body.append(f);}));
async function runHolo(code,data,ms){
  const f=await holoFrame(),id=++holoRun;if(!f)return{error:'This browser cannot run Holo programs'};const box=f.contentWindow;
  return new Promise(res=>{const end=v=>{clearTimeout(t);removeEventListener('message',hear);res(v);},hear=e=>{if(e.source===box&&e.data&&e.data.id===id)end(e.data.r);};
    const t=setTimeout(()=>{box.postMessage({id},'*');end({error:'The program took too long to answer'});},ms||1500);
    addEventListener('message',hear);box.postMessage({id,code:PRELUDE+code+POSTLUDE,data},'*');});
}
const viewOf=u=>({name:u.name,x:u.x,z:u.z,hp:u.hp,maxHp:u.max,range:u.rng,move:u.mov,armor:u.armor,weapon:u.weapon==='knuckles'&&!fistFight?'knuckles':u.bare?'fists':u.weapon||null,weapons:fistFight?[]:(u.weapons||[]).filter(Boolean)});
async function holoTurn(u){
  focusOn(u);cur=u;ring.visible=true;ring.position.set(wx(u.x),.05,wx(u.z));drawParty();await wait(.2);
  acted=false;await habitAuto(u);await autoPerks(u);
  const foes=units.filter(e=>!e.dead&&!e.hero),allies=units.filter(e=>!e.dead&&e.hero&&e!==u);
  const r=await runHolo(u.code||holoCode,{me:viewOf(u),allies:allies.map(viewOf),foes:foes.map(viewOf),state:{potions,grenades:fistFight?0:grenades,kickReady:kickReady(u),round,grenadeRange:u.grng,weaponReady:!(u.aoe&&u.cd>0),walls:[...obs].map(k=>({x:k%GS,z:k/GS|0})),size:GS}});
  const done=async()=>{ring.visible=false;cur=null;drawParty();await wait(.15);};
  if(!r||typeof r!=='object'||r.error){if(!holoWarned){holoWarned=true;toast('Holo program error',String(r&&r.error||'It returned nothing useful').slice(0,90),3600);}floatText(u,'ERROR','crit');await aiAct(u);return done();}
  if(r.say){floatText(u,String(r.say).slice(0,30),'say');await wait(.35);}
  const tg=r.target&&typeof r.target==='object'&&inGrid(r.target.x|0,r.target.z|0)?{x:r.target.x|0,z:r.target.z|0}:null;
  if(r.do==='attack'){const t=tg&&foes.find(e=>e.x===tg.x&&e.z===tg.z);await aiAct(u,t||null,typeof r.weapon==='string'?r.weapon:null);}
  else if(r.do==='grenade'&&tg&&grenades>0&&!fistFight){const ok=await approach(u,(x,z)=>canHit(x,z,tg.x,tg.z,u.grng));if(ok)await throwGrenade(u,tg.x,tg.z);}
  else if(r.do==='heal')await aiHeal(u,tg&&unitAt(tg.x,tg.z));
  else if(r.do==='potion'){const down=modeTargets.revive(u)[0];if(down)await revive(u,down);else if(potions>0&&u.hp<u.max)await drink(u);}
  else if(r.do==='move'&&isFinite(r.x)&&isFinite(r.z))await moveToward(u,clamp(r.x|0,0,GS-1),clamp(r.z|0,0,GS-1));
  return done();
}
let coderT=null;
function openCoder(t){coderT=t;$('coderTitle').textContent='Holo program: '+(t.name||'Holo');$('code').value=t.code||holoCode;$('codeOut').textContent='';$('codeOut').className='';$('coder').hidden=false;}

$('codeReset').onclick=()=>{$('code').value=DEFAULT_CODE;$('codeOut').textContent='Default program restored. Save to keep it.';$('codeOut').className='';};
$('codeSave').onclick=()=>{holoCode=$('code').value;if(coderT)coderT.code=holoCode;store('holo',holoCode);holoWarned=false;$('coder').hidden=true;};
$('codeTest').onclick=async()=>{const o=$('codeOut');o.className='';o.textContent='Running…';
  const r=await runHolo($('code').value,{me:{name:'Holo',x:3,z:6,hp:20,maxHp:22,range:4,move:3,armor:2,weapon:'pistol',weapons:['pistol']},allies:[{name:'Ally',x:4,z:6,hp:9,maxHp:24,range:4,move:3,armor:1}],foes:[{name:'Army trooper',x:3,z:1,hp:12,maxHp:12,range:4,move:3,armor:0},{name:'Security drone',x:5,z:2,hp:5,maxHp:8,range:1,move:5,armor:0}],state:{potions:2,grenades:2,round:1,grenadeRange:3,weaponReady:true,walls:[{x:2,z:3}],size:8}});
  if(r&&r.error){o.className='bad';o.textContent='Error: '+r.error;}else{o.className='good';o.textContent='In a sample fight it returned '+JSON.stringify(r);}};

async function runCombat(surprised){
  const lost=()=>!units.some(e=>!e.dead&&e.hero&&!e.ally),clear=()=>!units.some(e=>!e.dead&&!e.hero);extraTurns=[];
  const turn=async u=>{u.still=true;acted=false;if(u.cd>0)u.cd--;if(u.hero&&!u.ally&&u.race==='holo')await holoTurn(u);else if(u.hero&&!u.ally&&!autoPlay)await heroTurn(u);else await aiTurn(u);};
  for(round=1;;round++){
    const order=units.filter(u=>!u.dead&&!(surprised&&round===1&&!u.hero)).map(u=>({u,i:u.spd+(u.sk?extra(u,'init',PTS.luck(u))+(round===1&&has(u,'first')?1000:0):0)+R()*4})).sort((a,b)=>b.i-a.i);
    for(const{u}of order){
      if(lost())return false;if(clear())return true;
      if(u.dead)continue;await turn(u);
      while(extraTurns.length){const x=extraTurns.shift();if(!x.dead&&!lost()&&!clear())await turn(x);}
    }
    if(lost())return false;if(clear())return true;
  }
}
/* battle camera. zoomV is the slider: 0 shows the whole map, 100 is right up close. camYaw is the turn around the map. */
/* pitch is the camera's height as an angle above the floor: the angle button steps through ANGLES, a two-finger drag up or down picks anything between. */
const ANGLES=[['Normal',1.02],['Overhead',1.5],['Low',.5]],PITCH_MIN=.4,PITCH_MAX=1.5,CAM_MIN=12,YSTEP=Math.PI/4;
let pitch=1.02,pitchTo=1.02,PS=Math.sin(pitch),PC=Math.cos(pitch);
let camD=30,camFull=30,camHu=600,camYaw=0,yawTo=0,zoomV=0,zoomSet=false;const camT={x:0,z:0};
const arenaSuns=arena.children.filter(o=>o.isDirectionalLight).map(l=>({l,x:l.position.x,z:l.position.z}));
/* the distance that fits every corner of the map at the current turn */
function fullDist(){const E=HALF+.5,ty=.97*Math.tan(aCam.fov*Math.PI/360),tx=ty*aCam.aspect,s=Math.sin(camYaw),c=Math.cos(camYaw);let D=CAM_MIN+2;
  for(const x of[-E,E])for(const z of[-E,E])for(const y of[0,2.6]){const r=x*c-z*s,b=x*s+z*c,up=y*PC-b*PS,f=-y*PS-b*PC;D=Math.max(D,Math.abs(r)/tx-f,Math.abs(up)/ty-f);}return D;}
const zoomDist=v=>camFull*Math.pow(CAM_MIN/camFull,v/100),zoomOf=D=>clamp(100*Math.log(D/camFull)/Math.log(CAM_MIN/camFull),0,100);
/* near the whole-map end the view slides to the middle of the map */
const camHold=()=>clamp((camFull-camD)/(camFull*.25),0,1);
function placeCam(){
  PS=Math.sin(pitch);PC=Math.cos(pitch);
  camFull=fullDist();if(zoomV<=.5)camD=camFull;else{camD=clamp(camD,CAM_MIN,camFull);zoomV=Math.max(.51,zoomOf(camD));}
  const el=$('zoom');if(Math.abs(el.value-zoomV)>.6)el.value=zoomV;
  const s=Math.sin(camYaw),c=Math.cos(camYaw),k=camHold(),x=camT.x*k,z=camT.z*k;
  aCam.position.set(x+s*PC*camD,PS*camD,z+c*PC*camD);aCam.lookAt(x,0,z);aCam.updateMatrixWorld();
  /* the back wall would block the view when the camera is outside it */
  arenaWall.visible=aCam.position.z>-HALF-1;
  for(const o of arenaSuns)o.l.position.set(o.x*c+o.z*s,o.l.position.y,o.z*c-o.x*s);
}
/* the magnifier buttons set zoomGoal and the camera glides there; any other zooming cancels it */
let zoomGoal=null;
function nudgeZoom(n){zoomGoal=clamp((zoomGoal==null?zoomV:zoomGoal)+n,0,100);}
function glideZoom(dt){if(zoomGoal==null)return;const g=zoomGoal,v=zoomV+(g-zoomV)*(1-Math.exp(-dt*14)),done=Math.abs(g-v)<.3;setZoom(done?g:v);zoomGoal=done?null:g;}
function setZoom(v){zoomGoal=null;zoomSet=true;zoomV=clamp(v,0,100);if(zoomV<=.5)zoomV=0;camD=zoomDist(zoomV);}
const angleNow=()=>ANGLES.reduce((b,a,i)=>Math.abs(a[1]-pitchTo)<Math.abs(ANGLES[b][1]-pitchTo)?i:b,0);
function tiltTo(v){pitchTo=clamp(v,PITCH_MIN,PITCH_MAX);$('angName').textContent=ANGLES[angleNow()][0];}
function nextAngle(){tiltTo(ANGLES[(angleNow()+1)%ANGLES.length][1]);}
function turnView(n){yawTo=(n>0?Math.floor(yawTo/YSTEP+.02)+1:Math.ceil(yawTo/YSTEP-.02)-1)*YSTEP;}
function panView(dx,dy){const k=camHold();if(k<.05)return;const sc=2*camD*Math.tan(aCam.fov*Math.PI/360)/camHu/k,s=Math.sin(camYaw),c=Math.cos(camYaw),r=dx*sc,b=dy*sc/PS;camT.x=clamp(camT.x-r*c-b*s,-HALF,HALF);camT.z=clamp(camT.z+r*s-b*c,-HALF,HALF);}
function fitArena(){
  const w=innerWidth,h=innerHeight,land=w>h*1.3,top=land?26:72,bot=land?58:$('bottom').offsetHeight+18,hu=Math.max(140,h-top-bot);camHu=hu;
  aCam.clearViewOffset();aCam.aspect=w/hu;aCam.updateProjectionMatrix();camFull=fullDist();
  if(!zoomSet)zoomV=zoomOf(Math.max(16,5*TS/(Math.tan(aCam.fov*Math.PI/360)*aCam.aspect)));camD=zoomDist(zoomV);
  aCam.setViewOffset(w,hu,0,-top,w,h);placeCam();
}
function focusOn(u){if(!u)return;const x0=camT.x,z0=camT.z,x1=clamp(wx(u.x)-Math.sin(yawTo),-HALF,HALF),z1=clamp(wx(u.z)-Math.cos(yawTo),-HALF,HALF);tween(.3,t=>{const e=ease(t);camT.x=x0+(x1-x0)*e;camT.z=z0+(z1-z0)*e;});}
// n enemies need room, and so do extra allies. A person in skip has joined the fight, so their tile is open floor.
function worldArena(ek,n,extra=0,skip=new Set()){
  const SC=4,WN=GS/SC,px=pos.x,pz=pos.z;let ex,ez;
  if(ek!=null){ex=ek%map.W;ez=ek/map.W|0;}else{ex=px+DX[pos.dir];ez=pz+DZ[pos.dir];if(!isOpen(ex,ez)||inWay(kk(ex,ez))){ex=px;ez=pz;}}
  if(Math.abs(ex-px)+Math.abs(ez-pz)>1){ex=px;ez=pz;}
  const free=(x,z)=>isOpen(x,z)&&(!inWay(kk(x,z))||skip.has(kk(x,z))),bdx=ex===px&&ez===pz?DX[pos.dir]:ex-px,bdz=ex===px&&ez===pz?DZ[pos.dir]:ez-pz;let best=[px-(WN>>1),pz-(WN>>1)],bs=-1;
  for(let oz=Math.max(pz,ez)-(WN-1);oz<=Math.min(pz,ez);oz++)for(let ox=Math.max(px,ex)-(WN-1);ox<=Math.min(px,ex);ox++){let c=0;for(let j=0;j<WN;j++)for(let i=0;i<WN;i++)if(free(ox+i,oz+j))c++;for(let b=1;b<=2;b++){const bx=px-bdx*b,bz=pz-bdz*b;if(bx>=ox&&bx<ox+WN&&bz>=oz&&bz<oz+WN&&free(bx,bz))c+=4;else break;}{const fx=ex+bdx,fz=ez+bdz;if(fx>=ox&&fx<ox+WN&&fz>=oz&&fz<oz+WN&&free(fx,fz))c+=2;}if(c>bs){bs=c;best=[ox,oz];}}
  const[ox,oz]=best,d=pos.dir,rot=(tx,tz)=>d===0?[tx,tz]:d===1?[tz,GS-1-tx]:d===2?[GS-1-tx,GS-1-tz]:[GS-1-tz,tx];
  const open=new Set(),blocked=new Map(),tiles=(cx,cz)=>{const o=[];for(let j=0;j<SC;j++)for(let i=0;i<SC;i++){const[ax,az]=rot((cx-ox)*SC+i,(cz-oz)*SC+j);o.push(ak(ax,az));}return o;};
  // what the crew can walk past takes up only the rows of squares it stands on
  const filled=(cx,cz,i,j)=>{const p=map.props.get(kk(cx,cz));if(!p||skip.has(kk(cx,cz)))return false;return p.back==null||(i-(SC-1)/2)*DX[p.back]+(j-(SC-1)/2)*DZ[p.back]>SC/2-PT_DATA.PAST[p.place];};
  for(let tz=0;tz<GS;tz++)for(let tx=0;tx<GS;tx++){const cx=ox+Math.floor(tx/SC),cz=oz+Math.floor(tz/SC),[ax,az]=rot(tx,tz),a=ak(ax,az);if(!isOpen(cx,cz))blocked.set(a,'wall');else if(filled(cx,cz,tx%SC,tz%SC))blocked.set(a,'prop');else open.add(a);}
  const P=tiles(px,pz),E=ex===px&&ez===pz?[]:tiles(ex,ez),inE=new Set(E);
  const flood=skip=>[...spread(P.filter(a=>open.has(a)),a=>open.has(a)&&!(skip&&skip.has(a))).dist.keys()];
  let reach=flood();
  for(let guard=0;reach.length<n+Math.max(6,party.length+2)+extra&&guard<64;guard++){let pick=-1;for(const a of reach){const x=a%GS,z=a/GS|0;for(let i=0;i<4;i++){const nx=x+DX[i],nz=z+DZ[i],b=ak(nx,nz);if(inGrid(nx,nz)&&blocked.has(b)){pick=b;break;}}if(pick>=0)break;}if(pick<0)break;blocked.delete(pick);open.add(pick);reach=flood();}
  const cen=arr=>{let x=0,z=0;for(const a of arr){x+=a%GS;z+=a/GS|0;}return[x/arr.length,z/arr.length];},pc=cen(P),ec=E.length?cen(E):[pc[0],pc[1]-SC-1],dist=(a,c)=>Math.hypot(a%GS-c[0],(a/GS|0)-c[1]);
  const dE=spread(E.filter(a=>open.has(a)),a=>open.has(a)).dist;
  const gap=a=>dE.has(a)?dE.get(a):Math.round(dist(a,ec)),mine=new Set(flood(inE)),cand=reach.filter(a=>mine.has(a)),crew=party.length;let heroT=[];
  const dP=spread(P.filter(a=>mine.has(a)),a=>mine.has(a)).dist;
  const near=a=>dP.has(a)?dP.get(a):99;
  for(let need=3;need>=1&&heroT.length<crew;need--)heroT=cand.filter(a=>gap(a)>=need).sort((a,b)=>near(a)-near(b)||dist(a,pc)-dist(b,pc)).slice(0,crew);
  heroT.sort((a,b)=>gap(a)-gap(b));
  const taken=new Set(heroT),hc=heroT.length?cen(heroT):pc;let rest=[];for(const thr of[3,2.2,1.2]){rest=reach.filter(a=>!mine.has(a)&&dist(a,hc)>thr);if(rest.length>=n)break;}
  if(rest.length<n)for(const thr of[2.2,1.2,0]){rest=reach.filter(a=>!taken.has(a)&&dist(a,hc)>thr);if(rest.length>=n)break;}
  const far=rest.filter(a=>inE.has(a)||dist(a,hc)>=Math.hypot(ec[0]-hc[0],ec[1]-hc[1])-.6);
  const foeT=(far.length>=n?far:rest).sort((a,b)=>(inE.has(b)-inE.has(a))||dist(a,ec)-dist(b,ec)).slice(0,n);
  if(heroT.length<crew||foeT.length<n)return null;
  return{blocked,heroes:heroT.map(a=>[a%GS,a/GS|0]),foes:foeT.map(a=>[a%GS,a/GS|0])};
}
/* Story characters who fight beside the crew (allies in stories.js). They take their own turns, as enemies do, and are built anew for each battle,
   so one who is knocked out sits out the rest of it and is well again afterward. ally: the fight is lost without the crew, whoever else still stands. */
function alliesFor(own){
  const l=PT_STORIES.readAllies(own)||PT_STORIES.readAllies((chapterNow()||{}).allies)||[],out=[];
  for(const a of l)if(out.length<PT_STORIES.LIMITS.allies&&!out.some(c=>c.who===a.who)&&cond(a)){const c=castOf(a.who);if(c)out.push(c);}
  return out;
}
function allyUnit(c){
  const C=PT_STORIES.readCombat(STORY.characters.find(x=>x.id===c.who).combat),bare=fistFight||C.weapon==='fists'||C.weapon==='knuckles',W=bare?BARE:WEAPONS[C.weapon],lv=Math.min(10,plevel-1),hp=C.health+2*lv;
  Object.assign(c,{bare,weapon:bare&&C.weapon!=='knuckles'?'pistol':C.weapon,still:true});const b=buildHero(c);b.g.scale.multiplyScalar(1.2);brighten(b.g,c.race);
  return{name:c.called||'Ally',who:c.who,hero:true,ally:true,race:c.race,hp,max:hp,mov:C.move,bare,weapon:bare?'fists':C.weapon,rng:W.rng,dmg:W.dmg,dbonus:C.damage+fistLevel()+brass(c),aoe:!!W.aoe,wcd:W.cd||0,rad:W.rad||1,wcolor:W.color||0,
    armor:C.armor,crit:.08,spd:5,xp:0,g:b.g,mats:b.mats,arms:b.arms,pose:b.pose,throwTime:b.throwTime,handAt:b.handAt,dead:false,cd:0,height:2.3};
}
// A free tile a step or two from the crew. Someone with a gun starts on the far side from the enemies, not in front of the crew.
function besideCrew(far){
  let at=null,top=-1e9;const foes=units.filter(e=>!e.hero);
  for(const h of units)if(h.hero&&!h.ally)for(const[k,d]of bfs(h,99).dist){if(!d)continue;const x=k%GS,z=k/GS|0,v=Math.min(6,...foes.map(e=>cheb(e.x,e.z,x,z)))*(far?1:0)-(d>2?d*3:d*.5);if(v>top){top=v;at=[x,z];}}
  return at;
}
// "fair" on a story: a group is made for four, and fewer of them come when there are fewer to meet them. The ones listed first always come.
const fairGroup=(l,n)=>l.slice(0,Math.max(1,Math.round(l.length*Math.min(1,(n+.4)/4))));
async function battle(group,title,ek,fists,allies){
  const friends=alliesFor(allies);if(STORY.fair)group=fairGroup(group,party.filter(h=>h.hp>0).length+friends.length);habitStart();
  // "danger" on a floor, 1 to 12, makes the enemies there tougher: each step is a fifth more health and a point more damage, for more experience
  const deep=Math.max(depth,!site&&state==='explore'&&map&&map.data?clamp(map.data.danger|0,1,12):1);
  const back=state;fistFight=!!fists;busy=true;$('sheet').hidden=true;$('landBtn').hidden=true;sfx.fight();toast(title||(fistFight?'Fist fight':'Ambush'),fistFight||party.every(handsOnly)?'Fists up, weapons away':'Weapons out',1500);await Promise.all([wait(.45),loadWeapons(),Promise.all(party.concat(friends).map(h=>needChar(h,true)).concat((group||[]).concat(party.some(h=>has(h,'drone'))?['drone']:[]).map(kind=>{const who=foeLook(kind);return who&&needChar(who,true);})).filter(Boolean))]);await fade(true);
  state='combat';document.body.classList.add('combat');$('labels').textContent='';
  obsMeshes.forEach(m=>arena.remove(m));obsMeshes=[];obs=new Set();units=[];
  const lay=back==='explore'&&map?worldArena(ek,group.length,friends.length,new Set([...map.props].filter(([,p])=>friends.some(c=>c.who===p.who)).map(([k])=>k))):null;
  if(lay){const ws=[...lay.blocked].filter(e=>e[1]==='wall'),im=new THREE.InstancedMesh(G.box,wallM,Math.max(1,ws.length)),dm=new THREE.Object3D();im.count=ws.length;im.frustumCulled=false;
    ws.forEach(([a],i)=>{dm.position.set(wx(a%GS),.55,wx(a/GS|0));dm.scale.set(2,1.1,2);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});arena.add(im);obsMeshes.push(im);
    for(const[a,what]of lay.blocked){obs.add(a);if(what!=='wall')obsMeshes.push(add(arena,G.box,steelM,wx(a%GS),.45,wx(a/GS|0),1.5,.9,1.5));}}
  else for(let i=0,n=ri(30,48);i<n;i++){const x=ri(0,GS-1),z=ri(2,GS-3),k2=ak(x,z);if(obs.has(k2)||z===GS/2-4||z===GS/2-3||z===GS/2+2||z===GS/2+3)continue;obs.add(k2);const h=1+R()*.7,m=R()<.6?add(arena,G.box,wallM,wx(x),h/2,wx(z),1.7,h,1.7):add(arena,G.cyl,hazM,wx(x),.7,wx(z),.6,1.4,.6);obsMeshes.push(m);}
  obsMeshes.forEach(still);
  const keepsBack=h=>!!WEAPONS[h.weapon]&&(WEAPONS[h.weapon].rng>1||isKit(h.weapon)),cols=[GS/2-1,GS/2,GS/2-2,GS/2+1,GS/2-3,GS/2+2],hs=[];if(lay)party.map((h,i)=>i).sort((a,b)=>keepsBack(party[a])-keepsBack(party[b])).forEach((pi,j)=>{hs[pi]=lay.heroes[j];});
  party.forEach((h,i)=>{if(h.g)arena.remove(h.g);h.bare=handsOnly(h);h.kicked=0;derive(h);const b=buildHero(h);Object.assign(h,{g:b.g,mats:b.mats,arms:b.arms,pose:b.pose,throwTime:b.throwTime,handAt:b.handAt,x:lay?hs[i][0]:cols[i],z:lay?hs[i][1]:(h.rng>1||healer(h)?GS/2+3:GS/2+2),dead:h.hp<=0,cd:0,height:2.3,auto:h.race==='holo',used:{},still:true,sureLuck:has(h,'lucky')});place(h);brighten(h.g,h.race);h.g.scale.multiplyScalar(1.2);h.g.rotation.y=Math.PI;arena.add(h.g);units.push(h);});
  const s=1+.2*(deep-1),free=[];for(let z=GS/2-4;z<GS/2-2;z++)for(let x=GS/2-4;x<GS/2+4;x++)free.push([x,z]);free.sort(()=>R()-.5);if(lay){free.length=0;free.push(...lay.foes.slice().reverse());}
  group.forEach(kind=>{const F=FOES[kind],b=buildFoe(kind),[x,z]=free.pop(),hp=Math.round(F.hp*s);
    const u={name:(foeLook(kind)||{}).called||F.name,hero:false,kind,hp,max:hp,mov:F.mov,bare:isBare(kind,fistFight),rng:fistFight&&F.model==='soldier'?1:F.rng,dmg:fistFight&&F.model==='soldier'&&!F.bare?F.dmg.map(n=>Math.max(2,Math.round(n*.75))):F.dmg,dbonus:deep-1,armor:F.armor,pierce:F.pierce||0,crit:F.crit,spd:F.spd,xp:Math.round(F.xp*(1+.3*(deep-1))),g:b.g,mats:b.mats,arms:b.arms,pose:b.pose,x,z,dead:false,cd:0,height:F.h*F.scale};place(u);brighten(u.g,F.model==='mech'?'mech':(foeLook(kind)||{}).race);arena.add(u.g);units.push(u);});
  for(const h of party)if(has(h,'drone')){let at=null;for(let r=1;r<8&&!at;r++)for(let dz=-r;dz<=r&&!at;dz++)for(let dx=-r;dx<=r;dx++){const x=h.x+dx,z=h.z+dz;if(inGrid(x,z)&&!obs.has(ak(x,z))&&!unitAt(x,z)){at=[x,z];break;}}
    if(!at)break;const F=FOES.drone,b=buildFoe('drone'),hp=Math.round(F.hp*(1+.2*(depth-1))),u={name:h.name+"'s drone",hero:true,ally:true,kind:'drone',hp,max:hp,mov:F.mov,rng:F.rng,dmg:F.dmg,dbonus:depth-1,armor:F.armor,spd:F.spd,xp:0,g:b.g,mats:b.mats,arms:b.arms,pose:b.pose,x:at[0],z:at[1],dead:false,cd:0,height:F.h*F.scale};place(u);brighten(u.g);u.g.rotation.y=Math.PI;arena.add(u.g);units.push(u);}
  for(const c of friends){const u=allyUnit(c),at=besideCrew(u.rng>1);if(!at)break;[u.x,u.z]=at;place(u);u.g.rotation.y=Math.PI;arena.add(u.g);units.push(u);}
  units.forEach(u=>{const d=document.createElement('div');d.className='ubar'+(u.hero?'':' foe');d.append(document.createElement('i'));$('labels').append(d);u.bar=d;});
  camYaw=yawTo=0;zoomGoal=null;{const hsA=units.filter(a=>a.hero);camT.x=hsA.reduce((t,a)=>t+wx(a.x),0)/hsA.length;camT.z=hsA.reduce((t,a)=>t+wx(a.z),0)/hsA.length-3;}
  drawParty();setHint('');fitArena();await fade(false);
  cheering=false;{const n=units.filter(u=>u.who).map(u=>u.name);if(n.length){toast((n.length>1?n.slice(0,-1).join(', ')+' and '+n[n.length-1]+' join':n[0]+' joins')+' the fight',n.length>1?'They act on their own':'Acts without your orders',1800);await wait(1.2);}}
  const surprised=R()*100<best('ambush');if(surprised)toast('You surprise them','They lose their first turn',1800);const won=await runCombat(surprised);
  cur=null;clearHL();ring.visible=false;setHint('');fistFight=false;habitEnd();party.forEach(h=>{h.bare=handsOnly(h);derive(h);});
  if(!won){sfx.lose();await wait(.6);await fade(true);gameOver();return false;}
  cheering=true;units.forEach(u=>{if(u.hero)idle(u);});sfx.win();const gain=units.reduce((a,u)=>a+(u.xp||0),0);wins++;credits+=gain;toast('Victory','+'+gain+' experience, +'+gain+' credits',1600);await wait(units.some(u=>u.hero&&!u.dead&&packChar(u))?2.6:1.2);await fade(true);cheering=false;
  {const shared=party.reduce((m,h)=>has(h,'regenall')?Math.max(m,tot(h,'regen')):m,0);party.forEach(h=>{if(h.hp<=0)h.hp=1;h.dead=false;h.hp=Math.min(h.max,h.hp+Math.max(shared,tot(h,'regen')));});}units.forEach(u=>{if(u.g)arena.remove(u.g);});units=[];$('labels').textContent='';
  state=back;document.body.classList.remove('combat');
  const up=addXp(gain);
  drawParty();if(back==='explore')reveal();if(back==='space'){const L=$('labels');L.textContent='';for(const b of BODIES)L.append(b.lab);drawSpace();}await fade(false);
  if(up){levelToast(3600);await wait(.9);}
  return true;
}
async function startCombat(k){
  const enc=map.enc.get(k),m0=map;busy=true;if(run&&!site&&enc.letter)await trigger('meet',enc.letter);
  if(state!=='explore'||map!==m0||map.enc.get(k)!==enc){if(state==='explore'||state==='space')busy=false;return;}
  // Two masteries can settle a fight before it starts. Bosses always fight, and so do machines when you try to talk.
  const mark=site?map:run.used,slipK='slip:'+(site?'':run.chapter+':'+map.id),talkK='talk:'+(run?run.chapter:''),wins2=run&&!site&&enc.letter&&hasEvent('win',enc.letter);
  const canSlip=!enc.boss&&!wins2&&!mark[slipK]&&anyHas('slip'),canTalk=!enc.boss&&run&&!run.used[talkK]&&enc.group.some(g=>!isMachine(g)&&!isBeast(g))&&anyHas('talkdown');
  let peace='';if(canSlip||canTalk){const os=[['fight','Fight']].concat(canSlip?[['slip','Slip past them']]:[],canTalk?[['talk','Talk them down']]:[]);peace=os[await say(enc.title||'Enemies ahead',['They have not seen you yet.'],os.map(o=>o[1]))][0];}
  if(peace==='slip'){mark[slipK]=1;toast('You slip past','They never knew you were there');}
  else if(peace==='talk'){run.used[talkK]=1;toast('They stand down','Nobody has to get hurt today');}
  else if(!await battle(enc.group,enc.title,k,enc.fists,enc.allies))return;
  removeEnc(k);reveal();if(peace!=='slip'&&!(run&&!site&&enc.letter&&await trigger('win',enc.letter))&&enc.boss)toast('The way is clear');
  if(state==='explore'||state==='space')busy=false;if(state==='explore')reveal();if(map===m0&&map.data&&map.data.danger)autosave();
}
function gameOver(why){
  dropLive();
  state='over';document.body.classList.remove('combat','game','space','shipfight');$('shipUI').hidden=true;$('landBtn').hidden=true;$('leaveBtn').hidden=true;units.forEach(u=>{if(u.g)arena.remove(u.g);});units=[];$('labels').textContent='';
  $('overInfo').textContent=(why?why+'. ':'')+'They got as far as '+(why?'open space':map.name)+' at level '+plevel+' and won '+wins+(wins===1?' battle.':' battles.');
  $('over').hidden=false;$('fade').classList.remove('on');busy=false;
}
