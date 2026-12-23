window.shoot=async(j)=>{try{const {buildHero,mixers,ensurePack,WEAPON_MODEL,needChar}=__t,renderer=__t.renderer;
 if(j.stand&&!WEAPON_MODEL.pistol){const gun=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c});const bx=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);gun.add(m);};
   bx(.03,.26,.04,0,-.06,.06,0xff3030);bx(.032,.03,.045,0,-.19,.06,0xffff00);const gr=new THREE.Mesh(new THREE.BoxGeometry(.026,.035,.11),M(0x30ff30));gr.position.set(0,.02,-.005);gr.rotation.x=-.3;gun.add(gr);WEAPON_MODEL.pistol=gun;}
 const h=Object.assign({name:'t',weapon:'pistol',armor:0},j.h);ensurePack(h);const ok=await needChar(h);
 const b=buildHero(h);const sc=new THREE.Scene();sc.background=new THREE.Color(0x445566);sc.add(new THREE.AmbientLight(0xffffff,1.1));const dl=new THREE.DirectionalLight(0xffffff,1.3);dl.position.set(1,3,4);sc.add(dl);sc.add(b.g);
 const mx=mixers[mixers.length-1];b.pose(j.clip);mx.mixer.update(.4);mx.after&&mx.after(.4);
 const W=j.W||900,H=j.H||600,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d');const times=j.t||[0],views=j.v||['front'];const pw=W/times.length,ph=H/views.length;
 renderer.setPixelRatio(1);renderer.setSize(pw,ph,false);let last=.4;
 for(let i=0;i<times.length;i++){const dt=times[i]-last;if(dt>0){mx.mixer.update(dt);mx.after&&mx.after(dt);}last=Math.max(last,times[i]);b.g.updateMatrixWorld(true);
  let hand=null;b.g.traverse(o=>{if(!hand&&/right.?hand$/i.test(o.name))hand=o;});const tgt=j.z&&hand?hand.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(0,.95,0);
  for(let k=0;k<views.length;k++){const z=j.z||2.1,a=pw/ph,c=new THREE.OrthographicCamera(-z/2*a,z/2*a,z/2,-z/2,-20,20);const d={front:[0,0,1],side:[1,0,0],left:[-1,0,0],top:[0,1,.01],ang:[.8,.4,.8],angl:[-.8,.4,.8],under:[.3,-1,.5]}[views[k]];
   c.position.copy(tgt).add(new THREE.Vector3(...d).normalize().multiplyScalar(5));c.lookAt(tgt);renderer.render(sc,c);cx.drawImage(renderer.domElement,i*pw,k*ph,pw,ph);}}
 sc.remove(b.g);if(j.dbg)return 'after='+!!mx.after;return cv.toDataURL('image/jpeg',.85);}catch(e){return 'ERR '+e.stack;}};
