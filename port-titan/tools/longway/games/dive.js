// Down a rope, or up one, in a brass helmet and lead boots. Lean to steer: tilt the phone, pull with a finger or the mouse, or use the arrow keys. Left and right swings you round the ice,
// forward (or down) sinks faster, back (or up) climbs faster. Going too fast hurts, and a shake (the button, or the space bar) helps: on the way down it clears your ears, and on the way
// up it is three pulls on the rope, and whoever holds it hauls. On the way up you wait at the marks, and the time only counts while you hold still against the water.
// mode: down or up. deep: how far, in fathoms. stops: where you wait on the way up, as 300/12|200/15, with seconds. who: who has the rope until each stop, and nobody where it is empty.
// lines: words for the way. white: a white whale goes down with you. dark: no light from above.
// water() draws it with the game's own people, in a scene of its own. Where that cannot be done, flat() draws it with plain shapes.
// In a function of its own, because the game's own names are all around it in the frame.
(()=>{
const OVERALLS=1,FATHOM=.42,HALF=.5,REACH=2.7;
function water(kit,up,S,deep,ice,stops){
  const{THREE:T,clamp}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),sc=new T.Scene(),C=kit.camera,rnd=(a,b)=>a+Math.random()*(b-a),at=o=>o.getWorldPosition(V()),wq=o=>o.getWorldQuaternion(Q()),mix=(a,b,k)=>a+(b-a)*k;
  const man=new T.Group(),brass=new T.MeshPhongMaterial({color:0xa8742a,specular:0xb89050,shininess:50,emissive:0x1c1104}),lead=new T.MeshPhongMaterial({color:0x565c62,specular:0x30363c,shininess:16}),hemp=new T.MeshLambertMaterial({color:0xc4a26a,emissive:0x2c2212});
  let M=null,time=0,jolt=0,swing=0,hands=0,eye=null,look=null;sc.fog=new T.Fog(0x0a4050,4,30);sc.background=new T.Color(0x0a4050);sc.add(man);
  const sky=new T.HemisphereLight(0xbfefff,0x0a2a38,1),sun=new T.DirectionalLight(0xc8f4ff,.6),lamp=new T.PointLight(0xffd49a,1.5,22,1.2);sun.position.set(2,10,3);sc.add(sky,sun,lamp);
  const mesh=(to,g,m,x,y,z,a=1,b=a,c=a)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(a,b,c);to.add(o);return o;},ball=new T.SphereGeometry(1,20,14),box=new T.BoxGeometry(1,1,1);
  // ---- the diver. The suit is put on in the pose that the model was made in, where every part is straight, so that it fits whoever wears it
  const find=(o,re)=>{let f=null;o.traverse(b=>{if(!f&&b.isBone&&re.test(b.name))f=b;});return f;};
  const BONE={ra:/right.?arm$/i,rf:/right.?fore.?arm$/i,rh:/right.?hand$/i,la:/left.?arm$/i,lf:/left.?fore.?arm$/i,lh:/left.?hand$/i,rl:/right.?up.?leg$/i,rk:/right.?leg$/i,rt:/right.?foot$/i,ll:/left.?up.?leg$/i,lk:/left.?leg$/i,lt:/left.?foot$/i,hp:/hips$/i,sp:/spine$/i,nk:/neck$/i,hd:/head$/i};
  const chain=(a,z)=>{const l=[];for(let b=z;b&&b!==a;b=b.parent)l.unshift(b);return l;};
  const inside=(b,top)=>{for(;b;b=b.parent)if(b===top)return true;return false;};
  // what a model is made of, in the pose it was made in. R, U and F: toward its left hand, up, and ahead. k: how many of its units are one of the world's
  function plan(f){
    const B={};for(const k in BONE)if(!(B[k]=find(f.g,BONE[k])))throw new Error('no '+k);const skins=[];f.g.traverse(o=>{if(o.isSkinnedMesh&&o.visible)skins.push(o);});if(!skins.length)throw new Error('no skin');f.g.updateWorldMatrix(true,true);
    const main=skins.slice().sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count)[0],bones=main.skeleton.bones,inv=b=>{const i=bones.indexOf(b);if(i<0)throw new Error('no place for '+b.name);return main.skeleton.boneInverses[i];},flat=main.bindMatrix.clone().invert(),home=b=>V().setFromMatrixPosition(inv(b).clone().invert()).applyMatrix4(flat);
    const H=home(B.hd),N=home(B.nk),P=home(B.hp),k=N.distanceTo(P)/at(B.nk).distanceTo(at(B.hp)),axis=v=>{const a=['x','y','z'].sort((p,q)=>Math.abs(v[q])-Math.abs(v[p]))[0],o=V();o[a]=Math.sign(v[a]);return o;},U=axis(H.clone().sub(P)),R=axis(home(B.la).sub(home(B.ra))),F=V().crossVectors(R,U).normalize(),axes=new T.Matrix4().makeBasis(R,U,F);
    return{f,B,skins,main,bones,inv,home,H,N,k,R,U,F,axes,
      // a thing that stays with a bone. Its own axes: x to the left hand, y up, z ahead, and its measures are those of the world
      wear(bone,p){const o=new T.Group();inv(bone).clone().multiply(main.bindMatrix).multiply(axes.clone().setPosition(p)).multiply(new T.Matrix4().makeScale(k,k,k)).decompose(o.position,o.quaternion,o.scale);bone.add(o);return o;},
      // how a bone is turned when its owner stands straight, seen from the owner
      straight(bone){const q=Q();axes.clone().invert().multiply(flat).multiply(inv(bone).clone().invert()).decompose(V(),q,V());return q;}};}
  // the models keep their numbers as small whole ones, which this version of three.js hands over as they are
  const plain=a=>{const n=a.itemSize,o=new Float32Array(a.count*n),by=a.normalized?{Int8Array:127,Uint8Array:255,Int16Array:32767,Uint16Array:65535}[['Int8Array','Uint8Array','Int16Array','Uint16Array'].find(k=>a.array instanceof window[k])]||1:1,G=['getX','getY','getZ','getW'];for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)o[i*n+j]=a[G[j]](i)/by;return new T.BufferAttribute(o,n);};
  const four=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)],HAIR=/hair|braid|pony|halo/i,headOf=(p,s)=>s.skeleton.bones.map(b=>inside(b,p.B.hd)||HAIR.test(b.name));
  // how large the head is without the hair, and where its middle is
  function skull(p){const s=p.main,w=plain(s.geometry.attributes.skinWeight),ix=s.geometry.attributes.skinIndex,ps=plain(s.geometry.attributes.position),l=[],v=V();for(let i=0;i<ps.count;i++){let h=0;four(w,i).forEach((x,j)=>{if(p.bones[four(ix,i)[j]]===p.B.hd)h+=x;});if(h>.6)l.push(v.fromBufferAttribute(ps,i).sub(p.H).dot(p.U));}
    l.sort((a,b)=>a-b);const top=(l[Math.floor(l.length*.97)]||.25*p.k)/p.k;return{r:clamp(top*.5+.075,.17,.225),mid:p.H.clone().addScaledVector(p.U,Math.min(top,.3)*.5*p.k).addScaledVector(p.F,.02*p.k)};}
  // the head of whoever plays, as a thing that no longer moves, in the axes of the helmet. Hair that would stick out is pushed back in
  function head(p,c,r){
    const o=new T.Group(),back=p.axes.clone().setPosition(c.mid).multiply(new T.Matrix4().makeScale(p.k,p.k,p.k)).invert(),v=V();
    for(const s of p.skins){const g=s.geometry,A=g.attributes,ps=plain(A.position),w=plain(A.skinWeight),is=headOf(p,s),keep=[],n=g.index?g.index.count:ps.count,id=i=>g.index?g.index.getX(i):i,mine=new Uint8Array(ps.count);
      for(let i=0;i<ps.count;i++){let h=0;const I=four(A.skinIndex,i);four(w,i).forEach((x,j)=>{if(is[I[j]])h+=x;});mine[i]=h>.5?1:0;v.fromBufferAttribute(ps,i).applyMatrix4(back);const l=v.length();if(l>r*.9)v.multiplyScalar(r*.9/l);ps.setXYZ(i,v.x,v.y,v.z);}
      for(let i=0;i+2<n;i+=3){const t=[id(i),id(i+1),id(i+2)];if(t.every(q=>mine[q]))keep.push(...t);}if(!keep.length)continue;
      const q=new T.BufferGeometry();q.setAttribute('position',ps);if(A.uv)q.setAttribute('uv',plain(A.uv));q.setIndex(keep);q.computeVertexNormals();
      const m=[].concat(s.material).pop();o.add(new T.Mesh(q,new T.MeshLambertMaterial({map:m.map||null,color:m.color?m.color.clone():0xffffff,side:T.DoubleSide})));}
    return o;}
  function dress(p,face){
    const{B,k,R,U,F,home}=p,boots={rt:null,lt:null},own=skull(p),seen=face?skull(face):own,r=Math.max(own.r,seen.r),mid=own.mid;
    for(const s of p.skins){
      const is=headOf(p,s),part=s.skeleton.bones.map((b,i)=>is[i]?'head':inside(b,B.rh)||inside(b,B.lh)?'hand':inside(b,B.rt)?'rt':inside(b,B.lt)?'lt':'body'),g=s.geometry.clone(),A={position:plain(g.attributes.position),normal:g.attributes.normal&&plain(g.attributes.normal),skinIndex:g.attributes.skinIndex,skinWeight:plain(g.attributes.skinWeight)},n=A.position.count,col=new Float32Array(n*3),pos=V(),nor=V(),q=V(),bare=new Uint8Array(n);
      for(let i=0;i<n;i++){const I=four(A.skinIndex,i),sum={head:0,hand:0,rt:0,lt:0,body:0};four(A.skinWeight,i).forEach((v,j)=>{sum[part[I[j]]]+=v;});pos.fromBufferAttribute(A.position,i);bare[i]=sum.head>.5?1:0;
        if(!bare[i]&&A.normal)pos.addScaledVector(nor.fromBufferAttribute(A.normal,i),(sum.hand>.5?.004:.013)*k);A.position.setXYZ(i,pos.x,pos.y,pos.z);col.set(sum.hand>.5?[.30,.20,.12]:sum.rt+sum.lt>.6?[.30,.32,.34]:[.60,.50,.32],i*3);
        for(const t of['rt','lt'])if(sum[t]>.7)(boots[t]=boots[t]||new T.Box3()).expandByPoint(q.set(pos.dot(R)/k,pos.dot(U)/k,pos.dot(F)/k));}
      // the suit has no head of its own
      const id=i=>g.index?g.index.getX(i):i,m=g.index?g.index.count:n,keep=[];for(let i=0;i+2<m;i+=3){const t=[id(i),id(i+1),id(i+2)];if(!t.every(x=>bare[x]))keep.push(...t);}g.clearGroups();g.setIndex(keep);if(Array.isArray(s.material))s.material=s.material[s.material.length-1];
      g.setAttribute('position',A.position);g.setAttribute('suit',new T.BufferAttribute(col,3));s.geometry=g;s.frustumCulled=false;const mat=s.material=new T.MeshPhongMaterial({map:s.material.map||null,skinning:true,shininess:8,specular:0x2a2418});
      mat.customProgramCacheKey=()=>'suit';mat.onBeforeCompile=o=>{o.vertexShader='attribute vec3 suit;varying vec3 vSuit;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSuit=suit;');
        o.fragmentShader='varying vec3 vSuit;\n'+o.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.rgb=vSuit*(.8+1.1*dot(diffuseColor.rgb,vec3(.33)));diffuseColor.a=1.;\n#include <alphatest_fragment>');};}
    // the helmet: a ball of brass with a round window, smaller ones at the sides, and a lamp
    const hat=p.wear(B.hd,mid),shell=new T.Mesh(new T.SphereGeometry(r,30,20,0,Math.PI*2,.78),brass);shell.material.side=T.DoubleSide;shell.rotation.x=Math.PI/2;hat.add(shell);if(face)hat.add(head(face,seen,r));
    const hoop=(R0,t,x,y,z,ry,rx=0)=>{const o=new T.Mesh(new T.TorusGeometry(R0,t,10,28),brass);o.position.set(x,y,z);o.rotation.set(rx,ry,0);hat.add(o);return o;},c=Math.cos(.78)*r,sn=Math.sin(.78)*r;hoop(sn,.02,0,0,c,0);hoop(r*.3,.014,r*.94,.02,-.01,Math.PI/2);hoop(r*.3,.014,-r*.94,.02,-.01,Math.PI/2);
    const pane=new T.MeshPhongMaterial({color:face?0xbfe8f4:0x0e2028,transparent:true,opacity:face?.13:.96,shininess:120,specular:0xffffff,depthWrite:false}),glass=new T.Mesh(new T.SphereGeometry(r*.99,20,10,0,Math.PI*2,0,.78),pane);glass.rotation.x=Math.PI/2;hat.add(glass);
    for(const s of[-1,1]){const d=new T.Mesh(new T.CircleGeometry(r*.3,18),new T.MeshBasicMaterial({color:0x10242c}));d.position.set(s*r*.97,.02,-.01);d.rotation.y=s*Math.PI/2;hat.add(d);}
    for(let i=0;i<8;i++){const a=i*Math.PI/4;mesh(hat,ball,brass,Math.cos(a)*sn*1.12,Math.sin(a)*sn*1.12,c+.004,.013);}
    mesh(hat,ball,brass,0,-r*.92,0,r*.86,r*.24,r*.86);const can=new T.Mesh(new T.CylinderGeometry(.05,.038,.09,14),brass);can.rotation.x=Math.PI/2;can.position.set(0,r*1.02,r*.35);hat.add(can);const lens=new T.Mesh(new T.CircleGeometry(.044,16),new T.MeshBasicMaterial({color:0xfff0c8}));lens.position.set(0,r*1.02,r*.35+.047);hat.add(lens);
    const near=new T.PointLight(0xffe0b0,.55,.7,1);near.position.set(0,.02,r*1.05);hat.add(near);if(kit.glow){const g=kit.glow(0xffd08a,.75,.55);g.position.copy(lens.position).add(V(0,0,.04));g.material.fog=false;hat.add(g);}
    // the collar, and a belt with lead on it
    const sh=Math.abs(home(B.la).sub(home(B.ra)).dot(R))/k,nb=B.nk.parent,col=p.wear(nb,p.N.clone().addScaledVector(U,-.02*k));mesh(col,ball,brass,0,-.03,.015,sh*.56,.085,r*.94);for(const[x,z]of[[-.1,1],[.1,1],[0,1.04]])mesh(col,ball,lead,x,-.03,z*r*.86,.02);
    for(const t of['rt','lt'])if(boots[t]){const b=boots[t],o=p.wear(B[t],V().addScaledVector(R,(b.min.x+b.max.x)/2*k).addScaledVector(U,b.min.y*k).addScaledVector(F,(b.min.z+b.max.z)/2*k)),x=b.max.x-b.min.x,z=b.max.z-b.min.z;mesh(o,box,lead,0,.02,0,x*1.12,.06,z*1.06);mesh(o,ball,lead,0,.07,z*.2,x*.6,.085,z*.36);mesh(o,ball,lead,0,.1,-z*.16,x*.58,.1,z*.3);mesh(o,ball,brass,0,.07,z*.5,x*.45,.045,.035);}
    const rig={r:kit.handRig(p.f.g,B.rh,'right'),l:kit.handRig(p.f.g,B.lh,'left')};if(!rig.r||!rig.l)throw new Error('no fingers');
    const up_=[B.hp,B.sp,...chain(B.sp,B.nk),B.hd].map(o=>[o,p.straight(o)]);return{f:p.f,B,rig,up:up_,R0:{r:palm(B.rh,rig.r,1),l:palm(B.lh,rig.l,-1)}};}
  // ---- joints, all in the space of the world
  const spin=(o,q)=>{const p=wq(o.parent);o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));o.updateWorldMatrix(false,true);},aim=(o,kid,d)=>spin(o,Q().setFromUnitVectors(at(kid).sub(at(o)).normalize(),d.clone().normalize()));
  const frame=(a,b)=>{const c=V().crossVectors(a,b).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,V().crossVectors(c,a),c));};
  // a hand in its own axes: along the fingers, and out of the palm
  function palm(h,rig,side){const l=o=>h.worldToLocal(at(o)),d=V(),F=rig.fingers;for(const k of['index','middle','ring','pinky'])if(F[k])d.add(l(F[k][0]));d.normalize();const a=l(F.index[0]).sub(l(F.pinky[0]));a.addScaledVector(d,-a.dot(d)).normalize();return frame(d,side>0?V().crossVectors(a,d):V().crossVectors(d,a)).invert();}
  function limb(a,b,c,to,out){const s=at(a),l1=s.distanceTo(at(b)),l2=at(b).distanceTo(at(c)),d=to.clone().sub(s),D=Math.min(d.length(),(l1+l2)*.985);d.normalize();const k=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),o=out.clone();o.addScaledVector(d,-o.dot(d)).normalize();
    aim(a,b,d.clone().multiplyScalar(k).addScaledVector(o,Math.sqrt(1-k*k)));aim(b,c,s.addScaledVector(d,D).sub(at(b)));}
  // where the rope is at a height, for a diver who has swung out to x
  const line=(y,x,dy)=>{const h=y-dy;return x*Math.exp(-Math.abs(h)/(h>0?11:7))+Math.sin(y*.21+time*.5)*.22*(1-Math.exp(-Math.abs(h)/6));};
  let now={x:0,y:0,v:0,vx:0,ly:0,ill:false,hold:false};
  function pose(){
    const{B,rig,R0}=M,w=wq(man),dir=(x,y,z)=>V(x,y,z).applyQuaternion(w),fast=clamp(now.v,0,1),s=Math.sin(time*2.3),s2=Math.sin(time*2.3+2.2);
    // the back and the head: looking where it goes
    for(const[o,q]of M.up){o.quaternion.copy(wq(o.parent).invert().multiply(w).multiply(q));o.updateWorldMatrix(false,true);}
    const ax=dir(1,0,0);spin(B.sp,Q().setFromAxisAngle(ax,(up?-.04:.1)+.03*s));spin(B.nk,Q().setFromAxisAngle(ax,up?-.34:.24));spin(B.nk,Q().setFromAxisAngle(dir(0,1,0),now.vx*.1));
    // the legs trail after the swing, and kick a little on the way up
    for(const[a,b,c,d,k]of[['rl','rk','rt',-1,s],['ll','lk','lt',1,s2]]){const kick=(up?.34:.12)*k*(.35+fast),bend=up?.3+kick:.16+kick*.6+fast*.16;aim(B[a],B[b],dir(d*.13-now.vx*.05,-1,bend));aim(B[b],B[c],dir(d*.04-now.vx*.1,-1,-.28-Math.max(0,bend)*.9));const toe=B[c].children.find(o=>o.isBone);if(toe)aim(B[c],toe,dir(d*.1,-.62,.78));}
    // the hands hold the rope, one above the other. On the way up they go over each other
    for(const[a,b,c,g,o,side,ph]of[['ra','rf','rh','r','r',-1,0],['la','lf','lh','l','l',1,.5]]){
      // down: the upper hand above the helmet and the lower one at the chest, letting the rope run. Each lets go for a moment and takes hold again higher up
      let h=0,off=0;const sh=at(B[a]),q=((hands+ph)%1+1)%1,hi=up?.56:side<0?.66:.02,reach=up?.74:.16;if(q<.68)h=hi-reach*q/.68;else{const t=(q-.68)/.32;h=hi-reach*(1-t);off=Math.sin(t*Math.PI)*.1;}
      const y=sh.y+h*.9,rp=V(line(y,man.position.x,man.position.y),y,0),fw=dir(0,0,1),ins=dir(-side,0,0);fw.y=0;fw.normalize();const wrist=rp.clone().addScaledVector(fw,-.085-off).addScaledVector(ins,-.035-off*.5);
      limb(B[a],B[b],B[c],wrist,dir(side*.8,-.75,-.25));const want=frame(fw.clone(),ins.clone()).multiply(R0[o]);B[c].quaternion.copy(wq(B[c].parent).invert().multiply(want));B[c].updateWorldMatrix(false,true);rig[g].apply('handle',1-off*5);}}
  // ---- the rope: a thin tube that is bent anew in every picture, with a band at every ten fathoms
  const RN=64,RS=6,rope=(()=>{const g=new T.BufferGeometry(),idx=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(RN*RS*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(RN*RS*3),3));for(let i=0;i<RN-1;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;idx.push(a,b,a+RS,b,b+RS,a+RS);}g.setIndex(idx);const m=new T.Mesh(g,hemp);m.frustumCulled=false;sc.add(m);return m;})();
  const bands=[...Array(14)].map(()=>mesh(sc,new T.CylinderGeometry(.05,.05,.09,10),new T.MeshLambertMaterial({color:0x8a3a2a,emissive:0x220a06}),0,0,0)),marks=stops.map(([d])=>{const o=new T.Group(),m=new T.MeshBasicMaterial({color:0xffb454});o.userData.y=-d*FATHOM;for(const y of[-.16,0,.16])mesh(o,new T.CylinderGeometry(.075,.075,.1,12),m,0,y,0);const ring=new T.Mesh(new T.TorusGeometry(1.15,.02,8,48),new T.MeshBasicMaterial({color:0xffb454,transparent:true,opacity:.55}));ring.rotation.x=Math.PI/2;o.add(ring);o.userData.m=m;o.userData.ring=ring;if(kit.glow){const g=kit.glow(0xffb454,1.3,.35);g.material.fog=false;o.add(g);o.userData.g=g;}sc.add(o);return o;});
  // ---- ice
  const frost=new T.MeshLambertMaterial({vertexColors:true,emissive:0x12303c}),chunks=[0,1,2].map(()=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,c=new Float32Array(p.count*3),push=new Map(),v=V(),q=new T.Color();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.toArray().map(n=>n.toFixed(3)).join();if(!push.has(k))push.set(k,rnd(.74,1.16));const s=push.get(k);p.setXYZ(i,v.x*s,v.y*s*(v.y>0?.8:1),v.z*s);}
    for(let i=0;i<p.count;i+=3){q.setHSL(rnd(.52,.56),rnd(.25,.4),rnd(.34,.58));for(let j=0;j<3;j++)c.set([q.r,q.g,q.b],(i+j)*3);}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g;});
  const lump=(to,x,y,z,a,b,c)=>{const o=mesh(to,chunks[Math.random()*3|0],frost,x,y,z,a,b,c);o.rotation.set(rnd(-.25,.25),rnd(0,6),rnd(-.25,.25));return o;};
  // a shelf comes from the side s, and its edge is at e
  function shelf(o){const g=new T.Group(),s=o.s;lump(g,s*1.0,0,0,1.05,.62,1.1);lump(g,s*2.4,.1,-.3,1.5,.95,1.5);lump(g,s*4.3,-.1,-.6,2,1.35,2);lump(g,s*6.9,0,-1.2,2.6,2,2.6);lump(g,s*.75,-.45,.5,.45,.5,.4);g.position.set(o.e*s,-o.d*FATHOM,0);g.visible=false;sc.add(g);return g;}
  let shelves=[];const cliff=[...Array(26)].map((_,i)=>{const s=i%2?1:-1,o=lump(sc,s*rnd(8,13),0,rnd(-13,-3),rnd(1.5,3.4),rnd(1.5,4),rnd(1.5,3));o.userData.y=rnd(0,52);return o;});
  // ---- specks, bubbles, and light from above
  const box3=[18,26,16],specks=(()=>{const n=340,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++)p[i*3+j]=(Math.random()-.5)*box3[j];g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:0xbfeaf4,size:.06,transparent:true,opacity:.6,depthWrite:false}));m.frustumCulled=false;sc.add(m);return m;})();
  const air=[...Array(26)].map(()=>{const o=mesh(sc,new T.SphereGeometry(1,8,6),new T.MeshPhongMaterial({color:0xcff4ff,transparent:true,opacity:.4,shininess:120,specular:0xffffff,depthWrite:false}),0,0,0,.05);o.visible=false;o.userData.t=9;return o;});let puff=0;
  const hole=kit.glow?kit.glow(0xc8f6ff,26,.9):null;if(hole){hole.material.fog=false;hole.position.y=6;sc.add(hole);}const rays=[...Array(5)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(1.1+i*.3,34),new T.MeshBasicMaterial({color:0xa8ecff,transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));m.rotation.z=(i-2)*.1;m.position.set((i-2)*2.6,0,-5-i%2*2);sc.add(m);return m;});
  const school=[];if(kit.whale){const add=(size,c,o)=>{const w=kit.whale(size,c);sc.add(w.g);school.push(Object.assign(w,o));};if(S.white&&!up)add(1.15,'#ffffff',{white:true});else{add(.8,'#9fe4ff',{r:15,sp:.16,y:3,ph:0});add(1,'#bff0c0',{r:19,sp:-.11,y:-5,ph:2});}}
  const near=(a,b,k)=>1-Math.exp(-k);
  return{
    async load(){
      // the suit is the working clothes of the same people, whatever the one who plays is wearing, with their own head in the helmet
      const body=Object.assign({},kit.me,{look:OVERALLS,custom:null,tale:'',unarmed:true,calm:true,hat:false,size:1}),mine=Object.assign({},kit.me,{unarmed:true,calm:true,hat:false});for(const k of['foe','lost','dress'])delete body[k];await kit.ready([body,kit.me]);
      const stand=w=>{const f=kit.buildHero(w);f.g.scale.setScalar(1.15);return f;},f=stand(body);f.g.position.set(-.13,-1.42,-.33);man.add(f.g);man.rotation.y=.5;const m=kit.mixers.find(x=>x.g===f.g);if(!f.pose||!m||!m.after)throw new Error('no model');f.pose('wait');m.mixer.update(.02);sc.updateMatrixWorld(true);
      let face=null;try{const o=stand(mine);o.g.updateMatrixWorld(true);face=plan(o);}catch(e){console.warn('Nobody can be seen in the helmet:',e);}M=dress(plan(f),face);
      const was=m.after;m.after=dt=>{was(dt);man.updateWorldMatrix(true,true);pose();};m.after(.02);},
    close(){sc.remove(man);},hit(k){jolt=Math.max(jolt,k);for(let i=0;i<6;i++)puff=1;},
    begin(){for(const g of shelves)sc.remove(g);shelves=ice.map(shelf);eye=null;jolt=0;for(const m of marks){m.userData.m.color.set(0xffb454);}},
    passed(i){const m=marks[i];if(m){m.userData.m.color.set(0x6ad08a);m.userData.ring.material.color.set(0x6ad08a);if(m.userData.g)m.userData.g.material.color.set(0x6ad08a);}},
    // where a point beside the rope is on the screen
    spot(d,x=0){const p=V(x,-d*FATHOM,0).project(C);return p.z<1?[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]:null;},
    show(dt,o){
      time+=dt;const y=-o.d*FATHOM;now={x:o.x,y,v:o.speed,vx:o.vx,hold:o.hold};hands+=dt*(o.hold?0:up?Math.min(1.5,.25+o.speed*1.5):Math.min(.9,o.speed*.8));swing+=(o.vx*.11-swing)*near(0,0,dt*6);
      man.position.set(o.x,y,0);man.rotation.set(up?-.06:.12+.16*o.speed,.5,0);man.rotation.z=-swing-o.x*.03;
      // light: blue near the top, and nearly none at the bottom
      const k=clamp(o.d/(S.dark?200:330),0,1),dim=S.dark?1-.97*Math.min(1,k*1.5):1-.86*k,c=new T.Color(0x1f8ca0).multiplyScalar(dim*dim*.9+.02);c.b+=.022;c.g+=.008;sc.fog.color.copy(c);sc.background.copy(c);sc.fog.near=5;sc.fog.far=mix(40,25,k);sky.intensity=.28+.5*dim;sun.intensity=.1+.45*dim;lamp.position.set(o.x+.6,y+(up?1.3:-.3),3);lamp.intensity=mix(.5,1.5,k);
      // the camera: above you and looking down where you sink to, or below you and looking up
      const tall=clamp(innerHeight/innerWidth,.5,2.2),a=V(o.x*.8+(up?1.2:.5),y+(up?-1.5:2.1),tall>1?5.1:4.6),b=V(o.x*.75,y+(up?1.15:tall<1?-.35:-1.25),-.3);a.y+=(up?1:-1)*(tall<1?1.1:0);
      if(!eye){eye=a.clone().sub(V(0,y,0));look=b.clone().sub(V(0,y,0));}a.y-=y;b.y-=y;eye.lerp(a,near(0,0,dt*4));look.lerp(b,near(0,0,dt*4));jolt=Math.max(0,jolt-dt*2.2);const sh=jolt*jolt*.16;
      C.position.set(eye.x+Math.sin(time*57)*sh+Math.sin(time*.4)*.12,eye.y+y+Math.cos(time*49)*sh,eye.z);C.up.set(0,1,0);C.lookAt(look.x,look.y+y,look.z);const fov=(tall>1?60:52)+o.speed*6;if(Math.abs(C.fov-fov)>.1||C.near>.06){C.fov=fov;C.updateProjectionMatrix();}C.updateMatrixWorld();
      const P=rope.geometry.attributes.position,Nn=rope.geometry.attributes.normal;for(let i=0;i<RN;i++){const q=i/(RN-1)*2-1,yy=y+.3+Math.sign(q)*Math.pow(Math.abs(q),1.7)*30,x=line(yy,o.x,y);for(let j=0;j<RS;j++){const t=j/RS*Math.PI*2;P.setXYZ(i*RS+j,x+Math.cos(t)*.03,yy,Math.sin(t)*.03);Nn.setXYZ(i*RS+j,Math.cos(t),0,Math.sin(t));}}P.needsUpdate=Nn.needsUpdate=true;
      const step=10*FATHOM;bands.forEach((m,i)=>{const yy=(Math.round(y/step)+i-7)*step;m.visible=yy<=.01&&yy>=-(up?deep+60:deep)*FATHOM-.01;m.position.set(line(yy,o.x,y),yy,0);});marks.forEach(m=>{const yy=m.userData.y;m.visible=Math.abs(yy-y)<32;m.position.set(line(yy,o.x,y),yy,0);m.userData.ring.position.x=-m.position.x;});
      shelves.forEach(g=>{g.visible=Math.abs(g.position.y-y)<27;});cliff.forEach(m=>{const q=((m.userData.y-y)%52+52)%52;m.position.y=y+26-q;});
      const A=specks.geometry.attributes.position;for(let i=0;i<A.count;i++){let px=A.getX(i)+(o.cur*.35+Math.sin(time+i)*.1)*dt;const hx=box3[0]/2;px=px>hx?px-box3[0]:px<-hx?px+box3[0]:px;A.setX(i,px);}A.needsUpdate=true;
      // the specks stay where they are in the water, and come round again above or below
      const H=box3[1],was=specks.userData.y==null?y:specks.userData.y;specks.userData.y=y;for(let i=0;i<A.count;i++){let q=A.getY(i)-(y-was);q=((q+H/2)%H+H)%H-H/2;A.setY(i,q);}specks.position.set(0,y,-1);
      puff-=dt;if(puff<=0||jolt>.5&&Math.random()<dt*30){const b=air.find(m=>m.userData.t>2.4);if(b&&M){const p=at(M.B.hd);b.position.set(p.x+rnd(-.12,.12),p.y+.2,p.z+rnd(-.1,.2));b.userData.t=0;b.userData.s=rnd(.025,.07);b.visible=true;}if(puff<=0)puff=Math.sin(time*1.9)>.2?.08:.5;}
      for(const b of air)if(b.visible){const u=b.userData;u.t+=dt;b.position.y+=dt*2.6;b.position.x+=Math.sin(time*6+u.s*90)*dt*.3;b.scale.setScalar(u.s*(1+u.t*.5));if(u.t>2.4)b.visible=false;}
      const day=S.dark?0:clamp(1-o.d/110,0,1);if(hole){hole.material.opacity=.95*clamp(1-o.d/150,0,1);hole.scale.setScalar(30);hole.position.set(0,8,-16);}rays.forEach((m,i)=>{m.position.y=y+4;m.material.opacity=.075*day*(.6+.4*Math.sin(time*.7+i*1.7));m.visible=day>0;});
      for(const w of school){let p,to,a;if(w.white){const come=clamp((o.d/deep-(S.dark?.12:.4))*4,0,1),r=mix(30,S.dark?10.5:12,come);a=time*.17;p=V(Math.cos(a)*r,y+mix(-14,S.dark?-3.4:-5,come)+Math.sin(time*.3)*1.2,Math.sin(a)*r*.45-r*.5-4);to=V(-Math.sin(a),.05,Math.cos(a)*.45);w.g.visible=come>0;}
        else{a=time*w.sp+w.ph;p=V(Math.cos(a)*w.r,y+w.y+Math.sin(time*.2+w.ph)*2,Math.sin(a)*w.r*.6-10);to=V(-Math.sin(a),0,Math.cos(a)*.6).multiplyScalar(Math.sign(w.sp));}
        w.g.position.copy(p);w.g.lookAt(p.clone().sub(to));const b=Math.sin(time*1.5+(w.ph||0));w.tail.rotation.x=b*.35;w.arms.forEach((q,i)=>{q.rotation.z=(i?-1:1)*(.15+b*.2);});}
      kit.renderer.render(sc,C);}};
}
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,c=kit.ui.lastElementChild,S=kit.settings,up=S.mode==='up',deep=+S.deep||300,pace=deep>500?1.4:1,stops=up?String(S.stops||'').split('|').filter(Boolean).map(s=>s.split('/').map(Number)):[],who=String(S.who||'').split('|'),L=String(S.lines||'').split('|').filter(Boolean),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const tilt=kit.tilt||{pitch:null,shakes:0},tilted=()=>tilt.pitch!=null,FULL=17,FILL=6,ice=[];let W=null,d,v,x,vx,hurt,ill,i,held,done,all,fill,haul,lx,ly,level,angle,shakes,drag=null,keys={},seen,left,step_,cur,still,hits;
  const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}},tell=(k,w,s=3.4)=>{if(seen[k])return;seen[k]=1;B.say(w,s);},someone=()=>!up||!!(who[Math.min(i,who.length-1)]||'').trim()||!S.who;
  // the ice: one shelf after another, from either side. Later there are pairs with a gap between them. None are near a mark or either end
  function lay(){
    ice.length=0;let s=Math.random()<.5?-1:1,run=0;const gap=27*pace;for(let q=(up?16:34);q<deep-(up?24:16);q+=gap*(.85+Math.random()*.4)){if(stops.some(k=>Math.abs(k[0]-q)<15))continue;if(Math.random()<.68||run>1){s=-s;run=0;}else run++;const e=-.15-Math.random()*.75;ice.push({d:q,s,e});
      if(deep>200&&Math.random()<.22&&(up?q<deep*.5:q>deep*.4))ice.push({d:q,s:-s,e:-e+2.1});}}
  const spot=()=>({x:B.w/2,y:B.h-Math.min(104,B.h*.2),side:Math.min(150,B.w*.37)});
  function burst(){
    if(done||all<1.5||fill<1)return;if(up&&!someone()){fill=.35;B.say('Nobody pulls back',1.8);kit.noise(.12,.1,200);return;}fill=0;buzz(60);seen.burst=1;
    if(up){haul=2;kit.noise(.3,.24,260);kit.tone('triangle',150,260,.3,.16);B.say('Three pulls. They haul!',1.6);}else{hurt=Math.max(0,hurt-.75);ill=0;kit.tone('sine',240,720,.16,.2);kit.noise(.12,.2,1400);B.say('Pop! Your ears are clear',1.6);}if(W)W.hit(.35);}
  const near=e=>{const s=spot();return Math.hypot(e.clientX-s.x-s.side,e.clientY-s.y)<50;};
  c.addEventListener('pointerdown',e=>{if(near(e))return burst();if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY,ax:e.clientX,ay:e.clientY};try{c.setPointerCapture(e.pointerId);}catch(q){}}});
  // the middle comes along when the finger goes further than the edge
  c.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;drag.x=e.clientX;drag.y=e.clientY;const r=Math.hypot(drag.x-drag.ax,drag.y-drag.ay);if(r>64){drag.ax+=(drag.x-drag.ax)*(1-64/r);drag.ay+=(drag.y-drag.ay)*(1-64/r);}});
  for(const k of['pointerup','pointercancel'])c.addEventListener(k,e=>{if(drag&&drag.id===e.pointerId)drag=null;});
  const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'};addEventListener('keyup',e=>{if(KEY[e.code])keys[KEY[e.code]]=0;});addEventListener('blur',()=>{keys={};drag=null;});
  // the phone: how far it has gone from where it was at the start
  function tipped(){
    if(!tilted())return[0,0];const a=(screen.orientation&&screen.orientation.angle)||0,roll=tilt.roll||0;if(!level||a!==angle){angle=a;level=[roll,tilt.pitch];}if(all<1.5){level[0]+=(roll-level[0])*.2;level[1]+=(tilt.pitch-level[1])*.2;}
    const one=n=>Math.sign(n)*clamp((Math.abs(n)-2)/FULL,0,1);return[one(roll-level[0]),one(tilt.pitch-level[1])];}
  // without 3D: you, the rope and the ice as plain shapes
  function flat(){
    const k=d/Math.max(300,deep),n=a=>Math.round(a*(1-k));B.sea('rgb('+n(18)+','+n(96)+','+n(120)+')','rgb('+n(6)+','+n(44)+','+n(62)+')',-d*9);const mx=B.w/2,y=B.h*(up?.56:.36),u=Math.min(60,B.w*.15);
    g.strokeStyle='#b89a68';g.lineWidth=3;g.beginPath();g.moveTo(mx,0);g.quadraticCurveTo(mx,y-120,mx+x*u,y-30);g.quadraticCurveTo(mx,y+120,mx,B.h);g.stroke();
    for(const o of ice){const sy=y+(o.d-d)*10;if(sy<-40||sy>B.h+40)continue;const ex=mx+o.s*o.e*u;g.fillStyle=o.hit?'#50707c':'#9cc8d8';g.fillRect(o.s>0?ex:0,sy-16,o.s>0?B.w-ex:ex,32);}
    for(const[j,s]of stops.entries()){const sy=y+(s[0]-d)*10;if(sy>-20&&sy<B.h+20){g.fillStyle=j<i?'#4a6a50':'#ffb454';g.fillRect(mx-14,sy-4,28,8);}}
    const px=mx+x*u;g.fillStyle='#c8893a';g.beginPath();g.arc(px,y-22,15,0,7);g.fill();g.fillStyle='#0b2028';g.beginPath();g.arc(px,y-22,8,0,7);g.fill();g.fillStyle='#8a5f2c';g.fillRect(px-13,y-8,26,30);g.fillRect(px-12,y+20,9,18);g.fillRect(px+3,y+20,9,18);}
  function start(){d=up?deep:0;v=0;x=0;vx=0;hurt=0;ill=0;i=0;held=0;done=false;all=0;fill=0;haul=0;lx=ly=0;level=null;shakes=tilt.shakes;seen={};cur=0;still=false;hits=0;drag=null;keys={};B.begin();step_=L.length?deep/(L.length+.4):1e9;left=L.slice();lay();if(W)W.begin();B.say(tilted()?'Hold the phone still':'Get ready',1.5);}
  function frame(dt){
    B.t+=dt;all+=dt;B.taps.length=0;g.clearRect(0,0,B.w,B.h);const ready=all<1.5,st=stops[i],t=tipped(),box=n=>clamp(n,-1,1),sx=(keys.r?1:0)-(keys.l?1:0),sy=(keys.d?1:0)-(keys.u?1:0);if(tilt.shakes!==shakes){shakes=tilt.shakes;burst();}
    const wx=ready||done?0:box(t[0]+sx+(drag?(drag.x-drag.ax)/56:0)),wy=ready||done?0:box(t[1]+sy+(drag?(drag.y-drag.ay)/56:0));lx+=(wx-lx)*(1-Math.exp(-dt*12));ly+=(wy-ly)*(1-Math.exp(-dt*8));
    let next=null;
    if(!done&&!ready){
      ill=Math.max(0,ill-dt);haul=Math.max(0,haul-dt);fill=Math.min(1,fill+dt/FILL);still=!!(up&&st&&d-st[0]<4);
      // the water pushes, now one way and now the other, and harder at the marks
      const push=Math.sin(all*.9)*.6+Math.sin(all*.37+1)*.6;cur+=((still?clamp(push*1.9,-1,1)*11:push*4)-cur)*Math.min(1,dt*3);
      vx+=(lx*22+cur-x*7.5-vx*4)*dt;x=clamp(x+vx*dt,-REACH-.2,REACH+.2);
      const climb=-ly,hand=someone();let want=up?(climb>0?(hand?3:1)+climb*13:hand?3+climb*4:climb*3)+(haul>0?9:0):6+ly*(ly>0?11:5);want*=pace;if(ill)want=up?0:1.5;
      if(still){want=clamp((d-st[0])*1.6,-3,4);v+=(want-v)*Math.min(1,dt*7);}else{if(up&&st&&d-st[0]<16&&want>8)want=8;v+=(want-v)*Math.min(1,dt*2);}
      d=clamp(d+(up?-v:v)*dt,0,deep);
      // too fast, and the sea gets into you
      const u=v/pace;hurt=Math.max(0,hurt+(haul>0||still?-.1:u>9?(u-9)*.02:(u-9)*.014)*dt);
      if(hurt>.6)tell('hurt',up?'Too fast. Ease off, or your bones will fizz':tilted()?'Your ears hurt. Shake the phone, or slow down':'Your ears hurt. Clear them, or slow down');
      if(hurt>=1&&!ill){ill=3;hurt=.7;buzz(140);kit.noise(.3,.3,200);if(W)W.hit(.6);B.say(up?'Your bones are fizzing. Wait':'Your ears! Wait, and swallow',2.8);}
      for(const o of ice){const to=(up?d-o.d:o.d-d);if(to>0&&to<30*pace&&(!next||to<next.to))next={o,to};if(o.hit||Math.abs(o.d-d)*FATHOM>.62)continue;if(x*o.s+HALF>o.e){o.hit=true;hits++;v*=.2;vx=-o.s*6.5;hurt=Math.min(.98,hurt+.18);buzz(90);kit.noise(.22,.4,500);kit.tone('triangle',520,300,.5,.16);if(W)W.hit(1);if(hits<4)B.say('Clang! Lean away from the ice',1.8);}}
      if(still){const calm=Math.abs(x)<.8;if(calm)held+=dt;tell('mark','Hold still on the mark. Lean against the water',3);if(held>=st[1]){if(W)W.passed(i);i++;held=0;still=false;kit.tone('sine',392,523,.4,.18);buzz(50);const w=(who[Math.min(i,who.length-1)]||'').trim();B.say(w?w+(/^(the|every)/i.test(w)&&/s$/.test(w)?' have the rope':' has the rope'):'Nobody has the rope',2.6);}}
      const far=up?deep-d:d,quiet=B.words[1]<=0||!B.words[0];
      if(all>1.6)tell('how',tilted()?(up?'Tip the phone toward you to climb':'Tip the phone away from you to sink faster'):up?'Press anywhere and pull up to climb':'Press anywhere and pull down to sink faster',3);
      if(quiet&&next&&next.to<26*pace)tell('ice',tilted()?'Ice! Lean left or right to swing round it':'Ice! Pull left or right to swing round it',3);
      if(quiet&&left.length&&far>step_*(L.length-left.length+.5))B.say(left.shift(),4.6);
      if(quiet&&up&&fill>=1&&all>12&&someone()&&!still)tell('burst',tilted()?'Shake the phone: three pulls for up':'Tap Pull: three pulls for up',2.8);
      if(up?d<=.5&&i>=stops.length:d>=deep-.5){done=true;buzz(120);kit.tone('sine',262,392,.8,.16);B.finish(up?'You\'re at the surface':'You\'re at the bottom');}
      if(Math.floor(B.t/2.6)!==Math.floor((B.t-dt)/2.6))kit.noise(.5,.06,900);}
    else if(done){v*=1-Math.min(1,dt*3);x*=1-Math.min(1,dt*2);vx=0;}
    if(W)W.show(dt,{d,x,vx,speed:clamp(v/(17*pace),0,1.3),hold:still||v<.4,cur});else flat();
    // ---- what you need to know: how deep, how much it hurts, which way to lean, and the button
    const s=spot(),k=g.createLinearGradient(0,s.y-110,0,B.h);k.addColorStop(0,'rgba(2,8,12,0)');k.addColorStop(.6,'rgba(2,8,12,.6)');g.fillStyle=k;g.fillRect(0,s.y-110,B.w,B.h-s.y+110);
    if(hurt>.5){const e=g.createRadialGradient(B.w/2,B.h/2,Math.min(B.w,B.h)*.35,B.w/2,B.h/2,Math.max(B.w,B.h)*.62);e.addColorStop(0,'rgba(255,60,30,0)');e.addColorStop(1,'rgba(255,60,30,'+(hurt-.5)*.6+')');g.fillStyle=e;g.fillRect(0,0,B.w,B.h);}
    if(!done){
      B.text(Math.round(d)+(Math.round(d)===1?' fathom':' fathoms'),s.x,s.y-16,22);const w=Math.min(150,B.w*.36),bad=hurt>.6;g.fillStyle='rgba(20,30,36,.85)';g.fillRect(s.x-w/2-3,s.y+5,w+6,16);g.fillStyle=bad?'#ff6a4a':'#8fe4ff';g.fillRect(s.x-w/2,s.y+8,w*clamp(hurt,0,1),10);B.text(up?'Your bones':'Your ears',s.x,s.y+36,15,bad?'#ffb09c':'#c8dce4');
      // the button fills up again after every use
      const bx=s.x+s.side,r=34,on=fill>=1;g.fillStyle=on?'#ffb04a':'rgba(20,30,36,.85)';g.beginPath();g.arc(bx,s.y,on?r+Math.sin(B.t*9)*2*(bad||up?1:.3):r,0,7);g.fill();g.lineWidth=5;g.strokeStyle=on?'#ffe2ae':'#c89048';g.beginPath();g.arc(bx,s.y,r+5,-Math.PI/2,-Math.PI/2+Math.PI*2*fill);g.stroke();B.text(tilted()?'Shake':up?'Pull':'Clear',bx,s.y,15,on?'#241503':'#b8c4cc');
      // how you lean
      const jx=s.x-s.side,jr=30;g.lineWidth=2;g.strokeStyle='rgba(220,240,248,.5)';g.beginPath();g.arc(jx,s.y,jr,0,7);g.stroke();g.fillStyle='#e9f4f8';g.beginPath();g.arc(jx+lx*(jr-8),s.y+ly*(jr-8),8,0,7);g.fill();B.text('Lean',jx,s.y+jr+14,15,'#c8dce4');
      // an arrow for the side with the room, while the ice is still ahead and you are in its way
      if(next&&!still){const near2=ice.filter(o=>Math.abs(o.d-next.o.d)<.1),lo=near2.filter(o=>o.s<0).map(o=>-o.e),hi=near2.filter(o=>o.s>0).map(o=>o.e),a=lo.length?Math.max(...lo)+HALF:-9,b=hi.length?Math.min(...hi)-HALF:9,go=x<a?1:x>b?-1:0;
        if(go){const ax=B.w/2+go*Math.min(150,B.w*.36),ay=B.h*.46,p=.55+.45*Math.sin(B.t*10);g.globalAlpha=p;g.fillStyle='#ffc46a';g.beginPath();g.moveTo(ax+go*20,ay);g.lineTo(ax-go*12,ay-24);g.lineTo(ax-go*12,ay+24);g.fill();g.globalAlpha=1;if(!W)B.text(go<0?'Left':'Right',ax,ay+40,15);}}
      if(still&&st){const calm=Math.abs(x)<.8,left_=Math.max(0,Math.ceil(st[1]-held)),y=B.h*.33;g.lineWidth=8;g.strokeStyle='rgba(20,30,36,.7)';g.beginPath();g.arc(s.x,y,38,0,7);g.stroke();g.strokeStyle=calm?'#ffb454':'#7a6a54';g.beginPath();g.arc(s.x,y,38,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(held/st[1],0,1));g.stroke();B.text(left_,s.x,y,28,calm?'#ffe2ae':'#b8a890');if(!calm)B.text(x>0?'Lean left':'Lean right',s.x,y+62,17,'#ffc46a');}
      if(drag){g.globalAlpha=.5;g.lineWidth=2;g.strokeStyle='#e9f4f8';g.beginPath();g.arc(drag.ax,drag.ay,56,0,7);g.stroke();g.fillStyle='#e9f4f8';g.beginPath();g.arc(drag.x,drag.y,18,0,7);g.fill();g.globalAlpha=1;}}
    if(B.words[0]&&B.words[1]>0){const[q,l,z]=B.words;g.globalAlpha=Math.min(1,l*1.4,(z-l)*2+.01)*.55;const wide=Math.min(B.w,620);g.fillStyle='#02080c';g.fillRect(B.w/2-wide/2,B.h*.2-34,wide,68);g.globalAlpha=1;}
    B.saying(dt);B.ending(dt);if(!W)kit.render(dt);
  }
  return{
    async load(){if(kit.THREE&&kit.handRig&&kit.buildHero)try{W=water(kit,up,S,deep,ice,stops);await W.load();}catch(e){W=null;console.warn('The rope is drawn flat:',e);}},
    start,frame,close(){if(W)W.close();},key(e){if(KEY[e.code]){keys[KEY[e.code]]=1;return true;}if(e.code==='Space'||e.code==='Enter'){if(!e.repeat)burst();return true;}}};
});
})();
