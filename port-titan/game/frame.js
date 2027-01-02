// Every frame: what moves and what is drawn, the Back button, and the start of the game.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- frame ---------- */
/* ---------- how much work to draw ----------
   On a phone that cannot keep up, the picture gets a little less sharp until it does. And where a smooth picture is not missed, it is drawn about 30 times
   a second, which spares the battery: behind a menu, on the title screen, and when nobody has touched the game for a while and the crew stands still. */
const PACE={
  cut:0,gaps:[],trial:0,done:false,touched:performance.now(),
  sharp(){return Math.max(1,Math.min(window.devicePixelRatio||1,2)-this.cut*.25);},
  // gap: milliseconds since the frame before. Every 90 frames the middle one is looked at, so that a single hitch, or a model that loads, does not count.
  watch(gap){
    if(this.done||document.hidden||Object.keys(charLoads).length||!['explore','combat','fps','minigame','join'].includes(state)){this.gaps.length=0;return;}
    if(this.gaps.push(gap)<90)return;const mid=this.gaps.sort((a,b)=>a-b)[45];this.gaps.length=0;
    // a lower sharpness that did not help is taken back, because then it is not the drawing that takes the time
    if(this.trial){if(mid>this.trial*.93){this.cut--;this.done=true;resize();return;}this.trial=0;}
    if(mid>24){if(this.sharp()>1){this.trial=mid;this.cut++;resize();}else this.done=true;}
  },
  resting(now){
    if(state==='title'||['menu','sheet','skills','term','coder','port','shop','over','win'].some(id=>!$(id).hidden))return true;
    return(state==='explore'||state==='space')&&!tweens.length&&now-this.touched>10000&&!(fp&&fp.foes.length);
  }
};
/* A picture goes to the graphics chip the first time it is drawn, and that takes long enough to feel as a stutter when somebody comes into view. So AHEAD sends
   them before: everything on a floor while the screen is still dark, and after that one picture a frame, for whoever loads later. */
const AHEAD=(()=>{
  const seen=new WeakSet(),list=[],drop=e=>{const i=list.indexOf(e.target);if(i>=0)list.splice(i,1);seen.delete(e.target);e.target.removeEventListener('dispose',drop);};
  const each=(root,fn)=>root.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k in m)if(m[k]&&m[k].isTexture)fn(m[k]);});
  return{
    list,
    look(root){each(root,t=>{if(!t.image||seen.has(t))return;seen.add(t);t.addEventListener('dispose',drop);list.push(t);});},
    next(){if(list.length)renderer.initTexture(list.shift());},
    // Goes through the motions of drawing the whole scene, with every shape cut down to nothing: that sends the pictures, the shapes and the shaders.
    all(scene,cam){
      const cut=new Map(),had=[];this.look(scene);while(list.length)this.next();
      scene.traverse(o=>{if(!o.geometry)return;if(o.frustumCulled){o.frustumCulled=false;had.push(o);}const r=o.geometry.drawRange;if(!cut.has(r)){cut.set(r,r.count);r.count=0;}});
      try{renderer.render(scene,cam);}finally{for(const[r,n]of cut)r.count=n;for(const o of had)o.frustumCulled=true;}
    }
  };
})();
for(const n of['pointerdown','pointermove','keydown','wheel'])addEventListener(n,()=>{PACE.touched=performance.now();},{capture:true,passive:true});
function resize(){
  const w=innerWidth,h=innerHeight;renderer.setPixelRatio(PACE.sharp());renderer.setSize(w,h,false);
  wCam.aspect=w/h;wCam.fov=clamp(2*Math.atan(Math.tan(.61)/(w/h))*180/Math.PI,72,96);wCam.updateProjectionMatrix();spCam.aspect=w/h;spCam.fov=w<h?62:48;spCam.updateProjectionMatrix();if(state==='combat')fitArena();if(state==='viewer')fitViewer();if(state==='join')TOGETHER.fit();if(state==='title'){sCam.clearViewOffset();sCam.aspect=w/h;sCam.updateProjectionMatrix();}if(state==='shipfight')fitDuel();fpCam.aspect=w/h;fpCam.updateProjectionMatrix();
}
// The small map is only drawn after a step, so it is drawn again when its canvas comes back empty.
$('map').addEventListener('contextrestored',()=>{if(state==='space')drawSpace();else if(fpLive())fpMap();else if(map)reveal();});
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,200));
// This page as the inside of that box: the same floor without its menus, for the one mini-game.
const KIT=window.PT_KIT||null;
/* ---------- the browser's Back button ----------
   Back closes whatever is open on top, as its own Close or Back button would. The browser's history holds one entry for each open layer:
   sync() adds entries when layers open and takes them away when they are closed with a button. Entries are added at the tap that opens
   a layer, never on the way back, because browsers skip entries that a page adds without the player doing anything.
   A new popup needs a line in layers() and its id in WATCH. */
const BACK=(()=>{
  const WATCH=['stories','loads','settings','teams','create','edwrap','tryBtn','over','win','menu','sheet','skills','coder','port','shop','term','viewer','join','sit','story','mini','arc','poker'];
  const on=id=>!$(id).hidden,tap=id=>()=>$(id).click(),times=(n,fn)=>Array(Math.max(0,n)).fill(fn);
  let have=(history.state&&history.state.ptBack)|0,moving=false,timer=0;
  // What is open, from the bottom up: how to close each. One that answers false stays.
  function layers(){
    const L=[];
    if(on('edwrap')&&!edOver||trying)L.push(tap('edClose'),...times(edDeep,()=>{edDeep--;$('edframe').contentWindow.postMessage({type:'pt-editor-back'},'*');}));
    if(trying)L.push(()=>{if(busy)return false;showTitle();});
    if(on('settings')||on('loads')||on('stories')||on('teams')||on('create'))L.push(showTitle);if(on('loads')&&pastRun!==null)L.push(()=>{showLoads();});
    if(on('edwrap')&&edOver)L.push(tap('edClose'));
    if(on('teams')||on('create'))L.push(()=>{showStories();});
    if(on('create'))L.push(...times(CREATE.deep,CREATE.back));
    if(on('over')||on('win'))L.push(showTitle);
    // the game itself: with nothing open, Back opens the menu, or pauses in first person. In a fight there is no menu, so it only stays
    if(!trying&&(resuming||document.body.classList.contains('game')))L.push(()=>{if(resuming)return false;$('menuBtn').click();});
    if(on('mini')&&!miniOut)L.push(()=>{$('miniLeave').click();return miniOut;});
    if(on('arc'))L.push(PT_ARCADE.leave);
    if(on('poker'))L.push(PT_POKER.back);
    if(on('port')||on('shop')&&!shopAlone)L.push(()=>$('ptBtns').lastElementChild.click());   // lift off
    if(on('shop'))L.push(tap('shBack'));
    if(on('menu'))L.push(tap('mBack'));
    if(on('sheet'))L.push(tap('shClose'));
    if(on('skills'))L.push(tap('skDone'));
    if(on('coder'))L.push(tap('codeSave'));
    if(on('term'))L.push(...times(termOut.deep,()=>termOut.go()));
    if(on('viewer'))L.push(tap('vwClose'));
    if(on('join'))L.push(tap('joClose'));
    if(on('sit'))L.push(SIT.up);
    if(on('story'))L.push(...times(sayOut?sayOut.deep:1,()=>sayOut?sayOut.go():false));
    return L;
  }
  function sync(){
    if(KIT||moving)return;clearTimeout(timer);const want=layers().length;
    try{while(have<want)history.pushState({ptBack:have+1},''),have++;}catch(e){return;}
    // One popup often makes way for the next, so wait a moment before taking entries away.
    if(have>want)timer=setTimeout(()=>{const n=layers().length-have;if(n<0){moving=true;history.go(n);}else sync();},60);
  }
  if(!KIT){
    addEventListener('popstate',e=>{
      have=(e.state&&e.state.ptBack)|0;if(moving){moving=false;return sync();}
      for(let L=layers();L.length>have;){const n=L.length;if(L[n-1]()===false)break;L=layers();if(L.length>=n)break;}
      sync();});
    const seen=new MutationObserver(sync);for(const id of WATCH)seen.observe($(id),{attributes:true,attributeFilter:['hidden']});
    seen.observe(document.body,{attributes:true,attributeFilter:['class']});
    sync(); // after a refresh the entries are still there, but nothing is open
  }
  return{sync,layers};
})();
if(KIT){DB.ok=false;DB.get=async(n,id)=>n==='packs'&&String(id).startsWith(PTF.FILE)?{data:await KIT.ask('model',id.slice(PTF.FILE.length))}:undefined;Object.assign(modelStore,{get:key=>KIT.ask('kept',key),put:async()=>true,drop:async()=>{}});}
const wasPlaying=KIT?null:readLive(),loadingPacks=loadPacks();resize();if(!KIT){showTitle();wantShip('wren');}if(wasPlaying)resumeLive(wasPlaying);
const GUEST=KIT&&PT_MINIGAMES.guest({
  async open(d){
    document.body.classList.add('kit');KIT.near=new Set(d.near);if(d.own){OWN.list=[{id:d.own.id,name:d.own.name}];OWN.files[d.own.id]={data:d.own.data};}await loadingPacks;applySave(d.save);$('toast').classList.remove('show');if(state!=='explore')throw new Error('The floor could not be built.');
    const u=document.createElement('div');u.id='kitUI';$('hud').insertBefore(u,$('toast'));KIT.ui=u;state='minigame';},
  async kit(d){
    const p=d.at==null?null:map.props.get(d.at),root=new THREE.Group(),h=party[0],me=Object.assign({},h,{unarmed:true,calm:true,own:!!ownModel(h),stats:h.st}),people=p&&p.type==='person'?[p,...p.with||[]].map((w,i)=>standIn(w,'Player '+(i+2))):[];
    if(p){root.position.copy(p.mesh.position);root.rotation.y=facing(p.dir==null?2:p.dir);}else{root.position.set(pos.px,0,pos.pz);root.rotation.y=pos.yaw;}floorG.add(root);root.updateMatrixWorld(true);
    return{THREE,$,ui:KIT.ui,root,me,people,settings:d.settings,scene:world,camera:wCam,renderer,handScene:fpScene,handCamera:fpCam,mixers,clamp,R,ease,G,add,lam,bas,pm,canvasTex,buildHero,needChar,brighten,handRig,findBone,holdPose,cast:castOf,whale,glow,
      // the thing that the step names, as it stands there, and a way to take one of the story's characters off the floor while the game has them
      thing:p&&p.mesh||null,away:id=>{for(const o of new Set(map.props.values()))if(o.who===id&&o.mesh)o.mesh.visible=false;},
      fpHands,fpProp,fpCut,fpOwn,burst,tone,noise,sfx,toast,say,named,initAudio,
      // loads the models of these people, and never waits longer than it has to
      ready:l=>Promise.race([Promise.all(l.map(w=>needChar(w,true)).filter(Boolean)),wait(20)]),
      // one picture of the floor from the camera, and then the player's own hands over it
      render(dt,hands){updParticles(dt);torchL.position.copy(wCam.position);torchL.intensity=.35;for(const f of turners)f(dt);renderer.render(world,wCam);if(hands){renderer.autoClear=false;renderer.clearDepth();renderer.render(fpScene,fpCam);renderer.autoClear=true;}},
      // a story animation on a figure (moves.js): once, from a moment in it, or over and over. 0 if the story has none by that name
      playStory:(b,id,from,then)=>b.move?b.move(id,{once:true,then,at:from}):0,loopStory:(b,id)=>b.move?b.move(id,{}):0};}
});
let last=performance.now(),time=0;
// People in a place that is not on screen, such as the floor behind a fight or an arcade game, stand still until the crew is back.
/* ---------- people ----------
   Every figure with an animation is in mixers. The ones in a place that is not on screen, such as the floor behind a fight or an arcade game, stand still until
   the crew is back. Far away, people move at half the rate and then at a third, their hair and clothes hang as they are, and they are drawn lighter (setFar).
   In a fight they keep the full rate, because every move there counts, and how far away they are depends on the zoom.
   slow: every how many frames a figure moves at the most. after: what is laid over the animation. farOff is true while after() is asked for less. */
let farOff=false;
function movePeople(dt){
  frameNo++;if(state==='viewer'||state==='create'&&!CREATE.moving||fp&&fp.paused&&!fp.roam||state==='minigame'&&(!GUEST||GUEST.paused))return;
  const onView=state==='combat'?arena:['space','shipfight','blockade','arcade','title','create'].includes(state)?null:world,cx=wCam.position.x,cz=wCam.position.z,eye=aCam.position;
  for(let i=mixers.length-1;i>=0;i--){
    const x=mixers[i],g=x.g;let root=g;while(root.parent)root=root.parent;
    if((root===world||root===arena)&&root!==onView){x.idle=0;continue;}
    if(!g.parent){if(++x.idle>3)mixers.splice(i,1);continue;}
    x.idle=0;if(g.parent.visible===false)continue;
    // how far away, by where the figure was last drawn. A new one is near until its clothes have found their place
    if(x.after&&(root===world||root===arena)&&(x.age=(x.age||0)+1)>20&&(x.age+i)%8===0){const m=g.matrixWorld.elements;x.off=root===arena?Math.hypot(m[12]-eye.x,m[13]-eye.y,m[14]-eye.z)*FAR.fight:Math.hypot(m[12]-cx,m[14]-cz);const far=x.off>(x.far?FAR.back:FAR.at);if(far!==!!x.far){x.far=far;setFar(g,far);}}
    x.owed=(x.owed||0)+dt;const every=Math.max(x.slow||1,x.far&&root!==arena?x.off>FAR.rest?3:2:1);if((frameNo+i)%every)continue;
    const t=x.owed;x.owed=0;x.mixer.update(t);if(x.after){farOff=!!x.far;x.after(t);farOff=false;}
  }
}
function frame(now){
  requestAnimationFrame(frame);if(state==='title'&&!$('edwrap').hidden)return; // the editor or the comment tester covers it all
  const rest=PACE.resting(now);if(rest&&now-last<28)return;if(rest)PACE.gaps.length=0;else PACE.watch(now-last);const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;
  AHEAD.next();movePeople(dt);
  for(let i=tweens.length-1;i>=0;i--){const t=tweens[i];t.t+=dt;const k=Math.min(1,t.t/t.dur);t.fn(k);if(k>=1){tweens.splice(i,1);t.res();}}
  roamTick();SIT.look(dt);
  if(state==='title'){crewL.intensity=0;sCam.position.set(Math.sin(time*.12)*5,2.8,9);sCam.lookAt(0,1.8,-6);renderer.render(stage,sCam);}
  else if(state==='create')CREATE.frame(dt);
  else if(state==='viewer')viewFrame(dt);
  else if(state==='join')TOGETHER.frame(dt);
  else if(state==='fps'||isRoam()&&fp.loaded&&state!=='arcade'&&!SIT.at)fpFrame(dt);
  else if(state==='minigame'){if(GUEST)GUEST.frame(dt);} // the frame draws it
  else if(state==='combat'){
    pinchStep();glideZoom(dt);camYaw+=(yawTo-camYaw)*(1-Math.exp(-dt*12));if(Math.abs(yawTo-camYaw)<.0005)camYaw=yawTo;pitch+=(pitchTo-pitch)*(1-Math.exp(-dt*12));if(Math.abs(pitchTo-pitch)<.0005)pitch=pitchTo;placeCam();if(cur!==poseCur){const o=poseCur;poseCur=cur;idle(o);idle(cur);}
    updParticles(dt);flashL.intensity=Math.max(0,flashL.intensity-dt*10);ring.scale.setScalar(1+Math.sin(time*5)*.06);
    const w=innerWidth,h=innerHeight;
    for(const u of units){if(!u.bar)continue;if(u.dead){u.bar.style.display='none';continue;}v3.set(u.g.position.x,u.height+.15,u.g.position.z).project(aCam);u.bar.style.display=v3.z>1?'none':'';u.bar.style.left=(v3.x*.5+.5)*w+'px';u.bar.style.top=(-v3.y*.5+.5)*h-22*clamp((pitch-1.1)/.4,0,1)+'px';u.bar.firstChild.style.transform='scaleX('+clamp(u.hp/u.max,0,1)+')';
      if(isDrone(u.kind))u.g.position.y=.1+Math.sin(time*3+u.x)*.1;}
    renderer.render(arena,aCam);
  }else if(state==='space'){
    const m=ship.mesh.position,w=innerWidth,h=innerHeight;spCam.position.set(m.x,16,m.z+9);spCam.lookAt(m.x,0,m.z-.5);spCam.updateMatrixWorld();
    for(const b of BODIES){b.mesh.rotation.y+=dt*.3;v3.copy(b.mesh.position).project(spCam);const on=Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.05&&v3.z<1;b.lab.style.display=on?'':'none';if(on){b.lab.style.left=(v3.x*.5+.5)*w+'px';b.lab.style.top=(-v3.y*.5+.5)*h+'px';}}
    for(const u of SUNS)u.glow.scale.setScalar(8*u.size+Math.sin(time*2+u.x)*.5);renderer.render(space,spCam);
  }else if(state==='blockade'||state==='arcade'){ // blockade.js, arcade.js or poker.js draws it
  }else if(state==='shipfight'){
    dYou.position.y=Math.sin(time*1.3)*.15;if(dFoe)dFoe.position.y=Math.sin(time*1.1+2)*.15;renderer.render(duel,dCam);
  }else if(map&&floorG){
    if(SIT.at)SIT.aim(dt);else{wCam.position.set(pos.px,1.75,pos.pz);wCam.rotation.set(0,pos.yaw,0);}quake(dt);
    torchL.position.copy(wCam.position);
    for(const t of lamps)t.s.scale.setScalar(2.4*(.9+Math.sin(time*3+t.p)*.1));
    for(const m of markers)if(!m.userData.still)m.rotation.y=Math.atan2(wCam.position.x-m.position.x,wCam.position.z-m.position.z);
    for(const f of turners)f(dt);
    renderer.render(world,wCam);
  }
}
requestAnimationFrame(frame);
window.__game={SIT,PACE,AHEAD,renderer,mixers,world,arena,charLoads,defend,fpDuel,runPoker,runArcade,runBlockade,runMinigame,BACK,TOGETHER,showTeams,wCam,spots,walkFrom,get craft(){return myShip;},setCraft,objective,get fp(){return fp;},get fpView(){return fpView;},fpStep,fpFrame,fpOver,openViewer,VW,ENEMIES,pickEnemy,PTS,PTF,addStory,castOf,foeLook,changeLook,get SK(){return SK;},openSheet,hydrate,openSkills,setSkill,derive,addXp,battle,has,tot,checkSkill,PRICE,priceOf,startChapter,get acted(){return acted;},get mode(){return mode;},showCreate,set potions(v){potions=v;},set grenades(v){grenades=v;},OWN,SHIP_MODEL,get bank(){return bank;},get inbox(){return inbox();},openTerminal,CREATE,WEAPON_MODEL,modelStore,needChar,loadSystem,systemDef,PACKS,loadPacks,DB,startStory,applySave,snapshot,trigger,gotoFloor,showTitle,get run(){return run;},get STORY(){return STORY;},get state(){return state;},get units(){return units;},get party(){return party;},get map(){return map;},get story(){return story;},pos,step,tapCell,set auto(v){autoPlay=v;},set choice(v){autoChoice=v;},get depth(){return depth;},get cur(){return cur;},startCombat,interact,enterSpace,spaceMove,shipFight,openPort,openShop,enterSite,ship,BODIES,get credits(){return credits;},set credits(v){credits=v;},get busy(){return busy;},set busy(v){busy=v;},aCam,get targets(){return targets;},tiltTo,get cam(){return{pitch,camD,camFull,camYaw,yawTo,zoomV,x:camT.x,z:camT.z};},turnView,setZoom,wx,kk:(x,z)=>kk(x,z),runHolo,get stash(){return stash;},get inv(){return{potions,grenades,plevel,wins};}};
