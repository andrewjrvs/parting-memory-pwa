// Port Titan beach volleyball: the court, and the people who keep a rally going on it. This is the place "beachvolley" in a floor's legend.
// Used by index.html, which hands over what it needs from the game: PT_BEACHBALL(X) returns {court, rally}.
// A story that wants a match the crew can play brings it along as a mini-game (minigames.js), as "A Day at Halcyon Beach" does: tools/beach/volleyball.js.
//
// Everything runs in the court's own frame: u to the right, v away from the net and y up, in world units, four to a tile.
// The court reaches two and a half tiles from its middle along v, and one and a half along u, sand around the lines included. Keep those tiles free.
window.PT_BEACHBALL=X=>{
'use strict';
const{THREE,R}=X,TAU=Math.PI*2;
// L and W: half the court, along and across. net: its height. r: the ball. g: gravity, lighter than real so that there is time to run.
const C={L:7.6,W:3.8,net:2.45,r:.17,g:7.6};
// The story animation of each move, when in it the ball is hit, and the nearest one of the game's own if the story has no such animation.
const MOVES={ready:['volley-ready',0,'wait'],bump:['volley-bump',.3,'attack_punch'],set:['volley-set',.3,'attack_throw'],spike:['volley-spike',.42,'attack_throw']};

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

/* ---------- the people ---------- */
function act(F,){
  // plays one of MOVES from the start, or from a moment in it. The next step waits until it is over
  F.play=(m,from=0)=>{if(!F.b||!F.b.pose)return;const id=MOVES[m][0];F.want='';F.busy=X.playStory(F.b,id,from,MOVES.ready[0])||(F.b.pose(MOVES[m][2]),.8);};
  // runs, steps sideways or waits. go: units a second, ahead: -1 when backwards
  F.step=(dt,go,ahead=1)=>{F.busy-=dt;if(!F.b||!F.b.pose||F.busy>0)return;const w=go>2.6?'run':go>.35?'walk':'ready';
    if(w!=='ready'){F.b.pose(w,true);F.b.pace(go*ahead);F.want=w;}else if(F.want!==w){F.want=w;if(!X.loopStory(F.b,MOVES.ready[0]))F.b.pose('wait',true);}};
  return F;
}

/* ---------- a rally on the beach that never ends ----------
   set is the place's own group and crowd its people, two on each side. They bump, set and spike in turn, and the ball always gets there. */
function rally(set,crowd){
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
    const show=!!crowd[0]&&crowd[0].visible;ball.visible=shade.visible=show;if(!show)return;if(!on){on=true;send();}
    left-=dt;if(left<=0){const k=fly(b,0);b.u=k.u;b.v=k.v;const h=next;b.u=h.u;b.v=h.v;b.y=h.h;b.vy=b.vu=b.vv=0;X.thud(set,b);const p=P[h.i];if(p){p.to=home[h.i].slice();p.due=null;}send();}
    else{b.u+=b.vu*dt;b.v+=b.vv*dt;b.y+=b.vy*dt-C.g*dt*dt/2;b.vy-=C.g*dt;}
    ball.position.set(b.u,b.y,b.v);ball.rotation.x+=dt*5;shade.position.set(b.u,.05,b.v);
    for(let i=0;i<4;i++){const p=man(i);if(!p)continue;const du=p.to[0]-p.u,dv=p.to[1]-p.v,d=Math.hypot(du,dv),need=p.due?d/Math.max(.12,left-.12):2.2,go=d>.08?Math.min(6.5,Math.max(1.6,need)):0,k=d>.01?Math.min(1,go*dt/d):0;p.u+=du*k;p.v+=dv*k;
      const lead=p.due?MOVES[p.due.move][1]:0;if(p.due&&!p.done&&left<=lead){p.done=true;p.play(p.due.move,lead-left);}
      const y=p.due&&p.due.move==='spike'&&left<.4?Math.sin((.4-left)/.8*Math.PI):p.air>0?Math.sin(p.air/.8*Math.PI):0;p.air=p.due&&p.due.move==='spike'&&left<.4?.4:Math.max(0,(p.air||0)-dt);
      p.g.position.set(p.u,y*.62,p.v);const face=p.v>0?Math.PI:0,run=d>.5&&go>2.6?Math.atan2(du,dv):face,turn=((run-p.g.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;p.g.rotation.y+=turn*Math.min(1,dt*9);p.step(dt,p.busy>0?0:go);}
  };
}

return{court,rally};
};
