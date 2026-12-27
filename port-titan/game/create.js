// Making a crew.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- crew creation ---------- */
const stage=new THREE.Scene();addSky(stage);stage.add(new THREE.HemisphereLight(0xa8c0f0,0x20222e,1));{const l=new THREE.DirectionalLight(0xfff0d8,.8);l.position.set(3,6,8);stage.add(l);}
// A light in front of the crew, on only while they stand on deck. It fades out before it reaches the ship.
const crewL=new THREE.PointLight(0xfff4e6,0,10,1.2);crewL.position.set(0,2.4,5);stage.add(crewL);
// The rigged models' textures come out much darker than the built-in figures. Lift their shadows and midtones here and in battle; whites stay as they are.
const CREW_LIFT=2,HOLO_LIFT=1.35,MECH_LIFT=1.3; // bright paint on the mechs washes out at the crew's lift
const liftOf=race=>race==='holo'?HOLO_LIFT:race==='mech'?MECH_LIFT:CREW_LIFT;
function brighten(g,race){const lift=liftOf(race);g.traverse(o=>{if(!o.isMesh)return;for(const m of[].concat(o.material)){if(!m.isMeshStandardMaterial||m.userData.lift)continue;m.userData.lift=true;
  const base=m.onBeforeCompile,key=m.customProgramCacheKey();m.customProgramCacheKey=()=>key+'lift';
  m.onBeforeCompile=s=>{base(s);s.uniforms.crewLift={value:1/lift};s.fragmentShader='uniform float crewLift;\n'+s.fragmentShader.replace('#include <encodings_fragment>','#include <encodings_fragment>\ngl_FragColor.rgb=pow(clamp(gl_FragColor.rgb,0.,1.),vec3(crewLift));');};m.needsUpdate=true;}});}
// The hair, shirt, pants and shoe colors of a figure (outfit.js). Some looks have a coat over the legs or overalls up the chest, which are told apart by color as well.
const dressUp=(g,h)=>PT_OUTFIT.dress(g,{lift:liftOf(h.race),solid:h.race==='holo'&&!h.custom,look:h.custom?'':h.race+'-'+h.gender+h.look,wear:h.custom||h.race==='holo'?'':h.look===2?'coat':h.look===14?'tied':h.look===7&&h.gender!=='m'?'gown':h.look===6||h.look===7?'court':h.race==='martian'&&h.look===1?'bib':''});
{const t=deckT.clone();t.needsUpdate=true;t.repeat.set(6,6);const f=new THREE.Mesh(new THREE.CircleGeometry(9,32),lam(0xffffff,{map:t}));f.rotation.x=-Math.PI/2;stage.add(f);const s=buildShip();s.position.set(0,0,-6);s.scale.setScalar(1.3);stage.add(s);}
const sCam=new THREE.PerspectiveCamera(32,1,.2,900),sRing=ring.clone();sRing.material=ring.material.clone();sRing.visible=false;stage.add(sRing);
let poseCur=null;
const roll=()=>{const o={};for(const s of STATS){const d=[ri(1,6),ri(1,6),ri(1,6),ri(1,6)].sort((a,b)=>a-b);o[s]=d[1]+d[2]+d[3];}return o;};
const CREW_NAMES={mercurian:['Solenne','Cass','Ember','Tarn','Ilex','Sorrel'],venusian:['Verda','Moss','Oriel','Thorne','Sable','Fen'],terran:['Harper','Rowan','Juno','Marlowe','Quill','Wells'],martian:['Rusk','Ochre','Vesta','Dara','Flint','Sienna'],jovian:['Brakka','Gorm','Hilda','Oskar','Tung','Magda'],saturnian:['Sio','Halo','Cassin','Mimas','Rhea','Janus'],uranian:['Ariel','Puck','Oberon','Mira','Titania','Belin'],neptunian:['Triton','Naia','Thal','Coral','Maren','Nereus'],holo:['ECHO','VECTOR','PIXEL','LUMEN','CIPHER','GLYPH']};
// A new crew member as the crew screen holds them: base is the five rolls before the origin's bonuses.
const newMember=o=>Object.assign({base:roll()},o,PTS.fresh(o.race,1));
// The crew for trying out a floor from the editor.
const testCrew=()=>[{name:'Harper',race:'terran',gender:'f',look:0,cap:true},{name:'Brakka',race:'jovian',gender:'m',look:1},{name:'Sio',race:'saturnian',gender:'f',look:2},{name:'ECHO',race:'holo',gender:'m',look:3}].map(newMember);
// What a member of a new crew takes into the story.
const crewOf=list=>list.map((d,i)=>{const st=finalStats(d.base,d.race);return{name:(d.name||'').trim()||'Crew '+(i+1),race:d.race,gender:d.gender,look:d.look,cap:d.cap,...PT_OUTFIT.colors(d),st,weapons:['pistol',null],wi:0,weapon:'pistol',gear:'suit',sk:d.sk,pts:d.pts,mx:baseMax(st,d.race),code:d.race==='holo'?(d.code||holoCode):undefined,custom:ownModel(d)?d.custom:undefined};});
/* A new crew starts with its captain. Each person is made in five steps, and then the crew stands on deck, where more can join up to the story's limit
   (PT_STORIES.crewMax). The page is drawn again from C after every tap (draw()), and ACT holds what each button does (data-a, with data-v). */
const CREATE=(()=>{
const STEPS=['Origin','Look','Stats','Skills','Name'],STATD={mig:'blades and fists',aim:'guns',agi:'moves and turn order',vig:'health',wit:'grenades and potions'};
const DYES=[['#e8e8ea','White'],['#24262c','Black'],['#7d8590','Gray'],['#b3262a','Red'],['#dd7a24','Orange'],['#e0c040','Yellow'],['#2f8a48','Green'],['#1f9aa0','Teal'],['#2d5fc4','Blue'],['#6b3fa8','Purple'],['#c98a5a','Tan'],['#6a4228','Brown']],
  HAIRS=[['#17151a','Black'],['#3b2618','Dark brown'],['#6b4427','Brown'],['#8a3820','Auburn'],['#c4602a','Ginger'],['#d9b36a','Blond'],['#efe3c4','Platinum'],['#8c9096','Gray'],['#f0f0f2','White'],['#c22a34','Red'],['#e066a8','Pink'],['#7a45b8','Purple'],['#2f62c8','Blue'],['#1f9aa0','Teal'],['#3a9a48','Green']];
// What can be colored: name, what it is called when a look has none, and the colors on offer.
const PARTS={hair:['Hair','no hair that shows',HAIRS],shirt:['Shirt','no shirt of its own',DYES],pants:['Pants','no pants of their own',DYES],shoes:['Shoes','no shoes',DYES]};
// name, action, weapon in hand, and whether it is played over and over
const POSES=[['Stand','wait',''],['Walk','walk',''],['Run','run',''],['Aim','ready_gun','pistol'],['Shoot','attack_shoot','pistol',1],['Rifle','ready_gun','rifle'],['Sword','ready_swing','sword'],['Strike','attack_swing','sword',1],['Punch','attack_punch','',1],['Kick','attack_kick','',1],['Throw','attack_throw','pistol',1],['Take a hit','hit','',1],['Fall','down',''],['Celebrate','celebrate','']];
// d is the person being made, at their place in the crew or -1 for a new one. seen is the furthest step reached.
const C={view:'make',crew:[],d:null,at:-1,step:0,seen:0,swap:'',sel:0};
// more holds the skills whose full description is open
const more=new Set();let group='combat',note='',ownNote='',sure='',pose=POSES[0],full=false,held=false,dyes=null,part='hair';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),max=()=>PT_STORIES.crewMax(pending),isCap=()=>C.at<0?!C.crew.length:C.at===0,cap=()=>PTS.RULES.cap;
const newName=race=>{const used=C.crew.map(c=>c.name).concat(C.d?C.d.name:[]),l=CREW_NAMES[race].filter(n=>!used.includes(n));return pick1(l.length?l:CREW_NAMES[race]);};
// Opens the steps, empty for a new person or filled in for the one at this place.
function start(at){
  C.view='make';C.at=at;C.swap=note=ownNote=sure='';full=false;pose=POSES[0];more.clear();VIEW.reset();
  if(at>=0){C.d=JSON.parse(JSON.stringify(C.crew[at]));C.step=C.seen=4;return;}
  C.step=C.seen=0;C.d=null;const race='terran';C.d=newMember({name:newName(race),race,gender:pick1(['f','m']),look:ri(0,3),cap:isCap()});
}
/* the parts of a page */
const B=(a,v,html,o={})=>'<button data-a="'+a+'" data-v="'+esc(v)+'"'+(o.c?' class="'+o.c+'"':'')+(o.on!=null?' aria-pressed="'+!!o.on+'"':'')+(o.off?' disabled':'')+(o.x||'')+'>'+html+'</button>';
const foot=(...b)=>'<div class="foot">'+b.join('')+'</div>';
const face=(a,v,h,label,on)=>B(a,v,'<span style="--k:'+RACES[h.race].css+'"><img alt="" loading="lazy" src="packs/people/'+h.race+'-'+h.gender+h.look+'.webp"></span>'+label,{c:'face'+(h.race==='jovian'?' short':''),on});
const stats=h=>finalStats(h.base,h.race),vital=h=>{const st=stats(h);return'Health '+(baseMax(st,h.race)+tot(h,'hp'))+', moves '+(baseMove(st,h.race)+tot(h,'move'));};
const summary=h=>{const st=stats(h),l=SK.list.filter(k=>PTS.val(h,k.id)>0).sort((a,b)=>PTS.val(h,b.id)-PTS.val(h,a.id));
  return'<div class="stats">'+STATS.map(s=>'<div><b>'+st[s]+'</b><small>'+STATN[s]+'</small></div>').join('')+'</div><p>'+vital(h)+'</p><p><small>'+l.map(k=>esc(k.name)+' '+PTS.val(h,k.id)).join(', ')+(h.pts?'. '+h.pts+' points left':'')+'</small></p>';};
const holo=h=>h.race==='holo'?'<div class="lines"><p>A Holo takes its own turns in battle by running a JavaScript program that you write. Each Holo carries its own, and it starts with a working one.</p><div class="row">'+B('code','','Edit Holo program')+'</div></div>':'';
/* the five steps */
function origin(h){
  const T=RACES[h.race],mods=STATS.filter(s=>T.mod[s]).map(s=>(T.mod[s]>0?'+':'−')+Math.abs(T.mod[s])+' '+STATN[s]).join(', '),gifts=Object.entries(PTS.giftsOf(h.race)).map(([k,v])=>SK.by.get(k).name+' '+v).join(', ');
  return'<p>'+(T.planet?'From '+T.planet+'. ':'Not from any planet. ')+T.trait+'</p><p>'+mods+'<br><small>Starts with '+gifts+'</small></p><div class="faces">'+Object.keys(RACES).map(r=>face('race',r,{race:r,gender:h.gender,look:h.look},RACES[r].label,h.race===r)).join('')+'</div>';
}
// One color picker with a tab for each part. dyes tells which parts the figure in view has: null while it loads, false for a model whose parts can't be told apart.
function dye(h){
  const k=part,[n,none,list]=PARTS[k],c=h[k]||'',own=c&&!list.some(x=>x[0]===c),off=dyes===false||!!dyes&&!dyes[k];
  return'<div class="dye'+(off?' off':'')+'"><h3>Colors</h3><div class="parts">'+Object.entries(PARTS).map(([p,[l]])=>B('part',p,'<i'+(h[p]?' style="--c:'+h[p]+'"':'')+'></i>'+l,{on:p===k})).join('')+'</div>'+
    B('dye',k+'|','Original',{on:!c,off})+list.map(([v,l])=>B('dye',k+'|'+v,'',{c:'sw',on:c===v,off,x:' style="--c:'+v+'" aria-label="'+n+', '+l.toLowerCase()+'"'})).join('')+
    '<label'+(own?' class="on" style="--c:'+c+'"':'')+' title="Any color"><input type="color" data-dye="'+k+'" aria-label="'+n+', any color" value="'+(c||'#4488cc')+'"'+(off?' disabled':'')+'></label></div>'+
    (off?'<p><small>'+(dyes===false?'The parts of this model can\'t be told apart, so it keeps its own colors.':'This look has '+none+'.')+'</small></p>':'');
}
function look(h){
  return'<div class="faces ten">'+['f','m'].map(g=>CREW_LOOKS.map(([i,n])=>face('look',g+i,{race:h.race,gender:g,look:i},n+'<br><small>'+(g==='f'?'Female':'Male')+'</small>',!h.custom&&h.gender===g&&h.look===i)).join('')).join('')+'</div>'+
    dye(h)+
    '<div class="lines"><h3>Your own model</h3>'+(OWN.list.length?'<div class="row">'+OWN.list.map(m=>B('own',m.id,esc(m.name),{on:h.custom===m.id})).join('')+'</div>':'')+
    '<div class="row">'+B('upload','','Upload .glb')+(h.custom?B('ownOff','','Use a game look')+B('ownDel','',sure?'Really delete?':'Delete'):'')+'</div><p role="status"><small>'+esc(ownNote||'It keeps the stats of the origin you picked. A model with a standard human skeleton can use every pose.')+'</small></p></div>';
}
function rolls(h){
  const st=stats(h);return'<p>You rolled these numbers. Tap two stats to swap them.</p><div class="stats">'+STATS.map(k=>B('swap',k,'<b>'+st[k]+'</b><small>'+STATN[k]+'</small>',{on:C.swap===k})).join('')+'</div><div class="row"><span class="grow">'+vital(h)+'</span>'+B('roll','','Roll again')+
    '</div><p><small>'+STATS.map(k=>STATN[k]+': '+STATD[k]).join('. ')+'. '+RACES[h.race].label+' bonuses are included.</small></p>';
}
const skillText=(h,k,v,miss)=>'<div class="about"><p>'+esc(k.effect)+'</p><p>'+PTS.titleOf(v)+'. Goes with '+esc(k.stat)+'.'+(PTS.giftsOf(h.race)[k.id]?' A '+RACES[h.race].label+' gift: it gains '+PTS.GAIN+' for every point.':'')+'</p>'+
  (k.needs.length&&!miss.length?'<p>Opened by '+esc(PTS.needText(SK,k.needs))+'.</p>':'')+(k.perk?'<p>At 100: '+esc(PTS.PERKS[k.perk])+'</p>':'')+'</div>';
function skills(h){
  if(!SK.groups.some(g=>g.id===group))group='combat';const g=SK.groups.find(x=>x.id===group),floor=PTS.giftsOf(h.race);
  return'<div class="row"><b class="grow gold">'+h.pts+' skill points left</b>'+B('auto','','Pick for me')+'</div><div class="scrollx" id="mkGroups">'+SK.groups.map(x=>B('group',x.id,esc(x.name),{on:group===x.id})).join('')+'</div>'+(note?'<p role="status" class="gold">'+esc(note)+'</p>':'')+(g.story?'<p>This story adds this tree. '+esc(g.blurb||'')+'</p>':'')+'<div>'+
    nestSkills(group).map(([k,deep])=>{const up=PTS.raise(SK,h,k,5,cap()),dn=PTS.lower(SK,h,k,5,floor),miss=PTS.missing(h,k),name=esc(k.name),on=more.has(k.id),v=PTS.val(h,k.id),needs=miss.length?'<small class="gold">Needs '+esc(PTS.needText(SK,miss))+'</small>':'';
      return'<div class="msk'+(deep?' kid" style="--d:'+Math.min(deep,3):'')+'">'+B('more',k.id,'<strong>'+name+(h.cap&&k.id==='leadership'?' <small class="gold">captain +'+PTS.LEAD+'</small>':'')+'</strong>'+needs+(on?'':'<small class="cut">'+esc(k.effect)+'</small>')+'<small class="open">'+(on?'Show less':'Full description')+'</small>',{c:'t',x:' aria-expanded="'+on+'"'})+
        B('dn',k.id,'−',{x:' aria-label="Lower '+name+'"'+(dn.why?' aria-disabled="true"':'')})+'<b>'+v+'</b>'+B('up',k.id,'+',{x:' aria-label="Raise '+name+'"'+(up.why?' aria-disabled="true"':'')})+(on?skillText(h,k,v,miss):'')+'</div>';}).join('')+'</div>';
}
const named=h=>'<div class="row"><input type="text" class="grow" id="mkName" aria-label="Name" maxlength="12" autocomplete="off" value="'+esc(h.name)+'">'+B('dice','','Another name')+'</div>'+summary(h)+holo(h);
const PAGES=[origin,look,rolls,skills,named];
function makePage(){
  const h=C.d,s=C.step,title=C.at>=0?'Change '+esc(C.crew[C.at].name):isCap()?'Create your captain':'Add crew member '+(C.crew.length+1)+' of '+max();
  return'<section class="scene"><div class="slot" aria-hidden="true"></div><div class="cap"><h1>'+title+'</h1>'+(h.cap?'<small class="gold">The captain gets +'+PTS.LEAD+' Leadership</small>':'')+'</div><div class="tools">'+(C.crew.length?B('deck','','Back to crew'):'')+B('full','','View in 3D')+'</div></section>'+
    '<section class="body"><div class="steps">'+STEPS.map((n,i)=>B('step',i,n,{c:i<=C.seen&&i!==s?'done':'',off:i>C.seen,x:i===s?' aria-current="step"':''})).join('')+'</div>'+PAGES[s](h)+'</section>'+
    foot(s?B('step',s-1,'Back'):C.crew.length?'':B('leave','','Back'),s<4?B('step',s+1,'Next: '+STEPS[s+1].toLowerCase(),{c:'go'}):B('join','',C.at>=0?'Save changes':isCap()?'Make captain':'Add to crew',{c:'go'}));
}
function deckPage(){
  const n=C.crew.length,m=max(),c=C.crew[C.sel],over=n>m;
  return'<section class="scene"><div class="cap"><h1>Your crew</h1><small'+(over?' class="gold"':'')+'>'+(over?'This story takes a crew of '+m+' at most. Remove '+(n-m)+' to start.':n+' of '+m+(n<m?'. Add more, or go as you are.':'. The crew is full.'))+'</small></div><div class="rank">'+
    Array.from({length:Math.max(n,m)},(_,i)=>{const h=C.crew[i];return h?B('sel',i,'<span class="tag" style="--k:'+RACES[h.race].css+'">'+esc(h.name)+'<small>'+(h.cap?'Captain':RACES[h.race].label)+'</small></span>',{on:h===c}):B('add','','<span class="plus">+</span><span class="tag" style="--k:var(--cyan)">Add</span>',{x:' aria-label="Add a crew member"'});}).join('')+
    '</div></section><section class="body"><div class="row"><h2 class="grow">'+esc(c.name)+'</h2>'+B('edit','','Change')+(c.cap?'':B('drop','','Remove'))+'</div>'+(c.cap?'<p class="gold">Captain: +'+PTS.LEAD+' Leadership</p>':'')+summary(c)+holo(c)+
    '<p><small>Everyone starts with a blaster pistol, a space suit and one potion.</small></p><label class="keep"><input type="checkbox" id="keepTeam"'+(C.keep===false?'':' checked')+'> Save this crew for later stories</label><div class="row">'+B('leave','','Back')+B('reset','',sure?'Really start over?':'Start over')+'</div></section>'+foot(n<m?B('add','','Add crew'):'',B('go','','Step off the ship',{c:'go',off:over}));
}
const fullPage=()=>'<section class="scene"><div class="slot" aria-hidden="true"></div><div class="cap"><h2>'+esc(C.d.name)+'</h2><small>Drag to turn. Pinch or scroll to zoom.</small></div>'+B('full','','Done',{c:'out'})+'</section><footer><div class="poses">'+POSES.map((p,i)=>B('pose',i,p[0],{on:pose===p})).join('')+B('hold','',held?'Move again':'Freeze',{on:held})+'</div></footer>';
let shown='';
function draw(){
  if(state!=='create')return;const V=$('mkView'),F=$('mkFull'),f=document.activeElement,fk=f&&f.dataset&&f.dataset.a&&$('create').contains(f)?f.dataset.a+'|'+f.dataset.v:'',gx=$('mkGroups')?$('mkGroups').scrollLeft:0;
  const deck=C.view==='deck',page=C.view+C.step+C.at,old=V.querySelector('.body'),top=old&&page===shown?old.scrollTop:0;shown=page;if(deck)full=false;
  V.className=deck?'deck':'';V.innerHTML=full?'':deck?deckPage():makePage();F.hidden=!full;F.innerHTML=full?fullPage():'';
  if(!full)V.querySelector('.body').scrollTop=top;if($('mkGroups'))$('mkGroups').scrollLeft=gx;
  BACK.sync();VIEW.show();if(fk){const b=[...$('create').querySelectorAll('[data-a]')].find(x=>x.dataset.a+'|'+x.dataset.v===fk);if(b)b.focus({preventScroll:true});}
}
/* the figures, in two places: one person before their planet while they are made, and the whole crew in front of the ship */
const VIEW=(()=>{
  let room=null,sun=null,lamp=null,planet=null,planetG=null,fig=null,key='',ask=0,yaw=-.3,tilt=0,zoom=1,again=0,row=[],rowKey='';const cam=new THREE.PerspectiveCamera(17,1,.1,900),dCam=new THREE.PerspectiveCamera(24,1,.2,900),recent=[];
  function build(){
    room=new THREE.Scene();addSky(room,true);room.add(new THREE.HemisphereLight(0xa8c0f0,0x20222e,1));sun=new THREE.DirectionalLight(0xfff0d8,.8);sun.position.set(3,6,8);room.add(sun);lamp=new THREE.PointLight(0xfff4e6,.8,10,1.2);lamp.position.set(0,2.4,5);room.add(lamp);
    const t=deckT.clone();t.needsUpdate=true;t.repeat.set(6,6);const f=new THREE.Mesh(new THREE.CircleGeometry(9,48),lam(0xffffff,{map:t}));f.rotation.x=-Math.PI/2;room.add(f);
    // it hangs in front of the camera, so it stays behind the figure from every side
    planet=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:canvasTex(256,256,g=>{planetG=g;}),transparent:true,depthWrite:false,fog:false}));planet.material.map.encoding=THREE.sRGBEncoding;cam.add(planet);room.add(cam);
  }
  function paint(race){
    if(planet.userData.race===race)return;planet.userData.race=race;const T=planet.material.map,g=planetG,k=new THREE.Color(RACES[race].css),mix=(to,n)=>'#'+k.clone().lerp(new THREE.Color(to),n).getHexString();g.clearRect(0,0,256,256);
    if(race==='holo'){g.strokeStyle='rgba(79,224,255,.3)';for(let i=8;i<256;i+=20){g.strokeRect(i,0,0,256);g.strokeRect(0,i,256,0);}}
    else{const r=g.createRadialGradient(78,68,4,110,110,170);r.addColorStop(0,mix(0xffffff,.22));r.addColorStop(.42,mix(0x000000,.38));r.addColorStop(.85,mix(0x04060e,.84));g.fillStyle=r;g.beginPath();g.arc(128,128,126,0,TAU);g.fill();}
    T.image=g.getImageData(0,0,256,256);T.needsUpdate=true;
  }
  const who=h=>h.custom||h.race+h.gender+h.look,person=(h,more)=>Object.assign({name:h.name,race:h.race,gender:h.gender,look:h.look,custom:h.custom,calm:true},PT_OUTFIT.colors(h),more);
  // Downloads the model of x if need be. True when it can be drawn. The last few stay in memory, and so do those of the crew; the others are let go.
  async function fetchModel(x){
    try{await loadingPacks;if(MODEL_PACK[x.race]&&!PACKS[MODEL_PACK[x.race]])await loadPacks();if(!x.bare)await loadWeapons();const job=needChar(x,true);if(job)await job;}catch(e){}
    ensurePack(x);const c=packPick(x);if(!c||!c.gltf)return false;const i=recent.indexOf(c);if(i>=0)recent.splice(i,1);recent.push(c);return true;
  }
  function tidy(all){const mine=new Set(C.crew.concat(C.d||[]).map(h=>{const x=person(h);ensurePack(x);return packPick(x);}));for(let i=0,n=recent.length-(all?0:4);i<n;)if(mine.has(recent[i])||recent[i].own)i++;else{viewFree(recent.splice(i,1)[0]);n--;}}
  function clear(){if(fig)room.remove(fig.b.g);fig=null;}
  function put(x,b,wait){clear();fig={b,who:who(x),wait};brighten(b.g,x.race);room.add(b.g);act();}
  function act(){if(!fig)return;fig.pose=pose;again=0;const p=fig.b.pose;if(!p)return;p(pose[2]==='sword'?'ready_swing':pose[2]?'ready_gun':'wait',true);if(pose[1]!=='wait')p(pose[1],true);}
  async function load(h){
    const n=++ask,x=person(h,{weapon:pose[2]||'pistol',bare:!pose[2],dress:true}),late=()=>n!==ask||state!=='create'||C.view!=='make';
    if(!fig||fig.who!==who(h)){dyes=null;put(x,buildLoading(x),true);}
    const ok=await fetchModel(x);if(late())return;
    if(!ok){key='';if(h.custom){ownNote=(PACKS.own.chars[h.custom]||{}).failed||'That model could not be read.';delete C.d.custom;}else ownNote='The model could not be loaded. Check your connection and tap the look to try again.';if(C.step===1&&!full)draw();return;}
    // the colors may have changed while it loaded
    Object.assign(x,PT_OUTFIT.colors(C.d));put(x,buildHero(x));tidy();const can=fig.b.outfit?fig.b.outfit.has:false;if(JSON.stringify(dyes)!==JSON.stringify(can)){dyes=can;if(C.step===1&&!full)draw();}
  }
  function lineUp(){
    const k=C.crew.map(h=>who(h)+JSON.stringify(PT_OUTFIT.colors(h))+h.race).join();if(k===rowKey)return;rowKey=k;row.forEach(o=>stage.remove(o.g));
    row=C.crew.map(h=>{const o={g:null,pose:null},x=person(h,{weapon:'pistol'}),set=b=>{if(o.g)stage.remove(o.g);const at=o.g?o.g.position.x:0;o.g=b.g;o.pose=b.pose;b.g.position.x=at;brighten(b.g,h.race);stage.add(b.g);if(b.pose)b.pose('wait');};
      ensurePack(x);const c=packPick(x);if(c&&c.gltf&&WEAPON_MODEL.pistol)set(buildHero(x));else{set(buildLoading(x));fetchModel(x).then(ok=>{if(ok&&row.includes(o))set(buildHero(x));});}return o;});
  }
  const fit=(c,r)=>{c.aspect=r.width/r.height;c.setViewOffset(r.width,r.height,-r.left,-r.top,innerWidth,innerHeight);};
  return{
    show(){
      if(!room)build();if(C.view==='deck'){ask++;clear();key='';lineUp();return;}
      row.forEach(o=>stage.remove(o.g));row=[];rowKey='';paint(C.d.race);
      // a figure that has fallen is built anew to stand again
      const k=who(C.d)+'|'+pose[2];if(k!==key||(fig&&fig.pose&&fig.pose[1]==='down'&&pose[1]!=='down')){key=k;load(C.d);}else if(fig&&fig.pose!==pose)act();
      if(fig&&fig.b.outfit)fig.b.outfit.set(C.d);},
    retry(){key='';},reset(){yaw=-.3;tilt=0;zoom=.88;held=false;},play(){if(fig)fig.pose=null;},
    // Leaves the screen: nothing of it stays in memory but the models of the crew in play.
    close(){ask++;clear();key=rowKey='';row.forEach(o=>stage.remove(o.g));row=[];sRing.visible=false;crewL.intensity=0;tidy(true);},
    frame(dt){
      if(C.view==='deck')return this.deck();const s=(full?$('mkFull'):$('mkView')).querySelector('.slot');if(!s||!fig)return;const r=s.getBoundingClientRect();if(!r.width||!r.height)return;
      if(!held){again+=dt;if(pose[3]&&again>2.6&&fig.b.pose&&!fig.wait){again=0;fig.b.pose(pose[1],true);}}
      fit(cam,r);const z=full?zoom:1,t=full?tilt:0,D=7.1*Math.max(1,.62/cam.aspect)/z,y=.93+(z-1)*.22,far=D+12,H=2*far*Math.tan(cam.fov*Math.PI/360);
      cam.position.set(Math.sin(-yaw)*Math.cos(t)*D,Math.max(.05,y+Math.sin(t)*D+.17/z),Math.cos(yaw)*Math.cos(t)*D);cam.lookAt(0,y,0);
      planet.position.set(0,H*.05,-far);planet.scale.setScalar(Math.min(.88*H,H*cam.aspect*1.05)/z);
      // the lights go round with the camera, so the side you look at is always lit
      sun.position.set(Math.sin(.36-yaw)*8.5,6,Math.cos(.36-yaw)*8.5);lamp.position.set(Math.sin(-yaw)*5,2.4,Math.cos(yaw)*5);renderer.render(room,cam);},
    deck(){
      const box=$('mkView').querySelector('.scene'),cols=[...$('mkView').querySelectorAll('.rank>button')];if(!box||!cols.length)return;const r=box.getBoundingClientRect(),c0=cols[0].getBoundingClientRect();if(!r.width||!r.height)return;
      // meters for each pixel: a person fits their column, and stands between the heading and the name
      const u=Math.max(.9/c0.width,2.15/Math.max(60,c0.height-50)),H=u*r.height;fit(dCam,r);const D=H/2/Math.tan(dCam.fov*Math.PI/360),y=H/2-52*u;dCam.position.set(0,y,D);dCam.lookAt(0,y,0);crewL.intensity=.8;
      row.forEach((o,i)=>{const b=cols[i];if(!b)return;const q=b.getBoundingClientRect();o.g.position.x=(q.left+q.width/2-r.left-r.width/2)*u;o.g.rotation.y=i===C.sel?Math.sin(time*.9)*.5:0;if(i===C.sel)sRing.position.set(o.g.position.x,.04,0);});
      sRing.visible=true;sRing.scale.setScalar(.42+Math.sin(time*5)*.02);renderer.render(stage,dCam);},
    turn(dx,dy){yaw+=dx*.012;if(full)tilt=clamp(tilt+dy*.006,-.1,.9);},near(k){if(full)zoom=clamp(zoom*k,.7,3.2);},get moving(){return!held;}};
})();
/* one finger turns the figure, two pinch to zoom */
fingers($('create'),{on:e=>e.target.classList.contains('slot'),turn:VIEW.turn,pinch:k=>VIEW.near(k),wheel:e=>VIEW.near(Math.exp(-e.deltaY*.0015))});
/* what the buttons do */
const ownOff=()=>{delete C.d.custom;ownNote=sure='';},isOwnName=h=>h.name&&!Object.values(CREW_NAMES).some(l=>l.includes(h.name));
const spend=(up,id)=>{const h=C.d,k=SK.by.get(id),r=up?PTS.raise(SK,h,k,5,cap()):PTS.lower(SK,h,k,5,PTS.giftsOf(h.race));note=r.why||'';if(!r.why){h.sk[id]=r.to;h.pts+=up?-r.pts:r.back;}};
const ACT={
  deck(){C.view='deck';C.d=null;pose=POSES[0];sure='';},step(v){C.step=+v;C.seen=Math.max(C.seen,C.step);C.swap=note=ownNote=sure='';},
  // another origin has other gifts and points, so the skills are chosen again
  race(v){const h=C.d;if(h.race===v)return VIEW.retry();if(!isOwnName(h))h.name=newName(v);h.race=v;Object.assign(h,PTS.fresh(v,1));if(v!=='holo')delete h.code;note='';},
  look(v){const h=C.d;if(ownNote&&!h.custom)VIEW.retry();h.gender=v[0];h.look=+v.slice(1);ownOff();},
  full(){full=!full;pose=POSES[0];VIEW.reset();},pose(v){pose=POSES[+v];if(pose[1]==='down')VIEW.reset();held=false;VIEW.play();},hold(){held=!held;},
  part(v){part=v;},dye(v){const[k,c]=v.split('|');if(c)C.d[k]=c;else delete C.d[k];},
  upload(){$('ownFile').click();},own(v){C.d.custom=v;ownNote=sure='';},ownOff,
  ownDel(){const id=C.d.custom;if(sure!==id){sure=id;return;}ownOff();CREATE.swap(id);OWN.drop(id).then(draw);},
  roll(){initAudio();sfx.pick();C.d.base=roll();C.swap='';},swap(v){if(!C.swap){C.swap=v;return;}const b=C.d.base,t=b[v];b[v]=b[C.swap];b[C.swap]=t;C.swap='';},
  dice(){C.d.name=newName(C.d.race);},
  auto(){const h=C.d;Object.assign(h,PTS.fresh(h.race,1));PTS.autoPick(SK,h,cap());note='Picked a good start for a '+RACES[h.race].label+'. Change anything you like.';},
  group(v){group=v;note='';},more(v){if(!more.delete(v))more.add(v);},up(v){spend(true,v);},dn(v){spend(false,v);},code(){openCoder(C.d||C.crew[C.sel]);},
  join(){const h=C.d;h.name=(h.name||'').trim()||newName(h.race);if(C.at>=0){C.crew[C.at]=h;C.sel=C.at;}else C.sel=C.crew.push(h)-1;ACT.deck();},
  sel(v){C.sel=+v;sure='';},add(){start(-1);},edit(){start(C.sel);},drop(){C.crew.splice(C.sel,1);C.sel=Math.max(0,C.sel-1);sure='';},
  reset(){if(!sure){sure='reset';return;}C.crew=[];C.sel=0;start(-1);},
  leave(){close();if(pending)showTeams(pending);else showTitle();return true;},
  go(){const members=crewOf(C.crew),keep=$('keepTeam').checked;if(C.off)return true;C.off=true;(async()=>{if(keep)await DB.put('teams',teamRecord(members,1,0));close();C.crew=[];C.d=null;C.at=-1;C.off=false;if(pending)startStory(pending,members,null);else showStories();})();return true;}};
// back to the ship behind the title screens, until a story starts
function close(){full=false;VIEW.close();state='title';resize();$('mkView').textContent=$('mkFull').textContent='';shown='';}
$('create').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&!ACT[b.dataset.a](b.dataset.v))draw();});
$('create').addEventListener('input',e=>{const t=e.target;if(t.id==='mkName')C.d.name=t.value.slice(0,12);if(t.dataset.dye){C.d[t.dataset.dye]=t.value;VIEW.show();}});
$('create').addEventListener('change',e=>{if(e.target.dataset.dye)draw();if(e.target.id==='keepTeam')C.keep=e.target.checked;});
addEventListener('keydown',e=>{if(e.key==='Escape'&&state==='create'&&full&&$('coder').hidden){ACT.full();draw();}});
$('ownFile').onchange=async e=>{
  const f=e.target.files[0],d=C.d;e.target.value='';if(!f||!d)return;ownNote='Reading '+f.name+'…';draw();
  try{const{id,kept}=await OWN.add(f);if(C.d===d)d.custom=id;ownNote=(PACKS.own.chars[id].note||'The model is ready.')+(kept?'':' This browser would not store it, so it will be gone when you leave the page.');}
  catch(err){ownNote=err&&err.message||'That model could not be read.';}
  if(C.view==='make')draw();};
return{C,ACT,draw,
  // for the browser's Back button: how many pages in this is, and one page back, by the same way as the buttons
  get deep(){const crew=C.crew.length?1:0;return C.view==='deck'?1:crew+1+(C.at<0?C.step:0)+(full?1:0);},
  back(){if(C.off)return false;const left=full?ACT.full():C.view==='deck'?ACT.leave():C.at<0&&C.step?ACT.step(C.step-1):C.crew.length?ACT.deck():ACT.leave();if(!left)draw();},
  // the crew that is being made, when an upload is deleted (to is left out) or replaced
  swap(id,to){for(const h of C.crew.concat(C.d||[]))if(h.custom===id){if(to)h.custom=to;else delete h.custom;}},frame:dt=>VIEW.frame(dt),get moving(){return VIEW.moving;},
  open(){state='create';useTrees(pending);for(const h of C.crew.concat(C.d||[]))Object.assign(h,PTS.clean(SK,h.race,h.sk,h.pts));if(!C.crew.length&&!C.d)start(-1);show('create');OWN.open().then(()=>{if(OWN.list.length&&C.step===1&&!full)draw();}).catch(()=>{});draw();}};
})();
const showCreate=()=>CREATE.open();
