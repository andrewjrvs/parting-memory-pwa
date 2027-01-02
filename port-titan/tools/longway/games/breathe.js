// Breathing. A ring of light grows and shrinks, and your own breath is the glow inside it: hold to fill it, let go to empty it. A breath counts when you held for most of the
// "in" and let go for most of the "out", and nothing is ever taken away, so it can't be lost. breaths: how many. shake: how far the ring wanders. lines: what goes through your head.
// bed: whoever plays lies in bed. Without it they sit up in lamplight.
// chest() draws them in 3D, from the head to the ribs, in a scene of its own: the ring lies over their chest, see-through, and the chest follows the breath of the player. Where that cannot be done, the ring
// hangs in the dark. In a function of its own, because the game's own names are all around it in the frame.
(()=>{
const SEEN={wide:.64,high:1.16},RING=.15,AIR={back:6,shoulder:7,wide:.05};
function chest(kit){
  const{THREE:T,clamp}=kit,S=kit.settings,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),sc=new T.Scene(),C=kit.camera,seat=new T.Group(),DEG=Math.PI/180,mid=V();
  const B={},BONE={low:/spine$/i,rib:/spine.?0?2$/i,nk:/neck$/i,hd:/head$/i,ra:/right.?arm$/i,la:/left.?arm$/i,rs:/right.?shoulder$/i,ls:/left.?shoulder$/i};let air=0,fear=0,time=0,rest=[],lamp=null,halo=null;
  const at=o=>o.getWorldPosition(V()),turn=(o,ax,a)=>{const p=o.parent.getWorldQuaternion(Q());o.quaternion.premultiply(p.clone().invert().multiply(Q().setFromAxisAngle(ax,a)).multiply(p));o.updateWorldMatrix(false,true);},X=V(1,0,0),Z=V(0,0,1);
  // the ribs go up and back and get a little wider, the shoulders rise, and the head stays level
  function breathe(){
    for(const[b,q,k]of rest){b.quaternion.copy(q);b.scale.copy(k);}const shiver=Math.sin(time*41)*fear*.25+Math.sin(time*67)*fear*.15,k=1+AIR.wide*air,tip=(AIR.back*air+shiver)*DEG;
    turn(B.rib,X,-tip);B.rib.scale.multiplyScalar(k);for(const n of['nk','rs','ls'])if(B[n]&&B[n].parent===B.rib)B[n].scale.divideScalar(k);B.rib.updateWorldMatrix(false,true);
    turn(B.nk,X,tip+(1-air)*2.5*DEG);if(B.rs)turn(B.rs,Z,-AIR.shoulder*air*DEG);if(B.ls)turn(B.ls,Z,AIR.shoulder*air*DEG);}
  function room(top){
    const box=(c,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);sc.add(o);return o;};
    // in bed you look down on them: the mattress stands up behind them, as they do
    if(S.bed){box(0x56545e,0,top-.9,-.34,5,3.4,.3);const b=seat.children.find(o=>o.isMesh);if(b){b.geometry.computeBoundingBox();box(0x7a4a50,0,b.geometry.boundingBox.max.y-1.46,-.17,5,3,.08);}const q=new T.SphereGeometry(1,48,32),P=q.attributes.position,sq=v=>Math.sign(v)*Math.pow(Math.abs(v),.5);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);P.setXYZ(i,sq(x)*(1-.06*y*y)+.012*Math.sin(y*9),sq(y)*(1-.1*x*x),z*(1+.05*Math.sin(x*7+y*4)));}q.computeVertexNormals();const o=new T.Mesh(q,new T.MeshLambertMaterial({color:0x77747a}));o.position.set(.01,top-.12,-.2);o.scale.set(.4,.25,.14);o.rotation.z=.04;sc.add(o);}
    else for(let i=0;i<25;i++)box(i%2?0x3a2a1e:0x332419,(i-12)*.3,top-.4,-.75-(i%3)*.006,.29,4,.06);}
  return{
    async load(){
      await kit.ready([kit.me]);const f=kit.buildHero(Object.assign({},kit.me,{unarmed:true,calm:true}));sc.add(seat);f.g.scale.setScalar(1.15);seat.add(f.g);f.pose('wait');seat.updateWorldMatrix(true,true);
      for(const k in BONE)B[k]=kit.findBone(f.g,BONE[k]);B.rib=B.rib||B.low;for(const k of['rib','nk','hd','ra','la'])if(!B[k])throw new Error('no '+k);
      kit.holdPose(f,S.bed?'sleep':'sit',seat,.5);// the blanket is thick enough for the hands under it
      for(const o of seat.children)if(o.isMesh)o.scale.z=1.75;const m=kit.mixers.find(x=>x.g===f.g);m.mixer.update(.02);m.mixer.timeScale=0;seat.updateWorldMatrix(true,true);
      rest=[...new Set([B.rib,B.nk,B.rs,B.ls].filter(Boolean))].map(b=>[b,b.quaternion.clone(),b.scale.clone()]);const was=m.after;m.after=dt=>{breathe();if(was)was(dt);breathe();};
      const r=at(B.ra),l=at(B.la),h=at(B.hd);mid.copy(r).add(l).multiplyScalar(.5);mid.y-=.11;mid.z+=.13;room(h.y+.1);
      lamp=new T.PointLight(S.warm||!S.bed?0xffc07a:0xffd6a0,1,7,1);lamp.position.set(.8,mid.y+.6,1.5);sc.add(lamp);const side=new T.PointLight(0x6fa4d8,.55,6,1.4);side.position.set(-1.3,mid.y+.3,.7);sc.add(side,new T.HemisphereLight(0xb4c4d8,0x4a382c,S.bed?.72:.62));
      halo=new T.PointLight(0xffc478,0,1.1,1.6);halo.position.copy(mid).add(V(0,0,.34));sc.add(halo);sc.background=new T.Color(0x07090d);for(let i=0;i<30;i++)m.after(.03);},
    close(){sc.remove(seat);},
    // breath: 0 to 1. Answers with the middle of the chest on the screen, and how many of its points are one unit there
    show(dt,breath,shake,glow){
      time+=dt;air+=(breath-air)*(1-Math.exp(-dt*10));fear+=(shake-fear)*(1-Math.exp(-dt*2));const w=innerWidth/innerHeight,high=Math.max(SEEN.high,SEEN.wide/w),fov=30,far=high/2/Math.tan(fov/2*DEG),a=.1+Math.sin(time*.21)*.05,y=mid.y+high*.09;
      lamp.intensity=1.25+Math.sin(time*7)*.02+Math.sin(time*11.3)*.02;halo.intensity+=(glow*(.25+.75*air)-halo.intensity)*(1-Math.exp(-dt*5));
      C.position.set(Math.sin(a)*far,y+.04,Math.cos(a)*far+mid.z);C.up.set(0,1,0);C.lookAt(0,y,mid.z);C.rotateZ(Math.sin(time*.33)*.012);if(C.fov!==fov){C.fov=fov;C.updateProjectionMatrix();}C.updateMatrixWorld();
      kit.renderer.render(sc,C);const p=mid.clone().project(C);return{x:(p.x+1)/2*innerWidth,y:(1-p.y)/2*innerHeight,k:innerHeight/high};}};
}
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,need=S.breaths||6,L=String(S.lines||'').split('|').filter(Boolean),IN=3.4,OUT=4.6,R=2.5;let t,good,miss,held,free,mine,k0,left,H=null;
  const WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
  function start(){t=-3;good=miss=held=free=mine=0;k0=-1;left=L.slice();B.begin();B.say('Breathe with the ring',3.4);}
  // the share of a breath that has to be right. Whoever finds it hard gets more room.
  const part=()=>Math.max(.3,.55-miss*.05);
  function breath(){
    if(held>=1&&free>=1){good++;kit.tone('sine',262+good*18,392+good*18,.8,.12);if(good>=need){B.finish('All '+(WORDS[need]||need)+' breaths');[330,440,554].forEach((f,i)=>kit.tone('sine',f,f,1.6+i*.3,.09));}else if(left.length)B.say(left.shift(),5.4);}
    else{miss++;B.say(held<1?'Press and hold while the ring grows':'Let go while the ring shrinks',4);}
    held=free=0;
  }
  function frame(dt){
    dt=Math.min(dt,.05);B.t+=dt;if(!B.over)t+=dt;const c=(t%(IN+OUT)+IN+OUT)%(IN+OUT),n=Math.floor(t/(IN+OUT)),on=t>0&&!B.over,up=t>0&&c<IN,ok=B.down===up;
    if(n!==k0&&t>0&&!B.over){if(k0>=0)breath();k0=n;}
    if(on){if(up&&B.down)held=Math.min(1,held+dt/IN/part());if(!up&&!B.down&&held>=1)free=Math.min(1,free+dt/OUT/part());}
    const size=up?Math.sin(c/IN*Math.PI/2):t>0?Math.cos((c-IN)/OUT*Math.PI/2):0;
    mine=B.over?mine+(.55-mine)*Math.min(1,dt*1.5):Math.max(0,Math.min(1,mine+(B.down?dt/IN:-dt/OUT)*1.15+(ok&&t>0?(size-mine)*dt*2.5:0)));
    const calm=B.over?0:1-good/need,sh=(S.shake||4)*calm,at=H?H.show(dt,mine,sh/14,B.over||ok&&t>0?1:0):{x:B.w/2,y:B.h*.54},x=at.x+(Math.sin(B.t*13)+Math.sin(B.t*29+1)*.6)*sh*.45,y=at.y+(Math.cos(B.t*17)+Math.sin(B.t*31)*.6)*sh*.45,r0=H?at.k*RING/R:Math.min(B.w,B.h)*.13,ring=r0*(1+(R-1)*(B.over?mine:size)),r=r0*(1+(R-1)*mine);
    if(H)shade();else B.sea(S.warm?'#050710':'#01040a',S.warm?'#2a1c0c':'#052430',B.t*4);
    const warm=B.over||ok&&t>0,q=g.createRadialGradient(x,y,r*.1,x,y,r);q.addColorStop(0,warm?'rgba(255,222,160,.95)':'rgba(120,170,190,.6)');q.addColorStop(.75,warm?'rgba(255,190,100,.5)':'rgba(70,130,155,.35)');q.addColorStop(1,warm?'rgba(255,170,80,.12)':'rgba(60,120,150,.1)');g.globalAlpha=H?.42:1;g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;
    g.lineWidth=5;g.strokeStyle=warm?'#ffe2ae':'#9fd6e6';g.beginPath();g.arc(x,y,ring,0,7);g.stroke();
    if(!B.over){if(H){const p=(px,py,w,h)=>{g.save();g.translate(px,py);g.scale(w,h);const k=g.createRadialGradient(0,0,.1,0,0,1);k.addColorStop(0,'rgba(5,7,10,.72)');k.addColorStop(.5,'rgba(5,7,10,.5)');k.addColorStop(1,'rgba(5,7,10,0)');g.fillStyle=k;g.fillRect(-1,-1,2,2);g.restore();};p(x,y,58,30);p(B.w/2,at.y+r0*R+34,140,30);}
      B.text(t<=0?'Ready':up?'In':'Out',x,y,26,warm&&!H?'#3a2408':'#ffffff');const foot=at.y+r0*R+(H?34:46);B.text(t<=0?'Use one finger, anywhere':up?'Press and hold':'Let go',B.w/2,foot,20,ok||t<=0?'#ffe2ae':'#ffffff');}
    // one light for each breath. The one you are on fills up as you go.
    const gap=Math.min(34,(B.w-50)/need),ly=B.h*.88;for(let i=0;i<need;i++){const lx=B.w/2+(i-(need-1)/2)*gap,f=i<good?1:i===good?(held+free)/2:0;g.strokeStyle=i<=good?'#ffd58a':'rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.arc(lx,ly,9,0,7);g.stroke();if(f){g.globalAlpha=f<1?.75:1;g.fillStyle='#ffd58a';g.beginPath();g.arc(lx,ly,9*Math.sqrt(f),0,7);g.fill();g.globalAlpha=1;}}
    B.text(good+' of '+need,B.w/2,ly+30,16,'#d8ccb0');B.saying(dt);B.ending(dt);if(!H)kit.render(dt);
  }
  // dark behind the lights at the bottom, and behind the words over the head
  function shade(){g.clearRect(0,0,B.w,B.h);const k=g.createLinearGradient(0,B.h*.66,0,B.h);k.addColorStop(0,'rgba(5,7,10,0)');k.addColorStop(.6,'rgba(5,7,10,.78)');g.fillStyle=k;g.fillRect(0,B.h*.66,B.w,B.h*.34);
    if(B.words[1]>0&&!B.over){g.globalAlpha=Math.min(1,B.words[1]*1.4);g.fillStyle='rgba(5,7,10,.62)';g.fillRect(0,B.h*.2-28,B.w,56);g.globalAlpha=1;}}
  return{async load(){if(kit.THREE&&kit.holdPose){H=chest(kit);try{await H.load();}catch(e){H.close();H=null;console.warn('Breathing is drawn flat:',e);}}},start,frame,key:B.key,close(){if(H)H.close();}};
});
})();
