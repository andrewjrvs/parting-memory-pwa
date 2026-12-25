// Port Titan beach volleyball: a game of two against two in first person, and the players who keep a rally going on a beach.
// Used by index.html, which hands over what it needs from the game: PT_VOLLEY(X) returns {play, rally, frame, key, ...}.
//
// The story step {"t": "volley", "at": "V", "points": 7, "level": 1, "flag": "wonVolley", "reward": 40} plays on the court that the letter "at" stands for:
// a person with the place "beachvolley". The first person there is the partner of whoever plays, the next two are the opponents and the fourth sits out.
//
// Everything runs in the court's own frame: u to the right, v away from the net (the player's half is v > 0) and y up, in world units, four to a tile.
// The court reaches two and a half tiles from its middle along v, and one and a half along u, sand around the lines included. Keep those tiles free.
window.PT_VOLLEY=X=>{
'use strict';
const{THREE,$,clamp,R}=X,TAU=Math.PI*2;
// L and W: half the court, along and across. net: its height. r: the ball. g: gravity, lighter than real so that there is time to run.
const C={L:7.6,W:3.8,net:2.45,r:.17,g:7.6,out:1.9,eye:1.72,reach:1.5,high:2.55};
// Opponents by level. speed: units a second. late: seconds before they react to a hard ball. off: how far a ball lands from where they want it. block: how often they go up at the net.
// soft: how often they just lob it over instead of spiking. slip: how often a spike flies off their arms; a gentle ball does so a sixth as often.
const LEVEL=[{speed:3.6,late:.45,off:.85,block:.12,drive:7.6,soft:.5,slip:.5},{speed:4.3,late:.3,off:.6,block:.35,drive:9.2,soft:.25,slip:.34},{speed:5,late:.18,off:.4,block:.6,drive:11,soft:.1,slip:.18}];
// The moves of a player: the story animation each one plays, unless "moves" on the step names others, and when in it the ball is hit.
const MOVES={ready:['volley-ready',0],bump:['volley-bump',.3],set:['volley-set',.3],spike:['volley-spike',.42],serve:['volley-serve',.75],dive:['volley-dive',.4],block:['volley-block',.35],cheer:['volley-cheer',0]};
// If the story has no such animation, the nearest one of the game's own.
const ELSE={ready:'wait',bump:'attack_punch',set:'attack_throw',spike:'attack_throw',serve:'attack_throw',dive:'attack_punch',block:'celebrate',cheer:'celebrate'};

/* ---------- the ball ---------- */
const fly=(b,t)=>({u:b.u+b.vu*t,v:b.v+b.vv*t,y:b.y+b.vy*t-C.g*t*t/2});
// Seconds until the ball comes down through this height, or -1 if it never does.
const dropTo=(b,h)=>{const d=b.vy*b.vy+2*C.g*(b.y-h);return d<0?-1:(b.vy+Math.sqrt(d))/C.g;};
// Sends the ball to a point in an arc with its top at this height.
function lob(b,u,v,h,top){
  top=Math.max(top,b.y+.25,h+.25);const up=Math.sqrt(2*C.g*(top-b.y)),t=up/C.g+Math.sqrt(2*(top-h)/C.g);b.vu=(u-b.u)/t;b.vv=(v-b.v)/t;b.vy=up;return t;
}
// Sends it there at this speed, or as fast as it can go and still clear the net.
function drive(b,u,v,speed){
  const d=Math.hypot(u-b.u,v-b.v);let t=d/speed;
  for(let i=0;i<60;i++,t*=1.05){b.vu=(u-b.u)/t;b.vv=(v-b.v)/t;b.vy=(C.r-b.y+C.g*t*t/2)/t;if(b.v*v>=0)return t;const n=-b.v/b.vv;if(fly(b,n).y>C.net+C.r+.12)return t;}
  return t;
}
function ballMesh(){
  const t=X.canvasTex(128,64,(g,w,h)=>{g.fillStyle='#fff6dc';g.fillRect(0,0,w,h);const c=['#f4b22a','#2f7fd0'];for(let i=0;i<8;i++){g.fillStyle=c[i%2];g.fillRect(i*16+2,0,9,h);}g.strokeStyle='rgba(60,40,20,.45)';g.lineWidth=1.5;for(let y=16;y<h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}});
  return new THREE.Mesh(new THREE.SphereGeometry(C.r,20,14),X.lam(0xffffff,{map:t,emissive:0x3a3428}));
}
const spot=(r0,r1,c,o)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,36),X.bas(c,{transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.05;return m;};

/* ---------- the court: net, posts and lines. It fills more than its own tile ---------- */
function court(g){
  const b=(c,x,y,z,w,h,d)=>X.add(g,X.G.box,X.pm(c),x,y,z,w,h,d),line=(x,z,w,d)=>b(0x2f6fc4,x,.03,z,w,.02,d);
  for(const s of[-1,1]){line(s*C.W,0,.09,C.L*2);line(0,s*C.L,C.W*2+.09,.09);
    X.add(g,X.G.sc,X.pm(0xe8c64a),s*(C.W+.55),1.35,0,.09,2.7,.09);X.add(g,X.G.sc,X.pm(0x3a4458),s*(C.W+.55),.45,0,.17,.9,.17);b(0xd83a3a,s*C.W,C.net+.3,0,.035,.8,.035);}
  const net=X.canvasTex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(250,250,250,.95)';c.lineWidth=5;c.strokeRect(0,0,w,h);});net.wrapS=net.wrapT=THREE.RepeatWrapping;net.repeat.set(54,7);
  const wide=(C.W+.55)*2,m=new THREE.Mesh(new THREE.PlaneGeometry(wide,1.05),X.bas(0xffffff,{map:net,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.position.y=C.net-.53;g.add(m);
  b(0xf4c430,0,C.net-.02,0,wide,.1,.03);b(0xf4c430,0,C.net-1.06,0,wide,.07,.03);
}

/* ---------- somebody on the court ----------
   b is what buildHero returns. The group g stands on the sand at (u, v) and turns; the figure inside it plays the clips. */
function figure(who,moves){
  const F={g:new THREE.Group(),b:null,busy:0,want:'',who};
  F.put=()=>{F.g.clear();const b=X.buildHero(who);b.g.scale.setScalar(1.15);X.brighten(b.g,who.race);F.g.add(b.g);F.b=b;F.busy=0;F.want='';};F.put();
  const more=X.needChar(who);if(more)more.then(ok=>{if(ok&&F.g.parent)F.put();});
  return act(F,moves);
}
function act(F,moves={}){
  // plays one of MOVES from the start, or from a moment in it. The next step waits until it is over
  F.play=(m,from=0)=>{if(!F.b||!F.b.pose)return;const id=moves[m]||MOVES[m][0];F.want='';F.busy=X.playStory(F.b,id,from,moves.ready||MOVES.ready[0])||(F.b.pose(ELSE[m]),.8);};
  // runs, steps sideways or waits. go: units a second, ahead: -1 when backwards
  F.step=(dt,go,ahead=1)=>{F.busy-=dt;if(!F.b||!F.b.pose||F.busy>0)return;const w=go>2.6?'run':go>.35?'walk':'ready';
    if(w!=='ready'){F.b.pose(w,true);F.b.pace(go*ahead);F.want=w;}else if(F.want!==w){F.want=w;if(!X.loopStory(F.b,moves.ready||MOVES.ready[0]))F.b.pose('wait',true);}};
  return F;
}

/* ---------- a rally on the beach that never ends ----------
   set is the place's own group and crowd its people, two on each side. They bump, set and spike in turn, and the ball always gets there. */
function rally(set,crowd,off){
  const ball=ballMesh(),shade=spot(0,.2,0x2a1c08,.35),b={u:0,v:2,y:1,vu:0,vv:0,vy:0};set.add(ball,shade);
  const home=[[-1.5,2.4],[1.6,5.2],[1.5,-2.4],[-1.6,-5.2]],P=[];let left=0,next=null,n=0,side=0;
  const man=i=>{const g=crowd[i];if(!g)return null;let p=P[i];if(!p||p.b!==g.userData.b){p=P[i]=Object.assign(p||{u:home[i][0],v:home[i][1],to:home[i].slice()},{b:g.userData.b,g});act(p);p.want='';p.busy=0;}return p;};
  // who hits next, where, how high, and what they do
  const plan=()=>{const s=side?-1:1,a=side?2:0,k=n%3,i=a+(k===1?1:0),u=(R()-.5)*(k?2.4:5),hit={i,move:['bump','set','spike'][k],u,v:s*(k===0?3+3*R():k===1?1.7:1.5),h:[.95,2.25,3][k],t:0};
    if(++n%3===0)side^=1;return hit;};
  const send=()=>{const h=next=plan(),t=h.move==='bump'?drive(b,h.u,h.v,8.4):lob(b,h.u,h.v,h.h,h.move==='set'?4.3+R():4.7+R()*.6);
    // a hard ball is met on its way down, a little before it would land
    h.t=left=h.move==='bump'?Math.max(.3,dropTo(b,h.h)):t;const at=fly(b,left);h.u=at.u;h.v=at.v;const p=man(h.i);if(p){const s=Math.sign(h.v);p.to=[at.u+(h.move==='set'?0:.12),at.v+s*(h.move==='bump'?.5:.3)];p.due=h;p.done=false;}};
  let on=false;
  return dt=>{
    const show=!off()&&!!crowd[0]&&crowd[0].visible;ball.visible=shade.visible=show;if(!show)return;if(!on){on=true;send();}
    left-=dt;if(left<=0){const k=fly(b,0);b.u=k.u;b.v=k.v;const h=next;b.u=h.u;b.v=h.v;b.y=h.h;b.vy=b.vu=b.vv=0;X.near(set,b)&&X.thud(.35);const p=P[h.i];if(p){p.to=home[h.i].slice();p.due=null;}send();}
    else{b.u+=b.vu*dt;b.v+=b.vv*dt;b.y+=b.vy*dt-C.g*dt*dt/2;b.vy-=C.g*dt;}
    ball.position.set(b.u,b.y,b.v);ball.rotation.x+=dt*5;shade.position.set(b.u,.05,b.v);
    for(let i=0;i<4;i++){const p=man(i);if(!p)continue;const du=p.to[0]-p.u,dv=p.to[1]-p.v,d=Math.hypot(du,dv),need=p.due?d/Math.max(.12,left-.12):2.2,go=d>.08?Math.min(6.5,Math.max(1.6,need)):0,k=d>.01?Math.min(1,go*dt/d):0;p.u+=du*k;p.v+=dv*k;
      const lead=p.due?MOVES[p.due.move][1]:0;if(p.due&&!p.done&&left<=lead){p.done=true;p.play(p.due.move,lead-left);}
      const y=p.due&&p.due.move==='spike'&&left<.4?Math.sin((.4-left)/.8*Math.PI):p.air>0?Math.sin(p.air/.8*Math.PI):0;p.air=p.due&&p.due.move==='spike'&&left<.4?.4:Math.max(0,(p.air||0)-dt);
      p.g.position.set(p.u,y*.62,p.v);const face=p.v>0?Math.PI:0,run=d>.5&&go>2.6?Math.atan2(du,dv):face,turn=((run-p.g.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;p.g.rotation.y+=turn*Math.min(1,dt*9);p.step(dt,p.busy>0?0:go);}
  };
}

/* ---------- the game ---------- */
let M=null; // the match that is on
let touch=matchMedia('(pointer:coarse)').matches,noLock=false,heldAt=0;
const opt={follow:X.store('vbfollow'),view:X.store('vbview')==='1'};
const follows=()=>opt.follow==null||opt.follow===''?touch:opt.follow==='1';
const css=document.createElement('style');css.textContent=`
#vb{position:absolute;inset:0;display:none;font-size:14px}
body.volley #vb{display:block}
body.volley #bottom,body.volley #info,body.volley .side{display:none}
body.volley #toast{top:24%;font-size:clamp(20px,5.5vw,34px)}
#vbPad{position:absolute;inset:0;pointer-events:auto;touch-action:none}
#vbTop{position:absolute;left:50%;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top));width:min(calc(100% - 24px),360px);padding:7px 12px 8px;border-radius:4px;background:var(--panel);border:1px solid var(--line);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:2px 10px}
#vbTop b{font-family:var(--display);font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vbTop b:last-of-type{text-align:right}
#vbScore{font-family:var(--display);font-weight:700;font-size:28px;line-height:1;font-variant-numeric:tabular-nums}
#vbCall{grid-column:1/-1;text-align:center;min-height:1.3em;color:var(--amber);font-weight:700}
#vbCall.mine{color:var(--cyan)}
#vbDot{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.45)}
#vbFind{position:absolute;left:0;top:0;width:30px;height:30px;margin:-15px;color:var(--amber)}
#vbFind svg{display:block;width:30px;height:30px;fill:currentColor;stroke:#201400;stroke-width:1.5}
#vbPow{position:absolute;left:50%;bottom:calc(200px + env(safe-area-inset-bottom));width:220px;height:18px;margin-left:-110px;border:1px solid var(--line);border-radius:4px;background:linear-gradient(90deg,rgba(8,12,24,.8) 38%,rgba(95,224,138,.75) 38% 88%,rgba(255,74,74,.7) 88%)}
#vbPow i{position:absolute;top:-4px;bottom:-4px;width:4px;margin-left:-2px;background:#fff;border-radius:2px;box-shadow:0 0 4px #000}
#vbStick{position:absolute;left:calc(28px + env(safe-area-inset-left));bottom:calc(44px + env(safe-area-inset-bottom));width:120px;height:120px;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:rgba(8,12,24,.3);display:none}
#vbStick i{position:absolute;left:34px;top:34px;width:48px;height:48px;border-radius:50%;background:rgba(200,225,255,.5);border:2px solid #fff}
body.touch #vbStick{display:block}
#vbKit{position:absolute;right:calc(12px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));display:grid;justify-items:end;gap:10px}
#vbBtns{display:grid;grid-template-columns:repeat(2,74px);gap:8px}
#vbOpt{position:absolute;left:50%;transform:translateX(-50%);top:calc(80px + env(safe-area-inset-top));width:min(calc(100% - 24px),360px);display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#vbOpt button{min-height:38px}
#vb button{pointer-events:auto;touch-action:none;min-height:46px;padding:0 4px;border-radius:6px;border:1px solid rgba(160,200,255,.6);background:var(--panel);font-weight:700;font-size:13px;line-height:1.15}
#vb button:active{background:rgba(79,224,255,.35)}
#vb [aria-pressed=true]{border-color:var(--amber);color:var(--amber)}
#vb kbd{display:block;font:500 11px var(--body);opacity:.75}
#vbOpt kbd{display:inline;margin-left:5px}
body.touch #vb kbd{display:none}
#vbHit{position:relative;display:none;width:112px;height:112px;border-radius:50%;border:2px solid rgba(255,176,58,.8);background:rgba(8,12,24,.3)}
#vbHit i{position:absolute;left:18px;top:18px;width:72px;height:72px;border-radius:50%;border:3px solid var(--amber);background:rgba(255,140,50,.55);display:grid;place-items:center;font:700 17px var(--display);font-style:normal}
#vbHit.now i{background:var(--amber);color:#1c1204;box-shadow:0 0 0 6px rgba(255,176,58,.4)}
body.touch #vbHit{display:block}
@media (orientation:landscape) and (max-height:560px){#vbOpt{left:auto;transform:none;right:calc(12px + env(safe-area-inset-right));top:calc(8px + env(safe-area-inset-top));width:92px;grid-template-columns:1fr}#vbTop{width:320px}#vbKit{grid-template-columns:auto auto;align-items:end}#vbPow{bottom:30px}#vbStick{bottom:calc(24px + env(safe-area-inset-bottom))}#vbCall{font-size:13px}}`;
document.head.append(css);
{const d=document.createElement('div');d.id='vb';d.innerHTML='<div id="vbPad"></div><div id="vbDot"></div><div id="vbFind" hidden><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3 27 25 15 19 3 25z"/></svg></div><div id="vbTop"><b id="vbUs"></b><span id="vbScore" aria-live="polite"></span><b id="vbThem"></b><span id="vbCall"></span></div><div id="vbOpt"><button id="vbFol">Follow ball<kbd>T</kbd></button><button id="vbView">View<kbd>V</kbd></button><button id="vbStop">Pause<kbd>P</kbd></button></div><div id="vbPow" hidden><i></i></div><div id="vbStick" aria-hidden="true"><i></i></div>'
  +'<div id="vbKit"><div id="vbBtns"><button id="vbOver">Over the net<kbd>Right click</kbd></button><button id="vbJump">Jump<kbd>Space</kbd></button></div><div id="vbHit" aria-hidden="true"><i>Hit</i></div></div>';
$('hud').insertBefore(d,$('hud').firstChild);}

/* ----- the player's own arms, in first person ----- */
// Where the hands are: [seconds, right hand, left hand], each hand [place, where the fingers point, where the palm faces], seen from the eyes. x is outward for both.
const HANDS={
  ready:[[0,[[.25,-.36,-.62],[-.25,.45,-.85],[-.7,.35,-.2]]]],
  bump:[[0,[[.16,-.3,-.62],[-.1,.1,-1],[-.9,.4,0]]],[.12,[[.045,-.36,-.72],[0,-.3,-1],[-1,.15,.1]]],[.28,[[.045,-.12,-.78],[0,.05,-1],[-1,.15,.1]]],[.6,[[.25,-.36,-.62],[-.25,.45,-.85],[-.7,.35,-.2]]]],
  set:[[0,[[.17,.02,-.5],[-.3,.85,-.3],[-.2,.35,-.9]]],[.14,[[.14,.12,-.48],[-.3,.85,-.2],[-.15,.4,-.9]]],[.3,[[.13,.3,-.6],[-.15,.8,-.6],[-.1,.1,-1]]],[.65,[[.25,-.36,-.62],[-.25,.45,-.85],[-.7,.35,-.2]]]],
  spike:[[0,[[.3,.2,-.25],[-.1,1,.2],[-.1,.1,-1]],[[.16,.24,-.62],[0,1,-.2],[0,.1,-1]]],[.12,[[.1,.26,-.6],[-.05,.8,-.6],[-.05,-.5,-.9]],[[.2,-.1,-.6],[-.2,.5,-.8],[-.6,0,-.6]]],[.3,[[-.02,-.26,-.7],[-.1,-.5,-.9],[0,-.9,.3]],[[.26,-.36,-.6],[-.25,.4,-.85],[-.7,.35,-.2]]],[.6,[[.25,-.36,-.62],[-.25,.45,-.85],[-.7,.35,-.2]]]],
  block:[[0,[[.18,.1,-.56],[-.1,1,-.1],[0,0,-1]]],[.15,[[.15,.27,-.58],[-.1,1,-.15],[0,-.1,-1]]],[.7,[[.15,.27,-.58],[-.1,1,-.15],[0,-.1,-1]]]],
  hold:[[0,[[.24,-.3,-.56],[-.3,.7,-.6],[-.5,.2,-.6]],[[.1,-.3,-.62],[-.15,.1,-1],[-.1,1,.1]]]]};
HANDS.serve=HANDS.spike;
const arms=new THREE.Group();arms.visible=false;X.fpScene.add(arms);
let hands=null;
function armsMake(h){
  arms.clear();hands=null;if(!X.fpOwn(h))return;const b=X.buildHero(Object.assign({},h,{unarmed:true,bare:false})),H=X.fpHands(b.g);
  for(let i=X.mixers.length-1;i>=0;i--)if(X.mixers[i].g===b.g)X.mixers.splice(i,1);if(!H)return;
  const keep=new Set();for(const a of[H.right,H.left])a.up.traverse(o=>keep.add(o));X.brighten(b.g,h.race);for(const m of b.mats)if(m.color)m.color.multiplyScalar(.85);
  b.g.traverse(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh)o.geometry=X.fpCut(o,keep,'both');else{let p=o;while(p&&!keep.has(p))p=p.parent;if(!p)o.visible=false;}});
  b.g.rotation.y=Math.PI;arms.add(b.g);b.g.updateMatrixWorld(true);hands=H;
}
const v3=(a,m,w=1)=>new THREE.Vector3(a[0]*m*w,a[1],a[2]);
function armsStep(){
  arms.visible=!opt.view&&!!hands;if(!arms.visible)return;
  const K=HANDS[M.hand]||HANDS.ready,t=M.handT;let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],k=b===a?0:X.ease(clamp((t-a[0])/(b[0]-a[0]),0,1)),w=X.wCam.aspect<1?.62:1,bob=M.me.go>.6?Math.sin(M.t*11)*.012:Math.sin(M.t*2)*.004;
  if(b===a&&M.hand!=='ready'&&M.hand!=='hold'&&M.hand!=='block'){M.hand='ready';M.handT=0;}
  for(const m of[1,-1]){const A=m>0?hands.right:hands.left,p=a[m>0?1:2]||a[1],q=b[m>0?1:2]||b[1],now=[0,1,2].map(j=>{const s=v3(p[j],m,j?1:w),e=v3(q[j],m,j?1:w);return s.lerp(e,k);});
    // what was shown a moment ago is followed rather than jumped away from
    const was=M.shown[m]||(M.shown[m]=now.map(o=>o.clone()));now.forEach((o,j)=>was[j].lerp(o,M.soft));const at=was[0].clone();at.y+=bob*(m>0?1:.8);
    const from=(x,y,z)=>{A.up.position.copy(A.up.parent.worldToLocal(new THREE.Vector3(x,y,z)));A.up.updateMatrixWorld(true);},reach=()=>X.fpProp(A,at,was[1].clone().normalize(),was[2].clone().normalize(),new THREE.Vector3(.55*m,-1,.15));
    const s=[.19*m*w,-.34+.4*Math.max(0,at.y),.12];from(...s);reach();if(A.miss.length()>.01){from(s[0]+A.miss.x,s[1]+A.miss.y,s[2]+A.miss.z);reach();}if(A.rig)A.rig.apply('fist',M.hand==='bump'?.35:.12);}
}
const hand=(k,t=0)=>{M.hand=k;M.handT=t;};

/* ----- one match -----
   o: root (the court's group in the world), me and mate and foes (what to draw), names, points, level (0 to 2), speed, power and touch of the player. Resolves with {won, us, them}. */
function play(o){
  const man=(who,side,u,v,name)=>{const F=figure(who,o.moves);F.g.rotation.y=side>0?Math.PI:0;o.root.add(F.g);return Object.assign(F,{side,u,v,y:0,vy:0,home:[u,v],to:null,go:0,name,wait:0,plan:null});};
  const me=man(o.me,1,-1.8,4.8,o.names[0]),mate=man(o.mate,1,1.8,4.6,o.names[1]),f1=man(o.foes[0],-1,1.7,-4.6,o.names[2]),f2=man(o.foes[1],-1,-1.7,-4.6,o.names[3]);me.human=true;
  return new Promise(end=>{
    M={o,me,mate,men:[me,mate,f1,f2],us:0,them:0,phase:'serve',serving:me,turn:{1:0,'-1':0},b:{u:0,v:0,y:1,vu:0,vv:0,vy:0},last:0,who:null,count:0,t:0,rest:0,power:-1,yaw:0,pitch:0,aim:{u:0,v:-5},press:0,over:0,hand:'ready',handT:0,shown:{},soft:1,stick:null,look:null,keys:new Set(),lookX:0,lookY:0,paused:false,done:false,end,call:'',hud:{},trail:[],
      ball:ballMesh(),shade:spot(0,.24,0x2a1c08,.45),land:spot(.34,.46,0xffc030,.95),mark:spot(.3,.42,0x4fe0ff,.9),dot:spot(0,.09,0x4fe0ff,.9),lv:LEVEL[clamp(o.level|0,0,2)]};
    o.root.add(M.ball,M.shade,M.land,M.mark,M.dot);armsMake(o.me);document.body.classList.add('volley');$('vbUs').textContent=o.names[0]+' and '+o.names[1];$('vbThem').textContent=o.names[2]+' and '+o.names[3];
    show();toServe(me);
  });
}
function close(){
  if(!M)return;unlock();for(const p of M.men)M.o.root.remove(p.g);M.o.root.remove(M.ball,M.shade,M.land,M.mark,M.dot);arms.clear();hands=null;arms.visible=false;document.body.classList.remove('volley');M=null;
}
const mates=p=>M.men.find(q=>q!==p&&q.side===p.side),team=s=>M.men.filter(q=>q.side===s);
function toServe(p){
  Object.assign(M,{phase:'serve',serving:p,count:0,last:p.side,who:null,power:-1,rest:p.human?0:1.5,press:0,over:0,call:p.human?(touch?'Your serve. Hold on the right, then let go':'Your serve. Hold the mouse button, then let go'):p.name+' serves'});
  for(const q of M.men){q.to=q.home.slice();q.plan=null;q.wait=0;q.y=q.vy=0;}if(!p.human&&M.t){M.me.u=M.me.home[0];M.me.v=M.me.home[1];}p.to=[p.side*1.2,p.side*(C.L+.7)];
  if(p.human){p.u=p.to[0];p.v=p.to[1];hand('hold');M.yaw=0;M.pitch=-.05;}else hand('ready');
}
// Somebody hits the ball: whoever did, how it was done, and what is heard and seen.
function hit(p,move,hard){
  const b=M.b;if(M.last!==p.side||M.phase==='serve')M.count=0;M.count++;M.last=p.side;M.who=p;M.phase='rally';M.touched=M.t;M.hard=!!hard;X.thud(hard?1:.6,hard);const w=M.o.root.localToWorld(new THREE.Vector3(b.u,b.y,b.v));X.burst(w.x,w.y,w.z,0xffe9b8,hard?14:5,hard?3:1.6,.35);
  if(p.human){hand(move==='dive'?'bump':move,move==='bump'||move==='set'?.12:.08);if(hard)M.shake=.5;}
  // everyone thinks again about who takes it
  for(const q of M.men){q.plan=null;q.wait=q.side!==p.side?(hard?M.lv.late*(q.side>0?.7:1):.12):.05;}M.press=M.over=0;
}
const off=n=>(R()+R()+R()-1.5)*n*1.3;
// Over the net from here, to a spot on the other half. spike: struck down from a jump.
function attack(p,u,v,spike,miss){
  u+=off(miss);v+=off(miss);if(spike)drive(M.b,u,v,p.human?9.5+M.o.power*5:M.lv.drive*(p.side>0?.9:1));else lob(M.b,u,v,C.r,Math.max(4.4,M.b.y+1.2));
}
// Where a ball should go to be hard to get: of a few places in the other half, the one furthest from anybody there.
function gap(side){
  let best=null,d=-1;for(let i=0;i<5;i++){const u=(R()*2-1)*(C.W-.6),v=-side*(1.8+R()*(C.L-2.5)),k=Math.min(...team(-side).map(q=>Math.hypot(q.u-u,q.v-v)));if(k>d){d=k;best=[u,v];}}return best;
}
/* What the partner and the opponents do. Whose ball it is follows from who hit it last: the nearest one takes the first ball, and after that they take turns. */
function whose(side){
  const l=team(side);if(M.last===side&&M.who)return l.find(q=>q!==M.who);const t=dropTo(M.b,.9),at=fly(M.b,Math.max(0,t)),far=q=>Math.hypot(q.u-at.u,q.v-at.v)-(q.human?.35:0);return far(l[0])<=far(l[1])?l[0]:l[1];
}
function think(p,dt){
  if(M.phase!=='rally'){if(!p.to)p.to=p.home.slice();return;}
  const b=M.b,side=p.side,t0=dropTo(b,C.r),end=t0<0?b:fly(b,t0),ours=end.v*side>0;p.wait-=dt;if(p.wait>0)return;
  if(!ours){// the ball is theirs: back to the middle of one's own half, or up at the net if they are about to spike it
    p.to=p.home.slice();const near=M.count===2&&M.last===-side&&Math.abs(end.v)<3;if(near&&!p.plan){p.plan={block:p===team(side).sort((x,y)=>Math.abs(x.v)-Math.abs(y.v))[0]&&R()<(side>0?.35:M.lv.block)};}if(p.plan&&p.plan.block)p.to=[clamp(end.u,-C.W+.4,C.W-.4),side*.6];return;}
  if(M.count>=3&&M.last===side||whose(side)!==p){const c=M.last===side?M.count:0;p.to=c===0?[clamp(end.u*.4+(end.u>0?-1:1),-2.6,2.6),side*2]:[clamp(p.u,-2.6,2.6),side*(c===1?3.4:4)];
    // a ball that is flying out is left alone, and so is one that is somebody else's
    return;}
  if(p.human)return;
  if(M.last!==side&&(Math.abs(end.u)>C.W+.35||Math.abs(end.v)>C.L+.35)&&!p.plan){p.plan={leave:R()<.8};}if(p.plan&&p.plan.leave)return;
  const c=M.last===side?M.count:0,move=c===0?'bump':c===1?'set':'spike',h=move==='bump'?.95:move==='set'?2.25:3.05;let t=dropTo(b,h),how=move;if(t<0){how='bump';t=dropTo(b,.95);}if(t<0)t=.05;
  const at=fly(b,t),back=how==='bump'?.45:.28;p.to=[clamp(at.u,-C.W-C.out,C.W+C.out),side*clamp(at.v*side+back,.4,C.L+C.out)];
  const lead=MOVES[how][1];if(!p.swung&&t<lead){p.swung=true;p.play(how,lead-t);}if(how==='spike'&&t<.42&&p.y===0&&p.vy===0&&Math.hypot(p.u-p.to[0],p.v-p.to[1])<1.2)p.vy=3.2;
  if(t>.03)return;const d=Math.hypot(p.u-at.u,p.v-at.v);if(d>2.1)return;if(d>1.15){if(how!=='bump')how='bump';p.play('dive',MOVES.dive[1]);}
  p.swung=false;const miss=M.lv.off*(side>0?.7:1)*(d>1.15?1.9:1);b.y=Math.max(b.y,.4);
  if(c===0){const slip=side<0&&R()<M.lv.slip*(M.hard?1:1/6);hit(p,how);if(slip){lob(b,p.u+(R()<.5?-1:1)*(3+3*R()),p.v+side*(1+4*R()),1,3+R());return;}lob(b,clamp(p.u*.4,-2,2)+off(miss*.7),side*(1.7+Math.abs(off(miss*.6))),2.2,4.6+R()*.5);}
  else if(c===1){const q=mates(p);hit(p,how);lob(b,clamp(q.u,-2.6,2.6)+off(miss*.5),side*1.35+off(miss*.25),q.human?2.2:3,4.9);}
  else{const spike=how==='spike'&&d<1.15&&!(side<0&&R()<M.lv.soft),[u,v]=gap(side);hit(p,how,spike);attack(p,u,v,spike,miss);}
}
/* The player. Pressing hit counts for a moment, so it can come a little early. What it does depends on the ball: a pass to the partner, a set for them, or over the net. */
function reach(p){const b=M.b,up=b.y-p.y;return{d:Math.hypot(b.u-p.u,b.v-p.v),up};}
const mine=()=>M.phase==='rally'&&M.who!==M.me&&!(M.last===1&&M.count>=3);
function swing(dt){
  const p=M.me,b=M.b;M.press-=dt;M.over-=dt;if(!mine()||M.press<=0&&M.over<=0)return;const{d,up}=reach(p),c=M.last===1?M.count:0,far=C.reach*(up<1.3?1.15:1);
  // too high for now: up after it, when that is how it goes over the net
  const t=dropTo(b,p.y+C.high);if(up>C.high&&p.y===0&&p.vy===0&&(c===2||M.over>0)&&b.v<4&&d<2.4&&t>0&&t<.75){p.vy=3.5;M.press=Math.max(M.press,M.over>0?0:.5);if(M.over>0)M.over=.5;return;}
  if(d>far||up>C.high||up<-.1||b.v<0)return;
  const over=c===2||M.over>0,spike=over&&p.y>.12&&b.y>C.net-.05&&up>1.5,low=up<1.55,move=spike?'spike':low?(d>1.25&&b.y<.8?'dive':'bump'):'set',miss=(.12+d*.32)*(1.25-M.o.touch*.7);
  p.play(move,MOVES[move][1]);b.y=Math.max(b.y,.4);hit(p,move,spike);
  if(over)attack(p,M.aim.u,M.aim.v,spike,miss);
  else if(c===0)lob(b,clamp(p.u*.3,-1.6,1.6)+off(miss),1.7+off(miss*.5),2.2,4.8);
  else lob(b,clamp(mates(p).u,-2.4,2.4)+off(miss*.6),1.4,3,5);
}
function serve(p,u,v,miss,top){
  const b=M.b;b.u=p.u+(p.human?.2:0);b.v=p.v-p.side*.35;b.y=2.35;hit(p,'serve');M.count=0;M.who=null;lob(b,u+off(miss),v+off(miss),C.r,top);
}
function jump(p){if(p.y===0&&p.vy===0&&M.phase!=='serve'){p.vy=3.5;p.play('block');if(p.human&&(M.b.v<0||M.last<0))hand('block');X.noise(.08,.12,500);}}
function point(side,why){
  if(M.phase!=='rally')return;M.phase='dead';M.rest=1.9;M.why=why;if(side>0)M.us++;else M.them++;const n=M.o.points,hi=Math.max(M.us,M.them),lo=Math.min(M.us,M.them);M.done=hi>=n&&(hi-lo>=2||hi>=n+4);M.next=side;
  X.tone('square',2300,2250,.09,.05);X.tone('square',2300,2250,.22,.05,.14);X.toast(side>0?'Your point':'Their point',why,1500);M.call='';
  for(const p of team(side))p.play('cheer');for(const p of M.men){p.to=null;p.plan=null;p.swung=false;}
}
function step(dt){
  const b=M.b,me=M.me;M.t+=dt;M.handT+=dt;M.shake=Math.max(0,(M.shake||0)-dt*2);
  // moving: the partner and the opponents to where they want to be, the player to where the stick or the keys say
  const K=c=>M.keys.has(c)?1:0;let mx=K('KeyD')+K('ArrowRight')-K('KeyA')-K('ArrowLeft'),mz=K('KeyS')+K('ArrowDown')-K('KeyW')-K('ArrowUp');if(M.stick){mx+=M.stick.x;mz+=M.stick.y;}const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
  for(const p of M.men){
    let gu=0,gv=0;const top=p.human?M.o.speed:p.side>0?4.6:M.lv.speed;
    if(!p.human){if(p.air===undefined)p.air=0;think(p,dt);if(p.to){const du=p.to[0]-p.u,dv=p.to[1]-p.v,d=Math.hypot(du,dv);if(d>.07){const s=Math.min(top,d/Math.max(dt,.12));gu=du/d*s;gv=dv/d*s;}}}
    else if(M.phase!=='serve'||M.serving!==p){const y=follows()?0:M.yaw,s=Math.sin(y),c=Math.cos(y);gu=(c*mx+s*mz)*top;gv=(-s*mx+c*mz)*top;
      // with the stick at rest, the last steps to a ball that is the player's own come by themselves
      if(ml<.15&&mine()&&whose(1)===p){const t=dropTo(b,1.2),at=t>0?fly(b,t):b;if(at.v>-.3){const du=at.u-p.u,dv=at.v+.4-p.v,d=Math.hypot(du,dv);if(d>.12&&d<2.6){const s=Math.min(top*.8,d*4);gu=du/d*s;gv=dv/d*s;}}}}
    const k=1-Math.exp(-dt*(p.y>0?2:10));p.su=(p.su||0)+(gu-(p.su||0))*k;p.sv=(p.sv||0)+(gv-(p.sv||0))*k;p.u=clamp(p.u+p.su*dt,-C.W-C.out,C.W+C.out);p.v=p.side*clamp((p.v+p.sv*dt)*p.side,.42,C.L+C.out);
    if(p.vy||p.y>0){p.y+=p.vy*dt;p.vy-=9*dt;if(p.y<=0){p.y=p.vy=0;if(p.human)X.noise(.07,.14,500);if(p.human&&M.hand==='block')hand('ready');}}
    p.go=Math.hypot(p.su,p.sv);
    // two of a team do not stand in one another
    const q=mates(p);if(!p.human){const du=p.u-q.u,dv=p.v-q.v,d=Math.hypot(du,dv)||.01;if(d<.8){p.u+=du/d*(.8-d)*.3;p.v+=dv/d*(.8-d)*.3;}}
    p.g.position.set(p.u,p.y,p.v);const base=p.side>0?Math.PI:0,ang=p.go>1.2&&p.busy<=0?Math.atan2(p.su,p.sv):M.phase==='rally'?Math.atan2(b.u-p.u,b.v-p.v-p.side*2):base;
    // forwards or sideways they turn into the run; away from the net they step back with their eyes on the ball
    const away=p.go>1.2&&p.busy<=0&&p.sv*p.side>Math.abs(p.su)*.8,want=away?ang+Math.PI:ang,d=((want-p.g.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;p.g.rotation.y+=d*Math.min(1,dt*9);p.step(dt,p.y>0?0:p.go,away?-1:1);}
  me.g.visible=opt.view;
  if(M.phase==='serve'){const p=M.serving,s=p.side;
    if(p.human){if(M.power>=0){M.up=(M.up||0)+dt;const k=(M.up*.85)%2;M.power=k>1?2-k:k;}const e=M.yaw,on=opt.view;b.u=p.u+(on?-.3:-.16*Math.cos(e)-Math.sin(e)*.95);b.v=p.v+(on?-.35:.16*Math.sin(e)-Math.cos(e)*.95);b.y=on?1.15:C.eye-.42;}
    else{b.u=p.u+.25;b.v=p.v-s*.3;b.y=1.2;M.rest-=dt;if(M.rest<MOVES.serve[1]&&!p.swung){p.swung=true;p.play('serve');}if(p.swung)b.y=1.2+1.5*Math.sin(clamp((MOVES.serve[1]-M.rest)/MOVES.serve[1],0,1)*Math.PI*.8);
      if(M.rest<=0&&Math.hypot(p.u-p.to[0],p.v-p.to[1])<1){p.swung=false;const u=(R()*2-1)*2.8,v=-s*(3.4+R()*3);serve(p,u,v,M.lv.off*.8*(s>0?.6:1),5.2-(M.o.level|0)*.6);return;}}
    b.vu=b.vv=b.vy=0;return;}
  if(M.phase==='dead'){M.rest-=dt;if(b.y>C.r||b.vy>0){b.vy-=C.g*dt;b.u+=b.vu*dt;b.v+=b.vv*dt;b.y+=b.vy*dt;if(b.y<C.r){b.y=C.r;b.vy=Math.abs(b.vy)>1?-b.vy*.32:0;b.vu*=.5;b.vv*=.5;}}
    if(M.rest<=0){if(M.done)return finish(M.us>M.them);const s=M.next;M.turn[s]^=1;toServe(team(s)[M.turn[s]]);}return;}
  if(M.phase!=='rally')return;
  swing(dt);
  const v0=b.v,y0=b.y,u0=b.u;b.u+=b.vu*dt;b.v+=b.vv*dt;b.y+=b.vy*dt-C.g*dt*dt/2;b.vy-=C.g*dt;
  if(v0*b.v<0){const k=v0/(v0-b.v),y=y0+(b.y-y0)*k,u=u0+(b.u-u0)*k,from=Math.sign(v0);
    if(y<C.net+C.r*.7&&Math.abs(u)<C.W+.55){b.v=from*.12;b.vv=from*.35;b.vu*=.3;b.vy=Math.min(b.vy,0)*.3;X.noise(.16,.18,1200);}
    else{// a block: somebody of the other team is up at the net, where the ball comes over
      const q=team(-from).find(q=>q.y>.18&&Math.abs(q.v)<1.35&&Math.abs(q.u-u)<.75&&y<2.5+q.y&&M.last===from&&Math.abs(b.vv)>5);
      if(q){hit(q,'block',true);M.count=0;M.who=null;b.v=-from*.15;b.y=y;b.vu=b.vu*.4+off(.8);b.vv=from*(2.5+3*R());b.vy=-1+R();X.toast(q.side>0?'Blocked!':'They block it','',800);}
      else if(M.last===from&&!M.done)M.count=Math.max(M.count,1);}}
  if(b.y<=C.r){b.y=C.r;const inside=Math.abs(b.u)<=C.W+C.r&&Math.abs(b.v)<=C.L+C.r,s=Math.sign(b.v)||1;const w=M.o.root.localToWorld(new THREE.Vector3(b.u,.1,b.v));X.burst(w.x,w.y,w.z,0xe8cf98,26,2.6,.6);X.noise(.18,.3,420);
    if(inside)point(-s,s>0?(M.last>0?'Into your own half':'It lands in your half'):M.last<0?'Into their own half':'It lands in their half');else point(-M.last,M.last>0?'Your ball is out':'Their ball is out');b.vy=1.6;b.vu*=.4;b.vv*=.4;return;}
  if(Math.abs(b.u)>16||Math.abs(b.v)>22)point(-M.last,'Out');
}
// What the player is told: whose ball it is, and whether they can reach it now.
function tell(){
  M.can=false;if(M.phase!=='rally')return;const b=M.b,t=dropTo(b,C.r),at=t>0&&fly(b,t),c=M.last===1?M.count:0,yours=mine()&&at&&at.v>0&&whose(1)===M.me,r=reach(M.me);
  M.call=!at||at.v<0?'':Math.abs(at.u)>C.W+.3||at.v>C.L+.3?(M.last<0?'Going out':''):yours?(c===0?'Yours. Pass it':c===1?'Yours. Set it up':'Yours. Put it over'):M.last===1&&M.count>=3?'':M.mate.name+' has it';
  M.can=yours&&r.d<C.reach&&r.up<C.high+(c===2?.7:0);
}
function finish(won){if(M.over2)return;M.over2=true;M.paused=true;unlock();won?X.sfx.win():X.sfx.lose();M.end({won,us:M.us,them:M.them});}

/* ----- what the player sees ----- */
function look(dt){
  const me=M.me,b=M.b,f=follows();
  if(f){// the view follows the ball by itself, and the right thumb or the mouse moves the ring that says where to hit it
    const t=M.phase==='rally'?b:{u:M.aim.u*.5,v:-4,y:1.6},du=t.u-me.u,dv=Math.min(t.v-me.v,-1.2),d=Math.hypot(du,dv),k=1-Math.exp(-dt*(M.phase==='rally'?7:4)),y=clamp(Math.atan2(-du,-dv),-1.05,1.05),e=clamp(Math.atan2(t.y-C.eye-me.y,d)*.68,-.35,.95);
    M.yaw+=(y-M.yaw)*k;M.pitch+=(e-M.pitch)*k;const s=M.look;if(s){M.aim.u+=s.x*7*dt;M.aim.v+=s.y*8*dt;}M.aim.u+=-M.lookX*4;M.aim.v+=-M.lookY*6;}
  else{if(M.look){M.yaw-=M.look.x*2.6*dt;M.pitch-=M.look.y*1.6*dt;}M.yaw=clamp(M.yaw+M.lookX,-2.4,2.4);M.pitch=clamp(M.pitch+M.lookY,-1.1,1.35);
    // the ring is where the player looks on the other half; with the eyes on the sky it keeps its depth
    const dx=-Math.sin(M.yaw),dz=-Math.cos(M.yaw),e=C.eye+me.y;if(M.pitch<-.03&&dz<-.1){const t=e/Math.tan(-M.pitch);if(me.v+dz*t<-.4)M.aim.v=me.v+dz*t;}if(dz<-.1)M.aim.u=me.u+dx*(M.aim.v-me.v)/dz;}
  M.lookX=M.lookY=0;M.aim.u=clamp(M.aim.u,-C.W+.25,C.W-.25);M.aim.v=clamp(M.aim.v,-C.L+.3,-1.2);
  const p=new THREE.Vector3(me.u,C.eye+me.y+Math.sin(M.t*11)*(me.go>.6&&!me.y?.03:0),me.v);if(opt.view){p.y=2.5+me.y*.6;p.x+=Math.sin(M.yaw)*3.4+.4*Math.cos(M.yaw);p.z+=Math.cos(M.yaw)*3.4;}
  X.wCam.position.copy(M.o.root.localToWorld(p));X.wCam.rotation.set(M.pitch+(R()-.5)*M.shake*.03,M.yaw+M.o.root.rotation.y,0);X.wCam.updateMatrixWorld();
}
function draw(dt){
  const b=M.b,me=M.me;look(dt);M.soft=1-Math.exp(-dt*26);armsStep();
  M.ball.position.set(b.u,b.y,b.v);M.ball.rotation.x-=b.vv*dt*1.6;M.ball.rotation.z-=b.vu*dt*1.6;const serveNow=M.phase==='serve'&&M.serving===me;
  M.shade.position.set(b.u,.05,b.v);M.shade.scale.setScalar(clamp(1.5-b.y*.12,.6,1.5));
  const t=M.phase==='rally'?dropTo(b,C.r):-1,at=t>0&&fly(b,t),mineNow=mine()&&at&&at.v>0&&whose(1)===me;M.land.visible=!!at&&at.v>-.2;if(at){M.land.position.set(at.u,.06,at.v);M.land.scale.setScalar(.8+clamp(t,0,2)*.75);M.land.material.color.setHex(mineNow?0x4fe0ff:0xffc030);}
  M.mark.visible=M.dot.visible=serveNow||mine()&&(at&&at.v>0);M.mark.position.set(M.aim.u,.06,M.aim.v);M.dot.position.copy(M.mark.position);
  X.updParticles(dt);X.torch();for(const f of X.turners())f(dt);X.renderer.render(X.world,X.wCam);if(!opt.view&&hands){X.renderer.autoClear=false;X.renderer.clearDepth();X.renderer.render(X.fpScene,X.fpCam);X.renderer.autoClear=true;}
  hud(serveNow);
}
function hud(serveNow){
  const H=M.hud,set=(id,v,f)=>{if(H[id]!==v){H[id]=v;f($(id),v);}},txt=(id,v)=>set(id,v,(e,t)=>{e.textContent=t;});
  txt('vbScore',M.us+' : '+M.them);txt('vbCall',X.named(M.call));$('vbCall').className=M.call.startsWith('You')?'mine':'';
  set('vbPow',serveNow&&M.power>=0?Math.round(M.power*100):null,(e,v)=>{e.hidden=v==null;if(v!=null)e.firstChild.style.left=v+'%';});set('vbHit',M.can?'now':'',(e,v)=>{e.className=v;});set('vbDot',!follows(),(e,v)=>{e.hidden=!v;});
  // an arrow at the edge of the screen for a ball that is out of sight
  const p=M.ball.getWorldPosition(new THREE.Vector3()).project(X.wCam),w=innerWidth,h=innerHeight,behind=p.z>1;let x=p.x,y=p.y;if(behind){x=-x;y=-y;}const out=M.phase==='rally'&&(behind||Math.abs(x)>1.04||Math.abs(y)>1.04);
  set('vbFind',out?[Math.round(Math.atan2(x*w,y*h)*30)/30,Math.round(clamp(x/Math.max(Math.abs(x),Math.abs(y)),-1,1)*50),Math.round(clamp(y/Math.max(Math.abs(x),Math.abs(y)),-1,1)*50)].join(' '):'',(e,v)=>{e.hidden=!v;if(!v)return;const[a,q,r]=v.split(' ');e.style.transform='translate('+(w/2+q/50*(w/2-30))+'px,'+(h/2-r/50*(h/2-140))+'px) rotate('+a+'rad)';});
}
function frame(dt){if(!M)return;if(!M.paused){const n=Math.ceil(dt/.02);for(let i=0;i<n&&M&&!M.paused;i++){step(dt/n);if(M)tell();}}if(M)draw(M.paused?0:dt);}

/* ----- controls ----- */
const idle=()=>!M||M.paused;
function down(over){if(idle())return;if(M.phase==='serve'){if(M.serving===M.me&&M.power<0){M.power=0;M.up=0;}return;}if(over)M.over=.42;else M.press=.42;if(M.me.y>0)hand('block');}
function release(){
  if(idle()||M.phase!=='serve'||M.serving!==M.me||M.power<0)return;const k=M.power;M.power=-1;M.me.play('serve',MOVES.serve[1]);
  // the bar is how deep it goes: too little falls into the net, too much flies out
  const v=k<.38?1.2-k*3:-(1.6+(k-.38)/.5*(C.L-2.3)),miss=.3*(1.2-M.o.touch*.6);serve(M.me,M.aim.u,v,miss,k<.38?2.6:4.6);
}
async function pause(){
  if(idle())return;const m=M;m.paused=true;m.keys.clear();m.stick=m.look=null;unlock();
  const n=await X.say('Paused',[touch?'The left thumb runs. The right thumb slides the blue ring to where the ball should go, and every time you let go you hit.':'WASD runs, the mouse aims, and a click hits. Hold and let go to serve.',
    'Your side has three touches, and nobody may hit twice in a row. The first is a pass to your partner and the second sets the ball up. The third goes over the net, to the blue ring. Hit a high ball near the net and you jump and spike it. '+(touch?'Over the net':'A right click')+' sends it over early.',
    'Jump at the net while they spike to block. The ring on your own half shows where the ball comes down: blue when it is yours.'],['Back to the game','Give up']);
  if(M!==m)return;m.paused=false;if(n===1)finish(false);
}
function key(e){
  if(idle())return;const c=e.code;if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(c))M.keys.add(c);else if(e.repeat);else if(c==='Space')jump(M.me);else if(c==='KeyF'||c==='Enter')down(false);else if(c==='KeyE')down(true);else if(c==='KeyT')setFollow();else if(c==='KeyV')setView();else if(c==='KeyP'||c==='Escape')pause();else return;e.preventDefault();
}
addEventListener('keyup',e=>{if(!M)return;M.keys.delete(e.code);if(e.code==='KeyF'||e.code==='Enter')release();});
function show(){$('vbFol').setAttribute('aria-pressed',follows());$('vbView').setAttribute('aria-pressed',opt.view);}
function setFollow(){opt.follow=follows()?'0':'1';X.store('vbfollow',opt.follow);show();X.toast(follows()?'The view follows the ball':'You turn the view yourself','',1200);}
function setView(){opt.view=!opt.view;X.store('vbview',opt.view?'1':'0');show();}
const canvas=X.renderer.domElement,locked=()=>!!M&&document.pointerLockElement===canvas;
function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
function lock(){
  if(locked()||noLock)return;const no=()=>{if(!noLock){noLock=true;X.toast('Drag to aim','Let go to hit. This window cannot hold the mouse',3000);}};if(!canvas.requestPointerLock)return no();try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(e=>{if(e&&e.name!=='SecurityError')no();});}catch(e){no();}
}
document.addEventListener('pointerlockchange',()=>{heldAt=performance.now();if(M&&!M.paused&&!locked())pause();});
document.addEventListener('mousemove',e=>{if(idle()||!locked()||performance.now()-heldAt<60)return;M.lookX-=clamp(e.movementX,-300,300)*.0022;M.lookY-=clamp(e.movementY,-300,300)*.0022;});
document.addEventListener('mousedown',e=>{if(idle()||!locked())return;down(e.button===2);});document.addEventListener('mouseup',()=>{if(M&&locked())release();});
addEventListener('blur',()=>{if(M)pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&M)pause();});
{const pad=$('vbPad'),base=$('vbStick'),knob=base.firstElementChild,ring=$('vbHit'),held=new Map(),SPAN=52;
  pad.addEventListener('contextmenu',e=>e.preventDefault());
  pad.addEventListener('pointerdown',e=>{e.preventDefault();X.initAudio();if(idle())return;
    if(e.pointerType==='mouse'){if(touch){touch=false;document.body.classList.remove('touch');show();}if(!noLock)return lock();}else if(!touch){touch=true;document.body.classList.add('touch');show();}
    try{pad.setPointerCapture(e.pointerId);}catch(_){}const left=e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&![...held.values()].some(o=>o.left);held.set(e.pointerId,{left,x:e.clientX,y:e.clientY,mouse:e.pointerType==='mouse',over:e.button===2});
    if(left){base.style.cssText='left:'+(e.clientX-60)+'px;top:'+(e.clientY-60)+'px;bottom:auto';}else if(M.phase==='serve')down();});
  pad.addEventListener('pointermove',e=>{const o=held.get(e.pointerId);if(!o||idle())return;const dx=e.clientX-o.x,dy=e.clientY-o.y;if(o.mouse){M.lookX-=dx*.005;M.lookY-=dy*.005;o.x=e.clientX;o.y=e.clientY;return;}
    let x=dx/SPAN,y=dy/SPAN;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}if(o.left){knob.style.transform='translate('+x*42+'px,'+y*42+'px)';M.stick=d<.14?null:{x,y};}else{ring.firstElementChild.style.transform='translate('+x*20+'px,'+y*20+'px)';M.look=d<.14?null:{x,y};}});
  const drop=e=>{const o=held.get(e.pointerId);if(!o)return;held.delete(e.pointerId);if(o.left){base.style.cssText='';knob.style.transform='';if(M)M.stick=null;return;}ring.firstElementChild.style.transform='';if(!M)return;M.look=null;if(e.type==='pointercancel'){M.power=-1;return;}if(M.phase==='serve')release();else down(o.over);};
  for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,drop);
  for(const[id,fn]of[['vbOver',()=>down(true)],['vbJump',()=>jump(M.me)],['vbFol',setFollow],['vbView',setView],['vbStop',pause]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();X.initAudio();if(!idle())fn();});}
return{C,MOVES,court,rally,play,close,frame,key,pause,step,tell,get match(){return M;}};
};
