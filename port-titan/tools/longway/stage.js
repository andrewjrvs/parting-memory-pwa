// Takes the pictures of the story. Each is a small set with the game's own people in it: shots.js says who, where, and how the light falls.
//   node tools/longway/stage.js OUTDIR [name name ...]     -small: half the size, for a look
// pictures.json has the words for people who can't see them, and keep.py puts the pictures into the story.
const {openGame}=require('../serve.js'),fs=require('fs'),path=require('path');
(async()=>{
  const args=process.argv.slice(2),small=args.includes('-small'),[dir,...want]=args.filter(a=>a!=='-small');fs.mkdirSync(dir,{recursive:true});
  const o=await openGame('iceChunk,ICEFALL,DO,LIMB,holdPose,placeSet,whale,findBone,buildHero,personLook,glow,lam,bas,pm,add,ensurePack,geo:()=>G,turners,buildShip',{width:640,height:360}),p=o.page;
  await p.exposeFunction('keepPic',(n,d)=>fs.writeFileSync(path.join(dir,n+'.jpg'),Buffer.from(d.split(',')[1],'base64')));
  const code=fs.readFileSync(path.join(__dirname,'shots.js'),'utf8');
  const r=await p.evaluate(async([code,want,small])=>{
    const G=__game,T=THREE;await G.loadPacks();const st=PT_STORIES.clean(await(await fetch('stories/long-way-up/story.json')).json());for(const c of st.chapters){c.events=[];delete c.card;delete c.intro;}st.minigames=[];st.pictures=[];
    const me={name:'Cap',race:'terran',gender:'f',look:2,weapons:['rifle','saber'],st:{mig:12,aim:13,agi:12,vig:13,wit:12}};G.auto=true;await G.startStory(st,[me],null,'');
    const W=small?640:1280,H=small?360:720,g3=G.geo(),rd=new T.WebGLRenderer({antialias:!small,preserveDrawingBuffer:true});rd.setSize(W,H);rd.setPixelRatio(1);rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.outputEncoding=G.renderer.outputEncoding;rd.toneMapping=T.ACESFilmicToneMapping;
    const V=(...a)=>new T.Vector3(...a),rad=d=>d*Math.PI/180;let sc,cam,jobs,post,rnd,over;const R=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647;};
    const mat=(c,k={})=>new T.MeshLambertMaterial({color:c,...k});
    const own={lit:c=>new T.MeshBasicMaterial({color:c})};
    const L={V,rad,R,T,mat,lit:own.lit,
      get sc(){return sc;},
      box:(c,x,y,z,w,h,d,ry=0)=>{const m=new T.Mesh(g3.box,typeof c==='object'?c:mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=rad(ry);m.castShadow=m.receiveShadow=true;sc.add(m);return m;},
      cyl:(c,x,y,z,r,h,r2=r)=>{const m=new T.Mesh(new T.CylinderGeometry(r2,r,h,20),typeof c==='object'?c:mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;sc.add(m);return m;},
      // a broken piece of ice: where, half its size, and how it is turned
      chunk:(x,y,z,w,h,d,ry=0,rz=0,rx=0)=>{const m=new T.Mesh(G.iceChunk(),Object.assign(G.ICEFALL.clone(),{color:new T.Color(0x6fa6c8)}));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rad(rx),rad(ry),rad(rz),'YXZ');m.castShadow=m.receiveShadow=true;sc.add(m);return m;},
      ball:(c,x,y,z,r,ry=r,rz=r)=>{const m=new T.Mesh(new T.SphereGeometry(1,24,16),typeof c==='object'?c:mat(c));m.position.set(x,y,z);m.scale.set(r,ry,rz);m.castShadow=m.receiveShadow=true;sc.add(m);return m;},
      tube:(c,pts,r)=>{const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),64,r,8),typeof c==='object'?c:mat(c));m.castShadow=true;sc.add(m);return m;},
      // a flat picture drawn by hand, standing at x y z
      card:(w,h,px,draw,x,y,z,rx=0,ry=0,rz=0,k={})=>{const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);draw(c.getContext('2d'),c.width,c.height);const t=new T.CanvasTexture(c);t.anisotropy=8;t.encoding=G.renderer.outputEncoding===T.sRGBEncoding?T.sRGBEncoding:T.LinearEncoding;const m=new T.Mesh(new T.PlaneGeometry(w,h),k.lit?new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide}):new T.MeshLambertMaterial({map:t,transparent:true,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rad(rx),rad(ry),rad(rz),'YXZ');m.receiveShadow=true;m.castShadow=!!k.cast;sc.add(m);return m;},
      glow:(c,x,y,z,s,op=.8)=>{const s1=G.glow(c,s,op);s1.position.set(x,y,z);s1.material.fog=s1.material.toneMapped=false;s1.material.depthTest=!over;sc.add(s1);return s1;},
      // glows are drawn over everything from here on, for a set where a table or a floor would cut them off
      halo:()=>{over=true;},
      lamp:(c,x,y,z,i=1,d=14,sh=false)=>{const l=new T.PointLight(c,i*2,d,1.4);l.position.set(x,y,z);if(sh){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.004;l.shadow.radius=3;}sc.add(l);return l;},
      spot:(c,from,to,i=1,a=35,pen=.6,d=0)=>{const l=new T.SpotLight(c,i*2,d,rad(a),pen,1);l.position.set(...from);l.target.position.set(...to);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0006;l.shadow.normalBias=.03;l.shadow.radius=3;l.shadow.camera.near=.3;l.shadow.camera.far=60;sc.add(l,l.target);return l;},
      sky:(up,down,i)=>{const l=new T.HemisphereLight(up,down,i*2);sc.add(l);return l;},
      fog:(c,a,b)=>{sc.fog=new T.Fog(c,a,b);sc.background=new T.Color(c);},
      cam:(from,to,fov=40,roll=0)=>{cam=new T.PerspectiveCamera(fov,W/H,.05,400);cam.position.set(...from);cam.lookAt(V(...to));cam.rotateZ(rad(roll));},
      whale:(s,c,x,y,z,ry=0,rx=0,rz=0)=>{const w=G.whale(s,c);w.g.position.set(x,y,z);w.g.rotation.set(rad(rx),rad(ry),rad(rz),'YXZ');sc.add(w.g);return w;},
      set:(place,x,z,ry=0,y=0,name='')=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rad(ry);sc.add(g);G.placeSet(g,place,name);jobs.push(new Promise(r=>setTimeout(r,50)));g.traverse(m=>{m.castShadow=m.receiveShadow=true;});return g;},
      // one of the game's ships, as long as size
      ship:(kind,x,y,z,rx,ry,rz,size)=>{const g=G.buildShip(0xffc27a,0x9fe4ff,kind),o=new T.Group();o.add(g);o.position.set(x,y,z);o.rotation.set(rad(rx),rad(ry),rad(rz),'YXZ');sc.add(o);jobs.push((async()=>{for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,50));let n=0;g.traverse(m=>{if(m.isMesh)n++;});if(n>0&&i>20)break;}const b=new T.Box3().setFromObject(g),q=b.getSize(V()),k=size/Math.max(q.x,q.y,q.z),c=b.getCenter(V());o.updateMatrixWorld(true);o.worldToLocal(c);g.scale.multiplyScalar(k);g.position.sub(c.multiplyScalar(k));g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true;});})());return o;},
      snow:(n,w,h,d,y=0,s=.05,c=0xe8f2ff)=>{const q=new Float32Array(n*3);for(let i=0;i<n;i++){q[i*3]=(R()-.5)*w;q[i*3+1]=y+R()*h;q[i*3+2]=(R()-.5)*d;}const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(q,3));const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);const m=new T.Points(b,new T.PointsMaterial({color:c,size:s,map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,opacity:.9}));sc.add(m);return m;},
      // who: the name of somebody in the story, or {race, gender, figure}. o: x z y r (degrees, 0 looks at +z), pose (one of DO, or limbs of its own), head/neck/spine/chest: [pitch, yaw, roll], size, lie, t
      man:(who,o={})=>{const job=(async()=>{const w=typeof who==='string'?{who}:who,look=G.personLook(w,{calm:true,...(o.look||{})});G.ensurePack(look);await G.needChar(look);const b=G.buildHero(look),inner=new T.Group(),hold=new T.Group();
        b.g.scale.setScalar(1.15*(look.size||1)*(o.size||1));inner.add(b.g);hold.add(inner);hold.position.set(o.x||0,o.y||0,o.z||0);hold.rotation.set(rad(o.rx||0),rad(o.r||0),rad(o.rz||0),'YXZ');sc.add(hold);if(b.pose)b.pose(o.anim||'wait');
        const mx=G.mixers.find(m=>m.g===b.g);let pose=o.pose;if(pose&&typeof pose==='object'){const k='own'+(R()*1e9|0);G.DO[k]=pose;pose=k;}
        const bend=()=>{b.g.updateWorldMatrix(true,true);const Q=hold.getWorldQuaternion(new T.Quaternion());for(const[k,re]of[['spine',/spine$/i],['chest',/spine.?2$/i],['neck',/neck$/i],['head',/head$/i]]){if(!o[k])continue;const bone=G.findBone(b.g,re);if(!bone)continue;const e=new T.Quaternion().setFromEuler(new T.Euler(rad(o[k][0]),rad(o[k][1]||0),rad(o[k][2]||0),'YXZ')),wr=Q.clone().multiply(e).multiply(Q.clone().invert()),pq=bone.parent.getWorldQuaternion(new T.Quaternion());bone.quaternion.premultiply(pq.clone().invert().multiply(wr).multiply(pq));bone.updateWorldMatrix(false,true);}};
        if(mx){mx.mixer.update(o.t||.8);}
        if(o.spine||o.chest)bend();const bd={...o};if(pose){hold.updateMatrixWorld(true);if(mx){const up=mx.mixer.update;mx.mixer.update=()=>{};G.holdPose(b,pose,inner,o.seat==null?.66:o.seat);mx.mixer.update=up;}}
        if(mx){const after=mx.after;mx.mixer.update=()=>mx.mixer;if(after)for(let i=0;i<3;i++)after(.016);mx.after=null;const i=G.mixers.indexOf(mx);if(i>=0)G.mixers.splice(i,1);}
        o.spine=o.chest=null;bend();
        b.g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(o.dim&&m.material&&m.material.color)m.material.color.multiplyScalar(o.dim);if(o.black)m.material=new T.MeshBasicMaterial({color:o.black===true?0x04060a:o.black,skinning:!!m.isSkinnedMesh});}});
        if(o.then)o.then(b,hold,k=>{const q=G.findBone(b.g,G.LIMB[k]||k);return q&&q.getWorldPosition(V());});return{b,hold};})();jobs.push(job.catch(e=>console.log('man',JSON.stringify(who),e.stack)));return job;},
      crowd:(n,at,more={})=>{const K=[['neptunian','m',4],['neptunian','f',2],['terran','m',2],['jovian','m',1],['terran','f',6],['neptunian','f',5],['martian','m',1],['jovian','f',4],['uranian','m',5],['venusian','f',2],['mercurian','m',1],['neptunian','m',1]];for(let i=0;i<n;i++){const[r,g,f]=K[(i*5+(more.from||0))%K.length],q=at(i,R);if(q)L.man({race:r,gender:g,figure:f},{...more,...q,t:R()*3});}},
      // after the picture is taken: bloom, tint (a color drawn over it), dark (how black the edges go), grain
      post:k=>Object.assign(post,k),
      paint:f=>{post.paint=f;}};
    const SHOTS=new Function('L','with(L){'+code+'}')(L),names=want.length?want:Object.keys(SHOTS),bad=[];
    for(const n of names){
      if(!SHOTS[n]){bad.push(n+' is not in shots.js');continue;}
      try{rnd=7;for(const c of n)rnd=(rnd*31+c.charCodeAt(0))%2147483647;sc=new T.Scene();sc.background=new T.Color(0x04070d);over=false;jobs=[];post={light:1.05,bloom:.5,dark:.72,grain:.035,tint:null};L.cam([0,1.7,6],[0,1.2,0]);
        await SHOTS[n]();let k=0;while(k<jobs.length)await jobs[k++];for(let i=0;i<60&&Object.keys(G.charLoads).length;i++)await new Promise(r=>setTimeout(r,50));
        const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
        rd.toneMappingExposure=post.light;if(post.flat)post.flat(x,W,H);else{rd.render(sc,cam);x.filter='saturate('+(post.color||1.45)+') contrast(1.06)';x.drawImage(rd.domElement,0,0);x.filter='none';}
        if(post.bloom){const b=document.createElement('canvas');b.width=W/4;b.height=H/4;const y=b.getContext('2d');y.filter='brightness(.9) contrast(1.9) blur('+(W/220)+'px)';y.drawImage(c,0,0,W/4,H/4);x.globalCompositeOperation='screen';x.globalAlpha=post.bloom;x.drawImage(b,0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='source-over';}
        if(post.paint)post.paint(x,W,H);
        if(post.tint){x.globalCompositeOperation='soft-light';x.fillStyle=post.tint;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';}
        const v=x.createRadialGradient(W/2,H*.48,H*.3,W/2,H/2,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,4,'+post.dark+')');x.fillStyle=v;x.fillRect(0,0,W,H);
        if(post.grain){const d=x.getImageData(0,0,W,H),a=d.data;for(let i=0;i<a.length;i+=4){const q=(R()-.5)*255*post.grain;a[i]+=q;a[i+1]+=q;a[i+2]+=q;}x.putImageData(d,0,0);}
        await keepPic(n,c.toDataURL('image/jpeg',small?.8:.86));
        sc.traverse(m=>{if(m.isSkinnedMesh&&m.skeleton)m.skeleton.dispose();});rd.renderLists.dispose();
      }catch(e){bad.push(n+': '+(e.stack||e));}
    }return bad.join('\n');
  },[code,want,small]);if(r)console.log(r);await o.close();
})();
