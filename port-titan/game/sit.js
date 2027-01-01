// Sitting down: every free seat on a floor can be sat on, for a look around from there.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- sitting down ----------
   Whoever stands in front of a free seat gets the button "Sit down" (or X). The camera goes down into the seat, a finger or the mouse looks around, and the way back is
   "Stand up". The crew stays on its tile all the while: only the view moves, so a saved game never knows about it.
   SEATS says where the seats of a place are: [x, z, the way they face in degrees, how high they are off the floor], as in SPOTS. People take the spots of a place from the first on,
   so a seat also keeps its number among them (n), and it is free when nobody has that number. A new place whose people sit ("sit" or "dine" in SPOTS) is in here by itself. */
const SITS={eye:.82,high:.66,reach:4.5,tilt:[-1.25,1.25]}; // eye: from the seat to the eyes. high: a seat, when its spot does not say. reach: how far away a seat can be in first person, in units
const SEATS=(()=>{
  const out={},from=(place,l)=>{const s=l.map(([x,z,a,doing,up],n)=>({x,z,a,n,high:up==null?SITS.high:up+.56,ok:doing==='sit'||doing==='dine'})).filter(s=>s.ok);if(s.length)out[place]=s;};
  for(const place in SPOTS)if(place!=='bars')from(place,SPOTS[place]);from('arcadetable',arcadeSpots('arcadetable'));
  // nobody in a story sits on these yet, so they are not in SPOTS
  const own=(place,z,high,...x)=>{out[place]=(out[place]||[]).concat(x.map(x=>({x,z,a:0,n:-1,high})));};own('seat',-.3,SITS.high,0,-.85,.85);
  // high enough to look over the back of the pew in front
  own('pews',-1.05,.88,0,-1.1,1.1);own('pews',.75,.88,0,-1.1,1.1);
  // whoever flies the ship turns round to talk, but the chairs look ahead
  for(const s of out.helm)s.a=180;return out;
})();
// The free seats of a thing on tile k, with where they are on the floor and the way they look (yaw, as for the camera).
function freeSeats(p,k){
  if(!p||p.type!=='scenery'&&p.type!=='person')return[];const l=SEATS[p.place]||[],who=p.type==='person'?[p,...p.with||[]]:[],d=facing(p.dir==null?2:p.dir),c=Math.cos(d),s=Math.sin(d);
  return l.filter(o=>!who[o.n]&&(o.n>=0||!who.length)).map(o=>({x:k%map.W*CELL+o.x*c+o.z*s,z:(k/map.W|0)*CELL-o.x*s+o.z*c,yaw:d+o.a*Math.PI/180+Math.PI,high:o.high}));
}
const SIT=(()=>{
  let S=null,near=null,wait2=0;const keys=new Set(),off=a=>a-TAU*Math.round(a/TAU);
  const closest=(l,x,z)=>l.reduce((a,b)=>!a||Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a,null);
  // The seat that the button is for, or null. On foot it is on the tile ahead, or on their own if it is one that leaves room to stand, such as a window seat.
  function find(){
    if(state!=='explore'||busy||autoPlay||KIT||!map||!map.props||!floorG)return null;
    if(!fp){const k=kk(pos.x,pos.z),n=k+DX[pos.dir]+DZ[pos.dir]*map.W,x=pos.x+DX[pos.dir],z=pos.z+DZ[pos.dir],ahead=x>=0&&z>=0&&x<map.W&&z<map.H&&between(k,pos.dir)<0?freeSeats(map.props.get(n),n):[];
      return closest(ahead.length?ahead:freeSeats(map.props.get(k),k),pos.px,pos.pz);}
    const F=fp;if(!F.roam||!F.loaded||F.paused||F.down||F.over||F.hot||F.after)return null;const s=-Math.sin(F.yaw),c=-Math.cos(F.yaw),l=[];
    for(const[k,p]of map.props){if(!SEATS[p.place]||Math.abs(k%map.W*CELL-F.x)>CELL+SITS.reach||Math.abs((k/map.W|0)*CELL-F.z)>CELL+SITS.reach)continue;const own=F.solids.find(o=>o.p===p);
      for(const o of freeSeats(p,k)){const dx=o.x-F.x,dz=o.z-F.z,d=Math.hypot(dx,dz)||.01;if(d<=SITS.reach&&(dx*s+dz*c)/d>.6&&fpSees(F.x,FPS.eye,F.z,o.x,o.high+SITS.eye,o.z,own))l.push(o);}}
    return closest(l,F.x,F.z);
  }
  // Every frame: whether there is a button
  function look2(dt){
    if(S||(wait2-=dt)>0)return;wait2=.1;near=find();const a=$('sitBtn'),b=$('fpSit');if(a.hidden!==!(near&&!fp))a.hidden=!a.hidden;if(b.hidden!==!(near&&fp))b.hidden=!b.hidden;
  }
  function down(){
    if(S)return;near=find();if(!near)return;const o=near;initAudio();if(fp)roamDo(()=>stay(o));else withBusy(()=>stay(o));
  }
  async function stay(o){
    const F=isRoam()?fp:null,c=wCam.position,was={px:pos.px,pz:pos.pz,yaw:pos.yaw},body=F&&F.body&&F.body.g;
    S={seat:o,x:c.x,y:c.y,z:c.z,from:wCam.rotation.y,tip:wCam.rotation.x,yaw:0,pitch:-.06,cy:0,cp:0,k:0,seen:9,F};S.yaw=S.cy=S.from+off(o.yaw-S.from);S.cp=S.pitch;keys.clear();
    // enemies who have not noticed anybody stand where they are, as they do while somebody talks
    if(F){F.use=null;F.needs=null;roamShine();for(const f of F.foes)if(!f.dead)f.pose('wait');if(body)body.visible=false;}
    $('sitBtn').hidden=$('fpSit').hidden=true;document.body.classList.add('seated');$('sitMsg').textContent=matchMedia('(pointer:coarse)').matches?'Drag to look around':'Drag or use the arrow keys to look around';$('sit').hidden=false;$('sitUp').focus({preventScroll:true});
    sfx.step();await tween(.7,t=>{S.k=ease(t);});noise(.12,.08,420);
    await new Promise(r=>{S.done=r;if(S.leave)r();});
    $('sit').hidden=true;sfx.step();const y=S.cy;S.from=y+off(S.from-y);await tween(.5,t=>{S.k=1-ease(t);});
    Object.assign(pos,was);if(body&&isRoam())body.visible=true;S=null;keys.clear();document.body.classList.remove('seated');
  }
  function up(){if(!S)return;S.leave=true;if(S.done)S.done();}
  // Puts the camera where the eyes are. The rest of the frame is drawn as it always is
  function aim(dt){
    const o=S.seat,k=S.k,turn=(a,b)=>(keys.has(a)?1:0)-(keys.has(b)?1:0);S.yaw+=turn('left','right')*dt*1.7;S.pitch=clamp(S.pitch+turn('up','down')*dt*1.2,...SITS.tilt);
    const e=1-Math.exp(-dt*16);S.cy+=(S.yaw-S.cy)*e;S.cp+=(S.pitch-S.cp)*e;const mix=(a,b)=>a+(b-a)*k;
    wCam.position.set(mix(S.x,o.x),mix(S.y,o.high+SITS.eye),mix(S.z,o.z));wCam.rotation.set(mix(S.tip,S.cp),mix(S.from,S.cy),0);
    // what is behind the camera is not drawn, and the map fills with what is in front of it: both go by pos
    pos.yaw=wCam.rotation.y;pos.px=wCam.position.x;pos.pz=wCam.position.z;if(!S.F&&k===1&&Math.abs(S.cy-S.seen)>.1){S.seen=S.cy;look();}
  }
  const used=()=>{$('sitMsg').textContent='';};
  const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
  // True if the key was for this
  function key(e){if(KEYS[e.code]){keys.add(KEYS[e.code]);used();return true;}if(e.repeat||e.code!=='KeyX'&&e.code!=='Escape')return false;up();return true;}
  addEventListener('keyup',e=>keys.delete(KEYS[e.code]));addEventListener('blur',()=>keys.clear());
  // the picture goes along with the finger
  fingers($('sit'),{on:e=>!!S&&!e.target.closest('button'),turn(dx,dy){if(!S)return;used();const r=1.7*wCam.fov*Math.PI/180/innerHeight;S.yaw+=dx*r;S.pitch=clamp(S.pitch+dy*r,...SITS.tilt);},pinch(){},wheel(){}});
  $('sitBtn').onclick=down;$('fpSit').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();down();});$('sitUp').onclick=up;
  return{down,up,aim,key,look:look2,get at(){return S;},get near(){return near;}};
})();
