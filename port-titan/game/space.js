// Open space, ships, and the games within the game.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- level three: open space ---------- */
const space=new THREE.Scene();addSky(space,true);space.add(new THREE.AmbientLight(0x7080b0,.5));space.add(new THREE.PointLight(0xfff0c8,1.7,0));
const spCam=new THREE.PerspectiveCamera(50,1,.5,900),SC=2,SR=13;
const SUNS=[],RING=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
function buildSuns(sys){
  for(const u of SUNS){space.remove(u.mesh);space.remove(u.glow);}SUNS.length=0;
  const list=Array.isArray(sys.suns)&&sys.suns.length?sys.suns.slice(0,3):[{color:sys.sun||'#ffd860',x:0,z:0}];
  for(const d of list){const x=clamp(d.x|0,-4,4),z=clamp(d.z|0,-4,4),size=clamp(+d.size||1,.5,1.6),col=new THREE.Color(0xffd860);try{col.set(d.color||'#ffd860');}catch(e){}
    const mesh=add(space,G.ball,bas(col.getHex()),x*2,0,z*2,1.1*size),gl=glow(col.getHex(),8*size,.9);gl.position.set(x*2,0,z*2);space.add(gl);SUNS.push({mesh,glow:gl,x,z,size,css:'#'+col.getHexString()});}
}
{const gh=new THREE.GridHelper((2*SR+1)*SC,2*SR+1,0x2a3a5c,0x1a2540);gh.position.y=-.06;gh.material.transparent=true;gh.material.opacity=.6;space.add(gh);}
const PRICE={potion:15,grenade:20,suit:20,pistol:40,rifle:120,machinegun:160,shotgun:140,saber:110,sword:95,pistols:90,knives:100,knuckles:60,launcher:180,plasma:340,medkit:130,weave:90,harness:140,heavy:160};
const BODIES=[];
function bodyCell(b){let x,z;if(b.moonOf){const k=((Math.round(b.th)%8)+8)%8;return[clamp(b.moonOf.x+RING[k][0],-SR,SR),clamp(b.moonOf.z+RING[k][1],-SR,SR)];}if(b.ell){const e=b.ell,px=e.a*Math.cos(b.th)-e.c,pz=e.b*Math.sin(b.th);x=px*Math.cos(e.rot)-pz*Math.sin(e.rot);z=px*Math.sin(e.rot)+pz*Math.cos(e.rot);}else{x=b.r*Math.cos(b.th);z=b.r*Math.sin(b.th);}return[clamp(Math.round(x),-SR,SR),clamp(Math.round(z),-SR,SR)];}
function placeBody(b,anim){
  const[x,z]=bodyCell(b);b.x=x;b.z=z;const m=b.mesh.position,x0=m.x,z0=m.z;
  if(anim)tween(.35,t=>{m.x=x0+(x*SC-x0)*t;m.z=z0+(z*SC-z0)*t;});else m.set(x*SC,0,z*SC);
  if(b.tail){const d=Math.hypot(x,z)||1;b.tail.position.set(x/d*1.1,0,z/d*1.1);}
  if(b.moons)for(const mo of b.moons)placeBody(mo,anim);
}
function buildBody(b){
  const g=new THREE.Group();
  if(b.gate){const r=new THREE.Mesh(new THREE.TorusGeometry(.62,.09,8,24),lam(0x9aa4b8));r.rotation.y=.6;g.add(r);const s=glow(b.color,2.4,.8);g.add(s);}
  else if(b.rock)add(g,G.ico,lam(b.color),0,0,0,b.size*1.6,b.size*1.2,b.size*1.4);else add(g,G.ball,lam(b.color),0,0,0,b.size);
  if(b.rings){const r=new THREE.Mesh(new THREE.RingGeometry(b.size*1.3,b.size*2.1,28),bas(0xd8c8a0,{side:THREE.DoubleSide,transparent:true,opacity:.7}));r.rotation.x=-1.25;g.add(r);}
  if(b.id==='jupiter')add(g,G.sc,lam(0xb07850),0,.1,0,b.size*.99,b.size*.22,b.size*.99);
  if(b.id==='earth'){add(g,G.ico,lam(0x4fae5a),.1,.1,.1,b.size*.93);}
  if(b.id==='comet'){b.tail=glow(0x9fe8ff,2.6,.6);g.add(b.tail);}
  space.add(g);b.mesh=g;
  if(b.r){const pts=[];for(let i=0;i<=72;i++){const a=i/72*TAU;pts.push(new THREE.Vector3(Math.cos(a)*b.r*SC,-.04,Math.sin(a)*b.r*SC));}b.line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x3a5a8a}));space.add(b.line);}
  b.lab=document.createElement('div');b.lab.className='plab';b.lab.textContent=b.name;
}
function systemDef(id){const list=STORY&&Array.isArray(STORY.systems)&&STORY.systems.length?STORY.systems:[PT_DATA.SOL];return list.find(x=>x.id===id)||list[0];}
function makeBody(d,extra,th){
  if(!d||!d.id||BODIES.find(b=>b.id===d.id))return;const kind=d.kind||'planet',r=clamp(+d.r||6,2,12);
  const b={id:String(d.id),name:d.name||d.id,port:d.port||d.name||d.id,period:Math.max(1,d.period|0||6),color:typeof d.color==='string'?(parseInt(d.color.replace('#',''),16)||0x9aa4b8):(d.color||0x9aa4b8),size:clamp(+d.size||(kind==='planet'?.5:.26),.15,1),
    rock:kind==='asteroid'||kind==='comet',gate:kind==='gate',rings:!!d.rings,desc:d.desc||'',stock:(Array.isArray(d.stock)?d.stock:[]).filter(i=>PRICE[i]),extra:!!extra,kind};
  if(kind==='comet'){const a=Math.min(r,8);b.ell={a,b:a*.45,c:a*.5,rot:d.rot!=null?+d.rot:.5};}else b.r=r;
  b.th=th&&typeof th[b.id]==='number'?th[b.id]:R()*TAU;if(th)th[b.id]=b.th;
  BODIES.push(b);buildBody(b);if(kind==='comet'&&!b.tail){b.tail=glow(0x9fe8ff,2.6,.6);b.mesh.add(b.tail);}placeBody(b);
  b.moons=[];(kind==='planet'&&Array.isArray(d.moons)?d.moons.slice(0,3):[]).forEach((md,i)=>{
    if(!md||!md.id||BODIES.find(x=>x.id===md.id))return;
    const mo={id:String(md.id),name:md.name||md.id,port:md.port||md.name||md.id,period:Math.max(1,md.period|0||3),color:typeof md.color==='string'?(parseInt(md.color.replace('#',''),16)||0xb8bcc8):0xb8bcc8,size:clamp(+md.size||.17,.1,.3),rock:false,moonOf:b,desc:md.desc||'',stock:(Array.isArray(md.stock)?md.stock:[]).filter(q=>PRICE[q]),extra:!!extra,kind:'moon'};
    mo.th=th&&typeof th[mo.id]==='number'?th[mo.id]:Math.round(i*8/3);if(th)th[mo.id]=mo.th;BODIES.push(mo);buildBody(mo);b.moons.push(mo);placeBody(mo);if(state==='space')$('labels').append(mo.lab);});
  if(b.moons.length){const pts=[];for(let i=0;i<=32;i++){const a=i/32*TAU;pts.push(new THREE.Vector3(Math.cos(a)*2.2,-.03,Math.sin(a)*2.2));}b.mesh.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x2e466e})));}
  if(state==='space')$('labels').append(b.lab);
}
function keepTh(){if(!run||!run.system)return;const t=run.th[run.system]=run.th[run.system]||{};for(const b of BODIES)t[b.id]=b.th;}
function loadSystem(id){
  const sys=systemDef(id);for(const b of BODIES){space.remove(b.mesh);if(b.line)space.remove(b.line);b.lab.remove();}BODIES.length=0;
  run.system=sys.id;const th=run.th[sys.id]=run.th[sys.id]||{};
  buildSuns(sys);
  for(const d of sys.bodies||[])makeBody(d,false,th);for(const e of run.bodies)if(e.sys===sys.id)makeBody(e.def,true,th);
}
const ship={x:0,z:0,hull:60,max:60,mesh:buildShip(),moves:0,since:0};ship.mesh.scale.setScalar(.17);space.add(ship.mesh);
// Puts the crew in one of the ships in CRAFT, with a whole hull. Everything that shows their own ship is drawn again.
function setCraft(id){myShip=PT_DATA.CRAFT[id]?id:'wren';ship.max=ship.hull=craft().hull;for(const h of shipHolders)if(h.userData.ship.own){h.userData.ship.kind=myShip;fillShip(h);}if(!SHIP_MODEL[myShip])wantShip(myShip);}
// Two worlds can pass over the same tile. The one that the story goes to is the one to land on then.
const bodyAt=(x,z)=>{const l=BODIES.filter(b=>b.x===x&&b.z===z);return l.length>1&&state==='space'&&spots().find(b=>l.includes(b))||l[0];},bodyById=id=>BODIES.find(b=>b.id===id);
function drawSpace(){
  const c=$('map').getContext('2d'),u=112/(2*SR+1);c.clearRect(0,0,112,112);c.fillStyle='#070b18';c.fillRect(0,0,112,112);
  const dot=(x,z,col,sz)=>{c.fillStyle=col;c.fillRect((x+SR)*u+u/2-sz/2,(z+SR)*u+u/2-sz/2,sz,sz);};
  for(const u of SUNS)dot(u.x,u.z,u.css,6+2*u.size);for(const b of BODIES)dot(b.x,b.z,'#'+b.color.toString(16).padStart(6,'0'),b.moonOf?3:b.rock?4:6);
  for(const b of spots())circle(c,(b.x+SR+.5)*u,(b.z+SR+.5)*u,5);
  c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect((ship.x+SR)*u-1,(ship.z+SR)*u-1,u+2,u+2);
  const here=state==='space'&&bodyAt(ship.x,ship.z);$('landBtn').hidden=!here;if(here)$('landBtn').textContent='Land on '+here.name;
}
function enterSpace(first){
  state='space';document.body.classList.add('game','space');document.body.classList.remove('combat','shipfight');$('leaveBtn').hidden=true;site=null;if(run)run.loc={type:'space'};if(!first&&!ship.x&&!ship.z)first=BODIES[0]?BODIES[0].id:null;if(!first)for(let g=0;g<12&&SUNS.some(u=>u.x===ship.x&&u.z===ship.z);g++)ship.x++;
  const L=$('labels');L.textContent='';for(const b of BODIES)L.append(b.lab);
  if(first){const sa=BODIES.find(b=>b.id===first)||BODIES[0];if(sa){ship.x=sa.x;ship.z=sa.z;ship.mesh.rotation.y=0;}}
  ship.mesh.position.set(ship.x*SC,.35,ship.z*SC);drawParty();drawSpace();setHint('');
}
async function spaceMove(dx,dz){
  if(busy||state!=='space'||!$('port').hidden||!$('shop').hidden||!$('story').hidden)return;initAudio();keepLive();
  const nx=ship.x+dx,nz=ship.z+dz;
  if(Math.abs(nx)>SR||Math.abs(nz)>SR){sfx.bump();return toast('The edge of the charts','Nothing out there but a long, cold drift',1600);}
  if(SUNS.some(u=>u.x===nx&&u.z===nz)){sfx.bump();return toast('Too close to the sun','The hull would cook',1600);}
  busy=true;sfx.step();ship.mesh.rotation.y=Math.atan2(-dz,dx);const m=ship.mesh.position,x0=m.x,z0=m.z;
  await tween(.18,t=>{const e=ease(t);m.x=x0+(nx*SC-x0)*e;m.z=z0+(nz*SC-z0)*e;});
  ship.x=nx;ship.z=nz;ship.moves++;ship.since++;
  for(const b of BODIES)if(ship.moves%b.period===0){b.th+=b.moonOf?1:TAU/(b.ell?40:Math.max(8,Math.round(TAU*b.r)));placeBody(b,true);}keepTh();
  busy=false;drawSpace();
  if(!bodyAt(nx,nz)&&ship.since>5&&(chapterNow()||{}).attacks!==false&&R()<Math.max(0,.13-best('avoid')/100)){ship.since=0;
    if(anyHas('evade')&&await say('A ship on the scope',['It has not seen the Wren yet.'],['Slip away','Fight'])===0){toast('You slip away','The Wren goes dark and drifts past');return;}
    await shipFight();}
}
let portPress=null,shopPress=null,shipPress=null; // see lateTaps()
async function openPort(b){
  if(run&&run.sealed[b.id])return toast(b.port+' is sealed',run.sealed[b.id],2800);
  if($('port').hidden)portPress=lateTaps();const press=portPress;
  sfx.talk();$('ptName').textContent=b.port+', '+b.name;$('ptDesc').textContent=b.desc;$('ptStat').textContent='Hull '+ship.hull+' / '+ship.max+' · '+credits+' credits';
  const box=$('ptBtns');box.textContent='';const mk=(label,fn,alt,dis)=>{const e=document.createElement('button');e.className=alt?'go alt':'go';e.textContent=label;e.disabled=!!dis;if(dis)e.style.opacity=.4;press(e,fn);box.append(e);};
  const need=ship.max-ship.hull,pts=Math.min(need,Math.floor(credits/2)),ch=chapterNow();
  for(const fl of(ch&&ch.floors)||[])if(fl.on===b.id)mk('Go to '+(fl.name||fl.id),()=>{$('port').hidden=true;withBusy(()=>gotoFloor(fl.id));});
  mk('Explore the wilds',()=>{$('port').hidden=true;enterSite(b);},true);
  mk(!need?'Ship is in good repair':pts?'Repair ship for '+pts*2+' credits':'Repairs cost 2 credits a point',()=>{credits-=pts*2;ship.hull+=pts;sfx.heal();openPort(b);},true,!pts);
  if(b.stock&&b.stock.length)mk('Shop',()=>openShop(b),true);
  mk('Lift off',()=>{$('port').hidden=true;drawParty();drawSpace();},true);
  $('port').hidden=false;drawParty();
}
// The best trader haggles once for each visit, so opening the shop again does not roll again.
let haggle={key:'',off:0},shopAlone=false; // shopAlone: the shop was not opened from the dock
const priceOf=(id,b)=>{const key=b.id+':'+ship.moves;if(haggle.key!==key)haggle={key,off:0,luck:party.map(h=>PTS.luck(h))};const off=Math.min(45,party.reduce((m,h,i)=>h.hp>0?Math.max(m,tot(h,'price',haggle.luck[i])):m,0));haggle.off=off;return Math.max(1,Math.round(PRICE[id]*(1-off/100)));};
function openShop(b){
  if($('shop').hidden)shopPress=lateTaps(600,true);const press=shopPress; // the same one for as long as the shop is open, so that buying again needs no wait
  const sellOf=id=>anyHas('sell')?priceOf(id,b):Math.min(PRICE[id]>>1,priceOf(id,b));
  const L=$('shList');L.textContent='';priceOf('potion',b);$('shCred').textContent=credits+' credits · '+(haggle.off?haggle.off+'% off · ':'')+potions+' potions · '+grenades+' grenades';
  const row=(name,note,label,fn,dis)=>{const d=document.createElement('div');d.className='shrow';const t=document.createElement('span'),n=document.createElement('b'),sm=document.createElement('small');n.textContent=name;sm.textContent=note;t.append(n,sm);
    const e=document.createElement('button');e.className='mini';e.textContent=label;e.disabled=!!dis;press(e,fn);d.append(t,e);L.append(d);};
  for(const id of b.stock){const p=priceOf(id,b),nm=id==='potion'?'Potion':id==='grenade'?'Grenade':itemName(id),note=id==='potion'?'heals one crew member':id==='grenade'?'thrown blast, anyone can use it':(WEAPONS[id]||ARMORS[id]).note+wearNote(id);
    row(nm,note,'Buy for '+p,()=>{credits-=p;if(id==='potion')potions++;else if(id==='grenade')grenades++;else stash.push(id);sfx.pick();openShop(b);},credits<p);}
  if(stash.length){const hd=document.createElement('div');hd.className='shead';hd.textContent='Sell spare gear';L.append(hd);
    stash.forEach((id,i)=>row(itemName(id),'spare','Sell for '+sellOf(id),()=>{credits+=sellOf(id);stash.splice(i,1);sfx.pick();openShop(b);}));}
  $('shTitle').textContent=b.title||'Shop';$('shBack').textContent=b.done?'Leave the shop':'Back to the dock';
  press($('shBack'),()=>{$('shop').hidden=true;if(b.done)b.done();else openPort(b);});shopAlone=!!b.done;$('port').hidden=true;$('shop').hidden=false;$('shop').scrollTop=0;
}
$('landBtn').onclick=async()=>{const b=bodyAt(ship.x,ship.z);if(!b||state!=='space'||busy)return;if(run.sealed[b.id])return openPort(b);let handled=false;await withBusy(async()=>{handled=await trigger('land',b.id);});if(state==='space'&&!busy&&bodyAt(ship.x,ship.z)===b){if(b.gate){if(!handled)toast(b.name,'The gate is dark. Nothing answers');}else openPort(b);}};
function enterSite(b){
  keepLive();
  site=b;siteLv=1;depth=Math.max(2,Math.min(6,1+Math.ceil(plevel/2)));state='explore';document.body.classList.remove('space');$('landBtn').hidden=true;$('leaveBtn').textContent='Return to ship';$('leaveBtn').hidden=false;$('labels').textContent='';
  enterLevel(genMap(depth,siteName()));toast(map.name,'Search it, then return to the ship',3000);
}
/* Inside the crew's ship. From open space they can walk round her, a floor of the game's own (WREN, KESTREL or PATIENCE in data.js: deck in CRAFT says which) and no part of the story:
   its letters never set off a story's events. run.loc stays on open space, so a save or a refresh made in here goes back to the controls. */
const deck=()=>PT_DATA[craft().deck]||PT_DATA.WREN,aboard=()=>!!map&&(map.data===PT_DATA.WREN||map.data===deck())&&state!=='space';
/* The crew at work on the ship: everyone but the captain, who is the player, gets one of the deck's "jobs" (data.js). They stand or sit on a tile that something fills already,
   or in a corner that leads nowhere, so nobody is in the way. Whoever is badly hurt gets a bunk first. It is all made anew on every visit, and never saved. */
function crewAboard(m){
  const me=party.find(h=>h.cap)||party[0],left=party.filter(h=>h!==me),mix=l=>l.map(o=>[R(),o]).sort((a,b)=>a[0]-b[0]).map(o=>o[1]),suits=(j,h)=>(j.fit||[]).includes(MARS_LOOKS[h.look|0]);
  const jobs=(m.data.jobs||[]).flatMap(j=>Array.isArray(j.at)?[{j,k:j.at[1]*m.W+j.at[0]}]:mix(m.marks[j.at]||[]).slice(0,j.sleep?9:1).map(k=>({j,k})));
  const take=({j,k},who)=>{for(const h of who)left.splice(left.indexOf(h),1);const p=m.props.get(k)||{letter:'',name:'',dir:2,place:''};delete p.back;m.props.set(k,Object.assign(p,{type:'person',place:j.place||p.place,crew:who[0],with:who.slice(1).map(crew=>({crew})),says:mix(j.says),asleep:!!j.sleep}));};
  const beds=mix(jobs.filter(o=>o.j.sleep));for(const h of left.filter(h=>h.hp<h.max*.35))if(beds.length){const o=beds.pop();take(o,[h]);jobs.splice(jobs.indexOf(o),1);}
  // a job that suits someone comes sooner, and no more than one of the crew sleeps while the others work
  let slept=false;for(const o of jobs.map(o=>[R()+(left.some(h=>suits(o.j,h))?.3:0),o]).sort((a,b)=>b[0]-a[0]).map(o=>o[1])){const[lo,hi]=o.j.crew||[1,1];if(left.length<lo||o.j.sleep&&slept)continue;if(o.j.sleep)slept=true;
    const all=mix(left);take(o,all.filter(h=>suits(o.j,h)).concat(all.filter(h=>!suits(o.j,h))).slice(0,ri(lo,hi)));}
}
function goAboard(){
  state='explore';site=null;document.body.classList.remove('space');$('landBtn').hidden=true;$('labels').textContent='';$('leaveBtn').textContent='To the controls';$('leaveBtn').hidden=false;const m=makeFloor(deck());m.seen.fill(1);crewAboard(m);enterLevel(m);
}
const takeControls=async()=>{await fade(true);enterSpace();await fade(false);};
$('shipBtn').onclick=()=>{if(state!=='space'||busy||!$('port').hidden||!$('shop').hidden||!$('story').hidden)return;initAudio();sfx.pick();withBusy(async()=>{await fade(true);goAboard();await fade(false);});};
const hullText=()=>{const k=ship.hull/ship.max;return'Hull '+ship.hull+' / '+ship.max+(k>=1?'. She is in good shape':k>.5?'. A few dents, nothing serious':'. She needs a dock, and soon');};
// Things on the ship that say something when the crew bumps into them. Returns false for the rest.
async function useAboard(p){
  if(p.crew){const line=p.says[0],who=[p,...p.with].map(w=>w.crew.name);p.says.push(p.says.shift());
    if(p.place!=='helm'){if(p.asleep)sfx.bump();else sfx.pick();toast(who.length>1?who.slice(0,-1).join(', ')+' and '+who[who.length-1]:who[0],line+(p.place==='drive'?'. '+hullText():''),2800);return true;}
    if(await say(who[0],[line+'.',hullText()+'.'],['Fly the ship','Look around some more'])===0)await takeControls();return true;}
  if(p.place==='helm'){if(await say('The controls',[hullText()+'.'],['Fly the ship','Look around some more'])===0)await takeControls();}
  else if(p.place==='drive'){sfx.bump();toast(p.name,hullText(),2800);}
  else if(p.place==='warpcore'){sfx.pick();await say('The warp core',['Matter comes down from above, the blue light. Antimatter comes up from below, the amber light. Rings of magnets keep both of them off the glass, and they meet in the chamber in the middle, about once every two seconds.','What comes out of that goes along the two conduits to the engines on her wings. '+hullText()+'.'],['Leave it running']);}
  else if(p.place==='station'){sfx.pick();toast(p.name,'Matter and antimatter in balance. '+hullText(),2800);}
  else if(p.place==='pods'){sfx.bump();toast(p.name,'Every light is green. Best not to lean on them',2800);}
  else if(p.place==='glass'){sfx.bump();toast(p.name,'Nothing out there for a very long way',2800);}
  else if(p.place==='bunks'){sfx.bump();toast(p.name,(deck().notes||{}).bunks||'Room for the whole crew, and for a few guests',2800);}
  else return false;return true;
}
$('leaveBtn').onclick=()=>{if(state!=='explore'||busy)return;if(aboard()){withBusy(takeControls);return;}if(site){const b=site;enterSpace();openPort(b);return;}const fl=map.data;if(!fl||!fl.on)return;withBusy(()=>gotoSpace(fl.on)).then(()=>{const b=BODIES.find(x=>x.id===fl.on);if(b&&state==='space')openPort(b);});};

/* ---------- ship battles ---------- */
const duel=new THREE.Scene();addSky(duel);duel.add(softLight(.9));{const l=new THREE.DirectionalLight(0xfff0d8,.9);l.position.set(-4,8,10);duel.add(l);}
const dCam=new THREE.PerspectiveCamera(45,1,.5,900),dYou=buildShip(),dBoom=glow(0xffb03a,1,0),beam=new THREE.Mesh(G.box,bas(0x4fe0ff,{transparent:true,opacity:0}));duel.add(dYou,dBoom,beam);
let dFoe=null,dRange=1;
// pref is the range she likes (0 close, 2 far). dodge is taken off your aim, handy off (or, below zero, added to) your piloting,
// ram is extra damage at close range, and reach means her guns lose nothing with distance. home is the world a raider comes from.
const ENEMIES=[
  {name:'Army gunboat',ship:'gunboat',len:11.5,hull:38,guns:2,dmg:[4,7],pref:1,crew:['trooper','trooper','marksman'],cr:[50,80],xp:25},
  {name:'Rust raider',home:'mars',ship:'raider-martian',len:9,hull:30,guns:2,dmg:[3,6],pref:0,crew:['enforcer','trooper','drone','drone'],cr:[40,70],xp:20},
  {name:'Army corvette',ship:'corvette',len:13.5,hull:58,guns:3,dmg:[5,8],pref:1,crew:['enforcer','enforcer','marksman','trooper'],cr:[90,130],xp:40},
  {name:'Mercurian raider',home:'mercury',ship:'raider-mercurian',len:8,hull:26,guns:2,dmg:[3,6],pref:0,dodge:.12,handy:.1,crew:['trooper','trooper','sentry'],cr:[40,70],xp:22},
  {name:'Venusian raider',home:'venus',ship:'raider-venusian',len:8,hull:50,guns:2,dmg:[3,6],pref:1,handy:-.15,crew:['enforcer','trooper','trooper'],cr:[50,80],xp:25},
  {name:'Terran raider',home:'earth',ship:'raider-terran',len:9.5,hull:38,guns:2,dmg:[4,7],pref:1,crew:['trooper','marksman','drone','drone'],cr:[45,75],xp:22},
  {name:'Jovian raider',home:'jupiter',ship:'raider-jovian',len:9,hull:46,guns:1,dmg:[6,9],pref:0,ram:4,handy:-.05,crew:['enforcer','enforcer','drone'],cr:[50,85],xp:26},
  {name:'Saturnian raider',home:'saturn',ship:'raider-saturnian',len:5.2,hull:32,guns:2,dmg:[4,7],pref:2,reach:true,crew:['trooper','marksman','shock'],cr:[45,75],xp:25},
  {name:'Uranian raider',home:'uranus',ship:'raider-uranian',len:12.5,hull:26,guns:1,dmg:[7,11],pref:2,reach:true,crew:['marksman','marksman','drone'],cr:[45,75],xp:24},
  {name:'Neptunian raider',home:'neptune',ship:'raider-neptunian',len:10.5,hull:54,guns:2,dmg:[4,6],pref:1,crew:['enforcer','trooper','shock'],cr:[55,85],xp:27}];
// Army or raider, evenly, with corvettes from level 4. Raiders mostly work the space around their own world.
function pickEnemy(){
  if(plevel>=4&&R()<.35)return 2;if(R()<.5)return 0;
  const all=ENEMIES.map((e,i)=>i).filter(i=>ENEMIES[i].home),near=BODIES.filter(b=>ENEMIES.some(e=>e.home===b.id)).sort((a,b)=>Math.hypot(a.x-ship.x,a.z-ship.z)-Math.hypot(b.x-ship.x,b.z-ship.z))[0];
  return near&&R()<.65?all.find(i=>ENEMIES[i].home===near.id):all[ri(0,all.length-1)];
}
let dPad=0;const RANGE=['close','mid','far'],foeX=()=>8+dRange*5+dPad;
function fitDuel(){
  const w=innerWidth,h=innerHeight,ph=$('shipUI').offsetHeight||h*.45,hu=Math.max(120,h-ph+20);dCam.clearViewOffset();dCam.aspect=w/hu;dCam.updateProjectionMatrix();
  const hw=(foeX()+12+dPad*2)/2,D=Math.max(11,hw/(Math.tan(dCam.fov*Math.PI/360)*dCam.aspect));dCam.position.set(foeX()/2,3+D*.14,D);dCam.lookAt(foeX()/2,1.2,0);dCam.setViewOffset(w,hu,0,0,w,h);
}
async function shoot(fromYou,hit){
  const a=fromYou?dYou.position:dFoe.position,b=fromYou?dFoe.position:dYou.position,len=Math.abs(b.x-a.x);
  beam.material.color.setHex(fromYou?0x4fe0ff:0xff4a3a);beam.position.set((a.x+b.x)/2,1.5+(hit?0:1.7),.6);beam.scale.set(Math.max(1,len-5),.09,.09);beam.rotation.z=hit?0:(fromYou?.1:-.1);sfx.shot();
  await tween(.18,t=>{beam.material.opacity=1-t;});beam.material.opacity=0;
  if(hit){dBoom.position.set(b.x,1.6,1.5);sfx.hit();await tween(.22,t=>{dBoom.material.opacity=1-t;dBoom.scale.setScalar(1+t*5);});dBoom.material.opacity=0;}
}
async function shipBoom(m){sfx.boom();dBoom.position.set(m.position.x,1.6,1.5);await tween(.6,t=>{dBoom.material.opacity=1-t;dBoom.scale.setScalar(2+t*16);m.scale.setScalar(Math.max(.01,1-t));});dBoom.material.opacity=0;}
function shipBars(f){$('sbYouName').textContent=named('The Wren, hull');$('sbYou').style.transform='scaleX('+clamp(ship.hull/ship.max,0,1)+')';$('stYou').textContent=ship.hull+' / '+ship.max;$('sbFoe').style.transform='scaleX('+clamp(f.hull/f.max,0,1)+')';$('sbName').textContent=f.name+', hull';$('stFoe').textContent='Guns '+f.weapons+'% · engines '+f.engines+'% · range '+RANGE[dRange];}
let sLines=[];
function slog(t){sLines=sLines.concat(t).slice(-2);$('sLog').textContent=sLines.join(' ');}
function shipChoice(h,f){
  return new Promise(res=>{if(autoPlay)return res('hull');
    const pc=x=>Math.round(clamp(x,.05,.95)*100)+'%',aim=.5+(h.st.aim-10)*.03-dRange*.1+tot(h,'gun')/100-(f.engines>0?f.dodge:0)+craft().aim,pil=f.engines<=0?1:.55+(h.st.agi-10)*.04+tot(h,'pilot')/100-f.handy+craft().handy;
    const opts=[['hull','Fire at hull',pc(aim+.1)],['guns','Fire at guns',f.weapons>0?pc(aim):null],['eng','Fire at engines',f.engines>0?pc(aim):null],
      dRange>0?['in','Close in',pc(pil)]:['board','Board her',pc(f.engines<=0?1:pil-.15)],dRange<2?['out','Pull back',pc(pil)]:['run','Break away',has(h,'breakaway')?'100%':pc(pil)],['fix','Patch hull',ship.hull<ship.max?'':null]];
    $('sWho').textContent=h.name+' takes a station';const box=$('sActs');box.textContent='';
    for(const[id,label,sub]of opts){const b=document.createElement('button');b.textContent=label+(sub?' '+sub:'');b.disabled=sub===null;shipPress(b,()=>{box.textContent='';$('sWho').textContent='';res(id);});box.append(b);}});
}
// tale: a story step that starts a battle from a floor. The crew ends up where they stood, and true comes back unless the Wren is lost.
// With mend the other ship is matched to how many of the crew can still act, and a lost battle can be tried again, a little easier each time, or passed over: no game ends there.
// Back to where the crew stood on a floor, or to space if they were not on one.
// Where the crew stands on a floor, and back there again. Without a place they are back on the ship.
const standing=()=>state==='explore'&&run.loc&&run.loc.type==='floor'?{id:run.loc.id,x:pos.x,z:pos.z,dir:pos.dir}:null;
function backTo(from){if(from&&placeFloor(from.id)){Object.assign(pos,{x:from.x,z:from.z,dir:from.dir,px:from.x*CELL,pz:from.z*CELL,yaw:-from.dir*Math.PI/2});reveal();}else enterSpace();}
async function shipFight(force,tale){
  busy=true;const from=tale?standing():null,T=tale&&tale.title?Object.assign({},ENEMIES[force],{name:String(tale.title)}):ENEMIES[force!=null?force:pickEnemy()],tier=Math.floor(plevel/3),lower=tale&&tale.title?T.name.replace(/^The /,''):T.name.replace(/^(Army|Rust) /,w=>w.toLowerCase());
  const fair=tale&&tale.mend?Math.min(1,.4+.15*party.filter(h=>h.hp>0).length)*Math.pow(.8,tale.tries||0):1,most=Math.round((T.hull+tier*(fair<1?4:8))*fair),bite=fair<1?tier/2:tier;
  if(tale&&tale.mend)ship.hull=ship.max;$('leaveBtn').hidden=true;
  const f={name:T.name,hull:most,max:most,guns:T.guns,dmg:T.dmg,pref:T.pref,dodge:T.dodge||0,handy:T.handy||0,ram:T.ram||0,reach:!!T.reach,weapons:100,engines:100};
  sfx.alarm();toast(T.name,'It turns to attack',1500);await wait(.6);await fade(true);
  // the first fight with a ship waits for her model, but not for long
  if(T.ship&&!SHIP_MODEL[T.ship])await Promise.race([wantShip(T.ship),wait(8)]);
  state='shipfight';document.body.classList.add('shipfight');document.body.classList.remove('space');$('labels').textContent='';$('landBtn').hidden=true;$('sheet').hidden=true;
  if(dFoe)duel.remove(dFoe);{const i=shipHolders.indexOf(dFoe);if(i>=0)shipHolders.splice(i,1);}dFoe=buildShip(0x565c6c,0xb82a2a,T.ship||'plain');dPad=(T.ship&&SHIP_MODEL[T.ship]?Math.max(0,(T.len-9)/2+1):0)+(craft().len-9)/2;dFoe.rotation.y=Math.PI;duel.add(dFoe);dRange=1;dFoe.position.set(foeX(),0,0);dYou.position.set(0,0,0);dYou.scale.setScalar(1);
  $('shipUI').hidden=false;sLines=[];slog('The '+lower+' opens fire.');shipBars(f);$('sWho').textContent='';$('sActs').textContent='';drawParty();fitDuel();await fade(false);shipPress=lateTaps();
  const setRange=async r=>{dRange=r;const x0=dFoe.position.x,x1=foeX();await tween(.35,t=>{dFoe.position.x=x0+(x1-x0)*ease(t);});fitDuel();shipBars(f);};
  let out=null;
  while(!out){
    for(const h of party){
      if(h.hp<=0)continue;
      const id=await shipChoice(h,f),b=lr(h),aim=.5+(h.st.aim-10)*.03-dRange*.1+tot(h,'gun',b)/100-(f.engines>0?f.dodge:0)+craft().aim,pil=f.engines<=0?1:clamp(.55+(h.st.agi-10)*.04+tot(h,'pilot',b)/100-f.handy+craft().handy,.05,.95),dent=has(h,'shipcrit')||craft().guns>=2?68:34;
      if(id==='hull'||id==='guns'||id==='eng'){const hit=R()<clamp(aim+(id==='hull'?.1:0),.05,.95);await shoot(true,hit);
        if(!hit)slog(h.name+' fires wide.');
        else if(id==='hull'){const d=Math.round((ri(6,10)+Math.max(0,Math.floor((h.st.aim-10)/3)))*craft().guns);f.hull-=d;slog(h.name+' hits her hull for '+d+'.');}
        else if(id==='guns'){f.weapons=f.weapons<=dent?0:f.weapons-dent;f.hull-=2;slog(h.name+(f.weapons?' damages her guns.':' silences her guns.'));}
        else{f.engines=f.engines<=dent?0:f.engines-dent;f.hull-=2;slog(h.name+(f.engines?' damages her engines.':' leaves her dead in space.'));}}
      else if(id==='in'||id==='out'){if(R()<pil){await setRange(dRange+(id==='in'?-1:1));slog(h.name+(id==='in'?named(' brings the Wren in closer.'):' opens the distance.'));}else slog(h.name+' cannot shake her.');}
      else if(id==='fix'){const n=Math.min(ship.max-ship.hull,(ri(4,7)+Math.max(0,Math.floor((h.st.wit-10)/2))+tot(h,'patch',b))*craft().mend);ship.hull+=n;sfx.heal();slog(h.name+' patches '+n+' points of hull.');}
      else if(id==='run'){if(has(h,'breakaway')||R()<pil){out='fled';}else slog(h.name+' cannot break away.');}
      else if(id==='board'){if(R()<(f.engines<=0?1:clamp(pil-.15,.05,.95)))out='board';else slog('The boarding run fails.');}
      if(f.hull<=0){f.hull=0;out='win';}shipBars(f);drawParty();if(out)break;await wait(.2);
    }
    if(out)break;
    const shots=f.weapons<=0?0:Math.max(1,Math.round(f.guns*f.weapons/100));
    for(let i=0;i<shots&&!out;i++){const hit=R()<.62-(f.reach?.1:dRange*.1);await shoot(false,hit);if(hit){const d=Math.max(1,Math.round((ri(f.dmg[0],f.dmg[1])+bite+(dRange===0?f.ram:0))*fair)-craft().armor);ship.hull-=d;slog('The '+lower+' hits you for '+d+'.');}else slog('Her shot goes wide.');if(ship.hull<=0){ship.hull=0;out='lost';}shipBars(f);drawParty();}
    if(out)break;
    if(f.engines>0&&R()<f.engines/200){if(f.hull<f.max*.25){if(dRange===2)out='gone';else{await setRange(dRange+1);slog('She tries to pull away.');}}else if(dRange!==f.pref)await setRange(dRange+(f.pref<dRange?-1:1));}
  }
  $('sActs').textContent='';$('sWho').textContent='';let head='',sub='';if(out!=='lost'&&anyHas('shiprepair'))ship.hull=Math.min(ship.max,ship.hull+10);
  if(out==='lost'&&tale&&tale.mend&&from){
    await shipBoom(dYou);await fade(true);$('shipUI').hidden=true;document.body.classList.remove('shipfight');ship.hull=ship.max;backTo(from);await fade(false);
    const on=await say(named('The Wren breaks up'),['{The crew|You} can go back to the start of the battle. Fire at her guns first: when they are at 0% she can\'t hit back. Patch the hull when it gets low.'],['Try again','Go on with the story']);
    return on?true:shipFight(force,Object.assign({},tale,{tries:(tale.tries||0)+1}));
  }
  if(out==='lost'){await shipBoom(dYou);await fade(true);return gameOver(named('The Wren broke up under fire'));}
  if(out==='board'){
    $('shipUI').hidden=true;document.body.classList.remove('shipfight');
    if(!await battle(T.crew,'Boarding the '+lower))return false;
    const cr=ri(T.cr[0],T.cr[1])*2,it=pick1(FINDS);credits+=cr;stash.push(it);head='Ship taken';sub='+'+cr+' credits and a spare '+itemName(it).toLowerCase();
  }else if(out==='win'){await shipBoom(dFoe);const cr=ri(T.cr[0],T.cr[1]);credits+=cr;wins++;const up=addXp(T.xp);head='Enemy destroyed';sub='+'+cr+' credits in salvage'+(up?levelLine():'');}
  else{head=out==='fled'?'You got away':'She got away';sub=out==='fled'?'The Wren slips into the dark':'No salvage this time';}
  await fade(true);$('shipUI').hidden=true;
  backTo(from);
  await fade(false);if(!tale)busy=false;toast(head,sub,3000);return true;
}

/* ---------- running a blockade ----------
   The story step "blockade" is an arcade shooter of its own, in blockade.js. The crew's best gunner and pilot help a little, and the friends in it
   are the worlds whose flag is on. Slipping past is always possible, so nobody is stuck: s.flag is turned on only if they fought their way through. */
async function runBlockade(s){
  if(autoPlay){if(s.flag)run.flags[s.flag]=true;return;}
  const was=state,best=k=>Math.max(0,...party.filter(h=>h.hp>0).map(h=>tot(h,k)));
  busy=true;initAudio();await fade(true);await Promise.race([PT_BLOCKADE.load(),wait(12)]);state='blockade';$('labels').textContent='';
  const end=await PT_BLOCKADE.play({ship:myShip,name:craft().name,power:craft().guns,hull:ship.max,max:ship.max,boss:s.title,friends:Object.keys(PT_BLOCKADE.PALS).filter(k=>s[k]&&run.flags[s[k]]),gun:best('gun'),pilot:best('pilot')});
  state=was;ship.hull=clamp(end.hull,1,ship.max);if(end.won&&s.flag)run.flags[s.flag]=true;
  const xp=end.won?120:50,cr=end.won?200:60;credits+=cr;if(end.won)wins++;const up=addXp(xp);drawParty();await fade(false);
  toast(end.won?'The blockade is broken':'You slipped past','+'+cr+' credits in salvage'+(up?levelLine():''),3000);await wait(.8);
}

/* ---------- the arcade machines ----------
   Every machine that nobody stands at can be played, in any story. The games are in arcade.js, one for each side design. Nothing is at stake. */
const arcadeGames=p=>p.type==='scenery'&&PT_DATA.ARCADES[p.place]?[...new Set(arcadeArts(p.place,p.art))].filter(PT_ARCADE.has):[];
async function runArcade(p,games,handled){
  if(autoPlay)return;if(!handled)sfx.bump();
  const i=await say(p.name||'Arcade machines',[],[...games.map(a=>'Play '+PT_DATA.ARCADE[a].name),'Walk on']);if(i>=games.length)return;
  const was=state;busy=true;initAudio();await fade(true);state='arcade';const over=PT_ARCADE.play({game:games[i]});
  await fade(false);await over;state=was;
}

/* ---------- poker for credits ----------
   The story step "poker" is a game of Texas hold'em with the people at the object lettered "at", up to three of them, for the credits that the crew carries.
   The game is in poker.js. "names" is what they are called, in the order they sit, and "stakes" is what a seat may cost. */
async function runPoker(s){
  if(autoPlay||state!=='explore')return;const at=[...map.props.values()].find(p=>p.type==='person'&&p.letter===s.at),title=s.title||'A game of poker';
  if(!at){toast('Story error','A game of poker needs people at something lettered '+(s.at||'')+' on this floor');return;}
  const called=PT_STORIES.wants(s.names||[]),foes=[at,...at.with].filter(Boolean).slice(0,3).map((w,i)=>{const h=standIn(w,'Player '+(i+1));return{name:called[i]||h.called,face:h.model?'':h.race+'-'+h.gender+h.look,css:(RACES[h.race]||{}).css};});
  const stakes=PT_STORIES.wants(s.stakes||[]).map(n=>Math.floor(+n)).filter(n=>n>=10&&n<=100000).slice(0,4);if(!stakes.length)stakes.push(50,100,250);
  const poor=stakes.every(n=>n>credits),i=await say(title,paras(s.text).concat(poor?'A seat costs '+Math.min(...stakes)+' credits, and the crew carries '+credits+'.':"Texas hold'em. The crew carries "+credits+' credits.'),[...stakes.map(n=>({label:'Sit down with '+n,note:n>credits?'You need '+n+' credits':'You can lose '+n,off:n>credits})),'Not now']);
  if(i>=stakes.length)return;
  const was=state,had=credits;busy=true;initAudio();await fade(true);state='arcade';
  // After every hand the crew's credits are put right and the game is saved, as if they stood at the table: a page that closes loses one hand at most.
  const settle=n=>{credits=n;const st=state,b=busy;state=was;busy=false;keepLive();autosave();state=st;busy=b;};
  const over=PT_POKER.play({title,foes,you:{name:'You'},buy:stakes[i],credits,settle});
  await fade(false);await over;state=was;drawParty();const d=credits-had;if(d>0)sfx.pick();
  toast(d>0?'You leave '+d+' credits up':d<0?'You leave '+-d+' credits down':'You leave as you came','You carry '+credits+' credits',2600);
}

/* ---------- a story's own mini-games ----------
   The story step "minigame" plays one of story.minigames, a script that came with the story. It runs in a box of its own: minigames.js says why and how.
   This page chooses who plays, asks about another game, turns on "flag" and pays "reward" for a win. Losing costs nothing. */
const standIn=(who,called)=>personLook(who,{calm:true,called:who.name||(castOf(who.who)||{}).called||called||''});
async function minigameFile(kind,name){
  if(kind==='file'){const r=await fetch(name);return r.ok?r.arrayBuffer():null;}
  // the downloaded models that this browser keeps, and the models of the story itself
  if(kind==='kept')return /^[\w.-]+\.json$/.test(name)?modelStore.get(name):null;
  if(kind==='model'&&(STORY.models||[]).some(m=>m.key===name))return TALES.files.get(name)||((await DB.get('packs',PTF.FILE+name))||{}).data||null;
  return null;
}
let miniOut=false; // the player is already on the way out
async function runMinigame(s){
  const g=(STORY.minigames||[]).find(m=>m&&m.id===s.game),title=s.title||(g&&g.name)||'Mini-game',at=s.at?[...map.props].find(([,o])=>o.letter===s.at):null;
  if(!g||!PTF.KEY.test(g.key||'')){toast('Story error','There is no mini-game called '+(s.game||''));return;}
  if(s.at&&!at){toast('Story error','The mini-game needs something lettered '+s.at+' on this floor');return;}
  if(state!=='explore'||!run.loc||run.loc.type!=='floor')return;if(autoPlay){if(s.flag)run.flags[s.flag]=true;return;}
  let code;try{code=new TextDecoder('utf-8',{fatal:true}).decode(TALES.files.get(g.key)||(await DB.get('packs',PTF.FILE+g.key)).data);}catch(e){toast(title,'The file for this mini-game is not in this browser',3200);return;}
  let i=0;if(s.captain)i=Math.max(0,party.findIndex(h=>h.cap));
  if(party.length>1&&!s.captain)i=await say(title,paras(s.text).concat('Who plays?'),party.map(h=>({label:h.name,note:RACES[h.race].label+', agility '+h.st.agi+', might '+h.st.mig+', aim '+h.st.aim})));
  else if(s.text)await say(title,paras(s.text),['Play']);
  // The frame is told about whoever plays and how far this story is, and draws only the few people nearest to the place, to save memory on a phone.
  const h=party[i],W=map.W,k0=at?at[0]:kk(pos.x,pos.z),far=k=>Math.hypot(k%W-k0%W,(k/W|0)-(k0/W|0)),near=[];let n=0;for(const[k,o]of[...map.props].filter(([k,o])=>o.type==='person'&&k!==k0).sort((a,b)=>far(a[0])-far(b[0]))){if(n>=4)break;near.push(k);n+=1+(o.with||[]).length;}
  const save=snapshot('minigame','');Object.assign(save,{party:[pack(h)],stash:[],credits:0,bank:0,potions:0,grenades:0,holo:''});Object.assign(save.run,{inbox:[],away:[]});const own=h.custom?await OWN.give(h.custom).catch(()=>null):null;
  const set=PT_MINIGAMES.settings(s.settings);let tilt=!!set.tilt;if(tilt&&PT_MINIGAMES.mustAsk()&&!await PT_MINIGAMES.feels()){const ask=await say(title,['You can play this by tilting and shaking the phone, or with a finger.'],['Tilt the phone','Use a finger']);tilt=ask===0;if(tilt&&!await PT_MINIGAMES.askMotion())toast(title,'The phone did not allow tilting. A finger works too',3200);}
  const box=$('mini'),paid='minigame-paid-'+run.loc.id+'-'+g.id;let G=null,o=null,end=null;busy=true;initAudio();await fade(true);$('miniWait').textContent='Getting '+title+' ready…';box.classList.add('wait');miniOut=false;box.hidden=false;state='minigame';document.body.classList.add('minigame');
  $('miniLeave').onclick=()=>{if(G)G.leave();else if(o&&o.quit)o.quit();else return;miniOut=true;};
  try{
    o={code,box,tilt,file:minigameFile,data:{save,near,at:at?k0:null,settings:set,own:own?{id:h.custom,name:own.name,data:own.data}:null}};G=await PT_MINIGAMES.host(o);
    for(;;){
      const going=G.play();box.classList.remove('wait');await fade(false);end=await going;if(end.left)break;if(end.broken)throw new Error(end.broken);
      if(end.won&&s.flag)run.flags[s.flag]=true;const pay=end.won&&s.reward>0&&!run.flags[paid]?s.reward|0:0;if(pay){run.flags[paid]=true;credits+=pay;}if(s.single){await fade(true);break;}
      const more=await say(end.title||(end.won?'You win':'Better luck next time'),paras(end.text).concat(pay?'You are given '+pay+' credits.':[]),['Play again','Go on']);await fade(true);if(more)break;
    }
  }catch(e){if(!e.left){$('fade').classList.add('on');box.hidden=true;await say(title,['The mini-game stopped working. That is a fault in this story, and nothing of yours was lost.',String(e.message||e)],['Go on']);}}
  finally{await fade(true);if(G)G.close();box.hidden=true;state='explore';document.body.classList.remove('minigame');reveal();drawParty();await fade(false);}
}
