// The model viewer.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- model viewer ---------- */
// A program on the wall terminals of a story with "modelViewer": true. It shows every model the game can draw, one at a time, and plays its animations.
// The list is made from the packs and from FOES, SHIPS and WEAPONS each time it opens, so a new model is in it without any change here.
// A model downloads when it is shown. The last few stay in memory, and the older ones that only the viewer has used are let go.
const VIEW_ACTS={wait:'Stand',walk:'Walk',ready_gun:'Aim',attack_shoot:'Shoot',attack_throw:'Throw',ready_swing:'Ready to strike',attack_swing:'Strike',attack_slash:'Sword cut',ready_rifle:'Rifle ready',attack_rifle:'Shoot rifle',attack_burst:'Fire a burst',attack_pump:'Fire and pump',ready_pistols:'Aim both',attack_pistols:'Shoot both',ready_knives:'Knives ready',attack_knives:'Knife cuts',ready_medkit:'Carry a medkit',use_medkit:'Use a medkit',ready_fists:'Fists up',attack_punch:'Punch',attack_kick:'Kick',hit:'Take a hit',down:'Fall',celebrate:'Celebrate'};
const VIEW_AFTER={use_medkit:'ready_medkit',attack_shoot:'ready_gun',attack_swing:'ready_swing',attack_slash:'ready_swing',attack_rifle:'ready_rifle',attack_burst:'ready_rifle',attack_pump:'ready_rifle',attack_pistols:'ready_pistols',attack_knives:'ready_knives',attack_punch:'ready_fists',attack_kick:'ready_fists'};
const VIEW_KEEP=4;
const VW={list:[],i:0,arm:'pistol',move:'wait/',moves:[],b:null,mix:[],mine:[],ask:0,yaw:.5,pitch:.12,zoom:1,up:0,spin:false,slow:false,pause:false,turn:0,again:0,box:{y:.95,h:2.2,w:.9},scene:null,done:null};
const vCam=new THREE.PerspectiveCamera(30,1,.02,900);
const armed=e=>!!(e.h&&!e.h.foe);
function viewList(){
  const out=[],put=(group,name,o)=>out.push(Object.assign({group,name},o)),each=(id,fn)=>{if(PACKS[id])Object.values(PACKS[id].chars).forEach(fn);};
  for(const race of Object.keys(PT_DATA.ORIGINS))each(MODEL_PACK[race],c=>{const m=/^(.+)-([mf])$/.exec(c.id),look=m?MARS_LOOKS.indexOf(m[1]):-1;if(look>=0)put(PT_DATA.ORIGINS[race],c.name,{h:{race,gender:m[2],look}});});
  const foes=[];each('foes',c=>{const kind=Object.keys(FOES).find(k=>FOES[k].char===c.id),F=FOES[kind];if(F)foes.push([F.captain?'Captains':F.model==='beast'?'Animals':'Drones and mechs',c.name,{kind,h:{race:F.race||'terran',foe:c.id,bare:isBare(kind,false),unarmed:!F.captain,weapon:F.rng<=1?'saber':'pistol'}}]);});
  for(const g of['Drones and mechs','Animals','Captains'])for(const f of foes)if(f[0]===g)put(...f);
  each('tale',c=>put('This story',c.name,{h:{race:'terran',gender:c.def.gender==='m'?'m':'f',look:0,tale:c.id}}));
  for(const m of OWN.list)put('Your models',m.name,{h:{race:'terran',gender:'f',look:0,custom:m.id}});
  for(const k in PT_DATA.CRAFT)put('Ships','The '+PT_DATA.CRAFT[k].name,{ship:k});for(const k in PT_DATA.SHIPS)put('Ships',PT_DATA.SHIPS[k],{ship:k});
  for(const k in WEAPONS)put('Weapons',WEAPONS[k].name,{gun:k});put('Weapons','Grenade',{gun:'grenade'});
  return out;
}
function viewScene(){
  const s=new THREE.Scene();addSky(s);s.add(new THREE.HemisphereLight(0xa8c0f0,0x20222e,1));const l=new THREE.DirectionalLight(0xfff0d8,.8);VW.sun=l;s.add(l);
  const p=VW.lamp=new THREE.PointLight(0xfff4e6,.8,14,1.2);s.add(p);const t=deckT.clone();t.needsUpdate=true;t.repeat.set(6,6);
  const f=new THREE.Mesh(new THREE.CircleGeometry(9,48),lam(0xffffff,{map:t}));f.rotation.x=-Math.PI/2;s.add(f);return s;
}
// only: the id of one of the player's uploads, to show that model alone, as the settings do.
function openViewer(only){
  return new Promise(async res=>{
    const back=state;state='viewer';document.body.classList.add('viewer');$('viewer').hidden=false;VW.scene=VW.scene||viewScene();$('vwName').textContent='Model viewer';$('vwCount').textContent='';viewMsg('Loading the list…');fitViewer();
    let shut=false;VW.done=()=>{shut=true;VW.done=null;VW.ask++;viewClear();while(VW.mine.length)viewFree(VW.mine.shift());$('viewer').hidden=true;document.body.classList.remove('viewer');state=back;resize();res();};
    await Promise.all([loadPacks(),OWN.open().catch(()=>{})]);if(shut)return;
    const at=VW.list[VW.i],same=e=>at&&e.group===at.group&&e.name===at.name;VW.list=only?viewList().filter(e=>e.h&&e.h.custom===only):viewList();VW.i=Math.max(0,VW.list.findIndex(same));
    const L=$('vwList');L.textContent='';let g=null;VW.list.forEach((e,i)=>{if(!g||g.label!==e.group){g=document.createElement('optgroup');g.label=e.group;L.append(g);}const o=document.createElement('option');o.value=i;o.textContent=e.name;g.append(o);});
    const A=$('vwArm');A.textContent='';for(const[k,n]of Object.keys(WEAPONS).map(k=>[k,WEAPONS[k].name]).concat([['','No weapon']])){const o=document.createElement('option');o.value=k;o.textContent=n;A.append(o);}
    viewShow(VW.i);});
}
function viewMsg(text,again){const m=$('vwMsg');m.textContent=text||'';if(again){const b=document.createElement('button');b.className='mini';b.textContent='Try again';b.onclick=()=>viewShow(VW.i);m.append(b);}}
// Takes the model off the turntable. Its shape and pictures are shared with the loaded file, so they stay.
function viewClear(){
  const b=VW.b;VW.b=null;VW.mix=[];if(!b)return;VW.scene.remove(b.g);const i=shipHolders.indexOf(b.g);if(i>=0)shipHolders.splice(i,1);
  for(const m of b.mats||[])m.dispose();b.g.traverse(o=>{if(o.skeleton&&o.skeleton.dispose)o.skeleton.dispose();});
}
// Lets go of a loaded file. The browser keeps its copy, so it does not download again.
const freeParts=root=>root.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose();}});
function viewFree(c){
  if(!c.gltf)return;freeParts(c.gltf.scene);c.gltf=null;c.clips={};c.held=new Set();c.rest=null;
}
// The weapon a move needs in the hand, when the one that is there does not fit it.
const viewNeeds=(k,w)=>MEDIC[k]?(isKit(w)?null:'medkit'):PAIRS[k]?(w===(PAIRS[k]==='gun'?'pistols':'knives')?null:PAIRS[k]==='gun'?'pistols':'knives'):k==='attack_slash'?(w==='sword'?null:'sword'):LONG.clips[k]?(!isPair(w)&&WEAPONS[w]&&WEAPONS[w].moves&&!isBlade(w)&&(k==='ready_rifle'||WEAPONS[w].moves[1]===k)?null:k==='attack_burst'?'machinegun':k==='attack_pump'?'shotgun':'rifle'):/swing/.test(k)?(isBlade(w)&&!isPair(w)?null:'saber'):/gun|shoot/.test(k)&&(!w||isBlade(w)||isPair(w)||WEAPONS[w].moves)?'pistol':null;
const viewStep=d=>{const n=VW.list.length;if(n)viewShow((VW.i+d+n)%n);};
async function viewShow(i){
  const e=VW.list[i],ask=++VW.ask;if(!e)return;VW.i=i;$('vwList').value=i;$('vwName').textContent=e.name;$('vwCount').textContent=e.group+' · '+(i+1)+' of '+VW.list.length;
  $('vwArm').hidden=!armed(e);$('vwArm').value=VW.arm;viewMsg('');VW.up=0;const late=()=>ask!==VW.ask;
  if(e.ship||e.gun){
    if(e.ship&&!SHIP_MODEL[e.ship]||e.gun&&!isKit(e.gun)&&!gunFile(e.gun)){viewWaiting(e);await new Promise(r=>setTimeout(r,200));if(late())return;await(e.ship?wantShip(e.ship):loadWeapons());if(late())return;}
    viewPut(e);if(e.ship&&!SHIP_MODEL[e.ship])viewMsg('This model could not be loaded, so this is the simple shape.',true);return;}
  const h=e.h;ensurePack(h);const c=packPick(h);
  if(c&&!c.gltf){
    viewWaiting(e);
    // skipping quickly past a row of models does not download them all
    await new Promise(r=>setTimeout(r,200));if(late())return;
    const key=h.pack+'/'+h.char,mine=!charLoads[key];if(c.missing)c.missing=false;const ld=needChar(h,true);if(ld)await ld;
    if(mine&&c.gltf&&!VW.mine.includes(c)){VW.mine.push(c);if(!VW.done)while(VW.mine.length)viewFree(VW.mine.shift());}
    if(late())return;}
  if(!c||!c.gltf){viewMoves(null);viewMsg(c&&c.own&&c.failed||'The model could not be loaded. Check your connection.',true);return;}
  const n=VW.mine.indexOf(c);if(n>=0)VW.mine.push(VW.mine.splice(n,1)[0]);
  viewPut(e);while(VW.mine.length>VIEW_KEEP)viewFree(VW.mine.shift());
}
// The loaded model a weapon is drawn with.
const gunFile=w=>WEAPON_MODEL[w==='saber'?'hilt':isPair(w)?WEAPONS[w].pair:w];
function viewWaiting(e){viewClear();viewMoves(null);const b=buildLoading({race:e.h&&RACES[e.h.race]?e.h.race:'terran'});viewStand(b);VW.box={y:.95,h:2.2,w:.9};viewMsg('Loading the model…');}
// Puts a figure on the turntable. Its animation is run from viewFrame() and not with everything else, so that it can be slowed and stopped.
function viewStand(b){VW.b=b;VW.scene.add(b.g);for(let i=mixers.length-1;i>=0;i--)if(mixers[i].g===b.g)VW.mix.push(...mixers.splice(i,1));for(const x of VW.mix)x.mixer.update(0);}
function viewPut(e){
  viewClear();viewMsg('');let b;
  if(e.ship)b={g:buildShip(0,0,e.ship)};
  else if(e.gun){const g=new THREE.Group(),t=new THREE.Group();if(!isKit(e.gun))t.rotation.x=-Math.PI/2;g.add(t);if(isPair(e.gun)){for(const x of[-1,1]){const o=new THREE.Group();o.position.x=x*.12;t.add(o);weaponMesh(o,e.gun,bas(0x4fe0ff),0);}}else weaponMesh(t,e.gun,bas(0x4fe0ff),0);g.updateMatrixWorld(true);const m=skinBox(g).getCenter(new THREE.Vector3());t.position.set(-m.x,1-m.y,-m.z);b={g};}
  else{
    const F=e.kind&&FOES[e.kind];b=buildHero(Object.assign({calm:true},e.h,F?{}:{weapon:VW.arm||'pistol',bare:!VW.arm}));if(F)b.g.scale.setScalar(F.scale);
    if(F&&F.model==='drone'){const s=glow(0x4fe0ff,1.1,.45);s.position.y=1.07;b.g.add(s);}brighten(b.g,F&&isMachine(e.kind)?'mech':e.h.race);}
  viewStand(b);b.g.rotation.y=VW.turn;
  const c=e.h&&packPick(e.h);viewMoves(c&&b.demo?c:null);viewPlay();for(const x of VW.mix)x.mixer.update(0);
  // people keep one frame, so that the tall and the short can be told apart; anything larger or smaller sets its own
  b.g.updateMatrixWorld(true);const q=c&&!c.own?new THREE.Box3().setFromObject(b.g):skinBox(b.g),big=q.max.y,wide=Math.max(q.max.x-q.min.x,q.max.z-q.min.z)/2,odd=e.gun||e.ship||e.kind&&isDrone(e.kind);
  VW.box=q.isEmpty()?{y:.95,h:2.2,w:.9}:odd?{y:(q.min.y+q.max.y)/2,h:(big-q.min.y)*1.3,w:wide*1.2}:{y:Math.max(2.1,big*1.1)/2-.08,h:Math.max(2.3,big*1.2),w:Math.max(.9,wide)};
}
// The buttons for what this model can do. Actions with several clips get a button for each.
function viewMoves(c){
  const row=$('vwMoves');row.textContent='';VW.moves=[];
  if(!c){const e=VW.list[VW.i];if(e&&VW.b&&!VW.mix.length)row.textContent='This model has no animations.';return;}
  const said=n=>{n=n.replace(/\.\d+$/,'').replace(/[_|]+/g,' ').trim().slice(0,24);return n[0].toUpperCase()+n.slice(1);};
  for(const k in VIEW_ACTS)(c.clips[k]||[]).forEach((clip,i,all)=>VW.moves.push({k,clip,name:all.length<2?VIEW_ACTS[k]:k==='wait'||k==='walk'||k==='celebrate'?said(clip.name):VIEW_ACTS[k]+' '+(i+1)}));
  // and what the story brings: its animations are built for a model when they are first played
  if(STORY&&c.skinned&&PT_MOVES.rigOf(c.gltf.scene))for(const a of(STORY.animations||[]).slice(0,120))VW.moves.push({k:'story',id:a.id,name:a.name||a.id,loop:a.loop});
  if(!VW.moves.length){row.textContent='This model has no animations.';return;}
  // the same move carries on from one model to the next, as far as the next one has it
  const id=m=>m.k+'/'+m.name;VW.now=VW.moves.find(m=>id(m)===VW.move)||VW.moves.find(m=>m.k===VW.move.split('/')[0])||VW.moves[0];
  for(const m of VW.moves){const b=document.createElement('button');b.textContent=m.name;b.setAttribute('aria-pressed',m===VW.now);m.el=b;b.onclick=()=>{VW.move=id(m);VW.now=m;for(const x of VW.moves)x.el.setAttribute('aria-pressed',x===m);
    // a move that needs another weapon puts it in their hands
    const e=VW.list[VW.i],need=!armed(e)?null:viewNeeds(m.k,VW.arm);if(need&&need!==VW.arm){VW.arm=need;$('vwArm').value=need;const x=row.scrollLeft;viewPut(e);row.scrollLeft=x;}else viewPlay();};row.append(b);}
  const on=VW.now.el;row.scrollLeft=on.offsetLeft-row.offsetLeft-(row.clientWidth-on.offsetWidth)/2;
}
function viewPlay(){
  const m=VW.now,b=VW.b;if(!b||!b.demo||!VW.moves.includes(m))return;const e=VW.list[VW.i],gun=e.h.foe?e.h.weapon:VW.arm;
  if(m.k==='story'){const len=b.move(m.id);VW.up2=0;VW.again=len&&!m.loop?len+1:0;VW.t=0;return;}
  b.demo(m.clip,m.k,m.k==='down'?'wait':VIEW_AFTER[m.k]||(gun?movesOf(gun,true)[0]:'ready_fists'));
  // one-off moves are played again after a short rest; a fall stays down a little first. once: how long the move takes, as play() in buildModel runs it
  const once=!STANCE[m.k]&&m.k!=='walk',len=once?Math.min(m.clip.duration,1.6):0;VW.up2=m.k==='down'?len+1.4:0;VW.again=once?len+(m.k==='down'?2.6:1):0;VW.t=0;
}
function fitViewer(){const r=$('vwStage').getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);VW.aspect=w/h;vCam.aspect=w/h;vCam.setViewOffset(w,h,-r.left,-r.top,innerWidth,innerHeight);}
function viewFrame(dt){
  const d=VW.pause?0:VW.slow?dt*.25:dt,b=VW.b;
  if(b){
    if(d){if(VW.spin)VW.turn=(VW.turn+d*1.6)%TAU;b.g.rotation.y=VW.turn;
      if(VW.again){VW.t+=d;if(VW.up2&&VW.t>VW.up2){VW.up2=0;b.pose('wait');}if(VW.t>VW.again)viewPlay();}
      for(const x of VW.mix){x.mixer.update(d);if(x.after)x.after(d);}
      const e=VW.list[VW.i];if(e&&e.kind&&isDrone(e.kind))b.g.position.y=.1+Math.sin(time*3)*.1;}}
  const B=VW.box,tan=Math.tan(vCam.fov*Math.PI/360),D=Math.max(B.h/2/tan,B.w/(tan*VW.aspect))*VW.zoom,y=B.y+VW.up*B.h/2;
  vCam.position.set(Math.sin(VW.yaw)*Math.cos(VW.pitch)*D,Math.max(.05,y+Math.sin(VW.pitch)*D),Math.cos(VW.yaw)*Math.cos(VW.pitch)*D);vCam.lookAt(0,y,0);
  // the lights go round with the camera, so the side you look at is always lit
  VW.sun.position.set(Math.sin(VW.yaw+.35)*8,6,Math.cos(VW.yaw+.35)*8);VW.lamp.position.set(Math.sin(VW.yaw)*5,2.4,Math.cos(VW.yaw)*5);
  renderer.render(VW.scene,vCam);
}
$('vwPrev').onclick=()=>viewStep(-1);$('vwNext').onclick=()=>viewStep(1);$('vwList').onchange=e=>viewShow(+e.target.value);$('vwClose').onclick=()=>{if(VW.done)VW.done();};
$('vwArm').onchange=e=>{VW.arm=e.target.value;const x=VW.list[VW.i];if(armed(x)&&VW.b&&VW.b.demo)viewPut(x);};
for(const[id,k]of[['vwSpin','spin'],['vwSlow','slow'],['vwPause','pause']])$(id).onclick=()=>{VW[k]=!VW[k];$(id).setAttribute('aria-pressed',VW[k]);};
// one finger turns the view; two pinch to zoom and slide up or down. With a mouse: drag, wheel, and right-drag to slide.
{const box=$('vwStage'),zoom=k=>{VW.zoom=clamp(VW.zoom*k,.2,2);},slide=y=>{VW.up=clamp(VW.up+y*2*VW.zoom/box.clientHeight,-1,1);};
  fingers(box,{on:e=>!e.target.closest('button'),turn(dx,dy,e){if(e.buttons&2)slide(dy);else{VW.yaw-=dx*.009;VW.pitch=clamp(VW.pitch+dy*.007,-.1,1.4);}},pinch(k,y){zoom(1/k);slide(y);},wheel:e=>zoom(Math.exp(e.deltaY*.001))});}
