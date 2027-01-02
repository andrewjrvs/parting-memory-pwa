// Breathing. A ring of light grows and shrinks, and your own breath is the glow inside it: hold to fill it, let go to empty it. A breath counts when you held for most of the
// "in" and let go for most of the "out", and nothing is ever taken away, so it can't be lost. breaths: how many. shake: how far the ring wanders. lines: what goes through your head.
// bed: whoever plays lies in bed. Without it they sit up in lamplight.
// chest() draws them in 3D, from the neck to the stomach, in a scene of its own: the ring lies over their chest, see-through, and the chest, the stomach and the right hand on it follow the breath of the player. The head is left out, since it can't open its mouth. Where that cannot be done, the ring
// hangs in the dark. In a function of its own, because the game's own names are all around it in the frame.
(()=>{
const SEEN={wide:.44,high:.88},RING=.115,AIR={back:6,shoulder:7,wide:.05,belly:.14,hand:.024};
function chest(kit){
  const{THREE:T,clamp}=kit,S=kit.settings,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),sc=new T.Scene(),C=kit.camera,seat=new T.Group(),DEG=Math.PI/180,mid=V();
  const B={},BONE={low:/spine$/i,bel:/spine.?0?1$/i,hp:/hips$/i,rf:/right.?fore.?arm$/i,rh:/right.?hand$/i,lf:/left.?fore.?arm$/i,lh:/left.?hand$/i,rib:/spine.?0?2$/i,nk:/neck$/i,hd:/head$/i,ra:/right.?arm$/i,la:/left.?arm$/i,rs:/right.?shoulder$/i,ls:/left.?shoulder$/i};let air=0,fear=0,time=0,rest=[],lamp=null,halo=null,skin=[0,0],own=null,rig=null,open=[],spot=V(),top=0;
  const at=o=>o.getWorldPosition(V()),turn=(o,ax,a)=>{const p=o.parent.getWorldQuaternion(Q());o.quaternion.premultiply(p.clone().invert().multiply(Q().setFromAxisAngle(ax,a)).multiply(p));o.updateWorldMatrix(false,true);},X=V(1,0,0),Z=V(0,0,1);
  const aim=(o,kid,d)=>{const q=Q().setFromUnitVectors(at(kid).sub(at(o)).normalize(),d.clone().normalize()),p=o.parent.getWorldQuaternion(Q());o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));o.updateWorldMatrix(false,true);};
  const frame=(a,b)=>{const c=V().crossVectors(a,b).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,V().crossVectors(c,a),c));};
  // the right hand in its own axes: along the fingers, and out of the palm
  function palm(){const l=o=>B.rh.worldToLocal(at(o)),d=V(),F=rig.fingers;for(const k of['index','middle','ring','pinky'])if(F[k])d.add(l(F[k][0]));d.normalize();const a=l(F.index[0]).sub(l(F.pinky[0]));a.addScaledVector(d,-a.dot(d)).normalize();return frame(d,V().crossVectors(a,d)).invert();}
  // where every point of the skin is, as the body is now: the models have no measures of their own. tell(place) gets those that belong for the most part to the bones that part() is true for
  function points(g,part,share,tell){
    const v=V(),w=V(),sum=V(),M=new T.Matrix4();g.updateWorldMatrix(true,true);
    const read=a=>{const by=a.normalized?{Int8Array:127,Uint8Array:255,Int16Array:32767,Uint16Array:65535}[['Int8Array','Uint8Array','Int16Array','Uint16Array'].find(k=>a.array instanceof window[k])]||1:1;return(i,j)=>a[['getX','getY','getZ','getW'][j]](i)/by;};
    g.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;const A=o.geometry.attributes,P=read(A.position),I=A.skinIndex,W=read(A.skinWeight),S=o.skeleton,is=S.bones.map(part),m=S.bones.map((b,i)=>new T.Matrix4().multiplyMatrices(b.matrixWorld,S.boneInverses[i]).multiply(o.bindMatrix)),out=M.copy(o.matrixWorld).multiply(o.bindMatrixInverse).clone();
      for(let i=0;i<A.position.count;i++){v.set(P(i,0),P(i,1),P(i,2));sum.set(0,0,0);let n=0,mine=0;for(let j=0;j<4;j++){const k=I[['getX','getY','getZ','getW'][j]](i),q=W(i,j);if(!q)continue;n+=q;if(is[k])mine+=q;sum.addScaledVector(w.copy(v).applyMatrix4(m[k]),q);}
        if(n&&mine>=share*n)tell(sum.multiplyScalar(1/n).applyMatrix4(out));}});}
  const under=(b,...l)=>{for(;b;b=b.parent)if(l.includes(b))return true;return false;};
  // how far ahead the clothes on the stomach are. Arms and hands do not count
  function front(g){
    const z=[];points(g,b=>!under(b,B.ra,B.la),.8,p=>{if(Math.abs(p.x-spot.x)<.085&&Math.abs(p.y-spot.y)<.05)z.push(p.z);});
    if(z.length<8)throw new Error('no stomach');z.sort((a,b)=>a-b);return z[Math.floor(z.length*.94)];}
  // the fingers as the model was made, which is nearly straight: most animations close them
  function straight(g){const home=new Map();g.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.bones.forEach((b,i)=>{if(!home.has(b))home.set(b,o.skeleton.boneInverses[i].clone().invert());});});
    return Object.values(rig.fingers).flat().filter(b=>home.has(b)&&home.has(b.parent)).map(b=>{const q=Q();home.get(b.parent).clone().invert().multiply(home.get(b)).decompose(V(),q,V());return[b,q];});}
  // the right arm: the palm lies flat on the stomach, with the elbow out to the side
  function rest_(){
    const d=V(.93,-.2,.1).normalize(),p=V(0,.04,-1),flat=p.clone().addScaledVector(d,-p.dot(d)).normalize(),to=V(spot.x,spot.y+AIR.hand*air,skin[0]+(skin[1]-skin[0])*air).addScaledVector(d,-rig.palm.kd*.9).addScaledVector(flat,-.03);
    const s=at(B.ra),l1=s.distanceTo(at(B.rf)),l2=at(B.rf).distanceTo(at(B.rh)),v=to.clone().sub(s),D=Math.min(v.length(),(l1+l2)*.985);v.normalize();const k=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),o=V(-1,-.35,-.25);o.addScaledVector(v,-o.dot(v)).normalize();
    aim(B.ra,B.rf,v.clone().multiplyScalar(k).addScaledVector(o,Math.sqrt(1-k*k)));aim(B.rf,B.rh,s.addScaledVector(v,D).sub(at(B.rf)));
    // half of the twist of the hand goes to the forearm
    const want=frame(d,flat).multiply(own),line=at(B.rh).sub(at(B.rf)).normalize(),q=want.clone().multiply(B.rh.getWorldQuaternion(Q()).invert()),t=2*Math.atan2(V(q.x,q.y,q.z).dot(line),q.w);turn(B.rf,line,Math.atan2(Math.sin(t),Math.cos(t))*.5);
    B.rh.quaternion.copy(B.rh.parent.getWorldQuaternion(Q()).invert().multiply(want));B.rh.updateWorldMatrix(false,true);for(const[b,q]of open)b.quaternion.copy(q);rig.apply('cradle',.2);
    if(S.bed){aim(B.la,B.lf,V(.3,-1,-.05));aim(B.lf,B.lh,V(.06,-1,.1));}}
  // the ribs go up and back and get a little wider, the shoulders rise, and the head stays level
  function breathe(){
    for(const[b,q,k]of rest){b.quaternion.copy(q);b.scale.copy(k);}const shiver=Math.sin(time*41)*fear*.25+Math.sin(time*67)*fear*.15,k=1+AIR.wide*air,tip=(AIR.back*air+shiver)*DEG;
    if(B.bel&&B.bel!==B.rib){const w=1+AIR.belly*air;B.bel.scale.multiplyScalar(w);for(const c of B.bel.children)if(c.isBone)c.scale.divideScalar(w);B.bel.updateWorldMatrix(false,true);}
    turn(B.rib,X,-tip);B.rib.scale.multiplyScalar(k);for(const n of['nk','rs','ls'])if(B[n]&&B[n].parent===B.rib)B[n].scale.divideScalar(k);B.rib.updateWorldMatrix(false,true);
    turn(B.nk,X,tip+(1-air)*2.5*DEG);if(B.rs)turn(B.rs,Z,-AIR.shoulder*air*DEG);if(B.ls)turn(B.ls,Z,AIR.shoulder*air*DEG);if(own)rest_();}
  function room(top){
    const box=(c,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);sc.add(o);return o;};
    // in bed you look down on them: the mattress stands up behind them, as they do
    if(S.bed){box(0x56545e,0,top-.9,-.34,5,3.4,.3);const b=seat.children.find(o=>o.isMesh);if(b){box(0x7a4a50,0,b.position.y+b.geometry.boundingBox.max.y-1.46,-.17,5,3,.08);}const q=new T.SphereGeometry(1,48,32),P=q.attributes.position,sq=v=>Math.sign(v)*Math.pow(Math.abs(v),.5);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);P.setXYZ(i,sq(x)*(1-.06*y*y)+.012*Math.sin(y*9),sq(y)*(1-.1*x*x),z*(1+.05*Math.sin(x*7+y*4)));}q.computeVertexNormals();const o=new T.Mesh(q,new T.MeshLambertMaterial({color:0x77747a}));o.position.set(.01,top-.12,-.2);o.scale.set(.4,.25,.14);o.rotation.z=.04;sc.add(o);}
    else for(let i=0;i<25;i++)box(i%2?0x3a2a1e:0x332419,(i-12)*.3,top-.4,-.75-(i%3)*.006,.29,4,.06);}
  return{
    async load(){
      await kit.ready([kit.me]);const f=kit.buildHero(Object.assign({},kit.me,{unarmed:true,calm:true}));sc.add(seat);f.g.scale.setScalar(1.15);seat.add(f.g);f.pose('wait');seat.updateWorldMatrix(true,true);
      for(const k in BONE)B[k]=kit.findBone(f.g,BONE[k]);B.rib=B.rib||B.low;for(const k of['rib','nk','hd','hp','ra','rf','rh','la','lf','lh'])if(!B[k])throw new Error('no '+k);
      kit.holdPose(f,S.bed?'sleep':'sit',seat,.5);// the blanket comes up to the waist, and is thick enough for the other hand under it
      for(const o of seat.children)if(o.isMesh){o.scale.z=1.75;o.geometry.computeBoundingBox();o.position.y=at(B.hp).y+.05-o.geometry.boundingBox.max.y;}const m=kit.mixers.find(x=>x.g===f.g);m.mixer.update(.02);m.mixer.timeScale=0;seat.updateWorldMatrix(true,true);
      rig=kit.handRig(f.g,B.rh,'right');if(!rig)throw new Error('no fingers');open=straight(f.g);
      rest=[...new Set([...Object.values(rig.fingers).flat(),B.rib,B.bel,...(B.bel?B.bel.children.filter(c=>c.isBone):[]),B.nk,B.rs,B.ls,B.ra,B.rf,B.rh,B.la,B.lf].filter(Boolean))].map(b=>[b,b.quaternion.clone(),b.scale.clone()]);const was=m.after;m.after=dt=>{breathe();if(was)was(dt);breathe();};
      const r=at(B.ra),l=at(B.la),h=at(B.hd);mid.copy(r).add(l).multiplyScalar(.5);spot.set(.015,at(B.hp).y+(mid.y-at(B.hp).y)*.3,0);mid.y-=.095;mid.z+=.13;top=at(B.nk).y+.02;
      // the picture ends below the chin, or below a helmet that hangs lower
      points(f.g,b=>b===B.hd,.7,p=>{if(p.z>mid.z-.13&&p.y<top+.005)top=p.y-.005;});top=Math.max(top,mid.y+RING+.02);
      for(const a of[0,1]){air=a;breathe();skin[a]=front(f.g);}air=0;own=palm();room(h.y+.1);
      lamp=new T.PointLight(S.warm||!S.bed?0xffc07a:0xffd6a0,1,7,1);lamp.position.set(.8,mid.y+.6,1.5);sc.add(lamp);const side=new T.PointLight(0x6fa4d8,.55,6,1.4);side.position.set(-1.3,mid.y+.3,.7);sc.add(side,new T.HemisphereLight(0xb4c4d8,0x4a382c,S.bed?.72:.62));
      halo=new T.PointLight(0xffc478,0,1.1,1.6);halo.position.copy(mid).add(V(0,0,.34));sc.add(halo);sc.background=new T.Color(0x07090d);for(let i=0;i<30;i++)m.after(.03);},
    close(){sc.remove(seat);},
    // breath: 0 to 1. Answers with the middle of the chest on the screen, and how many of its points are one unit there
    show(dt,breath,shake,glow){
      time+=dt;air+=(breath-air)*(1-Math.exp(-dt*10));fear+=(shake-fear)*(1-Math.exp(-dt*2));const w=innerWidth/innerHeight,high=Math.max(SEEN.high,SEEN.wide/w),fov=30,far=high/2/Math.tan(fov/2*DEG),a=.1+Math.sin(time*.21)*.05,y=top-high/2;
      lamp.intensity=(S.bed?.85:1.15)+Math.sin(time*7)*.02+Math.sin(time*11.3)*.02;halo.intensity+=(glow*(.25+.75*air)-halo.intensity)*(1-Math.exp(-dt*5));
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
    if(!B.over){if(H){const p=(px,py,w,h)=>{g.save();g.translate(px,py);g.scale(w,h);const k=g.createRadialGradient(0,0,.1,0,0,1);k.addColorStop(0,'rgba(5,7,10,.72)');k.addColorStop(.5,'rgba(5,7,10,.5)');k.addColorStop(1,'rgba(5,7,10,0)');g.fillStyle=k;g.fillRect(-1,-1,2,2);g.restore();};p(x,y,58,30);p(B.w/2,B.h*.72,140,30);}
      B.text(t<=0?'Ready':up?'In':'Out',x,y,26,warm&&!H?'#3a2408':'#ffffff');const foot=H?B.h*.72:at.y+r0*R+46;B.text(t<=0?'Use one finger, anywhere':up?'Press and hold':'Let go',B.w/2,foot,20,ok||t<=0?'#ffe2ae':'#ffffff');}
    // one light for each breath. The one you are on fills up as you go.
    const gap=Math.min(34,(B.w-50)/need),ly=B.h*.88;for(let i=0;i<need;i++){const lx=B.w/2+(i-(need-1)/2)*gap,f=i<good?1:i===good?(held+free)/2:0;g.strokeStyle=i<=good?'#ffd58a':'rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.arc(lx,ly,9,0,7);g.stroke();if(f){g.globalAlpha=f<1?.75:1;g.fillStyle='#ffd58a';g.beginPath();g.arc(lx,ly,9*Math.sqrt(f),0,7);g.fill();g.globalAlpha=1;}}
    B.text(good+' of '+need,B.w/2,ly+30,16,'#d8ccb0');if(H)saying(dt);else B.saying(dt);B.ending(dt);if(!H)kit.render(dt);
  }
  // dark behind the lights at the bottom
  function shade(){g.clearRect(0,0,B.w,B.h);const k=g.createLinearGradient(0,B.h*.56,0,B.h);k.addColorStop(0,'rgba(5,7,10,0)');k.addColorStop(.5,'rgba(5,7,10,.8)');g.fillStyle=k;g.fillRect(0,B.h*.56,B.w,B.h*.44);}
  // what goes through your head, under the hand
  function saying(dt){const[w,l,n]=B.words;if(!w||l<=0)return;B.words[1]-=dt;g.globalAlpha=Math.max(0,Math.min(1,l*1.4,(n-l)*2));B.text(w,B.w/2,B.h*.79,19,'#dfeaf0','Georgia,serif');g.globalAlpha=1;}
  return{async load(){if(kit.THREE&&kit.holdPose){H=chest(kit);try{await H.load();}catch(e){H.close();H=null;console.warn('Breathing is drawn flat:',e);}}},start,frame,key:B.key,close(){if(H)H.close();}};
});
})();
