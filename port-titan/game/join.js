// Joining in: one of the crew does the story's animations at a free spot, and the camera goes round them.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- joining in ----------
   The story step {"t": "join", "at": "J"} puts one of the crew on the object lettered J, such as a yoga mat with nobody on it, and lets the player pick what
   they do. The floor stays as it is, and everybody else on it carries on.
   "anims": what there is to pick from, or every animation of the story without it. "with": the letter of somebody to follow, in time with them.
   "wear": "yoga" or "swim" is what they wear for it, in the colors they have. */
const WEAR={yoga:{0:20,1:21,2:22,14:23,3:24},swim:{0:15,1:16,2:17,14:18,3:19}};
const TOGETHER=(()=>{
  let J=null;
  const look=new THREE.Vector3(),want=new THREE.Vector3(),way=new THREE.Vector3();
  const lead=()=>J.s.with?[...map.props.values()].find(p=>p.type==='person'&&p.letter===J.s.with&&p.mesh):null;
  // whoever is on the mat. Somebody's own model keeps what it wears
  const as=()=>{const h=party[J.i],own=ownModel(h),l=WEAR[J.s.wear];return Object.assign({},h,{unarmed:true,calm:true,look:!own&&l&&l[h.look]!=null?l[h.look]:h.look});};
  function put(){
    J.g.clear();const b=J.b=buildHero(as());b.g.scale.setScalar(1.15);J.g.add(b.g);J.hips=findBone(b.g,/hips$/i);J.x=mixers.find(x=>x.g===b.g)||null;if(b.pose)b.pose('wait');J.again=0;play();speed();
    $('joName').textContent=party[J.i].name;
  }
  async function who(i){J.i=i;const ask=++J.ask;put();const ld=needChar(as(),true);if(!ld)return;const ok=await ld;if(J&&ask===J.ask){if(ok)put();else $('joMsg').textContent='The model could not be loaded. Check your connection.';}}
  function speed(){if(J.x)J.x.mixer.timeScale=J.pause?0:J.slow?.25:1;}
  // follow: what the leader does now, from the moment in it where they are. It is asked again when they begin something else
  function play(){
    const b=J.b;if(!b||!b.move)return;
    if(J.now.follow){const p=lead(),o=p&&animOf(p,p);J.led=o?JSON.stringify([o.id,o.at]):'';if(o)b.move(o.id,{at:o.at==null?time+p.mesh.id*2.7:Math.max(0,time-o.at),fade:.8});else b.pose('wait');return;}
    const len=b.move(J.now.id,{fade:.6});J.again=len&&!J.now.loop?len+.8:0;
  }
  function moves(){
    const row=$('joMoves');row.textContent='';const ids=PT_STORIES.wants(J.s.anims||[]),all=ids.length?ids.map(id=>PT_MOVES.find(STORY,id)).filter(Boolean):STORY.animations||[];
    J.moves=[...lead()?[{follow:true,name:'Follow the teacher'}]:[],...all.map(a=>({id:a.id,name:a.name||a.id,loop:!!a.loop}))];J.now=J.moves[0];
    for(const m of J.moves){const e=document.createElement('button');e.textContent=m.name;m.el=e;e.setAttribute('aria-pressed',m===J.now);e.onclick=()=>{J.now=m;for(const x of J.moves)x.el.setAttribute('aria-pressed',x===m);if(J.pause)$('joPause').click();play();};row.append(e);}
    row.scrollLeft=0;
  }
  // how far the camera can be along way before it is in a wall or the ceiling
  function room(D){
    const top=topAt(Math.round(look.x/CELL),Math.round(look.z/CELL))-.2;if(way.y>.001)D=Math.min(D,(top-look.y)/way.y);
    for(let d=.2;d<D;d+=.15){const x=look.x+way.x*d,z=look.z+way.z*d;for(const[a,b]of[[.35,0],[-.35,0],[0,.35],[0,-.35]])if(!isOpen(Math.round((x+a)/CELL),Math.round((z+b)/CELL)))return Math.max(.3,d-.15);}
    return Math.max(.3,D);
  }
  function frame(dt){
    if(!J)return;if(J.again&&!J.pause){J.again-=dt*(J.slow?.25:1);if(J.again<=0)play();}
    if(J.now.follow){const p=lead(),o=p&&animOf(p,p);if((o?JSON.stringify([o.id,o.at]):'')!==J.led)play();}
    // the middle of the body, which the camera glides after
    if(J.hips)J.hips.getWorldPosition(want);else want.copy(J.g.position).setY(.9);want.y=clamp(want.y+.1+J.up,.15,3);if(J.fresh){look.copy(want);J.fresh=!J.hips;}else look.lerp(want,1-Math.exp(-dt*3));
    way.set(Math.sin(J.yaw)*Math.cos(J.pitch),Math.sin(J.pitch),Math.cos(J.yaw)*Math.cos(J.pitch));wCam.position.copy(look).addScaledVector(way,room(J.far));wCam.position.y=Math.max(.12,wCam.position.y);wCam.lookAt(look);
    torchL.position.copy(wCam.position);for(const f of turners)f(dt);renderer.render(world,wCam);
  }
  const zoom=k=>{J.far=clamp(J.far*k,.6,12);},slide=y=>{J.up=clamp(J.up+y*J.far/innerHeight,-1,1.4);},seen=()=>{$('joMsg').textContent='';};
  // upright phones see less to the sides, so the camera starts further away. A mat is 3 long
  // The picture is centered on what the buttons leave free
  const fit=()=>{const r=$('joStage').getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);wCam.fov=w<h?50:42;wCam.aspect=w/h;wCam.setViewOffset(w,h,-r.left,-r.top,innerWidth,innerHeight);};
  async function run(s){
    if(autoPlay||state!=='explore')return;const p=[...map.props.values()].find(p=>p.letter===s.at&&p.mesh);if(!p){toast('Story error','There is nothing lettered '+(s.at||'')+' to join in at on this floor');return;}
    if(!(STORY.animations||[]).length){toast('Story error','This story has no animations to join in with');return;}
    const was=state;busy=true;initAudio();await fade(true);state='join';document.body.classList.add('joined');
    const face=facing(p.dir==null?2:p.dir),g=new THREE.Group();g.position.copy(p.mesh.position);g.rotation.y=face;floorG.add(g);
    J={s,g,i:0,ask:0,yaw:face+.6,pitch:.22,far:innerWidth<innerHeight?5.2:4.4,up:0,slow:false,pause:false,again:0,fresh:true,led:''};
    for(const k of['joSlow','joPause'])$(k).setAttribute('aria-pressed',false);
    $('joTitle').textContent=s.title||'Join in';$('joMsg').textContent='Drag to look around. Pinch to zoom.';$('joWho').hidden=party.length<2;
    $('join').hidden=false;moves();fit();const ready=who(0);await Promise.race([ready,wait(6)]);
    const over=new Promise(r=>{J.done=r;});await fade(false);await over;await fade(true);
    floorG.remove(g);$('join').hidden=true;document.body.classList.remove('joined');J=null;state=was;wCam.clearViewOffset();resize();reveal();drawParty();await fade(false);
  }
  const step=d=>{if(J)who((J.i+d+party.length)%party.length);};
  $('joWho').onclick=()=>step(1);$('joClose').onclick=()=>{if(J&&J.done)J.done();};
  for(const[id,k]of[['joSlow','slow'],['joPause','pause']])$(id).onclick=()=>{J[k]=!J[k];$(id).setAttribute('aria-pressed',J[k]);speed();};
  fingers($('joStage'),{on:e=>!!J&&!e.target.closest('button'),turn(dx,dy,e){seen();if(e.buttons&2)slide(dy);else{J.yaw-=dx*.009;J.pitch=clamp(J.pitch+dy*.007,-.5,1.5);}},pinch(k,y){seen();zoom(1/k);slide(y);},wheel:e=>{seen();zoom(Math.exp(e.deltaY*.001));}});
  $('joStage').addEventListener('contextmenu',e=>e.preventDefault());
  // true if the key was for this
  function key(c){if(c==='ArrowLeft')J.yaw-=.15;else if(c==='ArrowRight')J.yaw+=.15;else if(c==='ArrowUp')J.pitch=clamp(J.pitch+.1,-.5,1.5);else if(c==='ArrowDown')J.pitch=clamp(J.pitch-.1,-.5,1.5);else if(c==='Equal'||c==='NumpadAdd')zoom(.88);else if(c==='Minus'||c==='NumpadSubtract')zoom(1.14);else if(c==='Escape')$('joClose').click();else return false;return true;}
  return{run,frame,fit,key,get at(){return J;}};
})();
