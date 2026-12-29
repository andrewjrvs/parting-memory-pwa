// The page, small helpers, sound, and the tables of the game.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
const $=id=>document.getElementById(id);
const{el,openStore,inStore,sound,span,fingers,plainBone,restOf,curve,along}=window.PT_SHARED;
const fail=()=>{$('title').hidden=true;$('err').hidden=false;};
if(!window.PT_DATA||!window.PT_SKILLS||!window.PT_STORIES){fail();throw new Error('A file of the game is missing');}const PTS=window.PT_SKILLS,PTF=window.PT_STORIES;
if(!window.THREE){fail();throw new Error('three.js did not load');}
const canvas=$('c');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:(window.devicePixelRatio||1)<2,powerPreference:'high-performance'});}catch(e){fail();throw e;}

/* ---------- helpers ---------- */
const R=Math.random,TAU=Math.PI*2,ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>t*t*(3-2*t);
// Phones restart the graphics process now and then, and every 2D canvas comes back empty. So a texture is made from a copy of the pixels, never from the canvas:
// an empty canvas turns walls and floors black.
const PIXELS={willReadFrequently:true};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',PIXELS);draw(g,w,h);const t=new THREE.Texture(g.getImageData(0,0,w,h));t.needsUpdate=true;return t;}
function flat(g){const n=g.index?g.toNonIndexed():g;n.computeVertexNormals();return n;}
const lam=(color,o)=>new THREE.MeshLambertMaterial(Object.assign({color},o||{}));
const bas=(color,o)=>new THREE.MeshBasicMaterial(Object.assign({color},o||{}));
function store(k,v){try{if(v===undefined)return localStorage.getItem('emberkeep.'+k);localStorage.setItem('emberkeep.'+k,v);}catch(e){return null;}}
/* The tap that walked the crew into something must not also press a button of the screen that opens under the finger. Call this as a screen opens, and
   give its buttons to what comes back: a button only counts once it has been pressed after the screen has been there for a moment (ms). With calm, a tap
   that comes too early starts the moment again, for whoever is still tapping the arrow. The game's own click() always counts. */
function lateTaps(ms=350,calm=false){
  let from=performance.now();const ready=()=>performance.now()-from>ms;holdStops.forEach(f=>f());
  return(b,fn)=>{let armed=false;b.onpointerdown=()=>{armed=ready();if(!armed&&calm)from=performance.now();};
    b.onclick=e=>{if(!e.isTrusted||armed||(e.detail===0&&ready()))fn();};};
}
const tweens=[];
function tween(dur,fn){return new Promise(res=>tweens.push({t:0,dur,fn,res}));}
const wait=s=>tween(s,()=>{});

function plateTex(base,n,strip){
  const t=canvasTex(256,256,(g,w,h)=>{
    g.fillStyle='#0a0d16';g.fillRect(0,0,w,h);const s=w/n;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){const v=.8+R()*.4;g.fillStyle=`rgb(${base[0]*v|0},${base[1]*v|0},${base[2]*v|0})`;g.fillRect(c*s+2,r*s+2,s-4,s-4);
      g.fillStyle='rgba(0,0,0,.35)';for(const[a,b]of[[8,8],[s-10,8],[8,s-10],[s-10,s-10]])g.fillRect(c*s+a,r*s+b,3,3);}
    for(let i=0;i<900;i++){g.fillStyle=R()<.6?'rgba(0,0,0,.12)':'rgba(255,255,255,.05)';g.fillRect(R()*w,R()*h,2,2);}
    if(strip){g.fillStyle='#0a0d16';g.fillRect(0,h*.36,w,h*.1);g.fillStyle=strip;g.fillRect(0,h*.385,w,h*.05);}
  });t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
const glowTex=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
function glow(color,size,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op==null?1:op}));s.scale.setScalar(size);return s;}
function disc(color,r,op){const d=new THREE.Mesh(new THREE.CircleGeometry(r,20),bas(color,{map:glowTex,blending:THREE.AdditiveBlending,transparent:true,opacity:op,depthWrite:false}));d.rotation.x=-Math.PI/2;return d;}
const G={box:new THREE.BoxGeometry(1,1,1),ico:flat(new THREE.IcosahedronGeometry(1,0)),cone:flat(new THREE.ConeGeometry(1,1,6)),cyl:flat(new THREE.CylinderGeometry(1,1,1,8)),oct:flat(new THREE.OctahedronGeometry(1,0)),ball:new THREE.SphereGeometry(1,12,10),tile:new THREE.PlaneGeometry(1.84,1.84),sc:new THREE.CylinderGeometry(1,1,1,14),tap:new THREE.CylinderGeometry(1,.72,1,14),half:new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI*.55)};
function add(parent,geo,m,x,y,z,sx,sy,sz){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy==null?sx:sy,sz==null?sx:sz);parent.add(o);return o;}
const skyMat=bas(0xffffff,{side:THREE.BackSide,fog:false,depthWrite:false,map:canvasTex(8,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#01020a');gr.addColorStop(.35,'#050a1e');gr.addColorStop(.5,'#101a3a');gr.addColorStop(.55,'#0a1024');gr.addColorStop(1,'#0a1024');g.fillStyle=gr;g.fillRect(0,0,w,h);})});
const skyGeo=new THREE.SphereGeometry(400,24,16);
const starGeo=new THREE.BufferGeometry();{const n=800,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R()*TAU,e=.04+R()*1.5;p[i*3]=Math.cos(a)*Math.cos(e)*380;p[i*3+1]=Math.sin(e)*380;p[i*3+2]=Math.sin(a)*Math.cos(e)*380;}starGeo.setAttribute('position',new THREE.BufferAttribute(p,3));}
const planetTex=canvasTex(256,256,g=>{
  const ring=(front)=>{g.save();g.translate(128,128);g.rotate(-.35);g.scale(1,.3);for(let r=118;r>74;r-=4){g.strokeStyle=`rgba(${210+r%20},${190+r%16},150,${r%12<4?.25:.6})`;g.lineWidth=3.4;g.beginPath();g.arc(0,0,r,front?0:Math.PI,front?Math.PI:TAU);g.stroke();}g.restore();};
  ring(false);const gr=g.createLinearGradient(80,70,170,190);gr.addColorStop(0,'#f0dca0');gr.addColorStop(.5,'#c8a868');gr.addColorStop(1,'#4a3a28');g.fillStyle=gr;g.beginPath();g.arc(128,128,56,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(128,128,56,0,TAU);g.clip();for(let i=0;i<9;i++){g.fillStyle=`rgba(${i%2?120:255},${i%2?90:230},${i%2?50:180},.13)`;g.fillRect(60,78+i*12,140,7);}g.restore();ring(true);});
function addSky(s,bare){const sky=new THREE.Mesh(skyGeo,skyMat),stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xe8f0ff,size:1.7,sizeAttenuation:false,fog:false,transparent:true,opacity:.9,depthWrite:false}));s.add(sky);s.add(stars);
  if(bare)return{sky,stars};const p=new THREE.Sprite(new THREE.SpriteMaterial({map:planetTex,fog:false,depthWrite:false,transparent:true}));p.position.set(150,170,-260);p.scale.setScalar(230);s.add(p);return{sky,stars,planet:p};}
const deckT=plateTex([58,66,86],4),wallT=plateTex([84,96,122],2,'#4fe0ff');
const steelM=lam(0x8a96ae),darkM=lam(0x20242e),wallM=lam(0xffffff,{map:wallT}),gunM=lam(0x9aa4b8),hazM=lam(0xc8a030);

/* ---------- audio ---------- */
const{tone,noise}=sound.voice({gain:.4}),initAudio=()=>sound.wake();
const sfx={blam(){noise(.3,.5,1500);tone('sine',170,45,.25,.4);setTimeout(()=>noise(.06,.14,2600),420);setTimeout(()=>noise(.06,.18,1900),580);},step(){noise(.07,.14,700);},bump(){tone('sine',90,60,.1,.2);},swing(){tone('sawtooth',500,160,.12,.12);noise(.1,.15,3000);},shot(){tone('sawtooth',1300,240,.13,.16);},hit(){tone('square',300,140,.09,.14);noise(.08,.2,1200);},boom(){noise(.5,.6,1400);tone('sine',120,35,.4,.4);},heal(){tone('sine',520,780,.2,.2);tone('sine',780,1040,.25,.16,.1);},die(){tone('triangle',280,70,.3,.2);},pick(){tone('sine',660,660,.09,.2);tone('sine',990,990,.14,.2,.08);},fight(){tone('sawtooth',110,165,.35,.18);tone('sawtooth',165,220,.4,.14,.15);},win(){tone('triangle',262,262,.2,.2);tone('triangle',330,330,.2,.2,.14);tone('triangle',392,392,.45,.2,.28);},lose(){tone('sawtooth',196,98,.9,.25);},alarm(){for(let i=0;i<3;i++){tone('square',620,620,.18,.12,i*.4);tone('square',470,470,.18,.12,i*.4+.2);}},talk(){tone('sine',440,520,.12,.12);}};

/* ---------- data ---------- */
const STATS=['mig','aim','agi','vig','wit'],STATN={mig:'Might',aim:'Aim',agi:'Agility',vig:'Vigor',wit:'Wits'};
const RACES={
  mercurian:{label:'Mercurian',planet:'Mercury',mod:{agi:2,wit:1,vig:-1},move:1,trait:'Sunrunner: one extra move each turn.',skin:0xc98a4a,css:'#e0a060'},
  venusian:{label:'Venusian',planet:'Venus',mod:{vig:2,mig:1,agi:-1},armor:1,trait:'Acid-proof hide: 1 extra armor.',skin:0x6fbf6a,css:'#c8c890'},
  terran:{label:'Terran',planet:'Earth',mod:{mig:1,aim:1,agi:1,vig:1,wit:1},trait:'Adaptable: a little better at everything, with 15 extra skill points.',skin:0xe0b090,css:'#e8c4a4'},
  martian:{label:'Martian',planet:'Mars',mod:{aim:2,agi:1,mig:-1},crit:.1,trait:'Dust-eye: lands critical hits more often.',skin:0xc8553a,css:'#e0664a'},
  jovian:{label:'Jovian',planet:'Jupiter',mod:{mig:3,vig:1,agi:-2},melee:2,bulk:1.25,trait:'Heavy-worlder: short, broad and strong. Sabers and fists hit much harder.',skin:0xc8703a,css:'#e0905a'},
  saturnian:{label:'Saturnian',planet:'Saturn',mod:{wit:2,aim:1,mig:-1},boom:2,heal:5,trait:'Ring-tech: stronger grenades, potions and medkits.',skin:0xe8d070,css:'#f0dc80'},
  uranian:{label:'Uranian',planet:'Uranus',mod:{aim:1,agi:1,wit:1,vig:-1},range:1,trait:'Far-sight: guns reach 1 tile further.',skin:0x7fd8d8,css:'#8fe8e8'},
  neptunian:{label:'Neptunian',planet:'Neptune',mod:{vig:2,mig:1,wit:-1},hp:6,trait:'Deep-born: 6 extra health.',skin:0x4a6fe0,css:'#6a8ff0'},
  holo:{label:'Holo',planet:'',mod:{wit:3,aim:1,vig:-2},armor:1,init:2,trait:'Hard light: 1 extra armor. Fights by itself, following your program.',skin:0x4fe0ff,css:'#4fe0ff'}
};
const LOOKS=[{suit:0x3a6fd0,acc:0x4fe0ff,hair:0x2a1a10,css:'#3a6fd0'},{suit:0xb8442a,acc:0xffc04a,hair:0xd8c8a8,css:'#b8442a'},{suit:0x3f8a5a,acc:0xc8ff6a,hair:0x101018,css:'#3f8a5a'},{suit:0x6a4fb0,acc:0xff7ad0,hair:0xc83a2a,css:'#6a4fb0'}];
// blade: a handle held across the palm. pair: one in each hand, drawn from this weapon model. hits: blows or shots in one attack, each rolled on its own.
// heals: used on a hurt friend on the next tile instead of an enemy. dmg is then the health it gives back, before the bonuses in derive().
// kin: skills for that weapon count for this one too. crit is added to the wielder's own chance. moves: the clips in FIGHT it is held and used with.
const WEAPONS={
  pistol:{name:'Blaster pistol',rng:4,dmg:[5,8],stat:'aim',note:'range 4'},
  rifle:{name:'Pulse rifle',rng:7,dmg:[6,10],stat:'aim',moves:['ready_rifle','attack_rifle'],note:'range 7'},
  machinegun:{name:'Machine gun',rng:5,dmg:[2,5],stat:'aim',hits:3,kin:'rifle',moves:['ready_rifle','attack_burst'],note:'range 5, a burst of three shots'},
  // near: extra damage to someone on the next tile. pellets: how many balls of light one shot is drawn with
  shotgun:{name:'Shotgun',rng:3,dmg:[7,11],stat:'aim',near:5,pellets:7,kin:'rifle',moves:['ready_rifle','attack_pump'],note:'range 3, hits much harder up close'},
  launcher:{name:'Grenade launcher',rng:6,dmg:[5,8],stat:'wit',aoe:true,cd:2,moves:['ready_rifle','attack_rifle'],note:'range 6, blast, fires every other turn'},
  saber:{name:'Arc saber',rng:1,dmg:[9,13],stat:'mig',blade:true,note:'melee, heavy damage'},
  sword:{name:'Longsword',rng:1,dmg:[8,12],stat:'mig',blade:true,kin:'saber',crit:.15,moves:['ready_swing','attack_slash'],note:'melee, lands critical hits more often'},
  pistols:{name:'Twin pistols',rng:3,dmg:[4,7],stat:'aim',pair:'pistol',hits:2,kin:'pistol',moves:['ready_pistols','attack_pistols'],note:'range 3, two shots each turn'},
  knives:{name:'Twin knives',rng:1,dmg:[5,8],stat:'mig',blade:true,pair:'knife',hits:2,kin:'saber',moves:['ready_knives','attack_knives'],note:'melee, two cuts each turn'},
  // worn on both fists, which do the fighting (see brass() in game/crew.js): it has the reach and the moves of a punch
  knuckles:{name:'Brass knuckles',rng:1,dmg:[7,10],stat:'mig',pair:'knuckle',kin:'fists',moves:['ready_fists','attack_punch'],note:'melee, every punch does 3 more damage, even with another weapon in hand'},
  // rad: blast radius in tiles (1 covers 3 by 3, 2 covers 5 by 5). shoulder: carried on the shoulder, not in the hand.
  plasma:{name:'Plasma launcher',rng:6,dmg:[11,15],stat:'wit',aoe:true,rad:2,cd:3,shoulder:true,color:0xb070ff,note:'range 6, wide heavy blast, fires every third turn'},
  medkit:{name:'Medkit',rng:1,dmg:[8,12],stat:'wit',heals:true,moves:['ready_medkit','use_medkit'],note:'heals a crew member on the next tile'}
};
const ARMORS={
  suit:{name:'Space suit',armor:1,note:'armor 1'},
  weave:{name:'Scout weave',armor:1,move:1,note:'armor 1, +1 move'},
  harness:{name:'Deflector harness',armor:2,deflect:.25,note:'armor 2, turns aside 1 shot in 4'},
  heavy:{name:'Heavy battle armor',armor:4,move:-1,note:'armor 4, 1 less move'}
};
// The clips a weapon is held and used with, and the weapon whose skills it goes by.
const movesOf=(w,far)=>{const W=WEAPONS[w];return W&&W.moves||((W?!W.blade:far)?['ready_gun','attack_shoot']:['ready_swing','attack_swing']);};
const kinOf=w=>WEAPONS[w]&&WEAPONS[w].kin||w,isBlade=w=>!!(WEAPONS[w]&&WEAPONS[w].blade),isPair=w=>!!(WEAPONS[w]&&WEAPONS[w].pair),isKit=w=>!!(WEAPONS[w]&&WEAPONS[w].heals);
const itemName=id=>(WEAPONS[id]||ARMORS[id]).name;
const FOES={
  drone:{name:'Security drone',model:'drone',hp:8,mov:5,rng:1,dmg:[2,4],armor:0,spd:7,xp:5,scale:1,h:2.15,cost:1,char:'drone'},
  sentry:{name:'Sentry drone',model:'drone',hp:6,mov:4,rng:4,dmg:[2,5],armor:0,spd:6,xp:8,scale:1,h:2.15,cost:2,char:'sentry'},
  shock:{name:'Shock drone',model:'drone',hp:14,mov:4,rng:1,dmg:[3,6],armor:1,spd:4,xp:10,scale:1,h:2.15,cost:2,char:'shock'},
  trooper:{name:'Army trooper',model:'soldier',hp:12,mov:3,rng:4,dmg:[3,6],armor:0,spd:4,xp:10,scale:1.2,h:1.75,cost:2},
  marksman:{name:'Army marksman',model:'soldier',hp:9,mov:3,rng:7,dmg:[5,8],armor:0,spd:5,xp:12,scale:1.2,h:1.75,cost:2},
  enforcer:{name:'Army enforcer',model:'soldier',hp:22,mov:3,rng:1,dmg:[6,9],armor:1,spd:3,xp:18,scale:1.4,h:1.8,cost:3},
  // bare: fights with fists. look: the crew model it is drawn as, unless the story's foeLooks says otherwise.
  brawler:{name:'Brawler',model:'soldier',hp:18,mov:4,rng:1,dmg:[4,7],armor:0,spd:6,xp:12,scale:1.2,h:1.75,cost:2,bare:true,look:{race:'terran',gender:'m',figure:1}},
  loader:{name:'Loader mech',model:'mech',hp:32,mov:2,rng:1,dmg:[6,10],armor:2,spd:1,xp:20,scale:.66,h:3.4,cost:3,char:'loader'},
  breaker:{name:'Breaker mech',model:'mech',hp:36,mov:2,rng:1,dmg:[8,12],armor:1,pierce:2,spd:1,xp:26,scale:.68,h:3.4,cost:4,char:'breaker'},
  welder:{name:'Welder mech',model:'mech',hp:22,mov:3,rng:2,dmg:[5,9],armor:1,spd:3,xp:18,scale:.7,h:3.4,cost:3,char:'welder'},
  // animals: they bite, claw and gore up close, cannot be talked down, and are not machines
  dog:{name:'Wild dog',model:'beast',hp:11,mov:6,rng:1,dmg:[3,6],armor:0,spd:8,xp:9,scale:1,h:1.45,cost:2,char:'dog'},
  mole:{name:'Giant mole',model:'beast',hp:28,mov:2,rng:1,dmg:[6,10],armor:2,spd:1,xp:18,scale:1,h:1.5,cost:3,char:'mole'},
  rabbit:{name:'Horned rabbit',model:'beast',hp:6,mov:5,rng:1,dmg:[2,5],crit:.15,armor:0,spd:9,xp:6,scale:1,h:1.35,cost:1,char:'rabbit'},
  // one captain for each origin; captain, without an origin, is the Saturnian who leads the Army at Port Titan
  captain:{name:'Saturnian captain',model:'soldier',hp:54,mov:3,rng:5,dmg:[7,10],armor:2,spd:5,xp:50,scale:1.35,h:1.8,cost:9,captain:'saturnian',char:'captain-saturnian'},
  'captain-mercurian':{name:'Mercurian captain',model:'soldier',hp:44,mov:5,rng:4,dmg:[6,9],armor:1,spd:8,xp:50,scale:1.35,h:1.8,cost:9,captain:'mercurian',char:'captain-mercurian'},
  'captain-venusian':{name:'Venusian captain',model:'soldier',hp:62,mov:3,rng:4,dmg:[6,9],armor:3,spd:4,xp:50,scale:1.35,h:1.8,cost:9,captain:'venusian',char:'captain-venusian'},
  'captain-terran':{name:'Terran captain',model:'soldier',hp:54,mov:3,rng:5,dmg:[7,10],armor:2,spd:5,xp:50,scale:1.35,h:1.8,cost:9,captain:'terran',char:'captain-terran'},
  'captain-martian':{name:'Martian captain',model:'soldier',hp:48,mov:3,rng:5,dmg:[6,9],armor:1,crit:.2,spd:6,xp:50,scale:1.35,h:1.8,cost:9,captain:'martian',char:'captain-martian'},
  'captain-jovian':{name:'Jovian captain',model:'soldier',hp:60,mov:3,rng:1,dmg:[10,14],armor:3,spd:3,xp:50,scale:1.35,h:1.55,cost:9,captain:'jovian',char:'captain-jovian'},
  'captain-uranian':{name:'Uranian captain',model:'soldier',hp:42,mov:3,rng:8,dmg:[7,10],armor:1,spd:5,xp:50,scale:1.35,h:1.95,cost:9,captain:'uranian',char:'captain-uranian'},
  'captain-neptunian':{name:'Neptunian captain',model:'soldier',hp:72,mov:3,rng:4,dmg:[6,9],armor:2,spd:4,xp:50,scale:1.35,h:1.85,cost:9,captain:'neptunian',char:'captain-neptunian'},
  'captain-holo':{name:'Holo captain',model:'soldier',hp:50,mov:4,rng:5,dmg:[7,10],armor:2,spd:6,xp:50,scale:1.35,h:1.8,cost:9,captain:'holo',race:'holo',char:'captain-holo'}
};
const DEFAULT_CODE=`// Your Holo runs turn() on each of its turns in battle.
//
// me, and everyone in allies and foes, looks like:
//   {name, x, z, hp, maxHp, range, move, armor}
// me also has weapon (in hand) and weapons (both carried),
// for example ['pistol', 'saber']. The others are 'sword', 'pistols',
// 'knives', 'knuckles', 'rifle', 'machinegun', 'shotgun', 'launcher', 'plasma' and 'medkit'.
// state: {potions, grenades, round, grenadeRange,
//         weaponReady, kickReady, walls: [{x, z}], size: 32}
// Helpers: dist(a, b), nearest(list, from), weakest(list)
//
// Return one of:
//   {do: 'attack', target: foe}   walk into range, then fire
//   {do: 'attack', target: foe, weapon: 'saber'}  pick a weapon
//   {do: 'attack', target: foe, weapon: 'kick'}   walk up and kick,
//                                 or 'punch'. A kick needs a turn to recover
//   {do: 'grenade', target: foe}  throw a grenade at that tile
//   {do: 'potion'}                drink a potion
//   {do: 'heal', target: ally}    walk up and use a medkit, if carried
//   {do: 'move', x: 3, z: 5}      walk toward a tile
//   {do: 'wait'}
// Add say: 'text' to make your Holo speak.

function turn(me, allies, foes, state) {
  if (me.hp < me.maxHp * 0.4 && state.potions > 0) {
    return {do: 'potion', say: 'Patching.'};
  }
  const hurt = weakest(allies.filter(a =>
    a.hp < a.maxHp * 0.5 && dist(me, a) <= me.move + 1));
  if (hurt && me.weapons.includes('medkit')) {
    return {do: 'heal', target: hurt, say: 'Hold still.'};
  }
  const cluster = foes.find(f =>
    foes.filter(g => dist(f, g) <= 1).length >= 3);
  if (cluster && state.grenades > 0 &&
      dist(me, cluster) <= state.grenadeRange) {
    return {do: 'grenade', target: cluster, say: 'Fire in the hole.'};
  }
  return {do: 'attack', target: weakest(foes)};
}
`;
